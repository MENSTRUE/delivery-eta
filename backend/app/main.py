from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import analytics, eta, health
from app.core.config import settings
from app.core.logging import logger
from app.inference.model_loader import runtime


@asynccontextmanager
async def lifespan(_app: FastAPI):
    try:
        runtime.load()
    except Exception as exc:
        logger.error("Failed to load DeliveryETA runtime: %s", exc)
        raise
    yield


app = FastAPI(
    title=settings.app_name,
    version="1.0.0",
    description="Modular FastAPI inference and analytics service for DeliveryETA (Day 53).",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router)
app.include_router(eta.router)
app.include_router(analytics.router)
