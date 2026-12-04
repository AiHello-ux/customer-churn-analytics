import React, { useState } from 'react';
import {
  Inbox,
  Sliders,
  BarChart3,
  ExternalLink,
  LogOut,
  ShieldCheck,
} from 'lucide-react';
import SubscriberQueueTab from './SubscriberQueueTab';
import RulesStudioTab from './RulesStudioTab';
import RoiAndAuditTab from './RoiAndAuditTab';

export default function WorkspaceShell({
  user,
  accounts,
  policy,
  onChangePolicy,
  onAddAccount,
  onPreviewSubscriber,
  onBackStorefront,
  onLogout,
}) {
  const [tab, setTab] = useState('queue');

  const NAV = [
    { id: 'queue', label: 'Subscriber Profiles & Actions', icon: Inbox },
    { id: 'rules', label: 'Retention Rules Studio', icon: Sliders },
    { id: 'roi', label: 'Benchmarks, ROI & Sources', icon: BarChart3 },
  ];

  return (
    <div className="ws-shell">
      <aside className="ws-sidebar">
        <div>
          <div style={{ padding: '6px 8px 18px', borderBottom: '1px solid rgba(255,255,255,0.1)', marginBottom: 16 }}>
            <div className="mono" style={{ fontSize: 11, color: '#60a5fa', fontWeight: 700 }}>
              TEAM WORKSPACE
            </div>
            <div style={{ fontSize: 17, fontWeight: 800, color: '#fff', marginTop: 2 }}>
              RetentionOS
            </div>
            <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 2 }}>
              {user.workspace}
            </div>
          </div>

          {NAV.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                className={`ws-nav-btn ${tab === item.id ? 'active' : ''}`}
                onClick={() => setTab(item.id)}
              >
                <Icon size={17} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: 14 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#fff' }}>{user.name}</div>
          <div style={{ fontSize: 11.5, color: '#94a3b8', marginBottom: 10 }}>{user.role}</div>
          <button
            className="btn sm"
            style={{ width: '100%', background: 'rgba(255,255,255,0.08)', color: '#fff', borderColor: 'rgba(255,255,255,0.18)', marginBottom: 8 }}
            onClick={onBackStorefront}
          >
            <ExternalLink size={13} /> Public Website
          </button>
          <button
            className="btn sm"
            style={{ width: '100%', background: 'transparent', color: '#cbd5e1', borderColor: 'rgba(255,255,255,0.14)' }}
            onClick={onLogout}
          >
            <LogOut size={13} /> Sign Out
          </button>
        </div>
      </aside>

      <div>
        <header className="ws-topbar">
          <div>
            <div style={{ fontWeight: 800, fontSize: 16 }}>
              {NAV.find((n) => n.id === tab)?.label}
            </div>
            <div style={{ fontSize: 12.5, color: 'var(--muted)' }}>
              ServiceNow-Style Retention Engine · Netflix India &amp; Asia-Pacific Case
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <span className="pill green">
              <ShieldCheck size={12} /> No Kaggle Data
            </span>
            <span className="pill brand">YES &gt;= {policy.yesThreshold}</span>
            <span className="pill">Nudge {policy.nudgeThreshold}–{policy.yesThreshold - 1}</span>
          </div>
        </header>

        <main className="ws-content">
          {tab === 'queue' && (
            <SubscriberQueueTab
              accounts={accounts}
              policy={policy}
              onAddAccount={onAddAccount}
              onPreviewSubscriber={onPreviewSubscriber}
            />
          )}
          {tab === 'rules' && (
            <RulesStudioTab
              policy={policy}
              onChangePolicy={onChangePolicy}
              accounts={accounts}
            />
          )}
          {tab === 'roi' && <RoiAndAuditTab />}
        </main>
      </div>
    </div>
  );
}
