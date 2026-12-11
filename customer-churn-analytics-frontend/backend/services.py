"""Business logic and evidence data for the retention decision prototype.

The scoring rule: the 0–100 RetainScore is the sum of four evidence-weighted
pillars (cancel signal 15, watch drop & plan value 35, rival prices/shows 25,
price sensitivity 25). Two hard gates run first: a failed card is a billing
problem, and a repeat canceler is not discount-eligible.
"""

from __future__ import annotations

import json
from functools import lru_cache
from pathlib import Path

import joblib
import pandas as pd

from .models import AsiaFeatures, CustomerFeatures, CustomerProfile, Decision, PredictionResult, UserGroup

DATA_DIR = Path(__file__).resolve().parent / "data"
NETFLIX_CSV = DATA_DIR / "netflix_customer_churn.csv"

DATA_SOURCES = [
    {"id": "case-study", "label": "Netflix case study (curated research)"},
    {"id": "netflix", "label": "Netflix churn dataset (5,000 real rows)"},
    {"id": "asia", "label": "Netflix Asia-Pacific (10,000 accounts)"},
]

REGION_PRICES = {
    "all": "$12.02/mo global avg",
    "US & Canada": "$17.20/mo",
    "Europe": "$10.96/mo",
    "Latin America": "$8.01/mo",
    "Asia-Pacific": "$7.31/mo",
}

KPI_BASELINE = {
    "paid_subscribers": "325M+",
    "avg_base": "313.31M avg base · $12.02/mo avg price",
    "cancel_rate": "2.0%",
    "cancel_range": "(1.8%–2.5%)",
    "cancel_context": "vs. 4.6% U.S. streaming average",
    "revenue_at_risk": "$903.7M – $1.13B",
    "revenue_at_risk_foot": "6.27M–7.83M cancels every month",
    "profit_gain": "+$133.3M – $384.1M",
    "profit_gain_foot": "3.13M–3.25M subscriber-years saved",
}

GROUP_SEEDS: list[dict] = [
    {
        "id": "price-sensitive",
        "topic": "Price-Sensitive Users",
        "pct_label": "61% cancel at +$5 hike",
        "pct_value": 61,
        "bar_class": "bar-red",
        "region": "US & Canada",
        "region_rank": 1,
        "summary": "Around 50% of new U.S. signups pick the $8.99 ad plan instead of $19.99 Standard.",
        "pillars": {"intent": 14, "engage": 26, "comp": 21, "price": 20},
    },
    {
        "id": "slow-discovery",
        "topic": "Slow Discovery / Low Watch Time Users",
        "pct_label": "49% cancel on slow discovery",
        "pct_value": 49,
        "bar_class": "bar-blue",
        "region": "Latin America",
        "region_rank": 3,
        "summary": "Users browsing >60–90s without playing a title; 75%–80% of viewing comes from recommendations.",
        "pillars": {"intent": 7, "engage": 21, "comp": 14, "price": 12},
    },
    {
        "id": "billing-failure",
        "topic": "Billing / Payment Failure (Not True Churn)",
        "pct_label": "30%–38% of all exits",
        "pct_value": 38,
        "bar_class": "bar-amber",
        "region": "Europe",
        "region_rank": 2,
        "summary": "3.0%/mo media payment failure rate; 22% median 30-day recovery vs. 55%–61% with smart retries.",
        "pillars": {"intent": 0, "engage": 29, "comp": 10, "price": 12},
        "payment_failed": True,
    },
    {
        "id": "seasonal-user",
        "topic": "Seasonal / Single-Title Users",
        "pct_label": "23%–33% repeat · 26% 1-show",
        "pct_value": 33,
        "bar_class": "bar-purple",
        "region": "US & Canada",
        "region_rank": 1,
        "summary": "Users who finish one show or cancel 3+ times in 2 years; 75% of paused users return.",
        "pillars": {"intent": 10, "engage": 18, "comp": 16, "price": 19},
        "repeat_canceler": True,
    },
    {
        "id": "rival-bundle",
        "topic": "Rival Bundle Switchers",
        "pct_label": "59% bundle vs 55% standalone",
        "pct_value": 59,
        "bar_class": "bar-green",
        "region": "Asia-Pacific",
        "region_rank": 4,
        "summary": "Multi-service bundles cut churn potential from 70% to 29%; 49% rank Netflix #1 (down from 53%).",
        "pillars": {"intent": 12, "engage": 25, "comp": 22, "price": 15},
    },
]

