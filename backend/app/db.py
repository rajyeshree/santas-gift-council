import json
import sqlite3
from pathlib import Path
from typing import Optional
from uuid import uuid4

from app.config import get_settings
from app.schemas import CouncilResponse, HistoryItem, SavedGiftRecord


def _get_connection() -> sqlite3.Connection:
    settings = get_settings()
    db_path = Path(settings.database_path)
    db_path.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(str(db_path))
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> None:
    with _get_connection() as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS saved_gifts (
                id TEXT PRIMARY KEY,
                recipient_label TEXT NOT NULL,
                interests TEXT NOT NULL,
                budget INTEGER NOT NULL,
                occasion TEXT,
                selected_gift_name TEXT NOT NULL,
                estimated_price_inr INTEGER NOT NULL,
                category TEXT NOT NULL,
                winning_elf_id TEXT NOT NULL,
                mode TEXT NOT NULL,
                created_at TEXT NOT NULL,
                payload_json TEXT NOT NULL
            )
            """
        )
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS recommendation_history (
                id TEXT PRIMARY KEY,
                recipient_label TEXT NOT NULL,
                interests TEXT NOT NULL,
                budget INTEGER NOT NULL,
                selected_gift_name TEXT NOT NULL,
                estimated_price_inr INTEGER NOT NULL,
                mode TEXT NOT NULL,
                created_at TEXT NOT NULL,
                payload_json TEXT NOT NULL
            )
            """
        )
        conn.commit()


def record_history(council: CouncilResponse) -> None:
    recipient = council.request.recipient_name or "Special Recipient"
    with _get_connection() as conn:
        conn.execute(
            """
            INSERT OR REPLACE INTO recommendation_history (
                id, recipient_label, interests, budget, selected_gift_name,
                estimated_price_inr, mode, created_at, payload_json
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                council.session_id,
                recipient,
                council.request.interests,
                council.request.budget,
                council.santa_decision.selected_gift_name,
                council.santa_decision.estimated_price_inr,
                council.mode,
                council.created_at,
                council.model_dump_json(),
            ),
        )
        conn.commit()


def list_history(limit: int = 25) -> list[HistoryItem]:
    with _get_connection() as conn:
        rows = conn.execute(
            """
            SELECT id, recipient_label, interests, budget, selected_gift_name,
                   estimated_price_inr, mode, created_at, payload_json
            FROM recommendation_history
            ORDER BY created_at DESC
            LIMIT ?
            """,
            (limit,),
        ).fetchall()

    items: list[HistoryItem] = []
    for row in rows:
        council = CouncilResponse.model_validate_json(row["payload_json"])
        items.append(
            HistoryItem(
                id=row["id"],
                recipient_label=row["recipient_label"],
                interests=row["interests"],
                budget=row["budget"],
                selected_gift_name=row["selected_gift_name"],
                estimated_price_inr=row["estimated_price_inr"],
                mode=row["mode"],
                created_at=row["created_at"],
                council_result=council,
            )
        )
    return items


def save_gift(recipient_label: str, council: CouncilResponse) -> SavedGiftRecord:
    gift_id = f"gift_{uuid4().hex[:12]}"
    clean_label = " ".join(recipient_label.split()).strip() or "Special Recipient"
    with _get_connection() as conn:
        conn.execute(
            """
            INSERT INTO saved_gifts (
                id, recipient_label, interests, budget, occasion,
                selected_gift_name, estimated_price_inr, category,
                winning_elf_id, mode, created_at, payload_json
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                gift_id,
                clean_label,
                council.request.interests,
                council.request.budget,
                council.request.occasion,
                council.santa_decision.selected_gift_name,
                council.santa_decision.estimated_price_inr,
                council.santa_decision.category,
                council.santa_decision.winning_elf_id,
                council.mode,
                council.created_at,
                council.model_dump_json(),
            ),
        )
        conn.commit()

    return SavedGiftRecord(
        id=gift_id,
        recipient_label=clean_label,
        interests=council.request.interests,
        budget=council.request.budget,
        occasion=council.request.occasion,
        selected_gift_name=council.santa_decision.selected_gift_name,
        estimated_price_inr=council.santa_decision.estimated_price_inr,
        category=council.santa_decision.category,
        winning_elf_id=council.santa_decision.winning_elf_id,
        mode=council.mode,
        created_at=council.created_at,
        council_result=council,
    )


def list_saved_gifts() -> list[SavedGiftRecord]:
    with _get_connection() as conn:
        rows = conn.execute(
            """
            SELECT id, recipient_label, interests, budget, occasion,
                   selected_gift_name, estimated_price_inr, category,
                   winning_elf_id, mode, created_at, payload_json
            FROM saved_gifts
            ORDER BY created_at DESC
            """
        ).fetchall()

    results: list[SavedGiftRecord] = []
    for row in rows:
        council = CouncilResponse.model_validate(json.loads(row["payload_json"]))
        results.append(
            SavedGiftRecord(
                id=row["id"],
                recipient_label=row["recipient_label"],
                interests=row["interests"],
                budget=row["budget"],
                occasion=row["occasion"],
                selected_gift_name=row["selected_gift_name"],
                estimated_price_inr=row["estimated_price_inr"],
                category=row["category"],
                winning_elf_id=row["winning_elf_id"],
                mode=row["mode"],
                created_at=row["created_at"],
                council_result=council,
            )
        )
    return results


def delete_saved_gift(gift_id: str) -> bool:
    with _get_connection() as conn:
        cursor = conn.execute("DELETE FROM saved_gifts WHERE id = ?", (gift_id,))
        conn.commit()
        return cursor.rowcount > 0


def delete_history_item(item_id: str) -> bool:
    with _get_connection() as conn:
        cursor = conn.execute("DELETE FROM recommendation_history WHERE id = ?", (item_id,))
        conn.commit()
        return cursor.rowcount > 0


def get_saved_gift(gift_id: str) -> Optional[SavedGiftRecord]:
    with _get_connection() as conn:
        row = conn.execute("SELECT * FROM saved_gifts WHERE id = ?", (gift_id,)).fetchone()
    if not row:
        return None
    return SavedGiftRecord(
        id=row["id"],
        recipient_label=row["recipient_label"],
        interests=row["interests"],
        budget=row["budget"],
        occasion=row["occasion"],
        selected_gift_name=row["selected_gift_name"],
        estimated_price_inr=row["estimated_price_inr"],
        category=row["category"],
        winning_elf_id=row["winning_elf_id"],
        mode=row["mode"],
        created_at=row["created_at"],
        council_result=CouncilResponse.model_validate_json(row["payload_json"]),
    )
