import { rankUnlocked } from "./course";
import { RANKS, type RankId } from "./types";

export type DrillOption = {
  id: string;
  label: string;
  correct: boolean;
};

export type DrillCard = {
  id: string;
  rank: RankId;
  artifactId: string;
  lessonHref: string;
  title: string;
  question: string;
  options: DrillOption[];
  explanation: string;
};

export type DrillSession = {
  version: 1;
  day: string;
  cardIds: string[];
  correct: number;
  picks: Record<string, string>;
};

export const DRILL_KEY = "bench.drill.v1";
export const DRILL_EVENT = "bench:drill";
export const DRILL_SIZE = 3;

export const DRILL_CARDS: DrillCard[] = [
  {
    id: "dr-op-01",
    rank: "operator",
    artifactId: "clarity-lens",
    lessonHref: "/quest/op-01",
    title: "The Clarity Lens",
    question:
      "A learner asks “explain photosynthesis” and gets a textbook paragraph. Which rewrite adds an audience and a limit?",
    options: [
      {
        id: "a",
        label:
          "Explain photosynthesis to a 12-year-old in one sentence.",
        correct: true,
      },
      { id: "b", label: "Explain photosynthesis more.", correct: false },
      {
        id: "c",
        label: "Explain everything about biology.",
        correct: false,
      },
    ],
    explanation:
      "The Clarity Lens is an audience plus a limit. “12-year-old” names the reader; “one sentence” caps the answer. The other options change the subject or ask for more, not less.",
  },
  {
    id: "dr-op-02",
    rank: "operator",
    artifactId: "goal-line",
    lessonHref: "/quest/op-02",
    title: "The Goal Line",
    question:
      "Which request names a deliverable, a count, and a deadline?",
    options: [
      { id: "a", label: "Statistics.", correct: false },
      {
        id: "b",
        label:
          "Make a 3-step revision plan for my statistics exam on Friday, 30 minutes per step.",
        correct: true,
      },
      { id: "c", label: "Tell me about exams.", correct: false },
    ],
    explanation:
      "A plan is the deliverable, 3 steps is the count, and Friday is the deadline. “Statistics” and “exams” are subjects, so the machine has to guess what to produce.",
  },
  {
    id: "dr-an-01",
    rank: "analyst",
    artifactId: "source-stamp",
    lessonHref: "/quest/an-01",
    title: "The Source Stamp",
    question:
      "Card A1 says: Monday–Saturday 9:00–21:00, Sunday 10:00–16:00. A claim says “the library is closed on Sundays.” What is the verdict?",
    options: [
      { id: "a", label: "Supports — the card says it is closed.", correct: false },
      {
        id: "b",
        label: "Contradicts — Sunday has hours.",
        correct: true,
      },
      {
        id: "c",
        label: "Not enough evidence — the card is silent on Sunday.",
        correct: false,
      },
    ],
    explanation:
      "The Sunday line says 10:00–16:00, so the claim contradicts the card. Quote the line before you agree with any summary.",
  },
  {
    id: "dr-an-02",
    rank: "analyst",
    artifactId: "scope-ruler",
    lessonHref: "/quest/an-02",
    title: "The Scope Ruler",
    question:
      "A 2024 survey of 1,200 students in 3 Pune colleges found that 68% used AI for assignments at least once. Which claim stays inside the evidence?",
    options: [
      {
        id: "a",
        label: "68% of Indian students use AI for assignments.",
        correct: false,
      },
      {
        id: "b",
        label:
          "68% of the surveyed students in 3 Pune colleges used AI for assignments at least once.",
        correct: true,
      },
      {
        id: "c",
        label: "Most students worldwide use AI every day.",
        correct: false,
      },
    ],
    explanation:
      "The sample is 1,200 students in 3 Pune colleges, not all Indian students and not the world. The Scope Ruler keeps the population attached to the number.",
  },
  {
    id: "dr-ru-01",
    rank: "tinkerer",
    artifactId: "flow-card",
    lessonHref: "/flow/fl-01",
    title: "The Flow Card",
    question:
      "You have one notes input and need a summary and a quiz. Which flow does the job with two model steps?",
    options: [
      { id: "a", label: "Summarise → quiz.", correct: true },
      {
        id: "b",
        label: "Summarise → summarise → summarise.",
        correct: false,
      },
      { id: "c", label: "Quiz only.", correct: false },
    ],
    explanation:
      "Two steps, two useful outputs: the summary feeds the quiz. Repeating the same step adds cost without adding an output.",
  },
  {
    id: "dr-ru-02",
    rank: "tinkerer",
    artifactId: "variable-vault",
    lessonHref: "/flow/fl-02",
    title: "The Variable Vault",
    question:
      "You want to explain and quiz the same topic without typing it twice. What do you carry?",
    options: [
      {
        id: "a",
        label: "A topic variable set once and reused in later steps.",
        correct: true,
      },
      { id: "b", label: "A longer prompt in every step.", correct: false },
      { id: "c", label: "A second model for the quiz.", correct: false },
    ],
    explanation:
      "The Variable Vault stores one value and reuses it. Retyping the topic in each step invites drift; a second model does not fix repeated input.",
  },
  {
    id: "dr-in-01",
    rank: "integrator",
    artifactId: "tool-card",
    lessonHref: "/tool/tl-01",
    title: "The Tool Card",
    question:
      "A sponsor pays ₹1,200 per workshop and you ran 7 workshops. Which call answers the total?",
    options: [
      {
        id: "a",
        label: 'calculator({ expression: "1200 * 7" })',
        correct: true,
      },
      {
        id: "b",
        label: 'search({ query: "workshop total" })',
        correct: false,
      },
      {
        id: "c",
        label: 'calendar({ title: "1200 * 7" })',
        correct: false,
      },
    ],
    explanation:
      "Arithmetic belongs to the calculator. Search cannot do exact multiplication, and a calendar cannot compute a total. Match the task to the tool before you call it.",
  },
  {
    id: "dr-in-02",
    rank: "integrator",
    artifactId: "schema-sheet",
    lessonHref: "/tool/tl-02",
    title: "The Schema Sheet",
    question: "Which calendar call fills every required field?",
    options: [
      {
        id: "a",
        label:
          'calendar({ title: "Deep Work", date: "2026-12-01", duration: 30 })',
        correct: true,
      },
      { id: "b", label: 'calendar({ title: "Deep Work" })', correct: false },
      {
        id: "c",
        label: 'calendar({ date: "2026-12-01", duration: 30 })',
        correct: false,
      },
    ],
    explanation:
      "The schema requires a title, a date, and a duration. A call missing one required field is rejected before it can book anything.",
  },
  {
    id: "dr-en-01",
    rank: "engineer",
    artifactId: "case-card",
    lessonHref: "/eval/en-01",
    title: "The Case Card",
    question: "Which line is a testable eval case?",
    options: [
      { id: "a", label: "The bot should be helpful.", correct: false },
      {
        id: "b",
        label:
          "Given “Summarise the water cycle”, the reply must be at most 10 words.",
        correct: true,
      },
      { id: "c", label: "Users should like the bot.", correct: false },
    ],
    explanation:
      "A case is an input plus a property that can pass or fail. “At most 10 words” is measurable; “helpful” and “like” are wishes.",
  },
  {
    id: "dr-en-02",
    rank: "engineer",
    artifactId: "eval-report",
    lessonHref: "/eval/en-02",
    title: "The Eval Report",
    question: "A suite reports 2 / 3. What is the honest read?",
    options: [
      {
        id: "a",
        label: "The model is 67% correct on all support work.",
        correct: false,
      },
      {
        id: "b",
        label: "One written case failed; read which one before shipping.",
        correct: true,
      },
      {
        id: "c",
        label: "Two out of three customers are happy.",
        correct: false,
      },
    ],
    explanation:
      "Three written cases are not all support work, and the pass rate is not customer happiness. The report tells you which property broke.",
  },
  {
    id: "dr-ar-01",
    rank: "architect",
    artifactId: "deploy-card",
    lessonHref: "/deploy/dp-01",
    title: "The Deploy Card",
    question:
      "v2 passed a smoke test and v1 is still healthy. What is the safe first deploy?",
    options: [
      {
        id: "a",
        label: "Send v2 to 100% of traffic and move fast.",
        correct: false,
      },
      {
        id: "b",
        label:
          "Deploy v2 at 5% behind a health check, with v1 warm for rollback.",
        correct: true,
      },
      {
        id: "c",
        label: "Turn off checks because they slow the release.",
        correct: false,
      },
    ],
    explanation:
      "A small canary limits the blast radius, the health check decides when to move forward, and warm v1 is the way back. A green build is not real-traffic proof.",
  },
  {
    id: "dr-ar-02",
    rank: "architect",
    artifactId: "log-lens",
    lessonHref: "/deploy/dp-02",
    title: "The Log Lens",
    question:
      "The log shows “timeout at 8.0 s · upstream model-b did not answer”, then “same timeout · 3 retries used.” Which line is the first error to act on?",
    options: [
      { id: "a", label: "The first timeout on model-b.", correct: true },
      { id: "b", label: "The second request with 3 retries.", correct: false },
      { id: "c", label: "The green health check.", correct: false },
    ],
    explanation:
      "The first timeout is the origin; the retry line is a consequence. The log lens finds the first error, not the loudest one.",
  },
  {
    id: "dr-co-01",
    rank: "connector",
    artifactId: "port-map",
    lessonHref: "/connect/co-01",
    title: "The Port Map",
    question:
      "In an MCP handshake, which side exposes capabilities and which side calls tools?",
    options: [
      {
        id: "a",
        label: "The server exposes capabilities; the client calls tools.",
        correct: true,
      },
      {
        id: "b",
        label: "The client exposes capabilities; the server calls tools.",
        correct: false,
      },
      {
        id: "c",
        label: "Both sides expose the same capability list.",
        correct: false,
      },
    ],
    explanation:
      "The server publishes what it can do. The client decides what to call. Keep the two sides straight before reading any tool manifest.",
  },
  {
    id: "dr-co-02",
    rank: "connector",
    artifactId: "tool-manifest",
    lessonHref: "/connect/co-02",
    title: "The Tool Manifest",
    question: "What does a tool need before it is callable?",
    options: [
      {
        id: "a",
        label: "A name, an input schema, and a scope.",
        correct: true,
      },
      { id: "b", label: "A friendly description alone.", correct: false },
      {
        id: "c",
        label: "Any method name the client can guess.",
        correct: false,
      },
    ],
    explanation:
      "The name selects it, the schema shapes the arguments, and the scope limits it. A description helps a human but does not make the call valid.",
  },
  {
    id: "dr-ca-01",
    rank: "caller",
    artifactId: "request-card",
    lessonHref: "/request/ca-01",
    title: "The Request Card",
    question:
      "`GET /v1/articles?topic=photosynthesis` returns 200. What does the status prove?",
    options: [
      {
        id: "a",
        label: "The request reached the service and it returned a response.",
        correct: true,
      },
      { id: "b", label: "A new article was created.", correct: false },
      { id: "c", label: "Every field in the request was correct.", correct: false },
    ],
    explanation:
      "200 means OK, not created and not perfect. Read the body and the whole envelope before you trust the result.",
  },
  {
    id: "dr-ca-02",
    rank: "caller",
    artifactId: "json-lens",
    lessonHref: "/request/ca-02",
    title: "The JSON Lens",
    question:
      "One item has `finished_at: null`; another has no `finished_at` key at all. What is the difference?",
    options: [
      {
        id: "a",
        label:
          "Null is an explicit empty value; an absent key means the server did not send it.",
        correct: true,
      },
      {
        id: "b",
        label: "They mean the same thing; neither item was finished.",
        correct: false,
      },
      {
        id: "c",
        label: "The absent key is an error, so the whole response is invalid.",
        correct: false,
      },
    ],
    explanation:
      "Null and missing are different answers. A client has to handle both instead of collapsing them into one state.",
  },
  {
    id: "dr-pi-01",
    rank: "pilot",
    artifactId: "path-map",
    lessonHref: "/pilot/pi-01",
    title: "The Path Map",
    question: "Before you run `cd notes`, what should you confirm?",
    options: [
      {
        id: "a",
        label:
          "`pwd` and `ls` show you are in /home/pip and notes/ exists there.",
        correct: true,
      },
      { id: "b", label: "The shell refuses to run without them.", correct: false },
      { id: "c", label: "The terminal window is fullscreen.", correct: false },
    ],
    explanation:
      "Location and contents first. `cd` will happily move you to the wrong place, so look before you move.",
  },
  {
    id: "dr-pi-02",
    rank: "pilot",
    artifactId: "output-pipe",
    lessonHref: "/pilot/pi-02",
    title: "The Output Pipe",
    question: "What does `grep ERROR app.log | wc -l` do?",
    options: [
      {
        id: "a",
        label: "It hands the matching lines to wc, which counts them.",
        correct: true,
      },
      {
        id: "b",
        label: "It runs grep and wc separately on the file.",
        correct: false,
      },
      {
        id: "c",
        label: "It writes the matches to a new file.",
        correct: false,
      },
    ],
    explanation:
      "The pipe moves output forward: grep produces lines, wc counts them. Small commands compose into one answer.",
  },
];