PREDICTIONS: dict[str, dict[str, str]] = {
    "ad_tier": {
        "chip": "Option 1 Selected",
        "title": "Switching Price-Sensitive Users to $8.99 Ad-Supported Plan",
        "cost": "Discount Cost: $0",
        "retention": "~50% stay on $8.99 tier",
        "retention_sub": "vs. 61% canceling on a +$5/mo price hike",
        "churn": "2.5% → 1.5% (-1.0%)",
        "churn_sub": "3.13M–3.25M subscriber-years kept at -1% annual churn",
        "profit": "+$133.3M – $384.1M / yr",
        "profit_sub": "~85% incremental profit kept per saved subscriber",
        "note": "Because $23.28B content and $5.28B tech costs are fixed, keeping a user at $8.99/mo + ad revenue beats spending 5x–25x more to acquire a new subscriber.",
    },
    "card_retry": {
        "chip": "Option 2 Selected",
        "title": "Auto-Retry Failed Cards & 1-Click Card Update",
        "cost": "Discount Cost: $0",
        "retention": "55% – 61% card recovery",
        "retention_sub": "Up from 22% median 30-day recovery (+33 to +39 pts)",
        "churn": "Cuts 30%–38% billing exits",
        "churn_sub": "Addresses 3.0%/mo card failure rate without coupons",
        "profit": "Saves wasted promo spend",
        "profit_sub": "Retains $12.02/mo global ($17.20/mo UCAN) at $0 discount",
        "note": "Payment failures are involuntary exits, not price complaints. Routing these users to smart retries instead of promo discounts protects margin immediately.",
    },
    "pause_flow": {
        "chip": "Option 3 Selected",
        "title": "1-Click Pause + Save Watchlist for Seasonal Users",
        "cost": "Discount Cost: $0",
        "retention": "75% paused users return",
        "retention_sub": "Plus 50% 12-mo natural return rate (42% by Month 6)",
        "churn": "Stops 23%–33% promo abuse",
        "churn_sub": "Covers 26% single-show exits & 3+ cancel repeaters",
        "profit": "Protects $3.30B S&M budget",
        "profit_sub": "Zero coupons wasted on users who return on their own",
        "note": "Saving the subscriber's watchlist and profile makes returning effortless when a new season drops, turning seasonal exits into predictable future returns.",
    },
}

