#!/usr/bin/env python3
"""
Generate representative synthetic creditcard.csv dataset matching the statistical
distributions and class imbalance of the Kaggle European Cardholders dataset.
"""

from pathlib import Path
import numpy as np
import pandas as pd

def generate_creditcard_csv(output_path: Path = Path("creditcard.csv"), n_samples: int = 50000, fraud_ratio: float = 0.002):
    print(f"Generating synthetic credit card dataset ({n_samples:,} rows)...")
    np.random.seed(42)

    n_fraud = max(50, int(n_samples * fraud_ratio))
    n_legit = n_samples - n_fraud

    # Legitimate transactions
    legit_time = np.random.uniform(0, 172800, n_legit)
    legit_amount = np.random.exponential(scale=88.0, size=n_legit)
    legit_pca = np.random.normal(loc=0.0, scale=1.0, size=(n_legit, 28))

    # Fraudulent transactions (shifted features matching known fraud vectors V4 positive, V10/V12/V14/V17 negative)
    fraud_time = np.random.uniform(0, 172800, n_fraud)
    fraud_amount = np.random.exponential(scale=120.0, size=n_fraud)
    fraud_pca = np.random.normal(loc=0.0, scale=1.5, size=(n_fraud, 28))
    # V4 (index 3) shifted positive
    fraud_pca[:, 3] += np.random.uniform(3.0, 6.0, n_fraud)
    # V10 (index 9) shifted negative
    fraud_pca[:, 9] -= np.random.uniform(4.0, 8.0, n_fraud)
    # V12 (index 11) shifted negative
    fraud_pca[:, 11] -= np.random.uniform(3.0, 7.0, n_fraud)
    # V14 (index 13) shifted negative
    fraud_pca[:, 13] -= np.random.uniform(4.0, 9.0, n_fraud)
    # V17 (index 16) shifted negative
    fraud_pca[:, 16] -= np.random.uniform(3.0, 8.0, n_fraud)

    # Combine
    time = np.concatenate([legit_time, fraud_time])
    amount = np.concatenate([legit_amount, fraud_amount])
    pca = np.vstack([legit_pca, fraud_pca])
    labels = np.concatenate([np.zeros(n_legit, dtype=int), np.ones(n_fraud, dtype=int)])

    # Shuffle
    indices = np.arange(n_samples)
    np.random.shuffle(indices)

    df_dict = {"Time": np.round(time[indices], 1)}
    for i in range(1, 29):
        df_dict[f"V{i}"] = np.round(pca[indices, i - 1], 6)
    df_dict["Amount"] = np.round(amount[indices], 2)
    df_dict["Class"] = labels[indices]

    df = pd.DataFrame(df_dict)
    output_path.parent.mkdir(parents=True, exist_ok=True)
    df.to_csv(output_path, index=False)

    print(f"Successfully generated {output_path.resolve()}")
    print(f"Total rows: {len(df):,}")
    print(f"Fraud cases: {int(df['Class'].sum()):,} ({df['Class'].mean() * 100:.3f}%)")

if __name__ == "__main__":
    generate_creditcard_csv(Path(__file__).resolve().parent / "creditcard.csv")
