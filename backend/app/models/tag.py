"""
Tag Model — Reusable labels across all entity types.
"""
from sqlalchemy import String, Integer, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database import Base
from app.models.base import TimestampMixin


class Tag(Base, TimestampMixin):
    __tablename__ = "tags"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    name: Mapped[str] = mapped_column(String(50), nullable=False)
    color: Mapped[str] = mapped_column(String(7), default="#6366f1", nullable=False)  # hex color
    user_id: Mapped[int] = mapped_column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)

    # Relationships
    user: Mapped["User"] = relationship(back_populates="tags")  # noqa
    project_tags: Mapped[list["ProjectTag"]] = relationship(back_populates="tag", cascade="all, delete-orphan")  # noqa
    task_tags: Mapped[list["TaskTag"]] = relationship(back_populates="tag", cascade="all, delete-orphan")  # noqa
    knowledge_tags: Mapped[list["KnowledgeTag"]] = relationship(back_populates="tag", cascade="all, delete-orphan")  # noqa

    def __repr__(self) -> str:
        return f"<Tag id={self.id} name={self.name}>"
