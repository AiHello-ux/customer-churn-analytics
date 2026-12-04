import { INDIA_SEGMENTS, INDIA_BENCHMARKS, DEFAULT_POLICY } from '../data/retentionData.js';

const SEGMENT_ARM_MAP = INDIA_SEGMENTS.reduce((acc, s) => {
  acc[s.id] = s.armInr;
  return acc;
}, {});

/**
 * Evaluates an Indian subscriber profile using Day 4 Exclusion Gates
 * (RBI e-Mandate/UPI AutoPay & early-month repeat cancelers) and 0–100 score.
 */
export function evaluateSubscriber(input, policy = DEFAULT_POLICY) {
  const cfg = {
    ...DEFAULT_POLICY,
    ...policy,
    pillarWeights: {
      ...DEFAULT_POLICY.pillarWeights,
      ...(policy?.pillarWeights || {}),
    },
  };
  const armInr = SEGMENT_ARM_MAP[input.segment] || INDIA_BENCHMARKS.impliedIndiaArmInr;

  // Step A — Discount Exclusion Gates
  if (cfg.enableBillingGate && input.mandateFailedOrPaused) {
    return {
      gateBlocked: true,
      gateCode: 'GATE_1_BILLING_RISK',
      gateLabel: 'Excluded by RBI / UPI Billing Gate (No Discount)',
      decision: 'NO_DISCOUNT_RECOVERY',
      decisionBadge: 'NO DISCOUNT · PAYMENT RECOVERY',
      decisionColor: '#E11D48',
      score: 0,
      pillars: { trigger: 0, engagementValue: 0, competition: 0, priceSensitivity: 0 },
      armInr,
      actionHeadline: 'Send WhatsApp Pre-Debit Alert + Auto-Retry via NPCI UPI AutoPay',
      actionDetail:
        'Card e-mandates face 20%–30%+ RBI compliance failure spikes, and UPI mandates paused in PhonePe/GPay fail on debit date. Smart off-peak retries + UPI AutoPay fallback (<=₹15,000 limit) recover revenue at ₹0 discount cost.',
      offerCost: 0,
      expectedSaveRate: 0.6,
      netRetainedMrrInr: Number((armInr * 0.6).toFixed(2)),
      previewMode: 'BILLING',
    };
  }

  if (
    cfg.enablePromoAbuseGate &&
    (input.priorCancels2Yr >= cfg.serialCancelMin || input.tenureMonths < cfg.minTenureMonths)
  ) {
    const reason =
      input.priorCancels2Yr >= cfg.serialCancelMin
        ? `${input.priorCancels2Yr} cancellations in 2 years`
        : `${input.tenureMonths} months tenure (<${cfg.minTenureMonths} months)`;
    return {
      gateBlocked: true,
      gateCode: 'GATE_2_PROMO_ABUSE',
      gateLabel: `Excluded by Early-Month / Repeat-Cancel Gate (${reason})`,
      decision: 'NO_DISCOUNT_PAUSE',
      decisionBadge: 'NO DISCOUNT · PAUSE MEMBERSHIP',
      decisionColor: '#7C3AED',
      score: 0,
      pillars: { trigger: 0, engagementValue: 0, competition: 0, priceSensitivity: 0 },
      armInr,
      actionHeadline: 'Offer 30-Day Membership Pause & Keep Watchlist Intact',
      actionDetail:
        'Indian OTT platforms see heavy churn inside months 1–3 after major cricket events or film premieres. Blocking cash promos protects margin while keeping saved watchlists ready (or routing to Jio/Airtel bundles).',
      offerCost: 0,
      expectedSaveRate: 0.55,
      netRetainedMrrInr: Number((armInr * 0.55).toFixed(2)),
      previewMode: 'PAUSE',
    };
  }

  // Step B — Single 0–100 Retention Priority Score
  let rawTrigger = 0;
  if (input.cancelFlowVisit) rawTrigger += 10;
  if (input.finishedSingleTitle) rawTrigger += 5;
  const triggerRatio = Math.min(1, rawTrigger / 15);

  const unitValPts =
    input.segment === 'PREMIUM'
      ? 14
      : input.segment === 'STANDARD'
        ? 12
        : input.segment === 'BASIC'
          ? 8
          : 6;
  const dropPts = Math.round((Math.min(100, Math.max(0, input.watchDropPct)) / 100) * 14);
  const browsePts = input.browseStallSec >= 90 ? 5 : input.browseStallSec >= 60 ? 3 : 0;
  const qoePts = input.startupLatencySec > 2.0 ? 2 : 0;
  const engRatio = Math.min(1, (unitValPts + dropPts + browsePts + qoePts) / 35);

  let rawComp = 0;
  if (input.rivalPriceDeltaInr >= 200) rawComp += 11;
  else if (input.rivalPriceDeltaInr >= 100) rawComp += 7;
  else if (input.rivalPriceDeltaInr > 0) rawComp += 3;
  if (input.competitorHitDrop) rawComp += 8;
  if (!input.isCtvHousehold) rawComp += 6; // Mobile-only users churn faster than CTV homes
  const compRatio = Math.min(1, rawComp / 25);

  let rawSens = input.priceSensitivity === 'high' ? 22 : input.priceSensitivity === 'medium' ? 14 : 7;
  if (input.rivalPriceDeltaInr >= 150) rawSens = Math.min(25, rawSens + 3);
  const sensRatio = Math.min(1, rawSens / 25);

  const w = cfg.pillarWeights;
  const totalWeight = Math.max(1, w.trigger + w.engagementValue + w.competition + w.priceSensitivity);
  const norm = 100 / totalWeight;

  const trigger = Math.round(triggerRatio * w.trigger * norm);
  const engagementValue = Math.round(engRatio * w.engagementValue * norm);
  const competition = Math.round(compRatio * w.competition * norm);
  const priceSensitivity = Math.round(sensRatio * w.priceSensitivity * norm);
  const score = Math.min(100, trigger + engagementValue + competition + priceSensitivity);

  if (score >= cfg.yesThreshold) {
    const downgradeTarget = armInr >= 499 ? 199 : 149;
    if (input.priceSensitivity === 'high') {
      const sizedCredit = Number((armInr * 0.2).toFixed(0));
      const usePlanDowngrade = armInr > 199 && input.rivalPriceDeltaInr >= 150;
      const actionHeadline = usePlanDowngrade
        ? `Offer Switch to ₹${downgradeTarget}/mo Plan (Keep Household Active)`
        : `Offer ₹${sizedCredit} Retention Credit Sized to Price Sensitivity`;
      const offerCost = usePlanDowngrade ? 0 : sizedCredit;
      const savedMrr = usePlanDowngrade ? downgradeTarget : armInr - sizedCredit;
      return {
        gateBlocked: false,
        gateCode: 'PASSED',
        gateLabel: 'Eligible for Active Retention Offer',
        decision: 'YES',
        decisionBadge: `YES · ACTIVE OFFER (SCORE ${score})`,
        decisionColor: '#059669',
        score,
        pillars: { trigger, engagementValue, competition, priceSensitivity },
        armInr,
        actionHeadline,
        actionDetail: usePlanDowngrade
          ? `Move price-sensitive ₹${armInr}/mo members onto the ₹${downgradeTarget}/mo India plan (₹199 Basic keeps TV access; ₹149 keeps mobile access) instead of losing 100% revenue.`
          : `Apply a capped ₹${sizedCredit} (20%) temporary credit matched to price sensitivity rather than giving flat discounts to every subscriber.`,
        offerCost,
        expectedSaveRate: 0.65,
        netRetainedMrrInr: Number((savedMrr * 0.65).toFixed(2)),
        previewMode: usePlanDowngrade ? 'YES_DOWNGRADE' : 'YES_DISCOUNT',
      };
    }

    const smallCredit = input.priceSensitivity === 'medium' ? Number((armInr * 0.1).toFixed(0)) : 0;
    return {
      gateBlocked: false,
      gateCode: 'PASSED',
      gateLabel: 'Eligible for Active Retention Offer',
      decision: 'YES',
      decisionBadge: `YES · TARGETED OFFER (SCORE ${score})`,
      decisionColor: '#059669',
      score,
      pillars: { trigger, engagementValue, competition, priceSensitivity },
      armInr,
      actionHeadline:
        smallCredit > 0
          ? `Provide Minimal ₹${smallCredit} Credit (10%)`
          : `Offer Switch to ₹${downgradeTarget}/mo Plan`,
      actionDetail:
        smallCredit > 0
          ? `Medium sensitivity receives a small ₹${smallCredit} (10%) credit paired with upcoming Hindi & regional releases.`
          : `Low price sensitivity receives the lower ₹${downgradeTarget}/mo tier option at ₹0 incentive cost.`,
      offerCost: smallCredit,
      expectedSaveRate: 0.6,
      netRetainedMrrInr: Number(((armInr - smallCredit) * 0.6).toFixed(2)),
      previewMode: smallCredit > 0 ? 'YES_DISCOUNT' : 'YES_DOWNGRADE',
    };
  }

  if (score >= cfg.nudgeThreshold) {
    return {
      gateBlocked: false,
      gateCode: 'PASSED',
      gateLabel: 'Eligible for ₹0 Content Action',
      decision: 'NUDGE_ONLY',
      decisionBadge: `₹0 ACTION ONLY · SCORE ${score}`,
      decisionColor: '#2563EB',
      score,
      pillars: { trigger, engagementValue, competition, priceSensitivity },
      armInr,
      actionHeadline: 'Show Upcoming Indian & Regional Releases on Home Screen (₹0 Cost)',
      actionDetail:
        'For viewers browsing 60–90 seconds without starting playback, highlight matched local series and theatrical drops (75%–80% of viewing comes from recommendations).',
      offerCost: 0,
      expectedSaveRate: 0.45,
      netRetainedMrrInr: Number((armInr * 0.45).toFixed(2)),
      previewMode: 'NUDGE',
    };
  }

  return {
    gateBlocked: false,
    gateCode: 'PASSED',
    gateLabel: `Below Offer Cutoff (< ${cfg.nudgeThreshold})`,
    decision: 'NO',
    decisionBadge: `NO OFFER · SCORE ${score}`,
    decisionColor: '#64748B',
    score,
    pillars: { trigger, engagementValue, competition, priceSensitivity },
    armInr,
    actionHeadline: 'No Retention Offer — Protect Subscription Margin',
    actionDetail:
      'Low retention priority score. Preserve FY25 net profit (₹85 Cr) instead of giving unnecessary discounts.',
    offerCost: 0,
    expectedSaveRate: 0.5,
    netRetainedMrrInr: Number((armInr * 0.5).toFixed(2)),
    previewMode: 'NO_OFFER',
  };
}

