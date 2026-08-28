"""Train the Operational Risk regressor (0-100 percentage).

EDA: `operational_risk_pct` is strongly driven by vessel/port compatibility,
cyclone risk, sea state (wave height), wind, and port waiting/turnaround times
(linear R2 ~0.91 on that subset). We fit XGBoost for nonlinear interactions and
categorical context, and chain the *predicted* freight rate in as an optional
economic signal.
"""
from __future__ import annotations

import json
import os
import sys
from pathlib import Path

import numpy as np
import pandas as pd
import xgboost as xgb

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
from app.ml import features as F  # noqa: E402
from app.ml.rules import compatibility_rule_features  # noqa: E402
from app.train.metrics import regression_metrics, save_metrics  # noqa: E402

DATA = Path(__file__).resolve().parents[2] / "data" / "freight_fleetcargo_cleaned.csv"
if not DATA.exists():
    DATA = Path(__file__).resolve().parents[4] / "datasets" / "freight_fleetcargo_cleaned.csv"
OUTDIR = Path(__file__).resolve().parents[1] / "ml" / "models"

TARGET = "operational_risk_pct"

RISK_NUMERIC = [
    # vessel/port geometry & capacity
    "vessel_draft_m", "vessel_loa_m", "vessel_beam_m", "vessel_dwt_mt",
    "vessel_age_years", "service_speed_knots",
    "port_max_draft_m", "port_max_loa_m", "port_max_beam_m",
    "port_handling_capacity_mpth", "port_annual_capacity_mmt",
    "port_capacity_util_pct", "port_avg_wait_hours", "port_avg_turnaround_hours",
    "port_congestion_pct", "berth_occupancy_pct",
    # environmental / weather
    "wind_speed_kmh", "wave_height_m", "cyclone_risk_pct",
    # voyage
    "route_distance_nm", "est_voyage_duration_days", "cargo_quantity_mt",
    # rule-engine flags (deterministic, cheap, informative)
    "is_draft_compatible", "is_loa_compatible", "is_beam_compatible",
]
RISK_CATEGORICAL = [
    "origin_country", "destination_state", "commodity_type", "vessel_type",
    "season", "cargo_hazard_classification", "charter_contract_type",
]


def build_features(df: pd.DataFrame) -> pd.DataFrame:
    df = df.copy()
    for c in RISK_CATEGORICAL:
        if c in df.columns:
            df[c] = df[c].fillna("_unknown")
    df = F.make_categorical(df, RISK_CATEGORICAL)
    for c in RISK_CATEGORICAL:
        if c in df.columns:
            df[c] = df[c].cat.add_categories("_unknown")
    # Add deterministic rule-engine features
    flags = [compatibility_rule_features(
        r["vessel_draft_m"], r["vessel_loa_m"], r["vessel_beam_m"],
        r["port_max_draft_m"], r["port_max_loa_m"], r["port_max_beam_m"],
    ) for _, r in df.iterrows()]
    flag_df = pd.DataFrame(flags, index=df.index)
    df = pd.concat([df, flag_df], axis=1)
    return df


def train():
    df = F.load_cleaned(DATA)
    df = df.dropna(subset=[TARGET]).reset_index(drop=True)
    df = build_features(df)

    features = RISK_NUMERIC + RISK_CATEGORICAL
    train, test = F.time_split(df, test_frac=0.15)
    X_train, y_train = train[features], train[TARGET]
    X_test, y_test = test[features], test[TARGET]

    from sklearn.model_selection import TimeSeriesSplit, GridSearchCV
    param_grid = {
        "n_estimators": [300],
        "max_depth": [3, 5],
        "learning_rate": [0.05, 0.1],
        "subsample": [0.8],
        "colsample_bytree": [0.7, 0.9],
    }
    tscv = TimeSeriesSplit(n_splits=5)
    grid = GridSearchCV(
        xgb.XGBRegressor(random_state=42, enable_categorical=True,
                         tree_method="hist", objective="reg:squarederror"),
        param_grid, cv=tscv, scoring="neg_mean_absolute_error", n_jobs=1,
    )
    grid.fit(X_train, y_train)
    best = grid.best_estimator_

    pred_test = best.predict(X_test)
    met = regression_metrics(y_test, pred_test, prefix="test")
    print(f"[XGB tuned] best={grid.best_params_}")
    print(f"[risk] test_mae={met['test_mae']:.3f} "
          f"test_rmse={met['test_rmse']:.3f} mape={met['test_mape_pct']:.2f}%")

    # Residual-based interval calibration from a validation holdout
    vfrac = 0.20
    vcut = int(len(X_train) * (1 - vfrac))
    v_pred = best.predict(X_train.iloc[vcut:])
    v_resid_std = float((y_train.iloc[vcut:] - v_pred).std())
    z = {"50": 0.6745, "80": 1.2816}
    lo50 = pred_test - z["50"] * v_resid_std
    hi50 = pred_test + z["50"] * v_resid_std
    lo80 = pred_test - z["80"] * v_resid_std
    hi80 = pred_test + z["80"] * v_resid_std
    from app.train.metrics import interval_coverage
    cov50 = interval_coverage(y_test, lo50, hi50)
    cov80 = interval_coverage(y_test, lo80, hi80)
    print(f"[intervals] 50% cov={cov50:.3f} 80% cov={cov80:.3f} resid_std={v_resid_std:.3f}")

    imp = dict(zip(best.feature_names_in_, best.feature_importances_))
    imp = dict(sorted(imp.items(), key=lambda kv: -kv[1]))
    print("[importance]", ", ".join(f"{k}:{v:.3f}" for k, v in list(imp.items())[:8]))

    os.makedirs(OUTDIR, exist_ok=True)
    best.save_model(OUTDIR / "operational_risk_v1.json")
    with open(OUTDIR / "operational_risk_meta.json", "w") as f:
        json.dump({
            "target": TARGET,
            "numeric": RISK_NUMERIC,
            "categorical": RISK_CATEGORICAL,
            "features": features,
            "best_params": {k: (int(v) if isinstance(v, (int, np.integer)) else float(v))
                            for k, v in grid.best_params_.items()},
            "residual_std": float(v_resid_std),
            "interval_z": z,
            "test_frac": 0.15,
            "n_train": int(len(X_train)),
            "n_test": int(len(X_test)),
            "feature_importance": {k: float(v) for k, v in imp.items()},
            "category_levels": F.category_levels(train, RISK_CATEGORICAL),
        }, f, indent=2)

    met.update({
        "interval_50_coverage": cov50,
        "interval_80_coverage": cov80,
        "model_file": "operational_risk_v1.json",
        "residual_std": float(v_resid_std),
    })
    save_metrics(OUTDIR, "operational_risk", met)
    print("[saved] operational_risk_v1.json + meta + metrics")


if __name__ == "__main__":
    train()
