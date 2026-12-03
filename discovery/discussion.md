# Streaming Churn & Retention Algorithm — MVP Brief & Discussion Guide

- **Date:** Thu, 03 Dec 2026 (Day 4 of 3-Week Sprint — *Product Design Initiated*)
- **Context:** Retention & incentive decision system for subscription video-on-demand (SVOD) services such as Netflix

---

## 1. Product Offering

### Problem Being Addressed
Subscription streaming services face steady subscriber attrition—including ~2% monthly churn on Netflix (and higher averages across broader U.S. streamers)—driven by price sensitivity, rotational "show-chasing" (binging a series and canceling), engagement drops, and involuntary payment failures (~34% of churn)[cite: 3, 4, 5]. Applying blanket discounts or generic cancellation screens either wastes margin on subscribers who would stay or return naturally (~22%–41% win-back rates), or fails to solve non-price issues like payment errors or content pauses[cite: 3, 4, 5].

Our product offering is a **targeted retention & incentive decision engine** that scores churn risk and maps high-risk subscribers to proportional, transparent actions—such as a plan pause, lower-cost/ad-tier downgrade, re-engagement nudge, or billing recovery prompt—while enforcing guardrails against discount abuse[cite: 3, 4].

### Target Customer Segment
- **Primary B2B Buyer / User:** Growth, retention, and monetization product/data teams at SVOD / OTT streaming platforms looking to reduce avoidable churn without sacrificing subscription margin[cite: 3, 4, 5].
- **End-Subscriber Cohorts Modeled:**
  - *At-risk voluntary churners* showing declining logins, shorter sessions, skipped releases, or price sensitivity[cite: 4].
  - *Rotational / seasonal viewers* who pause or binge-and-cancel between releases and often resubscribe later[cite: 3, 4].
  - *Loyal, high-engagement subscribers* eligible for proactive non-discount perks rather than reactive discounts[cite: 4].
  - *Excluded / non-promo segments:* Involuntary failed-payment users (routed to payment retry/dunning) and repeat promo-chasers[cite: 3].

### Market Size
- **Platform Scale Context (Netflix):** Netflix reached **325 million paid subscribers** and **$45.18 billion in 2025 revenue** (with 2026 revenue guided around **$50.7B–$51.7B** and ad-supported monthly active viewers exceeding **250 million**), operating across **190+ countries** (including ~101.13M in EMEA, ~89.63M in UCAN, ~57.54M in APAC, and ~53.33M in LATAM in 2024 disclosures).
- **Addressable Scope:** At a ~2% monthly churn rate on a 300M–325M subscriber base, roughly **6M+ subscriptions** churn each month across Netflix alone—making even small retention gains commercially significant across global SVOD and mid-market OTT platforms[cite: 5].

### Potential Revenue
- **Revenue Impact Mechanics:** With Netflix's global monthly ARPU around **~$11.70** (and higher in U.S./Canada vs. lower in APAC), losing ~6M subscribers a month at ~2% churn represents roughly **~$70M/month (~$840M/year)** in gross churned revenue before accounting for win-backs[cite: 4, 5].
- **Sensitivity / Value Lever:** Cutting monthly churn by **1 percentage point** on a 300M subscriber base equals **~3 million fewer cancellations per month**, or roughly **~$35M/month (~$420M/year)** in preserved revenue (and even a **0.1 percentage point** reduction equates to **~$42M/year**)[cite: 5]. Because estimated customer acquisition cost (CAC) (~$100–$150) is substantially higher than targeted retention incentives, saving high-probability voluntary churners at low incentive cost protects net recurring revenue[cite: 5].

---

## 2. Typical User Journeys

1. **Price-Sensitive Subscriber on the Cancel Flow:**
   - A subscriber with steady viewing habits clicks *Cancel* after a price increase or budget review[cite: 4].
   - The engine flags price sensitivity (and checks tenure/promo eligibility) and presents a transparent **tier downgrade / lower-cost plan option** or limited-term offer with clear post-offer billing dates[cite: 3, 4].
   - The user accepts the downgrade and stays on a lower-margin tier rather than churning completely[cite: 4].

