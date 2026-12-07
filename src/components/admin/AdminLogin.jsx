import React, { useState } from 'react';
import { Lock, ShieldCheck, KeyRound } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { ADMIN_ROLES } from '../../utils/adminHelpers';

export default function AdminLogin() {
  const { adminLogin, adminDemoLogin, adminResetPassword } = useStore();
  const [mode, setMode] = useState('login'); // 'login' | 'reset'
  const [email, setEmail] = useState('owner@luma-gallery.pk');
  const [password, setPassword] = useState('');
  const [twoFactorCode, setTwoFactorCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    const res = await adminLogin({ email, password });
    if (!res.ok) setError(res.message);
  };

  const handleReset = async (e) => {
    e.preventDefault();
    setError('');
    setMsg('');
    if (newPassword.length < 6) {
      setError('New password must be at least 6 characters.');
      return;
    }
    const res = await adminResetPassword(email, newPassword);
    if (!res.ok) {
      setError(res.message);
    } else {
      setMsg('Password updated. You may now sign in.');
      setMode('login');
      setNewPassword('');
    }
  };

  return (
    <section className="section section--ivory" style={{ minHeight: '72vh', display: 'flex', alignItems: 'center' }}>
      <div className="container" style={{ maxWidth: '540px' }}>
        <div className="card-surface" style={{ padding: '2.25rem' }}>
          <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
            <div
              style={{
                width: '50px',
                height: '50px',
                borderRadius: '50%',
                backgroundColor: '#F1E8DC',
                color: '#681F35',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '0.75rem',
              }}
            >
              <Lock size={22} />
            </div>
            <span className="eyebrow" style={{ display: 'block' }}>LUMA Back-Office</span>
            <h1 style={{ fontSize: '1.9rem', margin: 0 }}>
              {mode === 'login' ? 'Admin Panel Sign In' : 'Reset Staff Password'}
            </h1>
          </div>

          {error && <p className="field__error" style={{ marginBottom: '1rem', textAlign: 'center' }}>{error}</p>}
          {msg && <p style={{ color: 'var(--color-success)', fontSize: '0.88rem', marginBottom: '1rem', textAlign: 'center' }}>{msg}</p>}

          {mode === 'login' ? (
            <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="field">
                <label className="field__label">Staff Email</label>
                <input
                  type="email"
                  required
                  className="field__input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="field">
                <label className="field__label">Password</label>
                <input
                  type="password"
                  required
                  className="field__input"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Default owner pass: lumaadmin2026"
                />
              </div>
              <div className="field">
                <label className="field__label">2FA Verification Code (Optional)</label>
                <input
                  type="text"
                  className="field__input"
                  value={twoFactorCode}
                  onChange={(e) => setTwoFactorCode(e.target.value)}
                  placeholder="6-digit authenticator code (optional in demo)"
                />
              </div>

              <button type="submit" className="btn btn--primary btn--full">
                <ShieldCheck size={16} /> Sign In to Admin Studio
              </button>

              <button
                type="button"
                onClick={() => setMode('reset')}
                style={{ border: 'none', background: 'none', color: '#681F35', fontSize: '0.84rem', textDecoration: 'underline', cursor: 'pointer' }}
              >
                Forgot password? Reset securely
              </button>
            </form>
          ) : (
            <form onSubmit={handleReset} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="field">
                <label className="field__label">Staff Email</label>
                <input
                  type="email"
                  required
                  className="field__input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="field">
                <label className="field__label">New Password</label>
                <input
                  type="password"
                  required
                  className="field__input"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
              </div>
              <button type="submit" className="btn btn--primary btn--full">
                <KeyRound size={16} /> Update Password
              </button>
              <button
                type="button"
                onClick={() => setMode('login')}
                style={{ border: 'none', background: 'none', color: '#681F35', fontSize: '0.84rem', textDecoration: 'underline', cursor: 'pointer' }}
              >
                Back to Sign In
              </button>
            </form>
          )}

          <div style={{ marginTop: '1.75rem', paddingTop: '1.25rem', borderTop: '1px solid rgba(214,185,140,0.45)' }}>
            <div style={{ fontSize: '0.75rem', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--color-charcoal-muted)', marginBottom: '0.65rem', textAlign: 'center' }}>
              Quick Role Testing (Demo Access)
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', justifyContent: 'center' }}>
              {ADMIN_ROLES.map((role) => (
                <button
                  key={role}
                  type="button"
                  className="btn btn--ghost btn--sm"
                  onClick={() => adminDemoLogin(role)}
                >
                  {role}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
