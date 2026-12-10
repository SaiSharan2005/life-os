"""
Projects Router.
"""
from typing import List, Optional
from fastapi import APIRouter, status, Query

from app.dependencies import DbSession, CurrentUser
from app.schemas.project import ProjectCreate, ProjectUpdate, ProjectResponse, ProjectTreeResponse
from app.schemas.common import SingleResponse, PaginatedResponse
from app.repositories.project_repo import ProjectRepository
from app.core.response import success_response, paginated_response
from app.core.exceptions import NotFoundException, ForbiddenException

router = APIRouter(prefix="/projects")


@router.get("", response_model=PaginatedResponse[ProjectResponse])
async def list_projects(
    user: CurrentUser,
    db: DbSession,
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=100),
    status: Optional[str] = None
):
    """List projects for the current user."""
    repo = ProjectRepository(db)
    projects = await repo.get_user_projects(user_id=user.id, skip=skip, limit=limit, status=status)
    # Note: total count requires a separate query in a real app, hardcoding for now
    total = len(projects) if len(projects) < limit else skip + limit + 1
    return paginated_response(
        data=[ProjectResponse.model_validate(p) for p in projects],
        page=(skip // limit) + 1,
        page_size=limit,
        total=total
    )


@router.get("/tree", response_model=SingleResponse[List[ProjectTreeResponse]])
async def get_project_tree(user: CurrentUser, db: DbSession):
    """Get hierarchical project tree for the sidebar."""
    repo = ProjectRepository(db)
    projects = await repo.get_project_tree(user_id=user.id)
    return success_response(data=[ProjectTreeResponse.model_validate(p) for p in projects])


@router.post("", response_model=SingleResponse[ProjectResponse], status_code=status.HTTP_201_CREATED)
async def create_project(data: ProjectCreate, user: CurrentUser, db: DbSession):
    """Create a new project."""
    repo = ProjectRepository(db)
    
    if data.parent_project_id:
        parent = await repo.get_by_id(data.parent_project_id)
        if not parent or parent.user_id != user.id:
            raise NotFoundException("Parent Project", data.parent_project_id)

    project_data = data.model_dump()
    project_data["user_id"] = user.id
    
    project = await repo.create(project_data)
    return success_response(data=ProjectResponse.model_validate(project), message="Project created")


@router.get("/{id}", response_model=SingleResponse[ProjectResponse])
async def get_project(id: int, user: CurrentUser, db: DbSession):
    """Get a specific project."""
    repo = ProjectRepository(db)
    project = await repo.get_by_id(id)
    
    if not project or project.user_id != user.id:
        raise NotFoundException("Project", id)
        
    return success_response(data=ProjectResponse.model_validate(project))


@router.patch("/{id}", response_model=SingleResponse[ProjectResponse])
async def update_project(id: int, data: ProjectUpdate, user: CurrentUser, db: DbSession):
    """Update a project."""
    repo = ProjectRepository(db)
    project = await repo.get_by_id(id)
    
    if not project or project.user_id != user.id:
        raise NotFoundException("Project", id)
        
    if data.parent_project_id:
        parent = await repo.get_by_id(data.parent_project_id)
        if not parent or parent.user_id != user.id:
            raise NotFoundException("Parent Project", data.parent_project_id)
        if parent.id == project.id:
            raise ForbiddenException("Project cannot be its own parent")
            
    updated_project = await repo.update(project, data.model_dump(exclude_unset=True))
    return success_response(data=ProjectResponse.model_validate(updated_project), message="Project updated")


@router.delete("/{id}", response_model=SingleResponse[None])
async def delete_project(id: int, user: CurrentUser, db: DbSession):
    """Soft delete a project."""
    repo = ProjectRepository(db)
    project = await repo.get_by_id(id)
    
    if not project or project.user_id != user.id:
        raise NotFoundException("Project", id)
        
    await repo.soft_delete(project)
    return success_response(message="Project deleted")


@router.post("/{id}/archive", response_model=SingleResponse[ProjectResponse])
async def archive_project(id: int, user: CurrentUser, db: DbSession):
    """Archive a project."""
    repo = ProjectRepository(db)
    project = await repo.archive(id, user.id)
    
    if not project:
        raise NotFoundException("Project", id)
        
    return success_response(data=ProjectResponse.model_validate(project), message="Project archived")


@router.post("/{id}/unarchive", response_model=SingleResponse[ProjectResponse])
async def unarchive_project(id: int, user: CurrentUser, db: DbSession):
    """Unarchive a project."""
    repo = ProjectRepository(db)
    project = await repo.unarchive(id, user.id)
    
    if not project:
        raise NotFoundException("Project", id)
        
    return success_response(data=ProjectResponse.model_validate(project), message="Project restored")


@router.post("/{id}/goals/{goal_id}", response_model=SingleResponse[None])
async def link_project_goal(id: int, goal_id: int, user: CurrentUser, db: DbSession):
    """Link a goal to a project."""
    from app.repositories.goal_repo import GoalRepository
    
    repo = ProjectRepository(db)
    goal_repo = GoalRepository(db)
    
    project = await repo.get_by_id(id)
    if not project or project.user_id != user.id:
        raise NotFoundException("Project", id)
        
    goal = await goal_repo.get_by_id(goal_id)
    if not goal or goal.user_id != user.id:
        raise NotFoundException("Goal", goal_id)
        
    await repo.link_goal(id, goal_id)
    return success_response(message="Goal linked to project")


@router.delete("/{id}/goals/{goal_id}", response_model=SingleResponse[None])
async def unlink_project_goal(id: int, goal_id: int, user: CurrentUser, db: DbSession):
    """Unlink a goal from a project."""
    repo = ProjectRepository(db)
    project = await repo.get_by_id(id)
    
    if not project or project.user_id != user.id:
        raise NotFoundException("Project", id)
        
    await repo.unlink_goal(id, goal_id)
    return success_response(message="Goal unlinked from project")
