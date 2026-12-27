from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.security import require_admin
from app.core.scope import SCOPED
from app.models.user import AppUser

router = APIRouter(prefix="/workspaces", tags=["Workspaces"], dependencies=[Depends(require_admin)])


class NewWorkspace(BaseModel):
    name: str
    email: str


def out(w):
    return {"id": w.id, "name": w.name, "email": w.email, "joined": not w.google_sub.startswith("pending:")}


@router.get("/")
def list_workspaces(db: Session = Depends(get_db)):
    return [out(w) for w in db.query(AppUser).order_by(AppUser.id)]


@router.post("/", status_code=201)
def create(data: NewWorkspace, db: Session = Depends(get_db)):
    name, email = data.name.strip()[:100], data.email.strip().lower()
    if not name or "@" not in email:
        raise HTTPException(400, "Enter a name and a valid Gmail address")
    if db.query(AppUser).filter(AppUser.email == email).first():
        raise HTTPException(400, "This email already has a workspace")
    w = AppUser(name=name, email=email, google_sub="pending:" + email)
    db.add(w)
    db.commit()
    return out(w)


@router.delete("/{workspace_id}")
def delete(workspace_id: int, confirm: str, db: Session = Depends(get_db)):
    w = db.query(AppUser).filter(AppUser.id == workspace_id).first()
    if not w:
        raise HTTPException(404, "Workspace not found")
    if confirm != w.name:
        raise HTTPException(400, "The name does not match")
    for model in (SCOPED[2], SCOPED[0], SCOPED[1]):  # appointments, patients, doctors
        db.query(model).execution_options(skip_scope=True).filter(model.owner_id == w.id).delete()
    db.delete(w)
    db.commit()
    return {"deleted": True}
