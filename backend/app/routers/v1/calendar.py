"""
Calendar Router.
"""
from datetime import datetime
from typing import List
from fastapi import APIRouter, status, Query

from app.dependencies import DbSession, CurrentUser
from app.schemas.event import EventCreate, EventUpdate, EventResponse
from app.schemas.common import SingleResponse
from app.repositories.event_repo import EventRepository
from app.core.response import success_response
from app.core.exceptions import NotFoundException

router = APIRouter(prefix="/events")


@router.get("", response_model=SingleResponse[List[EventResponse]])
async def list_events_in_range(
    user: CurrentUser,
    db: DbSession,
    start: datetime = Query(...),
    end: datetime = Query(...)
):
    """List events within a specific time range."""
    repo = EventRepository(db)
    events = await repo.get_events_in_range(user_id=user.id, start=start, end=end)
    return success_response(data=[EventResponse.model_validate(e) for e in events])


@router.post("", response_model=SingleResponse[EventResponse], status_code=status.HTTP_201_CREATED)
async def create_event(data: EventCreate, user: CurrentUser, db: DbSession):
    """Create a new event."""
    repo = EventRepository(db)
    
    event_data = data.model_dump()
    event_data["user_id"] = user.id
    
    event = await repo.create(event_data)
    return success_response(data=EventResponse.model_validate(event), message="Event created")


@router.get("/{id}", response_model=SingleResponse[EventResponse])
async def get_event(id: int, user: CurrentUser, db: DbSession):
    """Get a specific event."""
    repo = EventRepository(db)
    event = await repo.get_by_id(id)
    
    if not event or event.user_id != user.id:
        raise NotFoundException("Event", id)
        
    return success_response(data=EventResponse.model_validate(event))


@router.patch("/{id}", response_model=SingleResponse[EventResponse])
async def update_event(id: int, data: EventUpdate, user: CurrentUser, db: DbSession):
    """Update an event."""
    repo = EventRepository(db)
    event = await repo.get_by_id(id)
    
    if not event or event.user_id != user.id:
        raise NotFoundException("Event", id)
        
    updated_event = await repo.update(event, data.model_dump(exclude_unset=True))
    return success_response(data=EventResponse.model_validate(updated_event), message="Event updated")


@router.delete("/{id}", response_model=SingleResponse[None])
async def delete_event(id: int, user: CurrentUser, db: DbSession):
    """Soft delete an event."""
    repo = EventRepository(db)
    event = await repo.get_by_id(id)
    
    if not event or event.user_id != user.id:
        raise NotFoundException("Event", id)
        
    await repo.soft_delete(event)
    return success_response(message="Event deleted")
