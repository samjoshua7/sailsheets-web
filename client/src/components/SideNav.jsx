import { Link, useLocation } from 'react-router-dom';
import { getNavItemsForRole } from '../config/navItems';
import { useAuth } from '../context/AuthContext';
import { useInstall } from '../context/InstallContext';
import NavIcon from './NavIcon';

export default function SideNav({ onRequestLogout }) {
  const { user } = useAuth();
  const { canInstall, openInstallPrompt } = useInstall();
  const location = useLocation();

  if (!user || user.status !== 'active') return null;

  const items = getNavItemsForRole(user.role);

  return (
    <aside
      aria-label="Desktop navigation"
      className="hidden md:flex md:w-64 md:shrink-0 md:flex-col md:p-4"
    >
      <div
        className="sticky top-4 flex h-[calc(100vh-2rem)] flex-col justify-between rounded-3xl border p-4 shadow-sm backdrop-blur-md"
        style={{
          backgroundColor: 'var(--bg-nav)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="space-y-6">
          <Link to="/" className="flex items-center gap-3 px-2 py-1">
            <img
              src="/app_logo.png"
              alt="SailSheets"
              className="h-9 w-9 rounded-xl border object-contain p-0.5"
              style={{
                borderColor: 'var(--border-subtle)',
                backgroundColor: 'var(--bg-surface-muted)',
              }}
            />
            <div className="min-w-0">
              <span className="block font-display text-lg font-semibold tracking-tight">
                SailSheets
              </span>
              <span
                className="block font-mono-tech text-[10px] uppercase tracking-widest"
                style={{ color: 'var(--text-muted)' }}
              >
                Blazing Pirates
              </span>
            </div>
          </Link>

          <nav className="space-y-1.5">
            {items.map((item) => {
              const active = location.pathname === item.to;
              return (
                <Link
                  key={item.id}
                  to={item.to}
                  className="flex min-h-[44px] items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-medium transition"
                  style={
                    active
                      ? {
                          backgroundColor: 'var(--accent-gold)',
                          color: 'var(--accent-gold-ink)',
                          fontWeight: 600,
                        }
                      : {
                          color: 'var(--text-secondary)',
                        }
                  }
                >
                  <NavIcon name={item.icon} className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="space-y-2 border-t pt-4" style={{ borderColor: 'var(--border-subtle)' }}>
          {canInstall && (
            <button
              type="button"
              onClick={openInstallPrompt}
              className="flex w-full min-h-[42px] items-center justify-center gap-2 rounded-2xl border px-3.5 py-2 text-xs font-semibold uppercase tracking-wider transition cursor-pointer"
              style={{
                borderColor: 'var(--border-gold)',
                backgroundColor: 'var(--bg-surface-muted)',
                color: 'var(--text-primary)',
              }}
            >
              Install App
            </button>
          )}

          <div className="px-2 py-1">
            <p className="truncate text-sm font-medium">{user.fullname}</p>
            <p
              className="font-mono-tech text-[11px] uppercase tracking-wider"
              style={{ color: 'var(--text-muted)' }}
            >
              {user.role}
            </p>
          </div>

          <button
            type="button"
            onClick={onRequestLogout}
            className="flex w-full min-h-[42px] items-center gap-3 rounded-2xl border px-3.5 py-2 text-sm font-medium transition cursor-pointer hover:opacity-80"
            style={{
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-secondary)',
            }}
          >
            <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span>Logout</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
