"use client";

import Link from "next/link";
import { useState } from "react";
import { track } from "@vercel/analytics";
import { Celebration, PipStatus } from "./Motion";
import { InstallApp } from "./InstallApp";
import { ProgressBackup } from "./ProgressBackup";
import { LegalLinks } from "./LegalLinks";
import { ShareButton } from "./ShareButton";
import { Signup } from "./Signup";
import { useProgress } from "@/lib/useProgress";
import {
  allCourseItems,
  allAppliedItems,
  allStudioItems,
  appliedComplete,
  appliedForRank,
  appliedUnlocked,
  completedArtifacts,
  courseDone,
  courseForRank,
  courseTotals,
  nextCourseItem,
  rankBoss,
  rankComplete,
  rankUnlocked,
  studioComplete,
  studioUnlocked,
  unlockReason,
} from "@/game/course";
import { getNextAction } from "@/lib/next-action";
import {
  LEVELS,
  MODULES,
  lessonsForModule,
} from "@/game/curriculum";
import { RANKS } from "@/game/types";

export function Campus() {
  const progress = useProgress();
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const nextAction = getNextAction(progress.completed);
  const artifacts = completedArtifacts(progress.completed);
  const totals = courseTotals();
  const completedItems = allCourseItems().filter((item) =>
    progress.completed.includes(item.id),
  ).length;
  const bossesDone = RANKS.filter((rank) => {
    const boss = rankBoss(rank.id);
    return boss ? progress.completed.includes(boss.id) : false;
  }).length;
  const studiosDone = allStudioItems().filter((item) =>
    progress.completed.includes(item.id),
  ).length;
  const appliedDone = allAppliedItems().filter((item) =>
    progress.completed.includes(item.id),
  ).length;
  const allDone = courseDone(progress.completed);
  const coreDone = RANKS.slice(0, 2).every((rank) =>
    rankComplete(rank.id, progress.completed),
  );
  const openRank = RANKS.map((rank) => ({
    rank,
    unlocked: rankUnlocked(rank.id, progress.completed),
    complete: rankComplete(rank.id, progress.completed),
  })).find((entry) => entry.unlocked && !entry.complete);

  return (
    <div className="crt min-h-screen">
      <div className="relative z-10 mx-auto flex min-h-screen max-w-5xl flex-col px-4 py-4 sm:px-6 sm:py-6">
        <header className="flex items-center justify-between gap-4 border-b-2 border-edge/60 pb-3">
          <div className="flex items-baseline gap-3">
            <Link
              href="/"
              className="pxfont text-[11px] tracking-[0.14em] text-accent hover:text-ink"
            >
              BENCH
            </Link>
            <span className="termfont text-[15px] text-dim">the campus</span>
          </div>
          <div className="flex items-center gap-2">
            <PipStatus
              compact
              state={allDone ? "celebrating" : "success"}
              label={allDone ? "course complete" : "campus online"}
            />
            <span className="termfont text-[15px] text-dim">
              {progress.xp} xp
            </span>
          </div>
        </header>

        <main className="flex-1 py-8">
          <p className="kicker">your lab</p>
          <h1 className="pxfont mt-4 text-[22px] leading-[1.5] text-ink sm:text-[28px]">
            THE CAMPUS
          </h1>
          <p className="termfont mt-3 max-w-2xl text-[20px] leading-[1.35] text-dim">
            Six core ranks, then the Builder Wing. Connect tools, call APIs,
            operate a terminal, and ship a real project.
          </p>

          <div className="mt-4 max-w-xs">
            <ShareButton
              label="Share the lab"
              text={`I'm at ${progress.xp} XP on Bench — a pixel lab for learning AI.`}
            />
          </div>

          <div className="standalone-sticky sticky bottom-3 z-20 mt-4 flex flex-col gap-2 border-2 border-accent bg-[#06110c]/95 px-3 py-3 shadow-[0_0_24px_rgba(125,255,179,0.12)] sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="pxfont text-[8px] tracking-[0.16em] text-accent">
                UP NEXT
              </p>
              <p className="termfont mt-1 text-[17px] leading-tight text-ink">
                {nextAction.title}
              </p>
            </div>
            <Link
              href={nextAction.href}
              className="pixel-btn shrink-0"
              onClick={() =>
                track("next_action_click", {
                  kind: nextAction.kind,
                  title: nextAction.title,
                })
              }
            >
              {nextAction.label} →
            </Link>
          </div>

          <InstallApp />

          {allDone ? (
            <div className="relative mt-4 overflow-hidden border-2 border-accent bg-accent/10 px-4 py-3">
              <Celebration show={allDone} />
              <p className="pxfont text-[9px] tracking-[0.16em] text-accent">
                COURSE COMPLETE
              </p>
              <p className="termfont mt-2 text-[19px] text-ink">
                {RANKS.length} ranks, {totals.lessons} lessons,{" "}
                {totals.bosses} trials, both studios. You can build, measure,
                and ship.
              </p>
              <Link
                href="/play"
                className="termfont mt-1 inline-block text-[16px] text-amber underline decoration-amber/40 underline-offset-4 hover:text-ink"
              >
                Replay the prologue →
              </Link>
            </div>
          ) : coreDone ? (
            <div className="mt-4 border-2 border-accent bg-accent/10 px-4 py-3">
              <p className="pxfont text-[9px] tracking-[0.16em] text-accent">
                CORE COURSE COMPLETE
              </p>
              <p className="termfont mt-2 text-[19px] text-ink">
                Two ranks down. {RANKS.length - 2} rooms to go.
              </p>
              {openRank ? (
                <Link
                  href={
                    nextCourseItem(openRank.rank.id, progress.completed)
                      ?.href ?? "/campus"
                  }
                  className="termfont mt-1 inline-block text-[16px] text-amber underline decoration-amber/40 underline-offset-4 hover:text-ink"
                >
                  Enter {openRank.rank.zone} →
                </Link>
              ) : null}
            </div>
          ) : null}

          {progress.completed.length === 0 ? (
            <div className="mt-6 flex flex-wrap items-center gap-3 border-2 border-edge2 bg-accent/10 px-4 py-3">
              <span className="termfont text-[17px] text-ink">
                New here? Start in the basement.
              </span>
              <Link href="/play" className="pixel-btn">
                The prologue
              </Link>
            </div>
          ) : null}

          <div className="mt-8 grid gap-4 lg:grid-cols-2">
            {RANKS.map((rank) => {
              const items = courseForRank(rank.id);
              const done = items.filter((item) =>
                progress.completed.includes(item.id),
              ).length;
              const next = nextCourseItem(rank.id, progress.completed);
              const boss = rankBoss(rank.id);
              const bossDone = boss
                ? progress.completed.includes(boss.id)
                : false;
              const bossUnlocked = items.length > 0 && done === items.length;
              const unlocked = rankUnlocked(rank.id, progress.completed);
              const complete = rankComplete(rank.id, progress.completed);
              const reason = unlockReason(rank.id);
              const applied = appliedForRank(rank.id);
              const appliedDone = appliedComplete(rank.id, progress.completed);
              const appliedIsUnlocked = appliedUnlocked(rank.id, progress.completed);

              return (
                <section
                  key={rank.id}
                  className={`pixel-panel relative overflow-hidden ${
                    unlocked ? "pixel-panel--lit" : "opacity-60"
                  }`}
                >
                  <div className="scene-grid pointer-events-none absolute inset-0 opacity-30" />
                  <div className="relative flex flex-col gap-4 p-4 sm:p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="kicker">{rank.zone}</p>
                        <h2 className="pxfont mt-2 text-[15px] leading-[1.6] text-ink">
                          {rank.name}
                        </h2>
                        <p className="termfont mt-1 text-[16px] text-dim">
                          {rank.blurb}
                        </p>
                      </div>
                      <div className="flex shrink-0 flex-col items-end gap-1">
                        {rank.track === "builder" ? (
                          <span className="termfont text-[12px] uppercase tracking-[0.08em] text-edge2">
                            builder path
                          </span>
                        ) : null}
                        <span className="border-2 border-edge px-2 py-1 termfont text-[15px] text-amber">
                          {rank.verb}
                        </span>
                        {complete ? (
                          <button
                            type="button"
                            onClick={() =>
                              setExpanded((prev) => ({
                                ...prev,
                                [rank.id]: !prev[rank.id],
                              }))
                            }
                            className="termfont text-[13px] text-dim underline decoration-edge2 underline-offset-4 hover:text-ink"
                          >
                            {expanded[rank.id] ? "hide" : "review"}
                          </button>
                        ) : null}
                      </div>
                    </div>

                    {!unlocked ? (
                      <p className="termfont border-2 border-edge/60 bg-black/10 px-3 py-2 text-[15px] text-edge2">
                        locked · {reason}
                      </p>
                    ) : null}

                    <div className="hairline" />

                    {!complete || expanded[rank.id] ? (
                    <ol className="flex flex-col gap-2">
                      {items.map((item) => {
                        const itemDone = progress.completed.includes(item.id);
                        const isNext = next?.id === item.id;

                        const body = (
                          <>
                            <span className="flex items-center gap-3">
                              <span
                                className={`grid h-6 w-6 place-items-center border-2 pxfont text-[8px] ${
                                  itemDone
                                    ? "border-accent bg-accent text-[#04140d]"
                                    : "border-edge text-edge2"
                                }`}
                              >
                                {itemDone ? "✓" : item.order}
                              </span>
                              <span className="termfont text-[18px] text-ink">
                                {item.title}
                              </span>
                            </span>
                            <span className="termfont text-[14px] text-dim">
                              +{item.xp} xp
                            </span>
                          </>
                        );

                        return (
                          <li key={item.id}>
                            {unlocked ? (
                              <Link
                                href={item.href}
                                className={`flex items-center justify-between gap-3 border-2 px-3 py-2 transition-colors ${
                                  itemDone
                                    ? "border-edge bg-accent/5"
                                    : isNext
                                      ? "border-edge2 bg-black/20 hover:border-accent"
                                      : "border-edge bg-black/10 hover:border-edge2"
                                }`}
                              >
                                {body}
                              </Link>
                            ) : (
                              <div className="flex items-center justify-between gap-3 border-2 border-edge/60 bg-black/10 px-3 py-2">
                                {body}
                              </div>
                            )}
                          </li>
                        );
                      })}
                    </ol>
                    ) : null}

                    {boss ? (
                      <div
                        className={`border-2 px-3 py-2 ${
                          bossDone
                            ? "border-accent bg-accent/10"
                            : bossUnlocked && unlocked
                              ? "border-edge2 bg-black/20"
                              : "border-edge/60 bg-black/10 opacity-70"
                        }`}
                      >
                        {bossDone ? (
                          <div className="flex items-center justify-between gap-3">
                            <span className="termfont text-[16px] text-accent">
                              boss passed · {boss.title}
                            </span>
                            <span className="pxfont text-[8px] text-accent">
                              ✓
                            </span>
                          </div>
                        ) : bossUnlocked && unlocked ? (
                          <Link
                            href={`/boss/${boss.id}`}
                            className="flex items-center justify-between gap-3"
                          >
                            <span className="termfont text-[16px] text-ink">
                              boss trial · {boss.title}
                            </span>
                            <span className="termfont text-[15px] text-amber">
                              enter →
                            </span>
                          </Link>
                        ) : (
                          <div className="flex items-center justify-between gap-3">
                            <span className="termfont text-[16px] text-dim">
                              boss trial · {boss.title}
                            </span>
                            <span className="termfont text-[14px] text-edge2">
                              {unlocked
                                ? `${items.length - done} lessons left`
                                : "locked"}
                            </span>
                          </div>
                        )}
                      </div>
                    ) : null}

                    {applied ? (
                      <div
                        className={`border-2 px-3 py-2 ${
                          appliedDone
                            ? "border-accent bg-accent/10"
                            : appliedIsUnlocked
                              ? "border-edge2 bg-black/20"
                              : "border-edge/60 bg-black/10 opacity-70"
                        }`}
                      >
                        {appliedDone ? (
                          <div className="flex items-center justify-between gap-3">
                            <span className="termfont text-[15px] text-accent">
                              field kit · {applied.title}
                            </span>
                            <span className="pxfont text-[8px] text-accent">✓</span>
                          </div>
                        ) : appliedIsUnlocked ? (
                          <Link
                            href={applied.href}
                            className="flex items-center justify-between gap-3"
                          >
                            <span className="termfont text-[15px] text-ink">
                              apply it · {applied.title}
                            </span>
                            <span className="termfont text-[14px] text-amber">
                              +{applied.xp} xp →
                            </span>
                          </Link>
                        ) : (
                          <div className="flex items-center justify-between gap-3">
                            <span className="termfont text-[15px] text-dim">
                              apply it · {applied.title}
                            </span>
                            <span className="termfont text-[13px] text-edge2">
                              finish the boss to unlock
                            </span>
                          </div>
                        )}
                      </div>
                    ) : null}

                    <div className="mt-auto flex items-center justify-between gap-3">
                      <span className="termfont text-[15px] text-dim">
                        {done} / {items.length} complete
                      </span>
                      {!unlocked ? (
                        <span className="termfont text-[15px] text-edge2">
                          locked
                        </span>
                      ) : next ? (
                        <Link
                          href={next.href}
                          className="termfont text-[15px] text-amber underline decoration-amber/40 underline-offset-4 hover:text-ink"
                        >
                          continue →
                        </Link>
                      ) : boss && bossUnlocked && !bossDone ? (
                        <Link
                          href={`/boss/${boss.id}`}
                          className="termfont text-[15px] text-amber underline decoration-amber/40 underline-offset-4 hover:text-ink"
                        >
                          boss trial →
                        </Link>
                      ) : complete ? (
                        <span className="termfont text-[15px] text-accent">
                          rank complete
                        </span>
                      ) : null}
                    </div>
                  </div>
                </section>
              );
            })}
          </div>

          <section className="mt-8">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="kicker">the textbook</p>
                <h2 className="pxfont mt-3 text-[13px] text-ink">
                  THE CURRICULUM
                </h2>
                <p className="termfont mt-1 max-w-2xl text-[17px] text-dim">
                  Seven levels, twenty modules. Your ranks above are the spine;
                  new visual and code lessons slot into the same rooms.
                </p>
              </div>
            </div>

            <div className="mt-4 flex flex-col gap-5">
              {LEVELS.map((level) => {
                const levelModules = MODULES.filter(
                  (mod) => mod.levelId === level.id,
                );
                return (
                  <div key={level.id}>
                    <div className="flex items-end justify-between gap-3">
                      <div>
                        <p className="kicker">
                          level {level.order} · {level.id}
                        </p>
                        <h3 className="pxfont mt-2 text-[12px] leading-[1.6] text-ink">
                          {level.title.toUpperCase()}
                        </h3>
                        <p className="termfont mt-1 text-[15px] text-dim">
                          {level.promise}
                        </p>
                      </div>
                    </div>
                    <div className="mt-2 flex flex-col gap-2">
                      {levelModules.map((mod) => {
                        const fresh = lessonsForModule(mod.id);
                        const total =
                          mod.existingIds.length + fresh.length + (mod.bossId ? 1 : 0);
                        const doneExisting = mod.existingIds.filter((id) =>
                          progress.completed.includes(id),
                        ).length;
                        const doneFresh = fresh.filter((lesson) =>
                          progress.completed.includes(lesson.id),
                        ).length;
                        const bossDone = mod.bossId
                          ? progress.completed.includes(mod.bossId)
                          : false;
                        const done =
                          doneExisting + doneFresh + (bossDone ? 1 : 0);
                        const nextFresh = fresh.find(
                          (lesson) => !progress.completed.includes(lesson.id),
                        );
                        const existingHref = (id: string) =>
                          allCourseItems().find((item) => item.id === id)?.href;
                        return (
                          <div
                            key={mod.id}
                            className="border-2 border-edge bg-black/20 px-3 py-3"
                          >
                            <div className="flex flex-wrap items-start justify-between gap-2">
                              <div className="min-w-0">
                                <p className="termfont text-[16px] text-ink">
                                  <span className="text-edge2">{mod.id.toUpperCase()}</span>{" "}
                                  {mod.title}
                                </p>
                                <p className="termfont mt-1 text-[14px] text-dim">
                                  {mod.blurb}
                                </p>
                              </div>
                              <span className="termfont shrink-0 text-[14px] text-dim">
                                {done} / {total}
                              </span>
                            </div>
                            {mod.existingIds.length > 0 ? (
                              <div className="mt-2 flex flex-wrap gap-1.5">
                                {mod.existingIds.map((id) => {
                                  const href = existingHref(id);
                                  const isDone = progress.completed.includes(id);
                                  const cls = `termfont border px-2 py-1 text-[12px] ${
                                    isDone
                                      ? "border-accent text-accent"
                                      : "border-edge text-dim hover:border-edge2"
                                  }`;
                                  return href ? (
                                    <Link key={id} href={href} className={cls}>
                                      {isDone ? "✓ " : ""}
                                      {id}
                                    </Link>
                                  ) : null;
                                })}
                                {mod.bossId ? (
                                  <Link
                                    href={`/boss/${mod.bossId}`}
                                    className={`termfont border px-2 py-1 text-[12px] ${
                                      bossDone
                                        ? "border-accent text-accent"
                                        : "border-edge2 text-amber"
                                    }`}
                                  >
                                    {bossDone ? "✓ " : ""}
                                    {mod.bossId}
                                  </Link>
                                ) : null}
                              </div>
                            ) : null}
                            {fresh.length > 0 ? (
                              <div className="mt-2 flex flex-wrap gap-1.5">
                                {fresh.map((lesson) => {
                                  const isDone = progress.completed.includes(lesson.id);
                                  return (
                                    <Link
                                      key={lesson.id}
                                      href={`/learn/${lesson.id}`}
                                      className={`termfont border px-2 py-1 text-[12px] ${
                                        isDone
                                          ? "border-accent text-accent"
                                          : nextFresh?.id === lesson.id
                                            ? "border-edge2 text-amber"
                                            : "border-edge text-dim hover:border-edge2"
                                      }`}
                                    >
                                      {isDone ? "✓ " : ""}
                                      {lesson.title}
                                    </Link>
                                  );
                                })}
                              </div>
                            ) : null}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="mt-8">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="kicker">the launchpad</p>
                <h2 className="pxfont mt-3 text-[13px] text-ink">
                  THE STUDIO
                </h2>
                <p className="termfont mt-1 max-w-2xl text-[17px] text-dim">
                  Two promises. One project. Pick the path that fits you.
                </p>
              </div>
              <span className="termfont text-[15px] text-dim">
                {studiosDone} / {totals.studios}
              </span>
            </div>

            <div className="mt-3 grid gap-3 lg:grid-cols-2">
              {allStudioItems().map((item) => {
                const unlocked = studioUnlocked(
                  item.track,
                  progress.completed,
                );
                const done = studioComplete(item.track, progress.completed);
                const reason =
                  item.track === "builder"
                    ? "finish The Cockpit to unlock"
                    : "finish The Exchange to unlock";

                return (
                  <div
                    key={item.id}
                    className={`pixel-panel relative overflow-hidden ${
                      unlocked ? "pixel-panel--lit" : "opacity-60"
                    }`}
                  >
                    <div className="scene-grid pointer-events-none absolute inset-0 opacity-30" />
                    <div className="relative flex flex-col gap-3 p-4 sm:p-5">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="kicker">
                            {item.studio.zone} · {item.track} path
                          </p>
                          <h3 className="pxfont mt-2 text-[13px] leading-[1.6] text-ink">
                            {item.title}
                          </h3>
                          <p className="termfont mt-1 text-[16px] text-dim">
                            {item.studio.goal}
                          </p>
                        </div>
                        <span className="border-2 border-edge px-2 py-1 termfont text-[14px] text-amber">
                          {item.track}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-3 border-t-2 border-edge/60 pt-3">
                        <span className="termfont text-[15px] text-dim">
                          {(item.studio.missions.length || 5) + " missions"} ·{" "}
                          {item.xp} xp
                        </span>
                        {done ? (
                          <span className="termfont text-[15px] text-accent">
                            portfolio filed ✓
                          </span>
                        ) : unlocked ? (
                          <Link
                            href={item.href}
                            className="pixel-btn"
                          >
                            Enter studio →
                          </Link>
                        ) : (
                          <span className="termfont text-[14px] text-edge2">
                            locked · {reason}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="mt-8">
            <p className="kicker">notebook</p>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <h2 className="pxfont text-[13px] text-ink">What you keep</h2>
              <div className="flex flex-wrap gap-3">
                <Link href="/notebook" className="termfont text-[14px] text-amber underline decoration-amber/40 underline-offset-4 hover:text-ink">
                  open notebook →
                </Link>
                <Link href="/drill" className="termfont text-[14px] text-dim underline decoration-edge2 underline-offset-4 hover:text-ink">
                  daily drill
                </Link>
                <Link href="/portfolio" className="termfont text-[14px] text-dim underline decoration-edge2 underline-offset-4 hover:text-ink">
                  portfolio
                </Link>
              </div>
            </div>
            {artifacts.length === 0 ? (
              <p className="termfont mt-2 text-[17px] text-dim">
                Empty. Every lesson adds one reusable tool.
              </p>
            ) : (
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {artifacts.map((artifact) => (
                  <div
                    key={artifact.id}
                    className="border-2 border-edge bg-black/20 px-3 py-2"
                  >
                    <p className="termfont text-[18px] text-ink">
                      {artifact.name}
                    </p>
                    <p className="termfont text-[15px] text-dim">
                      {artifact.note}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="mt-8">
            <p className="kicker">your data</p>
            <h2 className="pxfont mt-3 text-[13px] text-ink">
              Keep your progress
            </h2>
            <p className="termfont mt-2 max-w-2xl text-[17px] text-dim">
              XP and artifacts live in this browser only. Download a backup
              before switching devices or clearing site data.
            </p>
            <div className="mt-3 max-w-xl">
              <ProgressBackup />
            </div>
          </section>

          <section className="mt-8">
            <p className="kicker">stay in the loop</p>
            <h2 className="pxfont mt-3 text-[13px] text-ink">
              One new lesson a week
            </h2>
            <p className="termfont mt-2 text-[17px] text-dim">
              No spam. No account. Leave whenever.
            </p>
            <div className="mt-3 max-w-lg">
              <Signup />
            </div>
          </section>
        </main>

        <footer className="flex flex-col gap-2 border-t-2 border-edge/60 pt-3">
          <div className="flex items-center justify-between gap-4">
            <span className="termfont text-[14px] text-edge2">
              {completedItems} of {totals.lessons} lessons complete ·{" "}
              {bossesDone} of {totals.bosses} bosses · {studiosDone} of{" "}
              {totals.studios} studios · {appliedDone} of {totals.applied} field kits
            </span>
            <div className="flex items-center gap-4">
              <Link
                href="/install"
                className="termfont text-[14px] text-dim underline decoration-edge2 underline-offset-4 hover:text-ink"
              >
                install app
              </Link>
              <Link
                href="/"
                className="termfont text-[14px] text-dim underline decoration-edge2 underline-offset-4 hover:text-ink"
              >
                home
              </Link>
            </div>
          </div>
          <LegalLinks />
        </footer>
      </div>
    </div>
  );
}
