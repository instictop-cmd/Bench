"use client";

import Link from "next/link";
import { track } from "@vercel/analytics";
import { useEffect, useMemo, useRef, useSyncExternalStore } from "react";
import { LegalLinks } from "@/components/LegalLinks";
import {
  availableDrillCards,
  clearDrillPick,
  createDrillSession,
  dayKey,
  decodeDrillSession,
  drillAnsweredCount,
  drillCardById,
  drillCorrectCount,
  drillCardsForRank,
  drillSnapshot,
  readStoredDrillSession,
  saveDrillSession,
  setDrillPick,
  subscribeDrillProgress,
  unlockedDrillRanks,
  type DrillCard,
  type DrillSession,
} from "@/game/drills";
import { RANKS, rankById } from "@/game/types";
import { readProgress } from "@/lib/progress";
import { useProgress } from "@/lib/useProgress";

const SERVER_SNAPSHOT = "__server__";
const getServerSnapshot = () => SERVER_SNAPSHOT;

export default function DrillPage() {
  const progress = useProgress();
  const raw = useSyncExternalStore(
    subscribeDrillProgress,
    drillSnapshot,
    getServerSnapshot,
  );
  const session = useMemo<DrillSession | null>(
    () => decodeDrillSession(raw),
    [raw],
  );
  const sessionDay = session?.day;
  const trackedDay = useRef<string | null>(null);

  useEffect(() => {
    const completed = readProgress().completed;
    const stored = readStoredDrillSession();
    const available = new Set(
      availableDrillCards(completed).map((card) => card.id),
    );
    const valid =
      stored &&
      stored.day === dayKey() &&
      stored.cardIds.length > 0 &&
      stored.cardIds.every((cardId) => available.has(cardId));

    if (!valid) {
      saveDrillSession(createDrillSession(completed));
    }
  }, [progress.completed]);

  useEffect(() => {
    if (!session || !sessionDay || trackedDay.current === sessionDay) return;
    trackedDay.current = sessionDay;
    track("drill_start", {
      day: sessionDay,
      cards: session.cardIds.length,
    });
  }, [session, sessionDay]);

  useEffect(() => {
    const checkDay = () => {
      if (document.visibilityState !== "visible") return;
      const stored = readStoredDrillSession();
      if (!stored || stored.day !== dayKey()) {
        saveDrillSession(createDrillSession(readProgress().completed));
      }
    };

    window.addEventListener("focus", checkDay);
    document.addEventListener("visibilitychange", checkDay);

    return () => {
      window.removeEventListener("focus", checkDay);
      document.removeEventListener("visibilitychange", checkDay);
    };
  }, []);

  const cards = useMemo<DrillCard[]>(() => {
    if (!session) return [];
    return session.cardIds
      .map((cardId) => drillCardById(cardId))
      .filter((card): card is DrillCard => Boolean(card));
  }, [session]);

  const unlockedRanks = unlockedDrillRanks(progress.completed);
  const answered = session ? drillAnsweredCount(session) : 0;
  const correct = session ? drillCorrectCount(session) : 0;
  const complete = cards.length > 0 && answered === cards.length;
  const today = session?.day ?? "loading";

  function choose(cardId: string, optionId: string) {
    if (!session || session.picks[cardId]) return;
    const card = drillCardById(cardId);
    const correct = Boolean(
      card?.options.some(
        (option) => option.id === optionId && option.correct,
      ),
    );
    track("drill_answer", { card: cardId, correct });
    saveDrillSession(setDrillPick(session, cardId, optionId));
  }

  function retry(cardId: string) {
    if (!session) return;
    saveDrillSession(clearDrillPick(session, cardId));
  }

  function retryMissed() {
    if (!session) return;

    let next = session;
    for (const cardId of session.cardIds) {
      const card = drillCardById(cardId);
      const pick = session.picks[cardId];
      if (!card || !pick) continue;
      const passed = card.options.some(
        (option) => option.id === pick && option.correct,
      );
      if (!passed) next = clearDrillPick(next, cardId);
    }

    saveDrillSession(next);
  }

  function startFresh() {
    saveDrillSession(createDrillSession(readProgress().completed));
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
              daily drill · review only
            </span>
          </div>
          <span className="termfont shrink-0 border-2 border-amber/50 bg-amber/5 px-2 py-1 text-[13px] uppercase tracking-[0.08em] text-amber">
            no xp
          </span>
        </header>

        <main className="flex-1 py-8">
          <p className="kicker">today · {today}</p>
          <h1 className="pxfont mt-3 text-[20px] leading-[1.55] text-ink sm:text-[25px]">
            THE DAILY DRILL
          </h1>
          <p className="termfont mt-3 max-w-2xl text-[19px] leading-[1.35] text-dim">
            Three questions drawn from the ranks you have opened. Check your
            recall, read the explanation, and retry the ones you miss. Nothing
            here adds XP.
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="border-2 border-amber/60 bg-amber/5 px-2.5 py-1.5 termfont text-[14px] uppercase tracking-[0.1em] text-amber">
              no xp · review only
            </span>
            <span className="termfont text-[14px] text-dim">
              unlocked:{" "}
              {unlockedRanks
                .map((rankId) => rankById(rankId)?.name ?? rankId)
                .join(" · ") || "operator"}
            </span>
          </div>

          {!session ? (
            <div className="mt-6 border-2 border-edge bg-black/20 px-4 py-4">
              <p className="termfont text-[17px] text-dim">
                Loading today&apos;s cards from this browser…
              </p>
            </div>
          ) : cards.length === 0 ? (
            <section className="pixel-panel pixel-panel--lit relative mt-6 overflow-hidden">
              <div className="scene-grid pointer-events-none absolute inset-0 opacity-30" />
              <div className="relative flex flex-col gap-4 p-4 sm:p-6">
                <div>
                  <p className="kicker">drill · empty</p>
                  <h2 className="pxfont mt-3 text-[14px] leading-[1.7] text-ink">
                    NO CARDS UNLOCKED
                  </h2>
                  <p className="termfont mt-2 text-[18px] leading-snug text-dim">
                    The drill draws from ranks you have opened. Start in the
                    library and the first two cards appear.
                  </p>
                </div>
                <Link href="/campus" className="pixel-btn w-full sm:w-auto">
                  Open the campus
                </Link>
              </div>
            </section>
          ) : (
            <>
              <div className="mt-6 grid grid-cols-3 gap-2">
                <div className="border-2 border-edge bg-black/20 px-3 py-2">
                  <p className="kicker">cards</p>
                  <p className="termfont mt-1 text-[22px] text-ink">
                    {cards.length}
                  </p>
                </div>
                <div className="border-2 border-edge bg-black/20 px-3 py-2">
                  <p className="kicker">answered</p>
                  <p className="termfont mt-1 text-[22px] text-ink">
                    {answered} / {cards.length}
                  </p>
                </div>
                <div className="border-2 border-edge bg-black/20 px-3 py-2">
                  <p className="kicker">correct</p>
                  <p className="termfont mt-1 text-[22px] text-accent">
                    {correct} / {cards.length}
                  </p>
                </div>
              </div>

              {cards.length < 3 ? (
                <p className="termfont mt-3 border-2 border-edge/70 bg-black/10 px-3 py-2 text-[15px] leading-snug text-dim">
                  Only {cards.length} card{cards.length === 1 ? "" : "s"}{" "}
                  unlocked today. Each rank trial opens two more.{" "}
                  {RANKS.length > unlockedRanks.length
                    ? `Next: finish the current rank to reach ${RANKS.find(
                        (rank) => !unlockedRanks.includes(rank.id),
                      )?.zone ?? "the next rank"}.`
                    : ""}
                </p>
              ) : null}

              {complete ? (
                <div className="mt-4 border-2 border-edge2 bg-accent/10 px-4 py-4">
                  <p className="pxfont text-[9px] tracking-[0.16em] text-accent">
                    SESSION COMPLETE
                  </p>
                  <p className="termfont mt-2 text-[19px] leading-snug text-ink">
                    {correct} / {cards.length} correct. No XP was awarded; the
                    score is only a review signal.
                  </p>
                  <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                    <button
                      type="button"
                      onClick={retryMissed}
                      disabled={correct === cards.length}
                      className="pixel-btn pixel-btn--ghost w-full sm:w-auto"
                    >
                      Retry the missed cards
                    </button>
                    <button
                      type="button"
                      onClick={startFresh}
                      className="pixel-btn pixel-btn--ghost w-full sm:w-auto"
                    >
                      Restart today
                    </button>
                    <Link
                      href="/notebook"
                      className="pixel-btn w-full sm:w-auto"
                    >
                      Open the notebook
                    </Link>
                  </div>
                  <p className="termfont mt-2 text-[14px] text-edge2">
                    Restarting clears today&apos;s picks but not your progress.
                  </p>
                </div>
              ) : null}

              <div className="mt-6 flex flex-col gap-4">
                {cards.map((card, index) => {
                  const pick = session.picks[card.id];
                  const picked = card.options.find(
                    (option) => option.id === pick,
                  );
                  const passed = picked?.correct === true;
                  const rank = rankById(card.rank);

                  return (
                    <section
                      key={card.id}
                      className={`pixel-panel relative overflow-hidden ${
                        pick && passed ? "pixel-panel--lit" : ""
                      }`}
                    >
                      <div className="scene-grid pointer-events-none absolute inset-0 opacity-25" />
                      <div className="relative flex flex-col gap-4 p-4 sm:p-5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="kicker">
                            {rank?.name ?? card.rank} · card{" "}
                            {String(index + 1).padStart(2, "0")} /{" "}
                            {String(cards.length).padStart(2, "0")}
                          </p>
                          <span className="termfont text-[13px] text-edge2">
                            {card.id}
                          </span>
                        </div>

                        <div>
                          <h2 className="pxfont text-[12px] leading-[1.7] text-ink">
                            {card.title}
                          </h2>
                          <p className="termfont mt-3 text-[19px] leading-snug text-ink">
                            {card.question}
                          </p>
                        </div>

                        <div className="flex flex-col gap-2">
                          {card.options.map((option) => {
                            const chosen = pick === option.id;
                            const reveal = Boolean(pick) && option.correct;
                            const dimmed =
                              Boolean(pick) && !option.correct && !chosen;

                            return (
                              <button
                                key={option.id}
                                type="button"
                                aria-pressed={chosen}
                                aria-disabled={Boolean(pick)}
                                onClick={() => choose(card.id, option.id)}
                                className={`chip ${
                                  chosen ? "chip--active" : ""
                                } ${
                                  reveal
                                    ? "border-accent text-accent"
                                    : ""
                                } ${
                                  chosen && pick && !passed
                                    ? "border-red/70 text-red"
                                    : ""
                                } ${dimmed ? "opacity-50" : ""}`}
                              >
                                <span className="block text-[17px] leading-snug">
                                  {option.label}
                                </span>
                              </button>
                            );
                          })}
                        </div>

                        {pick ? (
                          <div
                            className={`border-2 px-3 py-3 ${
                              passed
                                ? "border-edge2 bg-accent/5"
                                : "border-red/60 bg-red/5"
                            }`}
                          >
                            <p
                              className={`pxfont text-[8px] tracking-[0.14em] ${
                                passed ? "text-accent" : "text-red"
                              }`}
                            >
                              {passed ? "CORRECT" : "NOT YET"}
                            </p>
                            <p className="termfont mt-2 text-[17px] leading-snug text-ink">
                              {card.explanation}
                            </p>
                            <div className="mt-3 flex flex-wrap items-center gap-3">
                              <button
                                type="button"
                                onClick={() => retry(card.id)}
                                className="termfont border-2 border-edge2 px-2.5 py-1.5 text-[14px] text-amber hover:border-accent hover:text-ink"
                              >
                                {passed ? "review this card again" : "retry this card"}
                              </button>
                              {card.lessonHref ? (
                                <Link
                                  href={card.lessonHref}
                                  className="termfont text-[14px] text-dim underline decoration-edge2 underline-offset-4 hover:text-ink"
                                >
                                  review the lesson →
                                </Link>
                              ) : null}
                            </div>
                          </div>
                        ) : null}

                        <div className="flex items-center justify-between border-t-2 border-edge/60 pt-3">
                          <span className="termfont text-[14px] text-edge2">
                            {rank?.zone ?? "the campus"}
                          </span>
                          <span className="termfont text-[14px] text-edge2">
                            {pick
                              ? passed
                                ? "correct · review"
                                : "review · retry"
                              : "pick one"}
                          </span>
                        </div>
                      </div>
                    </section>
                  );
                })}
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={startFresh}
                  className="termfont border-2 border-edge px-2.5 py-1.5 text-[14px] text-dim hover:border-edge2 hover:text-ink"
                >
                  reset today&apos;s answers
                </button>
                <span className="termfont text-[14px] text-edge2">
                  {drillCardsForRank("operator").length} cards per rank · new
                  set each day
                </span>
              </div>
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
                href="/notebook"
                className="termfont text-[14px] text-dim underline decoration-edge2 underline-offset-4 hover:text-ink"
              >
                notebook
              </Link>
              <Link
                href="/portfolio"
                className="termfont text-[14px] text-dim underline decoration-edge2 underline-offset-4 hover:text-ink"
              >
                portfolio
              </Link>
            </div>
            <span className="termfont text-[14px] text-edge2">
              no xp · review only
            </span>
          </div>
          <LegalLinks />
        </footer>
      </div>
    </div>
  );
}
