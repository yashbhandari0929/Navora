"""FastAPI router exposing the trained NAVORA models.

Endpoints mirror what the frontend service layer consumes:
  POST /forecast  - full evaluation (rate + entry + risk + compatibility + compat flags)
  POST /compatibility - deterministic port/vessel checks only
  GET  /models   - registry inventory (names + targets)
  GET  /health   - liveness
"""
from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException

from app.api.registry import ModelRegistry
from app.schemas import (
    CompatibilityResponse,
    ForecastResponse,
    FreightRateResponse,
    MarketEntryResponse,
    PredictionRequest,
)

router = APIRouter()


def get_registry() -> ModelRegistry:
    registry = router.registry  # type: ignore[attr-defined]
    return registry


@router.get("/health", tags=["system"])
def health(registry: ModelRegistry = Depends(get_registry)) -> dict:
    return {"status": "ok", "models": registry.available()}


@router.get("/models", tags=["system"])
def models(registry: ModelRegistry = Depends(get_registry)) -> dict:
    out = {}
    for key in registry.available():
        m = registry.meta(key)
        out[key] = {
            "target": m.get("target"),
            "n_features": len(m.get("features", [])),
            "model_file": m.get("best_params") and
                          f"{key}_v1.json",
        }
    return out


@router.post("/compatibility", response_model=CompatibilityResponse, tags=["rules"])
def compatibility(req: PredictionRequest,
                  registry: ModelRegistry = Depends(get_registry)) -> dict:
    row = req.model_dump()
    return registry.compatibility(row)


@router.post("/freight-rate", response_model=FreightRateResponse, tags=["models"])
def freight_rate(req: PredictionRequest,
                 registry: ModelRegistry = Depends(get_registry)) -> dict:
    row = req.model_dump()
    out = registry.predict("freight_rate", row)
    out["model"] = "freight_rate_v1"
    return out


@router.post("/market-entry", response_model=MarketEntryResponse, tags=["models"])
def market_entry(req: PredictionRequest,
                 registry: ModelRegistry = Depends(get_registry)) -> dict:
    row = req.model_dump()
    # If caller didn't supply a freight-rate forecast, chain the model's own.
    if row.get("freight_rate_usd") is None:
        row["freight_rate_usd"] = registry.predict("freight_rate", row)["value"]
    out = registry.predict("market_entry", row)
    out["model"] = "market_entry_v1"
    out["entry"] = out.pop("class")
    return out


@router.post("/forecast", response_model=ForecastResponse, tags=["models"])
def forecast(req: PredictionRequest,
             registry: ModelRegistry = Depends(get_registry)) -> dict:
    row = req.model_dump()

    rate = registry.predict("freight_rate", row)
    rate_resp = {**rate, "model": "freight_rate_v1"}

    if row.get("freight_rate_usd") is None:
        row["freight_rate_usd"] = rate["value"]
    entry = registry.predict("market_entry", row)
    entry_resp = {**entry, "model": "market_entry_v1", "entry": entry.pop("class")}

    risk = registry.predict("operational_risk", row)
    compat_sc = registry.predict("vessel_compatibility", row)

    return ForecastResponse(
        entry=entry_resp,
        freight_rate=rate_resp,
        operational_risk=risk,
        vessel_compatibility=compat_sc,
        compatibility=registry.compatibility(row),
    )
