"""Churn prediction + retention-algorithm evaluation on the calibrated India/APAC data.

The CSV already contains pre-churn behavioural signals AND post-hoc retention
labels. The prediction model deliberately excludes the post-hoc columns
(retention_score, engine_decision, journey_tag, offer_cost, net_retained_mrr)
to avoid label leakage; those columns are used only to evaluate the retention
algorithm.
"""

from __future__ import annotations

from functools import lru_cache
from pathlib import Path

import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, average_precision_score, confusion_matrix, roc_auc_score
from sklearn.model_selection import train_test_split

from .models import CustomerProfile
from .services import DATA_DIR, decide

APAC_CSV = DATA_DIR / "calibrated_india_apac_churn.csv"

LEAKY_COLUMNS = [
    "engine_decision", "journey_tag", "retention_score",
    "offer_cost_inr", "net_retained_mrr_inr", "churned",
]


@lru_cache(maxsize=1)
def apac_df() -> pd.DataFrame:
    return pd.read_csv(APAC_CSV)


def _feature_frame(df: pd.DataFrame) -> pd.DataFrame:
    X = df.drop(columns=[c for c in LEAKY_COLUMNS if c in df.columns])
    return pd.get_dummies(X, drop_first=True, dtype=float)


@lru_cache(maxsize=1)
def trained() -> dict:
    df = apac_df()
    y = df["churned"].astype(int)
    X = _feature_frame(df)
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.25, random_state=42, stratify=y
    )

    models = {
        "logistic_regression": LogisticRegression(max_iter=2000, class_weight="balanced", random_state=42),
        "random_forest": RandomForestClassifier(
            n_estimators=250, max_depth=8, class_weight="balanced_subsample",
            random_state=42, n_jobs=-1,
        ),
    }
    results = {}
    for name, model in models.items():
        model.fit(X_train, y_train)
        proba = model.predict_proba(X_test)[:, 1]
        results[name] = {
            "model": model,
            "accuracy": round(float(accuracy_score(y_test, (proba >= 0.5).astype(int))), 4),
            "roc_auc": round(float(roc_auc_score(y_test, proba)), 4),
            "pr_auc": round(float(average_precision_score(y_test, proba)), 4),
        }

    best_name = max(results, key=lambda k: results[k]["roc_auc"])
    best = results[best_name]["model"]
    proba = best.predict_proba(X_test)[:, 1]
    tn, fp, fn, tp = confusion_matrix(y_test, (proba >= 0.5).astype(int)).ravel()

    if best_name == "random_forest":
        importance = pd.Series(best.feature_importances_, index=X.columns)
    else:
        importance = pd.Series(abs(best.coef_[0]), index=X.columns)
    drivers = [
        {"feature": feature, "importance": round(float(value), 4)}
        for feature, value in importance.sort_values(ascending=False).head(10).items()
    ]

    return {
        "results": {k: {kk: vv for kk, vv in v.items() if kk != "model"} for k, v in results.items()},
        "best": best_name,
        "best_model": best,
        "columns": list(X.columns),
        "test_size": len(X_test),
        "churn_in_test": int(y_test.sum()),
        "confusion": {"tn": int(tn), "fp": int(fp), "fn": int(fn), "tp": int(tp)},
        "drivers": drivers,
    }


def apac_summary() -> dict:
    df = apac_df()
    return {
        "rows": len(df),
        "churn_rate_pct": round(float(df["churned"].mean() * 100), 2),
        "churned": int(df["churned"].sum()),
        "avg_fee_inr": round(float(df["monthly_fee_inr"].mean()), 2),
        "regions": df["region"].value_counts().to_dict(),
    }


def predict_churn(payload: dict) -> dict:
    state = trained()
    row = pd.DataFrame([payload])
    X = pd.get_dummies(row, drop_first=True, dtype=float)
    X = X.reindex(columns=state["columns"], fill_value=0.0)
    probability = float(state["best_model"].predict_proba(X)[0, 1])

    if probability >= 0.5:
        band = "HIGH"
    elif probability >= 0.2:
        band = "ELEVATED"
    elif probability >= 0.08:
        band = "WATCH"
    else:
        band = "LOW"

    pillars = _pillars_from_payload(payload)
    profile = CustomerProfile(
        id="predicted",
        topic="Predicted subscriber",
        region=payload.get("region", "all"),
        pillars=pillars,
        payment_failed=bool(payload.get("mandate_failed_or_paused", False)),
        repeat_canceler=int(payload.get("prior_cancels_2yr", 0)) >= 3,
    )
    decision = decide(profile)
    return {
        "churn_probability": round(probability, 4),
        "risk_band": band,
        "model": state["best"],
        "recommended_action": decision.action_title,
        "badge": decision.badge_label,
        "score": decision.score,
    }


def _pillars_from_payload(p: dict) -> dict[str, int]:
    watch_drop = float(p.get("watch_drop_pct", 40))
    browse = float(p.get("browse_stall_sec", 45))
    startup = float(p.get("startup_latency_sec", 1.5))
    watch_hours = float(p.get("watch_hours", 15))
    login = float(p.get("last_login_days", 10))
    rival = float(p.get("rival_price_delta_inr", 50))
    sensitivity = str(p.get("price_sensitivity", "medium")).lower()
    price_factor = {"high": 25, "medium": 15, "low": 7}.get(sensitivity, 15)
    return {
        "intent": min(15, round((watch_drop / 100 * 12) + (browse / 130 * 3))),
        "engage": min(35, round(max(0, 20 - watch_hours) + min(login, 60) / 2)),
        "comp": min(25, round(rival / 250 * 15 + (3 if p.get("competitor_hit_drop", False) else 0))),
        "price": price_factor,
    }


