"""Shared feature engineering, column metadata, and split helpers for NAVORA.

Centralizes the mapping between the raw CSV column names and snake_case
feature names so that training scripts and the serving API stay consistent.

Leakage discipline:
  - The `OUTPUT_COLUMNS` set holds columns that are prediction targets and must
    NEVER be used as features (except where a model is explicitly chained,
    e.g. market-entry consuming the predicted freight rate).
"""
from __future__ import annotations

import numpy as np
import pandas as pd

# ---------------------------------------------------------------------------
# Column name maps (raw CSV header -> snake_case)
# ---------------------------------------------------------------------------

RENAME = {
    "Record ID": "record_id",
    "Voyage Date": "voyage_date",
    "Cargo Loading Date": "cargo_loading_date",
    "Required Delivery Date": "required_delivery_date",
    "Origin Country": "origin_country",
    "Origin Port": "origin_port",
    "Destination Port": "destination_port",
    "Destination State": "destination_state",
    "Route Identifier": "route_identifier",
    "Commodity Type": "commodity_type",
    "Cargo Quantity (Metric Tonnes)": "cargo_quantity_mt",
    "Vessel Type": "vessel_type",
    "Vessel IMO Number": "vessel_imo",
    "Vessel Deadweight Tonnage (Metric Tonnes)": "vessel_dwt_mt",
    "Vessel Length Overall (Metres)": "vessel_loa_m",
    "Vessel Beam (Metres)": "vessel_beam_m",
    "Vessel Draft (Metres)": "vessel_draft_m",
    "Vessel Age (Years)": "vessel_age_years",
    "Service Speed (Knots)": "service_speed_knots",
    "Route Distance (Nautical Miles)": "route_distance_nm",
    "Estimated Voyage Duration (Days)": "est_voyage_duration_days",
    "Port Maximum Length Overall Allowed (Metres)": "port_max_loa_m",
    "Port Maximum Beam Allowed (Metres)": "port_max_beam_m",
    "Port Maximum Draft Allowed (Metres)": "port_max_draft_m",
    "Port Cargo Handling Capacity (Metric Tonnes per Hour)": "port_handling_capacity_mpth",
    "Port Annual Cargo Capacity (Million Metric Tonnes)": "port_annual_capacity_mmt",
    "Port Capacity Utilization (Percentage)": "port_capacity_util_pct",
    "Port Average Waiting Time (Hours)": "port_avg_wait_hours",
    "Port Average Turnaround Time (Hours)": "port_avg_turnaround_hours",
    "Port Congestion Level (Percentage)": "port_congestion_pct",
    "Berth Occupancy Percentage": "berth_occupancy_pct",
    "Baltic Dry Index": "bdi",
    "Baltic Capesize Index": "bcapesize",
    "Baltic Panamax Index": "bpanamax",
    "Baltic Supramax Index": "bsupramax",
    "Baltic Handysize Index": "bhandysize",
    "Thermal Coal Price (USD per Metric Tonne)": "thermal_coal_usd",
    "Coking Coal Price (USD per Metric Tonne)": "coking_coal_usd",
    "Iron Ore Price (USD per Metric Tonne)": "iron_ore_usd",
    "Crude Oil Price (USD per Barrel)": "crude_oil_usd",
    "Marine Bunker Fuel Price (USD per Metric Tonne)": "bunker_fuel_usd",
    "Very Low Sulphur Fuel Oil Price (USD per Metric Tonne)": "vlsfo_usd",
    "High Sulphur Fuel Oil Price (USD per Metric Tonne)": "hfo_usd",
    "Heavy Fuel Oil Price (USD per Metric Tonne)": "hsfo_usd",
    "Marine Gas Oil Price (USD per Metric Tonne)": "mgo_usd",
    "Import Demand (Metric Tonnes)": "import_demand_mt",
    "Export Supply (Metric Tonnes)": "export_supply_mt",
    "Global Dry Bulk Fleet Capacity (Million Deadweight Tonnes)": "fleet_capacity_mdwt",
    "Average Wind Speed (Kilometres per Hour)": "wind_speed_kmh",
    "Significant Wave Height (Metres)": "wave_height_m",
    "Cyclone Risk Level (Percentage)": "cyclone_risk_pct",
    "Season": "season",
    "Market Demand Level": "market_demand_level",
    "Market Supply Level": "market_supply_level",
    "Freight Market Trend": "freight_market_trend",
    "Freight Rate (USD per Metric Tonne)": "freight_rate_usd",
    "Estimated Voyage Cost (USD)": "est_voyage_cost_usd",
    "Carbon Emission Estimate (Tonnes CO\u2082)": "carbon_emission_tonnes",
    "Expected Vessel Idle Time (Hours)": "expected_idle_hours",
    "Market Entry Recommendation": "market_entry_recommendation",
    "Charter Contract Type": "charter_contract_type",
    "Cargo Hazard Classification": "cargo_hazard_classification",
    "Is Port Draft Compatible": "is_port_draft_compatible",
    "Vessel Compatibility Score (Percentage)": "vessel_compatibility_pct",
    "Operational Risk Score (Percentage)": "operational_risk_pct",
    "Prediction Confidence Score (Percentage)": "prediction_confidence_pct",
    "Voyage_Year": "voyage_year",
    "Voyage_Month": "voyage_month",
    "Voyage_Day": "voyage_day",
    "Voyage_DayOfWeek": "voyage_dayofweek",
    "Loading_Year": "loading_year",
    "Loading_Month": "loading_month",
    "Delivery_Year": "delivery_year",
    "Delivery_Month": "delivery_month",
    "Delivery_Window_Days": "delivery_window_days",
}

