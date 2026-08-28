"""Model registry: loads all trained artifacts once at startup and serves them.

Each model is an XGBoost boosterserialized as JSON. We keep them in memory and
present a uniform `predict_*` facade to the API layer. All feature-name vectors
are read from the matching `*_meta.json` so serving never reconstructs column
lists by hand (single source of truth with training).
"""
from __future__ import annotations

import json
from pathlib import Path

import numpy as np
import pandas as pd
import xgboost as xgb

from app.ml import features as F
from app.ml.rules import check_compatibility

MODELS_DIR = Path(__file__).resolve().parents[1] / "ml" / "models"

MODEL_SPECS = {
    "freight_rate": {
        "model_file": "freight_rate_v1.json",
        "meta_file": "freight_rate_meta.json",
        "kind": "regressor",
    },
    "market_entry": {
        "model_file": "market_entry_v1.json",
        "meta_file": "market_entry_meta.json",
        "kind": "classifier",
    },
    "operational_risk": {
        "model_file": "operational_risk_v1.json",
        "meta_file": "operational_risk_meta.json",
        "kind": "regressor",
    },
    "vessel_compatibility": {
        "model_file": "vessel_compatibility_v1.json",
        "meta_file": "vessel_compatibility_meta.json",
        "kind": "regressor",
    },
}


class ModelRegistry:
    def __init__(self, models_dir: Path = MODELS_DIR):
        self.models_dir = Path(models_dir)
        self._booster: dict[str, xgb.Booster] = {}
        self._meta: dict[str, dict] = {}

    def load(self) -> "ModelRegistry":
        for key, spec in MODEL_SPECS.items():
            mf = self.models_dir / spec["model_file"]
            mf_meta = self.models_dir / spec["meta_file"]
            if not mf.exists():
                raise FileNotFoundError(f"Missing model artifact: {mf}")
            if not mf_meta.exists():
                raise FileNotFoundError(f"Missing model meta: {mf_meta}")
            self._booster[key] = xgb.Booster()
            self._booster[key].load_model(str(mf))
            with open(mf_meta) as f:
                self._meta[key] = json.load(f)
        return self

    def available(self) -> list[str]:
        return list(self._meta.keys())

    def meta(self, key: str) -> dict:
        return self._meta[key]

    def _predict_frame(self, key: str, df: pd.DataFrame) -> np.ndarray:
        features = self._meta[key]["features"]
        missing = [c for c in features if c not in df.columns]
        if missing:
            raise KeyError(f"Missing features for '{key}': {missing}")
        X = df[features]
        booster = self._booster[key]
        dm = xgb.DMatrix(X, enable_categorical=True)
        return booster.predict(dm)

    def predict(self, key: str, row: dict) -> dict:
        if any(f not in row for f in ("vessel_draft_m", "vessel_loa_m",
                                      "vessel_beam_m", "port_max_draft_m",
                                      "port_max_loa_m", "port_max_beam_m")):
            raise KeyError("Request missing vessel/port geometry needed to "
                           "compute deterministic compatibility flags.")
        # Inject rule-engine feature flags used by risk/compat models.
        flags_row = dict(row)
        c = self.compatibility(row)
        flags_row["is_draft_compatible"] = int(c["draft_compatible"])
        flags_row["is_loa_compatible"] = int(c["loa_compatible"])
        flags_row["is_beam_compatible"] = int(c["beam_compatible"])

        df = F.apply_category_levels(pd.DataFrame([flags_row]),
                                     self._meta[key].get("category_levels", {}))
        # Ensure every DataFrame column is cast exactly per the model's schema
        meta = self._meta[key]
        y = self._predict_frame(key, df)

        if key == "market_entry":
            order = meta["class_order"]
            out = {
                "class": order[int(y[0].argmax())],
                "probabilities": {
                    cls: float(p) for cls, p in zip(order, y[0])
                },
                "confidence": float(y[0].max()),
            }
            return out

        # Regressors: point + residual-based confidence interval
        z50, z80 = meta["interval_z"]["50"], meta["interval_z"]["80"]
        resid_std = float(meta["residual_std"])
        point = float(y[0])
        return {
            "value": point,
            "interval_50": [point - z50 * resid_std, point + z50 * resid_std],
            "interval_80": [point - z80 * resid_std, point + z80 * resid_std],
        }

    def compatibility(self, row: dict) -> dict:
        return check_compatibility(
            row["vessel_draft_m"], row["vessel_loa_m"], row["vessel_beam_m"],
            row["port_max_draft_m"], row["port_max_loa_m"], row["port_max_beam_m"],
        )
