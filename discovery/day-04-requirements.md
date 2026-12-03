# Retention Decision Framework & Incentive Logic

- **Context:** B2B Retention Decision Engine for Streaming Platforms (Netflix SVOD Case Study — FY2025 SEC 10-K, Antenna, Recurly/Recurflux, Deloitte, Kantar & Hub Research)
- **Target Buyer:** Product Monetization & Data Teams at Streaming Platforms (B2B workflow automation)
- **Purpose:** Define a single automated customer score (`Yes` vs. `No`), pre-churn triggers, competitive & price-sensitivity rules, As-Is vs. Target economics, and plain-language offer routing.

---

## 1. Do You Want to Retain a Customer? (`Yes` vs. `No` — Quantitative Rule)

**Short answer: No—not every customer.**

![Yes vs. No Quantitative Rule & Exclusion Gates](../assets/gifs/d4-01-yes-no-exclusion-gates.gif)
*Visual 1 — Why Blanket Retention Fails & How the 0–100 Score Splits Yes vs. No ([30fps MP4](../assets/videos/d4-01-yes-no-exclusion-gates.mp4))*

At **325M+** ending paid subscribers ([Netflix FY2025 Form 10-K via PublicNow](https://www.publicnow.com/view/4986B968A6E41A2D1103C648142FF1C7793811F5)) and **6.27M–7.83M** gross exits/month (modeled at **2.0%–2.5%** monthly churn on **313.31M** FY2025 avg base; [Antenna](https://www.antenna.live/insights/a-whole-new-netflix)), you cannot review customers manually or hand discounts to everyone:
- **Billing failures are not voluntary cancellations:** **30%–38%** of digital media churn is involuntary payment failure ([Recurly Benchmarks](https://recurly.com/research/churn-rate-benchmarks/)), with **3.0%/month** media card failure rates ([Recurflux](https://recurflux.com/resources/churn-benchmark)). Giving discounts here wastes margin when payment retries recover **55%–61%** ([Recurflux](https://recurflux.com/resources/churn-benchmark) | [Recurly](https://recurly.com/research/churn-rate-benchmarks/)).
- **Half of U.S. Netflix cancelers return naturally:** **50%** of canceled U.S. Netflix subscribers resubscribe within 12 months (**42%** by Month 6) ([Antenna 2025 Year in Review](https://cdn.prod.website-files.com/6756b521db09e280168a4cf3/699da4453c52c6c16fba9a45_Antenna%20x%20State%20of%20Subscriptions%20-%20Premium%20SVOD%202025%20Year%20in%20Review.pdf)), and **23%–33%** of U.S. streamers are serial churners canceling 3+ services in 2 years ([Churnkey](https://churnkey.co/blog/churn-rates-for-streaming-services) | [NextTV / Antenna](https://www.nexttv.com/news/yikes-33-of-premium-svod-subscribers-are-serial-churners-antenna-says)).

**Automated Numeric Decision Rule (`Yes` vs. `No`):**
To compare any two customers automatically, every eligible subscriber receives a single **0–100 Retention Priority Score** *prior* to churn:
- **`Score >= 65` -> `YES`:** Customer is at high voluntary risk and expected net retained value (`Remaining Months x Regional ARM - Offer Cost`) beats the offer cost and avoids high replacement marketing costs (acquisition costs **5x–25x** retention per HBR via [SearchLab](https://searchlab.nl/en/statistics/customer-retention-statistics-2026); Netflix spent **$3,301.31M** on Sales & Marketing in FY2025 per [Netflix Form 10-K](https://www.publicnow.com/view/4986B968A6E41A2D1103C648142FF1C7793811F5)).
- **`Score 40–64` -> `NO` to Paid Discount (Low-Cost Nudge Only):** Surface relevant content at **$0** discount cost.
- **`Score < 40` (or Gate Excluded) -> `NO`:** Do not offer a retention discount (route billing risks to payment recovery; let low-ROI/serial promo-gamers churn or pause).

---

## 2. Why and How to Decide: Pre-Churn Triggers, Competition & Single Score

Decisions must fire **before** churn occurs. Instead of labeling past "voluntary vs. involuntary churn," the engine evaluates **pre-churn triggers**, engagement, competition, and price sensitivity, then collapses them into **one automated number**.

![Pre-Churn Score Engine, Triggers, Competition & Sensitivity](../assets/gifs/d4-02-score-triggers-competition.gif)
*Visual 2 — Exclusion Gates, Pre-Churn Triggers, Competition & Price Sensitivity into One 0–100 Score ([30fps MP4](../assets/videos/d4-02-score-triggers-competition.mp4))*

### Step A — Pre-Score Exclusion Gates (Run Prior to Scoring)
1. **Billing-Risk Gate (`NO` to Discounts):** Triggered when a user disables auto-pay, has an expiring card, or hits a soft payment decline prior to renewal. Routed strictly to payment recovery, not promos.
2. **Promo-Abuse Gate (`NO` to Discounts):** Triggered if a subscriber has **>= 3 cancellations in 2 years** ([Churnkey](https://churnkey.co/blog/churn-rates-for-streaming-services)) or **< 3 months tenure** (MVP abuse guardrail). Routed to frictionless pause without discounts.

### Step B — Single 0–100 Composite Retention Priority Score
*(MVP heuristic weights grounded in primary research drivers; exact internal Netflix ML cutoffs are proprietary.)*

| Scoring Pillar (Weight) | Primary Evidence & Benchmarks | How It Scores `Yes` vs. `No` |
| :--- | :--- | :--- |
| **1. Pre-Churn Intent Trigger (15 pts)** *(replaces post-hoc churn labels)* | Decisions occur **prior** to subscription end: auto-renew toggled off, cancel-flow page opened, or finishing a single-title franchise (**26%** cancel after finishing one specific show; [Churnkey](https://churnkey.co/blog/churn-rates-for-streaming-services)). | Higher points when cancel intent is active **and** the root trigger is voluntary (not a billing failure). |
| **2. Engagement Drop & Unit Value (35 pts)** *(merges Engagement & ARPU tier)* | Engagement drives plan tier and ARPU: **60–90s** browse abandonment without play and **75%–80%** recommendation-driven viewing ([ACM TMIS](https://ailab-ua.github.io/courses/resources/netflix_recommender_system_tmis_2015.pdf)); **49%** willing to cancel when discovery takes too long ([Digital Content Next](https://digitalcontentnext.org/research-archive/2025/)); regional ARM is **$17.20** UCAN vs. **$10.96** EMEA, **$8.01** LATAM, **$7.31** APAC ([Netflix 10-K](https://www.publicnow.com/view/4986B968A6E41A2D1103C648142FF1C7793811F5) \| [SQ Magazine](https://sqmagazine.co.uk/netflix-statistics/)). | Higher points for early engagement drops on high-ARM / long-tenure plans (e.g., UCAN); lower points if completely dormant with near-zero return odds. |
| **3. Competition: Price & Content Comparison (25 pts)** | **Rival pricing & bundles:** Disney+/Hulu/HBO Max bundle achieves **59%** 12-mo survival vs. **55%** standalone Netflix ([Antenna 2025](https://cdn.prod.website-files.com/6756b521db09e280168a4cf3/699da4453c52c6c16fba9a45_Antenna%20x%20State%20of%20Subscriptions%20-%20Premium%20SVOD%202025%20Year%20in%20Review.pdf)); multi-service bundles cut churn potential from **70% to 29%** ([Churnkey](https://churnkey.co/blog/churn-rates-for-streaming-services)). **Attention & content share:** **49%** rank Netflix #1 (down from **53%**, [Kantar](https://www.kantar.com/inspiration/technology/streaming-giants-netflix-and-disney-outperform)); being default app gives **6x** churn resistance ([Hub / TVTech](https://www.tvtechnology.com/insights/analysis/new-research-lays-out-streaming-services-best-defense-against-churn)); YouTube holds **14.2%** U.S. TV share vs. Netflix **7.8%** & FAST grew **+43% YoY** ([Vitrina](https://vitrina.ai/blog/global-streaming-platform-rankings-2026/) \| [SQ Magazine](https://sqmagazine.co.uk/netflix-statistics/)). | Higher points when a competitor launches a cheaper bundle/promotional price or rival hit content pulls viewing share below threshold. |
| **4. Price Sensitivity & Discount Sizing (25 pts)** | **3-part mechanic:** (a) **Competitor price delta** crossing switching threshold; (b) **Internal price hikes** (Jan 2025 U.S. hike lifted churn **+70 bps** from **1.8% → 2.5%**, [Antenna](https://www.antenna.live/insights/a-whole-new-netflix); **61%** say **+$5/mo** would cause cancel, [Deloitte](https://www.deloitte.com/us/en/about/press-room/deloitte-survey-digital-media-trends-consumption-habits.html)); (c) **Post-`Yes` discount sizing**: high-sensitivity users need a larger discount or **$8.99** ad-tier step-down, while low-sensitivity users accept a small perk. | Scores likelihood to stay *if* price relief is offered, and sets the **exact minimum discount** needed after `Yes` is chosen. |

---

## 3. How Many to Retain & Economic Prioritization (Lever 1 vs. Lever 2)

![Lever 1 Volume vs. Lever 2 Cost Guardrail Economics](../assets/gifs/d4-03-lever1-vs-lever2-economics.gif)
*Visual 3 — As-Is Exposure vs. -100 bps Profit Upside & Fixed-Cost Leverage ([30fps MP4](../assets/videos/d4-03-lever1-vs-lever2-economics.mp4))*

### Retention Economics: As-Is vs. Target (FY2025 Global Base: 313.31M Avg / 325M Ending Subs)
- **As-Is Baseline:** At **2.0%–2.5%** monthly churn ([Antenna](https://www.antenna.live/insights/a-whole-new-netflix)), Netflix loses **6.27M–7.83M** gross subscribers/month, exposing **$75.3M–$94.1M/month** (**$903.7M–$1,129.6M/year** exit ARR run-rate) at **$12.02** implied global ARM ([Netflix FY2025 Form 10-K](https://www.publicnow.com/view/4986B968A6E41A2D1103C648142FF1C7793811F5)).
- **Target Scenario (`-100 bps` Churn Reduction):**
  - Cutting **annual** churn by `1%` retains **~3.13M–3.25M** subscriber-years = **`+$451.8M/year` revenue** and **`+$133.3M` (29.49% blended margin) to `+$384.1M` (~85% incremental contribution margin) operating profit** (computed from FY2025 Form 10-K).
  - Cutting **monthly** churn by `1%` (`2.5% → 1.5%` on 325M base) compounds over 12 months to **`+$2,537.5M` cumulative revenue** and **`+$748.3M–$2,156.9M` operating profit** (computed from FY2025 Form 10-K).

### Why Lever 1 (Retain More Users) Beats Lever 2 (Cut Cost per Save)
1. **High fixed-cost leverage:** **$23.28B** in content cost of revenues and **$5.28B** in tech & G&A do not rise per retained household ([Netflix FY2025 Form 10-K](https://www.publicnow.com/view/4986B968A6E41A2D1103C648142FF1C7793811F5)), so each saved user contributes **~85%** incremental margin on **$12.02/mo** global (**$17.20/mo** UCAN) ARM while avoiding **5x–25x** acquisition replacement costs ([SearchLab / HBR](https://searchlab.nl/en/statistics/customer-retention-statistics-2026)).
2. **Scope exclusion (Lever 2 as cost guardrail):** Rather than dropping arbitrary headcount, we exclude **30%–38%** billing failures ([Recurly](https://recurly.com/research/churn-rate-benchmarks/)) and **23%–33%** serial promo-chasers ([Churnkey](https://churnkey.co/blog/churn-rates-for-streaming-services) | [NextTV](https://www.nexttv.com/news/yikes-33-of-premium-svod-subscribers-are-serial-churners-antenna-says)) from discounts, funding Lever 1 without inflating **$3,301.31M** S&M spend.

---

## 4. What Action to Take (`Yes` Offers vs. `No` / Non-Discount Flows)

All headings below state **exactly what happens** in plain language—and clearly separate active **`Yes` Retention Offers** from **`No` (Do Not Discount)** paths:

![Plain-Language Retention Offer, Nudge, Recovery & Pause Routing](../assets/gifs/d4-04-plain-offer-routing.gif)
*Visual 4 — Plain-Language Offer, $0 Content Nudge, Billing Recovery & Pause Routing ([30fps MP4](../assets/videos/d4-04-plain-offer-routing.mp4))*

```mermaid
flowchart LR
    D{"Automated Decision"} -- "YES (Score >= 65)" --> Y1["1. Switch to $8.99 Ad Tier or Lower Plan"]
    D -- "YES (Score >= 65)" --> Y2["2. Give Price-Sensitivity-Matched Discount"]
    D -- "Score 40–64 ($0 Nudge)" --> Y3["3. Show Relevant Upcoming Releases on Home Screen"]
    D -- "NO to Discount (Billing Trigger)" --> N1["A. Auto-Retry & 1-Click Card Update (No Discount)"]
    D -- "NO to Discount (Seasonal / Serial)" --> N2["B. Pause Membership & Keep Watchlist (No Discount)"]
```

### If Answer Is `YES` (Active Retention Offers — Score >= 65)
- **Switch to the $8.99 Ad-Supported Plan:** Move price-sensitive users from **$19.99** Standard to **$8.99** Ads instead of losing them completely (**~50%** of U.S. gross adds in Jan–May 2025 chose the ad tier per [Antenna](https://www.antenna.live/insights/a-whole-new-netflix); Netflix ad-tier AVOD ranked among top Q2 2025 gainers while ad-free SVOD lost share per [Kantar](https://www.kantar.com/inspiration/technology/us-video-streaming-market-contraction-in-q2-2025); tier pricing per [TheStreet](https://www.thestreet.com/technology/netflix-ceos-comments-suggest-a-price-hike-is-coming)).
- **Give a Discount Sized to Price Sensitivity:** Offer a larger temporary discount only to highly price-sensitive users (e.g., those impacted by **+$2–$5** hikes; [Deloitte](https://www.deloitte.com/us/en/about/press-room/deloitte-survey-digital-media-trends-consumption-habits.html)), and a small perk or minimal discount to less sensitive users—never one flat discount for everyone.

### If Score Is `40–64` ($0-Cost Re-Engagement Only)
- **Show Relevant Upcoming Releases on the Home Screen:** For users whose watch hours dropped or who spend **> 60–90 seconds** browsing without clicking ([ACM TMIS](https://ailab-ua.github.io/courses/resources/netflix_recommender_system_tmis_2015.pdf)), highlight new seasons or titles matching their watch history (**75%–80%** of Netflix viewing comes from recommendations; [ACM TMIS](https://ailab-ua.github.io/courses/resources/netflix_recommender_system_tmis_2015.pdf)) and use weekly-episode drops where possible (**+8 percentage point** post-finale retention lift seen on *The Pitt*; [Antenna 2025](https://cdn.prod.website-files.com/6756b521db09e280168a4cf3/699da4453c52c6c16fba9a45_Antenna%20x%20State%20of%20Subscriptions%20-%20Premium%20SVOD%202025%20Year%20in%20Review.pdf)).

### If Answer Is `NO` to Discounts (Separate Recovery & Pause Flows)
- **Auto-Retry Failed Payments & Send a 1-Click Card Update Link:** For expired cards or disabled auto-pay, fix the payment method with automated retries and card-updater tech instead of offering discounts (lifts 30-day recovery from **22%** median to **55%–61%**; [Recurflux](https://recurflux.com/resources/churn-benchmark) | [Recurly](https://recurly.com/research/churn-rate-benchmarks/)).
- **Let Seasonal Viewers Pause Without Discounts (Keep Watchlist Intact):** For single-show or seasonal viewers where retention is `No` during off-months, let them pause with one click while saving their profile and watchlist (**3 in 4** subscribers who pause return, [Churn.io](https://www.churn.io/blog/state-of-subscription-fatigue-churn); **50%** of U.S. Netflix cancels win back within 12 months, [Antenna 2025](https://cdn.prod.website-files.com/6756b521db09e280168a4cf3/699da4453c52c6c16fba9a45_Antenna%20x%20State%20of%20Subscriptions%20-%20Premium%20SVOD%202025%20Year%20in%20Review.pdf)).

---

## 5. Summary Checklist for Prototype & Algorithm
- **Run a single automated 0–100 score prior to churn** (no manual multi-criteria guesswork).
- **Separate billing triggers and serial promo-chasers before offering discounts.**
- **Include competitor price/content shifts and size discounts to each user's price sensitivity.**
- **Track Net Retained MRR (`Saved Revenue - Offer Cost`)** to prove Lever 1 impact in the Streamlit prototype.
