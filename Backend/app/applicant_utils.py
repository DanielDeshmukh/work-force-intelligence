import base64
import json
from urllib.parse import quote

from app.database import loads


def applicant_row_to_dict(row) -> dict:
    d = dict(row)
    extra = loads(d.pop("extra_json", "{}"), {})
    d["extra"] = extra
    d["pass"] = d.get("pass") or ""
    if "pass_" in d:
        del d["pass_"]
    return d


def invite_payload_from_row(row) -> dict:
    d = applicant_row_to_dict(row)
    return {
        "h": d["hash"],
        "id": d["id"],
        "n": d["name"],
        "em": d["email"],
        "pass": d["pass"],
        "t": d["trade"],
        "exp": d.get("experience") or "",
        "mob": d.get("phone") or "",
        "cc": "IN +91",
        "country": "India",
        "state": d.get("state") or "",
        "dist": "",
        "city": d.get("city") or "",
        "addr": "",
        "pin": "",
        "geo": d.get("geo") or "Not required",
    }


def b64url(data: str) -> str:
    enc = base64.urlsafe_b64encode(data.encode("utf-8")).decode("ascii")
    return enc.rstrip("=")


def screening_token(row, base_url: str) -> tuple[str, str]:
    payload = invite_payload_from_row(row)
    h = payload["h"]
    token = f"{h}.{b64url(json.dumps(payload, ensure_ascii=False))}"
    url = f"{base_url.rstrip('/')}/screening/{quote(token, safe='')}"
    return token, url