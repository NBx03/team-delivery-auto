from __future__ import annotations

from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.core.config import Settings, get_settings
from app.core.database import SessionLocal, engine, init_db
from app.core.rate_limit import lead_rate_limiter
from app.routers import admin, auth, public
from app.services.seed import seed_database


def create_app(custom_settings: Settings | None = None) -> FastAPI:
    """Create and configure the FastAPI application instance."""
    settings = custom_settings or get_settings()
    settings.upload_path.mkdir(parents=True, exist_ok=True)

    @asynccontextmanager
    async def lifespan(_app: FastAPI) -> AsyncIterator[None]:
        lead_rate_limiter.configure(
            max_requests=settings.RATE_LIMIT_MAX_REQUESTS,
            window_seconds=settings.RATE_LIMIT_WINDOW_SECONDS,
            enabled=settings.RATE_LIMIT_ENABLED,
        )
        settings.upload_path.mkdir(parents=True, exist_ok=True)
        init_db(engine)
        if settings.SEED_ON_STARTUP:
            with SessionLocal() as db:
                seed_database(
                    db,
                    seed_assets_dir=settings.seed_assets_path,
                    upload_dir=settings.upload_path,
                )
        yield

    application = FastAPI(
        title=settings.APP_NAME,
        version="1.0.0",
        lifespan=lifespan,
    )

    application.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins_list,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    application.mount(
        "/uploads",
        StaticFiles(directory=str(settings.upload_path), check_dir=False),
        name="uploads",
    )

    application.include_router(public.router)
    application.include_router(auth.router)
    application.include_router(admin.router)

    return application


app = create_app()
