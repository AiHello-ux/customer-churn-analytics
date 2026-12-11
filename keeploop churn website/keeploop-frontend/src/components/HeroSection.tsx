interface HeroSectionProps {
  loading: boolean;
  errorMsg: string | null;
  onUploadCsv: () => void;
  onLoadSampleData: () => void;
}

const HIGHLIGHTS = [
  'Recover failed card & UPI renewals',
  'Pause post-show & seasonal exits',
  'Save discounts for users on the fence',
] as const;

export function HeroSection({
  loading,
  errorMsg,
  onUploadCsv,
  onLoadSampleData,
}: HeroSectionProps) {
  return (
    <main className="hero-shell">
      <section className="hero-content" aria-labelledby="hero-headline">
        <div className="hero-pill hero-anim hero-anim-1">
          <span className="hero-pill-icon" aria-hidden="true">
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
              <circle cx="8" cy="8" r="6.25" stroke="currentColor" strokeWidth="1.5" />
              <path
                d="M6.7 5.7L10.3 8L6.7 10.3V5.7Z"
                fill="currentColor"
              />
            </svg>
          </span>
          <span>OTT Subscriber Retention</span>
        </div>

        <h1 id="hero-headline" className="hero-headline hero-anim hero-anim-2">
          Giving discounts is not the only way to retain subscribers.
        </h1>

        <p className="hero-subtitle hero-anim hero-anim-3">
          Spot why streaming users are leaving and pick the right fix—UPI retry, pause, or plan
          step-down—before wasting a discount.
        </p>

        <ul className="hero-checks hero-anim hero-anim-4" aria-label="Key retention capabilities">
          {HIGHLIGHTS.map((item) => (
            <li key={item} className="hero-check-item">
              <svg
                className="hero-check-icon"
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M3.2 8.4L6.4 11.6L12.8 4.8"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span>{item}</span>
            </li>
          ))}
        </ul>

        <div className="hero-actions hero-anim hero-anim-5">
          <button
            type="button"
            id="btn-hero-upload"
            className="hero-btn-primary"
            onClick={onUploadCsv}
            disabled={loading}
          >
            <span>{loading ? 'Loading Dataset…' : 'Upload Subscriber CSV'}</span>
            <svg
              className="hero-arrow"
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M3.25 8H12.75M8.75 4L12.75 8L8.75 12"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>

          <button
            type="button"
            id="btn-hero-sample"
            className="hero-btn-secondary"
            onClick={onLoadSampleData}
            disabled={loading}
          >
            <span>Load Sample Data</span>
            <svg
              className="hero-arrow"
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M3.25 8H12.75M8.75 4L12.75 8L8.75 12"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>

        {errorMsg && (
          <div className="hero-error" role="alert">
            {errorMsg}
          </div>
        )}
      </section>
    </main>
  );
}
