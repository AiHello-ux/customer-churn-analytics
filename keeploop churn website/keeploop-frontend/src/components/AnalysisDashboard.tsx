import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Copy,
  Eye,
  Search,
} from 'lucide-react';
import { Fragment, useMemo, useState } from 'react';
import type {
  AccountDecision,
  ActionCode,
  AsiaSummary,
  CohortChartStats,
  DataAuditSummary,
  ExitDriver,
  FlaggedAccount,
  LiveImpactSummary,
  PredictionsMap,
  SubscriptionPlan,
} from '../shared/types';
import {
  buildHeadBriefText,
  cleanRecommendationReason,
  formatMoney,
  summarizeByPlan,
  summarizeCohortSignals,
  summarizeDecisionsByAction,
  summarizeRuleMatrix,
} from '../shared/workspaceHelpers';
import type { AnalysisSection } from './WorkspaceSidebar';

interface AnalysisDashboardProps {
  section: AnalysisSection;
  audit: DataAuditSummary;
  flagged: FlaggedAccount[];
  charts: CohortChartStats | null;
  liveImpact: LiveImpactSummary;
  decisions: Record<string, AccountDecision>;
  asiaSummary: AsiaSummary | null;
  predictions: PredictionsMap | null;
  driverFilter: 'All' | ExitDriver;
  onDriverFilterChange: (driver: 'All' | ExitDriver) => void;
  onNavigate: (section: AnalysisSection) => void;
  onPreviewModal: (account: FlaggedAccount, actionCode: ActionCode) => void;
}

const DRIVER_FILTERS: Array<'All' | ExitDriver> = [
  'All',
  'Billing Failure',
  'Seasonal / Early Drop',
  'Price / Tier Pressure',
  'Engagement Drop',
];

const PAGE_SIZE = 10;

function pctShare(part: number, whole: number): string {
  if (whole <= 0) return '0.0%';
  return `${((part / whole) * 100).toFixed(1)}%`;
}

