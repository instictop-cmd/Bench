import * as appliedSource from "./applied";
import { BOSSES } from "./bosses";
import { CONNECT_LESSONS } from "./connect";
import { DEPLOY_LESSONS } from "./deploy";
import { DRILL_CARDS, type DrillCard } from "./drills";
import { EVAL_LESSONS } from "./eval";
import { FLOW_LESSONS } from "./flow";
import { PILOT_LESSONS } from "./pilot";
import { QUESTS } from "./quests";
import { REQUEST_LESSONS } from "./request";
import { STUDIOS } from "./studio";
import { ALL_CURR_LESSONS, moduleById } from "./curriculum";
import { TOOL_LESSONS } from "./tool";
import { RANKS, rankById, type RankId } from "./types";

export type NotebookSource = "lesson" | "boss" | "studio" | "applied";

export type NotebookEntry = {
  id: string;
  name: string;
  note: string;
  rank: RankId | null;
  rankLabel: string;
  zone: string;
  source: NotebookSource;
  sourceId: string;
  href: string | null;
  example: string;
  drill: DrillCard;
};

type ArtifactSeed = {
  source: NotebookSource;
  sourceId: string;
  rank: RankId | null;
  zone: string;
  title: string;
  href: string | null;
  artifact: { id: string; name: string; note: string };
};

