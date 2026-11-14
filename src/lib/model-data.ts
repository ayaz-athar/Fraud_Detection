export interface MetricsData {
  threshold: number;
  accuracy: number;
  precision: number;
  recall: number;
  f1: number;
  roc_auc: number;
  average_precision: number;
  true_negatives: number;
  false_positives: number;
  false_negatives: number;
  true_positives: number;
}

export interface ModelMetricsSummary {
  validation_default_threshold: MetricsData;
  validation_tuned_threshold: MetricsData;
  test_tuned_threshold: MetricsData;
}

export const MODEL_METRICS: ModelMetricsSummary = {
  validation_default_threshold: {
    threshold: 0.5,
    accuracy: 0.974966,
    precision: 0.059136,
    recall: 0.89899,
    f1: 0.110973,
    roc_auc: 0.974574,
    average_precision: 0.683363,
    true_negatives: 55447,
    false_positives: 1416,
    false_negatives: 10,
    true_positives: 89
  },
  validation_tuned_threshold: {
    threshold: 1.0,
    accuracy: 0.999245,
    precision: 0.825581,
    recall: 0.717172,
    f1: 0.767568,
    roc_auc: 0.974574,
    average_precision: 0.683363,
    true_negatives: 56848,
    false_positives: 15,
    false_negatives: 28,
    true_positives: 71
  },
  test_tuned_threshold: {
    threshold: 1.0,
    accuracy: 0.99935,
    precision: 0.808081,
    recall: 0.816327,
    f1: 0.812183,
    roc_auc: 0.972526,
    average_precision: 0.719132,
    true_negatives: 56845,
    false_positives: 19,
    false_negatives: 18,
    true_positives: 80
  }
};

export const MODEL_PARAMETERS = {
  tuned_threshold: 0.9999995343872244,
  default_threshold: 0.5,
  target_name: "Class",
  feature_names: [
    "Time",
    "V1", "V2", "V3", "V4", "V5", "V6", "V7", "V8", "V9", "V10",
    "V11", "V12", "V13", "V14", "V15", "V16", "V17", "V18", "V19", "V20",
    "V21", "V22", "V23", "V24", "V25", "V26", "V27", "V28",
    "Amount"
  ],
  scaler: {
    features: ["Time", "Amount"] as const,
    center: [84793.0, 22.0] as const,
    scale: [85066.5, 71.47] as const
  },
  classifier: {
    intercept: -4.948484087532328,
    // Order: Time_scaled, Amount_scaled, V1, V2, ..., V28
    feature_order: [
      "Time_scaled", "Amount_scaled",
      "V1", "V2", "V3", "V4", "V5", "V6", "V7", "V8", "V9", "V10",
      "V11", "V12", "V13", "V14", "V15", "V16", "V17", "V18", "V19", "V20",
      "V21", "V22", "V23", "V24", "V25", "V26", "V27", "V28"
    ],
    coef: [
      -0.9834781987515286,  // Time_scaled
      0.8208456956697851,   // Amount_scaled
      1.0605614216744865,   // V1
      0.6676568589721665,   // V2
      0.3412835567308737,   // V3
      0.9351891823932785,   // V4
      0.9759633994326555,   // V5
      -0.7140465985012555,  // V6
      -0.9241267823533446,  // V7
      -0.5022092186985019,  // V8
      -0.8571990422177439,  // V9
      -1.5255985959950553,  // V10
      0.49993549646536343,  // V11
      -1.1852747970725227,  // V12
      -0.6728224599525287,  // V13
      -1.472452814322967,   // V14
      -0.1253799863836798,  // V15
      -0.8284510360773991,  // V16
      -1.1535107335605928,  // V17
      -0.33254359487920364, // V18
      0.19856813958934444,  // V19
      -1.6774780914498305,  // V20
      0.2358594537130283,   // V21
      0.9682493722247738,   // V22
      0.6959462100808293,   // V23
      -0.07300830491871239, // V24
      -0.35612328575027584, // V25
      -0.4720885918663801,  // V26
      -1.2330913612502844,  // V27
      0.6618995874288077    // V28
    ]
  }
};
