import {
  ArrowLeft,
  CheckCircle2,
  Database,
  Eye,
  Play,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import type { DashboardPayload, DashboardUserGroup } from '../shared/types';
import { humanizeGroupCopy } from '../shared/workspaceHelpers';

interface ScoreRecommendationsPageProps {
  dashboard: DashboardPayload;
  selectedGroupId: string;
  onSelectGroup: (groupId: string) => void;
  onBackToAtRisk: () => void;
  onOpenReport: () => void;
}

const PILLAR_INFO = [
  {
    key: 'intent' as const,
    label: '1. Cancel Signal',
    max: 15,
    hint: 'Measures active cancel intent and prior exit signals; automatically zeroed when a payment failure is detected.',
  },
  {
    key: 'engage' as const,
    label: '2. Watch Drop & Value',
    max: 35,
    hint: 'Tracks 30-day watch-minute decline and days since last active stream across the subscriber group.',
  },
  {
    key: 'comp' as const,
    label: '3. Device & Rival Pull',
    max: 25,
    hint: 'Captures mobile-only vs. Smart TV stickiness where households face higher competitive switching.',
  },
  {
    key: 'price' as const,
    label: '4. Price Sensitivity',
    max: 25,
    hint: 'Compares average plan price against the market ceiling to spot tier-down candidates before offering discounts.',
  },
];

export function ScoreRecommendationsPage({
  dashboard,
  selectedGroupId,
  onSelectGroup,
  onBackToAtRisk,
  onOpenReport,
}: ScoreRecommendationsPageProps) {
  const [activePillarKey, setActivePillarKey] = useState<'intent' | 'engage' | 'comp' | 'price'>('engage');
  const [previewTab, setPreviewTab] = useState<'simulate' | 'screen'>('simulate');
  const [simStep, setSimStep] = useState<number>(3);

  const selectedGroup: DashboardUserGroup | null =
    dashboard.userGroups.find((g) => g.id === selectedGroupId) ??
    dashboard.userGroups[0] ??
    null;

  if (!selectedGroup) {
    return (
      <section className="ws-card">
        <p className="panel-desc">No subscriber groups available for this market.</p>
      </section>
    );
  }

  const plain = humanizeGroupCopy(selectedGroup);
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const scoreOffset =
    circumference - (Math.min(100, Math.max(0, selectedGroup.score)) / 100) * circumference;

  const gaugeColor =
    selectedGroup.blocked === 'gate1'
      ? '#d97706'
      : selectedGroup.blocked === 'gate2'
        ? '#7c3aed'
        : selectedGroup.score >= 65
          ? '#059669'
          : '#0353e9';

  const handleRunSimulation = () => {
    setPreviewTab('simulate');
    setSimStep(1);
    window.setTimeout(() => setSimStep(2), 240);
    window.setTimeout(() => setSimStep(3), 500);
  };

  const activePillar = PILLAR_INFO.find((p) => p.key === activePillarKey) ?? PILLAR_INFO[0];

  return (
    <div className="page-stack">
      {/* Page Header & Interactive Segment Switcher */}
      <section className="ws-card">
        <div className="ws-card-head">
          <div>
            <span className="section-kicker">
              <Database size={11} style={{ marginRight: 5, verticalAlign: '-1px' }} />
              Data Science &amp; Ops Diagnostics · {dashboard.country} ({dashboard.currency})
            </span>
            <h1 className="page-title-lg">Model Scores &amp; Safety Gates</h1>
            <p className="ws-card-sub">
              Technical scoring view for the data science team. Inspect why the model assigned each
              0–100 retention score, which discount guardrails triggered, and test the subscriber flow.
            </p>
          </div>
          <div className="header-btn-pair">
            <button type="button" className="btn btn-outline btn-sm" onClick={onBackToAtRisk}>
              <ArrowLeft size={14} />
              <span>Upcoming Churners</span>
            </button>
            <button type="button" className="btn btn-primary btn-sm" onClick={onOpenReport}>
              <span>Executive Report →</span>
            </button>
          </div>
        </div>

        {/* Interactive Group Tabs */}
        <div className="group-switcher-strip" role="tablist" aria-label="Select subscriber group to inspect">
          {dashboard.userGroups.map((g) => {
            const p = humanizeGroupCopy(g);
            const active = g.id === selectedGroup.id;
            return (
              <button
                key={g.id}
                type="button"
                role="tab"
                id={`rec-tab-${g.id}`}
                aria-selected={active}
                className={`group-tab-card ${active ? 'active' : ''}`}
                onClick={() => {
                  onSelectGroup(g.id);
                  setSimStep(3);
                }}
              >
                <div className="group-tab-top">
                  <span className="group-tab-name">{p.plainTitle.split(' (')[0]}</span>
                  <span className="group-tab-score mono">{g.score}</span>
                </div>
                <span className="group-tab-meta mono">
                  {g.count.toLocaleString('en-US')} accts · {g.rawPct.toFixed(1)}%
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Main 2-Column Model Diagnostics Studio */}
      <AnimatePresence mode="wait">
        <motion.section
          key={selectedGroup.id}
          className="decision-studio-grid"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
        >
          {/* Left Column: Radial Gauge + Safety Gates + Interactive 4 Pillars */}
          <div className="ws-card studio-left-card">
            <div className="studio-gauge-row">
              <div className="radial-gauge-box" aria-label={`Model score ${selectedGroup.score} out of 100`}>
                <svg width="136" height="136" viewBox="0 0 136 136">
                  <circle cx="68" cy="68" r={radius} fill="none" stroke="#e2e8f0" strokeWidth="10" />
                  <motion.circle
                    cx="68"
                    cy="68"
                    r={radius}
                    fill="none"
                    stroke={gaugeColor}
                    strokeWidth="10"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    initial={{ strokeDashoffset: circumference }}
                    animate={{ strokeDashoffset: scoreOffset }}
                    transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                    transform="rotate(-90 68 68)"
                  />
                </svg>
                <div className="radial-gauge-center">
                  <strong className="mono">{selectedGroup.score}</strong>
                  <span>model score</span>
                </div>
              </div>

              <div className="studio-gauge-copy">
                <span className="studio-group-meta">
                  {selectedGroup.region} · Avg {selectedGroup.priceText} ·{' '}
                  {selectedGroup.count.toLocaleString('en-US')} accounts
                </span>
                <h2>{plain.plainTitle}</h2>
                <div className="studio-verdict-line">
                  <span className={`decision-badge ${selectedGroup.badgeClass}`}>
                    {plain.discountPolicyLabel}
                  </span>
                </div>
              </div>
            </div>

            {/* Pre-Offer Safety Checks */}
            <div className="studio-gates-grid">
              <div className={`studio-gate ${selectedGroup.blocked === 'gate1' ? 'is-blocked' : 'is-clear'}`}>
                <div className="studio-gate-head">
                  {selectedGroup.blocked === 'gate1' ? (
                    <ShieldAlert size={16} className="text-amber" />
                  ) : (
                    <ShieldCheck size={16} className="text-emerald" />
                  )}
                  <span>Payment Failure Check</span>
                </div>
                <strong>{selectedGroup.gate1}</strong>
              </div>

              <div className={`studio-gate ${selectedGroup.blocked === 'gate2' ? 'is-blocked' : 'is-clear'}`}>
                <div className="studio-gate-head">
                  {selectedGroup.blocked === 'gate2' ? (
                    <ShieldAlert size={16} className="text-purple" />
                  ) : (
                    <ShieldCheck size={16} className="text-emerald" />
                  )}
                  <span>Repeat-Canceler Check</span>
                </div>
                <strong>{selectedGroup.gate2}</strong>
              </div>
            </div>

            {/* Interactive 4-Pillar Score Breakdown */}
            <div className="studio-pillars">
              <div className="studio-pillars-head">
                <span>0–100 Model Factor Weights</span>
                <span className="studio-pillars-hint">Click any factor to read logic</span>
              </div>

              {PILLAR_INFO.map((pillar) => {
                const val = selectedGroup.pillars[pillar.key];
                const pct = Math.round((val / pillar.max) * 100);
                const active = activePillarKey === pillar.key;
                return (
                  <button
                    key={pillar.key}
                    type="button"
                    className={`studio-pillar-row ${active ? 'active' : ''}`}
                    onClick={() => setActivePillarKey(pillar.key)}
                  >
                    <span className="pillar-label">{pillar.label}</span>
                    <span className="pillar-bar-bg">
                      <motion.span
                        className="pillar-bar-fill"
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                      />
                    </span>
                    <span className="pillar-val mono">
                      {val} / {pillar.max}
                    </span>
                  </button>
                );
              })}

              <div className="pillar-explainer">
                <strong>{activePillar.label}:</strong> {activePillar.hint}
              </div>
            </div>
          </div>

          {/* Right Column: Recommended Action + Live Flow Simulator & Subscriber Message Preview */}
          <div className="ws-card studio-right-card">
            <div className="studio-rec-banner">
              <div className="studio-rec-top">
                <span className="studio-rec-label">
                  <Sparkles size={14} />
                  <span>Recommended Action</span>
                </span>
                <span className="studio-rec-cost mono">{selectedGroup.costLabel}</span>
              </div>
              <h3>{plain.plainActionTitle}</h3>
              <p>{plain.plainActionDesc}</p>
            </div>

            <div className="preview-tabs-bar">
              <button
                type="button"
                id="btn-simulate-flow"
                className={`preview-tab-btn ${previewTab === 'simulate' ? 'active' : ''}`}
                onClick={handleRunSimulation}
              >
                <Play size={14} />
                <span>Simulate Action Flow</span>
              </button>
              <button
                type="button"
                id="btn-subscriber-screen"
                className={`preview-tab-btn ${previewTab === 'screen' ? 'active' : ''}`}
                onClick={() => setPreviewTab('screen')}
              >
                <Eye size={14} />
                <span>Preview Subscriber Message</span>
              </button>
            </div>

            <AnimatePresence mode="wait">
              {previewTab === 'simulate' ? (
                <motion.div
                  key="sim"
                  className="sim-panel"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="sim-steps">
                    <div className={`sim-step ${simStep >= 1 ? 'done' : ''}`}>
                      <CheckCircle2 size={16} />
                      <div>
                        <strong>1. Discount Guardrails Checked</strong>
                        <span>
                          {selectedGroup.blocked
                            ? `Discount blocked automatically (${selectedGroup.blocked === 'gate1' ? selectedGroup.gate1 : selectedGroup.gate2}).`
                            : 'Payment status and repeat-cancel checks cleared.'}
                        </span>
                      </div>
                    </div>

                    <div className={`sim-step ${simStep >= 2 ? 'done' : ''}`}>
                      <CheckCircle2 size={16} />
                      <div>
                        <strong>2. Proactive Action Matched</strong>
                        <span>
                          Matched {selectedGroup.count.toLocaleString('en-US')} active{' '}
                          {selectedGroup.region} accounts → {plain.plainActionTitle}.
                        </span>
                      </div>
                    </div>

                    <div className={`sim-step ${simStep >= 3 ? 'done' : ''}`}>
                      <CheckCircle2 size={16} />
                      <div>
                        <strong>3. Expected Result</strong>
                        <span>{plain.plainOutcome}</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="screen"
                  className="netflix-preview-card"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="nf-preview-bar">
                    <span className="nf-brand-word">NETFLIX</span>
                    <span className="nf-preview-label">In-App Save Prompt Preview</span>
                  </div>
                  <div className="nf-preview-body">
                    <h4>{plain.subscriberHeadline}</h4>
                    <p>{plain.plainSubscriberPrompt}</p>
                    <div className="nf-preview-actions">
                      <span className="nf-primary-cta">{plain.subscriberCtaLabel}</span>
                      <span className="nf-secondary-cta">Continue to Cancel</span>
                    </div>
                    <div className="nf-preview-foot">
                      Clear billing terms · Cancel anytime in 1 click · {plain.discountPolicyLabel}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.section>
      </AnimatePresence>
    </div>
  );
}
