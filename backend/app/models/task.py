"""
Task Model — The core execution unit.
"""
from datetime import datetime
from typing import Optional
from sqlalchemy import String, Integer, Boolean, ForeignKey, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database import Base, UTCDateTime
from app.models.base import TimestampMixin, SoftDeleteMixin


class TaskTag(Base):
    __tablename__ = "task_tags"
    task_id: Mapped[int] = mapped_column(Integer, ForeignKey("tasks.id", ondelete="CASCADE"), primary_key=True)
    tag_id: Mapped[int] = mapped_column(Integer, ForeignKey("tags.id", ondelete="CASCADE"), primary_key=True)

    # Relationships
    task: Mapped["Task"] = relationship(back_populates="task_tags")
    tag: Mapped["Tag"] = relationship(back_populates="task_tags")


class TaskDependency(Base):
    __tablename__ = "task_dependencies"
    dependent_task_id: Mapped[int] = mapped_column(Integer, ForeignKey("tasks.id", ondelete="CASCADE"), primary_key=True)
    dependency_task_id: Mapped[int] = mapped_column(Integer, ForeignKey("tasks.id", ondelete="CASCADE"), primary_key=True)


class TaskLink(Base):
    __tablename__ = "task_links"
    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    task_id: Mapped[int] = mapped_column(Integer, ForeignKey("tasks.id", ondelete="CASCADE"), nullable=False)
    url: Mapped[str] = mapped_column(String(2048), nullable=False)
    title: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    
    # Relationship
    task: Mapped["Task"] = relationship(back_populates="links")


class TaskAttachment(Base, TimestampMixin):
    __tablename__ = "task_attachments"
    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    task_id: Mapped[int] = mapped_column(Integer, ForeignKey("tasks.id", ondelete="CASCADE"), nullable=False)
    filename: Mapped[str] = mapped_column(String(255), nullable=False)
    file_path: Mapped[str] = mapped_column(String(500), nullable=False)
    file_size: Mapped[int] = mapped_column(Integer, nullable=False)
    mime_type: Mapped[str] = mapped_column(String(100), nullable=False)

    # Relationship
    task: Mapped["Task"] = relationship(back_populates="attachments")


class Task(Base, TimestampMixin, SoftDeleteMixin):
    __tablename__ = "tasks"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    title: Mapped[str] = mapped_column(String(500), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    
    # Nullable: quick-captured tasks don't have to belong to a project.
    project_id: Mapped[Optional[int]] = mapped_column(Integer, ForeignKey("projects.id", ondelete="CASCADE"), nullable=True)
    user_id: Mapped[int] = mapped_column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)

    status: Mapped[str] = mapped_column(String(50), default="todo", nullable=False) # todo, in_progress, done, cancelled
    priority: Mapped[str] = mapped_column(String(50), default="medium", nullable=False) # low, medium, high, urgent
    category: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    
    start_date: Mapped[Optional[datetime]] = mapped_column(UTCDateTime(), nullable=True)
    due_date: Mapped[Optional[datetime]] = mapped_column(UTCDateTime(), nullable=True)
    completed_at: Mapped[Optional[datetime]] = mapped_column(UTCDateTime(), nullable=True)
    
    estimated_minutes: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    actual_minutes: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    
    is_recurring: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    recurrence_rule: Mapped[Optional[str]] = mapped_column(String(500), nullable=True) # RRULE string
    
    checklist_json: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    custom_fields_json: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    
    is_pinned: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    parent_task_id: Mapped[Optional[int]] = mapped_column(Integer, ForeignKey("tasks.id", ondelete="SET NULL"), nullable=True)

    # Relationships
    user: Mapped["User"] = relationship(back_populates="tasks") # noqa
    project: Mapped[Optional["Project"]] = relationship(back_populates="tasks") # noqa
    
    parent_task: Mapped[Optional["Task"]] = relationship("Task", remote_side=[id], back_populates="sub_tasks")
    sub_tasks: Mapped[list["Task"]] = relationship("Task", back_populates="parent_task")
    
    task_tags: Mapped[list["TaskTag"]] = relationship(back_populates="task", cascade="all, delete-orphan")
    links: Mapped[list["TaskLink"]] = relationship(back_populates="task", cascade="all, delete-orphan")
    attachments: Mapped[list["TaskAttachment"]] = relationship(back_populates="task", cascade="all, delete-orphan")
    
    # Dependencies (tasks this task depends on, and tasks depending on this task)
    dependencies: Mapped[list["Task"]] = relationship(
        "Task",
        secondary="task_dependencies",
        primaryjoin=id==TaskDependency.dependent_task_id,
        secondaryjoin=id==TaskDependency.dependency_task_id,
        back_populates="dependents"
    )
    dependents: Mapped[list["Task"]] = relationship(
        "Task",
        secondary="task_dependencies",
        primaryjoin=id==TaskDependency.dependency_task_id,
        secondaryjoin=id==TaskDependency.dependent_task_id,
        back_populates="dependencies"
    )

    def __repr__(self) -> str:
        return f"<Task id={self.id} title={self.title}>"
