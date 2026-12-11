import { FX_TO_INR, REQUIRED_CSV_COLUMNS } from './constants';
import type {
  AccountStatus,
  BillingChannel,
  CurrencyCode,
  PaymentStatus,
  SubscriberRecord,
  SubscriptionPlan,
} from './types';

export interface CsvParseResult {
  ok: boolean;
  records: SubscriberRecord[];
  missingColumns: string[];
  error?: string;
}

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

function toNullable(val: string | undefined): string | null {
  if (!val) return null;
  const trimmed = val.trim();
  if (!trimmed || trimmed.toLowerCase() === 'null' || trimmed.toLowerCase() === 'nan' || trimmed === 'None') {
    return null;
  }
  return trimmed;
}

function toInt(val: string | undefined, fallback = 0): number {
  const n = Number.parseInt((val ?? '').trim(), 10);
  return Number.isFinite(n) ? n : fallback;
}

function toFloat(val: string | undefined, fallback = 0): number {
  const n = Number.parseFloat((val ?? '').trim());
  return Number.isFinite(n) ? n : fallback;
}

function toYesNo(val: string | undefined): 'Yes' | 'No' {
  return (val ?? '').trim().toLowerCase() === 'yes' ? 'Yes' : 'No';
}

export function parseSubscriberCsv(csvText: string): CsvParseResult {
  const rows = parseCsvRows(csvText);
  if (rows.length < 2) {
    return {
      ok: false,
      records: [],
      missingColumns: [...REQUIRED_CSV_COLUMNS],
      error: 'CSV file must contain a header row and at least one subscriber row.',
    };
  }

  const header = rows[0].map((h) => h.trim());
  const colIdx = new Map<string, number>();
  header.forEach((h, i) => colIdx.set(h, i));

  const missingColumns = REQUIRED_CSV_COLUMNS.filter((col) => !colIdx.has(col));
  if (missingColumns.length > 0) {
    return {
      ok: false,
      records: [],
      missingColumns,
      error: `CSV schema mismatch: missing ${missingColumns.length} required column(s): ${missingColumns.slice(0, 6).join(', ')}${missingColumns.length > 6 ? '…' : '.'}`,
    };
  }

  const get = (r: string[], col: string): string => {
    const idx = colIdx.get(col);
    return idx === undefined ? '' : (r[idx] ?? '').trim();
  };

  const validStatuses = new Set<AccountStatus>(['Active', 'Canceled', 'On Hold', 'Partner Linked', 'Paused']);
  const validPlans = new Set<SubscriptionPlan>(['Mobile', 'Basic', 'Standard', 'Premium', 'Standard with ads']);
  const validChannels = new Set<BillingChannel>(['Direct Netflix Billing', 'Partner Package']);
  const validPayStatus = new Set<PaymentStatus>(['Paid', 'Included in Partner Bill', 'Failed', 'Recovered on Retry']);

  const records: SubscriberRecord[] = [];

  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    const accountId = get(r, 'Account ID');
    if (!accountId) continue;

    const rawStatus = get(r, 'Account Status') as AccountStatus;
    const rawPlan = get(r, 'Subscription Plan') as SubscriptionPlan;
    const rawChannel = get(r, 'Billing Channel') as BillingChannel;
    const rawPayStatus = get(r, 'Last Payment Status') as PaymentStatus;
    const rawCurrency = get(r, 'Currency').toUpperCase() as CurrencyCode;

    records.push({
      accountId,
      region: get(r, 'Region') || 'Asia-Pacific (APAC)',
      subRegion: get(r, 'Sub-Region') || 'India',
      country: get(r, 'Country') || 'India',
      countryCode: get(r, 'Country Code') || 'IN',
      accountCreatedDate: get(r, 'Account Created Date') || '2025-01-01',
      currentPlanStartDate: get(r, 'Current Plan Start Date') || '2025-01-01',
      accountStatus: validStatuses.has(rawStatus) ? rawStatus : 'Active',
      nextBillingDate: toNullable(get(r, 'Next Billing Date')),
      cancellationRequestDate: toNullable(get(r, 'Cancellation Request Date')),
      membershipEndDate: toNullable(get(r, 'Membership End Date')),
      previousCancellations: toInt(get(r, 'Previous Cancellations')),
      lastRejoinedDate: toNullable(get(r, 'Last Rejoined Date')),
      subscriptionPlan: validPlans.has(rawPlan) ? rawPlan : 'Mobile',
      monthlyPrice: toFloat(get(r, 'Monthly Price'), 149),
      currency: rawCurrency in FX_TO_INR ? rawCurrency : 'INR',
      billingChannel: validChannels.has(rawChannel) ? rawChannel : 'Direct Netflix Billing',
      billingPartner: get(r, 'Billing Partner') || 'None (Direct Billing)',
      paymentMethod: get(r, 'Payment Method') || 'UPI AutoPay',
      paymentAppOrCardType: get(r, 'Payment App or Card Type') || 'UPI AutoPay',
      autoRenewalEnabled: toYesNo(get(r, 'Auto Renewal Enabled')),
      lastPaymentDate: get(r, 'Last Payment Date') || '2026-11-15',
      lastPaymentStatus: validPayStatus.has(rawPayStatus) ? rawPayStatus : 'Paid',
      lastPaymentFailureReason: toNullable(get(r, 'Last Payment Failure Reason')),
      paymentFailuresLast90Days: toInt(get(r, 'Payment Failures Last 90 Days')),
      extraMemberSlots: toInt(get(r, 'Extra Member Slots')),
      primaryEmailVerified: toYesNo(get(r, 'Primary Email Verified')),
      recoveryPhoneAdded: toYesNo(get(r, 'Recovery Phone Added')),
      numberOfProfiles: Math.max(1, toInt(get(r, 'Number of Profiles'), 1)),
      hasKidsProfile: toYesNo(get(r, 'Has Kids Profile')),
      primaryLanguage: get(r, 'Primary Language') || 'English',
      autoplayNextEpisode: toYesNo(get(r, 'Autoplay Next Episode')),
      mostUsedDevice: get(r, 'Most Used Device') || 'Smartphone',
      usesSmartTv: toYesNo(get(r, 'Uses Smart TV')),
      signedInDevicesLast90Days: Math.max(1, toInt(get(r, 'Signed In Devices Last 90 Days'), 1)),
      lastDeviceActiveDate: get(r, 'Last Device Active Date') || '2026-11-01',
      lastWatchDate: get(r, 'Last Watch Date') || '2026-11-01',
      lastTitleWatched: get(r, 'Last Title Watched') || 'Delhi Crime: Season 3',
      topGenreWatched: get(r, 'Top Genre Watched') || 'Hindi Drama',
      watchMinutesLast30Days: toInt(get(r, 'Watch Minutes Last 30 Days')),
      watchMinutesPrevious30Days: toInt(get(r, 'Watch Minutes Previous 30 Days')),
      viewingSessionsLast30Days: toInt(get(r, 'Viewing Sessions Last 30 Days')),
      titlesWatchedLast30Days: toInt(get(r, 'Titles Watched Last 30 Days')),
      ratingsGivenLast30Days: toInt(get(r, 'Ratings Given Last 30 Days')),
    });
  }

  if (records.length === 0) {
    return {
      ok: false,
      records: [],
      missingColumns: [],
      error: 'CSV contained no valid rows with an Account ID.',
    };
  }

  return { ok: true, records, missingColumns: [] };
}

/**
 * Escapes CSV cell values and neutralizes spreadsheet formula injection (=, +, -, @).
 */
export function escapeCsvCell(value: string | number | null | undefined): string {
  const raw = value === null || value === undefined ? '' : String(value);
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  if (safe.includes(',') || safe.includes('"') || safe.includes('\n') || safe.includes('\r')) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export function buildCsvDocument(headers: string[], rows: Array<Array<string | number | null | undefined>>): string {
  const lines = [headers.map(escapeCsvCell).join(',')];
  for (const r of rows) {
    lines.push(r.map(escapeCsvCell).join(','));
  }
  return lines.join('\n');
}
