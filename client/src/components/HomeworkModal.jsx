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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-md rounded-2xl bg-[#FFE4A7] p-6 shadow-xl border-2 border-[#4B2214]">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#00136D]">
              {subject.code} &bull; {date}
            </p>
            <h2 className="text-lg font-bold text-[#4B2214]">{subject.name}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-2 py-1 text-sm font-bold text-[#4B2214] hover:bg-[#4B2214]/10 cursor-pointer"
            aria-label="Close modal"
          >
            &times;
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label htmlFor="homework-task" className="block text-sm font-semibold text-[#4B2214]">
              Homework Task
            </label>
            <textarea
              id="homework-task"
              rows={4}
              value={task}
              onChange={(e) => setTask(e.target.value)}
              placeholder="e.g. Complete Lab 4 exercises 1-3"
              className="mt-1 w-full rounded-xl border border-[#4B2214]/30 bg-white p-3 text-sm text-black focus:border-[#4B2214] focus:outline-none"
              autoFocus
            />
          </div>

          {error && (
            <p className="rounded-lg bg-red-100 px-3 py-2 text-sm text-red-800">{error}</p>
          )}

          <div className="flex items-center justify-between gap-2">
            {existing ? (
              <button
                type="button"
                onClick={handleDelete}
                disabled={saving}
                className="rounded-lg bg-red-700 px-3 py-2 text-sm font-semibold text-white hover:bg-red-800 disabled:opacity-50 cursor-pointer"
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
                className="rounded-lg border border-[#4B2214]/30 bg-white px-4 py-2 text-sm font-semibold text-[#4B2214] hover:bg-[#4B2214]/5 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-[#4B2214] px-4 py-2 text-sm font-semibold text-white hover:bg-[#3a1a0f] disabled:opacity-50 cursor-pointer"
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
