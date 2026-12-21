import re
from datetime import datetime
from typing import Optional
from pydantic import BaseModel, EmailStr, Field, field_validator

TOPICS = [
    "Request my own copy",
    "Feedback",
    "Collaboration or opportunity",
    "Report a problem",
    "Other",
]


class ContactCreate(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    email: EmailStr                      # required: this is how I reply
    phone: Optional[str] = None          # optional
    topic: str
    message: str = Field(min_length=10, max_length=2000)
    # Honeypot: real people never see or fill this field, bots usually do
    website: Optional[str] = None

    @field_validator("name", "message")
    @classmethod
    def strip_text(cls, v: str) -> str:
        return v.strip()

    @field_validator("phone", mode="before")
    @classmethod
    def clean_phone(cls, v):
        if not v:
            return None
        digits = re.sub(r"[\s\-()]", "", str(v))
        if not re.fullmatch(r"\+?\d{10,14}", digits):
            raise ValueError("Enter a valid phone number (10 to 14 digits)")
        return digits

    @field_validator("topic")
    @classmethod
    def valid_topic(cls, v: str) -> str:
        if v not in TOPICS:
            raise ValueError("Choose one of the listed topics")
        return v


class ContactMessageOut(BaseModel):
    id: int
    name: str
    email: Optional[str]
    phone: Optional[str]
    topic: str
    message: str
    is_read: bool
    created_at: Optional[datetime]

    class Config:
        from_attributes = True


class ReadFlag(BaseModel):
    is_read: bool
