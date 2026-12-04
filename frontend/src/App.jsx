import React, { useState } from 'react';
import {
  DEFAULT_POLICY,
  PRESET_SUBSCRIBERS,
  COHORT_SCENARIOS,
} from './data/retentionData';
import StorefrontPage from './components/StorefrontPage';
import LoginPage from './components/LoginPage';
import WorkspaceShell from './components/WorkspaceShell';
import CustomerFlowModal from './components/CustomerFlowModal';

export default function App() {
  const [route, setRoute] = useState('storefront'); // 'storefront' | 'login' | 'workspace'
  const [user, setUser] = useState({
    name: 'Shafi & Naman',
    workspace: 'Netflix India & APAC Retention Case (FY25)',
    role: 'Frontend & Prototype Track',
  });
  const [accounts, setAccounts] = useState(COHORT_SCENARIOS);
  const [policy, setPolicy] = useState(DEFAULT_POLICY);
  const [modalState, setModalState] = useState(null);

  const navigate = (nextRoute) => {
    setRoute(nextRoute);
    window.scrollTo(0, 0);
  };

  const handleOpenWorkspaceWithPreset = (presetId) => {
    const preset = PRESET_SUBSCRIBERS.find((p) => p.id === presetId);
    if (preset) {
      const exists = accounts.some((a) => a.id === `PROFILE-${preset.id}`);
      if (!exists) {
        setAccounts((prev) => [
          {
            ...preset,
            id: `PROFILE-${preset.id}`,
            customerName: preset.name,
            plan: preset.recommendedPlan || 'Standard (₹499/mo)',
            triggerEvent: 'Selected from Overview Decision Engine',
          },
          ...prev,
        ]);
      }
    }
    navigate('workspace');
  };

  return (
    <>
      {route === 'storefront' && (
        <StorefrontPage
          onGoLogin={() => navigate('login')}
          onOpenWorkspacePreset={handleOpenWorkspaceWithPreset}
          onPreviewEndUser={(sub, evaluation) => setModalState({ subscriber: sub, evaluation })}
        />
      )}

      {route === 'login' && (
        <LoginPage
          onLogin={(loggedUser) => {
            setUser(loggedUser);
            navigate('workspace');
          }}
          onBackHome={() => navigate('storefront')}
        />
      )}

      {route === 'workspace' && (
        <WorkspaceShell
          user={user}
          accounts={accounts}
          policy={policy}
          onChangePolicy={setPolicy}
          onAddAccount={(acc) => setAccounts((prev) => [acc, ...prev])}
          onPreviewSubscriber={(sub, evaluation) =>
            setModalState({ subscriber: sub, evaluation })
          }
          onBackStorefront={() => navigate('storefront')}
          onLogout={() => navigate('login')}
        />
      )}

      {modalState && (
        <CustomerFlowModal
          subscriber={modalState.subscriber}
          evaluation={modalState.evaluation}
          onClose={() => setModalState(null)}
        />
      )}
    </>
  );
}
