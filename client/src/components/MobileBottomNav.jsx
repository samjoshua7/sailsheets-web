import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useInstall } from '../context/InstallContext';

export default function MobileBottomNav() {
  const { user, logout } = useAuth();
  const { canInstall, openInstallPrompt } = useInstall();
  const location = useLocation();

  if (!user || user.status !== 'active') return null;

  const isBoard = location.pathname === '/';
  const isAdmin = location.pathname === '/admin';

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed inset-x-0 bottom-0 z-40 md:hidden border-t border-white/10 bg-[#0A1014]/88 backdrop-blur-xl pb-[env(safe-area-inset-bottom)]"
    >
      <div className="mx-auto flex max-w-md items-center justify-around px-2 py-1.5">
        <Link
          to="/"
          className={`flex min-h-[44px] flex-1 flex-col items-center justify-center rounded-xl px-2 py-1 transition ${
            isBoard ? 'bg-[#FFE4A7] text-[#1A0E0A]' : 'text-white/70 hover:text-white'
          }`}
        >
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M4 6h16M4 12h16M4 18h10" strokeLinecap="round" />
          </svg>
          <span className="mt-0.5 font-mono-tech text-[10px] font-semibold uppercase tracking-wider">
            Board
          </span>
        </Link>

        {user.role === 'admin' && (
          <Link
            to="/admin"
            className={`flex min-h-[44px] flex-1 flex-col items-center justify-center rounded-xl px-2 py-1 transition ${
              isAdmin ? 'bg-[#FFE4A7] text-[#1A0E0A]' : 'text-white/70 hover:text-white'
            }`}
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" strokeLinecap="round" />
              <circle cx="9" cy="7" r="4" />
              <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" strokeLinecap="round" />
            </svg>
            <span className="mt-0.5 font-mono-tech text-[10px] font-semibold uppercase tracking-wider">
              Crew
            </span>
          </Link>
        )}

        {canInstall && (
          <button
            type="button"
            onClick={openInstallPrompt}
            className="flex min-h-[44px] flex-1 flex-col items-center justify-center rounded-xl px-2 py-1 text-[#EDB000] hover:bg-white/5 cursor-pointer"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 3v12m0 0-4-4m4 4 4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span className="mt-0.5 font-mono-tech text-[10px] font-semibold uppercase tracking-wider">
              Install
            </span>
          </button>
        )}

        <button
          type="button"
          onClick={logout}
          className="flex min-h-[44px] flex-1 flex-col items-center justify-center rounded-xl px-2 py-1 text-white/65 hover:bg-white/5 hover:text-white cursor-pointer"
        >
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className="mt-0.5 font-mono-tech text-[10px] font-semibold uppercase tracking-wider">
            Logout
          </span>
        </button>
      </div>
    </nav>
  );
}
