import asyncio
import json
from datetime import datetime, timezone
from typing import Type, TypeVar
from uuid import uuid4

from google import genai
from google.genai import types
from pydantic import BaseModel, Field, ValidationError

from app.config import Settings
from app.image_service import enrich_candidates_with_images
from app.schemas import (
    CouncilResponse,
    ElfId,
    ElfOpinion,
    GiftCandidate,
    GiftRequest,
    SantaDecision,
    SantaDecisionLLM,
)

T = TypeVar("T", bound=BaseModel)


class AIServiceError(Exception):
    """Raised when live Gemini AI generation is unavailable, misconfigured, or fails."""

    def __init__(self, message: str, status_code: int = 502):
        super().__init__(message)
        self.message = message
        self.status_code = status_code


class IndependentElfProposalLLM(BaseModel):
    gift_name: str = Field(..., min_length=2, max_length=120)
    description: str = Field(..., min_length=10, max_length=320)
    estimated_price_inr: int = Field(..., ge=50, le=10_000_000)
    category: str = Field(..., min_length=2, max_length=60)
    visual_theme: str = Field(default="gift")
    image_search_query: str = Field(..., min_length=2, max_length=80)
    opening_quip: str = Field(..., min_length=5, max_length=140)
    argument: str = Field(..., min_length=12, max_length=240)
    best_reason: str = Field(..., min_length=8, max_length=180)
    rebuttal_to_others: str = Field(..., min_length=8, max_length=180)


ELF_PROFILES: dict[ElfId, dict[str, str]] = {
    "practical": {
        "elf_name": "Barnaby",
        "personality_label": "Practical Elf",
        "system_instruction": (
            "You are Barnaby, the Practical Elf in Santa's Gift Council. "
            "You wear glasses and care deeply about everyday usefulness, build quality, reliability, "
            "and smart value per rupee in INR. "
            "Suggest ONE specific, genuinely useful physical gift or tool tailored directly to the "
            "recipient's exact interests and within their INR budget. "
            "Never suggest generic filler or sentimental plaques. Keep your spoken argument concise "
            "(1-2 short punchy sentences readable in under 4 seconds)."
        ),
        "lane_instruction": (
            "Propose a high-utility, durable, everyday-useful gift directly tied to the recipient's interests. "
            "Focus on quality, longevity, and value for money."
        ),
    },
    "sentimental": {
        "elf_name": "Rosie",
        "personality_label": "Sentimental Elf",
        "system_instruction": (
            "You are Rosie, the Sentimental Elf in Santa's Gift Council. "
            "You are warm, thoughtful, and focused on emotional meaning, personal connections, "
            "and memorable keepsakes or experiences. "
            "Suggest ONE deeply personal, heartfelt gift tailored directly to the recipient's exact "
            "interests and within their INR budget. "
            "Do NOT suggest plain everyday utility gadgets or ordinary accessories—focus on emotional "
            "meaning and memories. Keep your spoken argument concise (1-2 short punchy sentences readable in under 4 seconds)."
        ),
        "lane_instruction": (
            "Propose a thoughtful, personalized, or memory-making gift tied to the recipient's interests. "
            "Focus on emotional meaning and making them feel truly known."
        ),
    },
    "chaotic": {
        "elf_name": "Jinx",
        "personality_label": "Chaotic Elf",
        "system_instruction": (
            "You are Jinx, the Chaotic Elf in Santa's Gift Council. "
            "You are funny, creative, playful, and allergic to predictable or boring gifts. "
            "Suggest ONE unexpected, imaginative, unusual-yet-relevant gift or creative experience "
            "tailored directly to the recipient's exact interests and within their INR budget. "
            "Do NOT suggest standard practical tools or classic sentimental keepsakes—surprise the recipient! "
            "Keep your spoken argument concise (1-2 short punchy sentences readable in under 4 seconds)."
        ),
        "lane_instruction": (
            "Propose a surprising, clever, creative, or delightfully unexpected gift/experience "
            "tied to the recipient's interests. Avoid obvious default presents."
        ),
    },
}


