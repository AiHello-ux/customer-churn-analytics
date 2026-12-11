"""Train a churn model on the Netflix Asia-Pacific subscriber dataset.

Run:
    python -m backend.train_asia_model

Target: Account Status == "Canceled" (278 of 10,000 = 2.78%, close to real churn).

Leakage-safe: cancellation/end dates, account status and next-billing date are
excluded — they are only known after the customer has already decided to leave.
"""

from __future__ import annotations

import json
from datetime import datetime, timezone
from pathlib import Path

import joblib
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    accuracy_score,
    average_precision_score,
    brier_score_loss,
    confusion_matrix,
    precision_score,
    recall_score,
    roc_auc_score,
)
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

DATA_DIR = Path(__file__).resolve().parent / "data"
CSV = DATA_DIR / "netflix_asia_raw_verified_synthetic.csv"

DATE_COLS = {
    "tenure_days": "Account Created Date",
    "plan_age_days": "Current Plan Start Date",
    "days_since_last_payment": "Last Payment Date",
    "days_since_last_device": "Last Device Active Date",
    "days_since_last_watch": "Last Watch Date",
}

RAW_NUMERIC = [
    "tenure_days", "plan_age_days", "days_since_last_payment",
    "days_since_last_device", "days_since_last_watch",
    "monthly_price", "previous_cancellations", "payment_failures_90d",
    "extra_member_slots", "number_of_profiles", "signed_in_devices_last_90_days",
    "watch_minutes_last_30_days", "watch_minutes_previous_30_days",
    "watch_trend", "viewing_sessions_last_30_days", "titles_watched_last_30_days",
    "ratings_given_last_30_days",
    "auto_renewal_enabled", "primary_email_verified", "recovery_phone_added",
    "has_kids_profile", "uses_smart_tv", "autoplay_next_episode",
]
CATEGORICAL = [
    "sub_region", "country", "subscription_plan", "billing_channel",
    "billing_partner", "payment_method", "payment_app_or_card_type",
    "last_payment_status", "last_payment_failure_reason",
    "most_used_device", "top_genre_watched", "primary_language",
]
FLAGS = [
    "auto_renewal_enabled", "primary_email_verified", "recovery_phone_added",
    "has_kids_profile", "uses_smart_tv", "autoplay_next_episode",
]
NUMERIC = [f for f in RAW_NUMERIC if f not in FLAGS and f != "watch_trend"]
MODEL_NUMERIC = NUMERIC + FLAGS
FEATURES = MODEL_NUMERIC + CATEGORICAL

SOURCE_COLUMNS = {
    "monthly_price": "Monthly Price",
    "previous_cancellations": "Previous Cancellations",
    "payment_failures_90d": "Payment Failures Last 90 Days",
    "extra_member_slots": "Extra Member Slots",
    "number_of_profiles": "Number of Profiles",
    "signed_in_devices_last_90_days": "Signed In Devices Last 90 Days",
    "watch_minutes_last_30_days": "Watch Minutes Last 30 Days",
    "watch_minutes_previous_30_days": "Watch Minutes Previous 30 Days",
    "viewing_sessions_last_30_days": "Viewing Sessions Last 30 Days",
    "titles_watched_last_30_days": "Titles Watched Last 30 Days",
    "ratings_given_last_30_days": "Ratings Given Last 30 Days",
    "sub_region": "Sub-Region",
    "country": "Country",
    "subscription_plan": "Subscription Plan",
    "billing_channel": "Billing Channel",
    "billing_partner": "Billing Partner",
    "payment_method": "Payment Method",
    "payment_app_or_card_type": "Payment App or Card Type",
    "last_payment_status": "Last Payment Status",
    "last_payment_failure_reason": "Last Payment Failure Reason",
    "most_used_device": "Most Used Device",
    "top_genre_watched": "Top Genre Watched",
    "primary_language": "Primary Language",
}


