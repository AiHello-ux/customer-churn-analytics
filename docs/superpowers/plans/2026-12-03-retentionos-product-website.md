# RetentionOS Commercial B2B Website Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild `customer-churn-analytics/frontend/` from a chart-centric dashboard into a commercial B2B SaaS product website (`RetentionOS`) with a public storefront, B2B team login, operational workflow studio, live end-user cancel/recovery modal preview, and primary-source ROI audit.

**Architecture:** React 18 (plain JavaScript `.jsx`/`.js`) single-page application managed via clean top-level view switching (`storefront`, `login`, `workspace`) with shared deterministic scoring/economics engine (`src/engine/decisionEngine.js`) and 100% audited non-Kaggle FY2025 primary datasets (`src/data/retentionData.js`).

**Tech Stack:** React 18, Vite 5, JavaScript (ES2022), `lucide-react`, Node built-in `node:test` for scoring engine verification.

**Spec:** `docs/superpowers/specs/2026-12-03-retentionos-product-website-design.md`

## Global Constraints
- Pure JavaScript (`.js` / `.jsx`), zero TypeScript files.
- Zero Kaggle metrics; anchor strictly in `README.md`, `discovery/day-04-requirements.md`, and `i need only exact transcript.md` (RoC MCA India, Ormax Media 2025, RBI e-Mandate / NPCI UPI AutoPay / Razorpay, Deloitte India, StartupTalky, Media Partners Asia, ACM TMIS, Fora Soft QoE).
- Preserve exact Step-A Exclusion Gates (Billing Risk, `>=3` cancels/2yr or `<3` mo tenure) and Step-B `0–100` Score (`15 + 35 + 25 + 25`, `>=65 YES`, `40–64 ₹0 Nudge`, `<40 NO`).

## Review Focus
- Custom policy thresholds (`minTenureMonths`, `serialCancelMin`, `yesThreshold`) modified in Rules Studio immediately recalculate all subscriber rows without division-by-zero or stale closures.
- Gate 1 (`autoPayOffOrExpiringCard`) always overrides Gate 2 and numeric pillars so billing failures never receive paid discounts.
- Adding or selecting a subscriber in the Queue opens the live End-Subscriber Cancel/Recovery Preview Modal matching its exact decision (`YES_AD`, `YES_DISCOUNT`, `NUDGE`, `BILLING`, `PAUSE`).
- Logging in via either role quick-login or custom form sets workspace context cleanly and allows returning to the public storefront or signing out.
- Mobile and desktop viewports render cleanly with zero horizontal overflow on tables, hero previews, or modals.

---

### Task 1: Configurable Decision Engine + Unit Tests
- Update `frontend/src/data/retentionData.js` with `DEFAULT_POLICY`, `SAAS_PLANS`, and enriched subscriber queue fields.
- Update `frontend/src/engine/decisionEngine.js` to accept optional `policy` parameter (`yesThreshold`, `nudgeThreshold`, `serialCancelMin`, `minTenureMonths`, pillar caps).
- Add `frontend/tests/engine.test.mjs` and verify all assertions pass with `node --test`.

### Task 2: Commercial Product Storefront & Light/Slate Design System
- Rewrite `frontend/src/styles/global.css` with commercial SaaS storefront tokens + crisp Shopify/ServiceNow workspace styling.
- Build `frontend/src/components/StorefrontPage.jsx` with navbar, interactive hero trigger preview, primary-source trust strip, product capability cards, 4 quantified journeys, SaaS deployment plans + Lever 1 ROI calculator, team/roadmap & 6-source audit section.

### Task 3: B2B Login, Customer Experience Preview & SaaS Studio Workspace
- Build `frontend/src/components/LoginPage.jsx` with workspace sign-in + quick demo roles.
- Build `frontend/src/components/CustomerFlowModal.jsx` rendering the live end-user cancel/pause/billing modal preview.
- Build `frontend/src/components/WorkspaceShell.jsx`, `SubscriberQueueTab.jsx`, `RulesStudioTab.jsx`, and `RoiAndAuditTab.jsx`.
- Wire everything cleanly in `frontend/src/App.jsx`.

### Task 4: Full Verification
- Run `node --test tests/engine.test.mjs` and `npm run build` in `frontend/`.
- Verify the live dev server is running cleanly and passes HTTP/smoke checks.
