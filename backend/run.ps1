# Start Backend (defaults to port 8001)
$env:DATABASE_URL = "postgresql+asyncpg://pos_user:pos_password@localhost:5432/pos_db"
$env:DATABASE_URL_SYNC = "postgresql+psycopg2://pos_user:pos_password@localhost:5432/pos_db"
$env:REDIS_URL = "redis://localhost:6379/0"
$env:SECRET_KEY = "dev-secret-key-change-in-production-must-be-32-chars"

Write-Host "Starting Backend on port 8001..." -ForegroundColor Green
python -m app
