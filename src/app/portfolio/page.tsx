"use client";

import Link from "next/link";
import { track } from "@vercel/analytics";
import { useEffect, useMemo, useRef, useSyncExternalStore } from "react";
import { LegalLinks } from "@/components/LegalLinks";
import { ProgressBackup } from "@/components/ProgressBackup";
import { notebookEntriesEarned, type NotebookEntry } from "@/game/notebook";
import { STUDIOS, type Studio } from "@/game/studio";
import { downloadTextFile } from "@/lib/backup";
import {
  decodeStudioProgress,
  studioProgressSnapshot,
  subscribeStudioProgress,
  type StudioProgress,
  type StudioSummary,
} from "@/lib/studio-progress";
import { useProgress } from "@/lib/useProgress";

type FiledStudio = {
  studio: Studio;
  summary: StudioSummary;
};

function markdownFor(
  filed: FiledStudio[],
  artifacts: NotebookEntry[],
): string {
  const lines: string[] = [
    "# Bench portfolio",
    "",
    `Exported ${new Date().toISOString().slice(0, 10)} · local file · no account.`,
    "",
    "## Earned artifacts",
    "",
  ];

  if (artifacts.length === 0) {
    lines.push("- No artifacts earned yet.");
  } else {
    for (const artifact of artifacts) {
      lines.push(`- **${artifact.name}** — ${artifact.note}`);
    }
  }

  lines.push("");

  for (const { studio, summary } of filed) {
    lines.push(
      `## ${studio.title}`,
      "",
      `**Artifact:** ${summary.artifactName} — ${summary.artifactNote}`,
      "",
      "### Brief",
      "",
      summary.brief,
      "",
      "### Tools and MCP trace",
      "",
      "```",
      summary.tools,
      "```",
      "",
      "### Evidence checks",
      "",
    );

    summary.checks.forEach((check, index) => {
      lines.push(`${index + 1}. ${check}`);
    });

    lines.push(
      "",
      "### Budget and bounds",
      "",
      summary.bounds,
      "",
      "### Runbook",
      "",
    );

    for (const step of summary.runbook) {
      lines.push(`- ${step}`);
    }

    lines.push(
      "",
      `Filed ${summary.filedAt.slice(0, 10)} · ${summary.xp} XP (awarded once)`,
      "",
    );
  }

  return `${lines.join("\n")}\n`;
}

function jsonFor(filed: FiledStudio[], artifacts: NotebookEntry[]) {
  return JSON.stringify(
    {
      app: "bench",
      kind: "portfolio",
      version: 1,
      exportedAt: new Date().toISOString(),
      artifacts: artifacts.map((artifact) => ({
        id: artifact.id,
        name: artifact.name,
        note: artifact.note,
        rank: artifact.rankLabel,
      })),
      studios: filed.map(({ studio, summary }) => ({
        studioId: studio.id,
        track: studio.track,
        title: studio.title,
        artifactId: studio.artifact.id,
        artifactName: studio.artifact.name,
        artifactNote: studio.artifact.note,
        brief: summary.brief,
        tools: summary.tools,
        checks: summary.checks,
        bounds: summary.bounds,
        runbook: summary.runbook,
        filedAt: summary.filedAt,
        xp: summary.xp,
      })),
    },
    null,
    2,
  );
}

function exportStamp(): string {
  return new Date().toISOString().slice(0, 10);
}

const SERVER_SNAPSHOT = "__server__";
const getServerSnapshot = () => SERVER_SNAPSHOT;

