from typing import Literal, Optional
from pydantic import BaseModel, Field, field_validator


ElfId = Literal["practical", "sentimental", "chaotic"]


class GiftRequest(BaseModel):
    interests: str = Field(..., min_length=2, max_length=400, description="Recipient interests")
    budget: int = Field(..., ge=100, le=10_000_000, description="Gift budget in INR")
    recipient_name: Optional[str] = Field(default=None, max_length=80)
    age_group: Optional[str] = Field(default=None, max_length=60)
    relationship: Optional[str] = Field(default=None, max_length=60)
    occasion: Optional[str] = Field(default="Christmas", max_length=60)
    category: Optional[str] = Field(default=None, max_length=60)
    refinement_note: Optional[str] = Field(default=None, max_length=240)
    previous_gifts: list[str] = Field(default_factory=list, max_length=20)
    force_demo: bool = Field(default=False)

    @field_validator("interests")
    @classmethod
    def clean_interests(cls, v: str) -> str:
        cleaned = " ".join(v.split()).strip()
        if len(cleaned) < 2:
            raise ValueError("Please describe at least one recipient interest.")
        return cleaned

    @field_validator("recipient_name", "age_group", "relationship", "occasion", "category", "refinement_note")
    @classmethod
    def clean_optional_text(cls, v: Optional[str]) -> Optional[str]:
        if v is None:
            return None
        cleaned = " ".join(v.split()).strip()
        return cleaned or None


class GiftCandidate(BaseModel):
    id: str = Field(..., min_length=1, max_length=40)
    name: str = Field(..., min_length=2, max_length=120)
    description: str = Field(..., min_length=10, max_length=400)
    estimated_price_inr: int = Field(..., ge=50, le=10_000_000)
    category: str = Field(..., min_length=2, max_length=60)
    why_it_matches: str = Field(..., min_length=8, max_length=300)
    practical_usefulness: str = Field(..., min_length=5, max_length=220)
    emotional_value: str = Field(..., min_length=5, max_length=220)
    originality_score: int = Field(..., ge=1, le=10)
    visual_theme: str = Field(default="gift")
    image_search_query: Optional[str] = Field(default=None, max_length=80)
    image_url: Optional[str] = Field(default=None)


class CandidateListPayload(BaseModel):
    candidates: list[GiftCandidate] = Field(..., min_length=3, max_length=6)


class ElfOpinionLLM(BaseModel):
    recommended_gift_id: str
    recommended_gift_name: str
    estimated_price_inr: int = Field(..., ge=50)
    opening_quip: str = Field(..., min_length=5, max_length=200)
    argument: str = Field(..., min_length=15, max_length=480)
    best_reason: str = Field(..., min_length=8, max_length=240)
    rebuttal_to_others: str = Field(..., min_length=8, max_length=280)


class ElfOpinion(ElfOpinionLLM):
    elf_id: ElfId
    elf_name: str
    personality_label: str
    image_url: Optional[str] = None
    visual_theme: str = "gift"


class EvaluationCriterion(BaseModel):
    criterion: str
    rating_label: str
    summary: str


class SantaDecisionLLM(BaseModel):
    selected_gift_id: str
    selected_gift_name: str
    estimated_price_inr: int = Field(..., ge=50)
    category: str
    winning_elf_id: ElfId
    santa_deliberation: str = Field(
        default="Hmm... interesting choices, my little helpers. Let me think carefully.",
        min_length=10,
        max_length=220,
    )
    santa_quote: str = Field(..., min_length=12, max_length=320)
    why_selected: str = Field(..., min_length=15, max_length=450)
    interest_match_explanation: str = Field(..., min_length=10, max_length=320)
    budget_fit_explanation: str = Field(..., min_length=10, max_length=300)
    why_won_against_others: str = Field(..., min_length=15, max_length=400)
    evaluation_breakdown: list[EvaluationCriterion] = Field(..., min_length=3, max_length=6)


class SantaDecision(SantaDecisionLLM):
    image_url: Optional[str] = None
    visual_theme: str = "gift"
    price_disclaimer: str = (
        "Estimated price in INR (₹) generated for gift planning — not a verified live market price."
    )


class CouncilResponse(BaseModel):
    session_id: str
    mode: Literal["live_ai", "demo"]
    mode_notice: str
    model_used: Optional[str] = None
    created_at: str
    request: GiftRequest
    candidates: list[GiftCandidate]
    elves: list[ElfOpinion]
    santa_decision: SantaDecision


class SaveGiftPayload(BaseModel):
    recipient_label: str = Field(..., min_length=1, max_length=80)
    council_result: CouncilResponse


class SavedGiftRecord(BaseModel):
    id: str
    recipient_label: str
    interests: str
    budget: int
    occasion: Optional[str]
    selected_gift_name: str
    estimated_price_inr: int
    category: str
    winning_elf_id: ElfId
    mode: Literal["live_ai", "demo"]
    created_at: str
    council_result: CouncilResponse


class HistoryItem(BaseModel):
    id: str
    recipient_label: str
    interests: str
    budget: int
    selected_gift_name: str
    estimated_price_inr: int
    mode: Literal["live_ai", "demo"]
    created_at: str
    council_result: CouncilResponse


class HealthResponse(BaseModel):
    status: str
    ai_configured: bool
    mode: Literal["live_ai", "demo"]
    model: str
    message: str
