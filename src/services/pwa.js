/**
 * pwa: service-worker registration + desktop/mobile install prompt handling.
 *
 * The install prompt (`beforeinstallprompt`) is captured here and consumed by
 * the InstallAppButton component, so any surface (dashboard header, footer)
 * can offer "Install app" without duplicating logic.
 */
import { useEffect, useState } from "react";

let deferredPrompt = null;
const listeners = new Set();

function emit() {
  listeners.forEach((fn) => fn(canPromptInstall()));
}

export function canPromptInstall() {
  return !!deferredPrompt && !isStandalone();
}

export function isStandalone() {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    window.matchMedia("(display-mode: window-controls-overlay)").matches ||
    window.navigator.standalone === true // iOS Safari
  );
}

/** trigger the browser's install dialog (returns the user choice when available) */
export async function promptInstall() {
  if (!deferredPrompt) return null;
  deferredPrompt.prompt();
  const choice = await deferredPrompt.userChoice.catch(() => null);
  deferredPrompt = null;
  emit();
  return choice;
}

/** React hook: exposes { canInstall, standalone, install } */
export function useInstallApp() {
  const [state, setState] = useState({ canInstall: canPromptInstall(), standalone: isStandalone() });
  useEffect(() => {
    const onChange = () => setState({ canInstall: canPromptInstall(), standalone: isStandalone() });
    listeners.add(onChange);
    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);
    window.addEventListener("focus", onChange);
    return () => {
      listeners.delete(onChange);
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
      window.removeEventListener("focus", onChange);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return {
    ...state,
    install: async () => {
      const choice = await promptInstall();
      setState({ canInstall: canPromptInstall(), standalone: isStandalone() });
      return choice;
    },
  };
}

function onBeforeInstall(e) {
  e.preventDefault();
  deferredPrompt = e;
  emit();
}

function onInstalled() {
  deferredPrompt = null;
  emit();
}

/** register the service worker (call once at app start) */
export function registerServiceWorker() {
  if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return;
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("/sw.js", { scope: "/" })
      .then((reg) => {
        // check for a new version whenever the app gains focus
        document.addEventListener("visibilitychange", () => {
          if (document.visibilityState === "visible") reg.update().catch(() => {});
        });
      })
      .catch((err) => {
        console.warn("[pwa] service worker registration failed:", err?.message || err);
      });
  });
}
