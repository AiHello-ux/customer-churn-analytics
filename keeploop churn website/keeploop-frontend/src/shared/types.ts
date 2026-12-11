export type UserRole = 'head' | 'analysis';

export interface AuthUser {
  username: string;
  name: string;
  role: UserRole;
  title: string;
}

export interface LoginResponse {
  access_token: string;
  token_type: string;
  user: AuthUser;
}

export type AccountStatus =
  | 'Active'
  | 'Canceled'
  | 'On Hold'
  | 'Partner Linked'
  | 'Paused';

export type SubscriptionPlan =
  | 'Mobile'
  | 'Basic'
  | 'Standard'
  | 'Premium'
  | 'Standard with ads';

export type BillingChannel = 'Direct Netflix Billing' | 'Partner Package';

export type PaymentStatus =
  | 'Paid'
  | 'Included in Partner Bill'
  | 'Failed'
  | 'Recovered on Retry';

export type CurrencyCode =
  | 'INR'
  | 'JPY'
  | 'IDR'
  | 'KRW'
  | 'TWD'
  | 'THB'
  | 'PHP'
  | 'MYR'
  | 'HKD'
  | 'SGD';

export type ExitDriver =
  | 'Billing Failure'
  | 'Seasonal / Early Drop'
  | 'Price / Tier Pressure'
  | 'Engagement Drop';

export type ActionCode =
  | 'UPI_AUTOPAY_RETRY'
  | 'WATCHLIST_PAUSE_30D'
  | 'SWITCH_BASIC_199'
  | 'SWITCH_MOBILE_149'
  | 'LOWER_TIER_STEP_DOWN'
  | 'TARGETED_15_OFF'
  | 'NO_CASH_OFFER';

