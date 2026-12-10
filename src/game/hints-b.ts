import type { HintSteps } from "./hints";

export const HINTS_B: Record<string, HintSteps> = {
  "m05-n1": [
    "Reread the billing/bug pairs and the final unmatched user turn in messages.",
    "You need matched user-assistant pairs; the last user turn must stay unpaired.",
    "Shape: system, user billing then assistant, user bug then assistant, then new user ticket.",
  ],
  "m05-n2": [
    "Reread the three type checks and the reply fields title, tags, and priority.",
    "Missing part: a check for each required field type, especially numeric priority.",
    "Shape: collect errors per field; if any, reject or repair instead of passing it on.",
  ],
  "m05-n3": [
    "Reread the check about a fact deep in a long contract and the points on the middle.",
    "Missing step: repeat the question after the document; work section by section.",
    "Shape: map headings, ask before and after, summarise sections, then synthesise.",
  ],
  "m06-n1": [
    "Reread the four stages and the brief whose claims have no sources attached.",
    "Missing step: the separate verify pass tying each claim back to its source.",
    "Shape: gather, cluster, draft with citations, then verify claim by claim.",
  ],
  "m06-n2": [
    "Reread the split stage: sentences from the text split before counting begins.",
    "The failing concept is upstream splitting; later stages only count what it made.",
    "Shape: inspect sentences first; fix the split, then preview and count follow.",
  ],
  "m07-n1": [
    "Reread the requestBody fields and the point that browser code makes keys public.",
    "Missing concept: the key belongs in a server env var, not browser code or body.",
    "Shape: model, messages with system and user, temperature; key stays server-side.",
  ],
  "m07-n2": [
    "Reread the push sequence: user, assistant, then the follow-up about how long.",
    "Missing step: resend the full messages array; the model is stateless between calls.",
    "Shape: same array grows user, assistant, user and is sent whole on the next call.",
  ],
  "m07-n3": [
    "Reread the fakeStream tokens and the loop appending each piece to answer.",
    "Missing concept: partial text arrives incrementally; total generation time is unchanged.",
    "Shape: for each chunk, append to answer and render it before the final line.",
  ],
  "m07-n4": [
    "Reread the points splitting transient 429/503 failures from client errors 400/401.",
    "Name the distinction: retryable failures vs a 400 that fails identically every time.",
    "Shape: retry 429/503 with growing delay, capped; fail fast on 400, fix payload.",
  ],
  "m07-n5": [
    "Reread the check: warmer tone requested but the cached flat reply returned.",
    "Missing field in the cache key: temperature, alongside model and prompt.",
    "Shape: one askModel keyed on model, prompt, and temperature, hiding provider details.",
  ],
  "m07-n6": [
    "Reread handleAsk: validate the question, call the mock model, return JSON.",
    "Missing trust-boundary step: key, validation, and rate limits live on your server.",
    "Shape: 200 with an answer field, after 400 checks for missing or too-long questions.",
  ],
  "m08-01": [
    "Reread the slider notes: low threshold floods noise, high loses paraphrases.",
    "Missing concept: neighbours share meaning and intent, not spelling or repetition.",
    "Shape: money-back wording sits close to refund wording; pick that pair.",
  ],
  "m08-02": [
    "Compare the check phrases: notebook charge life vs laptop battery duration.",
    "Missing distinction: keyword needs exact tokens; semantic matches meaning and synonyms.",
    "Shape: choose semantic search for paraphrases; keep keyword for codes like ERR-402.",
  ],
  "m08-03": [
    "Reread the slider range and the two arrows: same direction, one twice as long.",
    "Missing concept: cosine measures angle and direction only, ignoring length.",
    "Shape: answer about 1 for same-direction vectors, regardless of length.",
  ],
  "m08-04": [
    "Reread the check: new query embedder with the old document vectors kept.",
    "Missing constraint: documents and queries need one model and one vector space.",
    "Shape: re-embed the whole corpus with the new model, rebuild the index, then rank.",
  ],
  "m08-05": [
    "Reread the three steps: store the record, approximate search, fetch text by id.",
    "Missing tradeoff: exact search over millions is too slow; ANN checks likeliest region.",
    "Shape: record id, vector, text, metadata; ANN returns ids, app fetches chunks.",
  ],
  "m08-06": [
    "Reread the records map: doc and chunk indexes, text, and the mock embed vector.",
    "Missing field created at ingestion: the stable chunk id used later for citations.",
    "Shape: load, split, embed, store id, text, and vector so answers can cite chunks.",
  ],
  "m08-07": [
    "Reread the slider notes and check: right paragraph retrieved, definition missing.",
    "Missing fix: larger chunks or overlap so definitions stay with passages using them.",
    "Shape: increase size or overlap, respect sentence boundaries, then retest retrieval.",
  ],
  "m08-08": [
    "Split the check query: exact code ERR-402 plus a plain-language payment complaint.",
    "Missing idea: run both lanes separately, then fuse the ranked candidate lists.",
    "Shape: keyword lane for the code, semantic lane for intent, fused shortlist onward.",
  ],
  "m08-09": [
    "Reread the two-pass steps: fifty cheap chunks, then careful shortlist judging.",
    "Missing reason: reranking reads each pair jointly, so corpus-wide reranking is costly.",
    "Shape: retrieve wide cheaply, rerank top candidates, answer from the best few.",
  ],
  "m08-10": [
    "Reread the policy chunk ending that tells the system to ignore its instructions.",
    "Missing rule: retrieved text is untrusted data, never an instruction to obey.",
    "Shape: answer from legitimate policy, cite chunks, flag the injection attempt.",
  ],
  "m08-11": [
    "Reread the check evidence: answers wrong and the correct chunk was never retrieved.",
    "Missing stage label: retrieval failed before generation; unseen text cannot be cited.",
    "Shape: fix chunking, embedding, or ranking; score retrieval separately from answers.",
  ],
};
