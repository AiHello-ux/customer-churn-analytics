import base64
import hashlib
import hmac
import json
import os
import time
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

SECRET_KEY = os.getenv("KEEPLOOP_SECRET_KEY", "keeploop-dev-secret-key")
TOKEN_TTL_SECONDS = 60 * 60 * 24

USERS = {
    "admin": {
        "username": "admin",
        "password": "123",
        "name": "Admin",
        "role": "head",
        "title": "Head of Retention",
    },
    "analyst": {
        "username": "analyst",
        "password": "123",
        "name": "Analyst",
        "role": "analysis",
        "title": "Analytics Team",
    },
}

security = HTTPBearer()


def authenticate_user(username: str, password: str) -> dict | None:
    key = username.strip().lower()
    user = USERS.get(key)
    if not user:
        return None
    if not hmac.compare_digest(password, user["password"]):
        return None
    return {
        "username": user["username"],
        "name": user["name"],
        "role": user["role"],
        "title": user["title"],
    }


def _sign(payload_b64: str) -> str:
    sig = hmac.new(SECRET_KEY.encode("utf-8"), payload_b64.encode("utf-8"), hashlib.sha256).digest()
    return base64.urlsafe_b64encode(sig).decode("ascii").rstrip("=")


def create_access_token(user: dict) -> str:
    payload = {
        "sub": user["username"],
        "role": user["role"],
        "name": user["name"],
        "title": user["title"],
        "exp": int(time.time()) + TOKEN_TTL_SECONDS,
    }
    raw = json.dumps(payload, separators=(",", ":")).encode("utf-8")
    payload_b64 = base64.urlsafe_b64encode(raw).decode("ascii").rstrip("=")
    return f"{payload_b64}.{_sign(payload_b64)}"


def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)) -> dict:
    exc = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Invalid or expired credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    token = credentials.credentials
    if "." not in token:
        raise exc
    payload_b64, sig = token.split(".", 1)
    if not hmac.compare_digest(_sign(payload_b64), sig):
        raise exc

    padded = payload_b64 + "=" * (-len(payload_b64) % 4)
    try:
        payload = json.loads(base64.urlsafe_b64decode(padded).decode("utf-8"))
    except Exception:
        raise exc

    if payload.get("exp", 0) < int(time.time()):
        raise exc
    user = USERS.get(payload.get("sub", ""))
    if not user:
        raise exc
    return {
        "username": user["username"],
        "name": user["name"],
        "role": user["role"],
        "title": user["title"],
    }


def require_analysis(current_user: dict = Depends(get_current_user)) -> dict:
    if current_user["role"] != "analysis":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Analysis role required",
        )
    return current_user
