# RetentionOS — Commercial B2B Product Website & Workspace Design

- **Date:** 2026-12-03
- **Target Stack:** React 18 (JavaScript `.jsx` / `.js`), Vite, `lucide-react`
- **Location:** `customer-churn-analytics/frontend/`

## 1. Intent & Why
Replace the chart-heavy analytics dashboard look with a **real commercial B2B SaaS product website** (modeled after Shopify and ServiceNow) tailored to **Product Monetization, Growth, and Data Science teams** at SVOD streaming platforms (anchored on the FY2025 Netflix case study).

- **Non-Goals / Anti-Goals:**
  - Not a B2C consumer streaming clone.
  - Not a passive "graph website" of disconnected KPI boxes and charts.
  - Zero Kaggle metrics; 100% anchored in the 6 primary audited sources from `README.md` and `discovery/day-04-requirements.md`.

## 2. Approaches Considered
1. **Approach A — B2B Commercial Product Storefront + Workspace Auth + Workflow Studio *(Selected)***
   - Crisp commercial light-mode storefront (`/`): Hero with interactive live trigger widget, 4 product capability modules, 4 quantified user-journey showcases, commercial platform plans + Lever 1 ROI estimator, primary-source trust audit, and team/3-phase release roadmap.
   - B2B Team Sign-In (`/login`): Role-based entry (*Shafi / Naman — Frontend & Product*, *Melvin / Sarang — Research & Economics*, or custom platform workspace login).
   - Operational SaaS Studio (`/app`): Shopify-style **Subscriber Command Inbox**, **Customer Action Drawer + Live End-Subscriber Cancel/Pause/Card-Recovery Preview Modal**, **Policy & Scoring Rules Studio** (editable Exclusion Gates + `15/35/25/25` weights), and **Executive ROI & Source Audit**.
2. **Approach B — Consumer Streaming App + Studio Switcher *(Rejected)***
   - Looks like a B2C streaming UI on first load, violating the Mentor's strict B2B positioning rule.

## 3. Core Parameters & Data Contract
- **Macro India & APAC Baseline:** **₹3,769 Cr** FY25 RoC India operating revenue (`+32% YoY`, `₹314.08 Cr/mo` MRR), **₹85 Cr** net profit (`+63% YoY`), `14M` FY25 midpoint / `16M+` current India subs (`₹224.35/mo` blended ARPU), `148.2M` paid India OTT subs (`129.2M` CTV `+85% YoY`), and `30%` of Netflix global net adds from **Asia-Pacific (`APAC`)**.
- **India Plan Tiers:** Premium 4K `₹649`, Standard HD `₹499`, Basic HD `₹199`, Mobile `₹149` (vs. JioHotstar, Prime Video India, SonyLIV, ZEE5).
- **Step-A Exclusion Gates:**
  - Gate 1 (Billing Risk): Auto-pay off / expiring card (`30%–38%` exits, `3.0%/mo` failure) → `NO` to discounts → Automated retry + 1-click card updater (`22% → 55%–61%`).
  - Gate 2 (Promo Abuse): `>= 3` cancels in 2 yrs (`23%–33%` serial) OR `< 3` mo tenure → `NO` to discounts → Frictionless pause + keep watchlist (`75%` return, `50%` 12-mo win-back).
- **Step-B Single `0–100` Score:**
  - Pre-Churn Intent Trigger (`15 pts`) + Engagement Drop & Unit Value (`35 pts`) + Competition Price/Content (`25 pts`) + Price Sensitivity & Sizing (`25 pts`).
  - `>= 65` (`YES`): Switch to `₹199 Basic` or `₹149 Mobile` plan, or offer a discount sized to price sensitivity.
  - `40–64` (`₹0 Nudge`): Surface matched Hindi & regional releases (`75%–80%` rec share, `65%` local sign-ups).
  - `< 40` (`NO`): Preserve margin.
- **Team & Roadmap:** Melvin & Sarang (Research Track), Shafi & Naman (Frontend & Prototype Track); Phase 1 Done, Phase 2 Visual Prototype In Progress, Phase 3 Functional MVP Next.
