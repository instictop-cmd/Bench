"use client";

import { useSyncExternalStore } from "react";
import { rankComplete } from "@/game/course";
import type { RankId } from "@/game/types";

export type LessonMode = "guided" | "field";

const KEY = "bench.settings.v1";
export const SETTINGS_EVENT = "bench:settings";

type Settings = { mode: LessonMode };

function decode(raw: string | null): Settings {
  if (!raw) return { mode: "guided" };
  try {
    const parsed = JSON.parse(raw) as Partial<Settings>;
    return { mode: parsed.mode === "field" ? "field" : "guided" };
  } catch {
    return { mode: "guided" };
  }
}

export function readMode(): LessonMode {
  if (typeof window === "undefined") return "guided";
  return decode(window.localStorage.getItem(KEY)).mode;
}

export function setMode(mode: LessonMode) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(KEY, JSON.stringify({ mode }));
  window.dispatchEvent(new Event(SETTINGS_EVENT));
}

export function settingsSnapshot(): string {
  if (typeof window === "undefined") return "";
  return window.localStorage.getItem(KEY) ?? "";
}

export function subscribeSettings(onChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(SETTINGS_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(SETTINGS_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

const getServerSnapshot = () => "";

export function useLessonMode() {
  const raw = useSyncExternalStore(
    subscribeSettings,
    settingsSnapshot,
    getServerSnapshot,
  );
  return decode(raw).mode;
}

export function fieldUnlocked(rank: RankId, completed: string[]): boolean {
  return rankComplete(rank, completed);
}
