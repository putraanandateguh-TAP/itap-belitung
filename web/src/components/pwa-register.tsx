"use client";

// Registrasi service worker PWA + banner pasang/update.
// - Hanya production: di dev, SW bikin cache membingungkan saat ngoding.
// - Update tidak memaksa reload: banner menawarkan "Muat ulang" (kirim
//   SKIP_WAITING ke SW menunggu, reload saat controller berganti).
// - Banner pasang hanya muncul bila browser menawarkan beforeinstallprompt
//   dan pengguna belum menolak dalam 30 hari terakhir.
import { useEffect, useState } from "react";
import { Download, RefreshCw, X } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const INSTALL_DISMISSED_KEY = "itap_pwa_install_dismissed_at";
const DISMISS_DAYS = 30;

export function PwaRegister() {
  const [updateReady, setUpdateReady] = useState<ServiceWorker | null>(null);
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (!("serviceWorker" in navigator)) return;

    let reloading = false;
    const onControllerChange = () => {
      if (reloading) return;
      reloading = true;
      window.location.reload();
    };
    navigator.serviceWorker.addEventListener("controllerchange", onControllerChange);

    navigator.serviceWorker
      .register("/sw.js", { scope: "/" })
      .then((registration) => {
        if (registration.waiting && navigator.serviceWorker.controller) {
          setUpdateReady(registration.waiting);
        }
        registration.addEventListener("updatefound", () => {
          const installing = registration.installing;
          if (!installing) return;
          installing.addEventListener("statechange", () => {
            if (installing.state === "installed" && navigator.serviceWorker.controller) {
              setUpdateReady(installing);
            }
          });
        });
      })
      .catch(() => {
        // SW gagal daftar (mis. konteks tidak aman) — situs tetap jalan normal.
      });

    const onBeforeInstall = (event: Event) => {
      event.preventDefault();
      try {
        const dismissedAt = Number(window.localStorage.getItem(INSTALL_DISMISSED_KEY) ?? 0);
        if (dismissedAt && Date.now() - dismissedAt < DISMISS_DAYS * 24 * 60 * 60 * 1000) return;
      } catch {
        // localStorage diblokir — tetap tawarkan pasang.
      }
      setInstallPrompt(event as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", onBeforeInstall);

    return () => {
      navigator.serviceWorker.removeEventListener("controllerchange", onControllerChange);
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
    };
  }, []);

  function dismissInstall() {
    setInstallPrompt(null);
    try {
      window.localStorage.setItem(INSTALL_DISMISSED_KEY, String(Date.now()));
    } catch {
      // Abaikan.
    }
  }

  async function install() {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const choice = await installPrompt.userChoice.catch(() => null);
    if (choice?.outcome === "dismissed") dismissInstall();
    else setInstallPrompt(null);
  }

  if (!updateReady && !installPrompt) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-20 z-50 flex justify-center px-4 md:bottom-6">
      <div
        role="status"
        className="pointer-events-auto flex max-w-md items-center gap-3 rounded-full border border-line bg-canvas py-2 pl-4 pr-2 shadow-pop"
      >
        {updateReady ? (
          <>
            <p className="text-sm font-medium text-ink">Versi baru iTAP tersedia.</p>
            <button
              type="button"
              onClick={() => updateReady.postMessage({ type: "SKIP_WAITING" })}
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-accent px-4 text-sm font-semibold text-on-accent focus-visible:outline-2 focus-visible:outline-accent"
            >
              <RefreshCw className="size-4" aria-hidden="true" /> Muat ulang
            </button>
            <button
              type="button"
              aria-label="Tutup pemberitahuan update"
              onClick={() => setUpdateReady(null)}
              className="flex size-9 items-center justify-center rounded-full text-muted hover:bg-surface focus-visible:outline-2 focus-visible:outline-accent"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </>
        ) : (
          <>
            <p className="text-sm font-medium text-ink">Pasang iTAP di layar utama?</p>
            <button
              type="button"
              onClick={install}
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-accent px-4 text-sm font-semibold text-on-accent focus-visible:outline-2 focus-visible:outline-accent"
            >
              <Download className="size-4" aria-hidden="true" /> Pasang
            </button>
            <button
              type="button"
              aria-label="Nanti saja"
              onClick={dismissInstall}
              className="flex size-9 items-center justify-center rounded-full text-muted hover:bg-surface focus-visible:outline-2 focus-visible:outline-accent"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </>
        )}
      </div>
    </div>
  );
}