const CARD_IDS = new Set(DRILL_CARDS.map((card) => card.id));
const OPTION_IDS = new Map(
  DRILL_CARDS.map((card) => [
    card.id,
    new Set(card.options.map((option) => option.id)),
  ]),
);

export function drillCardById(id: string): DrillCard | undefined {
  return DRILL_CARDS.find((card) => card.id === id);
}

export function drillCardsForRank(rank: RankId): DrillCard[] {
  return DRILL_CARDS.filter((card) => card.rank === rank);
}

export function unlockedDrillRanks(completed: string[]): RankId[] {
  return RANKS.filter((rank) => rankUnlocked(rank.id, completed)).map(
    (rank) => rank.id,
  );
}

export function availableDrillCards(completed: string[]): DrillCard[] {
  const unlocked = new Set(unlockedDrillRanks(completed));
  return DRILL_CARDS.filter((card) => unlocked.has(card.rank));
}

export function dayKey(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function hash(value: string): number {
  let result = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    result ^= value.charCodeAt(index);
    result = Math.imul(result, 16777619);
  }
  return result >>> 0;
}

function seededShuffle<T>(items: T[], seed: number): T[] {
  const result = [...items];
  let state = seed || 1;

  for (let index = result.length - 1; index > 0; index -= 1) {
    state = Math.imul(state ^ (state >>> 15), state | 1);
    state ^= state + Math.imul(state ^ (state >>> 7), state | 61);
    const random = ((state ^ (state >>> 14)) >>> 0) / 4294967296;
    const swap = Math.floor(random * (index + 1));
    [result[index], result[swap]] = [result[swap], result[index]];
  }

  return result;
}

