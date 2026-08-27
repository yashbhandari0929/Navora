# NAVORA ML Integration Report

## 1. The Machine Learning Models

The NAVORA platform leverages two primary Machine Learning models to optimize maritime bulk cargo operations. Both models were developed using Python, trained on the `freight_fleetcargo_cleaned.csv` dataset, and deployed via a FastAPI microservice.

### A. Freight Rate Prediction (XGBoost)
- **Model Type**: `XGBRegressor` (XGBoost)
- **Purpose**: Predicts the optimal Freight Rate (USD per Metric Tonne).
- **Features Used**: Route Distance, Estimated Voyage Duration, Cargo Quantity, various Baltic Indices (Dry, Capesize, Panamax), and commodity prices (Coal, Iron Ore, Oil).
- **File Output**: `freight_xgboost_model.pkl`

### B. Vessel Compatibility (Random Forest)
- **Model Type**: `RandomForestRegressor`
- **Purpose**: Evaluates a vessel's physical specifications against port constraints to generate a Compatibility Score (Percentage).
- **Features Used**: Vessel Length Overall (LOA), Beam, Draft vs. Port Maximums, plus weather factors (Wind Speed, Wave Height).
- **File Output**: `compatibility_model.pkl`

---

## 2. Running the ML Microservice

The models are wrapped in a lightweight, high-performance FastAPI server (`navora-ml/main.py`).

**How we ran it:**
1. Navigated to the `navora-ml` directory.
2. Installed dependencies: `pip install -r requirements.txt`
3. Started the server: `python main.py` (which runs `uvicorn` on `http://0.0.0.0:8000`).

The FastAPI server provides two HTTP POST endpoints:
- `/predict/freight-rate`
- `/predict/compatibility`

*Note: The microservice also automatically generates an interactive Swagger documentation page at `http://localhost:8000/docs` for manual testing.*

---

## 3. Frontend UI Integration

Initially, the UI components were populated with hardcoded placeholder data. We fully integrated the React components to consume live predictions from the FastAPI server. 

### Where to see it in the UI:
Both integrations are visible in the **Chartering Officer** module (`chartering@navora.com`).

1. **Freight Rate Forecast Console** (`RateForecastConsole.tsx`)
   - **Location**: Chartering Dashboard -> Rate Forecast
   - **Integration**: We added a `useEffect` hook to call `mlApi.getFreightForecast()`. The returned prediction dynamically updates the **"ML Benchmark" KPI card** and alters the "Today" data point on the Recharts Area Chart.

2. **AI Tender Evaluation** (`TenderManagement.tsx`)
   - **Location**: Chartering Dashboard -> Tender Wizard -> AI Evaluation Step
   - **Integration**: We added a `useEffect` hook to call `mlApi.getVesselCompatibility()`. It replaces the hardcoded "100%" with the live percentage score calculated by the Random Forest model based on mock vessel/port constraints.

---

## 4. Backend Challenges & Bypassing Issues

### The PostgreSQL Dependency
The primary Node.js/Express backend (`navora-backend`) utilizes Prisma ORM and requires an active, local PostgreSQL database (`sih_freight_db` on port `5432`). 

**The Challenge**:
When starting the full application stack, if the PostgreSQL database is not actively running on the host machine, the Node.js backend throws connection errors and fails its health checks (`/api/health`). 

**The Solution**:
To ensure that the Machine Learning models could be tested independently of the heavy relational database setup, we utilized a decoupled architecture. 
1. We booted the FastAPI ML server entirely independent of the Node.js backend.
2. In the frontend (`src/api/mlApi.ts`), we configured the API calls to **bypass the Node.js backend entirely**. Instead of proxying the request through Express, the React app makes Axios calls directly to the FastAPI server at `http://localhost:8000`.

This allowed us to successfully verify the ML integration and UI updates without being blocked by database configuration bottlenecks.
