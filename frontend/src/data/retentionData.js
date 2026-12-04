export const DEFAULT_POLICY = {
  enableBillingGate: true,
  enablePromoAbuseGate: true,
  serialCancelMin: 3,
  minTenureMonths: 3,
  yesThreshold: 65,
  nudgeThreshold: 40,
  pillarWeights: {
    trigger: 15,
    engagementValue: 35,
    competition: 25,
    priceSensitivity: 25,
  },
};

// Verified Registrar of Companies (RoC / MCA India) filings for Netflix Entertainment Services India LLP
// & Ormax Media India OTT Audience Report 2025 + MPA / Economic Times India estimates
export const INDIA_BENCHMARKS = {
  entityName: 'Netflix Entertainment Services India LLP',
  fy25RevenueCr: 3769.0,
  fy25TotalIncomeCr: 3842.0,
  fy25NetProfitCr: 85.0,
  fy25RevGrowthPct: 32,
  fy25ProfitGrowthPct: 63,
  fy25AvgMrrCr: 314.08,
  fy24RevenueCr: 2845.7,
  fy24TotalIncomeCr: 2895.6,
  fy24NetProfitCr: 52.4,
  estSubs2024M: 12.0,
  estSubs2025M: 16.0,
  estSubsMidpointM: 14.0,
  impliedIndiaArmInr: 224.35, // (3769 Cr / 12) / 1.4 Cr = ₹224.35/mo
  indiaPaidOttSubsM: 148.2, // Ormax Media 2025 active paid OTT subscriptions
  indiaOttUniverseM: 601.2, // Ormax Media 2025 total digital video viewers
  indiaCtvUsersM: 129.2, // Ormax Media 2025 active Connected TV users (+85% YoY)
  rbiMandateLimitInr: 15000, // RBI Circular CO.DPSS.POLC.No.S-518 AFA-free e-mandate limit
  rbiPreDebitHours: 24, // Mandatory RBI pre-debit notification window
  cardMandateFailMinPct: 20, // Razorpay / RBI card e-mandate transition failure spike
  cardMandateFailMaxPct: 30,
};

// Netflix India Plan Cohorts (Real INR Pricing)
export const INDIA_SEGMENTS = [
  {
    id: 'PREMIUM',
    label: 'Premium 4K (CTV Household)',
    armInr: 649,
    screenType: '4 Screens · Smart TV + Web + Mobile',
    yoyNote: 'Shared CTV homes (~129.2M India CTV base) show lowest churn',
    color: '#2563eb',
  },
  {
    id: 'STANDARD',
    label: 'Standard Full HD (Household)',
    armInr: 499,
    screenType: '2 Screens · 1080p HD + TV',
    yoyNote: 'Core upgrade/downgrade candidate vs. JioHotstar ₹499/3-mo Premium',
    color: '#059669',
  },
  {
    id: 'BASIC',
    label: 'Basic HD (Single Screen + TV)',
    armInr: 199,
    screenType: '1 Screen · 720p HD on TV/Laptop/Phone',
    yoyNote: 'Retained in India; primary downgrade target from ₹499 Standard',
    color: '#d97706',
  },
  {
    id: 'MOBILE',
    label: 'Mobile-Only Plan',
    armInr: 149,
    screenType: '1 Mobile/Tablet Screen · 480p SD',
    yoyNote: 'Entry tier competing directly with Jio/Airtel telecom bundles',
    color: '#7c3aed',
  },
  {
    id: 'BLENDED',
    label: 'Netflix India Implied Avg ARPU',
    armInr: 224.35,
    screenType: 'FY25 RoC Revenue ₹3,769 Cr ÷ ~14M avg subs',
    yoyNote: 'Reflects mobile-heavy mix plus Jio & Airtel bundled plans',
    color: '#334155',
  },
];

