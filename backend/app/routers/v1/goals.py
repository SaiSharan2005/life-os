"""
Goals Router.
"""
from typing import Optional
from fastapi import APIRouter, status, Query

from app.dependencies import DbSession, CurrentUser
from app.schemas.goal import GoalCreate, GoalUpdate, GoalResponse
from app.schemas.common import SingleResponse, PaginatedResponse
from app.repositories.goal_repo import GoalRepository
from app.core.response import success_response, paginated_response
from app.core.exceptions import NotFoundException

router = APIRouter(prefix="/goals")


@router.get("", response_model=PaginatedResponse[GoalResponse])
async def list_goals(
    user: CurrentUser,
    db: DbSession,
    status: Optional[str] = None,
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=100)
):
    """List goals for the current user."""
    repo = GoalRepository(db)
    goals = await repo.get_user_goals(user_id=user.id, status=status, skip=skip, limit=limit)
    total = len(goals) if len(goals) < limit else skip + limit + 1
    return paginated_response(
        data=[GoalResponse.model_validate(g) for g in goals],
        page=(skip // limit) + 1,
        page_size=limit,
        total=total
    )


@router.post("", response_model=SingleResponse[GoalResponse], status_code=status.HTTP_201_CREATED)
async def create_goal(data: GoalCreate, user: CurrentUser, db: DbSession):
    """Create a new goal."""
    repo = GoalRepository(db)
    
    goal_data = data.model_dump()
    goal_data["user_id"] = user.id
    
    goal = await repo.create(goal_data)
    return success_response(data=GoalResponse.model_validate(goal), message="Goal created")


@router.get("/{id}", response_model=SingleResponse[GoalResponse])
async def get_goal(id: int, user: CurrentUser, db: DbSession):
    """Get a specific goal."""
    repo = GoalRepository(db)
    goal = await repo.get_by_id(id)
    
    if not goal or goal.user_id != user.id:
        raise NotFoundException("Goal", id)
        
    return success_response(data=GoalResponse.model_validate(goal))


@router.patch("/{id}", response_model=SingleResponse[GoalResponse])
async def update_goal(id: int, data: GoalUpdate, user: CurrentUser, db: DbSession):
    """Update a goal."""
    repo = GoalRepository(db)
    goal = await repo.get_by_id(id)
    
    if not goal or goal.user_id != user.id:
        raise NotFoundException("Goal", id)
        
    updated_goal = await repo.update(goal, data.model_dump(exclude_unset=True))
    return success_response(data=GoalResponse.model_validate(updated_goal), message="Goal updated")


@router.delete("/{id}", response_model=SingleResponse[None])
async def delete_goal(id: int, user: CurrentUser, db: DbSession):
    """Soft delete a goal."""
    repo = GoalRepository(db)
    goal = await repo.get_by_id(id)
    
    if not goal or goal.user_id != user.id:
        raise NotFoundException("Goal", id)
        
    await repo.soft_delete(goal)
    return success_response(message="Goal deleted")
