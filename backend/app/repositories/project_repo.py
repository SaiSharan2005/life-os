"""
Project Repository.
"""
from typing import List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm import selectinload

from app.models.project import Project
from app.models.goal import GoalProject
from app.repositories.base import BaseRepository


class ProjectRepository(BaseRepository[Project]):
    def __init__(self, db: AsyncSession):
        super().__init__(Project, db)

    async def get_by_id(self, id: int) -> Optional[Project]:
        """Override to eager load goals"""
        stmt = select(Project).where(
            Project.id == id,
            Project.is_deleted == False
        ).options(
            selectinload(Project.goals)
        )
        result = await self.db.execute(stmt)
        return result.scalar_one_or_none()

    async def create(self, obj_in: dict) -> Project:
        project = await super().create(obj_in)
        return await self.get_by_id(project.id)

    async def update(self, db_obj: Project, obj_in: dict) -> Project:
        project = await super().update(db_obj, obj_in)
        return await self.get_by_id(project.id)

    async def get_user_projects(
        self, 
        user_id: int, 
        skip: int = 0, 
        limit: int = 100,
        status: Optional[str] = None
    ) -> List[Project]:
        """Get all projects for a user, optionally filtered by status."""
        stmt = select(Project).where(
            Project.user_id == user_id,
            Project.is_deleted == False
        ).options(
            selectinload(Project.goals)
        )
        
        if status:
            stmt = stmt.where(Project.status == status)
            
        stmt = stmt.offset(skip).limit(limit).order_by(Project.created_at.desc())
        
        result = await self.db.execute(stmt)
        return list(result.scalars().all())

    async def get_project_tree(self, user_id: int) -> List[Project]:
        """Get all root projects with their sub-projects eager loaded."""
        stmt = select(Project).where(
            Project.user_id == user_id,
            Project.parent_project_id == None,
            Project.is_deleted == False
        ).options(
            selectinload(Project.sub_projects),
            selectinload(Project.goals)
        ).order_by(Project.created_at.desc())
        
        result = await self.db.execute(stmt)
        return list(result.scalars().all())

    async def archive(self, id: int, user_id: int) -> Optional[Project]:
        """Archive a project (different from soft delete)."""
        project = await self.get_by_id(id)
        if project and project.user_id == user_id:
            project.status = "archived"
            self.db.add(project)
            await self.db.flush()
            return project
        return None

    async def unarchive(self, id: int, user_id: int) -> Optional[Project]:
        """Restore an archived project."""
        project = await self.get_by_id(id)
        if project and project.user_id == user_id:
            project.status = "active"
            self.db.add(project)
            await self.db.flush()
            return project
        return None

    async def link_goal(self, project_id: int, goal_id: int) -> bool:
        """Link a goal to a project."""
        stmt = select(GoalProject).where(
            GoalProject.project_id == project_id,
            GoalProject.goal_id == goal_id
        )
        result = await self.db.execute(stmt)
        if result.scalar_one_or_none():
            return True # already linked
            
        link = GoalProject(project_id=project_id, goal_id=goal_id)
        self.db.add(link)
        await self.db.flush()
        return True
        
    async def unlink_goal(self, project_id: int, goal_id: int) -> bool:
        """Unlink a goal from a project."""
        stmt = select(GoalProject).where(
            GoalProject.project_id == project_id,
            GoalProject.goal_id == goal_id
        )
        result = await self.db.execute(stmt)
        link = result.scalar_one_or_none()
        
        if link:
            await self.db.delete(link)
            await self.db.flush()
        return True
