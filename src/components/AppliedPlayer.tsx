"use client";

import Link from "next/link";
import { track } from "@vercel/analytics";
import { useEffect, useRef, useState } from "react";
import { LegalLinks } from "./LegalLinks";
import { ShareButton } from "./ShareButton";
import { PipStatus } from "./Motion";
import { completeQuest } from "@/lib/progress";
import { useProgress } from "@/lib/useProgress";
import { APPLIED_TASKS, type AppliedTask } from "@/game/applied";
import { rankById } from "@/game/types";

function normalizeAnswer(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\-\s]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function AppliedPlayer({ task }: { task: AppliedTask }) {
  const progress = useProgress();
  const [stepIndex, setStepIndex] = useState(0);
  const [selected, setSelected] = useState("");
  const [input, setInput] = useState("");
  const [result, setResult] = useState<{
    correct: boolean;
    feedback: string;
  } | null>(null);
  const [solved, setSolved] = useState<string[]>([]);
  const [done, setDone] = useState(false);
  const [awarded, setAwarded] = useState(false);
  const awardedRef = useRef(false);
  const pipState = done ? "success" : result ? (result.correct ? "success" : "warning") : "listening";

  const rank = rankById(task.rank);
  const step = task.steps[stepIndex];
  const alreadyDone = progress.completed.includes(task.id);
  const solvedCount = done ? task.steps.length : solved.length;
  const order = APPLIED_TASKS.findIndex((item) => item.id === task.id) + 1;
  const canCheck = step.options ? Boolean(selected) : Boolean(input.trim());

  useEffect(() => {
    track("applied_start", { task: task.id });
  }, [task.id]);

  function markSolved() {
    setSolved((prev) =>
      prev.includes(step.id) ? prev : [...prev, step.id],
    );
  }

  function pick(optionId: string) {
    if (done || result?.correct) return;
    setSelected(optionId);
    if (result) setResult(null);
  }

  function changeInput(value: string) {
    setInput(value);
    if (result) setResult(null);
  }

  function checkAnswer() {
    if (done || result?.correct) return;

    if (step.options) {
      const option = step.options.find((item) => item.id === selected);
      if (!option) return;
      setResult({ correct: option.correct, feedback: option.feedback });
      if (option.correct) markSolved();
      return;
    }

    if (step.input) {
      if (!input.trim()) return;
      const correct =
        normalizeAnswer(input) === normalizeAnswer(step.input.expected);
      setResult({ correct, feedback: step.input.feedback });
      if (correct) markSolved();
    }
  }

  function finish() {
    if (done) return;
    setDone(true);
    if (awardedRef.current) return;
    awardedRef.current = true;
    const fresh = completeQuest(task.id, task.xp, task.artifact.id);
    setAwarded(fresh);
    track("applied_complete", { task: task.id });
  }

  function continueStep() {
    if (!result?.correct) return;
    if (stepIndex + 1 >= task.steps.length) {
      finish();
      return;
    }
    setStepIndex((value) => value + 1);
    setSelected("");
    setInput("");
    setResult(null);
  }

  function replay() {
    setStepIndex(0);
    setSelected("");
    setInput("");
    setResult(null);
    setSolved([]);
    setDone(false);
    setAwarded(false);
    awardedRef.current = false;
  }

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
              field application
            </span>
          </div>
          <div className="flex items-center gap-2">
            <PipStatus
              compact
              state={pipState}
              label={done ? "field kit filed" : result?.correct ? "step verified" : result ? "not yet" : "apply it"}
            />
            <span className="termfont text-[15px] text-dim">
              {progress.xp} xp
            </span>
          </div>
        </header>

        <main className="grid flex-1 gap-4 py-4 lg:grid-cols-[0.95fr_1.05fr] lg:gap-6 lg:py-6">
          <section className="pixel-panel pixel-panel--lit relative overflow-hidden">
            <div className="scene-grid pointer-events-none absolute inset-0 opacity-30" />
            <div className="relative flex h-full flex-col gap-4 p-4 sm:p-5">
              <div>
                <p className="kicker">
                  field application · {task.scene} ·{" "}
                  {rank?.name.toLowerCase()}
                </p>
                <h1 className="pxfont mt-3 text-[17px] leading-[1.6] text-ink sm:text-[19px]">
                  {task.title}
                </h1>
                <p className="termfont mt-3 text-[19px] leading-[1.35] text-dim">
                  {task.goal}
                </p>
                {alreadyDone && !done ? (
                  <p className="termfont mt-2 text-[15px] text-amber">
                    completed · replaying will not add xp
                  </p>
                ) : null}
              </div>

              <div className="border-2 border-edge2 bg-black/25 px-3 py-2.5">
                <p className="pxfont text-[8px] tracking-[0.14em] text-accent">
                  THE TASK
                </p>
                <p className="termfont mt-1 text-[18px] leading-[1.35] text-ink">
                  {task.task}
                </p>
              </div>

              <div>
                <div className="flex items-center justify-between gap-3">
                  <p className="pxfont text-[8px] tracking-[0.14em] text-dim">
                    STEP {Math.min(stepIndex + 1, task.steps.length)} /{" "}
                    {task.steps.length}
                  </p>
                  <p className="termfont text-[14px] text-edge2">
                    {solvedCount} verified
                  </p>
                </div>
                <div className="mt-2 flex items-center justify-between gap-2">
                  {task.steps.map((item, index) => (
                    <span
                      key={item.id}
                      className={`h-2 flex-1 ${
                        solved.includes(item.id) || done
                          ? "bg-accent"
                          : index === stepIndex
                            ? "bg-amber"
                            : "bg-edge"
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div className="hairline" />

              {step.evidence ? (
                <div className="border-2 border-edge bg-black/25 px-3 py-2.5">
                  <p className="pxfont text-[8px] tracking-[0.14em] text-amber">
                    {step.evidence.title.toUpperCase()}
                  </p>
                  <pre className="termfont mt-2 whitespace-pre-wrap break-words text-[16px] leading-[1.45] text-ink">
                    {step.evidence.body}
                  </pre>
                </div>
              ) : null}

              <div className="border-2 border-edge2 bg-black/15 px-3 py-3">
                <p className="pxfont text-[8px] tracking-[0.14em] text-accent">
                  STEP PROMPT
                </p>
                <p className="termfont mt-2 text-[18px] leading-[1.35] text-ink">
                  {step.prompt}
                </p>
              </div>

              {step.options ? (
                <div className="flex flex-col gap-2">
                  {step.options.map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      disabled={done || Boolean(result?.correct)}
                      aria-pressed={selected === option.id}
                      className={`chip min-h-[44px] ${
                        selected === option.id ? "chip--active" : ""
                      }`}
                      onClick={() => pick(option.id)}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              ) : null}

              {step.input ? (
                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="applied-input"
                    className="pxfont text-[8px] tracking-[0.14em] text-dim"
                  >
                    {step.input.label.toUpperCase()}
                  </label>
                  <input
                    id="applied-input"
                    value={input}
                    disabled={done || Boolean(result?.correct)}
                    autoComplete="off"
                    spellCheck={false}
                    onChange={(event) => changeInput(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault();
                        checkAnswer();
                      }
                    }}
                    placeholder={step.input.placeholder}
                    className="termfont min-h-[44px] border-2 border-edge bg-black/20 px-3 py-2 text-[18px] text-ink outline-none focus-visible:border-accent"
                  />
                </div>
              ) : null}

              {result ? (
                <div
                  role="status"
                  aria-live="polite"
                  className={`border-2 px-3 py-2.5 ${
                    result.correct
                      ? "border-edge2 bg-accent/5"
                      : "border-amber/60 bg-amber/5"
                  }`}
                >
                  <p
                    className={`pxfont text-[8px] tracking-[0.14em] ${
                      result.correct ? "text-accent" : "text-amber"
                    }`}
                  >
                    {result.correct ? "STEP VERIFIED" : "NOT YET"}
                  </p>
                  <p className="termfont mt-1 text-[17px] leading-[1.35] text-ink">
                    {result.feedback}
                  </p>
                  {!result.correct ? (
                    <p className="termfont mt-1 text-[14px] text-edge2">
                      change the answer and check again.
                    </p>
                  ) : null}
                </div>
              ) : null}

              {done ? (
                <div className="border-2 border-edge2 bg-accent/10 px-3 py-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="termfont text-[16px] text-accent">
                      {awarded
                        ? "field kit logged · new xp"
                        : "already completed"}
                    </span>
                    <span className="pxfont text-[9px] text-ink">
                      +{task.xp} XP
                    </span>
                  </div>
                  <p className="termfont mt-1 text-[15px] text-dim">
                    {task.artifact.name}
                  </p>
                </div>
              ) : result?.correct ? (
                <button
                  type="button"
                  className="pixel-btn w-full"
                  onClick={continueStep}
                >
                  {stepIndex + 1 >= task.steps.length
                    ? "Finish application"
                    : "Next step"}
                </button>
              ) : (
                <button
                  type="button"
                  className="pixel-btn w-full"
                  onClick={checkAnswer}
                  disabled={done || !canCheck}
                >
                  Check answer
                </button>
              )}

              <div className="mt-auto flex flex-col gap-3">
                <div className="hairline" />
                <div className="flex items-center justify-between gap-3">
                  <span className="kicker">reward</span>
                  <span className="termfont text-[18px] text-amber">
                    +{task.xp} xp
                  </span>
                </div>
                <div className="border-2 border-edge bg-black/20 px-3 py-2.5">
                  <p className="termfont text-[13px] uppercase tracking-[0.12em] text-dim">
                    field kit
                  </p>
                  <p className="termfont mt-1 text-[19px] text-ink">
                    {task.artifact.name}
                  </p>
                  <p className="termfont text-[15px] text-dim">
                    {task.artifact.note}
                  </p>
                </div>
                <div className="border-2 border-edge2 bg-accent/10 px-3 py-2">
                  <p className="pxfont text-[8px] tracking-[0.16em] text-accent">
                    APPLICATION PROGRESS
                  </p>
                  <p className="termfont mt-1 text-[18px] text-ink">
                    {solvedCount} / {task.steps.length} steps
                  </p>
                  <p className="termfont text-[14px] text-edge2">
                    optional · does not affect rank completion
                  </p>
                </div>
              </div>
            </div>
          </section>

          <section className="pixel-panel flex min-h-[440px] flex-col overflow-hidden lg:min-h-[560px]">
            <div className="flex items-center justify-between border-b-2 border-edge/60 px-4 py-2.5 sm:px-5">
              <span className="pxfont text-[9px] tracking-[0.16em] text-dim">
                FIELD LOG
              </span>
              <span className="flex items-center gap-2 termfont text-[14px] text-edge2">
                <span className="status-dot status-dot--on" />
                {task.scene.replace("the ", "")}
              </span>
            </div>

            <div className="flex-1 overflow-y-auto p-4 sm:p-5">
              <div className="flex flex-col gap-4">
                <div>
                  <p className="pxfont text-[8px] tracking-[0.14em] text-amber">
                    APPLICATION {String(order).padStart(2, "0")} ·{" "}
                    {rank?.name.toUpperCase()}
                  </p>
                  <p className="termfont mt-2 text-[18px] leading-[1.35] text-dim">
                    The rank boss is done. This is the part you keep: three
                    decisions, checked against the field.
                  </p>
                </div>

                <div className="hairline" />

                <ol className="flex flex-col gap-2">
                  {task.steps.map((item, index) => {
                    const verified = done || solved.includes(item.id);
                    const open = !verified && index === stepIndex;
                    return (
                      <li
                        key={item.id}
                        className={`border-2 px-3 py-2.5 ${
                          open
                            ? "border-edge2 bg-black/25"
                            : "border-edge bg-black/15"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="pxfont text-[8px] text-accent">
                            {String(index + 1).padStart(2, "0")}
                          </span>
                          <span
                            className={`termfont text-[14px] ${
                              verified
                                ? "text-accent"
                                : open
                                  ? "text-amber"
                                  : "text-edge2"
                            }`}
                          >
                            {verified ? "verified" : open ? "open" : "waiting"}
                          </span>
                        </div>
                        <p className="termfont mt-1 text-[18px] leading-snug text-ink">
                          {item.id.replace(/-/g, " ")}
                        </p>
                      </li>
                    );
                  })}
                </ol>

                {solvedCount > 0 ? (
                  <div className="border-2 border-edge bg-black/20 px-3 py-2.5">
                    <p className="pxfont text-[8px] tracking-[0.14em] text-accent">
                      WHAT THE FIELD TAUGHT
                    </p>
                    <div className="mt-2 flex flex-col gap-3">
                      {task.steps
                        .slice(0, solvedCount)
                        .map((item, index) => {
                          const note =
                            item.options?.find((option) => option.correct)
                              ?.feedback ??
                            item.input?.feedback ??
                            "";
                          return (
                            <div key={item.id}>
                              <p className="termfont text-[14px] text-edge2">
                                {String(index + 1).padStart(2, "0")} ·{" "}
                                {item.id.replace(/-/g, " ")}
                              </p>
                              <p className="termfont text-[16px] leading-snug text-dim">
                                {note}
                              </p>
                            </div>
                          );
                        })}
                    </div>
                  </div>
                ) : (
                  <div className="border-2 border-edge bg-black/15 px-3 py-2.5">
                    <p className="pxfont text-[8px] tracking-[0.14em] text-dim">
                      FIELD NOTE
                    </p>
                    <p className="termfont mt-1 text-[16px] leading-snug text-dim">
                      Read the evidence before the prompt. The card is the
                      source; the prompt is the question.
                    </p>
                  </div>
                )}

                {done ? (
                  <div className="border-2 border-edge bg-black/20 px-3 py-2.5">
                    <p className="pxfont text-[8px] tracking-[0.14em] text-dim">
                      ARTIFACT
                    </p>
                    <p className="termfont mt-1 text-[19px] text-ink">
                      {task.artifact.name}
                    </p>
                    <p className="termfont text-[15px] text-dim">
                      {task.artifact.note}
                    </p>
                  </div>
                ) : null}
              </div>
            </div>

            <div className="border-t-2 border-edge/70 px-4 py-3 sm:px-5">
              {done ? (
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2 border-2 border-edge2 bg-accent/10 px-3 py-2.5">
                    <span className="termfont text-[16px] text-accent">
                      {awarded ? "field kit logged · new xp" : "already completed"}
                    </span>
                    <span className="pxfont text-[9px] text-ink">
                      +{task.xp} XP
                    </span>
                  </div>
                  <Link href="/campus" className="pixel-btn w-full">
                    Back to campus
                  </Link>
                  <ShareButton
                    text={`I finished a field application on Bench — ${task.title}.`}
                    label="Share the field kit"
                  />
                  <button
                    type="button"
                    onClick={replay}
                    className="termfont flex min-h-[44px] items-center justify-center text-[15px] text-dim underline decoration-edge2 underline-offset-4 hover:text-ink"
                  >
                    replay application
                  </button>
                </div>
              ) : null}
            </div>
          </section>
        </main>

        <footer className="flex flex-col gap-2 border-t-2 border-edge/60 pt-3">
          <div className="flex items-center justify-between gap-4">
            <span className="termfont text-[14px] text-edge2">
              optional field application · {rank?.name.toLowerCase()}
            </span>
            <span className="termfont text-[14px] text-edge2">
              application {String(order).padStart(2, "0")} /{" "}
              {APPLIED_TASKS.length}
            </span>
          </div>
          <LegalLinks />
        </footer>
      </div>
    </div>
  );
}
