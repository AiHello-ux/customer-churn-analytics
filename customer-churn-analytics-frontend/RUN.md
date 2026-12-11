# KeepLoop — full-stack package

The React template is wired to a FastAPI backend. **Every metric in the UI is computed by the backend** from the 10,000-row Netflix Asia-Pacific dataset (or an uploaded CSV). The old HTML prototype is not included.

## Run it

Requires Python 3.11+ (tested on 3.14).

```bash
cd KeepLoop
python3 -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install -r backend/requirements.txt
uvicorn backend.main:app --host 0.0.0.0 --port 8000
```

Open **http://localhost:8000**.

No Node/npm needed to run — the built React app is already in `keeploop-frontend/dist/`.

## To edit the frontend

```bash
cd keeploop-frontend
npm install --legacy-peer-deps      # required: upstream peer-dependency conflict
npm run build                       # rebuilds dist/ (FastAPI serves dist/)
```

The API client is `src/shared/api.ts`. UI components are unchanged from the template; the local `useMemo` engine calls were replaced with API calls.

## Tests

```bash
python3 -m pytest backend/test_keeploop.py -q
```

8 tests port from the template's `scoringEngine.test.ts` and check audit counts, rule order, discount sizing, live impact, charts, country handling and modal text.

## What the backend does

`backend/keeploop.py` ports `scoringEngine.ts` exactly, then adds the discount recommendation layer:

1. Gates: failed payment → UPI retry; tenure ≤3 mo or ≥3 prior cancels → 30-day pause; partner-billed / canceled → excluded
2. ML persuadability band: predicted churn probability 0.05–0.70
3. `DiscountPriority` 0–100; tiered sizing: 15% (≥75), 10% (65–74), free tier step-down (40–64), no cash offer (<40 or outside band)

Endpoints: `/api/keeploop/cohorts`, `evaluate`, `impact`, `charts`, `modal`, `economics`, `upload`.

## Data

- `backend/data/netflix_asia_raw_verified_synthetic.csv` — 10,000 APAC accounts (server-side default)
- `backend/data/asia_churn_model.joblib` — random-forest churn model used by the discount layer
- `calibrated_india_apac_churn.csv` — extra India/APAC dataset from the earlier pitch work

Both sample datasets are synthetic/calibrated — label figures as modeled, not audited Netflix results.
