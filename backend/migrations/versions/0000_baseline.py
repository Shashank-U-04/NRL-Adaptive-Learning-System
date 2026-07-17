"""Baseline schema

Creates the full CyberOps schema from scratch so a brand-new database can be
built with a single ``alembic upgrade head`` (no ``create_all`` + ``stamp``
dance required). Mirrors ``app.models.models`` at the point the first
incremental revision (0001) was written; later revisions patch individual
columns on top of this.

Safe on existing deployments: if the schema was already created via
``create_all()`` (the ``users`` table is present), ``upgrade`` no-ops and the
later revisions' own column guards handle any drift. On a database already
stamped at head this revision never runs at all.

Revision ID: 0000_baseline
Revises:
Create Date: 2026-07-13
"""
from __future__ import annotations

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision: str = "0000_baseline"
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

# All tables, in creation order (parents before children) — reused by both
# the pre-flight guard and the reverse-order drop in downgrade().
_TABLES: tuple[str, ...] = (
    "users",
    "topics",
    "profiles",
    "learning_modules",
    "learning_events",
    "module_progress",
    "questions",
    "sessions",
    "session_events",
    "question_attempts",
    "learner_metrics",
)


def _json() -> postgresql.JSONB:
    return postgresql.JSONB(astext_type=sa.Text())


def _created_at() -> sa.Column:
    return sa.Column("created_at", sa.DateTime(timezone=True), nullable=True)