/**
 * Computes As-Is exposure vs. Target churn reduction anchored on Netflix India FY25 RoC Revenue (₹3,769 Cr).
 */
export function calculateLeverEconomics({
  subsM,
  armInr,
  baselineMonthlyChurnPct,
  reductionBps,
}) {
  // Base monthly revenue in INR Crores = subsM (millions) * armInr (INR) / 10
  // Check: 14M * ₹224.35 / 10 = ₹314.09 Cr/mo -> ₹3,769 Cr/yr exact!
  const monthlyRevBaseCr = (subsM * armInr) / 10;
  const churnRate = baselineMonthlyChurnPct / 100;
  const monthlyExitsM = subsM * churnRate;
  const monthlyMrrExposedCr = monthlyRevBaseCr * churnRate;
  const annualArrExposedCr = monthlyMrrExposedCr * 12;

  const cutRate = reductionBps / 10000;
  const annualSubsSavedM = subsM * cutRate;
  const annualRevSavedCr = monthlyRevBaseCr * 12 * cutRate;

  let baseCohortSum = 0;
  let targetCohortSum = 0;
  const reducedMonthly = Math.max(0.002, churnRate - cutRate);
  for (let m = 1; m <= 12; m += 1) {
    baseCohortSum += subsM * Math.pow(1 - churnRate, m);
    targetCohortSum += subsM * Math.pow(1 - reducedMonthly, m);
  }
  const avgMonthlyBaseGainM = (targetCohortSum - baseCohortSum) / 12;
  const cohortRev12Cr = ((targetCohortSum - baseCohortSum) * armInr) / 10;

  return {
    monthlyRevBaseCr,
    monthlyExitsM,
    monthlyMrrExposedCr,
    annualArrExposedCr,
    annualSubsSavedM,
    annualRevSavedCr,
    avgMonthlyBaseGainM,
    cohortRev12Cr,
  };
}
