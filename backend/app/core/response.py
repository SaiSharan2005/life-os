"""
Standardized API Response Wrapper.
"""
from typing import Any, Optional, Generic, TypeVar
from pydantic import BaseModel

T = TypeVar("T")


class PaginationMeta(BaseModel):
    page: int
    page_size: int
    total: int
    total_pages: int


class APIResponse(BaseModel, Generic[T]):
    success: bool = True
    message: str = "Success"
    data: Optional[T] = None
    pagination: Optional[PaginationMeta] = None


def success_response(
    data: Any = None,
    message: str = "Success",
    pagination: Optional[PaginationMeta] = None,
) -> dict:
    """Build a standardized success response."""
    return {
        "success": True,
        "message": message,
        "data": data,
        "pagination": pagination.model_dump() if pagination else None,
    }


def paginated_response(
    data: Any,
    page: int,
    page_size: int,
    total: int,
    message: str = "Success",
) -> dict:
    """Build a standardized paginated success response."""
    import math
    return success_response(
        data=data,
        message=message,
        pagination=PaginationMeta(
            page=page,
            page_size=page_size,
            total=total,
            total_pages=math.ceil(total / page_size) if page_size > 0 else 0,
        ),
    )
