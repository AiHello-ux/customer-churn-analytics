# Video & GIF Prompts — Customer Churn Analytics (HyperFrames)

**Chosen Tool:** HyperFrames (`C:\Users\My PC\.gemini\config\skills\hyperframes\SKILL.md`) — HTML + CSS + SVG + GSAP rendered frame-by-frame to MP4 (and converted to optimized GitHub GIFs via FFmpeg `palettegen`/`paletteuse`), ideal for dark-tech card-and-chart explainers built from exact data.

---

## PART A — Dedicated Visuals for `discovery/day-04-requirements.md` (4 Separate Visuals)

### Day 4 Visual 1 — `d4-01-yes-no-exclusion-gates` (Section 1: `Yes` vs. `No` Quantitative Rule)
```text
TOOL: HyperFrames. Use the hyperframes skill.

GOAL: Show monetization and data teams at streaming platforms why blanket retention discounts fail and how a single 0–100 score separates Yes vs. No prior to churn.

FORMAT: 1280 x 720, 30 fps, 14s, 16:9 GitHub README / MD explainer (rendered to MP4 and optimized GIF).
AUDIO: none. CAPTIONS: no.

VISUAL STYLE
- Background: near-black #0B0B0E with faint 40px grid (rgba(255,255,255,0.04)) and subtle top radial glow (#3B2A7A at 25% opacity).
- Palette: card #16161B (1px solid #2A2A33, radius 16px), amber accent #FFB800, positive emerald #3FB950, risk red #E5484D, blue #58A6FF, text #FFFFFF, muted #8A8A93.
- Typography: Inter 700-800 headings, Inter 500 body, JetBrains Mono tabular labels.
- Recurring UI elements: top-left section tag "DAY 4 · SEC 01 · YES VS NO RULE" with amber square; bottom source bar in muted monospace.
- Shape language: 16px rounded dark cards, thin 1px borders, crisp SVG strokes.

SCENES (timecoded)
Scene 1 (0-4.5s): Full-width hero counter card enters (opacity 0->1, y 16->0, power3.out). Count-up numbers: "325M+" Paid Subs and "6.27M–7.83M / mo" Gross Exits (2.0%–2.5% monthly churn on 313.31M avg base). Sub-label: "Manual review is impossible — must automate."
Scene 2 (4.5-9.5s): Horizontal stacked breakdown bar animates left-to-right (width 0->100%, stagger 0.15s, power3.out) showing why not everyone gets a discount: "30%–38% Billing Failures" (#E5484D, 3.0%/mo failure, 55%–61% recovery), "23%–33% Serial Churners" (#FFB800, 3+ cancels in 2 yrs), and "50% 12-Mo Natural Win-Back" (#58A6FF, 42% by Month 6).
Scene 3 (9.5-14s): Automated 0–100 Decision Threshold Gauge draws itself left-to-right via SVG stroke-dashoffset and lights up 3 zones: "< 40 NO (Preserve Margin)", "40–64 $0 Content Nudge Only", ">= 65 YES (Offer Beats Cost vs 5x–25x Acquisition)". Hold final frame 1.5s.

MOTION RULES
- GSAP gsap.timeline({ paused: true }) with fromTo tweens only, power3.out entrances, tabular-nums on all count-ups, deterministic frame seeking.

DATA (use exactly, do not alter): 325M+ subs, 313.31M avg base, 6.27M–7.83M/mo exits, 2.0%–2.5% monthly churn, 30%–38% involuntary, 3.0%/mo failure, 55%–61% recovery, 50% 12-mo win-back, 42% M6, 23%–33% serial churners, 5x–25x acquisition vs retention, $3,301.31M S&M, Score >= 65 YES, 40–64 $0 Nudge, < 40 NO.

CONSTRAINTS
- Self-contained HTML/CSS/SVG/GSAP; no remote images or unbundled fonts; no text clipping; keep text inside 90% safe box.

DELIVERY
- Lint the composition, check and snapshot key frames, fix any issues, then render to MP4 with the HyperFrames CLI and convert to assets/gifs/d4-01-yes-no-exclusion-gates.gif.

ASSUMPTIONS: Dark-tech data-story style at 16:9 widescreen optimized for clear reading inside GitHub Markdown.
```

