import React, { useMemo, useState } from 'react';
import { ExternalLink, ShieldCheck } from 'lucide-react';
import {
  ASIA_APAC_BENCHMARKS,
  INDIA_BENCHMARKS,
  INDIA_OTT_COMPETITORS,
  INDIA_SEGMENTS,
  PRIMARY_SOURCES,
  RELEASE_PHASES,
  TEAM_MEMBERS,
} from '../data/retentionData';
import { calculateLeverEconomics } from '../engine/decisionEngine';

export default function RoiAndAuditTab() {
  const [subsM, setSubsM] = useState(INDIA_BENCHMARKS.estSubsMidpointM);
  const [armInr, setArmInr] = useState(INDIA_BENCHMARKS.impliedIndiaArmInr);
  const [baselineMonthlyChurnPct, setBaselineMonthlyChurnPct] = useState(4.0);
  const [reductionBps, setReductionBps] = useState(100);

  const econ = useMemo(
    () =>
      calculateLeverEconomics({
        subsM,
        armInr,
        baselineMonthlyChurnPct,
        reductionBps,
      }),
    [subsM, armInr, baselineMonthlyChurnPct, reductionBps]
  );

  return (
    <>
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 10 }}>
          <div>
            <div className="mono" style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--emerald)' }}>
              LEVER 1 VS. LEVER 2 NUMBERS (ROC INDIA + ORMAX + MPA ASIA)
            </div>
            <div style={{ fontSize: 18, fontWeight: 800 }}>
              As-Is Churn Exposure vs. Target Savings ({subsM}M Subs · ₹{armInr.toFixed(2)}/mo)
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              className={`btn sm ${subsM === 14 && armInr === 224.35 ? 'active' : ''}`}
              onClick={() => { setSubsM(14); setArmInr(224.35); }}
            >
              14M FY25 Avg (₹224.35)
            </button>
            <button
              className={`btn sm ${subsM === 16 && armInr === 224.35 ? 'active' : ''}`}
              onClick={() => { setSubsM(16); setArmInr(224.35); }}
            >
              16M+ Current (₹224.35)
            </button>
            {INDIA_SEGMENTS.filter((s) => s.id !== 'BLENDED').map((s) => (
              <button
                key={s.id}
                className={`btn sm ${armInr === s.armInr ? 'active' : ''}`}
                onClick={() => { setSubsM(14); setArmInr(s.armInr); }}
              >
                {s.id} (₹{s.armInr})
              </button>
            ))}
          </div>
        </div>

        <div className="grid-2" style={{ gap: 16, marginBottom: 16 }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 600, marginBottom: 4 }}>
              <span>Modeled Monthly Churn Rate</span>
              <span className="mono">{baselineMonthlyChurnPct.toFixed(1)}%</span>
            </div>
            <input
              type="range"
              min="2.0"
              max="6.0"
              step="0.5"
              value={baselineMonthlyChurnPct}
              onChange={(e) => setBaselineMonthlyChurnPct(Number(e.target.value))}
            />
          </div>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 600, marginBottom: 4 }}>
              <span>Churn Reduction Target (bps)</span>
              <span className="mono" style={{ color: 'var(--emerald)' }}>-{reductionBps} bps</span>
            </div>
            <input
              type="range"
              min="20"
              max="150"
              step="10"
              value={reductionBps}
              onChange={(e) => setReductionBps(Number(e.target.value))}
            />
          </div>
        </div>

        <div className="grid-3">
          <div style={{ background: 'var(--red-soft)', padding: 14, borderRadius: 12 }}>
            <div className="mono" style={{ fontSize: 11, color: '#be123c', fontWeight: 700 }}>AS-IS ARR EXPOSED</div>
            <div className="mono" style={{ fontSize: 22, fontWeight: 800, marginTop: 4 }}>
              ₹{econ.annualArrExposedCr.toFixed(2)} Cr/yr
            </div>
            <div style={{ fontSize: 12.5, color: 'var(--ink-2)' }}>
              {econ.monthlyExitsM.toFixed(2)}M exits/mo (₹{econ.monthlyMrrExposedCr.toFixed(2)} Cr/mo)
            </div>
          </div>

          <div style={{ background: 'var(--brand-soft)', padding: 14, borderRadius: 12 }}>
            <div className="mono" style={{ fontSize: 11, color: '#1d4ed8', fontWeight: 700 }}>ANNUAL TARGET SAVED</div>
            <div className="mono" style={{ fontSize: 22, fontWeight: 800, marginTop: 4 }}>
              +₹{econ.annualRevSavedCr.toFixed(2)} Cr/yr
            </div>
            <div style={{ fontSize: 12.5, color: 'var(--ink-2)' }}>
              +{econ.annualSubsSavedM.toFixed(2)}M subscriber-years retained
            </div>
          </div>

          <div style={{ background: 'var(--emerald-soft)', padding: 14, borderRadius: 12 }}>
            <div className="mono" style={{ fontSize: 11, color: '#047857', fontWeight: 700 }}>12-MO COHORT SAVED</div>
            <div className="mono" style={{ fontSize: 22, fontWeight: 800, marginTop: 4 }}>
              +₹{econ.cohortRev12Cr.toFixed(2)} Cr
            </div>
            <div style={{ fontSize: 12.5, color: 'var(--ink-2)' }}>
              +{econ.avgMonthlyBaseGainM.toFixed(2)}M avg monthly active base
            </div>
          </div>
        </div>
      </div>

      {/* Indian OTT Competitors + APAC Regional Benchmarks */}
      <div className="grid-2">
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border)', fontWeight: 800, fontSize: 16 }}>
            India OTT Pricing &amp; Competitor Comparison (INR)
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Platform</th>
                  <th>Entry Tier</th>
                  <th>All-Device</th>
                  <th>Premium</th>
                  <th>Bundling Model</th>
                </tr>
              </thead>
              <tbody>
                {INDIA_OTT_COMPETITORS.map((c) => (
                  <tr key={c.platform}>
                    <td style={{ fontWeight: 700, color: 'var(--ink)' }}>{c.platform}</td>
                    <td className="mono">{c.entryTier}</td>
                    <td className="mono">{c.allDeviceTier}</td>
                    <td className="mono">{c.premiumTier}</td>
                    <td>{c.bundlingModel}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border)', fontWeight: 800, fontSize: 16 }}>
            Asia-Pacific (APAC) Regional Streaming Benchmarks (MPA 2025)
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Market</th>
                  <th>Netflix Scale &amp; Share</th>
                  <th>Key Retention Driver</th>
                  <th>Source</th>
                </tr>
              </thead>
              <tbody>
                {ASIA_APAC_BENCHMARKS.map((a) => (
                  <tr key={a.market}>
                    <td style={{ fontWeight: 700, color: 'var(--ink)' }}>{a.market}</td>
                    <td className="mono">{a.netflixScale}</td>
                    <td>{a.retentionDriver}</td>
                    <td>{a.source}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Primary Data Sources Table */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontWeight: 800, fontSize: 16 }}>7 Audited India &amp; Asia-Pacific Primary Sources</span>
          <span className="pill green">
            <ShieldCheck size={13} /> Verified Data Only
          </span>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Source</th>
                <th>Links</th>
                <th>Verified Metrics</th>
              </tr>
            </thead>
            <tbody>
              {PRIMARY_SOURCES.map((s) => (
                <tr key={s.id}>
                  <td className="mono">{s.id}</td>
                  <td style={{ fontWeight: 700, color: 'var(--ink)' }}>{s.source}</td>
                  <td>
                    {s.links.map((lk) => (
                      <a
                        key={lk.url}
                        href={lk.url}
                        target="_blank"
                        rel="noreferrer"
                        style={{ display: 'inline-flex', alignItems: 'center', gap: 3, marginRight: 8, color: 'var(--brand)', fontSize: 12 }}
                      >
                        {lk.label} <ExternalLink size={11} />
                      </a>
                    ))}
                  </td>
                  <td>{s.metrics}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Team & 3-Phase Plan */}
      <div className="grid-2">
        <div className="card">
          <div style={{ fontWeight: 800, fontSize: 16, marginBottom: 12 }}>Team Ownership</div>
          {TEAM_MEMBERS.map((m) => (
            <div key={m.name} style={{ marginBottom: 10, fontSize: 13 }}>
              <strong>{m.name}</strong> ({m.track}): <span style={{ color: 'var(--ink-2)' }}>{m.focus}</span>
            </div>
          ))}
        </div>

        <div className="card">
          <div style={{ fontWeight: 800, fontSize: 16, marginBottom: 12 }}>3-Phase Release Plan</div>
          {RELEASE_PHASES.map((r) => (
            <div key={r.phase} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10, fontSize: 13 }}>
              <span><strong>{r.phase}:</strong> {r.title}</span>
              <span className="pill">{r.status}</span>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
