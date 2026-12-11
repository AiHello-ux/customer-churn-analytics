import { ACTION_LABELS, CURRENCY_SYMBOLS, REFERENCE_DATE_FALLBACK } from './constants';
import type {
  AccountDecision,
  ActionCode,
  CohortChartStats,
  CountryCurrencyOption,
  CurrencyCode,
  CustomerModalPayload,
  DataAuditSummary,
  ExitDriver,
  ExitDriverChartItem,
  FlaggedAccount,
  LiveImpactSummary,
  SubscriberRecord,
} from './types';

function daysBetween(olderIso: string, newerIso: string): number {
  const a = Date.parse(`${olderIso}T00:00:00Z`);
  const b = Date.parse(`${newerIso}T00:00:00Z`);
  if (!Number.isFinite(a) || !Number.isFinite(b)) return 0;
  return Math.max(0, Math.round((b - a) / 86_400_000));
}

function monthsBetween(olderIso: string, newerIso: string): number {
  return Number((daysBetween(olderIso, newerIso) / 30.4375).toFixed(1));
}

export function formatMoney(amount: number, currency: CurrencyCode): string {
  const sym = CURRENCY_SYMBOLS[currency] ?? `${currency} `;
  const safe = Number.isFinite(amount) ? amount : 0;
  if (currency === 'IDR' || currency === 'KRW' || currency === 'JPY') {
    return `${sym}${Math.round(safe).toLocaleString('en-IN')}`;
  }
  const hasCents = Math.abs(safe - Math.round(safe)) >= 0.005;
  return `${sym}${safe.toLocaleString('en-IN', {
    minimumFractionDigits: hasCents ? 2 : 0,
    maximumFractionDigits: hasCents ? 2 : 0,
  })}`;
}

/**
 * Computes a consistent reference date from the loaded CSV (max Last Payment Date / Last Watch Date)
 * so account tenure checks (<= 3 months old) remain accurate for uploaded datasets.
 */
export function computeDatasetReferenceDate(records: SubscriberRecord[]): string {
  let maxDate = '';
  for (const r of records) {
    if (r.lastPaymentDate && r.lastPaymentDate > maxDate) maxDate = r.lastPaymentDate;
    if (r.lastWatchDate && r.lastWatchDate > maxDate) maxDate = r.lastWatchDate;
  }
  return maxDate || REFERENCE_DATE_FALLBACK;
}

/**
 * Extracts distinct Country (Currency) filter options from the loaded CSV.
 * Always sorts India (INR) first so currencies are never mixed.
 */
export function extractCountryCurrencyOptions(
  records: SubscriberRecord[]
): CountryCurrencyOption[] {
  const counts = new Map<string, CountryCurrencyOption>();
  for (const r of records) {
    const key = `${r.country}|${r.currency}`;
    const existing = counts.get(key);
    if (existing) {
      existing.count++;
    } else {
      counts.set(key, {
        key,
        country: r.country,
        currency: r.currency,
        label: `${r.country} (${r.currency})`,
        count: 1,
      });
    }
  }
  return Array.from(counts.values()).sort((a, b) => {
    if (a.key === 'India|INR') return -1;
    if (b.key === 'India|INR') return 1;
    return b.count - a.count || a.country.localeCompare(b.country);
  });
}

export function getDefaultCountryCurrencyKey(options: CountryCurrencyOption[]): string {
  const india = options.find((o) => o.key === 'India|INR');
  return india ? india.key : options[0]?.key ?? 'India|INR';
}

