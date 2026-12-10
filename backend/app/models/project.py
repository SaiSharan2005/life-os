"""
Project Model — Top-level organizational entity.
"""
from typing import Optional
from sqlalchemy import String, Integer, Float, Boolean, ForeignKey, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database import Base
from app.models.base import TimestampMixin, SoftDeleteMixin


class ProjectTag(Base):
    __tablename__ = "project_tags"
    project_id: Mapped[int] = mapped_column(Integer, ForeignKey("projects.id", ondelete="CASCADE"), primary_key=True)
    tag_id: Mapped[int] = mapped_column(Integer, ForeignKey("tags.id", ondelete="CASCADE"), primary_key=True)

    # Relationships
    project: Mapped["Project"] = relationship(back_populates="project_tags")
    tag: Mapped["Tag"] = relationship(back_populates="project_tags")


class Project(Base, TimestampMixin, SoftDeleteMixin):
    __tablename__ = "projects"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    icon: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    color: Mapped[str] = mapped_column(String(7), default="#6366f1", nullable=False)
    status: Mapped[str] = mapped_column(String(50), default="active", nullable=False) # active, completed, paused, archived
    priority: Mapped[str] = mapped_column(String(50), default="medium", nullable=False) # low, medium, high
    progress: Mapped[float] = mapped_column(Float, default=0.0, nullable=False) # 0.0 to 100.0
    
    parent_project_id: Mapped[Optional[int]] = mapped_column(Integer, ForeignKey("projects.id", ondelete="SET NULL"), nullable=True)
    template_id: Mapped[Optional[int]] = mapped_column(Integer, nullable=True) # Future feature
    is_pinned: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    
    user_id: Mapped[int] = mapped_column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)

    # Relationships
    user: Mapped["User"] = relationship(back_populates="projects") # noqa
    parent_project: Mapped[Optional["Project"]] = relationship("Project", remote_side=[id], back_populates="sub_projects")
    sub_projects: Mapped[list["Project"]] = relationship("Project", back_populates="parent_project")
    project_tags: Mapped[list["ProjectTag"]] = relationship(back_populates="project", cascade="all, delete-orphan")
    tasks: Mapped[list["Task"]] = relationship(back_populates="project") # noqa
    goals: Mapped[list["Goal"]] = relationship( # noqa
        "Goal",
        secondary="goal_projects",
        primaryjoin="Project.id==GoalProject.project_id",
        secondaryjoin="Goal.id==GoalProject.goal_id",
        viewonly=True
    )

    def __repr__(self) -> str:
        return f"<Project id={self.id} name={self.name}>"
