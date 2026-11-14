"use client";

import React, { useState, useTransition } from "react";
import {
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  FileSpreadsheet,
  Cpu,
  Terminal,
  Activity,
  ArrowRight,
  RefreshCw,
  Download,
  Upload,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Sliders,
  Sparkles,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  BarChart3,
  Search,
} from "lucide-react";
import { predictFraud, predictBatch, TransactionInput, PredictionResult } from "@/lib/fraud-detector";
import { MODEL_METRICS, MODEL_PARAMETERS } from "@/lib/model-data";
import { PRESET_TRANSACTIONS, SAMPLE_BATCH_DATA } from "@/lib/sample-data";

export default function FraudDetectionPage() {
  const [activeTab, setActiveTab] = useState<"inspector" | "batch" | "metrics" | "api">("inspector");

  // Single Transaction Form State
  const [transaction, setTransaction] = useState<TransactionInput>(PRESET_TRANSACTIONS[0].data);
  const [showAllPca, setShowAllPca] = useState(false);
  const [thresholdMode, setThresholdMode] = useState<"tuned" | "default" | "custom">("tuned");
  const [customThreshold, setCustomThreshold] = useState<number>(MODEL_PARAMETERS.tuned_threshold);
  const [singleResult, setSingleResult] = useState<PredictionResult>(() =>
    predictFraud(PRESET_TRANSACTIONS[0].data)
  );

  // Batch Form State
  const [batchData, setBatchData] = useState<(TransactionInput & { label_hint?: string })[]>(SAMPLE_BATCH_DATA);
  const [batchFilter, setBatchFilter] = useState<"all" | "fraud" | "legit">("all");
  const [batchResults, setBatchResults] = useState(() => predictBatch(SAMPLE_BATCH_DATA));
  const [csvFileName, setCsvFileName] = useState<string>("sample_transactions.csv");

  // API Explorer State
  const [apiMethod, setApiMethod] = useState<"curl" | "python" | "javascript">("curl");
  const [apiCopied, setApiCopied] = useState(false);

  // Active Threshold Value
  const activeThreshold =
    thresholdMode === "tuned"
      ? MODEL_PARAMETERS.tuned_threshold
      : thresholdMode === "default"
      ? MODEL_PARAMETERS.default_threshold
      : customThreshold;

  const handlePredictSingle = (inputData = transaction, thresh = activeThreshold) => {
    const res = predictFraud(inputData, thresh);
    setSingleResult(res);
  };

  const handleSelectPreset = (preset: typeof PRESET_TRANSACTIONS[0]) => {
    setTransaction(preset.data);
    handlePredictSingle(preset.data, activeThreshold);
  };

  const handleInputChange = (field: string, val: string) => {
    const num = parseFloat(val) || 0;
    const updated = { ...transaction, [field]: num };
    setTransaction(updated);
    handlePredictSingle(updated, activeThreshold);
  };

  const handleRandomize = () => {
    const randomTx: TransactionInput = {
      Time: Math.floor(Math.random() * 172800),
      Amount: parseFloat((Math.random() * 500 + 1).toFixed(2)),
    };
    for (let i = 1; i <= 28; i++) {
      randomTx[`V${i}`] = parseFloat(((Math.random() - 0.5) * 4).toFixed(3));
    }
    setTransaction(randomTx);
    handlePredictSingle(randomTx, activeThreshold);
  };

  const handleBatchRun = (dataToRun = batchData) => {
    const res = predictBatch(dataToRun, activeThreshold);
    setBatchResults(res);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setCsvFileName(file.name);
    const reader = new FileReader();
    reader.onload = (evt) => {
      const text = evt.target?.result as string;
      if (!text) return;

      try {
        if (file.name.endsWith(".json")) {
          const parsed = JSON.parse(text);
          const list = Array.isArray(parsed) ? parsed : [parsed];
          setBatchData(list);
          handleBatchRun(list);
        } else {
          // Parse CSV
          const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
          if (lines.length <= 1) return;

          const headers = lines[0].split(",").map((h) => h.trim().replace(/^"|"$/g, ""));
          const parsedRows: TransactionInput[] = [];

          for (let i = 1; i < lines.length; i++) {
            const vals = lines[i].split(",").map((v) => parseFloat(v.trim()));
            const rowObj: TransactionInput = {};
            headers.forEach((h, colIdx) => {
              if (h && !isNaN(vals[colIdx])) {
                rowObj[h] = vals[colIdx];
              }
            });
            parsedRows.push(rowObj);
          }

          setBatchData(parsedRows);
          handleBatchRun(parsedRows);
        }
      } catch (err) {
        alert("Failed to parse file. Please upload a valid CSV or JSON array.");
      }
    };
    reader.readAsText(file);
  };

  const handleExportCsv = () => {
    const headers = [
      "Index",
      "Prediction",
      "Risk_Level",
      "Fraud_Probability",
      "Amount",
      "Time",
    ];
    const rows = batchResults.results.map((r) => [
      r.index,
      r.prediction,
      r.risk_level,
      r.fraud_probability,
      r.input.Amount || 0,
      r.input.Time || 0,
    ]);
    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `fraud_detection_results_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-[#0b0f19] text-gray-100 flex flex-col">
      {/* Top Banner */}
      <header className="border-b border-gray-800 bg-[#0e1424]/90 backdrop-blur sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-gradient-to-tr from-indigo-600 to-cyan-500 rounded-xl shadow-lg shadow-indigo-500/20 text-white">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-bold text-lg tracking-tight text-white">FraudShield AI</span>
                <span className="px-2 py-0.5 text-xs font-semibold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-full flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                  Model Live
                </span>
                <span className="hidden sm:inline px-2 py-0.5 text-xs font-mono bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 rounded">
                  Vercel Serverless
                </span>
              </div>
              <p className="text-xs text-gray-400 hidden sm:block">
                Production Credit Card Fraud Inference Engine • Scikit-Learn Model
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2 sm:space-x-4">
            <a
              href="https://github.com/ayaz-athar/Fraud_Detection"
              target="_blank"
              rel="noreferrer"
              className="text-xs px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 transition flex items-center gap-1.5 border border-gray-700"
            >
              <span>GitHub Repo</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </header>

      {/* Hero Stats */}
      <section className="bg-gradient-to-b from-[#0e1424] to-[#0b0f19] border-b border-gray-800/80 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-gray-900/60 border border-gray-800 rounded-xl p-4">
              <div className="text-xs font-medium text-gray-400">Test Accuracy</div>
              <div className="text-2xl font-bold text-white mt-1">99.94%</div>
              <div className="text-xs text-gray-500 mt-0.5">56,962 transactions tested</div>
            </div>
            <div className="bg-gray-900/60 border border-gray-800 rounded-xl p-4">
              <div className="text-xs font-medium text-gray-400">ROC AUC Score</div>
              <div className="text-2xl font-bold text-cyan-400 mt-1">0.9725</div>
              <div className="text-xs text-gray-500 mt-0.5">Near-perfect separation</div>
            </div>
            <div className="bg-gray-900/60 border border-gray-800 rounded-xl p-4">
              <div className="text-xs font-medium text-gray-400">Tuned F1 Score</div>
              <div className="text-2xl font-bold text-indigo-400 mt-1">81.22%</div>
              <div className="text-xs text-gray-500 mt-0.5">Precision: 80.8% | Recall: 81.6%</div>
            </div>
            <div className="bg-gray-900/60 border border-gray-800 rounded-xl p-4">
              <div className="text-xs font-medium text-gray-400">Inference Speed</div>
              <div className="text-2xl font-bold text-emerald-400 mt-1">&lt; 1 ms</div>
              <div className="text-xs text-gray-500 mt-0.5">Edge-ready vector math</div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Tabs Navigation */}
      <div className="border-b border-gray-800 bg-[#0c101c]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-2 sm:space-x-8 overflow-x-auto py-2">
            <button
              onClick={() => setActiveTab("inspector")}
              className={`py-2 px-3 sm:px-4 text-sm font-medium rounded-lg transition whitespace-nowrap flex items-center gap-2 ${
                activeTab === "inspector"
                  ? "bg-indigo-600/20 text-indigo-400 border border-indigo-500/30"
                  : "text-gray-400 hover:text-gray-200 hover:bg-gray-800/40"
              }`}
            >
              <ShieldAlert className="w-4 h-4" />
              Transaction Inspector
            </button>
            <button
              onClick={() => setActiveTab("batch")}
              className={`py-2 px-3 sm:px-4 text-sm font-medium rounded-lg transition whitespace-nowrap flex items-center gap-2 ${
                activeTab === "batch"
                  ? "bg-indigo-600/20 text-indigo-400 border border-indigo-500/30"
                  : "text-gray-400 hover:text-gray-200 hover:bg-gray-800/40"
              }`}
            >
              <FileSpreadsheet className="w-4 h-4" />
              Batch CSV Scanner
            </button>
            <button
              onClick={() => setActiveTab("metrics")}
              className={`py-2 px-3 sm:px-4 text-sm font-medium rounded-lg transition whitespace-nowrap flex items-center gap-2 ${
                activeTab === "metrics"
                  ? "bg-indigo-600/20 text-indigo-400 border border-indigo-500/30"
                  : "text-gray-400 hover:text-gray-200 hover:bg-gray-800/40"
              }`}
            >
              <BarChart3 className="w-4 h-4" />
              Model Performance
            </button>
            <button
              onClick={() => setActiveTab("api")}
              className={`py-2 px-3 sm:px-4 text-sm font-medium rounded-lg transition whitespace-nowrap flex items-center gap-2 ${
                activeTab === "api"
                  ? "bg-indigo-600/20 text-indigo-400 border border-indigo-500/30"
                  : "text-gray-400 hover:text-gray-200 hover:bg-gray-800/40"
              }`}
            >
              <Terminal className="w-4 h-4" />
              API & Integrations
            </button>
          </nav>
        </div>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* TAB 1: TRANSACTION INSPECTOR */}
        {activeTab === "inspector" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Column: Form & Presets */}
            <div className="lg:col-span-7 space-y-6">
              {/* Presets card */}
              <div className="bg-[#111625] border border-gray-800 rounded-2xl p-5 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-cyan-400" />
                    <h3 className="text-sm font-semibold text-gray-200 uppercase tracking-wider">
                      Quick Test Scenarios
                    </h3>
                  </div>
                  <button
                    onClick={handleRandomize}
                    className="text-xs text-gray-400 hover:text-indigo-400 flex items-center gap-1 transition"
                  >
                    <RefreshCw className="w-3 h-3" />
                    Generate Random
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {PRESET_TRANSACTIONS.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => handleSelectPreset(p)}
                      className="text-left p-3 rounded-xl border border-gray-800 hover:border-indigo-500/50 bg-gray-900/50 hover:bg-gray-800/40 transition group"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-gray-200 group-hover:text-indigo-300 transition">
                          {p.name}
                        </span>
                        <span
                          className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                            p.category === "Fraud"
                              ? "bg-rose-500/20 text-rose-300 border border-rose-500/30"
                              : p.category === "Suspicious"
                              ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                              : "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                          }`}
                        >
                          {p.category}
                        </span>
                      </div>
                      <p className="text-xs text-gray-400 mt-1 line-clamp-1">{p.description}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Transaction Inputs */}
              <div className="bg-[#111625] border border-gray-800 rounded-2xl p-5 shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-gray-800 pb-3">
                  <h3 className="text-sm font-semibold text-gray-200 uppercase tracking-wider">
                    Transaction Core Features
                  </h3>
                  <div className="text-xs text-gray-400">
                    Order: <span className="font-mono text-cyan-400">RobustScaler(Time, Amount)</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-300 mb-1">
                      Transaction Amount ($)
                    </label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-500">
                        $
                      </span>
                      <input
                        type="number"
                        step="any"
                        value={transaction.Amount ?? ""}
                        onChange={(e) => handleInputChange("Amount", e.target.value)}
                        className="w-full pl-7 pr-3 py-2 bg-gray-900 border border-gray-700 rounded-lg text-white font-mono text-sm focus:outline-none focus:border-indigo-500"
                        placeholder="0.00"
                      />
                    </div>
                    <span className="text-[11px] text-gray-500 mt-1 block">
                      Dataset median: $22.00 • IQR: $71.47
                    </span>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-300 mb-1">
                      Time Elapsed (Seconds)
                    </label>
                    <input
                      type="number"
                      step="any"
                      value={transaction.Time ?? ""}
                      onChange={(e) => handleInputChange("Time", e.target.value)}
                      className="w-full px-3 py-2 bg-gray-900 border border-gray-700 rounded-lg text-white font-mono text-sm focus:outline-none focus:border-indigo-500"
                      placeholder="0"
                    />
                    <span className="text-[11px] text-gray-500 mt-1 block">
                      Range: 0 to 172,800 seconds (48-hour recording window)
                    </span>
                  </div>
                </div>

                {/* Threshold Configuration */}
                <div className="pt-2 border-t border-gray-800/80">
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-semibold text-gray-300">
                      Probability Threshold Policy
                    </label>
                    <div className="flex items-center gap-1.5 text-xs">
                      <button
                        onClick={() => {
                          setThresholdMode("tuned");
                          handlePredictSingle(transaction, MODEL_PARAMETERS.tuned_threshold);
                        }}
                        className={`px-2 py-1 rounded text-xs transition ${
                          thresholdMode === "tuned"
                            ? "bg-indigo-600 text-white font-semibold"
                            : "bg-gray-800 text-gray-400 hover:text-gray-200"
                        }`}
                      >
                        Tuned (Optimal F1: ~1.0)
                      </button>
                      <button
                        onClick={() => {
                          setThresholdMode("default");
                          handlePredictSingle(transaction, MODEL_PARAMETERS.default_threshold);
                        }}
                        className={`px-2 py-1 rounded text-xs transition ${
                          thresholdMode === "default"
                            ? "bg-indigo-600 text-white font-semibold"
                            : "bg-gray-800 text-gray-400 hover:text-gray-200"
                        }`}
                      >
                        Standard (0.50)
                      </button>
                    </div>
                  </div>
                  <div className="text-[11px] text-gray-400 leading-relaxed">
                    {thresholdMode === "tuned" ? (
                      <span className="text-cyan-300">
                        ✓ Optimal threshold ({MODEL_PARAMETERS.tuned_threshold.toFixed(6)}) tuned on validation set. Minimizes false alarms from 1,416 down to 19 while maintaining 81.6% fraud recall.
                      </span>
                    ) : (
                      <span className="text-amber-300">
                        ⚠ Standard 0.50 threshold catches 89.9% fraud but flags 1,416 innocent transactions (Precision: 5.9%).
                      </span>
                    )}
                  </div>
                </div>

                {/* PCA Components Toggle */}
                <div className="pt-2 border-t border-gray-800/80">
                  <button
                    onClick={() => setShowAllPca(!showAllPca)}
                    className="w-full flex items-center justify-between text-xs font-semibold text-gray-300 hover:text-indigo-400 py-1"
                  >
                    <span>PCA Latent Features (V1 through V28)</span>
                    <span className="flex items-center gap-1 text-gray-500">
                      {showAllPca ? "Hide Latent Inputs" : "Inspect & Modify 28 Latent Vectors"}
                      {showAllPca ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </span>
                  </button>

                  {showAllPca && (
                    <div className="mt-3 space-y-3 bg-gray-900/60 p-3.5 rounded-xl border border-gray-800">
                      <div className="flex items-center justify-between text-[11px] text-gray-400 pb-2 border-b border-gray-800">
                        <span>Anonymized PCA coordinates derived from transaction metadata</span>
                        <button
                          onClick={() => {
                            const zeroed = { ...transaction };
                            for (let i = 1; i <= 28; i++) zeroed[`V${i}`] = 0;
                            setTransaction(zeroed);
                            handlePredictSingle(zeroed, activeThreshold);
                          }}
                          className="text-cyan-400 hover:underline"
                        >
                          Reset all V1-V28 to 0.0
                        </button>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 max-h-72 overflow-y-auto pr-1">
                        {Array.from({ length: 28 }, (_, i) => i + 1).map((idx) => {
                          const key = `V${idx}`;
                          const val = transaction[key] ?? 0;
                          return (
                            <div key={key} className="bg-gray-950 p-2 rounded-lg border border-gray-800">
                              <div className="flex items-center justify-between text-[10px] text-gray-400 mb-1">
                                <span className="font-mono text-gray-300">{key}</span>
                              </div>
                              <input
                                type="number"
                                step="0.1"
                                value={val}
                                onChange={(e) => handleInputChange(key, e.target.value)}
                                className="w-full bg-gray-900 border border-gray-700 text-white rounded px-2 py-1 text-xs font-mono focus:border-indigo-500 focus:outline-none"
                              />
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Right Column: Prediction Results & Explainability */}
            <div className="lg:col-span-5 space-y-6">
              {/* Verdict Card */}
              <div
                className={`border rounded-2xl p-6 shadow-xl relative overflow-hidden transition-all duration-300 ${
                  singleResult.is_fraud
                    ? "bg-gradient-to-b from-rose-950/40 via-gray-900 to-[#111625] border-rose-500/40"
                    : singleResult.risk_level === "ELEVATED"
                    ? "bg-gradient-to-b from-amber-950/40 via-gray-900 to-[#111625] border-amber-500/40"
                    : "bg-gradient-to-b from-emerald-950/40 via-gray-900 to-[#111625] border-emerald-500/40"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    {singleResult.is_fraud ? (
                      <ShieldAlert className="w-7 h-7 text-rose-400 animate-pulse" />
                    ) : (
                      <ShieldCheck className="w-7 h-7 text-emerald-400" />
                    )}
                    <div>
                      <div className="text-xs uppercase tracking-wider font-semibold text-gray-400">
                        Classification Verdict
                      </div>
                      <div
                        className={`text-2xl font-black tracking-tight ${
                          singleResult.is_fraud ? "text-rose-400" : "text-emerald-400"
                        }`}
                      >
                        {singleResult.is_fraud ? "FRAUD DETECTED" : "LEGITIMATE TRANSACTION"}
                      </div>
                    </div>
                  </div>
                  <div
                    className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border ${
                      singleResult.is_fraud
                        ? "bg-rose-500/20 text-rose-300 border-rose-500/40"
                        : singleResult.risk_level === "ELEVATED"
                        ? "bg-amber-500/20 text-amber-300 border-amber-500/40"
                        : "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                    }`}
                  >
                    {singleResult.risk_level} RISK
                  </div>
                </div>

                {/* Probability Score Bar */}
                <div className="mt-6 space-y-2">
                  <div className="flex justify-between items-baseline">
                    <span className="text-xs font-medium text-gray-300">Fraud Probability Score</span>
                    <span className="text-xl font-mono font-bold text-white">
                      {(singleResult.fraud_probability * 100).toFixed(2)}%
                    </span>
                  </div>
                  <div className="w-full h-3 bg-gray-950 rounded-full overflow-hidden border border-gray-800 flex">
                    <div
                      className={`h-full transition-all duration-500 ${
                        singleResult.is_fraud
                          ? "bg-gradient-to-r from-orange-500 to-rose-600"
                          : singleResult.risk_level === "ELEVATED"
                          ? "bg-gradient-to-r from-yellow-500 to-amber-500"
                          : "bg-gradient-to-r from-teal-500 to-emerald-500"
                      }`}
                      style={{ width: `${Math.max(2, Math.min(100, singleResult.fraud_probability * 100))}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[10px] text-gray-500 font-mono">
                    <span>Safe (0.00)</span>
                    <span>Threshold: {singleResult.threshold_used.toFixed(4)}</span>
                    <span>Confirmed Fraud (1.00)</span>
                  </div>
                </div>

                {/* Automated Action Recommendation */}
                <div className="mt-5 p-3.5 rounded-xl bg-gray-950/70 border border-gray-800 text-xs flex items-center gap-3">
                  {singleResult.is_fraud ? (
                    <XCircle className="w-5 h-5 text-rose-400 shrink-0" />
                  ) : (
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                  )}
                  <div>
                    <span className="font-semibold text-gray-200">Recommended Policy Action: </span>
                    <span className="text-gray-400">
                      {singleResult.is_fraud
                        ? "Decline transaction immediately and issue an automated SMS cardholder fraud alert."
                        : singleResult.risk_level === "ELEVATED"
                        ? "Trigger secondary step-up 3D-Secure / OTP verification before capturing funds."
                        : "Approve and settle transaction normally without friction."}
                    </span>
                  </div>
                </div>
              </div>

              {/* Explainability / Contribution Breakdown */}
              <div className="bg-[#111625] border border-gray-800 rounded-2xl p-5 shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-gray-800 pb-3">
                  <div className="flex items-center gap-2">
                    <Activity className="w-4 h-4 text-indigo-400" />
                    <h3 className="text-sm font-semibold text-gray-200 uppercase tracking-wider">
                      Feature Contribution (Why?)
                    </h3>
                  </div>
                  <span className="text-xs text-gray-400 font-mono">Log-odds z: {singleResult.log_odds}</span>
                </div>

                <p className="text-xs text-gray-400">
                  Top features shifting the decision toward fraud (positive log-odds) or toward legitimate (negative log-odds):
                </p>

                <div className="space-y-2">
                  {singleResult.top_contributions.map((c) => {
                    const isFraudPush = c.direction === "fraud";
                    return (
                      <div
                        key={c.feature}
                        className="flex items-center justify-between p-2 rounded-lg bg-gray-900/60 border border-gray-800/80 text-xs"
                      >
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-medium text-gray-200">{c.feature}</span>
                          <span className="text-[10px] text-gray-500 font-mono">
                            val: {c.scaledValue.toFixed(2)}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span
                            className={`font-mono font-semibold ${
                              isFraudPush ? "text-rose-400" : "text-emerald-400"
                            }`}
                          >
                            {isFraudPush ? "+" : ""}
                            {c.contribution.toFixed(3)}
                          </span>
                          <span
                            className={`text-[9px] px-1.5 py-0.5 rounded font-medium ${
                              isFraudPush
                                ? "bg-rose-500/10 text-rose-300 border border-rose-500/20"
                                : "bg-emerald-500/10 text-emerald-300 border border-emerald-500/20"
                            }`}
                          >
                            {isFraudPush ? "Towards Fraud" : "Towards Safe"}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: BATCH CSV SCANNER */}
        {activeTab === "batch" && (
          <div className="space-y-6">
            {/* Batch Controls */}
            <div className="bg-[#111625] border border-gray-800 rounded-2xl p-5 shadow-sm flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <FileSpreadsheet className="w-5 h-5 text-indigo-400" />
                  Batch Transaction Auditor
                </h3>
                <p className="text-xs text-gray-400 mt-1">
                  Evaluate hundreds of card authorizations at once via CSV upload or pre-loaded test sets.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <label className="cursor-pointer px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition shadow-md shadow-indigo-600/20">
                  <Upload className="w-4 h-4" />
                  <span>Upload CSV / JSON</span>
                  <input
                    type="file"
                    accept=".csv,.json"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>

                <button
                  onClick={() => {
                    setBatchData(SAMPLE_BATCH_DATA);
                    setCsvFileName("sample_transactions.csv");
                    handleBatchRun(SAMPLE_BATCH_DATA);
                  }}
                  className="px-3.5 py-2 bg-gray-800 hover:bg-gray-700 text-gray-200 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition border border-gray-700"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Reset Sample Batch
                </button>

                <button
                  onClick={handleExportCsv}
                  className="px-3.5 py-2 bg-gray-800 hover:bg-gray-700 text-emerald-400 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition border border-gray-700"
                >
                  <Download className="w-3.5 h-3.5" />
                  Export Scored CSV
                </button>
              </div>
            </div>

            {/* Batch KPI Summary */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-gray-900/70 border border-gray-800 rounded-xl p-4">
                <div className="text-xs text-gray-400">Total Scanned</div>
                <div className="text-2xl font-bold text-white mt-1">
                  {batchResults.summary.total_transactions}
                </div>
              </div>
              <div className="bg-gray-900/70 border border-gray-800 rounded-xl p-4">
                <div className="text-xs text-gray-400">Flagged as Fraud</div>
                <div className="text-2xl font-bold text-rose-400 mt-1">
                  {batchResults.summary.fraud_detected}
                </div>
              </div>
              <div className="bg-gray-900/70 border border-gray-800 rounded-xl p-4">
                <div className="text-xs text-gray-400">Legitimate Verified</div>
                <div className="text-2xl font-bold text-emerald-400 mt-1">
                  {batchResults.summary.legitimate_count}
                </div>
              </div>
              <div className="bg-gray-900/70 border border-gray-800 rounded-xl p-4">
                <div className="text-xs text-gray-400">Flag Rate</div>
                <div className="text-2xl font-bold text-indigo-400 mt-1">
                  {batchResults.summary.fraud_percentage}%
                </div>
              </div>
            </div>

            {/* Table of Scored Transactions */}
            <div className="bg-[#111625] border border-gray-800 rounded-2xl overflow-hidden shadow-sm">
              <div className="p-4 border-b border-gray-800 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-gray-300 uppercase tracking-wider">
                    Scored Rows ({csvFileName})
                  </span>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <button
                    onClick={() => setBatchFilter("all")}
                    className={`px-2.5 py-1 rounded-lg transition ${
                      batchFilter === "all"
                        ? "bg-indigo-600 text-white font-semibold"
                        : "text-gray-400 hover:text-white"
                    }`}
                  >
                    All ({batchResults.results.length})
                  </button>
                  <button
                    onClick={() => setBatchFilter("fraud")}
                    className={`px-2.5 py-1 rounded-lg transition ${
                      batchFilter === "fraud"
                        ? "bg-rose-600 text-white font-semibold"
                        : "text-gray-400 hover:text-white"
                    }`}
                  >
                    Fraud Only ({batchResults.summary.fraud_detected})
                  </button>
                  <button
                    onClick={() => setBatchFilter("legit")}
                    className={`px-2.5 py-1 rounded-lg transition ${
                      batchFilter === "legit"
                        ? "bg-emerald-600 text-white font-semibold"
                        : "text-gray-400 hover:text-white"
                    }`}
                  >
                    Safe Only ({batchResults.summary.legitimate_count})
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-gray-300">
                  <thead className="bg-gray-950/60 text-gray-400 uppercase font-mono text-[10px] border-b border-gray-800">
                    <tr>
                      <th className="py-3 px-4">#</th>
                      <th className="py-3 px-4">Decision</th>
                      <th className="py-3 px-4">Risk Level</th>
                      <th className="py-3 px-4">Probability</th>
                      <th className="py-3 px-4">Amount</th>
                      <th className="py-3 px-4">Time (s)</th>
                      <th className="py-3 px-4">Context / Note</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-800/60 font-mono">
                    {batchResults.results
                      .filter((r) => {
                        if (batchFilter === "fraud") return r.is_fraud;
                        if (batchFilter === "legit") return !r.is_fraud;
                        return true;
                      })
                      .map((row) => (
                        <tr
                          key={row.index}
                          className="hover:bg-gray-900/40 transition cursor-pointer"
                          onClick={() => {
                            setTransaction(row.input);
                            setSingleResult(row);
                            setActiveTab("inspector");
                          }}
                        >
                          <td className="py-3 px-4 text-gray-500 font-sans">{row.index}</td>
                          <td className="py-3 px-4 font-sans">
                            <span
                              className={`inline-flex items-center gap-1 font-semibold ${
                                row.is_fraud ? "text-rose-400" : "text-emerald-400"
                              }`}
                            >
                              {row.is_fraud ? (
                                <ShieldAlert className="w-3.5 h-3.5" />
                              ) : (
                                <ShieldCheck className="w-3.5 h-3.5" />
                              )}
                              {row.prediction}
                            </span>
                          </td>
                          <td className="py-3 px-4 font-sans">
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${
                                row.is_fraud
                                  ? "bg-rose-500/20 text-rose-300 border-rose-500/30"
                                  : row.risk_level === "ELEVATED"
                                  ? "bg-amber-500/20 text-amber-300 border-amber-500/30"
                                  : "bg-emerald-500/20 text-emerald-300 border-emerald-500/30"
                              }`}
                            >
                              {row.risk_level}
                            </span>
                          </td>
                          <td className="py-3 px-4 font-semibold text-white">
                            {(row.fraud_probability * 100).toFixed(3)}%
                          </td>
                          <td className="py-3 px-4 text-gray-200">
                            ${typeof row.input.Amount === "number" ? row.input.Amount.toFixed(2) : "0.00"}
                          </td>
                          <td className="py-3 px-4 text-gray-400">{row.input.Time ?? 0}</td>
                          <td className="py-3 px-4 text-gray-400 font-sans">
                            {(row.input as any).label_hint || "Custom Upload Row"}
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: MODEL METRICS & ARCHITECTURE */}
        {activeTab === "metrics" && (
          <div className="space-y-6">
            <div className="bg-[#111625] border border-gray-800 rounded-2xl p-6 shadow-sm">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-indigo-400" />
                Model Validation & Test Set Performance
              </h3>
              <p className="text-xs text-gray-400 mt-1 max-w-3xl">
                The model was trained on 284,807 credit card transactions using stratified 60/20/20 train/validation/test splits.
                Because fraudulent transactions represent only 0.17% (492 cases), standard accuracy is misleading; optimization focused on Precision-Recall AUC and tuned probability thresholds.
              </p>

              {/* Confusion Matrix Visual */}
              <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-gray-950/70 border border-gray-800 rounded-xl p-5 space-y-4">
                  <div className="text-xs font-semibold text-gray-300 uppercase tracking-wider">
                    Test Set Confusion Matrix (56,962 Transactions)
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-emerald-950/20 border border-emerald-500/30 p-3 rounded-lg">
                      <div className="text-[11px] text-emerald-400 font-medium">True Negatives (TN)</div>
                      <div className="text-xl font-bold text-white mt-1">
                        {MODEL_METRICS.test_tuned_threshold.true_negatives.toLocaleString()}
                      </div>
                      <div className="text-[10px] text-gray-400">Correctly passed as legitimate</div>
                    </div>
                    <div className="bg-rose-950/20 border border-rose-500/30 p-3 rounded-lg">
                      <div className="text-[11px] text-rose-400 font-medium">False Positives (FP)</div>
                      <div className="text-xl font-bold text-white mt-1">
                        {MODEL_METRICS.test_tuned_threshold.false_positives}
                      </div>
                      <div className="text-[10px] text-gray-400">Legitimate incorrectly flagged</div>
                    </div>
                    <div className="bg-amber-950/20 border border-amber-500/30 p-3 rounded-lg">
                      <div className="text-[11px] text-amber-400 font-medium">False Negatives (FN)</div>
                      <div className="text-xl font-bold text-white mt-1">
                        {MODEL_METRICS.test_tuned_threshold.false_negatives}
                      </div>
                      <div className="text-[10px] text-gray-400">Undetected fraudulent charges</div>
                    </div>
                    <div className="bg-cyan-950/20 border border-cyan-500/30 p-3 rounded-lg">
                      <div className="text-[11px] text-cyan-400 font-medium">True Positives (TP)</div>
                      <div className="text-xl font-bold text-white mt-1">
                        {MODEL_METRICS.test_tuned_threshold.true_positives}
                      </div>
                      <div className="text-[10px] text-gray-400">Correctly intercepted fraud</div>
                    </div>
                  </div>
                </div>

                {/* Threshold Comparison Table */}
                <div className="bg-gray-950/70 border border-gray-800 rounded-xl p-5 space-y-4">
                  <div className="text-xs font-semibold text-gray-300 uppercase tracking-wider">
                    Threshold Tuning Impact (Validation Set)
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left">
                      <thead className="text-[10px] uppercase font-mono text-gray-400 border-b border-gray-800">
                        <tr>
                          <th className="py-2">Metric</th>
                          <th className="py-2">Default 0.50</th>
                          <th className="py-2 text-cyan-400">Tuned F1 (~1.0)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-800/60 font-mono text-gray-300">
                        <tr>
                          <td className="py-2 font-sans">Precision</td>
                          <td className="py-2 text-rose-400">5.91%</td>
                          <td className="py-2 text-emerald-400 font-semibold">82.56%</td>
                        </tr>
                        <tr>
                          <td className="py-2 font-sans">Recall</td>
                          <td className="py-2">89.90%</td>
                          <td className="py-2">71.72%</td>
                        </tr>
                        <tr>
                          <td className="py-2 font-sans">F1-Score</td>
                          <td className="py-2">11.10%</td>
                          <td className="py-2 text-indigo-400 font-semibold">76.76%</td>
                        </tr>
                        <tr>
                          <td className="py-2 font-sans">False Positives</td>
                          <td className="py-2 text-rose-400 font-semibold">1,416</td>
                          <td className="py-2 text-emerald-400 font-semibold">15</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <p className="text-[11px] text-gray-400">
                    💡 <strong className="text-gray-200">Key takeaway:</strong> At the default 0.5 threshold, 1,416 innocent customers would be blocked. Tuning the threshold dropped false alarms by 98.9% while successfully protecting users.
                  </p>
                </div>
              </div>
            </div>

            {/* Architecture Pipeline Details */}
            <div className="bg-[#111625] border border-gray-800 rounded-2xl p-6 shadow-sm space-y-4">
              <h3 className="text-sm font-semibold text-gray-200 uppercase tracking-wider">
                Machine Learning Pipeline Flow
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-gray-950 p-4 rounded-xl border border-gray-800">
                  <div className="text-xs font-bold text-indigo-400 font-mono">STEP 1: PREPROCESSING</div>
                  <div className="text-sm font-semibold text-white mt-1">RobustScaler</div>
                  <p className="text-xs text-gray-400 mt-1">
                    Scales <code className="text-cyan-300 font-mono">Time</code> and <code className="text-cyan-300 font-mono">Amount</code> using median and interquartile range (IQR) to prevent outlier distortion.
                  </p>
                </div>
                <div className="bg-gray-950 p-4 rounded-xl border border-gray-800">
                  <div className="text-xs font-bold text-indigo-400 font-mono">STEP 2: PASSTHROUGH</div>
                  <div className="text-sm font-semibold text-white mt-1">ColumnTransformer</div>
                  <p className="text-xs text-gray-400 mt-1">
                    Leaves latent components <code className="text-cyan-300 font-mono">V1 - V28</code> untouched as they are already zero-centered principal components.
                  </p>
                </div>
                <div className="bg-gray-950 p-4 rounded-xl border border-gray-800">
                  <div className="text-xs font-bold text-indigo-400 font-mono">STEP 3: INFERENCE</div>
                  <div className="text-sm font-semibold text-white mt-1">Balanced LogisticRegression</div>
                  <p className="text-xs text-gray-400 mt-1">
                    Calculates log-odds with balanced class weighting, passed through sigmoid activation to produce exact fraud probabilities.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: API & INTEGRATIONS */}
        {activeTab === "api" && (
          <div className="space-y-6">
            <div className="bg-[#111625] border border-gray-800 rounded-2xl p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <Terminal className="w-5 h-5 text-indigo-400" />
                    REST API Documentation
                  </h3>
                  <p className="text-xs text-gray-400 mt-1">
                    Direct serverless endpoints deployed on Vercel for real-time payment authorization workflows.
                  </p>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <button
                    onClick={() => setApiMethod("curl")}
                    className={`px-3 py-1.5 rounded-lg font-mono transition ${
                      apiMethod === "curl"
                        ? "bg-indigo-600 text-white font-semibold"
                        : "bg-gray-800 text-gray-400 hover:text-white"
                    }`}
                  >
                    cURL
                  </button>
                  <button
                    onClick={() => setApiMethod("python")}
                    className={`px-3 py-1.5 rounded-lg font-mono transition ${
                      apiMethod === "python"
                        ? "bg-indigo-600 text-white font-semibold"
                        : "bg-gray-800 text-gray-400 hover:text-white"
                    }`}
                  >
                    Python
                  </button>
                  <button
                    onClick={() => setApiMethod("javascript")}
                    className={`px-3 py-1.5 rounded-lg font-mono transition ${
                      apiMethod === "javascript"
                        ? "bg-indigo-600 text-white font-semibold"
                        : "bg-gray-800 text-gray-400 hover:text-white"
                    }`}
                  >
                    Node.js
                  </button>
                </div>
              </div>

              {/* Code Snippet Box */}
              <div className="relative bg-gray-950 rounded-xl p-4 border border-gray-800 font-mono text-xs overflow-x-auto">
                <button
                  onClick={() => {
                    const code =
                      apiMethod === "curl"
                        ? `curl -X POST https://your-vercel-domain.vercel.app/api/predict \\\n  -H "Content-Type: application/json" \\\n  -d '{\n    "Time": 42000,\n    "Amount": 150.0,\n    "V1": -1.2,\n    "V4": 2.5,\n    "V10": -3.8,\n    "V14": -4.2\n  }'`
                        : apiMethod === "python"
                        ? `import requests\n\nurl = "https://your-vercel-domain.vercel.app/api/predict"\npayload = {\n    "Time": 42000,\n    "Amount": 150.0,\n    "V1": -1.2,\n    "V4": 2.5,\n    "V10": -3.8,\n    "V14": -4.2\n}\n\nresponse = requests.post(url, json=payload)\nprint(response.json())`
                        : `const res = await fetch("https://your-vercel-domain.vercel.app/api/predict", {\n  method: "POST",\n  headers: { "Content-Type": "application/json" },\n  body: JSON.stringify({\n    Time: 42000,\n    Amount: 150.0,\n    V1: -1.2,\n    V4: 2.5,\n    V10: -3.8,\n    V14: -4.2\n  })\n});\nconst data = await res.json();\nconsole.log(data);`;
                    navigator.clipboard.writeText(code);
                    setApiCopied(true);
                    setTimeout(() => setApiCopied(false), 2000);
                  }}
                  className="absolute top-3 right-3 px-2 py-1 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded text-[11px] transition"
                >
                  {apiCopied ? "Copied!" : "Copy Code"}
                </button>

                <pre className="text-gray-300">
                  {apiMethod === "curl" &&
`curl -X POST https://your-vercel-domain.vercel.app/api/predict \\
  -H "Content-Type: application/json" \\
  -d '{
    "Time": 42000,
    "Amount": 150.0,
    "V1": -1.2,
    "V4": 2.5,
    "V10": -3.8,
    "V14": -4.2
  }'`}

                  {apiMethod === "python" &&
`import requests

url = "https://your-vercel-domain.vercel.app/api/predict"
payload = {
    "Time": 42000,
    "Amount": 150.0,
    "V1": -1.2,
    "V4": 2.5,
    "V10": -3.8,
    "V14": -4.2
}

response = requests.post(url, json=payload)
print(response.json())`}

                  {apiMethod === "javascript" &&
`const res = await fetch("https://your-vercel-domain.vercel.app/api/predict", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    Time: 42000,
    Amount: 150.0,
    V1: -1.2,
    V4: 2.5,
    V10: -3.8,
    V14: -4.2
  })
});
const data = await res.json();
console.log(data);`}
                </pre>
              </div>

              {/* Endpoints Table */}
              <div className="pt-4 border-t border-gray-800">
                <h4 className="text-xs font-semibold text-gray-300 uppercase tracking-wider mb-3">
                  Available Endpoints
                </h4>
                <div className="space-y-2 text-xs">
                  <div className="p-3 bg-gray-950 rounded-xl border border-gray-800 flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded font-mono font-bold bg-indigo-500/20 text-indigo-400">
                          POST
                        </span>
                        <code className="text-white font-mono">/api/predict</code>
                      </div>
                      <p className="text-gray-400 text-[11px] mt-1">
                        Evaluates a single transaction, calculates probability, risk level, and top contributing features.
                      </p>
                    </div>
                  </div>

                  <div className="p-3 bg-gray-950 rounded-xl border border-gray-800 flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded font-mono font-bold bg-indigo-500/20 text-indigo-400">
                          POST
                        </span>
                        <code className="text-white font-mono">/api/batch</code>
                      </div>
                      <p className="text-gray-400 text-[11px] mt-1">
                        Batch scores an array of up to 5,000 transactions with summary statistics.
                      </p>
                    </div>
                  </div>

                  <div className="p-3 bg-gray-950 rounded-xl border border-gray-800 flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded font-mono font-bold bg-emerald-500/20 text-emerald-400">
                          GET
                        </span>
                        <code className="text-white font-mono">/api/metrics</code>
                      </div>
                      <p className="text-gray-400 text-[11px] mt-1">
                        Retrieves validation & test metrics, threshold configs, and training parameters.
                      </p>
                    </div>
                  </div>

                  <div className="p-3 bg-gray-950 rounded-xl border border-gray-800 flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded font-mono font-bold bg-emerald-500/20 text-emerald-400">
                          GET
                        </span>
                        <code className="text-white font-mono">/api/health</code>
                      </div>
                      <p className="text-gray-400 text-[11px] mt-1">
                        Health check and service status for monitoring and uptime probes.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-800/80 bg-[#0a0d16] py-5 mt-auto text-xs text-gray-500 text-center">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div>
            Trained on Kaggle Credit Card Fraud Dataset (284,807 transactions) • Scikit-Learn Pipeline
          </div>
          <div>
            Ready to deploy on <span className="text-gray-300 font-semibold">Vercel Serverless</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