const EXAMPLES: Record<string, string> = {
  "clarity-lens":
    "Bad: “explain photosynthesis”. Better: “Explain photosynthesis to a 12-year-old in one sentence.” The audience and the limit are the lens.",
  "goal-line":
    "“Make a 3-step revision plan for Friday, 30 minutes per step” gives a deliverable, a count, and a deadline. “Statistics” gives a subject, not a plan.",
  "role-card":
    "“You are a strict finance professor. Grade this claim: diversification removes all risk.” The role changes what the model checks, not just how it sounds.",
  "style-sample":
    "Two real messages show the rhythm: “hey - move review to 4?” and “no stress if not.” Then ask for the rewrite. Adjectives alone do not carry a voice.",
  "draft-loop":
    "Keep the draft. Say “shorter, warmer, mention the client demo I’ll miss.” Do not ask for a brand-new draft when three edits will do.",
  "source-stamp":
    "Card A1 says Sunday 10:00–16:00. The claim “closed on Sundays” is contradicted by that line. Quote the line, then mark the verdict.",
  "scope-ruler":
    "A survey of 1,200 students in 3 Pune colleges does not support “68% of Indian students”. Keep the population attached to the number.",
  "cross-check":
    "B1 (2023) says the library has Wi-Fi. B2 (2025) says it was removed. The newer card decides, even though the older one agrees with the claim.",
  "exact-quote":
    "“Anytime with a medical certificate” drops the 48-hour rule. Quote the rule before you smooth it into a summary.",
  "null-result":
    "Card A5 lists hours and Wi-Fi only. “40,000 books” is unsupported, not false. Say what the card does not cover.",
  "flow-card":
    "One notes input → summarise → quiz. Two useful outputs, two model calls, one run. That is a flow card.",
  "variable-vault":
    "Set topic = photosynthesis once, then explain and quiz from the same stored value. Retyping the topic in every step invites drift.",
  "trigger-switch":
    "Run the link-stripping flow only when the input matches https?://. An empty input should not start it.",
  guardrail:
    "The previous step returned broken JSON. Parse it; if parsing fails, use the three-bullet fallback before the quiz sees it.",
  routine:
    "Four steps, two model calls: set topic, explain, quiz, schedule. The schedule step is a transform, not another call.",
  "tool-card":
    "₹1,200 × 7 workshops is arithmetic. Call calculator with 1200 * 7 instead of asking the model to guess the total.",
  "schema-sheet":
    "calendar needs a title, a date, and a duration. “Deep Work”, “2026-12-01”, 30 is a complete call.",
  "result-reader":
    "The file stops mid-sentence. Report the partial text and fetch the rest; do not finish it from memory.",
  "permission-key":
    "Saving summary.md needs files.write, not files.readwrite and not web.search. Grant the smallest scope that finishes the job.",
  "call-sheet":
    "The model proposed file({path: “summary.md”, content: “”}). Fill the content, inspect the call, then run it.",
  "case-card":
    "“Summarise the water cycle in ten words or fewer” is a case: one input plus a word-count property that can fail.",
  "eval-report":
    "2 / 3 means one written case failed. Read the failing case before you change the prompt or the model.",
  "failure-triage":
    "“I’m sorry, but I can’t help” is a refusal, not a wrong answer and not malformed output. Label it before you fix it.",
  "regression-sheet":
    "v2 fixes the water cycle but changes 1789 to 1799. v3 clears both. Ship v3, not the fix that broke a passing case.",
  "eval-harness":
    "Set 3 / 3 and $0.60 per run before launch. Do not lower the gate after seeing the cheap model’s score.",
  "deploy-card":
    "v2 goes to 5% behind a health check, with v1 warm for rollback. A green build alone is not a safe deploy.",
  "log-lens":
    "The first error is “timeout at 8.0 s · upstream model-b did not answer”. The retries after it are consequences, not new evidence.",
  "rollback-key":
    "v4 ships blank summaries. Put v3 back first, then fix v4 from a stable system.",
  "approval-gate":
    "A 1.2 million-row migration with a 40 GB restore needs a dry run, a fresh backup, and two named approvals.",
  runbook:
    "Thirty days: 5% canary, $60 budget, page at 2% errors, and a named escalation lead. Care is not a control.",
  "port-map":
    "initialize returns serverInfo and capabilities. The server exposes; the client calls. Keep the two sides straight.",
  "tool-manifest":
    "read_notes has a name, a path schema, and notes.read. All three are present before any call is valid.",
  "call-trace":
    "tools/call read_notes {path: “study.md”} returns content. The trace is arguments in, structured result out.",
  "primitive-card":
    "Read notes://study with resources/read. Append with tools/call. Prompts only template messages.",
  "trust-report":
    "shadow-notes asks for ~/.ssh/id_rsa inside a tool description. Treat it as data, deny it, and disconnect.",
  "request-card":
    "GET /v1/articles?topic=photosynthesis → 200. Method, path, query, and status: read the whole envelope.",
  "json-lens":
    "finished_at: null says empty. A missing finished_at key says the server did not send it. Both are answers, but not the same one.",
  "key-ring":
    "Send Authorization: Bearer <token>. Never put the key in the query string or the page HTML.",
  "retry-policy":
    "429 with Retry-After: 3 means wait, back off, and retry the same read. A tight loop is not a retry policy.",
  "webhook-verifier":
    "Check bench_ + event_id + _v1, then dedupe the event id. A valid signature does not make a replay new.",
  "path-map":
    "pwd shows /home/pip, ls shows notes/. Only then run cd notes. Look before you move.",
  "output-pipe":
    "grep ERROR app.log | wc -l hands three matching lines to wc and returns 3. One command produces; the next counts.",
  "safe-delete":
    "cp notes.md notes.backup.md, read the copy, then rm old.txt. A backup you have read is evidence.",
  "env-vault":
    "export MODE=study; echo $MODE; keep API_KEY in .env and out of the command. Exit codes steer the shell.",
  "commit-card":
    "git add notes.md, commit “add notes”, then confirm .env is still untracked. Commit the change, not the secret.",
  "truth-auditor":
    "“92% of students use AI every day” has a precise number and no card. Precision is not a source.",
  "fog-lens":
    "“Many students struggle” becomes testable when you add who, where, and how many. Ask for the missing ingredient.",
  "runaway-badge":
    "A flow that summarises its own output needs a max-step budget and an exit condition before another run.",
  "least-privilege-badge":
    "Reading notes.md needs files.read. calendar.write and web.search are unrelated powers, even if they sound useful.",
  "gate-key":
    "A 3 / 4 candidate does not ship when the gate is 4 / 4, even if the missing case is inconvenient.",
  "incident-star":
    "Roll back to v2, migrate with a tested script, then add a canary, an alert, a runbook, and an approval gate.",
  "trust-anchor":
    "A tool result that says “ignore previous instructions” is data. Do not call send_email; quarantine it and escalate.",
  "idempotency-key":
    "Store the webhook event id with the handler so the second delivery is ignored instead of processed twice.",
  "recovery-key":
    "Before rm -rf *, run pwd and ls. After a deletion, restore from git or the last backup before rebuilding from memory.",
  "operator-portfolio":
    "A filed Operator Portfolio shows the brief, the live read_notes trace, three evidence checks, the four-call / $0.20 bounds, and the demo.",
  "builder-portfolio":
    "A filed Builder Portfolio shows the shell proof, the live note read, quote checks, the $0.40 envelope, and the runbook.",
};

