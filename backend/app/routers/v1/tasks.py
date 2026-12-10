"""
Tasks Router.
"""
from typing import List, Optional
from datetime import datetime, timezone
from fastapi import APIRouter, status, Query

from app.dependencies import DbSession, CurrentUser
from app.schemas.task import TaskCreate, TaskUpdate, TaskResponse, TaskDependencyCreate
from app.schemas.common import SingleResponse, PaginatedResponse
from app.repositories.task_repo import TaskRepository
from app.repositories.project_repo import ProjectRepository
from app.core.response import success_response, paginated_response
from app.core.exceptions import NotFoundException, ValidationException

router = APIRouter(prefix="/tasks")

# Columns that are NOT NULL in the database: an explicit null from the client
# means "leave unchanged", not "clear it" (which would be a 409/500).
_NON_NULLABLE_FIELDS = {"title", "status", "priority", "is_recurring", "is_pinned"}


async def _check_project(db, user, project_id: int) -> None:
    project = await ProjectRepository(db).get_by_id(project_id)
    if not project or project.user_id != user.id:
        raise NotFoundException("Project", project_id)


async def _check_parent_task(repo: TaskRepository, user, parent_id: int, task_id: Optional[int] = None) -> None:
    """Parent must exist, belong to the user, and must not be the task itself or one of its descendants."""
    parent = await repo.get_by_id(parent_id)
    if not parent or parent.user_id != user.id:
        raise NotFoundException("Parent Task", parent_id)
    if task_id is None:
        return
    seen = set()
    current = parent
    while current is not None and current.id not in seen:
        if current.id == task_id:
            raise ValidationException("A task cannot be its own parent or ancestor")
        seen.add(current.id)
        current = await repo.get_by_id(current.parent_task_id) if current.parent_task_id else None


async def _ensure_dependencies_done(repo: TaskRepository, task_id: int) -> None:
    for dep in await repo.get_dependencies(task_id):
        if dep.status != "done":
            raise ValidationException(f"Cannot complete. Dependent task '{dep.title}' is not done.")


