# Customer Churn Analytics — B2B Retention Decision Engine (Netflix SVOD Case)

**BYOX 2026 Product Sprint — Problem Discovery, Retention Economics & MVP Architecture**

---

## 1. B2B Product & Target Customer

![B2B Decision Engine Overview](assets/gifs/rm-01-b2b-engine-overview.gif)
*Visual 1 — B2B Workflow Automation & Target Buyer Overview ([30fps MP4](assets/videos/rm-01-b2b-engine-overview.mp4))*

- **Business Model:** **B2B SaaS / Workflow Automation** (similar to enterprise IT/analytics platforms like ServiceNow that sell automation and decision engines to businesses, not directly to end consumers).
- **Target Customer:** **Product Monetization, Growth, and Data Science teams at SVOD streaming platforms** (anchored on Netflix as the primary market case study).
- **Core Problem:** Streaming platforms face tens of millions of annual exits, yet **50% of canceled U.S. Netflix subscribers resubscribe within 12 months** ([Antenna 2025 Year in Review](https://cdn.prod.website-files.com/6756b521db09e280168a4cf3/699da4453c52c6c16fba9a45_Antenna%20x%20State%20of%20Subscriptions%20-%20Premium%20SVOD%202025%20Year%20in%20Review.pdf)), and **30%–38% of digital media churn is involuntary payment failure** ([Recurly Benchmarks](https://recurly.com/research/churn-rate-benchmarks/)). Without an automated pre-churn scoring engine, platforms waste discounts on users who have card issues or would return on their own, while losing high-value, savable subscribers to price shocks and rival bundles.

---

## 2. Team Profile & Ownership
| Team Member | Role & Area | Responsibilities |
| :--- | :--- | :--- |
| **Melvin** | Research | Market sizing, primary source verification, churn economics & unit benchmarks |
| **Sarang** | Research | Competitive benchmarking, behavioral triggers, cohort & retention framework |
| **Shafi** | Frontend & Prototype | Python / Pandas / Streamlit UI design, interactive scoring dashboard & code ownership |
| **Naman** | Frontend & Prototype | Frontend layout, user-flow visualization, Streamlit components & code ownership |

---

## 3. Market Size & As-Is vs. Target Retention Economics

### Market Scale (Netflix Primary Benchmark)

![FY2025 Market Scale, Regional ARPU & Churn Benchmarks](assets/gifs/rm-02-market-scale-and-levers.gif)
*Visual 2 — FY2025 Market Scale, Regional ARM Spread & Monthly Churn vs. SVOD Avg ([30fps MP4](assets/videos/rm-02-market-scale-and-levers.mp4))*

- **Paid Subscriber Base:** **325M+** ending paid memberships in Q4 2025 (up from **301.63M** in Q4 2024; **313.31M** FY2025 midpoint average) ([Netflix FY2025 Form 10-K via PublicNow](https://www.publicnow.com/view/4986B968A6E41A2D1103C648142FF1C7793811F5) | [SQ Magazine](https://sqmagazine.co.uk/netflix-statistics/)).
- **FY2025 Revenue & Margins:** **$45,183.04M** (~$45.18B) total revenue (**$3,765.25M/mo** avg MRR), **$13,326.60M** operating income (**29.49%** margin), **$23.28B** cost of revenues, **$5.28B** tech & G&A overhead, and **$3,301.31M** Sales & Marketing (7.3% of revenue) ([Netflix FY2025 Form 10-K via PublicNow](https://www.publicnow.com/view/4986B968A6E41A2D1103C648142FF1C7793811F5) | [TradingView 10-K](https://www.tradingview.com/news/tradingview:8c23d840ec8fa:0-netflix-inc-sec-10-k-report/) | [Moomoo 10-K](https://www.moomoo.com/news/notice/306355513/netflix-10-k-fy2025-annual-report)).
- **Regional ARPU (FY2024 Audited ARM):** Global **$11.70/mo** (FY2025 implied **$12.02/mo**); UCAN **$17.20/mo** (2.35x APAC), EMEA **$10.96/mo**, LATAM **$8.01/mo**, APAC **$7.31/mo** ([Netflix Form 10-K](https://www.publicnow.com/view/4986B968A6E41A2D1103C648142FF1C7793811F5) | [SQ Magazine](https://sqmagazine.co.uk/netflix-statistics/)).
- **Steady-State Monthly Churn:** **1.8%–2.5%** in the U.S. (**1.8%** Dec 2024 baseline; **2.5%** Jan 2025 price-hike spike; **2.0%** May 2025 normalized) vs. **4.6%** U.S. Premium SVOD category average ([Antenna — A Whole New Netflix](https://www.antenna.live/insights/a-whole-new-netflix) | [Antenna 2025 Year in Review](https://cdn.prod.website-files.com/6756b521db09e280168a4cf3/699da4453c52c6c16fba9a45_Antenna%20x%20State%20of%20Subscriptions%20-%20Premium%20SVOD%202025%20Year%20in%20Review.pdf)).

### The Two Retention Levers & Why Lever 1 Is Priority #1
When optimizing retention economics, a platform can pull two distinct levers:
1. **Lever 1 — Retention Volume (Primary Focus):** Keep *more* at-risk subscribers from churning at the same or lower total retention budget.
2. **Lever 2 — Cost per Retained Customer (Secondary Guardrail):** Lower the incentive/processing cost spent per retained subscriber (e.g., cutting wasteful promos on billing failures or serial churners).

#### As-Is vs. Target Comparison (Modeled on FY2025 Base: 313.31M Avg Subs, $12.02 Implied ARM)
| Metric | As-Is Baseline (2.0%–2.5% Monthly Churn) | Target Scenario (-100 bps Churn Reduction) | Source / Basis |
| :--- | :--- | :--- | :--- |
| **Monthly Gross Exits** | **6.27M** (at 2.0%) to **7.83M/mo** (at 2.5% hike spike) | **-3.13M to -3.25M** annual subscriber-years lost (at -100 bps annual) / **+18.25M** avg 12-mo base (at 2.5% → 1.5% monthly) | Computed from FY2025 10-K midpoint (313.31M / 325M) & [Antenna](https://www.antenna.live/insights/a-whole-new-netflix) |
| **Gross MRR / ARR Exposed** | **$75.3M–$94.1M/mo** (**$903.7M–$1,129.6M/yr** ARR run-rate) | **+$451.8M/yr** revenue (-100 bps annual) or **+$2,537.5M** 12-mo cumulative cohort revenue (-100 bps monthly) | Computed from FY2025 10-K ($45,183.04M rev; $3,765.25M MRR) |
| **Operating Profit Impact** | Baseline **29.49%** blended margin (**$13,326.60M**) | **+$133.3M–$384.1M/yr** (-100 bps annual) / **+$748.3M–$2,156.9M** over 12 mos (-100 bps monthly) | [Netflix FY2025 Form 10-K](https://www.publicnow.com/view/4986B968A6E41A2D1103C648142FF1C7793811F5) (29.49% blended vs. ~85% incremental margin) |
| **Acquisition vs. Retention Cost** | Consolidated S&M **$3,301.31M** (**7.3%** of rev); acquiring costs **5x–25x** retention; maintenance marketing up to **50% of ARPU** | Avoids high replacement marketing while using near-zero-cost saves (billing recovery + ad-tier step-down + content prompts) | [Netflix FY25 10-K](https://www.publicnow.com/view/4986B968A6E41A2D1103C648142FF1C7793811F5) · [SearchLab (HBR)](https://searchlab.nl/en/statistics/customer-retention-statistics-2026) · [Doug Shapiro / Antenna](https://dougshapiro.medium.com/to-everything-churn-churn-churn-b9044d376be) |
| **Involuntary Payment Recovery** | **3.0%/mo** media payment failure; **22%** median 30-day recovery | **55%–61%** top-quartile / optimized renewal recovery (**$0** promo discount needed) | [Recurflux Benchmarks](https://recurflux.com/resources/churn-benchmark) | [Recurly Benchmarks](https://recurly.com/research/churn-rate-benchmarks/) |

**Numeric Justification for Prioritizing Lever 1 over Lever 2:**
- Because **$23.28B** in content cost of revenues and **$5.28B** in tech & G&A are largely fixed per incremental household ([Netflix FY2025 Form 10-K](https://www.publicnow.com/view/4986B968A6E41A2D1103C648142FF1C7793811F5)), each saved subscriber retains **$12.02/mo** global ARM (**$17.20/mo** in UCAN, or **$860** gross lifetime revenue over 50 months) at roughly **~85% incremental contribution margin**, while avoiding **5x–25x** acquisition replacement costs ([SearchLab / HBR](https://searchlab.nl/en/statistics/customer-retention-statistics-2026)).
- Reducing churn by just 100 bps yields **$133.3M–$384.1M+** in annual operating income—orders of magnitude larger than shaving $0.50–$1.00 off an offer cost under Lever 2. Lever 2 is applied *secondarily* to eliminate wasted discounts on involuntary billing failures (**30%–38%** of churn, [Recurly](https://recurly.com/research/churn-rate-benchmarks/)) and serial promo-gamers (**23%–33%**, [Churnkey](https://churnkey.co/blog/churn-rates-for-streaming-services) / [NextTV-Antenna](https://www.nexttv.com/news/yikes-33-of-premium-svod-subscribers-are-serial-churners-antenna-says)).

---

## 4. Quantified & Visual User Journeys (Frame-by-Frame)

The four core journeys below show quantified segment shares from primary industry tracking (note: **payment failure is treated as billing recovery, not true voluntary churn**):

![Frame-by-Frame Quantified User Journeys](assets/gifs/rm-03-quantified-user-journeys.gif)
*Visual 3 — Frame-by-Frame Quantified User Journeys ([30fps MP4](assets/videos/rm-03-quantified-user-journeys.mp4))*

```mermaid
flowchart LR
    subgraph J1["Journey 1: Price-Sensitive Subscriber (61% cancel at +$5 hike; ~50% new U.S. adds pick Ad Tier)"]
        A1["1. Price hike (+$2–$3) or rival bundle gap"] --> A2["2. Visits cancel flow"]
        A2 --> A3["3. Score >= 65 & high price sensitivity"]
        A3 --> A4["4. Offer $8.99 Ad-Tier downgrade (ad-tier = top Q2'25 gainer) or sized discount"]
    end

    subgraph J2["Journey 2: Seasonal / Single-Title Binger (~23%–33% serial; 26% single-title)"]
        B1["1. Finishes target show / live event"] --> B2["2. Low engagement or <3 mo tenure"]
        B2 --> B3["3. Promo-abuse guardrail blocks discount (NO to promo)"]
        B3 --> B4["4. Frictionless Pause (75% return) or keep watchlist for 50% 12-mo win-back"]
    end
```

```mermaid
flowchart LR
    subgraph J3["Journey 3: Billing / Payment Failure (3.0%/mo failure; 30%–38% of exits — Not True Churn)"]
        C1["1. Pre-churn trigger: card expires / auto-pay off / soft decline"] --> C2["2. Gate blocks promo discount ($0 offer)"]
        C2 --> C3["3. Smart retry + tokenization + 1-click card refresh"]
        C3 --> C4["4. Lift recovery from 22% median to 55%–61% top quartile"]
    end

    subgraph J4["Journey 4: Retention / Growth Analyst (B2B Buyer Workflow)"]
        D1["1. Connects subscriber telemetry & billing signals"] --> D2["2. Automated 0–100 score runs daily prior to renewal"]
        D2 --> D3["3. Routes Yes (>=65), Content Nudge (40–64), No (<40), & Billing Recovery"]
        D3 --> D4["4. Tracks Net Retained MRR minus Offer Cost in Streamlit dashboard"]
    end
```

- **Segment Quantification Sources:** **61%** cancel on `+$5` hike ([Deloitte](https://www.deloitte.com/us/en/about/press-room/deloitte-survey-digital-media-trends-consumption-habits.html)); **~50%** of Jan–May 2025 U.S. gross adds chose the **$8.99** ad tier ([Antenna — Whole New Netflix](https://www.antenna.live/insights/a-whole-new-netflix) · [TheStreet](https://www.thestreet.com/technology/netflix-ceos-comments-suggest-a-price-hike-is-coming)); Netflix AVOD ranked among top Q2 2025 gainers while ad-free SVOD lost share ([Kantar Q2'25](https://www.kantar.com/inspiration/technology/us-video-streaming-market-contraction-in-q2-2025)); **23%–33%** serial churners & **26%** single-title exits ([Churnkey](https://churnkey.co/blog/churn-rates-for-streaming-services) · [NextTV / Antenna](https://www.nexttv.com/news/yikes-33-of-premium-svod-subscribers-are-serial-churners-antenna-says)); **75%** pause return rate ([Churn.io](https://www.churn.io/blog/state-of-subscription-fatigue-churn)); **50%** Netflix 12-mo win-back ([Antenna 2025](https://cdn.prod.website-files.com/6756b521db09e280168a4cf3/699da4453c52c6c16fba9a45_Antenna%20x%20State%20of%20Subscriptions%20-%20Premium%20SVOD%202025%20Year%20in%20Review.pdf)); **3.0%/mo** failure & **22% → 55%–61%** recovery ([Recurflux](https://recurflux.com/resources/churn-benchmark) · [Recurly](https://recurly.com/research/churn-rate-benchmarks/)).

---

## 5. Automated Pre-Churn Decision & Offer Flow

Full scoring logic, pre-churn triggers, competition factors, and plain-language offer rules are specified in [day-04-requirements.md](./discovery/day-04-requirements.md).

![Automated Decision Architecture & 6 Primary Evidence Sources](assets/gifs/rm-04-automated-decision-architecture.gif)
*Visual 4 — Automated Decision Pipeline & Primary Evidence Audit for Sections 5–6 ([30fps MP4](assets/videos/rm-04-automated-decision-architecture.mp4))*

```mermaid
flowchart TD
    S["Pre-Churn Trigger Detected (Prior to Renewal/Cancel)"] --> G1{"Billing / Card Failure Trigger?"}
    G1 -- "Yes (30%–38% of exits)" --> R1["NO to Discount -> Automated Retry & 1-Click Card Update (55%–61% recovery)"]
    G1 -- "No" --> G2{"Serial Churn / <3 Mo Tenure Guardrail?"}
    G2 -- "Yes (23%–33% serial)" --> R2["NO to Discount -> Frictionless Pause + Keep Watchlist"]
    G2 -- "No" --> SC["Compute 0–100 Retention Priority Score (Engagement + Price/Competition + Net Value + Trigger)"]
    SC -- "Score >= 65 (YES)" --> O1["Match Offer by Cause & Price Sensitivity:<br/>1. Switch to $8.99 Ad Tier or Sized Discount<br/>2. Show Matched Upcoming Titles"]
    SC -- "Score 40–64" --> O2["$0 Cost Action: Surface Relevant Shows on Home Row"]
    SC -- "Score < 40 (NO)" --> O3["No Offer -> Preserve Margin (50% 12-mo natural win-back pool)"]
```

---

## 6. Primary Data Sources & Evidence Audit

*(All market, financial, churn, and behavioral metrics are anchored in primary filings and industry research rather than Kaggle datasets.)*

| # | Primary Source | Link | Verified Metrics Used | Scope & Limitations |
| :--- | :--- | :--- | :--- | :--- |
| 1 | **Netflix FY2025 Form 10-K & Earnings Filings** | [PublicNow 10-K](https://www.publicnow.com/view/4986B968A6E41A2D1103C648142FF1C7793811F5) · [TradingView](https://www.tradingview.com/news/tradingview:8c23d840ec8fa:0-netflix-inc-sec-10-k-report/) · [Moomoo](https://www.moomoo.com/news/notice/306355513/netflix-10-k-fy2025-annual-report) | `$45,183.04M` FY25 rev, `29.49%` op margin, `$23.28B` content cost, `$5.28B` tech/G&A, `$3.30B` S&M, `301.63M` Q4'24 / `325M+` Q4'25 subs, regional ARM (`$17.20` UCAN vs. `$7.31` APAC) | Stopped quarterly sub & regional ARM disclosures in 2025; no public global churn or CAC split |
| 2 | **Antenna (2025 Year in Review PDF & Insights)** | [2025 Review PDF](https://cdn.prod.website-files.com/6756b521db09e280168a4cf3/699da4453c52c6c16fba9a45_Antenna%20x%20State%20of%20Subscriptions%20-%20Premium%20SVOD%202025%20Year%20in%20Review.pdf) · [Whole New Netflix](https://www.antenna.live/insights/a-whole-new-netflix) · [Adds & Ads PDF](https://cdn.prod.website-files.com/6756b521db09e280168a4cf3/682b949d9a5c6427b5166d8b_Antenna%20x%20State%20of%20Subscriptions%20-%20Adds%20and%20Ads.pdf) | `1.8%–2.5%` Netflix monthly churn, `55%` 12-mo survival vs. `59%` Disney+/Hulu/Max bundle, `50%` 12-mo win-back (`42%` M6), `40%+` returning share of gross adds, `~50%` ad-tier gross adds | U.S. direct-to-consumer transaction panel; excludes MVPD/telco bundles |
| 3 | **Recurly & Recurflux Payment Benchmarks** | [Recurly Benchmarks](https://recurly.com/research/churn-rate-benchmarks/) · [Recurflux Benchmarks](https://recurflux.com/resources/churn-benchmark) | `38%` involuntary churn share (`30%` in `$10–$25` ARPC), `3.0%/mo` media payment failure (`1.5x–2.0x` cross-border), `22%` median vs. `55%–61%` top recovery | Cross-industry digital media & streaming networks; not Netflix-specific |
| 4 | **Deloitte, Kantar & Hub Entertainment Research** | [Deloitte](https://www.deloitte.com/us/en/about/press-room/deloitte-survey-digital-media-trends-consumption-habits.html) · [Kantar Q2'25](https://www.kantar.com/inspiration/technology/us-video-streaming-market-contraction-in-q2-2025) · [Hub (TVTech)](https://www.tvtechnology.com/insights/analysis/new-research-lays-out-streaming-services-best-defense-against-churn) | `61%` cancel at `+$5` hike, `49%` view Netflix as primary (down from `53%`), `6x` churn resistance as default service, `+8%` ad-fatigue cancels | U.S./UK consumer survey samples |
| 5 | **Churnkey, Churn.io & SearchLab** | [Churnkey](https://churnkey.co/blog/churn-rates-for-streaming-services) · [Churn.io](https://www.churn.io/blog/state-of-subscription-fatigue-churn) · [SearchLab](https://searchlab.nl/en/statistics/customer-retention-statistics-2026) | Competitor churn (`3.5%–7.0%`), `23%` serial churners (`>=3` cancels in 2 yrs), `26%` single-title cancels, `75%` pause return rate, `5x–25x` CAC vs. retention | Aggregated U.S. streaming & subscription benchmarks |
| 6 | **Netflix Personalization (ACM TMIS) & Video QoE (Akamai/UMass)** | [ACM TMIS PDF](https://ailab-ua.github.io/courses/resources/netflix_recommender_system_tmis_2015.pdf) · [Fora Soft QoE](https://www.forasoft.com/learn/video-quality/articles-vqm/business-case-for-measuring-quality) | `60–90s` browse abandonment window, `75%–80%` recommendation-driven viewing, `2s` startup threshold (`+5.8%` abandonment per extra sec) | Internal/academic telemetry; exact ML inactivity cutoffs remain proprietary |

---

## 7. High-Level Current Status & Release Plan

![Team Ownership & 3-Phase Release Plan](assets/gifs/rm-05-team-status-release-plan.gif)
*Visual 5 — Parallel Team Tracks (Section 2) & 3-Phase Release Plan (Section 7) ([30fps MP4](assets/videos/rm-05-team-status-release-plan.mp4))*

**Current Parallel Focus:**
- **Research Track (Melvin & Sarang):** Primary-source benchmarking, competitive price/content delta analysis, and calibrating the 0–100 scoring model and As-Is vs. Target unit economics.
- **Frontend & Prototype Track (Shafi & Naman):** Building the visual Python + Pandas + Streamlit prototype (interactive subscriber score simulator, As-Is vs. Target ROI calculator, and offer-routing views).

```mermaid
flowchart LR
    R0["Phase 1: Discovery & Economics (Done)<br/>- B2B Scope & Primary Sources<br/>- As-Is vs. Target Math<br/>- 0–100 Scoring & Offer Rules"] --> R1["Phase 2: Visual Prototype (In Progress)<br/>- Streamlit Dashboard & UI Mockups<br/>- Score & Offer Simulator<br/>- Quantified Journey Views"]
    R1 --> R2["Phase 3: Functional MVP (Next)<br/>- Pandas Scoring Engine<br/>- Sensitivity-Based Discount Sizing<br/>- Net Retained MRR Tracker"]
```
