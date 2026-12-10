"""
Models Package
Exposes all SQLAlchemy models to Alembic and the rest of the application.
"""
from app.models.base import Base, TimestampMixin, SoftDeleteMixin
from app.models.user import User
from app.models.tag import Tag
from app.models.project import Project, ProjectTag
from app.models.task import Task, TaskTag, TaskDependency, TaskLink, TaskAttachment
from app.models.knowledge import KnowledgeItem, KnowledgeFolder, KnowledgeTag, KnowledgeBacklink, KnowledgeLink, KnowledgeVersion
from app.models.goal import Goal, GoalMilestone, GoalProject, GoalTask
from app.models.event import Event
from app.models.review import Review
from app.models.activity import ActivityLog
from app.models.focus import FocusSession, focus_session_tasks

# Ensure all models are available in the module scope
__all__ = [
    "Base",
    "TimestampMixin",
    "SoftDeleteMixin",
    "User",
    "Tag",
    "Project",
    "ProjectTag",
    "Task",
    "TaskTag",
    "TaskDependency",
    "TaskLink",
    "TaskAttachment",
    "KnowledgeItem",
    "KnowledgeFolder",
    "KnowledgeTag",
    "KnowledgeBacklink",
    "KnowledgeLink",
    "KnowledgeVersion",
    "Goal",
    "GoalMilestone",
    "GoalProject",
    "GoalTask",
    "Event",
    "Review",
    "ActivityLog",
    "FocusSession",
    "focus_session_tasks",
]
