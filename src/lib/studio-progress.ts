import type { StudioTrack } from "../game/studio";

export type StudioSummary = {
  studioId: string;
  track: StudioTrack;
  title: string;
  artifactId: string;
  artifactName: string;
  artifactNote: string;
  brief: string;
  tools: string;
  checks: string[];
  bounds: string;
  runbook: string[];
  filedAt: string;
  xp: number;
};

export type StudioProgress = {
  version: 1;
  summaries: Partial<Record<StudioTrack, StudioSummary>>;
};

export const STUDIO_PROGRESS_KEY = "bench.studio.v1";
export const STUDIO_PROGRESS_EVENT = "bench:studio-progress";

const TRACKS: StudioTrack[] = [
  "operator",
  "builder",
  "rag",
  "research",
  "docs",
  "agents",
];
const STUDIO_IDS: Record<StudioTrack, string> = {
  operator: "studio-operator",
  builder: "studio-builder",
  rag: "studio-rag",
  research: "studio-research",
  docs: "studio-docs",
  agents: "studio-agents",
};
const MAX_TEXT = 4_000;
const MAX_ITEMS = 40;

export function emptyStudioProgress(): StudioProgress {
  return { version: 1, summaries: {} };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function cleanText(value: unknown, max = MAX_TEXT): string | null {
  if (typeof value !== "string") return null;
  const text = value.trim();
  if (text.length === 0 || text.length > max) return null;
  return text;
}

function cleanList(value: unknown, maxItems = MAX_ITEMS): string[] | null {
  if (!Array.isArray(value) || value.length > maxItems) return null;

  const list: string[] = [];
  for (const item of value) {
    const text = cleanText(item, 500);
    if (!text) return null;
    list.push(text);
  }
  return list;
}

export function validateStudioSummary(value: unknown): StudioSummary | null {
  if (!isRecord(value)) return null;

  const track = value.track;
  if (track !== "operator" && track !== "builder") return null;

  const studioId = cleanText(value.studioId, 120);
  const title = cleanText(value.title, 200);
  const artifactId = cleanText(value.artifactId, 120);
  const artifactName = cleanText(value.artifactName, 200);
  const artifactNote = cleanText(value.artifactNote, 500);
  const brief = cleanText(value.brief);
  const tools = cleanText(value.tools);
  const bounds = cleanText(value.bounds);
  const filedAt = cleanText(value.filedAt, 60);
  const checks = cleanList(value.checks);
  const runbook =
    value.runbook === undefined ? [] : cleanList(value.runbook);
  const xp = value.xp;

  if (
    !studioId ||
    !title ||
    !artifactId ||
    !artifactName ||
    !artifactNote ||
    !brief ||
    !tools ||
    !bounds ||
    !filedAt ||
    studioId !== STUDIO_IDS[track] ||
    !checks ||
    checks.length === 0 ||
    !runbook ||
    typeof xp !== "number" ||
    !Number.isFinite(xp) ||
    xp < 0 ||
    xp > 100_000 ||
    Number.isNaN(Date.parse(filedAt))
  ) {
    return null;
  }

  return {
    studioId,
    track,
    title,
    artifactId,
    artifactName,
    artifactNote,
    brief,
    tools,
    checks,
    bounds,
    runbook,
    filedAt,
    xp,
  };
}

export function validateStudioProgress(value: unknown): StudioProgress | null {
  if (!isRecord(value) || value.version !== 1) return null;
  if (!isRecord(value.summaries)) return null;

  const summaries: StudioProgress["summaries"] = {};

  for (const track of TRACKS) {
    const candidate = value.summaries[track];
    if (candidate === undefined) continue;

    const summary = validateStudioSummary(candidate);
    if (!summary || summary.track !== track) return null;
    summaries[track] = summary;
  }

  for (const key of Object.keys(value.summaries)) {
    if (!(TRACKS as string[]).includes(key)) return null;
  }

  return { version: 1, summaries };
}

export function decodeStudioProgress(raw: string | null): StudioProgress {
  if (!raw) return emptyStudioProgress();

  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!isRecord(parsed) || parsed.version !== 1) {
      return emptyStudioProgress();
    }

    const summaries = isRecord(parsed.summaries) ? parsed.summaries : {};
    const progress = emptyStudioProgress();

    for (const track of TRACKS) {
      const summary = validateStudioSummary(summaries[track]);
      if (summary && summary.track === track) {
        progress.summaries[track] = summary;
      }
    }

    return progress;
  } catch {
    return emptyStudioProgress();
  }
}

export function readStudioProgress(): StudioProgress {
  if (typeof window === "undefined") return emptyStudioProgress();
  return decodeStudioProgress(
    window.localStorage.getItem(STUDIO_PROGRESS_KEY),
  );
}

export function writeStudioProgress(progress: StudioProgress): boolean {
  if (typeof window === "undefined") return false;

  const validated = validateStudioProgress(progress);
  if (!validated) return false;

  window.localStorage.setItem(
    STUDIO_PROGRESS_KEY,
    JSON.stringify(validated),
  );
  window.dispatchEvent(new Event(STUDIO_PROGRESS_EVENT));
  return true;
}

export function saveStudioSummary(summary: StudioSummary): boolean {
  if (typeof window === "undefined") return false;

  const validated = validateStudioSummary(summary);
  if (!validated) return false;

  const progress = readStudioProgress();
  progress.summaries[validated.track] = validated;
  return writeStudioProgress(progress);
}

export function studioSummaryFor(
  progress: StudioProgress,
  track: StudioTrack,
): StudioSummary | undefined {
  return progress.summaries[track];
}

export function studioProgressSnapshot(): string {
  if (typeof window === "undefined") return "";
  return window.localStorage.getItem(STUDIO_PROGRESS_KEY) ?? "";
}

export function subscribeStudioProgress(onChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};

  window.addEventListener(STUDIO_PROGRESS_EVENT, onChange);
  window.addEventListener("storage", onChange);

  return () => {
    window.removeEventListener(STUDIO_PROGRESS_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}
