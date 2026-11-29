import os
from contextlib import asynccontextmanager
from fastapi import Depends, FastAPI
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, EmailStr, Field

from backend.auth import (
    get_current_user,
    refresh_tokens,
    request_otp,
    revoke_refresh_token,
    verify_otp,
)
from backend.database import init_db


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    yield


app = FastAPI(title="VibeCoder Games API", lifespan=lifespan)


class EmailRequest(BaseModel):
    email: EmailStr


class VerifyCodeRequest(BaseModel):
    email: EmailStr
    code: str = Field(..., min_length=6, max_length=6)


class RefreshRequest(BaseModel):
    refresh_token: str


@app.get("/api/health")
def health():
    return {"status": "ok"}


@app.post("/api/auth/request-code")
def api_request_code(body: EmailRequest):
    request_otp(body.email)
    return {"message": "Код отправлен на указанный email."}


@app.post("/api/auth/verify-code")
def api_verify_code(body: VerifyCodeRequest):
    return verify_otp(body.email, body.code)


@app.post("/api/auth/refresh")
def api_refresh(body: RefreshRequest):
    return refresh_tokens(body.refresh_token)


@app.post("/api/auth/logout")
def api_logout(body: RefreshRequest):
    revoke_refresh_token(body.refresh_token)
    return {"message": "Вы успешно вышли из аккаунта."}


@app.get("/api/auth/me")
def api_me(user: dict = Depends(get_current_user)):
    return {"user": user}


# Раздаём фронтенд (если папка уже создана)
FRONTEND_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "frontend")
if os.path.isdir(FRONTEND_DIR):
    app.mount("/", StaticFiles(directory=FRONTEND_DIR, html=True), name="frontend")
