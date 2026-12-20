import time
from collections import defaultdict, deque
from typing import List

from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, Request, status
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.notify import notify_owner
from app.core.security import get_current_user, require_admin
from app.models.contact import ContactMessage
from app.schemas.contact import ContactCreate, ContactMessageOut, ReadFlag

router = APIRouter(prefix="/contact", tags=["Contact"])

# --- very small spam guard: 5 messages per hour per visitor IP -------------
_WINDOW_SECONDS = 3600
_MAX_PER_WINDOW = 5
_recent: dict = defaultdict(deque)


def _client_ip(request: Request) -> str:
    forwarded = request.headers.get("x-forwarded-for")
    if forwarded:
        return forwarded.split(",")[0].strip()
    return request.client.host if request.client else "unknown"


def _check_rate_limit(ip: str) -> None:
    now = time.time()
    hits = _recent[ip]
    while hits and now - hits[0] > _WINDOW_SECONDS:
        hits.popleft()
    if len(hits) >= _MAX_PER_WINDOW:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="You have sent several messages recently. Please try again later.",
        )
    hits.append(now)


@router.post("", status_code=status.HTTP_201_CREATED)
def send_message(
    data: ContactCreate,
    request: Request,
    background: BackgroundTasks,
    db: Session = Depends(get_db),
    _=Depends(get_current_user),          # guests and admins may send
):
    # Honeypot filled in -> pretend success, store nothing
    if data.website:
        return {"message": "Thank you! Your message has been sent."}

    _check_rate_limit(_client_ip(request))

    row = ContactMessage(
        name=data.name,
        email=data.email,
        phone=data.phone,
        topic=data.topic,
        message=data.message,
    )
    db.add(row)
    db.commit()

    background.add_task(
        notify_owner, data.name, data.email, data.phone, data.topic, data.message
    )
    return {"message": "Thank you! Your message has been sent."}


@router.get("/messages", response_model=List[ContactMessageOut])
def list_messages(db: Session = Depends(get_db), _=Depends(require_admin)):
    return db.query(ContactMessage).order_by(ContactMessage.id.desc()).all()


@router.get("/unread-count")
def unread_count(db: Session = Depends(get_db), _=Depends(require_admin)):
    n = db.query(func.count(ContactMessage.id)).filter(
        ContactMessage.is_read.is_(False)
    ).scalar()
    return {"unread": n or 0}


@router.patch("/messages/{message_id}", response_model=ContactMessageOut)
def set_read(
    message_id: int,
    flag: ReadFlag,
    db: Session = Depends(get_db),
    _=Depends(require_admin),
):
    row = db.query(ContactMessage).filter(ContactMessage.id == message_id).first()
    if not row:
        raise HTTPException(status_code=404, detail="Message not found")
    row.is_read = flag.is_read
    db.commit()
    db.refresh(row)
    return row


@router.delete("/messages/{message_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_message(
    message_id: int, db: Session = Depends(get_db), _=Depends(require_admin)
):
    row = db.query(ContactMessage).filter(ContactMessage.id == message_id).first()
    if not row:
        raise HTTPException(status_code=404, detail="Message not found")
    db.delete(row)
    db.commit()
