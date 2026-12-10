"""
Event Repository.
"""
from datetime import datetime
from typing import List
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_, or_

from app.models.event import Event
from app.repositories.base import BaseRepository


class EventRepository(BaseRepository[Event]):
    def __init__(self, db: AsyncSession):
        super().__init__(Event, db)

    async def get_events_in_range(
        self, 
        user_id: int, 
        start: datetime, 
        end: datetime
    ) -> List[Event]:
        """Get events for a user within a specific time range."""
        stmt = select(Event).where(
            Event.user_id == user_id,
            Event.is_deleted == False,
            or_(
                # Event starts in range
                and_(Event.start_time >= start, Event.start_time <= end),
                # Event ends in range
                and_(Event.end_time >= start, Event.end_time <= end),
                # Event encapsulates range
                and_(Event.start_time <= start, Event.end_time >= end)
            )
        ).order_by(Event.start_time.asc())
        
        result = await self.db.execute(stmt)
        return list(result.scalars().all())
