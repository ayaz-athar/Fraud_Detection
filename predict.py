#!/usr/bin/env python3
"""
CLI Fraud Prediction Tool
Loads artifacts/fraud_detection_model.joblib and performs fraud inference.
"""

import argparse
import json
from pathlib import Path
import numpy as np
import pandas as pd
import joblib

MODEL_PATH = Path(__file__).resolve().parent / "artifacts" / "fraud_detection_model.joblib"

def load_model():
    if not MODEL_PATH.exists():
        raise FileNotFoundError(f"Model file not found at {MODEL_PATH}")
    return joblib.load(MODEL_PATH)

def predict(amount: float, time: float, pca_features: dict = None, threshold_override: float = None):
    bundle = load_model()
    model = bundle["model"]
    threshold = threshold_override if threshold_override is not None else bundle["threshold"]
    feature_names = bundle["feature_names"]

    row = {f: 0.0 for f in feature_names}
    row["Time"] = time
    row["Amount"] = amount

    if pca_features:
        for k, v in pca_features.items():
            if k in row:
                row[k] = float(v)

    df = pd.DataFrame([row])
    prob = float(model.predict_proba(df)[0, 1])
    is_fraud = prob >= threshold

    return {
        "amount": amount,
        "time": time,
        "fraud_probability": round(prob, 6),
        "prediction": "Fraud" if is_fraud else "Legitimate",
        "is_fraud": is_fraud,
        "threshold": round(threshold, 6),
        "risk_level": "CRITICAL" if is_fraud else ("HIGH" if prob > 0.8 else ("ELEVATED" if prob > 0.2 else "LOW")),
    }

def main():
    parser = argparse.ArgumentParser(description="Credit Card Fraud Detection CLI")
    parser.add_argument("--amount", type=float, default=45.0, help="Transaction amount in USD")
    parser.add_argument("--time", type=float, default=50000.0, help="Seconds elapsed since reference")
    parser.add_argument("--threshold", type=float, default=None, help="Custom probability threshold")
    parser.add_argument("--v4", type=float, default=0.0, help="PCA feature V4")
    parser.add_argument("--v10", type=float, default=0.0, help="PCA feature V10")
    parser.add_argument("--v12", type=float, default=0.0, help="PCA feature V12")
    parser.add_argument("--v14", type=float, default=0.0, help="PCA feature V14")
    parser.add_argument("--v17", type=float, default=0.0, help="PCA feature V17")
    parser.add_argument("--json", action="store_true", help="Output results as JSON")

    args = parser.parse_args()

    pca_dict = {
        "V4": args.v4,
        "V10": args.v10,
        "V12": args.v12,
        "V14": args.v14,
        "V17": args.v17,
    }

    result = predict(args.amount, args.time, pca_dict, args.threshold)

    if args.json:
        print(json.dumps(result, indent=2))
    else:
        print("\n" + "=" * 45)
        print("  AI CREDIT CARD FRAUD DETECTION VERDICT")
        print("=" * 45)
        print(f"  Transaction Amount: ${result['amount']:.2f}")
        print(f"  Time Elapsed:       {result['time']:.0f}s")
        print(f"  Fraud Probability:  {result['fraud_probability'] * 100:.2f}%")
        print(f"  Threshold Used:     {result['threshold']}")
        print(f"  Verdict:            {result['prediction'].upper()}")
        print(f"  Risk Category:      {result['risk_level']}")
        print("=" * 45 + "\n")

if __name__ == "__main__":
    main()
