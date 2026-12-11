import { ArrowRight, CheckCircle2, Eye, ShieldCheck, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import { useMemo } from 'react';
import type {
  AccountDecision,
  ActionCode,
  CohortChartStats,
  DataAuditSummary,
  FlaggedAccount,
  LiveImpactSummary,
} from '../shared/types';
import { formatMoney, groupFlaggedByDriver } from '../shared/workspaceHelpers';
import { ChartsPanel } from './ChartsPanel';
import type { HeadSection } from './WorkspaceSidebar';

interface HeadDashboardProps {
  section: HeadSection;
  audit: DataAuditSummary;
  flagged: FlaggedAccount[];
  charts: CohortChartStats | null;
  liveImpact: LiveImpactSummary;
  decisions: Record<string, AccountDecision>;
  onNavigate: (section: HeadSection) => void;
  onBatchApproveRule: (ruleOrder: 1 | 2 | 3 | 4) => void;
  onBatchClearRule: (ruleOrder: 1 | 2 | 3 | 4) => void;
  onPreviewModal: (account: FlaggedAccount, actionCode: ActionCode) => void;
}

const DRIVER_COLORS: Record<string, string> = {
  'Billing Failure': '#d97706',
  'Price / Tier Pressure': '#dc2626',
  'Engagement Drop': '#0353e9',
  'Seasonal / Early Drop': '#7c3aed',
};

export function HeadDashboard({
  section,
  audit,
  flagged,
  charts,
  liveImpact,
  decisions,
  onNavigate,
  onBatchApproveRule,
  onBatchClearRule,
  onPreviewModal,
}: HeadDashboardProps) {
  const groups = useMemo(() => groupFlaggedByDriver(flagged), [flagged]);
  const flaggedPct =
    audit.eligibleDirectBilled > 0
      ? ((audit.flaggedCount / audit.eligibleDirectBilled) * 100).toFixed(1)
      : '0.0';

  if (section === 'overview') {
    const kpis = [
      {
        label: 'Subscribers Monitored',
        meta: `${audit.country} (${audit.currency})`,
        value: audit.totalRows.toLocaleString('en-US'),
        foot: `${audit.eligibleDirectBilled.toLocaleString('en-US')} direct-billed eligible`,
        tone: 'neutral',
      },
      {
        label: 'At-Risk Flagged',
        meta: `${flaggedPct}% of eligible`,
        value: audit.flaggedCount.toLocaleString('en-US'),
        foot: `${audit.healthyCount.toLocaleString('en-US')} healthy active accounts`,
        tone: 'warn',
      },
      {
        label: 'Targeted Monthly Spend',
        meta: charts ? `${charts.couponSavingsPct.toFixed(1)}% less vs blanket` : 'Backend policy',
        value: charts ? `${formatMoney(charts.keepLoopMonthlyCost, charts.currency)}/mo` : '—',
        foot: charts
          ? `Saves ${formatMoney(charts.monthlyCouponSavings, charts.currency)}/mo vs ${formatMoney(charts.blanket15MonthlyCost, charts.currency)} blanket 15%`
          : 'Loading cost comparison',
        tone: 'positive',
      },
      {
        label: 'Approved Saves',
        meta: `${liveImpact.zeroCouponSavesPct}% zero-coupon`,
        value: liveImpact.approvedSaves.toLocaleString('en-US'),
        foot: `${formatMoney(liveImpact.monthlyRevenueProtected, liveImpact.currency)}/mo billing actioned`,
        tone: 'neutral',
      },
    ];

    return (
      <div className="page-stack">
        <section className="kpi-grid-v2" aria-label="Executive retention summary">
          {kpis.map((card, idx) => (
            <motion.article
              key={card.label}
              className={`kpi-card-v2 tone-${card.tone}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22, delay: idx * 0.04 }}
            >
              <div className="kpi-v2-head">
                <span className="kpi-v2-label">{card.label}</span>
                <span className="kpi-v2-meta">{card.meta}</span>
              </div>
              <div className="kpi-v2-num mono">{card.value}</div>
              <div className="kpi-v2-foot">{card.foot}</div>
            </motion.article>
          ))}
        </section>

        <ChartsPanel charts={charts} flaggedCount={audit.flaggedCount} country={audit.country} />

        <section className="ws-card">
          <div className="ws-card-head" style={{ marginBottom: 0 }}>
            <div>
              <h2 className="ws-card-title">Retention Recommendations by User Group</h2>
              <p className="ws-card-sub">
                Review the recommended action for each at-risk group and approve playbooks without
                wasting blanket discounts.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => onNavigate('recommendations')}
            >
              <span>Review Recommendations</span>
              <ArrowRight size={14} />
            </button>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="page-stack">
      <section className="ws-card">
        <div className="ws-card-head" style={{ marginBottom: 0 }}>
          <div>
            <span className="section-kicker">
              {audit.country} ({audit.currency}) · Executive Approval View
            </span>
            <h1 className="page-title-lg">Recommended Actions by User Group</h1>
            <p className="ws-card-sub">
              Showing each subscriber group and the exact action recommended by the backend.
            </p>
          </div>
          <div className="audit-inline-strip" style={{ gridTemplateColumns: 'repeat(2, minmax(130px, 1fr))' }}>
            <div className="audit-cell">
              <span>Approved Saves</span>
              <strong className="mono">{liveImpact.approvedSaves.toLocaleString('en-US')}</strong>
            </div>
            <div className="audit-cell audit-cell-accent">
              <span>Monthly Protected</span>
              <strong className="mono">
                {formatMoney(liveImpact.monthlyRevenueProtected, liveImpact.currency)}/mo
              </strong>
            </div>
          </div>
        </div>
      </section>

      <section className="atrisk-cards-grid" aria-label="User group recommendations">
        {groups.map((grp, idx) => {
          const matching = flagged.filter((f) => f.ruleOrder === grp.ruleOrder);
          const approvedInGroup = matching.filter((f) => Boolean(decisions[f.accountId])).length;
          const allApproved = matching.length > 0 && approvedInGroup === matching.length;
          const color = DRIVER_COLORS[grp.driver] ?? '#0353e9';

          return (
            <motion.article
              key={grp.driver}
              className="atrisk-card"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22, delay: idx * 0.04 }}
            >
              <div className="atrisk-card-top">
                <div>
                  <div className="atrisk-meta-line">
                    <span>Rule {grp.ruleOrder}</span>
                    <span aria-hidden="true">·</span>
                    <span className="mono">
                      Promo cost {formatMoney(grp.totalCouponCost, audit.currency)}/mo
                    </span>
                  </div>
                  <h2 className="atrisk-card-title">{grp.driver}</h2>
                </div>
                <div className="atrisk-count-block">
                  <strong className="mono">{grp.count.toLocaleString('en-US')}</strong>
                  <span className="mono">{grp.pctOfFlagged}% of flagged</span>
                </div>
              </div>

              <div className="atrisk-bar-track">
                <div
                  className="atrisk-bar-fill"
                  style={{ width: `${Math.max(5, grp.pctOfFlagged)}%`, background: color }}
                />
              </div>

              <div className="atrisk-action-callout">
                <div className="atrisk-action-kicker">
                  <Sparkles size={13} />
                  <span>Backend Recommendation</span>
                  <span className="atrisk-policy-tag">
                    {grp.totalCouponCost === 0 ? 'Zero Coupon' : 'Targeted Credit'}
                  </span>
                </div>
                {grp.recommendations.map((rec) => (
                  <div key={rec.label} style={{ fontSize: '13.5px', fontWeight: 700, color: 'var(--text)' }}>
                    {rec.label}{' '}
                    <span className="mono" style={{ fontWeight: 500, color: 'var(--text-dim)', fontSize: '12px' }}>
                      ({rec.count.toLocaleString('en-US')} accounts)
                    </span>
                  </div>
                ))}
                <p className="atrisk-summary" style={{ marginTop: '4px' }}>
                  Monthly billing covered: {formatMoney(grp.totalRetainedMonthly, audit.currency)}/mo
                </p>
              </div>

              <div className="atrisk-footer-row">
                <button
                  type="button"
                  className={`atrisk-approve-btn ${allApproved ? 'is-approved' : ''}`}
                  onClick={() =>
                    allApproved ? onBatchClearRule(grp.ruleOrder) : onBatchApproveRule(grp.ruleOrder)
                  }
                >
                  {allApproved ? <CheckCircle2 size={14} /> : <ShieldCheck size={14} />}
                  <span>
                    {allApproved
                      ? `Approved (${approvedInGroup}/${matching.length}) · Undo`
                      : `Approve Group (${matching.length})`}
                  </span>
                </button>

                {grp.sampleAccount && (
                  <button
                    type="button"
                    className="atrisk-inspect-btn"
                    onClick={() =>
                      onPreviewModal(grp.sampleAccount!, grp.sampleAccount!.recommendedActionCode)
                    }
                  >
                    <Eye size={14} />
                    <span>Preview Message</span>
                  </button>
                )}
              </div>
            </motion.article>
          );
        })}
      </section>
    </div>
  );
}
