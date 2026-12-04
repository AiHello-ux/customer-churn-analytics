import React, { useState } from 'react';
import { X, CreditCard, PauseCircle, CheckCircle2, Film, Sparkles } from 'lucide-react';

export default function CustomerFlowModal({ subscriber, evaluation, onClose }) {
  const [confirmed, setConfirmed] = useState(false);

  if (!subscriber || !evaluation) return null;

  const mode = evaluation.previewMode;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="enduser-modal" onClick={(e) => e.stopPropagation()}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderBottom: '1px solid #2b2b36',
            paddingBottom: 12,
            marginBottom: 16,
          }}
        >
          <div>
            <div className="mono" style={{ fontSize: 11, color: '#94a3b8' }}>
              CUSTOMER RETENTION PROMPT PREVIEW (INDIA · {subscriber.segment || 'STANDARD'})
            </div>
            <div style={{ fontSize: 14, fontWeight: 700, color: '#e2e8f0' }}>
              {evaluation.decisionBadge}
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close modal"
            style={{
              background: '#23232e',
              border: '1px solid #353544',
              color: '#fff',
              borderRadius: 8,
              width: 32,
              height: 32,
              display: 'grid',
              placeItems: 'center',
              cursor: 'pointer',
            }}
          >
            <X size={16} />
          </button>
        </div>

        {confirmed ? (
          <div style={{ textAlign: 'center', padding: '18px 8px' }}>
            <CheckCircle2 size={44} color="#3fb950" style={{ margin: '0 auto 12px' }} />
            <h3 style={{ fontSize: 20, fontWeight: 800, marginBottom: 8 }}>
              Retention Action Recorded
            </h3>
            <p style={{ fontSize: 13.5, color: '#cbd5e1', marginBottom: 18 }}>
              Expected Net Retained Revenue:{' '}
              <strong style={{ color: '#3fb950' }}>
                +₹{evaluation.netRetainedMrrInr.toFixed(0)}/mo
              </strong>{' '}
              (Offer Cost: <strong>₹{evaluation.offerCost.toFixed(0)}</strong>).
            </p>
            <button className="btn brand" onClick={onClose}>
              Done
            </button>
          </div>
        ) : (
          <>
            {mode === 'BILLING' && (
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                  <CreditCard size={24} color="#f43f5e" />
                  <h3 style={{ fontSize: 20, fontWeight: 800 }}>
                    Complete Payment via NPCI UPI AutoPay
                  </h3>
                </div>
                <p style={{ fontSize: 14, color: '#cbd5e1', marginBottom: 16 }}>
                  Your card e-mandate requires RBI re-verification or your UPI AutoPay mandate is paused
                  in PhonePe / Google Pay. Switch to UPI AutoPay to avoid interruption.{' '}
                  <strong>₹0 discount cost required.</strong>
                </p>
                <div
                  style={{
                    background: '#1e1e28',
                    border: '1px solid #333344',
                    borderRadius: 12,
                    padding: 14,
                    marginBottom: 16,
                    fontSize: 13,
                  }}
                >
                  <div>• Card e-mandates face 20%–30%+ RBI compliance failure spikes</div>
                  <div>• NPCI UPI AutoPay achieves &lt;1% technical declines (&lt;= ₹15,000 limit)</div>
                </div>
                <div style={{ display: 'flex', gap: 10 }}>
                  <button className="btn brand" style={{ flex: 1 }} onClick={() => setConfirmed(true)}>
                    Retry via UPI AutoPay
                  </button>
                  <button className="btn" style={{ background: '#23232e', color: '#fff', borderColor: '#3a3a4a' }} onClick={onClose}>
                    Close
                  </button>
                </div>
              </div>
            )}

            {mode === 'PAUSE' && (
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                  <PauseCircle size={24} color="#a78bfa" />
                  <h3 style={{ fontSize: 20, fontWeight: 800 }}>
                    Pause Your Membership for 30 Days
                  </h3>
                </div>
                <p style={{ fontSize: 14, color: '#cbd5e1', marginBottom: 16 }}>
                  Taking a break after a film or premiere? Pause billing for 30 days at ₹0 cost instead of
                  canceling. Your profiles and saved watchlist stay ready when you return.
                </p>
                <div
                  style={{
                    background: '#1e1e28',
                    border: '1px solid #4c1d95',
                    borderRadius: 12,
                    padding: 14,
                    marginBottom: 16,
                    fontSize: 13,
                  }}
                >
                  <div>• Guardrail blocks ₹0 promotional cash discounts inside months 1–3</div>
                  <div>• Keeps watchlist ready for upcoming Hindi &amp; regional releases</div>
                </div>
                <div style={{ display: 'flex', gap: 10 }}>
                  <button className="btn brand" style={{ flex: 1 }} onClick={() => setConfirmed(true)}>
                    Pause Membership (30 Days)
                  </button>
                  <button className="btn" style={{ background: '#23232e', color: '#fff', borderColor: '#3a3a4a' }} onClick={onClose}>
                    Cancel Instead
                  </button>
                </div>
              </div>
            )}

            {(mode === 'YES_DOWNGRADE' || mode === 'YES_DISCOUNT') && (
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                  <Sparkles size={24} color="#34d399" />
                  <h3 style={{ fontSize: 20, fontWeight: 800 }}>
                    {mode === 'YES_DOWNGRADE'
                      ? evaluation.armInr >= 499
                        ? 'Switch to Basic HD for ₹199/mo'
                        : 'Switch to Mobile Plan for ₹149/mo'
                      : `Receive ₹${evaluation.offerCost.toFixed(0)} Off Next Month to Stay`}
                  </h3>
                </div>
                <p style={{ fontSize: 14, color: '#cbd5e1', marginBottom: 16 }}>
                  {mode === 'YES_DOWNGRADE'
                    ? `Keep your membership and watchlist on an affordable ₹${evaluation.armInr >= 499 ? 199 : 149}/mo plan instead of canceling.`
                    : 'Targeted credit matched to your plan tier and price sensitivity. Standard billing resumes next cycle.'}
                </p>
                <div style={{ display: 'flex', gap: 10 }}>
                  <button className="btn brand" style={{ flex: 1 }} onClick={() => setConfirmed(true)}>
                    {mode === 'YES_DOWNGRADE'
                      ? `Switch to ₹${evaluation.armInr >= 499 ? 199 : 149}/mo Plan`
                      : 'Apply Offer & Continue'}
                  </button>
                  <button className="btn" style={{ background: '#23232e', color: '#fff', borderColor: '#3a3a4a' }} onClick={onClose}>
                    Decline &amp; Cancel
                  </button>
                </div>
              </div>
            )}

            {(mode === 'NUDGE' || mode === 'NO_OFFER') && (
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                  <Film size={24} color="#60a5fa" />
                  <h3 style={{ fontSize: 20, fontWeight: 800 }}>
                    {mode === 'NUDGE'
                      ? 'Show Upcoming Indian & Regional Releases (₹0)'
                      : 'Complete Standard Cancellation (Protect Margin)'}
                  </h3>
                </div>
                <p style={{ fontSize: 14, color: '#cbd5e1', marginBottom: 16 }}>
                  {mode === 'NUDGE'
                    ? 'Local programming drives 65% of Indian sign-ups and >40% of viewing (MPA), while recommendations power 75%–80% of watch hours. Show matched upcoming releases on the home row.'
                    : 'Account score is below cutoff — no cash discount triggered, preserving Netflix India FY25 net profit (₹85 Cr).'}
                </p>
                <div style={{ display: 'flex', gap: 10 }}>
                  <button className="btn brand" style={{ flex: 1 }} onClick={() => setConfirmed(true)}>
                    {mode === 'NUDGE' ? 'Display Upcoming Releases' : 'Confirm Cancellation'}
                  </button>
                  <button className="btn" style={{ background: '#23232e', color: '#fff', borderColor: '#3a3a4a' }} onClick={onClose}>
                    Close
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
