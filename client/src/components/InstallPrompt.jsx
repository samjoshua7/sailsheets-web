import { useInstall } from '../context/InstallContext';

export default function InstallPrompt() {
  const {
    canInstall,
    hasNativePrompt,
    isIos,
    promptVisible,
    triggerInstall,
    dismissPrompt,
  } = useInstall();

  if (!canInstall || !promptVisible) return null;

  return (
    <aside
      aria-label="Install SailSheets app"
      className="fixed inset-x-3 bottom-24 z-50 md:inset-x-auto md:right-6 md:bottom-6 md:w-96 rounded-2xl border p-4 shadow-2xl backdrop-blur-xl"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-gold)',
        color: 'var(--text-primary)',
      }}
    >
      <div className="flex items-start gap-3">
        <img
          src="/app_logo.png"
          alt="SailSheets"
          className="h-12 w-12 shrink-0 rounded-xl border object-contain p-1"
          style={{
            borderColor: 'var(--border-subtle)',
            backgroundColor: 'var(--bg-surface-muted)',
          }}
        />
        <div className="min-w-0 flex-1">
          <h2 className="font-display text-base font-semibold">
            Install SailSheets
          </h2>
          {hasNativePrompt ? (
            <p className="mt-0.5 text-xs" style={{ color: 'var(--text-secondary)' }}>
              Add to your home screen for quick, standalone access.
            </p>
          ) : isIos ? (
            <p className="mt-0.5 text-xs" style={{ color: 'var(--text-secondary)' }}>
              Tap <span className="font-semibold">Share</span> in Safari, then choose{' '}
              <span className="font-semibold">Add to Home Screen</span>.
            </p>
          ) : null}
        </div>
        <button
          type="button"
          onClick={dismissPrompt}
          aria-label="Close install prompt"
          className="rounded-lg px-2 py-1 text-sm cursor-pointer hover:opacity-75"
          style={{ color: 'var(--text-muted)' }}
        >
          &times;
        </button>
      </div>

      <div className="mt-3 flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={dismissPrompt}
          className="rounded-xl px-3 py-2 text-xs font-medium cursor-pointer hover:opacity-80"
          style={{ color: 'var(--text-secondary)' }}
        >
          Later
        </button>
        {hasNativePrompt && (
          <button
            type="button"
            onClick={triggerInstall}
            className="rounded-xl px-4 py-2 text-xs font-semibold transition cursor-pointer"
            style={{
              backgroundColor: 'var(--accent-gold)',
              color: 'var(--accent-gold-ink)',
            }}
          >
            Install
          </button>
        )}
      </div>
    </aside>
  );
}
