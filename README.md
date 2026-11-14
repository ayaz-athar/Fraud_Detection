# 🛡️ AI Credit Card Fraud Detection Platform

A full-stack, production-ready Machine Learning web application and serverless API for real-time credit card fraud detection. Trained on the European cardholder dataset (284,807 transactions) with balanced Logistic Regression, RobustScaler normalization, and precision-recall threshold optimization.

Hosted on **Vercel** with instant sub-millisecond edge evaluation, interactive dashboard, batch CSV audit, model explainability waterfall, and REST API endpoints.

---

## 🚀 Key Features

- **Real-Time Transaction Inspector**:
  - Test individual transactions with custom or preset amounts, timestamps, and 28 anonymized PCA features ($V_1$ to $V_{28}$).
  - Quick-test presets: *Neighborhood Supermarket (Legitimate)*, *Coffee Shop Tap (Legitimate)*, *Carding Attack (Fraud)*, *Account Takeover Burst (Fraud)*, and *Luxury Purchase (Suspicious)*.
  - Interactive risk gauge (*Safe*, *Elevated*, *High*, *Critical*) with recommended banking policies (Approve, Challenge with 3DS/OTP, Decline).
- **Explainability Waterfall**:
  - Unpacks the model's log-odds calculation to show the top features driving the score toward fraud vs. legitimate.
- **Batch CSV & JSON Auditor**:
  - Drag-and-drop or upload custom transaction CSVs or JSON payloads.
  - Instant scoring of thousands of rows with filtering, summary KPIs, and export to scored CSV.
- **Model Intelligence & Analytics**:
  - Interactive confusion matrix ($TN = 56,845$, $FP = 19$, $FN = 18$, $TP = 80$).
  - Explains why threshold tuning reduced false alarms by 98.9% while maintaining 81.6% fraud recall.
- **Developer REST API**:
  - Serverless endpoints for `/api/predict`, `/api/batch`, `/api/metrics`, and `/api/health`.
  - Ready-to-copy integration code in `cURL`, `Python`, and `Node.js`.
- **Python Ecosystem Support**:
  - `predict.py`: CLI tool for terminal testing with `artifacts/fraud_detection_model.joblib`.
  - `app.py`: Standalone FastAPI server with CORS for local Python development.
  - `generate_dataset.py`: Synthetic dataset generator matching Kaggle distributions.

---

## 📊 Model Performance Highlights

| Metric | Standard 0.50 Threshold | Tuned Optimal Threshold (~1.0) |
| :--- | :--- | :--- |
| **Accuracy** | 97.50% | **99.94%** |
| **ROC AUC** | 0.9746 | **0.9725** |
| **Precision** | 5.91% (1,416 false alarms) | **80.81% (Only 19 false alarms)** |
| **Recall** | 89.90% | **81.63%** |
| **F1-Score** | 11.10% | **81.22%** |

---

## 💻 Running the Project Locally

### 1. Web Application (Next.js)

Ensure Node.js 18+ is installed:

```bash
# Install dependencies
npm install

# Run the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

To run a production build locally:

```bash
npm run build
npm run start
```

---

### 2. Python CLI & FastAPI Server

Ensure Python 3.9+ is installed:

```bash
# Install Python packages
pip install -r requirements.txt

# Run CLI prediction tool
python predict.py --amount 380.0 --time 40000 --v4 5.2 --v10 -6.5 --v14 -7.2

# Or start the local FastAPI server
python app.py
# Server runs on http://localhost:8000 (docs at http://localhost:8000/docs)
```

---

### 3. Jupyter Notebook Workflow

To inspect or retrain the model:

```bash
jupyter notebook credit_card_fraud_detection.ipynb
```

*Note: If `creditcard.csv` is not present locally, the notebook will automatically generate a representative synthetic dataset using `generate_dataset.py` so all cells run end-to-end without errors.*

---

## ☁️ Deploying to Vercel

### Method 1: Using the Vercel CLI (Quickest)

1. Log in to Vercel (if not already authenticated):
   ```bash
   npx vercel login
   ```
2. Deploy the project from the root folder:
   ```bash
   npx vercel
   ```
3. Follow the CLI prompts (default settings will detect Next.js automatically):
   - Set up and deploy: **Yes**
   - Which scope: *(Select your personal or team account)*
   - Link to existing project: **No**
   - Project name: `credit-card-fraud-detection`
   - In which directory is your code located: `./`
   - Want to modify these settings: **No**
4. Deploy to production:
   ```bash
   npx vercel --prod
   ```

---

### Method 2: 1-Click Deploy via Vercel Dashboard & GitHub

1. Push this repository to your GitHub account:
   ```bash
   git add .
   git commit -m "feat: complete full-stack fraud detection web app ready for Vercel"
   git push origin main
   ```
2. Go to [vercel.com/new](https://vercel.com/new).
3. Import your `Fraud_Detection` repository.
4. Framework Preset: **Next.js** (auto-detected).
5. Click **Deploy**. Your application will be live with an SSL domain in under 60 seconds!

---

## 🔌 API Reference

### `POST /api/predict`
Evaluates a single credit card transaction.

**Request Body:**
```json
{
  "Time": 42000,
  "Amount": 150.0,
  "V1": -1.2,
  "V4": 2.5,
  "V10": -3.8,
  "V14": -4.2
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "fraud_probability": 0.999988,
    "percentage": 99.9988,
    "prediction": "Fraud",
    "is_fraud": true,
    "threshold_used": 0.9999995343872244,
    "risk_level": "CRITICAL",
    "log_odds": 11.3412,
    "top_contributions": [...]
  }
}
```

### `POST /api/batch`
Batch evaluations of up to 5,000 transactions.

### `GET /api/metrics`
Returns validation/test metrics, confusion matrix counts, and model coefficients.

### `GET /api/health`
Health check for uptime probes and monitoring.

---

## 📁 Repository Structure

```
Fraud_Detection/
├── artifacts/
│   ├── fraud_detection_model.joblib # Trained scikit-learn pipeline bundle
│   ├── metrics.json                 # Validation & test performance metrics
│   └── model_parameters.json        # Extracted weights, scaling IQR/medians
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── batch/route.ts       # Serverless batch scoring API
│   │   │   ├── health/route.ts      # Serverless health probe API
│   │   │   ├── metrics/route.ts     # Model metrics endpoint
│   │   │   └── predict/route.ts     # Real-time transaction scoring API
│   │   ├── globals.css              # Custom styling & dark-theme variables
│   │   ├── layout.tsx               # Root layout & SEO metadata
│   │   └── page.tsx                 # Interactive web dashboard
│   └── lib/
│       ├── fraud-detector.ts        # ML inference engine & feature contributions
│       ├── model-data.ts            # Pre-extracted parameters & metrics
│       └── sample-data.ts           # Pre-packaged fraud & legitimate scenarios
├── app.py                           # Standalone Python FastAPI server
├── predict.py                       # CLI inference script
├── generate_dataset.py              # Synthetic data generator
├── credit_card_fraud_detection.ipynb# Fixed Jupyter training notebook
├── vercel.json                      # Vercel deployment configuration
├── .vercelignore                    # Excludes heavy local files from builds
├── requirements.txt                 # Python dependencies
└── package.json                     # Next.js & UI dependencies
```

---

## 📜 License
MIT License. Created for fraud detection research and demonstration.
