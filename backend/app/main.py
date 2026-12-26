# FastAPI application entry point.
import logging
import os
import secrets
from contextlib import asynccontextmanager
from datetime import datetime, timezone
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.v1 import router as v1_router
from app.core.config import settings
from app.core.database import Base, SessionLocal, engine
from app.services.seed import seed_if_empty


@asynccontextmanager
async def lifespan(_: FastAPI):
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_if_empty(db)
    finally:
        db.close()
    yield


app = FastAPI(
    title=settings.APP_NAME,
    version="0.2.0",
    description="Zero-Friction Digital Visitor, Asset & Lab Compliance System",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_origin_regex=r"https?://(localhost|127\.0\.0\.1)(:\d+)?",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(v1_router)


@app.get("/health", tags=["system"])
def health_check() -> dict[str, str]:
    """Return service health status."""
    return {
        "status": "ok",
        "service": "gatesync-api",
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }


@app.middleware("http")
async def identity_diagnostics(request, call_next):
    response = await call_next(request)
    if os.getenv("IDENTITY_DEBUG") == "1" and any(
        request.url.path.startswith("/api/v1/" + prefix)
        for prefix in ("visits", "visitors", "registrations", "attendees", "checklists")
    ):
        supplied = request.headers.get("X-Request-ID", "")
        correlation = supplied if len(supplied) <= 64 and supplied.replace("-", "").isalnum() else secrets.token_hex(16)
        logging.getLogger("identity").info("request_id=%s method=%s path=%s status=%s", correlation, request.method, request.url.path, response.status_code)
    return response
