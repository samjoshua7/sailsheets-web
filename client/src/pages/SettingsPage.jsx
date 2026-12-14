import { useInstall } from '../context/InstallContext';
import { useTheme } from '../context/ThemeContext';

export default function SettingsPage() {
  const { theme, toggleTheme } = useTheme();
  const { canInstall, isStandalone, openInstallPrompt } = useInstall();

  return (
    <main className="mx-auto w-full max-w-3xl px-4 pt-6 pb-28 md:py-8 space-y-6">
      <header className="space-y-1">
        <p
          className="font-mono-tech text-xs uppercase tracking-[0.18em]"
          style={{ color: 'var(--text-muted)' }}
        >
          Preferences
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight">
          Settings
        </h1>
      </header>

      <section
        className="rounded-3xl border p-6 shadow-sm space-y-5"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold">Appearance</p>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              {theme === 'dark' ? 'Night sea (dark)' : 'Parchment (light)'}
            </p>
          </div>
          <button
            type="button"
            onClick={toggleTheme}
            role="switch"
            aria-checked={theme === 'dark'}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-2xl border px-4 py-2 text-sm font-medium transition cursor-pointer"
            style={{
              borderColor: 'var(--border-strong)',
              backgroundColor: 'var(--bg-surface-muted)',
              color: 'var(--text-primary)',
            }}
          >
            <span>{theme === 'dark' ? 'Switch to Light' : 'Switch to Dark'}</span>
          </button>
        </div>

        <div
          className="flex flex-wrap items-center justify-between gap-4 border-t pt-4"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div>
            <p className="text-sm font-semibold">Install app</p>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              {isStandalone
                ? 'SailSheets is installed on this device'
                : canInstall
                  ? 'Add SailSheets to your home screen'
                  : 'Open in a supported browser to install'}
            </p>
          </div>
          {canInstall && (
            <button
              type="button"
              onClick={openInstallPrompt}
              className="min-h-[42px] rounded-2xl px-4 py-2 text-sm font-semibold transition cursor-pointer"
              style={{
                backgroundColor: 'var(--accent-gold)',
                color: 'var(--accent-gold-ink)',
              }}
            >
              Install
            </button>
          )}
        </div>
      </section>
    </main>
  );
}
