import { useAuth } from '../context/AuthContext';

export default function ProfilePage({ onRequestLogout }) {
  const { user } = useAuth();

  if (!user) return null;

  return (
    <main className="mx-auto w-full max-w-3xl px-4 pt-6 pb-28 md:py-8 space-y-6">
      <header className="space-y-1">
        <p
          className="font-mono-tech text-xs uppercase tracking-[0.18em]"
          style={{ color: 'var(--text-muted)' }}
        >
          Crew Member
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight">
          Profile
        </h1>
      </header>

      <section
        className="rounded-3xl border p-6 shadow-sm space-y-5"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
              Name
            </p>
            <p className="mt-1 font-display text-xl font-semibold">{user.fullname}</p>
          </div>
          <span
            className="rounded-full px-3 py-1 font-mono-tech text-xs font-semibold uppercase tracking-wider"
            style={{
              backgroundColor: 'var(--accent-gold-soft)',
              color: 'var(--accent-gold-ink)',
            }}
          >
            {user.role}
          </span>
        </div>

        <div className="border-t pt-4" style={{ borderColor: 'var(--border-subtle)' }}>
          <p className="text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
            Email
          </p>
          <p className="mt-1 font-mono-tech text-sm" style={{ color: 'var(--text-secondary)' }}>
            {user.email}
          </p>
        </div>
      </section>

      <div className="md:hidden">
        <button
          type="button"
          onClick={onRequestLogout}
          className="w-full min-h-[44px] rounded-2xl border px-4 py-2.5 text-sm font-medium transition cursor-pointer"
          style={{
            borderColor: 'var(--border-strong)',
            backgroundColor: 'var(--bg-surface)',
            color: 'var(--text-secondary)',
          }}
        >
          Logout
        </button>
      </div>
    </main>
  );
}
