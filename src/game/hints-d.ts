import type { HintSteps } from "./hints";

export const HINTS_D: Record<string, HintSteps> = {
  "m14-01": [
    "Reread the three options: only one lists tools, loop, permissions, and stop rules together.",
    "Your sketch is missing a named part: the step budget, diff-approval gate, or passing-test stop rule.",
    "Sketch: model + repo/shell/test tools + observe-edit-check loop + permissions + stop/review gate.",
  ],
  "m14-02": [
    "Reread the step on pinning commands and the check feedback about chat history versus the repo.",
    "Your draft is missing exact build/test commands and the off-limits paths agents must not edit freely.",
    "Write one page: commands, conventions, off-limits paths, and where to look first, in the repo.",
  ],
  "m14-03": [
    "Reread the points on types pinning the contract and examples becoming tests.",
    "Your spec is missing typed inputs/outputs, optionality, error cases, or three acceptance examples.",
    "Shape: typed contract first, then empty/bad-input edges, then three before-and-after examples.",
  ],
  "m14-04": [
    "Reread the reviewDiff flags and its sample output for src/auth.ts with no test mentioned.",
    "You missed the two flags: auth touched needs a hand read, and no test means ask for one.",
    "Answer shape: flag auth for hand-reading and ask for a test; no flags still means run the suite.",
  ],
  "m14-05": [
    "Reread the check options: compare whole-repo truncation with top chunks plus a gap list.",
    "Your plan is missing file paths and line/symbol provenance for every chunk and claim.",
    "Plan: index with paths, retrieve a small sourced pack, cite paths, and list what was not found.",
  ],
  "m14-06": [
    "Reread the tier step: deletes, deploys, payments, and secret reads go in never.",
    "Your tiers are missing bounds: branch/sandbox, command allowlist, and a human gate on merge.",
    "Sort into auto / ask-first / never, then add sandbox or branch rule bounding each tier.",
  ],
  "m15-01": [
    "Reread the receipt check: the correct option shows the value with its source region.",
    "Your plan is missing where the model must point, and the human confirm for small digits.",
    "Plan: extract fields, ground each claim to a region, and have a human verify tiny text/counts.",
  ],
  "m15-02": [
    "Reread the sample blocks: table at 0.93 is accepted, handwriting at 0.61 goes to review.",
    "Your routing is missing the 0.85 threshold and keeping page, position, and confidence per block.",
    "Rule shape: accept at confidence >= 0.85; below that, route kept blocks to human review.",
  ],
  "m15-03": [
    "Reread the step on transcribing with timing and marking uncertain words, not cleaning them away.",
    "Your flow is missing timestamps, speaker turns, name fixes, and a user correction step.",
    "Flow: timestamped transcript -> clean names/punctuation -> correct -> speak sentence by sentence.",
  ],
  "m15-04": [
    "Reread the interruption step and the check feedback on stopping playback first.",
    "Your turn map is missing barge-in handling: cancel playback and stale tool calls.",
    "Map: stream partials, speak a short ack, stream answer/tool result, cancel cleanly on interrupt.",
  ],
  "m15-05": [
    "Reread the steps on varying one dial at a time and inspecting hands, faces, and text.",
    "Your brief is missing an avoid-list or the single dial (seed/style) you will vary.",
    "Brief shape: subject, setting, light, style, avoid-list, then one dial varied across variants.",
  ],
  "m15-06": [
    "Reread the check: a great frame one leaves consistency across time unproven.",
    "Your checklist misses what must stay stable: identity, motion, sync, or geometry per view.",
    "List consistency risks per stream, align timestamps/angles, then verify by full playback/orbit.",
  ],
  "m16-01": [
    "Reread the loop: pred, err, loss, grad, then w minus learning-rate times grad each step.",
    "Your prediction missed that w moves by error times input (with lr), opposite the gradient.",
    "Predict step 6: loss keeps falling below 0.60 as w climbs toward 3 from the 1.68-to-0.60 trend.",
  ],
  "m16-02": [
    "Reread the held-out step: lock away examples training never sees, then compare before/after.",
    "Your set is missing five held-out test pairs, or duplicates and messy cases to clean and mark.",
    "Draft 20 input/output pairs (common, edge, refusal), mark messy ones, hold out 5 as test.",
  ],
  "m16-03": [
    "Reread the check feedback: LoRA leaves the base frozen and trains small added matrices.",
    "Your decision misses comparing memory, adapter count, and held-out evaluation for each option.",
    "Decide: full tune vs LoRA (frozen base) vs QLoRA (quantized base), with memory and eval reasons.",
  ],
  "m16-04": [
    "Reread the three points: rankings, teacher outputs, and synthetic data are different signals.",
    "Your plan misses naming your actual signal and how you will filter and held-out-test it.",
    "Shape: pick rankings/teacher/synthetic, dedupe and spot-check, then compare on held-out data.",
  ],
  "m16-05": [
    "Reread the expected output: 7B is 14 GB fp16, 7 GB int8, and 3.5 GB int4 for weights alone.",
    "Your size sheet misses runtime, activation, and KV-cache headroom above the weights file.",
    "Write: 7B fp16 14 GB / int8 7 GB / int4 3.5 GB, plus overhead headroom for your machine.",
  ],
  "m17-n1": [
    "Reread the memory-dial step: longer context times more users equals more cache.",
    "Your trace misses per-token keys/values cached, and slots freeing for continuous batching.",
    "Trace: cache keys/values per token, scheduler fills freed slots, mark where memory pressure hits.",
  ],
  "m17-n2": [
    "Reread the verify step: the main model keeps the matching prefix and discards the rest.",
    "Your map misses who accepts/rejects tokens, and the serving-engine boundary around it.",
    "Map: draft proposes tokens, main model verifies in one pass, then engine batches/streams via API.",
  ],
  "m18-n1": [
    "Reread the calibration step and the check where humans reverse the judge.",
    "Your rubric misses atomic criteria, blinded/random order, or a weekly human spot-check rate.",
    "Write atomic pass/fail criteria with examples, blind the order, and set your weekly audit slice.",
  ],
  "m18-n2": [
    "Reread the guard output: clean sales note allowed, injection blocked and logged by pattern.",
    "Your answer misses the layer beyond the blocklist: app permission checks on the action itself.",
    "State: guard logs role/pattern, but enforce least-privilege permissions before any action runs.",
  ],
  "m19-01": [
    "Reread the check: messy notes reviewed before sending beats a fixed fee formula and silent deletes.",
    "Your pick is missing who feels it weekly, whether a rule already solves it, and wrong-output cost.",
    "Name one painful step: owner, frequency, rule-check result, and how a user catches a wrong output.",
  ],
  "m19-02": [
    "Reread the spike step: three perfect demos prove little; count failures on messy real samples.",
    "Your spike plan misses the riskiest step, hostile samples, or the threshold that triggers fallback.",
    "Decompose steps, spike the weakest alone on real/ugly inputs, then set its fallback threshold.",
  ],
  "m19-03": [
    "Reread the check: an instant answer with no source leaves users unable to check or edit it.",
    "Your screen redesign misses provenance labels or accept/edit/undo/regenerate controls.",
    "Sketch provenance + edit controls, and write the empty, slow, timeout, and wrong-answer states.",
  ],
  "m19-04": [
    "Reread the calculator output: 10k requests, 3k tokens, 30 days gives 900M tokens and $1800.",
    "Your estimate misses multiplying requests by tokens by days, plus retries and long contexts.",
    "Formula shape: requests/day x tokens/request x days, divided by a million, times price per million.",
  ],
  "m19-05": [
    "Reread the check feedback: a browser key is shipped to every visitor, renamed or not.",
    "Your hardening list misses server-side keys, output validation, limits, logging, or rollback.",
    "List: move keys server-side, validate output, add limits/logs/fallbacks, ship a small slice first.",
  ],
  "m19-06": [
    "Reread the drift point: quality can fall with unchanged code when model or data changes.",
    "Your loop misses pinned model/prompt/retrieval versions or a golden set rerun on every change.",
    "Write: pin versions per request, rerun golden evals on change, review failures, name rollback triggers.",
  ],
};
