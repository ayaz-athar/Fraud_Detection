# Credit Card Fraud Detection

This project trains a machine learning model to detect fraudulent credit card transactions from `creditcard.csv`.

## Files

- `credit_card_fraud_detection.ipynb`: Complete notebook workflow.
- `creditcard.csv`: Dataset used by the notebook.
- `requirements.txt`: Python packages needed to run the project.
- `artifacts/`: Generated after running the notebook. Contains the trained model and metrics.

## How to Run

1. Select the `Python 3 (ipykernel)` kernel in Jupyter or VS Code.
2. Install dependencies if needed:

```bash
python -m pip install -r requirements.txt
```

3. Run all cells in `credit_card_fraud_detection.ipynb`.

The notebook saves:

- `artifacts/fraud_detection_model.joblib`
- `artifacts/metrics.json`

## Model

The notebook uses logistic regression with `class_weight="balanced"` and scales `Time` and `Amount` with `RobustScaler`. Because fraud is rare, the notebook tunes the probability threshold using the validation set and reports precision, recall, F1 score, ROC AUC, average precision, and the confusion matrix.
