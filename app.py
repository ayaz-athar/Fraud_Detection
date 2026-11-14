#!/usr/bin/env python3
"""
FastAPI Server for Credit Card Fraud Detection
Serves /api/predict, /api/batch, /api/metrics, and /api/health
"""

from pathlib import Path
from typing import Dict, Any, List, Optional
import joblib
import numpy as np
import pandas as pd
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

BASE_DIR = Path(__file__).resolve().parent
MODEL_PATH = BASE_DIR / "artifacts" / "fraud_detection_model.joblib"
METRICS_PATH = BASE_DIR / "artifacts" / "metrics.json"

app = FastAPI(
    title="Credit Card Fraud Detection API",
    description="Machine learning model trained to detect fraudulent card transactions.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load model bundle
bundle = None
if MODEL_PATH.exists():
    try:
        bundle = joblib.load(MODEL_PATH)
    except Exception as e:
        print(f"Warning: Failed to load model bundle: {e}")

class TransactionRequest(BaseModel):
    Time: Optional[float] = 0.0
    Amount: Optional[float] = 0.0
    threshold: Optional[float] = None
    # Allows arbitrary V1-V28 extra fields
    class Config:
        extra = "allow"

class BatchRequest(BaseModel):
    transactions: List[Dict[str, Any]]
    threshold: Optional[float] = None

@app.get("/api/health")
def health():
    return {
        "status": "healthy",
        "model_loaded": bundle is not None,
        "service": "Credit Card Fraud Detection API",
        "version": "1.0.0",
    }

@app.post("/api/predict")
def predict_transaction(req: TransactionRequest):
    if not bundle:
        raise HTTPException(status_code=500, detail="Model artifact not loaded.")

    model = bundle["model"]
    feature_names = bundle["feature_names"]
    threshold = req.threshold if req.threshold is not None else bundle["threshold"]

    req_dict = req.dict()
    row = {f: 0.0 for f in feature_names}
    for k, v in req_dict.items():
        if k in row and v is not None:
            try:
                row[k] = float(v)
            except (ValueError, TypeError):
                pass

    df = pd.DataFrame([row])
    prob = float(model.predict_proba(df)[0, 1])
    is_fraud = prob >= threshold

    risk_level = "CRITICAL" if is_fraud else ("HIGH" if prob > 0.8 else ("ELEVATED" if prob > 0.2 else "LOW"))

    return {
        "success": True,
        "data": {
            "fraud_probability": round(prob, 6),
            "percentage": round(prob * 100, 4),
            "prediction": "Fraud" if is_fraud else "Legitimate",
            "is_fraud": is_fraud,
            "threshold_used": threshold,
            "risk_level": risk_level,
        }
    }

@app.post("/api/batch")
def predict_batch(req: BatchRequest):
    if not bundle:
        raise HTTPException(status_code=500, detail="Model artifact not loaded.")

    model = bundle["model"]
    feature_names = bundle["feature_names"]
    threshold = req.threshold if req.threshold is not None else bundle["threshold"]

    results = []
    fraud_count = 0

    for idx, item in enumerate(req.transactions):
        row = {f: 0.0 for f in feature_names}
        for k, v in item.items():
            if k in row and v is not None:
                try:
                    row[k] = float(v)
                except (ValueError, TypeError):
                    pass

        df = pd.DataFrame([row])
        prob = float(model.predict_proba(df)[0, 1])
        is_fraud = prob >= threshold
        if is_fraud:
            fraud_count += 1

        results.append({
            "index": idx + 1,
            "fraud_probability": round(prob, 6),
            "prediction": "Fraud" if is_fraud else "Legitimate",
            "is_fraud": is_fraud,
            "risk_level": "CRITICAL" if is_fraud else ("HIGH" if prob > 0.8 else ("ELEVATED" if prob > 0.2 else "LOW")),
        })

    total = len(results)
    return {
        "success": True,
        "summary": {
            "total_transactions": total,
            "fraud_detected": fraud_count,
            "legitimate_count": total - fraud_count,
            "fraud_percentage": round((fraud_count / total * 100), 2) if total > 0 else 0,
        },
        "results": results,
    }

@app.get("/api/metrics")
def get_metrics():
    if METRICS_PATH.exists():
        import json
        with open(METRICS_PATH, "r", encoding="utf-8") as f:
            return json.load(f)
    return {"message": "Metrics file not found"}

if __name__ == "__main__":
    import uvicorn
    print("Starting Fraud Detection API on http://localhost:8000")
    uvicorn.run("app:app", host="0.0.0.0", port=8000, reload=True)
