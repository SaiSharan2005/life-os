"""
Review Pydantic Schemas.
"""
from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field


class ReviewBase(BaseModel):
    type: str = Field(default="weekly") # daily, weekly, monthly, quarterly, yearly
    period_start: datetime
    period_end: datetime
    achievements_json: Optional[str] = None
    failures_json: Optional[str] = None
    lessons_json: Optional[str] = None
    ideas_json: Optional[str] = None
    metrics_json: Optional[str] = None
    next_actions_json: Optional[str] = None
    reflection: Optional[str] = None
    mood_score: Optional[int] = Field(None, ge=1, le=10)
    energy_score: Optional[int] = Field(None, ge=1, le=10)


class ReviewCreate(ReviewBase):
    pass


class ReviewUpdate(BaseModel):
    type: Optional[str] = None
    period_start: Optional[datetime] = None
    period_end: Optional[datetime] = None
    achievements_json: Optional[str] = None
    failures_json: Optional[str] = None
    lessons_json: Optional[str] = None
    ideas_json: Optional[str] = None
    metrics_json: Optional[str] = None
    next_actions_json: Optional[str] = None
    reflection: Optional[str] = None
    mood_score: Optional[int] = Field(None, ge=1, le=10)
    energy_score: Optional[int] = Field(None, ge=1, le=10)


class ReviewResponse(ReviewBase):
    id: int
    user_id: int
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}
