@echo off
setlocal enabledelayedexpansion

set DATABASE_URL=postgresql+asyncpg://pos_user:pos_password@localhost:5432/pos_db
set DATABASE_URL_SYNC=postgresql+psycopg2://pos_user:pos_password@localhost:5432/pos_db
set REDIS_URL=redis://localhost:6379/0
set SECRET_KEY=dev-secret-key-change-in-production-must-be-32-chars

echo Starting Backend on port 8001...
python -m app

pause