ACTION_TEMPLATES = {
    "ad_tier": {
        "badge_class": "badge-yes",
        "cost_label": "$0 Discount Cost",
        "action_title": "Switch to the $8.99 Ad-Supported Plan",
        "action_desc": "61% of users say a +$5/mo price hike causes them to cancel. Offering the $8.99 Ad-Supported plan keeps the subscriber instead of losing them.",
        "simulate_result": "Subscriber switched to the $8.99 Ad-Supported plan. Next billing date shown clearly; avoids 5x–25x new-user replacement cost.",
        "honest_terms": 'What the User Sees: "Switch to the $8.99/mo Ad-Supported plan starting Jan 4, 2027. Your watchlist stays saved and you can cancel in 1 click."',
    },
    "nudge": {
        "badge_label": "40–64 · Show Titles",
        "badge_class": "badge-nudge",
        "cost_label": "$0 Discount Cost",
        "action_title": "Show Relevant Upcoming Releases on Home Screen",
        "action_desc": "Score 40–64: hold paid discounts and highlight new seasons matching their watch history right on the home screen (+8 pp retention lift on weekly drops).",
        "simulate_result": "Home screen release row shown at $0 discount cost (+8 percentage points post-finale retention lift).",
        "honest_terms": 'What the User Sees: "New episodes matching your watch history drop this week—add them straight to My List."',
    },
    "card_retry": {
        "badge_label": "Fix Card ($0)",
        "badge_class": "badge-gate",
        "cost_label": "$0 Discount Cost",
        "action_title": "Auto-Retry Payment & Send 1-Click Card Update",
        "action_desc": "Payment failures are not voluntary cancellations. Block promo coupons and trigger automated payment retries plus a 1-click card update link.",
        "simulate_result": "Discount blocked ($0 wasted). Payment retry + 1-click card update sent (lifts 30-day recovery from 22% to 55%–61%).",
        "honest_terms": 'What the User Sees: "Your card expired before renewal. Update your card in 1 click to keep watching with no interruption."',
    },
    "pause": {
        "badge_label": "Pause Only ($0)",
        "badge_class": "badge-pause",
        "cost_label": "$0 Discount Cost",
        "action_title": "Let Them Pause Without Discounts & Save Watchlist",
        "action_desc": "Block promo discounts for repeat cancelers (3+ cancels in 2 yrs) or <3 mo tenure. Offer a 1-click pause while keeping their profile and watchlist.",
        "simulate_result": "Discount blocked. User paused membership with watchlist saved (75% of paused users return per Churn.io).",
        "honest_terms": 'What the User Sees: "Finished your show? Pause your plan in 1 click—your profile and My List stay saved until you return."',
    },
    "sized_discount": {
        "badge_class": "badge-yes",
        "cost_label": "Sized Discount",
        "action_title": "Give a Sized Discount + Show Upcoming Titles",
        "action_desc": "When rival bundles pull viewing share, offer a short discount sized to price sensitivity and highlight matched upcoming releases.",
        "simulate_result": "Short discount applied with exact end date shown upfront, keeping the subscriber at ~85% incremental margin.",
        "honest_terms": 'What the User Sees: "Save 20% for 3 months, then return to your regular price on Apr 4, 2027. Confirm Cancel stays 1 click away."',
    },
    "let_go": {
        "badge_label": "Let Go",
        "badge_class": "badge-no",
        "cost_label": "$0 Discount Cost",
        "action_title": "Let Them Go — Seasonal Return Expected",
        "action_desc": "Low score: the customer is unlikely to be retained economically. Preserve the profile and expect a natural return.",
        "simulate_result": "No offer made. Profile kept; 50% of canceled U.S. subscribers return within 12 months.",
        "honest_terms": 'What the User Sees: "You can cancel in 1 click. Your watchlist stays saved if you come back."',
    },
}


def decide(profile: CustomerProfile) -> Decision:
    """Apply safety gates first, then turn the 0–100 score into an action."""
    pillars = profile.pillars.model_dump()
    score = sum(pillars.values())

    if profile.payment_failed:
        action_key = "card_retry"
        gate1, gate2, blocked = "Card Failed — Fix Only", "Clear", "gate1"
    elif profile.repeat_canceler or profile.tenure_months < 3:
        action_key = "pause"
        gate1, gate2, blocked = "Clear", "3+ Cancels — Pause Only", "gate2"
    elif pillars["price"] >= 18 and score >= 65:
        action_key = "ad_tier"
        gate1, gate2, blocked = "Clear", "Clear", None
    elif score >= 65:
        action_key = "sized_discount"
        gate1, gate2, blocked = "Clear", "Clear", None
    elif score >= 40:
        action_key = "nudge"
        gate1, gate2, blocked = "Clear", "Clear", None
    else:
        action_key = "let_go"
        gate1, gate2, blocked = "Clear", "Clear", None

    template = ACTION_TEMPLATES[action_key]
    badge_label = template.get("badge_label", f"Yes · {score} / 100")

    return Decision(
        id=profile.id,
        topic=profile.topic,
        region=profile.region,
        score=score,
        gate1=gate1,
        gate2=gate2,
        blocked=blocked,
        badge_label=badge_label,
        badge_class=template["badge_class"],
        cost_label=template["cost_label"],
        action_title=template["action_title"],
        action_desc=template["action_desc"],
        simulate_result=template["simulate_result"],
        honest_terms=template["honest_terms"],
        pillars=profile.pillars,
    )


