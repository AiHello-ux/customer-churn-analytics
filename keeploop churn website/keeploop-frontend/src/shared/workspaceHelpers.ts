import { CURRENCY_SYMBOLS } from './constants';
import type {
  AccountDecision,
  CohortSignalsBreakdown,
  CountStatItem,
  CurrencyCode,
  DataAuditSummary,
  DecisionActionSummary,
  ExitDriver,
  FlaggedAccount,
  LiveImpactSummary,
  PlanBreakdownRow,
  RecommendationGroupSummary,
  RuleDiagnosticRow,
  SubscriptionPlan,
  UserRole,
} from './types';

export function canAccessCsvUploadPage(role: UserRole | null | undefined): boolean {
  return role === 'analysis';
}

export function getPostLoginView(role: UserRole): 'upload' | 'dashboard' {
  return canAccessCsvUploadPage(role) ? 'upload' : 'dashboard';
}

export interface LoginValidationResult {
  ok: boolean;
  usernameError: string | null;
  passwordError: string | null;
}

export function validateLoginInputs(username: string, password: string): LoginValidationResult {
  let usernameError: string | null = null;
  let passwordError: string | null = null;

  if (!username.trim()) {
    usernameError = 'Enter your username.';
  }
  if (!password) {
    passwordError = 'Enter your password.';
  }

  return {
    ok: !usernameError && !passwordError,
    usernameError,
    passwordError,
  };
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

export function cleanRecommendationReason(why: string): string {
  return why
    .replace(/\s*DiscountPriority\s+\d+\/100\s*→\s*[^.]*\./gi, '')
    .trim();
}

export function groupFlaggedByDriver(flagged: FlaggedAccount[]): RecommendationGroupSummary[] {
  const map = new Map<ExitDriver, FlaggedAccount[]>();
  for (const acc of flagged) {
    const list = map.get(acc.exitDriver);
    if (list) {
      list.push(acc);
    } else {
      map.set(acc.exitDriver, [acc]);
    }
  }

  const total = Math.max(1, flagged.length);
  const groups: RecommendationGroupSummary[] = [];

  for (const [driver, accounts] of map.entries()) {
    const recCounts = new Map<string, number>();
    let totalCouponCost = 0;
    let totalRetainedMonthly = 0;

    for (const acc of accounts) {
      recCounts.set(
        acc.recommendedActionLabel,
        (recCounts.get(acc.recommendedActionLabel) ?? 0) + 1,
      );
      totalCouponCost += acc.couponCost;
      totalRetainedMonthly += acc.retainedMonthlyRevenue;
    }

    const recommendations = Array.from(recCounts.entries())
      .map(([label, count]) => ({ label, count }))
      .sort((a, b) => b.count - a.count);

    groups.push({
      driver,
      ruleOrder: accounts[0].ruleOrder,
      count: accounts.length,
      pctOfFlagged: Number(((accounts.length / total) * 100).toFixed(1)),
      totalCouponCost: Number(totalCouponCost.toFixed(2)),
      totalRetainedMonthly: Number(totalRetainedMonthly.toFixed(2)),
      recommendations,
      sampleAccount: accounts[0] ?? null,
    });
  }

  groups.sort((a, b) => a.ruleOrder - b.ruleOrder);
  return groups;
}

const RULE_CONDITIONS: Record<1 | 2 | 3 | 4, string> = {
  1: 'lastPaymentStatus == Failed OR accountStatus == On Hold',
  2: 'tenure <= 3.0 mo AND watch drop >= 40%',
  3: 'Standard / Premium plan AND watch drop >= 30%',
  4: 'Watch drop >= 50% (evaluated for persuadable coupon vs step-down)',
};

function topCounts(map: Map<string, number>, total: number, limit = 5): CountStatItem[] {
  const denom = Math.max(1, total);
  return Array.from(map.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, limit)
    .map(([label, count]) => ({
      label,
      count,
      pct: Number(((count / denom) * 100).toFixed(1)),
    }));
}

export function summarizeByPlan(flagged: FlaggedAccount[]): PlanBreakdownRow[] {
  const map = new Map<SubscriptionPlan, FlaggedAccount[]>();
  for (const acc of flagged) {
    const bucket = map.get(acc.subscriptionPlan);
    if (bucket) {
      bucket.push(acc);
    } else {
      map.set(acc.subscriptionPlan, [acc]);
    }
  }

  const total = Math.max(1, flagged.length);
  const rows: PlanBreakdownRow[] = [];
  for (const [plan, accounts] of map.entries()) {
    const count = accounts.length;
    const sumPrice = accounts.reduce((s, a) => s + a.monthlyPrice, 0);
    const sumWatchPct = accounts.reduce((s, a) => s + a.watchChangePct, 0);
    const totalBilling = accounts.reduce((s, a) => s + a.retainedMonthlyRevenue, 0);
    const totalCouponCost = accounts.reduce((s, a) => s + a.couponCost, 0);
    rows.push({
      plan,
      count,
      pctOfFlagged: Number(((count / total) * 100).toFixed(1)),
      avgPrice: Number((sumPrice / count).toFixed(2)),
      avgWatchChangePct: Number((sumWatchPct / count).toFixed(1)),
      totalBilling: Number(totalBilling.toFixed(2)),
      totalCouponCost: Number(totalCouponCost.toFixed(2)),
    });
  }

  rows.sort((a, b) => b.count - a.count || b.avgPrice - a.avgPrice);
  return rows;
}

export function summarizeCohortSignals(flagged: FlaggedAccount[]): CohortSignalsBreakdown {
  if (flagged.length === 0) {
    return {
      avgTenureMonths: 0,
      avgWatchPrev: 0,
      avgWatchLast: 0,
      smartTvCount: 0,
      nonSmartTvCount: 0,
      kidsProfileCount: 0,
      autoRenewOffCount: 0,
      recoveryPhoneYesCount: 0,
      paymentApps: [],
      failureReasons: [],
      topGenres: [],
    };
  }

  let tenureSum = 0;
  let prevSum = 0;
  let lastSum = 0;
  let smartTvCount = 0;
  let kidsProfileCount = 0;
  let autoRenewOffCount = 0;
  let recoveryPhoneYesCount = 0;

  const paymentApps = new Map<string, number>();
  const failureReasons = new Map<string, number>();
  const genres = new Map<string, number>();

  for (const acc of flagged) {
    tenureSum += acc.tenureMonths;
    prevSum += acc.watchMinutesPrevious30Days;
    lastSum += acc.watchMinutesLast30Days;
    if (acc.usesSmartTv === 'Yes') smartTvCount += 1;
    if (acc.record.hasKidsProfile === 'Yes') kidsProfileCount += 1;
    if (acc.record.autoRenewalEnabled === 'No') autoRenewOffCount += 1;
    if (acc.recoveryPhoneAdded === 'Yes') recoveryPhoneYesCount += 1;

    const payLabel = acc.paymentAppOrCardType || acc.record.paymentMethod || 'Unknown';
    paymentApps.set(payLabel, (paymentApps.get(payLabel) ?? 0) + 1);

    if (acc.lastPaymentFailureReason) {
      failureReasons.set(
        acc.lastPaymentFailureReason,
        (failureReasons.get(acc.lastPaymentFailureReason) ?? 0) + 1,
      );
    }

    const genre = acc.topGenreWatched || 'Unknown';
    genres.set(genre, (genres.get(genre) ?? 0) + 1);
  }

  const n = flagged.length;
  const failureTotal = Array.from(failureReasons.values()).reduce((s, c) => s + c, 0);

  return {
    avgTenureMonths: Number((tenureSum / n).toFixed(1)),
    avgWatchPrev: Math.round(prevSum / n),
    avgWatchLast: Math.round(lastSum / n),
    smartTvCount,
    nonSmartTvCount: n - smartTvCount,
    kidsProfileCount,
    autoRenewOffCount,
    recoveryPhoneYesCount,
    paymentApps: topCounts(paymentApps, n, 5),
    failureReasons: topCounts(failureReasons, failureTotal, 5),
    topGenres: topCounts(genres, n, 5),
  };
}

export function summarizeRuleMatrix(flagged: FlaggedAccount[]): RuleDiagnosticRow[] {
  const byDriver = new Map<ExitDriver, FlaggedAccount[]>();
  for (const acc of flagged) {
    const list = byDriver.get(acc.exitDriver);
    if (list) list.push(acc);
    else byDriver.set(acc.exitDriver, [acc]);
  }

  const total = Math.max(1, flagged.length);
  const rows: RuleDiagnosticRow[] = [];

  for (const [driver, accounts] of byDriver.entries()) {
    const count = accounts.length;
    const ruleOrder = accounts[0].ruleOrder;
    const recCounts = new Map<string, number>();
    let watchSum = 0;
    let tenureSum = 0;
    let smartTv = 0;
    let recoveryPhone = 0;
    let retainedSum = 0;
    let couponSum = 0;
    let blanketSum = 0;

    for (const acc of accounts) {
      recCounts.set(
        acc.recommendedActionLabel,
        (recCounts.get(acc.recommendedActionLabel) ?? 0) + 1,
      );
      watchSum += acc.watchChangePct;
      tenureSum += acc.tenureMonths;
      if (acc.usesSmartTv === 'Yes') smartTv += 1;
      if (acc.recoveryPhoneAdded === 'Yes') recoveryPhone += 1;
      retainedSum += acc.retainedMonthlyRevenue;
      couponSum += acc.couponCost;
      blanketSum += acc.monthlyPrice * 0.15;
    }

    const recommendations = Array.from(recCounts.entries())
      .map(([label, cnt]) => ({ label, count: cnt }))
      .sort((a, b) => b.count - a.count);

    rows.push({
      ruleOrder,
      driver,
      conditionLabel: RULE_CONDITIONS[ruleOrder],
      count,
      pctOfFlagged: Number(((count / total) * 100).toFixed(1)),
      avgWatchChangePct: Number((watchSum / count).toFixed(1)),
      avgTenureMonths: Number((tenureSum / count).toFixed(1)),
      smartTvPct: Number(((smartTv / count) * 100).toFixed(1)),
      recoveryPhonePct: Number(((recoveryPhone / count) * 100).toFixed(1)),
      recommendations,
      totalRetainedMonthly: Number(retainedSum.toFixed(2)),
      totalCouponCost: Number(couponSum.toFixed(2)),
      blanket15Cost: Number(blanketSum.toFixed(2)),
      couponSavings: Number(Math.max(0, blanketSum - couponSum).toFixed(2)),
      sampleAccount: accounts[0] ?? null,
    });
  }

  rows.sort((a, b) => a.ruleOrder - b.ruleOrder);
  return rows;
}

export function buildHeadBriefText(
  audit: DataAuditSummary,
  ruleRows: RuleDiagnosticRow[],
  decisions: Record<string, AccountDecision>,
  liveImpact: LiveImpactSummary,
): string {
  const lines: string[] = [
    `KeepLoop Analyst Brief — ${audit.country} (${audit.currency})`,
    `Cohort Funnel: ${audit.totalRows} total -> ${audit.eligibleDirectBilled} direct-billed eligible (${audit.excludedCanceledOrPaused} canceled/paused, ${audit.excludedPartnerBilled} partner-billed excluded)`,
    `Flagged Accounts: ${audit.flaggedCount} at risk | ${audit.healthyCount} healthy`,
    '',
    'Rule Breakdown & Backend Recommendations:',
  ];

  for (const row of ruleRows) {
    const recSummary = row.recommendations.map((r) => `${r.label} (${r.count})`).join(', ');
    lines.push(
      `- Rule ${row.ruleOrder} (${row.driver}): ${row.count} accounts (${row.pctOfFlagged}%) -> ${recSummary} | Promo ${formatMoney(row.totalCouponCost, audit.currency)}/mo (saves ${formatMoney(row.couponSavings, audit.currency)}/mo vs blanket 15%)`,
    );
  }

  lines.push('');
  lines.push('Analyst Review Status: Backend recommendations ready for Head approval.');

  return lines.join('\n');
}

export function summarizeDecisionsByAction(
  decisions: Record<string, AccountDecision>,
): DecisionActionSummary[] {
  const map = new Map<string, DecisionActionSummary>();
  for (const dec of Object.values(decisions)) {
    const existing = map.get(dec.actionLabel);
    if (existing) {
      existing.count += 1;
      if (dec.status === 'Overridden') existing.overriddenCount += 1;
      existing.totalCouponCost = Number((existing.totalCouponCost + dec.couponCost).toFixed(2));
      existing.totalRetainedMonthly = Number(
        (existing.totalRetainedMonthly + dec.retainedMonthlyRevenue).toFixed(2),
      );
    } else {
      map.set(dec.actionLabel, {
        actionLabel: dec.actionLabel,
        count: 1,
        overriddenCount: dec.status === 'Overridden' ? 1 : 0,
        totalCouponCost: Number(dec.couponCost.toFixed(2)),
        totalRetainedMonthly: Number(dec.retainedMonthlyRevenue.toFixed(2)),
      });
    }
  }
  return Array.from(map.values()).sort((a, b) => b.count - a.count);
}