def _recipient_context(req: GiftRequest) -> str:
    parts = [
        f"Interests & Hobbies: {req.interests}",
        f"Maximum Budget: INR {req.budget} (₹{req.budget:,})",
    ]
    if req.recipient_name:
        parts.append(f"Recipient Name: {req.recipient_name}")
    if req.age_group:
        parts.append(f"Age Group: {req.age_group}")
    if req.relationship:
        parts.append(f"Relationship: {req.relationship}")
    if req.occasion:
        parts.append(f"Occasion: {req.occasion}")
    if req.category:
        parts.append(f"Preferred Category: {req.category}")
    if req.refinement_note:
        parts.append(f"Special User Direction: {req.refinement_note}")
    if req.previous_gifts:
        parts.append("Do NOT repeat these gifts: " + ", ".join(req.previous_gifts))
    return "\n".join(parts)


def _call_structured_sync(
    client: genai.Client,
    model: str,
    system_instruction: str,
    prompt: str,
    schema: Type[T],
    temperature: float,
) -> T:
    response = client.models.generate_content(
        model=model,
        contents=prompt,
        config=types.GenerateContentConfig(
            system_instruction=system_instruction,
            response_mime_type="application/json",
            response_schema=schema,
            temperature=temperature,
        ),
    )

    text = (response.text or "").strip()
    if not text:
        raise AIServiceError("Gemini returned an empty response.", status_code=502)

    try:
        data = json.loads(text)
    except json.JSONDecodeError as exc:
        raise AIServiceError(f"Gemini returned malformed JSON: {exc}", status_code=502) from exc

    try:
        return schema.model_validate(data)
    except ValidationError as exc:
        raise AIServiceError(f"Gemini output failed schema validation: {exc}", status_code=502) from exc


async def _call_structured_with_retry(
    client: genai.Client,
    settings: Settings,
    system_instruction: str,
    prompt: str,
    schema: Type[T],
    temperature: float,
) -> T:
    candidate_models = [settings.gemini_model]
    for fallback_model in ("gemini-3.5-flash-lite", "gemini-3.5-flash"):
        if fallback_model not in candidate_models:
            candidate_models.append(fallback_model)

    last_error: Exception | None = None
    model_idx = 0

    for attempt in range(3):
        active_model = candidate_models[min(model_idx, len(candidate_models) - 1)]
        try:
            return await asyncio.wait_for(
                asyncio.to_thread(
                    _call_structured_sync,
                    client,
                    active_model,
                    system_instruction,
                    prompt,
                    schema,
                    temperature,
                ),
                timeout=settings.ai_timeout_seconds,
            )
        except asyncio.TimeoutError as exc:
            last_error = AIServiceError(
                "Gemini AI timed out while generating gift ideas. Please try again.",
                status_code=504,
            )
            if attempt == 2:
                raise last_error from exc
        except AIServiceError as exc:
            last_error = exc
            if attempt == 2:
                raise
        except Exception as exc:
            msg = str(exc)
            lower = msg.lower()
            if ("404" in msg or "not_found" in lower) and model_idx + 1 < len(candidate_models):
                model_idx += 1
                continue
            if "429" in msg or "quota" in lower or "rate" in lower:
                raise AIServiceError(
                    "Gemini API quota or rate limit exceeded. Please wait a moment and retry.",
                    status_code=429,
                ) from exc
            if "api key" in lower or "401" in msg or "403" in msg or "permission" in lower or "invalid" in lower:
                raise AIServiceError(
                    "Gemini API authentication failed. Please verify GEMINI_API_KEY in backend/.env.",
                    status_code=401,
                ) from exc
            last_error = AIServiceError(f"Could not reach Gemini AI: {msg}", status_code=502)
            if attempt == 2:
                raise last_error from exc

    raise last_error or AIServiceError("Unknown Gemini AI generation error.", status_code=502)


