# ML Integration for NAVORA

This plan outlines the architecture and steps to build the AI models required for the NAVORA platform, specifically targeting the **Freight Rate Forecasting** and **Automated Tender Compliance/Compatibility** features mentioned in the project documentation.

## User Review Required

> [!IMPORTANT]
> The current project has a Node.js backend and React frontend, but the README mentions a future **FastAPI** backend for the XGBoost microservice. 
> I propose creating a new folder called `navora-ml` that will house the Python model training scripts, the exported model files (`.pkl`), and a small FastAPI server to serve predictions to your Node.js backend. Is this architecture acceptable to you?

## Open Questions

1. Do you want me to write the code as Jupyter Notebooks (`.ipynb`) for easy visualization and data exploration, or as standard Python scripts (`.py`)?
2. Are you okay with me generating the FastAPI wrapper to serve the models immediately, or do you just want the trained model files for now?

## Proposed Changes

### 1. New Machine Learning Directory (`navora-ml`)
I will create a new Python project directory specifically for model training and serving.

#### [NEW] `navora-ml/requirements.txt`
Dependencies including `pandas`, `scikit-learn`, `xgboost`, `joblib`, and `fastapi`.

#### [NEW] `navora-ml/train_freight_model.py`
A script that uses `datasets/freight_fleetcargo_cleaned.csv` to train an **XGBoost Regressor**.
- **Target**: `Freight Rate (USD per Metric Tonne)`
- **Features**: Baltic Indices, Fuel Prices, Route Distances, Cargo Quantities, Vessel Types.
- Will save the output as `freight_xgboost_model.pkl`.

#### [NEW] `navora-ml/train_compatibility_model.py`
A script to train a **Random Forest / Gradient Boosting Model** to predict the `Vessel Compatibility Score (Percentage)` and `Operational Risk Score (Percentage)`.
- **Target**: `Vessel Compatibility Score (Percentage)`
- **Features**: Port limitations (Max Draft, Max Length), Vessel Dimensions, Weather Risks.
- Will save the output as `compatibility_model.pkl`.

#### [NEW] `navora-ml/main.py` (Optional FastAPI Microservice)
A lightweight FastAPI server that loads the `.pkl` files and exposes two endpoints:
- `POST /predict/freight-rate`
- `POST /predict/compatibility`

## Verification Plan

### Automated Tests
- The training scripts will automatically output the Mean Absolute Error (MAE) and R-squared ($R^2$) scores for the models to ensure they have learned meaningful patterns from the dataset.
- We will test the FastAPI endpoints with sample JSON payloads to ensure the models return valid numerical predictions.