export function computeActionEconomics(
  actionCode: ActionCode,
  monthlyPrice: number
): { couponCost: number; retainedMonthlyRevenue: number } {
  switch (actionCode) {
    case 'UPI_AUTOPAY_RETRY':
    case 'WATCHLIST_PAUSE_30D':
      return { couponCost: 0, retainedMonthlyRevenue: Number(monthlyPrice.toFixed(2)) };
    case 'SWITCH_BASIC_199':
      return {
        couponCost: 0,
        retainedMonthlyRevenue: Number(Math.min(monthlyPrice, 199).toFixed(2)),
      };
    case 'SWITCH_MOBILE_149':
      return {
        couponCost: 0,
        retainedMonthlyRevenue: Number(Math.min(monthlyPrice, 149).toFixed(2)),
      };
    case 'LOWER_TIER_STEP_DOWN':
      return {
        couponCost: 0,
        retainedMonthlyRevenue: Number((monthlyPrice * 0.6).toFixed(2)),
      };
    case 'TARGETED_15_OFF': {
      const couponCost = Number((monthlyPrice * 0.15).toFixed(2));
      return {
        couponCost,
        retainedMonthlyRevenue: Number(monthlyPrice.toFixed(2)),
      };
    }
    case 'NO_CASH_OFFER':
    default:
      return {
        couponCost: 0,
        retainedMonthlyRevenue: Number(monthlyPrice.toFixed(2)),
      };
  }
}

