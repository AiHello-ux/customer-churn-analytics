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
# Day 3 — Smallest Useful Test & Customer Requirements

- **Phase:** Discover (Day 3 — Wed, 02 Dec 2026)
- **Milestone:** Problem & customer requirements identified
- **Evidence Type:** Published 2026 streaming churn benchmarks + real churn dataset baseline (rapid Day 3 test prior to live user validation)

---

## 1. Core Assumption Tested
People cancel streaming apps for different reasons—some feel it's too expensive, while others just finished their favorite show or have a busy month. Giving everyone the exact same generic discount doesn't work. Matching the right offer to the right reason—and being honest about when billing restarts—keeps more users without annoying them.

---

## 2. Real Data & Benchmark Sources
- **IBM Telco Customer Churn Dataset (7,043 rows, 21 columns on Kaggle / IBM Sample Data Sets):** Real customer churn dataset containing `tenure`, `Contract`, `MonthlyCharges`, `TotalCharges`, `PaymentMethod`, `StreamingTV`, `StreamingMovies`, and `Churn` (`https://www.kaggle.com/datasets/blastchar/telco-customer-churn`). *(Used as a real-world churn baseline because private Netflix/OTT watch logs are not public.)*
- **Deloitte 2026 Digital Media Trends:** Tracks SVOD cancellation rates, resubscription rates, and price-hike sensitivity (`https://www.deloitte.com/us/en/insights/industry/technology/digital-media-trends-consumption-habits-survey/digital-media-monitor-dashboard.html`).
- **Antenna Subscription Benchmarks:** Tracks weighted-average Premium SVOD churn and specialty/sports SVOD churn (`https://www.antenna.live/insights/antenna-q325-state-of-subscriptions-report-specialty-svod`).

---

## 3. Published Churn Benchmarks & What They Mean for Us

| Real Finding | Source | What This Means for Our App |
| :--- | :--- | :--- |
| **61%** of users say they would cancel if their favorite streaming app raised prices by **$5/month** | Deloitte (2026) | Price-sensitive users need a cheaper plan option or temporary discount, not a feature pitch |
| **41%** canceled a streaming app in the last 6 months, and **22%–27%** came back later | Deloitte (2026) | Many users aren't quitting forever—offering a temporary pause is much smarter than forcing a hard cancel |
| **57%** of Gen Z users canceled a streaming app in the last 6 months | Deloitte (Fall 2026) | Younger users hop between apps constantly, so flexible plans and easy pauses matter most |
| **4.6%** monthly churn across major streaming services (**5.1%–6.6%** for sports/specialty) | Antenna | Most users stay fine on their own—our algorithm should only fire offers for high-risk users so the company doesn't lose money |
| **7,043 real customer records** show short tenure and month-to-month plans churn the fastest | IBM / Kaggle Telco Churn | Our MVP algorithm can use **how long a user has been subscribed**, **their plan price**, and **usage activity** to spot churn risk early |

---

## 4. The Problem & Customer Requirements (Plain English)

### The Core Problem
Streaming apps lose subscribers because they treat every canceling user the same. A user leaving because of **money** needs a cheaper option, while a user leaving because they **ran out of shows or got busy** just needs a break. On top of that, tricky "hidden auto-renew" offers make users lose trust and never come back.

### What Customers Actually Need (Our 4 MVP Requirements)
1. **The Right Offer for the Right Reason:**
   - If the user is **price-sensitive** $\rightarrow$ offer a cheaper plan (like a mobile/ad-supported tier) or a short discount.
   - If the user is **busy or finished their show** $\rightarrow$ offer a 1-month pause so they don't lose their watchlist.
   - If the user is **loyal and active** $\rightarrow$ give a small thank-you perk (like early access or an extra screen) before they ever think of leaving.
2. **100% Honest Terms (No Tricks):**
   - Clearly show **when the discount/pause ends** and **exact next billing price** upfront. Never hide the "Confirm Cancel" button behind confusing screens.
3. **Save Their Watchlist & Profile:**
   - Since ~25% of canceled users eventually return, pausing or leaving shouldn't wipe their recommendations or saved shows.
4. **Protect the Company from Abuse:**
   - Don't let brand-new users repeatedly cancel every month just to farm free discounts (e.g., require at least 3 months of membership or limit discounts to once every 6 months).

### Next Step (Day 4 — Product Design)
Use these 4 rules to design our simple recommendation logic and sketch the cancellation/offer screens tomorrow.