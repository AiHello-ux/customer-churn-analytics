import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.resolve(__dirname, 'backend', 'data');
const RAW_CSV = path.join(DATA_DIR, 'netflix_asia_raw_verified_synthetic.csv');
const SCORED_CSV = path.join(DATA_DIR, 'asia_scored.csv');
const FRONTEND_DIR = path.resolve(__dirname, 'keeploop-frontend');
const DIST_DIR = path.join(FRONTEND_DIR, 'dist');

type CurrencyCode = 'INR' | 'JPY' | 'IDR' | 'KRW' | 'TWD' | 'THB' | 'PHP' | 'MYR' | 'HKD' | 'SGD';

interface SubscriberRecord {
  accountId: string;
  region: string;
  subRegion: string;
  country: string;
  countryCode: string;
  accountCreatedDate: string;
  currentPlanStartDate: string;
  accountStatus: string;
  nextBillingDate: string | null;
  cancellationRequestDate: string | null;
  membershipEndDate: string | null;
  previousCancellations: number;
  lastRejoinedDate: string | null;
  subscriptionPlan: string;
  monthlyPrice: number;
  currency: string;
  billingChannel: string;
  billingPartner: string;
  paymentMethod: string;
  paymentAppOrCardType: string;
  autoRenewalEnabled: string;
  lastPaymentDate: string;
  lastPaymentStatus: string;
  lastPaymentFailureReason: string | null;
  paymentFailuresLast90Days: number;
  extraMemberSlots: number;
  primaryEmailVerified: string;
  recoveryPhoneAdded: string;
  numberOfProfiles: number;
  hasKidsProfile: string;
  primaryLanguage: string;
  autoplayNextEpisode: string;
  mostUsedDevice: string;
  usesSmartTv: string;
  signedInDevicesLast90Days: number;
  lastDeviceActiveDate: string;
  lastWatchDate: string;
  lastTitleWatched: string;
  topGenreWatched: string;
  watchMinutesLast30Days: number;
  watchMinutesPrevious30Days: number;
  viewingSessionsLast30Days: number;
  titlesWatchedLast30Days: number;
  ratingsGivenLast30Days: number;
}

interface FlaggedAccount {
  accountId: string;
  country: string;
  currency: string;
  accountStatus: string;
  subscriptionPlan: string;
  monthlyPrice: number;
  usesSmartTv: string;
  mostUsedDevice: string;
  lastTitleWatched: string;
  topGenreWatched: string;
  primaryLanguage: string;
  lastPaymentStatus: string;
  lastPaymentFailureReason: string | null;
  paymentAppOrCardType: string;
  nextBillingDate: string | null;
  recoveryPhoneAdded: string;
  accountCreatedDate: string;
  tenureMonths: number;
  watchMinutesLast30Days: number;
  watchMinutesPrevious30Days: number;
  watchChangePct: number;
  ruleOrder: 1 | 2 | 3 | 4;
  exitDriver: string;
  recommendedActionCode: string;
  recommendedActionLabel: string;
  couponCost: number;
  retainedMonthlyRevenue: number;
  why: string;
  record: SubscriberRecord;
  churnProbability: number;
  discountPriority: number;
  discountPct: number;
  discountEligible: boolean;
}

interface AccountDecision {
  status: string;
  actionCode: string;
  actionLabel: string;
  couponCost: number;
  retainedMonthlyRevenue: number;
  note?: string | null;
}

interface CountryCurrencyOption {
  key: string;
  country: string;
  currency: string;
  label: string;
  count: number;
}

interface DataAuditSummary {
  totalRows: number;
  excludedCanceledOrPaused: number;
  excludedPartnerBilled: number;
  eligibleDirectBilled: number;
  flaggedCount: number;
  healthyCount: number;
  partnerNamesSample: string[];
  currency: string;
  country: string;
}

const CURRENCY_SYMBOLS: Record<string, string> = {
  INR: '₹',
  JPY: '¥',
  IDR: 'Rp',
  KRW: '₩',
  TWD: 'NT$',
  THB: '฿',
  PHP: '₱',
  MYR: 'RM',
  HKD: 'HK$',
  SGD: 'S$',
};

const FX_TO_INR: Record<string, number> = {
  INR: 1.0,
  JPY: 0.55,
  IDR: 0.0053,
  KRW: 0.061,
  TWD: 2.6,
  THB: 2.45,
  PHP: 1.45,
  MYR: 19.0,
  HKD: 10.8,
  SGD: 63.0,
};

const ACTION_LABELS: Record<string, string> = {
  UPI_AUTOPAY_RETRY: '1-Tap UPI AutoPay Retry',
  WATCHLIST_PAUSE_30D: '30-Day Watchlist Pause',
  SWITCH_BASIC_199: 'Switch to ₹199 Basic',
  SWITCH_MOBILE_149: 'Switch to ₹149 Mobile',
  LOWER_TIER_STEP_DOWN: 'Lower-Tier Plan Step-Down',
  TARGETED_15_OFF: 'Configurable Default: 15% Off (1 Cycle)',
  NO_CASH_OFFER: 'No Cash Offer — Non-Cash Nudge',
};

const COLUMN_RENAME: Record<string, keyof SubscriberRecord> = {
  'Account ID': 'accountId',
  Region: 'region',
  'Sub-Region': 'subRegion',
  Country: 'country',
  'Country Code': 'countryCode',
  Currency: 'currency',
  'Account Created Date': 'accountCreatedDate',
  'Current Plan Start Date': 'currentPlanStartDate',
  'Account Status': 'accountStatus',
  'Next Billing Date': 'nextBillingDate',
  'Cancellation Request Date': 'cancellationRequestDate',
  'Membership End Date': 'membershipEndDate',
  'Previous Cancellations': 'previousCancellations',
  'Last Rejoined Date': 'lastRejoinedDate',
  'Subscription Plan': 'subscriptionPlan',
  'Monthly Price': 'monthlyPrice',
  'Billing Channel': 'billingChannel',
  'Billing Partner': 'billingPartner',
  'Payment Method': 'paymentMethod',
  'Payment App or Card Type': 'paymentAppOrCardType',
  'Auto Renewal Enabled': 'autoRenewalEnabled',
  'Last Payment Date': 'lastPaymentDate',
  'Last Payment Status': 'lastPaymentStatus',
  'Last Payment Failure Reason': 'lastPaymentFailureReason',
  'Payment Failures Last 90 Days': 'paymentFailuresLast90Days',
  'Extra Member Slots': 'extraMemberSlots',
  'Primary Email Verified': 'primaryEmailVerified',
  'Recovery Phone Added': 'recoveryPhoneAdded',
  'Number of Profiles': 'numberOfProfiles',
  'Has Kids Profile': 'hasKidsProfile',
  'Primary Language': 'primaryLanguage',
  'Autoplay Next Episode': 'autoplayNextEpisode',
  'Most Used Device': 'mostUsedDevice',
  'Uses Smart TV': 'usesSmartTv',
  'Signed In Devices Last 90 Days': 'signedInDevicesLast90Days',
  'Last Device Active Date': 'lastDeviceActiveDate',
  'Last Watch Date': 'lastWatchDate',
  'Last Title Watched': 'lastTitleWatched',
  'Top Genre Watched': 'topGenreWatched',
  'Watch Minutes Last 30 Days': 'watchMinutesLast30Days',
  'Watch Minutes Previous 30 Days': 'watchMinutesPrevious30Days',
  'Viewing Sessions Last 30 Days': 'viewingSessionsLast30Days',
  'Titles Watched Last 30 Days': 'titlesWatchedLast30Days',
  'Ratings Given Last 30 Days': 'ratingsGivenLast30Days',
};

