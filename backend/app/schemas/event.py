"""
Event Pydantic Schemas.
"""
from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field


class EventBase(BaseModel):
    title: str = Field(..., min_length=1, max_length=255)
    description: Optional[str] = None
    start_time: datetime
    end_time: datetime
    is_all_day: bool = False
    location: Optional[str] = None
    color: str = Field(default="#3b82f6", max_length=7)
    
    is_recurring: bool = False
    recurrence_rule: Optional[str] = None
    
    task_id: Optional[int] = None


class EventCreate(EventBase):
    pass


class EventUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=1, max_length=255)
    description: Optional[str] = None
    start_time: Optional[datetime] = None
    end_time: Optional[datetime] = None
    is_all_day: Optional[bool] = None
    location: Optional[str] = None
    color: Optional[str] = Field(None, max_length=7)
    
    is_recurring: Optional[bool] = None
    recurrence_rule: Optional[str] = None
    
    task_id: Optional[int] = None


class EventResponse(EventBase):
    id: int
    user_id: int
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}
