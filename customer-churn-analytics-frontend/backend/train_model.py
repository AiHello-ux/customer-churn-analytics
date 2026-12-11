"""Train the churn prediction model on the Netflix subscriber dataset.

Run:
    python -m backend.train_model

Writes backend/data/churn_model.joblib and backend/data/model_info.json.
The model predicts P(churn); the retention chance is 1 - P(churn).
"""

from __future__ import annotations

import json
from datetime import datetime, timezone
from pathlib import Path

import joblib
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, brier_score_loss, roc_auc_score
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

DATA_DIR = Path(__file__).resolve().parent / "data"
CSV = DATA_DIR / "netflix_customer_churn.csv"

NUMERIC = [
    "watch_hours",
    "last_login_days",
    "monthly_fee",
    "number_of_profiles",
    "avg_watch_time_per_day",
    "age",
]
CATEGORICAL = [
    "subscription_type",
    "payment_method",
    "device",
    "region",
    "favorite_genre",
    "gender",
]
FEATURES = NUMERIC + CATEGORICAL


def main() -> None:
    df = pd.read_csv(CSV)
    X = df[FEATURES]
    y = df["churned"]

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.25, random_state=42, stratify=y
    )

    preprocessor = ColumnTransformer(
        transformers=[
            ("num", StandardScaler(), NUMERIC),
            ("cat", OneHotEncoder(handle_unknown="ignore"), CATEGORICAL),
        ]
    )
    model = Pipeline(
        steps=[
            ("prep", preprocessor),
            ("clf", LogisticRegression(max_iter=2000, random_state=42)),
        ]
    )
    model.fit(X_train, y_train)

    p_test = model.predict_proba(X_test)[:, 1]
    metrics = {
        "roc_auc": round(float(roc_auc_score(y_test, p_test)), 4),
        "accuracy": round(float(accuracy_score(y_test, (p_test >= 0.5).astype(int))), 4),
        "brier_score": round(float(brier_score_loss(y_test, p_test)), 4),
        "test_rows": int(len(y_test)),
        "train_rows": int(len(y_train)),
        "base_churn_rate": round(float(y.mean()), 4),
        "model": "Logistic Regression (scaled numeric + one-hot categorical)",
        "target": "churned (1 = churned, 0 = retained)",
        "trained_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
    }

    joblib.dump(model, DATA_DIR / "churn_model.joblib")
    (DATA_DIR / "model_info.json").write_text(json.dumps({
        "metrics": metrics,
        "numeric_features": NUMERIC,
        "categorical_features": CATEGORICAL,
        "features": FEATURES,
    }, indent=2))

    # Persist scored rows so the API can return predictions by customer_id.
    scored = df[["customer_id"] + FEATURES + ["churned"]].copy()
    scored["churn_probability"] = model.predict_proba(df[FEATURES])[:, 1]
    scored["retention_probability"] = 1 - scored["churn_probability"]
    scored.to_csv(DATA_DIR / "scored_customers.csv", index=False)

    print(json.dumps(metrics, indent=2))


if __name__ == "__main__":
    main()
