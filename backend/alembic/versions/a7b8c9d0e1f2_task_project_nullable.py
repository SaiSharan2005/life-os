"""Make tasks.project_id nullable and backfill completed_at

Revision ID: a7b8c9d0e1f2
Revises: f1a2b3c4d5e6
Create Date: 2026-12-11 12:00:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'a7b8c9d0e1f2'
down_revision: Union[str, None] = 'f1a2b3c4d5e6'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # Tasks created without a project (quick capture) used to fail with a
    # misleading 409 because the column was NOT NULL.
    with op.batch_alter_table('tasks') as batch_op:
        batch_op.alter_column('project_id', existing_type=sa.Integer(), nullable=True)

    # Tasks marked done through a plain edit never got a completion time.
    op.execute(
        "UPDATE tasks SET completed_at = updated_at "
        "WHERE status = 'done' AND completed_at IS NULL"
    )


def downgrade() -> None:
    # Fails if any task has no project: assign or remove those tasks first
    # (this migration deliberately never deletes user data).
    with op.batch_alter_table('tasks') as batch_op:
        batch_op.alter_column('project_id', existing_type=sa.Integer(), nullable=False)
