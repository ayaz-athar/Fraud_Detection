import { MODEL_PARAMETERS } from "./model-data";

export interface TransactionInput {
  Time?: number;
  Amount?: number;
  V1?: number;
  V2?: number;
  V3?: number;
  V4?: number;
  V5?: number;
  V6?: number;
  V7?: number;
  V8?: number;
  V9?: number;
  V10?: number;
  V11?: number;
  V12?: number;
  V13?: number;
  V14?: number;
  V15?: number;
  V16?: number;
  V17?: number;
  V18?: number;
  V19?: number;
  V20?: number;
  V21?: number;
  V22?: number;
  V23?: number;
  V24?: number;
  V25?: number;
  V26?: number;
  V27?: number;
  V28?: number;
  [key: string]: any;
}

export interface FeatureContribution {
  feature: string;
  rawValue: number;
  scaledValue: number;
  coefficient: number;
  contribution: number; // coef * scaledValue
  direction: "fraud" | "legitimate";
}

export interface PredictionResult {
  fraud_probability: number;
  percentage: number;
  prediction: "Fraud" | "Legitimate";
  is_fraud: boolean;
  threshold_used: number;
  risk_level: "LOW" | "ELEVATED" | "HIGH" | "CRITICAL";
  log_odds: number;
  intercept: number;
  top_contributions: FeatureContribution[];
  all_contributions: FeatureContribution[];
}

/**
 * Predicts credit card fraud for a single transaction using the exact
 * ColumnTransformer (RobustScaler on Time and Amount) + Logistic Regression pipeline
 * trained on the Kaggle Credit Card dataset.
 */
export function predictFraud(
  input: TransactionInput,
  customThreshold?: number
): PredictionResult {
  const threshold = customThreshold !== undefined ? customThreshold : MODEL_PARAMETERS.tuned_threshold;
  const rawTime = typeof input.Time === "number" && !isNaN(input.Time) ? input.Time : 0;
  const rawAmount = typeof input.Amount === "number" && !isNaN(input.Amount) ? input.Amount : 0;

  // RobustScaler: (x - center) / scale
  const [centerTime, centerAmount] = MODEL_PARAMETERS.scaler.center;
  const [scaleTime, scaleAmount] = MODEL_PARAMETERS.scaler.scale;

  const timeScaled = (rawTime - centerTime) / scaleTime;
  const amountScaled = (rawAmount - centerAmount) / scaleAmount;

  // Build the 30 transformed features matching ColumnTransformer order:
  // [Time_scaled, Amount_scaled, V1, V2, ..., V28]
  const featureValues: number[] = [timeScaled, amountScaled];
  const rawValues: number[] = [rawTime, rawAmount];

  for (let i = 1; i <= 28; i++) {
    const key = `V${i}`;
    const val = typeof input[key] === "number" && !isNaN(input[key]!) ? (input[key] as number) : 0;
    featureValues.push(val);
    rawValues.push(val);
  }

  // Logistic regression dot product: z = intercept + sum(coef_i * feature_i)
  const coefs = MODEL_PARAMETERS.classifier.coef;
  const intercept = MODEL_PARAMETERS.classifier.intercept;
  let logOdds = intercept;

  const contributions: FeatureContribution[] = [];

  for (let i = 0; i < coefs.length; i++) {
    const featureName = MODEL_PARAMETERS.classifier.feature_order[i];
    const c = coefs[i];
    const scaledVal = featureValues[i];
    const rawVal = rawValues[i];
    const contribution = c * scaledVal;
    logOdds += contribution;

    contributions.push({
      feature: featureName,
      rawValue: rawVal,
      scaledValue: scaledVal,
      coefficient: c,
      contribution: contribution,
      direction: contribution >= 0 ? "fraud" : "legitimate",
    });
  }

  // Logistic Sigmoid function: p = 1 / (1 + exp(-z))
  // Clamp logOdds to prevent Math.exp overflow/underflow
  const clampedLogOdds = Math.max(-50, Math.min(50, logOdds));
  const probability = 1 / (1 + Math.exp(-clampedLogOdds));

  const isFraud = probability >= threshold;
  const prediction: "Fraud" | "Legitimate" = isFraud ? "Fraud" : "Legitimate";

  // Determine categorical risk level
  let riskLevel: "LOW" | "ELEVATED" | "HIGH" | "CRITICAL";
  if (probability >= threshold) {
    riskLevel = "CRITICAL";
  } else if (probability >= 0.8) {
    riskLevel = "HIGH";
  } else if (probability >= 0.2) {
    riskLevel = "ELEVATED";
  } else {
    riskLevel = "LOW";
  }

  // Sort contributions by absolute impact
  const sortedContributions = [...contributions].sort(
    (a, b) => Math.abs(b.contribution) - Math.abs(a.contribution)
  );

  return {
    fraud_probability: Number(probability.toFixed(6)),
    percentage: Number((probability * 100).toFixed(4)),
    prediction,
    is_fraud: isFraud,
    threshold_used: threshold,
    risk_level: riskLevel,
    log_odds: Number(logOdds.toFixed(4)),
    intercept: intercept,
    top_contributions: sortedContributions.slice(0, 8),
    all_contributions: sortedContributions,
  };
}

/**
 * Batch evaluation of multiple transactions
 */
export function predictBatch(
  transactions: TransactionInput[],
  customThreshold?: number
) {
  const results = transactions.map((t, idx) => {
    const pred = predictFraud(t, customThreshold);
    return {
      index: idx + 1,
      input: t,
      ...pred,
    };
  });

  const total = results.length;
  const fraudCount = results.filter((r) => r.is_fraud).length;
  const legitimateCount = total - fraudCount;
  const averageProbability = total > 0
    ? results.reduce((sum, r) => sum + r.fraud_probability, 0) / total
    : 0;
  const maxProbability = total > 0
    ? Math.max(...results.map((r) => r.fraud_probability))
    : 0;

  return {
    summary: {
      total_transactions: total,
      fraud_detected: fraudCount,
      legitimate_count: legitimateCount,
      fraud_percentage: total > 0 ? Number(((fraudCount / total) * 100).toFixed(2)) : 0,
      average_fraud_probability: Number(averageProbability.toFixed(6)),
      max_risk_probability: Number(maxProbability.toFixed(6)),
    },
    results,
  };
}
