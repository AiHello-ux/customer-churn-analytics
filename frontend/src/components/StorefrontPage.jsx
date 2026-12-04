import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  ShieldCheck,
  Lock,
  Play,
  ExternalLink,
  CheckCircle2,
} from 'lucide-react';
import {
  ASIA_APAC_BENCHMARKS,
  CHURN_SENSITIVITY_SCENARIOS,
  INDIA_BENCHMARKS,
  INDIA_MARKET_SIGNALS,
  INDIA_OTT_COMPETITORS,
  INDIA_SEGMENTS,
  JOURNEYS,
  PRESET_SUBSCRIBERS,
  PRIMARY_SOURCES,
  RELEASE_PHASES,
  TEAM_MEMBERS,
} from '../data/retentionData';
import { calculateLeverEconomics, evaluateSubscriber } from '../engine/decisionEngine';

export default function StorefrontPage({
  onGoLogin,
  onOpenWorkspacePreset,
  onPreviewEndUser,
}) {
  const [heroPresetId, setHeroPresetId] = useState('price_sensitive');
  const [roiChurnCutBps, setRoiChurnCutBps] = useState(100);
  const [roiSegmentId, setRoiSegmentId] = useState('BLENDED');
  const [baselineRate, setBaselineRate] = useState(4.0);

  const heroPreset =
    PRESET_SUBSCRIBERS.find((p) => p.id === heroPresetId) || PRESET_SUBSCRIBERS[0];
  const heroEval = useMemo(() => evaluateSubscriber(heroPreset), [heroPreset]);

  const roiSegment = INDIA_SEGMENTS.find((r) => r.id === roiSegmentId) || INDIA_SEGMENTS[4];
  const roiSubsM = INDIA_BENCHMARKS.estSubsMidpointM;
  const roiArmInr = roiSegment.armInr;
  const econ = useMemo(
    () =>
      calculateLeverEconomics({
        subsM: roiSubsM,
        armInr: roiArmInr,
        baselineMonthlyChurnPct: baselineRate,
        reductionBps: roiChurnCutBps,
      }),
    [roiSubsM, roiArmInr, baselineRate, roiChurnCutBps]
  );

  return (
    <div>
      {/* Top Bar */}
      <header className="site-nav">
        <div className="site-nav-inner">
          <div className="brand-lockup" onClick={() => window.scrollTo(0, 0)}>
            <div className="brand-mark">R</div>
            <div>
              <div style={{ fontWeight: 800, fontSize: 16, letterSpacing: '-0.02em' }}>
                RetentionOS India
              </div>
              <div style={{ fontSize: 11, color: 'var(--muted)', fontWeight: 600 }}>
                B2B OTT Retention Decision Engine (Netflix India &amp; APAC Case)
              </div>
            </div>
          </div>

          <nav className="nav-links">
            <a href="#how">Decision Rules</a>
            <a href="#journeys">Customer Journeys</a>
            <a href="#data">India &amp; APAC Data</a>
            <a href="#sources">Team &amp; Sources</a>
          </nav>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button className="btn sm" onClick={onGoLogin}>
              <Lock size={14} /> Sign In
            </button>
            <button className="btn brand sm" onClick={() => onOpenWorkspacePreset(heroPresetId)}>
              Open Workspace <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="hero-section">
        <div className="container hero-grid">
          <div>
            <span className="pill brand">
              Enterprise B2B Workflow Platform (ServiceNow Model for Indian OTT)
            </span>
            <h1 className="hero-h1">
              Retain Indian OTT subscribers without wasting cash discounts.
            </h1>
            <p className="hero-lead">
              Built for <strong>Growth, Product Monetization, and Payments teams</strong> across India and
              Asia-Pacific streaming platforms. Before an account cancels or fails billing, one automated{' '}
              <strong>0–100 score</strong> decides whether to offer the <strong>₹199 Basic</strong> or{' '}
              <strong>₹149 Mobile</strong> plan, retry via <strong>NPCI UPI AutoPay</strong>, pause a
              short-tenure account, or say No.
            </p>

            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 24 }}>
              <button className="btn primary" onClick={onGoLogin}>
                Sign In to Workspace <ArrowRight size={16} />
              </button>
              <button
                className="btn"
                onClick={() => onPreviewEndUser(heroPreset, heroEval)}
              >
                <Play size={15} /> Preview Customer Prompt
              </button>
            </div>

            <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap', fontSize: 13, color: 'var(--ink-2)' }}>
              <span>
                <strong className="mono">₹3,769 Cr</strong> FY25 India Revenue (RoC / MCA)
              </span>
              <span>
                <strong className="mono">148.2M</strong> Active Paid India OTT Subs (Ormax)
              </span>
              <span>
                <strong className="mono">30%</strong> APAC Share of Net Adds (MPA)
              </span>
            </div>
          </div>

          {/* Interactive Subscriber Decision Engine Preview */}
          <div className="card" style={{ borderColor: '#cbd5e1', padding: 22 }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 12,
              }}
            >
              <div>
                <div className="mono" style={{ fontSize: 11, fontWeight: 700, color: 'var(--brand)' }}>
                  SUBSCRIBER DECISION ENGINE (INR)
                </div>
                <div style={{ fontSize: 15.5, fontWeight: 800 }}>
                  Select a Profile to Inspect the Automated Decision
                </div>
              </div>
              <span className="pill green">Yes vs. No</span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 16 }}>
              {PRESET_SUBSCRIBERS.map((p) => (
                <button
                  key={p.id}
                  className={`btn sm ${heroPresetId === p.id ? 'active' : ''}`}
                  style={{ justifyContent: 'flex-start', textAlign: 'left' }}
                  onClick={() => setHeroPresetId(p.id)}
                >
                  {p.name}
                </button>
              ))}
            </div>

            <div
              style={{
                background: '#0f172a',
                color: '#ffffff',
                borderRadius: 14,
                padding: 18,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 10,
                }}
              >
                <span
                  className="mono"
                  style={{
                    fontSize: 11.5,
                    fontWeight: 700,
                    color: heroEval.gateBlocked ? '#fca5a5' : '#6ee7b7',
                  }}
                >
                  {heroEval.decisionBadge}
                </span>
                <span className="mono" style={{ fontSize: 20, fontWeight: 800 }}>
                  {heroEval.gateBlocked ? 'EXCLUDED' : `${heroEval.score}/100`}
                </span>
              </div>

              <div style={{ fontSize: 16, fontWeight: 800, marginBottom: 6 }}>
                {heroEval.actionHeadline}
              </div>
              <p style={{ fontSize: 13, color: '#cbd5e1', marginBottom: 14 }}>
                {heroEval.actionDetail}
              </p>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  borderTop: '1px solid rgba(255,255,255,0.12)',
                  paddingTop: 12,
                  fontSize: 12.5,
                }}
              >
                <div>
                  <span style={{ color: '#94a3b8' }}>Expected Saved Revenue: </span>
                  <strong className="mono" style={{ color: '#34d399' }}>
                    +₹{heroEval.netRetainedMrrInr.toFixed(0)}/mo
                  </strong>
                  <span style={{ color: '#94a3b8', marginLeft: 10 }}>Discount Cost: </span>
                  <strong className="mono">₹{heroEval.offerCost.toFixed(0)}</strong>
                </div>
                <button
                  className="btn sm brand"
                  onClick={() => onPreviewEndUser(heroPreset, heroEval)}
                >
                  Preview Prompt
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Primary Data Trust Strip */}
      <div style={{ background: 'var(--bg-soft)', borderBottom: '1px solid var(--border)', padding: '14px 0' }}>
        <div
          className="container"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
            fontSize: 12.5,
            color: 'var(--ink-2)',
          }}
        >
          <span className="pill green">
            <ShieldCheck size={13} /> Verified India &amp; APAC Sources Only
          </span>
          <span className="mono">RoC / MCA India (₹3,769 Cr)</span>
          <span className="mono">Ormax OTT Report 2025</span>
          <span className="mono">RBI e-Mandate &amp; NPCI UPI</span>
          <span className="mono">Media Partners Asia (MPA)</span>
          <span className="mono">FICCI-EY &amp; Deloitte India</span>
        </div>
      </div>

      {/* Decision Rules */}
      <section id="how" className="section">
        <div className="container">
          <div className="section-head">
            <span className="pill">DAY 4 DECISION FRAMEWORK</span>
            <h2 className="section-title">
              Should We Offer an Incentive to Keep a Customer? (Yes vs. No)
            </h2>
            <p className="section-desc">
              Across <strong>16M+</strong> Netflix India subscribers and <strong>148.2M</strong> paid
              Indian OTT subscriptions, teams cannot review accounts manually or give blanket coupons.
              The engine applies four clear rules before renewal:
            </p>
          </div>

          <div className="grid-4">
            <div className="card">
              <span className="pill red" style={{ marginBottom: 12 }}>STEP 1 · RBI / UPI GATE</span>
              <h3 style={{ fontSize: 16.5, fontWeight: 800, marginBottom: 8 }}>
                Exclude Mandate Failures from Discounts
              </h3>
              <p style={{ fontSize: 13.5, color: 'var(--ink-2)' }}>
                RBI e-mandate card rules cause <strong>20%–30%+</strong> recurring failures, while UPI
                mandates fail when paused in PhonePe/GPay. Give <strong>₹0 discount</strong> and send
                a 24-hr WhatsApp alert + UPI AutoPay retry (<strong>&lt;1%</strong> technical decline).
              </p>
            </div>

            <div className="card">
              <span className="pill purple" style={{ marginBottom: 12 }}>STEP 2 · EARLY-CHURN GATE</span>
              <h3 style={{ fontSize: 16.5, fontWeight: 800, marginBottom: 8 }}>
                Exclude Short-Tenure Repeat Cancelers
              </h3>
              <p style={{ fontSize: 13.5, color: 'var(--ink-2)' }}>
                Indian OTT platforms see heavy churn inside <strong>1–3 months</strong> after cricket or
                film premieres. Accounts with <strong>&lt;3 months tenure</strong> or{' '}
                <strong>&gt;=3 cancels</strong> receive a <strong>₹0 Pause</strong> or Jio/Airtel bundle path.
              </p>
            </div>

            <div className="card">
              <span className="pill brand" style={{ marginBottom: 12 }}>STEP 3 · 0–100 SCORE</span>
              <h3 style={{ fontSize: 16.5, fontWeight: 800, marginBottom: 8 }}>
                Automated 0–100 Retention Score
              </h3>
              <p style={{ fontSize: 13.5, color: 'var(--ink-2)' }}>
                Combines cancel intent (<strong>15 pts</strong>), viewing drop &amp; INR plan tier (
                <strong>35 pts</strong>), JioHotstar/Prime price gap &amp; CTV usage (<strong>25 pts</strong>),
                and price sensitivity (<strong>25 pts</strong>) into one score.
              </p>
            </div>

            <div className="card">
              <span className="pill green" style={{ marginBottom: 12 }}>STEP 4 · OFFER ROUTING</span>
              <h3 style={{ fontSize: 16.5, fontWeight: 800, marginBottom: 8 }}>
                Plain-Language Action by Score Band
              </h3>
              <p style={{ fontSize: 13.5, color: 'var(--ink-2)' }}>
                <strong>Score 65+ (Yes):</strong> Switch ₹499/₹649 accounts to{' '}
                <strong>₹199 Basic</strong> or <strong>₹149 Mobile</strong>, or size a temporary credit.{' '}
                <strong>40–64:</strong> Show local releases (<strong>₹0</strong>).{' '}
                <strong>&lt;40 (No):</strong> Protect margin.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4 Quantified Customer Journeys */}
      <section id="journeys" className="section soft">
        <div className="container">
          <div className="section-head">
            <span className="pill amber">CUSTOMER JOURNEYS (INDIA &amp; APAC)</span>
            <h2 className="section-title">
              Four Quantified User Journeys (Step-by-Step)
            </h2>
            <p className="section-desc">
              Each journey separates high-ROI plan switches from RBI/UPI billing fixes and early-month event exits.
            </p>
          </div>

          <div className="grid-2">
            {JOURNEYS.map((j) => (
              <div key={j.id} className="card" style={{ borderLeft: `4px solid ${j.accent}` }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 8,
                    gap: 8,
                    flexWrap: 'wrap',
                  }}
                >
                  <div style={{ fontWeight: 800, fontSize: 17 }}>
                    {j.id} · {j.title}
                  </div>
                  <span className="pill">{j.badge}</span>
                </div>
                <p style={{ fontSize: 13.5, color: 'var(--ink-2)', marginBottom: 14 }}>{j.summary}</p>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 14 }}>
                  {j.frames.map((f) => (
                    <div
                      key={f.step}
                      style={{
                        background: 'var(--bg-soft)',
                        border: '1px solid var(--border)',
                        borderRadius: 9,
                        padding: '8px 10px',
                        fontSize: 12.5,
                      }}
                    >
                      <div style={{ fontWeight: 700, color: 'var(--ink)' }}>{f.step}</div>
                      <div style={{ color: 'var(--muted)' }}>{f.detail}</div>
                    </div>
                  ))}
                </div>
                <button
                  className="btn sm"
                  onClick={() => onOpenWorkspacePreset(j.presetId)}
                >
                  Open {j.id} in Workspace <ArrowRight size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* India & APAC Market Signals, INR Plans, Competitors & Lever 1 ROI */}
      <section id="data" className="section">
        <div className="container">
          <div className="section-head">
            <span className="pill green">VERIFIED INDIA &amp; ASIA-PACIFIC BENCHMARKS</span>
            <h2 className="section-title">
              Netflix India FY25 Scale, Asia-Pacific Growth, Plans &amp; Retention ROI
            </h2>
            <p className="section-desc">
              Retaining existing subscribers (<strong>Lever 1</strong>) protects far more profit than
              shaving small offer amounts (<strong>Lever 2</strong>). Against{' '}
              <strong>₹3,769 Cr</strong> FY25 operating revenue and <strong>₹85 Cr</strong> net profit,
              preventing unnecessary exits preserves high-margin subscription income while cutting
              wasteful promo spend on RBI/UPI billing fails.
            </p>
          </div>

          {/* 6 India & APAC Market Signal Cards */}
          <div className="grid-3" style={{ marginBottom: 24 }}>
            {INDIA_MARKET_SIGNALS.map((sig) => (
              <div key={sig.label} className="card" style={{ padding: 16, borderTop: `3px solid ${sig.color}` }}>
                <div className="mono" style={{ fontSize: 11, fontWeight: 700, color: sig.color }}>
                  {sig.label.toUpperCase()}
                </div>
                <div className="mono" style={{ fontSize: 20, fontWeight: 800, margin: '6px 0' }}>
                  {sig.value}
                </div>
                <div style={{ fontSize: 12.5, color: 'var(--ink-2)' }}>{sig.detail}</div>
              </div>
            ))}
          </div>

          {/* Interactive Lever 1 Business Case Calculator (INR Crores) */}
          <div className="card" style={{ marginBottom: 24, background: 'var(--bg-soft)' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 12,
                marginBottom: 16,
              }}
            >
              <div>
                <div className="mono" style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--brand)' }}>
                  AS-IS VS. TARGET ROI CALCULATOR (ROC INDIA FY25 BASE: 14M AVG SUBS)
                </div>
                <div style={{ fontSize: 18, fontWeight: 800 }}>
                  Model Churn Reduction by Indian Plan Tier &amp; Monthly Churn Rate
                </div>
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {INDIA_SEGMENTS.map((r) => (
                  <button
                    key={r.id}
                    className={`btn sm ${roiSegmentId === r.id ? 'active' : ''}`}
                    onClick={() => setRoiSegmentId(r.id)}
                  >
                    {r.id} (₹{r.armInr})
                  </button>
                ))}
              </div>
            </div>

            <div className="grid-2" style={{ gap: 16, marginBottom: 16 }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 700, marginBottom: 4 }}>
                  <span>Modeled Monthly Churn (2.0% Steady to 6.0% Event Spike)</span>
                  <span className="mono">{baselineRate.toFixed(1)}%</span>
                </div>
                <input
                  type="range"
                  min="2.0"
                  max="6.0"
                  step="0.5"
                  value={baselineRate}
                  onChange={(e) => setBaselineRate(Number(e.target.value))}
                />
              </div>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 700, marginBottom: 4 }}>
                  <span>Target Reduction ({roiSegment.label} · {roiSubsM}M subs @ ₹{roiArmInr}/mo)</span>
                  <span className="mono" style={{ color: 'var(--emerald)' }}>-{roiChurnCutBps} bps</span>
                </div>
                <input
                  type="range"
                  min="20"
                  max="150"
                  step="10"
                  value={roiChurnCutBps}
                  onChange={(e) => setRoiChurnCutBps(Number(e.target.value))}
                />
              </div>
            </div>

            <div className="grid-3">
              <div className="card" style={{ padding: 16 }}>
                <div className="mono" style={{ fontSize: 11, color: 'var(--red)', fontWeight: 700 }}>
                  AS-IS ANNUAL REVENUE EXPOSED
                </div>
                <div className="mono" style={{ fontSize: 24, fontWeight: 800, margin: '6px 0' }}>
                  ₹{econ.annualArrExposedCr.toFixed(2)} Cr/yr
                </div>
                <div style={{ fontSize: 12.5, color: 'var(--muted)' }}>
                  {econ.monthlyExitsM.toFixed(2)}M exits/mo (₹{econ.monthlyMrrExposedCr.toFixed(2)} Cr/mo)
                </div>
              </div>

              <div className="card" style={{ padding: 16 }}>
                <div className="mono" style={{ fontSize: 11, color: 'var(--brand)', fontWeight: 700 }}>
                  ANNUAL TARGET SAVED (-{roiChurnCutBps} BPS)
                </div>
                <div className="mono" style={{ fontSize: 24, fontWeight: 800, color: 'var(--brand)', margin: '6px 0' }}>
                  +₹{econ.annualRevSavedCr.toFixed(2)} Cr/yr
                </div>
                <div style={{ fontSize: 12.5, color: 'var(--muted)' }}>
                  +{econ.annualSubsSavedM.toFixed(2)}M subscriber-years retained
                </div>
              </div>

              <div className="card" style={{ padding: 16 }}>
                <div className="mono" style={{ fontSize: 11, color: 'var(--emerald)', fontWeight: 700 }}>
                  12-MONTH COMPOUNDED COHORT SAVED
                </div>
                <div className="mono" style={{ fontSize: 24, fontWeight: 800, color: 'var(--emerald)', margin: '6px 0' }}>
                  +₹{econ.cohortRev12Cr.toFixed(2)} Cr
                </div>
                <div style={{ fontSize: 12.5, color: 'var(--muted)' }}>
                  +{econ.avgMonthlyBaseGainM.toFixed(2)}M avg active subscribers preserved
                </div>
              </div>
            </div>
          </div>

          {/* Verified India Plan Tiers */}
          <div style={{ marginBottom: 24 }}>
            <h3 style={{ fontSize: 18, fontWeight: 800, marginBottom: 12 }}>
              Verified Netflix India Plan Tiers &amp; Retention Roles (INR)
            </h3>
            <div className="grid-4">
              {INDIA_SEGMENTS.filter((s) => s.id !== 'BLENDED').map((tier) => (
                <div key={tier.id} className="card" style={{ padding: 16 }}>
                  <div style={{ fontWeight: 800, fontSize: 15.5 }}>{tier.label}</div>
                  <div className="mono" style={{ fontSize: 24, fontWeight: 800, color: 'var(--brand)', margin: '6px 0' }}>
                    ₹{tier.armInr}/mo
                  </div>
                  <div className="pill" style={{ marginBottom: 10 }}>{tier.screenType}</div>
                  <div style={{ fontSize: 12.5, color: 'var(--ink-2)' }}>{tier.yoyNote}</div>
                </div>
              ))}
            </div>
          </div>

          {/* India OTT Competitors + Asia-Pacific Regional Table */}
          <div className="grid-2" style={{ marginBottom: 24 }}>
            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
              <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border)', fontWeight: 800, fontSize: 15.5 }}>
                Indian OTT Competitors &amp; Telecom Bundles (2025–2026)
              </div>
              <div style={{ overflowX: 'auto' }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Platform</th>
                      <th>Entry Tier</th>
                      <th>All-Device</th>
                      <th>Premium</th>
                      <th>Bundling</th>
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
              <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border)', fontWeight: 800, fontSize: 15.5 }}>
                Asia-Pacific (APAC) Regional Streaming Benchmarks (MPA 2025)
              </div>
              <div style={{ overflowX: 'auto' }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Market</th>
                      <th>Scale &amp; Growth</th>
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

          {/* Monthly Churn Sensitivity Table */}
          <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border)', fontWeight: 800, fontSize: 15.5 }}>
              Modeled Monthly Churn Sensitivity on Netflix India FY25 Base (₹3,769 Cr/yr = ₹314.08 Cr/mo)
            </div>
            <div style={{ overflowX: 'auto' }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Monthly Rate</th>
                    <th>12-Mo Compounded</th>
                    <th>Exits / Month</th>
                    <th>MRR Exposed / Mo</th>
                    <th>Annual Exit ARR</th>
                    <th>India Benchmark Basis</th>
                  </tr>
                </thead>
                <tbody>
                  {CHURN_SENSITIVITY_SCENARIOS.map((s) => (
                    <tr key={s.ratePct}>
                      <td className="mono" style={{ fontWeight: 800 }}>{s.ratePct}</td>
                      <td className="mono">{s.annualizedPct}</td>
                      <td className="mono">{s.monthlyExits}</td>
                      <td className="mono">{s.mrrExposed}</td>
                      <td className="mono" style={{ color: 'var(--red)', fontWeight: 700 }}>{s.arrExposed}</td>
                      <td>{s.context}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* Team, Release Plan & Primary Sources */}
      <section id="sources" className="section soft">
        <div className="container">
          <div className="grid-2" style={{ marginBottom: 24 }}>
            <div className="card">
              <span className="pill" style={{ marginBottom: 10 }}>TEAM OWNERSHIP (BYOX 2026)</span>
              <h3 style={{ fontSize: 20, fontWeight: 800, marginBottom: 14 }}>
                Research &amp; Frontend Ownership
              </h3>
              <div className="grid-2" style={{ gap: 10 }}>
                {TEAM_MEMBERS.map((m) => (
                  <div
                    key={m.name}
                    style={{
                      background: 'var(--bg-soft)',
                      border: '1px solid var(--border)',
                      borderRadius: 10,
                      padding: 12,
                    }}
                  >
                    <div style={{ fontWeight: 800, fontSize: 15 }}>{m.name}</div>
                    <div className="mono" style={{ fontSize: 11, color: m.color, fontWeight: 700, margin: '2px 0 4px' }}>
                      {m.track}
                    </div>
                    <div style={{ fontSize: 12.5, color: 'var(--ink-2)' }}>{m.focus}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="card">
              <span className="pill amber" style={{ marginBottom: 10 }}>RELEASE PLAN</span>
              <h3 style={{ fontSize: 20, fontWeight: 800, marginBottom: 14 }}>
                Three-Phase Product Roadmap
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {RELEASE_PHASES.map((rp) => (
                  <div
                    key={rp.phase}
                    style={{
                      background: 'var(--bg-soft)',
                      border: '1px solid var(--border)',
                      borderRadius: 10,
                      padding: '10px 12px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 12,
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 14 }}>
                        {rp.phase}: {rp.title}
                      </div>
                      <div style={{ fontSize: 12.5, color: 'var(--muted)' }}>{rp.items[0]}</div>
                    </div>
                    <span
                      className="pill"
                      style={{ borderColor: rp.color, color: rp.color }}
                    >
                      {rp.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <div
              style={{
                padding: '16px 20px',
                borderBottom: '1px solid var(--border)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 10,
              }}
            >
              <div>
                <div style={{ fontWeight: 800, fontSize: 16 }}>
                  Verified India &amp; Asia-Pacific Primary Sources (Zero Kaggle Data)
                </div>
                <div style={{ fontSize: 13, color: 'var(--muted)' }}>
                  All metrics trace to RoC India filings, Ormax Media, RBI, NPCI UPI AutoPay, Media Partners Asia, and playback QoE studies.
                </div>
              </div>
              <span className="pill green">
                <CheckCircle2 size={13} /> 7 Verified Source Groups
              </span>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Primary Source</th>
                    <th>Verified Links</th>
                    <th>Metrics Used</th>
                    <th>Scope &amp; Limits</th>
                  </tr>
                </thead>
                <tbody>
                  {PRIMARY_SOURCES.map((s) => (
                    <tr key={s.id}>
                      <td className="mono">{s.id}</td>
                      <td style={{ fontWeight: 700, color: 'var(--ink)', minWidth: 180 }}>{s.source}</td>
                      <td style={{ minWidth: 165 }}>
                        {s.links.map((lk) => (
                          <a
                            key={lk.url}
                            href={lk.url}
                            target="_blank"
                            rel="noreferrer"
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 3,
                              marginRight: 8,
                              marginBottom: 4,
                              color: 'var(--brand)',
                              fontSize: 12,
                            }}
                          >
                            {lk.label} <ExternalLink size={11} />
                          </a>
                        ))}
                      </td>
                      <td>{s.metrics}</td>
                      <td>{s.scope}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ padding: '26px 0', background: '#0f172a', color: '#cbd5e1', fontSize: 13 }}>
        <div
          className="container"
          style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}
        >
          <div>
            <strong style={{ color: '#ffffff' }}>RetentionOS India</strong> · B2B Streaming Retention Platform (Netflix India &amp; APAC Case Study · Primary Sources Only)
          </div>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <button className="btn sm" onClick={onGoLogin}>Sign In</button>
            <span className="mono" style={{ fontSize: 12 }}>Phase 2 Visual Prototype</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