export function buildCustomerModalPayload(
  account: FlaggedAccount,
  activeActionCode: ActionCode
): CustomerModalPayload {
  const r = account.record;
  const currentPlanLabel = `${r.subscriptionPlan} (${formatMoney(r.monthlyPrice, r.currency)}/mo)`;
  const nextBillText = r.nextBillingDate
    ? `Next billing date: ${r.nextBillingDate}.`
    : 'Billing resumes only when you confirm.';
  const channelHint =
    r.recoveryPhoneAdded === 'Yes'
      ? 'WhatsApp / SMS + In-App Banner'
      : 'Email + In-App Banner';

  switch (activeActionCode) {
    case 'UPI_AUTOPAY_RETRY':
      return {
        actionCode: activeActionCode,
        headline: 'Fix your payment in one tap with UPI AutoPay',
        body: `Your last payment via ${r.paymentAppOrCardType} was declined by your bank. Retry with UPI AutoPay to keep watching ${r.lastTitleWatched} without interruption—no discount needed and zero extra fee.`,
        primaryCta: 'Retry with UPI AutoPay',
        secondaryCta: 'Continue to Cancel',
        nextBillingTerms: `Keeps your ${currentPlanLabel} active with a 24-hour pre-debit reminder before every renewal.`,
        channelHint,
        offerPriceLabel: `${formatMoney(0, r.currency)} Discount · Same Plan Rate`,
        currentPlanLabel,
        lastTitleWatched: r.lastTitleWatched,
      };
    case 'WATCHLIST_PAUSE_30D':
      return {
        actionCode: activeActionCode,
        headline: `Finished watching ${r.lastTitleWatched}? Pause for 30 days`,
        body: 'Take a 30-day break instead of canceling your account. Your profiles, watchlist, and recommendations stay saved until you return.',
        primaryCta: 'Pause for 30 Days',
        secondaryCta: 'Continue to Cancel',
        nextBillingTerms: `No charge during your 30-day pause. You can cancel anytime before billing resumes at ${formatMoney(r.monthlyPrice, r.currency)}/mo.`,
        channelHint,
        offerPriceLabel: `${formatMoney(0, r.currency)} Pause · Watchlist Saved`,
        currentPlanLabel,
        lastTitleWatched: r.lastTitleWatched,
      };
    case 'SWITCH_BASIC_199': {
      const savings = Math.max(0, Math.round(r.monthlyPrice - 199));
      return {
        actionCode: activeActionCode,
        headline: 'Keep watching on your Smart TV for ₹199/mo',
        body: `Switch from ${r.subscriptionPlan} (${formatMoney(r.monthlyPrice, r.currency)}/mo) to Basic (₹199/mo) to keep Smart TV, phone, and laptop access while saving ₹${savings}/mo.`,
        primaryCta: 'Switch to ₹199 Basic',
        secondaryCta: 'Continue to Cancel',
        nextBillingTerms: `New ₹199/mo rate starts on ${r.nextBillingDate ?? 'your next billing date'}. Cancel anytime in one click.`,
        channelHint,
        offerPriceLabel: '₹199/mo Basic · ₹0 Coupon Spend',
        currentPlanLabel,
        lastTitleWatched: r.lastTitleWatched,
      };
    }
    case 'SWITCH_MOBILE_149': {
      const savings = Math.max(0, Math.round(r.monthlyPrice - 149));
      return {
        actionCode: activeActionCode,
        headline: 'Keep watching on mobile for ₹149/mo',
        body: `Since you stream primarily on ${r.mostUsedDevice}, switch from ${r.subscriptionPlan} (${formatMoney(r.monthlyPrice, r.currency)}/mo) to Mobile (₹149/mo) and save ₹${savings}/mo.`,
        primaryCta: 'Switch to ₹149 Mobile',
        secondaryCta: 'Continue to Cancel',
        nextBillingTerms: `New ₹149/mo rate starts on ${r.nextBillingDate ?? 'your next billing date'}. Cancel anytime in one click.`,
        channelHint,
        offerPriceLabel: '₹149/mo Mobile · ₹0 Coupon Spend',
        currentPlanLabel,
        lastTitleWatched: r.lastTitleWatched,
      };
    }
    case 'LOWER_TIER_STEP_DOWN': {
      const newRate = Number((r.monthlyPrice * 0.6).toFixed(2));
      const monthlySavings = Math.max(0, Number((r.monthlyPrice - newRate).toFixed(2)));
      return {
        actionCode: activeActionCode,
        headline: `Step down to a lower tier for ${formatMoney(newRate, r.currency)}/mo`,
        body: `Switch from ${r.subscriptionPlan} (${formatMoney(r.monthlyPrice, r.currency)}/mo) to a lower-tier plan at ${formatMoney(newRate, r.currency)}/mo and save ${formatMoney(monthlySavings, r.currency)} every cycle.`,
        primaryCta: `Switch to ${formatMoney(newRate, r.currency)}/mo Plan`,
        secondaryCta: 'Continue to Cancel',
        nextBillingTerms: `New ${formatMoney(newRate, r.currency)}/mo rate starts on ${r.nextBillingDate ?? 'your next billing date'}. Cancel anytime in one click.`,
        channelHint,
        offerPriceLabel: `${formatMoney(newRate, r.currency)}/mo Lower Tier · ${formatMoney(0, r.currency)} Coupon Spend`,
        currentPlanLabel,
        lastTitleWatched: r.lastTitleWatched,
      };
    }
    case 'TARGETED_15_OFF': {
      const discountAmt = Number((r.monthlyPrice * 0.15).toFixed(2));
      const discountedTotal = Number((r.monthlyPrice - discountAmt).toFixed(2));
      return {
        actionCode: activeActionCode,
        headline: 'Stay for 15% off your next billing cycle',
        body: `Enjoy a one-cycle 15% retention credit (${formatMoney(discountedTotal, r.currency)} next month instead of ${formatMoney(r.monthlyPrice, r.currency)}) and keep your ${r.topGenreWatched} watchlist ready.`,
        primaryCta: 'Apply 15% Off (1 Cycle)',
        secondaryCta: 'Continue to Cancel',
        nextBillingTerms: `${nextBillText} Standard rate (${formatMoney(r.monthlyPrice, r.currency)}/mo) resumes after one discounted cycle unless canceled.`,
        channelHint,
        offerPriceLabel: `15% Off Next Cycle (${formatMoney(discountAmt, r.currency)} credit)`,
        currentPlanLabel,
        lastTitleWatched: r.lastTitleWatched,
      };
    }
    case 'NO_CASH_OFFER':
    default:
      return {
        actionCode: activeActionCode,
        headline: `New ${r.topGenreWatched} picks tailored to your ${r.primaryLanguage} watchlist`,
        body: `Instead of discounting your plan, we spotlight upcoming ${r.topGenreWatched} releases related to ${r.lastTitleWatched}—at ${formatMoney(0, r.currency)} coupon spend.`,
        primaryCta: 'Keep Watching (No Change)',
        secondaryCta: 'Continue to Cancel',
        nextBillingTerms: `${nextBillText} Your ${currentPlanLabel} continues with zero plan or billing changes.`,
        channelHint,
        offerPriceLabel: `${formatMoney(0, r.currency)} Coupon Spend · Content Nudge`,
        currentPlanLabel,
        lastTitleWatched: r.lastTitleWatched,
      };
  }
}

