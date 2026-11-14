import { NextResponse } from "next/server";
import { MODEL_METRICS, MODEL_PARAMETERS } from "@/lib/model-data";

export async function GET() {
  return NextResponse.json({
    model_name: "Credit Card Fraud Classifier (Logistic Regression + RobustScaler)",
    trained_on: "Kaggle European Cardholders Dataset (284,807 transactions)",
    target_metric: "F1-Score / Precision-Recall AUC under heavy class imbalance (0.17% fraud)",
    metrics: MODEL_METRICS,
    parameters: {
      tuned_threshold: MODEL_PARAMETERS.tuned_threshold,
      default_threshold: MODEL_PARAMETERS.default_threshold,
      features_count: MODEL_PARAMETERS.feature_names.length,
      feature_names: MODEL_PARAMETERS.feature_names,
      scaler: MODEL_PARAMETERS.scaler,
      intercept: MODEL_PARAMETERS.classifier.intercept,
    },
  });
}