---

### Day 4 Visual 2 — `d4-02-score-triggers-competition` (Section 2: Pre-Churn Triggers, Competition & Single 0–100 Score)
```text
TOOL: HyperFrames. Use the hyperframes skill.

GOAL: Demonstrate to streaming data teams how pre-score gates, pre-churn triggers, regional value, competition, and price sensitivity collapse into one automated 0–100 score.

FORMAT: 1280 x 720, 30 fps, 16s, 16:9 GitHub Markdown explainer.
AUDIO: none. CAPTIONS: no.

VISUAL STYLE
- Background: #0B0B0E with 40px subtle grid; card #16161B (border #2A2A33, radius 16px).
- Palette: amber #FFB800, blue #58A6FF, emerald #3FB950, red #E5484D, text #FFFFFF, muted #8A8A93.
- Typography: Inter headings/body, JetBrains Mono labels & numeric readouts.
- Recurring UI elements: top-left "DAY 4 · SEC 02 · SCORING & COMPETITION"; bottom primary-source strip.

SCENES (timecoded)
Scene 1 (0-4s): Two Step-A Exclusion Gate cards slide in (power3.out): "Gate 1: Billing Risk (Auto-pay off / Expiring card) -> NO Promo" and "Gate 2: Promo Abuse (>=3 cancels/2yr or <3 mo tenure) -> Pause Only".
Scene 2 (4-9.5s): Side-by-side 2-subscriber simulator animates the 4 weighted pillars (total 100 pts): "1. Pre-Churn Trigger (15 pts)", "2. Engagement & Regional Value (35 pts: $17.20 UCAN vs $7.31 APAC; 60–90s browse drop)", "3. Competition (25 pts: 59% Bundle vs 55% Netflix; 14.2% YouTube vs 7.8% Netflix TV)", "4. Price Sensitivity (25 pts: +70 bps Jan '25 spike 1.8%->2.5%; 61% at +$5)". Subscriber A (UCAN, Price-Hike Risk) fills bars to "78 / 100 -> YES (Sized Discount)"; Subscriber B (Dormant / Low Value) stops at "31 / 100 -> NO".
Scene 3 (9.5-16s): Right-side mini comparison chart grows cleanly showing Regional ARM ($17.20 UCAN, $10.96 EMEA, $8.01 LATAM, $7.31 APAC) alongside 12-Mo Survival (59% Disney+/Hulu/Max Bundle vs 55% Netflix vs 33% Disney+ / 31% Hulu / 28% HBO Max) and the 3-step Price Sensitivity rule (Competitor Delta -> Own Hike -> Post-Yes Discount Size). Hold 1.5s.

MOTION RULES
- GSAP paused timeline, staggered bar-width growth (stagger 0.12s, expo.out), tabular count-up on score totals (0->78 and 0->31).

DATA (use exactly, do not alter): 15 pts Trigger, 35 pts Engagement/Value, 25 pts Competition, 25 pts Price Sensitivity, $17.20 UCAN, $10.96 EMEA, $8.01 LATAM, $7.31 APAC, 60–90s browse drop, 75%–80% recs, 49% slow-discovery cancel, 59% bundle vs 55% Netflix, 70%->29% bundle churn drop, 49% #1 rank, 6x default defense, 14.2% YouTube vs 7.8% Netflix, +43% FAST, +70 bps (1.8%->2.5%), 61% at +$5, 26% single-title exit.

CONSTRAINTS
- Self-contained HTML/CSS/SVG/GSAP; no remote URLs; keep all chart labels inside safe bounds without overlap.

DELIVERY
- Lint, snapshot midpoints, render to MP4 via HyperFrames CLI, and export assets/gifs/d4-02-score-triggers-competition.gif.

ASSUMPTIONS: Uses verified primary figures from FY2025 10-K, Antenna, Deloitte, Kantar, Hub, Churnkey, ACM TMIS, and Digital Content Next.
```

---