def _profile_from_seed(seed: dict) -> CustomerProfile:
    return CustomerProfile(
        id=seed["id"],
        topic=seed["topic"],
        region=seed["region"],
        pillars=seed["pillars"],
        payment_failed=seed.get("payment_failed", False),
        repeat_canceler=seed.get("repeat_canceler", False),
    )


@lru_cache(maxsize=1)
def netflix_df() -> pd.DataFrame:
    """Netflix subscriber churn dataset (5,000 rows), cached after first load."""
    return pd.read_csv(NETFLIX_CSV)


def netflix_summary() -> dict:
    df = netflix_df()
    churn_rate = float(df["churned"].mean() * 100)
    avg_fee = float(df["monthly_fee"].mean())
    annual_revenue = len(df) * avg_fee * 12
    return {
        "rows": len(df),
        "churn_rate_pct": round(churn_rate, 1),
        "avg_monthly_charge": round(avg_fee, 2),
        "avg_watch_hours": round(float(df["watch_hours"].mean()), 1),
        "annual_revenue_m": round(annual_revenue / 1_000_000, 2),
        "annual_arr_exposure_m": round(annual_revenue * churn_rate / 100 / 1_000_000, 2),
        "revenue_per_1pt_k": round(annual_revenue * 0.01 / 1000, 1),
        "profit_per_1pt_k": round(annual_revenue * 0.01 * 0.2949 / 1000, 1),
    }


def _netflix_pillars(subset: pd.DataFrame) -> dict[str, int]:
    """Map measured Netflix data signals onto the same 4 scoring pillars.

    These are deliberately simple, auditable heuristics — not a trained model.
    """
    churn_rate = float(subset["churned"].mean())
    avg_watch = float(subset["watch_hours"].mean())
    avg_login = float(subset["last_login_days"].mean())
    avg_fee = float(subset["monthly_fee"].mean())
    basic_share = float((subset["subscription_type"] == "Basic").mean())
    return {
        "intent": min(15, round(churn_rate * 100 / 70 * 15)),
        "engage": round((max(0.0, 20 - avg_watch) / 20) * 30 + (min(avg_login, 60) / 60) * 10),
        "comp": round(basic_share * 25),
        "price": min(25, round(avg_fee)),
    }


def netflix_groups(sort: str = "percent_desc") -> list[UserGroup]:
    """Build the same user-group cards from real churn rates in the Netflix dataset."""
    df = netflix_df()
    segments = [
        ("low-watch", "Low Watch Time (<5 h/month)", df["watch_hours"] < 5, "bar-red"),
        ("inactive", "Inactive 30+ Days", df["last_login_days"] >= 30, "bar-blue"),
        ("basic-plan", "Basic Plan Subscribers", df["subscription_type"] == "Basic", "bar-amber"),
        ("gift-card", "Gift Card Payers", df["payment_method"] == "Gift Card", "bar-purple"),
        ("silent-churn", "Silent Churn (low watch, recent login)",
         (df["watch_hours"] < 5) & (df["last_login_days"] <= 14), "bar-green"),
        ("premium-plan", "Premium Plan Subscribers", df["subscription_type"] == "Premium", "bar-green"),
    ]
    groups: list[UserGroup] = []
    for index, (key, label, mask, bar_class) in enumerate(segments):
        subset = df[mask]
        churn_rate = float(subset["churned"].mean() * 100)
        profile = CustomerProfile(
            id=key,
            topic=label,
            region="all",
            pillars=_netflix_pillars(subset),
        )
        groups.append(
            UserGroup(
                **decide(profile).model_dump(),
                pct_label=f"{churn_rate:.1f}% churn",
                pct_value=round(churn_rate),
                bar_class=bar_class,
                region_rank=index + 1,
                summary=(
                    f"{len(subset):,} subscribers · {churn_rate:.1f}% churned · "
                    f"avg {subset['watch_hours'].mean():.1f}h watched/mo · "
                    f"last login {subset['last_login_days'].mean():.0f}d ago · "
                    f"${subset['monthly_fee'].mean():.2f}/mo"
                ),
            )
        )

    if sort == "region_asc":
        groups.sort(key=lambda g: g.region_rank)
    elif sort == "score_desc":
        groups.sort(key=lambda g: -g.score)
    else:
        groups.sort(key=lambda g: -g.pct_value)
    return groups


