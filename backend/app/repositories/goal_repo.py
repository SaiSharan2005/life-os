"""
Goal Repository.
"""
from typing import List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.models.goal import Goal
from app.repositories.base import BaseRepository


class GoalRepository(BaseRepository[Goal]):
    def __init__(self, db: AsyncSession):
        super().__init__(Goal, db)

    async def get_user_goals(
        self, 
        user_id: int, 
        status: Optional[str] = None,
        skip: int = 0, 
        limit: int = 100
    ) -> List[Goal]:
        """Get goals for a user with optional status filter."""
        stmt = select(Goal).where(
            Goal.user_id == user_id,
            Goal.is_deleted == False
        )
        
        if status:
            stmt = stmt.where(Goal.status == status)
            
        stmt = stmt.offset(skip).limit(limit).order_by(Goal.deadline.asc().nulls_last())
        
        result = await self.db.execute(stmt)
        return list(result.scalars().all())
