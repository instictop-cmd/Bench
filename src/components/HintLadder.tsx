"use client";

import { useState } from "react";
import { track } from "@vercel/analytics";
import { hintsFor } from "@/game/hints";

export function HintLadder({ lessonId }: { lessonId: string }) {
  const [level, setLevel] = useState(0);
  const hints = hintsFor(lessonId);

  return (
    <div className="border-2 border-edge bg-black/20 px-3 py-2.5">
      <div className="flex items-center justify-between gap-3">
        <span className="pxfont text-[8px] tracking-[0.14em] text-dim">
          HINT LADDER
        </span>
        {level > 0 ? (
          <span className="termfont text-[13px] text-edge2">{level} / 3</span>
        ) : null}
      </div>
      {level > 0 ? (
        <p className="termfont mt-2 text-[16px] leading-snug text-amber">
          {hints[level - 1]}
        </p>
      ) : (
        <p className="termfont mt-1 text-[15px] leading-snug text-dim">
          The first nudge points at the evidence, not the answer.
        </p>
      )}
      <div className="mt-2 flex items-center justify-between gap-3">
        <button
          type="button"
          className="termfont text-[15px] text-amber underline decoration-amber/40 underline-offset-4 hover:text-ink"
          onClick={() => {
            const next = Math.min(3, level + 1);
            track("hint_reveal", { lesson: lessonId, level: next });
            setLevel(next);
          }}
          disabled={level >= 3}
        >
          {level === 0 ? "Need a hint?" : level < 3 ? "Next hint" : "No more hints"}
        </button>
        {level > 0 ? (
          <button
            type="button"
            className="termfont text-[14px] text-dim underline decoration-edge2 underline-offset-4 hover:text-ink"
            onClick={() => {
              track("hint_hide", { lesson: lessonId });
              setLevel(0);
            }}
          >
            hide
          </button>
        ) : null}
      </div>
    </div>
  );
}