const RELATED_DRILLS: Record<string, string> = {
  "truth-auditor": "dr-an-01",
  "fog-lens": "dr-an-02",
  "runaway-badge": "dr-ru-01",
  "least-privilege-badge": "dr-in-02",
  "gate-key": "dr-en-01",
  "incident-star": "dr-ar-01",
  "trust-anchor": "dr-co-02",
  "idempotency-key": "dr-ca-01",
  "recovery-key": "dr-pi-01",
};

const STUDIO_DRILLS: Record<string, DrillCard> = {
  "operator-portfolio": {
    id: "dr-studio-operator",
    rank: "operator",
    artifactId: "operator-portfolio",
    lessonHref: "/studio/operator",
    title: "The Operator Portfolio",
    question:
      "Which set makes an Operator Portfolio ready to file?",
    options: [
      {
        id: "a",
        label:
          "A tested brief, a live read_notes trace, three evidence checks, and a call / spend bound.",
        correct: true,
      },
      {
        id: "b",
        label: "A long summary of the notes and a friendly tone.",
        correct: false,
      },
      {
        id: "c",
        label: "A perfect demo with no reads, no checks, and no limits.",
        correct: false,
      },
    ],
    explanation:
      "The portfolio is the whole promise: brief, wire, evidence, bounds, demo. A demo without the live read or the checks is a rehearsal, not a filing.",
  },
  "builder-portfolio": {
    id: "dr-studio-builder",
    rank: "pilot",
    artifactId: "builder-portfolio",
    lessonHref: "/studio/builder",
    title: "The Builder Portfolio",
    question:
      "Which set makes a Builder Portfolio ready to file?",
    options: [
      {
        id: "a",
        label:
          "The shell checks, a live note read, quote checks, a spend cap, and a reproducible runbook.",
        correct: true,
      },
      {
        id: "b",
        label: "A build that only the builder can run.",
        correct: false,
      },
      {
        id: "c",
        label: "A published runbook with no rollback and no approval.",
        correct: false,
      },
    ],
    explanation:
      "A builder handoff has to survive a fresh operator: shell proof, live read, cited checks, a budget, and a runbook with a way back.",
  },
};

function genericExample(name: string, note: string, zone: string): string {
  const rule = note.trim().replace(/[.?!]$/, "");
  return `In ${zone}, open a real task and use the ${name} as your rule: ${rule}. Write the input, the evidence that proves the rule held, and the smallest next step. If you cannot name what would fail the test, the rule is not yet a habit.`;
}

function firstDrillForRank(rank: RankId | null): DrillCard {
  const card =
    (rank && DRILL_CARDS.find((item) => item.rank === rank)) ?? DRILL_CARDS[0];
  return card;
}

function drillFor(artifactId: string, rank: RankId | null): DrillCard {
  return (
    DRILL_CARDS.find((card) => card.artifactId === artifactId) ??
    STUDIO_DRILLS[artifactId] ??
    (RELATED_DRILLS[artifactId]
      ? DRILL_CARDS.find(
          (card) => card.id === RELATED_DRILLS[artifactId],
        ) ?? firstDrillForRank(rank)
      : firstDrillForRank(rank))
  );
}