// Verified India OTT Subscription Tiers (2025–2026 Indian Pricing)
export const INDIA_OTT_COMPETITORS = [
  {
    platform: 'Netflix India',
    entryTier: '₹149/mo (Mobile)',
    allDeviceTier: '₹199/mo Basic · ₹499/mo Standard',
    premiumTier: '₹649/mo (4K, 4 screens)',
    bundlingModel: 'Monthly direct + Jio / Airtel bundles (no annual plan)',
  },
  {
    platform: 'JioHotstar (JioStar)',
    entryTier: '₹149/3 mo (Mobile w/ Ads)',
    allDeviceTier: '₹299/3 mo Super · ₹899/yr',
    premiumTier: '₹299/mo · ₹1,499/yr (4K)',
    bundlingModel: 'Heavy IPL / cricket & Jio telecom data packs',
  },
  {
    platform: 'Amazon Prime Video India',
    entryTier: '₹299/mo (All devices)',
    allDeviceTier: '₹1,499/yr (with Prime shopping)',
    premiumTier: '+₹129/mo or +₹699/yr Ad-Free add-on',
    bundlingModel: 'E-commerce + Airtel / Jio postpaid bundles',
  },
  {
    platform: 'SonyLIV India',
    entryTier: '₹699/yr (Mobile Only)',
    allDeviceTier: '₹399/mo LIV Premium',
    premiumTier: '₹1,499/yr (TV + Multi-device)',
    bundlingModel: 'Sports events, KBC/Shark Tank + telecom packs',
  },
  {
    platform: 'ZEE5 India',
    entryTier: '₹129+ Regional Packs',
    allDeviceTier: '₹299/mo All Access',
    premiumTier: '₹1,499/yr All Access',
    bundlingModel: 'Regional language packs + ISP broadband bundles',
  },
];

// Modeled Monthly Churn Sensitivity on Verified FY2025 Netflix India Revenue (₹3,769 Cr/yr = ₹314.08 Cr/mo)
export const CHURN_SENSITIVITY_SCENARIOS = [
  {
    ratePct: '2.0%',
    annualizedPct: '21.5%',
    monthlyExits: '~0.28M / mo',
    mrrExposed: '₹6.28 Cr / mo',
    arrExposed: '₹75.38 Cr / yr',
    context: 'Low steady-state case on ₹314.08 Cr/mo RoC base',
  },
  {
    ratePct: '3.0%',
    annualizedPct: '30.6%',
    monthlyExits: '~0.42M / mo',
    mrrExposed: '₹9.42 Cr / mo',
    arrExposed: '₹113.07 Cr / yr',
    context: 'Standard monthly OTT churn stress band',
  },
  {
    ratePct: '4.0%',
    annualizedPct: '38.7%',
    monthlyExits: '~0.56M / mo',
    mrrExposed: '₹12.56 Cr / mo',
    arrExposed: '₹150.76 Cr / yr',
    context: 'Post-event / early-month churn spike (FICCI-EY 1–3 mo pattern)',
  },
  {
    ratePct: '5.0%',
    annualizedPct: '46.0%',
    monthlyExits: '~0.70M / mo',
    mrrExposed: '₹15.70 Cr / mo',
    arrExposed: '₹188.45 Cr / yr',
    context: 'Mobile-first / price-sensitive stress scenario',
  },
];

export const INDIA_MARKET_SIGNALS = [
  { label: 'India Active Paid OTT Subs', value: '148.2M (601.2M viewers)', detail: 'Ormax Media India OTT Audience Report 2025', color: '#2563eb' },
  { label: 'India Connected TV (CTV) Base', value: '129.2M (+85% YoY)', detail: 'Shared TV homes show lower churn than mobile-only (Ormax)', color: '#059669' },
  { label: 'Netflix India FY25 Revenue', value: '₹3,769 Cr (+32% YoY)', detail: 'RoC filing · ₹85 Cr net profit (+63% YoY) · 16M+ India subs', color: '#d97706' },
  { label: 'Asia-Pacific (APAC) Expansion', value: '30% of Global Net Adds', detail: '17% of India revenue growth · 65% local acquisition (MPA)', color: '#0284c7' },
  { label: 'RBI Card e-Mandate Friction', value: '20%–30%+ card fail spikes', detail: 'Requires AFA setup + 24-hr pre-debit alert (<= ₹15,000 limit)', color: '#e11d48' },
  { label: 'NPCI UPI AutoPay Reliability', value: '<1% technical declines', detail: 'Fails mainly on low bank balance or in-app UPI mandate pause', color: '#7c3aed' },
];