export function AnalysisDashboard({
  section,
  audit,
  flagged,
  charts,
  liveImpact,
  decisions,
  asiaSummary,
  predictions,
  driverFilter,
  onDriverFilterChange,
  onNavigate,
  onPreviewModal,
}: AnalysisDashboardProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [planFilter, setPlanFilter] = useState<'All' | SubscriptionPlan>('All');
  const [page, setPage] = useState(1);
  const [expandedAccountId, setExpandedAccountId] = useState<string | null>(null);
  const [briefCopied, setBriefCopied] = useState(false);

  const planRows = useMemo(() => summarizeByPlan(flagged), [flagged]);
  const signals = useMemo(() => summarizeCohortSignals(flagged), [flagged]);
  const ruleRows = useMemo(() => summarizeRuleMatrix(flagged), [flagged]);
  const decisionActions = useMemo(() => summarizeDecisionsByAction(decisions), [decisions]);

  const availablePlans = useMemo(() => {
    const counts = new Map<SubscriptionPlan, number>();
    for (const acc of flagged) {
      if (!counts.has(acc.subscriptionPlan)) counts.set(acc.subscriptionPlan, 0);
      if (driverFilter !== 'All' && acc.exitDriver !== driverFilter) continue;
      counts.set(acc.subscriptionPlan, (counts.get(acc.subscriptionPlan) ?? 0) + 1);
    }
    return Array.from(counts.entries()).map(([plan, count]) => ({ plan, count }));
  }, [flagged, driverFilter]);

  const driverCounts = useMemo(() => {
    const counts = new Map<'All' | ExitDriver, number>([['All', 0]]);
    for (const row of flagged) {
      if (planFilter !== 'All' && row.subscriptionPlan !== planFilter) continue;
      counts.set('All', (counts.get('All') ?? 0) + 1);
      counts.set(row.exitDriver, (counts.get(row.exitDriver) ?? 0) + 1);
    }
    return counts;
  }, [flagged, planFilter]);

  const filteredFlagged = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return flagged.filter((row) => {
      if (driverFilter !== 'All' && row.exitDriver !== driverFilter) return false;
      if (planFilter !== 'All' && row.subscriptionPlan !== planFilter) return false;
      if (!q) return true;
      return (
        row.accountId.toLowerCase().includes(q) ||
        row.subscriptionPlan.toLowerCase().includes(q) ||
        row.lastTitleWatched.toLowerCase().includes(q) ||
        row.topGenreWatched.toLowerCase().includes(q) ||
        row.paymentAppOrCardType.toLowerCase().includes(q) ||
        row.recommendedActionLabel.toLowerCase().includes(q) ||
        row.why.toLowerCase().includes(q)
      );
    });
  }, [flagged, driverFilter, planFilter, searchQuery]);

  const filteredMetrics = useMemo(() => {
    let billing = 0;
    let coupon = 0;
    for (const row of filteredFlagged) {
      const dec = decisions[row.accountId];
      billing += dec?.retainedMonthlyRevenue ?? row.retainedMonthlyRevenue;
      coupon += dec?.couponCost ?? row.couponCost;
    }
    return {
      totalUsers: filteredFlagged.length,
      totalBilling: Number(billing.toFixed(2)),
      totalCoupon: Number(coupon.toFixed(2)),
    };
  }, [filteredFlagged, decisions]);

  const activeFilterSummary = [
    driverFilter === 'All' ? 'All Groups' : driverFilter,
    planFilter === 'All' ? 'All Plans' : `${planFilter} Plan`,
    searchQuery.trim() ? `"${searchQuery.trim()}"` : null,
  ]
    .filter(Boolean)
    .join(' · ');

  const totalPages = Math.max(1, Math.ceil(filteredFlagged.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageStart = (safePage - 1) * PAGE_SIZE;
  const visibleRows = filteredFlagged.slice(pageStart, pageStart + PAGE_SIZE);

  const handleCopyBrief = async () => {
    const text = buildHeadBriefText(audit, ruleRows, decisions, liveImpact);
    try {
      await navigator.clipboard.writeText(text);
      setBriefCopied(true);
      window.setTimeout(() => setBriefCopied(false), 2200);
    } catch {
      setBriefCopied(false);
    }
  };

  if (section === 'overview') {
    return (
      <div className="page-stack">
        <section className="ws-card" aria-label="Subscriber hygiene funnel">
          <div className="ws-card-head">
            <div>
              <span className="section-kicker">
                Analyst Audit · {audit.country} ({audit.currency}) · POST /api/keeploop/evaluate
              </span>
              <h1 className="page-title-lg">Subscriber Hygiene &amp; Cohort Telemetry</h1>
              <p className="ws-card-sub">
                Full funnel exclusions, subscription plan exposure, payment diagnostics, and viewing
                signals inspected before finalizing recommendations for the Head.
              </p>
            </div>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => onNavigate('accounts')}
              >
                <span>Inspect Queue ({audit.flaggedCount})</span>
              </button>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => onNavigate('groups')}
              >
                <span>Open Rule Matrix &amp; Brief</span>
                <ArrowRight size={14} />
              </button>
            </div>
          </div>

          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Funnel Stage</th>
                  <th>Accounts</th>
                  <th>Share of Loaded</th>
                  <th>Analyst Hygiene Interpretation</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <strong>1. Total Cohort Rows Loaded</strong>
                  </td>
                  <td className="mono">{audit.totalRows.toLocaleString('en-US')}</td>
                  <td className="mono">100.0%</td>
                  <td className="cell-sub">
                    All subscriber rows matching {audit.country} ({audit.currency}).
                  </td>
                </tr>
                <tr>
                  <td>
                    <strong>2. Excluded: Already Canceled / Paused</strong>
                  </td>
                  <td className="mono text-crimson">
                    -{audit.excludedCanceledOrPaused.toLocaleString('en-US')}
                  </td>
                  <td className="mono">
                    {pctShare(audit.excludedCanceledOrPaused, audit.totalRows)}
                  </td>
                  <td className="cell-sub">
                    Not eligible for live billing intervention (already exited or paused).
                  </td>
                </tr>
                <tr>
                  <td>
                    <strong>3. Excluded: Partner-Billed Bundles</strong>
                  </td>
                  <td className="mono text-amber">
                    -{audit.excludedPartnerBilled.toLocaleString('en-US')}
                  </td>
                  <td className="mono">{pctShare(audit.excludedPartnerBilled, audit.totalRows)}</td>
                  <td className="cell-sub">
                    Billed externally via partner carriers
                    {audit.partnerNamesSample.length > 0
                      ? ` (${audit.partnerNamesSample.join(', ')})`
                      : ''}
                    ; direct coupon/retry does not apply.
                  </td>
                </tr>
                <tr>
                  <td>
                    <strong>4. Eligible Direct-Billed Subscribers</strong>
                  </td>
                  <td className="mono">
                    <strong>{audit.eligibleDirectBilled.toLocaleString('en-US')}</strong>
                  </td>
                  <td className="mono">
                    {pctShare(audit.eligibleDirectBilled, audit.totalRows)}
                  </td>
                  <td className="cell-sub">
                    Clean direct-billed base evaluated by KeepLoop Rules 1–4.
                  </td>
                </tr>
                <tr>
                  <td>
                    <strong>5a. Healthy Active (No Intervention Needed)</strong>
                  </td>
                  <td className="mono text-emerald">
                    {audit.healthyCount.toLocaleString('en-US')}
                  </td>
                  <td className="mono">
                    {pctShare(audit.healthyCount, audit.eligibleDirectBilled)} of eligible
                  </td>
                  <td className="cell-sub">Paid on time with stable recent viewing activity.</td>
                </tr>
                <tr>
                  <td>
                    <strong>5b. Flagged At-Risk (Action Required)</strong>
                  </td>
                  <td className="mono">
                    <strong>{audit.flaggedCount.toLocaleString('en-US')}</strong>
                  </td>
                  <td className="mono">
                    {pctShare(audit.flaggedCount, audit.eligibleDirectBilled)} of eligible
                  </td>
                  <td className="cell-sub">
                    Matched a payment failure, early drop, price/tier pressure, or 50%+ watch drop.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section className="ws-card" aria-label="Subscription plan tier breakdown">
          <div className="ws-card-head">
            <div>
              <h2 className="ws-card-title">Flagged Exposure by Subscription Plan</h2>
              <p className="ws-card-sub">
                Where revenue risk sits across plans in {audit.country} ({audit.currency}) before
                choosing step-downs or credits.
              </p>
            </div>
          </div>

          {planRows.length === 0 ? (
            <div className="empty-table-note">No flagged accounts in this cohort.</div>
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Plan Tier</th>
                    <th>Flagged Accounts</th>
                    <th>Share</th>
                    <th>Avg Monthly Price</th>
                    <th>Avg Watch Drop</th>
                    <th>Monthly Billing Covered</th>
                    <th>Targeted Promo Spend</th>
                  </tr>
                </thead>
                <tbody>
                  {planRows.map((row) => (
                    <tr key={row.plan}>
                      <td>
                        <strong>{row.plan}</strong>
                      </td>
                      <td className="mono">{row.count.toLocaleString('en-US')}</td>
                      <td className="mono">{row.pctOfFlagged}%</td>
                      <td className="mono">{formatMoney(row.avgPrice, audit.currency)}/mo</td>
                      <td className="mono">
                        <span className={row.avgWatchChangePct <= -40 ? 'text-crimson' : 'text-amber'}>
                          {row.avgWatchChangePct}%
                        </span>
                      </td>
                      <td className="mono">{formatMoney(row.totalBilling, audit.currency)}/mo</td>
                      <td className="mono">
                        <strong className={row.totalCouponCost === 0 ? 'text-emerald' : ''}>
                          {formatMoney(row.totalCouponCost, audit.currency)}/mo
                        </strong>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <div className="analyst-split-grid">
          <section className="ws-card" aria-label="Billing and reachability signals">
            <div className="ws-card-head">
              <div>
                <h2 className="ws-card-title">Payment &amp; Channel Reachability</h2>
                <p className="ws-card-sub">
                  Payment instruments, decline causes, and recovery contact coverage among flagged
                  accounts.
                </p>
              </div>
            </div>

            <div className="signal-mini-grid">
              <div className="signal-mini-cell">
                <span>WhatsApp / SMS Reachable</span>
                <strong className="mono">
                  {signals.recoveryPhoneYesCount.toLocaleString('en-US')}
                </strong>
                <small>
                  {pctShare(signals.recoveryPhoneYesCount, flagged.length)} have recovery phone
                </small>
              </div>
              <div className="signal-mini-cell">
                <span>Auto-Renewal Disabled</span>
                <strong className="mono">
                  {signals.autoRenewOffCount.toLocaleString('en-US')}
                </strong>
                <small>
                  {pctShare(signals.autoRenewOffCount, flagged.length)} of flagged accounts
                </small>
              </div>
            </div>

            <div style={{ marginBottom: '14px' }}>
              <h3 style={{ fontSize: '12.5px', fontWeight: 700, marginBottom: '8px' }}>
                Payment Methods / Apps
              </h3>
              <div className="signal-list">
                {signals.paymentApps.map((item) => (
                  <div key={item.label} className="signal-row">
                    <div className="signal-row-head">
                      <span>{item.label}</span>
                      <strong className="mono">
                        {item.count} ({item.pct}%)
                      </strong>
                    </div>
                    <div className="signal-track">
                      <div className="signal-fill" style={{ width: `${Math.max(4, item.pct)}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 style={{ fontSize: '12.5px', fontWeight: 700, marginBottom: '8px' }}>
                Reported Payment Failure Reasons
              </h3>
              {signals.failureReasons.length === 0 ? (
                <div className="cell-sub">No failed payment reasons recorded in this cohort.</div>
              ) : (
                <div className="signal-list">
                  {signals.failureReasons.map((item) => (
                    <div key={item.label} className="signal-row">
                      <div className="signal-row-head">
                        <span>{item.label}</span>
                        <strong className="mono">
                          {item.count} ({item.pct}%)
                        </strong>
                      </div>
                      <div className="signal-track">
                        <div
                          className="signal-fill"
                          style={{
                            width: `${Math.max(4, item.pct)}%`,
                            background: '#d97706',
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          <section className="ws-card" aria-label="Engagement and device telemetry">
            <div className="ws-card-head">
              <div>
                <h2 className="ws-card-title">Engagement, Device &amp; Content Profile</h2>
                <p className="ws-card-sub">
                  Tenure, viewing-minute drops, Smart TV household usage, and top watched genres.
                </p>
              </div>
            </div>

            <div className="signal-mini-grid">
              <div className="signal-mini-cell">
                <span>Avg Watch Minutes (30d)</span>
                <strong className="mono">
                  {signals.avgWatchPrev} → {signals.avgWatchLast}m
                </strong>
                <small>Previous 30d vs last 30d</small>
              </div>
              <div className="signal-mini-cell">
                <span>Avg Subscriber Tenure</span>
                <strong className="mono">{signals.avgTenureMonths} mo</strong>
                <small>Across {flagged.length} flagged accounts</small>
              </div>
              <div className="signal-mini-cell">
                <span>Smart TV Households</span>
                <strong className="mono">{signals.smartTvCount.toLocaleString('en-US')}</strong>
                <small>
                  {pctShare(signals.smartTvCount, flagged.length)} · Mobile-only:{' '}
                  {signals.nonSmartTvCount}
                </small>
              </div>
              <div className="signal-mini-cell">
                <span>Kids Profile Present</span>
                <strong className="mono">{signals.kidsProfileCount.toLocaleString('en-US')}</strong>
                <small>{pctShare(signals.kidsProfileCount, flagged.length)} of flagged</small>
              </div>
            </div>

            <div>
              <h3 style={{ fontSize: '12.5px', fontWeight: 700, marginBottom: '8px' }}>
                Top Genres Watched Among At-Risk Subscribers
              </h3>
              <div className="signal-list">
                {signals.topGenres.map((item) => (
                  <div key={item.label} className="signal-row">
                    <div className="signal-row-head">
                      <span>{item.label}</span>
                      <strong className="mono">
                        {item.count} ({item.pct}%)
                      </strong>
                    </div>
                    <div className="signal-track">
                      <div
                        className="signal-fill"
                        style={{
                          width: `${Math.max(4, item.pct)}%`,
                          background: '#7c3aed',
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>
      </div>
    );
  }

  if (section === 'groups') {
    return (
      <div className="page-stack">
        <section className="ws-card" aria-label="Rule engine diagnostic matrix">
          <div className="ws-card-head">
            <div>
              <span className="section-kicker">
                Analyst Rule Breakdown · {audit.country} ({audit.currency})
              </span>
              <h1 className="page-title-lg">Rule Matrix, Signals &amp; Rule Economics</h1>
              <p className="ws-card-sub">
                Inspect the exact trigger condition, observed subscriber signals, assigned actions,
                and coupon savings per rule before signing off for the Head.
              </p>
            </div>
          </div>

          {ruleRows.length === 0 ? (
            <div className="empty-table-note">No flagged rules in this cohort.</div>
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Rule &amp; Driver</th>
                    <th>Backend Trigger Condition</th>
                    <th>Observed Signals</th>
                    <th>Backend Action Mix</th>
                    <th>Rule Economics (vs 15%)</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {ruleRows.map((row) => (
                    <tr key={row.driver}>
                      <td>
                        <div className="atrisk-meta-line">Rule {row.ruleOrder}</div>
                        <strong>{row.driver}</strong>
                        <div className="cell-sub mono">
                          {row.count.toLocaleString('en-US')} accounts ({row.pctOfFlagged}%)
                        </div>
                      </td>
                      <td>
                        <code style={{ fontSize: '11.5px', lineHeight: 1.45 }}>
                          {row.conditionLabel}
                        </code>
                      </td>
                      <td className="mono">
                        <div>Drop: {row.avgWatchChangePct}%</div>
                        <div className="cell-sub">
                          Tenure: {row.avgTenureMonths}m · Smart TV: {row.smartTvPct}%
                        </div>
                        <div className="cell-sub">Phone: {row.recoveryPhonePct}%</div>
                      </td>
                      <td>
                        {row.recommendations.map((rec) => (
                          <div key={rec.label} style={{ fontSize: '12px', marginBottom: '2px' }}>
                            <strong>{rec.label}</strong>{' '}
                            <span className="mono cell-sub">({rec.count})</span>
                          </div>
                        ))}
                      </td>
                      <td className="mono">
                        <div>
                          Billing:{' '}
                          <strong>{formatMoney(row.totalRetainedMonthly, audit.currency)}</strong>
                        </div>
                        <div className="cell-sub">
                          Promo: {formatMoney(row.totalCouponCost, audit.currency)} vs{' '}
                          {formatMoney(row.blanket15Cost, audit.currency)}
                        </div>
                        <div className="cell-sub text-emerald">
                          Saves {formatMoney(row.couponSavings, audit.currency)}/mo
                        </div>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '6px' }}>
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() => {
                              onDriverFilterChange(row.driver);
                              setPage(1);
                              onNavigate('accounts');
                            }}
                          >
                            <span>Inspect</span>
                          </button>
                          {row.sampleAccount && (
                            <button
                              type="button"
                              className="btn btn-outline btn-sm"
                              onClick={() =>
                                onPreviewModal(
                                  row.sampleAccount!,
                                  row.sampleAccount!.recommendedActionCode,
                                )
                              }
                              title="Preview customer screen"
                            >
                              <Eye size={13} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="ws-card" aria-label="Recommendation brief for Head">
          <div className="ws-card-head">
            <div>
              <span className="section-kicker">Analyst → Head Handoff</span>
              <h2 className="ws-card-title">Recommendation Brief for Head</h2>
              <p className="ws-card-sub">
                Consolidates cohort-wide savings and backend recommendations so you can brief the
                Head on exactly what to execute.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => void handleCopyBrief()}
            >
              {briefCopied ? <Check size={14} /> : <Copy size={14} />}
              <span>{briefCopied ? 'Copied Brief' : 'Copy Brief for Head'}</span>
            </button>
          </div>

          {charts && (
            <div className="audit-inline-strip" style={{ marginBottom: '16px' }}>
              <div className="audit-cell">
                <span>Full-Cohort Policy Spend</span>
                <strong className="mono">
                  {formatMoney(charts.keepLoopMonthlyCost, charts.currency)}/mo
                </strong>
              </div>
              <div className="audit-cell">
                <span>Blanket 15% Baseline</span>
                <strong className="mono">
                  {formatMoney(charts.blanket15MonthlyCost, charts.currency)}/mo
                </strong>
              </div>
              <div className="audit-cell audit-cell-accent">
                <span>Full-Cohort Promo Saved</span>
                <strong className="mono">
                  {formatMoney(charts.monthlyCouponSavings, charts.currency)}/mo (
                  {charts.couponSavingsPct.toFixed(1)}%)
                </strong>
              </div>
            </div>
          )}

          {decisionActions.length === 0 ? (
            <div className="empty-table-note">
              Backend recommendations are ready to brief the Head.
            </div>
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Recommended Action</th>
                    <th>Accounts Actioned</th>
                    <th>Monthly Billing Covered</th>
                    <th>Promo Spend</th>
                  </tr>
                </thead>
                <tbody>
                  {decisionActions.map((item) => (
                    <tr key={item.actionLabel}>
                      <td>
                        <strong>{item.actionLabel}</strong>
                      </td>
                      <td className="mono">{item.count.toLocaleString('en-US')}</td>
                      <td className="mono">
                        {formatMoney(item.totalRetainedMonthly, liveImpact.currency)}/mo
                      </td>
                      <td className="mono">
                        <strong className={item.totalCouponCost === 0 ? 'text-emerald' : ''}>
                          {formatMoney(item.totalCouponCost, liveImpact.currency)}/mo
                        </strong>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    );
  }

  if (section === 'accounts') {
    return (
      <div className="page-stack">
        <section className="ws-card" aria-label="Flagged accounts queue">
          <div className="ws-card-head">
            <div>
              <span className="section-kicker">
                Individual Queue · {filteredFlagged.length.toLocaleString('en-US')} Matching
                Accounts
              </span>
              <h1 className="page-title-lg">Flagged Subscribers &amp; Signals</h1>
              <p className="ws-card-sub">
                Expand any account to inspect raw billing, watch-drop, and device signals or preview
                subscriber messaging via <code>/api/keeploop/modal</code>.
              </p>
            </div>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {(driverFilter !== 'All' || planFilter !== 'All' || searchQuery.trim()) && (
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => {
                    onDriverFilterChange('All');
                    setPlanFilter('All');
                    setSearchQuery('');
                    setPage(1);
                  }}
                >
                  <span>Reset Filters</span>
                </button>
              )}
            </div>
          </div>

          <div className="table-filter-bar" style={{ marginBottom: '14px' }}>
            <div className="search-input-box">
              <Search size={14} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setPage(1);
                }}
                placeholder="Search ID, plan, genre, title, reason…"
              />
            </div>

            <div className="segmented-filter" role="tablist" aria-label="Filter by user group">
              {DRIVER_FILTERS.map((drv) => (
                <button
                  key={drv}
                  type="button"
                  className={`seg-btn ${driverFilter === drv ? 'active' : ''}`}
                  onClick={() => {
                    onDriverFilterChange(drv);
                    setPage(1);
                  }}
                >
                  {drv === 'All' ? 'All Groups' : drv} ({driverCounts.get(drv) ?? 0})
                </button>
              ))}
            </div>

            <select
              aria-label="Filter by plan"
              className="compact-select"
              value={planFilter}
              onChange={(e) => {
                setPlanFilter(e.target.value as 'All' | SubscriptionPlan);
                setPage(1);
              }}
            >
              <option value="All">All Plans</option>
              {availablePlans.map(({ plan, count }) => (
                <option key={plan} value={plan}>
                  {plan} ({count})
                </option>
              ))}
            </select>
          </div>

          <div className="audit-inline-strip" style={{ marginBottom: '14px' }} aria-label="Filtered sort totals">
            <div className="audit-cell audit-cell-accent">
              <span>Total Users in Sort</span>
              <strong className="mono">
                {filteredMetrics.totalUsers.toLocaleString('en-US')} users (
                {pctShare(filteredMetrics.totalUsers, flagged.length)} of flagged)
              </strong>
            </div>
            <div className="audit-cell">
              <span>Active Sort / Filter</span>
              <strong>{activeFilterSummary}</strong>
            </div>
            <div className="audit-cell">
              <span>Monthly Billing in Sort</span>
              <strong className="mono">
                {formatMoney(filteredMetrics.totalBilling, audit.currency)}/mo
              </strong>
            </div>
            <div className="audit-cell">
              <span>Promo Spend in Sort</span>
              <strong className="mono">
                {formatMoney(filteredMetrics.totalCoupon, audit.currency)}/mo
              </strong>
            </div>
          </div>

          {visibleRows.length === 0 ? (
            <div className="empty-table-note">
              No flagged accounts match the current search or filter.
            </div>
          ) : (
            <>
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Account</th>
                      <th>Plan &amp; Last Title</th>
                      <th>Watch Drop</th>
                      <th>User Group</th>
                      <th>Backend Recommendation</th>
                      <th>Coupon Cost</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleRows.map((row) => {
                      const decision = decisions[row.accountId];
                      const isExpanded = expandedAccountId === row.accountId;
                      const activeActionCode = decision?.actionCode ?? row.recommendedActionCode;
                      const activeActionLabel =
                        decision?.actionLabel ?? row.recommendedActionLabel;
                      const activeCouponCost = decision?.couponCost ?? row.couponCost;

                      return (
                        <Fragment key={row.accountId}>
                          <tr>
                            <td className="mono">
                              <strong>{row.accountId}</strong>
                              <div className="cell-sub">{row.tenureMonths} mo tenure</div>
                            </td>
                            <td>
                              <div>{row.subscriptionPlan}</div>
                              <small className="cell-sub mono">
                                {formatMoney(row.monthlyPrice, row.currency)}/mo ·{' '}
                                {row.lastTitleWatched}
                              </small>
                            </td>
                            <td className="mono">
                              <span
                                className={row.watchChangePct <= -40 ? 'text-crimson' : 'text-amber'}
                              >
                                {row.watchChangePct}%
                              </span>
                              <div className="cell-sub">
                                {Math.round(row.watchMinutesPrevious30Days)}→
                                {Math.round(row.watchMinutesLast30Days)}m
                              </div>
                            </td>
                            <td>
                              <div>{row.exitDriver}</div>
                              <div className="cell-sub mono">Rule {row.ruleOrder}</div>
                            </td>
                            <td>
                              <div style={{ fontWeight: 700 }}>{activeActionLabel}</div>
                              <small className="cell-sub">
                                {cleanRecommendationReason(row.why)}
                              </small>
                            </td>
                            <td className="mono">
                              <strong className={activeCouponCost === 0 ? 'text-emerald' : ''}>
                                {formatMoney(activeCouponCost, row.currency)}
                              </strong>
                            </td>
                            <td>
                              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                                <button
                                  type="button"
                                  className="btn btn-outline btn-sm"
                                  onClick={() => onPreviewModal(row, activeActionCode)}
                                  title="Preview subscriber screen"
                                >
                                  <Eye size={13} />
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-outline btn-sm"
                                  onClick={() =>
                                    setExpandedAccountId(isExpanded ? null : row.accountId)
                                  }
                                  title="Inspect account signals"
                                >
                                  {isExpanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                                </button>
                              </div>
                            </td>
                          </tr>
                          {isExpanded && (
                            <tr>
                              <td colSpan={7} style={{ padding: 0 }}>
                                <div className="account-detail-drawer">
                                  <div className="account-detail-grid">
                                    <div className="account-detail-col">
                                      <h4>Watch &amp; Engagement Signals</h4>
                                      <div className="account-detail-kv">
                                        <span>Watch Minutes (30d)</span>
                                        <strong className="mono">
                                          {Math.round(row.watchMinutesPrevious30Days)} →{' '}
                                          {Math.round(row.watchMinutesLast30Days)}m
                                        </strong>
                                      </div>
                                      <div className="account-detail-kv">
                                        <span>Viewing Sessions (30d)</span>
                                        <strong className="mono">
                                          {row.record.viewingSessionsLast30Days}
                                        </strong>
                                      </div>
                                      <div className="account-detail-kv">
                                        <span>Titles / Ratings (30d)</span>
                                        <strong className="mono">
                                          {row.record.titlesWatchedLast30Days} /{' '}
                                          {row.record.ratingsGivenLast30Days}
                                        </strong>
                                      </div>
                                      <div className="account-detail-kv">
                                        <span>Top Genre</span>
                                        <strong>{row.topGenreWatched}</strong>
                                      </div>
                                      <div className="account-detail-kv">
                                        <span>Last Watch Date</span>
                                        <strong className="mono">{row.record.lastWatchDate}</strong>
                                      </div>
                                    </div>

                                    <div className="account-detail-col">
                                      <h4>Billing &amp; Payment Health</h4>
                                      <div className="account-detail-kv">
                                        <span>Account Status</span>
                                        <strong>{row.accountStatus}</strong>
                                      </div>
                                      <div className="account-detail-kv">
                                        <span>Payment App / Card</span>
                                        <strong>
                                          {row.record.paymentMethod} · {row.paymentAppOrCardType}
                                        </strong>
                                      </div>
                                      <div className="account-detail-kv">
                                        <span>Last Payment Status</span>
                                        <strong>{row.lastPaymentStatus}</strong>
                                      </div>
                                      <div className="account-detail-kv">
                                        <span>Failure Reason / 90d Fails</span>
                                        <strong className="mono">
                                          {row.lastPaymentFailureReason ?? 'None'} (
                                          {row.record.paymentFailuresLast90Days})
                                        </strong>
                                      </div>
                                      <div className="account-detail-kv">
                                        <span>Auto-Renew / Next Bill</span>
                                        <strong className="mono">
                                          {row.record.autoRenewalEnabled} ·{' '}
                                          {row.nextBillingDate ?? 'N/A'}
                                        </strong>
                                      </div>
                                    </div>

                                    <div className="account-detail-col">
                                      <h4>Account, Device &amp; Reachability</h4>
                                      <div className="account-detail-kv">
                                        <span>Created / Tenure</span>
                                        <strong className="mono">
                                          {row.accountCreatedDate} ({row.tenureMonths} mo)
                                        </strong>
                                      </div>
                                      <div className="account-detail-kv">
                                        <span>Previous Cancels</span>
                                        <strong className="mono">
                                          {row.record.previousCancellations}
                                        </strong>
                                      </div>
                                      <div className="account-detail-kv">
                                        <span>Primary Device / Smart TV</span>
                                        <strong>
                                          {row.mostUsedDevice} (TV: {row.usesSmartTv})
                                        </strong>
                                      </div>
                                      <div className="account-detail-kv">
                                        <span>Profiles / Kids</span>
                                        <strong className="mono">
                                          {row.record.numberOfProfiles} (Kids:{' '}
                                          {row.record.hasKidsProfile})
                                        </strong>
                                      </div>
                                      <div className="account-detail-kv">
                                        <span>Recovery Phone / Language</span>
                                        <strong>
                                          {row.recoveryPhoneAdded} · {row.primaryLanguage}
                                        </strong>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </td>
                            </tr>
                          )}
                        </Fragment>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginTop: '14px',
                  flexWrap: 'wrap',
                  gap: '8px',
                }}
              >
                <span className="ws-dataset-caption mono">
                  Showing {pageStart + 1}–{Math.min(pageStart + PAGE_SIZE, filteredFlagged.length)}{' '}
                  of {filteredFlagged.length.toLocaleString('en-US')}
                </span>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    disabled={safePage <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    <ChevronLeft size={14} />
                    <span>Prev</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    disabled={safePage >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  >
                    <span>Next</span>
                    <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            </>
          )}
        </section>
      </div>
    );
  }

  return (
    <div className="page-stack">
      <section className="ws-card">
        <div className="ws-card-head">
          <div>
            <span className="section-kicker">GET /api/asia/summary</span>
            <h1 className="page-title-lg">APAC Dataset Scale &amp; Risk Tiers</h1>
            <p className="ws-card-sub">
              {asiaSummary?.note ?? 'Dataset breakdown directly from the backend.'}
            </p>
          </div>
        </div>

        {asiaSummary && (
          <>
            <div className="kpi-grid-v2" style={{ marginBottom: '14px' }}>
              <article className="kpi-card-v2 tone-neutral">
                <div className="kpi-v2-head">
                  <span className="kpi-v2-label">Accounts Evaluated</span>
                </div>
                <div className="kpi-v2-num mono">
                  {asiaSummary.accounts_scored.toLocaleString('en-US')}
                </div>
                <div className="kpi-v2-foot">Total APAC sample accounts</div>
              </article>
              <article className="kpi-card-v2 tone-danger">
                <div className="kpi-v2-head">
                  <span className="kpi-v2-label">High Risk Tier</span>
                </div>
                <div className="kpi-v2-num mono">
                  {asiaSummary.high_risk.toLocaleString('en-US')}
                </div>
                <div className="kpi-v2-foot">Immediate priority accounts</div>
              </article>
              <article className="kpi-card-v2 tone-warn">
                <div className="kpi-v2-head">
                  <span className="kpi-v2-label">Elevated Risk Tier</span>
                </div>
                <div className="kpi-v2-num mono">
                  {asiaSummary.elevated_risk.toLocaleString('en-US')}
                </div>
                <div className="kpi-v2-foot">Watch &amp; early-drop monitoring</div>
              </article>
              <article className="kpi-card-v2 tone-positive">
                <div className="kpi-v2-head">
                  <span className="kpi-v2-label">Low Risk Tier</span>
                </div>
                <div className="kpi-v2-num mono">
                  {asiaSummary.low_risk.toLocaleString('en-US')}
                </div>
                <div className="kpi-v2-foot">Healthy retention profile</div>
              </article>
            </div>

            <div className="audit-inline-strip" style={{ marginBottom: '12px' }}>
              <div className="audit-cell">
                <span>Scaled APAC Annual Revenue</span>
                <strong className="mono">${asiaSummary.annual_revenue_m}M</strong>
              </div>
              <div className="audit-cell">
                <span>Annual ARR Exposure (2%–3.5%)</span>
                <strong className="mono">
                  ${asiaSummary.arr_risk_low_m}M – ${asiaSummary.arr_risk_high_m}M
                </strong>
              </div>
              <div className="audit-cell">
                <span>Monthly Exits (57.33M base)</span>
                <strong className="mono">
                  {asiaSummary.exits_low_m}M – {asiaSummary.exits_high_m}M / mo
                </strong>
              </div>
              <div className="audit-cell audit-cell-accent">
                <span>-1% Annual Churn Value</span>
                <strong className="mono">
                  +${asiaSummary.revenue_1pt_m}M rev · +${asiaSummary.profit_1pt_m}M profit
                </strong>
              </div>
            </div>
            <p className="ws-card-sub" style={{ marginBottom: '18px' }}>
              {asiaSummary.scale_note}
            </p>

            <h3 style={{ fontSize: '14px', fontWeight: 700, marginBottom: '10px' }}>
              Median Monthly Plan Prices by APAC Market
            </h3>
            <div className="pricing-grid-v2">
              {Object.entries(asiaSummary.region_prices).map(([countryName, price]) => (
                <div key={countryName} className="pricing-tile">
                  <span>{countryName}</span>
                  <strong className="mono">{price}</strong>
                </div>
              ))}
            </div>
          </>
        )}
      </section>

      {predictions && (
        <section className="ws-card" aria-label="Backend policy benchmarks">
          <div className="ws-card-head">
            <div>
              <span className="section-kicker">GET /api/predictions</span>
              <h2 className="ws-card-title">Retention Playbook Benchmarks</h2>
              <p className="ws-card-sub">
                Expected retention, churn impact, and operating profit ranges returned by the
                backend research benchmark endpoint.
              </p>
            </div>
          </div>

          <div className="benchmark-cards-grid">
            {Object.entries(predictions).map(([key, item]) => (
              <article key={key} className="benchmark-card">
                <div className="login-preset-title-row">
                  <span className="chip">{item.cost}</span>
                </div>
                <h4>{item.title}</h4>
                <div className="benchmark-metrics">
                  <div className="benchmark-metric-row">
                    <span>Expected Retention</span>
                    <strong>{item.retention}</strong>
                    <div className="cell-sub">{item.retention_sub}</div>
                  </div>
                  <div className="benchmark-metric-row">
                    <span>Churn Impact</span>
                    <strong>{item.churn}</strong>
                    <div className="cell-sub">{item.churn_sub}</div>
                  </div>
                  <div className="benchmark-metric-row">
                    <span>Operating Profit Impact</span>
                    <strong>{item.profit}</strong>
                    <div className="cell-sub">{item.profit_sub}</div>
                  </div>
                </div>
                <p className="pred-note">{item.note}</p>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
