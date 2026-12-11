import {
  ArrowRight,
  FileBarChart2,
  RotateCcw,
  Sliders,
  SlidersHorizontal,
  TrendingDown,
  Users,
} from 'lucide-react';
import { motion } from 'motion/react';
import { formatMoney } from '../shared/scoringEngine';
import type { CohortChartStats, DashboardPayload, FlaggedAccount } from '../shared/types';
import {
  DEFAULT_POLICY_CONFIG,
  type LivePolicySimulationResult,
  type PolicySimulationConfig,
  type UserRole,
} from '../shared/workspaceHelpers';
import { InteractiveCohortChart } from './InteractiveCohortChart';
import type { WorkspaceSection } from './WorkspaceSidebar';

interface OverviewPageProps {
  dashboard: DashboardPayload;
  flaggedAccounts: FlaggedAccount[];
  cohortCharts: CohortChartStats | null;
  userRole: UserRole;
  sourceLabel: string;
  policyConfig: PolicySimulationConfig;
  liveSim: LivePolicySimulationResult;
  onChangePolicyConfig: (next: PolicySimulationConfig) => void;
  onNavigate: (section: WorkspaceSection) => void;
}

export function OverviewPage({
  dashboard,
  cohortCharts,
  userRole,
  sourceLabel,
  policyConfig,
  liveSim,
  onChangePolicyConfig,
  onNavigate,
}: OverviewPageProps) {
  const isExecutive = userRole === 'executive';
  const flaggedPct =
    dashboard.audit.eligibleDirectBilled > 0
      ? ((dashboard.audit.flaggedCount / dashboard.audit.eligibleDirectBilled) * 100).toFixed(1)
      : '0.0';

  const isCustomSim =
    policyConfig.enablePaymentRetry !== DEFAULT_POLICY_CONFIG.enablePaymentRetry ||
    policyConfig.enablePauseFlow !== DEFAULT_POLICY_CONFIG.enablePauseFlow ||
    policyConfig.enableTierStepDown !== DEFAULT_POLICY_CONFIG.enableTierStepDown ||
    policyConfig.enableTargetedCredit !== DEFAULT_POLICY_CONFIG.enableTargetedCredit ||
    policyConfig.acceptanceRatePct !== DEFAULT_POLICY_CONFIG.acceptanceRatePct ||
    policyConfig.maxDiscountPct !== DEFAULT_POLICY_CONFIG.maxDiscountPct;

  const kpiCards = [
    {
      label: 'Active Subscribers Monitored',
      meta: `${dashboard.country} (${dashboard.currency})`,
      value: dashboard.kpis.paidSubscribers,
      delta: null,
      foot: dashboard.kpis.paidSubscribersFoot,
      tone: 'neutral',
    },
    {
      label: 'Predicted Upcoming Churn',
      meta: 'Before Renewal',
      value: `${flaggedPct}%`,
      delta: `${dashboard.audit.flaggedCount.toLocaleString('en-US')} active accounts flagged`,
      foot: 'Flagged proactively before cancellation happens',
      tone: 'warn',
    },
    {
      label: 'Annual Revenue at Risk',
      meta: 'If No Action Taken',
      value: dashboard.kpis.revenueAtRisk,
      delta: null,
      foot: dashboard.kpis.revenueAtRiskFoot,
      tone: 'danger',
    },
    {
      label: 'Projected Revenue Saved (Live)',
      meta: `${policyConfig.acceptanceRatePct}% Acceptance`,
      value: `+${formatMoney(liveSim.annualRevenueSaved, dashboard.currency)}`,
      delta: `${liveSim.accountsSaved.toLocaleString('en-US')} saved · ${liveSim.zeroCouponSharePct}% at ₹0 discount`,
      foot: `Promo spend: ${formatMoney(liveSim.monthlyPromoSpend, dashboard.currency)}/mo (${liveSim.promoSavingsPct}% saved vs 15% blanket)`,
      tone: 'positive',
    },
  ];

  const toggleItems: Array<{
    key: keyof Pick<
      PolicySimulationConfig,
      'enablePaymentRetry' | 'enablePauseFlow' | 'enableTierStepDown' | 'enableTargetedCredit'
    >;
    label: string;
    costNote: string;
  }> = [
    { key: 'enablePaymentRetry', label: '1-Tap Payment Retry', costNote: 'Zero discount' },
    { key: 'enablePauseFlow', label: '30-Day Pause', costNote: 'Zero discount' },
    { key: 'enableTierStepDown', label: 'Lower-Plan Step-Down', costNote: 'Zero discount' },
    {
      key: 'enableTargetedCredit',
      label: 'Targeted Loyalty Credit',
      costNote: `Up to ${policyConfig.maxDiscountPct}% cap`,
    },
  ];

  return (
    <div className="page-stack">
      {/* Executive KPI Grid — Updates Live With Strategy Controls */}
      <section className="kpi-grid-v2" aria-label="Proactive Retention Metrics">
        {kpiCards.map((card, idx) => (
          <motion.article
            key={card.label}
            className={`kpi-card-v2 tone-${card.tone}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.26, delay: idx * 0.04, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="kpi-v2-head">
              <span className="kpi-v2-label">{card.label}</span>
              <span className="kpi-v2-meta">{card.meta}</span>
            </div>
            <div className="kpi-v2-num mono">
              {card.value}
              {card.delta && <span className="kpi-v2-delta">{card.delta}</span>}
            </div>
            <div className="kpi-v2-foot">{card.foot}</div>
          </motion.article>
        ))}
      </section>

      {/* Live On-the-Fly Retention Policy Simulator */}
      <section className="ws-card sim-control-card" aria-label="Live retention strategy simulator">
        <div className="ws-card-head">
          <div>
            <span className="section-kicker">Interactive On-the-Fly Simulator</span>
            <h2 className="ws-card-title">Test Retention Policies in Real Time</h2>
            <p className="ws-card-sub">
              Turn playbooks on/off or adjust acceptance and discount limits below—projected savings,
              promo spend, and charts recalculate instantly.
            </p>
          </div>
          {isCustomSim ? (
            <button
              type="button"
              id="btn-reset-sim"
              className="btn btn-outline btn-sm"
              onClick={() => onChangePolicyConfig(DEFAULT_POLICY_CONFIG)}
            >
              <RotateCcw size={13} />
              <span>Reset Defaults</span>
            </button>
          ) : (
            <span className="chip">
              <Sliders size={12} style={{ marginRight: 5 }} />
              Live Sandbox Ready
            </span>
          )}
        </div>

        <div className="sim-controls-grid">
          <div className="sim-toggles-wrap" role="group" aria-label="Toggle retention actions">
            {toggleItems.map((item) => {
              const checked = policyConfig[item.key];
              return (
                <button
                  key={item.key}
                  id={`toggle-${item.key}`}
                  type="button"
                  aria-pressed={checked}
                  className={`sim-toggle-pill ${checked ? 'is-on' : 'is-off'}`}
                  onClick={() =>
                    onChangePolicyConfig({
                      ...policyConfig,
                      [item.key]: !checked,
                    })
                  }
                >
                  <span className={`sim-toggle-dot ${checked ? 'on' : ''}`} />
                  <span className="sim-toggle-text">
                    <strong>{item.label}</strong>
                    <small>{item.costNote}</small>
                  </span>
                </button>
              );
            })}
          </div>

          <div className="sim-sliders-wrap">
            <div className="sim-slider-field">
              <div className="sim-slider-label">
                <label htmlFor="sim-discount-cap">Max Discount Cap</label>
                <strong className="mono">{policyConfig.maxDiscountPct}%</strong>
              </div>
              <input
                id="sim-discount-cap"
                type="range"
                min={0}
                max={25}
                step={5}
                value={policyConfig.maxDiscountPct}
                onChange={(e) =>
                  onChangePolicyConfig({
                    ...policyConfig,
                    maxDiscountPct: Number(e.target.value),
                  })
                }
              />
              <small>Caps 1-cycle credits offered to low-watch persuadables (0% = strictly zero discounts)</small>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Chart Suite */}
      <InteractiveCohortChart
        title={`Proactive Churn Forecast vs. Active Base (${dashboard.country})`}
        subtitle={`Active cohort: ${dashboard.audit.totalRows.toLocaleString('en-US')} ${dashboard.country} accounts · ${dashboard.audit.flaggedCount.toLocaleString('en-US')} flagged proactively before renewal`}
        points={dashboard.chart.points}
        yMaxUsers={dashboard.chart.yMaxUsers}
        yMaxPct={dashboard.chart.yMaxPct}
        cohortCharts={cohortCharts}
        currency={dashboard.currency}
        country={dashboard.country}
        acceptanceRatePct={policyConfig.acceptanceRatePct}
        onChangeAcceptanceRate={(nextPct) =>
          onChangePolicyConfig({ ...policyConfig, acceptanceRatePct: nextPct })
        }
        liveSim={liveSim}
        onJumpToAtRisk={() => onNavigate('at-risk')}
      />

      {/* Next Steps Strip + Plan Pricing */}
      <section className="overview-bottom-grid">
        <div className="ws-card">
          <div className="ws-card-head">
            <div>
              <h2 className="ws-card-title">
                {isExecutive ? 'Next Steps for Head of Retention' : 'Workspace Views (Data & Ops)'}
              </h2>
              <p className="ws-card-sub">
                {isExecutive
                  ? 'Drill straight into who is likely to cancel next and the exact recommended action for each group.'
                  : 'Inspect upcoming churn segments, model scores & safety gates, or export the executive report.'}
              </p>
            </div>
          </div>

          <div className={`jump-cards-grid ${isExecutive ? 'jump-two-col' : ''}`}>
            <button
              type="button"
              className="jump-card"
              onClick={() => onNavigate('at-risk')}
            >
              <span className="jump-icon jump-icon-red">
                <Users size={18} />
              </span>
              <div className="jump-copy">
                <strong>Upcoming Likely Churners</strong>
                <span>
                  See all {dashboard.userGroups.length} churn reasons &amp; exact plain-English
                  retention actions
                </span>
              </div>
              <ArrowRight size={16} className="jump-arrow" />
            </button>

            {!isExecutive && (
              <button
                type="button"
                className="jump-card"
                onClick={() => onNavigate('recommendations')}
              >
                <span className="jump-icon jump-icon-blue">
                  <SlidersHorizontal size={18} />
                </span>
                <div className="jump-copy">
                  <strong>Model Scores &amp; Gates</strong>
                  <span>Inspect 0–100 model breakdown &amp; safety gate diagnostics</span>
                </div>
                <ArrowRight size={16} className="jump-arrow" />
              </button>
            )}

            <button
              type="button"
              className="jump-card"
              onClick={() => onNavigate('report')}
            >
              <span className="jump-icon jump-icon-green">
                <FileBarChart2 size={18} />
              </span>
              <div className="jump-copy">
                <strong>Executive Report</strong>
                <span>Top 3 actions, live ROI savings comparison &amp; exportable summary</span>
              </div>
              <ArrowRight size={16} className="jump-arrow" />
            </button>
          </div>
        </div>

        <div className="ws-card">
          <div className="ws-card-head">
            <div>
              <h2 className="ws-card-title">Plan Pricing ({dashboard.country})</h2>
              <p className="ws-card-sub">
                Monthly plan rates used in step-down and revenue protection calculations.
              </p>
            </div>
            <TrendingDown size={16} className="muted-icon" />
          </div>
          <div className="pricing-grid-v2">
            {dashboard.armStrip.map((item) => (
              <div key={item.label} className="pricing-tile">
                <span>{item.label}</span>
                <strong className="mono">{item.price}</strong>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="data-source-footnote">
        Dataset source: <strong>{sourceLabel}</strong> ({dashboard.country} · {dashboard.audit.totalRows.toLocaleString('en-US')} subscriber records). All projections recalculate live from this cohort—not hard-coded industry estimates.
      </div>
    </div>
  );
}
