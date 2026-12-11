import type { ActionCode, CurrencyCode } from './types';

export const REQUIRED_CSV_COLUMNS = [
  'Account ID',
  'Region',
  'Sub-Region',
  'Country',
  'Country Code',
  'Account Created Date',
  'Current Plan Start Date',
  'Account Status',
  'Next Billing Date',
  'Cancellation Request Date',
  'Membership End Date',
  'Previous Cancellations',
  'Last Rejoined Date',
  'Subscription Plan',
  'Monthly Price',
  'Currency',
  'Billing Channel',
  'Billing Partner',
  'Payment Method',
  'Payment App or Card Type',
  'Auto Renewal Enabled',
  'Last Payment Date',
  'Last Payment Status',
  'Last Payment Failure Reason',
  'Payment Failures Last 90 Days',
  'Extra Member Slots',
  'Primary Email Verified',
  'Recovery Phone Added',
  'Number of Profiles',
  'Has Kids Profile',
  'Primary Language',
  'Autoplay Next Episode',
  'Most Used Device',
  'Uses Smart TV',
  'Signed In Devices Last 90 Days',
  'Last Device Active Date',
  'Last Watch Date',
  'Last Title Watched',
  'Top Genre Watched',
  'Watch Minutes Last 30 Days',
  'Watch Minutes Previous 30 Days',
  'Viewing Sessions Last 30 Days',
  'Titles Watched Last 30 Days',
  'Ratings Given Last 30 Days',
] as const;

export const CURRENCY_SYMBOLS: Record<CurrencyCode, string> = {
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

export const FX_TO_INR: Record<CurrencyCode, number> = {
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

export interface ActionOptionItem {
  code: ActionCode;
  label: string;
  isZeroCoupon: boolean;
}

export const ACTION_LABELS: Record<ActionCode, string> = {
  UPI_AUTOPAY_RETRY: '1-Tap UPI AutoPay Retry',
  WATCHLIST_PAUSE_30D: '30-Day Watchlist Pause',
  SWITCH_BASIC_199: 'Switch to ₹199 Basic',
  SWITCH_MOBILE_149: 'Switch to ₹149 Mobile',
  LOWER_TIER_STEP_DOWN: 'Lower-Tier Plan Step-Down',
  TARGETED_15_OFF: 'Configurable Default: 15% Off (1 Cycle)',
  NO_CASH_OFFER: 'No Cash Offer — Non-Cash Nudge',
};

export function getActionOptionsForCurrency(currency: CurrencyCode): ActionOptionItem[] {
  if (currency === 'INR') {
    return [
      { code: 'UPI_AUTOPAY_RETRY', label: ACTION_LABELS.UPI_AUTOPAY_RETRY, isZeroCoupon: true },
      { code: 'WATCHLIST_PAUSE_30D', label: ACTION_LABELS.WATCHLIST_PAUSE_30D, isZeroCoupon: true },
      { code: 'SWITCH_BASIC_199', label: ACTION_LABELS.SWITCH_BASIC_199, isZeroCoupon: true },
      { code: 'SWITCH_MOBILE_149', label: ACTION_LABELS.SWITCH_MOBILE_149, isZeroCoupon: true },
      { code: 'TARGETED_15_OFF', label: ACTION_LABELS.TARGETED_15_OFF, isZeroCoupon: false },
      { code: 'NO_CASH_OFFER', label: ACTION_LABELS.NO_CASH_OFFER, isZeroCoupon: true },
    ];
  }
  return [
    { code: 'UPI_AUTOPAY_RETRY', label: ACTION_LABELS.UPI_AUTOPAY_RETRY, isZeroCoupon: true },
    { code: 'WATCHLIST_PAUSE_30D', label: ACTION_LABELS.WATCHLIST_PAUSE_30D, isZeroCoupon: true },
    {
      code: 'LOWER_TIER_STEP_DOWN',
      label: ACTION_LABELS.LOWER_TIER_STEP_DOWN,
      isZeroCoupon: true,
    },
    { code: 'TARGETED_15_OFF', label: ACTION_LABELS.TARGETED_15_OFF, isZeroCoupon: false },
    { code: 'NO_CASH_OFFER', label: ACTION_LABELS.NO_CASH_OFFER, isZeroCoupon: true },
  ];
}

export const REFERENCE_DATE_FALLBACK = '2026-12-09';
