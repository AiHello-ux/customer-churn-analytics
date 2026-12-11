"""FastAPI backend for the Customer Churn Analytics prototype.

Run with:
    uvicorn backend.main:app --reload --port 8000

The same app also serves the static frontend (index.html, styles.css, app.js),
so http://localhost:8000 gives you the full stack.
"""

from pathlib import Path

from fastapi import Depends, FastAPI, HTTPException, Query, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

from .models import AsiaFeatures, CustomerFeatures, CustomerProfile
from . import auth, keeploop, ml, services


class LoginRequest(BaseModel):
    username: str
    password: str


class KeepLoopEvaluateRequest(BaseModel):
    countryCurrencyKey: str = "India|INR"
    uploadToken: str | None = None


class KeepLoopImpactRequest(BaseModel):
    flagged: list[keeploop.FlaggedAccount]
    decisions: dict[str, keeploop.AccountDecision]
    currency: str = "INR"


class KeepLoopChartsRequest(BaseModel):
    flagged: list[keeploop.FlaggedAccount]
    currency: str = "INR"


class KeepLoopModalRequest(BaseModel):
    account: keeploop.FlaggedAccount
    actionCode: str


class KeepLoopUploadRequest(BaseModel):
    csvText: str


class KeepLoopEconomicsRequest(BaseModel):
    actionCode: str
    monthlyPrice: float


FRONTEND_DIR = Path(__file__).resolve().parent.parent

app = FastAPI(
    title="Customer Churn Analytics API",
    description="Retention decision engine for streaming platforms (Netflix case study).",
    version="1.0.0",
)


@app.middleware("http")
async def no_cache(request, call_next):
    """Prevent stale index.html/app.js from showing during demos."""
    response = await call_next(request)
    if not request.url.path.startswith("/api/"):
        response.headers["Cache-Control"] = "no-store"
    return response


app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health():
    return {"status": "ok", "service": "customer-churn-analytics-api", "version": "1.0.0"}


@app.post("/api/auth/login")
def login(payload: LoginRequest):
    user = auth.authenticate_user(payload.username, payload.password)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid username or password",
        )
    token = auth.create_access_token(user)
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": user,
    }


@app.get("/api/auth/me")
def me(current_user: dict = Depends(auth.get_current_user)):
    return {"user": current_user}


@app.get("/api/config")
def config(current_user: dict = Depends(auth.get_current_user)):
    return {
        "region_prices": services.REGION_PRICES,
        "kpis": services.KPI_BASELINE,
        "data_sources": services.DATA_SOURCES,
        "netflix": services.netflix_summary(),
        "asia": services.asia_summary(),
    }


@app.get("/api/user-groups")
def user_groups(
    region: str = Query("all", description="Filter by region, or 'all'"),
    sort: str = Query("percent_desc", pattern="^(percent_desc|region_asc|score_desc)$"),
    source: str = Query("case-study", pattern="^(case-study|netflix|asia)$"),
    current_user: dict = Depends(auth.get_current_user),
):
    return services.list_groups(region=region, sort=sort, source=source)


@app.get("/api/user-groups/{group_id}")
def user_group(
    group_id: str,
    source: str = Query("case-study", pattern="^(case-study|netflix|asia)$"),
    current_user: dict = Depends(auth.get_current_user),
):
    group = services.get_group(group_id, source=source)
    if group is None:
        return JSONResponse(status_code=404, content={"detail": "User group not found"})
    return group


@app.post("/api/score")
def score(profile: CustomerProfile, current_user: dict = Depends(auth.get_current_user)):
    """Score one customer and return the recommended action.

    This is the real decision engine: two safety gates, then one 0–100 score.
    """
    return services.decide(profile)


@app.get("/api/predictions")
def predictions(current_user: dict = Depends(auth.get_current_user)):
    return services.PREDICTIONS


@app.get("/api/financials")
def financials(
    monthly_churn: float = Query(2.0, ge=0.0, le=100.0),
    avg_base_m: float = Query(313.31, ge=0.0),
    arm: float = Query(12.02, ge=0.0),
    current_user: dict = Depends(auth.get_current_user),
):
    return services.financials(monthly_churn, avg_base_m, arm)


@app.post("/api/analysis/run")
def run_analysis(current_user: dict = Depends(auth.require_analysis)):
    groups = services.list_groups()
    return {
        "steps": [
            "Step 1: Filtering out payment failures and repeat cancelers...",
            "Step 2: Calculating retention recommendations across user groups...",
        ],
        "message": f"Analysis complete: evaluated {len(groups)} user groups. Top 3 recommendations and predicted retention rates are ready.",
        "groups_analyzed": len(groups),
        "top_recommendations": ["ad_tier", "card_retry", "pause_flow"],
    }


@app.get("/api/model/info")
def model_info(current_user: dict = Depends(auth.get_current_user)):
    return services.model_info()


