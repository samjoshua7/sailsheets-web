import { useCallback, useEffect, useState } from 'react';
import { fetchAdminUsers, updateAdminUser } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function AdminPanel() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchAdminUsers();
      setUsers(data.users || []);
    } catch (err) {
      setError(err.message || 'Failed to load users');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  async function handleUpdate(userId, updates) {
    setUpdatingId(userId);
    setError('');
    try {
      const data = await updateAdminUser(userId, updates);
      setUsers((prev) => prev.map((u) => (u.id === userId ? data.user : u)));
    } catch (err) {
      setError(err.message || 'Failed to update user');
    } finally {
      setUpdatingId(null);
    }
  }

  const pendingCount = users.filter((u) => u.status === 'pending').length;

  return (
    <main className="relative z-10 mx-auto max-w-6xl px-4 pt-6 pb-28 md:pb-10 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#EDB000]">
            02 // ADMIN DECK
          </p>
          <h1 className="mt-1 font-display text-3xl font-light tracking-tight text-white">
            Crew Roster
          </h1>
          <p className="mt-1 text-sm text-white/60">
            Approve pending registrations and manage crew roles.
          </p>
        </div>
        <div className="flex items-center gap-2 font-mono-tech text-xs">
          <span className="rounded-full bg-[#EDB000] px-3 py-1 font-bold text-[#1A0E0A]">
            {pendingCount} PENDING
          </span>
          <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-white/80">
            {users.length} TOTAL
          </span>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-400/30 bg-red-950/50 px-4 py-3 text-sm text-red-200">
          {error}
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-10 text-center font-mono-tech text-xs uppercase tracking-widest text-white/60">
          Loading crew members...
        </div>
      ) : users.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-8 text-center text-sm text-white/60">
          No users found.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-white/12 bg-white/[0.04] shadow-2xl backdrop-blur-md">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-white/10 bg-black/30 font-mono-tech text-[11px] uppercase tracking-wider text-white/65">
              <tr>
                <th className="px-4 py-3.5 font-medium">Name</th>
                <th className="px-4 py-3.5 font-medium">Email</th>
                <th className="px-4 py-3.5 font-medium">Status</th>
                <th className="px-4 py-3.5 font-medium">Role</th>
                <th className="px-4 py-3.5 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {users.map((u) => {
                const isSelf = currentUser && u.id === currentUser.id;
                const isBusy = updatingId === u.id;
                return (
                  <tr key={u.id} className="hover:bg-white/[0.03] transition">
                    <td className="px-4 py-3.5 font-medium text-white">
                      {u.fullname}
                      {isSelf && (
                        <span className="ml-2 rounded border border-[#FFE4A7]/35 bg-[#FFE4A7]/10 px-1.5 py-0.5 font-mono-tech text-[10px] uppercase text-[#FFE4A7]">
                          You
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 font-mono-tech text-xs text-white/65">
                      {u.email}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 font-mono-tech text-[10px] font-bold uppercase tracking-wider ${
                          u.status === 'active'
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                            : 'bg-[#EDB000]/20 text-[#FFE4A7] border border-[#EDB000]/35'
                        }`}
                      >
                        {u.status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <select
                        value={u.role}
                        disabled={isSelf || isBusy}
                        onChange={(e) => handleUpdate(u.id, { role: e.target.value })}
                        className="rounded-lg border border-white/15 bg-black/40 px-2.5 py-1.5 font-mono-tech text-xs text-white disabled:opacity-45 focus:border-[#EDB000] focus:outline-none cursor-pointer"
                        aria-label={`Role for ${u.fullname}`}
                      >
                        <option value="student">student</option>
                        <option value="editor">editor</option>
                        <option value="admin">admin</option>
                      </select>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      {u.status === 'pending' ? (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleUpdate(u.id, { status: 'active' })}
                          className="rounded-lg bg-[#FFE4A7] px-3 py-1.5 font-mono-tech text-xs font-bold uppercase tracking-wider text-[#1A0E0A] hover:bg-[#EDB000] disabled:opacity-50 transition cursor-pointer"
                        >
                          Approve &rarr;
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={isSelf || isBusy}
                          onClick={() => handleUpdate(u.id, { status: 'pending' })}
                          className="rounded-lg border border-white/15 px-3 py-1.5 font-mono-tech text-xs uppercase tracking-wider text-white/75 hover:bg-white/10 disabled:opacity-35 transition cursor-pointer"
                        >
                          Suspend
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
