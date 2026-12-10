"""
Task Pydantic Schemas.
"""
from datetime import datetime
from typing import Optional, Literal
from pydantic import BaseModel, Field

TaskStatus = Literal["todo", "in_progress", "done", "cancelled"]
TaskPriority = Literal["low", "medium", "high", "urgent"]


class TaskBase(BaseModel):
    title: str = Field(..., min_length=1, max_length=500)
    description: Optional[str] = None
    project_id: Optional[int] = None
    status: TaskStatus = "todo"
    priority: TaskPriority = "medium"
    category: Optional[str] = None
    
    start_date: Optional[datetime] = None
    due_date: Optional[datetime] = None
    
    estimated_minutes: Optional[int] = Field(None, ge=0)
    actual_minutes: Optional[int] = Field(None, ge=0)
    
    is_recurring: bool = False
    recurrence_rule: Optional[str] = None
    
    checklist_json: Optional[str] = None
    notes: Optional[str] = None
    custom_fields_json: Optional[str] = None
    
    is_pinned: bool = False
    parent_task_id: Optional[int] = None


class TaskCreate(TaskBase):
    pass


class TaskUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=1, max_length=500)
    description: Optional[str] = None
    project_id: Optional[int] = None
    status: Optional[TaskStatus] = None
    priority: Optional[TaskPriority] = None
    category: Optional[str] = None
    
    start_date: Optional[datetime] = None
    due_date: Optional[datetime] = None
    completed_at: Optional[datetime] = None
    
    estimated_minutes: Optional[int] = Field(None, ge=0)
    actual_minutes: Optional[int] = Field(None, ge=0)
    
    is_recurring: Optional[bool] = None
    recurrence_rule: Optional[str] = None
    
    checklist_json: Optional[str] = None
    notes: Optional[str] = None
    custom_fields_json: Optional[str] = None
    
    is_pinned: Optional[bool] = None
    parent_task_id: Optional[int] = None


class TaskResponse(TaskBase):
    id: int
    user_id: int
    completed_at: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class TaskDependencyCreate(BaseModel):
    dependency_task_id: int