// Verified Asia-Pacific (APAC) Streaming Benchmarks (Media Partners Asia & ContentAsia 2025)
export const ASIA_APAC_BENCHMARKS = [
  {
    market: 'Asia-Pacific Region (14 Markets)',
    netflixScale: '30% of global net adds · 12% rev growth (20% Q4)',
    retentionDriver: 'Local originals & telecom/CTV bundles power APAC growth',
    source: 'Media Partners Asia / ContentAsia',
  },
  {
    market: 'India (Anchor Market)',
    netflixScale: '15M–16M+ paid subs · ₹3,769 Cr FY25 RoC rev (+32% YoY)',
    retentionDriver: 'Local titles drive 65% new sign-ups & >40% viewing share',
    source: 'RoC MCA India / MPA / afaqs!',
  },
  {
    market: 'Southeast Asia (ID, MY, PH, SG, TH)',
    netflixScale: '12.8M subs (ahead of Viu at 9.9M) · 3.1B+ viewing hrs',
    retentionDriver: 'CTV adoption + Korean (35% hrs) & local TH/ID originals',
    source: 'Media Partners Asia (July 2025)',
  },
  {
    market: 'Japan & South Korea',
    netflixScale: '11M+ paid subs in Japan alone · top APAC rev contributor',
    retentionDriver: 'Returning anime slates & tentpole regional franchises',
    source: 'Media Partners Asia / ContentAsia',
  },
  {
    market: 'APAC Incremental Growth Share (2024–2029)',
    netflixScale: 'India 26% · China 23% · Japan 15% · AU 11% · KR 9% · ID 5%',
    retentionDriver: 'Six APAC markets represent ~90% of regional video rev expansion',
    source: 'MPA Asia Video Dynamics 2025',
  },
];