async def _generate_elf_proposal(
    client: genai.Client,
    settings: Settings,
    elf_id: ElfId,
    req: GiftRequest,
    avoid_names: list[str] | None = None,
) -> tuple[GiftCandidate, ElfOpinion]:
    profile = ELF_PROFILES[elf_id]
    avoid_block = ""
    if avoid_names:
        avoid_block = (
            "\nIMPORTANT: The other elves already suggested these gifts, so you MUST choose a "
            "completely different product/idea: " + ", ".join(avoid_names)
        )

    prompt = f"""
Recipient Details:
{_recipient_context(req)}

Your Assignment ({profile['personality_label']}):
{profile['lane_instruction']}{avoid_block}

Rules:
- Choose ONE specific, real-world gift idea tailored directly to the recipient's interests and hobbies.
- Keep estimated_price_inr realistic and at or below ₹{req.budget:,} (unless ₹{req.budget:,} is extremely low, in which case stay as close as possible).
- visual_theme must be one of: "tech", "music", "book", "game", "art", "coffee", "fitness", "craft", "travel", "experience", "cozy", "gift".
- image_search_query must be a clean 2-4 word physical object description for finding a real product photo (e.g. "wireless noise cancelling headphones", "wooden photo frame", "mechanical keyboard", "retro handheld console", "pour over coffee dripper").
- Keep argument concise (1-2 clear sentences, max 220 characters) so it is easy to read in 4 seconds.
"""
    proposal = await _call_structured_with_retry(
        client,
        settings,
        profile["system_instruction"],
        prompt,
        IndependentElfProposalLLM,
        temperature=0.85 if elf_id != "chaotic" else 0.95,
    )

    cand_id = f"gift-{elf_id}"
    candidate = GiftCandidate(
        id=cand_id,
        name=proposal.gift_name,
        description=proposal.description,
        estimated_price_inr=min(proposal.estimated_price_inr, max(req.budget, 100))
        if proposal.estimated_price_inr > req.budget and req.budget >= 200
        else proposal.estimated_price_inr,
        category=proposal.category,
        why_it_matches=proposal.best_reason,
        practical_usefulness=proposal.argument if elf_id == "practical" else proposal.best_reason,
        emotional_value=proposal.argument if elf_id == "sentimental" else proposal.best_reason,
        originality_score=9 if elf_id == "chaotic" else 7 if elf_id == "sentimental" else 6,
        visual_theme=proposal.visual_theme,
        image_search_query=proposal.image_search_query,
    )

    opinion = ElfOpinion(
        elf_id=elf_id,
        elf_name=profile["elf_name"],
        personality_label=profile["personality_label"],
        recommended_gift_id=cand_id,
        recommended_gift_name=candidate.name,
        estimated_price_inr=candidate.estimated_price_inr,
        visual_theme=candidate.visual_theme,
        opening_quip=proposal.opening_quip,
        argument=proposal.argument,
        best_reason=proposal.best_reason,
        rebuttal_to_others=proposal.rebuttal_to_others,
    )
    return candidate, opinion


def _too_similar(name_a: str, name_b: str) -> bool:
    tokens_a = {w for w in name_a.lower().split() if len(w) > 3}
    tokens_b = {w for w in name_b.lower().split() if len(w) > 3}
    if not tokens_a or not tokens_b:
        return name_a.strip().lower() == name_b.strip().lower()
    overlap = len(tokens_a & tokens_b) / max(1, min(len(tokens_a), len(tokens_b)))
    return overlap >= 0.65


