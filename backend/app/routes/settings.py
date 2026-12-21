import os
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from app.core.database import get_db
from app.core.config import settings as app_settings
from app.core.security import require_admin
from app.models.admin import AdminUser

router = APIRouter(prefix="/settings", tags=["Settings"])


class ProfileUpdate(BaseModel):
    name: str
    email: str


def _current_admin(db: Session, current: dict) -> AdminUser:
    admin = db.query(AdminUser).filter(
        AdminUser.id == int(current["sub"])
    ).first()
    if not admin:
        raise HTTPException(status_code=404, detail="Admin not found")
    return admin


@router.get("/profile")
def get_profile(db: Session = Depends(get_db), current=Depends(require_admin)):
    admin = _current_admin(db, current)
    return {"id": admin.id, "name": admin.name, "email": admin.email}


@router.put("/profile")
def update_profile(
    data: ProfileUpdate,
    db: Session = Depends(get_db),
    current=Depends(require_admin),
):
    admin = _current_admin(db, current)
    taken = db.query(AdminUser).filter(
        AdminUser.email == data.email, AdminUser.id != admin.id
    ).first()
    if taken:
        raise HTTPException(status_code=400, detail="That email is already in use")
    admin.name = data.name
    admin.email = data.email
    db.commit()
    return {"message": "Profile updated", "name": admin.name, "email": admin.email}


@router.get("/system")
def system_info(current=Depends(require_admin)):
    """Non-secret facts for the Settings > System status card (admin only)."""
    from sqlalchemy.engine import make_url

    backend = make_url(app_settings.DATABASE_URL).get_backend_name()
    names = {"postgresql": "PostgreSQL", "sqlite": "SQLite", "mysql": "MySQL"}
    return {
        "version": "2.0.0",
        "database": names.get(backend, backend),
        "email_alerts": bool(os.getenv("RESEND_API_KEY") and os.getenv("NOTIFY_EMAIL")),
    }
