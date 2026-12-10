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

type Tab = "js" | "python";

type WorkerMessage = {
  type?: string;
  line?: string;
  logs?: string[];
  message?: string;
};

export function CodeLabPlayer({ lesson }: { lesson: CurrLesson }) {
  const progress = useProgress();
  const mod = moduleById(lesson.moduleId);
  const level = mod ? levelById(mod.levelId) : undefined;
  const next = nextCurrLesson(lesson.id);
  const alreadyDone = progress.completed.includes(lesson.id);
  const initialJs = lesson.code?.js ?? "";
  const pythonCode = lesson.code?.python ?? "";
  const expectedOutput = lesson.code?.expectedOutput?.trim() ?? "";
  const pythonTrace = expectedOutput
    ? expectedOutput
    : (lesson.deepDive ??
      "Read the Python line by line. It shows the same idea as the JavaScript, without running here.");

  const [tab, setTab] = useState<Tab>("js");
  const [codeText, setCodeText] = useState(initialJs);
  const [outputLines, setOutputLines] = useState<string[]>([]);
  const [runError, setRunError] = useState("");
  const [busy, setBusy] = useState(false);
  const [interacted, setInteracted] = useState(false);
  const [selectedId, setSelectedId] = useState("");
  const [done, setDone] = useState(false);
  const [awarded, setAwarded] = useState(false);
  const awardedRef = useRef(false);
  const workerRef = useRef<Worker | null>(null);

  const selectedOption = lesson.check.options.find(
    (option) => option.id === selectedId,
  );
  const correctSelected = selectedOption?.correct ?? false;
  const wrongSelected = Boolean(selectedOption && !selectedOption.correct);

  const pipState = done
    ? "success"
    : busy
      ? "working"
      : runError || wrongSelected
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

  useEffect(() => {
    return () => {
      workerRef.current?.terminate();
      workerRef.current = null;
    };
  }, []);

  function runJs() {
    if (busy || done) return;

    if (!codeText.trim()) {
      setOutputLines([]);
      setRunError("Write some JavaScript first, then run it.");
      setInteracted(false);
      return;
    }

    setBusy(true);
    setRunError("");
    setOutputLines([]);
    setInteracted(false);

    const collected: string[] = [];
    let settled = false;
    let worker: Worker | null = null;
    let url = "";
    let timer: ReturnType<typeof setTimeout> | undefined;

    const finishRun = (lines: string[], errorMessage?: string) => {
      if (settled) return;
      settled = true;
      if (timer) clearTimeout(timer);
      worker?.terminate();
      if (workerRef.current === worker) workerRef.current = null;
      if (url) URL.revokeObjectURL(url);
      setBusy(false);

      if (errorMessage) {
        setOutputLines(lines);
        setRunError(errorMessage);
        setInteracted(false);
        return;
      }

      setOutputLines(lines);
      const joined = lines.join("\n").trim();
      const success = expectedOutput
        ? joined.includes(expectedOutput)
        : joined.length > 0;
      setInteracted(success);
      if (!success) {
        setRunError(
          expectedOutput
            ? "Ran, but the output does not match the expected output yet. Edit the code and try again."
            : "Ran, but nothing was printed. Add a console.log and try again.",
        );
      }
    };

    try {
      if (typeof Worker === "undefined") {
        throw new Error("Workers are not available in this browser.");
      }

      const workerSource = [
        "const __logs = [];",
        "function __fmt(args) { return args.map(function (a) { if (typeof a === 'string') return a; try { var s = JSON.stringify(a); return s === undefined ? String(a) : s; } catch (e) { return String(a); } }).join(' '); }",
        "console.log = function () { var line = __fmt(Array.prototype.slice.call(arguments)); __logs.push(line); postMessage({ type: 'log', line: line }); };",
        "console.info = console.log;",
        "console.warn = console.log;",
        "console.error = console.log;",
        "try {",
        codeText,
        "postMessage({ type: 'done', logs: __logs });",
        "} catch (e) { postMessage({ type: 'error', message: e && e.message ? e.message : String(e), logs: __logs }); }",
      ].join("\n");

      url = URL.createObjectURL(
        new Blob([workerSource], { type: "text/javascript" }),
      );
      worker = new Worker(url);
      workerRef.current = worker;

      timer = setTimeout(() => {
        finishRun(
          collected,
          "Run timed out after 3 seconds. Check for an endless loop, then try again.",
        );
      }, 3000);

      worker.onmessage = (event: MessageEvent<WorkerMessage>) => {
        const data = event.data;
        if (!data) return;
        if (data.type === "log" && typeof data.line === "string") {
          collected.push(data.line);
          setOutputLines([...collected]);
        } else if (data.type === "done") {
          finishRun(Array.isArray(data.logs) ? data.logs : collected);
        } else if (data.type === "error") {
          finishRun(
            Array.isArray(data.logs) ? data.logs : collected,
            data.message || "The code threw an error.",
          );
        }
      };

      worker.onerror = (event: ErrorEvent) => {
        finishRun(collected, event.message || "The worker failed to run.");
      };
    } catch {
      finishRun(
        collected,
        "Could not start a worker to run this code. Try again in a browser with Worker support.",
      );
    }
  }

  function reset() {
    workerRef.current?.terminate();
    workerRef.current = null;
    awardedRef.current = false;
    setTab("js");
    setCodeText(initialJs);
    setOutputLines([]);
    setRunError("");
    setBusy(false);
    setInteracted(false);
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
                  : busy
                    ? "running"
                    : runError || wrongSelected
                      ? "check the output"
                      : interacted
                        ? "run passed"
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
                  CODE LAB
                </p>
                <div className="mt-2 flex gap-2" role="group" aria-label="Language">
                  <button
                    type="button"
                    aria-pressed={tab === "js"}
                    disabled={done || busy}
                    onClick={() => setTab("js")}
                    className={`chip min-h-[44px] flex-1 ${
                      tab === "js" ? "chip--active" : ""
                    }`}
                  >
                    JavaScript
                  </button>
                  <button
                    type="button"
                    aria-pressed={tab === "python"}
                    disabled={done || busy}
                    onClick={() => setTab("python")}
                    className={`chip min-h-[44px] flex-1 ${
                      tab === "python" ? "chip--active" : ""
                    }`}
                  >
                    Python
                  </button>
                </div>

                {tab === "js" ? (
                  <div className="mt-3 flex flex-col gap-2">
                    <label
                      htmlFor="code-lab-js"
                      className="pxfont text-[8px] tracking-[0.14em] text-dim"
                    >
                      JAVASCRIPT — EDIT AND RUN
                    </label>
                    <textarea
                      id="code-lab-js"
                      value={codeText}
                      disabled={done || busy}
                      rows={10}
                      spellCheck={false}
                      autoCapitalize="off"
                      autoCorrect="off"
                      onChange={(event) => {
                        setCodeText(event.target.value);
                        setInteracted(false);
                        setRunError("");
                      }}
                      className="termfont min-h-[180px] w-full resize-y border-2 border-edge bg-black/25 px-3 py-2 text-[16px] leading-snug text-ink outline-none focus-visible:border-accent"
                    />
                    <div className="flex items-center justify-between gap-3">
                      <button
                        type="button"
                        disabled={done || busy}
                        onClick={() => {
                          setCodeText(initialJs);
                          setOutputLines([]);
                          setRunError("");
                          setInteracted(false);
                        }}
                        className="termfont min-h-[44px] text-[15px] text-dim underline decoration-edge2 underline-offset-4 hover:text-ink"
                      >
                        reset code
                      </button>
                      {interacted ? (
                        <span className="termfont text-[14px] text-accent">
                          run passed
                        </span>
                      ) : null}
                    </div>
                    <button
                      type="button"
                      onClick={runJs}
                      disabled={busy || done}
                      className="pixel-btn min-h-[44px] w-full"
                    >
                      {busy ? "running…" : "Run JavaScript"}
                    </button>
                  </div>
                ) : (
                  <div className="mt-3 flex flex-col gap-2">
                    <p className="pxfont text-[8px] tracking-[0.14em] text-dim">
                      PYTHON — READ ONLY
                    </p>
                    <pre className="termfont max-h-[320px] overflow-auto whitespace-pre border-2 border-edge bg-black/25 px-3 py-2.5 text-[16px] leading-snug text-ink">
                      {pythonCode || lesson.deepDive || "No Python shown for this lesson."}
                    </pre>
                    <p className="termfont border-2 border-edge bg-black/20 px-3 py-2 text-[15px] leading-snug text-dim">
                      trace · {pythonTrace}
                    </p>
                    <p className="termfont text-[14px] text-edge2">
                      Python is not executed here. Switch to JavaScript and
                      run it to finish the lab.
                    </p>
                  </div>
                )}
              </div>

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
                    Correct. Run the JavaScript successfully first, then this
                    will log.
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
                CODE LAB
              </span>
              <span className="termfont flex items-center gap-2 text-[14px] text-edge2">
                <span className="status-dot status-dot--on" />
                {tab === "python" ? "python" : busy ? "running" : "javascript"}
              </span>
            </div>

            <div className="flex-1 overflow-y-auto p-4 sm:p-5">
              {tab === "python" ? (
                <div className="flex flex-col gap-4">
                  <div className="log-reveal border-2 border-edge bg-black/15 px-3 py-3">
                    <p className="pxfont text-[8px] tracking-[0.14em] text-accent">
                      TRACE
                    </p>
                    <p className="termfont mt-2 whitespace-pre-line text-[18px] leading-[1.4] text-ink">
                      {pythonTrace}
                    </p>
                  </div>
                  <div className="border-2 border-edge bg-black/15 px-3 py-3">
                    <p className="pxfont text-[8px] tracking-[0.14em] text-dim">
                      PYTHON
                    </p>
                    <pre className="termfont mt-2 max-h-[320px] overflow-auto whitespace-pre text-[16px] leading-snug text-dim">
                      {pythonCode || lesson.deepDive || "No Python shown for this lesson."}
                    </pre>
                  </div>
                  <p className="termfont text-[16px] leading-snug text-dim">
                    Python does not execute in this lab. Use the trace above,
                    then run the JavaScript tab.
                  </p>
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  {outputLines.length === 0 && !runError && !busy ? (
                    <div className="flex flex-col gap-3">
                      <p className="termfont text-[19px] leading-[1.35] text-dim">
                        Edit the JavaScript, then run it. Printed output will
                        appear here.
                      </p>
                      <p className="termfont text-[16px] text-edge2">
                        {expectedOutput
                          ? "Aim for the expected output below."
                          : "Any printed output counts for this run."}
                      </p>
                    </div>
                  ) : null}
                  {busy && outputLines.length === 0 ? (
                    <p className="termfont text-[17px] text-dim">running…</p>
                  ) : null}
                  {outputLines.length > 0 ? (
                    <div className="log-reveal border-2 border-edge bg-black/15 px-3 py-3">
                      <p className="pxfont text-[8px] tracking-[0.14em] text-accent">
                        OUTPUT
                      </p>
                      <div className="mt-2 flex flex-col gap-1">
                        {outputLines.map((line, index) => (
                          <p
                            key={`${index}-${line}`}
                            className="termfont whitespace-pre-wrap break-words text-[18px] leading-[1.35] text-ink"
                          >
                            {line || " "}
                          </p>
                        ))}
                      </div>
                    </div>
                  ) : null}
                  {runError ? (
                    <p
                      aria-live="polite"
                      className="termfont border-2 border-red/60 bg-red/5 px-3 py-2.5 text-[16px] leading-snug text-red"
                    >
                      {runError}
                    </p>
                  ) : null}
                  {interacted ? (
                    <p className="termfont border-2 border-edge2 bg-accent/10 px-3 py-2.5 text-[16px] leading-snug text-accent">
                      Run succeeded.
                      {expectedOutput
                        ? " Output includes the expected output."
                        : " Output was printed."}{" "}
                      Now pick the correct check answer to log the lesson.
                    </p>
                  ) : null}
                  {expectedOutput ? (
                    <div className="border-2 border-edge bg-black/15 px-3 py-3">
                      <p className="pxfont text-[8px] tracking-[0.14em] text-dim">
                        EXPECTED OUTPUT
                      </p>
                      <p className="termfont mt-2 whitespace-pre-line text-[17px] leading-[1.35] text-dim">
                        {expectedOutput}
                      </p>
                    </div>
                  ) : null}
                </div>
              )}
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
                  {tab === "python"
                    ? "Reading Python. Switch to JavaScript to run the lab."
                    : interacted
                      ? "Run passed. Pick the correct check answer to log the lesson."
                      : "Run the JavaScript, then answer the check."}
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
