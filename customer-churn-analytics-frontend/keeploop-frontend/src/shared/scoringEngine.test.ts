import assert from 'node:assert/strict';
import test from 'node:test';
import { REQUIRED_CSV_COLUMNS, getActionOptionsForCurrency } from './constants';
import { escapeCsvCell, parseSubscriberCsv } from './csvParser';
import { generateDemoDataset } from './demoDataset';
import {
  buildCustomerModalPayload,
  computeActionEconomics,
  computeCohortChartStats,
  computeLiveImpactSummary,
  evaluateCohort,
  extractCountryCurrencyOptions,
  getDefaultCountryCurrencyKey,
} from './scoringEngine';
import type { AccountDecision, SubscriberRecord } from './types';

test('Demo dataset has 50 India INR rows and clean denominator breakdown', () => {
  const rows = generateDemoDataset();
  assert.equal(rows.length, 50);

  const options = extractCountryCurrencyOptions(rows);
  assert.equal(options.length, 1);
  assert.equal(getDefaultCountryCurrencyKey(options), 'India|INR');

  const { audit, flagged } = evaluateCohort(rows, 'India|INR');
  assert.equal(audit.totalRows, 50);
  assert.equal(audit.excludedCanceledOrPaused, 5);
  assert.equal(audit.excludedPartnerBilled, 9);
  assert.equal(audit.eligibleDirectBilled, 36);
  assert.equal(
    audit.excludedCanceledOrPaused + audit.excludedPartnerBilled + audit.eligibleDirectBilled,
    audit.totalRows
  );
  assert.equal(flagged.length, 21);
  assert.equal(audit.healthyCount, 15);
});

test('Rules 1 through 4 trigger in exact priority order with INR ₹199/₹149 step-down and Configurable 15% Off', () => {
  const rows = generateDemoDataset();
  const { flagged } = evaluateCohort(rows, 'India|INR');

  const rule1 = flagged.filter((r) => r.ruleOrder === 1);
  const rule2 = flagged.filter((r) => r.ruleOrder === 2);
  const rule3 = flagged.filter((r) => r.ruleOrder === 3);
  const rule4 = flagged.filter((r) => r.ruleOrder === 4);

  assert.equal(rule1.length, 6);
  assert.equal(rule2.length, 5);
  assert.equal(rule3.length, 6);
  assert.equal(rule4.length, 4);

  for (const r of rule1) {
    assert.equal(r.exitDriver, 'Billing Failure');
    assert.equal(r.recommendedActionLabel, '1-Tap UPI AutoPay Retry');
    assert.equal(r.couponCost, 0);
  }

  for (const r of rule2) {
    assert.equal(r.exitDriver, 'Seasonal / Early Drop');
    assert.equal(r.recommendedActionLabel, '30-Day Watchlist Pause');
    assert.equal(r.couponCost, 0);
  }

  for (const r of rule3) {
    assert.equal(r.exitDriver, 'Price / Tier Pressure');
    assert.equal(r.couponCost, 0);
    if (r.usesSmartTv === 'Yes') {
      assert.equal(r.recommendedActionLabel, 'Switch to ₹199 Basic');
    } else {
      assert.equal(r.recommendedActionLabel, 'Switch to ₹149 Mobile');
    }
  }

  for (const r of rule4) {
    assert.equal(r.exitDriver, 'Engagement Drop');
    assert.equal(r.recommendedActionLabel, 'Configurable Default: 15% Off (1 Cycle)');
    assert.equal(r.couponCost, Number((r.monthlyPrice * 0.15).toFixed(2)));
  }
});

test('Live Impact Summary computes exact Rupee Coupon Spend Saved vs. 15% Blanket from approved rows only', () => {
  const rows = generateDemoDataset();
  const { flagged } = evaluateCohort(rows, 'India|INR');

  const emptySummary = computeLiveImpactSummary(flagged, {}, 'INR');
  assert.equal(emptySummary.approvedSaves, 0);
  assert.equal(emptySummary.monthlyRevenueProtected, 0);
  assert.equal(emptySummary.couponSpendSavedVsBlanket, 0);

  // Approve 1 Billing Failure (₹149 or ₹499, ₹0 coupon) + 1 Engagement Drop (15% coupon)
  const billingRow = flagged.find((r) => r.ruleOrder === 1 && r.monthlyPrice === 499)!;
  const engageRow = flagged.find((r) => r.ruleOrder === 4)!;

  const decisions: Record<string, AccountDecision> = {
    [billingRow.accountId]: {
      status: 'Approved',
      actionCode: billingRow.recommendedActionCode,
      actionLabel: billingRow.recommendedActionLabel,
      couponCost: billingRow.couponCost,
      retainedMonthlyRevenue: billingRow.retainedMonthlyRevenue,
    },
    [engageRow.accountId]: {
      status: 'Approved',
      actionCode: engageRow.recommendedActionCode,
      actionLabel: engageRow.recommendedActionLabel,
      couponCost: engageRow.couponCost,
      retainedMonthlyRevenue: engageRow.retainedMonthlyRevenue,
    },
  };

  const summary = computeLiveImpactSummary(flagged, decisions, 'INR');
  assert.equal(summary.approvedSaves, 2);
  assert.equal(summary.zeroCouponSavesPct, 50);
  const expectedBlanket = Number(((billingRow.monthlyPrice + engageRow.monthlyPrice) * 0.15).toFixed(2));
  const expectedSaved = Number((expectedBlanket - engageRow.couponCost).toFixed(2));
  assert.equal(summary.blanket15OnApproved, expectedBlanket);
  assert.equal(summary.couponSpendSavedVsBlanket, expectedSaved);
  assert.equal(summary.couponSpendSavedVsBlanket, Number((billingRow.monthlyPrice * 0.15).toFixed(2)));
});