export const JOURNEYS = [
  {
    id: 'J1',
    title: 'Price-Sensitive Subscriber (₹499 / ₹649 Plans)',
    badge: 'Downgrade to ₹199 Basic or ₹149 Mobile · Competition vs JioHotstar / Prime',
    accent: '#d97706',
    presetId: 'price_sensitive',
    summary:
      'A subscriber on ₹499 Standard or ₹649 Premium considers canceling due to monthly budget or competing ₹299/mo OTT packs. A score of 65+ offers an instant switch to ₹199 Basic (keeps TV access) or ₹149 Mobile.',
    frames: [
      { step: '1. Budget / Rival Pack Check', detail: 'Compares ₹499–₹649 vs ₹299/mo rivals or ₹149 JioHotstar 3-mo tier.' },
      { step: '2. Opens Cancel Screen', detail: 'Pre-churn intent fires prior to monthly auto-debit date.' },
      { step: '3. Score 65+ (Yes)', detail: 'High plan revenue (₹499–₹649) + strong price sensitivity.' },
      { step: '4. ₹199 Basic or ₹149 Mobile', detail: 'Retains subscriber inside Netflix India instead of 100% exit.' },
    ],
  },
  {
    id: 'J2',
    title: 'Event & Early-Month Subscriber (<3 Months)',
    badge: '1–3 Month Early Churn Pattern (StartupTalky / FICCI-EY)',
    accent: '#7c3aed',
    presetId: 'seasonal_viewer',
    summary:
      'Joins for one major premiere or weekend release with under 3 months tenure or 3+ cancellations in 2 years. Gate 2 blocks cash discounts (₹0) and offers a 30-day pause or Jio/Airtel bundle option.',
    frames: [
      { step: '1. Finishes Premiere / Event', detail: 'Subscribe-watch-cancel spike during major Indian film/series drops.' },
      { step: '2. <3 Mo Tenure / 3+ Cancels', detail: 'Flagged as high repeat-churn risk in months 1–3.' },
      { step: '3. Eligibility Gate Blocks Promo', detail: 'Cash discount set strictly to ₹0 to protect ₹85 Cr profit.' },
      { step: '4. 30-Day Pause / Telecom Pack', detail: 'Keeps watchlist ready or shifts to Jio/Airtel bundled retention.' },
    ],
  },
  {
    id: 'J3',
    title: 'RBI e-Mandate / UPI AutoPay Failure',
    badge: '20%–30%+ Card Mandate Failures · RBI 24-Hr Pre-Debit Rule',
    accent: '#e11d48',
    presetId: 'billing_failure',
    summary:
      'Auto-debit fails due to RBI card compliance ("RBI approval required"), low balance during the ₹149–₹649 debit, or pausing the mandate inside PhonePe/Google Pay. Gate 1 excludes discounts and routes to WhatsApp/SMS alert + UPI AutoPay retry.',
    frames: [
      { step: '1. Card Declines / Mandate Paused', detail: 'Card e-mandates face 20%–30%+ failure risk; UPI paused in PhonePe/GPay.' },
      { step: '2. Billing Gate Blocks Promo (₹0)', detail: 'Prevents giving retention credits for banking/balance errors.' },
      { step: '3. Smart Retry + UPI AutoPay', detail: 'Off-peak retry + fallback prompt to NPCI UPI AutoPay (<=₹15,000).' },
      { step: '4. Full Plan MRR Recovered', detail: 'Restores ₹149–₹649 monthly billing at ₹0 discount cost.' },
    ],
  },
  {
    id: 'J4',
    title: 'Indian OTT Growth & Monetization Team (B2B Buyer)',
    badge: 'ServiceNow-Style Workflow for Indian Streaming Platforms',
    accent: '#059669',
    presetId: 'content_nudge',
    summary:
      'Growth, product, and monetization teams monitor watch-time drops and RBI/UPI mandate status, run one daily 0–100 score across cohorts, trigger localized actions, and track Net Retained Revenue in INR.',
    frames: [
      { step: '1. Track Watch & UPI Signals', detail: 'Monitor CTV vs Mobile usage, 60–90s browse stalls, and mandate alerts.' },
      { step: '2. Run Daily 0–100 Score', detail: 'Single automated score eliminates manual review across millions.' },
      { step: '3. Route Localized Actions', detail: 'Assign ₹199/₹149 step-down, Hindi/Regional home rows, pause, or UPI fix.' },
      { step: '4. Measure Net Retained INR', detail: 'Track Saved Revenue minus Offer Cost against ₹3,769 Cr FY25 base.' },
    ],
  },
];

