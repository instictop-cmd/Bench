import { LESSONS_A } from "./lessons-a";
import { LESSONS_B } from "./lessons-b";
import { LESSONS_C } from "./lessons-c";
import { LESSONS_D } from "./lessons-d";

export type Level = {
  id: string;
  order: number;
  title: string;
  promise: string;
};

export type CurrModule = {
  id: string;
  levelId: string;
  order: number;
  title: string;
  zone: string;
  verb: string;
  blurb: string;
  existingIds: string[];
  bossId?: string;
};

export type CurrOption = {
  id: string;
  label: string;
  correct: boolean;
  feedback: string;
};

export type CurrStep = { heading: string; body: string };

export type CurrSlider = {
  label: string;
  min: number;
  max: number;
  step?: number;
  defaultValue: number;
  unit?: string;
  low: string;
  mid: string;
  high: string;
};

export type CurrCode = {
  js: string;
  python: string;
  expectedOutput?: string;
};

export type CurrLesson = {
  id: string;
  moduleId: string;
  order: number;
  kind: "visual" | "code";
  title: string;
  goal: string;
  task: string;
  points: string[];
  steps?: CurrStep[];
  slider?: CurrSlider;
  code?: CurrCode;
  check: { prompt: string; options: CurrOption[] };
  sourceIds: string[];
  lastReviewed: string;
  xp: number;
  artifact: { id: string; name: string; note: string };
  minutes: number;
  deepDive?: string;
};

export const LEVELS: Level[] = [
  { id: "L0", order: 0, title: "Before AI", promise: "The machine under the machine." },
  { id: "L1", order: 1, title: "Language model foundations", promise: "How a model turns text into text." },
  { id: "L2", order: 2, title: "Effective AI usage", promise: "Direct models like an engineer." },
  { id: "L3", order: 3, title: "Building AI applications", promise: "Ship an app, ground it in your data." },
  { id: "L4", order: 4, title: "Tools, MCP and agents", promise: "Give models hands, memory and colleagues." },
  { id: "L5", order: 5, title: "Advanced AI engineering", promise: "Train less, serve well, break nothing." },
  { id: "L6", order: 6, title: "Becoming an AI-native builder", promise: "Find a problem worth building for." },
];