/**
 * Runs clean list exclusions and 4 transparent priority rules strictly for
 * a single Country/Currency cohort so currencies are never mixed.
 * Note: ₹199 Basic / ₹149 Mobile step-down applies ONLY when Currency === 'INR';
 * non-INR currencies fall back to Lower-Tier Plan Step-Down at 60% of current price.
 */
export function evaluateCohort(
  allRecords: SubscriberRecord[],
  countryCurrencyKey: string
): {
  audit: DataAuditSummary;
  flagged: FlaggedAccount[];
} {
  const [selectedCountry, selectedCurrencyRaw] = countryCurrencyKey.split('|');
  const currency = (selectedCurrencyRaw || 'INR') as CurrencyCode;
  const scoped = allRecords.filter(
    (r) => r.country === selectedCountry && r.currency === currency
  );
  const referenceDate = computeDatasetReferenceDate(scoped.length > 0 ? scoped : allRecords);

  let excludedCanceledOrPaused = 0;
  let excludedPartnerBilled = 0;
  let eligibleDirectBilled = 0;
  const partnerNames = new Set<string>();
  const flagged: FlaggedAccount[] = [];

  for (const r of scoped) {
    // Exclusion 1: Already Canceled or Paused
    if (r.accountStatus === 'Canceled' || r.accountStatus === 'Paused') {
      excludedCanceledOrPaused++;
      continue;
    }

    // Exclusion 2: Partner-Billed (cannot be directly discounted)
    if (r.billingChannel === 'Partner Package') {
      excludedPartnerBilled++;
      if (r.billingPartner && !r.billingPartner.toLowerCase().includes('none')) {
        partnerNames.add(r.billingPartner);
      }
      continue;
    }

    // Eligible Direct-Billed Account
    eligibleDirectBilled++;

    const tenureMonths = monthsBetween(r.accountCreatedDate, referenceDate);
    const prevWatch = Math.max(r.watchMinutesPrevious30Days, 0);
    const lastWatch = Math.max(r.watchMinutesLast30Days, 0);
    const rawDropRatio = prevWatch > 0 ? (prevWatch - lastWatch) / prevWatch : 0;
    const dropPct = Math.round(rawDropRatio * 100);
    const watchChangePct = -dropPct;

    let ruleOrder: 1 | 2 | 3 | 4 | null = null;
    let exitDriver: ExitDriver | null = null;
    let actionCode: ActionCode | null = null;
    let why = '';

    // Rule 1 (Payment Failure)
    if (r.lastPaymentStatus === 'Failed' || r.accountStatus === 'On Hold') {
      ruleOrder = 1;
      exitDriver = 'Billing Failure';
      actionCode = 'UPI_AUTOPAY_RETRY';
      const reasonDetail = r.lastPaymentFailureReason ? `${r.lastPaymentFailureReason}` : r.lastPaymentStatus;
      why = `${reasonDetail} on ${r.paymentAppOrCardType} · Status: ${r.accountStatus}.`;
    }
    // Rule 2 (Seasonal / Early Exit): <= 3 months old AND watch dropped >= 40%
    else if (tenureMonths <= 3.0 && rawDropRatio >= 0.4) {
      ruleOrder = 2;
      exitDriver = 'Seasonal / Early Drop';
      actionCode = 'WATCHLIST_PAUSE_30D';
      why = `Tenure ${tenureMonths.toFixed(1)} mo; watch dropped ${dropPct}% (${prevWatch}→${lastWatch}m).`;
    }
    // Rule 3 (Price / Tier Pressure): Standard or Premium AND watch dropped >= 30%
    else if (
      (r.subscriptionPlan === 'Standard' || r.subscriptionPlan === 'Premium') &&
      rawDropRatio >= 0.3
    ) {
      ruleOrder = 3;
      exitDriver = 'Price / Tier Pressure';
      if (r.currency === 'INR') {
        actionCode = r.usesSmartTv === 'Yes' ? 'SWITCH_BASIC_199' : 'SWITCH_MOBILE_149';
      } else {
        actionCode = 'LOWER_TIER_STEP_DOWN';
      }
      why = `${r.subscriptionPlan} (${formatMoney(r.monthlyPrice, r.currency)}) watch -${dropPct}% (${prevWatch}→${lastWatch}m); Smart TV: ${r.usesSmartTv}.`;
    }
    // Rule 4 (Loyalty / Engagement Drop): Watch dropped >= 50%
    else if (rawDropRatio >= 0.5) {
      ruleOrder = 4;
      exitDriver = 'Engagement Drop';
      actionCode = 'TARGETED_15_OFF';
      why = `Watch dropped ${dropPct}% (${prevWatch}→${lastWatch}m) on ${r.subscriptionPlan} after ${tenureMonths.toFixed(1)} mo.`;
    }

    if (ruleOrder && exitDriver && actionCode) {
      const { couponCost, retainedMonthlyRevenue } = computeActionEconomics(
        actionCode,
        r.monthlyPrice
      );
      flagged.push({
        accountId: r.accountId,
        country: r.country,
        currency: r.currency,
        accountStatus: r.accountStatus,
        subscriptionPlan: r.subscriptionPlan,
        monthlyPrice: r.monthlyPrice,
        usesSmartTv: r.usesSmartTv,
        mostUsedDevice: r.mostUsedDevice,
        lastTitleWatched: r.lastTitleWatched,
        topGenreWatched: r.topGenreWatched,
        primaryLanguage: r.primaryLanguage,
        lastPaymentStatus: r.lastPaymentStatus,
        lastPaymentFailureReason: r.lastPaymentFailureReason,
        paymentAppOrCardType: r.paymentAppOrCardType,
        nextBillingDate: r.nextBillingDate,
        recoveryPhoneAdded: r.recoveryPhoneAdded,
        accountCreatedDate: r.accountCreatedDate,
        tenureMonths,
        watchMinutesLast30Days: lastWatch,
        watchMinutesPrevious30Days: prevWatch,
        watchChangePct,
        ruleOrder,
        exitDriver,
        recommendedActionCode: actionCode,
        recommendedActionLabel: ACTION_LABELS[actionCode],
        couponCost,
        retainedMonthlyRevenue,
        why,
        record: r,
      });
    }
  }

  flagged.sort(
    (a, b) =>
      a.ruleOrder - b.ruleOrder ||
      a.watchChangePct - b.watchChangePct ||
      a.accountId.localeCompare(b.accountId)
  );

  return {
    audit: {
      totalRows: scoped.length,
      excludedCanceledOrPaused,
      excludedPartnerBilled,
      eligibleDirectBilled,
      flaggedCount: flagged.length,
      healthyCount: eligibleDirectBilled - flagged.length,
      partnerNamesSample: Array.from(partnerNames).slice(0, 3),
      currency,
      country: selectedCountry || 'India',
    },
    flagged,
  };
}

