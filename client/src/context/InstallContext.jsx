import { createContext, useCallback, useContext, useEffect, useState } from 'react';

const InstallContext = createContext(null);
const DISMISS_KEY = 'sailsheets_install_dismissed_at';
const DISMISS_TTL_MS = 7 * 24 * 60 * 60 * 1000;

function checkIsStandalone() {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true
  );
}

function checkIsIos() {
  if (typeof navigator === 'undefined') return false;
  return /iphone|ipad|ipod/i.test(navigator.userAgent);
}

function wasDismissedRecently() {
  try {
    const raw = localStorage.getItem(DISMISS_KEY);
    if (!raw) return false;
    return Date.now() - Number(raw) < DISMISS_TTL_MS;
  } catch {
    return false;
  }
}

export function InstallProvider({ children }) {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isStandalone, setIsStandalone] = useState(() => checkIsStandalone());
  const [isIos] = useState(() => checkIsIos());
  const [promptVisible, setPromptVisible] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(display-mode: standalone)');
    const handleDisplayChange = () => setIsStandalone(checkIsStandalone());
    mq.addEventListener?.('change', handleDisplayChange);

    const handleBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      if (!wasDismissedRecently() && !checkIsStandalone()) {
        setPromptVisible(true);
      }
    };

    const handleAppInstalled = () => {
      setDeferredPrompt(null);
      setPromptVisible(false);
      setIsStandalone(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleAppInstalled);

    // On iOS Safari, show custom Add-to-Home-Screen guide if not installed
    if (checkIsIos() && !checkIsStandalone() && !wasDismissedRecently()) {
      const timer = setTimeout(() => setPromptVisible(true), 2500);
      return () => {
        clearTimeout(timer);
        mq.removeEventListener?.('change', handleDisplayChange);
        window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
        window.removeEventListener('appinstalled', handleAppInstalled);
      };
    }

    return () => {
      mq.removeEventListener?.('change', handleDisplayChange);
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const canInstall = !isStandalone && (Boolean(deferredPrompt) || isIos);

  const triggerInstall = useCallback(async () => {
    if (!deferredPrompt) return false;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    setDeferredPrompt(null);
    setPromptVisible(false);
    return outcome === 'accepted';
  }, [deferredPrompt]);

  const dismissPrompt = useCallback(() => {
    setPromptVisible(false);
    try {
      localStorage.setItem(DISMISS_KEY, String(Date.now()));
    } catch {
      // ignore storage errors
    }
  }, []);

  const openInstallPrompt = useCallback(() => {
    if (!isStandalone) {
      setPromptVisible(true);
    }
  }, [isStandalone]);

  return (
    <InstallContext.Provider
      value={{
        canInstall,
        hasNativePrompt: Boolean(deferredPrompt),
        isIos,
        isStandalone,
        promptVisible,
        triggerInstall,
        dismissPrompt,
        openInstallPrompt,
      }}
    >
      {children}
    </InstallContext.Provider>
  );
}

export function useInstall() {
  const ctx = useContext(InstallContext);
  if (!ctx) {
    throw new Error('useInstall must be used inside InstallProvider');
  }
  return ctx;
}
