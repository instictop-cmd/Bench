"use client";

import { useRef, useState } from "react";
import { track } from "@vercel/analytics";
import {
  applyBackup,
  downloadBackup,
  parseBackup,
  summarizeBackup,
  type BackupSummary,
  type BenchBackup,
} from "@/lib/backup";

type PendingImport = {
  backup: BenchBackup;
  summary: BackupSummary;
  fileName: string;
};

export function ProgressBackup() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<PendingImport | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  function handleExport() {
    const backup = downloadBackup();
    const summary = summarizeBackup(backup);
    track("backup_export", {
      xp: summary.xp,
      artifacts: summary.artifacts,
      studios: summary.studios,
    });
    setPending(null);
    setError("");
    setNotice(
      `Backup downloaded · ${summary.xp} xp · ${summary.artifacts} artifacts · ${summary.studios} studio summaries.`,
    );
  }

  async function handleFile(file: File | null) {
    setError("");
    setNotice("");
    setPending(null);

    if (!file) return;

    let text: string;
    try {
      text = await file.text();
    } catch {
      setError("That file could not be read. Nothing was changed.");
      if (inputRef.current) inputRef.current.value = "";
      return;
    }

    const result = parseBackup(text);
    if (!result.ok) {
      setError(result.error);
      if (inputRef.current) inputRef.current.value = "";
      return;
    }

    setPending({
      backup: result.backup,
      summary: summarizeBackup(result.backup),
      fileName: file.name,
    });
  }

  function handleConfirm() {
    if (!pending) return;

    const result = applyBackup(pending.backup);
    track("backup_import", {
      xp: pending.summary.xp,
      artifacts: pending.summary.artifacts,
      studios: pending.summary.studios,
    });
    if (!result.ok) {
      setError(result.error);
      setPending(null);
      if (inputRef.current) inputRef.current.value = "";
      return;
    }

    setNotice(
      `Imported ${result.replaced.join(" · ")}. This browser now holds the backup data.`,
    );
    setPending(null);
    if (inputRef.current) inputRef.current.value = "";
  }

  function handleCancel() {
    setPending(null);
    setError("");
    if (inputRef.current) inputRef.current.value = "";
  }

  return (
    <section className="pixel-panel relative overflow-hidden">
      <div className="scene-grid pointer-events-none absolute inset-0 opacity-25" />
      <div className="relative flex flex-col gap-4 p-4 sm:p-5">
        <div>
          <p className="kicker">local backup</p>
          <h2 className="pxfont mt-2 text-[13px] leading-[1.6] text-ink">
            MOVE YOUR PROGRESS
          </h2>
          <p className="termfont mt-2 text-[17px] leading-snug text-dim">
            Download one versioned JSON file with progress, studio summaries,
            the daily drill, and settings. Import it on another browser or keep
            it as a local copy. No account, no server, no PII.
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={handleExport}
            className="pixel-btn w-full sm:w-auto"
          >
            Download backup
          </button>
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="pixel-btn pixel-btn--ghost w-full sm:w-auto"
          >
            Choose backup file
          </button>
          <input
            ref={inputRef}
            type="file"
            accept="application/json,.json"
            aria-label="Choose a Bench backup file"
            className="sr-only"
            onChange={(event) => {
              void handleFile(event.target.files?.[0] ?? null);
            }}
          />
          <span className="termfont text-[13px] text-edge2">
            bench.backup.v1 · JSON only
          </span>
        </div>

        {error ? (
          <div className="border-2 border-red/60 bg-red/5 px-3 py-2.5">
            <p className="pxfont text-[8px] tracking-[0.14em] text-red">
              IMPORT REJECTED
            </p>
            <p className="termfont mt-1 text-[16px] leading-snug text-ink">
              {error}
            </p>
          </div>
        ) : null}

        {pending ? (
          <div className="border-2 border-amber/60 bg-amber/5 px-3 py-3">
            <p className="pxfont text-[8px] tracking-[0.14em] text-amber">
              CONFIRM REPLACE
            </p>
            <p className="termfont mt-2 break-words text-[17px] leading-snug text-ink">
              {pending.fileName}
            </p>
            <dl className="mt-3 grid grid-cols-2 gap-2">
              <div>
                <dt className="termfont text-[13px] uppercase tracking-[0.08em] text-dim">
                  exported
                </dt>
                <dd className="termfont text-[16px] text-ink">
                  {pending.summary.exportedAt}
                </dd>
              </div>
              <div>
                <dt className="termfont text-[13px] uppercase tracking-[0.08em] text-dim">
                  xp
                </dt>
                <dd className="termfont text-[16px] text-ink">
                  {pending.summary.xp}
                </dd>
              </div>
              <div>
                <dt className="termfont text-[13px] uppercase tracking-[0.08em] text-dim">
                  completed
                </dt>
                <dd className="termfont text-[16px] text-ink">
                  {pending.summary.completed}
                </dd>
              </div>
              <div>
                <dt className="termfont text-[13px] uppercase tracking-[0.08em] text-dim">
                  artifacts
                </dt>
                <dd className="termfont text-[16px] text-ink">
                  {pending.summary.artifacts}
                </dd>
              </div>
              <div>
                <dt className="termfont text-[13px] uppercase tracking-[0.08em] text-dim">
                  studios
                </dt>
                <dd className="termfont text-[16px] text-ink">
                  {pending.summary.studios}
                </dd>
              </div>
              <div>
                <dt className="termfont text-[13px] uppercase tracking-[0.08em] text-dim">
                  drill
                </dt>
                <dd className="termfont text-[16px] text-ink">
                  {pending.summary.drill}
                </dd>
              </div>
              <div>
                <dt className="termfont text-[13px] uppercase tracking-[0.08em] text-dim">
                  settings
                </dt>
                <dd className="termfont text-[16px] text-ink">
                  {pending.summary.settings}
                </dd>
              </div>
            </dl>
            <p className="termfont mt-3 text-[16px] leading-snug text-ink">
              This replaces progress, studio summaries, the drill session, and
              settings in this browser when the file includes them. Download a
              backup first if you might want the current data back.
            </p>
            <div className="mt-3 flex flex-col gap-2 sm:flex-row">
              <button
                type="button"
                onClick={handleConfirm}
                className="pixel-btn w-full sm:w-auto"
              >
                Replace local data
              </button>
              <button
                type="button"
                onClick={handleCancel}
                className="pixel-btn pixel-btn--ghost w-full sm:w-auto"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : null}

        {notice ? (
          <div className="border-2 border-edge2 bg-accent/5 px-3 py-2.5">
            <p className="pxfont text-[8px] tracking-[0.14em] text-accent">
              BACKUP
            </p>
            <p className="termfont mt-1 text-[16px] leading-snug text-ink">
              {notice}
            </p>
          </div>
        ) : null}
      </div>
    </section>
  );
}