export interface SubscriberRecord {
  accountId: string;
  region: string;
  subRegion: string;
  country: string;
  countryCode: string;
  accountCreatedDate: string;
  currentPlanStartDate: string;
  accountStatus: AccountStatus;
  nextBillingDate: string | null;
  cancellationRequestDate: string | null;
  membershipEndDate: string | null;
  previousCancellations: number;
  lastRejoinedDate: string | null;
  subscriptionPlan: SubscriptionPlan;
  monthlyPrice: number;
  currency: CurrencyCode;
  billingChannel: BillingChannel;
  billingPartner: string;
  paymentMethod: string;
  paymentAppOrCardType: string;
  autoRenewalEnabled: 'Yes' | 'No';
  lastPaymentDate: string;
  lastPaymentStatus: PaymentStatus;
  lastPaymentFailureReason: string | null;
  paymentFailuresLast90Days: number;
  extraMemberSlots: number;
  primaryEmailVerified: 'Yes' | 'No';
  recoveryPhoneAdded: 'Yes' | 'No';
  numberOfProfiles: number;
  hasKidsProfile: 'Yes' | 'No';
  primaryLanguage: string;
  autoplayNextEpisode: 'Yes' | 'No';
  mostUsedDevice: string;
  usesSmartTv: 'Yes' | 'No';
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

export interface CustomerModalPayload {
  actionCode: ActionCode;
  headline: string;
  body: string;
  primaryCta: string;
  secondaryCta: string;
  nextBillingTerms: string;
  channelHint: string;
  offerPriceLabel: string;
  currentPlanLabel: string;
  lastTitleWatched: string;
}

export interface CountryCurrencyOption {
  key: string;
  country: string;
  currency: CurrencyCode;
  label: string;
  count: number;
}

export interface DataAuditSummary {
  totalRows: number;
  excludedCanceledOrPaused: number;
  excludedPartnerBilled: number;
  eligibleDirectBilled: number;
  flaggedCount: number;
  healthyCount: number;
  partnerNamesSample: string[];
  currency: CurrencyCode;
  country: string;
}

export interface FlaggedAccount {
  accountId: string;
  country: string;
  currency: CurrencyCode;
  accountStatus: AccountStatus;
  subscriptionPlan: SubscriptionPlan;
  monthlyPrice: number;
  usesSmartTv: 'Yes' | 'No';
  mostUsedDevice: string;
  lastTitleWatched: string;
  topGenreWatched: string;
  primaryLanguage: string;
  lastPaymentStatus: PaymentStatus;
  lastPaymentFailureReason: string | null;
  paymentAppOrCardType: string;
  nextBillingDate: string | null;
  recoveryPhoneAdded: 'Yes' | 'No';
  accountCreatedDate: string;
  tenureMonths: number;
  watchMinutesLast30Days: number;
  watchMinutesPrevious30Days: number;
  watchChangePct: number;
  ruleOrder: 1 | 2 | 3 | 4;
  exitDriver: ExitDriver;
  recommendedActionCode: ActionCode;
  recommendedActionLabel: string;
  couponCost: number;
  retainedMonthlyRevenue: number;
  why: string;
  record: SubscriberRecord;
}

export interface AccountDecision {
  status: 'Approved' | 'Overridden';
  actionCode: ActionCode;
  actionLabel: string;
  couponCost: number;
  retainedMonthlyRevenue: number;
  note?: string;
}

export interface LiveImpactSummary {
  approvedSaves: number;
  zeroCouponSavesCount: number;
  zeroCouponSavesPct: number;
  monthlyRevenueProtected: number;
  approvedMonthlyBilling: number;
  discountSpend: number;
  blanket15OnApproved: number;
  couponSpendSavedVsBlanket: number;
  currency: CurrencyCode;
}

export interface ExitDriverChartItem {
  driver: ExitDriver;
  ruleOrder: 1 | 2 | 3 | 4;
  count: number;
  pct: number;
  totalCouponCost: number;
}

export interface CohortChartStats {
  driverBreakdown: ExitDriverChartItem[];
  blanket15MonthlyCost: number;
  keepLoopMonthlyCost: number;
  monthlyCouponSavings: number;
  couponSavingsPct: number;
  currency: CurrencyCode;
}

export interface AsiaSummary {
  accounts_scored: number;
  high_risk: number;
  elevated_risk: number;
  low_risk: number;
  annual_revenue_m: number;
  arr_risk_low_m: number;
  arr_risk_high_m: number;
  exits_low_m: number;
  exits_high_m: number;
  revenue_1pt_m: number;
  profit_1pt_m: number;
  subscriber_years_1pt_m: number;
  scale_note: string;
  region_prices: Record<string, string>;
  note: string;
}

export interface AsiaModelMetrics {
  model: string;
  roc_auc: number;
  pr_auc: number;
  brier: number;
  threshold: number;
  precision_at_threshold: number;
  recall_at_threshold: number;
  accuracy: number;
  test_rows: number;
  churn_rate_pct: number;
  trained_at: string;
  confusion_at_threshold: {
    tn: number;
    fp: number;
    fn: number;
    tp: number;
  };
  candidates?: Record<
    string,
    {
      roc_auc: number;
      pr_auc: number;
      brier: number;
    }
  >;
}

export interface AsiaModelInfo {
  metrics: AsiaModelMetrics;
  numeric_features: string[];
  flag_features: string[];
  categorical_features: string[];
  features: string[];
}

export interface PredictionBenchmarkItem {
  chip: string;
  title: string;
  cost: string;
  retention: string;
  retention_sub: string;
  churn: string;
  churn_sub: string;
  profit: string;
  profit_sub: string;
  note: string;
}

export type PredictionsMap = Record<string, PredictionBenchmarkItem>;

export interface AsiaSampleItem {
  customer_id: string;
  risk_tier: string;
  actual_churned: number;
}

export interface RecommendationGroupSummary {
  driver: ExitDriver;
  ruleOrder: 1 | 2 | 3 | 4;
  count: number;
  pctOfFlagged: number;
  totalCouponCost: number;
  totalRetainedMonthly: number;
  recommendations: Array<{ label: string; count: number }>;
  sampleAccount: FlaggedAccount | null;
}

export interface PlanBreakdownRow {
  plan: SubscriptionPlan;
  count: number;
  pctOfFlagged: number;
  avgPrice: number;
  avgWatchChangePct: number;
  totalBilling: number;
  totalCouponCost: number;
}

export interface CountStatItem {
  label: string;
  count: number;
  pct: number;
}

export interface CohortSignalsBreakdown {
  avgTenureMonths: number;
  avgWatchPrev: number;
  avgWatchLast: number;
  smartTvCount: number;
  nonSmartTvCount: number;
  kidsProfileCount: number;
  autoRenewOffCount: number;
  recoveryPhoneYesCount: number;
  paymentApps: CountStatItem[];
  failureReasons: CountStatItem[];
  topGenres: CountStatItem[];
}

export interface RuleDiagnosticRow {
  ruleOrder: 1 | 2 | 3 | 4;
  driver: ExitDriver;
  conditionLabel: string;
  count: number;
  pctOfFlagged: number;
  avgWatchChangePct: number;
  avgTenureMonths: number;
  smartTvPct: number;
  recoveryPhonePct: number;
  recommendations: Array<{ label: string; count: number }>;
  totalRetainedMonthly: number;
  totalCouponCost: number;
  blanket15Cost: number;
  couponSavings: number;
  sampleAccount: FlaggedAccount | null;
}

export interface DecisionActionSummary {
  actionLabel: string;
  count: number;
  overriddenCount: number;
  totalCouponCost: number;
  totalRetainedMonthly: number;
}
