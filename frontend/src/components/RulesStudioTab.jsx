import React, { useMemo } from 'react';
import { Sliders, RotateCcw } from 'lucide-react';
import { DEFAULT_POLICY } from '../data/retentionData';
import { evaluateSubscriber } from '../engine/decisionEngine';

export default function RulesStudioTab({ policy, onChangePolicy, accounts }) {
  const summary = useMemo(() => {
    const evals = accounts.map((a) => evaluateSubscriber(a, policy));
    return {
      yes: evals.filter((e) => e.decision === 'YES').length,
      nudge: evals.filter((e) => e.decision === 'NUDGE_ONLY').length,
      billing: evals.filter((e) => e.decision === 'NO_DISCOUNT_RECOVERY').length,
      pause: evals.filter((e) => e.decision === 'NO_DISCOUNT_PAUSE').length,
      netMrr: evals.reduce((s, e) => s + e.netRetainedMrrInr, 0),
    };
  }, [accounts, policy]);

  const updateWeight = (key, val) => {
    onChangePolicy({
      ...policy,
      pillarWeights: {
        ...policy.pillarWeights,
        [key]: val,
      },
    });
  };

  return (
    <>
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Sliders size={18} color="#2563eb" />
            <span style={{ fontWeight: 800, fontSize: 16 }}>
              Edit Yes / No Rules &amp; Score Weights
            </span>
          </div>
          <button className="btn sm" onClick={() => onChangePolicy(DEFAULT_POLICY)}>
            <RotateCcw size={14} /> Reset Day 4 Defaults
          </button>
        </div>

        <p style={{ fontSize: 13.5, color: 'var(--ink-2)', marginBottom: 18 }}>
          Change any cutoff or weight below and see the cohort scenarios re-score right away.
        </p>

        <div className="grid-2">
          <div style={{ background: 'var(--bg-soft)', padding: 16, borderRadius: 12, border: '1px solid var(--border)' }}>
            <div className="mono" style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--red)', marginBottom: 12 }}>
              STEP 1 — DISCOUNT EXCLUSION GATES
            </div>

            <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, fontSize: 13.5, fontWeight: 600 }}>
              <span>Gate 1: Exclude RBI Card / UPI Billing Failures (20%–30%+ spikes)</span>
              <input
                type="checkbox"
                checked={policy.enableBillingGate}
                onChange={(e) =>
                  onChangePolicy({ ...policy, enableBillingGate: e.target.checked })
                }
              />
            </label>

            <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, fontSize: 13.5, fontWeight: 600 }}>
              <span>Gate 2: Exclude &lt;3 Mo Early Churn / Repeat Cancelers (→ Pause)</span>
              <input
                type="checkbox"
                checked={policy.enablePromoAbuseGate}
                onChange={(e) =>
                  onChangePolicy({ ...policy, enablePromoAbuseGate: e.target.checked })
                }
              />
            </label>

            <div style={{ marginBottom: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 4 }}>
                <span>Max Cancels Allowed in 2 Years</span>
                <span className="mono" style={{ fontWeight: 700 }}>&gt;= {policy.serialCancelMin}</span>
              </div>
              <input
                type="range"
                min="2"
                max="5"
                value={policy.serialCancelMin}
                onChange={(e) =>
                  onChangePolicy({ ...policy, serialCancelMin: Number(e.target.value) })
                }
              />
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 4 }}>
                <span>Minimum Months Subscribed for Cash Offers</span>
                <span className="mono" style={{ fontWeight: 700 }}>&lt; {policy.minTenureMonths} mos</span>
              </div>
              <input
                type="range"
                min="1"
                max="6"
                value={policy.minTenureMonths}
                onChange={(e) =>
                  onChangePolicy({ ...policy, minTenureMonths: Number(e.target.value) })
                }
              />
            </div>
          </div>

          <div style={{ background: 'var(--bg-soft)', padding: 16, borderRadius: 12, border: '1px solid var(--border)' }}>
            <div className="mono" style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--brand)', marginBottom: 12 }}>
              STEP B — 0–100 SCORE CUTOFFS &amp; WEIGHTS
            </div>

            <div style={{ marginBottom: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 4 }}>
                <span>YES Offer Score Cutoff</span>
                <span className="mono" style={{ fontWeight: 700, color: 'var(--emerald)' }}>
                  Score &gt;= {policy.yesThreshold}
                </span>
              </div>
              <input
                type="range"
                min="50"
                max="85"
                value={policy.yesThreshold}
                onChange={(e) =>
                  onChangePolicy({ ...policy, yesThreshold: Number(e.target.value) })
                }
              />
            </div>

            <div style={{ marginBottom: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 4 }}>
                <span>₹0 Show Nudge Cutoff</span>
                <span className="mono" style={{ fontWeight: 700, color: 'var(--brand)' }}>
                  Score {policy.nudgeThreshold}–{policy.yesThreshold - 1}
                </span>
              </div>
              <input
                type="range"
                min="20"
                max={policy.yesThreshold - 5}
                value={policy.nudgeThreshold}
                onChange={(e) =>
                  onChangePolicy({ ...policy, nudgeThreshold: Number(e.target.value) })
                }
              />
            </div>

            <div className="grid-2" style={{ gap: 10 }}>
              {[
                { key: 'trigger', label: 'Trigger Points' },
                { key: 'engagementValue', label: 'Usage / INR Plan Points' },
                { key: 'competition', label: 'Competition Points' },
                { key: 'priceSensitivity', label: 'Price Sensitivity' },
              ].map((w) => (
                <div key={w.key}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                    <span>{w.label}</span>
                    <span className="mono" style={{ fontWeight: 700 }}>{policy.pillarWeights[w.key]}</span>
                  </div>
                  <input
                    type="range"
                    min="5"
                    max="45"
                    value={policy.pillarWeights[w.key]}
                    onChange={(e) => updateWeight(w.key, Number(e.target.value))}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Live Impact */}
      <div className="card">
        <div style={{ fontWeight: 800, fontSize: 15.5, marginBottom: 12 }}>
          Updated Decisions Across All {accounts.length} India Cohort Cases
        </div>
        <div className="grid-4">
          <div style={{ background: 'var(--emerald-soft)', padding: 14, borderRadius: 12 }}>
            <div className="mono" style={{ fontSize: 11, color: '#047857', fontWeight: 700 }}>YES OFFERS</div>
            <div className="mono" style={{ fontSize: 24, fontWeight: 800 }}>{summary.yes}</div>
          </div>
          <div style={{ background: 'var(--brand-soft)', padding: 14, borderRadius: 12 }}>
            <div className="mono" style={{ fontSize: 11, color: '#1d4ed8', fontWeight: 700 }}>₹0 SHOW NUDGES</div>
            <div className="mono" style={{ fontSize: 24, fontWeight: 800 }}>{summary.nudge}</div>
          </div>
          <div style={{ background: 'var(--purple-soft)', padding: 14, borderRadius: 12 }}>
            <div className="mono" style={{ fontSize: 11, color: '#6d28d9', fontWeight: 700 }}>GATES (UPI / PAUSE)</div>
            <div className="mono" style={{ fontSize: 24, fontWeight: 800 }}>{summary.billing + summary.pause}</div>
          </div>
          <div style={{ background: 'var(--bg-soft)', padding: 14, borderRadius: 12, border: '1px solid var(--border)' }}>
            <div className="mono" style={{ fontSize: 11, color: 'var(--muted)', fontWeight: 700 }}>EXP. SAVED MRR</div>
            <div className="mono" style={{ fontSize: 24, fontWeight: 800, color: 'var(--emerald)' }}>
              +₹{summary.netMrr.toFixed(0)}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
