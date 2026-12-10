"""
Goal Model — Long and short term goal tracking with milestones.
"""
from datetime import datetime
from typing import Optional
from sqlalchemy import String, Integer, Float, ForeignKey, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database import Base, UTCDateTime
from app.models.base import TimestampMixin, SoftDeleteMixin


class GoalTask(Base):
    __tablename__ = "goal_tasks"
    goal_id: Mapped[int] = mapped_column(Integer, ForeignKey("goals.id", ondelete="CASCADE"), primary_key=True)
    task_id: Mapped[int] = mapped_column(Integer, ForeignKey("tasks.id", ondelete="CASCADE"), primary_key=True)


class GoalProject(Base):
    __tablename__ = "goal_projects"
    goal_id: Mapped[int] = mapped_column(Integer, ForeignKey("goals.id", ondelete="CASCADE"), primary_key=True)
    project_id: Mapped[int] = mapped_column(Integer, ForeignKey("projects.id", ondelete="CASCADE"), primary_key=True)


class GoalMilestone(Base, TimestampMixin):
    __tablename__ = "goal_milestones"
    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    goal_id: Mapped[int] = mapped_column(Integer, ForeignKey("goals.id", ondelete="CASCADE"), nullable=False)
    title: Mapped[str] = mapped_column(String(500), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    status: Mapped[str] = mapped_column(String(50), default="pending", nullable=False) # pending, achieved, missed
    due_date: Mapped[Optional[datetime]] = mapped_column(UTCDateTime(), nullable=True)

    # Relationship
    goal: Mapped["Goal"] = relationship(back_populates="milestones")


class Goal(Base, TimestampMixin, SoftDeleteMixin):
    __tablename__ = "goals"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    title: Mapped[str] = mapped_column(String(500), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    
    type: Mapped[str] = mapped_column(String(50), nullable=False) # daily, weekly, monthly, quarterly, yearly, longterm
    status: Mapped[str] = mapped_column(String(50), default="active", nullable=False) # active, achieved, archived, abandoned
    priority: Mapped[str] = mapped_column(String(50), default="medium", nullable=False) # low, medium, high
    
    progress: Mapped[float] = mapped_column(Float, default=0.0, nullable=False) # 0.0 to 100.0
    deadline: Mapped[Optional[datetime]] = mapped_column(UTCDateTime(), nullable=True)
    
    user_id: Mapped[int] = mapped_column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)

    # Relationships
    milestones: Mapped[list["GoalMilestone"]] = relationship(back_populates="goal", cascade="all, delete-orphan")
    
    # Tasks and projects linked to this goal
    tasks: Mapped[list["Task"]] = relationship(
        "Task",
        secondary="goal_tasks",
        primaryjoin=id==GoalTask.goal_id,
        secondaryjoin="Task.id==GoalTask.task_id"
    )
    projects: Mapped[list["Project"]] = relationship(
        "Project",
        secondary="goal_projects",
        primaryjoin=id==GoalProject.goal_id,
        secondaryjoin="Project.id==GoalProject.project_id"
    )

    def __repr__(self) -> str:
        return f"<Goal id={self.id} title={self.title} type={self.type}>"