# All columns that are prediction targets / outputs - never used as raw features
OUTPUT_COLUMNS = [
    "freight_rate_usd",
    "est_voyage_cost_usd",
    "carbon_emission_tonnes",
    "expected_idle_hours",
    "market_entry_recommendation",
    "vessel_compatibility_pct",
    "operational_risk_pct",
    "prediction_confidence_pct",
    "is_port_draft_compatible",
]

# Categorical columns (fed to XGBoost as native categorical dtype)
CATEGORICAL_COLUMNS = [
    "origin_country",
    "origin_port",
    "destination_port",
    "destination_state",
    "route_identifier",
    "commodity_type",
    "vessel_type",
    "season",
    "market_demand_level",
    "market_supply_level",
    "freight_market_trend",
    "charter_contract_type",
    "cargo_hazard_classification",
]

# Numeric feature columns (excludes IDs, dates, and outputs)
NUMERIC_COLUMNS = [
    "cargo_quantity_mt",
    "vessel_dwt_mt",
    "vessel_loa_m",
    "vessel_beam_m",
    "vessel_draft_m",
    "vessel_age_years",
    "service_speed_knots",
    "route_distance_nm",
    "est_voyage_duration_days",
    "port_max_loa_m",
    "port_max_beam_m",
    "port_max_draft_m",
    "port_handling_capacity_mpth",
    "port_annual_capacity_mmt",
    "port_capacity_util_pct",
    "port_avg_wait_hours",
    "port_avg_turnaround_hours",
    "port_congestion_pct",
    "berth_occupancy_pct",
    "bdi",
    "bcapesize",
    "bpanamax",
    "bsupramax",
    "bhandysize",
    "thermal_coal_usd",
    "coking_coal_usd",
    "iron_ore_usd",
    "crude_oil_usd",
    "bunker_fuel_usd",
    "vlsfo_usd",
    "hfo_usd",
    "hsfo_usd",
    "mgo_usd",
    "import_demand_mt",
    "export_supply_mt",
    "fleet_capacity_mdwt",
    "wind_speed_kmh",
    "wave_height_m",
    "cyclone_risk_pct",
    "voyage_year",
    "voyage_month",
    "voyage_day",
    "voyage_dayofweek",
    "delivery_window_days",
]


def load_cleaned(path: str) -> pd.DataFrame:
    """Load the cleaned CSV and normalize column names to snake_case."""
    df = pd.read_csv(path)
    df.columns = [RENAME.get(c, c) for c in df.columns]
    # Normalize whitespace in string columns
    for c in df.select_dtypes(include=object).columns:
        df[c] = df[c].astype(str).str.strip()
    # Parse date columns to datetime
    for c in ["voyage_date", "cargo_loading_date", "required_delivery_date"]:
        if c in df.columns:
            df[c] = pd.to_datetime(df[c], errors="coerce")
    return df


def time_split(df: pd.DataFrame, test_frac: float = 0.15, date_col: str = "voyage_date"):
    """Time-based (not random) train/test split, sorted by date.

    Training on history, testing on the most recent `test_frac` by voyage date.
    """
    df = df.sort_values(date_col).reset_index(drop=True)
    cut = int(len(df) * (1 - test_frac))
    train = df.iloc[:cut].copy()
    test = df.iloc[cut:].copy()
    return train, test


def make_categorical(df: pd.DataFrame, columns: list[str] | None = None) -> pd.DataFrame:
    """Cast categorical columns to pandas 'category' dtype for XGBoost native support."""
    df = df.copy()
    for c in (columns or CATEGORICAL_COLUMNS):
        if c in df.columns:
            df[c] = df[c].astype("category")
    return df


def category_levels(df: pd.DataFrame, columns: list[str] | None = None) -> dict[str, list[str]]:
    """Record the exact category levels per categorical column.

    Serving must apply the SAME category sets as training, otherwise XGBoost's
    native-categorical feature types misalign and predictions corrupt. This is
    persisted to each model's meta file at train time.
    """
    levels = {}
    for c in (columns or CATEGORICAL_COLUMNS):
        if c in df.columns and df[c].dtype.name == "category":
            levels[c] = [str(x) for x in df[c].cat.categories.tolist()]
        elif c in df.columns:
            levels[c] = [str(x) for x in pd.unique(df[c].dropna().astype(str)).tolist()]
    return levels


def apply_category_levels(df: pd.DataFrame, levels: dict[str, list[str]]) -> pd.DataFrame:
    """Cast columns to categorical using pre-recorded training categories.

    Any value not present in the training categories is mapped to an '_unknown'
    level (which every trainer registered), instead of silently creating a
    single-row category that breaks DMatrix feature-type alignment.
    """
    df = df.copy()
    for c, cats in levels.items():
        if c not in df.columns:
            df[c] = "_unknown"
        if "_unknown" not in cats:
            cats = cats + ["_unknown"]
        df[c] = pd.Categorical(df[c].astype(str), categories=cats)
    return df


def add_rolling_features(df: pd.DataFrame) -> pd.DataFrame:
    """Add 7/30-day rolling means of key market indices per commodity.

    These rolling features are what make the forecast useful (persistence of
    market conditions) rather than just fitting same-day index snapshots.
    """
    df = df.copy().sort_values("voyage_date").reset_index(drop=True)
    for col in ["bdi", "bcapesize", "bpanamax", "bsupramax", "bhandysize", "bunker_fuel_usd"]:
        if col not in df.columns:
            continue
        for w in (7, 30):
            df[f"{col}_roll{w}"] = (
                df.groupby("commodity_type", observed=True)[col]
                .transform(lambda s: s.rolling(w, min_periods=1).mean())
            )
    return df
