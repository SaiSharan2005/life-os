"""
Reviews Router.
"""
from typing import Optional
from fastapi import APIRouter, status, Query

from app.dependencies import DbSession, CurrentUser
from app.schemas.review import ReviewCreate, ReviewUpdate, ReviewResponse
from app.schemas.common import SingleResponse, PaginatedResponse
from app.repositories.review_repo import ReviewRepository
from app.core.response import success_response, paginated_response
from app.core.exceptions import NotFoundException

router = APIRouter(prefix="/reviews")


@router.get("", response_model=PaginatedResponse[ReviewResponse])
async def list_reviews(
    user: CurrentUser,
    db: DbSession,
    review_type: Optional[str] = None,
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=100)
):
    """List reviews for the current user."""
    repo = ReviewRepository(db)
    reviews = await repo.get_user_reviews(user_id=user.id, review_type=review_type, skip=skip, limit=limit)
    total = len(reviews) if len(reviews) < limit else skip + limit + 1
    return paginated_response(
        data=[ReviewResponse.model_validate(r) for r in reviews],
        page=(skip // limit) + 1,
        page_size=limit,
        total=total
    )


@router.post("", response_model=SingleResponse[ReviewResponse], status_code=status.HTTP_201_CREATED)
async def create_review(data: ReviewCreate, user: CurrentUser, db: DbSession):
    """Create a new review."""
    repo = ReviewRepository(db)
    
    review_data = data.model_dump()
    review_data["user_id"] = user.id
    
    review = await repo.create(review_data)
    return success_response(data=ReviewResponse.model_validate(review), message="Review created")


@router.get("/{id}", response_model=SingleResponse[ReviewResponse])
async def get_review(id: int, user: CurrentUser, db: DbSession):
    """Get a specific review."""
    repo = ReviewRepository(db)
    review = await repo.get_by_id(id)
    
    if not review or review.user_id != user.id:
        raise NotFoundException("Review", id)
        
    return success_response(data=ReviewResponse.model_validate(review))


@router.patch("/{id}", response_model=SingleResponse[ReviewResponse])
async def update_review(id: int, data: ReviewUpdate, user: CurrentUser, db: DbSession):
    """Update a review."""
    repo = ReviewRepository(db)
    review = await repo.get_by_id(id)
    
    if not review or review.user_id != user.id:
        raise NotFoundException("Review", id)
        
    updated_review = await repo.update(review, data.model_dump(exclude_unset=True))
    return success_response(data=ReviewResponse.model_validate(updated_review), message="Review updated")


@router.delete("/{id}", response_model=SingleResponse[None])
async def delete_review(id: int, user: CurrentUser, db: DbSession):
    """Soft delete a review."""
    repo = ReviewRepository(db)
    review = await repo.get_by_id(id)
    
    if not review or review.user_id != user.id:
        raise NotFoundException("Review", id)
        
    await repo.soft_delete(review)
    return success_response(message="Review deleted")
