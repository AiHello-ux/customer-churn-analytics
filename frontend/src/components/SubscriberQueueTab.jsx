import React, { useMemo, useState } from 'react';
import { Search, Plus, Play, CheckCircle2, Ban } from 'lucide-react';
import { INDIA_SEGMENTS } from '../data/retentionData';
import { evaluateSubscriber } from '../engine/decisionEngine';

export default function SubscriberQueueTab({
  accounts,
  policy,
  onAddAccount,
  onPreviewSubscriber,
}) {
  const [filterDecision, setFilterDecision] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedId, setSelectedId] = useState(accounts[0]?.id || '');
  const [showNewForm, setShowNewForm] = useState(false);

  const [newSub, setNewSub] = useState({
    customerName: 'Custom India Subscriber Profile',
    plan: 'Standard (₹499/mo)',
    triggerEvent: 'Cancel Page Visited (₹200 Rival Price Gap)',
    segment: 'STANDARD',
    tenureMonths: 14,
    priorCancels2Yr: 0,
    mandateFailedOrPaused: false,
    cancelFlowVisit: true,
    finishedSingleTitle: false,
    watchDropPct: 50,
    browseStallSec: 80,
    startupLatencySec: 2.1,
    rivalPriceDeltaInr: 200,
    competitorHitDrop: true,
    isCtvHousehold: false,
    priceSensitivity: 'high',
  });

  const evaluatedAccounts = useMemo(
    () => accounts.map((acc) => ({ ...acc, eval: evaluateSubscriber(acc, policy) })),
    [accounts, policy]
  );

  const filtered = evaluatedAccounts.filter((item) => {
    const matchesSearch =
      item.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.triggerEvent.toLowerCase().includes(searchTerm.toLowerCase());
    if (!matchesSearch) return false;
    if (filterDecision === 'ALL') return true;
    return item.eval.decision === filterDecision;
  });

  const selected =
    evaluatedAccounts.find((a) => a.id === selectedId) || evaluatedAccounts[0];

  const totalRetainedMrr = evaluatedAccounts.reduce((sum, a) => sum + a.eval.netRetainedMrrInr, 0);
  const yesCount = evaluatedAccounts.filter((a) => a.eval.decision === 'YES').length;
  const gateBlockedCount = evaluatedAccounts.filter((a) => a.eval.gateBlocked).length;

  const handleCreate = (e) => {
    e.preventDefault();
    const segObj = INDIA_SEGMENTS.find((s) => s.id === newSub.segment);
    const created = {
      ...newSub,
      plan: segObj ? `${segObj.label} (₹${segObj.armInr})` : newSub.plan,
      id: `IN-${101 + accounts.length}`,
    };
    onAddAccount(created);
    setSelectedId(created.id);
    setShowNewForm(false);
  };

  return (
    <>
      {/* Summary Strip */}
      <div className="grid-4">
        <div className="card" style={{ padding: 16 }}>
          <div className="mono" style={{ fontSize: 11, color: 'var(--muted)', fontWeight: 700 }}>
            ACTIVE REVIEW QUEUE
          </div>
          <div className="mono" style={{ fontSize: 26, fontWeight: 800, marginTop: 4 }}>
            {evaluatedAccounts.length} Profiles
          </div>
        </div>
        <div className="card" style={{ padding: 16 }}>
          <div className="mono" style={{ fontSize: 11, color: 'var(--emerald)', fontWeight: 700 }}>
            YES OFFERS (SCORE &gt;={policy.yesThreshold})
          </div>
          <div className="mono" style={{ fontSize: 26, fontWeight: 800, color: 'var(--emerald)', marginTop: 4 }}>
            {yesCount} Saves
          </div>
        </div>
        <div className="card" style={{ padding: 16 }}>
          <div className="mono" style={{ fontSize: 11, color: 'var(--red)', fontWeight: 700 }}>
            EXCLUDED BY GATES (₹0 PROMO)
          </div>
          <div className="mono" style={{ fontSize: 26, fontWeight: 800, color: 'var(--red)', marginTop: 4 }}>
            {gateBlockedCount} Accounts
          </div>
        </div>
        <div className="card" style={{ padding: 16 }}>
          <div className="mono" style={{ fontSize: 11, color: 'var(--brand)', fontWeight: 700 }}>
            EXP. NET RETAINED MRR
          </div>
          <div className="mono" style={{ fontSize: 26, fontWeight: 800, color: 'var(--brand)', marginTop: 4 }}>
            +₹{totalRetainedMrr.toFixed(0)}
          </div>
        </div>
      </div>

      {/* Add Subscriber Form */}
      {showNewForm && (
        <form className="card" onSubmit={handleCreate} style={{ borderColor: 'var(--brand)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <span style={{ fontWeight: 800, fontSize: 16 }}>Add India Subscriber Profile to Queue</span>
            <button type="button" className="btn sm" onClick={() => setShowNewForm(false)}>
              Cancel
            </button>
          </div>
          <div className="grid-4" style={{ marginBottom: 12 }}>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Profile Label</label>
              <input
                className="input"
                value={newSub.customerName}
                onChange={(e) => setNewSub({ ...newSub, customerName: e.target.value })}
                required
              />
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>India Plan Tier (INR)</label>
              <select
                value={newSub.segment}
                onChange={(e) => setNewSub({ ...newSub, segment: e.target.value })}
              >
                {INDIA_SEGMENTS.filter((r) => r.id !== 'BLENDED').map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.label} (₹{r.armInr})
                  </option>
                ))}
              </select>
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Price Sensitivity</label>
              <select
                value={newSub.priceSensitivity}
                onChange={(e) => setNewSub({ ...newSub, priceSensitivity: e.target.value })}
              >
                <option value="high">High (Switch / ₹200+ Gap)</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label>Watch Drop %</label>
              <input
                className="input mono"
                type="number"
                min="0"
                max="100"
                value={newSub.watchDropPct}
                onChange={(e) => setNewSub({ ...newSub, watchDropPct: Number(e.target.value) })}
              />
            </div>
          </div>
          <div style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
              <input
                type="checkbox"
                checked={newSub.mandateFailedOrPaused}
                onChange={(e) =>
                  setNewSub({ ...newSub, mandateFailedOrPaused: e.target.checked })
                }
              />
              RBI Card e-Mandate Fail / UPI Mandate Paused (Gate 1)
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
              <input
                type="checkbox"
                checked={newSub.cancelFlowVisit}
                onChange={(e) => setNewSub({ ...newSub, cancelFlowVisit: e.target.checked })}
              />
              Visited Cancel Flow
            </label>
            <button type="submit" className="btn brand sm">
              Score &amp; Add Profile
            </button>
          </div>
        </form>
      )}

      {/* Profile Queue + Decision Inspector */}
      <div className="grid-2" style={{ gridTemplateColumns: '1.35fr 0.9fr', alignItems: 'start' }}>
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div
            style={{
              padding: '14px 18px',
              borderBottom: '1px solid var(--border)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 10,
              flexWrap: 'wrap',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1, minWidth: 200 }}>
              <Search size={16} color="#64748b" />
              <input
                className="input"
                style={{ padding: '7px 10px' }}
                placeholder="Search profile, plan tier, or trigger..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <button className="btn brand sm" onClick={() => setShowNewForm(true)}>
              <Plus size={15} /> Add Profile
            </button>
          </div>

          <div
            style={{
              padding: '10px 18px',
              borderBottom: '1px solid var(--border)',
              display: 'flex',
              gap: 6,
              flexWrap: 'wrap',
              background: 'var(--bg-soft)',
            }}
          >
            {[
              { id: 'ALL', label: 'All Profiles' },
              { id: 'YES', label: 'YES Offers' },
              { id: 'NUDGE_ONLY', label: '₹0 Content Action' },
              { id: 'NO_DISCOUNT_RECOVERY', label: 'UPI / RBI Recovery (Gate 1)' },
              { id: 'NO_DISCOUNT_PAUSE', label: 'Pause Flow (Gate 2)' },
            ].map((f) => (
              <button
                key={f.id}
                className={`btn sm ${filterDecision === f.id ? 'active' : ''}`}
                onClick={() => setFilterDecision(f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Subscriber Profile</th>
                  <th>Research Basis</th>
                  <th>Score / Gate</th>
                  <th>Automated Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((acc) => {
                  const isSel = acc.id === selected?.id;
                  return (
                    <tr
                      key={acc.id}
                      onClick={() => setSelectedId(acc.id)}
                      style={{
                        cursor: 'pointer',
                        background: isSel ? '#eff6ff' : undefined,
                      }}
                    >
                      <td>
                        <div style={{ fontWeight: 700, color: 'var(--ink)' }}>{acc.customerName}</div>
                        <div className="mono" style={{ fontSize: 11.5, color: 'var(--muted)' }}>
                          {acc.id} · {acc.segment} (₹{acc.eval.armInr}/mo)
                        </div>
                      </td>
                      <td style={{ fontSize: 12.5 }}>{acc.triggerEvent}</td>
                      <td>
                        {acc.eval.gateBlocked ? (
                          <span className="pill red">
                            {acc.eval.gateCode === 'GATE_1_BILLING_RISK' ? 'Gate 1' : 'Gate 2'}
                          </span>
                        ) : (
                          <span className="mono" style={{ fontWeight: 800, color: acc.eval.decisionColor }}>
                            {acc.eval.score}/100
                          </span>
                        )}
                      </td>
                      <td style={{ fontSize: 12.5, fontWeight: 600 }}>{acc.eval.actionHeadline}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Selected Case Detail */}
        {selected && (
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
              <div>
                <div className="mono" style={{ fontSize: 11.5, color: 'var(--muted)' }}>
                  {selected.id} · {selected.plan}
                </div>
                <div style={{ fontSize: 18.5, fontWeight: 800 }}>{selected.customerName}</div>
              </div>
              <span
                className="pill"
                style={{
                  color: selected.eval.decisionColor,
                  borderColor: selected.eval.decisionColor,
                }}
              >
                {selected.eval.gateBlocked ? 'GATE BLOCKED' : `Score ${selected.eval.score}/100`}
              </span>
            </div>

            <div
              style={{
                background: 'var(--bg-soft)',
                border: '1px solid var(--border)',
                borderRadius: 12,
                padding: 14,
                marginBottom: 16,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                {selected.eval.gateBlocked ? (
                  <Ban size={15} color={selected.eval.decisionColor} />
                ) : (
                  <CheckCircle2 size={15} color={selected.eval.decisionColor} />
                )}
                <span className="mono" style={{ fontSize: 11.5, fontWeight: 700, color: selected.eval.decisionColor }}>
                  {selected.eval.decisionBadge}
                </span>
              </div>
              <div style={{ fontWeight: 800, fontSize: 15, marginBottom: 5 }}>
                {selected.eval.actionHeadline}
              </div>
              <p style={{ fontSize: 13, color: 'var(--ink-2)' }}>{selected.eval.actionDetail}</p>
            </div>

            <div style={{ marginBottom: 16 }}>
              <div className="mono" style={{ fontSize: 11, color: 'var(--muted)', marginBottom: 8 }}>
                SCORE BREAKDOWN (4 FACTORS)
              </div>
              {[
                { label: '1. Cancel Intent Trigger', val: selected.eval.pillars.trigger, max: policy.pillarWeights.trigger, color: '#d97706' },
                { label: '2. Watch Drop & Regional ARM', val: selected.eval.pillars.engagementValue, max: policy.pillarWeights.engagementValue, color: '#2563eb' },
                { label: '3. Competitor Price & Shows', val: selected.eval.pillars.competition, max: policy.pillarWeights.competition, color: '#7c3aed' },
                { label: '4. Price Sensitivity', val: selected.eval.pillars.priceSensitivity, max: policy.pillarWeights.priceSensitivity, color: '#059669' },
              ].map((p) => (
                <div key={p.label} style={{ marginBottom: 8 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, marginBottom: 3 }}>
                    <span>{p.label}</span>
                    <span className="mono" style={{ fontWeight: 700 }}>{p.val} / {p.max}</span>
                  </div>
                  <div className="bar-track">
                    <div
                      className="bar-fill"
                      style={{ width: `${Math.min(100, (p.val / Math.max(1, p.max)) * 100)}%`, background: p.color }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="grid-2" style={{ gap: 10, marginBottom: 14 }}>
              <div style={{ background: 'var(--bg-soft)', padding: 10, borderRadius: 10 }}>
                <div className="mono" style={{ fontSize: 11, color: 'var(--muted)' }}>EXP. SAVED MRR</div>
                <div className="mono" style={{ fontSize: 18, fontWeight: 800, color: 'var(--emerald)' }}>
                  +₹{selected.eval.netRetainedMrrInr.toFixed(0)}/mo
                </div>
              </div>
              <div style={{ background: 'var(--bg-soft)', padding: 10, borderRadius: 10 }}>
                <div className="mono" style={{ fontSize: 11, color: 'var(--muted)' }}>DISCOUNT COST</div>
                <div className="mono" style={{ fontSize: 18, fontWeight: 800 }}>
                  ₹{selected.eval.offerCost.toFixed(0)}
                </div>
              </div>
            </div>

            <button
              className="btn brand"
              style={{ width: '100%' }}
              onClick={() => onPreviewSubscriber(selected, selected.eval)}
            >
              <Play size={15} /> Preview Customer Prompt
            </button>
          </div>
        )}
      </div>
    </>
  );
}
