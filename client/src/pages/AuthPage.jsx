import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function AuthPage() {
  const { user, login, register, logout, refreshUser } = useAuth();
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
      <main className="relative z-10 min-h-[calc(100vh-60px)] flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-2xl border border-[#EDB000]/30 bg-[#101A1F]/85 p-7 shadow-2xl backdrop-blur-xl text-center space-y-5">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#EDB000]/35 bg-[#4B2214]/50 px-3.5 py-1 font-mono-tech text-[11px] uppercase tracking-widest text-[#FFE4A7]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#EDB000]" />
            Pending Approval
          </div>
          <h1 className="font-display text-2xl font-light tracking-tight text-white">
            Awaiting Captain&apos;s Approval
          </h1>
          <p className="text-sm leading-relaxed text-white/70">
            Ahoy, <span className="font-semibold text-white">{user.fullname}</span>. Your account (
            <span className="font-mono-tech text-xs text-[#FFE4A7]">{user.email}</span>) is
            registered, and an admin will activate your berth shortly.
          </p>
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={refreshUser}
              className="inline-flex items-stretch overflow-hidden rounded-lg bg-[#FFE4A7] text-[#1A0E0A] font-mono-tech text-xs font-bold uppercase tracking-wider hover:bg-[#EDB000] transition cursor-pointer"
            >
              <span className="px-4 py-2.5">Check Status</span>
              <span className="border-l border-[#1A0E0A]/20 px-3 py-2.5">&rarr;</span>
            </button>
            <button
              type="button"
              onClick={logout}
              className="rounded-lg border border-white/15 px-4 py-2.5 font-mono-tech text-xs uppercase tracking-wider text-white/75 hover:bg-white/10 hover:text-white transition cursor-pointer"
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
    <main className="relative z-10 min-h-screen flex flex-col justify-between px-4 py-8 md:px-10">
      {/* Top minimal header */}
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between border-b border-white/10 pb-4">
        <div className="flex items-center gap-2.5">
          <img
            src="/app_logo.png"
            alt="SailSheets"
            className="h-8 w-8 rounded-lg border border-white/15 bg-[#FFE4A7]/10 object-contain p-0.5"
          />
          <span className="font-display text-lg font-semibold tracking-tight text-white">
            sailsheets<span className="text-[#EDB000]">/</span>v2
          </span>
        </div>
        <span className="font-mono-tech text-[11px] uppercase tracking-widest text-white/55">
          01 // PORT OF ENTRY
        </span>
      </div>

      {/* Main split hero */}
      <div className="mx-auto my-auto grid w-full max-w-6xl items-center gap-10 py-10 lg:grid-cols-12">
        <div className="lg:col-span-6 space-y-6">
          <div className="space-y-3">
            <p className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[#EDB000]">
              COLLABORATIVE CLASS DIARY
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-light tracking-tight text-white leading-[1.08]">
              CHART YOUR
              <br />
              DAILY VOYAGE
            </h1>
            <p className="max-w-md text-sm leading-relaxed text-white/65">
              Subject-wise daily homework without group-chat clutter. Track tasks across every
              device with your crew.
            </p>
          </div>

          <div className="w-full max-w-md rounded-2xl border border-white/12 bg-white/[0.04] p-5 sm:p-6 shadow-2xl backdrop-blur-xl">
            <div className="grid grid-cols-2 gap-1 rounded-xl border border-white/10 bg-black/25 p-1">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError('');
                }}
                className={`rounded-lg py-2 font-mono-tech text-xs uppercase tracking-wider transition cursor-pointer ${
                  mode === 'login'
                    ? 'bg-[#FFE4A7] text-[#1A0E0A] font-bold'
                    : 'text-white/65 hover:text-white'
                }`}
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setError('');
                }}
                className={`rounded-lg py-2 font-mono-tech text-xs uppercase tracking-wider transition cursor-pointer ${
                  mode === 'register'
                    ? 'bg-[#FFE4A7] text-[#1A0E0A] font-bold'
                    : 'text-white/65 hover:text-white'
                }`}
              >
                Register
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              {mode === 'register' && (
                <div>
                  <label
                    htmlFor="fullname"
                    className="block font-mono-tech text-[11px] uppercase tracking-wider text-white/70"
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
                    className="mt-1.5 w-full rounded-xl border border-white/15 bg-black/30 px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-[#EDB000] focus:outline-none"
                  />
                </div>
              )}

              <div>
                <label
                  htmlFor="email"
                  className="block font-mono-tech text-[11px] uppercase tracking-wider text-white/70"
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
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-black/30 px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-[#EDB000] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="block font-mono-tech text-[11px] uppercase tracking-wider text-white/70"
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
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-black/30 px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 focus:border-[#EDB000] focus:outline-none"
                />
              </div>

              {error && (
                <p className="rounded-xl border border-red-400/30 bg-red-950/50 px-3.5 py-2.5 text-xs text-red-200">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-stretch justify-between overflow-hidden rounded-lg bg-[#FFE4A7] text-[#1A0E0A] font-mono-tech text-xs font-bold uppercase tracking-widest hover:bg-[#EDB000] disabled:opacity-50 transition cursor-pointer"
              >
                <span className="px-4 py-3">
                  {submitting
                    ? 'Please wait...'
                    : mode === 'login'
                      ? 'Set Sail'
                      : 'Join the Crew'}
                </span>
                <span className="flex items-center border-l border-[#1A0E0A]/20 px-4 py-3">
                  &rarr;
                </span>
              </button>
            </form>
          </div>
        </div>

        {/* Right glassmorphic prism showcase (desktop) */}
        <div className="hidden lg:flex lg:col-span-6 justify-center">
          <div className="relative w-full max-w-md">
            <div className="absolute -inset-6 rounded-full bg-radial from-[#EDB000]/25 via-[#4B2214]/30 to-transparent blur-2xl" />
            <div className="relative overflow-hidden rounded-3xl border border-white/20 bg-white/[0.06] p-4 shadow-2xl backdrop-blur-xl">
              <div className="relative overflow-hidden rounded-2xl border border-white/15">
                <img
                  src="/launcher-bg.jpg"
                  alt="SailSheets Nautical Map"
                  className="h-[420px] w-full object-cover opacity-85"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0A1014] via-transparent to-[#4B2214]/25" />
                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between rounded-xl border border-white/15 bg-[#0A1014]/75 px-4 py-3 backdrop-blur-md">
                  <div>
                    <p className="font-mono-tech text-[10px] uppercase tracking-widest text-[#EDB000]">
                      EDITION // 2.0
                    </p>
                    <p className="font-display text-sm font-medium text-white">
                      Blazing Pirates Diary
                    </p>
                  </div>
                  <img
                    src="/app_logo.png"
                    alt="Logo"
                    className="h-9 w-9 rounded-lg object-contain"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom dashed editorial ticker */}
      <footer className="mx-auto w-full max-w-6xl border-t border-dashed border-white/15 pt-4">
        <div className="flex flex-wrap items-center justify-between gap-2 font-mono-tech text-[10px] uppercase tracking-[0.2em] text-white/45">
          <span>SUBJECT-WISE LOGS</span>
          <span>&bull;</span>
          <span>SYNCED COMPLETIONS</span>
          <span>&bull;</span>
          <span>ROLE-BASED ACCESS</span>
          <span>&bull;</span>
          <span>INSTALLABLE PWA</span>
        </div>
      </footer>
    </main>
  );
}
