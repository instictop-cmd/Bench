"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { usePwaInstall, type InstallEnvironment } from "./PwaInstallProvider";

function guidance(environment: InstallEnvironment, hasPrompt: boolean) {
  if (hasPrompt) {
    return "Install Bench as an app. It opens at the campus, without browser chrome.";
  }

  if (environment === "ios-safari" || environment === "ios-chrome") {
    return "Tap Share, then Add to Home Screen. On iOS 26, keep Open as Web App on.";
  }

  if (environment === "ios-other") {
    return "Open this page in Safari or Chrome, then use Share → Add to Home Screen.";
  }

  if (environment === "android-chrome") {
    return "Chrome menu → Install app or Add to Home screen. The address bar may also show an install icon.";
  }

  if (environment === "desktop-chromium") {
    return "Use the install icon in the address bar, or browser menu → Install Bench.";
  }

  if (environment === "in-app") {
    return "This is an in-app browser. Open Bench in Chrome or Safari to install it.";
  }

  return "Open Bench in Chrome or Safari, then use the browser’s install or Add to Home Screen action.";
}

export function InstallApp() {
  const {
    environment,
    promptEvent,
    installed,
    standalone,
    dismissed,
    install,
    dismiss,
  } = usePwaInstall();
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  if (!mounted || installed || standalone || dismissed) return null;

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
            {guidance(environment, Boolean(promptEvent))}
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {promptEvent ? (
            <button type="button" className="pixel-btn" onClick={() => void install()}>
              Install Bench
            </button>
          ) : null}
          <Link
            href="/install"
            className="termfont border-2 border-edge2 px-3 py-2 text-[14px] text-amber hover:border-accent hover:text-ink"
          >
            how to install →
          </Link>
          <button
            type="button"
            className="termfont border-2 border-edge2 px-3 py-2 text-[14px] text-dim hover:border-accent hover:text-ink"
            onClick={dismiss}
          >
            not now
          </button>
        </div>
      </div>
    </section>
  );
}
