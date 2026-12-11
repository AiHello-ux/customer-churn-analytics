import { X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect } from 'react';
import type { CustomerModalPayload } from '../shared/types';

interface CustomerFlowModalProps {
  open: boolean;
  accountId: string;
  payload: CustomerModalPayload | null;
  onClose: () => void;
}

export function CustomerFlowModal({
  open,
  accountId,
  payload,
  onClose,
}: CustomerFlowModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && payload && (
        <motion.div
          key="customer-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 60,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'rgba(15, 23, 42, 0.55)',
            padding: '16px',
          }}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="customer-modal-title"
            initial={{ opacity: 0, y: 10, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.97 }}
            transition={{ duration: 0.2 }}
            className="netflix-preview-card"
            style={{ width: '100%', maxWidth: '520px' }}
          >
            <div className="nf-preview-bar">
              <div>
                <span className="nf-brand-word">NETFLIX</span>
                <span className="nf-preview-label" style={{ marginLeft: '10px' }}>
                  {accountId} · {payload.currentPlanLabel}
                </span>
              </div>
              <button
                type="button"
                className="inline-preview-close"
                onClick={onClose}
                aria-label="Close subscriber preview"
              >
                <X size={16} />
              </button>
            </div>

            <div className="nf-preview-body">
              <span className="nf-preview-label" style={{ color: '#93c5fd' }}>
                {payload.offerPriceLabel}
              </span>
              <h4 id="customer-modal-title">{payload.headline}</h4>
              <p>{payload.body}</p>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '10px',
                  padding: '10px 0',
                  borderTop: '1px solid #262626',
                  borderBottom: '1px solid #262626',
                  fontSize: '12px',
                }}
              >
                <div>
                  <div style={{ color: '#a3a3a3' }}>Last Title Watched</div>
                  <strong style={{ color: '#ffffff' }}>{payload.lastTitleWatched}</strong>
                </div>
                <div>
                  <div style={{ color: '#a3a3a3' }}>Delivery Channel</div>
                  <strong style={{ color: '#ffffff' }}>{payload.channelHint}</strong>
                </div>
              </div>

              <div className="nf-preview-actions">
                <span className="nf-primary-cta">{payload.primaryCta}</span>
                <span className="nf-secondary-cta">{payload.secondaryCta}</span>
              </div>

              <div className="nf-preview-foot">{payload.nextBillingTerms}</div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