### Day 4 Visual 3 — `d4-03-lever1-vs-lever2-economics` (Section 3: As-Is vs. Target & Lever 1 vs. Lever 2 Proof)
```text
TOOL: HyperFrames. Use the hyperframes skill.

GOAL: Prove numerically why Lever 1 (retaining more subscribers) creates far larger profit upside than Lever 2 (shaving retention incentive cost per save).

FORMAT: 1280 x 720, 30 fps, 12s, 16:9 GitHub Markdown explainer.
AUDIO: none. CAPTIONS: no.

VISUAL STYLE
- Background: #0B0B0E with 40px faint grid; card #16161B (#2A2A33 border, 16px radius).
- Palette: red #E5484D (As-Is loss), amber #FFB800 (Lever 2 guardrail), blue #58A6FF (annual target), emerald #3FB950 (12-mo cohort target), text #FFFFFF.
- Recurring UI elements: top-left "DAY 4 · SEC 03 · LEVER 1 VS LEVER 2"; bottom SEC 10-K + Antenna source line.

SCENES (timecoded)
Scene 1 (0-4s): As-Is Leakage card reveals with tabular count-up: "As-Is Exposure (313.31M Avg Base, $12.02 ARM)" -> "6.27M–7.83M exits/mo" -> "$75.3M–$94.1M/mo" -> "$903.7M–$1,129.6M/yr ARR exposed".
Scene 2 (4-8.5s): Horizontal bar comparison grows left-to-right (scale $0–$2,600M): Bar 1 "$904M/yr As-Is 2.0%", Bar 2 "$1,130M/yr As-Is 2.5%", Bar 3 "+$452M/yr (-100 bps Annual -> +$133M–$384M profit)", Bar 4 "+$2,538M 12-Mo Cohort (-100 bps Monthly 2.5%->1.5% -> +$748M–$2,157M profit)".
Scene 3 (8.5-12s): Two side-by-side conclusion cards stamp in: "Priority #1 · Lever 1 (Fixed Costs $23.28B Content + $5.28B Tech/G&A = ~85% Incremental Margin)" vs. "Priority #2 · Lever 2 Guardrail ($0 Promos on 30%–38% Billing + 23%–33% Serial Churners)". Hold 1.5s.

MOTION RULES
- GSAP paused timeline, power3.out bar growth + count-up numbers, clean wipe between scenes.

DATA (use exactly, do not alter): 313.31M avg / 325M end subs, $12.02 global ARM, $17.20 UCAN ARM, $75.3M–$94.1M/mo, $903.7M–$1,129.6M/yr, +$451.8M/yr rev, +$133.3M (29.49%) to +$384.1M (~85%), +$2,537.5M 12-mo rev, +$748.3M–$2,156.9M profit, $23.28B content, $5.28B tech/G&A, $3,301.31M S&M, 30%–38% billing, 23%–33% serial, 5x–25x acquisition cost.

CONSTRAINTS
- Self-contained HTML/CSS/SVG/GSAP; zero clipping at bottom footer.

DELIVERY
- Lint, snapshot, render to MP4 via HyperFrames CLI, and export assets/gifs/d4-03-lever1-vs-lever2-economics.gif.

ASSUMPTIONS: Dedicated Section 3 visualization matching Day 4's exact As-Is vs. Target equations.
```

---

