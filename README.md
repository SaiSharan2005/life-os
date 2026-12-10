# Personal Operating System

A single-user productivity app that brings tasks, projects, goals, calendar, focus sessions, knowledge notes and periodic reviews into one dashboard.

## Features

- **Dashboard**: today's tasks, upcoming deadlines, weekly summary (tasks completed, hours focused, goal progress)
- **Tasks**: priorities, statuses, subtasks, dependencies (with cycle detection), filtering and pagination
- **Projects and Goals**: group tasks, track progress
- **Calendar**: events and deadlines
- **Focus timer**: timed sessions linked to tasks, with a checkout step
- **Knowledge base**: notes and resources
- **Reviews**: weekly and periodic reflections
- **Analytics**: productivity score, streaks and a 30-day trend

## Tech stack

| Layer    | Technology |
|----------|------------|
| Backend  | FastAPI, async SQLAlchemy 2.x, Alembic, Pydantic v2, JWT auth (python-jose, passlib + bcrypt) |
| Database | SQLite by default (`backend/pos.db`); PostgreSQL is supported through `DATABASE_URL` |
| Frontend | React + TypeScript (Create React App), React Query, Zustand, Tailwind CSS, Radix UI |

## Project structure

```
backend/
  app/            FastAPI app (routers, models, schemas, repositories)
  alembic/        database migrations
  scripts/        seed and maintenance scripts (e.g. reset_password.py)
frontend/
  src/            pages, components, hooks, api client, stores
docker-compose.yml
```

## Getting started

### Prerequisites

- Python 3.11 or newer
- Node.js 18 or newer

### 1. Backend

```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env
```

Edit `backend/.env`:

- Set `SECRET_KEY` to a long random string.
- For SQLite (simplest), use:
  ```
  DATABASE_URL="sqlite+aiosqlite:///./pos.db"
  DATABASE_URL_SYNC="sqlite:///./pos.db"
  ```
  The example file points at PostgreSQL, so change these unless you run Postgres.

Create or upgrade the schema, then start the API:

```powershell
alembic upgrade head
python -m app
```

The API runs on <http://localhost:8001>, with all routes under `/api/v1` and interactive docs at `/docs` when `DEBUG=true`. Health check: `GET /health`.

> `run.bat` and `run.ps1` set PostgreSQL environment variables that override `.env`. Use them only if you run Postgres.

### 2. Frontend

```powershell
cd frontend
npm install
```

Create `frontend/.env.local`:

```
REACT_APP_API_URL=http://localhost:8001/api/v1
```

Then start it:

```powershell
npm start
```

Open <http://localhost:3000>.

### 3. First login

This is a single-user app. On a fresh database, create the account through `POST /api/v1/auth/setup` (try it from `/docs`), then sign in on the login page.

To reset a forgotten password:

```powershell
cd backend
python scripts/reset_password.py <email> <new_password>
```

## Configuration

Backend settings come from `backend/.env` (see `backend/.env.example`):

| Variable | Purpose |
|----------|---------|
| `SECRET_KEY` | JWT signing key. Keep it secret and change it for any real use |
| `DATABASE_URL`, `DATABASE_URL_SYNC` | Async and sync database URLs |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | Login token lifetime |
| `CORS_ORIGINS` | Allowed frontend origins |
| `UPLOAD_DIR`, `MAX_FILE_SIZE_MB` | File upload location and limit |

## Useful commands

```powershell
# Create a new migration after changing models
cd backend
alembic revision --autogenerate -m "describe change"
alembic upgrade head

# Type-check the frontend
cd frontend
npx tsc --noEmit

# Production build of the frontend
npm run build
```

## Notes

- Never commit `backend/.env`, `frontend/.env.local` or the `*.db` database; they are git-ignored.
- Dates are stored and returned in UTC (ISO 8601 with a `Z` suffix).
- The Docker files are not up to date (they reference port 8000 and a missing `frontend/Dockerfile`), so use the manual steps above.