function parseCsvRows(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  const cleanText = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;

  for (let i = 0; i < cleanText.length; i++) {
    const ch = cleanText[i];
    if (inQuotes) {
      if (ch === '"') {
        if (cleanText[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\r') {
      if (cleanText[i + 1] === '\n') i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else if (ch === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  return rows.filter((r) => r.length > 1 || (r.length === 1 && r[0].trim() !== ''));
}

function toNum(val: string | undefined): number {
  const n = Number.parseFloat((val ?? '').trim());
  return Number.isFinite(n) ? n : 0;
}

function toNullable(val: string | undefined): string | null {
  const trimmed = (val ?? '').trim();
  if (!trimmed || trimmed.toLowerCase() === 'null' || trimmed.toLowerCase() === 'nan' || trimmed === 'None') {
    return null;
  }
  return trimmed;
}

function parseSubscriberCsvText(csvText: string): SubscriberRecord[] {
  const rows = parseCsvRows(csvText);
  if (rows.length < 2) return [];
  const header = rows[0].map((h) => h.trim());
  const colIndex = new Map<string, number>();
  header.forEach((h, i) => {
    const mapped = COLUMN_RENAME[h] ?? h;
    colIndex.set(mapped, i);
  });

  const getStr = (r: string[], key: keyof SubscriberRecord, fallback = ''): string => {
    const idx = colIndex.get(key);
    if (idx === undefined) return fallback;
    const val = (r[idx] ?? '').trim();
    return val || fallback;
  };

  const getNullable = (r: string[], key: keyof SubscriberRecord): string | null => {
    const idx = colIndex.get(key);
    if (idx === undefined) return null;
    return toNullable(r[idx]);
  };

  const getNum = (r: string[], key: keyof SubscriberRecord): number => {
    const idx = colIndex.get(key);
    if (idx === undefined) return 0;
    return toNum(r[idx]);
  };

  const records: SubscriberRecord[] = [];
  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    const accountId = getStr(r, 'accountId');
    if (!accountId) continue;

    records.push({
      accountId,
      region: getStr(r, 'region', 'Asia-Pacific (APAC)'),
      subRegion: getStr(r, 'subRegion', 'India'),
      country: getStr(r, 'country', 'India'),
      countryCode: getStr(r, 'countryCode', 'IN'),
      accountCreatedDate: getStr(r, 'accountCreatedDate', '2025-01-01'),
      currentPlanStartDate: getStr(r, 'currentPlanStartDate', '2025-01-01'),
      accountStatus: getStr(r, 'accountStatus', 'Active'),
      nextBillingDate: getNullable(r, 'nextBillingDate'),
      cancellationRequestDate: getNullable(r, 'cancellationRequestDate'),
      membershipEndDate: getNullable(r, 'membershipEndDate'),
      previousCancellations: getNum(r, 'previousCancellations'),
      lastRejoinedDate: getNullable(r, 'lastRejoinedDate'),
      subscriptionPlan: getStr(r, 'subscriptionPlan', 'Mobile'),
      monthlyPrice: getNum(r, 'monthlyPrice'),
      currency: getStr(r, 'currency', 'INR').toUpperCase(),
      billingChannel: getStr(r, 'billingChannel', 'Direct Netflix Billing'),
      billingPartner: getStr(r, 'billingPartner', ''),
      paymentMethod: getStr(r, 'paymentMethod', 'UPI AutoPay'),
      paymentAppOrCardType: getStr(r, 'paymentAppOrCardType', ''),
      autoRenewalEnabled: getStr(r, 'autoRenewalEnabled', 'Yes'),
      lastPaymentDate: getStr(r, 'lastPaymentDate', '2026-11-15'),
      lastPaymentStatus: getStr(r, 'lastPaymentStatus', 'Paid'),
      lastPaymentFailureReason: getNullable(r, 'lastPaymentFailureReason'),
      paymentFailuresLast90Days: getNum(r, 'paymentFailuresLast90Days'),
      extraMemberSlots: getNum(r, 'extraMemberSlots'),
      primaryEmailVerified: getStr(r, 'primaryEmailVerified', 'Yes'),
      recoveryPhoneAdded: getStr(r, 'recoveryPhoneAdded', 'No'),
      numberOfProfiles: getNum(r, 'numberOfProfiles') || 1,
      hasKidsProfile: getStr(r, 'hasKidsProfile', 'No'),
      primaryLanguage: getStr(r, 'primaryLanguage', 'English'),
      autoplayNextEpisode: getStr(r, 'autoplayNextEpisode', 'Yes'),
      mostUsedDevice: getStr(r, 'mostUsedDevice', 'Smartphone'),
      usesSmartTv: getStr(r, 'usesSmartTv', 'No'),
      signedInDevicesLast90Days: getNum(r, 'signedInDevicesLast90Days') || 1,
      lastDeviceActiveDate: getStr(r, 'lastDeviceActiveDate', '2026-11-01'),
      lastWatchDate: getStr(r, 'lastWatchDate', '2026-11-01'),
      lastTitleWatched: getStr(r, 'lastTitleWatched', 'Delhi Crime: Season 3'),
      topGenreWatched: getStr(r, 'topGenreWatched', 'Hindi Drama'),
      watchMinutesLast30Days: getNum(r, 'watchMinutesLast30Days'),
      watchMinutesPrevious30Days: getNum(r, 'watchMinutesPrevious30Days'),
      viewingSessionsLast30Days: getNum(r, 'viewingSessionsLast30Days'),
      titlesWatchedLast30Days: getNum(r, 'titlesWatchedLast30Days'),
      ratingsGivenLast30Days: getNum(r, 'ratingsGivenLast30Days'),
    });
  }

  return records;
}

let cachedServerRecords: SubscriberRecord[] | null = null;
let cachedProbMap: Map<string, number> | null = null;
let cachedSortedProbs: number[] | null = null;
const uploadedDatasets = new Map<string, SubscriberRecord[]>();
let uploadCounter = 0;

function getServerRecords(): SubscriberRecord[] {
  if (!cachedServerRecords) {
    const csvText = fs.readFileSync(RAW_CSV, 'utf-8');
    cachedServerRecords = parseSubscriberCsvText(csvText);
  }
  return cachedServerRecords;
}

function getProbabilityStore(): { map: Map<string, number>; sorted: number[] } {
  if (!cachedProbMap || !cachedSortedProbs) {
    const map = new Map<string, number>();
    const probs: number[] = [];
    if (fs.existsSync(SCORED_CSV)) {
      const csvText = fs.readFileSync(SCORED_CSV, 'utf-8');
      const rows = parseCsvRows(csvText);
      if (rows.length >= 2) {
        const header = rows[0].map((h) => h.trim());
        const idIdx = header.indexOf('Account ID');
        const probIdx = header.indexOf('churn_probability');
        if (idIdx >= 0 && probIdx >= 0) {
          for (let i = 1; i < rows.length; i++) {
            const id = (rows[i][idIdx] ?? '').trim();
            const prob = toNum(rows[i][probIdx]);
            if (id) {
              map.set(id, prob);
              probs.push(prob);
            }
          }
        }
      }
    }
    probs.sort((a, b) => a - b);
    cachedProbMap = map;
    cachedSortedProbs = probs;
  }
  return { map: cachedProbMap, sorted: cachedSortedProbs };
}

function percentile(value: number, sortedValues: number[]): number {
  if (sortedValues.length === 0) return 0;
  let lo = 0;
  let hi = sortedValues.length;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (sortedValues[mid] <= value) {
      lo = mid + 1;
    } else {
      hi = mid;
    }
  }
  return lo / sortedValues.length;
}

function roundTo(val: number, decimals = 2): number {
  const factor = 10 ** decimals;
  return Math.round((val + Number.EPSILON) * factor) / factor;
}

function daysBetween(older: string, newer: string): number {
  const a = Date.parse(`${(older || '').slice(0, 10)}T00:00:00Z`);
  const b = Date.parse(`${(newer || '').slice(0, 10)}T00:00:00Z`);
  if (!Number.isFinite(a) || !Number.isFinite(b)) return 0;
  return Math.max(0, Math.round((b - a) / 86_400_000));
}

function monthsBetween(older: string, newer: string): number {
  return roundTo(daysBetween(older, newer) / 30.4375, 1);
}

function formatMoney(amount: number, currency: string): string {
  const sym = CURRENCY_SYMBOLS[currency] ?? `${currency} `;
  const safe = Number.isFinite(amount) ? amount : 0;
  if (currency === 'IDR' || currency === 'KRW' || currency === 'JPY') {
    return `${sym}${Math.round(safe).toLocaleString('en-US')}`;
  }
  const hasCents = Math.abs(safe - Math.round(safe)) >= 0.005;
  return `${sym}${safe.toLocaleString('en-US', {
    minimumFractionDigits: hasCents ? 2 : 0,
    maximumFractionDigits: hasCents ? 2 : 0,
  })}`;
}

function computeReferenceDate(records: SubscriberRecord[]): string {
  let maxDate = '';
  for (const r of records) {
    if (r.lastPaymentDate && r.lastPaymentDate > maxDate) maxDate = r.lastPaymentDate;
    if (r.lastWatchDate && r.lastWatchDate > maxDate) maxDate = r.lastWatchDate;
  }
  return maxDate || '2026-12-09';
}

function extractCountryCurrencyOptions(records: SubscriberRecord[]): CountryCurrencyOption[] {
  const counts = new Map<string, CountryCurrencyOption>();
  for (const r of records) {
    const key = `${r.country}|${r.currency}`;
    const existing = counts.get(key);
    if (existing) {
      existing.count += 1;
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

function defaultCountryCurrency(options: CountryCurrencyOption[]): string {
  const india = options.find((o) => o.key === 'India|INR');
  return india ? india.key : options[0]?.key ?? 'India|INR';
}

function computeActionEconomics(action: string, monthlyPrice: number): { couponCost: number; retainedMonthlyRevenue: number } {
  const price = Number(monthlyPrice) || 0;
  if (action === 'UPI_AUTOPAY_RETRY' || action === 'WATCHLIST_PAUSE_30D') {
    return { couponCost: 0, retainedMonthlyRevenue: roundTo(price, 2) };
  }
  if (action === 'SWITCH_BASIC_199') {
    return { couponCost: 0, retainedMonthlyRevenue: roundTo(Math.min(price, 199), 2) };
  }
  if (action === 'SWITCH_MOBILE_149') {
    return { couponCost: 0, retainedMonthlyRevenue: roundTo(Math.min(price, 149), 2) };
  }
  if (action === 'LOWER_TIER_STEP_DOWN') {
    return { couponCost: 0, retainedMonthlyRevenue: roundTo(price * 0.6, 2) };
  }
  if (action === 'TARGETED_15_OFF') {
    return { couponCost: roundTo(price * 0.15, 2), retainedMonthlyRevenue: roundTo(price, 2) };
  }
  return { couponCost: 0, retainedMonthlyRevenue: roundTo(price, 2) };
}

function computeDiscountEconomics(pct: number, monthlyPrice: number): { couponCost: number; retainedMonthlyRevenue: number } {
  const price = Number(monthlyPrice) || 0;
  return { couponCost: roundTo((price * pct) / 100, 2), retainedMonthlyRevenue: roundTo(price, 2) };
}

function discountRecommendation(
  accountId: string,
  monthlyPrice: number,
  currency: string,
  tenureMonths: number,
  probMap: Map<string, number>,
  sortedProbs: number[],
): { priority: number; discountPct: number; eligible: boolean; probability: number } {
  const probability = probMap.get(accountId) ?? 0;
  const inrValue = monthlyPrice * (FX_TO_INR[currency] ?? 1.0);
  const maxInr = 649.0;

  const risk = 40 * percentile(probability, sortedProbs);
  const value = 20 * Math.min(1.0, inrValue / maxInr);
  const persuadability =
    probability >= 0.2 && probability <= 0.5
      ? 25
      : probability >= 0.05 && probability <= 0.7
        ? 15
        : 0;
  const relationship = tenureMonths >= 12 ? 15 : tenureMonths >= 6 ? 10 : tenureMonths >= 3 ? 5 : 0;

  const priority = Math.round(risk + value + persuadability + relationship);
  const eligible = probability >= 0.05 && probability <= 0.7 && persuadability > 0;
  let pct = priority >= 75 ? 15 : priority >= 65 ? 10 : 0;
  if (!eligible) pct = 0;

  return { priority, discountPct: pct, eligible, probability };
}

function evaluateCohort(
  allRecords: SubscriberRecord[],
  countryCurrencyKey: string,
): { audit: DataAuditSummary; flagged: FlaggedAccount[] } {
  const [country, currencyRaw] = countryCurrencyKey.split('|');
  const currency = currencyRaw || 'INR';
  const scoped = allRecords.filter((r) => r.country === country && r.currency === currency);
  const reference = computeReferenceDate(scoped.length > 0 ? scoped : allRecords);
  const { map: probMap, sorted: sortedProbs } = getProbabilityStore();

  let excludedCanceled = 0;
  let excludedPartner = 0;
  let eligible = 0;
  const partnerNames = new Set<string>();
  const flagged: FlaggedAccount[] = [];

  for (const r of scoped) {
    if (r.accountStatus === 'Canceled' || r.accountStatus === 'Paused') {
      excludedCanceled += 1;
      continue;
    }
    if (r.billingChannel === 'Partner Package') {
      excludedPartner += 1;
      if (r.billingPartner && !r.billingPartner.toLowerCase().includes('none')) {
        partnerNames.add(r.billingPartner);
      }
      continue;
    }
    eligible += 1;

    const tenure = monthsBetween(r.accountCreatedDate, reference);
    const previous = Math.max(r.watchMinutesPrevious30Days, 0);
    const last = Math.max(r.watchMinutesLast30Days, 0);
    const dropRatio = previous > 0 ? (previous - last) / previous : 0;
    const dropPct = Math.round(dropRatio * 100);
    const watchChange = -dropPct;

    let rule: 1 | 2 | 3 | 4 | null = null;
    let driver: string | null = null;
    let action: string | null = null;
    let why = '';

    if (r.lastPaymentStatus === 'Failed' || r.accountStatus === 'On Hold') {
      rule = 1;
      driver = 'Billing Failure';
      action = 'UPI_AUTOPAY_RETRY';
      const detail = r.lastPaymentFailureReason || r.lastPaymentStatus;
      why = `${detail} on ${r.paymentAppOrCardType} · Status: ${r.accountStatus}.`;
    } else if (tenure <= 3.0 && dropRatio >= 0.4) {
      rule = 2;
      driver = 'Seasonal / Early Drop';
      action = 'WATCHLIST_PAUSE_30D';
      why = `Tenure ${tenure.toFixed(1)} mo; watch dropped ${dropPct}% (${Math.round(previous)}→${Math.round(last)}m).`;
    } else if ((r.subscriptionPlan === 'Standard' || r.subscriptionPlan === 'Premium') && dropRatio >= 0.3) {
      rule = 3;
      driver = 'Price / Tier Pressure';
      if (currency === 'INR') {
        action = r.usesSmartTv === 'Yes' ? 'SWITCH_BASIC_199' : 'SWITCH_MOBILE_149';
      } else {
        action = 'LOWER_TIER_STEP_DOWN';
      }
      why = `${r.subscriptionPlan} (${formatMoney(r.monthlyPrice, currency)}) watch -${dropPct}% (${Math.round(previous)}→${Math.round(last)}m); Smart TV: ${r.usesSmartTv}.`;
    } else if (dropRatio >= 0.5) {
      rule = 4;
      driver = 'Engagement Drop';
      action = 'TARGETED_15_OFF';
      why = `Watch dropped ${dropPct}% (${Math.round(previous)}→${Math.round(last)}m) on ${r.subscriptionPlan} after ${tenure.toFixed(1)} mo.`;
    }

    if (!rule || !driver || !action) continue;

    const { priority, discountPct, eligible: discountEligible, probability } = discountRecommendation(
      r.accountId,
      r.monthlyPrice,
      currency,
      tenure,
      probMap,
      sortedProbs,
    );

    let coupon = 0;
    let retained = roundTo(r.monthlyPrice, 2);
    let label = ACTION_LABELS[action] ?? action;

    if (rule === 4) {
      if (!discountEligible) {
        action = 'NO_CASH_OFFER';
        coupon = 0;
        retained = roundTo(r.monthlyPrice, 2);
        label = ACTION_LABELS[action];
      } else if (discountPct > 0) {
        const econ = computeDiscountEconomics(discountPct, r.monthlyPrice);
        coupon = econ.couponCost;
        retained = econ.retainedMonthlyRevenue;
        label = `${discountPct}% Off Next Cycle (1 Cycle)`;
        why += ` DiscountPriority ${priority}/100 → ${discountPct}% credit.`;
      } else {
        action =
          currency === 'INR'
            ? r.usesSmartTv === 'Yes'
              ? 'SWITCH_BASIC_199'
              : 'SWITCH_MOBILE_149'
            : 'LOWER_TIER_STEP_DOWN';
        const econ = computeActionEconomics(action, r.monthlyPrice);
        coupon = econ.couponCost;
        retained = econ.retainedMonthlyRevenue;
        label = ACTION_LABELS[action];
        why += ` DiscountPriority ${priority}/100 → free step-down instead of cash.`;
      }
    } else {
      const econ = computeActionEconomics(action, r.monthlyPrice);
      coupon = econ.couponCost;
      retained = econ.retainedMonthlyRevenue;
      label = ACTION_LABELS[action] ?? action;
    }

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
      tenureMonths: tenure,
      watchMinutesLast30Days: last,
      watchMinutesPrevious30Days: previous,
      watchChangePct: watchChange,
      ruleOrder: rule,
      exitDriver: driver,
      recommendedActionCode: action,
      recommendedActionLabel: label,
      couponCost: coupon,
      retainedMonthlyRevenue: retained,
      why,
      record: r,
      churnProbability: roundTo(probability, 4),
      discountPriority: priority,
      discountPct,
      discountEligible,
    });
  }

  flagged.sort((a, b) => a.ruleOrder - b.ruleOrder || a.watchChangePct - b.watchChangePct || a.accountId.localeCompare(b.accountId));

  const audit: DataAuditSummary = {
    totalRows: scoped.length,
    excludedCanceledOrPaused: excludedCanceled,
    excludedPartnerBilled: excludedPartner,
    eligibleDirectBilled: eligible,
    flaggedCount: flagged.length,
    healthyCount: eligible - flagged.length,
    partnerNamesSample: Array.from(partnerNames).sort().slice(0, 3),
    currency,
    country,
  };

  return { audit, flagged };
}

function computeLiveImpactSummary(
  flagged: FlaggedAccount[],
  decisions: Record<string, AccountDecision>,
  currency: string,
) {
  let approved = 0;
  let zero = 0;
  let protectedRev = 0;
  let billing = 0;
  let spend = 0;

  for (const row of flagged) {
    const decision = decisions[row.accountId];
    if (!decision) continue;
    approved += 1;
    if (decision.couponCost === 0) zero += 1;
    protectedRev += decision.retainedMonthlyRevenue;
    billing += row.monthlyPrice;
    spend += decision.couponCost;
  }

  const blanket = roundTo(billing * 0.15, 2);
  const roundedSpend = roundTo(spend, 2);

  return {
    approvedSaves: approved,
    zeroCouponSavesCount: zero,
    zeroCouponSavesPct: approved ? roundTo((zero / approved) * 100, 1) : 0,
    monthlyRevenueProtected: roundTo(protectedRev, 2),
    approvedMonthlyBilling: roundTo(billing, 2),
    discountSpend: roundedSpend,
    blanket15OnApproved: blanket,
    couponSpendSavedVsBlanket: roundTo(Math.max(0, blanket - roundedSpend), 2),
    currency,
  };
}

function computeCohortChartStats(flagged: FlaggedAccount[], currency: string) {
  const drivers: Array<[string, number]> = [
    ['Billing Failure', 1],
    ['Engagement Drop', 4],
    ['Price / Tier Pressure', 3],
    ['Seasonal / Early Drop', 2],
  ];
  const counts = new Map<string, { count: number; cost: number }>();
  for (const [d] of drivers) {
    counts.set(d, { count: 0, cost: 0 });
  }

  let blanketRaw = 0;
  let keepRaw = 0;
  for (const row of flagged) {
    blanketRaw += row.monthlyPrice * 0.15;
    keepRaw += row.couponCost;
    const entry = counts.get(row.exitDriver);
    if (entry) {
      entry.count += 1;
      entry.cost += row.couponCost;
    }
  }

  const blanket = roundTo(blanketRaw, 2);
  const keep = roundTo(keepRaw, 2);
  const savings = roundTo(Math.max(0, blanket - keep), 2);
  const breakdown = drivers
    .map(([driver, order]) => {
      const entry = counts.get(driver)!;
      return {
        driver,
        ruleOrder: order,
        count: entry.count,
        pct: flagged.length ? roundTo((entry.count / flagged.length) * 100, 1) : 0,
        totalCouponCost: roundTo(entry.cost, 2),
      };
    })
    .sort((a, b) => b.count - a.count || a.ruleOrder - b.ruleOrder);

  return {
    driverBreakdown: breakdown,
    blanket15MonthlyCost: blanket,
    keepLoopMonthlyCost: keep,
    monthlyCouponSavings: savings,
    couponSavingsPct: blanket ? roundTo((savings / blanket) * 100, 1) : 0,
    currency,
  };
}

function buildCustomerModalPayload(account: FlaggedAccount, actionCode: string) {
  const r = account.record;
  const current = `${r.subscriptionPlan} (${formatMoney(r.monthlyPrice, r.currency)}/mo)`;
  const nextBill = r.nextBillingDate ? `Next billing date: ${r.nextBillingDate}.` : 'Billing resumes only when you confirm.';
  const channel = r.recoveryPhoneAdded === 'Yes' ? 'WhatsApp / SMS + In-App Banner' : 'Email + In-App Banner';
  const title = r.lastTitleWatched;
  const price = r.monthlyPrice;
  const sym = CURRENCY_SYMBOLS[r.currency] ?? '';

  if (actionCode === 'UPI_AUTOPAY_RETRY') {
    return {
      actionCode,
      headline: 'Fix your payment in one tap with UPI AutoPay',
      body: `Your last payment via ${r.paymentAppOrCardType} was declined by your bank. Retry with UPI AutoPay to keep watching ${title} — no discount needed and zero extra fee.`,
      primaryCta: 'Retry with UPI AutoPay',
      secondaryCta: 'Continue to Cancel',
      nextBillingTerms: `Keeps your ${current} active with a 24-hour pre-debit reminder.`,
      channelHint: channel,
      offerPriceLabel: `${formatMoney(0, r.currency)} Discount · Same Plan Rate`,
      currentPlanLabel: current,
      lastTitleWatched: title,
    };
  }
  if (actionCode === 'WATCHLIST_PAUSE_30D') {
    return {
      actionCode,
      headline: `Finished watching ${title}? Pause for 30 days`,
      body: 'Take a 30-day break instead of canceling. Your profiles, watchlist and recommendations stay saved.',
      primaryCta: 'Pause for 30 Days',
      secondaryCta: 'Continue to Cancel',
      nextBillingTerms: `No charge during the pause. Billing resumes at ${formatMoney(price, r.currency)}/mo; cancel anytime.`,
      channelHint: channel,
      offerPriceLabel: `${formatMoney(0, r.currency)} Pause · Watchlist Saved`,
      currentPlanLabel: current,
      lastTitleWatched: title,
    };
  }
  if (actionCode === 'SWITCH_BASIC_199' || actionCode === 'SWITCH_MOBILE_149' || actionCode === 'LOWER_TIER_STEP_DOWN') {
    const { retainedMonthlyRevenue: newPrice } = computeActionEconomics(actionCode, price);
    const label = ACTION_LABELS[actionCode];
    return {
      actionCode,
      headline: `Keep watching on a lower tier for ${formatMoney(newPrice, r.currency)}/mo`,
      body: `Switch from ${current} to a cheaper plan and save ${formatMoney(Math.max(0, price - newPrice), r.currency)} every cycle — no coupon spend.`,
      primaryCta: label,
      secondaryCta: 'Continue to Cancel',
      nextBillingTerms: `New rate starts on ${r.nextBillingDate || 'your next billing date'}. Cancel anytime in one click.`,
      channelHint: channel,
      offerPriceLabel: `${formatMoney(newPrice, r.currency)}/mo · ${formatMoney(0, r.currency)} Coupon Spend`,
      currentPlanLabel: current,
      lastTitleWatched: title,
    };
  }
  if (actionCode === 'TARGETED_15_OFF') {
    const pct = account.discountPct || 15;
    const credit = (price * pct) / 100;
    return {
      actionCode,
      headline: `Stay for ${pct}% off your next billing cycle`,
      body: `Enjoy a one-cycle ${pct}% retention credit (${formatMoney(price - credit, r.currency)} next month instead of ${formatMoney(price, r.currency)}) — priority ${account.discountPriority}/100.`,
      primaryCta: `Apply ${pct}% Off (1 Cycle)`,
      secondaryCta: 'Continue to Cancel',
      nextBillingTerms: `${nextBill} Standard rate resumes after one discounted cycle.`,
      channelHint: channel,
      offerPriceLabel: `${pct}% Off Next Cycle (${formatMoney(credit, r.currency)} credit)`,
      currentPlanLabel: current,
      lastTitleWatched: title,
    };
  }
  return {
    actionCode: 'NO_CASH_OFFER',
    headline: `Keep watching ${title} — no offer needed`,
    body: "Your account looks stable right now. We'll only reach out if your viewing changes.",
    primaryCta: 'Continue Watching',
    secondaryCta: 'Continue to Cancel',
    nextBillingTerms: nextBill,
    channelHint: channel,
    offerPriceLabel: `${sym}0 Discount · Standard Rate`,
    currentPlanLabel: current,
    lastTitleWatched: title,
  };
}

function niceCeiling(value: number, step: number): number {
  if (value <= 0) return step;
  return Math.ceil(Math.trunc(value) / step) * step;
}

function dropRatioOf(rec: SubscriberRecord): number {
  const prev = Math.max(rec.watchMinutesPrevious30Days, 0);
  const curr = Math.max(rec.watchMinutesLast30Days, 0);
  return prev > 0 ? (prev - curr) / prev : 0;
}

function buildDashboardPayload(
  allRecords: SubscriberRecord[],
  countryCurrencyKey: string,
  regionFilter = 'cohort',
  sortMode = 'percent_desc',
) {
  let [country, currencyRaw] = countryCurrencyKey.split('|');
  let currency = currencyRaw || 'INR';
  let activeKey = `${country}|${currency}`;

  let countryRecords = allRecords.filter((r) => r.country === country && r.currency === currency);
  if (countryRecords.length === 0) {
    countryRecords = [...allRecords];
    if (countryRecords.length > 0) {
      country = countryRecords[0].country;
      currency = countryRecords[0].currency;
      activeKey = `${country}|${currency}`;
    }
  }

  const { audit, flagged } = evaluateCohort(allRecords, activeKey);
  const charts = computeCohortChartStats(flagged, currency);
  const reference = computeReferenceDate(countryRecords);

  const totalAccounts = countryRecords.length;
  const canceledPaused = audit.excludedCanceledOrPaused;
  const eligible = audit.eligibleDirectBilled;
  const flaggedCount = audit.flaggedCount;
  const avgPrice = countryRecords.reduce((s, r) => s + r.monthlyPrice, 0) / Math.max(totalAccounts, 1);

  const canceledPct = roundTo((canceledPaused / Math.max(totalAccounts, 1)) * 100, 1);
  const flaggedPct = roundTo((flaggedCount / Math.max(eligible, 1)) * 100, 1);
  const monthlyRiskRev = flagged.reduce((s, f) => s + f.monthlyPrice, 0);
  const yearlyRiskRev = monthlyRiskRev * 12;
  const zeroCouponCount = flagged.filter((f) => f.couponCost === 0).length;
  const keptMonthlyRev = flagged.reduce((s, f) => s + f.retainedMonthlyRevenue, 0);
  const keptYearlyNet = Math.max(0, (keptMonthlyRev - charts.keepLoopMonthlyCost) * 12);
  const annualCouponSavings = charts.monthlyCouponSavings * 12;

  const kpis = {
    paidSubscribers: totalAccounts.toLocaleString('en-US'),
    paidSubscribersFoot: `${eligible.toLocaleString('en-US')} direct-billed · ${formatMoney(avgPrice, currency)}/mo avg`,
    paidSubscribersSource: `${country} (${currency})`,
    cancelRate: `${canceledPct.toFixed(1)}%`,
    cancelRateDelta: `(${flaggedPct.toFixed(1)}% at-risk flagged)`,
    cancelRateFoot: `${canceledPaused.toLocaleString('en-US')} canceled/paused · ${flaggedCount.toLocaleString('en-US')} flagged`,
    cancelRateSource: 'Cohort Telemetry',
    revenueAtRisk: formatMoney(yearlyRiskRev, currency),
    revenueAtRiskFoot: `${formatMoney(monthlyRiskRev, currency)}/mo across ${flaggedCount.toLocaleString('en-US')} flagged`,
    revenueAtRiskSource: 'Annual Exposure',
    profitGain: `+${formatMoney(keptYearlyNet, currency)}`,
    profitGainFoot: `${zeroCouponCount.toLocaleString('en-US')} zero-coupon saves · ${charts.couponSavingsPct.toFixed(1)}% promo saved`,
    profitGainSource: 'KeepLoop Savings',
  };

  const flaggedIds = new Set(flagged.map((f) => f.accountId));
  const ordered = [...countryRecords].sort((a, b) => (a.accountCreatedDate || '2020-01-01').localeCompare(b.accountCreatedDate || '2020-01-01'));
  const n = ordered.length;
  const cuts = [Math.max(1, Math.round(n * 0.4)), Math.max(1, Math.round(n * 0.72)), n];
  const cutLabels = ['Early Base', 'Mid Cohort', 'Current Base'];

  const chartPoints: Array<{
    label: string;
    usersCount: number;
    usersLabel: string;
    ratePct: number;
    rateLabel: string;
    isTarget: boolean;
    isPeak: boolean;
  }> = [];

  let peakIdx = 0;
  let peakRate = -1;

  cuts.forEach((endIdx, idx) => {
    const label = cutLabels[idx];
    const sliceRows = ordered.slice(0, endIdx);
    const exitsOrRisk = sliceRows.filter(
      (r) => r.accountStatus === 'Canceled' || r.accountStatus === 'Paused' || flaggedIds.has(r.accountId),
    ).length;
    const rate = roundTo((exitsOrRisk / Math.max(sliceRows.length, 1)) * 100, 1);
    if (rate > peakRate) {
      peakRate = rate;
      peakIdx = idx;
    }
    const lastRec = sliceRows[sliceRows.length - 1];
    const dateHint = lastRec?.accountCreatedDate ? lastRec.accountCreatedDate.slice(0, 7) : label;
    chartPoints.push({
      label: idx < 2 ? `${label} (${dateHint})` : `Current (${country})`,
      usersCount: sliceRows.length,
      usersLabel: `${sliceRows.length.toLocaleString('en-US')} accts`,
      ratePct: rate,
      rateLabel: `${rate.toFixed(1)}% (${exitsOrRisk.toLocaleString('en-US')})`,
      isTarget: false,
      isPeak: false,
    });
  });

  if (chartPoints.length > 0) {
    chartPoints[peakIdx].isPeak = true;
    const currentRate = chartPoints[chartPoints.length - 1].ratePct;
    const zeroRatio = zeroCouponCount / Math.max(flaggedCount, 1);
    const projectedRate = roundTo(Math.max(0.5, currentRate * (1 - Math.min(0.55, zeroRatio * 0.45))), 1);
    const dropPts = roundTo(Math.max(0.1, currentRate - projectedRate), 1);
    chartPoints.push({
      label: 'KeepLoop Target',
      usersCount: totalAccounts,
      usersLabel: `${totalAccounts.toLocaleString('en-US')} kept`,
      ratePct: projectedRate,
      rateLabel: `${projectedRate.toFixed(1)}% (-${dropPts.toFixed(1)}%)`,
      isTarget: true,
      isPeak: false,
    });
  }

  const maxUsersRaw = Math.max(...chartPoints.map((p) => p.usersCount), 100);
  const userStep = maxUsersRaw > 1000 ? 500 : maxUsersRaw > 200 ? 100 : 25;
  const yMaxUsers = niceCeiling(maxUsersRaw * 1.15, userStep);
  const maxRateRaw = Math.max(...chartPoints.map((p) => p.ratePct), 5);
  const yMaxPct = Math.max(4.0, (Math.floor(maxRateRaw / 2) + 2) * 2);

  const distinctPlans = Array.from(new Set(countryRecords.map((r) => r.subscriptionPlan).filter(Boolean))).sort();
  const regionOptions = [
    { value: 'cohort', label: `${country} All Plans (${formatMoney(avgPrice, currency)} avg)` },
    ...distinctPlans.map((plan) => {
      const planRows = countryRecords.filter((r) => r.subscriptionPlan === plan);
      const planAvg = planRows.reduce((s, r) => s + r.monthlyPrice, 0) / Math.max(1, planRows.length);
      return {
        value: `plan:${plan}`,
        label: `${country} · ${plan} (${formatMoney(planAvg, currency)}/mo)`,
      };
    }),
  ];
  if (allRecords.length > countryRecords.length) {
    regionOptions.push({
      value: 'all-markets',
      label: `All APAC Markets (${allRecords.length.toLocaleString('en-US')} total rows)`,
    });
  }

  let groupSource: SubscriberRecord[];
  let scopeRegionLabel: string;
  if (regionFilter === 'all-markets') {
    groupSource = [...allRecords];
    scopeRegionLabel = 'All APAC Markets';
  } else if (regionFilter.startsWith('plan:')) {
    const planName = regionFilter.slice('plan:'.length);
    const matched = countryRecords.filter((r) => r.subscriptionPlan === planName);
    groupSource = matched.length > 0 ? matched : countryRecords;
    scopeRegionLabel = `${country} · ${planName}`;
  } else {
    groupSource = countryRecords;
    scopeRegionLabel = country;
  }

  let armStrip: Array<{ label: string; price: string }>;
  if (regionFilter === 'all-markets') {
    const byCountry = new Map<string, SubscriberRecord[]>();
    for (const r of allRecords) {
      const list = byCountry.get(r.country);
      if (list) list.push(r);
      else byCountry.set(r.country, [r]);
    }
    armStrip = Array.from(byCountry.entries())
      .sort((a, b) => b[1].length - a[1].length)
      .slice(0, 4)
      .map(([cName, rows]) => ({
        label: cName,
        price: `${formatMoney(rows.reduce((s, x) => s + x.monthlyPrice, 0) / Math.max(1, rows.length), rows[0].currency)}/mo`,
      }));
  } else {
    const byPlan = new Map<string, SubscriberRecord[]>();
    for (const r of countryRecords) {
      const list = byPlan.get(r.subscriptionPlan);
      if (list) list.push(r);
      else byPlan.set(r.subscriptionPlan, [r]);
    }
    armStrip = Array.from(byPlan.entries())
      .sort((a, b) => {
        const avgA = a[1].reduce((s, x) => s + x.monthlyPrice, 0) / a[1].length;
        const avgB = b[1].reduce((s, x) => s + x.monthlyPrice, 0) / b[1].length;
        return avgA - avgB;
      })
      .slice(0, 4)
      .map(([pName, rows]) => ({
        label: `${pName} Plan`,
        price: `${formatMoney(rows.reduce((s, x) => s + x.monthlyPrice, 0) / Math.max(1, rows.length), currency)}/mo`,
      }));
  }

  const denom = Math.max(1, groupSource.length);
  const highestPrice = groupSource.reduce((m, r) => Math.max(m, r.monthlyPrice), avgPrice);
  const lowestPrice = groupSource.length > 0 ? groupSource.reduce((m, r) => Math.min(m, r.monthlyPrice), Number.POSITIVE_INFINITY) : avgPrice;

  const billingRows = groupSource.filter((r) => r.lastPaymentStatus === 'Failed' || r.accountStatus === 'On Hold');
  const seasonalRows = groupSource.filter(
    (r) => monthsBetween(r.accountCreatedDate, reference) <= 3.0 && (dropRatioOf(r) >= 0.35 || r.titlesWatchedLast30Days <= 3),
  );
  const primaryPriceRows = groupSource.filter(
    (r) => (r.subscriptionPlan === 'Standard' || r.subscriptionPlan === 'Premium') && dropRatioOf(r) >= 0.25,
  );
  const priceRows =
    primaryPriceRows.length > 0
      ? primaryPriceRows
      : groupSource.filter((r) => r.monthlyPrice >= avgPrice && dropRatioOf(r) >= 0.2);
  const discoveryRows = groupSource.filter(
    (r) => dropRatioOf(r) >= 0.45 && monthsBetween(r.accountCreatedDate, reference) > 3.0,
  );
  const repeatRows = groupSource.filter((r) => r.previousCancellations >= 1);

  const stepDownTarget =
    currency === 'INR' && regionFilter !== 'all-markets'
      ? `${formatMoney(199, 'INR')} Basic / ${formatMoney(149, 'INR')} Mobile`
      : `Lower-Tier Plan (${formatMoney(lowestPrice, currency)}/mo)`;

  const segmentSpecs = [
    {
      id: 'price-sensitive',
      topic: 'Price-Sensitive / Higher-Tier Drops',
      rows: priceRows,
      barClass: 'bar-red',
      regionRank: 1,
      gate1: 'Clear',
      gate2: 'Clear',
      blocked: null as 'gate1' | 'gate2' | null,
      badgeClass: 'badge-yes',
      costLabel: `${formatMoney(0, currency)} Discount Cost`,
      actionTitle: `Step Down to ${stepDownTarget}`,
      actionDesc: `${priceRows.length.toLocaleString('en-US')} accounts on higher-priced plans cut watch time >=25%. Offering a free tier step-down protects recurring revenue at zero coupon cost.`,
      simulateResult: `Matched ${priceRows.length.toLocaleString('en-US')} price-sensitive accounts to ${stepDownTarget} with zero cash discount.`,
      honestTerms: `What the User Sees: "Switch to our ${stepDownTarget} plan starting next billing cycle. Your watchlist stays saved."`,
      fallbackScore: [13, 25, 20, 21] as const,
    },
    {
      id: 'billing-failure',
      topic: 'Billing / Payment Failure (Not True Churn)',
      rows: billingRows,
      barClass: 'bar-amber',
      regionRank: 2,
      gate1: 'Payment Failed — Fix Only',
      gate2: 'Clear',
      blocked: 'gate1' as 'gate1' | 'gate2' | null,
      badgeClass: 'badge-gate',
      costLabel: `${formatMoney(0, currency)} Discount Cost`,
      actionTitle: 'Auto-Retry & 1-Tap UPI / Card Refresh',
      actionDesc: `${billingRows.length.toLocaleString('en-US')} accounts failed renewal or are On Hold. Exclude cash promos and trigger automated payment recovery.`,
      simulateResult: `Promo discount blocked across ${billingRows.length.toLocaleString('en-US')} payment-risk rows. Triggered retry + 1-tap refresh link.`,
      honestTerms: 'What the User Sees: "Your last renewal could not go through. Update payment in 1 tap to keep watching—no extra fee."',
      fallbackScore: [0, 26, 11, 14] as const,
    },
    {
      id: 'slow-discovery',
      topic: 'Slow Discovery / Low Watch Time Users',
      rows: discoveryRows,
      barClass: 'bar-blue',
      regionRank: 3,
      gate1: 'Clear',
      gate2: 'Clear',
      blocked: null as 'gate1' | 'gate2' | null,
      badgeClass: 'badge-nudge',
      costLabel: `${formatMoney(0, currency)} Non-Cash Nudge`,
      actionTitle: 'Surface Personalized Titles & ML-Sized Credit Only If Eligible',
      actionDesc: `${discoveryRows.length.toLocaleString('en-US')} tenured accounts dropped watch minutes >=45%. Route low-persuadability accounts to content nudges first.`,
      simulateResult: `Targeted personalized release rows for ${discoveryRows.length.toLocaleString('en-US')} accounts; ML persuadability gate prevents wasted blanket coupons.`,
      honestTerms: 'What the User Sees: "New titles matching your top watched genre arrived this week—jump back in with 1 click."',
      fallbackScore: [8, 22, 13, 12] as const,
    },
    {
      id: 'seasonal-user',
      topic: 'Seasonal / Early 1–3 Month Drop',
      rows: seasonalRows,
      barClass: 'bar-purple',
      regionRank: 4,
      gate1: 'Clear',
      gate2: 'Short Tenure — Pause Only',
      blocked: 'gate2' as 'gate1' | 'gate2' | null,
      badgeClass: 'badge-pause',
      costLabel: `${formatMoney(0, currency)} Discount Cost`,
      actionTitle: 'Offer 30-Day Watchlist Pause (No Coupon)',
      actionDesc: `${seasonalRows.length.toLocaleString('en-US')} accounts in their first 3 months finished a show or dropped watch time >=35%. Protect margin with a clean pause.`,
      simulateResult: `Discount blocked on ${seasonalRows.length.toLocaleString('en-US')} short-tenure accounts; offered 30-day pause with My List saved.`,
      honestTerms: 'What the User Sees: "Taking a break? Pause for 30 days—your profiles and watchlist stay intact until you return."',
      fallbackScore: [10, 20, 14, 17] as const,
    },
    {
      id: 'repeat-cancel',
      topic: 'Repeat Cancelers / Promo Guardrail',
      rows: repeatRows,
      barClass: 'bar-green',
      regionRank: 5,
      gate1: 'Clear',
      gate2: 'Prior Cancels — Guardrail',
      blocked: 'gate2' as 'gate1' | 'gate2' | null,
      badgeClass: 'badge-pause',
      costLabel: `${formatMoney(0, currency)} Discount Cost`,
      actionTitle: 'Block Promo Coupons & Route to Standard Plan / Pause',
      actionDesc: `${repeatRows.length.toLocaleString('en-US')} accounts have prior cancellations. KeepLoop Gate 2 blocks discount abuse automatically.`,
      simulateResult: `Zero coupons issued to ${repeatRows.length.toLocaleString('en-US')} repeat-canceler accounts, saving promo budget for genuine saves.`,
      honestTerms: 'What the User Sees: "Pause anytime or keep your current plan—your saved history stays ready whenever you come back."',
      fallbackScore: [11, 18, 15, 16] as const,
    },
  ];

  const userGroups = segmentSpecs.map((spec) => {
    const rows = spec.rows;
    const cnt = rows.length;
    const sharePct = roundTo((cnt / denom) * 100, 1);
    const canceledInSeg = rows.filter((r) => r.accountStatus === 'Canceled' || r.accountStatus === 'Paused').length;
    const avgSegWatchDrop = cnt ? (rows.reduce((s, r) => s + dropRatioOf(r), 0) / cnt) * 100 : 0;
    const avgSegPrice = cnt ? rows.reduce((s, r) => s + r.monthlyPrice, 0) / cnt : avgPrice;
    const avgSegDaysWatch = cnt ? rows.reduce((s, r) => s + daysBetween(r.lastWatchDate, reference), 0) / cnt : 0;

    let intentP: number;
    let engageP: number;
    let compP: number;
    let priceP: number;
    if (cnt > 0) {
      intentP =
        spec.blocked === 'gate1'
          ? 0
          : Math.min(15, Math.max(5, Math.round(6 + (canceledInSeg / cnt) * 40 + sharePct / 20)));
      engageP = Math.min(35, Math.max(10, Math.round((avgSegWatchDrop / 100) * 28 + Math.min(7, avgSegDaysWatch / 4))));
      const nonSmartTvShare = rows.filter((r) => r.usesSmartTv === 'No').length / cnt;
      compP = Math.min(25, Math.max(8, Math.round(10 + nonSmartTvShare * 15)));
      const priceRatio = highestPrice > 0 ? avgSegPrice / highestPrice : 0.5;
      priceP = Math.min(25, Math.max(8, Math.round(priceRatio * 25)));
    } else {
      [intentP, engageP, compP, priceP] = spec.fallbackScore;
    }

    const score = intentP + engageP + compP + priceP;
    const badgeLabel =
      spec.blocked === 'gate1'
        ? `Fix Payment · ${score}`
        : spec.blocked === 'gate2'
          ? `Pause Only · ${score}`
          : score >= 65
            ? `Yes · ${score} / 100`
            : `40–64 · Nudge (${score})`;

    const topCountry = rows[0]?.country ?? country;
    const topPlan = rows[0]?.subscriptionPlan ?? 'Standard';
    const segCur = regionFilter === 'all-markets' && rows[0] ? rows[0].currency : currency;

    return {
      id: spec.id,
      topic: spec.topic,
      pctLabel: `${sharePct.toFixed(1)}% (${cnt.toLocaleString('en-US')} accts)`,
      pctValue: cnt > 0 ? Math.max(4, Math.min(100, Math.round(sharePct * 2.5))) : 0,
      rawPct: sharePct,
      count: cnt,
      barClass: spec.barClass,
      region: regionFilter === 'all-markets' ? topCountry : scopeRegionLabel,
      regionRank: spec.regionRank,
      priceText: `${formatMoney(avgSegPrice, segCur)}/mo`,
      summary: `${cnt.toLocaleString('en-US')} accounts (${sharePct.toFixed(1)}% of ${scopeRegionLabel}) · ${canceledInSeg.toLocaleString('en-US')} canceled · avg drop ${Math.round(avgSegWatchDrop)}% · ${topPlan} avg ${formatMoney(avgSegPrice, segCur)}/mo`,
      gate1: spec.gate1,
      gate2: spec.gate2,
      blocked: spec.blocked,
      pillars: { intent: intentP, engage: engageP, comp: compP, price: priceP },
      score,
      badgeLabel,
      badgeClass: spec.badgeClass,
      costLabel: spec.costLabel,
      actionTitle: spec.actionTitle,
      actionDesc: spec.actionDesc,
      simulateResult: spec.simulateResult,
      honestTerms: spec.honestTerms,
    };
  });

  if (sortMode === 'region_asc') {
    userGroups.sort((a, b) => a.regionRank - b.regionRank || b.rawPct - a.rawPct);
  } else if (sortMode === 'score_desc') {
    userGroups.sort((a, b) => b.score - a.score || b.count - a.count);
  } else {
    userGroups.sort((a, b) => b.rawPct - a.rawPct || b.score - a.score);
  }

  const r1 = flagged.filter((f) => f.ruleOrder === 1);
  const r2 = flagged.filter((f) => f.ruleOrder === 2);
  const r3 = flagged.filter((f) => f.ruleOrder === 3);
  const r4 = flagged.filter((f) => f.ruleOrder === 4);

  const r3Rev = r3.reduce((s, f) => s + f.retainedMonthlyRevenue, 0);
  const r1Rev = r1.reduce((s, f) => s + f.retainedMonthlyRevenue, 0);
  const r1Blanket = r1.reduce((s, f) => s + f.monthlyPrice * 0.15, 0);
  const r2r4Zero = [...r2, ...r4].filter((f) => f.couponCost === 0);
  const r2r4Rev = r2r4Zero.reduce((s, f) => s + f.retainedMonthlyRevenue, 0);
  const r4CreditRows = r4.filter((f) => f.couponCost > 0);
  const r4CreditCost = r4CreditRows.reduce((s, f) => s + f.couponCost, 0);

  const top3Predictions = {
    ad_tier: {
      key: 'ad_tier' as const,
      badge: 'Top Recommendation #1',
      badgeClass: 'badge-yes',
      cardTitle: `Step Price-Pressured Accounts Down (${stepDownTarget})`,
      cardDesc: `Route ${r3.length.toLocaleString('en-US')} Standard/Premium accounts with >=30% watch drop to lower monthly tiers instead of losing them.`,
      cardMetric: `Cohort Matches: ${r3.length.toLocaleString('en-US')} accounts`,
      chip: `Option 1 Selected · ${r3.length.toLocaleString('en-US')} Accounts`,
      title: `Step ${r3.length.toLocaleString('en-US')} Price-Pressured Accounts to ${stepDownTarget}`,
      cost: `Discount Cost: ${formatMoney(0, currency)}`,
      retention: `${formatMoney(r3Rev, currency)}/mo kept`,
      retentionSub: `Across ${r3.length.toLocaleString('en-US')} Rule 3 price-sensitive subscribers in ${country}`,
      churn: `${roundTo((r3.length / Math.max(1, flaggedCount)) * 100, 1)}% of flagged queue`,
      churnSub: `Annualized retention value: ${formatMoney(r3Rev * 12, currency)}/yr`,
      profit: `+${formatMoney(r3Rev * 12, currency)}/yr saved`,
      profitSub: 'Zero promo coupon spend — lowers monthly tier cleanly',
      note: `In ${country}, ${r3.length.toLocaleString('en-US')} flagged accounts are on higher tiers with declining watch hours. Stepping them down retains recurring billing at ${formatMoney(0, currency)} coupon spend.`,
    },
    card_retry: {
      key: 'card_retry' as const,
      badge: 'Top Recommendation #2',
      badgeClass: 'badge-gate',
      cardTitle: `Auto-Retry Failed Payments (${r1.length.toLocaleString('en-US')} Accounts)`,
      cardDesc: 'Block discount offers on billing failures and trigger automated retries + 1-tap payment refresh.',
      cardMetric: `Cohort Matches: ${r1.length.toLocaleString('en-US')} accounts`,
      chip: `Option 2 Selected · ${r1.length.toLocaleString('en-US')} Accounts`,
      title: `Automated Payment Recovery Across ${r1.length.toLocaleString('en-US')} Billing-Risk Accounts`,
      cost: `Discount Cost: ${formatMoney(0, currency)}`,
      retention: `${formatMoney(r1Rev, currency)}/mo protected`,
      retentionSub: `Fixes failed/paused renewals across ${r1.length.toLocaleString('en-US')} Rule 1 accounts`,
      churn: `${roundTo((r1.length / Math.max(1, flaggedCount)) * 100, 1)}% of flagged queue`,
      churnSub: `Annualized revenue recovered: ${formatMoney(r1Rev * 12, currency)}/yr`,
      profit: `${formatMoney(r1Blanket, currency)}/mo coupon saved`,
      profitSub: 'Zero promos wasted on involuntary payment failures',
      note: `Gate 1 isolates ${r1.length.toLocaleString('en-US')} accounts with failed renewals or On Hold status in ${country}. Recovering the payment instrument preserves full plan ARPU with zero margin dilution.`,
    },
    pause_flow: {
      key: 'pause_flow' as const,
      badge: 'Top Recommendation #3',
      badgeClass: 'badge-pause',
      cardTitle: `30-Day Pause & Non-Cash Nudges (${r2r4Zero.length.toLocaleString('en-US')} Accounts)`,
      cardDesc: 'Preserve profiles & watchlists for short-tenure drops while sizing cash credits strictly to ML persuadables.',
      cardMetric: `Cohort Matches: ${r2r4Zero.length.toLocaleString('en-US')} zero-coupon + ${r4CreditRows.length.toLocaleString('en-US')} ML credits`,
      chip: `Option 3 Selected · ${(r2.length + r4.length).toLocaleString('en-US')} Accounts`,
      title: `Pause & Personalized Nudges (${r2r4Zero.length.toLocaleString('en-US')} Zero-Coupon Saves)`,
      cost: `ML Credit Spend: ${formatMoney(r4CreditCost, currency)}/mo`,
      retention: `${formatMoney(r2r4Rev, currency)}/mo zero-coupon`,
      retentionSub: `${r2.length.toLocaleString('en-US')} short-tenure pauses + ${r4CreditRows.length.toLocaleString('en-US')} ML-sized offers`,
      churn: `${roundTo(((r2.length + r4.length) / Math.max(1, flaggedCount)) * 100, 1)}% of flagged queue`,
      churnSub: `Saves ${formatMoney(annualCouponSavings, currency)}/yr vs. blanket 15% promos`,
      profit: `+${formatMoney(annualCouponSavings, currency)}/yr saved`,
      profitSub: `${charts.couponSavingsPct.toFixed(1)}% lower coupon spend than blanket 15% discounting`,
      note: `Instead of spending ${formatMoney(charts.blanket15MonthlyCost, currency)}/mo on blanket 15% discounts across all ${flaggedCount.toLocaleString('en-US')} flagged accounts, KeepLoop spends only ${formatMoney(charts.keepLoopMonthlyCost, currency)}/mo.`,
    },
  };

  const comparisonRows = [
    {
      measure: 'Active Cohort & Eligible Base',
      baseline: `${totalAccounts.toLocaleString('en-US')} total accounts in ${country} (${canceledPaused.toLocaleString('en-US')} canceled/paused)`,
      target: `${eligible.toLocaleString('en-US')} eligible direct-billed · ${flaggedCount.toLocaleString('en-US')} prioritized for action`,
    },
    {
      measure: 'Monthly & Annual Revenue at Risk',
      baseline: `${formatMoney(monthlyRiskRev, currency)}/mo (${formatMoney(yearlyRiskRev, currency)}/yr across flagged)`,
      target: `${formatMoney(keptMonthlyRev, currency)}/mo retained via KeepLoop playbooks`,
    },
    {
      measure: 'Coupon Spend (Blanket 15% vs. KeepLoop)',
      baseline: `${formatMoney(charts.blanket15MonthlyCost, currency)}/mo (${formatMoney(charts.blanket15MonthlyCost * 12, currency)}/yr) blanket 15%`,
      target: `${formatMoney(charts.keepLoopMonthlyCost, currency)}/mo (${charts.couponSavingsPct.toFixed(1)}% saved = ${formatMoney(annualCouponSavings, currency)}/yr)`,
    },
    {
      measure: 'Zero-Coupon Intervention Share',
      baseline: '0% zero-coupon when sending flat 15% retention offers',
      target: `${zeroCouponCount.toLocaleString('en-US')} of ${flaggedCount.toLocaleString('en-US')} saves (${roundTo((zeroCouponCount / Math.max(1, flaggedCount)) * 100, 1)}%) at ${formatMoney(0, currency)} discount`,
    },
    {
      measure: 'Billing Failures & Repeat Cancel Guardrails',
      baseline: `${r1.length.toLocaleString('en-US')} billing-risk rows · ${r2.length.toLocaleString('en-US')} short-tenure drops`,
      target: '100% routed to payment retry or 30-day pause before any cash offer',
    },
  ];

  return {
    country,
    currency: currency as CurrencyCode,
    countryCurrencyKey: activeKey,
    audit,
    kpis,
    chart: {
      title: `Cohort Cancel / At-Risk Rate vs. Active Users (${country})`,
      subtitle: `Computed across ${totalAccounts.toLocaleString('en-US')} ${country} accounts — ${canceledPaused.toLocaleString('en-US')} canceled/paused and ${flaggedCount.toLocaleString('en-US')} flagged direct-billed (${formatMoney(avgPrice, currency)}/mo avg)`,
      yMaxUsers,
      yMaxPct,
      points: chartPoints,
    },
    regionOptions,
    armStrip,
    userGroups,
    top3Predictions,
    comparisonRows,
  };
}

function resolveDataset(uploadToken?: string | null): SubscriberRecord[] {
  if (uploadToken && uploadedDatasets.has(uploadToken)) {
    return uploadedDatasets.get(uploadToken)!;
  }
  return getServerRecords();
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '25mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'customer-churn-analytics-api', version: '1.0.0' });
  });

  app.get('/api/keeploop/cohorts', (_req, res) => {
    try {
      const records = getServerRecords();
      const options = extractCountryCurrencyOptions(records);
      res.json({
        options,
        default: defaultCountryCurrency(options),
        source: 'netflix_asia_raw_verified_synthetic.csv',
        rows: records.length,
      });
    } catch (err) {
      res.status(500).json({ detail: err instanceof Error ? err.message : 'Failed to load cohorts' });
    }
  });

  app.post('/api/keeploop/evaluate', (req, res) => {
    const body = req.body ?? {};
    const key = typeof body.countryCurrencyKey === 'string' ? body.countryCurrencyKey : 'India|INR';
    const records = resolveDataset(body.uploadToken);
    const { audit, flagged } = evaluateCohort(records, key);
    res.json({ audit, flagged });
  });

  app.post('/api/keeploop/dashboard', (req, res) => {
    const body = req.body ?? {};
    const key = typeof body.countryCurrencyKey === 'string' ? body.countryCurrencyKey : 'India|INR';
    const regionFilter = typeof body.regionFilter === 'string' ? body.regionFilter : 'cohort';
    const sortMode = typeof body.sortMode === 'string' ? body.sortMode : 'percent_desc';
    const records = resolveDataset(body.uploadToken);
    res.json(buildDashboardPayload(records, key, regionFilter, sortMode));
  });

  app.post('/api/keeploop/impact', (req, res) => {
    const body = req.body ?? {};
    const flagged = Array.isArray(body.flagged) ? (body.flagged as FlaggedAccount[]) : [];
    const decisions =
      body.decisions && typeof body.decisions === 'object'
        ? (body.decisions as Record<string, AccountDecision>)
        : {};
    const currency = typeof body.currency === 'string' ? body.currency : 'INR';
    res.json(computeLiveImpactSummary(flagged, decisions, currency));
  });

  app.post('/api/keeploop/charts', (req, res) => {
    const body = req.body ?? {};
    const flagged = Array.isArray(body.flagged) ? (body.flagged as FlaggedAccount[]) : [];
    const currency = typeof body.currency === 'string' ? body.currency : 'INR';
    res.json(computeCohortChartStats(flagged, currency));
  });

  app.post('/api/keeploop/modal', (req, res) => {
    const body = req.body ?? {};
    if (!body.account || typeof body.actionCode !== 'string') {
      res.status(400).json({ detail: 'Missing account or actionCode' });
      return;
    }
    res.json(buildCustomerModalPayload(body.account as FlaggedAccount, body.actionCode));
  });

  app.post('/api/keeploop/economics', (req, res) => {
    const body = req.body ?? {};
    const actionCode = typeof body.actionCode === 'string' ? body.actionCode : 'NO_CASH_OFFER';
    const monthlyPrice = Number(body.monthlyPrice) || 0;
    res.json(computeActionEconomics(actionCode, monthlyPrice));
  });

  app.post('/api/keeploop/upload', (req, res) => {
    const csvText = typeof req.body?.csvText === 'string' ? req.body.csvText : '';
    if (!csvText.trim()) {
      res.status(400).json({ detail: 'CSV payload is empty' });
      return;
    }
    try {
      const records = parseSubscriberCsvText(csvText);
      if (records.length === 0) {
        res.status(400).json({ detail: 'No rows found in CSV' });
        return;
      }
      uploadCounter += 1;
      const token = `upload-${uploadCounter}`;
      uploadedDatasets.set(token, records);
      const options = extractCountryCurrencyOptions(records);
      res.json({
        token,
        rows: records.length,
        options,
        default: defaultCountryCurrency(options),
      });
    } catch (err) {
      res.status(400).json({ detail: `CSV parse failed: ${err instanceof Error ? err.message : String(err)}` });
    }
  });

  app.post('/api/analysis/run', (_req, res) => {
    res.json({
      steps: [
        'Step 1: Filtering out payment failures and repeat cancelers...',
        'Step 2: Calculating 0–100 retention scores across user groups...',
      ],
      message:
        'Analysis complete: scored 5 user groups. Top 3 recommendations and predicted retention rates are ready.',
      groups_analyzed: 5,
      top_recommendations: ['ad_tier', 'card_retry', 'pause_flow'],
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      root: FRONTEND_DIR,
      configFile: path.join(FRONTEND_DIR, 'vite.config.ts'),
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(DIST_DIR));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(DIST_DIR, 'index.html'));
    });
  }

  const port = Number(process.env.PORT || 3000);
  app.listen(port, '0.0.0.0', () => {
    console.log(`KeepLoop server listening on http://0.0.0.0:${port}`);
  });
}

void startServer();
