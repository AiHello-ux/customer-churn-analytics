import {
  CheckCircle2,
  Download,
  Info,
  Printer,
  RefreshCw,
  SlidersHorizontal,
  TrendingDown,
  Users,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import { formatMoney } from '../shared/scoringEngine';
import type {
  CohortChartStats,
  DashboardPayload,
  DashboardTop3Prediction,
} from '../shared/types';
import {
  type LivePolicySimulationResult,
  type PolicySimulationConfig,
  type UserRole,
  buildReportExportCsv,
} from '../shared/workspaceHelpers';

type Top3Key = 'ad_tier' | 'card_retry' | 'pause_flow';

interface AnalysisReportPageProps {
  dashboard: DashboardPayload;
  cohortCharts: CohortChartStats | null;
  userRole: UserRole;
  sourceLabel: string;
  policyConfig: PolicySimulationConfig;
  liveSim: LivePolicySimulationResult;
  statusPhase: 'idle' | 'running' | 'done';
  statusText: string;
  loading: boolean;
  onRunAnalysis: () => void;
  onJumpToAtRisk: () => void;
  onJumpToRecommendations: () => void;
}

const TOP3_KEYS: Top3Key[] = ['ad_tier', 'card_retry', 'pause_flow'];

function humanizeReportText(text: string): string {
  return text
    .replace(/Gate 1\s*\([^)]*\)/gi, 'payment recovery first')
    .replace(/Gate 2\s*\([^)]*\)/gi, 'blocking coupons for repeat cancelers')
    .replace(/Gate 1/gi, 'payment recovery')
    .replace(/Gate 2/gi, 'repeat-canceler protection')
    .replace(/ML persuadables/gi, 'high-value subscribers on the fence')
    .replace(/ML-sized/gi, 'targeted');
}

