export default function LogoutConfirmModal({ open, onCancel, onConfirm }) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="logout-confirm-title"
    >
      <div
        className="w-full max-w-sm rounded-2xl border p-6 shadow-2xl space-y-4"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-strong)',
          color: 'var(--text-primary)',
        }}
      >
        <div className="space-y-1.5">
          <h2 id="logout-confirm-title" className="font-display text-xl font-semibold">
            Log out of SailSheets?
          </h2>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            You will need to log back in to view your homework board.
          </p>
        </div>

        <div className="flex items-center justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[40px] rounded-xl border px-4 py-2 text-sm font-medium transition cursor-pointer hover:opacity-80"
            style={{
              borderColor: 'var(--border-strong)',
              color: 'var(--text-secondary)',
            }}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="min-h-[40px] rounded-xl px-4 py-2 text-sm font-semibold transition cursor-pointer"
            style={{
              backgroundColor: 'var(--accent-gold)',
              color: 'var(--accent-gold-ink)',
            }}
          >
            Logout
          </button>
        </div>
      </div>
    </div>
  );
}
