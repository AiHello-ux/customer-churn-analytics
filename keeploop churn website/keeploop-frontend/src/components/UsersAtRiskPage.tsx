import {
  ArrowRight,
  CheckCircle2,
  Eye,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useMemo, useState } from 'react';
import { formatMoney } from '../shared/scoringEngine';
import type { DashboardPayload, DashboardUserGroup, FlaggedAccount } from '../shared/types';
import {
  type GroupFilterMode,
  type UserRole,
  filterUserGroups,
  humanizeGroupCopy,
} from '../shared/workspaceHelpers';

type SortMode = 'percent_desc' | 'region_asc' | 'score_desc';

interface UsersAtRiskPageProps {
  dashboard: DashboardPayload;
  flaggedAccounts: FlaggedAccount[];
  userRole: UserRole;
  regionFilter: string;
  sortMode: SortMode;
  onRegionFilterChange: (nextRegion: string) => void;
  onSortChange: (nextSort: SortMode) => void;
  onInspectGroup: (groupId: string) => void;
}

const SEGMENT_COLORS: Record<string, string> = {
  'bar-red': '#dc2626',
  'bar-amber': '#d97706',
  'bar-blue': '#0353e9',
  'bar-purple': '#7c3aed',
  'bar-green': '#059669',
};

const DRIVER_FILTERS = [
  'All Reasons',
  'Billing Failure',
  'Price / Tier Pressure',
  'Engagement Drop',
  'Seasonal / Early Drop',
] as const;

const DRIVER_PLAIN_LABELS: Record<string, string> = {
  'Billing Failure': 'Failed Payment / UPI',
  'Price / Tier Pressure': 'Price Pressure',
  'Engagement Drop': 'Low Watch Activity',
  'Seasonal / Early Drop': 'Post-Show Break',
};

