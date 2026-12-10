# Day 3 — Smallest Useful Test & Customer Requirements (India & Asia-Pacific)

- **Phase:** Discover (Day 3 — Wed, 02 Dec 2026)
- **Milestone:** Problem & customer requirements identified (B2B retention decision engine for Indian & Asia-Pacific streaming teams)
- **Evidence Type:** Netflix India RoC / MCA filings + verified India & APAC streaming/payment sources (Ormax Media 2025, RBI e-Mandate / NPCI UPI AutoPay, Razorpay, Deloitte India, StartupTalky, Media Partners Asia)

---

## 1. Core Assumption Tested
Indian and Asia-Pacific streaming subscribers leave for different reasons—price competition from local/bundled OTT apps, short-term event viewing inside months 1–3, or RBI card e-mandate / UPI AutoPay billing failures. Giving every subscriber the same discount wastes revenue on payment glitches and repeat promo-chasers. A B2B decision engine that detects pre-churn triggers and matches the right INR or UPI recovery action saves more active subscribers while protecting net margin.

---

## 2. Primary India & APAC Data Sources
*(All benchmarks trace directly to statutory filings, regulators, and regional market tracking rather than Kaggle proxy datasets.)*

- **Netflix India RoC / MCA Filings:** Operating revenue **₹3,769 crore** in FY25 (**+32% YoY** from ₹2,845.7 Cr in FY24), total income **₹3,842 Cr**, net profit **₹85 Cr** (**+63% YoY**), and **15M–16M+ paid subscribers** ([Indian Startup News](https://indianstartupnews.com/news/american-ott-giant-netflixs-indian-arm-reports-63-rise-in-net-profit-to-rs-85-crore-in-fy25-10596959) | [StartupTalky](https://startuptalky.com/news/netflix-india-revenue-profit-increase/) | [Economic Times](https://economictimes.indiatimes.com/industry/media/entertainment/netflix-india-sees-double-digit-growth-in-revenue-profit-for-fy24/articleshow/114860216.cms?from=mdr)).
- **Ormax Media India OTT 2025:** **148.2M active paid OTT subscriptions** across **601.2M digital video viewers**, plus **129.2M Connected TV (CTV) active users (+85% YoY)** ([Economic Times](https://economictimes.indiatimes.com/industry/media/entertainment/india-has-601-million-ott-users-and-148-million-active-paid-subscriptions-reveals-ormaxs-research-report/articleshow/123918016.cms?from=mdr) | [IBEF](https://www.ibef.org/news/india-has-601-million-over-the-top-ott-users-and-148-million-active-paid-subscriptions-reveals-ormax-s-research-report)).
- **RBI e-Mandate & NPCI UPI AutoPay (Razorpay):** Mandatory **24-hour pre-debit alert** and **₹15,000 AFA limit** caused **20%–30%+ recurring card failure spikes**, while **NPCI UPI AutoPay** achieves **<1% technical declines** ([RBI Circular](https://www.rbi.org.in/Scripts/BS_CircularIndexDisplay.aspx?Id=12722) | [Razorpay](https://razorpay.com/blog/upi-autopay-vs-card-e-mandates/)).
- **Media Partners Asia (MPA) & ContentAsia APAC:** Asia-Pacific contributed **30% of Netflix global net additions**; local programming powers **65%** of Netflix India acquisitions; India leads APAC video growth at **26%** ahead of China (**23%**), Japan (**15%**), Australia (**11%**), South Korea (**9%**), and Indonesia (**5%**); JioStar reaches **250M paid subs (65% telco-bundled)** ([ContentAsia](https://www.contentasia.tv/news/netflixs-stellar-year-local-programming-commitment-pays-significant-video-industry-growth) | [MPA JioStar](https://www.media-partners-asia.com/insights/jiostar%3A-velocity-impact) | [MPA SEA](https://www.media-partners-asia.com/insights/streaming-in-southeast-asia%3A-strong-growth-and-deeper-engagement)).
- **Deloitte India & StartupTalky Churn Studies:** High early exit concentration inside **months 1–3** and mobile price elasticity ([Livemint / Deloitte](https://www.livemint.com/industry/media/indian-ott-market-to-touch-13-15-bn-in-10-years-deloitte-11645515343481.html) | [StartupTalky](https://startuptalky.com/why-most-ott-subscribers-quit-before-the-3-month-mark/)).

---

## 3. Published Benchmarks & Product Impact

| Real Finding | Primary Source | What This Means for Our B2B Engine |
| :--- | :--- | :--- |
| India has **148.2M active paid OTT subscriptions** (`129.2M` CTV `+85% YoY`) | [Ormax / Economic Times](https://economictimes.indiatimes.com/industry/media/entertainment/india-has-601-million-ott-users-and-148-million-active-paid-subscriptions-reveals-ormaxs-research-report/articleshow/123918016.cms?from=mdr) | Shared CTV homes retain longer; mobile-only users need tailored entry plans |
| Card e-mandate declines spiked **20%–30%+** under RBI rules vs. **<1%** UPI tech declines | [Razorpay](https://razorpay.com/blog/upi-autopay-vs-card-e-mandates/) | Route card/UPI mandate fails to WhatsApp pre-debit alert + UPI AutoPay retry at **₹0** discount |
| High OTT exits inside **1–3 months** around marquee cricket/premieres | [StartupTalky](https://startuptalky.com/why-most-ott-subscribers-quit-before-the-3-month-mark/) | Block cash discounts inside `<3 months` tenure; offer a 30-day pause or Jio/Airtel bundle |
| Competitors price at **₹149/3-mo–₹1,499/yr** (JioHotstar) & **₹299/mo** (Prime/ZEE5) | [FoneArena](https://www.fonearena.com/blog/446175/jiohotstar-jiocinema-disney-plus-hotstar-merger.html) · [Subspace](https://subspace.money/subscriptions) | Route price-sensitive `₹499/₹649` members to **₹199 Basic** or **₹149 Mobile** |
| Local programming powers **65%** of Indian sign-ups & **>40%** engagement | [ContentAsia / MPA](https://www.contentasia.tv/news/netflixs-stellar-year-local-programming-commitment-pays-significant-video-industry-growth) | Score `40–64` members get matched Hindi & regional releases at **₹0** offer cost |

---

## 4. Next Step (Day 4 — Scoring & Plain-Language Routing)
Translate these findings into an automated **0–100 Retention Score**, INR exposure vs. target math (`₹3,769 Cr` FY25 RoC base), and plain-language actions in [day-04-requirements.md](./day-04-requirements.md).
