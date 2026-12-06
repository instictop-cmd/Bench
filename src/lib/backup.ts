"use client";

import {
  isValidProgress,
  readProgress,
  replaceProgress,
  type Progress,
} from "./progress";
import {
  readStudioProgress,
  validateStudioProgress,
  writeStudioProgress,
  type StudioProgress,
} from "./studio-progress";
import {
  normalizeDrillSession,
  readStoredDrillSession,
  saveDrillSession,
  type DrillSession,
} from "../game/drills";

export type BackupSettings = {
  mode: "guided" | "field";
};

export type BenchBackup = {
  app: "bench";
  version: 1;
  exportedAt: string;
  progress: Progress;
  studio: StudioProgress;
  drill: DrillSession | null;
  settings: BackupSettings | null;
};

export type BackupSummary = {
  exportedAt: string;
  xp: number;
  completed: number;
  artifacts: number;
  studios: number;
  drill: string;
  settings: string;
};

export type ParseBackupResult =
  | { ok: true; backup: BenchBackup }
  | { ok: false; error: string };

export type ApplyBackupResult =
  | { ok: true; replaced: string[] }
  | { ok: false; error: string };

const SETTINGS_KEY = "bench.settings.v1";
const SETTINGS_EVENT = "bench:settings";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function validateSettings(value: unknown): BackupSettings | null {
  if (!isRecord(value)) return null;
  if (value.mode !== "guided" && value.mode !== "field") return null;
  return { mode: value.mode };
}

function readSettings(): BackupSettings | null {
  if (typeof window === "undefined") return null;

  const raw = window.localStorage.getItem(SETTINGS_KEY);
  if (!raw) return null;

  try {
    return validateSettings(JSON.parse(raw) as unknown);
  } catch {
    return null;
  }
}

function writeSettings(settings: BackupSettings) {
  if (typeof window === "undefined") return;

  window.localStorage.setItem(
    SETTINGS_KEY,
    JSON.stringify({ mode: settings.mode }),
  );
  window.dispatchEvent(new Event(SETTINGS_EVENT));
}

export function validateBackup(value: unknown): BenchBackup | null {
  if (!isRecord(value)) return null;
  if (value.app !== "bench" || value.version !== 1) return null;
  if (
    typeof value.exportedAt !== "string" ||
    Number.isNaN(Date.parse(value.exportedAt))
  ) {
    return null;
  }
  if (!isValidProgress(value.progress)) return null;

  const studio = validateStudioProgress(value.studio);
  if (!studio) return null;

  let drill: DrillSession | null = null;
  if (value.drill !== null && value.drill !== undefined) {
    drill = normalizeDrillSession(value.drill);
    if (!drill) return null;
  }

  let settings: BackupSettings | null = null;
  if (value.settings !== null && value.settings !== undefined) {
    settings = validateSettings(value.settings);
    if (!settings) return null;
  }

  return {
    app: "bench",
    version: 1,
    exportedAt: value.exportedAt,
    progress: value.progress,
    studio,
    drill,
    settings,
  };
}

export function createBackup(): BenchBackup {
  return {
    app: "bench",
    version: 1,
    exportedAt: new Date().toISOString(),
    progress: readProgress(),
    studio: readStudioProgress(),
    drill: readStoredDrillSession(),
    settings: readSettings(),
  };
}

export function parseBackup(raw: string): ParseBackupResult {
  let parsed: unknown;

  try {
    parsed = JSON.parse(raw) as unknown;
  } catch {
    return {
      ok: false,
      error: "That file is not valid JSON. Nothing was changed.",
    };
  }

  const backup = validateBackup(parsed);
  if (!backup) {
    return {
      ok: false,
      error:
        "That file is not a valid Bench backup (app: bench, version: 1). Nothing was changed.",
    };
  }

  return { ok: true, backup };
}

export function applyBackup(backup: BenchBackup): ApplyBackupResult {
  const validated = validateBackup(backup);
  if (!validated) {
    return {
      ok: false,
      error: "The backup failed validation. Nothing was changed.",
    };
  }

  const previousProgress = readProgress();
  const previousStudio = readStudioProgress();

  if (!replaceProgress(validated.progress)) {
    return {
      ok: false,
      error: "The progress block was rejected. Nothing was changed.",
    };
  }

  if (!writeStudioProgress(validated.studio)) {
    replaceProgress(previousProgress);
    return {
      ok: false,
      error: "The studio summaries were rejected. Previous progress was restored.",
    };
  }

  if (validated.drill && !saveDrillSession(validated.drill)) {
    replaceProgress(previousProgress);
    writeStudioProgress(previousStudio);
    return {
      ok: false,
      error:
        "The drill block was rejected. Previous progress and studio data were restored.",
    };
  }

  if (validated.settings) {
    writeSettings(validated.settings);
  }

  const replaced = [
    "progress",
    "studio summaries",
    validated.drill ? "drill session" : "",
    validated.settings ? "settings" : "",
  ].filter(Boolean);

  return { ok: true, replaced };
}

export function summarizeBackup(backup: BenchBackup): BackupSummary {
  const studios = Object.values(backup.studio.summaries).filter(
    (summary) => Boolean(summary),
  ).length;

  return {
    exportedAt: backup.exportedAt.slice(0, 10),
    xp: backup.progress.xp,
    completed: backup.progress.completed.length,
    artifacts: backup.progress.artifacts.length,
    studios,
    drill: backup.drill
      ? `${backup.drill.day} · ${backup.drill.cardIds.length} cards · ${backup.drill.correct} correct`
      : "not included",
    settings: backup.settings ? backup.settings.mode : "not included",
  };
}

export function backupFileName(): string {
  return `bench-backup-${new Date().toISOString().slice(0, 10)}.json`;
}

export function downloadTextFile(
  filename: string,
  text: string,
  mime = "application/json",
) {
  if (typeof window === "undefined") return;

  const blob = new Blob([text], { type: `${mime};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.rel = "noopener";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}

export function downloadBackup(): BenchBackup {
  const backup = createBackup();
  downloadTextFile(
    backupFileName(),
    JSON.stringify(backup, null, 2),
    "application/json",
  );
  return backup;
}
