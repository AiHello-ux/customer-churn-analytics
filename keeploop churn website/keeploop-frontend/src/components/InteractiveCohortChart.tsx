import { AnimatePresence, motion } from 'motion/react';
import { useMemo, useState } from 'react';
import { formatMoney } from '../shared/scoringEngine';
import type { CohortChartStats, CurrencyCode, DashboardChartPoint } from '../shared/types';
import {
  type LivePolicySimulationResult,
  computeWhatIfProjection,
} from '../shared/workspaceHelpers';

type ChartMode = 'trajectory' | 'drivers' | 'cost';

interface InteractiveCohortChartProps {
  title: string;
  subtitle: string;
  points: DashboardChartPoint[];
  yMaxUsers: number;
  yMaxPct: number;
  cohortCharts: CohortChartStats | null;
  currency: CurrencyCode;
  country: string;
  acceptanceRatePct: number;
  onChangeAcceptanceRate: (nextPct: number) => void;
  liveSim: LivePolicySimulationResult;
  onJumpToAtRisk?: () => void;
}

const CHART_X = [165, 340, 515, 690];
const CHART_TOP = 44;
const CHART_BOTTOM = 210;
const CHART_HEIGHT = CHART_BOTTOM - CHART_TOP; // 166px

const DRIVER_META: Record<string, { plainLabel: string; color: string; action: string }> = {
  'Billing Failure': {
    plainLabel: 'Failed Payment / UPI Renewal',
    color: '#d97706',
    action: '1-Tap UPI / Card Retry Link (₹0 discount)',
  },
  'Seasonal / Early Drop': {
    plainLabel: 'Post-Show Break (New Subscribers)',
    color: '#7c3aed',
    action: '30-Day Subscription Pause (₹0 discount)',
  },
  'Price / Tier Pressure': {
    plainLabel: 'Price Pressure on Higher Plans',
    color: '#dc2626',
    action: 'Offer Lower Monthly Plan Step-Down (₹0 discount)',
  },
  'Engagement Drop': {
    plainLabel: 'Low Watch Activity (Content Fatigue)',
    color: '#0353e9',
    action: 'Personalized Show Picks First · Small Credit Only If Needed',
  },
};

function formatAxisUsers(val: number): string {
  if (val >= 1000) {
    const k = val / 1000;
    return Number.isInteger(k) ? `${k}k` : `${k.toFixed(1)}k`;
  }
  return String(Math.round(val));
}

