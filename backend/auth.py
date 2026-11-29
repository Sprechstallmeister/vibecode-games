import hashlib
import hmac
import os
import secrets
import time
import jwt
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from backend.database import get_conn
from backend.mailer import send_otp_email

JWT_SECRET = os.getenv("JWT_SECRET", "change-me-in-production-secret-key")
JWT_ALGORITHM = "HS256"

ACCESS_TOKEN_TTL = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "15")) * 60
REFRESH_TOKEN_TTL = int(os.getenv("REFRESH_TOKEN_EXPIRE_DAYS", "7")) * 86400
OTP_TTL = int(os.getenv("OTP_EXPIRE_MINUTES", "10")) * 60
OTP_COOLDOWN = int(os.getenv("OTP_COOLDOWN_SECONDS", "60"))
OTP_MAX_ATTEMPTS = int(os.getenv("OTP_MAX_ATTEMPTS", "5"))

security = HTTPBearer()


def _hash_value(value: str) -> str:
    return hashlib.sha256(value.encode("utf-8")).hexdigest()


def _create_access_token(user_id: int, email: str) -> str:
    now = int(time.time())
    payload = {
        "sub": str(user_id),
        "email": email,
        "iat": now,
        "exp": now + ACCESS_TOKEN_TTL,
        "type": "access",
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)


def _issue_token_pair(conn, user_id: int, email: str) -> dict:
    now = int(time.time())
    access_token = _create_access_token(user_id, email)
    refresh_token = secrets.token_urlsafe(48)

    conn.execute(
        """
        INSERT INTO refresh_tokens (user_id, token_hash, expires_at, revoked, created_at)
        VALUES (?, ?, ?, 0, ?)
        """,
        (user_id, _hash_value(refresh_token), now + REFRESH_TOKEN_TTL, now),
    )
    return {
        "access_token": access_token,
        "refresh_token": refresh_token,
        "token_type": "bearer",
        "expires_in": ACCESS_TOKEN_TTL,
    }


def request_otp(email: str) -> None:
    email = email.strip().lower()
    now = int(time.time())

    with get_conn() as conn:
        last = conn.execute(
            "SELECT created_at FROM otp_codes WHERE email = ? ORDER BY id DESC LIMIT 1",
            (email,),
        ).fetchone()

        if last and (now - last["created_at"]) < OTP_COOLDOWN:
            wait = OTP_COOLDOWN - (now - last["created_at"])
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail=f"Подождите {wait} сек. перед повторной отправкой кода.",
            )

        # Аннулируем старые неиспользованные коды для этого email
        conn.execute(
            "UPDATE otp_codes SET used = 1 WHERE email = ? AND used = 0",
            (email,),
        )

        code = f"{secrets.randbelow(1_000_000):06d}"
        conn.execute(
            """
            INSERT INTO otp_codes (email, code_hash, expires_at, attempts, used, created_at)
            VALUES (?, ?, ?, 0, 0, ?)
            """,
            (email, _hash_value(code), now + OTP_TTL, now),
        )

    try:
        send_otp_email(email, code)
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"Не удалось отправить письмо: {exc}",
        )


def verify_otp(email: str, code: str) -> dict:
    email = email.strip().lower()
    code = code.strip()
    now = int(time.time())

    with get_conn() as conn:
        row = conn.execute(
            """
            SELECT * FROM otp_codes
            WHERE email = ? AND used = 0
            ORDER BY id DESC LIMIT 1
            """,
            (email,),
        ).fetchone()

        if not row:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Активный код не найден. Запросите новый.",
            )

        if now > row["expires_at"]:
            conn.execute("UPDATE otp_codes SET used = 1 WHERE id = ?", (row["id"],))
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Срок действия кода истёк. Запросите новый.",
            )

        if row["attempts"] >= OTP_MAX_ATTEMPTS:
            conn.execute("UPDATE otp_codes SET used = 1 WHERE id = ?", (row["id"],))
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail="Превышено число попыток. Запросите новый код.",
            )

        if not hmac.compare_digest(row["code_hash"], _hash_value(code)):
            new_attempts = row["attempts"] + 1
            conn.execute(
                "UPDATE otp_codes SET attempts = ? WHERE id = ?",
                (new_attempts, row["id"]),
            )
            left = max(0, OTP_MAX_ATTEMPTS - new_attempts)
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Неверный код. Осталось попыток: {left}.",
            )

        # Код верный — помечаем использованным (повторно принять нельзя)
        conn.execute("UPDATE otp_codes SET used = 1 WHERE id = ?", (row["id"],))

        # Создаём пользователя при первом входе
        conn.execute(
            "INSERT OR IGNORE INTO users (email, created_at) VALUES (?, ?)",
            (email, now),
        )
        user = conn.execute(
            "SELECT id, email FROM users WHERE email = ?", (email,)
        ).fetchone()

        tokens = _issue_token_pair(conn, user["id"], user["email"])
        return {**tokens, "user": {"id": user["id"], "email": user["email"]}}


def refresh_tokens(refresh_token: str) -> dict:
    now = int(time.time())
    token_hash = _hash_value(refresh_token)

    with get_conn() as conn:
        row = conn.execute(
            """
            SELECT rt.id, rt.user_id, rt.expires_at, rt.revoked, u.email
            FROM refresh_tokens rt
            JOIN users u ON u.id = rt.user_id
            WHERE rt.token_hash = ?
            """,
            (token_hash,),
        ).fetchone()

        if not row or row["revoked"] == 1 or now > row["expires_at"]:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Сессия недействительна или истекла. Войдите заново.",
            )

        # Ротация refresh-токена: старый аннулируем, выдаём новую пару
        conn.execute("UPDATE refresh_tokens SET revoked = 1 WHERE id = ?", (row["id"],))
        tokens = _issue_token_pair(conn, row["user_id"], row["email"])
        return {**tokens, "user": {"id": row["user_id"], "email": row["email"]}}


def revoke_refresh_token(refresh_token: str) -> None:
    token_hash = _hash_value(refresh_token)
    with get_conn() as conn:
        conn.execute(
            "UPDATE refresh_tokens SET revoked = 1 WHERE token_hash = ?",
            (token_hash,),
        )


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
) -> dict:
    token = credentials.credentials
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        if payload.get("type") != "access":
            raise HTTPException(status_code=401, detail="Invalid token type")
        return {"id": int(payload["sub"]), "email": payload["email"]}
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Access token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid access token")
