"""
Review Model — Structured reflection framework.
"""
from datetime import datetime
from typing import Optional
from sqlalchemy import String, Integer, ForeignKey, Text
from sqlalchemy.orm import Mapped, mapped_column
from app.database import Base, UTCDateTime
from app.models.base import TimestampMixin, SoftDeleteMixin

class Review(Base, TimestampMixin, SoftDeleteMixin):
    __tablename__ = "reviews"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    type: Mapped[str] = mapped_column(String(50), nullable=False) # daily, weekly, monthly, quarterly, yearly
    
    period_start: Mapped[datetime] = mapped_column(UTCDateTime(), nullable=False)
    period_end: Mapped[datetime] = mapped_column(UTCDateTime(), nullable=False)
    
    # Store complex structured data as JSON blocks to prevent excessive normalization
    achievements_json: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    failures_json: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    lessons_json: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    ideas_json: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    metrics_json: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    next_actions_json: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    
    reflection: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    
    mood_score: Mapped[Optional[int]] = mapped_column(Integer, nullable=True) # 1-10
    energy_score: Mapped[Optional[int]] = mapped_column(Integer, nullable=True) # 1-10
    
    user_id: Mapped[int] = mapped_column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)

    def __repr__(self) -> str:
        return f"<Review id={self.id} type={self.type} start={self.period_start.date()}>"