// Real Indian Benchmark Profiles
export const PRESET_SUBSCRIBERS = [
  {
    id: 'price_sensitive',
    name: 'Price-Sensitive Account (₹499 Standard)',
    segment: 'STANDARD',
    tenureMonths: 18,
    priorCancels2Yr: 0,
    mandateFailedOrPaused: false,
    cancelFlowVisit: true,
    finishedSingleTitle: false,
    watchDropPct: 45,
    browseStallSec: 75,
    startupLatencySec: 1.8,
    rivalPriceDeltaInr: 200,
    competitorHitDrop: true,
    isCtvHousehold: true,
    priceSensitivity: 'high',
    recommendedPlan: 'Standard (₹499/mo)',
  },
  {
    id: 'seasonal_viewer',
    name: 'Early-Tenure Account (<3 Months)',
    segment: 'BASIC',
    tenureMonths: 2,
    priorCancels2Yr: 3,
    mandateFailedOrPaused: false,
    cancelFlowVisit: true,
    finishedSingleTitle: true,
    watchDropPct: 70,
    browseStallSec: 40,
    startupLatencySec: 1.4,
    rivalPriceDeltaInr: 0,
    competitorHitDrop: true,
    isCtvHousehold: false,
    priceSensitivity: 'medium',
    recommendedPlan: 'Basic (₹199/mo)',
  },
  {
    id: 'billing_failure',
    name: 'UPI AutoPay / Card e-Mandate Failure',
    segment: 'PREMIUM',
    tenureMonths: 15,
    priorCancels2Yr: 0,
    mandateFailedOrPaused: true,
    cancelFlowVisit: false,
    finishedSingleTitle: false,
    watchDropPct: 10,
    browseStallSec: 30,
    startupLatencySec: 1.2,
    rivalPriceDeltaInr: 0,
    competitorHitDrop: false,
    isCtvHousehold: true,
    priceSensitivity: 'low',
    recommendedPlan: 'Premium (₹649/mo)',
  },
  {
    id: 'content_nudge',
    name: 'Low-Engagement Account (Browse Stall)',
    segment: 'BASIC',
    tenureMonths: 10,
    priorCancels2Yr: 1,
    mandateFailedOrPaused: false,
    cancelFlowVisit: false,
    finishedSingleTitle: true,
    watchDropPct: 35,
    browseStallSec: 95,
    startupLatencySec: 2.5,
    rivalPriceDeltaInr: 50,
    competitorHitDrop: false,
    isCtvHousehold: true,
    priceSensitivity: 'low',
    recommendedPlan: 'Basic (₹199/mo)',
  },
];

// Cohort Profiles anchored in verified Indian OTT & RBI/NPCI mechanics
export const COHORT_SCENARIOS = [
  { id: 'IN-101', customerName: 'Metro Standard · Budget / Rival Bundle Risk', plan: 'Standard (₹499/mo)', triggerEvent: 'Opened cancel vs ₹299 rivals (Deloitte India / Subspace)', segment: 'STANDARD', tenureMonths: 18, priorCancels2Yr: 0, mandateFailedOrPaused: false, cancelFlowVisit: true, finishedSingleTitle: false, watchDropPct: 50, browseStallSec: 80, startupLatencySec: 1.8, rivalPriceDeltaInr: 200, competitorHitDrop: true, isCtvHousehold: true, priceSensitivity: 'high' },
  { id: 'IN-102', customerName: 'Smart TV Premium · RBI Card Mandate Decline', plan: 'Premium (₹649/mo)', triggerEvent: '20%–30%+ card mandate failure risk (Razorpay / RBI)', segment: 'PREMIUM', tenureMonths: 15, priorCancels2Yr: 0, mandateFailedOrPaused: true, cancelFlowVisit: false, finishedSingleTitle: false, watchDropPct: 10, browseStallSec: 25, startupLatencySec: 1.2, rivalPriceDeltaInr: 0, competitorHitDrop: false, isCtvHousehold: true, priceSensitivity: 'low' },
  { id: 'IN-103', customerName: 'Mobile Viewer · Month-2 Post-Release Exit', plan: 'Mobile (₹149/mo)', triggerEvent: '1–3 month event churn cycle (StartupTalky / FICCI-EY)', segment: 'MOBILE', tenureMonths: 2, priorCancels2Yr: 3, mandateFailedOrPaused: false, cancelFlowVisit: true, finishedSingleTitle: true, watchDropPct: 75, browseStallSec: 40, startupLatencySec: 1.5, rivalPriceDeltaInr: 100, competitorHitDrop: true, isCtvHousehold: false, priceSensitivity: 'medium' },
  { id: 'IN-104', customerName: 'Basic HD · 92s Browse Without Playback', plan: 'Basic (₹199/mo)', triggerEvent: '60–90s catalog search stall (Netflix Personalization)', segment: 'BASIC', tenureMonths: 14, priorCancels2Yr: 1, mandateFailedOrPaused: false, cancelFlowVisit: false, finishedSingleTitle: true, watchDropPct: 38, browseStallSec: 92, startupLatencySec: 2.4, rivalPriceDeltaInr: 50, competitorHitDrop: false, isCtvHousehold: true, priceSensitivity: 'low' },
  { id: 'IN-105', customerName: 'Metro Premium · Multi-App Stack Review', plan: 'Premium (₹649/mo)', triggerEvent: 'Comparing vs JioHotstar ₹1,499/yr + Prime Video (FoneArena)', segment: 'PREMIUM', tenureMonths: 26, priorCancels2Yr: 0, mandateFailedOrPaused: false, cancelFlowVisit: true, finishedSingleTitle: false, watchDropPct: 45, browseStallSec: 70, startupLatencySec: 1.7, rivalPriceDeltaInr: 150, competitorHitDrop: true, isCtvHousehold: false, priceSensitivity: 'medium' },
  { id: 'IN-106', customerName: 'CTV Household · Healthy Viewing Habit', plan: 'Standard (₹499/mo)', triggerEvent: 'Consistent CTV household usage (129.2M CTV cohort, Ormax)', segment: 'STANDARD', tenureMonths: 12, priorCancels2Yr: 0, mandateFailedOrPaused: false, cancelFlowVisit: false, finishedSingleTitle: false, watchDropPct: 10, browseStallSec: 28, startupLatencySec: 1.3, rivalPriceDeltaInr: 0, competitorHitDrop: false, isCtvHousehold: true, priceSensitivity: 'low' },
  { id: 'IN-107', customerName: 'Mobile Plan · UPI AutoPay Paused in UPI App', plan: 'Mobile (₹149/mo)', triggerEvent: 'NPCI UPI mandate paused externally via PhonePe/GPay', segment: 'MOBILE', tenureMonths: 11, priorCancels2Yr: 0, mandateFailedOrPaused: true, cancelFlowVisit: true, finishedSingleTitle: false, watchDropPct: 30, browseStallSec: 60, startupLatencySec: 2.2, rivalPriceDeltaInr: 100, competitorHitDrop: false, isCtvHousehold: false, priceSensitivity: 'high' },
  { id: 'IN-108', customerName: 'Metro Standard · Price Gap + Video Buffering', plan: 'Standard (₹499/mo)', triggerEvent: '>2s startup delay + ₹200 rival gap (Fora Soft / Subspace)', segment: 'STANDARD', tenureMonths: 30, priorCancels2Yr: 0, mandateFailedOrPaused: false, cancelFlowVisit: true, finishedSingleTitle: true, watchDropPct: 60, browseStallSec: 105, startupLatencySec: 3.0, rivalPriceDeltaInr: 250, competitorHitDrop: true, isCtvHousehold: false, priceSensitivity: 'high' },
];