def upgrade() -> None:
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    if "users" in inspector.get_table_names():
        # Schema already exists (older create_all deploy). Nothing to build —
        # later revisions patch individual columns via their own guards.
        return

    op.create_table(
        "users",
        sa.Column("id", sa.String(), primary_key=True),
        sa.Column("name", sa.String(length=100), nullable=False),
        sa.Column("email", sa.String(length=255), nullable=False),
        sa.Column("role", sa.String(length=20), nullable=False),
        sa.Column("is_active", sa.Boolean(), nullable=False),
        _created_at(),
    )
    op.create_index("ix_users_email", "users", ["email"], unique=True)

    op.create_table(
        "topics",
        sa.Column("id", sa.String(length=50), primary_key=True),
        sa.Column("title", sa.String(length=100), nullable=False),
        sa.Column("description", sa.Text(), nullable=True),
        sa.Column("order_index", sa.Integer(), nullable=True),
        sa.Column("is_active", sa.Boolean(), nullable=True),
    )

    op.create_table(
        "profiles",
        sa.Column("id", sa.String(), primary_key=True),
        sa.Column("user_id", sa.String(), nullable=False),
        sa.Column("knowledge_level", sa.String(length=20), nullable=True),
        sa.Column("current_streak", sa.Integer(), nullable=True),
        sa.Column("longest_streak", sa.Integer(), nullable=True),
        sa.Column("total_xp", sa.Integer(), nullable=True),
        sa.Column("sessions_completed", sa.Integer(), nullable=True),
        sa.Column("total_questions_answered", sa.Integer(), nullable=True),
        sa.Column("total_correct", sa.Integer(), nullable=True),
        sa.Column("daily_goal_minutes", sa.Integer(), nullable=True),
        sa.Column("last_active", sa.DateTime(timezone=True), nullable=True),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"], ondelete="CASCADE"),
        sa.UniqueConstraint("user_id"),
    )

    op.create_table(
        "learning_modules",
        sa.Column("id", sa.String(), primary_key=True),
        sa.Column("topic_id", sa.String(length=50), nullable=False),
        sa.Column("version", sa.Integer(), nullable=True),
        sa.Column("is_active", sa.Boolean(), nullable=True),
        sa.Column("is_ai_generated", sa.Boolean(), nullable=False),
        sa.Column("content", _json(), nullable=False),
        _created_at(),
        sa.ForeignKeyConstraint(["topic_id"], ["topics.id"]),
    )
    # Only ONE active module per topic (idempotency guarantee).
    op.create_index(
        "idx_unique_active_topic",
        "learning_modules",
        ["topic_id"],
        unique=True,
        postgresql_where=sa.text("is_active"),
    )

    op.create_table(
        "learning_events",
        sa.Column("id", sa.String(), primary_key=True),
        sa.Column("user_id", sa.String(), nullable=False),
        sa.Column("topic_id", sa.String(length=50), nullable=False),
        sa.Column("event_type", sa.String(length=20), nullable=False),
        sa.Column("is_correct", sa.Boolean(), nullable=True),
        sa.Column("details", _json(), nullable=True),
        _created_at(),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"]),
        sa.ForeignKeyConstraint(["topic_id"], ["topics.id"]),
    )
    op.create_index(
        "idx_learning_events_user_topic", "learning_events", ["user_id", "topic_id"]
    )

    op.create_table(
        "module_progress",
        sa.Column("id", sa.String(), primary_key=True),
        sa.Column("user_id", sa.String(), nullable=False),
        sa.Column("topic_id", sa.String(length=50), nullable=False),
        sa.Column("is_completed", sa.Boolean(), nullable=True),
        sa.Column("completed_lessons", _json(), nullable=True),
        sa.Column("completed_labs", _json(), nullable=True),
        sa.Column("quiz_scores", _json(), nullable=True),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=True),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"]),
        sa.ForeignKeyConstraint(["topic_id"], ["topics.id"]),
        sa.UniqueConstraint("user_id", "topic_id", name="uq_module_progress_user_topic"),
    )

    op.create_table(
        "questions",
        sa.Column("id", sa.String(), primary_key=True),
        sa.Column("topic_id", sa.String(length=50), nullable=False),
        sa.Column("difficulty", sa.String(length=10), nullable=False),
        sa.Column("source", sa.String(length=20), nullable=True),
        sa.Column("text", sa.Text(), nullable=False),
        sa.Column("options", _json(), nullable=False),
        sa.Column("correct_answer", sa.String(length=10), nullable=False),
        sa.Column("explanation", sa.Text(), nullable=True),
        sa.Column("hint", sa.Text(), nullable=True),
        sa.Column("times_served", sa.Integer(), nullable=True),
        sa.Column("times_correct", sa.Integer(), nullable=True),
        _created_at(),
        sa.ForeignKeyConstraint(["topic_id"], ["topics.id"]),
    )
    op.create_index(
        "idx_questions_topic_difficulty", "questions", ["topic_id", "difficulty"]
    )

    op.create_table(
        "sessions",
        sa.Column("id", sa.String(), primary_key=True),
        sa.Column("user_id", sa.String(), nullable=False),
        sa.Column("topic_id", sa.String(length=50), nullable=True),
        sa.Column("status", sa.String(length=20), nullable=True),
        sa.Column("state_vector", _json(), nullable=True),
        sa.Column("last_action", sa.Integer(), nullable=True),
        sa.Column("last_reward", sa.Float(), nullable=True),
        sa.Column("total_steps", sa.Integer(), nullable=True),
        sa.Column("questions_answered", sa.Integer(), nullable=True),
        sa.Column("correct_answers", sa.Integer(), nullable=True),
        sa.Column("total_reward", sa.Float(), nullable=True),
        sa.Column("hints_used", sa.Integer(), nullable=True),
        sa.Column("consecutive_correct", sa.Integer(), nullable=False),
        sa.Column("started_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("ended_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("final_knowledge_level", sa.Integer(), nullable=True),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"]),
        sa.ForeignKeyConstraint(["topic_id"], ["topics.id"]),
    )
    op.create_index("ix_sessions_user_id", "sessions", ["user_id"])
    op.create_index("idx_sessions_user", "sessions", ["user_id"])

    op.create_table(
        "session_events",
        sa.Column("id", sa.String(), primary_key=True),
        sa.Column("session_id", sa.String(), nullable=False),
        sa.Column("step_number", sa.Integer(), nullable=False),
        sa.Column("state_before", _json(), nullable=True),
        sa.Column("action_taken", sa.String(length=50), nullable=True),
        sa.Column("reward", sa.Float(), nullable=True),
        sa.Column("state_after", _json(), nullable=True),
        sa.Column("explanation", sa.Text(), nullable=True),
        _created_at(),
        sa.ForeignKeyConstraint(["session_id"], ["sessions.id"]),
    )
    op.create_index("ix_session_events_session_id", "session_events", ["session_id"])

    op.create_table(
        "question_attempts",
        sa.Column("id", sa.String(), primary_key=True),
        sa.Column("session_id", sa.String(), nullable=False),
        sa.Column("question_id", sa.String(), nullable=True),
        sa.Column("source_question_id", sa.String(length=80), nullable=True),
        sa.Column("user_id", sa.String(), nullable=False),
        sa.Column("selected_answer", sa.String(length=10), nullable=False),
        sa.Column("is_correct", sa.Boolean(), nullable=False),
        sa.Column("time_taken_seconds", sa.Integer(), nullable=True),
        sa.Column("difficulty", sa.String(length=10), nullable=True),
        _created_at(),
        sa.ForeignKeyConstraint(["session_id"], ["sessions.id"]),
        sa.ForeignKeyConstraint(["question_id"], ["questions.id"]),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"]),
    )
    op.create_index(
        "ix_question_attempts_session_id", "question_attempts", ["session_id"]
    )

    op.create_table(
        "learner_metrics",
        sa.Column("id", sa.String(), primary_key=True),
        sa.Column("user_id", sa.String(), nullable=False),
        sa.Column("topic_id", sa.String(length=50), nullable=False),
        sa.Column("xp", sa.Integer(), nullable=True),
        sa.Column("mastery_score", sa.Float(), nullable=True),
        sa.Column("questions_attempted", sa.Integer(), nullable=True),
        sa.Column("questions_correct", sa.Integer(), nullable=True),
        sa.Column("avg_time_seconds", sa.Float(), nullable=True),
        sa.Column("last_practiced", sa.DateTime(timezone=True), nullable=True),
        sa.Column("difficulty_history", _json(), nullable=True),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"]),
        sa.ForeignKeyConstraint(["topic_id"], ["topics.id"]),
        sa.UniqueConstraint("user_id", "topic_id", name="uq_learner_metrics_user_topic"),
    )


def downgrade() -> None:
    bind = op.get_bind()
    inspector = sa.inspect(bind)
    existing = set(inspector.get_table_names())
    # Drop children before parents. Dropping a table also drops its indexes.
    for table in reversed(_TABLES):
        if table in existing:
            op.drop_table(table)
