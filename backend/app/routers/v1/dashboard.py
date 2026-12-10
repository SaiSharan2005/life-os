"""
Dashboard Router.
Provides aggregated data for the morning ritual and home screen.
"""
from typing import Dict, Any
from datetime import datetime, timezone, timedelta
from fastapi import APIRouter
from sqlalchemy import select, func

from app.dependencies import DbSession, CurrentUser
from app.repositories.task_repo import TaskRepository
from app.repositories.project_repo import ProjectRepository
from app.schemas.task import TaskResponse
from app.schemas.project import ProjectResponse
from app.schemas.common import SingleResponse
from app.core.response import success_response
from app.models.activity import ActivityLog
from app.models.focus import FocusSession
from app.models.goal import Goal
from app.models.knowledge import KnowledgeItem
from app.models.task import Task

router = APIRouter(prefix="/dashboard")

@router.get("", response_model=SingleResponse[Dict[str, Any]])
async def get_dashboard_data(user: CurrentUser, db: DbSession):
    """Get all aggregated data needed for the dashboard."""
    task_repo = TaskRepository(db)
    project_repo = ProjectRepository(db)
    now = datetime.now(timezone.utc)
    seven_days_ago = now - timedelta(days=7)

    # 1. Today's Tasks
    today_tasks = await task_repo.get_tasks_due_today(user.id)

    # 2. Project Progress (Top 3 active)
    all_projects = await project_repo.get_user_projects(user.id, status="active", limit=3)

    # 3. Recent Activity
    stmt = select(ActivityLog).where(ActivityLog.user_id == user.id).order_by(ActivityLog.created_at.desc()).limit(5)
    activity_result = await db.execute(stmt)
    activities = activity_result.scalars().all()

    # 4. Deadline Warnings (open tasks due in the next 3 days)
    deadline_warnings = await task_repo.get_upcoming_deadlines(
        user.id, after=now, until=now + timedelta(days=3)
    )

    # Tasks the focus timer can pick from (todo + in progress)
    open_tasks = await task_repo.get_open_tasks(user.id, limit=100)

    # 5. Weekly summary
    completed_this_week = (await db.execute(
        select(func.count(Task.id)).where(
            Task.user_id == user.id,
            Task.is_deleted == False,  # noqa: E712
            Task.status == "done",
            Task.completed_at >= seven_days_ago,
        )
    )).scalar() or 0

    focus_rows = (await db.execute(
        select(FocusSession.start_time, FocusSession.end_time, FocusSession.duration_minutes).where(
            FocusSession.user_id == user.id,
            FocusSession.status == "completed",
            FocusSession.end_time >= seven_days_ago,
        )
    )).all()
    focused_minutes = sum(
        # Never count more than the planned length (a session left open overnight is not 8 focused hours).
        min((end - start).total_seconds() / 60, duration)
        for start, end, duration in focus_rows
        if end and start
    )

    knowledge_created = (await db.execute(
        select(func.count(KnowledgeItem.id)).where(
            KnowledgeItem.user_id == user.id,
            KnowledgeItem.is_deleted == False,  # noqa: E712
            KnowledgeItem.created_at >= seven_days_ago,
        )
    )).scalar() or 0

    avg_goal_progress = (await db.execute(
        select(func.avg(Goal.progress)).where(
            Goal.user_id == user.id,
            Goal.is_deleted == False,  # noqa: E712
            Goal.status == "active",
        )
    )).scalar()

    return success_response({
        "today_tasks": [TaskResponse.model_validate(t).model_dump(mode="json") for t in today_tasks[:5]],
        "pending_tasks": [TaskResponse.model_validate(t).model_dump(mode="json") for t in open_tasks[:20]],
        "active_projects": [ProjectResponse.model_validate(p).model_dump(mode="json") for p in all_projects],
        "deadline_warnings": [TaskResponse.model_validate(t).model_dump(mode="json") for t in deadline_warnings[:5]],
        "recent_activity": [
            {
                "id": a.id,
                "action": a.action,
                "entity_type": a.entity_type,
                "created_at": a.created_at.isoformat()
            } for a in activities
        ],
        "weekly_summary": {
            "tasks_completed": completed_this_week,
            "hours_focused": round(focused_minutes / 60, 1),
            "knowledge_created": knowledge_created,
            # None when there are no active goals, so the UI doesn't invent a number.
            "goal_progress": round(avg_goal_progress) if avg_goal_progress is not None else None,
        }
    })
