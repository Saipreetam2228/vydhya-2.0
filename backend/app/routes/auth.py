import os

from pydantic import BaseModel, Field
from google.auth.transport import requests as google_requests
from google.oauth2 import id_token
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.security import (
    verify_password,
    create_access_token,
    hash_password,
    require_admin,
    get_current_user,
)
from app.models.admin import AdminUser
from app.models.user import AppUser
from app.schemas.auth import GoogleLoginRequest, LoginRequest, TokenResponse, PasswordChangeRequest

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/login", response_model=TokenResponse)
def login(request: LoginRequest, db: Session = Depends(get_db)):
    """
    Authenticate an admin and return a JWT token with role = "admin".
    """
    admin = db.query(AdminUser).filter(
        AdminUser.email == request.email
    ).first()

    if not admin:  # an invited person who has set a password
        member = db.query(AppUser).filter(AppUser.email == request.email.lower()).first()
        if member and member.password_hash and verify_password(request.password, member.password_hash):
            token = create_access_token(data={"sub": str(member.id), "email": member.email, "role": "user"})
            return TokenResponse(
                access_token=token,
                user={"id": member.id, "name": member.name, "email": member.email, "role": "user"},
            )

    if not admin or not verify_password(request.password, admin.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )

    token = create_access_token(
        data={"sub": str(admin.id), "email": admin.email, "role": "admin"}
    )

    return TokenResponse(
        access_token=token,
        user={
            "id": admin.id,
            "name": admin.name,
            "email": admin.email,
            "role": "admin",
        },
    )


@router.get("/google/config")
def google_config():
    return {"client_id": os.getenv("GOOGLE_CLIENT_ID", "").strip()}


@router.post("/google", response_model=TokenResponse)
def google_login(request: GoogleLoginRequest, db: Session = Depends(get_db)):
    """Verify Google's sign-in token and open the person's private workspace."""
    client_id = os.getenv("GOOGLE_CLIENT_ID")
    if not client_id:
        raise HTTPException(status_code=503, detail="Google sign-in is not set up yet")
    try:
        info = id_token.verify_oauth2_token(
            request.credential, google_requests.Request(), client_id
        )
    except ValueError:
        raise HTTPException(status_code=401, detail="Google sign-in failed")
    if not info.get("email_verified"):
        raise HTTPException(status_code=401, detail="Google email is not verified")

    email = info["email"].lower()
    user = db.query(AppUser).filter(AppUser.email == email).first()
    if not user or user.google_sub not in (info["sub"], "pending:" + email):
        raise HTTPException(status_code=403, detail="You have not been invited yet")
    if user.google_sub != info["sub"]:
        user.google_sub = info["sub"]
        db.commit()

    token = create_access_token(
        data={"sub": str(user.id), "email": user.email, "role": "user"}
    )
    return TokenResponse(
        access_token=token,
        user={"id": user.id, "name": user.name, "email": user.email, "role": "user"},
    )


@router.post("/guest", response_model=TokenResponse)
def guest_login():
    """
    Passwordless view-only access. The token carries role = "guest",
    so every write route (add / edit / delete) refuses it with 403.
    """
    token = create_access_token(
        data={"sub": "guest", "email": "guest@vydhya.app", "role": "guest"}
    )
    return TokenResponse(
        access_token=token,
        user={
            "id": 0,
            "name": "Guest Viewer",
            "email": "guest@vydhya.app",
            "role": "guest",
        },
    )


@router.post("/change-password")
def change_password(
    request: PasswordChangeRequest,
    db: Session = Depends(get_db),
    current=Depends(require_admin),
):
    """
    Change the logged-in admin's password after checking the current one.
    """
    admin = db.query(AdminUser).filter(
        AdminUser.id == int(current["sub"])
    ).first()
    if not admin:
        raise HTTPException(status_code=404, detail="Admin not found")

    if not verify_password(request.current_password, admin.password_hash):
        raise HTTPException(status_code=400, detail="Current password is incorrect")

    admin.password_hash = hash_password(request.new_password)
    db.commit()
    return {"message": "Password updated successfully"}


class NewPassword(BaseModel):
    password: str = Field(min_length=8, max_length=72)


@router.post("/set-password")
def set_password(data: NewPassword, db: Session = Depends(get_db), current=Depends(get_current_user)):
    """A signed-in member creates or resets their own password."""
    if current.get("role") != "user":
        raise HTTPException(status_code=403, detail="Members only")
    member = db.query(AppUser).filter(AppUser.id == int(current["sub"])).first()
    if member.parent_id:
        member = db.get(AppUser, member.parent_id)
    member.password_hash = hash_password(data.password)
    db.commit()
    return {"message": "Password saved"}
