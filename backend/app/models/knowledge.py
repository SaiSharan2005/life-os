"""
Knowledge Model — The second brain, notes, and links.
"""
from typing import Optional
from sqlalchemy import String, Integer, Boolean, ForeignKey, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database import Base
from app.models.base import TimestampMixin, SoftDeleteMixin


class KnowledgeTag(Base):
    __tablename__ = "knowledge_tags"
    knowledge_id: Mapped[int] = mapped_column(Integer, ForeignKey("knowledge_items.id", ondelete="CASCADE"), primary_key=True)
    tag_id: Mapped[int] = mapped_column(Integer, ForeignKey("tags.id", ondelete="CASCADE"), primary_key=True)

    # Relationships
    knowledge: Mapped["KnowledgeItem"] = relationship(back_populates="knowledge_tags")
    tag: Mapped["Tag"] = relationship(back_populates="knowledge_tags")


class KnowledgeFolder(Base, TimestampMixin):
    __tablename__ = "knowledge_folders"
    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    parent_folder_id: Mapped[Optional[int]] = mapped_column(Integer, ForeignKey("knowledge_folders.id", ondelete="SET NULL"), nullable=True)
    user_id: Mapped[int] = mapped_column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)

    # Relationships
    parent_folder: Mapped[Optional["KnowledgeFolder"]] = relationship("KnowledgeFolder", remote_side=[id], back_populates="sub_folders")
    sub_folders: Mapped[list["KnowledgeFolder"]] = relationship("KnowledgeFolder", back_populates="parent_folder")
    knowledge_items: Mapped[list["KnowledgeItem"]] = relationship(back_populates="folder")


class KnowledgeBacklink(Base):
    __tablename__ = "knowledge_backlinks"
    source_knowledge_id: Mapped[int] = mapped_column(Integer, ForeignKey("knowledge_items.id", ondelete="CASCADE"), primary_key=True)
    target_knowledge_id: Mapped[int] = mapped_column(Integer, ForeignKey("knowledge_items.id", ondelete="CASCADE"), primary_key=True)


class KnowledgeLink(Base):
    """Polymorphic linking table to connect knowledge to ANY other entity."""
    __tablename__ = "knowledge_links"
    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    knowledge_id: Mapped[int] = mapped_column(Integer, ForeignKey("knowledge_items.id", ondelete="CASCADE"), nullable=False)
    entity_type: Mapped[str] = mapped_column(String(50), nullable=False) # 'project', 'task', 'goal', 'review'
    entity_id: Mapped[int] = mapped_column(Integer, nullable=False)
    
    knowledge: Mapped["KnowledgeItem"] = relationship(back_populates="links")


class KnowledgeVersion(Base, TimestampMixin):
    __tablename__ = "knowledge_versions"
    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    knowledge_id: Mapped[int] = mapped_column(Integer, ForeignKey("knowledge_items.id", ondelete="CASCADE"), nullable=False)
    content: Mapped[str] = mapped_column(Text, nullable=False)
    version_number: Mapped[int] = mapped_column(Integer, nullable=False)
    
    knowledge: Mapped["KnowledgeItem"] = relationship(back_populates="versions")


class KnowledgeItem(Base, TimestampMixin, SoftDeleteMixin):
    __tablename__ = "knowledge_items"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    title: Mapped[str] = mapped_column(String(500), nullable=False)
    content: Mapped[str] = mapped_column(Text, nullable=False)
    content_type: Mapped[str] = mapped_column(String(50), default="markdown", nullable=False) # markdown, rich_text
    
    folder_id: Mapped[Optional[int]] = mapped_column(Integer, ForeignKey("knowledge_folders.id", ondelete="SET NULL"), nullable=True)
    user_id: Mapped[int] = mapped_column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    
    is_pinned: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    current_version: Mapped[int] = mapped_column(Integer, default=1, nullable=False)

    # Relationships
    folder: Mapped[Optional["KnowledgeFolder"]] = relationship(back_populates="knowledge_items")
    knowledge_tags: Mapped[list["KnowledgeTag"]] = relationship(back_populates="knowledge", cascade="all, delete-orphan")
    links: Mapped[list["KnowledgeLink"]] = relationship(back_populates="knowledge", cascade="all, delete-orphan")
    versions: Mapped[list["KnowledgeVersion"]] = relationship(back_populates="knowledge", cascade="all, delete-orphan")
    
    # Backlinks (items linking to this one, and items this one links to)
    outgoing_links: Mapped[list["KnowledgeItem"]] = relationship(
        "KnowledgeItem",
        secondary="knowledge_backlinks",
        primaryjoin=id==KnowledgeBacklink.source_knowledge_id,
        secondaryjoin=id==KnowledgeBacklink.target_knowledge_id,
        back_populates="incoming_links"
    )
    incoming_links: Mapped[list["KnowledgeItem"]] = relationship(
        "KnowledgeItem",
        secondary="knowledge_backlinks",
        primaryjoin=id==KnowledgeBacklink.target_knowledge_id,
        secondaryjoin=id==KnowledgeBacklink.source_knowledge_id,
        back_populates="outgoing_links"
    )

    def __repr__(self) -> str:
        return f"<KnowledgeItem id={self.id} title={self.title}>"
