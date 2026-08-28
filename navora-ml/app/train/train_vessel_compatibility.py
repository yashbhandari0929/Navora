"""Train the Vessel Compatibility Score regressor (0-100 percentage).

EDA checked whether `vessel_compatibility_pct` is a simple formula of
draft/LOA/beam headroom: linear fit gave R2 ~0.46 (well under the 0.95 rule for
hardcoding), so it is a genuine ML target. It is modulated by port capacity,
congestion, and the same vessel/port geometry inputs as operational risk.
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
from app.train.metrics import (
    interval_coverage, regression_metrics, save_metrics,
)

DATA = Path(__file__).resolve().parents[2] / "data" / "freight_fleetcargo_cleaned.csv"
if not DATA.exists():
    DATA = Path(__file__).resolve().parents[4] / "datasets" / "freight_fleetcargo_cleaned.csv"
OUTDIR = Path(__file__).resolve().parents[1] / "ml" / "models"

TARGET = "vessel_compatibility_pct"

COMPAT_NUMERIC = [
    "vessel_draft_m", "vessel_loa_m", "vessel_beam_m", "vessel_dwt_mt",
    "vessel_age_years", "service_speed_knots",
    "port_max_draft_m", "port_max_loa_m", "port_max_beam_m",
    "port_handling_capacity_mpth", "port_annual_capacity_mmt",
    "port_capacity_util_pct", "port_avg_wait_hours", "port_avg_turnaround_hours",
    "port_congestion_pct", "berth_occupancy_pct",
    "route_distance_nm", "est_voyage_duration_days", "cargo_quantity_mt",
    "is_draft_compatible", "is_loa_compatible", "is_beam_compatible",
]
COMPAT_CATEGORICAL = [
    "origin_country", "destination_state", "commodity_type", "vessel_type",
    "season", "cargo_hazard_classification",
]


def build_features(df: pd.DataFrame) -> pd.DataFrame:
    df = df.copy()
    for c in COMPAT_CATEGORICAL:
        if c in df.columns:
            df[c] = df[c].fillna("_unknown")
    df = F.make_categorical(df, COMPAT_CATEGORICAL)
    for c in COMPAT_CATEGORICAL:
        if c in df.columns:
            df[c] = df[c].cat.add_categories("_unknown")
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

    features = COMPAT_NUMERIC + COMPAT_CATEGORICAL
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
    print(f"[compat] test_mae={met['test_mae']:.3f} "
          f"test_rmse={met['test_rmse']:.3f} mape={met['test_mape_pct']:.2f}%")

    # Residual calibration
    vfrac = 0.20
    vcut = int(len(X_train) * (1 - vfrac))
    v_pred = best.predict(X_train.iloc[vcut:])
    v_resid_std = float((y_train.iloc[vcut:] - v_pred).std())
    z = {"50": 0.6745, "80": 1.2816}
    cov50 = interval_coverage(y_test, pred_test - z["50"] * v_resid_std,
                              pred_test + z["50"] * v_resid_std)
    cov80 = interval_coverage(y_test, pred_test - z["80"] * v_resid_std,
                              pred_test + z["80"] * v_resid_std)
    print(f"[intervals] 50% cov={cov50:.3f} 80% cov={cov80:.3f} resid_std={v_resid_std:.3f}")

    imp = dict(zip(best.feature_names_in_, best.feature_importances_))
    imp = dict(sorted(imp.items(), key=lambda kv: -kv[1]))
    print("[importance]", ", ".join(f"{k}:{v:.3f}" for k, v in list(imp.items())[:8]))

    os.makedirs(OUTDIR, exist_ok=True)
    best.save_model(OUTDIR / "vessel_compatibility_v1.json")
    with open(OUTDIR / "vessel_compatibility_meta.json", "w") as f:
        json.dump({
            "target": TARGET,
            "numeric": COMPAT_NUMERIC,
            "categorical": COMPAT_CATEGORICAL,
            "features": features,
            "best_params": {k: (int(v) if isinstance(v, (int, np.integer)) else float(v))
                            for k, v in grid.best_params_.items()},
            "residual_std": float(v_resid_std),
            "interval_z": z,
            "test_frac": 0.15,
            "n_train": int(len(X_train)),
            "n_test": int(len(X_test)),
            "feature_importance": {k: float(v) for k, v in imp.items()},
            "category_levels": F.category_levels(train, COMPAT_CATEGORICAL),
        }, f, indent=2)

    met.update({
        "interval_50_coverage": cov50,
        "interval_80_coverage": cov80,
        "model_file": "vessel_compatibility_v1.json",
        "residual_std": float(v_resid_std),
    })
    save_metrics(OUTDIR, "vessel_compatibility", met)
    print("[saved] vessel_compatibility_v1.json + meta + metrics")


if __name__ == "__main__":
    train()
