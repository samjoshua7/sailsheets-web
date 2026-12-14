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
    <main className="mx-auto w-full max-w-5xl px-4 pt-6 pb-28 md:py-8 space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <p
            className="font-mono-tech text-xs uppercase tracking-[0.18em]"
            style={{ color: 'var(--text-muted)' }}
          >
            Admin
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight">
            Crew Roster
          </h1>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Approve pending registrations and manage user roles.
          </p>
        </div>
        <div className="flex items-center gap-2 font-mono-tech text-xs">
          <span
            className="rounded-full px-3 py-1 font-bold"
            style={{
              backgroundColor: 'var(--accent-gold)',
              color: 'var(--accent-gold-ink)',
            }}
          >
            {pendingCount} Pending
          </span>
          <span
            className="rounded-full border px-3 py-1 font-medium"
            style={{
              borderColor: 'var(--border-strong)',
              backgroundColor: 'var(--bg-surface)',
              color: 'var(--text-secondary)',
            }}
          >
            {users.length} Total
          </span>
        </div>
      </header>

      {error && (
        <div
          className="rounded-2xl border px-4 py-3 text-sm"
          style={{
            backgroundColor: 'var(--danger-bg)',
            borderColor: 'var(--danger-border)',
            color: 'var(--danger-text)',
          }}
        >
          {error}
        </div>
      )}

      {loading ? (
        <div
          className="rounded-3xl border p-10 text-center font-mono-tech text-xs uppercase tracking-widest"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-muted)',
          }}
        >
          Loading users...
        </div>
      ) : users.length === 0 ? (
        <div
          className="rounded-3xl border p-8 text-center text-sm"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-secondary)',
          }}
        >
          No users found.
        </div>
      ) : (
        <div
          className="overflow-x-auto rounded-3xl border shadow-sm"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <table className="w-full text-left text-sm">
            <thead
              className="border-b font-mono-tech text-[11px] uppercase tracking-wider"
              style={{
                borderColor: 'var(--border-subtle)',
                backgroundColor: 'var(--bg-surface-muted)',
                color: 'var(--text-secondary)',
              }}
            >
              <tr>
                <th className="px-4 py-3.5 font-semibold">Name</th>
                <th className="px-4 py-3.5 font-semibold">Email</th>
                <th className="px-4 py-3.5 font-semibold">Status</th>
                <th className="px-4 py-3.5 font-semibold">Role</th>
                <th className="px-4 py-3.5 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
              {users.map((u) => {
                const isSelf = currentUser && u.id === currentUser.id;
                const isBusy = updatingId === u.id;
                return (
                  <tr
                    key={u.id}
                    className="transition"
                    style={{ borderColor: 'var(--border-subtle)' }}
                  >
                    <td className="px-4 py-3.5 font-medium">
                      {u.fullname}
                      {isSelf && (
                        <span
                          className="ml-2 rounded px-1.5 py-0.5 font-mono-tech text-[10px] font-semibold uppercase"
                          style={{
                            backgroundColor: 'var(--accent-gold-soft)',
                            color: 'var(--accent-gold-ink)',
                          }}
                        >
                          You
                        </span>
                      )}
                    </td>
                    <td
                      className="px-4 py-3.5 font-mono-tech text-xs"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {u.email}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className="inline-block rounded-full border px-2.5 py-0.5 font-mono-tech text-[10px] font-bold uppercase tracking-wider"
                        style={
                          u.status === 'active'
                            ? {
                                backgroundColor: 'var(--success-bg)',
                                borderColor: 'var(--success-border)',
                                color: 'var(--success-text)',
                              }
                            : {
                                backgroundColor: 'var(--accent-gold-soft)',
                                borderColor: 'var(--border-gold)',
                                color: 'var(--accent-gold-ink)',
                              }
                        }
                      >
                        {u.status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <select
                        value={u.role}
                        disabled={isSelf || isBusy}
                        onChange={(e) => handleUpdate(u.id, { role: e.target.value })}
                        className="rounded-xl border px-2.5 py-1.5 font-mono-tech text-xs disabled:opacity-45 focus:outline-none cursor-pointer"
                        style={{
                          backgroundColor: 'var(--bg-input)',
                          borderColor: 'var(--border-strong)',
                          color: 'var(--text-primary)',
                        }}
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
                          className="rounded-xl px-3 py-1.5 text-xs font-semibold disabled:opacity-50 transition cursor-pointer"
                          style={{
                            backgroundColor: 'var(--accent-gold)',
                            color: 'var(--accent-gold-ink)',
                          }}
                        >
                          Approve
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={isSelf || isBusy}
                          onClick={() => handleUpdate(u.id, { status: 'pending' })}
                          className="rounded-xl border px-3 py-1.5 text-xs font-medium disabled:opacity-35 transition cursor-pointer"
                          style={{
                            borderColor: 'var(--border-strong)',
                            color: 'var(--text-secondary)',
                          }}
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
