from sqlalchemy import Column, Integer, String, DateTime, Boolean, ForeignKey
from sqlalchemy.sql import func
from app.core.database import Base


class AppUser(Base):
    """A person who signed in with Google. Each one has a private workspace."""
    __tablename__ = "app_users"

    id = Column(Integer, primary_key=True)
    google_sub = Column(String(255), unique=True, nullable=False)
    email = Column(String(150), unique=True, nullable=False)
    name = Column(String(100), nullable=False)
    password_hash = Column(String(255), nullable=True)
    parent_id = Column(Integer, ForeignKey("app_users.id", ondelete="CASCADE"), nullable=True)
    deleted = Column(Boolean, nullable=False, default=False)
    seen = Column(Boolean, nullable=False, default=True)
    created_at = Column(DateTime, server_default=func.now())
