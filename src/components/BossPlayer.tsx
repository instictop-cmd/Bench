"use client";

import Link from "next/link";
import { track } from "@vercel/analytics";
import { useEffect, useRef, useState } from "react";
import { HintLadder } from "./HintLadder";
import { PipStatus } from "./Motion";
import { LegalLinks } from "./LegalLinks";
import { ShareButton } from "./ShareButton";
import { completeQuest } from "@/lib/progress";
import { useProgress } from "@/lib/useProgress";
import { BOSS_EXERCISES } from "@/game/boss-exercises";
import { httpRuntime } from "@/lib/http-runtime";
import { mcpRuntime } from "@/lib/mcp-runtime";
import { shellRuntime } from "@/lib/shell-runtime";
import type {
  Boss,
  BossClaim,
  BossEvidence,
  BossOption,
} from "@/game/bosses";
import { nextRankEntry } from "@/game/course";
import { RANKS } from "@/game/types";

function EvidencePanel({ evidence }: { evidence: BossEvidence }) {
  return (
    <div className="border-2 border-edge bg-black/20 px-3 py-2.5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <span className="pxfont text-[8px] tracking-[0.14em] text-accent">
          EVIDENCE · {evidence.kind.toUpperCase()}
        </span>
        <span className="termfont text-[13px] text-edge2">
          {evidence.title}
        </span>
      </div>
      <p className="termfont mt-2 whitespace-pre-wrap break-words text-[15px] leading-snug text-ink">
        {evidence.body}
      </p>
    </div>
  );
}

