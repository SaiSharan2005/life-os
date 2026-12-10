"""
Task Repository.
"""
from datetime import datetime, timezone, timedelta
from typing import List, Optional, Sequence
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, and_, or_, case

from app.models.task import Task, TaskDependency
from app.repositories.base import BaseRepository

# Higher number = more important. Sorting the raw strings alphabetically would
# put "medium"/"low" ahead of "high".
_PRIORITY_RANK = case(
    {"urgent": 4, "high": 3, "medium": 2, "low": 1},
    value=Task.priority,
    else_=0,
)


class TaskRepository(BaseRepository[Task]):
    def __init__(self, db: AsyncSession):
        super().__init__(Task, db)

    @staticmethod
    def _user_filters(
        user_id: int,
        project_id: Optional[int] = None,
        status: Optional[str] = None,
        priority: Optional[str] = None,
    ) -> list:
        filters = [Task.user_id == user_id, Task.is_deleted == False]  # noqa: E712
        if project_id:
            filters.append(Task.project_id == project_id)
        if status:
            filters.append(Task.status == status)
        if priority:
            filters.append(Task.priority == priority)
        return filters

    async def get_user_tasks(
        self,
        user_id: int,
        project_id: Optional[int] = None,
        status: Optional[str] = None,
        priority: Optional[str] = None,
        skip: int = 0,
        limit: int = 100
    ) -> List[Task]:
        """Get tasks with optional filters."""
        stmt = (
            select(Task)
            .where(*self._user_filters(user_id, project_id, status, priority))
            .order_by(
                Task.due_date.asc().nulls_last(),
                _PRIORITY_RANK.desc(),
                Task.id.asc(),  # stable order so pages never overlap
            )
            .offset(skip)
            .limit(limit)
        )
        result = await self.db.execute(stmt)
        return list(result.scalars().all())

    async def count_user_tasks(
        self,
        user_id: int,
        project_id: Optional[int] = None,
        status: Optional[str] = None,
        priority: Optional[str] = None,
    ) -> int:
        """Total number of tasks matching the same filters as get_user_tasks."""
        stmt = select(func.count(Task.id)).where(
            *self._user_filters(user_id, project_id, status, priority)
        )
        return (await self.db.execute(stmt)).scalar() or 0

    async def get_open_tasks(self, user_id: int, limit: int = 100) -> List[Task]:
        """Tasks that still need doing (todo or in progress)."""
        stmt = (
            select(Task)
            .where(
                Task.user_id == user_id,
                Task.is_deleted == False,  # noqa: E712
                Task.status.in_(("todo", "in_progress")),
            )
            .order_by(
                Task.due_date.asc().nulls_last(),
                _PRIORITY_RANK.desc(),
                Task.id.asc(),
            )
            .limit(limit)
        )
        result = await self.db.execute(stmt)
        return list(result.scalars().all())

    async def get_tasks_due_today(self, user_id: int) -> List[Task]:
        """Get tasks due today (or overdue and not done)."""
        now = datetime.now(timezone.utc)
        today_start = now.replace(hour=0, minute=0, second=0, microsecond=0)
        today_end = today_start + timedelta(days=1)

        stmt = select(Task).where(
            Task.user_id == user_id,
            Task.is_deleted == False,
            Task.status.notin_(("done", "cancelled")),
            or_(
                and_(Task.due_date >= today_start, Task.due_date < today_end),
                Task.due_date < today_start # Overdue
            )
        ).order_by(Task.due_date.asc(), _PRIORITY_RANK.desc(), Task.id.asc())

        result = await self.db.execute(stmt)
        return list(result.scalars().all())

    async def get_upcoming_deadlines(
        self, user_id: int, after: datetime, until: datetime
    ) -> List[Task]:
        """Open tasks whose due date falls in (after, until]."""
        stmt = select(Task).where(
            Task.user_id == user_id,
            Task.is_deleted == False,  # noqa: E712
            Task.status.in_(("todo", "in_progress")),
            Task.due_date > after,
            Task.due_date <= until,
        ).order_by(Task.due_date.asc(), Task.id.asc())
        result = await self.db.execute(stmt)
        return list(result.scalars().all())

    async def dependency_exists(self, dependent_id: int, dependency_id: int) -> bool:
        stmt = select(TaskDependency).where(
            TaskDependency.dependent_task_id == dependent_id,
            TaskDependency.dependency_task_id == dependency_id,
        )
        return (await self.db.execute(stmt)).first() is not None

    async def would_create_cycle(self, dependent_id: int, dependency_id: int) -> bool:
        """
        True if making `dependent_id` depend on `dependency_id` would create a loop,
        i.e. `dependency_id` already (transitively) depends on `dependent_id`.
        """
        seen = {dependency_id}
        frontier: Sequence[int] = [dependency_id]
        while frontier:
            stmt = select(TaskDependency.dependency_task_id).where(
                TaskDependency.dependent_task_id.in_(frontier)
            )
            next_ids = {row[0] for row in (await self.db.execute(stmt)).all()}
            if dependent_id in next_ids:
                return True
            frontier = [i for i in next_ids if i not in seen]
            seen.update(frontier)
        return False

    async def add_dependency(self, dependent_id: int, dependency_id: int) -> bool:
        """Add a dependency relationship (no-op if it already exists)."""
        if await self.dependency_exists(dependent_id, dependency_id):
            return False
        dependency = TaskDependency(
            dependent_task_id=dependent_id,
            dependency_task_id=dependency_id
        )
        self.db.add(dependency)
        await self.db.flush()
        return True

    async def get_dependencies(self, task_id: int) -> List[Task]:
        """Get (non-deleted) tasks that the given task depends on."""
        stmt = select(Task).join(
            TaskDependency,
            TaskDependency.dependency_task_id == Task.id
        ).where(
            TaskDependency.dependent_task_id == task_id,
            Task.is_deleted == False,  # noqa: E712
        )
        result = await self.db.execute(stmt)
        return list(result.scalars().all())
