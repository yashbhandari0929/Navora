"""Pydantic request/response schemas for the NAVORA ML API.

The prediction request accepts every raw voyage/vessel/port field plus the
freight-market indicators. Models extract their own feature subsets (defined in
the `*_meta.json` files) so the contract stays stable across model versions.
Missing numeric fields default to sensible neutral values; categorical fields
default to "_unknown" (the category every trainer registered for unknown data).
"""
from __future__ import annotations

from typing import Optional

from pydantic import BaseModel, Field


class PredictionRequest(BaseModel):
    # -- cargo / voyage --
    commodity_type: str = "_unknown"
    cargo_quantity_mt: float = Field(default=0.0, ge=0)
    origin_country: str = "_unknown"
    destination_state: str = "_unknown"
    charter_contract_type: str = "_unknown"
    cargo_hazard_classification: str = "_unknown"
    season: str = "_unknown"
    market_demand_level: str = "_unknown"
    market_supply_level: str = "_unknown"
    freight_market_trend: str = "_unknown"

    # -- vessel --
    vessel_type: str = "_unknown"
    vessel_dwt_mt: float = Field(default=0.0, ge=0)
    vessel_loa_m: float = Field(default=0.0, ge=0)
    vessel_beam_m: float = Field(default=0.0, ge=0)
    vessel_draft_m: float = Field(default=0.0, ge=0)
    vessel_age_years: float = Field(default=0.0, ge=0)
    service_speed_knots: float = Field(default=0.0, ge=0)

    # -- port --
    port_max_loa_m: float = Field(default=0.0, ge=0)
    port_max_beam_m: float = Field(default=0.0, ge=0)
    port_max_draft_m: float = Field(default=0.0, ge=0)
    port_handling_capacity_mpth: float = Field(default=0.0, ge=0)
    port_annual_capacity_mmt: float = Field(default=0.0, ge=0)
    port_capacity_util_pct: float = Field(default=0.0, ge=0)
    port_avg_wait_hours: float = Field(default=0.0, ge=0)
    port_avg_turnaround_hours: float = Field(default=0.0, ge=0)
    port_congestion_pct: float = Field(default=0.0, ge=0)
    berth_occupancy_pct: float = Field(default=0.0, ge=0)

    # -- route --
    route_distance_nm: float = Field(default=0.0, ge=0)
    est_voyage_duration_days: float = Field(default=0.0, ge=0)

    # -- macro / market --
    bdi: float = 0.0
    bcapesize: float = 0.0
    bpanamax: float = 0.0
    bsupramax: float = 0.0
    bhandysize: float = 0.0
    thermal_coal_usd: float = 0.0
    coking_coal_usd: float = 0.0
    iron_ore_usd: float = 0.0
    crude_oil_usd: float = 0.0
    bunker_fuel_usd: float = 0.0
    vlsfo_usd: float = 0.0
    import_demand_mt: float = 0.0
    export_supply_mt: float = 0.0
    fleet_capacity_mdwt: float = 0.0
    wind_speed_kmh: float = 0.0
    wave_height_m: float = 0.0
    cyclone_risk_pct: float = 0.0

    # Optional: precomputed freight-rate forecast (chained by the caller).
    # If omitted, we derive it from the freight-rate model before classifying.
    freight_rate_usd: Optional[float] = Field(default=None, ge=0)


class CompatibilityResponse(BaseModel):
    draft_compatible: bool
    loa_compatible: bool
    beam_compatible: bool
    all_compatible: bool
    vessel_draft_m: float
    vessel_loa_m: float
    vessel_beam_m: float
    port_max_draft_m: float
    port_max_loa_m: float
    port_max_beam_m: float


class FreightRateResponse(BaseModel):
    model: str
    value: float
    interval_50: list[float]
    interval_80: list[float]


class MarketEntryResponse(BaseModel):
    model: str
    entry: str
    probabilities: dict[str, float]
    confidence: float


class ForecastResponse(BaseModel):
    entry: MarketEntryResponse
    freight_rate: FreightRateResponse
    operational_risk: dict
    vessel_compatibility: dict
    compatibility: CompatibilityResponse
