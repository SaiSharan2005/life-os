"""
User Model — Single user for v1, extensible for multi-user.
"""
from typing import Optional
from sqlalchemy import String, Boolean, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database import Base
from app.models.base import TimestampMixin


class User(Base, TimestampMixin):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    email: Mapped[str] = mapped_column(String(255), unique=True, nullable=False, index=True)
    name: Mapped[str] = mapped_column(String(100), nullable=False)
    hashed_password: Mapped[str] = mapped_column(String(255), nullable=False)
    avatar_url: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    timezone: Mapped[str] = mapped_column(String(50), default="UTC", nullable=False)
    bio: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    is_setup_complete: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    settings_json: Mapped[Optional[str]] = mapped_column(Text, nullable=True)  # JSON blob for UI preferences

    # Relationships
    projects: Mapped[list["Project"]] = relationship(back_populates="user", lazy="select")  # noqa
    tasks: Mapped[list["Task"]] = relationship(back_populates="user", lazy="select")  # noqa
    tags: Mapped[list["Tag"]] = relationship(back_populates="user", lazy="select")  # noqa
    focus_sessions: Mapped[list["FocusSession"]] = relationship(back_populates="user", lazy="select")  # noqa

    def __repr__(self) -> str:
        return f"<User id={self.id} email={self.email}>"
