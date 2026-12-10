from pydantic import BaseModel, ConfigDict, Field
from typing import Literal, Optional, List
from datetime import datetime

from app.schemas.task import TaskResponse


class FocusSessionBase(BaseModel):
    duration_minutes: int
    notes: Optional[str] = None
    status: str = "active"

class FocusSessionCreate(BaseModel):
    duration_minutes: int = Field(..., ge=1, le=600)
    task_ids: Optional[List[int]] = []

class FocusSessionUpdate(BaseModel):
    status: Optional[Literal["completed", "cancelled"]] = None
    notes: Optional[str] = None
    completed_task_ids: Optional[List[int]] = []

class FocusSessionResponse(FocusSessionBase):
    id: int
    user_id: int
    start_time: datetime
    end_time: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime
    tasks: List[TaskResponse] = []

    model_config = ConfigDict(from_attributes=True)