test('Non-INR currencies use generic 60% Lower-Tier Plan Step-Down with zero INR strings', () => {
  const rows = generateDemoDataset();
  const jpRow: SubscriberRecord = {
    ...rows[0],
    accountId: 'JP-TEST-01',
    country: 'Japan',
    countryCode: 'JP',
    currency: 'JPY',
    accountStatus: 'Active',
    billingChannel: 'Direct Netflix Billing',
    subscriptionPlan: 'Premium',
    monthlyPrice: 2000,
    lastPaymentStatus: 'Paid',
    usesSmartTv: 'Yes',
    accountCreatedDate: '2025-02-01',
    watchMinutesPrevious30Days: 1000,
    watchMinutesLast30Days: 550, // -45% -> triggers Rule 3
  };

  const jpEval = evaluateCohort([...rows, jpRow], 'Japan|JPY');
  assert.equal(jpEval.audit.totalRows, 1);
  assert.equal(jpEval.flagged.length, 1);

  const flaggedJp = jpEval.flagged[0];
  assert.equal(flaggedJp.exitDriver, 'Price / Tier Pressure');
  assert.equal(flaggedJp.recommendedActionCode, 'LOWER_TIER_STEP_DOWN');
  assert.equal(flaggedJp.recommendedActionLabel, 'Lower-Tier Plan Step-Down');
  assert.equal(flaggedJp.couponCost, 0);
  assert.equal(flaggedJp.retainedMonthlyRevenue, 1200); // 60% of 2000 JPY
  assert.ok(!flaggedJp.recommendedActionLabel.includes('₹'));

  const modal = buildCustomerModalPayload(flaggedJp, flaggedJp.recommendedActionCode);
  assert.equal(modal.secondaryCta, 'Continue to Cancel');
  assert.ok(!modal.headline.includes('₹'));
  assert.ok(!modal.body.includes('₹'));
  assert.ok(modal.headline.includes('¥1,200'));

  const jpActions = getActionOptionsForCurrency('JPY');
  assert.ok(jpActions.every((a) => !a.label.includes('₹')));
});

test('Cohort chart stats compare Blanket 15% vs KeepLoop targeted spend accurately', () => {
  const rows = generateDemoDataset();
  const { flagged } = evaluateCohort(rows, 'India|INR');
  const stats = computeCohortChartStats(flagged, 'INR');

  const totalFromDrivers = stats.driverBreakdown.reduce((acc, d) => acc + d.count, 0);
  assert.equal(totalFromDrivers, flagged.length);
  assert.ok(stats.blanket15MonthlyCost > stats.keepLoopMonthlyCost);
  assert.equal(
    stats.monthlyCouponSavings,
    Number((stats.blanket15MonthlyCost - stats.keepLoopMonthlyCost).toFixed(2))
  );
  assert.ok(stats.couponSavingsPct > 70);
});

test('CSV parser validates all required headers and neutralizes spreadsheet formula injection', () => {
  const bad = parseSubscriberCsv('Account ID,Country\nIN-1,India');
  assert.equal(bad.ok, false);
  assert.equal(bad.missingColumns.length, 42);

  assert.equal(escapeCsvCell('=HYPERLINK("bad")'), `"'=HYPERLINK(""bad"")"`);
  const sampleRow = REQUIRED_CSV_COLUMNS.map((col) => {
    switch (col) {
      case 'Account ID':
        return 'IN-CSV-01';
      case 'Country':
        return 'India';
      case 'Currency':
        return 'INR';
      case 'Monthly Price':
        return '499';
      case 'Subscription Plan':
        return 'Standard';
      case 'Account Status':
        return 'Active';
      case 'Billing Channel':
        return 'Direct Netflix Billing';
      default:
        return '0';
    }
  });
  const goodCsv = `${REQUIRED_CSV_COLUMNS.join(',')}\n${sampleRow.join(',')}`;
  const parsed = parseSubscriberCsv(goodCsv);
  assert.equal(parsed.ok, true);
  assert.equal(parsed.records.length, 1);
  assert.equal(parsed.records[0].accountId, 'IN-CSV-01');

  const stepDown = computeActionEconomics('LOWER_TIER_STEP_DOWN', 1000);
  assert.equal(stepDown.couponCost, 0);
  assert.equal(stepDown.retainedMonthlyRevenue, 600);
});

test('Sample India CSV builder round-trips cleanly through CSV parser with 50 INR rows', async () => {
  const { buildSampleIndiaCsv } = await import('./sampleCsv');
  const csv = buildSampleIndiaCsv();
  const parsed = parseSubscriberCsv(csv);
  assert.equal(parsed.ok, true);
  assert.equal(parsed.records.length, 50);
  const { audit, flagged } = evaluateCohort(parsed.records, 'India|INR');
  assert.equal(audit.totalRows, 50);
  assert.equal(audit.excludedCanceledOrPaused, 5);
  assert.equal(audit.excludedPartnerBilled, 9);
  assert.equal(audit.eligibleDirectBilled, 36);
  assert.equal(flagged.length, 21);
});
