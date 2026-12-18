import secrets
import string
from app.database import get_db
from app.seed_data import CANDS_RAW, EXPD, LOCD, TRADES


def gen_pw(length: int = 8) -> str:
    alphabet = string.ascii_letters + string.digits
    return "".join(secrets.choice(alphabet) for _ in range(length))


def gen_hash() -> str:
    return secrets.token_hex(10)


def seed_if_empty():
    with get_db() as conn:
        if conn.execute("SELECT COUNT(*) FROM applicants").fetchone()[0] > 0:
            return
        for trade in TRADES:
            conn.execute(
                "INSERT OR IGNORE INTO trades (name) VALUES (?)", (trade,)
            )
        for i, c in enumerate(CANDS_RAW):
            city, state = LOCD[i]
            exp = EXPD[i]
            phone = "9" + str(((i + 3) * 48271937) % 1_000_000_000).zfill(9)
            extra = {}
            for k in ("src", "fr", "fl", "abs"):
                if k in c:
                    extra[k] = c[k]
            conn.execute(
                """
                INSERT INTO applicants (
                    id, name, email, trade, experience, geo, progress, trade_match,
                    face_match, aadhaar_status, pan_status, updated_label, hash, pass,
                    phone, city, state, absent, extra_json
                ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
                """,
                (
                    c["id"],
                    c["n"],
                    c["em"],
                    c["t"],
                    exp,
                    c["geo"],
                    c["g"],
                    c["m"],
                    c.get("face", 0),
                    c.get("aad", "Pending"),
                    c.get("pan", "Pending"),
                    c.get("d", ""),
                    gen_hash(),
                    gen_pw(),
                    phone,
                    city,
                    state,
                    c.get("abs", 0),
                    __import__("json").dumps(extra),
                ),
            )