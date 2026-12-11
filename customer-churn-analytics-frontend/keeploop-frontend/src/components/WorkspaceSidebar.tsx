import {
  BarChart3,
  Database,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Users,
} from 'lucide-react';
import { motion } from 'motion/react';
import type { AuthUser } from '../shared/types';

export type HeadSection = 'overview' | 'recommendations';
export type AnalysisSection = 'overview' | 'groups' | 'accounts' | 'insights';
export type WorkspaceSection = HeadSection | AnalysisSection;

interface WorkspaceSidebarProps {
  activeSection: WorkspaceSection;
  onSelectSection: (section: WorkspaceSection) => void;
  user: AuthUser;
  flaggedCount: number;
  countryLabel: string;
  onSignOut: () => void;
}

const HEAD_NAV_ITEMS: Array<{
  id: HeadSection;
  label: string;
  desc: string;
  icon: typeof LayoutDashboard;
}> = [
  {
    id: 'overview',
    label: 'Executive Summary',
    desc: 'Key numbers & cost savings',
    icon: LayoutDashboard,
  },
  {
    id: 'recommendations',
    label: 'Recommendations',
    desc: 'Actions by subscriber group',
    icon: Users,
  },
];

const ANALYSIS_NAV_ITEMS: Array<{
  id: AnalysisSection;
  label: string;
  desc: string;
  icon: typeof LayoutDashboard;
}> = [
  {
    id: 'overview',
    label: 'Cohort Audit & Signals',
    desc: 'Funnel exclusions, plans & signals',
    icon: LayoutDashboard,
  },
  {
    id: 'groups',
    label: 'Rule Matrix & Brief',
    desc: 'Rule logic, economics & Head brief',
    icon: Users,
  },
  {
    id: 'accounts',
    label: 'Flagged Accounts',
    desc: 'Inspect signals & preview',
    icon: ListChecks,
  },
  {
    id: 'insights',
    label: 'APAC Dataset & Benchmarks',
    desc: 'Dataset scale, prices & benchmarks',
    icon: Database,
  },
];

export function WorkspaceSidebar({
  activeSection,
  onSelectSection,
  user,
  flaggedCount,
  countryLabel,
  onSignOut,
}: WorkspaceSidebarProps) {
  const isHead = user.role === 'head';
  const navItems = isHead ? HEAD_NAV_ITEMS : ANALYSIS_NAV_ITEMS;
  const initials = user.name.slice(0, 2).toUpperCase();

  return (
    <aside className="ws-sidebar" aria-label="Workspace navigation">
      <div className="ws-sidebar-top">
        <div className="ws-brand-btn">
          <span className="site-logo-badge" aria-hidden="true">
            <svg width="24" height="24" viewBox="0 0 28 28" fill="none">
              <circle cx="14" cy="14" r="12.5" stroke="#0B57D0" strokeWidth="2.1" />
              <path
                d="M18.6 10.6C17.6 9.3 15.9 8.5 14 8.5C10.96 8.5 8.5 10.96 8.5 14C8.5 17.04 10.96 19.5 14 19.5C16.28 19.5 18.23 18.12 19.06 16.15"
                stroke="#0B57D0"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              <path
                d="M16.2 11.1H19.4V7.9"
                stroke="#0B57D0"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <span className="ws-brand-text">
            <strong>KeepLoop</strong>
            <small>{isHead ? 'Head Dashboard' : 'Analytical Dashboard'}</small>
          </span>
        </div>

        <div className="ws-market-strip">
          <BarChart3 size={14} />
          <span>{countryLabel}</span>
          <span className="ws-market-sep" aria-hidden="true">·</span>
          <span className="mono">{flaggedCount.toLocaleString('en-US')} flagged</span>
        </div>

        <nav className="ws-nav-list" aria-label="Workspace sections">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                id={`nav-section-${item.id}`}
                type="button"
                className={`ws-nav-item ${active ? 'active' : ''}`}
                onClick={() => onSelectSection(item.id)}
                aria-current={active ? 'page' : undefined}
              >
                {active && (
                  <motion.span
                    layoutId="ws-sidebar-active-bg"
                    className="ws-nav-active-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  />
                )}
                <Icon size={17} className="ws-nav-icon" />
                <span className="ws-nav-copy">
                  <span className="ws-nav-title">{item.label}</span>
                  <span className="ws-nav-desc">{item.desc}</span>
                </span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="ws-sidebar-footer">
        <div className="ws-user-card">
          <span className="ws-user-avatar" aria-hidden="true">
            {initials}
          </span>
          <div className="ws-user-meta">
            <strong>{user.name}</strong>
            <span>{user.title}</span>
          </div>
        </div>

        <button type="button" className="ws-footer-btn ws-signout-full" onClick={onSignOut}>
          <LogOut size={14} />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
}
