# Retention Decision Framework & Incentive Logic (India & Asia-Pacific)

- **Context:** B2B Subscriber Retention Decision Engine for Indian & Asia-Pacific OTT Platforms (Netflix India RoC Filings, Ormax Media 2025, RBI e-Mandate / NPCI UPI AutoPay, Media Partners Asia, FICCI-EY, Deloitte India)
- **Target Buyer:** Growth, Product Monetization, and Payments Teams at Streaming Platforms (ServiceNow-style workflow automation)
- **Purpose:** Define one automated customer score (`Yes` vs. `No`), pre-churn billing/early-churn exclusion gates, Indian OTT price-comparison rules, INR economics, and plain-language actions.

---

## 1. Should We Offer an Incentive to Retain a Subscriber? (`Yes` vs. `No`)

![Yes vs. No Exclusion Gates (India & APAC)](../assets/gifs/d4-01-yes-no-exclusion-gates.gif)
*Visual 1 — India & APAC Yes vs. No Rule & Exclusion Gates ([30fps MP4](../assets/videos/d4-01-yes-no-exclusion-gates.mp4))*

**Short answer: No — not every subscriber should receive a discount.**

Across **16M+** Netflix India paid accounts ([afaqs!](https://www.afaqs.com/news/media/ten-years-of-netflix-and-prime-video-the-platforms-that-reset-indias-streaming-business-11170120)), **148.2M** active paid Indian OTT subscriptions ([Ormax / Economic Times](https://economictimes.indiatimes.com/industry/media/entertainment/india-has-601-million-ott-users-and-148-million-active-paid-subscriptions-reveals-ormaxs-research-report/articleshow/123918016.cms?from=mdr)), and **30% of Netflix's global net additions** coming from Asia-Pacific ([ContentAsia / MPA](https://www.contentasia.tv/news/netflixs-stellar-year-local-programming-commitment-pays-significant-video-industry-growth)), teams cannot manually review accounts or give flat discounts:

- **Payment failures are not voluntary exits:** Under the RBI e-Mandate Framework, recurring card failure spikes reached **20%–30%+**, while **NPCI UPI AutoPay** achieves **<1%** technical declines (most UPI exits occur when users pause mandates in PhonePe or Google Pay or have temporary low bank balance) ([RBI](https://rbi.org.in/) | [Razorpay](https://razorpay.com/blog/upi-autopay-vs-card-e-mandates/)). Giving cash discounts here wastes margin on recoverable bank/mandate errors.
- **Early 1–3 month event churn:** Indian platforms lose a high share of mobile-tier sign-ups inside **months 1–3** after marquee releases or cricket tournaments ([StartupTalky India](https://startuptalky.com/why-most-ott-subscribers-quit-before-the-3-month-mark/)). Offering cash coupons every month trains short-tenure repeat cancellations.

**Automated Numeric Decision Rule (`Yes` vs. `No`):**
- **`Score >= 65` -> `YES`:** High voluntary exit risk with strong expected net retained revenue (`Remaining Months x Plan INR Tier - Offer Cost`). Offer a step-down to **₹199 Basic** or **₹149 Mobile**, or a targeted temporary credit.
- **`Score 40–64` -> `₹0 Action Only`:** Highlight upcoming Hindi and regional releases on the home screen (local programming drives **65%** of Netflix India sign-ups per [MPA / ContentAsia](https://www.contentasia.tv/news/netflixs-stellar-year-local-programming-commitment-pays-significant-video-industry-growth)).
- **`Score < 40` (or Gate Excluded) -> `NO`:** Do not issue a cash discount. Protect Netflix India's **₹85 Cr** net profit ([Indian Startup News](https://indianstartupnews.com/news/american-ott-giant-netflixs-indian-arm-reports-63-rise-in-net-profit-to-rs-85-crore-in-fy25-10596959)).

---

## 2. Exclusion Gates & Single 0–100 Score

![India Scoring, Plan Tiers & APAC Growth](../assets/gifs/d4-02-score-triggers-competition.gif)
*Visual 2 — RBI/UPI Gates, 0–100 Scoring & APAC Regional Share ([30fps MP4](../assets/videos/d4-02-score-triggers-competition.mp4))*

### Step A — Pre-Score Exclusion Gates (Run Prior to Scoring)
1. **Gate 1 — RBI / UPI Mandate Gate (`₹0 Discount`):** Triggered when card e-mandate compliance fails ("RBI approval required") or UPI AutoPay is paused externally in PhonePe/GPay. Routed strictly to 24-hour WhatsApp/SMS pre-debit notification + off-peak UPI AutoPay retry (`<= ₹15,000` AFA-free RBI limit).
2. **Gate 2 — Early-Month / Repeat-Cancel Gate (`₹0 Discount`):** Triggered if tenure is **< 3 months** or account has **>= 3 cancellations in 2 years**. Routed to a **30-day pause** (keeping watchlist ready) or **Jio / Airtel** telecom bundle option.

### Step B — Single 0–100 Retention Score

| Scoring Factor (Max Points) | Verified India & APAC Evidence | How It Scores |
| :--- | :--- | :--- |
| **1. Pre-Churn Trigger (15 pts)** | Cancel screen opened prior to renewal debit or user completes a single marquee release ([StartupTalky](https://startuptalky.com/why-most-ott-subscribers-quit-before-the-3-month-mark/)). | Higher points when active voluntary cancel intent appears. |
| **2. Engagement Drop & Plan Value (35 pts)** | **₹649 Premium**, **₹499 Standard**, **₹199 Basic**, **₹149 Mobile** ([Netflix India](https://help.netflix.com/en/node/24926)); **60–90s** browse stall & **75%–80%** rec-driven viewing ([ACM TMIS](https://ailab-ua.github.io/courses/resources/netflix_recommender_system_tmis_2015.pdf)); `>2s` video startup delay (`+5.8%/sec` abandonment; [Fora Soft](https://www.forasoft.com/learn/video-quality/articles-vqm/business-case-for-measuring-quality)). | Higher points when a high-INR household shows sharp watch-time decline or playback friction. |
| **3. Indian Competition & Device Type (25 pts)** | **JioHotstar** (`₹149/3-mo` Mobile to `₹1,499/yr` Premium, [FoneArena](https://www.fonearena.com/blog/446175/jiohotstar-jiocinema-disney-plus-hotstar-merger.html)), **Prime Video** (`₹299/mo`, `₹1,499/yr`), **SonyLIV** (`₹399/mo`), **ZEE5** (`₹299/mo`, [Subspace](https://subspace.money/subscriptions)); **129.2M Indian CTV homes** (`+85% YoY`) retain better than mobile-only ([Ormax / IBEF](https://www.ibef.org/news/india-has-601-million-over-the-top-ott-users-and-148-million-active-paid-subscriptions-reveals-ormax-s-research-report)). | Higher points for mobile-only users or rival price gaps (`>= ₹100–₹200/mo`). |
| **4. Price Sensitivity & Offer Sizing (25 pts)** | Mobile-heavy price elasticity ([Deloitte India / Livemint](https://www.livemint.com/industry/media/indian-ott-market-to-touch-13-15-bn-in-10-years-deloitte-11645515343481.html)); blended implied FY25 India ARPU **₹224.35/mo** on RoC **₹3,769 Cr** base. | Determines whether a `₹199 Basic` / `₹149 Mobile` switch or `10%–20%` capped credit fits best. |

---

## 3. Lever 1 vs. Lever 2 Economics (INR Base)

![India Lever 1 vs. Lever 2 Economics in INR](../assets/gifs/d4-03-lever1-vs-lever2-economics.gif)
*Visual 3 — As-Is INR Exposure vs. Target Savings ([30fps MP4](../assets/videos/d4-03-lever1-vs-lever2-economics.mp4))*

- **RoC India Baseline:** **₹3,769 crore** FY25 operating revenue (**₹314.08 Cr/mo** avg MRR, **₹85 Cr** net profit) across an estimated **14M FY25 midpoint** base (`~12M` 2024 to `16M+` 2025–2026).
- **Lever 1 (Retain More Subscribers):** Reducing annual churn by `100 bps` retains **~0.14M** subscriber-years (`+₹37.69 Cr/yr`), and compounding `-100 bps` monthly preserves **+₹200+ Cr** over 12 months.
- **Lever 2 (Cost Guardrail):** Excludes RBI/UPI billing fails and `<3 month` repeat exits so promo spend stays strictly zero on non-voluntary churn.

---

## 4. Plain-Language Retention Actions

![Plain-Language India Retention Actions](../assets/gifs/d4-04-plain-offer-routing.gif)
*Visual 4 — Plain-Language INR Offer, Local Row & UPI AutoPay Routing ([30fps MP4](../assets/videos/d4-04-plain-offer-routing.mp4))*

- **Score >= 65 (`YES` — Active Retention Offer):**
  - *Switch to Basic HD (`₹199/mo`) or Mobile (`₹149/mo`):* Keeps households inside Netflix India instead of a full `100%` exit against `₹299/mo` rivals.
  - *Provide a Sized Credit:* Only when switching tiers is not selected, cap credits at `10%–20%` based on price sensitivity.
- **Score 40–64 (`₹0 Action`):**
  - *Show Upcoming Indian & Regional Releases:* Surface Hindi, Tamil, Telugu, Malayalam, and Korean slates (driving **65%** of Indian acquisition and **35%** of SEA viewing hours per [MPA](https://www.media-partners-asia.com/insights/streaming-in-southeast-asia%3A-strong-growth-and-deeper-engagement)).
- **Excluded / `NO` (`₹0 Discount`):**
  - *RBI / UPI Payment Recovery:* Send 24-hour pre-debit WhatsApp/SMS reminder and offer 1-tap **NPCI UPI AutoPay** setup.
  - *30-Day Pause Membership:* For `<3 month` early-churn profiles, pause billing cleanly while keeping profiles and saved titles intact.
