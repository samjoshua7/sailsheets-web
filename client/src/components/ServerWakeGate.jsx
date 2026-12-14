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
    <main className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl bg-white/95 p-8 text-center shadow-xl border-2 border-[#4B2214] space-y-4">
        <img
          src="/app_logo.png"
          alt="SailSheets logo"
          className="mx-auto h-20 w-20 rounded-2xl object-contain"
        />
        <h1 className="text-2xl font-extrabold text-[#4B2214]">Waking the ship...</h1>
        <p className="text-sm text-gray-700">
          Our free-tier server is starting up. This usually takes about a minute.
        </p>
        <div className="inline-block rounded-full bg-[#FFE4A7] px-4 py-1.5 text-sm font-bold text-[#4B2214]">
          Elapsed: {elapsedSec}s
        </div>
        {timedOut && (
          <div className="pt-2 space-y-2">
            <p className="text-xs text-red-700">
              Taking longer than expected. You can try pinging the server again.
            </p>
            <button
              type="button"
              onClick={handleManualRetry}
              className="rounded-lg bg-[#4B2214] px-5 py-2 text-sm font-bold text-white hover:bg-[#3a1a0f] cursor-pointer"
            >
              Retry
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