/**
 * Calculates Live Impact Summary dynamically ONLY from approved/overridden rows.
 * Includes Coupon Spend Saved vs. 15% Blanket = (15% of approved monthly billing) - actual discount spend.
 */
export function computeLiveImpactSummary(
  flagged: FlaggedAccount[],
  decisions: Record<string, AccountDecision>,
  currency: CurrencyCode
): LiveImpactSummary {
  let approvedSaves = 0;
  let zeroCouponSavesCount = 0;
  let monthlyRevenueProtected = 0;
  let approvedMonthlyBilling = 0;
  let discountSpend = 0;

  for (const row of flagged) {
    const decision = decisions[row.accountId];
    if (!decision) continue;
    approvedSaves++;
    if (decision.couponCost === 0) {
      zeroCouponSavesCount++;
    }
    monthlyRevenueProtected += decision.retainedMonthlyRevenue;
    approvedMonthlyBilling += row.monthlyPrice;
    discountSpend += decision.couponCost;
  }

  const zeroCouponSavesPct =
    approvedSaves > 0
      ? Number(((zeroCouponSavesCount / approvedSaves) * 100).toFixed(1))
      : 0;

  const blanket15OnApproved = Number((approvedMonthlyBilling * 0.15).toFixed(2));
  const roundedDiscountSpend = Number(discountSpend.toFixed(2));
  const couponSpendSavedVsBlanket = Number(
    Math.max(0, blanket15OnApproved - roundedDiscountSpend).toFixed(2)
  );

  return {
    approvedSaves,
    zeroCouponSavesCount,
    zeroCouponSavesPct,
    monthlyRevenueProtected: Number(monthlyRevenueProtected.toFixed(2)),
    approvedMonthlyBilling: Number(approvedMonthlyBilling.toFixed(2)),
    discountSpend: roundedDiscountSpend,
    blanket15OnApproved,
    couponSpendSavedVsBlanket,
    currency,
  };
}

