from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response

from app.ai_engine import AIServiceError, convene_live_ai_council
from app.config import get_settings
from app.db import (
    delete_history_item,
    delete_saved_gift,
    init_db,
    list_history,
    list_saved_gifts,
    record_history,
    save_gift,
)
from app.image_service import get_proxied_image_bytes
from app.schemas import (
    CouncilResponse,
    GiftRequest,
    HealthResponse,
    HistoryItem,
    SavedGiftRecord,
    SaveGiftPayload,
)


@asynccontextmanager
async def lifespan(_: FastAPI):
    init_db()
    yield


settings = get_settings()
app = FastAPI(
    title="Santa's Workshop — The Gift Council API",
    description="Multi-agent AI Christmas gift recommendation and elf debate engine.",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins + ["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health", response_model=HealthResponse)
def health_check() -> HealthResponse:
    cfg = get_settings()
    if cfg.has_live_ai:
        return HealthResponse(
            status="ok",
            ai_configured=True,
            mode="live_ai",
            model=cfg.gemini_model,
            message=f"Santa's AI Workshop is live using {cfg.gemini_model}.",
        )
    return HealthResponse(
        status="unconfigured",
        ai_configured=False,
        mode="demo",
        model=cfg.gemini_model,
        message="GEMINI_API_KEY is missing in backend/.env. Live Gemini AI cannot run until configured.",
    )


@app.post("/api/council/convene", response_model=CouncilResponse)
@app.post("/api/recommendations", response_model=CouncilResponse)
async def convene_council(payload: GiftRequest) -> CouncilResponse:
    cfg = get_settings()

    if not cfg.has_live_ai:
        raise HTTPException(
            status_code=503,
            detail={
                "error": "Live Gemini AI is not configured. Set GEMINI_API_KEY in backend/.env and try again.",
                "can_use_demo_fallback": False,
            },
        )

    try:
        result = await convene_live_ai_council(cfg, payload)
        record_history(result)
        return result
    except AIServiceError as exc:
        raise HTTPException(
            status_code=exc.status_code,
            detail={
                "error": exc.message,
                "can_use_demo_fallback": False,
            },
        ) from exc


@app.post("/api/council/reask", response_model=CouncilResponse)
async def reask_elves(payload: GiftRequest) -> CouncilResponse:
    """Re-run the gift council with optional refinement note and previously seen gifts excluded."""
    return await convene_council(payload)


@app.get("/api/image-proxy")
async def proxy_gift_image(url: str = Query(..., min_length=10, max_length=1000)) -> Response:
    """Serve verified gift photos cached by the resolver (prevents SSRF and hotlink errors)."""
    result = await get_proxied_image_bytes(url)
    if not result:
        raise HTTPException(status_code=404, detail="Image unavailable.")

    content, media_type = result
    return Response(
        content=content,
        media_type=media_type,
        headers={"Cache-Control": "public, max-age=86400"},
    )


@app.get("/api/gifts", response_model=list[SavedGiftRecord])
def get_saved_gifts() -> list[SavedGiftRecord]:
    return list_saved_gifts()


@app.post("/api/gifts", response_model=SavedGiftRecord, status_code=201)
def create_saved_gift(payload: SaveGiftPayload) -> SavedGiftRecord:
    return save_gift(payload.recipient_label, payload.council_result)


@app.delete("/api/gifts/{gift_id}")
def remove_saved_gift(gift_id: str) -> dict[str, bool]:
    deleted = delete_saved_gift(gift_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Saved gift not found.")
    return {"deleted": True}


@app.get("/api/history", response_model=list[HistoryItem])
def get_history(limit: int = 25) -> list[HistoryItem]:
    bounded = max(1, min(limit, 100))
    return list_history(limit=bounded)


@app.delete("/api/history/{item_id}")
def remove_history_item(item_id: str) -> dict[str, bool]:
    deleted = delete_history_item(item_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="History entry not found.")
    return {"deleted": True}