### Day 4 Visual 4 — `d4-04-plain-offer-routing` (Section 4: Plain-Language Offers vs. `No` Recovery/Pause Flows)
```text
TOOL: HyperFrames. Use the hyperframes skill.

GOAL: Replace dense text with an effortless visual showing exactly what happens on every YES, $0 Nudge, and NO-to-Discount branch (answering the mentor's #1 Section 4 visual request).

FORMAT: 1280 x 720, 30 fps, 15s, 16:9 GitHub Markdown explainer.
AUDIO: none. CAPTIONS: no.

VISUAL STYLE
- Background: #0B0B0E with 40px faint grid; cards #16161B (1px solid #2A2A33, radius 16px).
- Palette: emerald #3FB950 (YES offers), blue #58A6FF ($0 content nudge), amber #FFB800 (pause flow), red/coral #F85149 (billing recovery), text #FFFFFF.
- Typography: Inter bold plain-English headings (zero jargon), JetBrains Mono metric pills.
- Recurring UI elements: top-left "DAY 4 · SEC 04 · PLAIN-LANGUAGE OFFER ROUTING"; bottom source strip.

SCENES (timecoded)
Scene 1 (0-4.5s): Central Score Router node animates in, then draws SVG connector paths to the YES branch (Score >= 65) lighting up 2 plain cards: "1. Switch to $8.99 Ad Plan (down from $19.99; ~50% U.S. gross adds pick ad tier)" and "2. Give Sensitivity-Sized Discount (scaled to +$2–$5 hike impact, never flat)".
Scene 2 (4.5-8.5s): Middle branch (Score 40–64) lights up: "3. Show Matching Shows & New Seasons ($0 Discount)" with lift pills: "Fixes >60–90s browse drop", "75%–80% Rec-Driven Viewing", "+8 pt Weekly Release Lift".
Scene 3 (8.5-12.5s): Bottom NO-to-Discount branch lights up 2 clearly separated recovery/pause cards: "A. Auto-Retry & 1-Click Card Fix ($0 Promo -> 22% to 55%–61% Recovery)" and "B. Pause & Keep Watchlist ($0 Promo -> 75% Pause Return / 50% 12-Mo Win-Back)".
Scene 4 (12.5-15s): Compact Recovery & Retention Lift bar summary grows at bottom comparing 22% -> 61% Payment Recovery, 75% Pause Return, 75%–80% Rec Watch Share, and ~50% Ad-Tier Choice. Hold 1.5s.

MOTION RULES
- GSAP paused timeline, SVG path stroke-dashoffset drawing connectors before each card pops (back.out(1.4)), zero management-speak text.

DATA (use exactly, do not alter): $19.99 Standard, $8.99 Ads, ~50% U.S. gross adds, +$2–$5 hike, >60–90s browse drop, 75%–80% recommendations, +8 pt weekly lift, 22%->55%–61% payment recovery, 3 in 4 (75%) pause return, 50% 12-mo win-back.

CONSTRAINTS
- Self-contained HTML/CSS/SVG/GSAP; headings must all match the clarity of "Switch to $8.99 Ad Plan".

DELIVERY
- Lint, snapshot, render to MP4 via HyperFrames CLI, and export assets/gifs/d4-04-plain-offer-routing.gif.

ASSUMPTIONS: Directly fulfills transcript lines 206–250 and 299–300 using plain English and clear Yes vs. No separation.
```

---

## PART B — Dedicated Visuals for `README.md` (5 Separate Visuals)

### README Visual 1 — `rm-01-b2b-engine-overview` (Section 1: B2B Product & Target Customer)
```text
TOOL: HyperFrames. Use the hyperframes skill.

GOAL: Clearly show visitors on GitHub that this is a B2B SaaS decision engine sold to streaming platform monetization and data teams (not a B2C consumer app).

FORMAT: 1280 x 640, 30 fps, 10s, 2:1 GitHub README hero explainer.
AUDIO: none. CAPTIONS: no.

VISUAL STYLE
- Background: #0B0B0E with 40px faint grid + subtle blue/purple top glow; cards #16161B (#2A2A33 border).
- Palette: blue #58A6FF (B2B Engine), amber #FFB800 (Signals), emerald #3FB950 (Net Retained MRR), text #FFFFFF.
- Recurring UI elements: top-left "README · SEC 01 · B2B ARCHITECTURE"; bottom source line (Antenna, Recurly).

SCENES (timecoded)
Scene 1 (0-4s): Contrast banner slides in: "NOT B2C Consumer App" (crossed out cleanly) -> "B2B Workflow Automation (Like ServiceNow for Streaming Platforms)". Target Buyer badge pops: "Monetization, Growth & Data Teams".
Scene 2 (4-7.5s): 3-stage pipeline draws via animated SVG arrows: "1. Platform Telemetry & Billing Signals" -> "2. Automated Pre-Churn 0–100 Engine" -> "3. Targeted Action (No Blanket Discounts)".
Scene 3 (7.5-10s): Problem KPI strip animates up: "50% of U.S. Netflix Cancels Return in 12 Mos" and "30%–38% of Exits Are Billing Failures — Stop Wasting Promos". Hold 1.5s.

MOTION RULES
- GSAP paused timeline, power3.out cards, SVG stroke-dashoffset connectors.

DATA (use exactly, do not alter): B2B SaaS / Workflow Automation, ServiceNow analogy, Product Monetization / Growth / Data Science teams, 50% 12-mo win-back (Antenna 2025), 30%–38% involuntary payment failure (Recurly).

CONSTRAINTS
- Self-contained HTML/CSS/SVG/GSAP; crisp contrast in 1280x640 hero ratio.

DELIVERY
- Lint, snapshot, render to MP4 via HyperFrames CLI, and export assets/gifs/rm-01-b2b-engine-overview.gif.

ASSUMPTIONS: Replaces plain text intro with an immediate B2B visual hook at the top of README.md.
```

