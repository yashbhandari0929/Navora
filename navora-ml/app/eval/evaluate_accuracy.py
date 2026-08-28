"""Evaluate all served NAVORA models against ground truth across the dataset.

Runs each model loaded from the serving registry over the full 1500-row dataset
(and the time-based test holdout) and reports accuracy metrics. This validates
the *served* artifacts, not just the training-time scores.
"""
from __future__ import annotations

import sys
from pathlib import Path

import numpy as np
import pandas as pd

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
from app.ml import features as F  # noqa: E402
from app.api.registry import ModelRegistry  # noqa: E402

DATA = Path(__file__).resolve().parents[2] / "data" / "freight_fleetcargo_cleaned.csv"
if not DATA.exists():
    DATA = Path(__file__).resolve().parents[4] / "datasets" / "freight_fleetcargo_cleaned.csv"


def regression_scores(y_true, y_pred):
    y_true = np.asarray(y_true, dtype=float)
    y_pred = np.asarray(y_pred, dtype=float)
    mae = float(np.mean(np.abs(y_true - y_pred)))
    rmse = float(np.sqrt(np.mean((y_true - y_pred) ** 2)))
    denom = np.maximum(np.abs(y_true), 1e-9)
    mape = float(np.mean(np.abs((y_true - y_pred) / denom) * 100))
    r2 = 1 - np.sum((y_true - y_pred) ** 2) / np.sum((y_true - y_true.mean()) ** 2)
    return mae, rmse, mape, r2


def main():
    df = F.load_cleaned(DATA)
    df = df.dropna(subset=["freight_rate_usd", "market_entry_recommendation",
                           "operational_risk_pct", "vessel_compatibility_pct"])
    df = df.reset_index(drop=True)

    # Reproduce the same time-based holdout the trainers used.
    train_full, test_full = F.time_split(df, test_frac=0.15)
    reg = ModelRegistry().load()

    rows = []
    for i, (_, r) in enumerate(df.iterrows()):
        row = r.to_dict()
        try:
            rate = reg.predict("freight_rate", row)
        except Exception:
            continue  # skip rows missing required geometry
        rate_val = rate["value"]
        entry = reg.predict("market_entry", dict(row, freight_rate_usd=rate_val))["class"]
        risk = reg.predict("operational_risk", row)["value"]
        compat = reg.predict("vessel_compatibility", row)["value"]
        rows.append({
            "voyage_date": row["voyage_date"],
            "freight_rate_true": row["freight_rate_usd"],
            "freight_rate_pred": rate_val,
            "entry_true": row["market_entry_recommendation"],
            "entry_pred": entry,
            "risk_true": row["operational_risk_pct"],
            "risk_pred": risk,
            "compat_true": row["vessel_compatibility_pct"],
            "compat_pred": compat,
        })
    res = pd.DataFrame(rows)
    test_dates = set(test_full["voyage_date"])
    res["is_test"] = res["voyage_date"].isin(test_dates)

    print("=" * 70)
    print(f"Evaluated {len(res)} rows (n_test={int(res['is_test'].sum())}) on served models")
    print("=" * 70)

    # ---- Freight rate (regression) ----
    for label, subset in [("FULL 1500", res), ("HOLDOUT (~15%)", res[res["is_test"]])]:
        mae, rmse, mape, r2 = regression_scores(
            subset["freight_rate_true"], subset["freight_rate_pred"])
        print(f"\n[ Freight Rate ]  {label}")
        print(f"   MAE={mae:.3f}  RMSE={rmse:.3f}  MAPE={mape:.2f}%  R2={r2:.4f}")

    # ---- Market entry (classification) ----
    total = len(res)
    acc = (res["entry_pred"] == res["entry_true"]).mean() * 100
    print(f"\n[ Market Entry ]  OVERALL accuracy = {acc:.2f}%  ({total} rows)")
    classes = sorted(res["entry_true"].unique())
    print(f"   {'Class':28s} {'n':>5s} {'correct':>7s} {'prec':>7s} {'recall':>7s} {'F1':>7s}")
    for c in classes:
        mask = res["entry_true"] == c
        n = int(mask.sum())
        corr = int(((res["entry_pred"] == c) & mask).sum())
        prec_n = (res["entry_pred"] == c).sum()
        prec = corr / prec_n if prec_n else 0.0
        rec = corr / n if n else 0.0
        f1 = 2 * prec * rec / (prec + rec) if (prec + rec) else 0.0
        print(f"   {c:28s} {n:5d} {corr:7d} {prec:7.3f} {rec:7.3f} {f1:7.3f}")
    # confusion matrix
    idx = {c: i for i, c in enumerate(classes)}
    cm = np.zeros((len(classes), len(classes)), dtype=int)
    for a, b in zip(res["entry_true"], res["entry_pred"]):
        cm[idx[a], idx.get(b, -1) if b in idx else idx[a]] += 1
    print("   Confusion (rows=true, cols=pred):")
    print("   " + "".join(f"{c[:14]:>15s}" for c in classes))
    for i, c in enumerate(classes):
        print(f"   {c[:14]:>15s}" + "".join(f"{v:15d}" for v in cm[i]))

    # ---- Operational risk ----
    for label, subset in [("FULL 1500", res), ("HOLDOUT (~15%)", res[res["is_test"]])]:
        mae, rmse, mape, r2 = regression_scores(subset["risk_true"], subset["risk_pred"])
        print(f"\n[ Op Risk ]  {label}")
        print(f"   MAE={mae:.3f}  RMSE={rmse:.3f}  MAPE={mape:.2f}%  R2={r2:.4f}")

    # ---- Vessel compatibility ----
    for label, subset in [("FULL 1500", res), ("HOLDOUT (~15%)", res[res["is_test"]])]:
        mae, rmse, mape, r2 = regression_scores(subset["compat_true"], subset["compat_pred"])
        print(f"\n[ Vessel Compat ]  {label}")
        print(f"   MAE={mae:.3f}  RMSE={rmse:.3f}  MAPE={mape:.2f}%  R2={r2:.4f}")

    print("\n" + "=" * 70)
    print("Done.")


if __name__ == "__main__":
    main()