def list_groups(region: str = "all", sort: str = "percent_desc", source: str = "case-study") -> list[UserGroup]:
    if source == "netflix":
        return netflix_groups(sort=sort)
    if source == "asia":
        return asia_groups(sort=sort)

    groups: list[UserGroup] = []
    for seed in GROUP_SEEDS:
        if region != "all" and seed["region"] != region:
            continue
        decision = decide(_profile_from_seed(seed))
        groups.append(
            UserGroup(
                **decision.model_dump(),
                pct_label=seed["pct_label"],
                pct_value=seed["pct_value"],
                bar_class=seed["bar_class"],
                region_rank=seed["region_rank"],
                summary=seed["summary"],
            )
        )

    if not groups:
        groups = [
            UserGroup(
                **decide(_profile_from_seed(seed)).model_dump(),
                pct_label=seed["pct_label"],
                pct_value=seed["pct_value"],
                bar_class=seed["bar_class"],
                region_rank=seed["region_rank"],
                summary=seed["summary"],
            )
            for seed in GROUP_SEEDS
        ]

    if sort == "region_asc":
        groups.sort(key=lambda g: (g.region_rank, -g.pct_value))
    elif sort == "score_desc":
        groups.sort(key=lambda g: -g.score)
    else:
        groups.sort(key=lambda g: -g.pct_value)
    return groups


def get_group(group_id: str, source: str = "case-study") -> UserGroup | None:
    for group in list_groups(source=source):
        if group.id == group_id:
            return group
    return None


def financials(monthly_churn: float = 2.0, avg_base_m: float = 313.31, arm: float = 12.02) -> dict[str, float]:
    """Shared sensitivity model: gross exits, MRR lost, ARR exposure, and 100bps ROI."""
    base = avg_base_m * 1_000_000
    monthly_exits = base * monthly_churn / 100
    mrr_lost = monthly_exits * arm
    return {
        "monthly_exits_m": round(monthly_exits / 1_000_000, 2),
        "mrr_lost_m": round(mrr_lost / 1_000_000, 1),
        "arr_exposure_m": round(mrr_lost * 12 / 1_000_000, 0),
        "annual_revenue_m": round(base * arm * 12 / 1_000_000, 1),
        "revenue_per_1pt_m": round(base * arm * 12 * 0.01 / 1_000_000, 1),
        "operating_profit_per_1pt_m": round(base * arm * 12 * 0.01 * 0.2949 / 1_000_000, 1),
    }


# ---------------------------------------------------------------------------
# Churn prediction model (trained on the Netflix subscriber dataset)
# ---------------------------------------------------------------------------

MODEL_PATH = DATA_DIR / "churn_model.joblib"
MODEL_INFO_PATH = DATA_DIR / "model_info.json"
SCORED_PATH = DATA_DIR / "scored_customers.csv"

PROBABILITY_NOTE = (
    "Probabilities come from a balanced modeling dataset (50.3% churn base rate), "
    "not Netflix's real ~2% churn. Use them to rank and compare subscribers — "
    "not as a real-world forecast."
)


@lru_cache(maxsize=1)
def churn_model():
    return joblib.load(MODEL_PATH)


@lru_cache(maxsize=1)
def model_info() -> dict:
    return json.loads(MODEL_INFO_PATH.read_text())


@lru_cache(maxsize=1)
def scored_df() -> pd.DataFrame:
    return pd.read_csv(SCORED_PATH)


def _risk_tier(probability: float) -> str:
    if probability >= 0.70:
        return "High"
    if probability >= 0.40:
        return "Medium"
    return "Low"


