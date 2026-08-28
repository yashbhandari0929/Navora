"""Shared metric helpers and metric-file persistence for NAVORA trainers."""
from __future__ import annotations

import json
import os
from pathlib import Path

import numpy as np
from sklearn.metrics import mean_absolute_error, mean_squared_error


def regression_metrics(y_true, y_pred, prefix="test"):
    """Return a dict of primary regression metrics (MAPE is the headline)."""
    y_true = np.asarray(y_true)
    y_pred = np.asarray(y_pred)
    mae = float(mean_absolute_error(y_true, y_pred))
    rmse = float(mean_squared_error(y_true, y_pred, squared=False))
    mape = float(
        np.mean(np.abs((y_true - y_pred) / np.maximum(np.abs(y_true), 1e-9))) * 100
    )
    return {
        f"{prefix}_mae": mae,
        f"{prefix}_rmse": rmse,
        f"{prefix}_mape_pct": mape,
    }


def interval_coverage(y_true, lo, hi):
    y_true = np.asarray(y_true)
    lo = np.asarray(lo)
    hi = np.asarray(hi)
    return float(np.mean((y_true >= lo) & (y_true <= hi)))


def save_metrics(metrics_dir: Path, model_key: str, metrics: dict):
    os.makedirs(metrics_dir, exist_ok=True)
    path = metrics_dir / "metrics.json"
    if path.exists():
        with open(path) as f:
            all_ = json.load(f)
    else:
        all_ = {}
    all_[model_key] = metrics
    with open(path, "w") as f:
        json.dump(all_, f, indent=2)
    return path
