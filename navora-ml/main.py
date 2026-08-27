from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import joblib
import os
import pandas as pd
from typing import Dict, Any

app = FastAPI(title="NAVORA ML Microservice", description="API for Freight Rate and Compatibility Predictions")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # Allows all origins for hackathon demo
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Model paths
FREIGHT_MODEL_PATH = os.path.join(os.path.dirname(__file__), 'freight_xgboost_model.pkl')
COMPAT_MODEL_PATH = os.path.join(os.path.dirname(__file__), 'compatibility_model.pkl')

# Load models if they exist
freight_model = None
compat_model = None

@app.on_event("startup")
def load_models():
    global freight_model, compat_model
    if os.path.exists(FREIGHT_MODEL_PATH):
        freight_model = joblib.load(FREIGHT_MODEL_PATH)
        print("Freight Rate Model loaded.")
    else:
        print("Warning: Freight Rate Model not found. Please train it first.")
        
    if os.path.exists(COMPAT_MODEL_PATH):
        compat_model = joblib.load(COMPAT_MODEL_PATH)
        print("Compatibility Model loaded.")
    else:
        print("Warning: Compatibility Model not found. Please train it first.")

# Input Schemas
class FreightPredictionRequest(BaseModel):
    features: Dict[str, Any]
    # Expected keys: Cargo Quantity (Metric Tonnes), Route Distance (Nautical Miles), Estimated Voyage Duration (Days), etc.

class CompatibilityPredictionRequest(BaseModel):
    features: Dict[str, Any]
    # Expected keys: Vessel Length Overall (Metres), Vessel Beam (Metres), etc.

@app.get("/")
def health_check():
    return {"status": "healthy", "service": "NAVORA ML"}

@app.post("/predict/freight-rate")
def predict_freight_rate(request: FreightPredictionRequest):
    if freight_model is None:
        raise HTTPException(status_code=503, detail="Freight model is not loaded or trained yet.")
    
    try:
        # Convert incoming dictionary to DataFrame (pipeline expects DF for column names)
        df = pd.DataFrame([request.features])
        prediction = freight_model.predict(df)[0]
        return {"predicted_freight_rate_usd": float(prediction)}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/predict/compatibility")
def predict_compatibility(request: CompatibilityPredictionRequest):
    if compat_model is None:
        raise HTTPException(status_code=503, detail="Compatibility model is not loaded or trained yet.")
    
    try:
        df = pd.DataFrame([request.features])
        prediction = compat_model.predict(df)[0]
        return {"predicted_compatibility_score": float(prediction)}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