def _top_drivers(features: CustomerFeatures) -> list[dict]:
    """Rank the model's linear contributions for this subscriber."""
    model = churn_model()
    preprocessor = model.named_steps["prep"]
    classifier = model.named_steps["clf"]

    row = pd.DataFrame([features.model_dump()])[model_info()["features"]]
    transformed = preprocessor.transform(row)[0]
    names = preprocessor.get_feature_names_out()
    coefficients = classifier.coef_[0]
    contributions = sorted(
        zip(names, transformed * coefficients),
        key=lambda pair: -abs(pair[1]),
    )[:3]

    return [
        {
            "feature": str(name).replace("num__", "").replace("cat__", ""),
            "direction": "raises churn risk" if float(value) > 0 else "lowers churn risk",
            "weight": round(float(abs(value)), 3),
        }
        for name, value in contributions
    ]


def predict(features: CustomerFeatures, actual_churned: int | None = None) -> PredictionResult:
    model = churn_model()
    row = pd.DataFrame([features.model_dump()])[model_info()["features"]]
    probability = float(model.predict_proba(row)[0, 1])
    return PredictionResult(
        churn_probability=round(probability, 4),
        retention_probability=round(1 - probability, 4),
        will_churn=probability >= 0.5,
        risk_tier=_risk_tier(probability),
        top_drivers=_top_drivers(features),
        features=features.model_dump(),
        actual_churned=actual_churned,
        note=PROBABILITY_NOTE,
    )


def predict_customer(customer_id: str) -> PredictionResult | None:
    rows = scored_df()
    match = rows[rows["customer_id"] == customer_id]
    if match.empty:
        return None
    row = match.iloc[0]
    info = model_info()
    numeric = set(info["numeric_features"])
    values = {}
    for key in info["features"]:
        value = row[key]
        if key in {"number_of_profiles", "age"}:
            values[key] = int(value)
        elif key in numeric:
            values[key] = float(value)
        else:
            values[key] = str(value)
    return predict(CustomerFeatures(**values), actual_churned=int(row["churned"]))


def sample_predictions(limit: int = 8) -> list[dict]:
    rows = scored_df().sort_values("churn_probability", ascending=False).head(limit)
    return [
        {
            "customer_id": row.customer_id,
            "churn_probability": round(float(row.churn_probability), 4),
            "retention_probability": round(float(row.retention_probability), 4),
            "risk_tier": _risk_tier(float(row.churn_probability)),
            "actual_churned": int(row.churned),
        }
        for row in rows.itertuples()
    ]


def prediction_summary() -> dict:
    rows = scored_df()
    probabilities = rows["churn_probability"]
    return {
        "customers_scored": len(rows),
        "high_risk": int((probabilities >= 0.70).sum()),
        "medium_risk": int(((probabilities >= 0.40) & (probabilities < 0.70)).sum()),
        "low_risk": int((probabilities < 0.40).sum()),
        "average_churn_probability": round(float(probabilities.mean()), 4),
        "metrics": model_info()["metrics"],
        "note": PROBABILITY_NOTE,
    }


# ---------------------------------------------------------------------------
# Asia-Pacific Netflix model (10,000 accounts, 2.78% observed cancellation)
# ---------------------------------------------------------------------------

ASIA_MODEL_PATH = DATA_DIR / "asia_churn_model.joblib"
ASIA_INFO_PATH = DATA_DIR / "asia_model_info.json"
ASIA_SCORED_PATH = DATA_DIR / "asia_scored.csv"
ASIA_RAW_CSV = DATA_DIR / "netflix_asia_raw_verified_synthetic.csv"
ASIA_MEMBERSHIPS = 57_330_000  # FY2024 10-K ending APAC memberships
CURRENCY_TO_USD = {
    "INR": 88.0, "KRW": 1380.0, "JPY": 150.0, "THB": 34.0, "PHP": 57.0,
    "TWD": 30.0, "MYR": 4.4, "SGD": 1.3, "HKD": 7.8, "BDT": 122.0,
    "IDR": 16000.0, "USD": 1.0,
}
CURRENCY_SYMBOLS = {
    "INR": "₹", "JPY": "¥", "KRW": "₩", "THB": "฿", "PHP": "₱",
    "TWD": "NT$", "MYR": "RM", "SGD": "S$", "HKD": "HK$", "BDT": "৳",
    "IDR": "Rp", "USD": "$",
}