export function InteractiveCohortChart({
  title,
  subtitle,
  points,
  yMaxUsers,
  yMaxPct,
  cohortCharts,
  currency,
  country,
  acceptanceRatePct,
  onChangeAcceptanceRate,
  liveSim,
  onJumpToAtRisk,
}: InteractiveCohortChartProps) {
  const [mode, setMode] = useState<ChartMode>('trajectory');
  const [activePointIdx, setActivePointIdx] = useState<number>(3);
  const [hoveredDriver, setHoveredDriver] = useState<string | null>(null);

  const projection = useMemo(() => {
    const base = computeWhatIfProjection(points, acceptanceRatePct);
    if (base.points.length >= 4) {
      const currentPt = base.points[2];
      const projectedRate = Number(
        Math.max(0.3, currentPt.ratePct - liveSim.churnDropPts).toFixed(1),
      );
      const updated = [...base.points];
      updated[3] = {
        ...updated[3],
        label: 'With KeepLoop (Live)',
        ratePct: projectedRate,
        rateLabel: `${projectedRate.toFixed(1)}% (-${liveSim.churnDropPts.toFixed(1)}%)`,
        usersLabel: `${liveSim.accountsSaved.toLocaleString('en-US')} saved`,
      };
      return {
        points: updated,
        projectedRatePct: projectedRate,
        rateDropPts: liveSim.churnDropPts,
        estimatedAccountsSaved: liveSim.accountsSaved,
      };
    }
    return base;
  }, [points, acceptanceRatePct, liveSim.accountsSaved, liveSim.churnDropPts]);

  const geometry = useMemo(() => {
    const mapped = projection.points.map((pt, i) => {
      const cx = CHART_X[i] ?? CHART_X[CHART_X.length - 1];
      const barH = Math.max(12, Math.round((pt.usersCount / Math.max(1, yMaxUsers)) * CHART_HEIGHT));
      const barY = CHART_BOTTOM - barH;
      const dotY = Math.max(
        CHART_TOP,
        Math.min(
          CHART_BOTTOM,
          Math.round(CHART_BOTTOM - (pt.ratePct / Math.max(1, yMaxPct)) * CHART_HEIGHT),
        ),
      );
      const rateY = dotY <= CHART_TOP + 24 ? dotY + 20 : dotY - 14;
      return { ...pt, idx: i, cx, barH, barY, dotY, rateY };
    });

    const yPctTicks = [1, 0.75, 0.5, 0.25, 0].map((f) => ({
      y: Math.round(CHART_BOTTOM - f * CHART_HEIGHT),
      label: `${(yMaxPct * f).toFixed(1)}%`,
    }));

    const yUserTicks = [1, 0.75, 0.5, 0.25, 0].map((f) => ({
      y: Math.round(CHART_BOTTOM - f * CHART_HEIGHT),
      label: formatAxisUsers(yMaxUsers * f),
    }));

    return { mapped, yPctTicks, yUserTicks };
  }, [projection.points, yMaxPct, yMaxUsers]);

  const activePoint =
    geometry.mapped[Math.min(activePointIdx, Math.max(0, geometry.mapped.length - 1))] ?? null;

  const blanketCost = liveSim.blanket15MonthlySpend;
  const keepLoopCost = liveSim.monthlyPromoSpend;
  const monthlySavings = Math.max(0, blanketCost - keepLoopCost);
  const savingsPct = liveSim.promoSavingsPct;
  const maxCost = Math.max(blanketCost, keepLoopCost, 1);

  return (
    <section className="ws-card chart-card" aria-label="Interactive Proactive Churn Visualization">
      <div className="ws-card-head">
        <div>
          <h2 className="ws-card-title">{title}</h2>
          <p className="ws-card-sub">{subtitle}</p>
        </div>

        <div className="chart-mode-tabs" role="tablist" aria-label="Chart visualization mode">
          <button
            type="button"
            role="tab"
            id="chart-mode-trajectory"
            aria-selected={mode === 'trajectory'}
            className={`chart-mode-btn ${mode === 'trajectory' ? 'active' : ''}`}
            onClick={() => setMode('trajectory')}
          >
            Churn Forecast
          </button>
          <button
            type="button"
            role="tab"
            id="chart-mode-drivers"
            aria-selected={mode === 'drivers'}
            className={`chart-mode-btn ${mode === 'drivers' ? 'active' : ''}`}
            onClick={() => setMode('drivers')}
          >
            Why Users Leave
          </button>
          <button
            type="button"
            role="tab"
            id="chart-mode-cost"
            aria-selected={mode === 'cost'}
            className={`chart-mode-btn ${mode === 'cost' ? 'active' : ''}`}
            onClick={() => setMode('cost')}
          >
            Discount Savings
          </button>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {mode === 'trajectory' && (
          <motion.div
            key="trajectory"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22 }}
          >
            <div className="whatif-bar">
              <div className="whatif-slider-wrap">
                <label htmlFor="whatif-adoption-slider">
                  Expected Offer Acceptance: <strong className="mono">{acceptanceRatePct}%</strong>
                </label>
                <input
                  id="whatif-adoption-slider"
                  type="range"
                  min={30}
                  max={100}
                  step={5}
                  value={acceptanceRatePct}
                  onChange={(e) => onChangeAcceptanceRate(Number(e.target.value))}
                />
              </div>
              <div className="whatif-metrics">
                <span>
                  Forecast Rate:{' '}
                  <strong className="mono text-emerald">
                    {projection.projectedRatePct.toFixed(1)}%
                  </strong>
                </span>
                <span className="whatif-sep" aria-hidden="true">·</span>
                <span>
                  Reduction:{' '}
                  <strong className="mono text-emerald">
                    -{projection.rateDropPts.toFixed(1)} pts
                  </strong>
                </span>
                <span className="whatif-sep" aria-hidden="true">·</span>
                <span>
                  Saved Before Cancel:{' '}
                  <strong className="mono">
                    {liveSim.accountsSaved.toLocaleString('en-US')} accts
                  </strong>
                </span>
              </div>
            </div>

            <div className="trajectory-layout">
              <div className="svg-stage">
                <svg
                  viewBox="0 0 840 258"
                  className="svg-chart interactive-svg"
                  role="img"
                  aria-label="Proactive churn forecast versus active subscribers chart"
                >
                  <defs>
                    <linearGradient id="barGradDefault" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#cbd5e1" stopOpacity="0.9" />
                      <stop offset="100%" stopColor="#e2e8f0" stopOpacity="0.55" />
                    </linearGradient>
                    <linearGradient id="barGradActive" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#93c5fd" stopOpacity="0.95" />
                      <stop offset="100%" stopColor="#dbeafe" stopOpacity="0.65" />
                    </linearGradient>
                    <linearGradient id="barGradTarget" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#6ee7b7" stopOpacity="0.85" />
                      <stop offset="100%" stopColor="#d1fae5" stopOpacity="0.55" />
                    </linearGradient>
                  </defs>

                  {geometry.yPctTicks.map((t, i) => (
                    <g key={t.y}>
                      <line x1="64" y1={t.y} x2="770" y2={t.y} className="grid-line" />
                      <text x="54" y={t.y + 4} className="axis-txt mono" textAnchor="end">
                        {t.label}
                      </text>
                      <text x="780" y={t.y + 4} className="axis-txt mono" textAnchor="start">
                        {geometry.yUserTicks[i]?.label}
                      </text>
                    </g>
                  ))}

                  {activePoint && (
                    <line
                      x1={activePoint.cx}
                      y1={CHART_TOP - 8}
                      x2={activePoint.cx}
                      y2={CHART_BOTTOM}
                      stroke={activePoint.isTarget ? '#10b981' : '#3b82f6'}
                      strokeWidth="1.5"
                      strokeDasharray="4 4"
                      opacity="0.5"
                    />
                  )}

                  {geometry.mapped.map((pt) => {
                    const isSelected = activePoint?.idx === pt.idx;
                    const fillUrl = pt.isTarget
                      ? 'url(#barGradTarget)'
                      : isSelected
                        ? 'url(#barGradActive)'
                        : 'url(#barGradDefault)';
                    return (
                      <g
                        key={`bar-${pt.idx}`}
                        className="chart-hit-col"
                        onMouseEnter={() => setActivePointIdx(pt.idx)}
                        onClick={() => setActivePointIdx(pt.idx)}
                        role="button"
                        tabIndex={0}
                        aria-label={`Inspect ${pt.label}: ${pt.usersLabel}, ${pt.rateLabel}`}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setActivePointIdx(pt.idx);
                          }
                        }}
                      >
                        <rect
                          x={pt.cx - 56}
                          y={CHART_TOP - 12}
                          width="112"
                          height={CHART_HEIGHT + 44}
                          fill="transparent"
                        />
                        <motion.rect
                          x={pt.cx - 40}
                          width="80"
                          rx="8"
                          fill={fillUrl}
                          stroke={isSelected ? (pt.isTarget ? '#059669' : '#2563eb') : 'transparent'}
                          strokeWidth={isSelected ? '2' : '0'}
                          initial={{ y: CHART_BOTTOM, height: 0 }}
                          animate={{ y: pt.barY, height: pt.barH }}
                          transition={{ duration: 0.4, delay: pt.idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
                        />
                        <text
                          x={pt.cx}
                          y={CHART_BOTTOM - 10}
                          className={`bar-label mono ${pt.isTarget ? 'bar-label-green' : ''}`}
                          textAnchor="middle"
                        >
                          {pt.usersLabel}
                        </text>
                        <text
                          x={pt.cx}
                          y="234"
                          className={`axis-txt ${isSelected ? 'axis-txt-active' : ''}`}
                          textAnchor="middle"
                        >
                          {pt.label}
                        </text>
                      </g>
                    );
                  })}

                  {geometry.mapped.length >= 3 && (
                    <motion.path
                      d={geometry.mapped
                        .slice(0, 3)
                        .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.cx} ${p.dotY}`)
                        .join(' ')}
                      fill="none"
                      stroke="#0353e9"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                    />
                  )}

                  {geometry.mapped.length >= 4 && (
                    <motion.line
                      x1={geometry.mapped[2].cx}
                      y1={geometry.mapped[2].dotY}
                      x2={geometry.mapped[3].cx}
                      y2={geometry.mapped[3].dotY}
                      stroke="#059669"
                      strokeWidth="3"
                      strokeDasharray="6 5"
                      strokeLinecap="round"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.3, delay: 0.2 }}
                    />
                  )}

                  {geometry.mapped.map((pt) => {
                    const isSelected = activePoint?.idx === pt.idx;
                    const fill = pt.isTarget ? '#059669' : pt.isPeak ? '#dc2626' : '#0353e9';
                    const lblClass = pt.isTarget
                      ? 'pt-label pt-green'
                      : pt.isPeak
                        ? 'pt-label pt-red'
                        : 'pt-label';
                    return (
                      <g
                        key={`pt-${pt.idx}`}
                        className="chart-hit-col"
                        onMouseEnter={() => setActivePointIdx(pt.idx)}
                        onClick={() => setActivePointIdx(pt.idx)}
                      >
                        {isSelected && (
                          <circle cx={pt.cx} cy={pt.dotY} r="11" fill={fill} opacity="0.16" />
                        )}
                        <motion.circle
                          cx={pt.cx}
                          cy={pt.dotY}
                          r={isSelected ? 6.5 : 5.2}
                          fill={fill}
                          stroke="#ffffff"
                          strokeWidth="2.4"
                          animate={{ cy: pt.dotY, r: isSelected ? 6.5 : 5.2 }}
                          transition={{ duration: 0.25 }}
                        />
                        <text
                          x={pt.cx}
                          y={pt.rateY}
                          className={`${lblClass} mono`}
                          textAnchor="middle"
                        >
                          {pt.rateLabel}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              {activePoint && (
                <div className={`chart-tooltip-panel ${activePoint.isTarget ? 'is-target' : ''}`}>
                  <div className="tooltip-kicker">
                    {activePoint.isTarget
                      ? 'Live Simulation Output'
                      : activePoint.isPeak
                        ? 'Upcoming Churn Exposure'
                        : 'Historical Cohort Point'}
                  </div>
                  <h3 className="tooltip-title">{activePoint.label}</h3>

                  <div className="tooltip-metrics">
                    <div className="tooltip-stat">
                      <span>{activePoint.isTarget ? 'Accounts Retained' : 'Active Subscribers'}</span>
                      <strong className="mono">
                        {(activePoint.isTarget
                          ? liveSim.accountsSaved
                          : activePoint.usersCount
                        ).toLocaleString('en-US')}
                      </strong>
                    </div>
                    <div className="tooltip-stat">
                      <span>{activePoint.isTarget ? 'Simulated Rate' : 'At-Risk Rate'}</span>
                      <strong
                        className={`mono ${activePoint.isTarget ? 'text-emerald' : activePoint.isPeak ? 'text-crimson' : ''}`}
                      >
                        {activePoint.ratePct.toFixed(1)}%
                      </strong>
                    </div>
                  </div>

                  <p className="tooltip-note">
                    {activePoint.isTarget
                      ? `With your current live toggles and ${acceptanceRatePct}% acceptance, KeepLoop retains ${liveSim.accountsSaved.toLocaleString('en-US')} ${country} subscribers before renewal—saving ${formatMoney(liveSim.annualRevenueSaved, currency)}/yr.`
                      : `Hover or click any column to compare past cohort size with proactive upcoming churn alerts in ${country}.`}
                  </p>

                  {onJumpToAtRisk && (
                    <button
                      type="button"
                      className="tooltip-action-btn"
                      onClick={onJumpToAtRisk}
                    >
                      See Upcoming Likely Churners →
                    </button>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        )}

        {mode === 'drivers' && (
          <motion.div
            key="drivers"
            className="drivers-view"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22 }}
          >
            {cohortCharts && cohortCharts.driverBreakdown.length > 0 ? (
              <div className="drivers-list">
                {cohortCharts.driverBreakdown.map((item, idx) => {
                  const meta = DRIVER_META[item.driver] ?? {
                    plainLabel: item.driver,
                    color: '#2563eb',
                    action: 'Targeted retention action',
                  };
                  const isActive = hoveredDriver === item.driver;
                  return (
                    <div
                      key={item.driver}
                      className={`driver-row ${isActive ? 'active' : ''}`}
                      onMouseEnter={() => setHoveredDriver(item.driver)}
                      onMouseLeave={() => setHoveredDriver(null)}
                    >
                      <div className="driver-row-top">
                        <div>
                          <strong className="driver-name">{meta.plainLabel}</strong>
                          <span className="driver-rule">Recommended action: {meta.action}</span>
                        </div>
                        <div className="driver-nums mono">
                          <strong>{item.count.toLocaleString('en-US')} subscribers</strong>
                          <span>{item.pct.toFixed(1)}% of likely churn</span>
                        </div>
                      </div>
                      <div className="driver-track">
                        <motion.div
                          className="driver-fill"
                          style={{ background: meta.color }}
                          initial={{ width: 0 }}
                          animate={{ width: `${Math.max(4, item.pct)}%` }}
                          transition={{ duration: 0.45, delay: idx * 0.06, ease: [0.16, 1, 0.3, 1] }}
                        />
                      </div>
                      <div className="driver-foot">
                        <span>Discount spend needed for this group:</span>
                        <strong className="mono">{formatMoney(item.totalCouponCost, currency)}/mo</strong>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="panel-desc">Loading churn reasons…</p>
            )}
          </motion.div>
        )}

        {mode === 'cost' && (
          <motion.div
            key="cost"
            className="cost-view"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22 }}
          >
            <div className="cost-compare-grid">
              <div className="cost-bars-panel">
                <div className="cost-bar-item">
                  <div className="cost-bar-head">
                    <span>Blanket 15% Discount (To Every Likely Churner)</span>
                    <strong className="mono text-crimson">
                      {formatMoney(blanketCost, currency)}/mo
                    </strong>
                  </div>
                  <div className="cost-track">
                    <motion.div
                      className="cost-fill cost-fill-red"
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.round((blanketCost / maxCost) * 100)}%` }}
                      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                    />
                  </div>
                  <small>Annualized discount spend: {formatMoney(blanketCost * 12, currency)}/yr</small>
                </div>

                <div className="cost-bar-item">
                  <div className="cost-bar-head">
                    <span>Your Live KeepLoop Strategy (Simulated)</span>
                    <strong className="mono text-emerald">
                      {formatMoney(keepLoopCost, currency)}/mo
                    </strong>
                  </div>
                  <div className="cost-track">
                    <motion.div
                      className="cost-fill cost-fill-green"
                      initial={{ width: 0 }}
                      animate={{
                        width: `${keepLoopCost === 0 ? 3 : Math.max(4, Math.round((keepLoopCost / maxCost) * 100))}%`,
                      }}
                      transition={{ duration: 0.4, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
                    />
                  </div>
                  <small>Annualized discount spend: {formatMoney(keepLoopCost * 12, currency)}/yr</small>
                </div>
              </div>

              <div className="cost-savings-callout">
                <span className="cost-savings-label">Promo Budget Preserved (Live)</span>
                <strong className="cost-savings-big mono">
                  {formatMoney(monthlySavings * 12, currency)}/yr
                </strong>
                <p>
                  Saves <strong className="mono">{savingsPct.toFixed(1)}%</strong> (
                  {formatMoney(monthlySavings, currency)}/mo) compared to offering a flat 15%
                  discount to every flagged {country} subscriber.
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
