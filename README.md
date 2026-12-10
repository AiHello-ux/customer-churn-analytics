# RetentionOS India — B2B OTT Subscriber Retention Engine (Netflix India & Asia-Pacific Case)

**BYOX 2026 Product Sprint — Problem Discovery, India & APAC Unit Economics, and Interactive Prototype**

---

## 1. B2B Product & Target Customer

![B2B Decision Engine Overview (India & APAC)](assets/gifs/rm-01-b2b-engine-overview.gif)
*Visual 1 — B2B Workflow Automation & Target Buyer Overview ([30fps MP4](assets/videos/rm-01-b2b-engine-overview.mp4))*

- **Business Model:** **B2B SaaS / Workflow Automation** (similar to enterprise workflow platforms like ServiceNow that sell decision engines to businesses rather than directly to end consumers).
- **Target Customer:** **Growth, Product Monetization, and Payments teams at Indian & Asia-Pacific OTT streaming platforms** (anchored on **Netflix Entertainment Services India LLP** and **Asia-Pacific (APAC)** regional performance).
- **Core Problem:** Indian OTT platforms reached **148.2M active paid subscriptions** across **601.2M digital video viewers** ([Ormax Media 2025 via Economic Times](https://economictimes.indiatimes.com/industry/media/entertainment/india-has-601-million-ott-users-and-148-million-active-paid-subscriptions-reveals-ormaxs-research-report/articleshow/123918016.cms?from=mdr)), yet platforms face heavy early churn in **months 1–3** after marquee cricket tournaments and premieres ([StartupTalky India](https://startuptalky.com/why-most-ott-subscribers-quit-before-the-3-month-mark/)) plus **20%–30%+** recurring payment failures caused by RBI card e-mandate compliance ([Razorpay](https://razorpay.com/blog/upi-autopay-vs-card-e-mandates/) | [RBI](https://rbi.org.in/)). Without an automated pre-churn scoring engine, platforms waste discounts on billing failures and lose price-sensitive accounts instead of routing them to lower INR tiers or NPCI UPI AutoPay retries.

---

## 2. Team Profile & Ownership

| Team Member | Track | Responsibilities |
| :--- | :--- | :--- |
| **Melvin** | Research Track | India market sizing (RoC India & Ormax), RBI/NPCI UPI AutoPay payment rules & INR unit economics |
| **Sarang** | Research Track | Indian OTT competitor pricing (`JioHotstar`, `Prime Video`, `SonyLIV`, `ZEE5`), APAC regional tracking (`MPA`), cancel triggers & 0–100 scoring |
| **Shafi** | Frontend & Prototype Track | React web architecture, interactive `0–100` scoring engine, workspace screens & code ownership |
| **Naman** | Frontend & Prototype Track | Quantified Indian customer journey views, end-user offer modals & UI polish |

---

## 3. India & Asia-Pacific Market Scale and As-Is vs. Target Economics

### Verified Market Scale (India RoC Filings & Asia-Pacific Benchmarks)

![India & Asia-Pacific Market Scale, Plans & Churn Benchmarks](assets/gifs/rm-02-market-scale-and-levers.gif)
*Visual 2 — India & Asia-Pacific Scale, INR Plan Tiers & Churn Stress Benchmarks ([30fps MP4](assets/videos/rm-02-market-scale-and-levers.mp4))*

- **Netflix India Financials (RoC / MCA India):** Operating revenue of **₹3,769 crore** in FY25 (**+32% YoY** from **₹2,845.7 crore** in FY24; **₹314.08 crore/month** average MRR), total income **₹3,842 crore**, and net profit **₹85 crore** (**+63% YoY** from **₹52.4 crore**) ([Indian Startup News](https://indianstartupnews.com/news/american-ott-giant-netflixs-indian-arm-reports-63-rise-in-net-profit-to-rs-85-crore-in-fy25-10596959) | [StartupTalky](https://startuptalky.com/news/netflix-india-revenue-profit-increase/) | [Economic Times](https://economictimes.indiatimes.com/industry/media/entertainment/netflix-india-sees-double-digit-growth-in-revenue-profit-for-fy24/articleshow/114860216.cms?from=mdr)).
- **Subscriber Scale & Local Engagement (India & APAC):** Netflix surpassed **15M–16M+ paid subscribers** in India ([afaqs!](https://www.afaqs.com/news/media/ten-years-of-netflix-and-prime-video-the-platforms-that-reset-indias-streaming-business-11170120) | [ContentAsia / MPA](https://www.contentasia.tv/news/netflixs-stellar-year-local-programming-commitment-pays-significant-video-industry-growth)), generating an implied FY25 India average ARPU of **~₹224.35/month** across an estimated **14M FY25 midpoint base**. Across **Asia-Pacific (APAC)**, the region drove **30% of Netflix's global net subscriber additions** and **12% of revenue growth (20% in Q4)** ([ContentAsia / MPA](https://www.contentasia.tv/news/netflixs-stellar-year-local-programming-commitment-pays-significant-video-industry-growth)). In India, local programming powers **65% of new sign-ups** and **over 40% of viewing engagement**.
- **Regional Asia-Pacific Leaders (Media Partners Asia):**
  - **India:** Leads incremental APAC video revenue growth at **26% share** (2024–2029), followed by China (**23%**), Japan (**15%**), Australia (**11%**), South Korea (**9%**), and Indonesia (**5%**) ([ContentAsia / MPA](https://www.contentasia.tv/news/netflixs-stellar-year-local-programming-commitment-pays-significant-video-industry-growth)).
  - **Southeast Asia (5 Core Markets):** **12.8M** Netflix subscribers (ahead of Viu at **9.9M**), **3.1B+ streaming hours**, and growing Connected TV (**CTV**) viewership ([Media Partners Asia](https://www.media-partners-asia.com/insights/streaming-in-southeast-asia%3A-strong-growth-and-deeper-engagement)).
  - **Japan:** Over **11M** paid subscribers backed by anime and local originals ([ContentAsia / MPA](https://www.contentasia.tv/news/netflixs-stellar-year-local-programming-commitment-pays-significant-video-industry-growth)).
- **Connected TV (CTV) vs. Mobile Churn:** India has **129.2M** active CTV users (**+85% YoY**), and shared TV households (`₹499 Standard` / `₹649 Premium`) retain longer than mobile-only accounts ([Ormax / IBEF](https://www.ibef.org/news/india-has-601-million-over-the-top-ott-users-and-148-million-active-paid-subscriptions-reveals-ormax-s-research-report)).
- **RBI e-Mandate & NPCI UPI AutoPay:** Under RBI rules (**₹15,000** AFA-free recurring cap + mandatory **24-hour pre-debit notification**), recurring credit/debit card failures spiked to **20%–30%+**, whereas **NPCI UPI AutoPay** achieves **<1%** technical declines ([RBI Circular](https://www.rbi.org.in/Scripts/BS_CircularIndexDisplay.aspx?Id=12722) | [Razorpay](https://razorpay.com/blog/upi-autopay-vs-card-e-mandates/)).

### The Two Retention Levers & Why Lever 1 Is Priority #1

1. **Lever 1 — Retention Volume (Primary Focus):** Keep more active Indian & APAC subscribers from churning before renewal.
2. **Lever 2 — Offer Cost Control (Secondary Guardrail):** Keep discount cost at **₹0** for billing failures and short-tenure repeat cancelers, reserving step-downs or credits only for high-ROI voluntary risk.

#### As-Is vs. Target Comparison (Modeled on Verified FY25 RoC Revenue ₹3,769 Cr / ₹314.08 Cr MRR)

| Metric | As-Is Stress Band (3.0%–4.0% Monthly Model) | Target Scenario (-100 bps Reduction) | Basis |
| :--- | :--- | :--- | :--- |
| **Monthly Exits** | **~0.42M** (at 3.0%) to **~0.56M/mo** (at 4.0% early-churn stress) | **+0.14M** annual subscriber-years retained (per 1% cut) | 14M FY25 midpoint estimate anchored on RoC **₹3,769 Cr** rev |
| **Revenue Exposed** | **₹9.42 Cr–₹12.56 Cr/mo** (**₹113.07 Cr–₹150.76 Cr/yr**) | **+₹37.69 Cr/yr** annual target saved (**+₹200+ Cr** 12-mo compounded cohort value at monthly 1% cut) | Computed from FY25 RoC India filing (**₹314.08 Cr/mo**) |
| **Operating Margin Protection** | **₹85 Cr** FY25 net profit (**+63% YoY**) | Preserves net profit by avoiding unnecessary coupon spend on **20%–30%+** card mandate failures | [Indian Startup News RoC Report](https://indianstartupnews.com/news/american-ott-giant-netflixs-indian-arm-reports-63-rise-in-net-profit-to-rs-85-crore-in-fy25-10596959) |

*(Note: Because Netflix India does not disclose exact monthly churn percentages in RoC filings, `2%–5%` rates in the simulator are scenario stress bands applied cleanly to the verified **₹3,769 crore** FY25 revenue base.)*

---

## 4. Quantified Customer Journeys (India & APAC)

![Quantified India & APAC User Journeys](assets/gifs/rm-03-quantified-user-journeys.gif)
*Visual 3 — Frame-by-Frame Quantified India & APAC User Journeys ([30fps MP4](assets/videos/rm-03-quantified-user-journeys.mp4))*

```mermaid
flowchart LR
    subgraph J1["Journey 1: Price-Sensitive Subscriber (₹499 Standard / ₹649 Premium)"]
        A1["1. Compares vs ₹299/mo rivals or JioHotstar ₹149/3-mo"] --> A2["2. Visits cancel screen prior to debit"]
        A2 --> A3["3. Score >= 65 & high sensitivity"]
        A3 --> A4["4. Switch to ₹199 Basic (keeps TV) or ₹149 Mobile"]
    end

    subgraph J2["Journey 2: Early-Month Event Subscriber (<3 Months Tenure)"]
        B1["1. Completes tentpole premiere or cricket window"] --> B2["2. <3 mo tenure or >=3 prior cancels"]
        B2 --> B3["3. Early-churn gate sets cash discount to ₹0"]
        B3 --> B4["4. Offer 30-day pause or Jio/Airtel bundle path"]
    end
```

```mermaid
flowchart LR
    subgraph J3["Journey 3: RBI e-Mandate / UPI AutoPay Failure (Not True Voluntary Churn)"]
        C1["1. Card declines (20%-30%+ RBI spike) or UPI paused in PhonePe/GPay"] --> C2["2. Billing gate sets promo discount to ₹0"]
        C2 --> C3["3. 24-hr WhatsApp alert + fallback to NPCI UPI AutoPay"]
        C3 --> C4["4. Recovers full ₹149–₹649 MRR at <1% technical failure"]
    end

    subgraph J4["Journey 4: Indian OTT Monetization Team (B2B Buyer)"]
        D1["1. Tracks watch drops & RBI/UPI mandate status"] --> D2["2. Runs automated 0–100 score daily"]
        D2 --> D3["3. Routes ₹199/₹149 step-down, local releases, pause, or UPI retry"]
        D3 --> D4["4. Tracks Net Retained Revenue in INR Crores"]
    end
```

---

## 5. Automated Pre-Churn Decision & Offer Flow

![India Decision Pipeline & Primary Sources](assets/gifs/rm-04-automated-decision-architecture.gif)
*Visual 4 — Automated Decision Pipeline & India/APAC Evidence Audit ([30fps MP4](assets/videos/rm-04-automated-decision-architecture.mp4))*

Full scoring logic, RBI/UPI gates, Indian OTT competitor gaps, and plain-language offer rules are documented in [day-04-requirements.md](./discovery/day-04-requirements.md).

```mermaid
flowchart TD
    S["Pre-Churn Signal Prior to Renewal"] --> G1{"RBI Card / UPI Mandate Issue?"}
    G1 -- "Yes" --> R1["NO Discount (₹0) -> 24-hr Pre-Debit Alert + UPI AutoPay Retry"]
    G1 -- "No" --> G2{"<3 Months Tenure or >=3 Cancels?"}
    G2 -- "Yes" --> R2["NO Discount (₹0) -> 30-Day Pause + Watchlist Retained"]
    G2 -- "No" --> SC["Compute 0–100 Retention Score"]
    SC -- "Score >= 65 (YES)" --> O1["Offer Switch to ₹199 Basic / ₹149 Mobile or Sized Credit"]
    SC -- "Score 40–64" --> O2["₹0 Action: Highlight Upcoming Hindi & Regional Releases"]
    SC -- "Score < 40 (NO)" --> O3["No Offer -> Protect ₹85 Cr FY25 Net Margin"]
```

---

## 6. Primary Data Sources & Evidence Audit

| # | Primary Source | Verified Links | Metrics Used | Scope & Limits |
| :--- | :--- | :--- | :--- | :--- |
| 1 | **Netflix India RoC / MCA Filings** | [ISN FY25](https://indianstartupnews.com/news/american-ott-giant-netflixs-indian-arm-reports-63-rise-in-net-profit-to-rs-85-crore-in-fy25-10596959) · [StartupTalky FY24](https://startuptalky.com/news/netflix-india-revenue-profit-increase/) · [Economic Times](https://economictimes.indiatimes.com/industry/media/entertainment/netflix-india-sees-double-digit-growth-in-revenue-profit-for-fy24/articleshow/114860216.cms?from=mdr) | `₹3,769 Cr` FY25 rev (`+32%`), `₹85 Cr` net profit (`+63%`), `₹2,845.7 Cr` FY24 rev, `~12M -> 16M+` subs | Official statutory filings; no public monthly churn split |
| 2 | **Ormax Media India OTT 2025 & FICCI-EY** | [ET (Ormax)](https://economictimes.indiatimes.com/industry/media/entertainment/india-has-601-million-ott-users-and-148-million-active-paid-subscriptions-reveals-ormaxs-research-report/articleshow/123918016.cms?from=mdr) · [IBEF](https://www.ibef.org/news/india-has-601-million-over-the-top-ott-users-and-148-million-active-paid-subscriptions-reveals-ormax-s-research-report) · [Ormax PDF](https://www.ormaxmedia.com/insights/stories/download-file.php?type=pdf&key=the-ormax-ott-audience-report-2025) | `148.2M` paid OTT subs, `601.2M` viewers, `129.2M` CTV users (`+85% YoY`), telecom bundling stability | Indian consumer audience panel |
| 3 | **RBI & NPCI UPI AutoPay / Razorpay** | [RBI](https://rbi.org.in/) · [RBI Circular](https://www.rbi.org.in/Scripts/BS_CircularIndexDisplay.aspx?Id=12722) · [Razorpay UPI vs Card](https://razorpay.com/blog/upi-autopay-vs-card-e-mandates/) · [UPI AutoPay](https://razorpay.com/upi-autopay/) | `₹15,000` AFA limit, `24-hr` pre-debit rule, `20%–30%+` card failure spikes, `<1%` UPI technical fails | Indian regulatory recurring payments infrastructure |
| 4 | **India OTT Pricing (2025–2026)** | [Netflix India](https://help.netflix.com/en/node/24926) · [JioHotstar](https://www.fonearena.com/blog/446175/jiohotstar-jiocinema-disney-plus-hotstar-merger.html) · [Subspace](https://subspace.money/subscriptions) · [TOI](https://timesofindia.indiatimes.com/gadgets-news/netflix-is-discontinuing-its-cheapest-ad-free-subscription-plan-in-these-countries/articleshow/107118403.cms) | `₹149–₹649` Netflix; JioHotstar `₹149/3mo–₹1,499/yr`; Prime `₹299/mo`; SonyLIV `₹399/mo`; ZEE5 `₹299/mo` | Direct Indian consumer plan pricing |
| 5 | **Deloitte India & StartupTalky Churn Studies** | [Livemint / Deloitte](https://www.livemint.com/industry/media/indian-ott-market-to-touch-13-15-bn-in-10-years-deloitte-11645515343481.html) · [StartupTalky Churn](https://startuptalky.com/why-most-ott-subscribers-quit-before-the-3-month-mark/) | Price elasticity on mobile plans, `1–3 month` early event churn spikes | Indian SVOD retention studies |
| 6 | **Netflix Recommender (ACM TMIS) & Video QoE** | [ACM TMIS PDF](https://ailab-ua.github.io/courses/resources/netflix_recommender_system_tmis_2015.pdf) · [Fora Soft QoE](https://www.forasoft.com/learn/video-quality/articles-vqm/business-case-for-measuring-quality) | `60–90s` browse stall, `75%–80%` rec-driven viewing, `2s` startup threshold (`+5.8%/sec` abandonment) | Playback & personalization telemetry |
| 7 | **Media Partners Asia (MPA) & ContentAsia APAC** | [ContentAsia MPA](https://www.contentasia.tv/news/netflixs-stellar-year-local-programming-commitment-pays-significant-video-industry-growth) · [MPA SEA](https://www.media-partners-asia.com/insights/streaming-in-southeast-asia%3A-strong-growth-and-deeper-engagement) · [MPA Insights](https://www.media-partners-asia.com/insights/video-content-investment-%26-consumption-balancing-growth-and-profitability) · [afaqs!](https://www.afaqs.com/news/media/ten-years-of-netflix-and-prime-video-the-platforms-that-reset-indias-streaming-business-11170120) | APAC `30%` global net adds, India `65%` local sign-ups (`>15M–16M` subs), SEA `12.8M` subs, Japan `11M+` | Asia-Pacific SVOD & CTV regional panel |

---

## 7. Current Status & Release Plan

![Team Ownership & 3-Phase Release Plan](assets/gifs/rm-05-team-status-release-plan.gif)
*Visual 5 — Parallel Team Tracks & 3-Phase Release Plan ([30fps MP4](assets/videos/rm-05-team-status-release-plan.mp4))*

- **Phase 1 — Discovery & India/APAC Economics (Done):** B2B scope (`ServiceNow` workflow model), verified RoC/Ormax/RBI/MPA metrics, INR sensitivity modeling, and `0–100` decision rules.
- **Phase 2 — Visual Interactive Prototype (In Progress):** React web application (`frontend/`) with public overview, team sign-in, interactive subscriber queue, editable Rules Studio, INR/APAC ROI calculator, and end-user offer modal.
- **Phase 3 — Functional MVP (Next):** Live scoring API integrated with Razorpay / NPCI UPI AutoPay webhooks and Net Retained MRR attribution in INR.

**AI Collaboration & Prompt Log:** [README-AI-LOG.md](./README-AI-LOG.md)
