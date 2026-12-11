import { motion } from 'motion/react';
import type { CohortChartStats, ExitDriver } from '../shared/types';
import { formatMoney } from '../shared/workspaceHelpers';

interface ChartsPanelProps {
  charts: CohortChartStats | null;
  flaggedCount: number;
  country: string;
  activeDriverFilter?: 'All' | ExitDriver;
  onSelectDriverFilter?: (driver: 'All' | ExitDriver) => void;
}

const DRIVER_COLORS: Record<ExitDriver, string> = {
  'Billing Failure': '#d97706',
  'Price / Tier Pressure': '#dc2626',
  'Engagement Drop': '#0353e9',
  'Seasonal / Early Drop': '#7c3aed',
};

export function ChartsPanel({
  charts,
  flaggedCount,
  country,
  activeDriverFilter = 'All',
  onSelectDriverFilter,
}: ChartsPanelProps) {
  if (!charts) return null;

  const blanketCost = charts.blanket15MonthlyCost;
  const keepLoopCost = charts.keepLoopMonthlyCost;
  const maxCost = Math.max(1, blanketCost, keepLoopCost);

  return (
    <div className="cost-compare-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
      <section className="ws-card" aria-label="Exit driver distribution">
        <div className="ws-card-head">
          <div>
            <h2 className="ws-card-title">Why Subscribers Are Flagged ({country})</h2>
            <p className="ws-card-sub">
              Breakdown across {flaggedCount.toLocaleString('en-US')} flagged direct-billed accounts
              {onSelectDriverFilter ? ' · Click a group to filter accounts' : ''}
            </p>
          </div>
          {onSelectDriverFilter && activeDriverFilter !== 'All' && (
            <button
              type="button"
              className="btn-link"
              onClick={() => onSelectDriverFilter('All')}
            >
              Clear filter
            </button>
          )}
        </div>

        <div className="drivers-list">
          {charts.driverBreakdown.map((item, idx) => {
            const isSelected = activeDriverFilter === item.driver;
            const color = DRIVER_COLORS[item.driver] ?? '#0353e9';
            return (
              <div
                key={item.driver}
                className={`driver-row ${isSelected ? 'active' : ''}`}
                style={{ cursor: onSelectDriverFilter ? 'pointer' : 'default' }}
                onClick={() => {
                  if (onSelectDriverFilter) {
                    onSelectDriverFilter(isSelected ? 'All' : item.driver);
                  }
                }}
              >
                <div className="driver-row-top">
                  <div>
                    <strong className="driver-name">{item.driver}</strong>
                    <span className="driver-rule">Rule {item.ruleOrder}</span>
                  </div>
                  <div className="driver-nums mono">
                    <strong>{item.count.toLocaleString('en-US')} accounts</strong>
                    <span>{item.pct.toFixed(1)}%</span>
                  </div>
                </div>
                <div className="driver-track">
                  <motion.div
                    className="driver-fill"
                    style={{ background: color }}
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.max(4, item.pct)}%` }}
                    transition={{ duration: 0.4, delay: idx * 0.05 }}
                  />
                </div>
                <div className="driver-foot">
                  <span>Monthly promo cost:</span>
                  <strong className="mono">{formatMoney(item.totalCouponCost, charts.currency)}/mo</strong>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="ws-card" aria-label="Discount spend comparison">
        <div className="ws-card-head">
          <div>
            <h2 className="ws-card-title">Blanket 15% Discount vs. KeepLoop</h2>
            <p className="ws-card-sub">
              Monthly coupon spend computed by the backend across {flaggedCount.toLocaleString('en-US')}{' '}
              flagged accounts
            </p>
          </div>
          <span className="chip">{charts.couponSavingsPct.toFixed(1)}% saved</span>
        </div>

        <div className="cost-bars-panel" style={{ marginBottom: '14px' }}>
          <div className="cost-bar-item">
            <div className="cost-bar-head">
              <span>Blanket 15% Discount (All Flagged)</span>
              <strong className="mono text-crimson">
                {formatMoney(blanketCost, charts.currency)}/mo
              </strong>
            </div>
            <div className="cost-track">
              <motion.div
                className="cost-fill cost-fill-red"
                initial={{ width: 0 }}
                animate={{ width: `${Math.round((blanketCost / maxCost) * 100)}%` }}
                transition={{ duration: 0.45 }}
              />
            </div>
          </div>

          <div className="cost-bar-item">
            <div className="cost-bar-head">
              <span>KeepLoop Targeted Policy</span>
              <strong className="mono text-emerald">
                {formatMoney(keepLoopCost, charts.currency)}/mo
              </strong>
            </div>
            <div className="cost-track">
              <motion.div
                className="cost-fill cost-fill-green"
                initial={{ width: 0 }}
                animate={{
                  width: `${keepLoopCost === 0 ? 3 : Math.max(4, Math.round((keepLoopCost / maxCost) * 100))}%`,
                }}
                transition={{ duration: 0.45, delay: 0.06 }}
              />
            </div>
          </div>
        </div>

        <div className="cost-savings-callout">
          <span className="cost-savings-label">Monthly Coupon Spend Avoided</span>
          <strong className="cost-savings-big mono">
            {formatMoney(charts.monthlyCouponSavings, charts.currency)}/mo
          </strong>
          <p>
            Saves <strong className="mono">{charts.couponSavingsPct.toFixed(1)}%</strong> compared to
            issuing a blanket 15% discount to every flagged subscriber.
          </p>
        </div>
      </section>
    </div>
  );
}
