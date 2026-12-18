from fastapi import APIRouter, HTTPException

from app.config import settings
from app.database import get_db
from app.deps import HrDep

router = APIRouter(prefix="/api/trades", tags=["trades"])


@router.get("")
def list_trades(_: HrDep):
    with get_db() as conn:
        rows = conn.execute("SELECT name FROM trades ORDER BY name").fetchall()
    return [r["name"] for r in rows]


@router.post("")
def add_trade(body: dict, _: HrDep):
    name = (body.get("name") or "").strip()
    if not name:
        raise HTTPException(400, "Enter a trade or work.")
    if settings.flow_demo:
        return {"ok": True, "name": name}
    with get_db() as conn:
        if conn.execute("SELECT id FROM trades WHERE name = ?", (name,)).fetchone():
            raise HTTPException(409, "This trade or work already exists.")
        conn.execute("INSERT INTO trades (name) VALUES (?)", (name,))
    return {"ok": True, "name": name}


@router.patch("/{name}")
def rename_trade(name: str, body: dict, _: HrDep):
    new_name = (body.get("name") or "").strip()
    if not new_name:
        raise HTTPException(400, "Enter a trade or work.")
    if settings.flow_demo:
        return {"ok": True, "name": new_name}
    with get_db() as conn:
        old = conn.execute("SELECT id FROM trades WHERE name = ?", (name,)).fetchone()
        if not old:
            raise HTTPException(404, "Role not found")
        if (
            new_name != name
            and conn.execute("SELECT id FROM trades WHERE name = ?", (new_name,)).fetchone()
        ):
            raise HTTPException(409, "This trade or work already exists.")
        conn.execute("UPDATE trades SET name = ? WHERE name = ?", (new_name, name))
        conn.execute(
            "UPDATE applicants SET trade = ? WHERE trade = ?", (new_name, name)
        )
    return {"ok": True, "name": new_name}


@router.delete("/{name}")
def delete_trade(name: str, _: HrDep):
    if settings.flow_demo:
        return {"ok": True}
    with get_db() as conn:
        row = conn.execute("SELECT id FROM trades WHERE name = ?", (name,)).fetchone()
        if not row:
            raise HTTPException(404, "Role not found")
        conn.execute("DELETE FROM trades WHERE name = ?", (name,))
    return {"ok": True}