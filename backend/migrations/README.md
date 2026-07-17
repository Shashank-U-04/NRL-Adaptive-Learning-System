# Database migrations (Alembic)

Production schema changes go through Alembic. Local/dev can still rely on
SQLAlchemy `create_all()` (see `AUTO_CREATE_TABLES` in `app/main.py`),
but production must apply migrations explicitly before each deploy.

## Quick reference

All commands are run from the `backend/` directory with `DATABASE_URL`
set in your environment (or in the repo-root `.env`).

```bash
# Apply all pending migrations
alembic upgrade head

# Show the current applied revision
alembic current

# Generate SQL without applying (useful for review)
alembic upgrade head --sql

# Roll back the most recent revision (use with care)
alembic downgrade -1
```

## First-time setup

### Brand-new database

A single command builds the entire schema — `0000_baseline` creates every
table, then the later revisions apply on top:

```bash
alembic upgrade head
```

No `create_all` + `stamp` bootstrap is needed anymore. (You still run
`python seed.py` afterwards to load topics/modules/questions.)

### Existing database (already created via `create_all()`)

Use this path on environments that ran the app before Alembic was introduced.
`alembic upgrade head` is safe here too: `0000_baseline` detects the existing
`users` table and no-ops, and the later revisions use column-presence checks,
so nothing is re-created or duplicated.

```bash
alembic upgrade head
```

The baseline is guarded (skips when `users` already exists), and migration
0001 adds `question_attempts.source_question_id` idempotently — it inspects
the table first and skips the `ALTER` when the column already exists.

## Plain-SQL alternative

If you can't (or don't want to) install Alembic in production, the same
change can be applied directly with `psql`:

```sql
-- 001_add_source_question_id.sql
ALTER TABLE question_attempts
  ADD COLUMN IF NOT EXISTS source_question_id VARCHAR(80);
```

A copy lives at `backend/migrations/sql/001_add_source_question_id.sql`.

## Authoring new migrations

```bash
# Autogenerate from model changes (review the diff carefully)
alembic revision --autogenerate -m "add foo to bar"

# Empty migration template
alembic revision -m "data backfill"
```

Keep migrations idempotent where possible (`IF NOT EXISTS`, presence
checks, etc.) so re-runs and rollbacks don't break a partially-migrated
environment.
