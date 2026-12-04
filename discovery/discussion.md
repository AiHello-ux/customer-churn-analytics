# Streaming Churn & Retention Engine — Global Business Pitch & Sprint Brief

- **Date:** Fri, 04 Dec 2026 (Day 5 — *Sprint Review 1: 1st Prototype Ready*)
- **Goal:** Keep paying streaming subscribers from canceling worldwide by matching the right retention action to each subscriber's real reason for leaving—without wasting discounts on accidental payment failures, natural returners, or repeat promo-chasers.

---

## 1. Product Offering

### The Problem We Solve
Streaming companies spend heavily to acquire new subscribers (estimated around **$100–$150 per new customer**), yet lose millions of paying users every month across global markets. At Netflix's scale—**325 million paid subscribers** by the end of 2025—roughly **2% monthly churn** equals about **6.5 million lost memberships every month** (and **~6 million/month** on a **300 million** base), while wider industry monthly churn ranges from **~2%–3% on major platforms** up to **5.5%+ across U.S. streamers** and even higher on smaller services[cite: 3, 5].

At the same time, viewing habits differ sharply across regions:
- **High-ARPU / mature markets (like UCAN and EMEA):** Subscribers pay higher monthly fees—Netflix's 2024 average monthly revenue per membership (ARM) was **$17.20 in UCAN** and **$10.96 in EMEA**—and face subscription fatigue as households juggle multiple paid apps and price hikes[cite: 4].
- **High-volume / price-sensitive markets (like India and broader APAC):** India had **216.5 million OTT subscriptions** in 2025 across an OTT audience of over **601 million viewers**, yet average revenue per user remained low at **~$7.30** (and Netflix's 2024 APAC ARM was **$7.31**), making low-cost tiers, mobile/ad plans, and retention vital because winning new paying users at low prices is tough[cite: 4].

Most platforms still make two costly mistakes when someone tries to leave:
- **Generic cancel screens or no tailored option:** Price-sensitive users or viewers between shows churn unnecessarily, even though **~23% of canceled users return within 3 months** and **~41% return within 12 months**[cite: 3].
- **Blanket discounts or hidden traps:** Roughly **34% of streaming churn is involuntary** (expired cards or failed payments, where payment retries/updaters recover **70%–91%** of cases without giving away discounts), and **~25% of U.S. streamers are serial churners** (3+ cancellations in 2 years). In markets like India, heavy-handed or dark-pattern cancellation flows also hurt consumer trust[cite: 3].

**Our Solution:** A retention decision engine that checks *why* a subscriber is at risk—price pressure, content/season pause, playback/UX friction, or payment failure—and picks the right response (a plan downgrade or ad-tier option, a temporary pause, a loyalty perk, or a payment retry) while blocking promo abuse and keeping terms transparent[cite: 3, 4].

### Target Customers
- **Who Buys Our Product:** Growth, retention, and revenue teams at subscription streaming platforms globally (global SVODs like Netflix and Prime Video, regional/sports OTTs like JioHotstar or ZEE5, and multi-market platforms across APAC, EMEA, LATAM, and the Americas) that want to protect recurring revenue without hurting margins[cite: 3, 4].
- **Which Subscribers Our System Handles:**
  - **Price-sensitive viewers** feeling squeezed by monthly cost or price hikes (cited by **36%–45%** of churners)[cite: 4].
  - **Rotational / "show-chasers" and seasonal viewers** who subscribe for a series or live/sports season and pause or cancel afterward (**32%** of U.S. viewers admit subscribing just to watch content and canceling)[cite: 3].
  - **Loyal long-term members** who benefit from proactive perks (like early access or relevant recommendations) before churn risk rises[cite: 4].
  - **Excluded / non-discount cases:** Involuntary failed-payment subscribers (routed to payment retries) and repeat promo abusers[cite: 3].

### Market Size
Here is how global streaming scale and regional differences frame the opportunity:
- **Global Streaming Market:** Valued around **$157.4 billion–$192 billion in 2025** and **$170.2 billion–$212.8 billion in 2026** across major industry trackers, with **Asia-Pacific** standing out as the fastest-growing region (projected **16.8% CAGR** through 2031) alongside large bases in North America and Europe.
- **Netflix Footprint Across Regions:** Netflix reached **325 million paid subscribers** and **$45.2 billion in FY2025 revenue** (with **2026 revenue guided at $50.7B–$51.7B** and **Q3 2026 quarterly revenue at $12.87B**), earning **$20.0B (44%) in UCAN**, **$14.5B (32%) in EMEA**, **$5.4B (12%) in APAC**, and **$5.4B (12%) in LATAM** in FY2025, with its last regional subscriber split (end-2024, **301.6M total**) led by **EMEA (101.1M)** and **UCAN (89.6M)**, followed by **APAC (~57.3M–57.5M)** and **LATAM (53.3M)**[cite: 3, 4, 5].
- **India & Emerging Markets Scale:** India recorded **216.5 million OTT subscriptions** and **$2.2 billion in OTT revenue in 2025** (projected to reach **$3.6 billion by 2030** at a **10.2% CAGR**, with streaming ad revenue at **$563.9 million in 2025**), showing huge subscription volume paired with low ARPU (**~$7.30**) where retention matters just as much as acquisition[cite: 4].

### Potential Revenue & Savings (The Business Case)
Using Netflix's audited 2024 ARM figures (**$11.70 global average**; **$17.20 UCAN**, **$10.96 EMEA**, **$8.01 LATAM**, **$7.31 APAC**) alongside churn and recovery benchmarks[cite: 4, 5]:
- **Money Lost to Churn:** At **~2% monthly churn** on **300 million subscribers** (**~6 million cancellations/month**), gross churned revenue is roughly **$70 million/month (~$840 million/year)** at a **$11.70** global average—and on a **325 million** base (**~6.5 million/month**), that equals roughly **$76.1 million/month (~$912.6 million/year)** at that same **$11.70** average[cite: 3, 4, 5]. Separately, expired cards/payment failures are estimated to have cost Netflix roughly **$1.6 billion** (about **5 million subscribers**) in a year[cite: 3].
- **Revenue Saved by Cutting Churn:**
  - Dropping monthly churn by **1 percentage point** (e.g., **2.0% to 1.0%**) on **300 million subscribers** saves **3 million memberships/month**, or roughly **$35 million/month (~$420 million/year)** at **$11.70** average revenue per user[cite: 5].
  - Even a **0.1 percentage point** improvement saves **300,000 memberships/month**, worth roughly **$3.5 million/month (~$42 million/year)** at **$11.70** ARPU[cite: 5].
- **Why Retention Beats Acquisition:** With estimated acquisition costs around **$100–$150 per subscriber** and APAC/India ARPU around **$7.30**, saving existing users through cheaper tiers (like ad-supported plans, which also grew rapidly as users downgraded rather than exited), clean pauses, or payment retries protects recurring revenue at far lower cost[cite: 3, 4, 5].

---

## 2. Typical User Journeys

1. **Budget-Squeezed Viewer in a High-Cost Market (Saved via Plan Downgrade):**
   - A subscriber in North America or Europe watches regularly but clicks *Cancel* after a price increase.
   - The engine detects price sensitivity and offers a clear switch to a lower-priced or ad-supported plan (similar to the **40%** of Netflix ad-tier sign-ups in March 2025 that came from plan migrations rather than brand-new users) instead of losing the full subscription[cite: 4].
2. **Low-ARPU / Seasonal Viewer in APAC or India (Saved via Pause or Flexible Option):**
   - A viewer in a price-sensitive market like India or Southeast Asia finishes a series or hits a quiet month and considers canceling.
   - The system offers a **1-month pause keeping their watchlist/profile** (or a fit-for-market low-cost/ad option) so they can return easily without paying for an idle month[cite: 3].
3. **Failed Card / Payment Renewal Issue (Saved via Billing Recovery, Not Discounts):**
   - A subscriber's card expires or renewal payment fails—part of the **~34% involuntary churn** bucket.
   - Instead of spending a discount coupon, the system triggers payment retries and update reminders (which recover **70%–91%** of failed payments in industry benchmarks)[cite: 3].
4. **Retention & Growth Lead (Simulating Offers & Net Savings):**
   - A product or growth manager tests rules across regions and cohorts, filters out promo abuse, and checks **net retained revenue** (saved subscription revenue minus incentive cost)[cite: 3, 4, 5].

---

## 3. Current Status + Release Plan

### Current Status (Day 5 — Fri, 04 Dec 2026: Sprint Review 1)
- **Days 1–3 (Completed):** Framed the churn retention problem, gathered cross-region streaming and churn data, and defined customer rules (`Yes` vs. `No` retention logic, transparent terms, and anti-abuse limits)[cite: 1, 3, 4, 5].
- **Day 4 (Completed):** Mapped churn reasons to targeted actions (plan downgrade, pause, loyalty/engagement nudge, and payment recovery)[cite: 1, 3, 4].
- **Day 5 (Today — Sprint Review 1 & 1st Visual/Interactive Prototype):** Presenting our **1st visual/interactive prototype** (screens, flow, and initial offer-matching demo) to show **why this is the right direction now**, backed by our research evidence and global/regional revenue math before moving into the **Create** phase on Day 6[cite: 1, 4, 5].

### 3-Week Release Plan
- **Week 1 (Days 1–5 — Discovery & 1st Visual/Interactive Prototype):** Complete problem/customer requirements, cross-region churn benchmarks, decision logic, and our **1st visual/interactive prototype** (screens, flow, and initial offer-matching demo) for Sprint Review 1[cite: 1].
- **Week 2 (Days 6–12 — Core Build & User Testing):** Transition into the **Create** phase (`v0.1` core feature/experiment -> `v0.2`), connect the scoring/decision logic to the interactive offer flow, add eligibility and repeat-discount guardrails, run user feedback sessions, and refine the flow[cite: 1, 3, 4].
- **Week 3 (Days 13–21 — Polish & Final Launch):** Add clear retention and **net revenue saved** metrics, handle edge cases, and deliver the final **v1.0 MVP** demo[cite: 4, 5].

---

## 4. Agenda / Points of Discussion (For Today's Sprint Review 1)
1. **1st Visual/Interactive Prototype & Why This Direction Now:** Walking through our first prototype screens/flow and explaining why this targeted retention approach makes sense now based on our research and numbers[cite: 1, 4, 5].
2. **Evidence & `Yes` vs. `No` Retention Rules:** Reviewing our evidence and agreeing on when to offer an incentive (`Yes`), when to use payment recovery instead of a discount (involuntary churn, ~34%), and when to say `No` (repeat promo-chasers or low-return cases)[cite: 1, 3, 5].
3. **Adapting to Regional Differences:** Checking how our offer choices fit high-ARPU markets (like UCAN/EMEA) versus low-ARPU, high-volume markets (like India/APAC)[cite: 4].
4. **Next Steps for Day 6 (`Create` — `v0.1`):** Locking in who builds what next as we move from our Day 5 prototype into our `v0.1` core feature or experiment and user testing[cite: 1].