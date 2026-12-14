import { useState } from 'react';

export default function HomeworkModal({ subject, date, onSave, onDelete, onClose }) {
  const existing = subject.homework;
  const [task, setTask] = useState(existing ? existing.task : '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    const trimmed = task.trim();
    if (!trimmed) {
      setError('Please enter a homework task.');
      return;
    }

    setSaving(true);
    setError('');
    try {
      await onSave(trimmed);
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to save homework');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!existing) return;
    setSaving(true);
    setError('');
    try {
      await onDelete(existing.id);
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to delete homework');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 p-0 sm:p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
    >
      <div
        className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl border p-6 shadow-2xl"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-strong)',
          color: 'var(--text-primary)',
        }}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p
              className="font-mono-tech text-xs uppercase tracking-wider"
              style={{ color: 'var(--text-muted)' }}
            >
              {subject.code} &bull; {date}
            </p>
            <h2 className="mt-1 font-display text-lg font-semibold">
              {subject.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border px-2.5 py-1 text-sm cursor-pointer hover:opacity-75"
            style={{
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-muted)',
            }}
            aria-label="Close modal"
          >
            &times;
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="homework-task"
              className="block text-xs font-semibold uppercase tracking-wider"
              style={{ color: 'var(--text-secondary)' }}
            >
              Homework Task
            </label>
            <textarea
              id="homework-task"
              rows={4}
              value={task}
              onChange={(e) => setTask(e.target.value)}
              placeholder="e.g. Complete Lab 4 exercises 1-3"
              className="mt-1.5 w-full rounded-xl border p-3.5 text-sm focus:outline-none"
              style={{
                backgroundColor: 'var(--bg-input)',
                borderColor: 'var(--border-strong)',
                color: 'var(--text-primary)',
              }}
              autoFocus
            />
          </div>

          {error && (
            <p
              className="rounded-xl border px-3.5 py-2.5 text-xs"
              style={{
                backgroundColor: 'var(--danger-bg)',
                borderColor: 'var(--danger-border)',
                color: 'var(--danger-text)',
              }}
            >
              {error}
            </p>
          )}

          <div className="flex items-center justify-between gap-2 pt-1 pb-[env(safe-area-inset-bottom)]">
            {existing ? (
              <button
                type="button"
                onClick={handleDelete}
                disabled={saving}
                className="min-h-[42px] rounded-xl border px-3.5 py-2 text-xs font-semibold uppercase tracking-wider disabled:opacity-50 cursor-pointer"
                style={{
                  backgroundColor: 'var(--danger-bg)',
                  borderColor: 'var(--danger-border)',
                  color: 'var(--danger-text)',
                }}
              >
                Delete
              </button>
            ) : (
              <span />
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                disabled={saving}
                className="min-h-[42px] rounded-xl border px-4 py-2 text-sm font-medium cursor-pointer"
                style={{
                  borderColor: 'var(--border-strong)',
                  color: 'var(--text-secondary)',
                }}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="min-h-[42px] rounded-xl px-5 py-2 text-sm font-semibold disabled:opacity-50 cursor-pointer"
                style={{
                  backgroundColor: 'var(--accent-gold)',
                  color: 'var(--accent-gold-ink)',
                }}
              >
                {saving ? 'Saving...' : 'Save'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
