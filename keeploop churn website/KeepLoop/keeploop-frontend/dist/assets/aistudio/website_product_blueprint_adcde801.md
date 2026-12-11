# WEBSITE_PRODUCT_BLUEPRINT.md — KeepLoop (B2B OTT Subscriber Retention & Recommendation Platform)

**Document Version:** 1.0 (Implementation-Ready Blueprint)  
**Date:** December 9, 2026  
**Product Name:** **KeepLoop** *(formerly prototyped as `RetentionOS India`)*  
**Target Milestone:** End of Week 2 Running Prototype (**Friday, December 11, 2026**)  
**Intended Audience:** AI Development Agent & Engineering Team (`Shafi`, `Naman`, `Melvin`, `Sarang`)

---

## 1. Executive Summary

**KeepLoop** is a B2B SaaS subscriber retention and offer-recommendation web platform built for Growth, Product Monetization, and Payments teams at Indian and Asia-Pacific (APAC) OTT streaming services (anchored on the Netflix India & APAC case study).

Streaming platforms currently rely on blanket coupons or static cancellation flows, yet **giving discounts is not the only way to retain customers**. Across India's **148.2M active paid OTT subscriptions** and Netflix India's **₹3,769 Cr** FY25 revenue base (**₹85 Cr** net profit), subscribers exit for distinct, often overlapping reasons: (1) involuntary payment and RBI card e-mandate failures (`20%–30%+` card decline spikes vs. `<1%` technical failures on NPCI UPI AutoPay), (2) seasonal or finished-title exits inside months 1–3 after marquee releases or cricket tournaments, and (3) price pressure on `₹499 Standard` / `₹649 Premium` tiers against `₹149–₹299` rivals (`JioHotstar`, `Prime Video`, `SonyLIV`, `ZEE5`).

The KeepLoop website implements a 4-step operational workflow:
1. **Ingest** subscriber, billing, and viewing data (`netflix_asia_raw_user_data.csv`, 10,000 APAC rows × 44 columns).
2. **Analyze & Score** each account's churn probability (`0–100`) and tag all active exit drivers (supporting overlapping reasons).
3. **Recommend** the single best retention action per subscriber (UPI AutoPay recovery, 30-day pause, `₹199 Basic` / `₹149 Mobile` plan step-down, localized content release alert, or a capped `10%–20%` retention credit only when margin-positive) while keeping final approval and margin rules in the business's hands.
4. **Measure** fewer cancellations, avoided coupon waste, and net retained revenue (in INR Crores) in one dashboard.

This blueprint provides every product, data, UX, design-system, architecture, database, API, and testing specification required for an AI coding agent to build the complete KeepLoop web application without repeating product discovery.

---

## 2. Project Overview

### 2.1 Background & Sprint Evolution
- **Sprint Context:** BYOX 2026 Product Sprint (Atria University, Team 6: **Melvin Jacob**, **Sarang**, **Shafi**, **Naman Choudhary**; Mentor: **Diwakar Sharma**).
- **Evolution Recorded Across Project Files:**
  - **Phase 1 (Initial Discovery — `antigravity/`):** Built an early FastAPI + SQLite + LogisticRegression MVP on an external 5,000-row dataset (`netflix_customer_churn.csv`, now **permanently excluded and deleted** per mentor and user instruction).
  - **Phase 2 (India & APAC Pivot — `customer-churn-analytics/`):** Shifted to a ServiceNow-style B2B workflow model anchored exclusively on verified India & APAC primary filings (`RoC MCA India`, `Ormax Media 2025`, `RBI / NPCI`, `Razorpay`, `Media Partners Asia`, `StartupTalky`, `Deloitte India`), and built a React 18 + Vite storefront/workspace prototype (`frontend/`).
  - **Phase 3 (Dec 8–9 Mentor Reviews — `KeepLoop` & Raked APAC Data):**
    - Renamed product from `RetentionOS India` (mentor rejected unexplained `OS`) to **KeepLoop**.
    - Replaced uncalibrated sample data with a **raked 10,000-row APAC dataset** (`netflix_asia_raw_user_data.csv`) calibrated to realistic `2.50%` churn, `₹224.35` India blended ARPU, and `3.00%` payment failures.
    - Corrected problem framing per Dec 9 mentor review: drop unverified synthetic-only claims (such as *"only 3.2% need a discount"*) and center on the verified premise: **"Giving discounts is not the only way to retain customers."**
    - Locked **Friday, Dec 11, 2026** as the deadline for a working end-to-end prototype with the **Retention Offer Recommendation Engine** fully operational.

### 2.2 Scope Boundary
- **In Scope:** Public B2B product overview, lightweight demo workspace access, CSV/API data ingestion for the 44-column APAC schema, churn probability scoring, multi-label exit-driver detection, deterministic + ML-assisted retention offer recommendation engine, configurable Rules Studio, human-in-the-loop approval queue, End-Subscriber Preview Modal, and Executive ROI & Source Audit dashboard.
- **Out of Scope (MVP):** Consumer-facing video player/streaming UI, live payment gateway execution (Razorpay/NPCI production webhooks are Phase 3), multi-tenant enterprise SSO/billing, and raw PII storage.

---

## 3. Complete File Investigation

All uploaded archives, transcripts, codebases, decks, and datasets were inspected in full.

| Source Path / File | Type & Size | Contents & Role in Project | Status / Disposition for Build |
| :--- | :--- | :--- | :--- |
| `netflix_asia_raw_user_data.csv` | CSV (10,000 rows × 44 cols) | Raked APAC/India subscriber dataset (`70%` India, `2.50%` Canceled, `2.33%` On Hold, `3.00%` Failed payments, `₹224.35` India ARPU). | **PRIMARY ACTIVE DATASET** — must ship with the app and drive all live scoring, recommendations, and dashboard KPIs. |
| `Team Catch-up.txt` | Transcript (Dec 9, 2026, 17 min) | Mentor review with Diwakar Sharma, Melvin, Naman. Establishes **KeepLoop** name, rejects unbacked `3.2%` claim, establishes *"Giving discounts is not the only way to retain customers"*, confirms multi-reason overlap, defines 4-step pipeline, requires **Recommendation Engine** by Friday Dec 11, and requires quantified potential revenue. | **AUTHORITATIVE REQUIREMENTS** — supersedes earlier conflicting claims. |
| `WhatsApp Audio 2026-12-08 at 11.32.43 AM.txt` | Transcript (Dec 8, 2026) | Mentor guidance on `50/50` training oversampling vs. `2%–3%` applied synthetic data calibrated via **raking** against verified articles. | **AUTHORITATIVE MODELING SPEC** — governs ML training vs. inference calibration. |
| `WhatsApp Audio 2026-12-08 at 11.32.44 AM.txt` | Transcript (Dec 8, 2026) | Mentor critique of old `RetentionOS India` deck: rejected unexplained `OS`, demanded 4 investor pillars (Offering, Target Customer, Churn Size, Potential Revenue), required User Journeys and proof of built app. | **AUTHORITATIVE PRODUCT FRAMING** — shapes landing page & executive dashboard copy. |
| `KeepLoop-Pitch-Deck.html` | HTML (6 slides) | Latest KeepLoop pitch deck covering 5-word offering, problem & target customer, 3-step solution, 4-step B2B user journey, market size (`148.2M`, `₹3,769 Cr`, `+₹37.69 Cr/yr`), and team/status. | **MESSAGING REFERENCE** — align website copy and B2B journey labels with KeepLoop branding. |
| `README.md` | Markdown (143 lines) | Comprehensive dossier with 7 verified primary source groups (22 URLs), Lever 1 vs. Lever 2 INR math, 4 Mermaid journeys, Gate 1/2 + 0–100 score flowchart, and 3-phase release plan. | **PRIMARY CITATION & LOGIC SOURCE** — rebrand references from `RetentionOS India` to `KeepLoop`. |
| `customer-churn-analytics/discovery/day-03-requirements.md` & `day-04-requirements.md` & `discussion.md` | Markdown (38 / 71 / 36 lines) | Formal exclusion gate definitions, `15/35/25/25` scoring weights, Indian OTT competitor prices, and plain-language action mappings. | **BUSINESS RULES BASELINE** — extend with Partner-Package gate and 44-column CSV mapping. |
| `customer-churn-analytics/docs/superpowers/specs/` & `plans/` | Markdown (34 / 44 lines) | Earlier architectural spec & plan (`storefront` / `login` / `workspace`, React 18 + Vite + `lucide-react`, `node:test`). | **ARCHITECTURE REFERENCE** — note `SAAS_PLANS` was planned here but omitted from `retentionData.js`. |
| `customer-churn-analytics/frontend/` | React 18 + Vite (`App.jsx`, 7 components, `decisionEngine.js`, `retentionData.js`, `global.css`, `engine.test.mjs`) | Existing B2B prototype with `StorefrontPage`, `LoginPage`, `WorkspaceShell`, `SubscriberQueueTab`, `RulesStudioTab`, `RoiAndAuditTab`, `CustomerFlowModal`, and unit tests. | **REUSABLE FRONTEND FOUNDATION** — upgrade to KeepLoop branding, wire to 10,000-row CSV + backend API, add Recommendation Engine & approval workflow. |
| `antigravity/retention_mvp/` | FastAPI + SQLite (`main.py`, `db.py`, `policy.py`, `scoring.py`, `test_retention.py`) | Earlier Python backend with `/api/health`, `/api/decide`, `/api/decisions`, `/api/experiments`, `/api/simulation` and SQLite logging (`decision_logs`, `experiment_feedback`). | **REUSABLE BACKEND PATTERN** — refactor to ingest `netflix_asia_raw_user_data.csv` instead of the deleted legacy CSV. |
| `BYOX/i need only exact transcript.md` | Transcript (1,313 lines) | Earlier mentor session establishing ServiceNow B2B workflow positioning and plain-language actions. | **HISTORICAL CONTEXT** — core B2B rule preserved. |
| `BYOX/antigravity/netflix_churn_data/Netflix_Churn_Problem_Evidence_Analysis.xlsx`, `Netflix Churn Drivers and Economics.txt`, `Netflix Subscriber Churn_ Breakdown and Causes.pdf` | Excel (7 sheets), TXT (268 lines), PDF (4 pages) | Earlier US/global Netflix analysis & Play Store VoC. | **ARCHIVAL / SECONDARY** — do not mix US USD figures into India INR calculations. |
| `BYOX/pdfs/BYOX_2026_Product_Sprint_Day2 Slides for Students.pptx.pdf` | Image-only PDF (14 pages) | Sprint Day 2 slides (no extractable text). | **ARCHIVAL** — not required for website build. |
| `customer-churn-analytics/assets/gifs/` & `videos/` & `pitch-deck/` | 9 GIFs, 9 MP4s, 12 HyperFrames HTML compositions | Animated explainers created under old `RetentionOS` branding. | **OPTIONAL VISUAL REFERENCE** — do not embed old `RetentionOS` branded videos inside the `KeepLoop` app. |

