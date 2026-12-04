# AI Collaboration & Prompt Log — Customer Churn Analytics (BYOX 2026)

This file logs how the team (**Melvin & Sarang** on Research; **Shafi & Naman** on Frontend & Prototype) directed AI across each project area, using verified prompts, timestamps, and outputs.

---

## 1. Transcript Review & Requirement Framing
| Timestamp (IST) | Human Prompt Focus | AI Output & Verification |
| :--- | :--- | :--- |
| **Dec 3, 2026 · 11:49 AM** | Read the full mentor transcript (`i need only exact transcript.md`), separate required updates by project area, and set ownership (*Melvin & Sarang = Research*; *Shafi & Naman = Frontend*). | Audited all three transcript passes and extracted the mentor's core requirements: B2B ServiceNow positioning, replacing Kaggle citations with primary filings, numeric Lever 1 vs. Lever 2 proof, single `0–100` score + pre-churn triggers + competition + 3-step price sensitivity, plain-language Section 4, and high-level roadmap. |
| **Dec 3, 2026 · 12:11 PM – 04:49 PM** | Re-check lines flagged by the mentor as unclear and rewrite everything in direct, plain English without brackets or filler. | Rewrote Section 4 rules into explicit plain-language headings (`Switch to $8.99 Ad-Supported Plan`, `Give a Discount Sized to Price Sensitivity`, `Show Relevant Upcoming Releases`, `Auto-Retry + 1-Click Card Update`, `Pause Without Discounts`). |

---

## 2. Research & Primary Source Verification
| Timestamp (IST) | Human Prompt Focus | AI Output & Verification |
| :--- | :--- | :--- |
| **Dec 3, 2026 · 12:06 PM** | Update `README.md`, `discovery/day-04-requirements.md`, and `discovery/day-03-requirements.md` using verified SEC 10-K filings and primary industry benchmarks instead of Kaggle datasets. | Integrated Netflix FY2025 SEC Form 10-K (`$45,183.04M` rev, `29.49%` margin, `$23.28B` content cost, `$5.28B` tech/G&A, `$3,301.31M` S&M, `325M+` subs), regional ARM (`$17.20` UCAN to `$7.31` APAC), Antenna 2025 (`1.8%–2.5%` churn, `55%` survival, `50%` win-back), Recurly/Recurflux (`30%–38%` involuntary share, `22% → 55%–61%` recovery), Deloitte, Kantar, Hub, Churnkey, Churn.io, SearchLab, ACM TMIS, and Akamai QoE. |
| **Dec 4, 2026 · 08:59 AM** | Cross-verify all numbers and source URLs against primary research notes, remove placeholder data, and enforce direct wording. | Audited regional Q4 2024 totals (`89.63M + 101.34M + 53.33M + 57.33M = 301.63M`), checked 23 primary source URLs (`18/23` direct `HTTP 200` + `SQ Magazine Stats` linked in frontend Source #1), and verified zero Kaggle or placeholder text in source files. |

---

## 3. Visual Storyboards, GIFs & Markdown Integration
| Timestamp (IST) | Human Prompt Focus | AI Output & Verification |
| :--- | :--- | :--- |
| **Dec 3, 2026 · 05:09 PM – 05:17 PM** | Identify where numeric and journey visuals are needed across `README.md` and `day-04-requirements.md`, check GitHub Markdown media support, and write visual prompts. | Authored 9 distinct HyperFrames prompts (`d4-01`–`d4-04` for Day 4; `rm-01`–`rm-05` for README) in [video-prompt.md](./video-prompt.md) covering exclusion gates, scoring/competition, Lever 1 economics, offer routing, B2B overview, market scale, quantified user journeys, primary source audit, and team release plan. |
| **Dec 3, 2026 · 05:24 PM – 06:06 PM** | Generate all 9 visuals (`d4-01`–`d4-04` and `rm-01`–`rm-05`), check snapshots/contrast/motion, render GIFs + 30fps MP4s, and embed them in order inside `README.md` and `day-04-requirements.md`. | Rendered and verified all 9 GIFs (`assets/gifs/`) and 9 MP4s (`assets/videos/`), passed HyperFrames snapshot and `ffprobe` checks, and embedded all 9 GIFs + MP4 links cleanly in section order. |

---

## 4. React JS B2B Frontend Prototype & Validation
| Timestamp (IST) | Human Prompt Focus | AI Output & Verification |
| :--- | :--- | :--- |
| **Dec 3, 2026 · 07:08 PM – 08:47 PM** | Extract the mentor's exact frontend/prototype feedback (`visual prototype` vs. `functional`), then design and build a real B2B SaaS website in React JS (not a static chart page) with team login, rule engine, and end-user modal preview. | Created the design spec & plan (`docs/superpowers/`) and built **RetentionOS** in React 18 + Vite (`StorefrontPage`, `LoginPage`, `WorkspaceShell`, `SubscriberQueueTab`, `CustomerFlowModal`, `RulesStudioTab`, `RoiAndAuditTab`) with shared scoring/ROI logic in `frontend/src/engine/decisionEngine.js`. |
| **Dec 4, 2026 · 09:00 AM** | Audit all frontend copy and data against verified primary tables, use plain direct English, and run automated checks. | Removed synthetic placeholder tables, added verified FY2025 regional revenue, U.S. plan tiers, competitor churn, and sensitivity scenarios, and verified `6/6` unit tests (`frontend/tests/engine.test.mjs`) and `npm run build` (`frontend/dist/`). |

---

*Return to main project overview: [README.md](./README.md)*