def _dataset_action(decision: str) -> str:
    return {
        "YES": "discount_or_ad_tier",
        "NUDGE_ONLY": "nudge",
        "NO_DISCOUNT_PAUSE": "pause",
        "NO_DISCOUNT_RECOVERY": "card_retry",
        "NO": "let_go",
    }.get(decision, "unknown")


def _our_action(row: pd.Series) -> str:
    profile = CustomerProfile(
        id=row["subscriber_id"],
        topic="dataset subscriber",
        region=row["region"],
        pillars=_pillars_from_payload(row.to_dict()),
        payment_failed=bool(row["mandate_failed_or_paused"]),
        repeat_canceler=int(row["prior_cancels_2yr"]) >= 3,
    )
    badge_class = decide(profile).badge_class
    return {
        "badge-gate": "card_retry",
        "badge-pause": "pause",
        "badge-yes": "discount_or_ad_tier",
        "badge-nudge": "nudge",
        "badge-no": "let_go",
    }.get(badge_class, "unknown")


@lru_cache(maxsize=1)
def retention_evaluation() -> dict:
    """Compare our rule engine to the dataset's calibrated decisions."""
    df = apac_df()
    expected = df["engine_decision"].map(_dataset_action)
    actual = df.apply(_our_action, axis=1)
    agreement = float((expected == actual).mean() * 100)

    by_decision = []
    for decision, subset in df.groupby("engine_decision"):
        by_decision.append({
            "decision": decision,
            "normalized": _dataset_action(decision),
            "count": len(subset),
            "churn_rate_pct": round(float(subset["churned"].mean() * 100), 2),
            "avg_retention_score": round(float(subset["retention_score"].mean()), 1),
            "avg_net_retained_mrr_inr": round(float(subset["net_retained_mrr_inr"].mean()), 2),
        })
    by_decision.sort(key=lambda d: -d["count"])

    return {
        "subscribers": len(df),
        "agreement_pct": round(agreement, 1),
        "total_net_retained_mrr_inr": round(float(df["net_retained_mrr_inr"].sum()), 2),
        "by_decision": by_decision,
    }


@lru_cache(maxsize=1)
def model_metrics() -> dict:
    state = trained()
    return {
        "results": state["results"],
        "best": state["best"],
        "test_size": state["test_size"],
        "churn_in_test": state["churn_in_test"],
        "confusion": state["confusion"],
        "drivers": state["drivers"],
        "dataset": apac_summary(),
    }


def apac_groups() -> list[dict]:
    """Data-driven user groups for the dashboard cards."""
    df = apac_df()
    segments = [
        ("watch-drop", "Heavy Watch Drop (>60%)", df["watch_drop_pct"] > 60, "bar-red"),
        ("browse-stall", "Long Browse Stall (60s+)", df["browse_stall_sec"] >= 60, "bar-blue"),
        ("slow-startup", "Slow Playback Start (>2s)", df["startup_latency_sec"] > 2, "bar-amber"),
        ("mandate-fail", "Mandate Failed / Paused", df["mandate_failed_or_paused"], "bar-purple"),
        ("repeat-cancel", "Repeat Canceler (3+ / 2yr)", df["prior_cancels_2yr"] >= 3, "bar-green"),
        ("single-title", "Finished Single Title", df["finished_single_title"], "bar-green"),
    ]
    groups = []
    for index, (key, label, mask, bar_class) in enumerate(segments):
        subset = df[mask]
        if len(subset) == 0:
            continue
        churn = float(subset["churned"].mean() * 100)
        payload = {
            "watch_drop_pct": float(subset["watch_drop_pct"].mean()),
            "browse_stall_sec": float(subset["browse_stall_sec"].mean()),
            "startup_latency_sec": float(subset["startup_latency_sec"].mean()),
            "watch_hours": float(subset["watch_hours"].mean()),
            "last_login_days": float(subset["last_login_days"].mean()),
            "rival_price_delta_inr": float(subset["rival_price_delta_inr"].mean()),
            "price_sensitivity": str(subset["price_sensitivity"].mode().iloc[0]),
            "competitor_hit_drop": bool(subset["competitor_hit_drop"].any()),
        }
        profile = CustomerProfile(
            id=key, topic=label, region="all", pillars=_pillars_from_payload(payload),
        )
        decision = decide(profile)
        groups.append({
            "id": key,
            "topic": label,
            "pct_label": f"{churn:.1f}% churn",
            "pct_value": round(churn),
            "bar_class": bar_class,
            "region": "all",
            "region_rank": index + 1,
            "summary": (
                f"{len(subset):,} subscribers · {churn:.1f}% churned · "
                f"avg watch drop {payload['watch_drop_pct']:.0f}% · "
                f"browse {payload['browse_stall_sec']:.0f}s · "
                f"startup {payload['startup_latency_sec']:.1f}s"
            ),
            "gate1": decision.gate1,
            "gate2": decision.gate2,
            "blocked": decision.blocked,
            "pillars": decision.pillars.model_dump(),
            "score": decision.score,
            "badge_label": decision.badge_label,
            "badge_class": decision.badge_class,
            "cost_label": decision.cost_label,
            "action_title": decision.action_title,
            "action_desc": decision.action_desc,
            "simulate_result": decision.simulate_result,
            "honest_terms": decision.honest_terms,
        })
    groups.sort(key=lambda g: -g["pct_value"])
    return groups