---

## 4. Source and Reference Register

All external business metrics displayed in the website's Executive ROI & Source Audit module MUST trace strictly to these verified URLs from `README.md`, `discovery/`, and `retentionData.js`.

| Source ID | Source Organization | Verified URL(s) | Verified Facts & Figures | Scope & Caveats |
| :--- | :--- | :--- | :--- | :--- |
| **SRC-01** | **Netflix India RoC / MCA Filings** | [Indian Startup News FY25](https://indianstartupnews.com/news/american-ott-giant-netflixs-indian-arm-reports-63-rise-in-net-profit-to-rs-85-crore-in-fy25-10596959)<br>[StartupTalky FY24](https://startuptalky.com/news/netflix-india-revenue-profit-increase/)<br>[Economic Times FY24](https://economictimes.indiatimes.com/industry/media/entertainment/netflix-india-sees-double-digit-growth-in-revenue-profit-for-fy24/articleshow/114860216.cms?from=mdr) | FY25 operating revenue **₹3,769 Cr** (`+32% YoY` from `₹2,845.7 Cr`), total income **₹3,842 Cr**, net profit **₹85 Cr** (`+63% YoY` from `₹52.4 Cr`), average MRR **₹314.08 Cr/mo**. | Statutory Indian filings; Netflix does not disclose exact monthly churn %. |
| **SRC-02** | **Ormax Media India OTT 2025 & IBEF** | [Economic Times (Ormax)](https://economictimes.indiatimes.com/industry/media/entertainment/india-has-601-million-ott-users-and-148-million-active-paid-subscriptions-reveals-ormaxs-research-report/articleshow/123918016.cms?from=mdr)<br>[IBEF](https://www.ibef.org/news/india-has-601-million-over-the-top-ott-users-and-148-million-active-paid-subscriptions-reveals-ormax-s-research-report)<br>[Ormax PDF](https://www.ormaxmedia.com/insights/stories/download-file.php?type=pdf&key=the-ormax-ott-audience-report-2025) | **148.2M** active paid OTT subscriptions in India, **601.2M** digital video viewers, **129.2M** active Connected TV (CTV) users (`+85% YoY`). | India consumer audience panel. |
| **SRC-03** | **RBI e-Mandate & NPCI UPI AutoPay (Razorpay)** | [RBI Portal](https://rbi.org.in/)<br>[RBI Circular](https://www.rbi.org.in/Scripts/BS_CircularIndexDisplay.aspx?Id=12722)<br>[Razorpay UPI vs Card](https://razorpay.com/blog/upi-autopay-vs-card-e-mandates/)<br>[Razorpay UPI AutoPay](https://razorpay.com/upi-autopay/) | **₹15,000** AFA-free recurring limit, mandatory **24-hour** pre-debit notification, **20%–30%+** recurring card failure spikes under e-mandate rules vs. **<1%** technical failures on NPCI UPI AutoPay. | Indian recurring payment regulatory framework. |
| **SRC-04** | **India OTT Pricing (2025–2026)** | [Netflix India Plans](https://help.netflix.com/en/node/24926)<br>[JioHotstar (FoneArena)](https://www.fonearena.com/blog/446175/jiohotstar-jiocinema-disney-plus-hotstar-merger.html)<br>[Subspace](https://subspace.money/subscriptions) | Netflix India: **₹149 Mobile**, **₹199 Basic**, **₹499 Standard**, **₹649 Premium**. Rivals: JioHotstar (`₹149/3-mo`–`₹1,499/yr`), Prime Video (`₹299/mo`, `₹1,499/yr`), SonyLIV (`₹399/mo`), ZEE5 (`₹299/mo`). | Direct Indian consumer plan pricing. |
| **SRC-05** | **Deloitte India & StartupTalky Churn Studies** | [StartupTalky 3-Mo Churn](https://startuptalky.com/why-most-ott-subscribers-quit-before-the-3-month-mark/)<br>[Livemint / Deloitte](https://www.livemint.com/industry/media/indian-ott-market-to-touch-13-15-bn-in-10-years-deloitte-11645515343481.html) | High early subscriber churn inside **months 1–3** after marquee releases/cricket; high mobile price elasticity. | Qualitative & directional Indian SVOD benchmarks. |
| **SRC-06** | **Netflix Recommender (ACM TMIS) & Video QoE** | [ACM TMIS PDF](https://ailab-ua.github.io/courses/resources/netflix_recommender_system_tmis_2015.pdf)<br>[Fora Soft QoE](https://www.forasoft.com/learn/video-quality/articles-vqm/business-case-for-measuring-quality) | **60–90s** browse stall window, **75%–80%** recommendation-driven viewing, **>2s** startup delay (`+5.8%/sec` abandonment). | Behavioral & playback telemetry literature. |
| **SRC-07** | **Media Partners Asia (MPA) & ContentAsia APAC** | [ContentAsia MPA](https://www.contentasia.tv/news/netflixs-stellar-year-local-programming-commitment-pays-significant-video-industry-growth)<br>[MPA SEA](https://www.media-partners-asia.com/insights/streaming-in-southeast-asia%3A-strong-growth-and-deeper-engagement)<br>[MPA JioStar](https://www.media-partners-asia.com/insights/jiostar%3A-velocity-impact)<br>[afaqs!](https://www.afaqs.com/news/media/ten-years-of-netflix-and-prime-video-the-platforms-that-reset-indias-streaming-business-11170120) | APAC drives **30%** of Netflix global net adds; India **15M–16M+** subs (implied FY25 blended ARPU **~₹224.35/mo** on 14M midpoint); local programming drives **65%** of India sign-ups & **>40%** engagement; SEA **12.8M** subs; Japan **11M+** subs; APAC growth share: India `26%`, China `23%`, Japan `15%`, Australia `11%`, Korea `9%`, Indonesia `5%`. | Regional APAC SVOD & CTV panel. |

---

## 5. Product Definition

- **Product Name:** **KeepLoop**
- **One-Line Offering:** *B2B subscriber retention and offer-recommendation software that helps Indian and APAC OTT platforms stop preventable cancellations and payment failures without wasting blanket discounts.*
- **Core Thesis:** **Giving discounts is not the only way to retain customers.** The right intervention depends on *why* a subscriber is leaving—payment recovery (`₹0`), membership pause (`₹0`), plan step-down (`₹0` coupon), localized content discovery (`₹0`), or a capped retention credit (`10%–20%`) only as a margin-positive last resort.
- **Value Proposition:**
  1. **Protects Net Margin (Lever 2):** Eliminates wasted coupons on RBI/UPI payment failures, partner-billed telco accounts, and `<3 month` seasonal exits.
  2. **Maximizes Retained Volume (Lever 1):** Cuts preventable monthly churn via tailored, honest choices—where a `1%` churn reduction on Netflix India's FY25 base (`₹3,769 Cr`) preserves **+₹37.69 Cr/year** (**+₹200+ Cr** compounded over 12 months).
  3. **Human-in-the-Loop Control:** Businesses configure their own guardrails and review/approve recommended offers before deployment.
- **Business Goals (KeepLoop Startup):**
  - Deliver a live, demonstrable, data-backed B2B SaaS prototype by **Friday, Dec 11, 2026**.
  - Support bottom-up B2B SaaS monetization modeling (monthly platform license + performance share of verified saved MRR) to answer investor *"Where is the revenue?"* questions.

---

## 6. Target Audience and User Types

| User Type | Persona Name & Context | Primary Needs | Key Tasks on KeepLoop |
| :--- | :--- | :--- | :--- |
| **Growth / Retention Manager** *(Primary)* | Priya — Retention Lead at an Indian OTT platform | Needs a ranked list of at-risk accounts with clear *why* tags and one ready-to-approve retention offer per user. | Load/inspect subscriber cohort, filter high-risk accounts, review recommended offers, approve/override decisions, export batch actions. |
| **Product Monetization Admin** *(Primary)* | Arjun — Pricing & Margin Lead | Needs strict control over discount caps, eligibility gates, and score thresholds so retention campaigns never erode net profit. | Adjust exclusion toggles, tenure/cancel cutoffs, score thresholds, and credit caps in Rules Studio; see instant portfolio impact. |
| **Payments / Billing Ops** *(Secondary)* | Sneha — Payments Specialist | Needs to isolate involuntary declines (`Bank Declined`, `On Hold`) from voluntary churn and trigger UPI AutoPay retries at `₹0` discount. | Filter `Payment / Mandate Risk` queue, verify `₹0` coupon enforcement, preview 24-hour WhatsApp/UPI retry modal. |
| **Executive / Mentor / Investor** *(Stakeholder)* | Diwakar / VP Monetization | Needs instant clarity on offering, churn exposure, saved INR Crores, KeepLoop's SaaS revenue potential, and source verification. | View Public Storefront, Executive ROI & Impact tab, Source Audit table, and live 1-click End-User Preview. |
| **End OTT Subscriber** *(Simulated Only)* | Viewer on Smartphone or Smart TV | Wants an honest, low-friction choice (cheaper plan, pause, UPI fix, or 1-click cancel) without dark patterns. | Does **not** log into KeepLoop; experienced via the **Customer Flow Preview Modal** inside the workspace. |

---

## 7. Data Inventory and Data Dictionary

### 7.1 Primary Dataset Overview
- **Filename:** `netflix_asia_raw_user_data.csv`
- **Recommended Repo Path:** `backend/data/netflix_asia_raw_user_data.csv` (and mirrored/served via API to frontend)
- **Dimensions:** **10,000 rows × 44 columns**
- **Uniqueness & Integrity:** `0` exact duplicate rows; `0` duplicate `Account ID`s (`APAC-IN-00001` through `APAC-SG-10000` style identifiers).
- **Geographic Distribution:** India `7,000` (`70.0%`), Southeast Asia `1,400` (`14.0%`), East Asia `1,100` (`11.0%`), Taiwan & Hong Kong `500` (`5.0%`) across 10 countries (`IN`, `JP`, `ID`, `KR`, `TW`, `TH`, `PH`, `MY`, `HK`, `SG`).
- **Account Status Distribution (All 10,000 rows):**
  - `Active`: `9,251` (`92.51%`)
  - `Canceled`: `250` (`2.50%` — calibrated directly to the `2%–3%` real-world monthly churn benchmark)
  - `On Hold`: `233` (`2.33%` — 100% of `On Hold` accounts have `Last Payment Status == Failed`)
  - `Partner Linked`: `167` (`1.67%`)
  - `Paused`: `99` (`0.99%`)
- **India Cohort (`n = 7,000`) Verified Economics:**
  - `Mobile (₹149)`: `4,200` (`60.0%`) | `Basic (₹199)`: `1,680` (`24.0%`) | `Standard (₹499)`: `777` (`11.1%`) | `Premium (₹649)`: `343` (`4.9%`).
  - **India Mean ARPU:** **`₹224.35/month`** (matches FY25 RoC `₹3,769 Cr / 14M` implied ARPU to the paisa).
- **Behavioral Signal Verification (`Watch Minutes Last 30 Days` mean):**
  - `Partner Linked`: `796.51 min` | `Active`: `768.40 min` | `Canceled`: `298.61 min` | `On Hold`: `146.33 min` | `Paused`: `141.44 min`.
- **Known Data Quality & Handling Notes (Must Handle in Code):**
  1. **Multi-Currency `Monthly Price`:** Ranges from `15.98` (`SGD`) to `186,000.0` (`IDR`). **Never sum `Monthly Price` across countries without converting to a base currency (`INR`) using an explicit FX table or filtering by `Currency == INR`.**
  2. **Expected Structural Nulls:** `Next Billing Date` (`250` nulls = `2.5%`, exclusively `Canceled` accounts), `Membership End Date` (`9,750` nulls = populated only for the `250` `Canceled` accounts), `Cancellation Request Date` (`9,817` nulls = `183` voluntary cancel requests), `Last Rejoined Date` (`8,552` nulls = `1,448` rejoined accounts matching `Previous Cancellations == 1`), `Last Payment Failure Reason` (`9,700` nulls = `300` populated, all `'Bank Declined'`).
  3. **Date Snapshot Offset:** `Last Watch Date` / `Last Device Active Date` span `2026-09-09` to `2026-11-07`, while `Last Payment Date` runs through `2026-12-07` and `Next Billing Date` runs `2026-12-08` to `2027-01-07`. Compute "days since last watch" relative to the dataset's max watch date (`2026-11-07`) rather than `Date.now()` so demo recency calculations remain accurate regardless of when the app is opened.

### 7.2 Complete 44-Column Data Dictionary

| # | Column Name | Type | Nulls (%) | Unique | Sample / Allowed Values | Used By Module |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | `Account ID` | `string` (PK) | 0 (0%) | 10,000 | `APAC-IN-00001` | Queue, Search, DB PK |
| 2 | `Region` | `string` | 0 (0%) | 1 | `Asia-Pacific (APAC)` | Filter |
| 3 | `Sub-Region` | `string` | 0 (0%) | 4 | `India`, `Southeast Asia`, `East Asia`, `Taiwan & Hong Kong` | Filters, ROI Breakdown |
| 4 | `Country` | `string` | 0 (0%) | 10 | `India`, `Japan`, `Indonesia`, `South Korea`, etc. | Filters, FX Conversion |
| 5 | `Country Code` | `string` | 0 (0%) | 10 | `IN`, `JP`, `ID`, `KR`, `TW`, `TH`, `PH`, `MY`, `HK`, `SG` | Badges, FX Map |
| 6 | `Account Created Date` | `date` (`YYYY-MM-DD`) | 0 (0%) | 1,569 | `2022-02-01` to `2026-10-15` | Tenure Gate (`<3 mo`) |
| 7 | `Current Plan Start Date` | `date` | 0 (0%) | 1,581 | `2022-02-01` to `2026-10-28` | Plan Tenure Check |
| 8 | `Account Status` | `enum` | 0 (0%) | 5 | `Active`, `Canceled`, `On Hold`, `Partner Linked`, `Paused` | Target / Status Filter |
| 9 | `Next Billing Date` | `date` (nullable) | 250 (2.5%) | 28 | `2026-12-08` to `2027-01-07` | Renewal Urgency |
| 10 | `Cancellation Request Date` | `date` (nullable) | 9,817 (98.17%) | 48 | `2026-10-18` to `2026-12-05` | Pre-Churn Intent Trigger |
| 11 | `Membership End Date` | `date` (nullable) | 9,750 (97.5%) | 28 | `2026-11-08` to `2026-12-07` | Churned Cohort Audit |
| 12 | `Previous Cancellations` | `int` | 0 (0%) | 2 | `0` (85.52%), `1` (14.48%) | Repeat-Cancel Gate |
| 13 | `Last Rejoined Date` | `date` (nullable) | 8,552 (85.52%) | 576 | `2025-09-26`, `2026-06-25`, etc. | Rotational Cohort Flag |
| 14 | `Subscription Plan` | `enum` | 0 (0%) | 5 | `Mobile`, `Basic`, `Standard`, `Premium`, `Standard with ads` | Tier Step-Down Logic |
| 15 | `Monthly Price` | `float` | 0 (0%) | 34 | `149.0`–`649.0` (INR); up to `186000.0` (IDR) | ARPU & ROI Math |
| 16 | `Currency` | `enum` | 0 (0%) | 10 | `INR`, `JPY`, `IDR`, `KRW`, `TWD`, `THB`, `PHP`, `MYR`, `HKD`, `SGD` | Formatting & FX |
| 17 | `Billing Channel` | `enum` | 0 (0%) | 2 | `Direct Netflix Billing` (78.4%), `Partner Package` (21.6%) | Partner Exclusion Gate |
| 18 | `Billing Partner` | `string` | 0 (0%) | 23 | `None (Direct Billing)`, `Airtel`, `Vi`, `ACT Fibernet`, `Jio`, etc. | Partner Context |
| 19 | `Payment Method` | `enum` | 0 (0%) | 7 | `UPI AutoPay`, `Credit or Debit Card`, `Partner Carrier Billing`, `Digital Wallet`, etc. | Billing Recovery Routing |
| 20 | `Payment App or Card Type` | `string` | 0 (0%) | 41 | `Google Pay / PhonePe / Paytm (NPCI)`, `Visa / Mastercard / Amex (RBI e-Mandate)`, etc. | Modal Copy |
| 21 | `Auto Renewal Enabled` | `Yes`/`No` | 0 (0%) | 2 | `Yes` (96.29%), `No` (3.71%) | Pre-Churn Intent Signal |
| 22 | `Last Payment Date` | `date` | 0 (0%) | 60 | `2026-10-01` to `2026-12-07` | Billing Timeline |
| 23 | `Last Payment Status` | `enum` | 0 (0%) | 4 | `Paid`, `Included in Partner Bill`, `Failed` (300), `Recovered on Retry` (5) | Payment Failure Gate |
| 24 | `Last Payment Failure Reason` | `string` (nullable) | 9,700 (97.0%) | 1 | `Bank Declined` (300) | Payment Modal Detail |
| 25 | `Payment Failures Last 90 Days` | `int` | 0 (0%) | 5 | `0`–`4` (`538` accounts have `>=1`) | Payment Risk Feature |
| 26 | `Extra Member Slots` | `int` | 0 (0%) | 3 | `0`–`2` | Household Value Signal |
| 27 | `Primary Email Verified` | `Yes`/`No` | 0 (0%) | 2 | `Yes` (95.97%), `No` (4.03%) | Notification Channel |
| 28 | `Recovery Phone Added` | `Yes`/`No` | 0 (0%) | 2 | `Yes` (77.29%), `No` (22.71%) | WhatsApp/SMS Eligibility |
| 29 | `Number of Profiles` | `int` | 0 (0%) | 5 | `1`–`5` (mean `1.75`) | Household Stickiness |
| 30 | `Has Kids Profile` | `Yes`/`No` | 0 (0%) | 2 | `No` (87.89%), `Yes` (12.11%) | Family Retention Signal |
| 31 | `Primary Language` | `string` | 0 (0%) | 13 | `English`, `Telugu`, `Tamil`, `Hindi`, etc. | Local Content Offer |
| 32 | `Autoplay Next Episode` | `Yes`/`No` | 0 (0%) | 2 | `Yes` (83.59%), `No` (16.41%) | Engagement Feature |
| 33 | `Most Used Device` | `enum` | 0 (0%) | 6 | `Smartphone` (51.16%), `Smart TV` (25.17%), `Streaming Stick or Box`, `Tablet`, `Laptop or Computer`, `Game Console` | Device Risk & Plan Fit |
| 34 | `Uses Smart TV` | `Yes`/`No` | 0 (0%) | 2 | `No` (64.73%), `Yes` (35.27%) | CTV Stickiness & Basic vs. Mobile Eligibility |
| 35 | `Signed In Devices Last 90 Days` | `int` | 0 (0%) | 4 | `1`–`4` (mean `1.67`) | Multi-Device Stickiness |
| 36 | `Last Device Active Date` | `date` | 0 (0%) | 60 | `2026-09-09` to `2026-11-07` | Dormancy Feature |
| 37 | `Last Watch Date` | `date` | 0 (0%) | 60 | `2026-09-09` to `2026-11-07` | Recency / Dormancy |
| 38 | `Last Title Watched` | `string` | 0 (0%) | 27 | `O Saathi Re: Season 1`, `Delhi Crime: Season 3`, `Kota Factory: Season 3`, `Heeramandi`, etc. | Personalized Modal Copy |
| 39 | `Top Genre Watched` | `string` | 0 (0%) | 7 | `Hindi Drama`, `Regional Cinema`, `Global Thriller & Sci-Fi`, `Comedy & Reality`, `Korean Drama`, `Anime`, `Family & Kids` | Content Nudge Matching |
| 40 | `Watch Minutes Last 30 Days` | `int` | 0 (0%) | 1,747 | `0`–`2,224` (mean `736.42`, median `709.0`) | Core Engagement Feature |
| 41 | `Watch Minutes Previous 30 Days` | `int` | 0 (0%) | 1,769 | `22`–`2,243` (mean `768.82`, median `749.0`) | Watch-Drop Delta |
| 42 | `Viewing Sessions Last 30 Days` | `int` | 0 (0%) | 27 | `0`–`26` (mean `12.55`) | Habit Frequency |
| 43 | `Titles Watched Last 30 Days` | `int` | 0 (0%) | 16 | `0`–`15` (mean `5.83`) | Seasonal / Single-Title Check |
| 44 | `Ratings Given Last 30 Days` | `int` | 0 (0%) | 16 | `0`–`15` (mean `3.26`) | Engagement Depth |

---

## 8. Complete Product Requirements Document (PRD)

### 8.1 Goals & Objectives
- **OBJ-01:** Deliver a live, zero-jargon B2B web app (**KeepLoop**) ready for Friday, Dec 11, 2026 review.
- **OBJ-02:** Score all `10,000` accounts from `netflix_asia_raw_user_data.csv` with a calibrated churn probability + multi-label exit-reason engine.
- **OBJ-03:** Implement the **Retention Offer Recommendation Engine** that recommends the highest-ROI, margin-safe retention action per account (explicitly separating `₹0` billing/pause/content fixes from paid credits).
- **OBJ-04:** Provide human-in-the-loop approval, live policy editing (Rules Studio), End-Subscriber Preview Modal, and Executive INR ROI + KeepLoop SaaS Revenue modeling.

### 8.2 Functional Requirements

| Req ID | Module | Requirement Description | Priority |
| :--- | :--- | :--- | :--- |
| **FR-01** | Public Storefront | Present KeepLoop's 1-sentence B2B offering, problem (*"Giving discounts is not the only way to retain customers"*), 4-step workflow, India/APAC market impact, and 1-click entry into the interactive workspace. | MVP |
| **FR-02** | Data Ingestion | Load `netflix_asia_raw_user_data.csv` by default on startup and allow B2B users to upload a new CSV matching the 44-column schema with client/server validation and row-count confirmation. | MVP |
| **FR-03** | Churn Scoring | Compute a `0%–100%` churn probability and normalized `0–100` priority score for every loaded account using an interpretable model (Logistic Regression trained on balanced historical split or deterministic weighted scorer) applied cleanly to the `~2.5%` churn APAC dataset. | MVP |
| **FR-04** | Multi-Reason Tagging | Assign 1 or more exit-driver tags per account (`Payment / Mandate Risk`, `Seasonal / Finished-Title`, `Price / Tier Pressure`, `Engagement Drop`, `Partner-Bundled`) so overlapping causes are transparent. | MVP |
| **FR-05** | Recommendation Engine | Select one primary recommended retention action (`UPI AutoPay Retry`, `30-Day Pause`, `Switch to ₹199 Basic`, `Switch to ₹149 Mobile`, `Local Release Alert`, `10%–20% Capped Credit`, `Partner Sync Only`, or `No Action`) with plain-English rationale and net expected value (`Saved MRR - Offer Cost`). | MVP |
| **FR-06** | Subscriber Action Queue | Display a paginated, searchable, filterable table of all 10,000 accounts (filter by Country, Plan, Status, Risk Band, Exit Driver, Recommended Action) with inline **Approve**, **Override**, and **Preview Customer Screen** buttons. | MVP |
| **FR-07** | Custom Subscriber Simulator | Allow operators to test a custom/edited subscriber profile live and immediately see updated churn probability, exit tags, and recommended offer. | MVP |
| **FR-08** | Rules & Policy Studio | Provide live toggles and sliders for exclusion gates (`Partner Gate`, `Payment Failure Gate`, `Short-Tenure / Repeat-Cancel Gate`), score cutoffs (`Yes >= 65`, `Nudge >= 40`), tenure floor (`3 months`), and credit cap (`<= 20%`), recalculating portfolio recommendations and savings in real time. | MVP |
| **FR-09** | Customer Preview Modal | Render the exact honest UI the end subscriber would see in the OTT app for that account's recommended action, displaying next-billing terms, primary CTA, and a visible 1-click `Continue to Cancel` option. | MVP |
| **FR-10** | Executive ROI & Revenue Tab | Compare Blanket Coupon Strategy vs. KeepLoop Targeted Strategy in INR Crores (using `INR` cohort or FX-converted APAC totals), include a **KeepLoop B2B SaaS Revenue Calculator** (platform fee + % saved MRR), and display the 7-group Primary Source Audit table with clickable links. | MVP |
| **FR-11** | Decision Logging & Export | Persist approved/overridden operator decisions in SQLite (`decision_logs`) and export filtered or approved action lists as CSV. | MVP |

### 8.3 Non-Functional Requirements
- **NFR-01 (Performance):** Loading, scoring, and generating recommendations for `10,000` rows completes in `< 3.0 seconds`; UI table pagination/filtering responds in `< 150 ms`.
- **NFR-02 (Explainability):** Every score and recommendation displays its exact triggered gate or factor breakdown; zero black-box outputs.
- **NFR-03 (Data Integrity):** Multi-currency amounts are never summed raw; all portfolio aggregates explicitly label currency (`INR`) and scope (`India n=7,000` vs. `APAC n=10,000 FX-normalized`).
- **NFR-04 (Accessibility):** WCAG 2.1 AA contrast (`>= 4.5:1`), full keyboard navigation for modals/tabs, ARIA labels on controls.
- **NFR-05 (Privacy & Hygiene):** Anonymized `Account ID`s only (no personal names/emails/phones); zero hardcoded OS file paths; zero secrets in frontend code.

### 8.4 Business Rules (Deterministic Guardrail Priority)
1. **BR-01 (Partner-Channel Gate):** If `Billing Channel == "Partner Package"`, block direct billing discounts (`Offer Cost = ₹0`) and route to `Partner-Channel Content Nudge` only (cannot modify Jio/Airtel/ACT consolidated bills).
2. **BR-02 (Payment Failure Gate):** If `enablePaymentGate == true` AND (`Last Payment Status == "Failed"` OR `Account Status == "On Hold"` OR `Payment Failures Last 90 Days >= 1`), set `Discount = ₹0` and recommend **`24-Hr Pre-Debit Alert + 1-Tap UPI AutoPay Retry`** (prioritizing `Recovery Phone Added == Yes` for WhatsApp/SMS).
3. **BR-03 (Seasonal / Short-Stay Gate):** If `enableEarlyChurnGate == true` AND (account tenure `< minTenureMonths` [default `3`] OR `Previous Cancellations >= serialCancelMin` [default `1` or configurable `2`]), set `Discount = ₹0` and recommend **`30-Day Membership Pause (Keep Watchlist)`**.
4. **BR-04 (Plan Step-Down Before Discounts):** If `Score >= yesThreshold` (default `65`) AND `Subscription Plan` is `Standard` or `Premium`, recommend **`Switch to Basic (₹199)`** if `Uses Smart TV == "Yes"` OR **`Switch to Mobile (₹149)`** if `Uses Smart TV == "No"` (`₹0` coupon cost; preserves recurring revenue).
5. **BR-05 (Capped Retention Credit — Last Resort):** If `Score >= yesThreshold` AND subscriber is already on `Basic` or `Mobile` (cannot step down further without losing Smart TV) AND passes BR-01..BR-03, recommend a **`10%–20% Time-Boxed Retention Credit`** (capped by `maxCreditPct`) ONLY if `Expected Saved Revenue > Credit Cost`.
6. **BR-06 (Medium-Risk Content Nudge):** If `nudgeThreshold <= Score < yesThreshold` (`40–64`), recommend **`Localized Release Alert`** matched to `Primary Language` and `Top Genre Watched` (`₹0` cost).
7. **BR-07 (Low-Risk Suppression):** If `Score < nudgeThreshold` (`< 40`), recommend **`No Action (Protect Margin)`** (`₹0` cost).

---

## 9. Features and Prioritization

| Feature | Classification | User Role | Summary |
| :--- | :--- | :--- | :--- |
| Public B2B Landing Page (KeepLoop) | **MVP** | All / Investors | Clear 4-pillar investor framing + demo CTA. |
| Role-Based Demo Workspace Switcher | **MVP** | All B2B Roles | Instant entry as Growth Manager, Monetization Admin, or Payments Ops (no friction). |
| 10,000-Row APAC CSV Ingestion & Upload | **MVP** | Growth / Data | Preloads `netflix_asia_raw_user_data.csv` + supports custom CSV upload. |
| Churn Probability + Multi-Reason Engine | **MVP** | System / All | Outputs `0–100` score + overlapping exit-driver tags. |
| Retention Offer Recommendation Engine | **MVP** | Growth / System | Picks optimal offer + rationale + expected net INR saved. |
| Subscriber Queue + Approve/Override + CSV Export | **MVP** | Growth / Payments | Paginated 10k-row workspace with human-in-the-loop controls. |
| Rules & Policy Studio | **MVP** | Monetization Admin | Live gate toggles, score thresholds, credit caps, instant recalculation. |
| End-Subscriber Experience Preview Modal | **MVP** | Growth / Payments / Investors | Shows exact honest OTT cancel/save UI for any selected account. |
| Executive ROI, SaaS Revenue & Source Audit | **MVP** | Executive / Investor | Blanket vs. KeepLoop comparison + KeepLoop SaaS pricing estimator + 7 source links. |
| Single-Account Custom Simulator Drawer | **Secondary** | Growth / Monetization | Test hypothetical subscriber profiles live. |
| Persistent SQLite Decision Audit Log | **Secondary** | Growth / Admin | Stores operator approvals/overrides across reloads. |
| Live Razorpay / NPCI UPI AutoPay Webhooks | **Future (Phase 3)** | Payments Ops | Production automated retry execution. |
| Production OAuth / SSO & Multi-Tenant RBAC | **Future (Phase 3)** | Enterprise Admin | Real enterprise authentication when onboarding paying OTT clients. |
| A/B Holdout Lift Attribution | **Future (Phase 3)** | Data Science | Measure true incremental retention lift vs. control group. |

---

## 10. Authentication and Permissions

### 10.1 Independent Architectural Decision: Lightweight Workspace Access (No Mandatory Sign-Up / Password Wall for MVP)
- **Decision:** KeepLoop MVP **does NOT require real registration, email verification, password hashing, or password recovery.** Instead, it uses a **lightweight Role-Based Workspace Access screen** (instant demo role selector + editable workspace name) backed by client/session state.
- **Why:** KeepLoop is a Week 2 B2B startup prototype pitched to mentors, investors, and OTT demo reviewers. A mandatory sign-up/email-verification wall blocks live demos and adds zero product value at prototype stage. However, a clean **role switcher** (`Growth Manager`, `Monetization Admin`, `Payments Ops`, `Executive Viewer`) *is* valuable because it demonstrates enterprise B2B governance (e.g., only `Monetization Admin` edits Rules Studio caps, while `Growth Manager` approves offers).
- **Future Production Path (Phase 3):** Replace the workspace selector with Enterprise SSO (Google Workspace / Okta OIDC) and JWT-backed RBAC.

### 10.2 Role Permission Matrix

| Capability | Growth Manager | Monetization Admin | Payments Ops | Executive Viewer |
| :--- | :---: | :---: | :---: | :---: |
| View Public Storefront & ROI Audit | Yes | Yes | Yes | Yes |
| Upload CSV / Inspect 10k Subscriber Queue | Yes | Yes | Yes (Payment Focus) | Read-Only |
| Approve / Override Recommended Offers | Yes | Yes | Payment Offers Only | No |
| Edit Rules Studio Thresholds & Caps | Read-Only (or Demo Unlock) | **Yes** | Read-Only | No |
| Open End-Subscriber Preview Modal | Yes | Yes | Yes | Yes |
| Export Approved Action Batch (CSV) | Yes | Yes | Yes | Yes |

---

## 11. Sitemap and Information Architecture

```mermaid
flowchart TD
    PUB["/ (Public KeepLoop Storefront)"] --> ACCESS["/workspace-access (Role & Workspace Selector)"]
    PUB --> DEMO["1-Click Launch Demo Workspace"]
    ACCESS --> APP["/app (Authenticated Workspace Shell)"]
    DEMO --> APP
    APP --> T1["/app/queue (Subscriber Action Queue & Recommendations)"]
    APP --> T2["/app/rules (Rules & Margin Policy Studio)"]
    APP --> T3["/app/roi (Executive ROI, SaaS Revenue & Source Audit)"]
    APP --> T4["/app/data (Dataset Upload & Calibration Audit)"]
    T1 --> MODAL["Customer Experience Preview Modal (Overlay)"]
    T1 --> SIM["Custom Account Simulator Drawer (Overlay)"]
```

- **Top Navigation (Public `/`):** `KeepLoop` logo (left) | Anchor links: `How It Works`, `User Journeys`, `ROI & Pricing`, `Sources` | Primary CTA: `Launch Workspace` (right).
- **App Shell Navigation (`/app/*`):** Left sidebar (desktop) / collapsible top tabs (mobile):
  1. `Action Queue` (default — badge showing count of high-risk + payment-hold accounts)
  2. `Rules Studio`
  3. `ROI & Revenue`
  4. `Data & Audit`
  - Top bar shows active **Workspace Name**, **Active Role Switcher**, **Dataset Badge (`10,000 APAC rows`)**, and **Return to Overview**.
- **Footer (Public `/` only):** Brand summary, BYOX 2026 Team 6 attribution, and disclaimer noting calibrated APAC dataset + verified statutory sources.

---

## 12. Page-by-Page Specifications

### Page 1: Public Product Storefront (`/`)
- **Purpose:** Answer all 4 investor questions in 30 seconds (Offering, Target Customer, Churn Size, Potential Revenue) and invite users into the live workspace.
- **Target User:** Investors, Mentors, OTT Decision Makers.
- **Sections:**
  1. **Hero:** Headline *"Retain streaming subscribers without wasting discounts."* Subline explaining KeepLoop is B2B retention automation for Indian & APAC OTT teams. Primary CTA (`Open Live Workspace`) + Secondary CTA (`Preview Customer Flow`).
  2. **The Problem:** Clear statement *"Giving discounts is not the only way to retain customers"* with 3 concise cards (Payment/RBI Fails `20%–30%+`, Seasonal Months 1–3 Exits, Rival Price Gap `₹499 vs ₹299`).
  3. **4-Step B2B Workflow:** `1. Connect Data` → `2. Predict Churn & Reason` → `3. Recommend Best Action` → `4. Track Saved INR`.
  4. **Market & Revenue Impact:** `148.2M` India paid OTT subs, `₹3,769 Cr` Netflix India FY25 base, `+₹37.69 Cr/yr` saved per `1%` churn cut, plus KeepLoop B2B SaaS pricing summary.
  5. **Team & Release Roadmap:** Melvin, Sarang, Shafi, Naman + Phase 1/2/3 status.
- **Key Buttons:**
  - `Open Live Workspace` (Hero / Navbar) → Navigates to `/app/queue` with default `Growth Manager` session.
  - `Select Role / Sign In` (Navbar) → Navigates to `/workspace-access`.
  - `Preview Customer Flow` (Hero) → Opens `CustomerFlowModal` for a representative `₹499` price-sensitive account.

### Page 2: Role & Workspace Access (`/workspace-access`)
- **Purpose:** Fast, zero-friction entry into a role-scoped KeepLoop workspace.
- **Required Controls:** Workspace Name input (default: `Netflix India & APAC (FY25)`), Role cards (`Growth Manager`, `Monetization Admin`, `Payments Ops`, `Executive Viewer`), `Enter Workspace` primary button, `Back to Overview` link.
- **States:** Instant transition on click; validation error if Workspace Name is blank.

### Page 3: Subscriber Action Queue (`/app/queue`) — Core Operational Page
- **Purpose:** Review scored accounts, inspect multi-label exit reasons, approve or override KeepLoop's recommended offer, and preview the end-user screen.
- **Sections:**
  1. **KPI Strip (4 Cards):** Total Loaded Accounts (`10,000`), High-Risk / Actionable Count, Payment-Hold Recovery Count (`233 On Hold` / `300 Failed`), Projected Monthly Net Saved (`INR`).
  2. **Search & Filter Toolbar:** Search by `Account ID` or `Last Title Watched`; dropdown filters for `Country/Sub-Region`, `Subscription Plan`, `Account Status`, `Exit Driver`, `Recommended Action`; toggle `India Only (INR)`.
  3. **Paginated Data Table (25/50 rows per page):** Columns: `Account ID`, `Country & Plan`, `Status`, `Churn Score (0–100)`, `Detected Exit Reasons (pills)`, `Recommended Action`, `Expected Net Save`, `Decision Status`, `Actions`.
  4. **Row Detail / Override Panel & Action Buttons:**
     - `Approve` → Logs decision via `POST /api/decisions` (or local state fallback), turns badge green (`Approved`), updates saved KPI total.
     - `Override` → Opens inline select of allowed offers + required reason note; logs overridden action.
     - `Preview Screen` → Opens `CustomerFlowModal` populated with that exact subscriber's plan, currency, language, last title watched, and recommended action.
     - `Simulate Custom Account` (Toolbar) → Opens `CustomAccountDrawer` form to score a custom subscriber on the fly.
     - `Export Approved CSV` (Toolbar) → Downloads CSV of all approved/overridden recommendations.
- **Loading / Error / Empty States:** Skeleton table rows while scoring; inline toast on API/export error; `"No subscribers match these filters"` empty state with `Reset Filters` button.

### Page 4: Rules & Margin Policy Studio (`/app/rules`)
- **Purpose:** Let Monetization Admins configure business guardrails and immediately see how recommendations and coupon spend shift across all 10,000 rows.
- **Sections:**
  1. **Exclusion Gate Toggles:** `Partner-Package Gate (₹0 Direct Coupon)`, `Payment / RBI Mandate Gate (₹0 Coupon → UPI Retry)`, `Short-Tenure / Repeat-Cancel Gate (₹0 Coupon → 30-Day Pause)`.
  2. **Threshold Sliders:** `High-Risk Offer Threshold` (`50–85`, default `65`), `Content Nudge Threshold` (`25–55`, default `40`), `Min Tenure for Paid Credit` (`1–6 months`, default `3`), `Max Retention Credit Cap` (`5%–25%`, default `20%`).
  3. **Live Impact Comparison Panel:** Side-by-side counts of accounts routed to each action (UPI Retry, Pause, Plan Step-Down, Local Alert, Capped Credit, No Action) + total monthly coupon cost vs. net retained MRR.
- **Key Buttons:** `Apply Policy to Queue` (persists policy via `PUT /api/policy` and recalculates all 10,000 rows), `Reset to Defaults` (restores default policy).

### Page 5: Executive ROI, SaaS Revenue & Source Audit (`/app/roi`)
- **Purpose:** Prove business value to OTT executives and answer *"Where is the revenue?"* for startup investors.
- **Sections:**
  1. **Strategy Comparison (Blanket 15% Coupons vs. KeepLoop):** Bar chart + metric cards showing Subscribers Retained, Coupon Spend Saved, and Net Retained Revenue (`INR Cr/yr`).
  2. **Interactive Churn Sensitivity Simulator:** Slider for monthly churn reduction (`0.5%` to `2.0%`) anchored on Netflix India's `₹3,769 Cr` FY25 base (`1% = +₹37.69 Cr/yr`, `+₹200+ Cr` 12-mo compounded).
  3. **KeepLoop Startup Revenue Calculator:** Models KeepLoop's B2B SaaS revenue across client count (`1–20` OTT platforms), monthly platform fee (e.g., `₹8L–₹25L/mo`), and optional performance share (`5%–10%` of verified saved MRR) — clearly labeled as **Illustrative Startup Revenue Model**.
  4. **Primary Source Audit Table:** All 7 verified source groups (`SRC-01`..`SRC-07`) with clickable external URLs and scope notes.

### Page 6: Data Ingestion & Calibration Audit (`/app/data`)
- **Purpose:** Upload new CSVs and transparently display dataset calibration metrics (proving `~2.5%` churn, `₹224.35` India ARPU, `3.0%` failed payments, and `0` duplicates).
- **Key Buttons:** `Upload Subscriber CSV` (drag-and-drop / file picker; validates 44 required columns, shows loading spinner, displays row-level error banner on schema mismatch, updates workspace on success), `Restore Default APAC 10k Dataset`.

### Overlay: Customer Experience Preview Modal
- **Purpose:** Show the exact screen the end OTT subscriber sees for the selected account.
- **Dynamic Variants:**
  - `UPI AutoPay Retry`: *"Your last payment was declined by your bank. Switch to 1-tap UPI AutoPay to keep watching without interruption."* CTA: `Retry with UPI AutoPay`.
  - `30-Day Pause`: *"Finished watching `[Last Title Watched]`? Pause your plan for 30 days and keep your watchlist and profiles."* CTA: `Pause for 30 Days`.
  - `Plan Step-Down`: *"Keep watching on your Smart TV for ₹199/mo (Basic)"* or *"Keep watching on mobile for ₹149/mo."* CTA: `Switch Plan`.
  - `Capped Credit`: *"Stay with us—enjoy 15% off your next billing cycle (`[Next Billing Date]`)."* CTA: `Apply Credit`.
  - `Local Release Alert`: *"New `[Primary Language]` `[Top Genre Watched]` releases arriving this month."* CTA: `Add to My List`.
- **Mandatory Anti-Dark-Pattern Control:** Every variant displays clear next-billing terms and a visible secondary button: `Continue to Cancel`.

---

## 13. User Journeys

### Journey 1: Growth Manager Reviewing & Approving High-Risk Recommendations
1. **Start:** Opens `/` → clicks `Open Live Workspace` → lands on `/app/queue` with `10,000` APAC rows pre-scored.
2. **Filter:** Toggles `India Only (INR)` and filters `Risk Band = High (>=65)` + `Exit Driver = Price / Tier Pressure`.
3. **Inspect:** Clicks row `APAC-IN-00001` (or a high-risk `Standard ₹499` Smart TV account) → sees Churn Score, overlapping reasons, and KeepLoop's recommendation: `Switch to Basic (₹199)` (`₹0` coupon).
4. **Verify UX:** Clicks `Preview Screen` → inspects the honest `Switch to ₹199 Basic` modal → closes modal.
5. **Act:** Clicks `Approve` → decision logged, status turns `Approved`, KPI `Net Saved MRR` increments → clicks `Export Approved CSV`.

### Journey 2: Monetization Admin Tightening Margin Guardrails
1. **Start:** Switches role to `Monetization Admin` → navigates to `/app/rules`.
2. **Configure:** Lowers `Max Retention Credit Cap` from `20%` to `10%` and raises `High-Risk Threshold` from `65` to `70`.
3. **Evaluate:** Observes live impact panel recalculate across all `10,000` accounts (fewer paid credits, lower coupon spend).
4. **Save:** Clicks `Apply Policy to Queue` → toast confirms policy saved; `/app/queue` reflects updated recommendations.

### Journey 3: Payments Ops Handling RBI Card Mandates
1. **Start:** Selects `Payments Ops` role → navigates to `/app/queue` → filters `Exit Driver = Payment / Mandate Risk` (`300` failed / `233` on-hold accounts).
2. **Verify:** Confirms every row shows `Discount Cost = ₹0` and `Recommended Action = 24-Hr Alert + UPI AutoPay Retry`.
3. **Act:** Previews UPI recovery modal, batch-approves recovery queue, exports CSV for payment gateway / WhatsApp dispatch.

---

## 14. User Flow Diagrams

### 14.1 Core B2B Scoring, Recommendation & Approval Flow

```mermaid
flowchart TD
    START["B2B User Opens KeepLoop"] --> LOAD["Load Default 10k APAC CSV or Upload Custom CSV"]
    LOAD --> VALID{"44-Column Schema Valid?"}
    VALID -- "No" --> ERR["Show Missing/Invalid Column Banner"]
    VALID -- "Yes" --> SCORE["Run Churn Probability + Multi-Reason Engine"]
    SCORE --> G1{"Billing Channel == Partner Package?"}
    G1 -- "Yes" --> A1["Partner Sync / Content Only (Rs 0)"]
    G1 -- "No" --> G2{"Payment Failed / On Hold?"}
    G2 -- "Yes" --> A2["24-Hr Alert + UPI AutoPay Retry (Rs 0)"]
    G2 -- "No" --> G3{"Tenure < 3 Mo OR Repeat Cancel?"}
    G3 -- "Yes" --> A3["30-Day Pause + Keep Watchlist (Rs 0)"]
    G3 -- "No" --> BAND{"Priority Score Band"}
    BAND -- "Score >= 65 & Standard/Premium" --> A4["Plan Step-Down: Basic Rs 199 or Mobile Rs 149 (Rs 0 Coupon)"]
    BAND -- "Score >= 65 & Basic/Mobile" --> A5["Capped 10%-20% Credit (If Net Value > 0)"]
    BAND -- "Score 40-64" --> A6["Localized Release Alert (Rs 0)"]
    BAND -- "Score < 40" --> A7["No Action - Protect Margin (Rs 0)"]
    A1 & A2 & A3 & A4 & A5 & A6 & A7 --> QUEUE["Display in Action Queue"]
    QUEUE --> PREVIEW["Preview Customer Flow Modal"]
    QUEUE --> DECIDE{"Operator Action"}
    DECIDE -- "Approve" --> LOG["Persist to decision_logs + Update ROI KPIs"]
    DECIDE -- "Override" --> OVR["Select Allowed Offer + Reason -> Persist"]
```

---

## 15. Functional Specifications

### 15.1 Churn Probability & Priority Scoring Engine
- **Inputs:** All behavioral, billing, and tenure features from `netflix_asia_raw_user_data.csv` (see Section 7.2).
- **Derived Features Computed at Load Time:**
  - `tenure_months = months_between(Account Created Date, 2026-12-08)`
  - `watch_drop_pct = (Watch Minutes Previous 30 Days - Watch Minutes Last 30 Days) / max(Watch Minutes Previous 30 Days, 1)`
  - `days_since_last_watch = days_between(Last Watch Date, 2026-11-07)` *(anchored to dataset max watch date)*
  - `has_cancel_intent = (Cancellation Request Date is not null) OR (Auto Renewal Enabled == "No")`
  - `is_payment_issue = (Last Payment Status == "Failed") OR (Account Status == "On Hold") OR (Payment Failures Last 90 Days >= 1)`
- **Dual-Mode Architecture (Week 2 MVP):**
  1. **Calibrated ML Probability (`churn_probability`):** Python `scikit-learn` `LogisticRegression` trained on an oversampled `50/50` split of behavioral features (`watch_drop_pct`, `Watch Minutes Last 30 Days`, `Viewing Sessions Last 30 Days`, `Titles Watched Last 30 Days`, `days_since_last_watch`, `Payment Failures Last 90 Days`, `Previous Cancellations`, `Uses Smart TV`, `Auto Renewal Enabled`), then **post-calibrated (Platt / prior-odds adjustment)** to the real-world `~2.5%` base rate when scoring the full 10,000-row dataset.
  2. **Transparent `0–100` Priority Score (`priority_score`):** Deterministic 4-pillar breakdown (`15` Intent Trigger + `35` Engagement Drop & Plan Value + `25` Competition & Device + `25` Price Sensitivity) so business operators can inspect exact point contributions and edit weights in Rules Studio.

### 15.2 Multi-Currency Normalization (FX Table)
Because `netflix_asia_raw_user_data.csv` spans 10 APAC currencies, portfolio-level INR totals MUST convert local `Monthly Price` using a transparent, configurable FX reference map (clearly labeled *"Indicative FX rates for APAC aggregation; India accounts use exact INR"*):
- `INR: 1.0`, `JPY: 0.55`, `IDR: 0.0053`, `KRW: 0.061`, `TWD: 2.60`, `THB: 2.45`, `PHP: 1.45`, `MYR: 19.0`, `HKD: 10.8`, `SGD: 63.0`.
- Default view in ROI & Queue supports an **`India Only (Exact INR, n=7,000)`** toggle and an **`All APAC (FX-Normalized to INR, n=10,000)`** view.

### 15.3 Recommendation Expected Value Formula
For each recommended action $a$ on account $i$:
$$\text{Expected Net Saved}_i = (P_{\text{save}}(a) \times \text{Retained Months} \times \text{Monthly Price}_{\text{retained}, i}) - \text{Direct Offer Cost}_i$$
- For `₹0` actions (`UPI AutoPay Retry`, `30-Day Pause`, `Local Release Alert`), `Direct Offer Cost = 0`.
- For `Plan Step-Down` (e.g., `₹499 -> ₹199`), `Direct Offer Cost = 0` and `Monthly Price_retained = ₹199` (compared against `₹0` if churned).
- For `Capped Credit` (e.g., `15%` for 1 month on `₹199`), `Direct Offer Cost = ₹29.85`; recommended only if `Expected Net Saved > 0`.

---

## 16. UI/UX Design Specification

### 16.1 Visual Identity & Aesthetic Direction
- **Positioning:** Crisp, authoritative, light-mode **Enterprise B2B SaaS** inspired by modern operational platforms (Stripe Dashboard, Linear, ServiceNow).
- **Anti-Patterns to Avoid:** No dark "Netflix-clone" streaming tiles, no 5-color rainbow badge clutter, no dense walls of tiny text, no ungrounded charts.
- **Layout Principles:**
  - Generous whitespace (`32px–48px` section rhythm, `16px–24px` card padding).
  - Sticky left navigation rail (`240px` desktop, collapsible drawer `< 1024px`) inside `/app`.
  - Clear visual hierarchy: Page Title (`24–28px` bold) → 4-Card KPI Strip → Action Toolbar → Clean Data Table.

### 16.2 Color Palette & Semantic Tokens
- **Canvas & Surfaces:** Background `#F8FAFC`, App Shell `#F1F5F9`, Card Surface `#FFFFFF`, Border `#E2E8F0`.
- **Typography Ink:** Primary `#0F172A`, Secondary `#334155`, Muted `#64748B` (all WCAG AA `>= 4.5:1`).
- **Primary Brand Accent (KeepLoop):** Deep Crimson `#DC2626` (sparingly for brand logo, primary danger/churn indicators) paired with **Action Slate/Blue** `#2563EB` for primary interactive CTAs.
- **Semantic Status Colors (Strictly Limited to 3):**
  - **Success / Retained / Saved INR:** `#059669` on `#ECFDF5`
  - **Warning / Medium Risk / Pause:** `#D97706` on `#FFFBEB`
  - **Critical / High Churn / Payment Fail:** `#DC2626` on `#FEF2F2`

### 16.3 Typography
- **Primary UI Font:** `Inter`, system-ui, sans-serif (`400`, `500`, `600`, `700`, `800`).
- **Numeric / IDs / Scores:** `JetBrains Mono` or `font-variant-numeric: tabular-nums` so table columns align cleanly.
- **Scale:** H1 `36–44px`, H2 `24–28px`, Card Title `16px`, Body `14px`, Table Cell `13.5px`, Badge/Meta `11.5–12px`.

### 16.4 Responsive & Accessibility Standards
- **Breakpoints:** Desktop `>= 1280px`, Laptop `1024px–1279px`, Tablet `768px–1023px`, Mobile `< 768px` (tables scroll horizontally inside a bounded container; KPI grids collapse `4 -> 2 -> 1`).
- **Interaction & Motion:** Subtle `150ms ease` hover/focus transitions; visible `2px solid #2563EB` keyboard focus rings; `Esc` closes modals/drawers; `aria-live="polite"` on toast notifications.

---

## 17. Design System

Reusable UI primitives (built with React + CSS variables / Tailwind or clean modular `global.css`, reusing `lucide-react` icons):
- **Buttons:** `Primary` (`#0F172A` or `#2563EB` fill, white text), `Secondary` (white fill, `#CBD5E1` border), `Ghost` (transparent), `Destructive` (`#DC2626`), with `disabled` and `loading` spinner states.
- **Badges / Pills:** Compact `rounded-full` pills (`11.5px` semibold) for `Account Status`, `Exit Drivers`, and `Recommended Action`.
- **KPI Stat Card:** Eyebrow label, tabular-nums big metric, 1-line comparison delta.
- **Data Table:** Sticky header, sortable numeric columns (`Churn Score`, `Monthly Price`, `Watch Drop`), zebra/hover row highlight, compact pagination bar (`Showing 1–25 of 10,000`).
- **Form Controls:** Accessible range sliders with live numeric readout (Rules Studio), toggle switches with explicit `ON/OFF` text, search input with clear (`×`) button, dropdown filters.
- **Modal & Drawer:** Centered `CustomerFlowModal` (`max-width: 520px`, backdrop blur) and right-anchored `CustomAccountDrawer` (`width: 440px`).
- **Feedback:** Non-blocking bottom-right toast notifications (`Success`, `Error`, `Info`), skeleton loaders for table/cards, and helpful empty-state panels.

---

## 18. Technical Requirements

- **Frontend (Preserve & Upgrade Existing Stack):**
  - React `18.3+` (plain JavaScript `.jsx` / `.js` per existing repo convention), Vite, `lucide-react`.
  - Reuse and refactor `customer-churn-analytics/frontend/` structure (`App.jsx`, `WorkspaceShell`, `SubscriberQueueTab`, `RulesStudioTab`, `RoiAndAuditTab`, `CustomerFlowModal`, `StorefrontPage`, `LoginPage`).
  - Add client-side pagination/virtualization so 10,000 rows render smoothly with zero UI lag.
- **Backend (Upgrade Existing FastAPI Pattern):**
  - Python `3.11+`, **FastAPI**, **Pydantic v2**, **pandas**, **scikit-learn** (LogisticRegression), **SQLite3** (local persistence for prototype).
  - Refactor `antigravity/retention_mvp/app/` into a clean `backend/` service that loads `netflix_asia_raw_user_data.csv` on startup.
- **Testing:**
  - Frontend: Node built-in `node:test` (`frontend/tests/engine.test.mjs`) for rule/scoring parity.
  - Backend: `pytest` / `unittest` (`backend/tests/test_api.py`) for CSV ingestion, scoring, recommendation logic, and SQLite logging.

---

## 19. System Architecture

```mermaid
flowchart LR
    subgraph Client["React 18 + Vite SPA (Frontend)"]
        SF["Public Storefront"]
        WS["Workspace Shell (Queue / Rules / ROI / Data)"]
        MOD["Customer Preview Modal"]
    end

    subgraph Server["FastAPI Backend (Python 3.11)"]
        ING["CSV Ingestion & Schema Validator"]
        ML["Churn Probability Scorer (LogReg + Prior Calibration)"]
        REC["Retention Recommendation Engine (Rules + Net EV)"]
        ROI["INR / APAC Economics & SaaS Revenue Calculator"]
    end

    subgraph Storage["Local Data & Persistence"]
        CSV[("netflix_asia_raw_user_data.csv (10k x 44)")]
        DB[("SQLite: keeploop.db (policy, decision_logs, uploads)")]
    end

    WS <-->|"REST JSON / CSV Upload"| Server
    ING <--> CSV
    ING --> ML --> REC --> ROI
    REC <--> DB
    ROI <--> DB
```

- **Deployment & Hosting (Prototype):** Local single-command dev run (`uvicorn` on `:8000` + Vite on `:5173` with `/api` proxy), or single-container Docker deployment (FastAPI serving compiled Vite `dist/` static assets) suitable for Render / Railway / Fly.io.
- **Offline Fallback Mode:** If the backend is unavailable during a live classroom/investor demo, the frontend should gracefully support an in-browser deterministic JS fallback engine on a bundled sample subset while displaying a clear *"Demo Offline Mode"* indicator.

---

## 20. Database Specification (SQLite `keeploop.db`)

*(Replaces the legacy empty `retention.db` tables with a schema aligned to KeepLoop's 44-column dataset and approval workflow.)*

### Table 1: `datasets`
| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | `PRIMARY KEY AUTOINCREMENT` | Dataset upload ID |
| `filename` | `TEXT` | `NOT NULL` | Original CSV filename |
| `row_count` | `INTEGER` | `NOT NULL` | Validated row count (e.g. `10000`) |
| `india_row_count` | `INTEGER` | `NOT NULL` | Count of `Country == 'India'` rows |
| `uploaded_at` | `TEXT` | `NOT NULL` | ISO-8601 UTC timestamp |
| `is_active` | `INTEGER` | `DEFAULT 1` | `1` for active workspace dataset |

### Table 2: `policy_configs`
| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | `PRIMARY KEY AUTOINCREMENT` | Policy version ID |
| `workspace_name` | `TEXT` | `NOT NULL` | Workspace identifier |
| `enable_partner_gate` | `INTEGER` | `DEFAULT 1` | Block direct coupons on Partner Package |
| `enable_payment_gate` | `INTEGER` | `DEFAULT 1` | Block coupons on Failed / On Hold accounts |
| `enable_early_churn_gate` | `INTEGER` | `DEFAULT 1` | Block coupons on `< min_tenure_months` / repeat cancels |
| `min_tenure_months` | `INTEGER` | `DEFAULT 3` | Tenure floor (`1–12`) |
| `serial_cancel_min` | `INTEGER` | `DEFAULT 1` | Prior cancel threshold (`1–5`) |
| `yes_threshold` | `INTEGER` | `DEFAULT 65` | High-risk score cutoff (`40–90`) |
| `nudge_threshold` | `INTEGER` | `DEFAULT 40` | Medium-risk nudge cutoff (`15–60`) |
| `max_credit_pct` | `INTEGER` | `DEFAULT 20` | Max temporary credit % (`5–25`) |
| `updated_by_role` | `TEXT` | `NOT NULL` | Role that saved the policy |
| `updated_at` | `TEXT` | `NOT NULL` | ISO-8601 UTC timestamp |

### Table 3: `decision_logs`
| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | `PRIMARY KEY AUTOINCREMENT` | Log ID |
| `account_id` | `TEXT` | `NOT NULL` | Foreign reference to `Account ID` (`APAC-IN-00001`) |
| `churn_probability` | `REAL` | `NOT NULL` | Calibrated `0.0–1.0` probability |
| `priority_score` | `INTEGER` | `NOT NULL` | `0–100` composite score |
| `exit_reasons_json` | `TEXT` | `NOT NULL` | JSON array of active exit driver tags |
| `recommended_action` | `TEXT` | `NOT NULL` | Engine-selected offer code |
| `final_action` | `TEXT` | `NOT NULL` | Operator-approved or overridden offer code |
| `decision_status` | `TEXT` | `NOT NULL` | `APPROVED`, `OVERRIDDEN`, `DISMISSED` |
| `override_reason` | `TEXT` | `NULLABLE` | Required when `decision_status == 'OVERRIDDEN'` |
| `expected_net_saved_inr` | `REAL` | `NOT NULL` | Calculated net retained INR |
| `operator_role` | `TEXT` | `NOT NULL` | Role performing the action |
| `created_at` | `TEXT` | `NOT NULL` | ISO-8601 UTC timestamp |

---

## 21. API Specification

### 21.1 Existing Legacy Endpoints (For Reference Only — Do Not Carry Over Legacy CSV Logic)
The archived `antigravity/retention_mvp/app/main.py` previously exposed `GET /api/health`, `GET /api/sample-customers`, `GET /api/simulation`, `POST /api/decide`, `GET /api/decisions`, `GET /api/experiments`, and `POST /api/experiments`.

### 21.2 Proposed KeepLoop REST API (FastAPI `/api/v1/...`)

| Method & Endpoint | Status | Purpose | Key Request Params / Body | Response Payload | Error Codes |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `GET /api/v1/health` | **Proposed (Upgraded)** | Service & dataset health check | None | `{ status, active_dataset, row_count, model_loaded }` | `500` |
| `POST /api/v1/datasets/upload` | **Proposed (New)** | Upload & validate a 44-column APAC CSV | `multipart/form-data` (`file`) | `{ dataset_id, row_count, india_count, calibration_summary }` | `400` (missing columns), `413` |
| `GET /api/v1/datasets/audit` | **Proposed (New)** | Return calibration stats for active CSV | None | `{ status_counts, india_arpu_inr, payment_fail_rate, missing_counts, duplicate_count }` | `404` |
| `GET /api/v1/subscribers` | **Proposed (New)** | Paginated, filtered, scored & recommended accounts | `page`, `page_size`, `search`, `country`, `plan`, `status`, `exit_reason`, `action`, `india_only` | `{ total, page, items: [{ account_id, country, plan, monthly_price, currency, churn_probability, priority_score, exit_reasons, recommended_action, rationale, offer_cost_inr, expected_net_saved_inr, decision_status }] }` | `400`, `500` |
| `POST /api/v1/subscribers/simulate` | **Proposed (Upgraded)** | Score & recommend for a custom subscriber | JSON subscriber fields + optional `policy` | `{ churn_probability, priority_score, exit_reasons, recommended_action, fallback_action, rationale, customer_modal_payload }` | `422` |
| `GET /api/v1/policy` | **Proposed (New)** | Fetch active Rules Studio policy | None | Policy object (`enable_partner_gate`, `yes_threshold`, etc.) | `500` |
| `PUT /api/v1/policy` | **Proposed (New)** | Update policy & recalculate impact | JSON policy fields + `updated_by_role` | `{ policy, portfolio_impact_summary }` | `422` |
| `POST /api/v1/decisions` | **Proposed (Upgraded)** | Log operator Approve / Override / Dismiss | `{ account_id, final_action, decision_status, override_reason, operator_role }` | `{ id, status: "saved", updated_kpis }` | `400`, `422` |
| `GET /api/v1/decisions/export` | **Proposed (New)** | Download approved decisions as CSV | Optional `status=APPROVED` | `text/csv` attachment | `404` |
| `GET /api/v1/roi/summary` | **Proposed (New)** | Blanket vs. KeepLoop ROI + SaaS revenue model | `india_only`, `churn_cut_bps`, `saas_clients`, `platform_fee_inr`, `perf_share_pct` | `{ blanket_cost_inr, keeploop_cost_inr, net_saved_inr_cr, startup_arr_inr_cr, sources }` | `400` |

---

## 22. Development Roadmap (Aligned to Friday, Dec 11, 2026 Deadline)

- **Phase 1 — Backend Data, Scoring & Recommendation Engine (Day 1 / Dec 9–10):**
  1. Place `netflix_asia_raw_user_data.csv` in `backend/data/`.
  2. Build FastAPI loader, 44-column validator, FX normalizer, and calibration audit endpoint.
  3. Implement calibrated churn probability scorer + multi-label exit-driver tagger + 7-rule Retention Recommendation Engine (`BR-01`..`BR-07`).
  4. Wire SQLite `keeploop.db` (`datasets`, `policy_configs`, `decision_logs`) and write `pytest` unit tests.
- **Phase 2 — Frontend Upgrade & Full Wiring (Day 2 / Dec 10–11):**
  1. Rebrand existing `customer-churn-analytics/frontend/` to **KeepLoop** (clean `#F8FAFC` / `#0F172A` / `#DC2626` + `#2563EB` palette).
  2. Connect `SubscriberQueueTab` to `GET /api/v1/subscribers` with pagination, search, filters, `Approve`/`Override`, and CSV export.
  3. Connect `RulesStudioTab` to `PUT /api/v1/policy` with live portfolio recalculation.
  4. Upgrade `CustomerFlowModal` to render all 5 dynamic end-user variants with honest next-billing terms and 1-click cancel.
  5. Upgrade `RoiAndAuditTab` with Blanket vs. KeepLoop comparison, KeepLoop B2B SaaS Revenue Calculator, and the 7 verified primary sources.
- **Phase 3 — Verification & Demo Readiness (Friday, Dec 11):**
  1. Run automated backend + frontend test suites.
  2. Walk through all 4 teammates' demo scripts on the live running prototype.

---

## 23. Testing and Acceptance Criteria

| Test ID | Area | Acceptance Criterion |
| :--- | :--- | :--- |
| **AC-01** | Data Integrity | Uploading `netflix_asia_raw_user_data.csv` loads `10,000` rows with `0` crashes, reports `India Mean ARPU = ₹224.35`, `Canceled = 2.50%`, `On Hold = 2.33%`, and handles all structural nulls safely. |
| **AC-02** | Gate Enforcement | 100% of `Billing Channel == "Partner Package"` rows receive `Offer Cost = ₹0`; 100% of `Last Payment Status == "Failed"` / `Account Status == "On Hold"` rows receive `UPI AutoPay Retry` at `₹0` coupon when Payment Gate is enabled. |
| **AC-03** | Multi-Reason Overlap | An account with both `Watch Minutes` drop (`Standard ₹499`) and `Payment Failures Last 90 Days >= 1` displays **both** exit tags, while Rule 2 (`UPI AutoPay Retry`) takes precedence for the primary action. |
| **AC-04** | Rules Studio Live Update | Changing `yes_threshold` or `max_credit_pct` in Rules Studio immediately updates recommended actions and projected savings across all `10,000` rows without stale state or division-by-zero errors. |
| **AC-05** | Approval & Persistence | Approving or overriding a row persists to SQLite `decision_logs`, survives page reload, and appears in `GET /api/v1/decisions/export`. |
| **AC-06** | Customer Preview Modal | Opening Preview on any account displays the matching offer variant, exact local currency/plan, `Last Title Watched`, and a visible `Continue to Cancel` button. |
| **AC-07** | Responsiveness & A11y | Zero horizontal page overflow at `1440px`, `1024px`, and `390px` viewports; all interactive elements keyboard-accessible; WCAG AA contrast verified. |

---

## 24. Assumptions and Decision Log

| ID | Decision | Type | Reasoning & Evidence | Source Reference | Confidence | Needs Confirm? |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **DEC-01** | Official product name is **KeepLoop** (retiring `RetentionOS India`). | **Verified Fact** | Mentor rejected unexplained `OS` on Dec 8; team confirmed `KeepLoop` on Dec 9. | `Team Catch-up.txt` (01:52), `KeepLoop-Pitch-Deck.html` | High | No |
| **DEC-02** | Center problem framing on **"Giving discounts is not the only way to retain customers"** and remove unbacked `3.2%` discount claim. | **Verified Fact** | Mentor explicitly flagged `3.2%` vs `46.9%` as unbacked synthetic claim on Dec 9 and gave the exact headline phrasing. | `Team Catch-up.txt` (04:25–11:02) | High | No |
| **DEC-03** | Use `netflix_asia_raw_user_data.csv` (10,000 rows × 44 cols) as the sole active subscriber dataset. | **Verified Fact** | Calibrated to `2.50%` churn & `₹224.35` India ARPU; legacy Kaggle CSV permanently removed per user instruction. | `netflix_asia_raw_user_data.csv`, User instruction | High | No |
| **DEC-04** | Use lightweight Role-Based Workspace Access instead of full sign-up/password auth for MVP. | **Recommendation** | Eliminates demo friction while showcasing B2B role governance; full SSO deferred to Phase 3. | Sprint Week 2 prototype goal | High | No |
| **DEC-05** | Add `Partner-Package` gate (`BR-01`) ahead of payment/discount rules. | **Source-Derived** | `21.6%` (`2,160` rows) of the dataset are billed via telco/ISP partners (`Jio`, `Airtel`, `Vi`, `ACT Fibernet`), where direct billing coupons cannot be applied. | `netflix_asia_raw_user_data.csv` | High | No |
| **DEC-06** | Include an **Illustrative** KeepLoop B2B SaaS Revenue Calculator on `/app/roi`. | **Assumption / Recommendation** | Mentor repeatedly asked *"Where is the revenue?"* and requested concrete numbers; exact SaaS pricing tiers are not yet finalized by the team. | `Team Catch-up.txt` (15:13–15:39), Dec 8 Transcript | Medium | **Yes** (team to lock final SaaS pricing) |

---

## 25. Unresolved Questions and Risks

1. **KeepLoop SaaS Pricing Tiers (Needs Team Confirmation):** Exact monthly license fee and/or % share of saved MRR should be agreed upon by all 4 founders before Friday's pitch (currently modeled as configurable inputs in the ROI tab).
2. **Dataset Date Offset:** `Last Watch Date` ends `2026-11-07` while `Last Payment Date` runs to `2026-12-07`. The coding agent MUST anchor recency calculations to `max(Last Watch Date)` (`2026-11-07`) rather than system clock date.
3. **Reference UI Chat Button:** In the Dec 8 transcript, a teammate briefly mentioned *"There is this chat button. Lower right corner"* from an earlier mentor-shared layout. Confirm with the team whether a lightweight **AI Policy/Data Assistant chat button** in the bottom-right corner should be added as a secondary helper or omitted for Week 2 MVP.
4. **Live ML Training vs. Deterministic Scoring:** Ensure the Logistic Regression model does not leak target columns (`Account Status`, `Cancellation Request Date`, `Membership End Date`) into training features—train strictly on behavioral/billing/plan features.

---

## 26. Instructions for the AI Development Agent

1. **Read This Blueprint First — Do Not Invent Data or Metrics:** Use `netflix_asia_raw_user_data.csv` (10,000 rows × 44 columns) and the 7 verified source groups in Section 4 exclusively. Never fabricate external statistics or reintroduce the deleted legacy Kaggle CSV.
2. **Preserve Existing Strengths:** Build upon the React 18 + Vite + `lucide-react` frontend (`customer-churn-analytics/frontend/`) and FastAPI + SQLite backend pattern (`antigravity/retention_mvp/app/`), updating all branding to **KeepLoop**.
3. **Prioritize the Recommendation Engine:** The #1 missing component from the Dec 9 mentor review is **Step 3 — the Retention Offer Recommendation Engine** (`BR-01` through `BR-07` + Expected Net Saved Value + Approve/Override workflow). Build and test this first.
4. **Guard Against Multi-Currency Bugs:** Never sum `Monthly Price` across currencies without FX normalization or an `India Only (INR)` filter.
5. **Enforce Anti-Dark-Pattern Preview UX:** Every variant of `CustomerFlowModal` must show clear next-billing terms and a 1-click `Continue to Cancel` button.
6. **Verify Before Handoff:** Run both backend `pytest` and frontend `node --test` + `vite build`, verify `10,000` rows load in `< 3s`, and confirm all 7 Acceptance Criteria (`AC-01`..`AC-07`) pass.

---

## Appendix A: Accompanying Files Required for Website Development

Provide these original files alongside `WEBSITE_PRODUCT_BLUEPRINT.md` when handing off to the AI coding agent:
1. **`netflix_asia_raw_user_data.csv`** *(Mandatory — primary 10,000-row APAC dataset)*
2. **`customer-churn-analytics/frontend/`** *(Recommended — reusable React 18 + Vite components, `decisionEngine.js`, `retentionData.js`, `global.css`, `engine.test.mjs`)*
3. **`antigravity/retention_mvp/app/`** *(Optional reference — FastAPI + SQLite + `LogisticRegression` structure; do not copy legacy CSV references)*
4. **`KeepLoop-Pitch-Deck.html`** & **`README.md`** *(Copy & primary citation reference)*

## Appendix B: Sample Records from `netflix_asia_raw_user_data.csv` (Verbatim)

| Account ID | Country | Status | Plan | Monthly Price | Currency | Billing Channel | Payment Method | Last Payment Status | Watch Min (30d / Prev 30d) | Last Title Watched |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `APAC-IN-00001` | India | Active | Standard | `499.0` | `INR` | Partner Package (`Jio`) | Partner Carrier Billing | Included in Partner Bill | `1233` / `1434` | Heeramandi: The Diamond Bazaar: Season 1 |
| `APAC-IN-00002` | India | Active | Mobile | `149.0` | `INR` | Partner Package (`ACT Fibernet`) | Partner Carrier Billing | Included in Partner Bill | `844` / `785` | Single's Inferno: Season 4 |
| `APAC-IN-00003` | India | Active | Mobile | `149.0` | `INR` | Direct Netflix Billing | UPI AutoPay | Paid | `935` / `977` | Demon Slayer: Kimetsu no Yaiba |