export const PRIMARY_SOURCES = [
  {
    id: 1,
    source: 'Netflix Entertainment Services India LLP (RoC / MCA Filings)',
    links: [
      { label: 'FY25 Profit & Rev (ISN)', url: 'https://indianstartupnews.com/news/american-ott-giant-netflixs-indian-arm-reports-63-rise-in-net-profit-to-rs-85-crore-in-fy25-10596959' },
      { label: 'FY24 RoC Filing (StartupTalky)', url: 'https://startuptalky.com/news/netflix-india-revenue-profit-increase/' },
      { label: 'Economic Times India', url: 'https://economictimes.indiatimes.com/industry/media/entertainment/netflix-india-sees-double-digit-growth-in-revenue-profit-for-fy24/articleshow/114860216.cms?from=mdr' },
    ],
    metrics: '₹3,769 Cr FY25 operating revenue (+32% YoY), ₹3,842 Cr total income, ₹85 Cr net profit (+63% YoY); FY24 ₹2,845.7 Cr rev & ₹52.4 Cr profit; ~12M (2024) → 16M+ (2025/26) estimated India subs',
    scope: 'Official Indian RoC filings for local entity; Netflix India does not publish exact monthly churn rates.',
  },
  {
    id: 2,
    source: 'Ormax Media India OTT Audience Report 2025 & FICCI-EY Insights',
    links: [
      { label: 'Economic Times (Ormax)', url: 'https://economictimes.indiatimes.com/industry/media/entertainment/india-has-601-million-ott-users-and-148-million-active-paid-subscriptions-reveals-ormaxs-research-report/articleshow/123918016.cms?from=mdr' },
      { label: 'IBEF Summary', url: 'https://www.ibef.org/news/india-has-601-million-over-the-top-ott-users-and-148-million-active-paid-subscriptions-reveals-ormax-s-research-report' },
      { label: 'Ormax Report PDF', url: 'https://www.ormaxmedia.com/insights/stories/download-file.php?type=pdf&key=the-ormax-ott-audience-report-2025' },
    ],
    metrics: '148.2M active paid OTT subscriptions, 601.2M digital video viewers, ~129.2M Connected TV (CTV) active users (+85% growth), lower CTV household churn, Jio/Airtel telecom bundling reliance',
    scope: 'Indian national consumer survey & OTT industry panel.',
  },
  {
    id: 3,
    source: 'Reserve Bank of India (RBI) & NPCI UPI AutoPay / Razorpay',
    links: [
      { label: 'RBI Official Portal', url: 'https://rbi.org.in/' },
      { label: 'RBI Master Circular', url: 'https://www.rbi.org.in/Scripts/BS_CircularIndexDisplay.aspx?Id=12722' },
      { label: 'Razorpay UPI AutoPay vs Card', url: 'https://razorpay.com/blog/upi-autopay-vs-card-e-mandates/' },
      { label: 'Razorpay UPI AutoPay', url: 'https://razorpay.com/upi-autopay/' },
    ],
    metrics: 'RBI ₹15,000 AFA-free recurring limit, mandatory 24-hr pre-debit notification, 20%–30%+ card mandate failure spikes vs <1% UPI technical failure, smart off-peak retries & WhatsApp/SMS alerts',
    scope: 'Indian regulatory payment rails (RBI, NPCI UPI AutoPay, Razorpay).',
  },
  {
    id: 4,
    source: 'Netflix India Pricing & Indian OTT Competitor Plans (2025–2026)',
    links: [
      { label: 'Netflix Help India', url: 'https://help.netflix.com/en/node/24926' },
      { label: 'JioHotstar Merger Plans', url: 'https://www.fonearena.com/blog/446175/jiohotstar-jiocinema-disney-plus-hotstar-merger.html' },
      { label: 'India OTT Plans (Subspace)', url: 'https://subspace.money/subscriptions' },
      { label: 'Times of India Basic Plan', url: 'https://timesofindia.indiatimes.com/gadgets-news/netflix-is-discontinuing-its-cheapest-ad-free-subscription-plan-in-these-countries/articleshow/107118403.cms' },
    ],
    metrics: 'Netflix India ₹149 Mobile, ₹199 Basic, ₹499 Standard, ₹649 Premium; JioHotstar ₹149/3mo–₹1,499/yr; Prime Video ₹299/mo + ₹129 ad-free; SonyLIV ₹399/mo; ZEE5 ₹299/mo',
    scope: 'Direct Indian consumer pricing across major SVOD platforms.',
  },
  {
    id: 5,
    source: 'Deloitte India & StartupTalky India SVOD Churn Studies',
    links: [
      { label: 'Livemint / Deloitte India', url: 'https://www.livemint.com/industry/media/indian-ott-market-to-touch-13-15-bn-in-10-years-deloitte-11645515343481.html' },
      { label: 'India 1–3 Mo Churn Analysis', url: 'https://startuptalky.com/why-most-ott-subscribers-quit-before-the-3-month-mark/' },
    ],
    metrics: 'High price elasticity across mobile-first plans, tentpole cricket/premiere subscribe-watch-cancel behavior, high early exit concentration in months 1–3',
    scope: 'Indian SVOD market studies and analyst syntheses.',
  },
  {
    id: 6,
    source: 'Streaming Personalization & Video Playback Quality Studies',
    links: [
      { label: 'Netflix Recommender (ACM TMIS)', url: 'https://ailab-ua.github.io/courses/resources/netflix_recommender_system_tmis_2015.pdf' },
      { label: 'Playback QoE Study (Fora Soft)', url: 'https://www.forasoft.com/learn/video-quality/articles-vqm/business-case-for-measuring-quality' },
    ],
    metrics: '60–90s browse abandonment window, 75%–80% viewing driven by recommendations, 2s video startup threshold (+5.8% quit rate per extra sec delay)',
    scope: 'Engineering & playback telemetry benchmarks; internal inactivity thresholds remain proprietary.',
  },
  {
    id: 7,
    source: 'Media Partners Asia (MPA) & ContentAsia — APAC Regional Tracking',
    links: [
      { label: 'ContentAsia MPA Briefing', url: 'https://www.contentasia.tv/news/netflixs-stellar-year-local-programming-commitment-pays-significant-video-industry-growth' },
      { label: 'MPA Southeast Asia Study', url: 'https://www.media-partners-asia.com/insights/streaming-in-southeast-asia%3A-strong-growth-and-deeper-engagement' },
      { label: 'MPA JioStar India Study', url: 'https://www.media-partners-asia.com/insights/jiostar%3A-velocity-impact' },
      { label: 'OTTVerse SEA Benchmarks', url: 'https://ottverse.com/southeast-asia-sees-record-surge-in-video-streaming-subscriptions/' },
      { label: 'afaqs! India 10-Yr Study', url: 'https://www.afaqs.com/news/media/ten-years-of-netflix-and-prime-video-the-platforms-that-reset-indias-streaming-business-11170120' },
    ],
    metrics: 'APAC accounts for 30% of global net additions; India >15M–16M subs (65% local acquisition, >40% local engagement); SEA 12.8M subs & 3.1B viewing hrs; Japan >11M subs; India leads APAC growth at 26% share',
    scope: 'Regional Asia-Pacific SVOD & CTV panel tracking (India, Japan, Korea, Southeast Asia).',
  },
];