---

### README Visual 2 — `rm-02-market-scale-and-levers` (Section 3: Market Scale & Regional Benchmarks)
```text
TOOL: HyperFrames. Use the hyperframes skill.

GOAL: Visualize Netflix's global FY2025 market scale, regional ARPU spread, and steady-state vs. category churn benchmarks in README Section 3.

FORMAT: 1280 x 720, 30 fps, 12s, 16:9 GitHub README chart story.
AUDIO: none. CAPTIONS: no.

VISUAL STYLE
- Background: #0B0B0E with 40px faint grid; dark cards #16161B (#2A2A33 border).
- Palette: blue #58A6FF, amber #FFB800, emerald #3FB950, red #E5484D, muted #8A8A93.
- Recurring UI elements: top-left "README · SEC 03 · MARKET SCALE & BENCHMARKS"; bottom 10-K + Antenna source line.

SCENES (timecoded)
Scene 1 (0-4s): Top 4 KPI tiles count up sequentially (stagger 0.12s): "325M+ Paid Subs (Q4 2025)", "$45.18B FY25 Revenue ($3.77B/mo MRR)", "29.49% Operating Margin ($13.33B)", "$3.30B S&M (7.3% of Rev)".
Scene 2 (4-8s): Left bar chart grows showing Regional ARPU (FY2024 Audited ARM): "UCAN $17.20 (2.35x APAC)", "Global Avg $11.70 (2025 implied $12.02)", "EMEA $10.96", "LATAM $8.01", "APAC $7.31".
Scene 3 (8-12s): Right line/bar chart plots U.S. Monthly Churn Spike vs Category: "Dec '24: 1.8%" -> "Jan '25 Hike: 2.5%" -> "May '25: 2.0%" against dashed reference line "U.S. Premium SVOD Category Avg: 4.6%". Hold 1.5s.

MOTION RULES
- GSAP paused timeline, tabular-nums count-up, bar-width ease expo.out, SVG path draw for churn trend.

DATA (use exactly, do not alter): 325M+ Q4 2025 (301.63M Q4 2024; 313.31M avg), $45,183.04M rev, $3,765.25M/mo MRR, $13,326.60M op income, 29.49% margin, $3,301.31M S&M (7.3%), UCAN $17.20, EMEA $10.96, LATAM $8.01, APAC $7.31, Global $11.70/$12.02, 1.8% Dec '24, 2.5% Jan '25, 2.0% May '25, 4.6% SVOD avg.

CONSTRAINTS
- Self-contained HTML/CSS/SVG/GSAP; clean axis labels and zero overlap.

DELIVERY
- Lint, snapshot, render to MP4 via HyperFrames CLI, and export assets/gifs/rm-02-market-scale-and-levers.gif.

ASSUMPTIONS: Distinct from Day 4 Visual 3 by focusing strictly on README Section 3's macro market scale, regional ARM, and monthly churn timeline.
```

---

