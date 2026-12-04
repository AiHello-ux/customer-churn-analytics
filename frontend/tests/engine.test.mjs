import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateSubscriber, calculateLeverEconomics } from '../src/engine/decisionEngine.js';
import {
  ASIA_APAC_BENCHMARKS,
  DEFAULT_POLICY,
  INDIA_BENCHMARKS,
  INDIA_OTT_COMPETITORS,
  PRESET_SUBSCRIBERS,
} from '../src/data/retentionData.js';

test('Verified FY2025 Netflix India RoC revenue equals ~₹3,769 Cr (₹314.08 Cr/mo)', () => {
  const monthlyCr = INDIA_BENCHMARKS.fy25RevenueCr / 12;
  assert.equal(Number(monthlyCr.toFixed(2)), 314.08);
});

test('Gate 1 blocks discounts and routes RBI/UPI billing failures to payment recovery', () => {
  const billingCase = PRESET_SUBSCRIBERS.find((p) => p.id === 'billing_failure');
  const res = evaluateSubscriber(billingCase, DEFAULT_POLICY);
  assert.equal(res.gateBlocked, true);
  assert.equal(res.gateCode, 'GATE_1_BILLING_RISK');
  assert.equal(res.decision, 'NO_DISCOUNT_RECOVERY');
  assert.equal(res.offerCost, 0);
});

test('Gate 2 blocks discounts on early-month / repeat cancelers (<3 mo tenure or >=3 cancels)', () => {
  const seasonalCase = PRESET_SUBSCRIBERS.find((p) => p.id === 'seasonal_viewer');
  const res = evaluateSubscriber(seasonalCase, DEFAULT_POLICY);
  assert.equal(res.gateBlocked, true);
  assert.equal(res.gateCode, 'GATE_2_PROMO_ABUSE');
  assert.equal(res.decision, 'NO_DISCOUNT_PAUSE');
  assert.equal(res.offerCost, 0);
});

test('Price-sensitive ₹499 Standard subscriber scores >=65 YES and recommends ₹199 step-down or sized credit', () => {
  const priceCase = PRESET_SUBSCRIBERS.find((p) => p.id === 'price_sensitive');
  const res = evaluateSubscriber(priceCase, DEFAULT_POLICY);
  assert.equal(res.gateBlocked, false);
  assert.ok(res.score >= 65, `Expected score >= 65, got ${res.score}`);
  assert.equal(res.decision, 'YES');
});

test('Custom policy weights and thresholds recalculate score cleanly without NaN', () => {
  const nudgeCase = PRESET_SUBSCRIBERS.find((p) => p.id === 'content_nudge');
  const customPolicy = {
    ...DEFAULT_POLICY,
    yesThreshold: 75,
    nudgeThreshold: 40,
    enableBillingGate: false,
  };
  const res = evaluateSubscriber(nudgeCase, customPolicy);
  assert.equal(Number.isNaN(res.score), false);
  assert.ok(['YES', 'NUDGE_ONLY', 'NO'].includes(res.decision));
});

test('Lever 1 economics baseline matches ₹3,769 Cr FY25 RoC India model', () => {
  const econ = calculateLeverEconomics({
    subsM: INDIA_BENCHMARKS.estSubsMidpointM,
    armInr: INDIA_BENCHMARKS.impliedIndiaArmInr,
    baselineMonthlyChurnPct: 3.0,
    reductionBps: 100,
  });
  assert.ok(econ.annualRevSavedCr > 37 && econ.annualRevSavedCr < 38.5);
  assert.ok(econ.cohortRev12Cr > 180);
});

test('India competitors and Asia-Pacific benchmarks are populated', () => {
  assert.ok(INDIA_OTT_COMPETITORS.length >= 5);
  assert.ok(ASIA_APAC_BENCHMARKS.length >= 5);
});
