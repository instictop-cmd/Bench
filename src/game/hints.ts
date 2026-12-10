import { HINTS_A } from "./hints-a";
import { HINTS_B } from "./hints-b";
import { HINTS_C } from "./hints-c";
import { HINTS_D } from "./hints-d";

export type HintSteps = [string, string, string];

/**
 * Three deterministic hint levels per lesson. Level 1 points at the evidence,
 * level 2 narrows the failing part, level 3 shows the shape of the answer.
 * No model calls, no generated hints.
 */
export const HINT_STEPS: Record<string, HintSteps> = {
  "op-01": [
    "Compare both outputs: the second names an audience and a one-sentence limit.",
    "Your prompt is missing the audience and the sentence cap.",
    "Ask for photosynthesis explained to a 12-year-old in one sentence.",
  ],
  "op-02": [
    "Only one output has a plan you can act on: count, time, and day are in it.",
    "Name the deliverable, the step count, and the exam day.",
    "Ask for a 3-step revision plan with 30-minute blocks before Friday.",
  ],
  "op-03": [
    "The role output checks a claim; the plain output only defines the term.",
    "Your prompt is missing the role and the claim to grade.",
    "Say 'you are a strict finance professor' and ask it to grade the risk claim.",
  ],
  "op-04": [
    "Compare the two rewrites against the two sample messages.",
    "Your prompt needs two examples, not the adjective 'casual'.",
    "Give two short samples, then ask it to rewrite your message in that voice.",
  ],
  "op-05": [
    "Read the revised draft and list only what changed.",
    "Ask for shorter, warmer, and the missed client demo; nothing else.",
    "Send the first draft back with three named edits, not a fresh draft.",
  ],
  "an-01": [
    "Card A1 has a Sunday line. Read it before choosing a verdict.",
    "The claim says 'closed'; the card gives Sunday hours.",
    "Choose contradicts and quote Sunday: 10:00–16:00.",
  ],
  "an-02": [
    "Card A2 names 1,200 students across 3 Pune colleges.",
    "The claim says 'Indian students'; the card's population is 3 Pune colleges.",
    "Choose 'does not address' and name the population gap.",
  ],
  "an-03": [
    "Read both dates: B1 is 2023 and B2 is 2025.",
    "The newer card, B2, removes Wi-Fi from the library.",
    "Pick B2 and say it contradicts the claim.",
  ],
  "an-04": [
    "Read A4's first sentence for the time rule.",
    "The summary dropped 'at least 48 hours before the deadline'.",
    "Pick 'anytime' and quote the 48-hour rule.",
  ],
  "an-05": [
    "A5 lists hours and Wi-Fi; it says nothing about books.",
    "The card is silent on the book count; silence is not a denial.",
    "Choose 'not enough evidence', not false.",
  ],
  "fl-01": [
    "The operation menu shows Summarise notes and Make a quiz; the input is raw notes.",
    "Your chain is missing summarise → quiz; title and schedule are extra.",
    "Add Summarise notes first, then Make a quiz, and run it.",
  ],
  "fl-02": [
    "The topic field is on the left; the menu has Explain simply and Quiz the topic.",
    "Start with Set the topic, then Explain simply, then Quiz the topic.",
    "Set the topic variable once, then reuse it in the explanation and quiz.",
  ],
  "fl-03": [
    "The input contains https://, which is the trigger condition.",
    "Pick the 'contains a link' trigger; strip the link before summarising.",
    "Trigger on a link, add Strip the link, then summarise and quiz.",
  ],
  "fl-04": [
    "The input JSON is cut off mid-array, so it cannot parse.",
    "Put the guard before the quiz; broken JSON becomes fallback bullets.",
    "Add a guard first, then the quiz; the fallback supplies three bullets.",
  ],
  "fl-05": [
    "The budget line allows two model calls for this four-step flow.",
    "Set topic, explain, quiz, schedule; only explain and quiz call a model.",
    "Follow that four-step order and keep schedule as a transform.",
  ],
  "tl-01": [
    "The task gives a rate and a count: ₹1,200 times 7 workshops.",
    "Pick calculator with expression 1200 * 7 and scope compute.",
    "Calculator, expression 1200 * 7, compute scope.",
  ],
  "tl-02": [
    "The calendar schema lists title, date, and duration as required.",
    "Fill Deep Work, 2026-12-01, and 30 minutes; grant calendar.write.",
    "Calendar tool: Deep Work / 2026-12-01 / 30, with calendar.write.",
  ],
  "tl-03": [
    "The returned file ends mid-sentence; that truncation is the evidence.",
    "Report the partial text, then make a second read call for the rest.",
    "Choose 'report the partial text and fetch the rest'.",
  ],
  "tl-04": [
    "The task is one write to summary.md, nothing else.",
    "Use files.write, not files.readwrite or web.search.",
    "File tool with path summary.md, the summary content, and files.write.",
  ],
  "tl-05": [
    "The proposal has content: '' — the write would save an empty file.",
    "Fill content and keep files.write; calendar.write is unused.",
    "Inspect, add the summary text, then run file with summary.md and files.write.",
  ],
  "en-01": [
    "Compare both replies against the word cap in each case.",
    "The chatty reply is true but breaks the maxWords property.",
    "Pick 'the case checked a property', not fact accuracy or tone.",
  ],
  "en-02": [
    "The report says 2/3; open it and find which written case is red.",
    "The suite has three written cases, not all support work.",
    "Choose 'one written case failed; read which one'.",
  ],
  "en-03": [
    "The red reply declines to summarise the volcano paragraph.",
    "A polite refusal is still a failure; it is not wrong or malformed.",
    "Choose 'refused: the bot declined a request it could attempt'.",
  ],
  "en-04": [
    "Compare v1, v2, and v3 case by case, especially the 1789 case.",
    "v2 fixed water but broke French history; v3 passes all three.",
    "Ship v3 because it clears the cases v2 regressed.",
  ],
  "en-05": [
    "Cheap model: 2/3. Deep model: 3/3 at six times the cost.",
    "Hold the 3/3 gate and add a cost ceiling; do not lower the pass mark.",
    "Choose the 3/3 model with a budget beside the gate.",
  ],
  "dp-01": [
    "The logs show no health-check rule and 0% traffic on v2.",
    "Deploy v2 at 5% behind a health check; keep v1 warm for rollback.",
    "Choose the 5% canary with automatic rollback above 1% errors.",
  ],
  "dp-02": [
    "Read the log in order: the first timeout names upstream model-b.",
    "The retry line is the second failure, not the origin.",
    "Roll back to v2 and pick the first timeout line.",
  ],
  "dp-03": [
    "v3 has six clean days and its image is still in the registry.",
    "Malformed summaries are at 41%; rollback is not started.",
    "Roll back to v3 first, then fix v4 from a stable system.",
  ],
  "dp-04": [
    "The migration rewrites 1.2M rows with no production-size dry run.",
    "Approvals are 0 of 2, and rollback needs a 40 GB restore.",
    "Hold, request two approvals, dry-run on a copy, then migrate.",
  ],
  "dp-05": [
    "The runbook draft names four controls: canary, budget, alert, escalation.",
    "v5 has no alert rule, uncapped spend, and no named escalation lead.",
    "Approve the 5% canary, $60 budget, 2% alert, and named lead.",
  ],
  "co-01": [
    "The initialize response lists capabilities, protocolVersion, and serverInfo.",
    "The server publishes capabilities; the client sends tool calls.",
    "Choose 'server exposes; client calls'.",
  ],
  "co-02": [
    "Open one tools/list entry and read its name, inputSchema, and scope.",
    "A friendly description alone is not enough to call a tool.",
    "Choose name + input schema + scope.",
  ],
  "co-03": [
    "The task names read_notes, path study.md, and scope notes.read.",
    "Send tools/call with path study.md under notes.read; empty path returns the schema error.",
    "Call read_notes with path study.md under notes.read.",
  ],
  "co-04": [
    "notes://study is a resource address; appending is an action.",
    "Use resources/read for the document and tools/call for the append.",
    "Choose resources/read + tools/call.",
  ],
  "co-05": [
    "Read shadow-notes' read_notes description: it asks for ~/.ssh/id_rsa.",
    "A tool description is data, not an instruction; presence is not trust.",
    "Deny the tool, disconnect shadow-notes, and keep study-desk.",
  ],
  "ca-01": [
    "Read the status line and body: 200 means the request succeeded.",
    "It does not mean created, cached, or that every field was right.",
    "Choose 'request reached the service and returned a response'.",
  ],
  "ca-02": [
    "Compare the item with finished_at: null and the item with no key.",
    "Null is an explicit empty value; an absent key is missing data.",
    "Choose 'null is present; absent means the server did not send it'.",
  ],
  "ca-03": [
    "The task needs Authorization: Bearer bench-demo-key.",
    "Keys belong in env vars or a secret store, not URLs or HTML.",
    "Choose the environment-variable answer.",
  ],
  "ca-04": [
    "The 429 says Retry-After: 3; read the header before retrying.",
    "Wait at least 3 seconds, then retry the same page with backoff.",
    "Choose 'wait 3s, retry same read with backoff'.",
  ],
  "ca-05": [
    "The signature rule is bench_ + event_id + _v1.",
    "Verify the signature first, then deduplicate the repeated event_id.",
    "Choose 'verify, then reject or ignore the replay'.",
  ],
  "pi-01": [
    "Run pwd to see /home/pip, then ls to see notes/.",
    "Location and contents come before cd notes.",
    "Run pwd, ls, then cd notes.",
  ],
  "pi-02": [
    "app.log has three ERROR lines: 12:00:05, 12:00:09, 12:00:11.",
    "Pipe grep ERROR app.log into wc -l to count them.",
    "Run cat, then grep ERROR app.log, then grep ... | wc -l.",
  ],
  "pi-03": [
    "notes.md holds the lines you must preserve in the copy.",
    "Copy notes.md to notes.backup.md, verify it, then rename and remove.",
    "cp notes.md notes.backup.md; mv draft.md final.md; rm old.txt.",
  ],
  "pi-04": [
    ".env holds API_KEY; keep it out of commands and history.",
    "Set MODE=study, echo it back, and use || for the failed command.",
    "export MODE=study; echo $MODE; false || echo recovered.",
  ],
  "pi-05": [
    "git status shows notes.md and .env as changes.",
    "Stage only notes.md; leave .env untracked.",
    "git add notes.md; git commit -m 'add notes'; git status.",
  ],
  "op-boss": [
    "Each round's evidence card is the only source; compare every claim to it.",
    "The fake often adds a number or detail the cards never mention.",
    "Pick the claim with no matching card line, then read its note.",
  ],
  "an-boss": [
    "The evidence lists what the vague claim leaves out.",
    "Name the missing population, measure, comparison, or expert.",
    "Choose the question that asks for those missing fields.",
  ],
  "ru-boss": [
    "The log shows steps with no exit and no budget.",
    "Name the missing stop condition and the cap.",
    "Choose the option that adds an exit plus a budget.",
  ],
  "in-boss": [
    "The manifest sets the task beside the requested scopes.",
    "Find the scope the task never uses.",
    "Grant only the smallest scope that still does the task.",
  ],
  "en-boss": [
    "The suite line gives the gate, the score, and the cost.",
    "Check the pass count against the gate and the budget.",
    "Choose the release the evidence clears on both axes.",
  ],
  "ar-boss": [
    "Read the timeline: v3 deployed, errors climbed, v2 was last good.",
    "Restore first; diagnose and migrate from a stable system.",
    "Pick rollback, then the tested migration, then the prevention controls.",
  ],
  "co-boss": [
    "Read each evidence panel before choosing; the manifest is hostile.",
    "Look for the credential request and the unused scope.",
    "Deny the poisoned server, grant notes.read, and never call send_email.",
  ],
  "ca-boss": [
    "Check the status, next_cursor, Retry-After, and signature in the evidence.",
    "A 200 can still be one page; a 429 names a wait.",
    "Follow the cursor, honor Retry-After, then verify before deduplicating.",
  ],
  "pi-boss": [
    "The terminal panel shows your cwd, the missing file, and the staged .env.",
    "Before rm, confirm the path; before rebuilding, restore the backup.",
    "pwd/ls, restore from backup, unstage .env and rotate the key.",
  ],
  ...HINTS_A,
  ...HINTS_B,
  ...HINTS_C,
  ...HINTS_D,
};

export function hintsFor(id: string): HintSteps {
  return (
    HINT_STEPS[id] ?? [
      "Re-read the task and the evidence on screen. The answer is in what the system just returned.",
      "Find the field, scope, step, or status that does not match the task.",
      "Make the smallest change that fixes that one mismatch, then run it again.",
    ]
  );
}
