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
      className="fixed inset-x-3 bottom-20 z-50 md:inset-x-auto md:right-6 md:bottom-6 md:w-96 rounded-2xl border border-[#EDB000]/35 bg-[#10191E]/90 p-4 text-[#F4EFE6] shadow-2xl backdrop-blur-xl"
    >
      <div className="flex items-start gap-3">
        <img
          src="/app_logo.png"
          alt="SailSheets"
          className="h-12 w-12 shrink-0 rounded-xl border border-white/15 bg-[#FFE4A7]/10 object-contain p-1"
        />
        <div className="min-w-0 flex-1">
          <p className="font-mono-tech text-[10px] uppercase tracking-widest text-[#EDB000]">
            PWA // NATIVE APP
          </p>
          <h2 className="font-display text-base font-semibold text-white">
            Install SailSheets
          </h2>
          {hasNativePrompt ? (
            <p className="mt-0.5 text-xs text-white/70">
              Add to your home screen for full-screen, instant access without the browser bar.
            </p>
          ) : isIos ? (
            <p className="mt-0.5 text-xs text-white/75">
              Tap <span className="font-semibold text-[#FFE4A7]">Share</span> in Safari, then choose{' '}
              <span className="font-semibold text-[#FFE4A7]">Add to Home Screen</span>.
            </p>
          ) : null}
        </div>
        <button
          type="button"
          onClick={dismissPrompt}
          aria-label="Close install prompt"
          className="rounded-lg px-2 py-1 text-sm text-white/50 hover:bg-white/10 hover:text-white cursor-pointer"
        >
          &times;
        </button>
      </div>

      <div className="mt-3 flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={dismissPrompt}
          className="rounded-lg px-3 py-2 font-mono-tech text-xs uppercase tracking-wider text-white/65 hover:bg-white/10 hover:text-white cursor-pointer"
        >
          Later
        </button>
        {hasNativePrompt && (
          <button
            type="button"
            onClick={triggerInstall}
            className="inline-flex items-stretch overflow-hidden rounded-lg bg-[#FFE4A7] text-[#1A0E0A] font-mono-tech text-xs font-bold uppercase tracking-wider shadow hover:bg-[#EDB000] transition cursor-pointer"
          >
            <span className="px-3.5 py-2">Install</span>
            <span className="border-l border-[#1A0E0A]/20 px-2.5 py-2">&rarr;</span>
          </button>
        )}
      </div>
    </aside>
  );
}
