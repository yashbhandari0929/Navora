# Model Artifacts

Trained model artifacts for the NAVORA ML service. Each model has a `.json`
XGBoost file (loaded once into the serving registry at FastAPI startup), a
`*_meta.json` describing its feature set (single source of truth for both
training and serving), and a shared `metrics.json` recording validation
performance.

## Inventory

| Model | Target | Artifacts | Key metric |
|-------|--------|-----------|------------|
| freight_rate | Freight Rate (USD/MT) | `freight_rate_v1.json`, `freight_rate_meta.json` | test MAPE 5.71% |
| market_entry | 4-class recommendation | `market_entry_v1.json`, `market_entry_meta.json` | stratified macro-F1 0.998 |
| operational_risk | Risk score (0-100) | `operational_risk_v1.json`, `operational_risk_meta.json` | test MAE 6.09 pts |
| vessel_compatibility | Compatibility score (0-100) | `vessel_compatibility_v1.json`, `vessel_compatibility_meta.json` | test MAE 7.56 pts |

## Notes

- **market_entry** classes are temporally clustered (Delay Charter ~ early 2024,
  Strong Buy Opportunity ~ 2025). The recent chronological test window is
  therefore single-class dominated, so `stratified_macro_f1` (0.998 on the full
  timeline) is the fair measure of class separation.
- **operational_risk** MAPE is high because the score has values near 0
  (MAPE inflates on small denominators); MAE (~6 pts on a 0-100 scale) is the
  informative error metric. `is_draft_compatible` dominates importance.
- **vessel_compatibility** is a genuine ML target (linear fit on
  draft/LOA/beam headroom only reached R2 ~0.46, below the 0.95 hardcoding
  threshold). Deterministic draft/LOA/beam **compatibility flags** (pass/fail)
  are handled by the rule engine, not this model.
