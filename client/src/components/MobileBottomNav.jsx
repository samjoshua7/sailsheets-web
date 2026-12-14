import { Link, useLocation } from 'react-router-dom';
import { getNavItemsForRole } from '../config/navItems';
import { useAuth } from '../context/AuthContext';
import NavIcon from './NavIcon';

export default function MobileBottomNav({ onRequestLogout }) {
  const { user } = useAuth();
  const location = useLocation();

  if (!user || user.status !== 'active') return null;

  const items = getNavItemsForRole(user.role);

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed inset-x-3 bottom-3 z-40 md:hidden rounded-2xl border shadow-lg backdrop-blur-xl pb-[env(safe-area-inset-bottom)]"
      style={{
        backgroundColor: 'var(--bg-nav)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="flex items-center justify-around gap-1 p-1.5">
        {items.map((item) => {
          const active = location.pathname === item.to;
          return (
            <Link
              key={item.id}
              to={item.to}
              className="flex min-h-[44px] flex-1 flex-col items-center justify-center rounded-xl px-2 py-1 transition"
              style={
                active
                  ? {
                      backgroundColor: 'var(--accent-gold)',
                      color: 'var(--accent-gold-ink)',
                    }
                  : {
                      color: 'var(--text-secondary)',
                    }
              }
            >
              <NavIcon name={item.icon} className="h-4 w-4" />
              <span className="mt-0.5 text-[11px] font-medium">{item.label}</span>
            </Link>
          );
        })}

        <button
          type="button"
          onClick={onRequestLogout}
          className="flex min-h-[44px] flex-1 flex-col items-center justify-center rounded-xl px-2 py-1 transition cursor-pointer"
          style={{ color: 'var(--text-secondary)' }}
        >
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className="mt-0.5 text-[11px] font-medium">Logout</span>
        </button>
      </div>
    </nav>
  );
}
