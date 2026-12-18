from fastapi import APIRouter, HTTPException, status

from app.auth import create_access_token, hash_password, verify_password
from app.database import get_db
from app.schemas import HrLogin, HrRegister, TokenResponse

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/register", response_model=TokenResponse)
def register(body: HrRegister):
    with get_db() as conn:
        if conn.execute(
            "SELECT id FROM hr_users WHERE email = ?", (body.email.lower(),)
        ).fetchone():
            raise HTTPException(status.HTTP_409_CONFLICT, "Email already registered")
        conn.execute(
            "INSERT INTO hr_users (username, email, password_hash) VALUES (?,?,?)",
            (body.username, body.email.lower(), hash_password(body.password)),
        )
        user = conn.execute(
            "SELECT id, username, email FROM hr_users WHERE email = ?",
            (body.email.lower(),),
        ).fetchone()
    token = create_access_token(str(user["id"]), {"role": "hr", "email": user["email"]})
    return TokenResponse(
        access_token=token,
        user={"id": user["id"], "username": user["username"], "email": user["email"]},
    )


@router.post("/login", response_model=TokenResponse)
def login(body: HrLogin):
    with get_db() as conn:
        user = conn.execute(
            "SELECT * FROM hr_users WHERE email = ?", (body.email.lower(),)
        ).fetchone()
    if not user or not verify_password(body.password, user["password_hash"]):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Invalid email or password")
    token = create_access_token(
        str(user["id"]), {"role": "hr", "email": user["email"]}
    )
    return TokenResponse(
        access_token=token,
        user={
            "id": user["id"],
            "username": user["username"],
            "email": user["email"],
        },
    )