export const TEAM_MEMBERS = [
  {
    name: 'Melvin',
    track: 'Research Track',
    color: '#059669',
    focus: 'India market sizing (Ormax/RoC), RBI/NPCI billing rules & unit economics',
  },
  {
    name: 'Sarang',
    track: 'Research Track',
    color: '#059669',
    focus: 'Indian OTT competitor pricing, cancel triggers, customer segments & scoring rules',
  },
  {
    name: 'Shafi',
    track: 'Frontend & Prototype Track',
    color: '#2563eb',
    focus: 'UI layout, interactive score engine, product screens & code ownership',
  },
  {
    name: 'Naman',
    track: 'Frontend & Prototype Track',
    color: '#2563eb',
    focus: 'Customer journey flows, retention modal views & code ownership',
  },
];

export const RELEASE_PHASES = [
  {
    phase: 'Phase 1',
    title: 'Discovery & India Economics',
    status: 'DONE',
    color: '#059669',
    items: [
      'B2B Product Scope (ServiceNow model for Indian OTT teams) + RoC/Ormax/RBI sources',
      'As-Is vs. Target Math proving why retaining more users (Lever 1) beats coupon cutting',
      '0–100 score, RBI/UPI payment gates, Indian competition & plain-language action rules',
    ],
  },
  {
    phase: 'Phase 2',
    title: 'Visual Prototype',
    status: 'IN PROGRESS',
    color: '#d97706',
    items: [
      'B2B product website + team sign-in + visual workflow screens',
      'Interactive 0–100 Score & Plain-Language Offer engine (INR tiers)',
      'Quantified Indian customer journey walkthroughs',
    ],
  },
  {
    phase: 'Phase 3',
    title: 'Functional MVP',
    status: 'NEXT',
    color: '#2563eb',
    items: [
      'Live scoring engine connected to Razorpay / NPCI UPI AutoPay webhooks',
      'Price-sensitivity plan downgrade sizing & early-month pause guardrails',
      'Net Retained Revenue tracker in INR (Saved Revenue minus Offer Cost)',
    ],
  },
];