export function AnalysisReportPage({
  dashboard,
  cohortCharts,
  userRole,
  sourceLabel,
  policyConfig,
  liveSim,
  statusPhase,
  statusText,
  loading,
  onRunAnalysis,
  onJumpToAtRisk,
  onJumpToRecommendations,
}: AnalysisReportPageProps) {
  const isExecutive = userRole === 'executive';
  const [selectedTop3, setSelectedTop3] = useState<Top3Key>('ad_tier');
  const [exportSuccess, setExportSuccess] = useState<boolean>(false);

  const activeTop3: DashboardTop3Prediction =
    dashboard.top3Predictions[selectedTop3] ?? dashboard.top3Predictions.ad_tier;

  const blanketCost = liveSim.blanket15MonthlySpend || (cohortCharts?.blanket15MonthlyCost ?? 0);
  const keepLoopCost = liveSim.monthlyPromoSpend;
  const monthlySavings = Math.max(0, blanketCost - keepLoopCost);
  const savingsPct = liveSim.promoSavingsPct;
  const maxCost = Math.max(blanketCost, keepLoopCost, 1);

  const activePlaybooksCount = [
    policyConfig.enablePaymentRetry,
    policyConfig.enablePauseFlow,
    policyConfig.enableTierStepDown,
    policyConfig.enableTargetedCredit,
  ].filter(Boolean).length;

  const handleExportCsv = () => {
    const csvContent = buildReportExportCsv(dashboard);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const slug = dashboard.country.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    link.href = url;
    link.download = `keeploop-executive-report-${slug}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setExportSuccess(true);
    window.setTimeout(() => setExportSuccess(false), 2400);
  };

  return (
    <div className="page-stack">
      {/* Report Executive Header */}
      <section className="ws-card report-hero-card">
        <div className="ws-card-head">
          <div>
            <span className="section-kicker">
              Executive Retention Report · {dashboard.country} ({dashboard.currency})
            </span>
            <h1 className="page-title-lg">Proactive Action Plan &amp; Predicted Savings</h1>
            <p className="ws-card-sub">
              Live projections for {dashboard.audit.totalRows.toLocaleString('en-US')}{' '}
              {dashboard.country} accounts ({dashboard.audit.flaggedCount.toLocaleString('en-US')}{' '}
              active subscribers flagged before their next renewal). Modeling{' '}
              <strong>{activePlaybooksCount}/4 playbooks active</strong> at{' '}
              <strong>{policyConfig.acceptanceRatePct}% offer acceptance</strong> and{' '}
              <strong>{policyConfig.maxDiscountPct}% max credit cap</strong>.
            </p>
          </div>

          <div className="report-action-group">
            {!isExecutive && (
              <button
                id="btn-rerun-report"
                type="button"
                className="btn btn-primary btn-sm"
                onClick={onRunAnalysis}
                disabled={loading || statusPhase === 'running'}
              >
                <RefreshCw
                  size={14}
                  className={statusPhase === 'running' ? 'icon-spin' : ''}
                />
                <span>{statusPhase === 'running' ? 'Re-Scoring…' : 'Re-Run Model'}</span>
              </button>
            )}

            <button
              id="btn-export-report-csv"
              type="button"
              className={isExecutive ? 'btn btn-primary btn-sm' : 'btn btn-outline btn-sm'}
              onClick={handleExportCsv}
            >
              {exportSuccess ? (
                <CheckCircle2 size={14} className={isExecutive ? '' : 'text-emerald'} />
              ) : (
                <Download size={14} />
              )}
              <span>{exportSuccess ? 'CSV Downloaded' : 'Export Report (.csv)'}</span>
            </button>

            <button
              id="btn-print-report"
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => window.print()}
            >
              <Printer size={14} />
              <span>Print / PDF</span>
            </button>
          </div>
        </div>

        {/* Inline Live Run Confirmation */}
        <AnimatePresence>
          {statusPhase !== 'idle' && (
            <motion.div
              className={`report-run-banner ${statusPhase === 'done' ? 'is-done' : ''}`}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.22 }}
              role="status"
            >
              <span className={`status-spinner ${statusPhase === 'done' ? 'done' : ''}`} />
              <span>{statusText}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* Section 1: Interactive Top 3 Recommendations + Animated Prediction Panel */}
      <section className="ws-card" aria-label="Top 3 retention playbooks">
        <div className="ws-card-head">
          <div>
            <h2 className="ws-card-title">
              1. Top 3 Retention Playbooks — Click Any Card to Compare Impact
            </h2>
            <p className="ws-card-sub">
              KeepLoop fixes payment failures, offers pauses, and steps down plans first—reserving
              discounts only when truly needed.
            </p>
          </div>
          <span className="chip" id="rep-selected-chip">
            {activeTop3.chip}
          </span>
        </div>

        <div className="top3-grid" id="top3-grid" role="tablist" aria-label="Top 3 recommendations">
          {TOP3_KEYS.map((key, idx) => {
            const item = dashboard.top3Predictions[key];
            const isSelected = selectedTop3 === key;
            return (
              <motion.button
                key={key}
                id={`top3-card-${key}`}
                type="button"
                role="tab"
                aria-selected={isSelected}
                className={`top3-card ${isSelected ? 'active' : ''}`}
                onClick={() => setSelectedTop3(key)}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.24, delay: idx * 0.05 }}
              >
                <div className="top3-card-head">
                  <span className={`decision-badge ${item.badgeClass}`}>{item.badge}</span>
                  <span className="top3-rank mono">#{idx + 1}</span>
                </div>
                <h3>{item.cardTitle}</h3>
                <p>{humanizeReportText(item.cardDesc)}</p>
                <div className="top3-metric">
                  <strong className="mono">{item.cardMetric}</strong>
                </div>
              </motion.button>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeTop3.key}
            className="prediction-panel"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
          >
            <div className="pred-head">
              <div>
                <span className="section-kicker">Predicted Outcome Before Next Renewal</span>
                <h3 id="pred-title">{activeTop3.title}</h3>
              </div>
              <span className="pill-cost" id="pred-cost">
                {activeTop3.cost}
              </span>
            </div>

            <div className="pred-stats">
              <div className="pred-stat">
                <span>Monthly Revenue Retained</span>
                <strong id="pred-retention" className="mono">
                  {activeTop3.retention}
                </strong>
                <small id="pred-retention-sub">{humanizeReportText(activeTop3.retentionSub)}</small>
              </div>
              <div className="pred-stat">
                <span>Share of Flagged Queue</span>
                <strong id="pred-churn" className="mono">
                  {activeTop3.churn}
                </strong>
                <small id="pred-churn-sub">{humanizeReportText(activeTop3.churnSub)}</small>
              </div>
              <div className="pred-stat pred-green">
                <span>Predicted Net Impact</span>
                <strong id="pred-profit" className="mono">
                  {activeTop3.profit}
                </strong>
                <small id="pred-profit-sub">{humanizeReportText(activeTop3.profitSub)}</small>
              </div>
            </div>

            <p className="pred-note" id="pred-note">
              {humanizeReportText(activeTop3.note)}
            </p>
          </motion.div>
        </AnimatePresence>
      </section>

      {/* Section 2: Live Blanket 15% vs KeepLoop Targeted Spend */}
      <section className="ws-card" aria-label="Discount budget comparison">
        <div className="ws-card-head">
          <div>
            <h2 className="ws-card-title">
              2. Blanket 15% Discount vs. Your Live KeepLoop Policy
            </h2>
            <p className="ws-card-sub">
              Reflects your live simulator settings ({policyConfig.acceptanceRatePct}% acceptance ·{' '}
              {policyConfig.maxDiscountPct}% max credit cap · {liveSim.zeroCouponSharePct}% saved
              without coupons).
            </p>
          </div>
          <span className="chip">
            <TrendingDown size={12} style={{ marginRight: 4, verticalAlign: '-2px' }} />
            {savingsPct.toFixed(1)}% Less Promo Spend
          </span>
        </div>

        <div className="cost-compare-grid">
          <div className="cost-bars-panel">
            <div className="cost-bar-item">
              <div className="cost-bar-head">
                <span>Blanket 15% Coupon to Every Likely Churner</span>
                <strong className="mono text-crimson">
                  {formatMoney(blanketCost, dashboard.currency)}/mo
                </strong>
              </div>
              <div className="cost-track">
                <motion.div
                  className="cost-fill cost-fill-red"
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.round((blanketCost / maxCost) * 100)}%` }}
                  transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                />
              </div>
              <small>
                Annualized coupon cost: {formatMoney(blanketCost * 12, dashboard.currency)}/yr
              </small>
            </div>

            <div className="cost-bar-item">
              <div className="cost-bar-head">
                <span>KeepLoop Live Policy (Payment Retry, Pause &amp; Lower Plan First)</span>
                <strong className="mono text-emerald">
                  {formatMoney(keepLoopCost, dashboard.currency)}/mo
                </strong>
              </div>
              <div className="cost-track">
                <motion.div
                  className="cost-fill cost-fill-green"
                  initial={{ width: 0 }}
                  animate={{
                    width: `${keepLoopCost <= 0 ? 2 : Math.max(4, Math.round((keepLoopCost / maxCost) * 100))}%`,
                  }}
                  transition={{ duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                />
              </div>
              <small>
                Annualized coupon cost: {formatMoney(keepLoopCost * 12, dashboard.currency)}/yr ·{' '}
                {liveSim.accountsSaved.toLocaleString('en-US')} subscribers retained
              </small>
            </div>
          </div>

          <div className="cost-savings-callout">
            <span className="cost-savings-label">Annualized Discount Budget Saved</span>
            <strong className="cost-savings-big mono">
              {formatMoney(liveSim.annualPromoBudgetSaved, dashboard.currency)}/yr
            </strong>
            <p>
              Saves <strong className="mono">{formatMoney(monthlySavings, dashboard.currency)}/mo</strong>{' '}
              in promo spend while protecting{' '}
              <strong className="mono">
                {formatMoney(liveSim.annualRevenueSaved, dashboard.currency)}/yr
              </strong>{' '}
              in net recurring revenue.
            </p>
          </div>
        </div>
      </section>

      {/* Section 3: Current Baseline vs Target Savings Table */}
      <section className="ws-card" aria-label="Baseline versus KeepLoop target summary table">
        <div className="ws-card-head">
          <div>
            <h2 className="ws-card-title">3. Current Baseline vs. KeepLoop Live Target</h2>
            <p className="ws-card-sub">
              Side-by-side summary across {dashboard.audit.totalRows.toLocaleString('en-US')}{' '}
              {dashboard.country} accounts (
              {dashboard.audit.eligibleDirectBilled.toLocaleString('en-US')} direct-billed).
            </p>
          </div>
          <div className="header-btn-pair">
            <button type="button" className="btn btn-outline btn-sm" onClick={onJumpToAtRisk}>
              <Users size={14} />
              <span>View Likely Churners</span>
            </button>
            {!isExecutive && (
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={onJumpToRecommendations}
              >
                <SlidersHorizontal size={14} />
                <span>Inspect Model Scores</span>
              </button>
            )}
          </div>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Business Measure</th>
                <th>Without KeepLoop</th>
                <th>With KeepLoop Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <strong>Projected Net Revenue Saved (Live Policy)</strong>
                </td>
                <td className="mono">0 / yr</td>
                <td className="mono text-emerald-dark">
                  {formatMoney(liveSim.annualRevenueSaved, dashboard.currency)}/yr (
                  {liveSim.accountsSaved.toLocaleString('en-US')} saves)
                </td>
              </tr>
              <tr>
                <td>
                  <strong>Projected Churn Rate After Action</strong>
                </td>
                <td className="mono">{dashboard.chart.points[2]?.rateLabel ?? 'Baseline'}</td>
                <td className="mono text-emerald-dark">
                  {liveSim.projectedChurnRatePct.toFixed(1)}% (-{liveSim.churnDropPts.toFixed(1)} pts)
                </td>
              </tr>
              {dashboard.comparisonRows.map((row) => (
                <tr key={row.measure}>
                  <td>
                    <strong>{humanizeReportText(row.measure)}</strong>
                  </td>
                  <td className="mono">{humanizeReportText(row.baseline)}</td>
                  <td className="mono text-emerald-dark">{humanizeReportText(row.target)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Dataset Source Transparency Footnote */}
      <div className="data-source-footnote">
        <Info size={14} />
        <span>
          <strong>Active Data Source:</strong> {sourceLabel}. Projections are modeled on this
          cohort&apos;s billing and viewing signals—not hardcoded benchmarks.
        </span>
      </div>
    </div>
  );
}