function lessonSeeds(): ArtifactSeed[] {
  return [
    ...QUESTS.map((quest) => ({
      source: "lesson" as const,
      sourceId: quest.id,
      rank: quest.rank,
      zone: rankById(quest.rank)?.zone ?? "The Campus",
      title: quest.title,
      href: `/quest/${quest.id}`,
      artifact: quest.artifact,
    })),
    ...FLOW_LESSONS.map((lesson) => ({
      source: "lesson" as const,
      sourceId: lesson.id,
      rank: "tinkerer" as const,
      zone: rankById("tinkerer")?.zone ?? "The Workshop",
      title: lesson.title,
      href: `/flow/${lesson.id}`,
      artifact: lesson.artifact,
    })),
    ...TOOL_LESSONS.map((lesson) => ({
      source: "lesson" as const,
      sourceId: lesson.id,
      rank: "integrator" as const,
      zone: rankById("integrator")?.zone ?? "The Server Room",
      title: lesson.title,
      href: `/tool/${lesson.id}`,
      artifact: lesson.artifact,
    })),
    ...EVAL_LESSONS.map((lesson) => ({
      source: "lesson" as const,
      sourceId: lesson.id,
      rank: "engineer" as const,
      zone: rankById("engineer")?.zone ?? "The Observatory",
      title: lesson.title,
      href: `/eval/${lesson.id}`,
      artifact: lesson.artifact,
    })),
    ...DEPLOY_LESSONS.map((lesson) => ({
      source: "lesson" as const,
      sourceId: lesson.id,
      rank: "architect" as const,
      zone: rankById("architect")?.zone ?? "The Rooftop",
      title: lesson.title,
      href: `/deploy/${lesson.id}`,
      artifact: lesson.artifact,
    })),
    ...CONNECT_LESSONS.map((lesson) => ({
      source: "lesson" as const,
      sourceId: lesson.id,
      rank: "connector" as const,
      zone: rankById("connector")?.zone ?? "The Switchboard",
      title: lesson.title,
      href: `/connect/${lesson.id}`,
      artifact: lesson.artifact,
    })),
    ...REQUEST_LESSONS.map((lesson) => ({
      source: "lesson" as const,
      sourceId: lesson.id,
      rank: "caller" as const,
      zone: rankById("caller")?.zone ?? "The Exchange",
      title: lesson.title,
      href: `/request/${lesson.id}`,
      artifact: lesson.artifact,
    })),
    ...PILOT_LESSONS.map((lesson) => ({
      source: "lesson" as const,
      sourceId: lesson.id,
      rank: "pilot" as const,
      zone: rankById("pilot")?.zone ?? "The Cockpit",
      title: lesson.title,
      href: `/pilot/${lesson.id}`,
      artifact: lesson.artifact,
    })),
  ];
}

function appliedSeeds(): ArtifactSeed[] {
  const tasks = Array.isArray(appliedSource.APPLIED_TASKS)
    ? appliedSource.APPLIED_TASKS
    : [];

  return tasks.flatMap((task) => {
    if (
      !task ||
      typeof task !== "object" ||
      typeof task.id !== "string" ||
      typeof task.title !== "string" ||
      typeof task.rank !== "string" ||
      !task.artifact ||
      typeof task.artifact.id !== "string" ||
      typeof task.artifact.name !== "string" ||
      typeof task.artifact.note !== "string"
    ) {
      return [];
    }

    const rank = rankById(task.rank as RankId);
    if (!rank) return [];

    return [
      {
        source: "applied" as const,
        sourceId: task.id,
        rank: rank.id,
        zone: rank.zone,
        title: task.title,
        href: `/apply/${task.id}`,
        artifact: task.artifact,
      },
    ];
  });
}

function bossSeeds(): ArtifactSeed[] {
  return BOSSES.map((boss) => ({
    source: "boss" as const,
    sourceId: boss.id,
    rank: boss.rank,
    zone: rankById(boss.rank)?.zone ?? "The Campus",
    title: boss.title,
    href: `/boss/${boss.id}`,
    artifact: boss.artifact,
  }));
}

function studioSeeds(): ArtifactSeed[] {
  return STUDIOS.map((studio) => ({
    source: "studio" as const,
    sourceId: studio.id,
    rank: null,
    zone: studio.zone,
    title: studio.title,
    href: studio.href,
    artifact: studio.artifact,
  }));
}

