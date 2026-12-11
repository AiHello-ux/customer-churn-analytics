import {
  Database,
  LayoutDashboard,
  ListChecks,
  LogOut,
  RefreshCw,
  Upload,
  Users,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { AnalysisDashboard } from './components/AnalysisDashboard';
import { CsvUploadPage } from './components/CsvUploadPage';
import { CustomerFlowModal } from './components/CustomerFlowModal';
import { HeadDashboard } from './components/HeadDashboard';
import { LoginPage } from './components/LoginPage';
import { TopNav } from './components/TopNav';
import {
  type AnalysisSection,
  type HeadSection,
  WorkspaceSidebar,
  type WorkspaceSection,
} from './components/WorkspaceSidebar';
import {
  apiGet,
  apiPost,
  apiRootGet,
  apiRootPost,
  getStoredToken,
  setStoredToken,
} from './shared/api';
import { canAccessCsvUploadPage, getPostLoginView } from './shared/workspaceHelpers';
import type {
  AccountDecision,
  ActionCode,
  AsiaSummary,
  AuthUser,
  CohortChartStats,
  CountryCurrencyOption,
  CustomerModalPayload,
  DataAuditSummary,
  ExitDriver,
  FlaggedAccount,
  LiveImpactSummary,
  PredictionsMap,
} from './shared/types';

interface CohortsResponse {
  options: CountryCurrencyOption[];
  default: string;
  source: string;
  rows: number;
}

interface UploadResponse {
  token: string;
  rows: number;
  options: CountryCurrencyOption[];
  default: string;
}

interface EvaluateResponse {
  audit: DataAuditSummary;
  flagged: FlaggedAccount[];
}

interface AnalysisRunResponse {
  steps?: string[];
  message?: string;
}

const EMPTY_AUDIT: DataAuditSummary = {
  totalRows: 0,
  excludedCanceledOrPaused: 0,
  excludedPartnerBilled: 0,
  eligibleDirectBilled: 0,
  flaggedCount: 0,
  healthyCount: 0,
  partnerNamesSample: [],
  currency: 'INR',
  country: 'India',
};

const EMPTY_IMPACT: LiveImpactSummary = {
  approvedSaves: 0,
  zeroCouponSavesCount: 0,
  zeroCouponSavesPct: 0,
  monthlyRevenueProtected: 0,
  approvedMonthlyBilling: 0,
  discountSpend: 0,
  blanket15OnApproved: 0,
  couponSpendSavedVsBlanket: 0,
  currency: 'INR',
};

const SECTION_TITLES: Record<WorkspaceSection, string> = {
  overview: 'Cohort Audit & Signals',
  recommendations: 'Recommendations',
  groups: 'Rule Matrix & Brief for Head',
  accounts: 'Flagged Accounts & Signals',
  insights: 'APAC Dataset & Benchmarks',
};

export default function App() {
  const [authChecking, setAuthChecking] = useState<boolean>(Boolean(getStoredToken()));
  const [user, setUser] = useState<AuthUser | null>(null);
  const [postLoginView, setPostLoginView] = useState<'upload' | 'dashboard'>('dashboard');
  const [activeSection, setActiveSection] = useState<WorkspaceSection>('overview');

  const [sourceLabel, setSourceLabel] = useState<string>('Netflix APAC · Backend Dataset');
  const [uploadToken, setUploadToken] = useState<string | null>(null);
  const [options, setOptions] = useState<CountryCurrencyOption[]>([]);
  const [countryCurrencyKey, setCountryCurrencyKey] = useState<string>('India|INR');

  const [audit, setAudit] = useState<DataAuditSummary>(EMPTY_AUDIT);
  const [flagged, setFlagged] = useState<FlaggedAccount[]>([]);
  const [charts, setCharts] = useState<CohortChartStats | null>(null);
  const [liveImpact, setLiveImpact] = useState<LiveImpactSummary>(EMPTY_IMPACT);
  const [decisions, setDecisions] = useState<Record<string, AccountDecision>>({});
  const [asiaSummary, setAsiaSummary] = useState<AsiaSummary | null>(null);
  const [predictions, setPredictions] = useState<PredictionsMap | null>(null);

  const [driverFilter, setDriverFilter] = useState<'All' | ExitDriver>('All');
  const [previewTarget, setPreviewTarget] = useState<{
    account: FlaggedAccount;
    actionCode: ActionCode;
  } | null>(null);
  const [previewPayload, setPreviewPayload] = useState<CustomerModalPayload | null>(null);

  const [loading, setLoading] = useState<boolean>(false);
  const [runningAnalysis, setRunningAnalysis] = useState<boolean>(false);
  const [analysisBanner, setAnalysisBanner] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const evaluateAndLoad = useCallback(
    async (key: string, token: string | null) => {
      setLoading(true);
      setErrorMsg(null);
      try {
        const evalRes = await apiPost<EvaluateResponse>('evaluate', {
          countryCurrencyKey: key,
          uploadToken: token,
        });
        const chartsRes = await apiPost<CohortChartStats>('charts', {
          flagged: evalRes.flagged,
          currency: evalRes.audit.currency,
        });
        setAudit(evalRes.audit);
        setFlagged(evalRes.flagged);
        setCharts(chartsRes);
        setDecisions({});
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : 'Failed to evaluate cohort.');
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  const loadInitialWorkspace = useCallback(
    async (loggedUser: AuthUser) => {
      setLoading(true);
      setErrorMsg(null);
      try {
        const cohorts = await apiGet<CohortsResponse>('cohorts');
        const defaultKey = cohorts.default || 'India|INR';
        setOptions(cohorts.options);
        setCountryCurrencyKey(defaultKey);
        setUploadToken(null);
        setSourceLabel(`${cohorts.source} · ${cohorts.rows.toLocaleString('en-US')} rows`);

        if (loggedUser.role === 'analysis') {
          const [summary, predBenchmarks] = await Promise.all([
            apiRootGet<AsiaSummary>('asia/summary'),
            apiRootGet<PredictionsMap>('predictions'),
          ]);
          setAsiaSummary(summary);
          setPredictions(predBenchmarks);
        }

        await evaluateAndLoad(defaultKey, null);
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : 'Unable to load backend data.');
        setLoading(false);
      }
    },
    [evaluateAndLoad],
  );

  useEffect(() => {
    const token = getStoredToken();
    if (!token) {
      setAuthChecking(false);
      return;
    }
    apiRootGet<{ user: AuthUser }>('auth/me')
      .then((res) => {
        setUser(res.user);
        setActiveSection('overview');
        setPostLoginView(getPostLoginView(res.user.role));
        void loadInitialWorkspace(res.user);
      })
      .catch(() => {
        setStoredToken(null);
        setUser(null);
      })
      .finally(() => {
        setAuthChecking(false);
      });
  }, [loadInitialWorkspace]);

  useEffect(() => {
    if (!user) return;
    apiPost<LiveImpactSummary>('impact', {
      flagged,
      decisions,
      currency: audit.currency,
    })
      .then(setLiveImpact)
      .catch(() => setLiveImpact(EMPTY_IMPACT));
  }, [user, flagged, decisions, audit.currency]);

  useEffect(() => {
    if (!previewTarget) {
      setPreviewPayload(null);
      return;
    }
    apiPost<CustomerModalPayload>('modal', {
      account: previewTarget.account,
      actionCode: previewTarget.actionCode,
    })
      .then(setPreviewPayload)
      .catch(() => setPreviewPayload(null));
  }, [previewTarget]);

  const handleLoginSuccess = (loggedUser: AuthUser) => {
    setUser(loggedUser);
    setActiveSection('overview');
    setPostLoginView(getPostLoginView(loggedUser.role));
    setDriverFilter('All');
    setAnalysisBanner(null);
    void loadInitialWorkspace(loggedUser);
  };

  const handleSignOut = () => {
    setStoredToken(null);
    setUser(null);
    setPostLoginView('dashboard');
    setFlagged([]);
    setCharts(null);
    setDecisions({});
    setPreviewTarget(null);
    setAnalysisBanner(null);
    setErrorMsg(null);
  };

  const handleCountryChange = (nextKey: string) => {
    setCountryCurrencyKey(nextKey);
    setAnalysisBanner(null);
    void evaluateAndLoad(nextKey, uploadToken);
  };

  const handleResetDemo = () => {
    if (!user) return;
    setAnalysisBanner(null);
    void loadInitialWorkspace(user);
  };

  const handleUploadCsvFile = async (file: File) => {
    if (!user || !canAccessCsvUploadPage(user.role)) return;

    setLoading(true);
    setErrorMsg(null);
    try {
      const csvText = await file.text();
      const uploaded = await apiPost<UploadResponse>('upload', { csvText });
      const nextKey = uploaded.default || uploaded.options[0]?.key || 'India|INR';
      setOptions(uploaded.options);
      setUploadToken(uploaded.token);
      setCountryCurrencyKey(nextKey);
      setSourceLabel(`${file.name} · ${uploaded.rows.toLocaleString('en-US')} rows`);
      setDriverFilter('All');
      setAnalysisBanner(null);
      await evaluateAndLoad(nextKey, uploaded.token);
      setActiveSection('overview');
      setPostLoginView('dashboard');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'CSV upload failed.');
      setLoading(false);
    }
  };

  const handleRunAnalysis = async () => {
    setRunningAnalysis(true);
    setErrorMsg(null);
    try {
      const [res] = await Promise.all([
        apiRootPost<AnalysisRunResponse>('analysis/run', {}),
        evaluateAndLoad(countryCurrencyKey, uploadToken),
      ]);
      setAnalysisBanner(res.message || 'Cohort evaluation updated from backend.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Analysis failed.');
    } finally {
      setRunningAnalysis(false);
    }
  };

  const handleBatchApproveRule = (ruleOrder: 1 | 2 | 3 | 4) => {
    setDecisions((prev) => {
      const next = { ...prev };
      for (const row of flagged) {
        if (row.ruleOrder === ruleOrder && !next[row.accountId]) {
          next[row.accountId] = {
            status: 'Approved',
            actionCode: row.recommendedActionCode,
            actionLabel: row.recommendedActionLabel,
            couponCost: row.couponCost,
            retainedMonthlyRevenue: row.retainedMonthlyRevenue,
          };
        }
      }
      return next;
    });
  };

  const handleBatchClearRule = (ruleOrder: 1 | 2 | 3 | 4) => {
    setDecisions((prev) => {
      const next = { ...prev };
      for (const row of flagged) {
        if (row.ruleOrder === ruleOrder) {
          delete next[row.accountId];
        }
      }
      return next;
    });
  };

  if (authChecking) {
    return (
      <main className="login-shell">
        <div className="ws-card ws-loading-card">
          <div className="status-left">
            <span className="status-spinner" />
            <span>Verifying session…</span>
          </div>
        </div>
      </main>
    );
  }

  if (!user) {
    return (
      <>
        <TopNav showPrimaryAction={false} onGoHome={() => {}} />
        <LoginPage onSuccess={handleLoginSuccess} />
      </>
    );
  }

  if (canAccessCsvUploadPage(user.role) && postLoginView === 'upload') {
    return (
      <CsvUploadPage
        user={user}
        uploading={loading}
        errorMsg={errorMsg}
        currentSourceLabel={sourceLabel}
        onUploadFile={handleUploadCsvFile}
        onSignOut={handleSignOut}
      />
    );
  }

  const isHead = user.role === 'head';

  return (
    <div className="ws-shell">

      <WorkspaceSidebar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        user={user}
        flaggedCount={audit.flaggedCount}
        countryLabel={`${audit.country} (${audit.currency})`}
        onSignOut={handleSignOut}
      />

      <div className="ws-main">
        <header className="ws-topbar">
          <div className="ws-topbar-left">
            <div className="ws-breadcrumb">
              <span>{isHead ? 'Head Dashboard' : 'Analytical Dashboard'}</span>
              <span aria-hidden="true">/</span>
              <strong>
                {isHead && activeSection === 'overview'
                  ? 'Executive Summary'
                  : SECTION_TITLES[activeSection]}
              </strong>
            </div>
            <span className="ws-dataset-caption">
              {audit.country} ({audit.currency})
              {!isHead ? ` · ${sourceLabel}` : ''}
            </span>
          </div>

          <div className="ws-topbar-actions">
            {!isHead && (
              <>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => {
                    setErrorMsg(null);
                    setPostLoginView('upload');
                  }}
                  disabled={loading}
                >
                  <Upload size={13} />
                  <span>Upload CSV</span>
                </button>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={handleResetDemo}
                  disabled={loading}
                >
                  APAC Dataset
                </button>
              </>
            )}

            <select
              aria-label="Market and currency filter"
              className="compact-select"
              value={countryCurrencyKey}
              onChange={(e) => handleCountryChange(e.target.value)}
              disabled={options.length === 0 || loading}
            >
              {options.map((opt) => (
                <option key={opt.key} value={opt.key}>
                  {opt.label} ({opt.count})
                </option>
              ))}
            </select>

            {!isHead && (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => void handleRunAnalysis()}
                disabled={loading || runningAnalysis}
              >
                <RefreshCw size={13} className={runningAnalysis ? 'icon-spin' : ''} />
                <span>{runningAnalysis ? 'Running…' : 'Run Analysis'}</span>
              </button>
            )}
          </div>
        </header>

        <div className="ws-mobile-bar">
          <nav
            className={`ws-mobile-nav ${isHead ? 'is-exec' : ''}`}
            style={{ gridTemplateColumns: isHead ? 'repeat(2, 1fr)' : 'repeat(4, 1fr)' }}
          >
            {isHead ? (
              <>
                <button
                  type="button"
                  className={`ws-mobile-tab ${activeSection === 'overview' ? 'active' : ''}`}
                  onClick={() => setActiveSection('overview')}
                >
                  <LayoutDashboard size={14} />
                  <span>Summary</span>
                </button>
                <button
                  type="button"
                  className={`ws-mobile-tab ${activeSection === 'recommendations' ? 'active' : ''}`}
                  onClick={() => setActiveSection('recommendations')}
                >
                  <Users size={14} />
                  <span>Recommendations</span>
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  className={`ws-mobile-tab ${activeSection === 'overview' ? 'active' : ''}`}
                  onClick={() => setActiveSection('overview')}
                >
                  <LayoutDashboard size={14} />
                  <span>Audit</span>
                </button>
                <button
                  type="button"
                  className={`ws-mobile-tab ${activeSection === 'groups' ? 'active' : ''}`}
                  onClick={() => setActiveSection('groups')}
                >
                  <Users size={14} />
                  <span>Matrix</span>
                </button>
                <button
                  type="button"
                  className={`ws-mobile-tab ${activeSection === 'accounts' ? 'active' : ''}`}
                  onClick={() => setActiveSection('accounts')}
                >
                  <ListChecks size={14} />
                  <span>Accounts</span>
                </button>
                <button
                  type="button"
                  className={`ws-mobile-tab ${activeSection === 'insights' ? 'active' : ''}`}
                  onClick={() => setActiveSection('insights')}
                >
                  <Database size={14} />
                  <span>Model</span>
                </button>
              </>
            )}
          </nav>
          <div className="ws-mobile-role-strip" style={{ justifyContent: 'space-between' }}>
            <span style={{ fontSize: '12px', fontWeight: 600 }}>
              {user.name} ({user.title})
            </span>
            <button type="button" className="btn btn-outline btn-sm" onClick={handleSignOut}>
              <LogOut size={12} />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        <main className="ws-content">
          {errorMsg && (
            <div className="status-bar error" role="alert">
              <div className="status-left">
                <span>{errorMsg}</span>
              </div>
              <button
                type="button"
                className="btn-link"
                onClick={() => void evaluateAndLoad(countryCurrencyKey, uploadToken)}
              >
                Retry
              </button>
            </div>
          )}

          {analysisBanner && !isHead && (
            <div className="status-bar done" role="status">
              <div className="status-left">
                <span className="status-spinner done" />
                <span>{analysisBanner}</span>
              </div>
              <button
                type="button"
                className="btn-link"
                onClick={() => setAnalysisBanner(null)}
              >
                Dismiss
              </button>
            </div>
          )}

          {loading && !charts ? (
            <section className="ws-card ws-loading-card">
              <div className="status-left">
                <span className="status-spinner" />
                <span>Loading cohort evaluation from backend…</span>
              </div>
            </section>
          ) : isHead ? (
            <HeadDashboard
              section={(activeSection === 'recommendations' ? 'recommendations' : 'overview') as HeadSection}
              audit={audit}
              flagged={flagged}
              charts={charts}
              liveImpact={liveImpact}
              decisions={decisions}
              onNavigate={(sec) => setActiveSection(sec)}
              onBatchApproveRule={handleBatchApproveRule}
              onBatchClearRule={handleBatchClearRule}
              onPreviewModal={(account, actionCode) =>
                setPreviewTarget({ account, actionCode })
              }
            />
          ) : (
            <AnalysisDashboard
              section={
                (['overview', 'groups', 'accounts', 'insights'].includes(activeSection)
                  ? activeSection
                  : 'overview') as AnalysisSection
              }
              audit={audit}
              flagged={flagged}
              charts={charts}
              liveImpact={liveImpact}
              decisions={decisions}
              asiaSummary={asiaSummary}
              predictions={predictions}
              driverFilter={driverFilter}
              onDriverFilterChange={setDriverFilter}
              onNavigate={(sec) => setActiveSection(sec)}
              onPreviewModal={(account, actionCode) =>
                setPreviewTarget({ account, actionCode })
              }
            />
          )}
        </main>
      </div>

      <CustomerFlowModal
        open={Boolean(previewTarget)}
        accountId={previewTarget?.account.accountId ?? ''}
        payload={previewPayload}
        onClose={() => setPreviewTarget(null)}
      />
    </div>
  );
}
