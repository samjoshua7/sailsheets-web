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
      <div
        className="w-full max-w-md rounded-3xl border p-8 text-center shadow-xl space-y-5"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-strong)',
        }}
      >
        <div
          className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl border"
          style={{
            borderColor: 'var(--border-gold)',
            backgroundColor: 'var(--bg-surface-muted)',
          }}
        >
          <img
            src="/app_logo.png"
            alt="SailSheets logo"
            className="h-14 w-14 object-contain"
          />
        </div>

        <div className="space-y-2">
          <h1 className="font-display text-2xl font-semibold tracking-tight">
            Waking the ship...
          </h1>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            The server is starting up. This usually takes about a minute.
          </p>
        </div>

        <div
          className="inline-flex items-center gap-2 rounded-full border px-4 py-1.5 font-mono-tech text-xs font-medium"
          style={{
            borderColor: 'var(--border-subtle)',
            backgroundColor: 'var(--bg-surface-muted)',
            color: 'var(--text-primary)',
          }}
        >
          <span
            className="h-2 w-2 rounded-full animate-pulse"
            style={{ backgroundColor: 'var(--accent-gold)' }}
          />
          {elapsedSec}s elapsed
        </div>

        {timedOut && (
          <div className="pt-3 space-y-3 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
            <p className="text-xs" style={{ color: 'var(--danger-text)' }}>
              Taking longer than expected. You can try again now.
            </p>
            <button
              type="button"
              onClick={handleManualRetry}
              className="min-h-[42px] rounded-2xl px-5 py-2 text-sm font-semibold transition cursor-pointer"
              style={{
                backgroundColor: 'var(--accent-gold)',
                color: 'var(--accent-gold-ink)',
              }}
            >
              Retry
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
