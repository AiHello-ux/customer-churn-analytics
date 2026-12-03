# Day 3 — Smallest Useful Test & Customer Requirements

- **Phase:** Discover (Day 3 — Wed, 02 Dec 2026)
- **Milestone:** Problem & customer requirements identified (B2B retention decision engine for streaming monetization/data teams)
- **Evidence Type:** Netflix FY2025 Form 10-K filings + primary 2025–2026 streaming & payment benchmarks (Antenna, Deloitte, Recurly, Recurflux, SearchLab, Churnkey, Churn.io)

---

## 1. Core Assumption Tested
Streaming subscribers leave for different reasons—some leave over price hikes or cheaper rival bundles, some finish a single show or get busy, and others simply hit an expired card. Offering every user the exact same discount wastes money on payment failures and repeat promo-chasers. A B2B decision engine that detects pre-churn triggers and matches the right action to each root cause—with transparent billing terms—retains more paying subscribers while protecting margins.

---

## 2. Original Primary Data & Benchmark Sources
*(All benchmarks below trace directly to primary filings and industry panels rather than Kaggle proxy datasets.)*

- **Netflix FY2025 Form 10-K & Earnings Filings:** Audited financials (**$45,183.04M** FY2025 revenue, **29.49%** operating margin, **301.63M** Q4 2024 / **325M+** Q4 2025 ending subs, and regional ARM; [PublicNow 10-K](https://www.publicnow.com/view/4986B968A6E41A2D1103C648142FF1C7793811F5) | [TradingView 10-K](https://www.tradingview.com/news/tradingview:8c23d840ec8fa:0-netflix-inc-sec-10-k-report/)).
- **Antenna Subscription Benchmarks:** U.S. monthly Netflix churn (**1.8%–2.5%**), **55%** 12-month standalone survival vs. **59%** Disney+/Hulu/Max bundle, **50%** 12-month Netflix win-back, and **4.6%** category monthly churn ([2025 Year in Review PDF](https://cdn.prod.website-files.com/6756b521db09e280168a4cf3/699da4453c52c6c16fba9a45_Antenna%20x%20State%20of%20Subscriptions%20-%20Premium%20SVOD%202025%20Year%20in%20Review.pdf) | [A Whole New Netflix](https://www.antenna.live/insights/a-whole-new-netflix) | [Q3'25 Specialty SVOD](https://www.antenna.live/insights/antenna-q325-state-of-subscriptions-report-specialty-svod)).
- **Deloitte Digital Media Trends:** Tracks consumer price-hike cancel thresholds and discovery friction ([Deloitte Survey](https://www.deloitte.com/us/en/about/press-room/deloitte-survey-digital-media-trends-consumption-habits.html) | [Digital Media Monitor](https://www.deloitte.com/us/en/insights/industry/technology/digital-media-trends-consumption-habits-survey/digital-media-monitor-dashboard.html)).
- **Recurly & Recurflux Payment Benchmarks:** Digital media involuntary billing churn (**30%–38%** share), **3.0%/month** media payment failure rate, and **22% → 55%–61%** recovery benchmarks ([Recurly](https://recurly.com/research/churn-rate-benchmarks/) | [Recurflux](https://recurflux.com/resources/churn-benchmark)).
- **SearchLab, Churnkey & Churn.io Retention Studies:** Tracks serial churners (**23%**), single-title exits (**26%**), Gen Z/millennial churn (**50%+**), and pause-to-return rates (**3 in 4**) ([SearchLab](https://searchlab.nl/en/statistics/customer-retention-statistics-2026) | [Churnkey](https://churnkey.co/blog/churn-rates-for-streaming-services) | [Churn.io](https://www.churn.io/blog/state-of-subscription-fatigue-churn)).

---

## 3. Published Churn Benchmarks & What They Mean for Us

| Real Finding | Primary Source | What This Means for Our B2B Engine |
| :--- | :--- | :--- |
| **61%** of U.S. consumers say they would cancel their favorite streaming app if prices rose by **$5/month** | [Deloitte](https://www.deloitte.com/us/en/about/press-room/deloitte-survey-digital-media-trends-consumption-habits.html) | Price-sensitive users need an **$8.99** ad-tier downgrade or a sensitivity-sized discount, not generic messaging |
| **50%** of canceled U.S. Netflix subscribers resubscribe within 12 months (**42%** by Month 6); **41%** of U.S. consumers canceled a service in 6 months (**22%** returned) | [Antenna 2025 PDF](https://cdn.prod.website-files.com/6756b521db09e280168a4cf3/699da4453c52c6c16fba9a45_Antenna%20x%20State%20of%20Subscriptions%20-%20Premium%20SVOD%202025%20Year%20in%20Review.pdf) · [SearchLab](https://searchlab.nl/en/statistics/customer-retention-statistics-2026) | Many exits are rotational—a frictionless pause (**75%** return rate via [Churn.io](https://www.churn.io/blog/state-of-subscription-fatigue-churn)) protects long-term return without wasting discounts |
| **50%+** streaming churn among Gen Z & millennials; **23%** of U.S. streamers cancel 3+ services in 2 years; **26%** quit after one title | [SearchLab](https://searchlab.nl/en/statistics/customer-retention-statistics-2026) · [Churnkey](https://churnkey.co/blog/churn-rates-for-streaming-services) | Younger and single-show viewers hop between platforms—protect against promo farming with tenure/cooldown rules |
| Netflix U.S. monthly churn averages **1.8%–2.5%** (**2.0%** normalized May 2025) vs. **4.6%** U.S. Premium SVOD category average (**5.1%–6.6%** specialty) | [Antenna — Whole New Netflix](https://www.antenna.live/insights/a-whole-new-netflix) · [Antenna Q3'25](https://www.antenna.live/insights/antenna-q325-state-of-subscriptions-report-specialty-svod) | Most subscribers stay on their own—our algorithm must compute one automated score so offers fire only on high-value voluntary risk |
| **3.0%/mo** payment failures (**30%–38%** involuntary churn share); **22%** median 30-day recovery vs. **55%–61%** top quartile | [Recurflux](https://recurflux.com/resources/churn-benchmark) · [Recurly](https://recurly.com/research/churn-rate-benchmarks/) | Failed payments and disabled auto-pay are **not** voluntary churn—route them to automated billing recovery with **$0** promo discount |

---

## 4. The Problem & Product Requirements (Plain English)

### The Core Problem (B2B Perspective)
Streaming platforms lose margin when their retention workflows treat every at-risk subscriber identically. A price-sensitive subscriber needs a cheaper tier or targeted discount, a seasonal viewer finishing one show just needs a clean pause without losing their watchlist, and an expired-card failure needs automated payment recovery—not a discount.

### What Streaming Platforms & Their Subscribers Need (4 MVP Requirements)
1. **Match the Action to the Pre-Churn Trigger:**
   - If the trigger is **price sensitivity or a cheaper rival bundle** $\rightarrow$ offer a switch to the **$8.99** ad-supported tier or a sensitivity-sized discount.
   - If the trigger is **finishing a show or a busy month** $\rightarrow$ offer a frictionless pause (no discount) while preserving their watchlist.
   - If the trigger is **a lapsed card or disabled auto-pay** $\rightarrow$ run automated payment retries and a 1-click card update link (`$0` discount).
2. **100% Honest Terms (No Hidden Traps):**
   - Clearly show **when any discount or pause ends** and the **exact next billing price** upfront. Never hide the "Confirm Cancel" button behind confusing screens.
3. **Save Their Watchlist & Profile:**
   - Since **50%** of U.S. Netflix cancelers return within 12 months ([Antenna 2025 PDF](https://cdn.prod.website-files.com/6756b521db09e280168a4cf3/699da4453c52c6c16fba9a45_Antenna%20x%20State%20of%20Subscriptions%20-%20Premium%20SVOD%202025%20Year%20in%20Review.pdf)), pausing or canceling must preserve recommendations and watchlists.
4. **Protect the Platform from Promo Abuse:**
   - Block brand-new or serial churners (**>= 3** cancels in 2 years or **< 3 months** tenure) from receiving promotional discounts.

### Next Step (Day 4 — Retention Scoring & Offer Architecture)
Translate these findings into an automated **0–100 Retention Priority Score**, **As-Is vs. Target economics**, **competitive price/content rules**, and **visual offer routing** in [day-04-requirements.md](./day-04-requirements.md).
