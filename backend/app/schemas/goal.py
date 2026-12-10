"""
Goal Pydantic Schemas.
"""
from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field


class GoalBase(BaseModel):
    title: str = Field(..., min_length=1, max_length=255)
    description: Optional[str] = None
    type: str = Field(default="longterm")  # daily, weekly, monthly, quarterly, yearly, longterm
    status: str = Field(default="active")
    priority: str = Field(default="medium")
    progress: float = Field(default=0.0, ge=0.0, le=100.0)
    deadline: Optional[datetime] = None


class GoalCreate(GoalBase):
    pass


class GoalUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=1, max_length=255)
    description: Optional[str] = None
    type: Optional[str] = None
    status: Optional[str] = None
    priority: Optional[str] = None
    progress: Optional[float] = Field(None, ge=0.0, le=100.0)
    deadline: Optional[datetime] = None


class GoalResponse(GoalBase):
    id: int
    user_id: int
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}
