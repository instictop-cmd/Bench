"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { track } from "@vercel/analytics";

export type InstallEnvironment =
  | "ios-safari"
  | "ios-chrome"
  | "ios-other"
  | "android-chrome"
  | "desktop-chromium"
  | "in-app"
  | "other";

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
};

type NavigatorWithStandalone = Navigator & { standalone?: boolean };
type BenchWindow = Window & {
  __benchInstallPrompt?: InstallPromptEvent | null;
  __benchInstalled?: boolean;
};

const DISMISS_KEY = "bench.install.v1";
const DISMISS_DAYS = 30;

function isStandalone() {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as NavigatorWithStandalone).standalone === true
  );
}

export function detectInstallEnvironment(): InstallEnvironment {
  const ua = navigator.userAgent;

  if (
    /FBAN|FBAV|Instagram|Line\/|Twitter|LinkedIn|WhatsApp|MicroMessenger|Pinterest|Snapchat|TikTok|musical_ly|GSA\/|\bwv\b/i.test(
      ua,
    )
  ) {
    return "in-app";
  }

  const ios =
    /iPad|iPhone|iPod/.test(ua) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

  if (ios) {
    if (/CriOS/i.test(ua)) return "ios-chrome";
    if (/FxiOS|EdgiOS|OPiOS/i.test(ua)) return "ios-other";
    return "ios-safari";
  }

  if (
    /Android/i.test(ua) &&
    /Chrome/i.test(ua) &&
    !/EdgA|OPR|SamsungBrowser/i.test(ua)
  ) {
    return "android-chrome";
  }

  if (/Chrome|Edg/i.test(ua) && !/Mobile/i.test(ua)) {
    return "desktop-chromium";
  }

  return "other";
}

function readDismissed() {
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

type PwaInstallContextValue = {
  environment: InstallEnvironment;
  promptEvent: InstallPromptEvent | null;
  installed: boolean;
  standalone: boolean;
  dismissed: boolean;
  install: () => Promise<"accepted" | "dismissed" | "unavailable">;
  dismiss: () => void;
};

const PwaInstallContext = createContext<PwaInstallContextValue | null>(null);

export function PwaInstallProvider({ children }: { children: ReactNode }) {
  const [promptEvent, setPromptEvent] = useState<InstallPromptEvent | null>(
    () => {
      if (typeof window === "undefined") return null;
      return (window as BenchWindow).__benchInstallPrompt ?? null;
    },
  );
  const [installed, setInstalled] = useState(() => {
    if (typeof window === "undefined") return false;
    return Boolean((window as BenchWindow).__benchInstalled);
  });
  const [standalone] = useState(() => {
    if (typeof window === "undefined") return false;
    return isStandalone();
  });
  const [dismissed, setDismissed] = useState(() => {
    if (typeof window === "undefined") return true;
    return readDismissed();
  });
  const [environment] = useState<InstallEnvironment>(() => {
    if (typeof window === "undefined") return "other";
    return detectInstallEnvironment();
  });

  useEffect(() => {
    function onReady() {
      setPromptEvent((window as BenchWindow).__benchInstallPrompt ?? null);
    }
    function onInstalled() {
      setInstalled(true);
    }

    window.addEventListener("bench:install-ready", onReady);
    window.addEventListener("bench:installed", onInstalled);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("bench:install-ready", onReady);
      window.removeEventListener("bench:installed", onInstalled);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const install = useCallback(async () => {
    if (!promptEvent) {
      track("pwa_install_unavailable", { environment });
      return "unavailable" as const;
    }

    track("pwa_install_clicked", { environment });
    try {
      await promptEvent.prompt();
      const choice = await promptEvent.userChoice;
      track("pwa_install_choice", {
        environment,
        outcome: choice.outcome,
      });
      if (choice.outcome === "accepted") {
        setPromptEvent(null);
      }
      return choice.outcome;
    } catch {
      track("pwa_install_error", { environment });
      return "unavailable" as const;
    }
  }, [environment, promptEvent]);

  const dismiss = useCallback(() => {
    try {
      window.localStorage.setItem(
        DISMISS_KEY,
        JSON.stringify({ at: Date.now() }),
      );
    } catch {
      // Private modes can reject storage.
    }
    setDismissed(true);
    track("pwa_install_dismissed", { environment });
  }, [environment]);

  const value = useMemo(
    () => ({
      environment,
      promptEvent,
      installed,
      standalone,
      dismissed,
      install,
      dismiss,
    }),
    [dismissed, dismiss, environment, install, installed, promptEvent, standalone],
  );

  return (
    <PwaInstallContext.Provider value={value}>
      {children}
    </PwaInstallContext.Provider>
  );
}

export function usePwaInstall() {
  const value = useContext(PwaInstallContext);
  if (!value) {
    throw new Error("usePwaInstall must be used inside PwaInstallProvider");
  }
  return value;
}

export const PWA_BOOTSTRAP_SCRIPT = `
(function () {
  window.__benchInstallPrompt = null;
  window.__benchInstalled = false;
  window.addEventListener("beforeinstallprompt", function (event) {
    event.preventDefault();
    window.__benchInstallPrompt = event;
    window.dispatchEvent(new Event("bench:install-ready"));
  });
  window.addEventListener("appinstalled", function () {
    window.__benchInstalled = true;
    window.dispatchEvent(new Event("bench:installed"));
  });
})();
`;
