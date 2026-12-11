from pydantic import BaseModel, Field


class Pillars(BaseModel):
    intent: int = Field(ge=0, le=15, description="Cancel signal, max 15")
    engage: int = Field(ge=0, le=35, description="Watch drop & plan value, max 35")
    comp: int = Field(ge=0, le=25, description="Rival prices & shows, max 25")
    price: int = Field(ge=0, le=25, description="Price sensitivity, max 25")


class CustomerProfile(BaseModel):
    id: str = "custom"
    topic: str = "Custom Customer"
    region: str = "all"
    pillars: Pillars
    payment_failed: bool = False
    repeat_canceler: bool = False
    tenure_months: int = Field(default=12, ge=0)


class Decision(BaseModel):
    id: str
    topic: str
    region: str
    score: int
    gate1: str
    gate2: str
    blocked: str | None
    badge_label: str
    badge_class: str
    cost_label: str
    action_title: str
    action_desc: str
    simulate_result: str
    honest_terms: str
    pillars: Pillars


class UserGroup(Decision):
    pct_label: str
    pct_value: int
    bar_class: str
    region_rank: int
    summary: str


class GroupQuery(BaseModel):
    region: str = "all"
    sort: str = "percent_desc"


class CustomerFeatures(BaseModel):
    """Behavioral and plan features used by the churn model."""

    watch_hours: float = Field(default=11.6, ge=0, le=300)
    last_login_days: float = Field(default=30, ge=0, le=365)
    monthly_fee: float = Field(default=13.99, ge=0, le=100)
    number_of_profiles: int = Field(default=3, ge=1, le=20)
    avg_watch_time_per_day: float = Field(default=1.0, ge=0, le=24)
    age: int = Field(default=45, ge=18, le=100)
    subscription_type: str = "Standard"
    payment_method: str = "Credit Card"
    device: str = "TV"
    region: str = "Europe"
    favorite_genre: str = "Drama"
    gender: str = "Female"


class AsiaFeatures(BaseModel):
    """Pre-churn fields from the Netflix Asia-Pacific subscriber dataset."""

    tenure_days: float = 694
    plan_age_days: float = 617
    days_since_last_payment: float = 18
    days_since_last_device: float = 1
    days_since_last_watch: float = 1
    monthly_price: float = 499
    previous_cancellations: float = 0
    payment_failures_90d: float = 0
    extra_member_slots: float = 0
    number_of_profiles: float = 2
    signed_in_devices_last_90_days: float = 2
    watch_minutes_last_30_days: float = 775
    watch_minutes_previous_30_days: float = 808
    viewing_sessions_last_30_days: float = 14
    titles_watched_last_30_days: float = 6
    ratings_given_last_30_days: float = 3
    auto_renewal_enabled: int = 1
    primary_email_verified: int = 1
    recovery_phone_added: int = 1
    has_kids_profile: int = 0
    uses_smart_tv: int = 0
    autoplay_next_episode: int = 1
    sub_region: str = "East Asia"
    country: str = "India"
    subscription_plan: str = "Standard"
    billing_channel: str = "Direct Netflix Billing"
    billing_partner: str = "None (Direct Billing)"
    payment_method: str = "Credit or Debit Card"
    payment_app_or_card_type: str = "Visa / Mastercard / American Express"
    last_payment_status: str = "Paid"
    last_payment_failure_reason: str = "Bank Declined"
    most_used_device: str = "Smartphone"
    top_genre_watched: str = "Korean Drama"
    primary_language: str = "Japanese"


class PredictionResult(BaseModel):
    churn_probability: float
    retention_probability: float
    will_churn: bool
    risk_tier: str
    top_drivers: list[dict]
    features: dict
    actual_churned: int | None = None
    note: str
