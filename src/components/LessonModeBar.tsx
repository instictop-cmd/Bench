"use client";

import { track } from "@vercel/analytics";
import { useProgress } from "@/lib/useProgress";
import {
  fieldUnlocked,
  setMode,
  useLessonMode,
} from "@/lib/lesson-mode";
import type { RankId } from "@/game/types";

export function LessonModeBar({ rank }: { rank: RankId }) {
  const progress = useProgress();
  const mode = useLessonMode();
  const unlocked = fieldUnlocked(rank, progress.completed);

  if (!unlocked) {
    return (
      <p className="termfont text-[13px] text-edge2">
        guided mode · field mode unlocks after the boss
      </p>
    );
  }

  return (
    <div className="flex items-center justify-between gap-3 border-2 border-edge bg-black/20 px-3 py-2">
      <div>
        <p className="pxfont text-[8px] tracking-[0.14em] text-dim">MODE</p>
        <p className="termfont text-[15px] text-ink">
          {mode === "field"
            ? "field · hints and prefill off"
            : "guided · hints on"}
        </p>
      </div>
      <button
        type="button"
        className="termfont border-2 border-edge2 px-2.5 py-1.5 text-[14px] text-amber hover:border-accent hover:text-ink"
        onClick={() => {
          const next = mode === "field" ? "guided" : "field";
          track("mode_toggle", { rank, mode: next });
          setMode(next);
        }}
      >
        {mode === "field" ? "guided" : "field"}
      </button>
    </div>
  );
}
