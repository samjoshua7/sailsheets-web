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
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 p-0 sm:p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl border border-[#EDB000]/30 bg-[#101A1F]/95 p-6 text-white shadow-2xl backdrop-blur-xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-mono-tech text-[11px] uppercase tracking-widest text-[#EDB000]">
              {subject.code} &bull; {date}
            </p>
            <h2 className="mt-1 font-display text-lg font-medium text-white">
              {subject.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-white/10 px-2.5 py-1 text-sm text-white/60 hover:bg-white/10 hover:text-white cursor-pointer"
            aria-label="Close modal"
          >
            &times;
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="homework-task"
              className="block font-mono-tech text-[11px] uppercase tracking-wider text-white/70"
            >
              Homework Task
            </label>
            <textarea
              id="homework-task"
              rows={4}
              value={task}
              onChange={(e) => setTask(e.target.value)}
              placeholder="e.g. Complete Lab 4 exercises 1-3"
              className="mt-1.5 w-full rounded-xl border border-white/15 bg-black/35 p-3.5 text-sm text-white placeholder:text-white/35 focus:border-[#EDB000] focus:outline-none"
              autoFocus
            />
          </div>

          {error && (
            <p className="rounded-xl border border-red-400/30 bg-red-950/50 px-3.5 py-2.5 text-xs text-red-200">
              {error}
            </p>
          )}

          <div className="flex items-center justify-between gap-2 pt-1 pb-[env(safe-area-inset-bottom)]">
            {existing ? (
              <button
                type="button"
                onClick={handleDelete}
                disabled={saving}
                className="min-h-[42px] rounded-lg border border-red-400/35 bg-red-950/50 px-3.5 py-2 font-mono-tech text-xs uppercase tracking-wider text-red-200 hover:bg-red-900/60 disabled:opacity-50 cursor-pointer"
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
                className="min-h-[42px] rounded-lg border border-white/15 px-4 py-2 font-mono-tech text-xs uppercase tracking-wider text-white/75 hover:bg-white/10 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="min-h-[42px] inline-flex items-stretch overflow-hidden rounded-lg bg-[#FFE4A7] text-[#1A0E0A] font-mono-tech text-xs font-bold uppercase tracking-wider hover:bg-[#EDB000] disabled:opacity-50 cursor-pointer"
              >
                <span className="px-4 py-2">{saving ? 'Saving' : 'Save'}</span>
                <span className="flex items-center border-l border-[#1A0E0A]/20 px-3 py-2">
                  &rarr;
                </span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