### README Visual 3 — `rm-03-quantified-user-journeys` (Section 4: Quantified & Visual User Journeys Frame-by-Frame)
```text
TOOL: HyperFrames. Use the hyperframes skill.

GOAL: Present the 4 user journeys frame-by-frame with quantified segment shares (fulfilling transcript lines 102–108).

FORMAT: 1280 x 720, 30 fps, 16s, 16:9 GitHub README storyboard animation.
AUDIO: none. CAPTIONS: no.

VISUAL STYLE
- Background: #0B0B0E with 40px faint grid; 2x2 grid or sequential frame cards (#16161B, #2A2A33 border).
- Palette: amber #FFB800, purple #A371F7, red #E5484D, emerald #3FB950, text #FFFFFF.
- Recurring UI elements: top-left "README · SEC 04 · FRAME-BY-FRAME USER JOURNEYS"; bottom source strip.

SCENES (timecoded)
Scene 1 (0-4s): Frame 1 — "Journey 1: Price-Sensitive Subscriber (61% cancel at +$5 hike; ~50% new U.S. adds pick Ad Tier)" animates 4 connected frames left-to-right: "1. Price Hike (+$2–$3)" -> "2. Visits Cancel Flow" -> "3. Score >= 65" -> "4. $8.99 Ad-Tier or Sized Discount".
Scene 2 (4-8s): Frame 2 — "Journey 2: Seasonal / Single-Title Binger (23%–33% serial; 26% single-title)" animates 4 frames: "1. Finishes Show" -> "2. <3 Mo Tenure / Low Activity" -> "3. Promo Guardrail Blocks Discount" -> "4. Frictionless Pause (75% Return; 50% 12-Mo Win-Back)".
Scene 3 (8-12s): Frame 3 — "Journey 3: Billing Failure (3.0%/mo failure; 30%–38% of exits — NOT True Churn)" animates 4 frames: "1. Auto-Pay Off / Card Expires" -> "2. $0 Promo Gate" -> "3. Smart Retry + 1-Click Refresh" -> "4. Recovery Lifts 22% -> 55%–61%".
Scene 4 (12-16s): Frame 4 — "Journey 4: B2B Retention / Growth Analyst" animates 4 frames: "1. Connects Telemetry" -> "2. Daily 0–100 Score Runs" -> "3. Auto-Routes Offers & Recovery" -> "4. Tracks Net Retained MRR in Streamlit". Hold 1.5s.

MOTION RULES
- GSAP paused timeline, each journey card highlights sequentially while completed journeys dim to 65% opacity for effortless focus.

DATA (use exactly, do not alter): 61% at +$5, ~50% ad-tier gross adds, 23%–33% serial, 26% single-title, 75% pause return, 50% 12-mo win-back, 3.0%/mo failure, 30%–38% exits, 22%->55%–61% recovery.

CONSTRAINTS
- Self-contained HTML/CSS/SVG/GSAP; large legible step labels inside 4-step frame strip.

DELIVERY
- Lint, snapshot, render to MP4 via HyperFrames CLI, and export assets/gifs/rm-03-quantified-user-journeys.gif.

ASSUMPTIONS: Literally renders "frame by frame" user journeys as requested in transcript line 104.
```

---

