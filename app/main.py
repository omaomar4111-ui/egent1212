# ==============================================================================
# EGENT – FastAPI Application Entry Point
# ==============================================================================
# Initialises the ASGI app, configures CORS for the Next.js frontend,
# and registers the API router.
#
# Run with:
#   uvicorn app.main:app --reload --port 8000
# ==============================================================================

from __future__ import annotations

import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.endpoints import router as api_router
from app.config import settings
from app.schemas import HealthResponse

# ---------------------------------------------------------------------------
# Logging
# ---------------------------------------------------------------------------
logging.basicConfig(
    level=getattr(logging, settings.log_level.upper(), logging.INFO),
    format="%(asctime)s  %(levelname)-8s  %(name)s  %(message)s",
)
logger = logging.getLogger("eget")


# ---------------------------------------------------------------------------
# Lifespan (replaces deprecated on_event decorators)
# ---------------------------------------------------------------------------
@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup / shutdown lifecycle."""
    logger.info(
        "Starting %s v%s",
        settings.app_name,
        settings.app_version,
    )
    yield
    logger.info("Shutting down %s", settings.app_name)


# ---------------------------------------------------------------------------
# FastAPI Application
# ---------------------------------------------------------------------------
app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_url="/openapi.json",
)

# ---------------------------------------------------------------------------
# CORS – allow requests from the Next.js frontend
# ---------------------------------------------------------------------------
origins = [
    settings.cors_origin,
    "http://localhost:3000",  # fallback if env var not set
]

# Allow additional origins from a comma-separated env var (optional)
if extra := getattr(settings, "cors_extra_origins", None):
    origins.extend([o.strip() for o in extra.split(",") if o.strip()])

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------------------------------------------------------------------
# Register Routers
# ---------------------------------------------------------------------------
app.include_router(api_router, prefix="/api/v1")


# ---------------------------------------------------------------------------
# Root health-check
# ---------------------------------------------------------------------------
@app.get("/health", tags=["System"])
async def health():
    return HealthResponse(
        version=settings.app_version,
        service=settings.app_name,
    )
