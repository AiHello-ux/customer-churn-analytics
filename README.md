# Customer Churn Analytics (Netflix SVOD Retention)

**BYOX 2026 Product Sprint — Problem Discovery & Evidence**

## Team Members
- **Melvin**
- **Shafi**
- **Naman**
- **Sarang**

---

## Problem Statement
Subscription platforms struggle not only to **predict which users are about to churn**, but also to identify **which at-risk or churned users are actually worth incentivizing to retain or win back**—especially when **42% of canceled streaming subscribers already churn and return cyclically within 12 months** (Antenna 2025). Without distinguishing persuadable subscribers from cyclic or low-ROI churners, retention teams either lose savable customers or waste expensive offers on users who would leave regardless or return on their own.

---

## Data Sources & Proxy Evidence Audit

| # | Dataset / Source | Link / File | Scope & Role in Analysis | Known Limitations |
| :--- | :--- | :--- | :--- | :--- |
| 1 | **Netflix Customer Churn & Engagement Analytics** | [Kaggle Dataset](https://www.kaggle.com/datasets/zeyadmohamed26/netflix-customer-churn-and-engagement-analytics) | Customer churn & engagement reference dataset | Kaggle public dataset (reference link) |
| 2 | **Netflix Customer Churn Dataset** (`n = 5,000`) | [Kaggle Dataset](https://www.kaggle.com/datasets/abdulwadood11220/netflix-customer-churn-dataset) | **Primary behavioral churn driver model** (5-fold RF ROC-AUC = `0.9912`, habit cliff & profile/plan thresholds) | Balanced `50.3%` churn rate (valid for relative risk drivers & thresholds, not population churn rate) |
| 3 | **Netflix User Watching Behavior Dataset** (`n = 50,000`) | [Kaggle Dataset](https://www.kaggle.com/datasets/rhythmghai/netflix-user-watching-behavior-dataset) | Audited for behavioral signals (`ROC-AUC = 0.4998`, all numeric `\|r\| ≤ 0.0069`) | **Excluded from causal claims** (uniform synthetic noise around a flat `19.93%` churn target) |
| 4 | **Netflix Reviews — Play Store (Daily Updated)** (`n = 166,512`) | [Kaggle Dataset](https://www.kaggle.com/datasets/ashishkumarak/netflix-reviews-playstore-daily-updated) | **Primary Voice-of-Customer (VoC) & cancel-intent driver analysis** (Sep 2018 – Nov 2026) | Android Play Store user bias; vocal 1★/5★ skew; excludes silent churners |
| 5 | **Antenna State of Subscriptions: Premium SVOD 2025 Year in Review** | `Antenna_SVOD_2025_Year_in_Review.pdf` | **Macro industry benchmark** (`55%` Netflix 12-mo standalone survival vs `59%` Disney+/Hulu/Max bundle; `50%` 12-mo Netflix win-back) | US-only scope; excludes free trials & MVPD/telco bundles |

---

## Key Supporting Evidence Highlights

* **The Habit Cliff (`n = 5,000`):** `avg_watch_time_per_day` (`44.2%` RF importance), `watch_hours` (`r = -0.480`), and `last_login_days` (`r = +0.472`) drive churn; `age`, `gender`, `region`, `device`, and `favorite_genre` show no statistically significant impact (`p > 0.32`).
* **Silent Churn Before Day 30:** `54.2%` of users who logged in within the past `14 days` but watched `< 5 hours` still churned (`234 / 432`).
* **Voice of Customer (`n = 166,512`):** `75,791` reviews (`45.5%`) are `1–2★`; ratings dipped to `2.20★` (`66.0%` `1–2★`) in 2023 during the password-sharing crackdown and recovered to `3.69★` in 2026. Among `1,027` explicit subscription-cancellation reviews in 2024–2026 (`1.26★` avg), top themes are **Price/Value (`19.3%`)**, **Household/Travel Lockouts (`18.5%`)**, **App/Playback/Offline Bugs (`11.0%`)**, **Support/Cancel Friction (`8.4%`)**, and **Ads on Paid Tiers (`6.6%`)**.
* **Market Maturation & Boomerang Churn:** US SVOD growth halved (`+12%` to `+7%` YoY), while `50%` of 2024 Netflix cancels resubscribed within 12 months—making early retention and win-back prevention critical.