ASIA_NOTE = (
    "Trained on 10,000 synthetic-but-verified Asia-Pacific Netflix accounts with a "
    "2.78% cancellation base rate. Separation is near-perfect on held-out data, "
    "which is expected for synthetic data — treat this as a pipeline demo, not a "
    "validated real-world forecast."
)


@lru_cache(maxsize=1)
def asia_model():
    return joblib.load(ASIA_MODEL_PATH)


@lru_cache(maxsize=1)
def asia_info() -> dict:
    return json.loads(ASIA_INFO_PATH.read_text())


@lru_cache(maxsize=1)
def asia_scored() -> pd.DataFrame:
    return pd.read_csv(ASIA_SCORED_PATH)


@lru_cache(maxsize=1)
def asia_raw() -> pd.DataFrame:
    return pd.read_csv(ASIA_RAW_CSV)


def _asia_tier(probability: float) -> str:
    if probability >= 0.50:
        return "High"
    if probability >= 0.10:
        return "Elevated"
    if probability >= 0.02:
        return "Watch"
    return "Low"


def _asia_drivers() -> list[dict]:
    model = asia_model()
    names = model.named_steps["prep"].get_feature_names_out()
    importances = model.named_steps["clf"].feature_importances_
    return [
        {
            "feature": str(name).replace("num__", "").replace("cat__", ""),
            "direction": "strongest model signal",
            "weight": round(float(value), 4),
        }
        for name, value in sorted(zip(names, importances), key=lambda x: -x[1])[:5]
    ]


def asia_predict(features: AsiaFeatures, actual_churned: int | None = None) -> PredictionResult:
    model = asia_model()
    row = pd.DataFrame([features.model_dump()])[asia_info()["features"]]
    probability = float(model.predict_proba(row)[0, 1])
    return PredictionResult(
        churn_probability=round(probability, 4),
        retention_probability=round(1 - probability, 4),
        will_churn=probability >= 0.10,
        risk_tier=_asia_tier(probability),
        top_drivers=_asia_drivers(),
        features=features.model_dump(),
        actual_churned=actual_churned,
        note=ASIA_NOTE,
    )


def asia_predict_account(account_id: str) -> PredictionResult | None:
    rows = asia_scored()
    match = rows[rows["Account ID"] == account_id]
    if match.empty:
        return None
    row = match.iloc[0]
    info = asia_info()
    values = {}
    for key in info["features"]:
        value = row[key]
        if pd.isna(value):
            values[key] = "None" if key in info["categorical_features"] else 0.0
        elif key in info["categorical_features"]:
            values[key] = str(value)
        else:
            values[key] = float(value)
    return asia_predict(AsiaFeatures(**values), actual_churned=int(row["actual_churned"]))


def asia_sample(limit: int = 8) -> list[dict]:
    rows = asia_scored().sort_values("churn_probability", ascending=False).head(limit)
    return [
        {
            "customer_id": row["Account ID"],
            "churn_probability": round(float(row["churn_probability"]), 4),
            "retention_probability": round(float(row["retention_probability"]), 4),
            "risk_tier": _asia_tier(float(row["churn_probability"])),
            "actual_churned": int(row["actual_churned"]),
        }
        for _, row in rows.iterrows()
    ]


def asia_summary() -> dict:
    info = asia_info()
    probabilities = asia_scored()["churn_probability"]
    raw = asia_raw()
    usd_monthly = raw["Monthly Price"] / raw["Currency"].map(CURRENCY_TO_USD)
    annual_usd = float(usd_monthly.sum()) * 12
    scale = ASIA_MEMBERSHIPS / len(raw)
    scaled_annual = annual_usd * scale
    return {
        "accounts_scored": len(probabilities),
        "high_risk": int((probabilities >= 0.50).sum()),
        "elevated_risk": int(((probabilities >= 0.10) & (probabilities < 0.50)).sum()),
        "low_risk": int((probabilities < 0.10).sum()),
        "annual_revenue_m": round(scaled_annual / 1_000_000, 1),
        "arr_risk_low_m": round(scaled_annual * 0.02 / 1_000_000, 1),
        "arr_risk_high_m": round(scaled_annual * 0.035 / 1_000_000, 1),
        "exits_low_m": round(ASIA_MEMBERSHIPS * 0.02 / 1_000_000, 2),
        "exits_high_m": round(ASIA_MEMBERSHIPS * 0.035 / 1_000_000, 2),
        "revenue_1pt_m": round(scaled_annual * 0.01 / 1_000_000, 1),
        "profit_1pt_m": round(scaled_annual * 0.01 * 0.2949 / 1_000_000, 1),
        "subscriber_years_1pt_m": round(ASIA_MEMBERSHIPS * 0.01 / 1_000_000, 2),
        "scale_note": "Revenue scaled from 10,000 sample accounts to 57.33M FY2024 APAC memberships using assumed FX rates.",
        "region_prices": {
            str(country): f"{CURRENCY_SYMBOLS.get(str(group['Currency'].mode().iloc[0]), '')}{group['Monthly Price'].median():,.0f}/mo"
            for country, group in raw.groupby("Country")
        },
        "metrics": info["metrics"],
        "note": ASIA_NOTE,
    }