export function sessionCardIds(
  day: string,
  completed: string[],
): string[] {
  const pool = availableDrillCards(completed);
  if (pool.length <= DRILL_SIZE) return pool.map((card) => card.id);

  return seededShuffle(pool, hash(day))
    .slice(0, DRILL_SIZE)
    .map((card) => card.id);
}

export function drillCorrectCount(session: DrillSession): number {
  let correct = 0;

  for (const cardId of session.cardIds) {
    const card = drillCardById(cardId);
    const pick = session.picks[cardId];
    if (!card || !pick) continue;
    if (card.options.some((option) => option.id === pick && option.correct)) {
      correct += 1;
    }
  }

  return correct;
}

export function drillAnsweredCount(session: DrillSession): number {
  return session.cardIds.filter((cardId) => Boolean(session.picks[cardId]))
    .length;
}

export function createDrillSession(
  completed: string[],
  now = new Date(),
): DrillSession {
  return {
    version: 1,
    day: dayKey(now),
    cardIds: sessionCardIds(dayKey(now), completed),
    correct: 0,
    picks: {},
  };
}

export function normalizeDrillSession(value: unknown): DrillSession | null {
  if (!value || typeof value !== "object") return null;

  const candidate = value as Partial<DrillSession>;
  if (candidate.version !== 1) return null;
  if (typeof candidate.day !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(candidate.day)) {
    return null;
  }
  if (!Array.isArray(candidate.cardIds) || candidate.cardIds.length === 0) {
    return null;
  }
  if (candidate.cardIds.length > DRILL_SIZE) return null;

  const cardIds: string[] = [];
  for (const cardId of candidate.cardIds) {
    if (typeof cardId !== "string" || !CARD_IDS.has(cardId)) return null;
    if (cardIds.includes(cardId)) return null;
    cardIds.push(cardId);
  }

  const picks: Record<string, string> = {};
  if (candidate.picks !== undefined) {
    if (typeof candidate.picks !== "object" || candidate.picks === null) {
      return null;
    }

    for (const [cardId, optionId] of Object.entries(candidate.picks)) {
      if (!cardIds.includes(cardId)) return null;
      if (typeof optionId !== "string") return null;
      if (!OPTION_IDS.get(cardId)?.has(optionId)) return null;
      picks[cardId] = optionId;
    }
  }

  const session: DrillSession = {
    version: 1,
    day: candidate.day,
    cardIds,
    correct: 0,
    picks,
  };
  session.correct = drillCorrectCount(session);

  return session;
}

