<div align="center">

# BENCH

### A pixel lab where beginners learn AI by doing — and builders learn it by wiring it together.

Wake a dormant agent in a basement. Teach it what you know. One quest at a time.

[![Next.js](https://img.shields.io/badge/Next.js-16.4-000000?logo=nextdotjs&logoColor=white)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-7DFFB3)](./LICENSE)

**[Open the live lab →](https://bench-sepia.vercel.app)**

[Run it](#run-it) · [How it works](#how-it-works) · [Roadmap](#roadmap)

</div>

![Bench landing page](docs/landing.png)

## What is this?

Bench is a game, not a course catalog.

You arrive in a dark basement lab and find **Pip** — a small machine that has been waiting a long time. It can talk, but it can't tell when it's wrong. Over nine ranks you teach it to verify, use tools, run flows, connect to MCP servers, call APIs, operate a terminal, and eventually ship without you.

It starts where everyone starts — no setup, no account, first win in minutes — and goes builder-first from there: prompting and verification, flows, tools, evals, deployment, MCP, APIs, a terminal, then agents, RAG and infrastructure. The terminal is a guided command box, not a raw shell. The first command anyone types is `ai "..."` — never `ls`.

**The design rule:** every rank unlocks a new *verb*, not just more lessons.

## What's in the beta

- **The prologue** — four beats, first win in under a minute: wake Pip, run your first command, ask something real, catch a confident lie
- **Operator rank** — five quests on instruction: constraints, deliverables, roles, voice, and revision. Ends with **The Confident Liar** boss
- **Analyst rank** — five quests on evidence: quoting a card, scope, recency, exact wording, and unsupported claims. Ends with **The Vague Machine** boss
- **Campus map** — nine ranks in one course, with a sticky next action, collapsible completed ranks, per-rank progress, boss trials, six studio capstones, nine field kits, a 149-lesson curriculum across seven levels and a notebook of 173 artifacts
- **The Workshop** — the Tinkerer rank: five `flow` lessons (chain steps, carry a variable, add a trigger, fail gracefully, build a daily routine with a step budget), ending in **The Runaway** boss. No code, real outputs, a run log and deterministic flow checks
- **The Server Room** — the Integrator rank: five `tool` lessons (pick a tool, fill a schema, read a partial result, grant the least scope, inspect a model-proposed call), ending in **The Overreach** boss. Mock tools execute deterministically; no external side effects
- **The Observatory** — the Engineer rank: five `eval` lessons (write a case, run a suite, triage a failure, catch a regression, set the gate), ending in **The Gauntlet** boss. Deterministic checks; the model is the candidate, never the judge
- **The Rooftop** — the Architect rank: five `deploy` lessons (ship with a health check, read logs, roll back, add an approval gate, run 30 days), ending in **The Outage** boss. A simulated console, no real infrastructure
- **The Switchboard** — the Connector rank: five `connect` lessons (host/client/server, `tools/list`, `tools/call`, resources and prompts, poisoned tool descriptions), ending in **The Trojan Tool** boss. A raw JSON-RPC protocol log, mock MCP servers and least-privilege scopes
- **The Exchange** — the Caller rank: five `request` lessons (status envelopes, missing vs null, bearer keys, 429 and backoff, webhook signatures), ending in **The Silent 429** boss. A deterministic HTTP console
- **The Cockpit** — the Pilot rank: five `operate` lessons (paths, pipes, safe changes, exit codes and env vars, git hygiene), ending in **The Wildcard** boss. A safe simulated filesystem with a real command grammar, history and reset
- **The Launchpad** — six studio capstones. The Operator Studio builds a Study Coach and the Builder Studio builds a Research Desk, both wired to a real read-only Bench Notes MCP server; four more pathways cover a campus RAG assistant, a research-paper assistant, document intelligence, and a multi-agent research workflow
- **Feedback that teaches** — Pip reflects idle, working, success and warning states; requests, results and stamps animate in short 120–240ms steps; every lesson has a three-level hint ladder; after the boss, field mode removes hints and prefilled examples
- **Evidence-first bosses** — every trial shows the manifest, log, response or terminal state before the question. The three Builder bosses run the move through `McpRuntime`, `HttpRuntime` or `ShellRuntime`; all nine use two-step action sequences
- **Applied field kits** — one optional practical mission per rank, 9 in total, each with three checked decisions and a unique artifact
- **Notebook, drill and portfolio** — every artifact opens as a rule, worked example and drill prompt; the daily drill gives three review cards with no XP; filed studios export a Markdown/JSON portfolio
- **The curriculum** — seven levels and twenty modules (149 lessons): computing foundations, LLM internals, prompt/context engineering, APIs, RAG, tool calling, MCP, agents, memory, SWE, multimodal, training, infrastructure, eval/security and product engineering. Visual and code labs render inside the same pixel panels; every technical lesson cites primary sources with a reviewed date
- **Course complete** — all 9 ranks, 45 lessons, 9 trials, 6 studios and 9 field kits, with a 173-artifact notebook
- **Local progress with backup** — progress, studio summaries, drill state and settings export to a versioned JSON backup and restore with confirmation
- **Share and signup** — a native share card and an optional email list
- **Real AI behind the AI steps** — Agnes 3.0 Flash, streamed from a server route for `ai` commands and the model steps of a flow. Tool calls, evals, deploys, MCP lessons and the simulated shell are deterministic. Prompt scope, moderation, signed sessions, rate limits and authored fallbacks
- **Installable web app** — manifest, standalone display, pixel app icons and a Chrome/Edge/iOS install path. No service worker and no offline promise; the app stays online-first. See [`docs/PWA.md`](./docs/PWA.md)
- **Local-first data** — XP, completed lessons, artifacts and studio summaries in `localStorage`; no account required

See [LAUNCH.md](./LAUNCH.md) for the launch checklist, env vars and the one pending manual approval.

| The prologue | Quest 01 | The campus |
| --- | --- | --- |
| ![The prologue](docs/prologue.png) | ![Quest 01](docs/quest-1.png) | ![The campus](docs/campus.png) |

| The Switchboard | The Exchange | The Cockpit |
| --- | --- | --- |
| ![MCP lessons](docs/connect.png) | ![API lessons](docs/request.png) | ![Terminal lessons](docs/pilot.png) |

| The Operator Studio | The Builder Studio | Course complete |
| --- | --- | --- |
| ![Operator Studio](docs/studio-operator.png) | ![Builder Studio](docs/studio-builder.png) | ![Course complete](docs/course-complete.png) |

| Evidence-first bosses | Applied field kits | The notebook |
| --- | --- | --- |
| ![Boss evidence](docs/boss.png) | ![Applied task](docs/apply.png) | ![Notebook](docs/notebook.png) |

| Hints and field mode | Daily drill | Portfolio |
| --- | --- | --- |
| ![Field mode](docs/field-mode.png) | ![Daily drill](docs/drill.png) | ![Portfolio](docs/portfolio.png) |

| The Server Room | The Observatory | The Rooftop |
| --- | --- | --- |
| ![Tool lessons](docs/tool.png) | ![Eval lessons](docs/eval.png) | ![Deploy lessons](docs/deploy.png) |


## Run it

Requires Node.js 20.9 or newer.

```bash
npm install
cp .env.example .env.local   # add your Agnes AI key to AI_API_KEY
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

The app runs without a key using a deterministic mock. To check the provider before opening the app:

```bash
npm run ai:check
node scripts/check-pwa.mjs   # installable-PWA smoke check
```

```bash
npm run lint       # eslint
npm run typecheck  # tsc --noEmit
npm run build      # production build
```

### Deploy

Hosted on Vercel. Set `AI_API_KEY`, `AI_BASE_URL`, and `AI_MODEL` in the project environment, then:

```bash
vercel --prod
```

No database, auth provider, or other service to provision.

## How it works

**Real model, server-side.** The `ai` command posts to `/api/ai`, which calls Agnes AI's OpenAI-compatible endpoint and streams the answer back. The key lives in `.env.local` (or Vercel environment variables) and never reaches the browser. If the provider fails, the terminal falls back to a deterministic answer so the lesson still works.

**Scoped by design.** The prologue accepts any question. Quests declare a topic whitelist, so out-of-scope prompts are redirected without a model call. On top of that: a 220-token output cap, a 20-request hourly limit per IP, and a prompt cache for repeats.

**Progress is local.** XP and notebook items live in `localStorage`, read through `useSyncExternalStore` and updated by an append-style event (`bench:progress`). There is no auth or database yet.

**The seam is deliberate.** Each advanced rank has a small runtime interface: `ToolRuntime`, `EvalRuntime`, `DeployRuntime`, `McpRuntime` (mock protocol server in lessons, real allowlisted Bench Notes server in the Studio), `HttpRuntime`, and `ShellRuntime`. The content and the game rules stay the same when an adapter swaps.

**MCP is real where it matters.** Connector lessons run against a deterministic JSON-RPC mock so every learner sees the same `initialize → tools/list → tools/call` trace. The Studio calls a real read-only MCP endpoint at `/api/mcp/bench-notes`, with a server allowlist and rate limits. No arbitrary remote server can be reached.

**Nothing can be broken.** Hints, retries, and reset are part of the design. Failed calls, broken suites and bad deploys are safe states with a next step, not dead ends.

## Project structure

```text
src/
  app/
    page.tsx           landing page
    play/page.tsx      the prologue
    campus/page.tsx    rank map and notebook
    complete/page.tsx  course-complete payoff
    quest/[id]/page.tsx  generic quest player
    boss/[id]/page.tsx   rank boss trials
    flow/[id]/page.tsx   workshop flow lessons
    tool/[id]/page.tsx   server room tool lessons
    eval/[id]/page.tsx   observatory eval lessons
    deploy/[id]/page.tsx rooftop deploy lessons
    connect/[id]/page.tsx switchboard MCP lessons
    request/[id]/page.tsx exchange API lessons
    pilot/[id]/page.tsx  cockpit terminal lessons
    manifest.ts         installable web app manifest
    studio/[track]/page.tsx  operator and builder capstones
    learn/[id]/page.tsx      curriculum visual/code lessons
    install/page.tsx         install instructions for every platform
    apply/[id]/page.tsx  per-rank applied field kits
    notebook/page.tsx  artifact notebook and examples
    drill/page.tsx     daily review drill
    portfolio/page.tsx studio portfolio export
    privacy/page.tsx   privacy policy
    terms/page.tsx     terms of use
    api/ai/route.ts    model proxy: scope, cap, cache, stream
    api/mcp/[server]/route.ts  real read-only Bench Notes MCP server
    globals.css        CRT, pixel panels, buttons
  components/
    Prologue.tsx       prologue state machine + copy
    QuestPlayer.tsx    generic quest renderer
    BossPlayer.tsx     deterministic boss trials
    FlowPlayer.tsx     flow canvas, run log, checks
    ToolPlayer.tsx     tool palette, schema form, scopes, call log
    EvalPlayer.tsx     candidate picker, suite runner, eval report
    DeployPlayer.tsx   version timeline, logs, deploy console
    AppliedPlayer.tsx  field kit missions, checks and evidence
    VisualLabPlayer.tsx  stepper/slider visual lessons
    CodeLabPlayer.tsx    JS-run / Python-trace code lessons
    PwaInstallProvider.tsx  global install-prompt capture
    InstallPage.tsx    platform-specific install steps
    ConnectPlayer.tsx  MCP protocol lab and JSON-RPC trace
    RequestPlayer.tsx  API console and HTTP log
    PilotPlayer.tsx    terminal, virtual filesystem, checks
    StudioPlayer.tsx   capstone missions, real MCP wire, portfolio
    Notebook.tsx       artifact catalog, detail, drill prompt
    ProgressBackup.tsx export/import local progress
    InstallApp.tsx     Chrome/iOS/desktop install panel
    Motion.tsx         Pip status, log reveal, stamp, celebration
    HintLadder.tsx     three deterministic hint levels
    LessonModeBar.tsx  guided/field mode switch
    CourseComplete.tsx the 173-artifact payoff page
    Campus.tsx         data-driven rank map, studios and notebook
    Dialogue.tsx       typewriter + Pip's voice
    Terminal.tsx       line renderer + streaming
    PipSprite.tsx      the pixel robot
    ProgressStrip.tsx  local XP display
    LegalLinks.tsx     privacy, terms, AI disclosure
    ShareButton.tsx    native share / clipboard
    Signup.tsx         optional email capture
  game/
    types.ts           nine ranks and shared lesson types
    course.ts          rank gating, studios, course registry, unlock chain
    curriculum.ts      seven levels, twenty modules, lesson registry
    lessons-a.ts       Levels 0–1 lessons (31)
    lessons-b.ts       Levels 2–3 lessons (22)
    lessons-c.ts       agent lessons (24)
    lessons-d.ts       advanced/product lessons (27)
    sources.ts         primary-source registry with review dates
    quests.ts          ten quests, two ranks
    flow.ts            flow lessons, operations, validation
    tool.ts            tool schemas, scopes, five lessons
    eval.ts            eval cases, checks, five lessons
    deploy.ts          versions, logs, actions, five lessons
    connect.ts         MCP servers, five lessons, expectations
    request.ts         API endpoints, five lessons, expectations
    pilot.ts           shell setups, checks, five lessons
    studio.ts          operator and builder capstone missions
    applied.ts         nine applied field kits
    hints.ts           hint ladder; merged per-lesson triples
    hints-a.ts         hints for Levels 0–1 lessons
    hints-b.ts         hints for Levels 2–3 lessons
    hints-c.ts         hints for agent lessons
    hints-d.ts         hints for advanced/product lessons
    notebook.ts        artifact catalog, examples, drill links
    drills.ts          eighteen daily drill cards
    bosses.ts          nine evidence-first bosses
    boss-exercises.ts  runtime-backed MCP, HTTP and shell boss moves
  lib/
    ai.ts              Agnes provider
    ai-quests.ts       server-owned prompts, scopes, cards
    ai-client.ts       browser streaming client + parsers
    flow-runtime.ts    FlowRuntime seam + scripted/fake adapters
    tool-runtime.ts    ToolRuntime seam + mock/fake adapters
    eval-runtime.ts    EvalRuntime seam + scripted checks
    deploy-runtime.ts  DeployRuntime seam + simulated console
    mcp-runtime.ts     McpRuntime seam + deterministic JSON-RPC mock
    http-runtime.ts    HttpRuntime seam + deterministic API console
    shell-runtime.ts   ShellRuntime seam + safe virtual filesystem
    studio-progress.ts validated studio summaries
    backup.ts          versioned export/import for local data
    lesson-mode.ts     guided/field preference
    next-action.ts     one next step for the campus CTA
    moderation.ts      safety gate
    rate-limit.ts      memory + Redis limiter
    session.ts         signed session cookie
    progress.ts        XP, completed lessons, artifacts
    useProgress.ts     useSyncExternalStore hook
scripts/check-ai.mjs   provider smoke test
scripts/check-pwa.mjs  manifest, icon and installable-route smoke test
docs/PWA.md            install and device QA runbook
.github/workflows/ci.yml  lint, typecheck, build
.env.example           environment template
LAUNCH.md              launch checklist and pending approvals
docs/                  README screenshots
```

## Design rules

1. The first command is `ai "..."`, never `ls`.
2. Nothing can be broken. Nudges, never red X's.
3. The prologue is a chapter, not a gate.
4. Each rank unlocks a new verb, not just more lessons.

## Roadmap

| Rank | Zone | New verb | Promotion test |
| --- | --- | --- | --- |
| **Operator** | Library | `ai` | The Confident Liar |
| **Analyst** | Archive | `check` | The Vague Machine |
| **Tinkerer** | Workshop | `flow` | The Runaway |
| **Integrator** | Server Room | `tool` | The Overreach |
| **Engineer** | Observatory | `eval` | The Gauntlet |
| **Architect** | Rooftop | `deploy` | The Outage |
| **Connector** | Switchboard | `connect` | The Trojan Tool |
| **Caller** | Exchange | `request` | The Silent 429 |
| **Pilot** | Cockpit | `operate` | The Wildcard |
| **Operator Studio** | Launchpad | capstone | Study Coach |
| **Builder Studio** | Launchpad | capstone | Research Desk |
| **RAG Assistant** | Launchpad | capstone | Grounded campus answers |
| **Research Assistant** | Launchpad | capstone | Verified quotes |
| **Document Intelligence** | Launchpad | capstone | Validated extraction |
| **Multi-Agent Research** | Launchpad | capstone | Orchestrated workflow |

Next up:

- Builder beta: watch first-win, hint, field-mode and drill-retention signals, then fix the top drop-offs
- Auth and synced progress once retention is proven
- Real adapters behind the existing seams: Pyodide Python execution, more allowlisted MCP servers, live evals, a sandboxed deploy, a real shell
- Public portfolio sharing and a classroom/cohort view
- A shared rate limiter (Upstash) and Sentry as soon as the keys exist
- Cloudflare migration — OpenNext spike on a branch, Vercel as fallback, only when traffic or cost demands it

## Status

Public beta. The course is complete: nine ranks, a 149-lesson curriculum across seven levels, nine boss trials, six studio capstones, nine field kits and 173 artifacts (4,705 XP ceiling). The `ai` and `flow` commands run through Agnes AI, with a deterministic fallback when no key is present. Tool, eval, deploy, MCP, HTTP, shell, RAG and agent lessons use deterministic runtimes; the Studio connects to a real read-only Bench Notes MCP server. Bench is an installable web app (no service worker, no offline promise). XP is local and there is no auth or database yet — the goal is to prove the loop before adding accounts.

Independent student project. Not affiliated with any company or institution.

## License

MIT — see [LICENSE](./LICENSE).
