"""
Knowledge Pydantic Schemas.
"""
from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field


class KnowledgeFolderBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=255)
    parent_folder_id: Optional[int] = None


class KnowledgeFolderCreate(KnowledgeFolderBase):
    pass


class KnowledgeFolderUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=255)
    parent_folder_id: Optional[int] = None


class KnowledgeFolderResponse(KnowledgeFolderBase):
    id: int
    user_id: int
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class KnowledgeItemBase(BaseModel):
    title: str = Field(..., min_length=1, max_length=500)
    content: str
    content_type: str = Field(default="markdown")
    folder_id: Optional[int] = None
    is_pinned: bool = False


class KnowledgeItemCreate(KnowledgeItemBase):
    pass


class KnowledgeItemUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=1, max_length=500)
    content: Optional[str] = None
    content_type: Optional[str] = None
    folder_id: Optional[int] = None
    is_pinned: Optional[bool] = None


class KnowledgeItemResponse(KnowledgeItemBase):
    id: int
    user_id: int
    current_version: int
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}
