"use client";

import Link from "next/link";
import { useState } from "react";
import { track } from "@vercel/analytics";
import { LegalLinks } from "./LegalLinks";
import { PipStatus } from "./Motion";
import { usePwaInstall, type InstallEnvironment } from "./PwaInstallProvider";

function stepsFor(environment: InstallEnvironment): string[] {
  if (environment === "ios-safari" || environment === "ios-chrome") {
    return [
      "Tap the Share button in the browser bar.",
      "Scroll the share sheet and tap Add to Home Screen.",
      "On iOS 26, keep Open as Web App turned on.",
      "Tap Add, then open Bench from your Home Screen.",
    ];
  }

  if (environment === "ios-other") {
    return [
      "Open this page in Safari or Chrome on your iPhone or iPad.",
      "Tap the Share button in the browser bar.",
      "Tap Add to Home Screen, then Add.",
    ];
  }

  if (environment === "android-chrome") {
    return [
      "Open Bench in Chrome.",
      "Tap the three-dot menu.",
      "Tap Install app or Add to Home screen.",
      "Confirm Add, then launch Bench from your home screen.",
    ];
  }

  if (environment === "desktop-chromium") {
    return [
      "Open Bench in Chrome or Edge.",
      "Use the install icon in the address bar, or open the browser menu.",
      "Choose Install Bench / Install this site as an app.",
      "Launch it from your dock, launcher or Start menu.",
    ];
  }

  if (environment === "in-app") {
    return [
      "Tap the menu of this in-app browser.",
      "Choose Open in browser / Open in Chrome / Open in Safari.",
      "On the browser page, use the install action for your platform.",
    ];
  }

  return [
    "Open Bench in Chrome, Edge or Safari.",
    "Use the browser’s install action or Add to Home Screen.",
    "If the option is missing, update the browser and try again.",
  ];
}

export function InstallPage() {
  const {
    environment,
    promptEvent,
    installed,
    standalone,
    install,
  } = usePwaInstall();
  const [copied, setCopied] = useState(false);
  const alreadyInstalled = installed || standalone;
  const steps = stepsFor(environment);

  async function copyLink() {
    const url = `${window.location.origin}/campus`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      track("install_copy_link", { environment });
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="crt min-h-screen">
      <div className="relative z-10 mx-auto flex min-h-screen max-w-3xl flex-col px-4 py-4 sm:px-6 sm:py-6">
        <header className="flex items-center justify-between gap-4 border-b-2 border-edge/60 pb-3">
          <div className="flex items-baseline gap-3">
            <Link
              href="/campus"
              className="pxfont text-[11px] tracking-[0.14em] text-accent hover:text-ink"
            >
              BENCH
            </Link>
            <span className="termfont text-[15px] text-dim">install the app</span>
          </div>
          <PipStatus
            compact
            state={alreadyInstalled ? "success" : "listening"}
            label={alreadyInstalled ? "installed" : "ready to install"}
          />
        </header>

        <main className="flex flex-1 flex-col justify-center py-8">
          <p className="kicker">the lab, one tap away</p>
          <h1 className="pxfont mt-4 text-[20px] leading-[1.5] text-ink sm:text-[26px]">
            INSTALL BENCH
          </h1>
          <p className="termfont mt-3 max-w-xl text-[19px] leading-[1.35] text-dim">
            Installable-only: the app opens at the campus, uses your local
            progress, and needs a connection for AI and MCP. There is no offline
            cache.
          </p>

          {alreadyInstalled ? (
            <div className="mt-5 border-2 border-accent bg-accent/10 px-4 py-4">
              <p className="pxfont text-[9px] tracking-[0.16em] text-accent">
                ALREADY INSTALLED
              </p>
              <p className="termfont mt-2 text-[18px] text-ink">
                Bench is running from your home screen or app launcher.
              </p>
              <Link href="/campus" className="pixel-btn mt-3">
                Back to campus →
              </Link>
            </div>
          ) : (
            <>
              {promptEvent ? (
                <button
                  type="button"
                  className="pixel-btn mt-5 w-full sm:w-auto"
                  onClick={() => void install()}
                >
                  Install Bench
                </button>
              ) : null}

              <ol className="mt-5 flex flex-col gap-2">
                {steps.map((step, index) => (
                  <li
                    key={step}
                    className="flex items-start gap-3 border-2 border-edge bg-black/20 px-3 py-3"
                  >
                    <span className="grid h-6 w-6 shrink-0 place-items-center border-2 border-edge2 pxfont text-[8px] text-accent">
                      {index + 1}
                    </span>
                    <span className="termfont text-[17px] leading-snug text-ink">
                      {step}
                    </span>
                  </li>
                ))}
              </ol>
            </>
          )}

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button
              type="button"
              className="pixel-btn pixel-btn--ghost"
              onClick={() => void copyLink()}
            >
              {copied ? "link copied" : "copy the campus link"}
            </button>
            <Link
              href="/campus"
              className="termfont text-[15px] text-dim underline decoration-edge2 underline-offset-4 hover:text-ink"
            >
              back to campus
            </Link>
          </div>

          <p className="termfont mt-4 text-[14px] leading-snug text-edge2">
            Install status is local to this browser. Chrome on iPhone also uses
            the Share menu; Safari is the most reliable path.
          </p>
        </main>

        <footer className="flex flex-col gap-2 border-t-2 border-edge/60 pt-3">
          <div className="flex items-center justify-between gap-4">
            <span className="termfont text-[14px] text-edge2">
              no account · progress stays in this browser
            </span>
            <Link
              href="/"
              className="termfont text-[14px] text-dim underline decoration-edge2 underline-offset-4 hover:text-ink"
            >
              home
            </Link>
          </div>
          <LegalLinks />
        </footer>
      </div>
    </div>
  );
}