def build_frame(df: pd.DataFrame) -> pd.DataFrame:
    out = pd.DataFrame(index=df.index)
    reference = pd.to_datetime(df["Last Watch Date"]).max()
    for feature, column in DATE_COLS.items():
        parsed = pd.to_datetime(df[column], errors="coerce")
        out[feature] = (reference - parsed).dt.days.fillna(0).astype(float)

    for column in NUMERIC:
        if column in out.columns or column == "watch_trend":
            continue
        source = SOURCE_COLUMNS.get(column, column)
        out[column] = pd.to_numeric(df[source], errors="coerce").fillna(0).astype(float)

    previous = out["watch_minutes_previous_30_days"].clip(lower=1)
    out["watch_trend"] = out["watch_minutes_last_30_days"] / previous

    for column in CATEGORICAL:
        source = SOURCE_COLUMNS.get(column, column)
        out[column] = df[source].fillna("None").astype(str) if source in df.columns else "None"

    for flag in [
        "auto_renewal_enabled", "primary_email_verified", "recovery_phone_added",
        "has_kids_profile", "uses_smart_tv", "autoplay_next_episode",
    ]:
        out[flag] = df[flag].astype(str).str.lower().eq("yes").astype(int) if flag in df.columns else 0

    return out[FEATURES]


def main() -> None:
    df = pd.read_csv(CSV)
    X = build_frame(df)
    y = df["Account Status"].astype(str).str.lower().eq("canceled").astype(int)

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.25, random_state=42, stratify=y
    )

    preprocessor = ColumnTransformer(
        transformers=[
            ("num", StandardScaler(), MODEL_NUMERIC),
            ("cat", OneHotEncoder(handle_unknown="ignore"), CATEGORICAL),
        ]
    )
    candidates = {
        "logistic_regression": LogisticRegression(max_iter=2000, random_state=42),
        "random_forest": RandomForestClassifier(
            n_estimators=250, max_depth=10, min_samples_leaf=5,
            random_state=42, n_jobs=-1,
        ),
    }

    results = {}
    for name, estimator in candidates.items():
        model = Pipeline(steps=[("prep", preprocessor), ("clf", estimator)])
        model.fit(X_train, y_train)
        probability = model.predict_proba(X_test)[:, 1]
        results[name] = {
            "model": model,
            "roc_auc": round(float(roc_auc_score(y_test, probability)), 4),
            "pr_auc": round(float(average_precision_score(y_test, probability)), 4),
            "brier": round(float(brier_score_loss(y_test, probability)), 4),
        }

    best_name = max(results, key=lambda name: results[name]["pr_auc"])
    best = results[best_name]["model"]
    probability = best.predict_proba(X_test)[:, 1]
    predicted = (probability >= 0.10).astype(int)
    tn, fp, fn, tp = confusion_matrix(y_test, predicted).ravel()

    metrics = {
        "model": best_name,
        "candidates": {k: {kk: vv for kk, vv in v.items() if kk != "model"} for k, v in results.items()},
        "roc_auc": results[best_name]["roc_auc"],
        "pr_auc": results[best_name]["pr_auc"],
        "brier": results[best_name]["brier"],
        "threshold": 0.10,
        "precision_at_threshold": round(float(precision_score(y_test, predicted, zero_division=0)), 4),
        "recall_at_threshold": round(float(recall_score(y_test, predicted)), 4),
        "confusion_at_threshold": {"tn": int(tn), "fp": int(fp), "fn": int(fn), "tp": int(tp)},
        "accuracy": round(float(accuracy_score(y_test, (probability >= 0.5).astype(int))), 4),
        "test_rows": int(len(y_test)),
        "churn_rate_pct": round(float(y.mean() * 100), 2),
        "trained_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
    }

    joblib.dump(best, DATA_DIR / "asia_churn_model.joblib")
    (DATA_DIR / "asia_model_info.json").write_text(json.dumps({
        "metrics": metrics,
        "numeric_features": MODEL_NUMERIC,
        "flag_features": FLAGS,
        "categorical_features": CATEGORICAL,
        "features": FEATURES,
        "date_features": DATE_COLS,
    }, indent=2))

    scored = pd.concat(
        [df[["Account ID"]].reset_index(drop=True), X.reset_index(drop=True)],
        axis=1,
    )
    scored["churn_probability"] = best.predict_proba(X)[:, 1]
    scored["retention_probability"] = 1 - scored["churn_probability"]
    scored["actual_churned"] = y
    scored.to_csv(DATA_DIR / "asia_scored.csv", index=False)

    print(json.dumps(metrics, indent=2))


if __name__ == "__main__":
    main()
