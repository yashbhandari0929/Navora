"""NAVORA ML serving API entrypoint.

Run:  uvicorn app.main:app --reload --port 8001
"""
from __future__ import annotations

from contextlib import asynccontextmanager

from fastapi import FastAPI

from app.api.registry import ModelRegistry
from app.api.router import router


@asynccontextmanager
async def lifespan(app: FastAPI):
    registry = ModelRegistry().load()
    router.registry = registry  # attach for Depends
    app.state.registry = registry
    print(f"[NAVORA-ML] loaded models: {registry.available()}")
    yield


app = FastAPI(
    title="NAVORA ML Service",
    version="1.0.0",
    description="Freight-rate, market-entry, operational-risk and "
                "vessel-compatibility forecast models plus the deterministic "
                "port-compatibility rule engine.",
    lifespan=lifespan,
)

app.include_router(router)
