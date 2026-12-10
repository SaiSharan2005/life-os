from datetime import datetime
from typing import Optional
from sqlalchemy import String, Integer, ForeignKey, Text, Table, Column
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database import Base, UTCDateTime
from app.models.base import TimestampMixin

# Association table for many-to-many relationship between FocusSession and Task
focus_session_tasks = Table(
    "focus_session_tasks",
    Base.metadata,
    Column("focus_session_id", Integer, ForeignKey("focus_sessions.id", ondelete="CASCADE"), primary_key=True),
    Column("task_id", Integer, ForeignKey("tasks.id", ondelete="CASCADE"), primary_key=True)
)

class FocusSession(Base, TimestampMixin):
    __tablename__ = "focus_sessions"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    user_id: Mapped[int] = mapped_column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    
    start_time: Mapped[datetime] = mapped_column(UTCDateTime(), nullable=False)
    end_time: Mapped[Optional[datetime]] = mapped_column(UTCDateTime(), nullable=True)
    duration_minutes: Mapped[int] = mapped_column(Integer, nullable=False, default=60)
    
    status: Mapped[str] = mapped_column(String(50), default="active", nullable=False) # active, completed, cancelled
    notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    # Relationships
    user: Mapped["User"] = relationship(back_populates="focus_sessions") # noqa
    tasks: Mapped[list["Task"]] = relationship("Task", secondary=focus_session_tasks, backref="focus_sessions")

    def __repr__(self) -> str:
        return f"<FocusSession id={self.id} status={self.status}>"
