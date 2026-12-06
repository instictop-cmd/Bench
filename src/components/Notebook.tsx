"use client";

import Link from "next/link";
import { track } from "@vercel/analytics";
import { useEffect, useMemo, useState } from "react";
import { LegalLinks } from "./LegalLinks";
import {
  NOTEBOOK_CATALOG,
  NOTEBOOK_TOTAL,
  notebookEntriesEarned,
  type NotebookEntry,
} from "@/game/notebook";
import { RANKS, rankById, type RankId } from "@/game/types";
import { useProgress } from "@/lib/useProgress";

type Filter = "all" | RankId | "studio";

type Group = {
  key: string;
  label: string;
  zone: string;
  entries: NotebookEntry[];
};

const SOURCE_LABEL: Record<NotebookEntry["source"], string> = {
  lesson: "lesson",
  boss: "boss trial",
  studio: "studio",
  applied: "applied task",
};

const STUDIO_TOTAL = NOTEBOOK_CATALOG.filter(
  (entry) => entry.rank === null,
).length;

function filterLabel(filter: Filter): string {
  if (filter === "all") return "all ranks";
  if (filter === "studio") return "studio";
  return rankById(filter)?.name ?? filter;
}

export function Notebook() {
  const progress = useProgress();
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<NotebookEntry | null>(null);

  const earned = useMemo(
    () => notebookEntriesEarned(progress),
    [progress],
  );

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    for (const entry of earned) {
      const key = entry.rank ?? "studio";
      map.set(key, (map.get(key) ?? 0) + 1);
    }
    return map;
  }, [earned]);

  const groups = useMemo<Group[]>(() => {
    const needle = query.trim().toLowerCase();
    const visible = earned.filter((entry) => {
      if (!needle) return true;
      return [entry.name, entry.note, entry.zone, entry.rankLabel]
        .join(" ")
        .toLowerCase()
        .includes(needle);
    });

    if (filter === "studio") {
      const entries = visible.filter((entry) => entry.rank === null);
      return entries.length > 0
        ? [
            {
              key: "studio",
              label: "Studio",
              zone: "The Launchpad",
              entries,
            },
          ]
        : [];
    }

    if (filter !== "all") {
      const rank = rankById(filter);
      const entries = visible.filter((entry) => entry.rank === filter);
      return entries.length > 0 && rank
        ? [{ key: rank.id, label: rank.name, zone: rank.zone, entries }]
        : [];
    }

    const result: Group[] = [];
    for (const rank of RANKS) {
      const entries = visible.filter((entry) => entry.rank === rank.id);
      if (entries.length > 0) {
        result.push({
          key: rank.id,
          label: rank.name,
          zone: rank.zone,
          entries,
        });
      }
    }

    const studioEntries = visible.filter((entry) => entry.rank === null);
    if (studioEntries.length > 0) {
      result.push({
        key: "studio",
        label: "Studio",
        zone: "The Launchpad",
        entries: studioEntries,
      });
    }

    return result;
  }, [earned, filter, query]);

  useEffect(() => {
    track("notebook_open", { earned: earned.length });
  }, [earned.length]);

  useEffect(() => {
    if (!selected) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelected(null);
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [selected]);

  const correctOption = selected?.drill.options.find(
    (option) => option.correct,
  );

  return (
    <div className="crt min-h-screen">
      <div className="relative z-10 mx-auto flex min-h-screen max-w-5xl flex-col px-4 py-4 sm:px-6 sm:py-6">
        <header className="flex items-center justify-between gap-4 border-b-2 border-edge/60 pb-3">
          <div className="flex min-w-0 items-baseline gap-3">
            <Link
              href="/campus"
              className="pxfont text-[11px] tracking-[0.14em] text-accent hover:text-ink"
            >
              BENCH
            </Link>
            <span className="termfont truncate text-[15px] text-dim">
              notebook · what you keep
            </span>
          </div>
          <span className="termfont shrink-0 text-[15px] text-dim">
            {progress.xp} xp
          </span>
        </header>

        <main className="flex-1 py-8">
          <p className="kicker">your artifacts</p>
          <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
            <h1 className="pxfont text-[20px] leading-[1.55] text-ink sm:text-[25px]">
              THE NOTEBOOK
            </h1>
            <span className="termfont text-[15px] text-dim">
              {earned.length} of {NOTEBOOK_TOTAL} earned
            </span>
          </div>
          <p className="termfont mt-3 max-w-2xl text-[19px] leading-[1.35] text-dim">
            Every lesson, trial, and filed studio leaves one reusable tool.
            Open an entry for its rule, a worked example, and a drill prompt.
          </p>

          {earned.length === 0 ? (
            <section className="pixel-panel pixel-panel--lit relative mt-6 overflow-hidden">
              <div className="scene-grid pointer-events-none absolute inset-0 opacity-30" />
              <div className="relative flex flex-col gap-4 p-4 sm:p-6">
                <div>
                  <p className="kicker">notebook · empty</p>
                  <h2 className="pxfont mt-3 text-[14px] leading-[1.7] text-ink">
                    NO ARTIFACTS YET
                  </h2>
                  <p className="termfont mt-2 max-w-xl text-[18px] leading-[1.35] text-dim">
                    The notebook fills one lesson at a time. Start with the
                    library: a prompt, an audience, and one constraint already
                    earn the first tool.
                  </p>
                </div>

                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <Link href="/campus" className="pixel-btn">
                    Open the campus
                  </Link>
                  <Link
                    href="/play"
                    className="pixel-btn pixel-btn--ghost"
                  >
                    Start the prologue
                  </Link>
                </div>

                <div className="hairline" />

                <div>
                  <p className="kicker">what the notebook holds</p>
                  <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
                    {RANKS.map((rank) => {
                      const total = NOTEBOOK_CATALOG.filter(
                        (entry) => entry.rank === rank.id,
                      ).length;
                      return (
                        <div
                          key={rank.id}
                          className="border-2 border-edge bg-black/20 px-3 py-2"
                        >
                          <p className="kicker">{rank.zone}</p>
                          <p className="termfont mt-1 text-[17px] text-ink">
                            {rank.name}
                          </p>
                          <p className="termfont text-[14px] text-dim">
                            {total} artifact{total === 1 ? "" : "s"}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                  <p className="termfont mt-3 text-[15px] text-dim">
                    Plus {STUDIO_TOTAL} studio portfolios on the launchpad. No
                    account, no sync: everything stays in this browser.
                  </p>
                </div>
              </div>
            </section>
          ) : (
            <>
              <div className="mt-6 flex flex-col gap-3">
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    aria-pressed={filter === "all"}
                    className={`termfont min-h-10 border-2 px-2.5 py-1.5 text-[14px] leading-none ${
                      filter === "all"
                        ? "border-accent bg-accent/10 text-ink"
                        : "border-edge text-dim hover:border-edge2 hover:text-ink"
                    }`}
                    onClick={() => setFilter("all")}
                  >
                    all ranks · {earned.length}
                  </button>
                  {RANKS.map((rank) => (
                    <button
                      key={rank.id}
                      type="button"
                      aria-pressed={filter === rank.id}
                      className={`termfont min-h-10 border-2 px-2.5 py-1.5 text-[14px] leading-none ${
                        filter === rank.id
                          ? "border-accent bg-accent/10 text-ink"
                          : "border-edge text-dim hover:border-edge2 hover:text-ink"
                      }`}
                      onClick={() => setFilter(rank.id)}
                    >
                      {rank.name.toLowerCase()} · {counts.get(rank.id) ?? 0}
                    </button>
                  ))}
                  <button
                    type="button"
                    aria-pressed={filter === "studio"}
                    className={`termfont min-h-10 border-2 px-2.5 py-1.5 text-[14px] leading-none ${
                      filter === "studio"
                        ? "border-accent bg-accent/10 text-ink"
                        : "border-edge text-dim hover:border-edge2 hover:text-ink"
                    }`}
                    onClick={() => setFilter("studio")}
                  >
                    studio · {counts.get("studio") ?? 0}
                  </button>
                </div>

                <label className="flex max-w-md flex-col gap-1">
                  <span className="kicker">search the notebook</span>
                  <input
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="name, rule, or zone"
                    className="termfont w-full border-2 border-edge bg-black/20 px-3 py-2 text-[17px] text-ink outline-none placeholder:text-dim/60 focus-visible:border-accent"
                  />
                </label>
              </div>

              {groups.length === 0 ? (
                <div className="mt-6 border-2 border-edge bg-black/20 px-4 py-4">
                  <p className="pxfont text-[9px] tracking-[0.16em] text-amber">
                    NO MATCHES
                  </p>
                  <p className="termfont mt-2 text-[17px] text-dim">
                    {query.trim()
                      ? "No earned artifact matches that search."
                      : `No ${filterLabel(filter)} artifacts earned yet. Keep going on the campus to fill this row.`}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-3">
                    <Link
                      href="/campus"
                      className="termfont text-[15px] text-amber underline decoration-amber/40 underline-offset-4 hover:text-ink"
                    >
                      back to campus →
                    </Link>
                    {filter !== "all" || query ? (
                      <button
                        type="button"
                        className="termfont text-[15px] text-dim underline decoration-edge2 underline-offset-4 hover:text-ink"
                        onClick={() => {
                          setFilter("all");
                          setQuery("");
                        }}
                      >
                        clear filters
                      </button>
                    ) : null}
                  </div>
                </div>
              ) : (
                <div className="mt-7 flex flex-col gap-7">
                  {groups.map((group) => (
                    <section key={group.key}>
                      <div className="flex flex-wrap items-end justify-between gap-2">
                        <div>
                          <p className="kicker">{group.zone}</p>
                          <h2 className="pxfont mt-2 text-[13px] leading-[1.6] text-ink">
                            {group.label.toUpperCase()}
                          </h2>
                        </div>
                        <span className="termfont text-[14px] text-dim">
                          {group.entries.length} earned
                        </span>
                      </div>
                      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                        {group.entries.map((entry) => (
                          <button
                            key={entry.id}
                            type="button"
                            onClick={() => {
                              track("notebook_entry_open", {
                                artifact: entry.id,
                                rank: entry.rank ?? "studio",
                              });
                              setSelected(entry);
                            }}
                            className="min-w-0 border-2 border-edge bg-black/20 px-3 py-3 text-left transition-colors hover:border-edge2 hover:bg-accent/5"
                          >
                            <span className="kicker block">
                              {entry.rankLabel} · {SOURCE_LABEL[entry.source]}
                            </span>
                            <span className="pxfont mt-2 block break-words text-[11px] leading-[1.7] text-ink">
                              {entry.name}
                            </span>
                            <span className="termfont mt-2 block break-words text-[16px] leading-snug text-dim">
                              {entry.note}
                            </span>
                            <span className="termfont mt-3 block text-[14px] text-amber">
                              open entry →
                            </span>
                          </button>
                        ))}
                      </div>
                    </section>
                  ))}
                </div>
              )}
            </>
          )}
        </main>

        <footer className="flex flex-col gap-2 border-t-2 border-edge/60 pt-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-3">
              <Link
                href="/campus"
                className="termfont text-[14px] text-dim underline decoration-edge2 underline-offset-4 hover:text-ink"
              >
                campus
              </Link>
              <Link
                href="/drill"
                className="termfont text-[14px] text-dim underline decoration-edge2 underline-offset-4 hover:text-ink"
              >
                daily drill
              </Link>
              <Link
                href="/portfolio"
                className="termfont text-[14px] text-dim underline decoration-edge2 underline-offset-4 hover:text-ink"
              >
                portfolio
              </Link>
            </div>
            <span className="termfont text-[14px] text-edge2">
              stored in this browser only
            </span>
          </div>
          <LegalLinks />
        </footer>
      </div>

      {selected ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-3 sm:items-center sm:p-6">
          <button
            type="button"
            tabIndex={-1}
            aria-label="Close notebook entry"
            className="absolute inset-0 cursor-default"
            onClick={() => setSelected(null)}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="notebook-detail-title"
            className="pixel-panel pixel-panel--lit relative z-10 max-h-[86vh] w-full max-w-xl overflow-y-auto"
          >
            <div className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b-2 border-edge/70 bg-panel px-4 py-3">
              <div className="min-w-0">
                <p className="kicker">
                  {selected.rankLabel} · {selected.zone}
                </p>
                <h2
                  id="notebook-detail-title"
                  className="pxfont mt-2 break-words text-[12px] leading-[1.7] text-ink"
                >
                  {selected.name}
                </h2>
              </div>
              <button
                type="button"
                autoFocus
                onClick={() => setSelected(null)}
                className="termfont shrink-0 border-2 border-edge2 px-2 py-1 text-[14px] text-dim hover:border-accent hover:text-ink"
              >
                close
              </button>
            </div>

            <div className="flex flex-col gap-4 px-4 py-4">
              <div>
                <p className="kicker">the rule</p>
                <p className="termfont mt-1 text-[18px] leading-snug text-ink">
                  {selected.note}
                </p>
              </div>

              <div className="hairline" />

              <div>
                <p className="kicker">worked example</p>
                <p className="termfont mt-1 text-[17px] leading-snug text-dim">
                  {selected.example}
                </p>
              </div>

              <div className="border-2 border-edge2 bg-black/25 px-3 py-3">
                <p className="pxfont text-[8px] tracking-[0.14em] text-accent">
                  DRILL PROMPT · {selected.drill.title.toUpperCase()}
                </p>
                <p className="termfont mt-2 text-[17px] leading-snug text-ink">
                  {selected.drill.question}
                </p>
                <details className="mt-3 border-2 border-edge bg-black/20 px-3 py-2">
                  <summary className="cursor-pointer termfont text-[15px] text-amber">
                    reveal the answer
                  </summary>
                  <p className="termfont mt-2 text-[16px] leading-snug text-accent">
                    {correctOption?.label ?? "Answer not recorded."}
                  </p>
                  <p className="termfont mt-1 text-[15px] leading-snug text-dim">
                    {selected.drill.explanation}
                  </p>
                </details>
                <Link
                  href="/drill"
                  className="termfont mt-3 inline-block text-[15px] text-amber underline decoration-amber/40 underline-offset-4 hover:text-ink"
                >
                  open the daily drill →
                </Link>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row">
                {selected.href ? (
                  <Link
                    href={selected.href}
                    className="pixel-btn w-full"
                  >
                    Open the {SOURCE_LABEL[selected.source]} →
                  </Link>
                ) : null}
                <Link
                  href="/campus"
                  className="pixel-btn pixel-btn--ghost w-full"
                >
                  Back to campus
                </Link>
              </div>

              <p className="termfont text-[14px] leading-snug text-edge2">
                Review only. Replaying a lesson does not add XP; the artifact
                stays earned.
              </p>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