export const MODULES: CurrModule[] = [
  { id: "m01", levelId: "L0", order: 1, title: "Digital & computing foundations", zone: "The Foundation", verb: "compute", blurb: "Software, clients and servers, HTTP, JSON, auth, CLI and git.", existingIds: ["pi-01", "pi-02", "pi-03", "pi-04", "pi-05"] },
  { id: "m02", levelId: "L0", order: 2, title: "Understanding AI", zone: "The Foundation", verb: "model", blurb: "What AI is, ML vs programming, training vs inference, limits.", existingIds: [] },
  { id: "m03", levelId: "L1", order: 3, title: "How large language models work", zone: "The Engine", verb: "predict", blurb: "Tokens, embeddings, attention, next-token prediction, hallucinations.", existingIds: [] },
  { id: "m04", levelId: "L1", order: 4, title: "Context, generation and behaviour", zone: "The Engine", verb: "generate", blurb: "Context windows, roles, sampling, streaming, latency, cost, model choice.", existingIds: [] },
  { id: "m05", levelId: "L2", order: 5, title: "Prompt & context engineering", zone: "The Library", verb: "prompt", blurb: "Constraints, few-shot, structured output, templates, verification.", existingIds: ["op-01", "op-02", "op-03", "op-04", "op-05", "an-01", "an-02", "an-03", "an-04"] },
  { id: "m06", levelId: "L2", order: 6, title: "AI-native workflows", zone: "The Workshop", verb: "flow", blurb: "Reusable workflows: research, documents, data, creative and code assistance.", existingIds: ["fl-01", "fl-02", "fl-03", "fl-04", "fl-05"] },
  { id: "m07", levelId: "L3", order: 7, title: "AI APIs & application development", zone: "The Exchange", verb: "request", blurb: "Providers, SDKs, streaming, errors, secrets, caching and a first web app.", existingIds: ["ca-01", "ca-02", "ca-03", "ca-04", "ca-05"] },
  { id: "m08", levelId: "L3", order: 8, title: "Embeddings, vector search & RAG", zone: "The Archive", verb: "retrieve", blurb: "Vectors, similarity, chunking, hybrid search, reranking, grounded answers.", existingIds: [] },
  { id: "m09", levelId: "L4", order: 9, title: "Tool calling & function calling", zone: "The Server Room", verb: "tool", blurb: "Schemas, selection, execution by the app, retries, approval gates.", existingIds: ["tl-01", "tl-02", "tl-03", "tl-04", "tl-05"] },
  { id: "m10", levelId: "L4", order: 10, title: "Model Context Protocol", zone: "The Switchboard", verb: "connect", blurb: "Hosts, clients, servers, JSON-RPC, transports, trust and least privilege.", existingIds: ["co-01", "co-02", "co-03", "co-04", "co-05"], bossId: "co-boss" },
  { id: "m11", levelId: "L4", order: 11, title: "AI agents", zone: "The Cockpit", verb: "act", blurb: "Agent loops, planning, routing, budgets, termination, human-in-the-loop.", existingIds: [] },
  { id: "m12", levelId: "L4", order: 12, title: "Agent memory & state", zone: "The Vault", verb: "remember", blurb: "Conversation state, working/episodic/semantic memory, compression, privacy.", existingIds: [] },
  { id: "m13", levelId: "L4", order: 13, title: "Multi-agent systems", zone: "The Council", verb: "delegate", blurb: "Orchestrators, specialists, handoffs, checkpoints, when not to multi-agent.", existingIds: [] },
  { id: "m14", levelId: "L5", order: 14, title: "AI-native software engineering", zone: "The Cockpit", verb: "build", blurb: "Agentic harnesses, repo context, spec-driven dev, reviewing agent code.", existingIds: [] },
  { id: "m15", levelId: "L5", order: 15, title: "Multimodal & generative AI", zone: "The Studio", verb: "perceive", blurb: "Vision, OCR, speech, voice agents, diffusion, video and 3D generation.", existingIds: [] },
  { id: "m16", levelId: "L5", order: 16, title: "Training, fine-tuning & open models", zone: "The Furnace", verb: "train", blurb: "Datasets, loss, SFT, LoRA, RLHF, distillation, quantization, local models.", existingIds: [] },
  { id: "m17", levelId: "L5", order: 17, title: "AI infrastructure & deployment", zone: "The Rooftop", verb: "deploy", blurb: "Serving, KV cache, batching, GPUs, edge, queues, production architecture.", existingIds: ["dp-01", "dp-02", "dp-03", "dp-04", "dp-05"] },
  { id: "m18", levelId: "L5", order: 18, title: "Evaluation, reliability & security", zone: "The Observatory", verb: "eval", blurb: "Golden sets, rubrics, judge limits, injection defence, audit and governance.", existingIds: ["en-01", "en-02", "en-03", "en-04", "en-05", "an-05"] },
  { id: "m19", levelId: "L6", order: 19, title: "AI product engineering", zone: "The Launchpad", verb: "ship", blurb: "Problem selection, feasibility, probabilistic UX, cost models, maintenance.", existingIds: [] },
  { id: "m20", levelId: "L6", order: 20, title: "Capstone pathways", zone: "The Launchpad", verb: "capstone", blurb: "Six flagship projects with milestones, deliverables and a review rubric.", existingIds: ["studio-operator", "studio-builder"] },
];

export const ALL_CURR_LESSONS: CurrLesson[] = [
  ...LESSONS_A,
  ...LESSONS_B,
  ...LESSONS_C,
  ...LESSONS_D,
];

export const currLessonById = (id: string) =>
  ALL_CURR_LESSONS.find((lesson) => lesson.id === id);

export const lessonsForModule = (moduleId: string) =>
  ALL_CURR_LESSONS.filter((lesson) => lesson.moduleId === moduleId).sort(
    (a, b) => a.order - b.order,
  );

export const moduleById = (id: string) =>
  MODULES.find((mod) => mod.id === id);

export const levelById = (id: string) =>
  LEVELS.find((level) => level.id === id);

export const nextCurrLesson = (id: string) => {
  const lesson = currLessonById(id);
  if (!lesson) return undefined;
  const inModule = lessonsForModule(lesson.moduleId);
  const index = inModule.findIndex((item) => item.id === id);
  return inModule[index + 1];
};
