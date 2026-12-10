"use client";

import Link from "next/link";
import { track } from "@vercel/analytics";
import { useEffect, useRef, useState } from "react";
import { LegalLinks } from "./LegalLinks";
import { ShareButton } from "./ShareButton";
import { HintLadder } from "./HintLadder";
import { PipStatus } from "./Motion";
import { completeQuest } from "@/lib/progress";
import { useProgress } from "@/lib/useProgress";
import {
  levelById,
  moduleById,
  nextCurrLesson,
  type CurrLesson,
} from "@/game/curriculum";
import { sourceById } from "@/game/sources";

export function VisualLabPlayer({ lesson }: { lesson: CurrLesson }) {
  const progress = useProgress();
  const mod = moduleById(lesson.moduleId);
  const level = mod ? levelById(mod.levelId) : undefined;
  const next = nextCurrLesson(lesson.id);
  const alreadyDone = progress.completed.includes(lesson.id);
  const steps = lesson.steps ?? [];
  const slider = lesson.slider;

  const [stepIndex, setStepIndex] = useState(0);
  const [reachedLast, setReachedLast] = useState(steps.length <= 1);
  const [sliderValue, setSliderValue] = useState(slider?.defaultValue ?? 0);
  const [sliderTouched, setSliderTouched] = useState(false);
  const [selectedId, setSelectedId] = useState("");
  const [done, setDone] = useState(false);
  const [awarded, setAwarded] = useState(false);
  const awardedRef = useRef(false);

  const currentStep = steps[stepIndex];
  const selectedOption = lesson.check.options.find(
    (option) => option.id === selectedId,
  );
  const correctSelected = selectedOption?.correct ?? false;
  const wrongSelected = Boolean(selectedOption && !selectedOption.correct);
  const interacted =
    (steps.length === 0 || reachedLast) && (!slider || sliderTouched);

  const sliderText = (() => {
    if (!slider) return "";
    const range = slider.max - slider.min;
    const ratio = range === 0 ? 0 : (sliderValue - slider.min) / range;
    if (ratio < 1 / 3) return slider.low;
    if (ratio < 2 / 3) return slider.mid;
    return slider.high;
  })();

  const pipState = done
    ? "success"
    : wrongSelected
      ? "warning"
      : "listening";

  const sources = lesson.sourceIds.flatMap((id) => {
    const source = sourceById(id);
    return source ? [source] : [];
  });

  useEffect(() => {
    track("learn_start", { lesson: lesson.id });
  }, [lesson.id]);

  useEffect(() => {
    if (!interacted || !correctSelected || done || awardedRef.current) return;
    awardedRef.current = true;
    const fresh = completeQuest(lesson.id, lesson.xp, lesson.artifact.id);
    setAwarded(fresh);
    setDone(true);
    track("learn_complete", { lesson: lesson.id });
  }, [
    interacted,
    correctSelected,
    done,
    lesson.id,
    lesson.xp,
    lesson.artifact.id,
  ]);

  function goPrev() {
    if (done) return;
    setStepIndex((prev) => Math.max(0, prev - 1));
  }

  function goNext() {
    if (done || steps.length === 0) return;
    const nextIndex = Math.min(stepIndex + 1, steps.length - 1);
    setStepIndex(nextIndex);
    if (nextIndex >= steps.length - 1) setReachedLast(true);
  }

  function reset() {
    awardedRef.current = false;
    setStepIndex(0);
    setReachedLast(steps.length <= 1);
    setSliderValue(slider?.defaultValue ?? 0);
    setSliderTouched(false);
    setSelectedId("");
    setDone(false);
    setAwarded(false);
  }

  return (
    <div className="crt min-h-screen">
      <div className="relative z-10 mx-auto flex min-h-screen max-w-6xl flex-col px-4 py-4 sm:px-6 sm:py-6">
        <header className="flex items-center justify-between gap-4 border-b-2 border-edge/60 pb-3">
          <div className="flex min-w-0 items-baseline gap-3">
            <Link
              href="/campus"
              className="pxfont shrink-0 text-[11px] tracking-[0.14em] text-accent hover:text-ink"
            >
              BENCH
            </Link>
            <span className="termfont truncate text-[15px] text-dim">
              curriculum · {mod?.verb ?? "learn"}
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <PipStatus
              compact
              state={pipState}
              label={
                done
                  ? "lesson logged"
                  : wrongSelected
                    ? "check the feedback"
                    : interacted
                      ? "lab done"
                      : "ready"
              }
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
                  {(level?.title.toLowerCase() ?? "curriculum") +
                    " · " +
                    lesson.moduleId +
                    " · lesson " +
                    String(lesson.order).padStart(2, "0")}
                </p>
                <h1 className="pxfont mt-3 text-[17px] leading-[1.6] text-ink sm:text-[19px]">
                  {lesson.title}
                </h1>
                <p className="termfont mt-3 text-[19px] leading-[1.35] text-dim">
                  {lesson.goal}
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
                  {lesson.task}
                </p>
              </div>

              {lesson.points.length > 0 ? (
                <div>
                  <p className="pxfont text-[8px] tracking-[0.14em] text-dim">
                    KEY POINTS
                  </p>
                  <ul className="termfont mt-2 flex flex-col gap-1.5 text-[16px] leading-snug text-dim">
                    {lesson.points.map((point) => (
                      <li key={point} className="flex gap-2">
                        <span aria-hidden="true" className="text-accent">
                          -
                        </span>
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              <div className="hairline" />

              <div>
                <p className="pxfont text-[8px] tracking-[0.14em] text-dim">
                  VISUAL STEPS
                </p>
                {steps.length > 0 && currentStep ? (
                  <>
                    <div className="mt-2 flex items-center justify-between gap-3">
                      <div
                        className="flex flex-wrap items-center gap-1.5"
                        aria-hidden="true"
                      >
                        {steps.map((step, index) => (
                          <span
                            key={`${step.heading}-${index}`}
                            className={`inline-block h-2.5 w-2.5 border-2 ${
                              index <= stepIndex
                                ? "border-accent bg-accent"
                                : "border-edge2 bg-transparent"
                            }`}
                          />
                        ))}
                      </div>
                      <span className="termfont shrink-0 text-[14px] text-edge2">
                        step {stepIndex + 1} / {steps.length}
                      </span>
                    </div>
                    <div
                      key={stepIndex}
                      className="log-reveal mt-2 border-2 border-edge bg-black/20 px-3 py-3"
                    >
                      <p className="termfont text-[19px] leading-tight text-ink">
                        {currentStep.heading}
                      </p>
                      <p className="termfont mt-2 whitespace-pre-line text-[17px] leading-snug text-dim">
                        {currentStep.body}
                      </p>
                    </div>
                    <div className="mt-3 flex gap-2">
                      <button
                        type="button"
                        onClick={goPrev}
                        disabled={done || stepIndex === 0}
                        className="pixel-btn pixel-btn--ghost min-h-[44px] flex-1"
                      >
                        Prev
                      </button>
                      <button
                        type="button"
                        onClick={goNext}
                        disabled={done || stepIndex >= steps.length - 1}
                        className="pixel-btn min-h-[44px] flex-1"
                      >
                        Next step
                      </button>
                    </div>
                  </>
                ) : (
                  <p className="termfont mt-2 text-[16px] leading-snug text-dim">
                    No steps for this lesson. Use the control below, then
                    answer the check.
                  </p>
                )}
              </div>

              {slider ? (
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <label
                      htmlFor="visual-slider"
                      className="pxfont text-[8px] tracking-[0.14em] text-dim"
                    >
                      {slider.label.toUpperCase()}
                    </label>
                    <span className="termfont border-2 border-edge2 bg-accent/10 px-2 py-0.5 text-[16px] text-accent">
                      {sliderValue}
                      {slider.unit ? ` ${slider.unit}` : ""}
                    </span>
                  </div>
                  <input
                    id="visual-slider"
                    type="range"
                    min={slider.min}
                    max={slider.max}
                    step={slider.step ?? 1}
                    value={sliderValue}
                    disabled={done}
                    onChange={(event) => {
                      setSliderValue(Number(event.target.value));
                      setSliderTouched(true);
                    }}
                    className="mt-1 min-h-[44px] w-full"
                    style={{ accentColor: "var(--accent)" }}
                  />
                  <div className="termfont flex items-center justify-between gap-2 text-[13px] text-edge2">
                    <span>
                      {slider.min}
                      {slider.unit ? ` ${slider.unit}` : ""}
                    </span>
                    <span>
                      {slider.max}
                      {slider.unit ? ` ${slider.unit}` : ""}
                    </span>
                  </div>
                  <p className="termfont mt-2 border-2 border-edge bg-black/20 px-3 py-2 text-[17px] leading-snug text-ink">
                    {sliderText}
                  </p>
                </div>
              ) : null}

              {!interacted && !done ? (
                <p className="termfont text-[15px] leading-snug text-dim">
                  {steps.length > 0 && !reachedLast
                    ? "Reach the last step to finish the lab."
                    : slider && !sliderTouched
                      ? "Move the slider at least once to finish the lab."
                      : "Finish the lab controls above first."}
                </p>
              ) : null}

              <div>
                <p className="pxfont text-[8px] tracking-[0.14em] text-dim">
                  CHECK YOURSELF
                </p>
                <p className="termfont mt-2 text-[18px] leading-[1.35] text-ink">
                  {lesson.check.prompt}
                </p>
                <div className="mt-3 flex flex-col gap-2">
                  {lesson.check.options.map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      disabled={done}
                      aria-pressed={selectedId === option.id}
                      className={`chip min-h-[44px] ${
                        selectedId === option.id ? "chip--active" : ""
                      }`}
                      onClick={() => setSelectedId(option.id)}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
                {selectedOption ? (
                  <p
                    aria-live="polite"
                    className={`termfont mt-2 text-[16px] leading-snug ${
                      selectedOption.correct ? "text-accent" : "text-amber"
                    }`}
                  >
                    {selectedOption.feedback}
                  </p>
                ) : null}
                {correctSelected && !interacted && !done ? (
                  <p className="termfont mt-1 text-[15px] leading-snug text-dim">
                    Correct. Finish the lab first — reach the last step and
                    move the slider if there is one — then this will log.
                  </p>
                ) : null}
              </div>

              <HintLadder lessonId={lesson.id} />

              <div className="mt-auto flex flex-col gap-3">
                <div className="hairline" />
                <div className="flex items-center justify-between gap-3">
                  <span className="kicker">reward</span>
                  <span className="termfont text-[18px] text-amber">
                    +{lesson.xp} xp
                  </span>
                </div>
                {sources.length > 0 ? (
                  <div>
                    <p className="pxfont text-[8px] tracking-[0.14em] text-dim">
                      SOURCES
                    </p>
                    <ul className="mt-2 flex flex-col gap-1.5">
                      {sources.map((source) => (
                        <li
                          key={source.id}
                          className="termfont text-[15px] leading-snug"
                        >
                          <a
                            href={source.url}
                            target="_blank"
                            rel="noreferrer"
                            className="min-h-[44px] text-ink underline decoration-edge2 underline-offset-4 hover:text-accent"
                          >
                            {source.title}
                          </a>{" "}
                          <span className="text-dim">
                            · {source.authority} · reviewed{" "}
                            {lesson.lastReviewed}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </div>
            </div>
          </section>

          <section className="pixel-panel flex min-h-[440px] flex-col overflow-hidden lg:min-h-[560px]">
            <div className="flex items-center justify-between border-b-2 border-edge/60 px-4 py-2.5 sm:px-5">
              <span className="pxfont text-[9px] tracking-[0.16em] text-dim">
                VISUAL LAB
              </span>
              <span className="termfont flex items-center gap-2 text-[14px] text-edge2">
                <span className="status-dot status-dot--on" />
                {done ? "logged" : interacted ? "lab done" : "in progress"}
              </span>
            </div>

            <div className="flex-1 overflow-y-auto p-4 sm:p-5">
              <div className="flex flex-col gap-4">
                {currentStep ? (
                  <div
                    key={`scene-${stepIndex}`}
                    className="log-reveal border-2 border-edge bg-black/15 px-3 py-3"
                  >
                    <p className="pxfont text-[8px] tracking-[0.14em] text-accent">
                      STEP {stepIndex + 1} / {steps.length}
                    </p>
                    <p className="termfont mt-2 text-[20px] leading-tight text-ink">
                      {currentStep.heading}
                    </p>
                    <p className="termfont mt-2 whitespace-pre-line text-[18px] leading-[1.4] text-dim">
                      {currentStep.body}
                    </p>
                  </div>
                ) : (
                  <div className="border-2 border-edge bg-black/15 px-3 py-3">
                    <p className="pxfont text-[8px] tracking-[0.14em] text-accent">
                      SCENE
                    </p>
                    <p className="termfont mt-2 text-[18px] leading-[1.4] text-dim">
                      {lesson.goal}
                    </p>
                  </div>
                )}
                {slider ? (
                  <div className="border-2 border-edge bg-black/15 px-3 py-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="pxfont text-[8px] tracking-[0.14em] text-accent">
                        {slider.label.toUpperCase()}
                      </span>
                      <span className="termfont text-[16px] text-accent">
                        {sliderValue}
                        {slider.unit ? ` ${slider.unit}` : ""}
                      </span>
                    </div>
                    <p className="termfont mt-2 text-[18px] leading-[1.35] text-ink">
                      {sliderText}
                    </p>
                    <p className="termfont mt-1 text-[14px] text-edge2">
                      {sliderTouched ? "slider moved" : "slider not moved yet"}
                    </p>
                  </div>
                ) : null}
                <div className="border-2 border-edge bg-black/15 px-3 py-3">
                  <p className="pxfont text-[8px] tracking-[0.14em] text-dim">
                    LAB STATE
                  </p>
                  <p className="termfont mt-2 flex items-center gap-2 text-[16px] text-dim">
                    <span
                      className={`status-dot ${
                        steps.length === 0 || reachedLast
                          ? "status-dot--on"
                          : ""
                      }`}
                    />
                    {steps.length === 0
                      ? "no steps in this lesson"
                      : reachedLast
                        ? "last step reached"
                        : `steps: ${stepIndex + 1} of ${steps.length}`}
                  </p>
                  {slider ? (
                    <p className="termfont mt-1 flex items-center gap-2 text-[16px] text-dim">
                      <span
                        className={`status-dot ${
                          sliderTouched ? "status-dot--on" : ""
                        }`}
                      />
                      slider {sliderTouched ? "moved" : "not moved yet"}
                    </p>
                  ) : null}
                </div>
              </div>
            </div>

            <div className="border-t-2 border-edge/70 px-4 py-3 sm:px-5">
              {done ? (
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between border-2 border-edge2 bg-accent/10 px-3 py-2.5">
                    <span className="stamp termfont text-[16px] text-accent">
                      {awarded ? "lesson complete · new xp" : "already completed"}
                    </span>
                    <span className="pxfont shrink-0 text-[9px] text-ink">
                      +{lesson.xp} XP
                    </span>
                  </div>
                  <div className="border-2 border-edge bg-black/20 px-3 py-2.5">
                    <p className="termfont text-[13px] uppercase tracking-[0.12em] text-dim">
                      notebook item
                    </p>
                    <p className="termfont mt-1 text-[19px] text-ink">
                      {lesson.artifact.name}
                    </p>
                    <p className="termfont text-[15px] text-dim">
                      {lesson.artifact.note}
                    </p>
                  </div>
                  {next ? (
                    <Link
                      href={`/learn/${next.id}`}
                      className="pixel-btn min-h-[44px] w-full"
                    >
                      Next lesson · {next.title}
                    </Link>
                  ) : (
                    <Link
                      href="/campus"
                      className="pixel-btn min-h-[44px] w-full"
                    >
                      Back to campus
                    </Link>
                  )}
                  <ShareButton
                    text={`I completed a lesson on Bench — ${lesson.title}.`}
                    label="Share the lesson"
                  />
                  <button
                    type="button"
                    onClick={reset}
                    className="termfont min-h-[44px] text-center text-[15px] text-dim underline decoration-edge2 underline-offset-4 hover:text-ink"
                  >
                    replay lesson
                  </button>
                </div>
              ) : (
                <p className="termfont text-[15px] leading-snug text-dim">
                  {interacted
                    ? "Lab finished. Pick the correct check answer to log the lesson."
                    : "Work through the steps, then answer the check."}
                </p>
              )}
            </div>
          </section>
        </main>

        <footer className="flex flex-col gap-2 border-t-2 border-edge/60 pt-3">
          <div className="flex items-center justify-between gap-4">
            <span className="termfont text-[14px] text-edge2">
              {done
                ? `${lesson.artifact.name} — ${lesson.artifact.note}`
                : lesson.goal}
            </span>
            <span className="termfont shrink-0 text-[14px] text-edge2">
              lesson {String(lesson.order).padStart(2, "0")}
            </span>
          </div>
          <LegalLinks />
        </footer>
      </div>
    </div>
  );
}