export function BossPlayer({ boss }: { boss: Boss }) {
  const [roundIndex, setRoundIndex] = useState(0);
  const [stepIndex, setStepIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [stepFailed, setStepFailed] = useState(false);
  const [done, setDone] = useState(false);
  const [awarded, setAwarded] = useState(false);
  const [exerciseState, setExerciseState] = useState<"idle" | "running" | "done" | "failed">("idle");
  const [exerciseOutput, setExerciseOutput] = useState("");
  const [exerciseMessage, setExerciseMessage] = useState("");
  const [exerciseOk, setExerciseOk] = useState(false);
  const [exerciseHint, setExerciseHint] = useState("");
  const progress = useProgress();
  const rank = RANKS.find((item) => item.id === boss.rank);
  const exit = nextRankEntry(boss.rank);
  const round = boss.rounds[roundIndex];
  const steps = round.steps;
  const step = steps?.[stepIndex];
  const activePrompt = step?.prompt ?? round.prompt;
  const activeEvidence = step?.evidence ?? round.evidence;
  const activeOptions = step?.options ?? round.options;
  const exercise = step ? BOSS_EXERCISES[`${boss.id}:${round.id}:${step.id}`] : undefined;
  const alive = useRef(true);
  const scoreRef = useRef(0);

  useEffect(() => {
    alive.current = true;
    if (boss.id === "ca-boss") httpRuntime.reset?.();
    track("boss_start", { boss: boss.id });
    return () => {
      alive.current = false;
    };
  }, [boss.id]);

  const passed = done && score >= boss.pass;
  const pipState = done ? (passed ? "celebrating" : "warning") : "listening";

  function addPoint() {
    scoreRef.current += 1;
    setScore(scoreRef.current);
  }

  async function runExercise() {
    if (!exercise || exerciseState === "running") return;
    setExerciseState("running");
    setExerciseOutput("");
    setExerciseMessage("");
    setExerciseHint("");
    setExerciseOk(false);

    try {
      if (exercise.kind === "mcp") {
        if (exercise.operation === "connect") {
          const result = await mcpRuntime.connect(exercise.serverId);
          setExerciseOutput(result.raw);
          setExerciseOk(exercise.expected === "ok");
        } else if (exercise.operation === "listTools") {
          const result = await mcpRuntime.listTools(exercise.serverId);
          setExerciseOutput(result.raw);
          setExerciseOk(exercise.expected === "ok");
        } else {
          const result = await mcpRuntime.callTool(
            exercise.serverId,
            exercise.tool ?? "",
            exercise.args ?? {},
            exercise.scope ?? "",
          );
          setExerciseOutput(result.raw);
          setExerciseOk(
            exercise.expected === "ok" ? result.ok : !result.ok,
          );
        }
        setExerciseState("done");
      } else if (exercise.kind === "http") {
        const response = await httpRuntime.send({
          method: exercise.method,
          path: exercise.path,
          query: exercise.query ?? {},
          headers: exercise.headers ?? {},
          body: exercise.body,
        });
        setExerciseOutput(`HTTP ${response.status}\n${response.body}`);
        const ok = response.status === exercise.expectedStatus;
        setExerciseOk(ok);
        setExerciseState(ok ? "done" : "failed");
        setExerciseMessage(
          ok
            ? `status ${response.status} · expected ${exercise.expectedStatus}`
            : `status ${response.status} · expected ${exercise.expectedStatus}`,
        );
      } else {
        const state = shellRuntime.init(exercise.setup);
        const result = shellRuntime.exec(exercise.command, state);
        const output = `$ ${exercise.command}\n${result.output}\n[exit ${result.exitCode}]`;
        setExerciseOutput(output);
        const ok =
          result.exitCode === exercise.expectedExit &&
          (!exercise.outputIncludes ||
            result.output.includes(exercise.outputIncludes));
        setExerciseOk(ok);
        setExerciseState(ok ? "done" : "failed");
        setExerciseMessage(
          ok
            ? "command ran · output matched"
            : "command did not match the expected result",
        );
      }
      track("boss_exercise", { boss: boss.id, step: step?.id ?? "", kind: exercise.kind });
    } catch {
      setExerciseState("failed");
      setExerciseMessage("the runtime did not answer. run the move again.");
    }
  }

  function pick(id: string, correct: boolean) {
    if (revealed) return;
    if (exercise && !exerciseOk) {
      setExerciseHint("Run the move first, then choose the action.");
      return;
    }
    setPicked(id);
    setRevealed(true);

    if (steps) {
      if (!correct) {
        setStepFailed(true);
        return;
      }
      if (stepIndex + 1 >= steps.length && !stepFailed) addPoint();
      return;
    }

    if (correct) addPoint();
  }

  function resetExercise() {
    setExerciseState("idle");
    setExerciseOutput("");
    setExerciseMessage("");
    setExerciseOk(false);
    setExerciseHint("");
  }

  function next() {
    if (roundIndex + 1 >= boss.rounds.length) {
      const finalScore = scoreRef.current;
      const didPass = finalScore >= boss.pass;
      setDone(true);
      if (didPass) {
        const fresh = completeQuest(boss.id, boss.xp, boss.artifact.id);
        setAwarded(fresh);
        track("boss_complete", { boss: boss.id, score: finalScore });
      } else {
        track("boss_fail", { boss: boss.id, score: finalScore });
      }
      return;
    }
    setRoundIndex((value) => value + 1);
    setStepIndex(0);
    setStepFailed(false);
    resetExercise();
    setPicked(null);
    setRevealed(false);
  }

  function nextStep() {
    if (!steps) return;
    if (stepIndex + 1 < steps.length) {
      setStepIndex((value) => value + 1);
      setPicked(null);
      setRevealed(false);
      resetExercise();
      return;
    }
    next();
  }

  function retry() {
    scoreRef.current = 0;
    setRoundIndex(0);
    setStepIndex(0);
    setScore(0);
    setStepFailed(false);
    setPicked(null);
    setRevealed(false);
    resetExercise();
    setDone(false);
    setAwarded(false);
  }

  const selectedClaim = round.claims?.find((claim) => claim.id === picked);
  const selectedOption = activeOptions?.find((option) => option.id === picked);
  const pickedCorrect = selectedClaim?.fake ?? selectedOption?.correct ?? false;

  return (
    <div className="crt min-h-screen">
      <div className="relative z-10 mx-auto flex min-h-screen max-w-6xl flex-col px-4 py-4 sm:px-6 sm:py-6">
        <header className="flex items-center justify-between gap-4 border-b-2 border-edge/60 pb-3">
          <div className="flex items-baseline gap-3">
            <Link
              href="/campus"
              className="pxfont text-[11px] tracking-[0.14em] text-accent hover:text-ink"
            >
              BENCH
            </Link>
            <span className="termfont text-[15px] text-dim">
              boss trial · {rank?.name.toLowerCase()}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <PipStatus
              compact
              state={pipState}
              label={done ? (passed ? "trial passed" : "trial failed") : "trial live"}
            />
            <span className="termfont text-[15px] text-dim">{progress.xp} xp</span>
          </div>
        </header>

        <main className="grid flex-1 gap-4 py-4 lg:grid-cols-[0.88fr_1.12fr] lg:gap-6 lg:py-6">
          <section className="pixel-panel pixel-panel--lit relative overflow-hidden">
            <div className="scene-grid pointer-events-none absolute inset-0 opacity-35" />
            <div className="relative flex h-full flex-col gap-4 p-4 sm:p-5">
              <div>
                <p className="kicker">boss trial · {rank?.zone.toLowerCase()}</p>
                <h1 className="pxfont mt-3 text-[17px] leading-[1.6] text-ink sm:text-[19px]">
                  {boss.title}
                </h1>
                <p className="termfont mt-3 text-[19px] leading-[1.35] text-dim">
                  {boss.goal}
                </p>
              </div>

              <div className="hairline" />

              <div className="flex items-center justify-between gap-2">
                {boss.rounds.map((item, index) => (
                  <span
                    key={item.id}
                    className={`h-2 flex-1 ${
                      index < roundIndex ? "bg-accent" : "bg-edge"
                    }`}
                  />
                ))}
              </div>

              <div className="border-2 border-edge2 bg-black/25 px-3 py-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="pxfont text-[8px] tracking-[0.14em] text-accent">
                    {round.title}
                  </p>
                  {steps ? (
                    <span className="termfont text-[13px] text-edge2">
                      step {stepIndex + 1} / {steps.length}
                    </span>
                  ) : null}
                </div>
                <p className="termfont mt-2 text-[18px] leading-[1.35] text-ink">
                  {round.prompt}
                </p>
              </div>

              <div className="mt-auto border-2 border-edge bg-black/20 px-3 py-2.5">
                <p className="termfont text-[13px] uppercase tracking-[0.12em] text-dim">
                  passed rounds
                </p>
                <p className="termfont mt-1 text-[19px] text-ink">
                  {score} / {boss.rounds.length}
                </p>
                <p className="termfont text-[15px] text-dim">
                  pass mark: {boss.pass} / {boss.rounds.length}
                </p>
              </div>

              <HintLadder lessonId={boss.id} />
            </div>
          </section>

          <section className="pixel-panel flex min-h-[440px] flex-col overflow-hidden lg:min-h-[520px]">
            <div className="flex items-center justify-between border-b-2 border-edge/60 px-4 py-2.5 sm:px-5">
              <span className="pxfont text-[9px] tracking-[0.16em] text-dim">
                TRIAL
              </span>
              <span className="flex items-center gap-2 termfont text-[14px] text-edge2">
                <span className="status-dot status-dot--on" />
                {boss.scene}
              </span>
            </div>

            <div className="flex flex-1 flex-col gap-3 p-4 sm:p-5">
              {!done && steps ? (
                <div className="flex items-center gap-2">
                  <span className="termfont text-[13px] uppercase tracking-[0.12em] text-dim">
                    step {stepIndex + 1} / {steps.length}
                  </span>
                  <span className="flex flex-1 gap-1">
                    {steps.map((item, index) => (
                      <span
                        key={item.id}
                        className={`h-1.5 flex-1 ${
                          index < stepIndex
                            ? "bg-accent"
                            : index === stepIndex
                              ? "bg-amber"
                              : "bg-edge"
                        }`}
                      />
                    ))}
                  </span>
                </div>
              ) : null}

              {step ? (
                <div className="border-2 border-edge2 bg-black/25 px-3 py-3">
                  <p className="pxfont text-[8px] tracking-[0.14em] text-accent">
                    STEP {stepIndex + 1}
                  </p>
                  <p className="termfont mt-2 text-[18px] leading-[1.35] text-ink">
                    {activePrompt}
                  </p>
                </div>
              ) : null}

              {activeEvidence ? (
                <EvidencePanel evidence={activeEvidence} />
              ) : null}

              {step && exercise ? (
                <div className="border-2 border-amber/60 bg-amber/5 px-3 py-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="pxfont text-[8px] tracking-[0.14em] text-amber">
                        RUN THE MOVE
                      </p>
                      <p className="termfont mt-1 text-[15px] text-ink">
                        {exercise.label}
                      </p>
                    </div>
                    <button
                      type="button"
                      className="pixel-btn pixel-btn--ghost px-3 py-1.5 text-[13px]"
                      onClick={() => void runExercise()}
                      disabled={exerciseState === "running"}
                    >
                      {exerciseState === "running"
                        ? "running…"
                        : exerciseState === "idle"
                          ? "Run it"
                          : "Run again"}
                    </button>
                  </div>
                  {exerciseOutput ? (
                    <pre className="termfont mt-2 max-h-44 overflow-y-auto whitespace-pre-wrap border-2 border-edge bg-black/25 px-2 py-2 text-[13px] leading-snug text-dim">
                      {exerciseOutput}
                    </pre>
                  ) : null}
                  {exerciseMessage ? (
                    <p
                      className={`termfont mt-2 text-[14px] ${
                        exerciseOk ? "text-accent" : "text-amber"
                      }`}
                    >
                      {exerciseMessage}
                    </p>
                  ) : null}
                  {exerciseHint ? (
                    <p className="termfont mt-2 text-[14px] text-amber">
                      {exerciseHint}
                    </p>
                  ) : null}
                </div>
              ) : null}

              {!done && !steps && round.claims ? (
                <>
                  <p className="termfont text-[17px] text-dim">
                    Tap the claim with no traceable source.
                  </p>
                  {round.claims.map((claim: BossClaim) => {
                    const isPicked = picked === claim.id;
                    const state = revealed
                      ? claim.fake
                        ? "border-accent bg-accent/10"
                        : isPicked
                          ? "border-red bg-red/10"
                          : "border-edge opacity-60"
                      : "border-edge hover:border-edge2";
                    return (
                      <button
                        key={claim.id}
                        type="button"
                        onClick={() => pick(claim.id, claim.fake)}
                        className={`border-2 px-3 py-2 text-left termfont text-[18px] leading-[1.3] text-ink ${state}`}
                      >
                        {claim.text}
                      </button>
                    );
                  })}
                </>
              ) : null}

              {!done && activeOptions ? (
                <>
                  <p className="termfont text-[17px] text-dim">
                    {step
                      ? "Choose the next action."
                      : "Choose the move the evidence supports."}
                  </p>
                  {activeOptions.map((option: BossOption) => {
                    const isPicked = picked === option.id;
                    const state = revealed
                      ? option.correct
                        ? "border-accent bg-accent/10"
                        : isPicked
                          ? "border-red bg-red/10"
                          : "border-edge opacity-60"
                      : "border-edge hover:border-edge2";
                    return (
                      <button
                        key={option.id}
                        type="button"
                        disabled={Boolean(exercise && !exerciseOk)}
                        onClick={() => pick(option.id, option.correct)}
                        className={`border-2 px-3 py-2 text-left termfont text-[18px] leading-[1.3] text-ink ${state} disabled:opacity-50`}
                      >
                        {option.label}
                      </button>
                    );
                  })}
                </>
              ) : null}

              {revealed ? (
                <div
                  className={`border-2 px-3 py-3 ${
                    pickedCorrect
                      ? "border-edge2 bg-accent/10"
                      : "border-red/60 bg-red/5"
                  }`}
                >
                  <p className="pxfont text-[8px] tracking-[0.14em] text-accent">
                    {step
                      ? pickedCorrect
                        ? "STEP CAUGHT"
                        : "STEP MISSED"
                      : pickedCorrect
                        ? "CAUGHT"
                        : "ESCAPED"}
                  </p>
                  <p className="termfont mt-2 text-[17px] leading-[1.35] text-ink">
                    {selectedClaim?.note ??
                      selectedOption?.feedback ??
                      "Read the evidence again."}
                  </p>
                  {step && stepFailed ? (
                    <p className="termfont mt-2 text-[15px] leading-snug text-amber">
                      One step was missed, so this round cannot pass. Finish it
                      to move on.
                    </p>
                  ) : null}
                </div>
              ) : null}
            </div>

            <div className="border-t-2 border-edge/70 px-4 py-3 sm:px-5">
              {revealed && !done ? (
                <button
                  type="button"
                  className="pixel-btn w-full"
                  onClick={steps ? nextStep : next}
                >
                  {steps && stepIndex + 1 < steps.length
                    ? "Next step"
                    : roundIndex + 1 >= boss.rounds.length
                      ? "Finish the trial"
                      : "Next round"}
                </button>
              ) : null}

              {done ? (
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between border-2 border-edge2 bg-accent/10 px-3 py-2.5">
                    <span className="termfont text-[16px] text-accent">
                      {passed
                        ? awarded
                          ? "rank up · new xp"
                          : "already completed"
                        : "trial failed"}
                    </span>
                    <span className="pxfont text-[9px] text-ink">
                      {score} / {boss.rounds.length}
                    </span>
                  </div>
                  {passed ? (
                    <Link
                      href={exit?.href ?? "/campus"}
                      className="pixel-btn w-full"
                    >
                      {exit?.label ?? "Course complete · back to campus"}
                    </Link>
                  ) : (
                    <button type="button" className="pixel-btn w-full" onClick={retry}>
                      Try the trial again
                    </button>
                  )}
                  {passed ? (
                    <ShareButton
                      label="Share the rank"
                      text={`I passed ${boss.title} on Bench — a pixel lab for learning AI.`}
                    />
                  ) : null}
                  <Link
                    href="/campus"
                    className="termfont text-center text-[15px] text-dim underline decoration-edge2 underline-offset-4 hover:text-ink"
                  >
                    back to campus
                  </Link>
                </div>
              ) : null}
            </div>
          </section>
        </main>

        <footer className="flex flex-col gap-2 border-t-2 border-edge/60 pt-3">
          <div className="flex items-center justify-between gap-4">
            <span className="termfont text-[14px] text-edge2">{boss.goal}</span>
            <span className="termfont text-[14px] text-edge2">
              +{boss.xp} xp
            </span>
          </div>
          <LegalLinks />
        </footer>
      </div>
    </div>
  );
}
