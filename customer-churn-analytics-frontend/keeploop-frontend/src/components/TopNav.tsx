import { ArrowLeft } from 'lucide-react';

interface TopNavProps {
  primaryLabel?: string;
  primaryVariant?: 'primary' | 'back';
  showPrimaryAction?: boolean;
  onPrimaryAction?: () => void;
  onGoHome: () => void;
}

export function TopNav({
  primaryLabel = 'Open Workspace',
  primaryVariant = 'primary',
  showPrimaryAction = true,
  onPrimaryAction,
  onGoHome,
}: TopNavProps) {
  return (
    <header className="site-topbar">
      <div className="site-topbar-inner">
        <button
          type="button"
          className="site-brand"
          onClick={onGoHome}
          aria-label="KeepLoop Home"
        >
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
          <span className="site-brand-name">KeepLoop</span>
        </button>

        {showPrimaryAction && onPrimaryAction && (
          <button
            type="button"
            id={primaryVariant === 'back' ? 'btn-back-to-login' : 'btn-open-workspace'}
            className={primaryVariant === 'back' ? 'topbar-back-btn' : 'topbar-cta'}
            onClick={onPrimaryAction}
          >
            {primaryVariant === 'back' && <ArrowLeft size={15} />}
            <span>{primaryLabel}</span>
          </button>
        )}
      </div>
    </header>
  );
}
