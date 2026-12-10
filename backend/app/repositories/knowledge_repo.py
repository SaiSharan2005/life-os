"""
Knowledge Repository.
"""
from typing import List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.models.knowledge import KnowledgeItem, KnowledgeFolder, KnowledgeVersion
from app.repositories.base import BaseRepository


class KnowledgeRepository(BaseRepository[KnowledgeItem]):
    def __init__(self, db: AsyncSession):
        super().__init__(KnowledgeItem, db)

    async def get_user_knowledge(
        self, 
        user_id: int, 
        folder_id: Optional[int] = None,
        skip: int = 0, 
        limit: int = 100
    ) -> List[KnowledgeItem]:
        """Get knowledge items with optional folder filter."""
        stmt = select(KnowledgeItem).where(
            KnowledgeItem.user_id == user_id,
            KnowledgeItem.is_deleted == False
        )
        
        if folder_id is not None:
            stmt = stmt.where(KnowledgeItem.folder_id == folder_id)
            
        stmt = stmt.offset(skip).limit(limit).order_by(KnowledgeItem.updated_at.desc())
        
        result = await self.db.execute(stmt)
        return list(result.scalars().all())

    async def create_version(self, knowledge_id: int, content: str, version_number: int):
        """Create a new version snapshot of a knowledge item."""
        version = KnowledgeVersion(
            knowledge_id=knowledge_id,
            content=content,
            version_number=version_number
        )
        self.db.add(version)
        await self.db.flush()


class KnowledgeFolderRepository(BaseRepository[KnowledgeFolder]):
    def __init__(self, db: AsyncSession):
        super().__init__(KnowledgeFolder, db)

    async def get_user_folders(self, user_id: int) -> List[KnowledgeFolder]:
        """Get all folders for a user."""
        stmt = select(KnowledgeFolder).where(
            KnowledgeFolder.user_id == user_id
        ).order_by(KnowledgeFolder.name.asc())
        
        result = await self.db.execute(stmt)
        return list(result.scalars().all())
