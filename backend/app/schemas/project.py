"""
Project Pydantic Schemas.
"""
from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, Field

from app.schemas.goal import GoalResponse


class ProjectBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=255)
    description: Optional[str] = None
    icon: Optional[str] = None
    color: str = Field(default="#6366f1", max_length=7)
    status: str = Field(default="active")
    priority: str = Field(default="medium")
    parent_project_id: Optional[int] = None


class ProjectCreate(ProjectBase):
    pass


class ProjectUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=255)
    description: Optional[str] = None
    icon: Optional[str] = None
    color: Optional[str] = Field(None, max_length=7)
    status: Optional[str] = None
    priority: Optional[str] = None
    progress: Optional[float] = Field(None, ge=0.0, le=100.0)
    parent_project_id: Optional[int] = None
    is_pinned: Optional[bool] = None


class ProjectResponse(ProjectBase):
    id: int
    progress: float
    is_pinned: bool
    user_id: int
    created_at: datetime
    updated_at: datetime
    goals: List[GoalResponse] = []

    model_config = {"from_attributes": True}


class ProjectTreeResponse(ProjectResponse):
    """Includes nested sub-projects"""
    sub_projects: List['ProjectTreeResponse'] = []
    
    model_config = {"from_attributes": True}

# Needed for self-referencing model
ProjectTreeResponse.model_rebuild()
