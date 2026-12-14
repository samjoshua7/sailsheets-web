import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export default function AuthPage() {
  const { user, login, register, logout, refreshUser } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [mode, setMode] = useState('login');
  const [fullname, setFullname] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (user && user.status === 'active') {
    return <Navigate to="/" replace />;
  }

  if (user && user.status === 'pending') {
    return (
      <main className="min-h-screen flex items-center justify-center p-4">
        <div
          className="w-full max-w-md rounded-3xl border p-7 shadow-xl text-center space-y-5"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-strong)',
          }}
        >
          <span
            className="inline-flex items-center gap-2 rounded-full px-3.5 py-1 font-mono-tech text-xs font-semibold uppercase tracking-wider"
            style={{
              backgroundColor: 'var(--accent-gold-soft)',
              color: 'var(--accent-gold-ink)',
            }}
          >
            Pending Approval
          </span>
          <h1 className="font-display text-2xl font-semibold tracking-tight">
            Waiting for admin approval
          </h1>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            Hi <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>{user.fullname}</span>, your account (
            <span className="font-mono-tech text-xs">{user.email}</span>) is registered. An admin will activate it soon.
          </p>
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={refreshUser}
              className="min-h-[42px] rounded-2xl px-4 py-2 text-sm font-semibold transition cursor-pointer"
              style={{
                backgroundColor: 'var(--accent-gold)',
                color: 'var(--accent-gold-ink)',
              }}
            >
              Check status
            </button>
            <button
              type="button"
              onClick={logout}
              className="min-h-[42px] rounded-2xl border px-4 py-2 text-sm font-medium transition cursor-pointer"
              style={{
                borderColor: 'var(--border-strong)',
                color: 'var(--text-secondary)',
              }}
            >
              Logout
            </button>
          </div>
        </div>
      </main>
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        await register(fullname, email, password);
      }
    } catch (err) {
      const details =
        Array.isArray(err.errors) && err.errors.length > 0
          ? err.errors.join('. ')
          : err.message;
      setError(details || 'Authentication failed');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen flex flex-col justify-between px-4 py-6 md:px-10">
      {/* Floating top bar */}
      <header
        className="mx-auto flex w-full max-w-5xl items-center justify-between rounded-2xl border px-4 py-3 shadow-sm backdrop-blur-md"
        style={{
          backgroundColor: 'var(--bg-nav)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="flex items-center gap-2.5">
          <img
            src="/app_logo.png"
            alt="SailSheets"
            className="h-8 w-8 rounded-xl border object-contain p-0.5"
            style={{
              borderColor: 'var(--border-subtle)',
              backgroundColor: 'var(--bg-surface-muted)',
            }}
          />
          <span className="font-display text-lg font-semibold tracking-tight">
            SailSheets
          </span>
        </div>
        <button
          type="button"
          onClick={toggleTheme}
          className="rounded-xl border px-3 py-1.5 text-xs font-medium transition cursor-pointer"
          style={{
            borderColor: 'var(--border-subtle)',
            backgroundColor: 'var(--bg-surface-muted)',
            color: 'var(--text-secondary)',
          }}
        >
          {theme === 'dark' ? 'Light mode' : 'Dark mode'}
        </button>
      </header>

      {/* Main airy hero + form */}
      <div className="mx-auto my-auto grid w-full max-w-5xl items-center gap-10 py-10 lg:grid-cols-12">
        <div className="lg:col-span-6 space-y-5">
          <div className="inline-flex items-center gap-2">
            <span
              className="inline-block -rotate-1 rounded-full px-3 py-1 font-mono-tech text-xs font-semibold uppercase tracking-wider"
              style={{
                backgroundColor: 'var(--accent-gold-soft)',
                color: 'var(--accent-gold-ink)',
              }}
            >
              Blazing Pirates
            </span>
          </div>

          <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight leading-[1.08]">
            Daily homework,{' '}
            <span
              className="inline-block rounded-2xl px-3 py-0.5"
              style={{
                backgroundColor: 'var(--accent-gold)',
                color: 'var(--accent-gold-ink)',
              }}
            >
              charted cleanly.
            </span>
          </h1>

          <p className="max-w-md text-base leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            Subject-wise daily tasks without group-chat clutter. Track what is done across every device.
          </p>
        </div>

        <div className="lg:col-span-6 flex justify-center lg:justify-end">
          <div
            className="w-full max-w-md rounded-3xl border p-6 shadow-lg backdrop-blur-md"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <div
              className="grid grid-cols-2 gap-1 rounded-2xl border p-1"
              style={{
                backgroundColor: 'var(--bg-surface-muted)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError('');
                }}
                className="rounded-xl py-2 text-sm font-semibold transition cursor-pointer"
                style={
                  mode === 'login'
                    ? {
                        backgroundColor: 'var(--accent-gold)',
                        color: 'var(--accent-gold-ink)',
                      }
                    : { color: 'var(--text-secondary)' }
                }
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setError('');
                }}
                className="rounded-xl py-2 text-sm font-semibold transition cursor-pointer"
                style={
                  mode === 'register'
                    ? {
                        backgroundColor: 'var(--accent-gold)',
                        color: 'var(--accent-gold-ink)',
                      }
                    : { color: 'var(--text-secondary)' }
                }
              >
                Register
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              {mode === 'register' && (
                <div>
                  <label
                    htmlFor="fullname"
                    className="block text-xs font-semibold uppercase tracking-wider"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    Full Name
                  </label>
                  <input
                    id="fullname"
                    type="text"
                    required
                    value={fullname}
                    onChange={(e) => setFullname(e.target.value)}
                    placeholder="Joshua Sam"
                    className="mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none"
                    style={{
                      backgroundColor: 'var(--bg-input)',
                      borderColor: 'var(--border-strong)',
                      color: 'var(--text-primary)',
                    }}
                  />
                </div>
              )}

              <div>
                <label
                  htmlFor="email"
                  className="block text-xs font-semibold uppercase tracking-wider"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@college.edu"
                  className="mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none"
                  style={{
                    backgroundColor: 'var(--bg-input)',
                    borderColor: 'var(--border-strong)',
                    color: 'var(--text-primary)',
                  }}
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="block text-xs font-semibold uppercase tracking-wider"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none"
                  style={{
                    backgroundColor: 'var(--bg-input)',
                    borderColor: 'var(--border-strong)',
                    color: 'var(--text-primary)',
                  }}
                />
              </div>

              {error && (
                <p
                  className="rounded-xl border px-3.5 py-2.5 text-xs"
                  style={{
                    backgroundColor: 'var(--danger-bg)',
                    borderColor: 'var(--danger-border)',
                    color: 'var(--danger-text)',
                  }}
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full min-h-[44px] rounded-2xl px-4 py-2.5 text-sm font-semibold transition cursor-pointer disabled:opacity-50"
                style={{
                  backgroundColor: 'var(--accent-gold)',
                  color: 'var(--accent-gold-ink)',
                }}
              >
                {submitting ? 'Please wait...' : mode === 'login' ? 'Login' : 'Register'}
              </button>
            </form>
          </div>
        </div>
      </div>

      <footer
        className="mx-auto w-full max-w-5xl border-t pt-4 text-center font-mono-tech text-[11px] uppercase tracking-wider"
        style={{
          borderColor: 'var(--border-subtle)',
          color: 'var(--text-muted)',
        }}
      >
        SailSheets &bull; Class Homework Diary
      </footer>
    </main>
  );
}