export default function PortfolioPage() {
  const progress = useProgress();
  const rawStudio = useSyncExternalStore(
    subscribeStudioProgress,
    studioProgressSnapshot,
    getServerSnapshot,
  );
  const loading = rawStudio === SERVER_SNAPSHOT;
  const studioProgress = useMemo<StudioProgress>(
    () => decodeStudioProgress(loading ? null : rawStudio),
    [loading, rawStudio],
  );

  const artifacts = useMemo(
    () => notebookEntriesEarned(progress),
    [progress],
  );

  const filed = useMemo<FiledStudio[]>(() => {
    return STUDIOS.flatMap((studio) => {
      const summary = studioProgress.summaries[studio.track];
      return summary ? [{ studio, summary }] : [];
    });
  }, [studioProgress]);

  const completeStudios = useMemo(
    () => STUDIOS.filter((studio) => progress.completed.includes(studio.id)),
    [progress.completed],
  );

  const missingSummaries = useMemo(
    () =>
      completeStudios.filter(
        (studio) => !studioProgress.summaries[studio.track],
      ),
    [completeStudios, studioProgress],
  );

  const hasFiled = filed.length > 0;
  const trackedView = useRef(false);

  useEffect(() => {
    if (trackedView.current) return;
    trackedView.current = true;
    track("portfolio_view");
  }, []);

  function downloadMarkdown() {
    if (!hasFiled) return;
    track("portfolio_export", { format: "markdown", studios: filed.length });
    downloadTextFile(
      `bench-portfolio-${exportStamp()}.md`,
      markdownFor(filed, artifacts),
      "text/markdown",
    );
  }

  function downloadJson() {
    if (!hasFiled) return;
    track("portfolio_export", { format: "json", studios: filed.length });
    downloadTextFile(
      `bench-portfolio-${exportStamp()}.json`,
      jsonFor(filed, artifacts),
      "application/json",
    );
  }

  return (
    <div className="crt min-h-screen">
      <div className="relative z-10 mx-auto flex min-h-screen max-w-4xl flex-col px-4 py-4 sm:px-6 sm:py-6">
        <header className="flex items-center justify-between gap-4 border-b-2 border-edge/60 pb-3">
          <div className="flex min-w-0 items-baseline gap-3">
            <Link
              href="/campus"
              className="pxfont text-[11px] tracking-[0.14em] text-accent hover:text-ink"
            >
              BENCH
            </Link>
            <span className="termfont truncate text-[15px] text-dim">
              portfolio · filed work
            </span>
          </div>
          <span className="termfont shrink-0 text-[15px] text-dim">
            {progress.xp} xp
          </span>
        </header>

        <main className="flex-1 py-8">
          <p className="kicker">the launchpad · export</p>
          <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
            <h1 className="pxfont text-[20px] leading-[1.55] text-ink sm:text-[25px]">
              THE PORTFOLIO
            </h1>
            <span className="termfont text-[15px] text-dim">
              {filed.length} of {STUDIOS.length} studios filed
            </span>
          </div>
          <p className="termfont mt-3 max-w-2xl text-[19px] leading-[1.35] text-dim">
            A filed studio leaves more than a badge: the brief, the tool trace,
            the evidence checks, the budget, and the runbook. Export the page as
            Markdown or JSON, or keep a local backup of everything.
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={downloadMarkdown}
              disabled={!hasFiled}
              className="pixel-btn w-full sm:w-auto"
            >
              Download Markdown
            </button>
            <button
              type="button"
              onClick={downloadJson}
              disabled={!hasFiled}
              className="pixel-btn pixel-btn--ghost w-full sm:w-auto"
            >
              Download JSON
            </button>
            <span className="termfont self-center text-[13px] text-edge2">
              local export · no public URLs · no PII
            </span>
          </div>

          {loading ? (
            <div className="mt-6 border-2 border-edge bg-black/20 px-4 py-4">
              <p className="termfont text-[17px] text-dim">
                Reading local studio summaries…
              </p>
            </div>
          ) : hasFiled ? (
            <div className="mt-7 flex flex-col gap-4">
              {filed.map(({ studio, summary }) => (
                <section
                  key={studio.id}
                  className="pixel-panel pixel-panel--lit relative overflow-hidden"
                >
                  <div className="scene-grid pointer-events-none absolute inset-0 opacity-25" />
                  <div className="relative flex flex-col gap-4 p-4 sm:p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="kicker">
                          {studio.zone} · {studio.track} path
                        </p>
                        <h2 className="pxfont mt-2 text-[13px] leading-[1.7] text-ink">
                          {studio.title}
                        </h2>
                        <p className="termfont mt-1 break-words text-[16px] leading-snug text-dim">
                          {summary.artifactName} · {summary.artifactNote}
                        </p>
                      </div>
                      <span className="termfont shrink-0 border-2 border-edge2 px-2 py-1 text-[13px] text-accent">
                        filed {summary.filedAt.slice(0, 10)}
                      </span>
                    </div>

                    <div className="hairline" />

                    <div>
                      <p className="pxfont text-[8px] tracking-[0.14em] text-dim">
                        BRIEF
                      </p>
                      <p className="termfont mt-1 text-[18px] leading-snug text-ink">
                        {summary.brief}
                      </p>
                    </div>

                    <div>
                      <p className="pxfont text-[8px] tracking-[0.14em] text-dim">
                        TOOLS / MCP TRACE
                      </p>
                      <pre className="termfont mt-1 whitespace-pre-wrap break-words border-2 border-edge bg-black/20 px-3 py-2 text-[15px] leading-snug text-ink">
                        {summary.tools}
                      </pre>
                    </div>

                    <div>
                      <p className="pxfont text-[8px] tracking-[0.14em] text-dim">
                        EVIDENCE CHECKS
                      </p>
                      <ol className="mt-1 flex flex-col gap-1">
                        {summary.checks.map((check, index) => (
                          <li
                            key={`${studio.id}-check-${index}`}
                            className="termfont text-[16px] leading-snug text-ink"
                          >
                            <span className="text-accent">
                              {String(index + 1).padStart(2, "0")}
                            </span>{" "}
                            · {check}
                          </li>
                        ))}
                      </ol>
                    </div>

                    <div>
                      <p className="pxfont text-[8px] tracking-[0.14em] text-dim">
                        BUDGET AND BOUNDS
                      </p>
                      <p className="termfont mt-1 text-[17px] leading-snug text-ink">
                        {summary.bounds}
                      </p>
                    </div>

                    <div>
                      <p className="pxfont text-[8px] tracking-[0.14em] text-dim">
                        RUNBOOK
                      </p>
                      <ol className="mt-1 flex flex-col gap-1">
                        {summary.runbook.map((step, index) => (
                          <li
                            key={`${studio.id}-runbook-${index}`}
                            className="termfont break-words text-[16px] leading-snug text-dim"
                          >
                            {step}
                          </li>
                        ))}
                      </ol>
                    </div>

                    <div className="flex flex-col gap-2 border-t-2 border-edge/60 pt-3 sm:flex-row sm:items-center sm:justify-between">
                      <span className="termfont text-[14px] text-edge2">
                        {summary.xp} xp awarded once · summary stored locally
                      </span>
                      <Link
                        href={studio.href}
                        className="termfont text-[15px] text-amber underline decoration-amber/40 underline-offset-4 hover:text-ink"
                      >
                        open the studio →
                      </Link>
                    </div>
                  </div>
                </section>
              ))}
            </div>
          ) : completeStudios.length > 0 ? (
            <section className="pixel-panel pixel-panel--lit relative mt-6 overflow-hidden">
              <div className="scene-grid pointer-events-none absolute inset-0 opacity-30" />
              <div className="relative flex flex-col gap-4 p-4 sm:p-6">
                <div>
                  <p className="kicker">portfolio · summary missing</p>
                  <h2 className="pxfont mt-3 text-[14px] leading-[1.7] text-ink">
                    STUDIO FILED · SUMMARY MISSING
                  </h2>
                  <p className="termfont mt-2 max-w-xl text-[18px] leading-[1.35] text-dim">
                    This browser records{" "}
                    {completeStudios
                      .map((studio) => studio.title)
                      .join(", ")}{" "}
                    as complete, but the detailed summary was not saved. Open
                    the studio and file again to capture the brief, trace,
                    checks, bounds, and runbook. Replaying adds no XP.
                  </p>
                </div>

                <div className="flex flex-col gap-2 sm:flex-row">
                  {completeStudios.map((studio) => (
                    <Link
                      key={studio.id}
                      href={studio.href}
                      className="pixel-btn w-full sm:w-auto"
                    >
                      Open the {studio.track} studio
                    </Link>
                  ))}
                  <Link
                    href="/campus"
                    className="pixel-btn pixel-btn--ghost w-full sm:w-auto"
                  >
                    Back to campus
                  </Link>
                </div>
              </div>
            </section>
          ) : (
            <section className="pixel-panel pixel-panel--lit relative mt-6 overflow-hidden">
              <div className="scene-grid pointer-events-none absolute inset-0 opacity-30" />
              <div className="relative flex flex-col gap-4 p-4 sm:p-6">
                <div>
                  <p className="kicker">portfolio · empty</p>
                  <h2 className="pxfont mt-3 text-[14px] leading-[1.7] text-ink">
                    NO STUDIO FILED YET
                  </h2>
                  <p className="termfont mt-2 max-w-xl text-[18px] leading-[1.35] text-dim">
                    File a studio and this page fills with its brief, tool
                    trace, evidence checks, bounds, and runbook. The Operator
                    Studio opens after The Exchange; the Builder Studio opens
                    after The Cockpit.
                  </p>
                </div>

                <div className="flex flex-col gap-2 sm:flex-row">
                  <Link href="/campus" className="pixel-btn">
                    Open the campus
                  </Link>
                  <Link
                    href="/notebook"
                    className="pixel-btn pixel-btn--ghost"
                  >
                    See the notebook
                  </Link>
                </div>

                <div className="hairline" />

                <div>
                  <p className="kicker">what a filed portfolio holds</p>
                  <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {[
                      ["brief", "the user, the job, and the success metric"],
                      [
                        "tools",
                        "the MCP handshake, the tool call, and any shell proof",
                      ],
                      [
                        "checks",
                        "three evidence gates that can fail on a bad run",
                      ],
                      ["bounds", "call ceiling, spend cap, and approval gate"],
                      [
                        "runbook",
                        "the steps another operator can follow",
                      ],
                      ["artifact", "the portfolio name you keep in the notebook"],
                    ].map(([title, body]) => (
                      <div
                        key={title}
                        className="border-2 border-edge bg-black/20 px-3 py-2"
                      >
                        <p className="pxfont text-[8px] tracking-[0.14em] text-accent">
                          {title.toUpperCase()}
                        </p>
                        <p className="termfont mt-1 text-[16px] leading-snug text-dim">
                          {body}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          )}

          {!loading && hasFiled && missingSummaries.length > 0 ? (
            <div className="mt-4 border-2 border-amber/60 bg-amber/5 px-4 py-3">
              <p className="pxfont text-[9px] tracking-[0.14em] text-amber">
                FILED · SUMMARY MISSING
              </p>
              <p className="termfont mt-2 text-[17px] leading-snug text-ink">
                This browser records{" "}
                {missingSummaries.map((studio) => studio.title).join(", ")} as
                complete, but the detailed summary was not saved. Open the
                studio and file again to capture the brief, trace, checks,
                bounds, and runbook. Replaying adds no XP.
              </p>
              <div className="mt-2 flex flex-wrap gap-3">
                {missingSummaries.map((studio) => (
                  <Link
                    key={studio.id}
                    href={studio.href}
                    className="termfont text-[15px] text-amber underline decoration-amber/40 underline-offset-4 hover:text-ink"
                  >
                    open {studio.track} studio →
                  </Link>
                ))}
              </div>
            </div>
          ) : null}

          <section className="mt-8">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="kicker">the notebook</p>
                <h2 className="pxfont mt-2 text-[13px] leading-[1.6] text-ink">
                  EARNED ARTIFACTS
                </h2>
              </div>
              <Link
                href="/notebook"
                className="termfont text-[14px] text-amber underline decoration-amber/40 underline-offset-4 hover:text-ink"
              >
                open the notebook →
              </Link>
            </div>

            {artifacts.length === 0 ? (
              <p className="termfont mt-2 text-[17px] text-dim">
                Empty. Every lesson and every filed studio adds one reusable
                tool.
              </p>
            ) : (
              <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {artifacts.map((artifact) => (
                  <div
                    key={artifact.id}
                    className="min-w-0 border-2 border-edge bg-black/20 px-3 py-2"
                  >
                    <p className="kicker">{artifact.rankLabel}</p>
                    <p className="termfont mt-1 break-words text-[17px] text-ink">
                      {artifact.name}
                    </p>
                    <p className="termfont break-words text-[15px] leading-snug text-dim">
                      {artifact.note}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>

          <div className="mt-8">
            <ProgressBackup />
          </div>
        </main>

        <footer className="mt-6 flex flex-col gap-2 border-t-2 border-edge/60 pt-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-3">
              <Link
                href="/campus"
                className="termfont text-[14px] text-dim underline decoration-edge2 underline-offset-4 hover:text-ink"
              >
                campus
              </Link>
              <Link
                href="/notebook"
                className="termfont text-[14px] text-dim underline decoration-edge2 underline-offset-4 hover:text-ink"
              >
                notebook
              </Link>
              <Link
                href="/drill"
                className="termfont text-[14px] text-dim underline decoration-edge2 underline-offset-4 hover:text-ink"
              >
                daily drill
              </Link>
            </div>
            <span className="termfont text-[14px] text-edge2">
              stored in this browser only
            </span>
          </div>
          <LegalLinks />
        </footer>
      </div>
    </div>
  );
}