/**
 * Computes chart datasets for Row 3:
 * 1) Why Subscribers Are Leaving (4 exit drivers with counts & percentages)
 * 2) Blanket 15% Discount vs. KeepLoop Targeted Approach
 */
export function computeCohortChartStats(
  flagged: FlaggedAccount[],
  currency: CurrencyCode
): CohortChartStats {
  const drivers: Array<{ driver: ExitDriver; ruleOrder: 1 | 2 | 3 | 4 }> = [
    { driver: 'Billing Failure', ruleOrder: 1 },
    { driver: 'Engagement Drop', ruleOrder: 4 },
    { driver: 'Price / Tier Pressure', ruleOrder: 3 },
    { driver: 'Seasonal / Early Drop', ruleOrder: 2 },
  ];

  const total = flagged.length;
  let blanket15MonthlyCost = 0;
  let keepLoopMonthlyCost = 0;

  const counts = new Map<ExitDriver, { count: number; totalCouponCost: number }>();
  for (const d of drivers) {
    counts.set(d.driver, { count: 0, totalCouponCost: 0 });
  }

  for (const row of flagged) {
    blanket15MonthlyCost += row.monthlyPrice * 0.15;
    keepLoopMonthlyCost += row.couponCost;
    const entry = counts.get(row.exitDriver);
    if (entry) {
      entry.count++;
      entry.totalCouponCost += row.couponCost;
    }
  }

  const driverBreakdown: ExitDriverChartItem[] = drivers
    .map((d) => {
      const entry = counts.get(d.driver) ?? { count: 0, totalCouponCost: 0 };
      const pct = total > 0 ? Number(((entry.count / total) * 100).toFixed(1)) : 0;
      return {
        driver: d.driver,
        ruleOrder: d.ruleOrder,
        count: entry.count,
        pct,
        totalCouponCost: Number(entry.totalCouponCost.toFixed(2)),
      };
    })
    .sort((a, b) => b.count - a.count || a.ruleOrder - b.ruleOrder);

  const roundedBlanket = Number(blanket15MonthlyCost.toFixed(2));
  const roundedKeepLoop = Number(keepLoopMonthlyCost.toFixed(2));
  const monthlyCouponSavings = Number(Math.max(0, roundedBlanket - roundedKeepLoop).toFixed(2));
  const couponSavingsPct =
    roundedBlanket > 0
      ? Number(((monthlyCouponSavings / roundedBlanket) * 100).toFixed(1))
      : 0;

  return {
    driverBreakdown,
    blanket15MonthlyCost: roundedBlanket,
    keepLoopMonthlyCost: roundedKeepLoop,
    monthlyCouponSavings,
    couponSavingsPct,
    currency,
  };
}
