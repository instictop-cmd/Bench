"use client";

import type { ReactNode } from "react";
import { PipSprite, type PipState } from "./PipSprite";

export type { PipState } from "./PipSprite";

const CELEBRATION_PIXELS = [1, 2, 3, 4, 5, 6, 7, 8] as const;

export function PipStatus({
  state,
  label,
  compact = false,
  className = "",
}: {
  state: PipState;
  label: string;
  compact?: boolean;
  className?: string;
}) {
  return (
    <div
      className={[
        "pip-status",
        compact ? "pip-status--compact" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      data-pip-state={state}
      aria-live="polite"
      aria-atomic="true"
    >
      <span
        className={`pip-status__sprite ${compact ? "h-5 w-5" : "h-6 w-6"}`}
        aria-hidden="true"
      >
        <PipSprite state={state} />
      </span>
      <span className="pip-status__label termfont">{label}</span>
    </div>
  );
}

export function LogReveal({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={["log-reveal", className].filter(Boolean).join(" ")}>
      {children}
    </div>
  );
}

export function Stamp({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span className={["stamp", className].filter(Boolean).join(" ")}>
      {children}
    </span>
  );
}

export function Celebration({ show }: { show: boolean }) {
  if (!show) return null;

  return (
    <div className="pixel-celebration" aria-hidden="true">
      {CELEBRATION_PIXELS.map((pixel) => (
        <span
          key={pixel}
          className={`pixel-celebration__pixel pixel-celebration__pixel--${pixel}`}
        />
      ))}
    </div>
  );
}
