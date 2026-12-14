import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();

  if (!user) return null;

  return (
    <header className="bg-[#4B2214] text-white shadow-md">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link to="/" className="flex items-center gap-2.5">
          <img
            src="/app_logo.png"
            alt="SailSheets"
            className="h-8 w-8 rounded-lg object-contain bg-[#FFE4A7]/20"
          />
          <span className="text-xl font-extrabold tracking-tight text-[#EDB000]">
            SailSheets
          </span>
        </Link>

        <nav className="flex items-center gap-3 text-sm">
          {user.status === 'active' && (
            <Link
              to="/"
              className={`rounded-lg px-3 py-1.5 font-medium transition ${
                location.pathname === '/'
                  ? 'bg-[#EDB000] text-[#4B2214]'
                  : 'text-white/90 hover:bg-white/10'
              }`}
            >
              Board
            </Link>
          )}

          {user.status === 'active' && user.role === 'admin' && (
            <Link
              to="/admin"
              className={`rounded-lg px-3 py-1.5 font-medium transition ${
                location.pathname === '/admin'
                  ? 'bg-[#EDB000] text-[#4B2214]'
                  : 'text-white/90 hover:bg-white/10'
              }`}
            >
              Admin
            </Link>
          )}

          <div className="hidden sm:flex items-center gap-2 border-l border-white/20 pl-3">
            <span className="text-white/90">{user.fullname}</span>
            <span className="rounded-full bg-white/15 px-2 py-0.5 text-xs uppercase tracking-wide text-[#FFE4A7]">
              {user.role}
            </span>
          </div>

          <button
            type="button"
            onClick={logout}
            className="rounded-lg border border-white/25 px-3 py-1.5 font-medium text-white hover:bg-white/10 cursor-pointer"
          >
            Logout
          </button>
        </nav>
      </div>
    </header>
  );
}