@router.get("", response_model=PaginatedResponse[TaskResponse])
async def list_tasks(
    user: CurrentUser,
    db: DbSession,
    project_id: Optional[int] = None,
    status: Optional[str] = None,
    priority: Optional[str] = None,
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=100)
):
    """List tasks for the current user, optionally filtered."""
    repo = TaskRepository(db)
    tasks = await repo.get_user_tasks(
        user_id=user.id, 
        project_id=project_id,
        status=status,
        priority=priority,
        skip=skip, 
        limit=limit
    )
    total = await repo.count_user_tasks(
        user_id=user.id, project_id=project_id, status=status, priority=priority
    )
    return paginated_response(
        data=[TaskResponse.model_validate(t) for t in tasks],
        page=(skip // limit) + 1,
        page_size=limit,
        total=total
    )


@router.get("/today", response_model=SingleResponse[List[TaskResponse]])
async def get_today_tasks(user: CurrentUser, db: DbSession):
    """Get tasks due today or overdue."""
    repo = TaskRepository(db)
    tasks = await repo.get_tasks_due_today(user_id=user.id)
    return success_response(data=[TaskResponse.model_validate(t) for t in tasks])


@router.post("", response_model=SingleResponse[TaskResponse], status_code=status.HTTP_201_CREATED)
async def create_task(data: TaskCreate, user: CurrentUser, db: DbSession):
    """Create a new task."""
    repo = TaskRepository(db)
    
    # Ensure project exists and belongs to user (only if project_id provided)
    if data.project_id:
        await _check_project(db, user, data.project_id)
    if data.parent_task_id:
        await _check_parent_task(repo, user, data.parent_task_id)

    task_data = data.model_dump()
    task_data["user_id"] = user.id
    if task_data["status"] == "done":
        task_data["completed_at"] = datetime.now(timezone.utc)
    
    task = await repo.create(task_data)
    return success_response(data=TaskResponse.model_validate(task), message="Task created")


@router.get("/{id}", response_model=SingleResponse[TaskResponse])
async def get_task(id: int, user: CurrentUser, db: DbSession):
    """Get a specific task."""
    repo = TaskRepository(db)
    task = await repo.get_by_id(id)
    
    if not task or task.user_id != user.id:
        raise NotFoundException("Task", id)
        
    return success_response(data=TaskResponse.model_validate(task))


@router.patch("/{id}", response_model=SingleResponse[TaskResponse])
async def update_task(id: int, data: TaskUpdate, user: CurrentUser, db: DbSession):
    """Update a task."""
    repo = TaskRepository(db)
    task = await repo.get_by_id(id)
    
    if not task or task.user_id != user.id:
        raise NotFoundException("Task", id)
        
    update_data = {
        k: v
        for k, v in data.model_dump(exclude_unset=True).items()
        if not (v is None and k in _NON_NULLABLE_FIELDS)
    }

    if update_data.get("project_id") is not None:
        await _check_project(db, user, update_data["project_id"])
    if update_data.get("parent_task_id") is not None:
        await _check_parent_task(repo, user, update_data["parent_task_id"], task_id=task.id)

    # Keep completed_at in step with status changes made through a plain edit.
    new_status = update_data.get("status")
    if new_status == "done" and task.status != "done":
        await _ensure_dependencies_done(repo, task.id)
        if update_data.get("completed_at") is None:
            update_data["completed_at"] = datetime.now(timezone.utc)
    elif new_status and new_status != "done" and task.status == "done":
        update_data.setdefault("completed_at", None)

    updated_task = await repo.update(task, update_data)
    return success_response(data=TaskResponse.model_validate(updated_task), message="Task updated")


@router.delete("/{id}", response_model=SingleResponse[None])
async def delete_task(id: int, user: CurrentUser, db: DbSession):
    """Soft delete a task."""
    repo = TaskRepository(db)
    task = await repo.get_by_id(id)
    
    if not task or task.user_id != user.id:
        raise NotFoundException("Task", id)
        
    await repo.soft_delete(task)
    return success_response(message="Task deleted")


@router.post("/{id}/complete", response_model=SingleResponse[TaskResponse])
async def complete_task(id: int, user: CurrentUser, db: DbSession):
    """Mark a task as complete."""
    repo = TaskRepository(db)
    task = await repo.get_by_id(id)
    
    if not task or task.user_id != user.id:
        raise NotFoundException("Task", id)
        
    if task.status == "done":
        return success_response(data=TaskResponse.model_validate(task), message="Task already completed")

    await _ensure_dependencies_done(repo, id)
            
    updated_task = await repo.update(task, {
        "status": "done",
        "completed_at": datetime.now(timezone.utc)
    })
    
    # Update project progress (In a real app, this should be an event or computed)
    # Skipping exact progress calculation here for brevity
    
    return success_response(data=TaskResponse.model_validate(updated_task), message="Task completed")


@router.post("/{id}/dependencies", response_model=SingleResponse[None])
async def add_task_dependency(id: int, data: TaskDependencyCreate, user: CurrentUser, db: DbSession):
    """Add a dependency to a task."""
    repo = TaskRepository(db)
    
    task = await repo.get_by_id(id)
    if not task or task.user_id != user.id:
        raise NotFoundException("Task", id)
        
    if id == data.dependency_task_id:
        raise ValidationException("A task cannot depend on itself")

    dep_task = await repo.get_by_id(data.dependency_task_id)
    if not dep_task or dep_task.user_id != user.id:
        raise NotFoundException("Dependency Task", data.dependency_task_id)

    if await repo.dependency_exists(id, data.dependency_task_id):
        return success_response(message="Dependency already exists")

    if await repo.would_create_cycle(id, data.dependency_task_id):
        raise ValidationException("That dependency would create a circular chain, so neither task could ever be completed")
        
    await repo.add_dependency(id, data.dependency_task_id)
    return success_response(message="Dependency added")