### README Visual 4 — `rm-04-automated-decision-architecture` (Section 5 & 6: Automated Pipeline & Primary Source Audit)
```text
TOOL: HyperFrames. Use the hyperframes skill.

GOAL: Show the end-to-end automated data-to-decision pipeline and prove that 100% of benchmarks come from primary filings and industry panels (zero Kaggle).

FORMAT: 1280 x 720, 30 fps, 12s, 16:9 GitHub README architecture visual.
AUDIO: none. CAPTIONS: no.

VISUAL STYLE
- Background: #0B0B0E with 40px grid; card #16161B (#2A2A33 border).
- Palette: blue #58A6FF, emerald #3FB950, amber #FFB800, red #E5484D (for "Kaggle Excluded" badge).
- Recurring UI elements: top-left "README · SEC 05–06 · AUTOMATED PIPELINE & PRIMARY EVIDENCE"; bottom attribution line.

SCENES (timecoded)
Scene 1 (0-5s): Top-to-bottom automated decision pipeline draws itself: "Pre-Churn Trigger" -> "Gate 1: Billing (30%–38%) -> Recovery" / "Gate 2: Serial (23%–33%) -> Pause" -> "0–100 Score Engine" -> "3 Output Buckets (>=65 Offer, 40–64 $0 Nudge, <40 No)".
Scene 2 (5-9.5s): 6 Primary Source Evidence Badges slide in cleanly in a 3x2 grid: "1. Netflix FY25 10-K ($45.18B)", "2. Antenna 2025 (55% Survival / 50% Win-Back)", "3. Recurly & Recurflux (22%->61% Recovery)", "4. Deloitte / Kantar / Hub (61% +$5 / 6x Default)", "5. Churnkey / Churn.io / SearchLab (75% Pause / 5x–25x CAC)", "6. ACM TMIS / Akamai QoE (60–90s / 2s Startup)".
Scene 3 (9.5-12s): Red stamp badge animates in at bottom-right: "Primary Filings & Panels Only — No Kaggle Sources". Hold 1.5s.

MOTION RULES
- GSAP paused timeline, top-down SVG connector draw + staggered 3x2 badge pop.

DATA (use exactly, do not alter): 6 primary sources, $45.18B, 55% survival, 50% win-back, 22%->61% recovery, 61% +$5, 6x default, 75% pause, 5x–25x CAC, 60–90s browse, 2s startup (+5.8%/sec).

CONSTRAINTS
- Self-contained HTML/CSS/SVG/GSAP; zero external assets.

DELIVERY
- Lint, snapshot, render to MP4 via HyperFrames CLI, and export assets/gifs/rm-04-automated-decision-architecture.gif.

ASSUMPTIONS: Combines README Sections 5 & 6 into an architectural credibility visual without duplicating Day 4 Section 4's offer card details.
```

---

### README Visual 5 — `rm-05-team-status-release-plan` (Section 2 & 7: Team Profile, High-Level Status & Release Plan)
```text
TOOL: HyperFrames. Use the hyperframes skill.

GOAL: Provide the visual high-level Current Status, Team Split, and 3-Phase Release Plan requested in transcript lines 110–128.

FORMAT: 1280 x 640, 30 fps, 10s, 2:1 GitHub README roadmap visual.
AUDIO: none. CAPTIONS: no.

VISUAL STYLE
- Background: #0B0B0E with 40px grid; cards #16161B (#2A2A33 border).
- Palette: emerald #3FB950 (Done), amber #FFB800 (In Progress), blue #58A6FF (Next / Tech Stack), text #FFFFFF.
- Recurring UI elements: top-left "README · SEC 02 & 07 · TEAM & RELEASE ROADMAP"; bottom Python/Pandas/Streamlit stack pills.

SCENES (timecoded)
Scene 1 (0-3.5s): Parallel Team Track cards slide in: Left "Research Track — Melvin & Sarang (Primary Benchmarks, Economics, Scoring Calibration)"; Right "Frontend & Prototype Track — Shafi & Naman (Python, Pandas & Streamlit UI + Code Ownership)".
Scene 2 (3.5-7.5s): 3-Phase Horizontal Roadmap draws left-to-right: "Phase 1: Discovery & Economics [DONE — Green]" -> "Phase 2: Visual Prototype [IN PROGRESS — Amber]" -> "Phase 3: Functional MVP [NEXT — Blue]".
Scene 3 (7.5-10s): Feature checklist pulses under Phase 2 & 3: "Score & Offer Simulator", "As-Is vs Target ROI Calculator", "Quantified Journey Views", "Net Retained MRR Tracker". Hold 1.5s.

MOTION RULES
- GSAP paused timeline, horizontal progress bar connecting Phase 1->2->3, subtle pulse on active Phase 2 badge.

DATA (use exactly, do not alter): Melvin & Sarang (Research), Shafi & Naman (Frontend & Prototype — Python, Pandas, Streamlit), Phase 1 Done, Phase 2 In Progress, Phase 3 Next.

CONSTRAINTS
- Self-contained HTML/CSS/SVG/GSAP; high-level roadmap only (no day-by-day task noise).

DELIVERY
- Lint, snapshot, render to MP4 via HyperFrames CLI, and export assets/gifs/rm-05-team-status-release-plan.gif.

ASSUMPTIONS: Strictly reflects your team split and transcript lines 121–125 (high-level parallel status + release plan).
```
