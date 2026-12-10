import type { HintSteps } from "./hints";

export const HINTS_C: Record<string, HintSteps> = {
  "m09-n1": [
    "Reread 'Model proposes': it emits get_weather Oslo, but 'Nothing has run yet'.",
    "Missing owner: your app validates, authorizes, runs the handler, handles errors.",
    "Pick: your application or a tool runtime you control executes it.",
  ],
  "m09-n2": [
    "Reread 'Find dependencies': ask if each call needs another's result as input.",
    "Test is independence; dependent calls wait for a later turn, matched by id.",
    "Pick: only calls that do not depend on each other's results run in parallel.",
  ],
  "m09-n3": [
    "Reread retryable line: TIMEOUT or status >= 500; invalid args break immediately.",
    "Missing distinction: transient vs permanent. Bad schema args fail every retry.",
    "Pick invalid arguments failing schema validation; do not blindly retry it.",
  ],
  "m10-n1": [
    "Reread the three objects: request, success, and error share id 1; check what notifications omit.",
    "Missing field is the signal: notifications have no id and expect no response.",
    "Pick 'It has no id; it is a notification' — fire-and-forget, no reply.",
  ],
  "m10-n2": [
    "Reread steps: host launches desktop tool locally; check stdin/stdout vs HTTP POST.",
    "Location and trust decide: local child process is stdio, remote shared needs HTTP.",
    "Pick stdio, talking to a child process on this machine.",
  ],
  "m10-n3": [
    "Reread callTool: it checks city is a string before fetchWeather runs.",
    "Missing step: validate against the advertised inputSchema in the handler first.",
    "Pick: validation in the handler, before the side effect runs.",
  ],
  "m11-01": [
    "Reread steps: goal enters, observe/decide, act/update — what repeats toward a goal?",
    "Missing ingredient is the repeated observe-decide-act loop, not chat or model size.",
    "Pick: a repeated observe-decide-act loop toward a goal, within bounds.",
  ],
  "m11-02": [
    "Reread the pipeline order: fetch, then summarize, then email — who chose that order?",
    "Key concept: fixed developer-written steps = workflow; agent chooses dynamically.",
    "Pick 'A workflow' — the path is predetermined, however smart each step is.",
  ],
  "m11-03": [
    "Reread 'Check or stop': continue, fail, hand to human, or stop at the step cap.",
    "Missing guarantee: a max-step cap ends the run instead of looping forever.",
    "Pick: cap guarantees termination instead of looping forever.",
  ],
  "m11-04": [
    "Reread 'Revise on surprise': a tool result broke the plan's next-step assumption.",
    "Missing step: broken dependencies mean replan from observations, not push ahead.",
    "Pick: replan around the new observation instead of running the planned step.",
  ],
  "m11-05": [
    "Reread the delegation packet point: goal, context, constraints, acceptance criteria.",
    "Missing fields beyond the title: context, constraints, and how success is judged.",
    "Pick goal + context + constraints + acceptance criteria; no broad credentials.",
  ],
  "m11-06": [
    "Reread steps: draft first, then check externally against tests, tools, or sources.",
    "Missing distinction: re-asking the same model is reflection, not external verification.",
    "Pick 'Reflection, useful but not proof' — only outside checks verify.",
  ],
  "m11-07": [
    "Reread budget-hit step: stop with a named reason and usable partial work.",
    "Budget steps/tokens/time/calls/money; exhausted means report, never silently exceed.",
    "Pick: stop and report partial progress plus the stop reason.",
  ],
  "m11-08": [
    "Reread runAgent: each iteration logs step, action, and observation to trace.",
    "Trace's job: debugging, cost accounting, and audit — not proof the answer is right.",
    "Pick debugging, cost accounting, and audit of the run.",
  ],
  "m12-01": [
    "Reread 'Call ends, memory gone': model sees only messages sent in that request.",
    "Missing step: app stores history and resends it next turn within the window.",
    "Pick: app did not resend that earlier message in this request.",
  ],
  "m12-02": [
    "Reread maybeCompact: it triggers on tokenEstimate or turn count, keeping pinned facts.",
    "Missing trigger type: measured thresholds in app code, not the model's feeling.",
    "Pick a measured threshold such as token estimate or turn count.",
  ],
  "m12-03": [
    "Reread procedural step: reusable procedures like checklists persist across runs.",
    "Concept: a PR checklist is reusable how-to, not transient working or episodic log.",
    "Pick procedural: reusable know-how for reviewing pull requests.",
  ],
  "m12-04": [
    "Reread points: summaries paraphrase fluently; names and numbers are first casualties.",
    "At-risk field: exact identifiers, numbers, and decided constraints must be pinned.",
    "Pick exact identifiers, numbers, and decided constraints.",
  ],
  "m12-05": [
    "Reread 'Delete on demand': purge raw, summaries, episodic logs, and derived copies.",
    "Missing scope: hiding the UI view is not deletion across every stored copy.",
    "Pick raw messages, summaries, logs, and derived memory copies.",
  ],
  "m13-01": [
    "Reread independence test: can subtasks proceed without waiting on each other?",
    "Justification: independent parallel subtasks, plus distinct expertise or tools.",
    "Pick researching five independent topics at once.",
  ],
  "m13-02": [
    "Reread 'Orchestrator verifies and merges': workers return, orchestrator checks criteria.",
    "Missing owner: orchestrator owns decomposition, verification, and final answer.",
    "Pick the orchestrator checks worker output before merging.",
  ],
  "m13-03": [
    "Reread aggregation point: conflicting facts need resolving, not length or averaging.",
    "Rule needed: surface conflict, apply stated rule or source quality, or escalate.",
    "Pick apply a stated rule or escalate the conflict.",
  ],
  "m13-04": [
    "Reread runOnce: replay with same opId returns stored result, skipping the effect.",
    "Missing mechanism: idempotency key prevents double charge; checkpoint only resumes.",
    "Pick the idempotency key: replay returns the stored result.",
  ],
  "m13-05": [
    "Reread 'Is the path known?': loan steps are fixed and need an audit trail.",
    "Deciding fields: fixed order plus audit beats free-running exploration.",
    "Pick a deterministic workflow for the fixed legal steps.",
  ],
};
