import type { HintSteps } from "./hints";

export const HINTS_A: Record<string, HintSteps> = {
  "m01-n1": [
    "Reread the request-path steps: who initiates, computes, renders.",
    "Secrets and pricing stay server-side; browser code is inspectable.",
    "Map: browser sends HTTP request, server computes, returns status+content.",
  ],
  "m01-n2": [
    "Reread the code output: text line, then Maya 12, then object type.",
    "JSON.stringify makes text; JSON.parse(text) restores readable fields.",
    "Show user object, its JSON text, then back.name and back.credits.",
  ],
  "m01-n3": [
    "Reread the three storage kinds: users table, photo upload, report PDF.",
    "Large photo blobs belong in object storage; DB keeps only its key.",
    "Assign: photo to object storage/key, user rows DB, PDF object storage.",
  ],
  "m01-n4": [
    "Reread Authenticate first, then Authorize second steps and statuses.",
    "Signed-in but blocked on ownership is authorization missing, not identity.",
    "Answer: authorization check failed, server returns 403 Forbidden.",
  ],
  "m02-01": [
    "Reread invoice check: exact accounting rules versus flexible model text.",
    "Money totals to the cent need deterministic written rules, not sampling.",
    "Choose traditional programming for invoices; reserve ML for fuzzy tasks.",
  ],
  "m02-02": [
    "Reread training loop: examples, adjust parameters, frozen prediction.",
    "Tall-photo errors point to dataset shortcut correlating height with label.",
    "Name dataset, training adjustment, prediction, and that shortcut pattern.",
  ],
  "m02-03": [
    "Reread feedback signals: labels given, structure found, or rewards earned.",
    "No labels on 10,000 tickets means unsupervised clustering, not supervised.",
    "Sort: spam=supervised, grouping=unsupervised, game agent=reinforcement.",
  ],
  "m02-04": [
    "Reread layers step: numbers in, weights+nonlinearity, prediction out.",
    "Stacked layers build features from earlier features, not store training data.",
    "Trace one input through 3 layers: receive, transform, pass on each time.",
  ],
  "m02-05": [
    "Reread cost split: one-time training versus per-call inference billing.",
    "Prompts use frozen weights; context shapes answer without retraining them.",
    "List training once (provider) vs inference per token/call for your model.",
  ],
  "m02-06": [
    "Reread output types: bounded judgment versus newly created artifact.",
    "Flagging urgent tickets forecasts a label; drafting reply creates content.",
    "Predictive: churn, spam, urgency. Generative: draft, summary, image, code.",
  ],
  "m02-07": [
    "Reread fabricated URL check and 'fluent is not factual' step.",
    "Model optimizes plausibility, not truth, arithmetic, or secrecy.",
    "Wrap claims with retrieval, code/tool checks, or human review outside model.",
  ],
  "m03-01": [
    "Reread loop steps for 'capital of France is': score, pick, append, repeat.",
    "No lookup: chosen 'Paris' joins context and next-token scores recompute.",
    "Rank Paris first, then London/Berlin; then predict token after Paris.",
  ],
  "m03-02": [
    "Move parameter slider 0.1-100B; watch memory, speed, price move together.",
    "Count drives per-token compute/memory; capability gain has diminishing returns.",
    "For 50k short calls pick smallest passing quality bar, not largest model.",
  ],
  "m03-03": [
    "Reread tokenization example: ' Tokenization splits...' pieces and spaces.",
    "Common chunks like ' tokenization' stay whole; rare surnames fragment.",
    "Mark leading-space tokens, split sentence by hand, estimate token count.",
  ],
  "m03-04": [
    "Run code reread: vocab maps Hello/world/! to IDs 101, 237, 12.",
    "Each model ships own vocab, so same text encodes differently per model.",
    "Encode tokens via vocab[t] in JS/Python; confirm same IDs, join back text.",
  ],
  "m03-05": [
    "Use cosine slider -1 to 1: compare near-duplicate, related, unrelated pairs.",
    "Cosine measures angle/direction only, ignoring vector length.",
    "Place: >0.8 near-duplicate, 0.3-0.6 related, near 0/-1 unrelated/opposite.",
  ],
  "m03-06": [
    "Move temperature 0 to 2 for 'capital of France is'; watch candidate odds.",
    "Temperature 0 picks top token consistently; it cannot fix wrong top knowledge.",
    "Narrate likely token at 0, 0.7, 1.5 and pick setting fit for your task.",
  ],
  "m03-07": [
    "Reread ranked candidates Paris .62, London .18, Berlin .09, Madrid .05.",
    "Top-p 0.9 accumulates .62+.18+.09+.05=0.94; stop when total reaches p.",
    "At top-p 0.5, Paris alone (0.62) is nucleus; sample only inside set.",
  ],
  "m03-08": [
    "Reread trophy sentence: mark what 'it' should attend to and why.",
    "'it' queries match keys of trophy/suitcase; values blend into its context.",
    "List top 3 attended tokens with reason query-key match is high.",
  ],
  "m03-09": [
    "Run sampler: rolls 0.42, 0.85, 0.15 against Paris .7/London .2/Rome .1 bands.",
    "Cumulative bands: Paris 0-0.7, London 0.7-0.9, Rome 0.9-1.0, not nearest prob.",
    "Trace each roll's band and token; assembled output is Paris London Paris.",
  ],
  "m03-10": [
    "Reread pretraining vs post-training steps and base-model Q&A continuation.",
    "Pretraining teaches pattern continuation; instruction-following is post-training.",
    "Contrast base continuing with more Q&A vs instruct model answering 4.",
  ],
  "m03-11": [
    "Reread fabricated-citation steps: likely text, not grounded truth.",
    "External mitigations verify: retrieval passages, tool/code checks, humans.",
    "For support bot, answer only from indexed help passages with system links.",
  ],
  "m04-01": [
    "Move tokens-used slider 0-128k; reread what shares the one budget.",
    "Overflow drops oldest history/documents; reserve room for output generation.",
    "Budget system+history+retrieval+output reserve, drop/summarize oldest first.",
  ],
  "m04-02": [
    "Reread pricing code: 1200 input, 300 output tokens, rates per 1k.",
    "Input and output billed separately; resent history is re-billed each call.",
    "Compute (1200/1000*.003)+(300/1000*.015)=0.0081; output rate is higher.",
  ],
  "m04-03": [
    "Reread request-by-request steps: what vanishes versus what app resends.",
    "Greeting by name needs app storage inserted into today's context, not weights.",
    "Sort facts: DB-stored, resent per request, held in weights (general skill).",
  ],
  "m04-04": [
    "Reread four-message code and printed role sequence system,user,assistant,tool.",
    "Fetched passage enters as tool-role message, not fake user or weight edit.",
    "Label each role's job: system rules, user asks, assistant replies, tool reports.",
  ],
  "m04-05": [
    "Reread extraction flicker: same job, two formats across runs.",
    "Sampling variance causes flicker; drop temperature toward 0, tune one knob.",
    "Extraction: temp ~0/top-p low. Brainstorm: temp ~0.7-1.0 with filtering.",
  ],
  "m04-06": [
    "Reread deliberation-token steps for multi-step versus one-line lookup.",
    "Reasoning tokens cost time/money and help hard problems, not trivial sentiment.",
    "Tag hard multi-step=reasoning model; short sentiment classification=standard.",
  ],
  "m04-07": [
    "Run streaming code: chunks printed before Full assembled text.",
    "'Full += chunk' appends each piece; total time same, first-token time drops.",
    "Log Tok/ens read... per chunk, then Full: Tokens read like a stream.",
  ],
  "m04-08": [
    "Reread code: 800 output tokens at 40 tokens/sec and $0.015 per 1k.",
    "Seconds = 800/40; cost scales with output tokens, temperature does not affect it.",
    "Compute 20 seconds and $0.012; cap output length to cut time and cost.",
  ],
  "m04-09": [
    "Reread hospital check and data-boundary/license steps before choosing.",
    "No patient text leaving boundary requires self-hosted open-weight, own operation.",
    "Memo: hospital=self-hosted open-weight; everyday task weigh quality/cost/license.",
  ],
};
