from fastapi import APIRouter, HTTPException, Query, Request

from app.applicant_utils import applicant_row_to_dict, screening_token
from app.config import settings
from app.database import get_db, loads
from app.deps import HrDep
from app.schemas import ApplicantCreate, ApplicantOut, InviteResponse
from app.seed import gen_hash, gen_pw

router = APIRouter(prefix="/api/applicants", tags=["applicants"])


def _next_id(conn) -> str:
    row = conn.execute(
        "SELECT id FROM applicants ORDER BY CAST(SUBSTR(id, 5) AS INTEGER) DESC LIMIT 1"
    ).fetchone()
    if not row:
        return "OWI-1001"
    n = int(row["id"].split("-")[1]) + 1
    return f"OWI-{n}"


@router.get("", response_model=list[ApplicantOut])
def list_applicants(_: HrDep, q: str | None = None, trade: str | None = None):
    sql = "SELECT * FROM applicants WHERE 1=1"
    params: list = []
    if q:
        sql += " AND (name LIKE ? OR email LIKE ? OR id LIKE ?)"
        like = f"%{q}%"
        params.extend([like, like, like])
    if trade:
        sql += " AND trade = ?"
        params.append(trade)
    sql += " ORDER BY CAST(SUBSTR(id, 5) AS INTEGER)"
    with get_db() as conn:
        rows = conn.execute(sql, params).fetchall()
    return [ApplicantOut.model_validate(applicant_row_to_dict(r)) for r in rows]


@router.get("/{applicant_id}/submission")
def get_submission(applicant_id: str, _: HrDep):
    with get_db() as conn:
        row = conn.execute(
            "SELECT submitted_json FROM screening_submissions WHERE applicant_id = ?",
            (applicant_id,),
        ).fetchone()
    if not row:
        raise HTTPException(404, "No submission yet")
    return loads(row["submitted_json"], {})


@router.get("/{applicant_id}", response_model=ApplicantOut)
def get_applicant(applicant_id: str, _: HrDep):
    with get_db() as conn:
        row = conn.execute(
            "SELECT * FROM applicants WHERE id = ?", (applicant_id,)
        ).fetchone()
    if not row:
        raise HTTPException(404, "Applicant not found")
    return ApplicantOut.model_validate(applicant_row_to_dict(row))


@router.post("", response_model=ApplicantOut)
def create_applicant(body: ApplicantCreate, _: HrDep):
    if settings.flow_demo:
        with get_db() as conn:
            row = conn.execute(
                "SELECT * FROM applicants ORDER BY CAST(SUBSTR(id, 5) AS INTEGER) LIMIT 1"
            ).fetchone()
        d = applicant_row_to_dict(row)
        d.update(
            name=body.name or d["name"],
            email=(body.email or d["email"]).lower(),
            trade=body.trade or d["trade"],
            experience=body.experience or d.get("experience") or "",
            geo=body.geo or d.get("geo") or "Not required",
            phone=body.phone or d.get("phone") or "",
            city=body.city or d.get("city") or "",
            state=body.state or d.get("state") or "",
        )
        return ApplicantOut.model_validate(d)

    with get_db() as conn:
        new_id = _next_id(conn)
        conn.execute(
            """
            INSERT INTO applicants (
                id, name, email, trade, experience, geo, progress, hash, pass,
                phone, city, state
            ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)
            """,
            (
                new_id,
                body.name,
                body.email.lower(),
                body.trade,
                body.experience,
                body.geo,
                0,
                gen_hash(),
                gen_pw(),
                body.phone,
                body.city,
                body.state,
            ),
        )
        row = conn.execute(
            "SELECT * FROM applicants WHERE id = ?", (new_id,)
        ).fetchone()
    return ApplicantOut.model_validate(applicant_row_to_dict(row))


@router.post("/{applicant_id}/invite", response_model=InviteResponse)
def invite_applicant(
    applicant_id: str,
    request: Request,
    _: HrDep,
    frontend_origin: str | None = Query(None),
):
    with get_db() as conn:
        row = conn.execute(
            "SELECT * FROM applicants WHERE id = ?", (applicant_id,)
        ).fetchone()
        if not row:
            raise HTTPException(404, "Applicant not found")
        if not settings.flow_demo and not row["hash"]:
            h = gen_hash()
            conn.execute(
                "UPDATE applicants SET hash = ? WHERE id = ?", (h, applicant_id)
            )
            row = conn.execute(
                "SELECT * FROM applicants WHERE id = ?", (applicant_id,)
            ).fetchone()
    base = frontend_origin or request.headers.get("origin") or "http://127.0.0.1:5174"
    token, url = screening_token(row, base)
    return InviteResponse(
        applicant=ApplicantOut.model_validate(applicant_row_to_dict(row)),
        screening_url=url,
        token=token,
    )


@router.delete("/{applicant_id}")
def delete_applicant(applicant_id: str, _: HrDep):
    if settings.flow_demo:
        return {"ok": True}
    with get_db() as conn:
        row = conn.execute(
            "SELECT id FROM applicants WHERE id = ?", (applicant_id,)
        ).fetchone()
        if not row:
            raise HTTPException(404, "Applicant not found")
        full = conn.execute(
            "SELECT hash FROM applicants WHERE id = ?", (applicant_id,)
        ).fetchone()
        if full and full["hash"]:
            conn.execute(
                "DELETE FROM screening_drafts WHERE applicant_hash = ?",
                (full["hash"],),
            )
        conn.execute(
            "DELETE FROM screening_submissions WHERE applicant_id = ?", (applicant_id,)
        )
        conn.execute("DELETE FROM applicants WHERE id = ?", (applicant_id,))
    return {"ok": True}


@router.patch("/{applicant_id}")
def patch_applicant(applicant_id: str, _: HrDep, body: dict):
    if settings.flow_demo:
        return {"ok": True}
    allowed = {
        "name",
        "email",
        "trade",
        "experience",
        "geo",
        "progress",
        "trade_match",
        "face_match",
        "aadhaar_status",
        "pan_status",
        "updated_label",
        "phone",
        "city",
        "state",
        "absent",
    }
    updates = {k: v for k, v in body.items() if k in allowed}
    if not updates:
        return {"ok": True}
    set_clause = ", ".join(f"{k} = ?" for k in updates)
    with get_db() as conn:
        conn.execute(
            f"UPDATE applicants SET {set_clause} WHERE id = ?",
            (*updates.values(), applicant_id),
        )
    return {"ok": True}