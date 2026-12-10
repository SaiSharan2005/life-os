"""
Knowledge Router.
"""
from typing import List, Optional
from fastapi import APIRouter, status, Query

from app.dependencies import DbSession, CurrentUser
from app.schemas.knowledge import (
    KnowledgeItemCreate, KnowledgeItemUpdate, KnowledgeItemResponse,
    KnowledgeFolderCreate, KnowledgeFolderResponse
)
from app.schemas.common import SingleResponse, PaginatedResponse
from app.repositories.knowledge_repo import KnowledgeRepository, KnowledgeFolderRepository
from app.core.response import success_response, paginated_response
from app.core.exceptions import NotFoundException

router = APIRouter(prefix="/knowledge")


# --- Folders ---

@router.get("/folders", response_model=SingleResponse[List[KnowledgeFolderResponse]])
async def list_folders(user: CurrentUser, db: DbSession):
    """List all knowledge folders for the current user."""
    repo = KnowledgeFolderRepository(db)
    folders = await repo.get_user_folders(user_id=user.id)
    return success_response(data=[KnowledgeFolderResponse.model_validate(f) for f in folders])


@router.post("/folders", response_model=SingleResponse[KnowledgeFolderResponse], status_code=status.HTTP_201_CREATED)
async def create_folder(data: KnowledgeFolderCreate, user: CurrentUser, db: DbSession):
    """Create a new knowledge folder."""
    repo = KnowledgeFolderRepository(db)
    
    folder_data = data.model_dump()
    folder_data["user_id"] = user.id
    
    folder = await repo.create(folder_data)
    return success_response(data=KnowledgeFolderResponse.model_validate(folder), message="Folder created")


# --- Items ---

@router.get("", response_model=PaginatedResponse[KnowledgeItemResponse])
async def list_knowledge(
    user: CurrentUser,
    db: DbSession,
    folder_id: Optional[int] = None,
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=100)
):
    """List knowledge items for the current user."""
    repo = KnowledgeRepository(db)
    items = await repo.get_user_knowledge(user_id=user.id, folder_id=folder_id, skip=skip, limit=limit)
    total = len(items) if len(items) < limit else skip + limit + 1
    return paginated_response(
        data=[KnowledgeItemResponse.model_validate(i) for i in items],
        page=(skip // limit) + 1,
        page_size=limit,
        total=total
    )


@router.post("", response_model=SingleResponse[KnowledgeItemResponse], status_code=status.HTTP_201_CREATED)
async def create_knowledge(data: KnowledgeItemCreate, user: CurrentUser, db: DbSession):
    """Create a new knowledge item."""
    repo = KnowledgeRepository(db)
    
    if data.folder_id:
        folder_repo = KnowledgeFolderRepository(db)
        folder = await folder_repo.get_by_id(data.folder_id)
        if not folder or folder.user_id != user.id:
            raise NotFoundException("Folder", data.folder_id)

    item_data = data.model_dump()
    item_data["user_id"] = user.id
    item_data["current_version"] = 1
    
    item = await repo.create(item_data)
    
    # Create initial version snapshot
    await repo.create_version(item.id, item.content, 1)
    
    return success_response(data=KnowledgeItemResponse.model_validate(item), message="Document created")


@router.get("/{id}", response_model=SingleResponse[KnowledgeItemResponse])
async def get_knowledge(id: int, user: CurrentUser, db: DbSession):
    """Get a specific knowledge item."""
    repo = KnowledgeRepository(db)
    item = await repo.get_by_id(id)
    
    if not item or item.user_id != user.id:
        raise NotFoundException("Knowledge Item", id)
        
    return success_response(data=KnowledgeItemResponse.model_validate(item))


@router.patch("/{id}", response_model=SingleResponse[KnowledgeItemResponse])
async def update_knowledge(id: int, data: KnowledgeItemUpdate, user: CurrentUser, db: DbSession):
    """Update a knowledge item, creating a new version if content changed."""
    repo = KnowledgeRepository(db)
    item = await repo.get_by_id(id)
    
    if not item or item.user_id != user.id:
        raise NotFoundException("Knowledge Item", id)
        
    update_data = data.model_dump(exclude_unset=True)
    
    content_changed = "content" in update_data and update_data["content"] != item.content
    
    if content_changed:
        update_data["current_version"] = item.current_version + 1
        
    updated_item = await repo.update(item, update_data)
    
    if content_changed:
        await repo.create_version(updated_item.id, updated_item.content, updated_item.current_version)
        
    return success_response(data=KnowledgeItemResponse.model_validate(updated_item), message="Document updated")


@router.delete("/{id}", response_model=SingleResponse[None])
async def delete_knowledge(id: int, user: CurrentUser, db: DbSession):
    """Soft delete a knowledge item."""
    repo = KnowledgeRepository(db)
    item = await repo.get_by_id(id)
    
    if not item or item.user_id != user.id:
        raise NotFoundException("Knowledge Item", id)
        
    await repo.soft_delete(item)
    return success_response(message="Document deleted")
