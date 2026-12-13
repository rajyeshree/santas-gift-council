import pytest
from fastapi.testclient import TestClient

from app.ai_engine import IndependentElfProposalLLM, convene_live_ai_council
from app.config import Settings
from app.main import app
from app.schemas import EvaluationCriterion, GiftRequest, SantaDecisionLLM


@pytest.fixture(autouse=True)
def isolated_env(tmp_path, monkeypatch):
    db_file = tmp_path / "test_workshop.db"
    monkeypatch.setenv("DATABASE_PATH", str(db_file))
    monkeypatch.delenv("GEMINI_API_KEY", raising=False)
    monkeypatch.delenv("GOOGLE_API_KEY", raising=False)


def test_health_reports_unconfigured_without_key(monkeypatch):
    monkeypatch.setattr("app.config.Settings.resolved_gemini_key", property(lambda self: ""))
    with TestClient(app) as client:
        resp = client.get("/api/health")
        assert resp.status_code == 200
        data = resp.json()
        assert data["ai_configured"] is False
        assert data["status"] == "unconfigured"


def test_convene_fails_explicitly_without_gemini_key(monkeypatch):
    monkeypatch.setattr("app.config.Settings.resolved_gemini_key", property(lambda self: ""))
    with TestClient(app) as client:
        resp = client.post(
            "/api/council/convene",
            json={"interests": "Music and headphones", "budget": 4000},
        )
        assert resp.status_code == 503
        assert "GEMINI_API_KEY" in resp.json()["detail"]["error"]


def test_validation_rejects_empty_interests_and_tiny_budget():
    with TestClient(app) as client:
        r1 = client.post("/api/council/convene", json={"interests": "   ", "budget": 2000})
        assert r1.status_code == 422

        r2 = client.post("/api/council/convene", json={"interests": "Music", "budget": 10})
        assert r2.status_code == 422


@pytest.mark.anyio
async def test_live_ai_pipeline_distinct_elves_and_decision(monkeypatch):
    async def fake_llm(client, settings, system_instruction, prompt, schema, temperature):
        if schema is IndependentElfProposalLLM:
            if "Barnaby" in system_instruction:
                return IndependentElfProposalLLM(
                    gift_name="Studio Monitor Wired Headphones",
                    description="Durable closed-back headphones for clean listening.",
                    estimated_price_inr=3499,
                    category="Audio",
                    visual_theme="music",
                    image_search_query="studio headphones",
                    opening_quip="Clean sound that lasts years!",
                    argument="Studio headphones deliver accurate sound and rugged build inside your ₹4,000 budget.",
                    best_reason="Everyday durability and clear audio.",
                    rebuttal_to_others="Practical beats flashy every day.",
                )
            if "Rosie" in system_instruction:
                return IndependentElfProposalLLM(
                    gift_name="Custom Vinyl Song Frame",
                    description="Framed custom print of a meaningful song.",
                    estimated_price_inr=2200,
                    category="Keepsake",
                    visual_theme="art",
                    image_search_query="wooden photo frame",
                    opening_quip="Give them a memory they can hang!",
                    argument="A custom song frame celebrates the music tied to their favorite memories.",
                    best_reason="Deep emotional resonance.",
                    rebuttal_to_others="Heart matters more than specs!",
                )
            return IndependentElfProposalLLM(
                gift_name="Hand-Tuned Mahogany Kalimba",
                description="Acoustic thumb piano for playful music-making.",
                estimated_price_inr=2800,
                category="Instrument",
                visual_theme="music",
                image_search_query="kalimba thumb piano",
                opening_quip="Plot twist: let them play the music!",
                argument="A kalimba lets them create soothing melodies themselves within minutes.",
                best_reason="Unexpected creative joy.",
                rebuttal_to_others="Way more fun than just listening!",
            )

        return SantaDecisionLLM(
            selected_gift_id="gift-practical",
            selected_gift_name="Studio Monitor Wired Headphones",
            estimated_price_inr=3499,
            category="Audio",
            winning_elf_id="practical",
            santa_deliberation="All three bring lovely notes for a music lover.",
            santa_quote="Ho ho ho! Clear music every single day wins!",
            why_selected="These studio headphones fit their love of music and deliver lasting quality under ₹4,000.",
            interest_match_explanation="Matches their music passion.",
            budget_fit_explanation="Fits comfortably inside ₹4,000.",
            why_won_against_others="Balances daily joy and reliability.",
            evaluation_breakdown=[
                EvaluationCriterion(criterion="Budget Fit", rating_label="Strong", summary="Under cap"),
                EvaluationCriterion(criterion="Personal Relevance", rating_label="High", summary="Music fit"),
                EvaluationCriterion(criterion="Practical Value", rating_label="Excellent", summary="Daily use"),
                EvaluationCriterion(criterion="Emotional Significance", rating_label="Warm", summary="Thoughtful"),
                EvaluationCriterion(criterion="Originality", rating_label="Fresh", summary="Focused pick"),
            ],
        )

    async def fake_enrich(candidates):
        for c in candidates:
            c.image_url = f"https://example.com/{c.id}.jpg"

    monkeypatch.setattr("app.ai_engine._call_structured_with_retry", fake_llm)
    monkeypatch.setattr("app.ai_engine.enrich_candidates_with_images", fake_enrich)

    settings = Settings(gemini_api_key="test-key-123")
    req = GiftRequest(interests="Music and indie rock", budget=4000)
    res = await convene_live_ai_council(settings, req)

    names = [e.recommended_gift_name for e in res.elves]
    assert len(set(names)) == 3
    assert res.santa_decision.selected_gift_name == "Studio Monitor Wired Headphones"
    assert res.santa_decision.image_url == "https://example.com/gift-practical.jpg"
