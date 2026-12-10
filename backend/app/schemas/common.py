"""
Common Pydantic schemas.
"""
from typing import Generic, TypeVar, Optional, List
from pydantic import BaseModel

T = TypeVar("T")


class PaginationSchema(BaseModel):
    page: int
    page_size: int
    total: int
    total_pages: int


class PaginatedResponse(BaseModel, Generic[T]):
    success: bool
    message: str
    data: List[T]
    pagination: PaginationSchema


class SingleResponse(BaseModel, Generic[T]):
    success: bool
    message: str
    data: T
    pagination: Optional[PaginationSchema] = None
