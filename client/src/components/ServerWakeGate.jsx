import { useCallback, useEffect, useRef, useState } from 'react';
import { checkHealth } from '../api/client';

const SHOW_WAKE_AFTER_MS = 3000;
const RETRY_BUTTON_AFTER_SEC = 120;

export default function ServerWakeGate({ children }) {
  const [ready, setReady] = useState(false);
  const [showWakeScreen, setShowWakeScreen] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [attemptKey, setAttemptKey] = useState(0);
  const mountedRef = useRef(true);

  const handleManualRetry = useCallback(() => {
    setElapsedSec(0);
    setAttemptKey((k) => k + 1);
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (ready) return undefined;

    let cancelled = false;
    let retryTimer = null;

    const showTimer = setTimeout(() => {
      if (!cancelled && mountedRef.current) {
        setShowWakeScreen(true);
      }
    }, SHOW_WAKE_AFTER_MS);

    const tickTimer = setInterval(() => {
      if (!cancelled && mountedRef.current) {
        setElapsedSec((prev) => prev + 1);
      }
    }, 1000);

    async function ping() {
      const controller = new AbortController();
      const abortTimer = setTimeout(() => controller.abort(), 5000);

      try {
        await checkHealth(controller.signal);
        clearTimeout(abortTimer);
        if (!cancelled && mountedRef.current) {
          setReady(true);
        }
      } catch {
        clearTimeout(abortTimer);
        if (!cancelled && mountedRef.current) {
          retryTimer = setTimeout(ping, 3000);
        }
      }
    }

    ping();

    return () => {
      cancelled = true;
      clearTimeout(showTimer);
      clearInterval(tickTimer);
      if (retryTimer) clearTimeout(retryTimer);
    };
  }, [ready, attemptKey]);

  if (ready) {
    return children;
  }

  if (!showWakeScreen) {
    return null;
  }

  const timedOut = elapsedSec >= RETRY_BUTTON_AFTER_SEC;

  return (
    <main className="relative z-10 min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl border border-white/15 bg-[#0E181D]/80 p-8 text-center shadow-2xl backdrop-blur-xl space-y-5">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl border border-[#EDB000]/30 bg-[#4B2214]/40 shadow-inner">
          <img
            src="/app_logo.png"
            alt="SailSheets logo"
            className="h-14 w-14 object-contain"
          />
        </div>

        <div className="space-y-2">
          <p className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#EDB000]">
            HARBOR // COLD START
          </p>
          <h1 className="font-display text-2xl font-light tracking-tight text-white">
            Waking the ship...
          </h1>
          <p className="text-sm text-white/65">
            Our free-tier server is spinning up. This usually takes about a minute.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 font-mono-tech text-xs text-[#FFE4A7]">
          <span className="h-2 w-2 rounded-full bg-[#EDB000] animate-pulse" />
          ELAPSED: {elapsedSec}S
        </div>

        {timedOut && (
          <div className="pt-2 space-y-3 border-t border-white/10">
            <p className="text-xs text-red-300">
              Taking longer than expected. You can manually ping the server again.
            </p>
            <button
              type="button"
              onClick={handleManualRetry}
              className="inline-flex items-stretch overflow-hidden rounded-lg bg-[#FFE4A7] text-[#1A0E0A] font-mono-tech text-xs font-bold uppercase tracking-wider hover:bg-[#EDB000] transition cursor-pointer"
            >
              <span className="px-4 py-2.5">Retry</span>
              <span className="border-l border-[#1A0E0A]/20 px-3 py-2.5">&rarr;</span>
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