export function decodeDrillSession(raw: string | null): DrillSession | null {
  if (!raw) return null;
  try {
    return normalizeDrillSession(JSON.parse(raw) as unknown);
  } catch {
    return null;
  }
}

export function readStoredDrillSession(): DrillSession | null {
  if (typeof window === "undefined") return null;
  return decodeDrillSession(window.localStorage.getItem(DRILL_KEY));
}

export function drillSnapshot(): string {
  if (typeof window === "undefined") return "";
  return window.localStorage.getItem(DRILL_KEY) ?? "";
}

export function subscribeDrillProgress(onChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};

  window.addEventListener(DRILL_EVENT, onChange);
  window.addEventListener("storage", onChange);

  return () => {
    window.removeEventListener(DRILL_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

export function loadDrillSession(
  completed: string[],
  now = new Date(),
): DrillSession {
  const today = dayKey(now);
  const stored = readStoredDrillSession();
  const available = new Set(
    availableDrillCards(completed).map((card) => card.id),
  );

  if (
    stored &&
    stored.day === today &&
    stored.cardIds.length > 0 &&
    stored.cardIds.every((cardId) => available.has(cardId))
  ) {
    return stored;
  }

  return createDrillSession(completed, now);
}

export function saveDrillSession(session: DrillSession): boolean {
  if (typeof window === "undefined") return false;

  const normalized = normalizeDrillSession(session);
  if (!normalized) return false;

  window.localStorage.setItem(DRILL_KEY, JSON.stringify(normalized));
  window.dispatchEvent(new Event(DRILL_EVENT));
  return true;
}

export function setDrillPick(
  session: DrillSession,
  cardId: string,
  optionId: string,
): DrillSession {
  if (!session.cardIds.includes(cardId)) return session;
  if (!OPTION_IDS.get(cardId)?.has(optionId)) return session;

  const next: DrillSession = {
    ...session,
    picks: { ...session.picks, [cardId]: optionId },
    correct: 0,
  };
  next.correct = drillCorrectCount(next);
  return next;
}

export function clearDrillPick(
  session: DrillSession,
  cardId: string,
): DrillSession {
  if (!session.picks[cardId]) return session;

  const picks = { ...session.picks };
  delete picks[cardId];

  const next: DrillSession = { ...session, picks, correct: 0 };
  next.correct = drillCorrectCount(next);
  return next;
}
