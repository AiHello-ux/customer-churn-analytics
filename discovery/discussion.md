# Streaming Churn & Retention Algorithm — MVP Brief & Discussion Guide (India & APAC)

- **Date:** Thu, 03 Dec 2026 (Day 4 of 3-Week Sprint)
- **Context:** B2B retention & incentive decision engine for Indian and Asia-Pacific OTT platforms (Netflix India & APAC Case)

---

## 1. Product Offering

### Problem Being Addressed
Indian and Asia-Pacific streaming services face heavy subscriber turnover driven by **1–3 month** post-event exits, lower-cost rival bundles (`JioHotstar`, `Prime Video`, `SonyLIV`, `ZEE5`), and recurring payment failures under RBI card e-mandate rules (`20%–30%+` decline spikes) or paused PhonePe/GPay UPI mandates. Blanket discounts waste margin on banking errors while losing price-sensitive households that could stay on **₹199 Basic** or **₹149 Mobile**.

Our B2B engine scores pre-churn risk (`0–100`) and routes accounts to plain-language actions—tier downgrade, 30-day pause, Hindi/regional content recommendations, or NPCI UPI AutoPay recovery.

### Target Customer Segment
- **Primary B2B Buyer:** Growth, Product Monetization, and Payments teams at Indian & APAC OTT streaming platforms.
- **Subscriber Cohorts Modeled:** Price-sensitive `₹499`/`₹649` households, `<3 month` early event exits, `60–90s` browse-stall accounts, and RBI/UPI mandate recovery accounts.

### India & Asia-Pacific Market Scale
- **Netflix India Financials (RoC MCA):** **₹3,769 crore** FY25 operating revenue (`+32% YoY`, `₹314.08 Cr/mo` MRR), **₹85 crore** net profit (`+63% YoY`), and **15M–16M+ paid India subscribers** (`~₹224.35/mo` blended ARPU).
- **Asia-Pacific Scale (MPA):** **57.5M+ APAC paid subs**, generating **30% of Netflix global net additions** across India (`16M+`), Southeast Asia (`12.8M`), Japan (`11M+`), Korea, and Indonesia.

---

## 2. Typical User Journeys (India & APAC)
1. **Price-Sensitive Account (`₹499` / `₹649`):** Compares against `₹299/mo` rivals -> Score `>=65` -> Switch to **₹199 Basic** (keeps TV access) or **₹149 Mobile**.
2. **Early-Month Event Viewer (`<3 Months`):** Finishes a major premiere or cricket window -> `<3 mo` gate blocks cash discount (`₹0`) -> **30-Day Pause** + watchlist preserved.
3. **RBI Card / UPI Mandate Failure:** Card fails under RBI rules (`20%–30%+`) or UPI paused -> Billing gate blocks discount (`₹0`) -> **24-hr WhatsApp alert + NPCI UPI AutoPay retry** (`<1%` technical fail).
4. **OTT Monetization Analyst (B2B):** Reviews daily `0–100` scores, adjusts weights in Rules Studio, and tracks **Net Retained Revenue in INR Crores**.

---

## 3. Release Plan
- **Phase 1 (Done):** India & APAC primary research (`RoC`, `Ormax`, `RBI`, `NPCI`, `MPA`) and `0–100` decision logic.
- **Phase 2 (In Progress):** React visual prototype with India/APAC benchmarks, interactive Rule Studio, INR ROI calculator, and HyperFrames explainer animations.
- **Phase 3 (Next):** Functional scoring API connected to Razorpay / NPCI UPI AutoPay webhooks.
