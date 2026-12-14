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
      <main className="min-h-[calc(100vh-56px)] flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-lg border-2 border-[#4B2214] text-center space-y-4">
          <div className="inline-block rounded-full bg-[#FFE4A7] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#4B2214]">
            Pending Approval
          </div>
          <h1 className="text-2xl font-bold text-[#4B2214]">Awaiting Captain&apos;s Approval</h1>
          <p className="text-sm text-gray-700">
            Ahoy, <span className="font-semibold">{user.fullname}</span>! Your account (
            <span className="font-mono text-xs">{user.email}</span>) is registered, but an admin
            must approve you before you can view the homework board.
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={refreshUser}
              className="rounded-lg bg-[#4B2214] px-4 py-2 text-sm font-semibold text-white hover:bg-[#3a1a0f] cursor-pointer"
            >
              Check Status
            </button>
            <button
              type="button"
              onClick={logout}
              className="rounded-lg border border-[#4B2214]/30 px-4 py-2 text-sm font-semibold text-[#4B2214] hover:bg-[#FFE4A7]/50 cursor-pointer"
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
      const details = Array.isArray(err.errors) && err.errors.length > 0
        ? err.errors.join('. ')
        : err.message;
      setError(details || 'Authentication failed');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-lg border-2 border-[#4B2214]">
        <div className="text-center">
          <img
            src="/app_logo.png"
            alt="SailSheets logo"
            className="mx-auto mb-2 h-16 w-16 rounded-2xl object-contain"
          />
          <h1 className="text-3xl font-extrabold text-[#4B2214]">SailSheets</h1>
          <p className="mt-1 text-sm text-gray-600">
            Collaborative college homework diary
          </p>
        </div>

        <div className="mt-6 grid grid-cols-2 rounded-xl bg-[#FFE4A7]/60 p-1">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
            }}
            className={`rounded-lg py-2 text-sm font-bold transition cursor-pointer ${
              mode === 'login' ? 'bg-[#4B2214] text-white' : 'text-[#4B2214]'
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
            className={`rounded-lg py-2 text-sm font-bold transition cursor-pointer ${
              mode === 'register' ? 'bg-[#4B2214] text-white' : 'text-[#4B2214]'
            }`}
          >
            Register
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {mode === 'register' && (
            <div>
              <label htmlFor="fullname" className="block text-sm font-semibold text-[#4B2214]">
                Full Name
              </label>
              <input
                id="fullname"
                type="text"
                required
                value={fullname}
                onChange={(e) => setFullname(e.target.value)}
                placeholder="Joshua Sam"
                className="mt-1 w-full rounded-lg border border-[#4B2214]/30 px-3 py-2 text-sm focus:border-[#4B2214] focus:outline-none"
              />
            </div>
          )}

          <div>
            <label htmlFor="email" className="block text-sm font-semibold text-[#4B2214]">
              Email
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="student@college.edu"
              className="mt-1 w-full rounded-lg border border-[#4B2214]/30 px-3 py-2 text-sm focus:border-[#4B2214] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-semibold text-[#4B2214]">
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
              className="mt-1 w-full rounded-lg border border-[#4B2214]/30 px-3 py-2 text-sm focus:border-[#4B2214] focus:outline-none"
            />
          </div>

          {error && (
            <p className="rounded-lg bg-red-100 px-3 py-2 text-sm text-red-800">{error}</p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-[#4B2214] py-2.5 text-sm font-bold text-white hover:bg-[#3a1a0f] disabled:opacity-50 cursor-pointer"
          >
            {submitting
              ? 'Please wait...'
              : mode === 'login'
                ? 'Set Sail (Login)'
                : 'Join the Crew (Register)'}
          </button>
        </form>
      </div>
    </main>
  );
}
