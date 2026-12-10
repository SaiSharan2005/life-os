from fastapi import APIRouter, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from typing import List, Optional, Sequence
from datetime import datetime, timezone

from app.models.focus import FocusSession
from app.models.task import Task
from app.schemas.focus import FocusSessionCreate, FocusSessionUpdate, FocusSessionResponse
from app.dependencies import CurrentUser, DbSession

router = APIRouter(prefix="/focus", tags=["Focus"])


async def _owned_tasks(db, user_id: int, task_ids: Optional[Sequence[int]]) -> List[Task]:
    """Only the user's own, non-deleted tasks (ids belonging to anyone else are ignored)."""
    if not task_ids:
        return []
    stmt = select(Task).where(
        Task.id.in_(task_ids),
        Task.user_id == user_id,
        Task.is_deleted == False,  # noqa: E712
    )
    return list((await db.execute(stmt)).scalars().all())


async def _load_session(db, stmt) -> Optional[FocusSession]:
    """Run a FocusSession query with its tasks eagerly loaded (lazy loads fail under asyncio)."""
    result = await db.execute(stmt.options(selectinload(FocusSession.tasks)))
    return result.scalar_one_or_none()


@router.post("/start", response_model=FocusSessionResponse)
async def start_focus_session(
    session_data: FocusSessionCreate,
    db: DbSession,
    current_user: CurrentUser
):
    """Start a new focus session."""
    # Check if there is an active session
    active_session = await _load_session(db, select(FocusSession).where(
        FocusSession.user_id == current_user.id,
        FocusSession.status == "active"
    ))

    if active_session:
        raise HTTPException(status_code=400, detail="An active focus session already exists.")

    tasks = await _owned_tasks(db, current_user.id, session_data.task_ids)

    new_session = FocusSession(
        user_id=current_user.id,
        start_time=datetime.now(timezone.utc),
        duration_minutes=session_data.duration_minutes,
        status="active",
        tasks=tasks
    )
    db.add(new_session)
    await db.flush()
    await db.refresh(new_session)
    await db.refresh(new_session, attribute_names=["tasks"])
    return new_session

@router.get("/active", response_model=FocusSessionResponse)
async def get_active_session(
    db: DbSession,
    current_user: CurrentUser
):
    """Get the current active focus session."""
    active_session = await _load_session(db, select(FocusSession).where(
        FocusSession.user_id == current_user.id,
        FocusSession.status == "active"
    ))

    if not active_session:
        raise HTTPException(status_code=404, detail="No active focus session found.")
    return active_session

@router.post("/{session_id}/complete", response_model=FocusSessionResponse)
async def complete_focus_session(
    session_id: int,
    update_data: FocusSessionUpdate,
    db: DbSession,
    current_user: CurrentUser
):
    """Complete an active focus session."""
    session = await _load_session(db, select(FocusSession).where(
        FocusSession.id == session_id,
        FocusSession.user_id == current_user.id
    ))

    if not session:
        raise HTTPException(status_code=404, detail="Focus session not found.")

    if session.status != "active":
        raise HTTPException(status_code=400, detail="Focus session is not active.")

    now = datetime.now(timezone.utc)
    session.status = update_data.status or "completed"
    session.end_time = now
    if update_data.notes:
        session.notes = update_data.notes

    # Mark tasks as completed
    if update_data.completed_task_ids:
        linked_ids = {t.id for t in session.tasks}
        for task in await _owned_tasks(db, current_user.id, update_data.completed_task_ids):
            if task.status != "done":
                task.status = "done"
                task.completed_at = now
            if task.id not in linked_ids:
                session.tasks.append(task)

    await db.flush()
    await db.refresh(session)
    await db.refresh(session, attribute_names=["tasks"])
    return session

@router.get("/history", response_model=List[FocusSessionResponse])
async def get_session_history(
    db: DbSession,
    current_user: CurrentUser,
    limit: int = 10
):
    """Get focus session history."""
    stmt = select(FocusSession).where(
        FocusSession.user_id == current_user.id,
        FocusSession.status == "completed"
    ).options(selectinload(FocusSession.tasks)).order_by(FocusSession.start_time.desc()).limit(max(1, min(limit, 100)))
    result = await db.execute(stmt)
    sessions = result.scalars().all()
    return sessions