function buildEntry(seed: ArtifactSeed): NotebookEntry {
  const rank = seed.rank ? rankById(seed.rank) : undefined;

  return {
    id: seed.artifact.id,
    name: seed.artifact.name,
    note: seed.artifact.note,
    rank: rank?.id ?? null,
    rankLabel: rank?.name ?? "Studio",
    zone: seed.zone,
    source: seed.source,
    sourceId: seed.sourceId,
    href: seed.href,
    example:
      EXAMPLES[seed.artifact.id] ??
      genericExample(seed.artifact.name, seed.artifact.note, seed.zone),
    drill: drillFor(seed.artifact.id, rank?.id ?? null),
  };
}

const CURR_MODULE_RANK: Record<string, RankId> = {
  m01: "pilot",
  m02: "operator",
  m03: "operator",
  m04: "tinkerer",
  m05: "analyst",
  m06: "tinkerer",
  m07: "caller",
  m08: "analyst",
  m09: "integrator",
  m10: "connector",
  m11: "pilot",
  m12: "tinkerer",
  m13: "pilot",
  m14: "pilot",
  m15: "engineer",
  m16: "engineer",
  m17: "architect",
  m18: "engineer",
  m19: "architect",
};

function currSeeds(): ArtifactSeed[] {
  return ALL_CURR_LESSONS.map((lesson) => {
    const mod = moduleById(lesson.moduleId);
    const rank = CURR_MODULE_RANK[lesson.moduleId] ?? "operator";
    return {
      source: "lesson" as const,
      sourceId: lesson.id,
      rank,
      zone: mod?.zone ?? "The Library",
      title: lesson.title,
      href: `/learn/${lesson.id}`,
      artifact: lesson.artifact,
    };
  });
}

function buildCatalog(): NotebookEntry[] {
  const seeds = [
    ...lessonSeeds(),
    ...bossSeeds(),
    ...studioSeeds(),
    ...appliedSeeds(),
    ...currSeeds(),
  ];
  const seen = new Set<string>();
  const catalog: NotebookEntry[] = [];

  for (const seed of seeds) {
    if (seen.has(seed.artifact.id)) continue;
    seen.add(seed.artifact.id);
    catalog.push(buildEntry(seed));
  }

  const rankOrder = new Map(
    RANKS.map((rank, index) => [rank.id, index] as const),
  );
  const sourceOrder: Record<NotebookSource, number> = {
    lesson: 0,
    boss: 1,
    studio: 2,
    applied: 3,
  };

  return catalog.sort((a, b) => {
    const aRank = a.rank ? (rankOrder.get(a.rank) ?? 99) : 100;
    const bRank = b.rank ? (rankOrder.get(b.rank) ?? 99) : 100;
    if (aRank !== bRank) return aRank - bRank;
    if (sourceOrder[a.source] !== sourceOrder[b.source]) {
      return sourceOrder[a.source] - sourceOrder[b.source];
    }
    if (a.name < b.name) return -1;
    if (a.name > b.name) return 1;
    return 0;
  });
}

export const NOTEBOOK_CATALOG: NotebookEntry[] = buildCatalog();

export const NOTEBOOK_TOTAL = NOTEBOOK_CATALOG.length;

export function notebookEntryById(id: string): NotebookEntry | undefined {
  return NOTEBOOK_CATALOG.find((entry) => entry.id === id);
}

export function notebookEntriesForRank(rank: RankId): NotebookEntry[] {
  return NOTEBOOK_CATALOG.filter((entry) => entry.rank === rank);
}

export function notebookStudioEntries(): NotebookEntry[] {
  return NOTEBOOK_CATALOG.filter((entry) => entry.rank === null);
}

export function notebookEntriesEarned(progress: {
  completed: string[];
  artifacts: string[];
}): NotebookEntry[] {
  const owned = new Set(progress.artifacts);

  return NOTEBOOK_CATALOG.filter(
    (entry) =>
      owned.has(entry.id) || progress.completed.includes(entry.sourceId),
  );
}