def asia_groups(sort: str = "percent_desc") -> list[UserGroup]:
    """Overview user groups built from the 10,000-account APAC dataset."""
    df = asia_scored()
    segments = [
        ("inactive", "Seasonal / Single-Show Users", df["days_since_last_watch"] >= 14, "bar-purple"),
        ("watch-drop", "Slow Discovery / Low Watch Time",
         df["watch_minutes_last_30_days"] < df["watch_minutes_previous_30_days"] * 0.5, "bar-blue"),
        ("failed-payment", "Billing / Payment Failure (Not True Churn)",
         df["last_payment_status"].eq("Failed"), "bar-amber"),
        ("payment-failures", "Repeat Payment Failures (90d)", df["payment_failures_90d"] >= 1, "bar-red"),
        ("repeat-cancel", "Repeat Cancelers / Discount Abuse", df["previous_cancellations"] >= 1, "bar-green"),
        ("mobile-plan", "Price-Sensitive (Mobile Plan)", df["subscription_plan"].eq("Mobile"), "bar-green"),
    ]
    pct_labels = {
        "inactive": "cancel after 14d idle",
        "watch-drop": "cut watch time by half",
        "failed-payment": "of exits are card fails",
        "payment-failures": "had payment failures",
        "repeat-cancel": "canceled before",
        "mobile-plan": "on the $8.99-style plan",
    }
    plan_price = {"Mobile": 8, "Basic": 10, "Standard": 15, "Standard with ads": 12, "Premium": 20}
    raw = asia_raw()
    groups: list[UserGroup] = []
    for index, (key, label, mask, bar_class) in enumerate(segments):
        subset = df[mask]
        churn = float(subset["actual_churned"].mean() * 100)
        days = float(subset["days_since_last_watch"].mean())
        watch = float(subset["watch_minutes_last_30_days"].mean())
        plan = str(subset["subscription_plan"].mode().iloc[0])
        country = str(raw.loc[mask, "Country"].mode().iloc[0])
        profile = CustomerProfile(
            id=key,
            topic=label,
            region=country,
            pillars={
                "intent": min(15, round(churn / 3)),
                "engage": min(35, round(days / 2 + max(0.0, 800 - watch) / 100)),
                "comp": min(25, round((subset["payment_method"].eq("Partner Carrier Billing").mean()
                                      + subset["subscription_plan"].eq("Mobile").mean()) * 15)),
                "price": plan_price.get(plan, 12),
            },
            payment_failed=bool(subset["last_payment_status"].eq("Failed").mean() > 0.5),
            repeat_canceler=bool((subset["previous_cancellations"] >= 3).mean() > 0.5),
        )
        groups.append(
            UserGroup(
                **decide(profile).model_dump(),
                pct_label=f"{churn:.1f}% {pct_labels[key]}",
                pct_value=round(churn),
                bar_class=bar_class,
                region_rank=index + 1,
                summary=(
                    f"{len(subset):,} accounts · {churn:.1f}% canceled · "
                    f"last watch {days:.0f}d ago · {watch:.0f} min/mo · {plan} plan"
                ),
            )
        )
    groups.sort(key=lambda g: -g.pct_value)
    return groups
