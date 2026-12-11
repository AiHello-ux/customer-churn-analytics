import assert from 'node:assert/strict';
import test from 'node:test';
import type { AccountDecision, DataAuditSummary, FlaggedAccount, LiveImpactSummary, SubscriberRecord } from './types';
import {
  buildHeadBriefText,
  canAccessCsvUploadPage,
  cleanRecommendationReason,
  getPostLoginView,
  groupFlaggedByDriver,
  summarizeByPlan,
  summarizeCohortSignals,
  summarizeDecisionsByAction,
  summarizeRuleMatrix,
  validateLoginInputs,
} from './workspaceHelpers';

test('validateLoginInputs accepts plain username like admin and rejects empty fields', () => {
  const empty = validateLoginInputs('', '');
  assert.equal(empty.ok, false);
  assert.ok(empty.usernameError);
  assert.ok(empty.passwordError);

  const admin = validateLoginInputs('admin', '123');
  assert.equal(admin.ok, true);
  assert.equal(admin.usernameError, null);
  assert.equal(admin.passwordError, null);
});

test('cleanRecommendationReason strips DiscountPriority score text from backend why string', () => {
  const raw = 'Watch dropped 60% (500→200m) on Standard after 8.0 mo. DiscountPriority 78/100 → 15% credit.';
  const cleaned = cleanRecommendationReason(raw);
  assert.equal(cleaned.includes('DiscountPriority'), false);
  assert.equal(cleaned, 'Watch dropped 60% (500→200m) on Standard after 8.0 mo.');
});

test('groupFlaggedByDriver groups flagged accounts by exitDriver and aggregates recommendations', () => {
  const dummyRecord = {} as SubscriberRecord;
  const flagged: FlaggedAccount[] = [
    {
      accountId: 'A1',
      country: 'India',
      currency: 'INR',
      accountStatus: 'Active',
      subscriptionPlan: 'Standard',
      monthlyPrice: 499,
      usesSmartTv: 'Yes',
      mostUsedDevice: 'Smart TV',
      lastTitleWatched: 'Show A',
      topGenreWatched: 'Drama',
      primaryLanguage: 'Hindi',
      lastPaymentStatus: 'Failed',
      lastPaymentFailureReason: 'Declined',
      paymentAppOrCardType: 'UPI',
      nextBillingDate: null,
      recoveryPhoneAdded: 'Yes',
      accountCreatedDate: '2025-01-01',
      tenureMonths: 10,
      watchMinutesLast30Days: 100,
      watchMinutesPrevious30Days: 300,
      watchChangePct: -67,
      ruleOrder: 1,
      exitDriver: 'Billing Failure',
      recommendedActionCode: 'UPI_AUTOPAY_RETRY',
      recommendedActionLabel: '1-Tap UPI AutoPay Retry',
      couponCost: 0,
      retainedMonthlyRevenue: 499,
      why: 'Declined',
      record: dummyRecord,
    },
  ];

  const groups = groupFlaggedByDriver(flagged);
  assert.equal(groups.length, 1);
  assert.equal(groups[0].driver, 'Billing Failure');
  assert.equal(groups[0].count, 1);
  assert.equal(groups[0].recommendations[0].label, '1-Tap UPI AutoPay Retry');
});

test('analyst telemetry helpers summarize plans, signals, rule matrix, and head brief', () => {
  const rec = {
    hasKidsProfile: 'Yes',
    autoRenewalEnabled: 'No',
    paymentMethod: 'UPI',
  } as SubscriberRecord;

  const flagged: FlaggedAccount[] = [
    {
      accountId: 'A1',
      country: 'India',
      currency: 'INR',
      accountStatus: 'Active',
      subscriptionPlan: 'Standard',
      monthlyPrice: 499,
      usesSmartTv: 'Yes',
      mostUsedDevice: 'Smart TV',
      lastTitleWatched: 'Show A',
      topGenreWatched: 'Drama',
      primaryLanguage: 'Hindi',
      lastPaymentStatus: 'Failed',
      lastPaymentFailureReason: 'Insufficient Funds',
      paymentAppOrCardType: 'GPay UPI',
      nextBillingDate: null,
      recoveryPhoneAdded: 'Yes',
      accountCreatedDate: '2025-01-01',
      tenureMonths: 10,
      watchMinutesLast30Days: 100,
      watchMinutesPrevious30Days: 300,
      watchChangePct: -67,
      ruleOrder: 1,
      exitDriver: 'Billing Failure',
      recommendedActionCode: 'UPI_AUTOPAY_RETRY',
      recommendedActionLabel: '1-Tap UPI AutoPay Retry',
      couponCost: 0,
      retainedMonthlyRevenue: 499,
      why: 'Insufficient Funds',
      record: rec,
    },
  ];

  const plans = summarizeByPlan(flagged);
  assert.equal(plans[0].plan, 'Standard');
  assert.equal(plans[0].count, 1);

  const signals = summarizeCohortSignals(flagged);
  assert.equal(signals.smartTvCount, 1);
  assert.equal(signals.autoRenewOffCount, 1);
  assert.equal(signals.failureReasons[0].label, 'Insufficient Funds');

  const rules = summarizeRuleMatrix(flagged);
  assert.equal(rules[0].ruleOrder, 1);
  assert.ok(rules[0].couponSavings > 0);

  const decisions: Record<string, AccountDecision> = {
    A1: {
      status: 'Approved',
      actionCode: 'UPI_AUTOPAY_RETRY',
      actionLabel: '1-Tap UPI AutoPay Retry',
      couponCost: 0,
      retainedMonthlyRevenue: 499,
    },
  };
  const actionMix = summarizeDecisionsByAction(decisions);
  assert.equal(actionMix[0].count, 1);

  const audit: DataAuditSummary = {
    totalRows: 10,
    excludedCanceledOrPaused: 1,
    excludedPartnerBilled: 2,
    eligibleDirectBilled: 7,
    flaggedCount: 1,
    healthyCount: 6,
    partnerNamesSample: ['Jio'],
    currency: 'INR',
    country: 'India',
  };
  const impact: LiveImpactSummary = {
    approvedSaves: 1,
    zeroCouponSavesCount: 1,
    zeroCouponSavesPct: 100,
    monthlyRevenueProtected: 499,
    approvedMonthlyBilling: 499,
    discountSpend: 0,
    blanket15OnApproved: 74.85,
    couponSpendSavedVsBlanket: 74.85,
    currency: 'INR',
  };
  const brief = buildHeadBriefText(audit, rules, decisions, impact);
  assert.ok(brief.includes('KeepLoop Analyst Brief — India (INR)'));
  assert.ok(brief.includes('1-Tap UPI AutoPay Retry'));
});

test('CSV upload page access and post-login redirect are restricted exclusively to Analyst role', () => {
  assert.equal(canAccessCsvUploadPage('analysis'), true);
  assert.equal(canAccessCsvUploadPage('head'), false);
  assert.equal(canAccessCsvUploadPage(null), false);
  assert.equal(canAccessCsvUploadPage(undefined), false);

  assert.equal(getPostLoginView('analysis'), 'upload');
  assert.equal(getPostLoginView('head'), 'dashboard');
});
