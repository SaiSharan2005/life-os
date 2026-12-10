"""
Analytics Router.
Provides aggregated metrics and time-series data for the analytics dashboard.
"""
from typing import Dict, Any, Set
from datetime import date, datetime, timezone, timedelta
from fastapi import APIRouter
from sqlalchemy import select, func

from app.dependencies import DbSession, CurrentUser
from app.models.task import Task
from app.schemas.common import SingleResponse
from app.core.response import success_response

router = APIRouter(prefix="/analytics")


def _current_streak(days: Set[date], today: date) -> int:
    """Consecutive days with a completion, ending today (or yesterday, so the streak survives until midnight)."""
    cursor = today if today in days else today - timedelta(days=1)
    streak = 0
    while cursor in days:
        streak += 1
        cursor -= timedelta(days=1)
    return streak


def _longest_streak(days: Set[date]) -> int:
    longest = run = 0
    previous = None
    for d in sorted(days):
        run = run + 1 if previous is not None and d - previous == timedelta(days=1) else 1
        longest = max(longest, run)
        previous = d
    return longest


@router.get("/summary", response_model=SingleResponse[Dict[str, Any]])
async def get_analytics_summary(user: CurrentUser, db: DbSession):
    """Get aggregated analytics summary."""
    now = datetime.now(timezone.utc)
    today = now.date()
    thirty_days_ago = now - timedelta(days=30)

    live_tasks = (Task.user_id == user.id, Task.is_deleted == False)  # noqa: E712

    # 1. Total tasks completed
    total_completed = (await db.execute(
        select(func.count(Task.id)).where(*live_tasks, Task.status == "done")
    )).scalar() or 0

    # 2. Every completion date (a personal task list is small enough to aggregate in Python,
    #    which also keeps this portable across SQLite/Postgres).
    completed_at_values = (await db.execute(
        select(Task.completed_at).where(
            *live_tasks, Task.status == "done", Task.completed_at.is_not(None)
        )
    )).scalars().all()
    completion_days = {dt.date() for dt in completed_at_values}

    daily_counts = {(today - timedelta(days=i)): 0 for i in range(30)}
    for dt in completed_at_values:
        if dt.date() in daily_counts:
            daily_counts[dt.date()] += 1

    # Oldest first, as the chart expects
    trend_data = [
        {"date": d.isoformat(), "completed": daily_counts[d]}
        for d in sorted(daily_counts)
    ]

    # 3. Productivity score: of the work that was due or finished recently, how much got done.
    completed_30d = sum(1 for dt in completed_at_values if dt >= thirty_days_ago)
    overdue_open = (await db.execute(
        select(func.count(Task.id)).where(
            *live_tasks,
            Task.status.in_(("todo", "in_progress")),
            Task.due_date < now,
        )
    )).scalar() or 0
    denominator = completed_30d + overdue_open
    productivity_score = round(100 * completed_30d / denominator) if denominator else 0

    return success_response({
        "total_completed": total_completed,
        "completion_trend": trend_data,
        "productivity_score": productivity_score,
        "current_streak": _current_streak(completion_days, today),
        "longest_streak": _longest_streak(completion_days),
    })
