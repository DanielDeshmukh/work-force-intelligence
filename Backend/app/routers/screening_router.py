import base64
import json
from datetime import datetime, timezone

from fastapi import APIRouter, HTTPException, Request
from urllib.parse import unquote

from app.applicant_utils import applicant_row_to_dict, invite_payload_from_row, screening_token
from app.config import settings
from app.database import dumps, get_db, loads
from app.schemas import ScreeningDraft, ScreeningLogin, ScreeningSubmit
from app.seed_data import TRADES

router = APIRouter(prefix="/api/screening", tags=["screening"])


def parse_token(token: str) -> tuple[str, dict | None]:
    token = unquote(token)
    if "." not in token:
        raise HTTPException(400, "Invalid screening token")
    h, payload_part = token.split(".", 1)
    pad = "=" * ((4 - len(payload_part) % 4) % 4)
    try:
        raw = base64.urlsafe_b64decode(payload_part + pad).decode("utf-8")
        payload = json.loads(raw)
    except (ValueError, json.JSONDecodeError):
        payload = None
    return h, payload


@router.get("/meta")
def screening_meta():
    from app.screening_questions import QS, SAL, SECS

    return {"trades": TRADES, "sections": SECS, "questions": QS, "salaryBands": SAL}


@router.get("/demo-link")
def demo_link(request: Request):
    with get_db() as conn:
        row = conn.execute(
            "SELECT * FROM applicants WHERE progress < 6 ORDER BY CAST(SUBSTR(id, 5) AS INTEGER) LIMIT 1"
        ).fetchone()
        if not row:
            row = conn.execute(
                "SELECT * FROM applicants ORDER BY CAST(SUBSTR(id, 5) AS INTEGER) LIMIT 1"
            ).fetchone()
    if not row:
        raise HTTPException(404, "No applicants in database")
    base = request.headers.get("origin") or "http://127.0.0.1:5174"
    token, url = screening_token(row, base)
    return {
        "token": token,
        "screening_url": url,
        "applicant_id": row["id"],
    }


@router.get("/resolve/{token}")
def resolve_token(token: str):
    h, payload = parse_token(token)
    with get_db() as conn:
        row = conn.execute(
            "SELECT * FROM applicants WHERE hash = ?", (h,)
        ).fetchone()
    if not row:
        raise HTTPException(404, "Invalid or expired invite")
    invite = invite_payload_from_row(row)
    if not settings.flow_demo and payload and payload.get("em") and payload["em"] != invite["em"]:
        raise HTTPException(400, "Token mismatch")
    draft = None
    submitted = False
    submitted_at = None
    if not settings.flow_demo:
        with get_db() as conn:
            dr = conn.execute(
                "SELECT payload_json FROM screening_drafts WHERE applicant_hash = ?", (h,)
            ).fetchone()
            if dr:
                draft = loads(dr["payload_json"], {})
            sub = conn.execute(
                "SELECT submitted_at FROM screening_submissions WHERE applicant_id = ?",
                (row["id"],),
            ).fetchone()
            submitted = bool(sub)
            submitted_at = sub["submitted_at"] if sub else None
    return {
        "invite": invite,
        "applicant": applicant_row_to_dict(row),
        "draft": draft,
        "submitted": submitted,
        "submitted_at": submitted_at,
    }


@router.post("/login/{token}")
def screening_login(token: str, body: ScreeningLogin):
    if settings.flow_demo:
        return {"ok": True, "applicant_id": "demo"}
    h, _ = parse_token(token)
    with get_db() as conn:
        row = conn.execute(
            "SELECT * FROM applicants WHERE hash = ?", (h,)
        ).fetchone()
    if not row:
        raise HTTPException(404, "Invalid invite")
    if body.email.lower() != row["email"].lower() or body.password != row["pass"]:
        raise HTTPException(401, "Invalid email or password")
    return {"ok": True, "applicant_id": row["id"]}


@router.put("/draft/{token}")
def save_draft(token: str, body: ScreeningDraft):
    if settings.flow_demo:
        return {"ok": True}
    h, _ = parse_token(token)
    with get_db() as conn:
        if not conn.execute(
            "SELECT id FROM applicants WHERE hash = ?", (h,)
        ).fetchone():
            raise HTTPException(404, "Invalid invite")
        conn.execute(
            """
            INSERT INTO screening_drafts (applicant_hash, payload_json)
            VALUES (?,?)
            ON CONFLICT(applicant_hash) DO UPDATE SET payload_json = excluded.payload_json
            """,
            (h, dumps({"step": body.step, "data": body.data})),
        )
    return {"ok": True}


@router.post("/submit/{token}")
def submit_screening(token: str, body: ScreeningSubmit):
    if settings.flow_demo:
        now = datetime.now(timezone.utc).isoformat()
        return {"ok": True, "submitted_at": now}
    h, _ = parse_token(token)
    with get_db() as conn:
        row = conn.execute(
            "SELECT * FROM applicants WHERE hash = ?", (h,)
        ).fetchone()
        if not row:
            raise HTTPException(404, "Invalid invite")
        now = datetime.now(timezone.utc).isoformat()
        conn.execute(
            """
            INSERT INTO screening_submissions (applicant_id, submitted_json, submitted_at)
            VALUES (?,?,?)
            ON CONFLICT(applicant_id) DO UPDATE SET submitted_json = excluded.submitted_json,
            submitted_at = excluded.submitted_at
            """,
            (row["id"], dumps(body.model_dump()), now),
        )
        face = body.face_score if body.face_score is not None else row["face_match"]
        conn.execute(
            """
            UPDATE applicants SET progress = 6, face_match = ?, trade_match = COALESCE(?, trade_match)
            WHERE id = ?
            """,
            (
                face,
                body.details.get("trade_match") if body.details else None,
                row["id"],
            ),
        )
        conn.execute(
            "DELETE FROM screening_drafts WHERE applicant_hash = ?", (h,)
        )
    return {"ok": True, "submitted_at": now}