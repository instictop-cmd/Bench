"use client";

import { useEffect, useState } from "react";
import { track } from "@vercel/analytics";
import { useProgress } from "@/lib/useProgress";

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
};

type NavigatorWithStandalone = Navigator & { standalone?: boolean };

const DISMISS_KEY = "bench.install.v1";
const DISMISS_DAYS = 30;

function isStandalone() {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as NavigatorWithStandalone).standalone === true
  );
}

function isIos() {
  return (
    /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
  );
}

function isIosSafari() {
  return (
    isIos() &&
    /Safari/.test(navigator.userAgent) &&
    !/CriOS|FxiOS|EdgiOS|OPiOS/.test(navigator.userAgent)
  );
}

function dismissedRecently() {
  try {
    const raw = window.localStorage.getItem(DISMISS_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw) as { at?: unknown };
    if (typeof parsed.at !== "number") return false;
    return Date.now() - parsed.at < DISMISS_DAYS * 24 * 60 * 60 * 1000;
  } catch {
    return false;
  }
}

function dismiss() {
  try {
    window.localStorage.setItem(
      DISMISS_KEY,
      JSON.stringify({ at: Date.now() }),
    );
  } catch {
    // Local storage can be unavailable in private modes.
  }
}

export function InstallApp() {
  const progress = useProgress();
  const [deferred, setDeferred] = useState<InstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [standalone] = useState(() =>
    typeof window === "undefined" ? false : isStandalone(),
  );
  const [ios] = useState(() =>
    typeof window === "undefined" ? false : isIos(),
  );
  const [iosSafari] = useState(() =>
    typeof window === "undefined" ? false : isIosSafari(),
  );
  const [hidden, setHidden] = useState(() =>
    typeof window === "undefined" ? true : dismissedRecently(),
  );

  useEffect(() => {
    if (standalone) {
      track("pwa_standalone_launch");
    }

    function onPrompt(event: Event) {
      event.preventDefault();
      setDeferred(event as InstallPromptEvent);
      track("pwa_install_available");
    }

    function onInstalled() {
      setInstalled(true);
      setDeferred(null);
      track("pwa_installed");
    }

    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, [standalone]);

  const show =
    progress.completed.length > 0 &&
    !installed &&
    !standalone &&
    !hidden &&
    (Boolean(deferred) || ios);

  if (!show) return null;

  async function install() {
    if (!deferred) return;
    track("pwa_install_clicked");
    try {
      await deferred.prompt();
      const choice = await deferred.userChoice;
      track("pwa_install_choice", { outcome: choice.outcome });
      if (choice.outcome === "accepted") {
        setDeferred(null);
      }
    } catch {
      setDeferred(null);
    }
  }

  function close() {
    dismiss();
    setHidden(true);
    track("pwa_install_dismissed", { platform: ios ? "ios" : "chromium" });
  }

  return (
    <section className="pixel-panel pixel-panel--lit relative mt-4 overflow-hidden">
      <div className="scene-grid pointer-events-none absolute inset-0 opacity-25" />
      <div className="relative flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="kicker">install the lab</p>
          <h2 className="pxfont mt-2 text-[12px] leading-[1.7] text-ink">
            KEEP BENCH ONE TAP AWAY
          </h2>
          <p className="termfont mt-1 max-w-xl text-[16px] leading-snug text-dim">
            {ios
              ? iosSafari
                ? "Add Bench to your Home Screen from Safari. Progress stays in this browser."
                : "Open Bench in Safari to add it to your Home Screen."
              : "Install Bench as an app. It opens at the campus, without browser chrome."}
          </p>
          {ios && iosSafari ? (
            <p className="termfont mt-2 text-[15px] leading-snug text-amber">
              Tap Share → Add to Home Screen.
            </p>
          ) : null}
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {!ios ? (
            <button type="button" className="pixel-btn" onClick={install}>
              Install Bench
            </button>
          ) : null}
          <button
            type="button"
            className="termfont border-2 border-edge2 px-3 py-2 text-[14px] text-dim hover:border-accent hover:text-ink"
            onClick={close}
          >
            not now
          </button>
        </div>
      </div>
    </section>
  );
}