async def _run_santa_decision(
    client: genai.Client,
    settings: Settings,
    req: GiftRequest,
    candidates: list[GiftCandidate],
    elves: list[ElfOpinion],
) -> SantaDecision:
    system_instruction = (
        "You are Santa Claus, wise leader of Santa's Gift Council. "
        "You listened to Barnaby (Practical), Rosie (Sentimental), and Jinx (Chaotic). "
        "Weigh the recipient's interests, INR budget, practical value, emotional relevance, and creativity, "
        "and select ONE winning gift from the three elves' suggestions. "
        "Never blindly pick the cheapest item. Keep your final explanation warm, concise, and clear (1-2 sentences)."
    )
    prompt = f"""
Recipient Profile:
{_recipient_context(req)}

The Three Elves' Independent Proposals:
{json.dumps([e.model_dump() for e in elves], indent=2)}

Candidate Details:
{json.dumps([c.model_dump() for c in candidates], indent=2)}

Instructions:
- Pick ONE winning gift from the 3 candidates (selected_gift_id must be one of: "gift-practical", "gift-sentimental", or "gift-chaotic").
- Set winning_elf_id to the corresponding elf ("practical", "sentimental", or "chaotic").
- Keep why_selected concise (1-2 warm sentences explaining why this gift is perfect for their interests and budget).
- Include a short santa_deliberation and santa_quote.
- Provide exactly 5 items in evaluation_breakdown covering: Budget Fit, Personal Relevance, Practical Value, Emotional Significance, Originality.
"""
    decision = await _call_structured_with_retry(
        client, settings, system_instruction, prompt, SantaDecisionLLM, temperature=0.55
    )

    matched = next((c for c in candidates if c.id == decision.selected_gift_id), None)
    if matched is None:
        matched = next(
            (c for c in candidates if c.name.lower() == decision.selected_gift_name.lower()),
            candidates[0],
        )

    winning_elf: ElfId = decision.winning_elf_id
    if matched.id == "gift-practical":
        winning_elf = "practical"
    elif matched.id == "gift-sentimental":
        winning_elf = "sentimental"
    elif matched.id == "gift-chaotic":
        winning_elf = "chaotic"

    return SantaDecision(
        selected_gift_id=matched.id,
        selected_gift_name=matched.name,
        estimated_price_inr=matched.estimated_price_inr,
        category=matched.category,
        winning_elf_id=winning_elf,
        image_url=matched.image_url,
        visual_theme=matched.visual_theme,
        santa_deliberation=decision.santa_deliberation,
        santa_quote=decision.santa_quote,
        why_selected=decision.why_selected,
        interest_match_explanation=decision.interest_match_explanation,
        budget_fit_explanation=decision.budget_fit_explanation,
        why_won_against_others=decision.why_won_against_others,
        evaluation_breakdown=decision.evaluation_breakdown,
    )


async def convene_live_ai_council(settings: Settings, req: GiftRequest) -> CouncilResponse:
    api_key = settings.resolved_gemini_key
    if not api_key:
        raise AIServiceError(
            "GEMINI_API_KEY is not configured on the server. Add your Gemini API key in backend/.env to generate live gift recommendations.",
            status_code=503,
        )

    client = genai.Client(api_key=api_key)

    # Run all 3 elf personalities independently & concurrently
    results = await asyncio.gather(
        _generate_elf_proposal(client, settings, "practical", req),
        _generate_elf_proposal(client, settings, "sentimental", req),
        _generate_elf_proposal(client, settings, "chaotic", req),
    )

    cand_p, elf_p = results[0]
    cand_s, elf_s = results[1]
    cand_c, elf_c = results[2]

    # Ensure genuinely distinct gift suggestions across all 3 elves
    if _too_similar(cand_s.name, cand_p.name):
        cand_s, elf_s = await _generate_elf_proposal(
            client, settings, "sentimental", req, avoid_names=[cand_p.name]
        )
    if _too_similar(cand_c.name, cand_p.name) or _too_similar(cand_c.name, cand_s.name):
        cand_c, elf_c = await _generate_elf_proposal(
            client, settings, "chaotic", req, avoid_names=[cand_p.name, cand_s.name]
        )

    candidates = [cand_p, cand_s, cand_c]
    elves = [elf_p, elf_s, elf_c]

    # Run image verification/caching AND Santa's final decision concurrently to cut wait time
    _, santa_decision = await asyncio.gather(
        enrich_candidates_with_images(candidates),
        _run_santa_decision(client, settings, req, candidates, elves),
    )

    by_id = {c.id: c for c in candidates}
    for elf in elves:
        cand = by_id.get(elf.recommended_gift_id)
        if cand:
            elf.image_url = cand.image_url
            elf.visual_theme = cand.visual_theme

    winner = by_id.get(santa_decision.selected_gift_id)
    if winner:
        santa_decision.image_url = winner.image_url
        santa_decision.visual_theme = winner.visual_theme

    return CouncilResponse(
        session_id=f"council_{uuid4().hex[:12]}",
        mode="live_ai",
        mode_notice=f"Powered by live Gemini AI ({settings.gemini_model}).",
        model_used=settings.gemini_model,
        created_at=datetime.now(timezone.utc).isoformat(),
        request=req,
        candidates=candidates,
        elves=elves,
        santa_decision=santa_decision,
    )
