import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useInstall } from '../context/InstallContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { canInstall, openInstallPrompt } = useInstall();
  const location = useLocation();

  if (!user) return null;

  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-[#0A1014]/75 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        <Link to="/" className="flex items-center gap-2.5 group">
          <img
            src="/app_logo.png"
            alt="SailSheets"
            className="h-8 w-8 rounded-lg border border-white/15 bg-[#FFE4A7]/10 object-contain p-0.5"
          />
          <span className="font-display text-lg font-semibold tracking-tight text-white group-hover:text-[#FFE4A7] transition">
            sailsheets<span className="text-[#EDB000]">/</span>log
          </span>
        </Link>

        {/* Mobile compact status badge */}
        <div className="flex items-center gap-2 md:hidden">
          <span className="max-w-[120px] truncate text-xs text-white/75">{user.fullname}</span>
          <span className="rounded-full border border-[#EDB000]/40 bg-[#4B2214]/60 px-2 py-0.5 font-mono-tech text-[10px] uppercase tracking-wider text-[#FFE4A7]">
            {user.role}
          </span>
        </div>

        {/* Desktop numbered pill nav */}
        <nav className="hidden md:flex items-center gap-2 font-mono-tech text-xs uppercase tracking-wider">
          {user.status === 'active' && (
            <Link
              to="/"
              className={`rounded-full px-3.5 py-1.5 font-medium transition ${
                location.pathname === '/'
                  ? 'bg-[#FFE4A7] text-[#1A0E0A] font-semibold'
                  : 'text-white/70 hover:bg-white/10 hover:text-white'
              }`}
            >
              01 Board
            </Link>
          )}

          {user.status === 'active' && user.role === 'admin' && (
            <Link
              to="/admin"
              className={`rounded-full px-3.5 py-1.5 font-medium transition ${
                location.pathname === '/admin'
                  ? 'bg-[#FFE4A7] text-[#1A0E0A] font-semibold'
                  : 'text-white/70 hover:bg-white/10 hover:text-white'
              }`}
            >
              02 Crew
            </Link>
          )}

          {canInstall && (
            <button
              type="button"
              onClick={openInstallPrompt}
              className="rounded-full border border-[#EDB000]/40 bg-[#EDB000]/10 px-3.5 py-1.5 text-[#EDB000] hover:bg-[#EDB000]/20 transition cursor-pointer"
            >
              Install App
            </button>
          )}

          <div className="ml-2 flex items-center gap-2 border-l border-white/15 pl-4 text-white/80">
            <span className="font-sans text-xs normal-case tracking-normal text-white/85">
              {user.fullname}
            </span>
            <span className="rounded-full border border-white/15 bg-white/5 px-2 py-0.5 text-[10px] text-[#FFE4A7]">
              {user.role}
            </span>
          </div>

          <button
            type="button"
            onClick={logout}
            className="ml-1 rounded-full border border-white/15 px-3.5 py-1.5 text-white/75 hover:bg-white/10 hover:text-white transition cursor-pointer"
          >
            Logout
          </button>
        </nav>
      </div>
    </header>
  );
}
