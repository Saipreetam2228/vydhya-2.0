from datetime import datetime, timedelta
from typing import Optional
from jose import JWTError, jwt
import bcrypt
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session
from app.core.config import settings
from app.core.database import get_db
from app.models.user import AppUser
from app.core import scope  # noqa: F401  (turns on workspace privacy)


# Bearer token extractor
bearer_scheme = HTTPBearer()

def _to_bytes(password: str) -> bytes:
    # bcrypt only reads the first 72 bytes of a password
    return password.encode("utf-8")[:72]

def hash_password(password: str) -> str:
    return bcrypt.hashpw(_to_bytes(password), bcrypt.gensalt()).decode("utf-8")

def verify_password(plain: str, hashed: str) -> bool:
    try:
        return bcrypt.checkpw(_to_bytes(plain), hashed.encode("utf-8"))
    except ValueError:
        return False

def create_access_token(
    data: dict,
    expires_delta: Optional[timedelta] = None
) -> str:
    to_encode = data.copy()
    expire = datetime.utcnow() + (
        expires_delta
        or timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    )
    to_encode.update({"exp": expire})
    return jwt.encode(
        to_encode,
        settings.SECRET_KEY,
        algorithm=settings.ALGORITHM
    )

def decode_token(token: str) -> dict:
    try:
        payload = jwt.decode(
            token,
            settings.SECRET_KEY,
            algorithms=[settings.ALGORITHM]
        )
        return payload
    except JWTError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
            headers={"WWW-Authenticate": "Bearer"},
        )

def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme),
    db: Session = Depends(get_db),
):
    """
    FastAPI dependency injected into every protected route.
    Extracts and validates the JWT token from the Authorization header.
    """
    user = decode_token(credentials.credentials)
    scoped = user.get("role") in ("user", "viewer")
    if scoped and not db.query(AppUser.id).filter(AppUser.id == int(user["sub"]), AppUser.deleted.is_(False)).first():
        raise HTTPException(status_code=401, detail="This workspace was removed")
    db.info["owner"] = int(user["sub"]) if scoped else None
    return user


def require_admin(user: dict = Depends(get_current_user)):
    """
    Use on every route that changes data. Guests (role = "guest") are
    refused with 403; only tokens issued to a real admin get through.
    """
    if user.get("role") != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This account is view-only. Admin access is required.",
        )
    return user


def require_writer(user: dict = Depends(get_current_user)):
    """Admin, or a Google user working inside their own workspace."""
    if user.get("role") not in ("admin", "user"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This account is view-only.",
        )
    return user
