'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import api from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';

export default function LoginPage() {
  const router   = useRouter();
  const { login } = useAuth();
  const { toggle, isDark } = useTheme();

  const [form, setForm]       = useState({ email: '', password: '' });
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      const res = await api.post('/auth/login', form);
      login(res.data.token, res.data.user);
      router.push(res.data.user.role === 'Admin' ? '/admin/dashboard' : '/student/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Invalid email or password.');
    } finally { setLoading(false); }
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--bg)',
      display: 'flex', flexDirection: 'column',
      transition: 'background 0.3s',
    }}>
      {/* Minimal nav */}
      <nav style={{
        height: 52, display: 'flex', alignItems: 'center',
        justifyContent: 'space-between', padding: '0 24px',
        borderBottom: '0.5px solid var(--b1)',
      }}>
        <Link href="/" style={{ fontSize: 17, fontWeight: 600, letterSpacing: '-0.5px', color: 'var(--t1)', textDecoration: 'none' }}>
          Mind<span style={{ color: 'var(--gold)' }}>Metrics</span>
        </Link>
        <button onClick={toggle} className="theme-toggle" aria-label="Toggle theme">
          <div className="theme-toggle-thumb">{isDark ? '☾' : '☀'}</div>
        </button>
      </nav>

      {/* Main */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 20px' }}>
        <div style={{ width: '100%', maxWidth: 400 }}>

          {/* Header */}
          <div className="anim-fade-up" style={{ textAlign: 'center', marginBottom: 32 }}>
            <div style={{
              width: 56, height: 56, borderRadius: 16,
              background: 'var(--gold-dim)', border: '0.5px solid var(--gold-border)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 20px',
              fontSize: 22,
            }}>
              ◈
            </div>
            <h2 style={{ fontSize: 28, letterSpacing: '-1px', color: 'var(--t1)', marginBottom: 6 }}>
              Welcome back
            </h2>
            <p style={{ fontSize: 15, color: 'var(--t3)' }}>Sign in to MindMetrics</p>
          </div>

          {/* Card */}
          <div className="card card-p anim-fade-up delay-1">

            {error && (
              <div style={{
                background: 'rgba(192,57,43,0.08)',
                border: '0.5px solid rgba(192,57,43,0.2)',
                borderRadius: 10, padding: '10px 14px',
                fontSize: 13, color: '#c0392b',
                marginBottom: 20,
              }}>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <label className="mm-label">Email address</label>
                <input
                  className="mm-input"
                  type="email" required autoComplete="email"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={e => setForm({ ...form, email: e.target.value })}
                />
              </div>

              <div>
                <label className="mm-label">Password</label>
                <div style={{ position: 'relative' }}>
                  <input
                    className="mm-input"
                    type={showPass ? 'text' : 'password'}
                    required autoComplete="current-password"
                    placeholder="••••••••"
                    value={form.password}
                    onChange={e => setForm({ ...form, password: e.target.value })}
                    style={{ paddingRight: 44 }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    style={{
                      position: 'absolute', right: 12, top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'none', border: 'none', cursor: 'pointer',
                      fontSize: 14, color: 'var(--t4)',
                    }}
                  >
                    {showPass ? '🙈' : '👁'}
                  </button>
                </div>
              </div>

              <button
                className="btn btn-gold btn-full"
                type="submit" disabled={loading}
                style={{ marginTop: 8, padding: '13px 24px', fontSize: 15 }}
              >
                {loading ? (
                  <span style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'center' }}>
                    <span style={{
                      width: 14, height: 14, border: '2px solid rgba(255,255,255,0.3)',
                      borderTopColor: '#fff', borderRadius: '50%',
                      animation: 'spin 0.7s linear infinite', display: 'inline-block',
                    }} />
                    Signing in…
                  </span>
                ) : 'Sign in'}
              </button>
            </form>

            <div className="divider" style={{ margin: '20px 0' }} />

            <p style={{ textAlign: 'center', fontSize: 14, color: 'var(--t3)' }}>
              No account?{' '}
              <Link href="/register" style={{ color: 'var(--gold)', textDecoration: 'none', fontWeight: 400 }}>
                Create one
              </Link>
            </p>
          </div>

          {/* Admin hint */}
          <p className="anim-fade-up delay-2" style={{ textAlign: 'center', fontSize: 12, color: 'var(--t4)', marginTop: 20 }}>
            Admin: admin@aptitude.com · Admin@123
          </p>
        </div>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}