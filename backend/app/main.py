"""
Personal Operating System — Backend
FastAPI Application Entry Point
"""
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import os

from app.config import settings
from app.database import engine, Base
from app.core.middleware import LoggingMiddleware
from app.core.exceptions import register_exception_handlers
from app.routers.v1 import (
    auth, projects, tasks, knowledge,
    goals, calendar, reviews, analytics, dashboard, focus
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application startup and shutdown events."""
    # Import all models so SQLAlchemy knows about them before create_all
    import app.models  # noqa: F401

    # Create all database tables that don't already exist
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    # Create upload directory if it doesn't exist
    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
    yield


def create_application() -> FastAPI:
    """Application factory."""
    app = FastAPI(
        title=settings.APP_NAME,
        version=settings.APP_VERSION,
        description="Personal Operating System — Your second brain and life management system",
        docs_url="/docs" if settings.DEBUG else None,
        redoc_url="/redoc" if settings.DEBUG else None,
        lifespan=lifespan,
    )

    # CORS
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.CORS_ORIGINS,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    # Custom middleware
    app.add_middleware(LoggingMiddleware)

    # Exception handlers
    register_exception_handlers(app)

    # Static files (uploads)
    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
    app.mount("/uploads", StaticFiles(directory=settings.UPLOAD_DIR), name="uploads")

    # API Routers
    api_prefix = "/api/v1"
    app.include_router(auth.router, prefix=api_prefix, tags=["Authentication"])
    app.include_router(dashboard.router, prefix=api_prefix, tags=["Dashboard"])
    app.include_router(projects.router, prefix=api_prefix, tags=["Projects"])
    app.include_router(tasks.router, prefix=api_prefix, tags=["Tasks"])
    app.include_router(knowledge.router, prefix=api_prefix, tags=["Knowledge"])
    app.include_router(goals.router, prefix=api_prefix, tags=["Goals"])
    app.include_router(calendar.router, prefix=api_prefix, tags=["Calendar"])
    app.include_router(reviews.router, prefix=api_prefix, tags=["Reviews"])
    app.include_router(analytics.router, prefix=api_prefix, tags=["Analytics"])
    app.include_router(focus.router, prefix=api_prefix, tags=["Focus"])

    @app.get("/health", tags=["Health"])
    async def health_check():
        return {"status": "healthy", "version": settings.APP_VERSION}

    return app


app = create_application()
