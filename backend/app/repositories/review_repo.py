"""
Review Repository.
"""
from typing import List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.models.review import Review
from app.repositories.base import BaseRepository


class ReviewRepository(BaseRepository[Review]):
    def __init__(self, db: AsyncSession):
        super().__init__(Review, db)

    async def get_user_reviews(
        self, 
        user_id: int, 
        review_type: Optional[str] = None,
        skip: int = 0, 
        limit: int = 100
    ) -> List[Review]:
        """Get reviews for a user with optional type filter."""
        stmt = select(Review).where(
            Review.user_id == user_id,
            Review.is_deleted == False
        )
        
        if review_type:
            stmt = stmt.where(Review.type == review_type)
            
        stmt = stmt.offset(skip).limit(limit).order_by(Review.period_start.desc())
        
        result = await self.db.execute(stmt)
        return list(result.scalars().all())
