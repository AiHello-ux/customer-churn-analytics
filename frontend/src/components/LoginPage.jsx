import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, ShieldCheck, Users } from 'lucide-react';

export default function LoginPage({ onLogin, onBackHome }) {
  const [name, setName] = useState('Shafi & Naman');
  const [workspaceName, setWorkspaceName] = useState('Netflix India & APAC Retention Case (FY25)');
  const [role, setRole] = useState('Frontend & Prototype Track');

  const handleSubmit = (e) => {
    e.preventDefault();
    onLogin({
      name: name.trim() || 'BYOX Team Member',
      workspace: workspaceName.trim() || 'Netflix India & APAC Retention Case (FY25)',
      role,
    });
  };

  return (
    <div className="auth-page">
      <div style={{ width: '100%', maxWidth: 480, marginBottom: 14 }}>
        <button className="btn sm" onClick={onBackHome}>
          <ArrowLeft size={14} /> Back to Website
        </button>
      </div>

      <div className="auth-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 18 }}>
          <div className="brand-mark">R</div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 18 }}>Sign in to RetentionOS</div>
            <div style={{ fontSize: 13, color: 'var(--muted)' }}>
              Team Workspace for Streaming Growth &amp; Data Teams
            </div>
          </div>
        </div>

        {/* One-Click Sign-In for Real Project Team Tracks */}
        <div style={{ marginBottom: 18 }}>
          <div className="mono" style={{ fontSize: 11, fontWeight: 700, color: 'var(--muted)', marginBottom: 8 }}>
            SELECT YOUR TEAM TRACK
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <button
              type="button"
              className="btn sm"
              style={{ flexDirection: 'column', alignItems: 'flex-start', padding: '10px 12px' }}
              onClick={() =>
                onLogin({
                  name: 'Shafi & Naman',
                  workspace: 'Netflix India & APAC Retention Case (FY25)',
                  role: 'Frontend & Prototype Track',
                })
              }
            >
              <span style={{ fontWeight: 700 }}>Shafi &amp; Naman</span>
              <span style={{ fontSize: 11.5, color: 'var(--muted)' }}>Frontend &amp; Code</span>
            </button>

            <button
              type="button"
              className="btn sm"
              style={{ flexDirection: 'column', alignItems: 'flex-start', padding: '10px 12px' }}
              onClick={() =>
                onLogin({
                  name: 'Melvin & Sarang',
                  workspace: 'Netflix India & APAC Retention Case (FY25)',
                  role: 'Research Track',
                })
              }
            >
              <span style={{ fontWeight: 700 }}>Melvin &amp; Sarang</span>
              <span style={{ fontSize: 11.5, color: 'var(--muted)' }}>Research &amp; Numbers</span>
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-field">
            <label>Your Name or Team</label>
            <input
              className="input"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="form-field">
            <label>Workspace Name</label>
            <input
              className="input"
              type="text"
              value={workspaceName}
              onChange={(e) => setWorkspaceName(e.target.value)}
              required
            />
          </div>

          <div className="form-field">
            <label>Role</label>
            <select value={role} onChange={(e) => setRole(e.target.value)}>
              <option>Frontend &amp; Prototype Track</option>
              <option>Research Track</option>
              <option>Product Monetization / Mentor Review</option>
            </select>
          </div>

          <button type="submit" className="btn brand" style={{ width: '100%', marginTop: 6 }}>
            Open Workspace <ArrowRight size={16} />
          </button>
        </form>

        <div
          style={{
            marginTop: 18,
            paddingTop: 14,
            borderTop: '1px solid var(--border)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: 12,
            color: 'var(--muted)',
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <ShieldCheck size={14} color="#059669" /> RoC India · Ormax · RBI · MPA Asia Data
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <Users size={14} /> Prototype Sign-In
          </span>
        </div>
      </div>
    </div>
  );
}
