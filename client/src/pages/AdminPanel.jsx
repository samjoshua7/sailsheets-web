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
    <main className="mx-auto max-w-5xl px-4 py-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-[#4B2214]">Crew Roster (Admin)</h1>
          <p className="text-sm text-[#00136D]">
            Approve pending registrations and manage crew roles.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-bold">
          <span className="rounded-full bg-[#EDB000] px-3 py-1 text-[#4B2214]">
            {pendingCount} Pending
          </span>
          <span className="rounded-full bg-[#4B2214] px-3 py-1 text-white">
            {users.length} Total
          </span>
        </div>
      </div>

      {error && (
        <div className="rounded-xl bg-red-100 px-4 py-3 text-sm font-medium text-red-800">
          {error}
        </div>
      )}

      {loading ? (
        <div className="rounded-xl bg-white/80 p-8 text-center text-sm font-medium text-[#4B2214]">
          Loading crew members...
        </div>
      ) : users.length === 0 ? (
        <div className="rounded-xl bg-white/80 p-8 text-center text-sm text-gray-600">
          No users found.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl bg-white shadow-md border border-[#4B2214]/15">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#4B2214] text-white">
              <tr>
                <th className="px-4 py-3 font-semibold">Name</th>
                <th className="px-4 py-3 font-semibold">Email</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Role</th>
                <th className="px-4 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#4B2214]/10">
              {users.map((u) => {
                const isSelf = currentUser && u.id === currentUser.id;
                const isBusy = updatingId === u.id;
                return (
                  <tr key={u.id} className="hover:bg-[#FFE4A7]/25">
                    <td className="px-4 py-3 font-semibold text-[#4B2214]">
                      {u.fullname}
                      {isSelf && (
                        <span className="ml-2 rounded bg-[#FFE4A7] px-1.5 py-0.5 text-xs text-[#4B2214]">
                          You
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-gray-700">{u.email}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold uppercase ${
                          u.status === 'active'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-[#EDB000]/30 text-[#4B2214]'
                        }`}
                      >
                        {u.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={u.role}
                        disabled={isSelf || isBusy}
                        onChange={(e) => handleUpdate(u.id, { role: e.target.value })}
                        className="rounded-lg border border-[#4B2214]/30 bg-white px-2.5 py-1 text-xs font-semibold text-[#4B2214] disabled:opacity-50 cursor-pointer"
                        aria-label={`Role for ${u.fullname}`}
                      >
                        <option value="student">student</option>
                        <option value="editor">editor</option>
                        <option value="admin">admin</option>
                      </select>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {u.status === 'pending' ? (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleUpdate(u.id, { status: 'active' })}
                          className="rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-50 cursor-pointer"
                        >
                          Approve
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={isSelf || isBusy}
                          onClick={() => handleUpdate(u.id, { status: 'pending' })}
                          className="rounded-lg border border-[#4B2214]/30 px-3 py-1.5 text-xs font-semibold text-[#4B2214] hover:bg-[#FFE4A7] disabled:opacity-40 cursor-pointer"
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
