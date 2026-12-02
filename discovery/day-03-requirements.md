# Day 3 — Smallest Useful Test & Customer Requirements

- **Phase:** Discover (Day 3 — Wed, 02 Dec 2026)
- **Milestone:** Problem & customer requirements identified
- **Evidence Type:** Published 2026 streaming churn benchmarks + real churn dataset baseline (rapid Day 3 test prior to live user validation)

---

## 1. Core Assumption Tested
Subscribers with higher price sensitivity, short tenure, or rotating/seasonal viewing habits face distinct churn risks—so retention incentives should be targeted to those specific signals and backed by transparent terms rather than applied as one-size-fits-all offers.

---

## 2. Real Data & Benchmark Sources
- **IBM Telco Customer Churn Dataset (7,043 rows, 21 columns on Kaggle / IBM Sample Data Sets):** Real customer churn dataset containing `tenure`, `Contract`, `MonthlyCharges`, `TotalCharges`, `PaymentMethod`, `StreamingTV`, `StreamingMovies`, and `Churn`—useful as a concrete schema/baseline for testing tenure, pricing, and streaming add-on behavior (`https://www.kaggle.com/datasets/blastchar/telco-customer-churn`). *(Note: Telecom/bundle dataset used as a real-world churn proxy because proprietary SVOD watch logs are not public.)*
- **Deloitte 2026 Digital Media Trends / Streaming Portfolio Research:** Tracks SVOD cancellation rates, return/resubscription rates, price-hike sensitivity, and ad-supported/bundle behavior (`https://www.deloitte.com/us/en/insights/industry/technology/digital-media-trends-consumption-habits-survey/digital-media-monitor-dashboard.html` and `https://www.deloitte.com/us/en/about/press-room/deloitte-survey-digital-media-trends-consumption-habits.html`).
- **Antenna Subscription Benchmarks (via 2026 Streaming Media / Antenna State of Subscriptions):** Tracks weighted-average Premium SVOD churn and specialty/sports SVOD churn rates (`https://www.antenna.live/insights/antenna-q325-state-of-subscriptions-report-specialty-svod`).

---

## 3. Published Churn Benchmarks & Requirement Mapping

| Benchmark / Data Signal | Real Metric / Finding | Source | Retention Implication & Requirement |
| :--- | :--- | :--- | :--- |
| **Price-Hike Sensitivity** | **61%** of consumers say they would cancel their favorite service if monthly prices increased by **$5** | Deloitte (2026) | Offer lower-cost / ad-supported tier alternatives or transparent short-term incentives instead of forcing a full-price jump |
| **6-Month Churn & Resubscription ("Churn & Return")** | **41%** canceled an SVOD in the last 6 months; **22%** of churners returned to the same service (rising to **27%** in 6-month win-back tracking) | Deloitte (2026) | Users often leave temporarily and come back—support low-friction pauses/win-backs with clear terms rather than locking users in |
| **Gen Z Churn Cohort** | **57%** of Gen Zs canceled an SVOD service in the last six months (highest among tracked cohorts) | Deloitte Digital Media Monitor (Fall 2026) | Design flexible, non-punitive pause/plan options that fit short-attention, multi-app viewing habits |
| **Weighted-Average Premium SVOD Churn** | **4.6%** weighted-average churn across major Premium SVOD services | Antenna / 2026 Streaming Read | Keep retention triggers targeted to high-risk segments so broad discounts don't erode margin across steady subscribers |
| **Specialty / Sports SVOD Churn** | Specialty SVOD churn around **6.6%**; Sports SVOD churn at **5.1%** (fluctuating seasonally with live events) | Antenna | Align retention prompts with content/season cycles rather than treating every subscriber identically |
| **Tenure, Contract & Streaming Add-Ons** | Dataset (`n = 7,043`) tracks `tenure`, `Contract`, `MonthlyCharges`, `StreamingTV`, `StreamingMovies`, and `Churn` | IBM / Kaggle Telco Churn | Use tenure, plan price/type, and streaming service flags as baseline features in the MVP churn/incentive model |

---

## 4. Identified Problem & Customer Requirements (For Day 4 Design)

1. **Signal-Driven Offer Selection:** Match retention actions (e.g., plan downgrade/ad-tier option, pause/win-back path, or loyalty perk) to user risk signals and churn drivers rather than showing a generic offer to every user.
2. **Transparent Terms & Zero Dark Patterns:** State exact pricing, billing/pause dates, and renewal behavior upfront, and keep cancellation accessible without manipulative loops.
3. **Win-Back & Pause Readiness:** Account for users who cancel and return (~22%–27% within 6 months) by preserving preferences/watchlists cleanly when they step away.
4. **Margin & Eligibility Guardrails:** Enforce clear eligibility and cooldown rules (informed by tenure and plan tier) so incentives retain at-risk users without giving away unnecessary discounts.
5. **Next Step (Day 4 — Product Design Initiated):** Translate these four requirements into the MVP decision/scoring rules and screen flow.