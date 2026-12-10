"""
Calendar Model — For timeblocking and scheduling.
"""
from datetime import datetime
from typing import Optional
from sqlalchemy import String, Integer, Boolean, ForeignKey, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database import Base, UTCDateTime
from app.models.base import TimestampMixin


class CalendarEvent(Base, TimestampMixin):
    __tablename__ = "calendar_events"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    title: Mapped[str] = mapped_column(String(500), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    
    start_datetime: Mapped[datetime] = mapped_column(UTCDateTime(), nullable=False)
    end_datetime: Mapped[datetime] = mapped_column(UTCDateTime(), nullable=False)
    
    is_all_day: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    is_recurring: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    recurrence_rule: Mapped[Optional[str]] = mapped_column(String(500), nullable=True) # RRULE string
    
    color: Mapped[Optional[str]] = mapped_column(String(7), nullable=True)
    
    # Optional links to tasks and projects
    task_id: Mapped[Optional[int]] = mapped_column(Integer, ForeignKey("tasks.id", ondelete="SET NULL"), nullable=True)
    project_id: Mapped[Optional[int]] = mapped_column(Integer, ForeignKey("projects.id", ondelete="SET NULL"), nullable=True)
    
    user_id: Mapped[int] = mapped_column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)

    # Relationships
    task: Mapped[Optional["Task"]] = relationship("Task")
    project: Mapped[Optional["Project"]] = relationship("Project")

    def __repr__(self) -> str:
        return f"<CalendarEvent id={self.id} title={self.title}>"