export function UsersAtRiskPage({
  dashboard,
  flaggedAccounts,
  userRole,
  regionFilter,
  sortMode,
  onRegionFilterChange,
  onSortChange,
  onInspectGroup,
}: UsersAtRiskPageProps) {
  const isExecutive = userRole === 'executive';
  const [groupFilter, setGroupFilter] = useState<GroupFilterMode>('all');
  const [hoveredGroupId, setHoveredGroupId] = useState<string | null>(null);
  const [previewGroupId, setPreviewGroupId] = useState<string | null>(null);
  const [approvedIds, setApprovedIds] = useState<Record<string, boolean>>({});
  const [driverFilter, setDriverFilter] = useState<string>('All Reasons');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [visibleRows, setVisibleRows] = useState<number>(10);

  const filteredGroups = useMemo(
    () => filterUserGroups(dashboard.userGroups, groupFilter),
    [dashboard.userGroups, groupFilter],
  );

  const totalGroupCount = useMemo(
    () => Math.max(1, dashboard.userGroups.reduce((sum, g) => sum + g.count, 0)),
    [dashboard.userGroups],
  );

  const maxGroupPct = useMemo(
    () => Math.max(1, ...dashboard.userGroups.map((g) => g.rawPct)),
    [dashboard.userGroups],
  );

  const filteredFlagged = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return flaggedAccounts.filter((acc) => {
      if (driverFilter !== 'All Reasons' && acc.exitDriver !== driverFilter) {
        return false;
      }
      if (!q) return true;
      return (
        acc.accountId.toLowerCase().includes(q) ||
        acc.subscriptionPlan.toLowerCase().includes(q) ||
        acc.lastTitleWatched.toLowerCase().includes(q) ||
        acc.recommendedActionLabel.toLowerCase().includes(q)
      );
    });
  }, [flaggedAccounts, driverFilter, searchQuery]);

  const audit = dashboard.audit;

  const toggleApproveGroup = (id: string) => {
    setApprovedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="page-stack">
      {/* Page Header & Clean List Denominator Summary */}
      <section className="ws-card">
        <div className="ws-card-head">
          <div>
            <span className="section-kicker">
              Proactive Forecast · Before Cancellation · {dashboard.country} ({dashboard.currency})
            </span>
            <h1 className="page-title-lg">Upcoming Likely Churners</h1>
            <p className="ws-card-sub">
              Active subscribers predicted to cancel before their next billing date, grouped by why
              they are likely to leave and the exact recommended action for each group.
            </p>
          </div>
          <div className="audit-inline-strip" aria-label="Active subscriber qualification summary">
            <div className="audit-cell">
              <span>Monitored Base</span>
              <strong className="mono">{audit.totalRows.toLocaleString('en-US')}</strong>
            </div>
            <div className="audit-cell">
              <span>Already Canceled</span>
              <strong className="mono">{audit.excludedCanceledOrPaused.toLocaleString('en-US')}</strong>
            </div>
            <div className="audit-cell">
              <span>Telco Partner</span>
              <strong className="mono">{audit.excludedPartnerBilled.toLocaleString('en-US')}</strong>
            </div>
            <div className="audit-cell audit-cell-accent">
              <span>Likely to Churn</span>
              <strong className="mono">{audit.flaggedCount.toLocaleString('en-US')}</strong>
            </div>
          </div>
        </div>

        {/* Interactive Stacked Risk Distribution Bar */}
        <div className="risk-dist-box">
          <div className="risk-dist-head">
            <span>Why Active Subscribers Are Likely to Leave Next</span>
            <span className="risk-dist-hint">
              {isExecutive
                ? 'Hover a bar to highlight · Click to preview the subscriber message'
                : 'Hover a segment to highlight · Click to open its Model Score Studio'}
            </span>
          </div>
          <div className="risk-stacked-bar" role="group" aria-label="Likely churn segment share bar">
            {dashboard.userGroups.map((g) => {
              const plain = humanizeGroupCopy(g);
              const widthPct = Math.max(4, (g.count / totalGroupCount) * 100);
              const color = SEGMENT_COLORS[g.barClass] ?? '#2563eb';
              const isDimmed = hoveredGroupId !== null && hoveredGroupId !== g.id;
              return (
                <button
                  key={g.id}
                  type="button"
                  className="risk-stack-slice"
                  style={{
                    width: `${widthPct}%`,
                    background: color,
                    opacity: isDimmed ? 0.32 : 1,
                  }}
                  title={`${plain.plainTitle}: ${g.count.toLocaleString('en-US')} accounts`}
                  onMouseEnter={() => setHoveredGroupId(g.id)}
                  onMouseLeave={() => setHoveredGroupId(null)}
                  onClick={() =>
                    isExecutive
                      ? setPreviewGroupId((prev) => (prev === g.id ? null : g.id))
                      : onInspectGroup(g.id)
                  }
                  aria-label={`${plain.plainTitle} (${g.count} accounts)`}
                />
              );
            })}
          </div>
          <div className="risk-legend-row">
            {dashboard.userGroups.map((g) => {
              const plain = humanizeGroupCopy(g);
              const color = SEGMENT_COLORS[g.barClass] ?? '#2563eb';
              return (
                <button
                  key={g.id}
                  type="button"
                  className={`risk-legend-btn ${hoveredGroupId === g.id ? 'active' : ''}`}
                  onMouseEnter={() => setHoveredGroupId(g.id)}
                  onMouseLeave={() => setHoveredGroupId(null)}
                  onClick={() =>
                    isExecutive
                      ? setPreviewGroupId((prev) => (prev === g.id ? null : g.id))
                      : onInspectGroup(g.id)
                  }
                >
                  <span className="risk-legend-dot" style={{ background: color }} />
                  <span>{plain.plainTitle.split(' (')[0]}</span>
                  <strong className="mono">{g.count.toLocaleString('en-US')}</strong>
                </button>
              );
            })}
          </div>
        </div>

        {/* Filter & Sort Controls */}
        <div className="atrisk-controls-bar">
          <div className="segmented-filter" role="group" aria-label="Filter churn groups by action type">
            <button
              type="button"
              className={`seg-btn ${groupFilter === 'all' ? 'active' : ''}`}
              onClick={() => setGroupFilter('all')}
            >
              All Groups ({dashboard.userGroups.length})
            </button>
            <button
              type="button"
              className={`seg-btn ${groupFilter === 'blocked' ? 'active' : ''}`}
              onClick={() => setGroupFilter('blocked')}
            >
              {isExecutive ? 'No-Discount Fixes' : 'Gate-Blocked'} (
              {dashboard.userGroups.filter((g) => g.blocked !== null).length})
            </button>
            <button
              type="button"
              className={`seg-btn ${groupFilter === 'eligible' ? 'active' : ''}`}
              onClick={() => setGroupFilter('eligible')}
            >
              {isExecutive ? 'Plan / Content Actions' : 'Score-Routed'} (
              {dashboard.userGroups.filter((g) => g.blocked === null).length})
            </button>
          </div>

          <div className="sort-controls">
            <select
              id="select-region"
              className="compact-select"
              aria-label="Filter by plan or market scope"
              value={regionFilter}
              onChange={(e) => onRegionFilterChange(e.target.value)}
            >
              {dashboard.regionOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <select
              id="select-sort"
              className="compact-select"
              aria-label="Sort churn groups"
              value={sortMode}
              onChange={(e) => onSortChange(e.target.value as SortMode)}
            >
              <option value="percent_desc">Sort: Most Subscribers</option>
              <option value="region_asc">Sort: Action Priority</option>
              {!isExecutive && <option value="score_desc">Sort: Model Score</option>}
            </select>
          </div>
        </div>
      </section>

      {/* Spacious Dedicated Churn Reason + Clear Action Cards */}
      <section className="atrisk-cards-grid" aria-label="Upcoming likely churn group cards">
        {filteredGroups.map((g: DashboardUserGroup, idx: number) => {
          const plain = humanizeGroupCopy(g);
          const color = SEGMENT_COLORS[g.barClass] ?? '#2563eb';
          const relWidth = Math.max(6, Math.round((g.rawPct / maxGroupPct) * 100));
          const isHighlighted = hoveredGroupId === g.id;
          const isPreviewOpen = previewGroupId === g.id;
          const isApproved = Boolean(approvedIds[g.id]);

          return (
            <motion.article
              key={g.id}
              className={`atrisk-card ${isHighlighted ? 'highlighted' : ''}`}
              onMouseEnter={() => setHoveredGroupId(g.id)}
              onMouseLeave={() => setHoveredGroupId(null)}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.26, delay: idx * 0.045, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="atrisk-card-top">
                <div>
                  <div className="atrisk-meta-line">
                    <span>{plain.plainCategory}</span>
                    <span aria-hidden="true">·</span>
                    <span className="mono">Avg {g.priceText}</span>
                    {!isExecutive && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="mono">Model Score {g.score}/100</span>
                      </>
                    )}
                  </div>
                  <h2 className="atrisk-card-title">{plain.plainTitle}</h2>
                </div>
                <div className="atrisk-count-block">
                  <strong className="mono">{g.count.toLocaleString('en-US')}</strong>
                  <span className="mono">{g.rawPct.toFixed(1)}% of base</span>
                </div>
              </div>

              <div className="atrisk-bar-wrap">
                <div className="atrisk-bar-track">
                  <motion.div
                    className="atrisk-bar-fill"
                    style={{ background: color }}
                    initial={{ width: 0 }}
                    animate={{ width: `${relWidth}%` }}
                    transition={{ duration: 0.42, delay: idx * 0.04, ease: [0.16, 1, 0.3, 1] }}
                  />
                </div>
              </div>

              {/* Crystal-Clear Recommended Action Box */}
              <div className="atrisk-action-callout">
                <div className="atrisk-action-kicker">
                  <Sparkles size={13} />
                  <span>Recommended Action</span>
                  <span className="atrisk-policy-tag">{plain.discountPolicyLabel}</span>
                </div>
                <strong className="atrisk-action-headline">{plain.plainActionTitle}</strong>
                <p className="atrisk-summary">{plain.plainActionDesc}</p>
              </div>

              {/* Inline Subscriber Screen Preview Drawer (Executive One-Click Preview) */}
              <AnimatePresence>
                {isPreviewOpen && (
                  <motion.div
                    className="inline-nf-preview"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.22 }}
                  >
                    <div className="nf-preview-bar">
                      <span className="nf-brand-word">NETFLIX</span>
                      <span className="nf-preview-label">What the Subscriber Sees</span>
                      <button
                        type="button"
                        className="inline-preview-close"
                        aria-label="Close subscriber preview"
                        onClick={() => setPreviewGroupId(null)}
                      >
                        <X size={14} />
                      </button>
                    </div>
                    <div className="nf-preview-body">
                      <h4>{plain.subscriberHeadline}</h4>
                      <p>{plain.plainSubscriberPrompt}</p>
                      <div className="nf-preview-actions">
                        <span className="nf-primary-cta">{plain.subscriberCtaLabel}</span>
                        <span className="nf-secondary-cta">Continue to Cancel</span>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="atrisk-footer-row">
                <button
                  type="button"
                  id={`btn-approve-${g.id}`}
                  className={`atrisk-approve-btn ${isApproved ? 'is-approved' : ''}`}
                  onClick={() => toggleApproveGroup(g.id)}
                >
                  {isApproved ? <CheckCircle2 size={14} /> : <ShieldCheck size={14} />}
                  <span>{isApproved ? 'Queued for Launch' : 'Approve Action'}</span>
                </button>

                {isExecutive ? (
                  <button
                    type="button"
                    id={`btn-preview-${g.id}`}
                    className="atrisk-inspect-btn"
                    onClick={() => setPreviewGroupId((prev) => (prev === g.id ? null : g.id))}
                  >
                    <Eye size={14} />
                    <span>{isPreviewOpen ? 'Hide Subscriber Message' : 'Preview Subscriber Message'}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    id={`btn-inspect-${g.id}`}
                    className="atrisk-inspect-btn"
                    onClick={() => onInspectGroup(g.id)}
                  >
                    <SlidersHorizontal size={14} />
                    <span>Inspect Model Score</span>
                    <ArrowRight size={14} />
                  </button>
                )}
              </div>
            </motion.article>
          );
        })}
      </section>

      {/* Live Individual Flagged Accounts Table */}
      <section className="ws-card" aria-label="Individual upcoming likely churn accounts">
        <div className="ws-card-head">
          <div>
            <h2 className="ws-card-title">
              Individual Accounts Flagged Before Renewal ({filteredFlagged.length.toLocaleString('en-US')})
            </h2>
            <p className="ws-card-sub">
              Active direct-billed accounts in {dashboard.country} ready for proactive retention outreach.
            </p>
          </div>
          <div className="table-filter-bar">
            <div className="search-input-box">
              <Search size={14} />
              <input
                type="search"
                aria-label="Search flagged accounts"
                placeholder="Search ID, plan, show..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setVisibleRows(10);
                }}
              />
            </div>
            <select
              aria-label="Filter by churn reason"
              className="compact-select"
              value={driverFilter}
              onChange={(e) => {
                setDriverFilter(e.target.value);
                setVisibleRows(10);
              }}
            >
              {DRIVER_FILTERS.map((d) => (
                <option key={d} value={d}>
                  {d === 'All Reasons' ? d : (DRIVER_PLAIN_LABELS[d] ?? d)}
                </option>
              ))}
            </select>
          </div>
        </div>

        {filteredFlagged.length === 0 ? (
          <div className="empty-table-note">
            No accounts match this filter. Clear the search or pick another churn reason to view rows.
          </div>
        ) : (
          <>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Account ID</th>
                    <th>Plan &amp; Last Show</th>
                    <th>30-Day Watch Drop</th>
                    <th>Likely Churn Reason</th>
                    <th>Recommended Action</th>
                    <th className="num-col">Discount Cost</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredFlagged.slice(0, visibleRows).map((acc) => (
                    <tr key={acc.accountId}>
                      <td className="mono">
                        <strong>{acc.accountId}</strong>
                      </td>
                      <td>
                        <div>{acc.subscriptionPlan}</div>
                        <small className="cell-sub mono">
                          {formatMoney(acc.monthlyPrice, acc.currency)}/mo · {acc.lastTitleWatched}
                        </small>
                      </td>
                      <td className="mono">
                        <span className={acc.watchChangePct <= -40 ? 'text-crimson' : 'text-amber'}>
                          {acc.watchChangePct}%
                        </span>
                      </td>
                      <td>
                        <span className="driver-text-tag">
                          {DRIVER_PLAIN_LABELS[acc.exitDriver] ?? acc.exitDriver}
                        </span>
                      </td>
                      <td>
                        <div>{acc.recommendedActionLabel}</div>
                        <small className="cell-sub">{acc.why}</small>
                      </td>
                      <td className="mono num-col">
                        <strong className={acc.couponCost === 0 ? 'text-emerald' : ''}>
                          {formatMoney(acc.couponCost, acc.currency)}
                        </strong>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {filteredFlagged.length > visibleRows && (
              <div className="table-more-row">
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => setVisibleRows((prev) => prev + 20)}
                >
                  Show 20 More Accounts ({filteredFlagged.length - visibleRows} remaining)
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