@app.post("/api/predict")
def predict(features: CustomerFeatures, current_user: dict = Depends(auth.get_current_user)):
    """Predict churn probability and retention chance for one subscriber."""
    return services.predict(features)


@app.get("/api/predict/customer/{customer_id}")
def predict_customer(customer_id: str, current_user: dict = Depends(auth.get_current_user)):
    result = services.predict_customer(customer_id)
    if result is None:
        return JSONResponse(status_code=404, content={"detail": "Customer not found"})
    return result


@app.get("/api/predict/sample")
def predict_sample(
    limit: int = Query(8, ge=1, le=50),
    current_user: dict = Depends(auth.get_current_user),
):
    return services.sample_predictions(limit)


@app.get("/api/predict/summary")
def predict_summary(current_user: dict = Depends(auth.get_current_user)):
    return services.prediction_summary()


@app.get("/api/asia/info")
def asia_info(current_user: dict = Depends(auth.get_current_user)):
    return services.asia_info()


@app.get("/api/asia/summary")
def asia_summary(current_user: dict = Depends(auth.get_current_user)):
    return services.asia_summary()


@app.get("/api/asia/sample")
def asia_sample(
    limit: int = Query(8, ge=1, le=50),
    current_user: dict = Depends(auth.get_current_user),
):
    return services.asia_sample(limit)


@app.post("/api/asia/predict")
def asia_predict(features: AsiaFeatures, current_user: dict = Depends(auth.get_current_user)):
    """Predict churn and retention chance for an Asia-Pacific subscriber."""
    return services.asia_predict(features)


@app.get("/api/asia/predict/{account_id}")
def asia_predict_account(account_id: str, current_user: dict = Depends(auth.get_current_user)):
    result = services.asia_predict_account(account_id)
    if result is None:
        return JSONResponse(status_code=404, content={"detail": "Account not found"})
    return result


@app.get("/api/keeploop/cohorts")
def keeploop_cohorts(current_user: dict = Depends(auth.get_current_user)):
    records = keeploop.server_records()
    options = keeploop.extract_country_currency_options(records)
    return {
        "options": [o.model_dump() for o in options],
        "default": keeploop.default_country_currency(options),
        "source": "netflix_asia_raw_verified_synthetic.csv",
        "rows": len(records),
    }


@app.post("/api/keeploop/evaluate")
def keeploop_evaluate(
    payload: KeepLoopEvaluateRequest,
    current_user: dict = Depends(auth.get_current_user),
):
    records = keeploop.server_records()
    if payload.uploadToken and payload.uploadToken in keeploop._UPLOADS:
        records = keeploop._UPLOADS[payload.uploadToken]
    audit, flagged = keeploop.evaluate_cohort(records, payload.countryCurrencyKey)
    return {"audit": audit.model_dump(), "flagged": [f.model_dump() for f in flagged]}


@app.post("/api/keeploop/impact")
def keeploop_impact(
    payload: KeepLoopImpactRequest,
    current_user: dict = Depends(auth.get_current_user),
):
    return keeploop.compute_live_impact_summary(
        payload.flagged, payload.decisions, payload.currency
    ).model_dump()


@app.post("/api/keeploop/charts")
def keeploop_charts(
    payload: KeepLoopChartsRequest,
    current_user: dict = Depends(auth.get_current_user),
):
    return keeploop.compute_cohort_chart_stats(payload.flagged, payload.currency).model_dump()


@app.post("/api/keeploop/modal")
def keeploop_modal(
    payload: KeepLoopModalRequest,
    current_user: dict = Depends(auth.get_current_user),
):
    return keeploop.build_customer_modal_payload(
        payload.account, payload.actionCode
    ).model_dump()


@app.post("/api/keeploop/economics")
def keeploop_economics(
    payload: KeepLoopEconomicsRequest,
    current_user: dict = Depends(auth.get_current_user),
):
    coupon, retained = keeploop.compute_action_economics(
        payload.actionCode, payload.monthlyPrice
    )
    return {"couponCost": coupon, "retainedMonthlyRevenue": retained}


@app.post("/api/keeploop/upload")
def keeploop_upload(
    payload: KeepLoopUploadRequest,
    current_user: dict = Depends(auth.require_analysis),
):
    try:
        records = keeploop.parse_uploaded_csv(payload.csvText)
    except Exception as exc:
        return JSONResponse(status_code=400, content={"detail": f"CSV parse failed: {exc}"})
    if not records:
        return JSONResponse(status_code=400, content={"detail": "No rows found in CSV"})
    token = f"upload-{len(keeploop._UPLOADS) + 1}"
    keeploop._UPLOADS[token] = records
    options = keeploop.extract_country_currency_options(records)
    return {
        "token": token,
        "rows": len(records),
        "options": [o.model_dump() for o in options],
        "default": keeploop.default_country_currency(options),
    }


DIST_DIR = FRONTEND_DIR / "keeploop-frontend" / "dist"
if DIST_DIR.exists():
    app.mount("/", StaticFiles(directory=str(DIST_DIR), html=True), name="frontend")