2. **Seasonal / "Binge-and-Cancel" Viewer Between Releases:**
   - A subscriber finishes a show or enters an inactive stretch after prior binge-and-cancel cycles[cite: 3, 4].
   - Instead of forcing a hard exit or overpaying for a permanent discount, the flow offers a **subscription pause with preserved watchlist/profile** and an optional release alert, supporting eventual return[cite: 3, 4].

3. **Involuntary Payment Failure (Expired Card / Billing Hiccup):**
   - A renewal payment fails due to an expired card or billing glitch[cite: 3].
   - Rather than issuing a promotional discount, the system routes the user to **payment update / retry recovery** (where payment updaters and retries recover ~70%–91% of failed payments in industry benchmarks)[cite: 3].

4. **Retention / Growth Analyst Reviewing Churn & Offer Performance:**
   - An analyst inspects churn risk drivers, filters out involuntary/abuse cases, tests incentive assignment rules on synthetic/sample subscriber records, and evaluates **net retained revenue** (saved revenue minus incentive cost)[cite: 3, 4, 5].

---

## 3. Team Composition
- **Data & Churn Modeling Lead:** Prepares synthetic/sample subscriber churn data, defines churn-risk signals (inactivity, engagement drops, tenure, billing status), and builds the scoring/decision logic[cite: 4].
- **Product & Requirements Lead:** Owns customer/business requirements, `Yes` vs. `No` retention rules, offer-to-reason mapping, and anti-dark-pattern guardrails[cite: 3, 4].
- **Backend & API Engineer:** Builds the retention scoring/offer-selection service, eligibility/cooldown checks, and simulation endpoints.
- **Frontend / Demo & QA Lead:** Builds the interactive MVP UI (churn simulator, cancel/offer screen preview, and retention metrics view) and validates edge cases and test scenarios.

---

## 4. Current Status + Release Plan

### Current Status (Day 4 — 03 Dec 2026)
- Completed **Day 3** problem/customer requirements and churn benchmark synthesis (`Yes` vs. `No` retention logic, churn drivers, and offer mapping)[cite: 3, 4, 5].
- Entering **Day 4 (`Product design initiated`)** and heading toward **Day 5 (`Sprint Review 1` — 1st prototype ready)** before moving into the **Create** phase (Days 6–8: v0.1, user testing/iteration, and working MVP).

### 3-Week Release Plan
- **Week 1 (Days 1–5 — Discover & First Prototype):** Lock problem statement, churn/offer decision rules, and synthetic/sample dataset; ship clickable/interactive **v0.1 prototype** of the risk scorer and offer-selection flow by Sprint Review 1 (Day 5).
- **Week 2 (Days 6–12 — Core MVP Build & Iteration):** Implement end-to-end backend decision logic + frontend simulator/offer flow (`v0.1` $\rightarrow$ `v0.2`), add eligibility/cooldown guardrails and net-revenue metrics, and run peer/user feedback rounds.
- **Week 3 (Days 13–21 — Hardening, Demo & Final Release):** Fix bugs, refine UI/UX and edge cases, prepare metrics/scenario walkthroughs, and ship the final **v1.0 MVP** and presentation.

---

## 5. Agenda / Points of Discussion
1. **Confirming `Yes` vs. `No` Rules:** Which exact conditions trigger a retention offer (`Yes`), which trigger billing recovery instead of discounts, and when we say `No` (e.g., repeat promo abusers or low-ROI cases)[cite: 3, 4, 5]?
2. **Offer Catalog for the MVP:** Which 3–4 concrete incentives will we support in code/UI first (e.g., plan downgrade, temporary pause, loyalty perk, payment-retry prompt)[cite: 3, 4]?
3. **Data & Scoring Inputs:** What columns/features will our MVP model or rule engine take as input (tenure, plan tier, monthly price, recent watch hours/days inactive, payment status)[cite: 4]?
4. **Day 4–5 Deliverables & Task Split:** Who owns the scoring/decision function, sample dataset, and UI screens so we have a working **1st prototype** ready for **Sprint Review 1 on Day 5**?
5. **Success Metrics for the Demo:** How will we show impact in our MVP—e.g., save rate lift vs. baseline and **net retained revenue** after incentive costs[cite: 4, 5]?