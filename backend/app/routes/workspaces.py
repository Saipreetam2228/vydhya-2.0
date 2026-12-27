import csv
import io
import re
import zipfile
from fastapi import Response
from uuid import uuid4
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.security import require_admin, get_current_user, create_access_token
from app.core.scope import SCOPED
from app.models.user import AppUser

router = APIRouter(prefix="/workspaces", tags=["Workspaces"], dependencies=[Depends(require_admin)])


class NewWorkspace(BaseModel):
    name: str
    email: str


def out(w):
    return {"id": w.id, "name": w.name, "parent": w.parent_id, "deleted": bool(w.deleted), "new": w.seen is False, "email": w.email, "joined": not w.google_sub.startswith("pending:")}


@router.get("/")
def list_workspaces(db: Session = Depends(get_db)):
    return [out(x) for x in db.query(AppUser).filter(AppUser.parent_id.is_(None)).order_by(AppUser.id)]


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
    children = db.query(AppUser).filter(AppUser.parent_id == w.id).all()
    for row in children + [w]:
        for model in (SCOPED[2], SCOPED[0], SCOPED[1]):  # appointments, patients, doctors
            db.query(model).execution_options(skip_scope=True).filter(model.owner_id == row.id).delete()
    for row in children:
        db.delete(row)
    db.flush()
    db.delete(w)
    db.commit()
    return {"deleted": True}


def session_for(w, role):
    token = create_access_token(data={"sub": str(w.id), "role": role})
    return {"access_token": token, "user": {"id": w.id, "name": w.name, "email": w.email, "role": role}}


spaces = APIRouter(prefix="/spaces", tags=["My workspaces"])


def mine(db: Session = Depends(get_db), user: dict = Depends(get_current_user)):
    if user.get("role") != "user":
        raise HTTPException(403, "Members only")
    current = db.get(AppUser, int(user["sub"]))
    member_id = current.parent_id or current.id
    rows = db.query(AppUser).filter((AppUser.id == member_id) | (AppUser.parent_id == member_id)).order_by(AppUser.id)
    return db, current, {w.id: w for w in rows}


class NewSpace(BaseModel):
    name: str
    source: str = "empty"  # empty, sample or copy


def copy_data(db, source, target):
    from app.routes.patients import generate_patient_id
    from app.routes.doctors import generate_doctor_id
    from app.routes.appointments import generate_appointment_id

    db.info["owner"] = target  # new rows are stamped with the new workspace
    ids = {}
    for model, code, make in (
        (SCOPED[1], "doctor_id", generate_doctor_id),
        (SCOPED[0], "patient_id", generate_patient_id),
        (SCOPED[2], "appointment_id", generate_appointment_id),
    ):
        rule = model.owner_id.is_(None) if source is None else model.owner_id == source
        for old in db.query(model).execution_options(skip_scope=True).filter(rule).all():
            data = {c.name: getattr(old, c.name) for c in model.__table__.columns
                    if c.name not in ("id", "owner_id", "created_at", "updated_at")}
            if data.get("doctor_id") is not None and model is not SCOPED[1]:
                data["doctor_id"] = ids.get(("doctor_id", data["doctor_id"]))
            if model is SCOPED[2]:
                data["patient_id"] = ids.get(("patient_id", data["patient_id"]))
            data[code] = make(db)
            new = model(**data)
            db.add(new)
            db.flush()
            ids[(code, old.id)] = new.id


@spaces.get("/")
def my_spaces(ctx=Depends(mine)):
    _, current, rows = ctx
    return [{**out(w), "active": w.id == current.id} for w in rows.values()]


@spaces.post("/", status_code=201)
def new_space(data: NewSpace, ctx=Depends(mine)):
    db, current, rows = ctx
    name = data.name.strip()[:100]
    if not name or len(rows) >= 10:
        raise HTTPException(400, "Enter a name (maximum 10 workspaces)")
    key = uuid4().hex
    w = AppUser(name=name, email=key + "@workspace.local", google_sub="ws:" + key,
                parent_id=min(rows), seen=False)
    db.add(w)
    db.flush()
    if data.source != "empty":
        copy_data(db, None if data.source == "sample" else current.id, w.id)
    db.commit()
    return out(w)


@spaces.get("/export")
def export(space_id: int | None = None, ctx=Depends(mine)):
    db, _, rows = ctx
    if space_id is not None and space_id not in rows:
        raise HTTPException(404, "Workspace not found")
    chosen = [rows[space_id]] if space_id else [w for w in rows.values() if not w.deleted]
    buffer = io.BytesIO()
    with zipfile.ZipFile(buffer, "w", zipfile.ZIP_DEFLATED) as archive:
        for w in chosen:
            folder = f"{re.sub(r'[^A-Za-z0-9_-]+', '-', w.name)}-{w.id}"
            for model in SCOPED:
                columns = [c.name for c in model.__table__.columns if c.name not in ("id", "owner_id")]
                text = io.StringIO()
                writer = csv.writer(text)
                writer.writerow(columns)
                for row in db.query(model).execution_options(skip_scope=True).filter(model.owner_id == w.id):
                    values = [getattr(row, c) for c in columns]
                    # stop spreadsheet apps from running typed text as a formula
                    writer.writerow(["'" + v if isinstance(v, str) and v[:1] in "=+-@" else v for v in values])
                archive.writestr(f"{folder}/{model.__tablename__}.csv", text.getvalue())
    return Response(buffer.getvalue(), media_type="application/zip")


@spaces.delete("/trash")
def empty_trash(ctx=Depends(mine)):
    db, _, rows = ctx
    for w in [w for w in rows.values() if w.deleted and w.parent_id]:
        for model in (SCOPED[2], SCOPED[0], SCOPED[1]):
            db.query(model).execution_options(skip_scope=True).filter(model.owner_id == w.id).delete()
        db.delete(w)
    db.commit()
    return {"emptied": True}


@spaces.post("/{space_id}/{action}")
def act(space_id: int, action: str, ctx=Depends(mine)):
    db, current, rows = ctx
    w = rows.get(space_id)
    if not w:
        raise HTTPException(404, "Workspace not found")
    if action == "switch" and not w.deleted:
        result = session_for(w, "user")
        result["user"].update(account=rows[min(rows)].name, email=rows[min(rows)].email)
        return result
    if action == "trash" and w.parent_id and w.id != current.id:
        w.deleted = True
    elif action == "restore":
        w.deleted = False
    else:
        raise HTTPException(400, "Not allowed for this workspace")
    db.commit()
    return out(w)
