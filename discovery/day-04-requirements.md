# Retention Decision Framework & Incentive Logic

- **Context:** 3-Week Streaming Churn & Retention MVP (Grounded in Netflix Churn Research PDF)
- **Purpose:** Define when to retain a customer (`Yes` vs. `No`), why/how to make that call, how to scope retention targets, and which offers fit each case.

---

## 1. Do You Want to Retain a Customer? (`Yes` vs. `No`)

**Short answer: No—not every customer[cite: 3, 5].**

Retaining every canceling or low-activity user is neither practical nor cost-effective[cite: 5]. The research highlights two major reasons blanket retention wastes money:
- **Involuntary churn (~34% of streaming churn):** Many subscribers drop off due to expired cards or failed payments rather than deciding to quit[cite: 3]. Giving promotional discounts to people whose card simply failed is unnecessary when payment recovery addresses the root issue[cite: 3].
- **Natural win-back / return behavior (~22%–27% within 3–12 months; ~40% of new sign-ups):** A meaningful share of churners come back on their own over time, meaning heavy incentives spent on users who would return anyway—or users repeatedly gaming short-term promos—can hurt net margins[cite: 3, 4, 5].

**Decision Principle:** Say **Yes** to offering a targeted retention action only when the subscriber is at risk of avoidable loss *and* the expected retained value outweighs the cost of the offer[cite: 4, 5]. Say **No** (to promotional retention offers) when the root cause is a billing failure, when the user is a repeat promo/serial churner, or when the expected return does not justify the discount[cite: 3, 4, 5].

---

## 2. Why and How to Decide `Yes` or `No`

Use four signals from the research to score whether a subscriber should receive a retention offer:

| Signal / Factor | What the Research Shows | Decision Rule (`Yes` vs. `No`) |
| :--- | :--- | :--- |
| **Voluntary vs. Involuntary Churn** | Roughly **34%** of churn is involuntary (expired cards/payment failures), while payment retries/account updaters recover **~70%–91%** of failed payments[cite: 3]. | **No** to promo discounts on failed payments; route to billing retry/payment-update flows first[cite: 3]. |
| **Engagement & Inactivity Trend** | Early warning signs include fewer logins, shorter sessions, skipping new releases, and prolonged inactivity (e.g., >30 days idle vs. <10 days)[cite: 4]. | **Yes** when catching a noticeable engagement drop early; **No** to heavy discounts if a user is completely disengaged with low likelihood of converting[cite: 4]. |
| **Price Sensitivity vs. Rotational ("Show-Chaser") Churn** | Price is a primary driver (cited by **36%–45%**; **61%** say a $5 hike would make them cancel), while **~25%** are serial churners and **32%** binge and cancel[cite: 3, 4]. | **Yes** with a fit-for-purpose option (tier/price relief for cost pressure; pause/win-back for breaks) unless they are abusing promos[cite: 3, 4]. |
| **Unit Economics (ARPU vs. CAC & Churn Impact)** | Global ARPU is roughly **~$11.70/mo** (~$17–$18 in U.S./Canada; ~$7.30 in APAC), estimated CAC is **~$100–$150**, and even a **1 percentage point** monthly churn drop on ~300M subs equals ~3M fewer cancels/month (~$35M/mo or ~$420M/yr)[cite: 4, 5]. | **Yes** when expected retained revenue exceeds offer cost; **No** when discount cost erodes margin without realistic multi-month retention[cite: 4, 5]. |[cite: 3, 4, 5]

---

## 3. How Many to Retain if `No` (Setting Scope & Boundaries)

Rather than picking an arbitrary headcount to drop, define **how many you exclude from promotional offers** using clear cohort rules:

1. **Exclude involuntary payment failures from discount offers (~34% benchmark):** Handle them through payment retries and card-updater prompts instead of price cuts[cite: 3].
2. **Exclude or cap serial promo-chasers:** With **~25%** of streamers canceling $\ge 3$ times in two years and **38%** bingeing and canceling within three months, set eligibility rules (such as minimum tenure or cooldowns) so you do not subsidize constant sign-up/cancel cycles[cite: 3].
3. **Focus on high-leverage voluntary risk:** Target your retention algorithm on voluntary/at-risk users where expected retained months $\times$ plan price beats the incentive cost, and track **net retained revenue** (revenue kept minus offer cost) rather than raw "clicks on an offer"[cite: 4, 5].

---

## 4. What Are the Incentives or Offers if the Answer Is `Yes`?

Match the incentive to *why* the subscriber is wavering rather than using a single generic discount[cite: 3, 4]:

- **Plan Downgrade / Ad-Supported Tier Option:** Helps price-sensitive subscribers stay on a lower-cost or ad-supported plan instead of canceling completely (ad tiers have become a major lower-cost path)[cite: 4].
- **Pause / Low-Friction Win-Back & Watchlist Continuity:** Supports seasonal viewers or "finished my show" churners—especially given **22%–27%** resubscription within 3–12 months—by letting them take a break while keeping profiles, watchlists, and recommendations intact[cite: 3, 4].
- **Targeted Content & Re-Engagement Nudges:** For users with dropping logins, shorter sessions, or skipped releases, surface relevant shows or upcoming drops to pull them back into active viewing[cite: 4].
- **Billing / Payment Update Prompts:** When payment details lapse, prompt a quick card or payment-method refresh rather than offering a discount[cite: 3].

---

## 5. Summary Checklist for Product Design & Algorithm
- **Separate billing recovery from retention offers** so failed cards don't trigger unnecessary discounts[cite: 3].
- **Detect engagement drops early** (logins, session length, skipped releases, inactivity duration) before a user reaches full churn[cite: 4].
- **Match offer type to churn cause** (downgrade/price relief vs. pause/win-back vs. content nudge)[cite: 3, 4].
- **Guard against promo abuse and measure net revenue saved**, not just offer acceptance[cite: 3, 4, 5].