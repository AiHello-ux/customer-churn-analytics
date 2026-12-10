# AI Collaboration & Prompt Log — RetentionOS India (BYOX 2026)

Structured summary of prompts issued during Research, Economic Modeling, Decision Architecture, and Prototype Development, along with verified outputs delivered.

---

## 1. Discovery & B2B Product Positioning

- **Prompt Focus (Research & Strategy):**
  > *"Define a B2B churn retention SaaS product like ServiceNow tailored for streaming OTT teams in India and Asia-Pacific, rather than building an end-consumer app or using synthetic Kaggle datasets."*
- **AI Output & Verified Work:**
  - Defined **RetentionOS India**, targeting Growth, Product Monetization, and Payments teams at Indian/APAC OTT platforms.
  - Grounded market size strictly in statutory **RoC / MCA India** filings for **Netflix Entertainment Services India LLP** (**₹3,769 Cr** FY25 revenue, **+32% YoY**, **₹85 Cr** net profit) and **Ormax Media India OTT Report 2025** (**148.2M** active paid subscriptions, **601.2M** viewers, **129.2M** CTV users).

---

## 2. India & Asia-Pacific Primary Research Verification

- **Prompt Focus (Research Verification):**
  > *"Collect real verified data and live canonical URLs from India and the Asia-Pacific region covering Netflix India plans, local competitors, telecom bundling, and regional subscriber expansion."*
- **AI Output & Verified Work:**
  - Collected and `HTTP 200`-verified canonical sources across **7 primary groups**:
    1. **RoC India Filings** (`Indian Startup News`, `StartupTalky`, `Economic Times`).
    2. **Ormax Media & FICCI-EY** (`Economic Times`, `IBEF`, `Ormax PDF`).
    3. **RBI e-Mandate & NPCI UPI AutoPay** (`RBI Circulars`, `Razorpay`).
    4. **India OTT Pricing** (`Netflix India ₹149–₹649`, `JioHotstar`, `Amazon Prime Video`, `SonyLIV`, `ZEE5`).
    5. **Deloitte India & StartupTalky** (`1–3 month` early churn & mobile elasticity).
    6. **ACM TMIS & Fora Soft** (`60–90s` browse stall, `2s` playback latency).
    7. **Media Partners Asia (MPA) & ContentAsia** (`APAC 30% of global net adds`, `India 15M–16M+ subs & 65% local acquisition`, `SEA 12.8M subs`, `Japan 11M+ subs`).

---

## 3. Billing Compliance & Retention Decision Rules

- **Prompt Focus (Scoring & Guardrails):**
  > *"Separate involuntary payment failures under Indian RBI card rules and UPI AutoPay from voluntary cancellations, then design one automated 0–100 retention score with clear Yes/No actions."*
- **AI Output & Verified Work:**
  - Authored [day-04-requirements.md](./discovery/day-04-requirements.md) specifying two `₹0 Discount` exclusion gates (**Gate 1:** RBI card e-mandate declines / paused UPI AutoPay mandates in PhonePe/GPay; **Gate 2:** `<3 months` tenure or `>=3` repeat cancellations) followed by a normalized **0–100 composite score**.
  - Mapped plain-language actions (`Switch to ₹199 Basic / ₹149 Mobile`, `Sized Temporary Credit`, `₹0 Local Release Highlight`, `30-Day Pause`, `UPI AutoPay Retry`).

---

## 4. Interactive React Web Prototype & INR ROI Model

- **Prompt Focus (Frontend Engineering):**
  > *"Build an interactive web application with public overview, team sign-in, subscriber queue, live scoring rules slider studio, INR/APAC ROI calculator, and customer offer preview modal."*
- **AI Output & Verified Work:**
  - Built the React/Vite application in `frontend/` (`StorefrontPage`, `LoginPage`, `WorkspaceShell`, `SubscriberQueueTab`, `RulesStudioTab`, `RoiAndAuditTab`, `CustomerFlowModal`) powered by `retentionData.js` and `decisionEngine.js`.
  - Implemented INR Crores financial calculations (`calculateLeverEconomics`) anchored on `₹3,769 Cr` FY25 RoC India revenue and verified automated unit tests (`frontend/tests/engine.test.mjs`).
