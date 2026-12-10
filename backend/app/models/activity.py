"""
Activity Log Model — Append-only audit log for dashboard feed.
"""
from datetime import datetime
from typing import Optional
from sqlalchemy import String, Integer, ForeignKey, Text, func
from sqlalchemy.orm import Mapped, mapped_column
from app.database import Base, UTCDateTime


class ActivityLog(Base):
    __tablename__ = "activity_log"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    entity_type: Mapped[str] = mapped_column(String(50), nullable=False) # 'task', 'project', 'knowledge', 'goal'
    entity_id: Mapped[int] = mapped_column(Integer, nullable=False)
    
    action: Mapped[str] = mapped_column(String(50), nullable=False) # 'created', 'updated', 'deleted', 'completed'
    metadata_json: Mapped[Optional[str]] = mapped_column(Text, nullable=True) # Changes, titles, etc.
    
    user_id: Mapped[int] = mapped_column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    created_at: Mapped[datetime] = mapped_column(UTCDateTime(), server_default=func.now(), nullable=False)

    def __repr__(self) -> str:
        return f"<ActivityLog id={self.id} {self.action} {self.entity_type}:{self.entity_id}>"
