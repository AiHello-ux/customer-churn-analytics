import {
  ArrowRight,
  Eye,
  EyeOff,
  Lock,
  ShieldCheck,
  User,
} from 'lucide-react';
import { motion } from 'motion/react';
import { type FormEvent, useState } from 'react';
import { apiRootPost, setStoredToken } from '../shared/api';
import type { AuthUser, LoginResponse } from '../shared/types';
import { validateLoginInputs } from '../shared/workspaceHelpers';

interface LoginPageProps {
  onSuccess: (user: AuthUser) => void;
}

export function LoginPage({ onSuccess }: LoginPageProps) {
  const [username, setUsername] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [usernameError, setUsernameError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState<boolean>(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    const result = validateLoginInputs(username, password);
    setUsernameError(result.usernameError);
    setPasswordError(result.passwordError);
    if (!result.ok) return;

    setSubmitting(true);
    try {
      const response = await apiRootPost<LoginResponse>('auth/login', {
        username: username.trim(),
        password,
      });
      setStoredToken(response.access_token);
      onSuccess(response.user);
    } catch (err) {
      setStoredToken(null);
      setAuthError(err instanceof Error ? err.message : 'Sign in failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="login-shell">
      <div className="login-container">
        <motion.section
          className="login-showcase"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="login-eyebrow">KeepLoop · OTT Subscriber Retention</div>
          <h1 className="login-headline">
            Proactive subscriber retention for streaming teams.
          </h1>
          <p className="login-desc">
            KeepLoop evaluates active direct-billed subscribers and routes each group to the right
            retention action—payment retry, 30-day pause, plan step-down, or targeted credit.
          </p>

          <div className="login-trust-row">
            <ShieldCheck size={16} />
            <span>Role-based workspace for Retention Head and Analytics Team</span>
          </div>
        </motion.section>

        <motion.section
          className="login-card-wrap"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="login-card">
            <div className="login-card-head">
              <div className="login-card-icon">
                <Lock size={18} />
              </div>
              <h2>Workspace Sign In</h2>
              <p>Sign in with your assigned credentials to open KeepLoop.</p>
            </div>

            <form className="login-form" onSubmit={handleSubmit} noValidate>
              {authError && (
                <div className="status-bar error" role="alert">
                  <span>{authError}</span>
                </div>
              )}

              <div className="login-field">
                <label htmlFor="login-username">Username</label>
                <div className={`login-input-wrap ${usernameError ? 'has-error' : ''}`}>
                  <User size={16} className="login-input-icon" />
                  <input
                    id="login-username"
                    type="text"
                    value={username}
                    autoComplete="username"
                    placeholder="Enter username"
                    onChange={(e) => {
                      setUsername(e.target.value);
                      if (usernameError) setUsernameError(null);
                      if (authError) setAuthError(null);
                    }}
                  />
                </div>
                {usernameError && <span className="login-error-text">{usernameError}</span>}
              </div>

              <div className="login-field">
                <label htmlFor="login-password">Password</label>
                <div className={`login-input-wrap ${passwordError ? 'has-error' : ''}`}>
                  <Lock size={16} className="login-input-icon" />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    autoComplete="current-password"
                    placeholder="Enter password"
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (passwordError) setPasswordError(null);
                      if (authError) setAuthError(null);
                    }}
                  />
                  <button
                    type="button"
                    className="login-eye-btn"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {passwordError && <span className="login-error-text">{passwordError}</span>}
              </div>

              <button
                type="submit"
                id="btn-login-submit"
                className="login-submit-btn"
                disabled={submitting}
              >
                <span>{submitting ? 'Signing In…' : 'Sign In'}</span>
                <ArrowRight size={16} />
              </button>
            </form>
          </div>
        </motion.section>
      </div>
    </main>
  );
}
