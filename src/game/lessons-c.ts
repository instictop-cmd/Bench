import type { CurrLesson } from "./curriculum";

export const LESSONS_C: CurrLesson[] = [
  {
    id: "m09-n1",
    moduleId: "m09",
    order: 1,
    kind: "visual",
    title: "The Model Proposes, the App Executes",
    goal: "Separate proposing a tool call from actually running it.",
    task: "Trace one tool call end to end and name who owns each step.",
    points: [
      "The model only proposes a call: a tool name plus arguments that should match the schema you advertised.",
      "Your app validates arguments, checks permission, executes the real function, and handles side effects.",
      "The tool result goes back to the model as a new message; only then does the model continue.",
    ],
    steps: [
      { heading: "Model proposes", body: "Given the tool list and schema, the model emits a structured intent such as get_weather with city Oslo. Nothing has run yet." },
      { heading: "App executes", body: "Your code validates the arguments, checks the user may call this tool, runs the handler, and catches errors." },
      { heading: "Result returns", body: "You send the result (or a structured error) back in the next turn so the model can answer or call another tool." },
    ],
    check: {
      prompt: "Who actually executes a tool the model proposes?",
      options: [
        { id: "a", label: "The model itself, inside the provider", correct: false, feedback: "The model has no side effects of its own. It only returns a proposed call as text/structure." },
        { id: "b", label: "Your application or a tool runtime you control", correct: true, feedback: "Correct. The app validates, authorizes, and runs the function, then returns the result." },
        { id: "c", label: "The end user's browser automatically", correct: false, feedback: "Browsers do not run your tools unless your app code explicitly dispatches them there." },
      ],
    },
    sourceIds: ["mcp-intro"],
    lastReviewed: "2026-12-06",
    xp: 15,
    artifact: { id: "art-m09-n1", name: "Tool-call boundary diagram", note: "Model proposes, app executes, result returns." },
    minutes: 5,
  },
  {
    id: "m09-n2",
    moduleId: "m09",
    order: 2,
    kind: "visual",
    title: "Parallel Tool Calls",
    goal: "Batch independent calls and serialize dependent ones.",
    task: "Sort a set of calls into safe parallel batches and ordered steps.",
    points: [
      "Calls with no dependency on each other can be proposed together and run concurrently to save latency.",
      "A call that needs another call's output must wait for that result in a later turn.",
      "Match every returned result to its call by id, and handle a partial failure without discarding the successes.",
    ],
    steps: [
      { heading: "Find dependencies", body: "Ask of each call: does its arguments need another call's result? If yes, it belongs in a later turn." },
      { heading: "Dispatch independent calls together", body: "Send the independent batch in one turn and let your runtime run them concurrently with a timeout each." },
      { heading: "Reconcile by call id", body: "Attach each result or error to its call id before the next model turn, so one failure does not scramble the rest." },
    ],
    check: {
      prompt: "Which calls are safe to run in parallel in one turn?",
      options: [
        { id: "a", label: "All calls, even when one needs another's result as input", correct: false, feedback: "Dependent calls cannot run together: the second does not yet have the input the first will produce." },
        { id: "b", label: "Only calls that do not depend on each other's results", correct: true, feedback: "Correct. Independence is the test for batching; dependence forces sequencing." },
        { id: "c", label: "None. Tool calls must always run one per turn", correct: false, feedback: "Independent calls are routinely batched in a single turn to cut latency." },
      ],
    },
    sourceIds: ["openai-docs"],
    lastReviewed: "2026-12-06",
    xp: 15,
    artifact: { id: "art-m09-n2", name: "Parallel batch planner", note: "Independent calls batched, dependent calls sequenced." },
    minutes: 5,
  },
  {
    id: "m09-n3",
    moduleId: "m09",
    order: 3,
    kind: "code",
    title: "Tool Failures & Retries",
    goal: "Wrap a tool call so transient failures retry safely and permanent failures stop fast.",
    task: "Build a bounded retry wrapper with backoff around a flaky tool.",
    points: [
      "Retry only transient failures such as timeouts and 5xx responses; invalid arguments and permission errors will fail again.",
      "Bound attempts and back off between tries so a struggling dependency is not hammered.",
      "After the last attempt, return a structured error the model or user can act on instead of throwing raw exceptions.",
    ],
    code: {
      js: `async function callToolWithRetry(run, args, attempts = 3) {
  let lastError;
  for (let i = 1; i <= attempts; i++) {
    try {
      return { ok: true, result: await run(args) };
    } catch (err) {
      lastError = err;
      const retryable = err.code === "TIMEOUT" || err.status >= 500;
      if (!retryable || i === attempts) break;
      await sleep(200 * i);
    }
  }
  return { ok: false, error: lastError.message };
}`,
      python: `def call_tool_with_retry(run, args, attempts=3):
    last_error = None
    for i in range(1, attempts + 1):
        try:
            return {"ok": True, "result": run(args)}
        except ToolError as err:
            last_error = err
            retryable = err.code == "TIMEOUT" or err.status >= 500
            if not retryable or i == attempts:
                break
            time.sleep(0.2 * i)
    return {"ok": False, "error": str(last_error)}`,
      expectedOutput: "Transient timeouts succeed within 3 attempts; a validation error returns ok:false immediately.",
    },
    check: {
      prompt: "Which tool error should not be blindly retried?",
      options: [
        { id: "a", label: "A timeout from a downstream service", correct: false, feedback: "Timeouts are classic transient failures and are exactly what bounded retries are for." },
        { id: "b", label: "Invalid arguments that fail schema validation", correct: true, feedback: "Correct. The same bad arguments will fail every attempt; fix the call or report the structured error." },
        { id: "c", label: "A brief 503 from the weather API", correct: false, feedback: "A 503 is transient. Back off briefly and retry within your attempt budget." },
      ],
    },
    sourceIds: ["openai-docs"],
    lastReviewed: "2026-12-06",
    xp: 25,
    artifact: { id: "art-m09-n3", name: "Retry wrapper", note: "Bounded attempts, retry only transient errors, structured failure." },
    minutes: 9,
  },
  {
    id: "m10-n1",
    moduleId: "m10",
    order: 1,
    kind: "code",
    title: "JSON-RPC in 90 Seconds",
    goal: "Read an MCP message as a JSON-RPC request, response, or notification.",
    task: "Build a tools/call request and its matching response objects.",
    points: [
      "A request carries jsonrpc, a method, params, and an id that ties the response back to this call.",
      "A successful response carries the same id and a result; a failure carries an error object instead.",
      "A notification has no id and expects no response; it is fire-and-forget, such as a cancellation notice.",
    ],
    code: {
      js: `const request = {
  jsonrpc: "2.0",
  id: 1,
  method: "tools/call",
  params: { name: "get_weather", arguments: { city: "Oslo" } }
};

const success = {
  jsonrpc: "2.0",
  id: 1,
  result: { content: [{ type: "text", text: "2C and clear" }] }
};

const failure = {
  jsonrpc: "2.0",
  id: 1,
  error: { code: -32602, message: "city is required" }
};`,
      python: `request = {
    "jsonrpc": "2.0",
    "id": 1,
    "method": "tools/call",
    "params": {"name": "get_weather", "arguments": {"city": "Oslo"}},
}
success = {
    "jsonrpc": "2.0",
    "id": 1,
    "result": {"content": [{"type": "text", "text": "2C and clear"}]},
}
failure = {"jsonrpc": "2.0", "id": 1, "error": {"code": -32602, "message": "city is required"}}`,
      expectedOutput: "Request id 1 matches both the success result and the error variant.",
    },
    check: {
      prompt: "How do you know a JSON-RPC message expects no reply?",
      options: [
        { id: "a", label: "It has no id; it is a notification", correct: true, feedback: "Correct. Notifications omit the id and get no response." },
        { id: "b", label: "Its method starts with the word notify", correct: false, feedback: "Method names such as tools/call are requests. The missing id is the signal, not the name." },
        { id: "c", label: "Its result field is null", correct: false, feedback: "A response can legitimately carry a null result; that still counts as a reply to a request." },
      ],
    },
    sourceIds: ["mcp-spec"],
    lastReviewed: "2026-12-06",
    xp: 25,
    artifact: { id: "art-m10-n1", name: "JSON-RPC message trio", note: "Request, result, and error sharing one id." },
    minutes: 8,
  },
  {
    id: "m10-n2",
    moduleId: "m10",
    order: 2,
    kind: "visual",
    title: "Transports: stdio vs Streamable HTTP",
    goal: "Choose the MCP transport that fits where the server runs.",
    task: "Match two deployment shapes to stdio and Streamable HTTP.",
    points: [
      "With stdio, the host launches the server as a local child process and exchanges messages over its stdin and stdout.",
      "With Streamable HTTP, the client POSTs JSON-RPC over HTTP and may receive streamed messages back on the same session.",
      "Pick by location and trust: local single-user tools suit stdio; remote, shared, or hosted servers need HTTP with authentication.",
    ],
    steps: [
      { heading: "Locate the server", body: "If the tool runs on the user's machine next to the host app, stdio keeps it simple and private by default." },
      { heading: "Wire the transport", body: "stdio pipes messages to a child process. Streamable HTTP sends them as HTTP requests and can stream server messages back." },
      { heading: "Secure the remote case", body: "An HTTP endpoint is reachable by others, so it needs authentication, authorization, and least-privilege scoping." },
    ],
    check: {
      prompt: "You are shipping a local tool your desktop app launches itself. Which transport fits?",
      options: [
        { id: "a", label: "stdio, talking to a child process on this machine", correct: true, feedback: "Correct. Local trusted tools commonly use stdio with no network exposure." },
        { id: "b", label: "Streamable HTTP, exposed on a public port", correct: false, feedback: "That opens a local tool to the network for no benefit; HTTP is for remote servers." },
        { id: "c", label: "Neither; MCP only works inside a browser", correct: false, feedback: "MCP servers commonly run as local processes or remote HTTP services, not only in browsers." },
      ],
    },
    sourceIds: ["mcp-spec", "mcp-intro"],
    lastReviewed: "2026-12-06",
    xp: 15,
    artifact: { id: "art-m10-n2", name: "Transport chooser", note: "Local child process vs remote HTTP session." },
    minutes: 6,
  },
  {
    id: "m10-n3",
    moduleId: "m10",
    order: 3,
    kind: "code",
    title: "Your First Local MCP Server Sketch",
    goal: "Sketch the handlers a minimal MCP server needs: list tools and call one safely.",
    task: "Write a validate-then-run handler for one tool.",
    points: [
      "The server advertises its tools with names, descriptions, and input schemas so hosts and models know what exists.",
      "On a call, validate arguments against the advertised schema before any side effect runs.",
      "Return results in the protocol content shape, and report bad input as a protocol error, not a crash.",
    ],
    code: {
      js: `const tools = [
  {
    name: "get_weather",
    description: "Current weather for a city",
    inputSchema: {
      type: "object",
      properties: { city: { type: "string" } },
      required: ["city"]
    }
  }
];

async function callTool(name, args) {
  if (name !== "get_weather") throw new Error("unknown tool");
  if (typeof args.city !== "string") throw new Error("city must be a string");
  const weather = await fetchWeather(args.city);
  return { content: [{ type: "text", text: weather }] };
}`,
      python: `TOOLS = [{
    "name": "get_weather",
    "description": "Current weather for a city",
    "inputSchema": {
        "type": "object",
        "properties": {"city": {"type": "string"}},
        "required": ["city"],
    },
}]

def call_tool(name, args):
    if name != "get_weather":
        raise ValueError("unknown tool")
    if not isinstance(args.get("city"), str):
        raise ValueError("city must be a string")
    return {"content": [{"type": "text", "text": fetch_weather(args["city"])}]}`,
      expectedOutput: "callTool rejects a missing city before any network call, and returns text content on success.",
    },
    check: {
      prompt: "Where does input validation belong in an MCP tool handler?",
      options: [
        { id: "a", label: "In the handler, before the side effect runs", correct: true, feedback: "Correct. The server is the trust boundary; validate against the schema first." },
        { id: "b", label: "Only in the model prompt, so the model behaves", correct: false, feedback: "Prompts guide the model but never enforce anything. Enforcement lives in server code." },
        { id: "c", label: "Nowhere; the host already guarantees valid input", correct: false, feedback: "Hosts pass through what the model proposed, so the server must re-validate." },
      ],
    },
    sourceIds: ["mcp-spec"],
    lastReviewed: "2026-12-06",
    xp: 25,
    artifact: { id: "art-m10-n3", name: "Minimal MCP server sketch", note: "Advertised schema plus validate-then-run handler." },
    minutes: 9,
  },
  {
    id: "m11-01",
    moduleId: "m11",
    order: 1,
    kind: "visual",
    title: "What Makes a System an Agent?",
    goal: "Name the parts that turn a model call into an agent.",
    task: "Check a system sketch against the agent definition and spot what is missing.",
    points: [
      "An agent pursues a goal by repeatedly observing state, deciding an action, and acting through tools.",
      "Its loop continues until the goal is met, it fails, a human intervenes, or a budget runs out.",
      "Autonomy is bounded: the tools, permissions, and stop conditions are set by the developer, not invented by the model mid-run.",
    ],
    steps: [
      { heading: "Goal enters", body: "A task with a defined success condition starts the run, not just a one-off question." },
      { heading: "Observe and decide", body: "The agent reads current state (files, tool outputs, errors) and picks the next action." },
      { heading: "Act and update", body: "It runs a tool, sees the result, and loops. Progress is judged against the goal each round." },
    ],
    check: {
      prompt: "Which ingredient makes a system an agent rather than a single model call?",
      options: [
        { id: "a", label: "A friendly chat interface", correct: false, feedback: "Chatbots can be one-shot responders. Interface style does not create agency." },
        { id: "b", label: "A repeated observe-decide-act loop toward a goal", correct: true, feedback: "Correct. Looping on real observations toward a goal, within bounds, is the core." },
        { id: "c", label: "A larger model with more parameters", correct: false, feedback: "Bigger models answer better in one call, but agency comes from the loop and tools around it." },
      ],
    },
    sourceIds: ["hf-course"],
    lastReviewed: "2026-12-06",
    xp: 15,
    artifact: { id: "art-m11-01", name: "Agent anatomy card", note: "Goal, loop, tools, bounds, stop conditions." },
    minutes: 5,
  },
  {
    id: "m11-02",
    moduleId: "m11",
    order: 2,
    kind: "visual",
    title: "Chatbots vs Workflows vs Agents",
    goal: "Place a system on the chatbot-workflow-agent spectrum.",
    task: "Classify three system sketches by who chooses the next step.",
    points: [
      "A chatbot responds turn by turn; it does not choose actions in the world or run a task loop.",
      "A workflow follows developer-written steps in a fixed order; the path is known in advance.",
      "An agent chooses its next action dynamically from observations, inside guardrails the developer set.",
    ],
    steps: [
      { heading: "Chatbot: reply", body: "User asks, model answers. No tools acting on the world, no multi-step task pursuit." },
      { heading: "Workflow: follow the script", body: "Steps are predefined (fetch, summarize, email). Same path every run, easy to audit." },
      { heading: "Agent: choose the path", body: "The model inspects state and picks next steps, which helps when the path is not known ahead of time." },
    ],
    check: {
      prompt: "A pipeline always runs fetch, then summarize, then email, in that order. What is it?",
      options: [
        { id: "a", label: "An agent, because it uses a model", correct: false, feedback: "Using a model inside a fixed pipeline does not make it an agent; the path is predetermined." },
        { id: "b", label: "A workflow", correct: true, feedback: "Correct. Fixed developer-defined steps are a workflow, however smart each step is." },
        { id: "c", label: "A chatbot with tools", correct: false, feedback: "There is no conversational turn-taking driving this; it is a scripted pipeline." },
      ],
    },
    sourceIds: ["hf-course"],
    lastReviewed: "2026-12-06",
    xp: 15,
    artifact: { id: "art-m11-02", name: "Spectrum sorter", note: "Chatbot replies, workflow follows steps, agent chooses steps." },
    minutes: 5,
  },
  {
    id: "m11-03",
    moduleId: "m11",
    order: 3,
    kind: "visual",
    title: "The Agent Execution Loop",
    goal: "Walk the observe-decide-act-check loop and set its step cap.",
    task: "Set a maximum step budget and predict how the loop behaves.",
    points: [
      "Each iteration observes state, decides one action, acts through a tool, and checks progress against the goal.",
      "A maximum-step cap guarantees termination even when the agent would otherwise loop forever.",
      "Log every iteration so cost, decisions, and failures are auditable after the run.",
    ],
    steps: [
      { heading: "Observe", body: "Read the current state: tool outputs, files, errors, and what has already been tried." },
      { heading: "Decide and act", body: "Pick the next tool call (or the answer, if done) and execute it through your runtime." },
      { heading: "Check or stop", body: "Compare the new state with the goal: continue, fail, hand to a human, or stop at the step cap." },
    ],
    slider: {
      label: "Max steps",
      min: 1,
      max: 20,
      step: 1,
      defaultValue: 5,
      unit: "steps",
      low: "Stops fast: cheap and safe, but larger tasks quit before finishing.",
      mid: "Balanced: enough turns for most tasks while still bounding runaway loops.",
      high: "Long leash: can finish multi-stage work, but cost and drift grow with every turn.",
    },
    check: {
      prompt: "Why does the loop need a maximum-step cap at all?",
      options: [
        { id: "a", label: "To guarantee the run terminates instead of looping forever", correct: true, feedback: "Correct. The cap is your hard stop against infinite or runaway loops." },
        { id: "b", label: "To make the model answer faster", correct: false, feedback: "The cap bounds total work; speed comes from model and tool latency, not the cap." },
        { id: "c", label: "To let the model skip hard steps", correct: false, feedback: "Hitting the cap ends the run; it does not skip anything on the model's behalf." },
      ],
    },
    sourceIds: ["hf-course"],
    lastReviewed: "2026-12-06",
    xp: 15,
    artifact: { id: "art-m11-03", name: "Loop trace sheet", note: "Observe, decide, act, check, with a step cap." },
    minutes: 6,
  },
  {
    id: "m11-04",
    moduleId: "m11",
    order: 4,
    kind: "visual",
    title: "Planning & Task Decomposition",
    goal: "Break a goal into ordered subgoals the agent can execute and replan.",
    task: "Decompose a sample goal into steps with dependencies marked.",
    points: [
      "Decomposition turns one vague goal into concrete subgoals, each checkable on its own.",
      "Order matters: a step may only run after the steps it depends on have produced their inputs.",
      "A plan is a hypothesis. Replan when observations contradict it instead of pushing ahead blindly.",
    ],
    steps: [
      { heading: "Decompose", body: "List the subgoals that together satisfy the goal, each with a done condition." },
      { heading: "Order by dependency", body: "Sequence steps so every input exists before it is needed; parallelize only the independent ones." },
      { heading: "Revise on surprise", body: "When a tool result breaks an assumption, update the plan rather than repeating the failed step." },
    ],
    check: {
      prompt: "A tool returns a surprise that invalidates the plan's next step. What should the agent do?",
      options: [
        { id: "a", label: "Run the planned step anyway to stay on schedule", correct: false, feedback: "Executing a step whose inputs no longer hold wastes budget and can cause damage." },
        { id: "b", label: "Replan around the new observation", correct: true, feedback: "Correct. Plans are revisable; observations outrank the original plan." },
        { id: "c", label: "Restart the whole task from step one", correct: false, feedback: "A full restart discards valid progress. Replanning from current state is cheaper." },
      ],
    },
    sourceIds: ["hf-course"],
    lastReviewed: "2026-12-06",
    xp: 15,
    artifact: { id: "art-m11-04", name: "Decomposed task plan", note: "Subgoals, dependencies, and a replan trigger." },
    minutes: 5,
  },
  {
    id: "m11-05",
    moduleId: "m11",
    order: 5,
    kind: "visual",
    title: "Routing & Delegation",
    goal: "Send work to the right specialist with enough context to succeed.",
    task: "Write a routing rule and a delegation packet for one subtask.",
    points: [
      "Routing classifies incoming work and sends it to the model, tool, or specialist best suited to it.",
      "A delegation packet carries the goal, the relevant context, constraints, and acceptance criteria.",
      "The delegator verifies the returned result; delegation never means trusting blindly.",
    ],
    steps: [
      { heading: "Triage", body: "Classify the request by type, risk, and needed tools to pick a destination." },
      { heading: "Delegate with a packet", body: "Hand over a bounded subtask with context and how success will be judged." },
      { heading: "Verify and integrate", body: "Check the result against the acceptance criteria before folding it into the main task." },
    ],
    check: {
      prompt: "What belongs in a delegation packet?",
      options: [
        { id: "a", label: "Only the subtask title", correct: false, feedback: "A title alone starves the specialist of context and success criteria." },
        { id: "b", label: "Goal, context, constraints, and acceptance criteria", correct: true, feedback: "Correct. That packet is what lets a specialist act and be verified without guesswork." },
        { id: "c", label: "Your full system credentials for convenience", correct: false, feedback: "Least privilege: pass the minimum access the subtask needs, never broad credentials." },
      ],
    },
    sourceIds: ["hf-course"],
    lastReviewed: "2026-12-06",
    xp: 15,
    artifact: { id: "art-m11-05", name: "Delegation packet template", note: "Goal, context, constraints, acceptance criteria." },
    minutes: 5,
  },
  {
    id: "m11-06",
    moduleId: "m11",
    order: 6,
    kind: "visual",
    title: "Reflection & Verification",
    goal: "Use reflection to improve work, and external checks to prove it.",
    task: "Pair one self-review step with one external verification step.",
    points: [
      "Reflection asks the model to critique its draft; it can catch gaps but is not proof of correctness.",
      "Verification checks claims against tools, tests, sources, or constraints outside the model.",
      "When checks fail, fix, abstain, or escalate to a human instead of shipping the unverified answer.",
    ],
    steps: [
      { heading: "Draft", body: "Produce the answer, code, or plan first; reflection needs something concrete to examine." },
      { heading: "Check externally", body: "Run the tests, query the source, or execute the tool. Ground truth lives outside the draft." },
      { heading: "Fix or abstain", body: "Revise if the evidence allows; otherwise say so plainly or hand off rather than bluffing." },
    ],
    check: {
      prompt: "Asking the same model a second time 'are you sure?' is best described as:",
      options: [
        { id: "a", label: "Verification", correct: false, feedback: "Self-agreement is not verification. Correlated mistakes pass straight through." },
        { id: "b", label: "Reflection, useful but not proof", correct: true, feedback: "Correct. Reflection can surface issues; only external checks verify." },
        { id: "c", label: "A security control against injection", correct: false, feedback: "Re-asking adds no protection against injected instructions in retrieved content." },
      ],
    },
    sourceIds: ["owasp-llm"],
    lastReviewed: "2026-12-06",
    xp: 15,
    artifact: { id: "art-m11-06", name: "Verify-before-ship checklist", note: "Reflection for gaps, external checks for truth." },
    minutes: 6,
  },
  {
    id: "m11-07",
    moduleId: "m11",
    order: 7,
    kind: "visual",
    title: "Budgets & Termination",
    goal: "Bound an agent run by steps, tokens, time, and tool calls, with clear stop reasons.",
    task: "Set budgets for a sample run and decide what happens when each is hit.",
    points: [
      "Budget every scarce resource: steps, tokens, wall-clock time, tool calls, and money.",
      "Termination needs named conditions: goal met, unrecoverable failure, budget exhausted, or human takeover.",
      "On hitting a budget, return the best partial result plus the reason you stopped, never a silent hang.",
    ],
    steps: [
      { heading: "Set budgets up front", body: "Declare caps before the run so cost is a design decision, not a surprise invoice." },
      { heading: "Watch the counters", body: "Track spend each iteration; warn or degrade gracefully (smaller model, fewer tools) near a cap." },
      { heading: "Stop with a reason", body: "End with done, failed, budget-exhausted, or escalated, plus whatever partial work is usable." },
    ],
    slider: {
      label: "Step budget",
      min: 1,
      max: 50,
      step: 1,
      defaultValue: 10,
      unit: "steps",
      low: "Cheap and predictable; long tasks return partial work quickly.",
      mid: "Room for multi-stage tasks while keeping worst-case cost known.",
      high: "Can grind through sprawling work, but a confused loop can burn serious money.",
    },
    check: {
      prompt: "An agent exhausts its step budget mid-task. What should happen?",
      options: [
        { id: "a", label: "It quietly exceeds the budget to finish", correct: false, feedback: "Silently blowing the budget destroys the predictability budgets exist to create." },
        { id: "b", label: "It stops and reports partial progress plus the stop reason", correct: true, feedback: "Correct. Partial results with an honest reason let a human or caller decide next steps." },
        { id: "c", label: "It restarts the task with a fresh budget", correct: false, feedback: "Restarting resets the meter and can loop forever. Budgets must be cumulative per run." },
      ],
    },
    sourceIds: ["hf-course"],
    lastReviewed: "2026-12-06",
    xp: 15,
    artifact: { id: "art-m11-07", name: "Run budget sheet", note: "Caps on steps, tokens, time, calls, and money." },
    minutes: 6,
  },
  {
    id: "m11-08",
    moduleId: "m11",
    order: 8,
    kind: "code",
    title: "A Single-Agent Loop You Can Trace",
    goal: "Implement a minimal agent loop against a mock tool, with a full trace.",
    task: "Code the loop: observe, call a mock tool, decide, and stop at the cap.",
    points: [
      "A mock tool keeps the loop testable: no real side effects while you debug the decision logic.",
      "Trace every step (observation, chosen action, result) so failures and cost are debuggable.",
      "The max-steps check and a done condition are both in your code, not left to the model to volunteer.",
    ],
    code: {
      js: `const tools = {
  lookup: (q) => "result for " + q
};

function runAgent(goal, maxSteps = 5) {
  const trace = [];
  let state = goal;
  for (let step = 1; step <= maxSteps; step++) {
    const action = decide(state);
    const observation = tools[action.tool](action.query);
    trace.push({ step, action: action.tool, observation });
    state = observation;
    if (isDone(state)) return { status: "done", trace };
  }
  return { status: "budget-exhausted", trace };
}`,
      python: `TOOLS = {"lookup": lambda q: "result for " + q}

def run_agent(goal, max_steps=5):
    trace = []
    state = goal
    for step in range(1, max_steps + 1):
        action = decide(state)
        observation = TOOLS[action["tool"]](action["query"])
        trace.append({"step": step, "action": action["tool"], "observation": observation})
        state = observation
        if is_done(state):
            return {"status": "done", "trace": trace}
    return {"status": "budget-exhausted", "trace": trace}`,
      expectedOutput: "Each run returns a step-by-step trace ending in done or budget-exhausted.",
    },
    check: {
      prompt: "What is the trace for?",
      options: [
        { id: "a", label: "Debugging, cost accounting, and audit of the run", correct: true, feedback: "Correct. The trace is how you explain and price what the agent actually did." },
        { id: "b", label: "Training data the agent reads next run", correct: false, feedback: "Traces are logs for you; feeding them back as memory is a separate, deliberate design choice." },
        { id: "c", label: "Proof the final answer is correct", correct: false, feedback: "A trace shows what happened, not that it was right. That still needs verification." },
      ],
    },
    sourceIds: ["hf-course"],
    lastReviewed: "2026-12-06",
    xp: 25,
    artifact: { id: "art-m11-08", name: "Traced agent loop", note: "Mock tool, step cap, and a full iteration trace." },
    minutes: 10,
  },
  {
    id: "m12-01",
    moduleId: "m12",
    order: 1,
    kind: "visual",
    title: "Why Models Are Stateless",
    goal: "Explain why every model call must carry its own context.",
    task: "Show where conversation memory actually lives between calls.",
    points: [
      "Each API call is independent: the model sees exactly the messages you send in that request and nothing else.",
      "Statelessness is a feature: requests are reproducible, cacheable, and horizontally scalable.",
      "Your application owns history. It stores, trims, and resends context on every turn.",
    ],
    steps: [
      { heading: "Call ends, memory gone", body: "When a request finishes, the model retains nothing from it for your next request." },
      { heading: "App stores history", body: "You persist messages in your database or session store, outside the model call." },
      { heading: "App resends context", body: "The next request includes the history you choose to send, within the context window." },
    ],
    check: {
      prompt: "A user says 'as I told you earlier...' and the answer ignores it. The usual cause is:",
      options: [
        { id: "a", label: "The app did not resend that earlier message in this request", correct: true, feedback: "Correct. The model only knows what this request contains; unsent history does not exist for it." },
        { id: "b", label: "The model deliberately forgot the user", correct: false, feedback: "Models do not hold per-user memory between calls unless the app supplies it." },
        { id: "c", label: "The context window shrank mid-conversation", correct: false, feedback: "Window size is fixed per model; missing context almost always means it was never sent." },
      ],
    },
    sourceIds: ["openai-docs"],
    lastReviewed: "2026-12-06",
    xp: 15,
    artifact: { id: "art-m12-01", name: "Stateless call diagram", note: "Model forgets; the app stores and resends." },
    minutes: 5,
  },
  {
    id: "m12-02",
    moduleId: "m12",
    order: 2,
    kind: "code",
    title: "Conversation State",
    goal: "Hold conversation state outside the model and trigger compaction on measured thresholds.",
    task: "Build a state object with estimates and a compaction trigger.",
    points: [
      "State lives in your app: messages, a token estimate, a running summary, and pinned facts that never get compacted away.",
      "Trigger compaction on thresholds such as token estimate over a limit, too many turns, or oversized tool results.",
      "Compaction replaces old turns with the summary but keeps recent turns verbatim and pinned instructions untouched.",
    ],
    code: {
      js: `const state = {
  messages: [],
  pinned: ["Always answer in plain English"],
  summary: "",
  tokenEstimate: 0,
  lastCompactedAtTurn: 0
};

function maybeCompact(state, limits) {
  const turn = state.messages.length;
  const overTokens = state.tokenEstimate > limits.maxTokens;
  const overTurns = turn - state.lastCompactedAtTurn > limits.maxTurns;
  if (!overTokens && !overTurns) return false;
  state.summary = summarize(state.messages);
  state.messages = state.messages.slice(-6);
  state.lastCompactedAtTurn = turn;
  return true;
}`,
      python: `state = {
    "messages": [],
    "pinned": ["Always answer in plain English"],
    "summary": "",
    "token_estimate": 0,
    "last_compacted_at_turn": 0,
}

def maybe_compact(state, max_tokens, max_turns):
    turn = len(state["messages"])
    over_tokens = state["token_estimate"] > max_tokens
    over_turns = turn - state["last_compacted_at_turn"] > max_turns
    if not over_tokens and not over_turns:
        return False
    state["summary"] = summarize(state["messages"])
    state["messages"] = state["messages"][-6:]
    state["last_compacted_at_turn"] = turn
    return True`,
      expectedOutput: "Compaction runs only when a token or turn threshold is crossed; pinned facts are preserved.",
    },
    check: {
      prompt: "What should trigger conversation compaction?",
      options: [
        { id: "a", label: "A measured threshold such as token estimate or turn count", correct: true, feedback: "Correct. Thresholds tied to window pressure keep requests fitting without compacting early." },
        { id: "b", label: "Every single user message, just in case", correct: false, feedback: "Compacting constantly churns cost and loses fidelity for no benefit." },
        { id: "c", label: "Whenever the model feels the chat is long", correct: false, feedback: "Models cannot reliably sense their own context pressure; measure it in app code." },
      ],
    },
    sourceIds: ["openai-docs"],
    lastReviewed: "2026-12-06",
    xp: 25,
    artifact: { id: "art-m12-02", name: "Conversation state object", note: "Pinned facts, estimates, and threshold-based compaction." },
    minutes: 9,
  },
  {
    id: "m12-03",
    moduleId: "m12",
    order: 3,
    kind: "visual",
    title: "Four Kinds of Memory",
    goal: "Distinguish working, episodic, semantic, and procedural memory in agent systems.",
    task: "Sort five stored items into the four memory kinds.",
    points: [
      "Working memory is the current task context: the active goal, recent turns, and scratchpad values.",
      "Episodic memory logs events: what happened, when, and what resulted, useful for replaying past runs.",
      "Semantic memory stores facts, and procedural memory stores reusable how-to rules and skills.",
    ],
    steps: [
      { heading: "Working and episodic capture", body: "Working memory holds this task's live context; episodic memory records the run's events as they happen." },
      { heading: "Semantic stores facts", body: "Durable facts about the user, project, or domain — names, preferences, decisions — are extracted and stored for later recall." },
      { heading: "Procedural stores how-to", body: "Reusable procedures (checklists, tool recipes, formatting rules) persist so future runs start from experience." },
    ],
    check: {
      prompt: "A stored checklist for reviewing pull requests is which kind of memory?",
      options: [
        { id: "a", label: "Procedural: reusable know-how", correct: true, feedback: "Correct. Procedures encode how to do a recurring task, not facts or events." },
        { id: "b", label: "Working: the current task only", correct: false, feedback: "Working memory is transient per-task context; a reusable checklist outlives one task." },
        { id: "c", label: "Episodic: a log of past events", correct: false, feedback: "Episodic memory records what happened. A checklist prescribes what to do next time." },
      ],
    },
    sourceIds: ["hf-course"],
    lastReviewed: "2026-12-06",
    xp: 15,
    artifact: { id: "art-m12-03", name: "Memory kinds sorter", note: "Working, episodic, semantic, procedural." },
    minutes: 6,
  },
  {
    id: "m12-04",
    moduleId: "m12",
    order: 4,
    kind: "visual",
    title: "Summarization & Context Compression",
    goal: "Compress history without losing the decisions and facts the task depends on.",
    task: "Write a summarization brief that protects must-keep items.",
    points: [
      "Compression replaces older turns with a summary while keeping recent turns verbatim for fidelity.",
      "Preserve decisions, identifiers, open tasks, and constraints; names and numbers are the first casualties of careless summaries.",
      "Summaries are lossy, so verify pinned facts survive and test whether the model can still answer from the compressed state.",
    ],
    steps: [
      { heading: "Select what to compress", body: "Pick older, settled stretches; keep the active exchange and any unresolved threads intact." },
      { heading: "Summarize with a brief", body: "Instruct the summarizer to retain decisions, ids, constraints, and open questions explicitly." },
      { heading: "Verify the result", body: "Check pinned facts against the original and probe the compressed context with a recall question." },
    ],
    check: {
      prompt: "Which item is most at risk in a careless summary and must be pinned?",
      options: [
        { id: "a", label: "Exact identifiers, numbers, and decided constraints", correct: true, feedback: "Correct. Summaries paraphrase fluently while quietly corrupting the details tasks depend on." },
        { id: "b", label: "Greetings and small talk", correct: false, feedback: "Losing small talk costs nothing; losing an order id or a decided constraint breaks the task." },
        { id: "c", label: "The model's own previous phrasing", correct: false, feedback: "Paraphrasing the model's wording is harmless. Losing facts is the real risk." },
      ],
    },
    sourceIds: ["hf-course"],
    lastReviewed: "2026-12-06",
    xp: 15,
    artifact: { id: "art-m12-04", name: "Compression brief", note: "Retain decisions, ids, constraints, open tasks." },
    minutes: 6,
  },
  {
    id: "m12-05",
    moduleId: "m12",
    order: 5,
    kind: "visual",
    title: "Privacy, Retention & Deletion",
    goal: "Design memory storage so sensitive data is minimized, bounded, and deletable.",
    task: "Write a retention rule for one memory store.",
    points: [
      "Minimize what memory captures: store what the task needs, not full transcripts by default.",
      "Set explicit retention periods and honor deletion requests across summaries, logs, and backups.",
      "Isolate memory per user or tenant, restrict access, and never train on private memory without consent.",
    ],
    steps: [
      { heading: "Minimize collection", body: "Decide which fields memory actually needs and drop the rest at write time, not later." },
      { heading: "Bound retention", body: "Attach expiry to stored items and enforce it in code; 'keep forever' is not a policy." },
      { heading: "Delete on demand", body: "A deletion request must purge raw messages, summaries, episodic logs, and derived copies." },
    ],
    check: {
      prompt: "A user asks for their data to be deleted. What does complete deletion include?",
      options: [
        { id: "a", label: "Only the live chat view in the UI", correct: false, feedback: "Hiding the UI while summaries and logs persist is not deletion." },
        { id: "b", label: "Raw messages, summaries, logs, and derived memory copies", correct: true, feedback: "Correct. Memory exists in several derived forms and every copy must go." },
        { id: "c", label: "Nothing, because model memory is stateless anyway", correct: false, feedback: "The model is stateless, but your app's stored memory is exactly what deletion must cover." },
      ],
    },
    sourceIds: ["owasp-llm"],
    lastReviewed: "2026-12-06",
    xp: 15,
    artifact: { id: "art-m12-05", name: "Retention and deletion rule", note: "Minimize, expire, and purge every derived copy." },
    minutes: 6,
  },
  {
    id: "m13-01",
    moduleId: "m13",
    order: 1,
    kind: "visual",
    title: "When Multiple Agents Help",
    goal: "Recognize tasks where parallel agents beat one agent, and tasks where they do not.",
    task: "Judge two task sketches: split-worthy or keep single?",
    points: [
      "Independent subtasks that can run in parallel are the prime case: latency drops and context stays focused.",
      "Distinct expertise or toolsets per subtask (researcher vs coder vs reviewer) justify splitting.",
      "Tightly coupled sequential work on a small task gains nothing; coordination overhead dominates.",
    ],
    steps: [
      { heading: "Test independence", body: "Can the subtasks proceed without waiting on each other's output? If not, splitting buys little." },
      { heading: "Test specialization", body: "Do subtasks need different tools, prompts, or models expensive enough to justify separate agents?" },
      { heading: "Weigh the overhead", body: "Subtract handoff, aggregation, and duplicate context costs from the parallelism win before splitting." },
    ],
    check: {
      prompt: "Which task most justifies multiple agents?",
      options: [
        { id: "a", label: "Researching five independent topics at once", correct: true, feedback: "Correct. Independent, parallelizable subtasks are where multi-agent designs pay off." },
        { id: "b", label: "Rewriting one paragraph", correct: false, feedback: "A single small step has nothing to parallelize; overhead would dwarf the work." },
        { id: "c", label: "Steps where each one edits the previous step's output", correct: false, feedback: "Tightly coupled sequential editing belongs to one agent passing state along." },
      ],
    },
    sourceIds: ["hf-course"],
    lastReviewed: "2026-12-06",
    xp: 15,
    artifact: { id: "art-m13-01", name: "Split-or-single decision card", note: "Independence and specialization justify splitting." },
    minutes: 5,
  },
  {
    id: "m13-02",
    moduleId: "m13",
    order: 2,
    kind: "visual",
    title: "Orchestrator–Worker Pattern",
    goal: "Assign decomposition and verification to the orchestrator, bounded subtasks to workers.",
    task: "Label each responsibility in a small multi-agent system.",
    points: [
      "The orchestrator decomposes the goal, assigns subtasks, tracks progress, and owns the final answer.",
      "Each worker executes one bounded subtask with its own context, tools, and prompt.",
      "Workers return structured results; the orchestrator verifies them before merging, never pasting blindly.",
    ],
    steps: [
      { heading: "Orchestrator plans", body: "Break the goal into subtasks with dependencies and dispatch packets to workers." },
      { heading: "Workers execute", body: "Each worker runs its subtask in isolation and returns a result in the agreed shape." },
      { heading: "Orchestrator verifies and merges", body: "Check results against acceptance criteria, resolve conflicts, and compose the final output." },
    ],
    check: {
      prompt: "In an orchestrator-worker system, who checks a worker's output before it is merged?",
      options: [
        { id: "a", label: "The worker itself, before returning", correct: false, feedback: "Self-checks help, but the orchestrator still verifies against the overall criteria." },
        { id: "b", label: "The orchestrator", correct: true, feedback: "Correct. The orchestrator owns acceptance; worker output is a proposal until verified." },
        { id: "c", label: "Nobody; merging happens automatically", correct: false, feedback: "Unverified merging lets one bad subtask silently poison the final result." },
      ],
    },
    sourceIds: ["hf-course"],
    lastReviewed: "2026-12-06",
    xp: 15,
    artifact: { id: "art-m13-02", name: "Orchestrator-worker diagram", note: "Plan, dispatch, verify, merge." },
    minutes: 5,
  },
  {
    id: "m13-03",
    moduleId: "m13",
    order: 3,
    kind: "visual",
    title: "Handoffs & Aggregation",
    goal: "Hand work between agents with complete packets and merge results safely.",
    task: "Write a handoff packet and an aggregation conflict rule.",
    points: [
      "A handoff packet states the goal, context, constraints, and acceptance criteria for the receiving agent.",
      "Aggregation deduplicates overlapping findings and resolves conflicts with stated rules, not vibes.",
      "Partial failure is normal: merge what succeeded, flag what is missing, and never fabricate the gap.",
    ],
    steps: [
      { heading: "Pack the handoff", body: "Include only the context the receiver needs, plus how success will be judged." },
      { heading: "Receive structured results", body: "Require a consistent result shape so outputs can be compared and merged mechanically." },
      { heading: "Aggregate honestly", body: "Dedupe, surface conflicts, and mark missing pieces explicitly in the final answer." },
    ],
    check: {
      prompt: "Two workers return contradictory facts. What should aggregation do?",
      options: [
        { id: "a", label: "Pick the longer answer automatically", correct: false, feedback: "Length is not evidence. Conflicts need a resolution rule or escalation." },
        { id: "b", label: "Apply a stated rule or escalate the conflict", correct: true, feedback: "Correct. Surface the conflict, resolve by rule or source quality, or hand it upward." },
        { id: "c", label: "Average the two claims into one", correct: false, feedback: "Averaging contradictory facts produces a confident statement that matches neither source." },
      ],
    },
    sourceIds: ["hf-course"],
    lastReviewed: "2026-12-06",
    xp: 15,
    artifact: { id: "art-m13-03", name: "Handoff packet spec", note: "Goal, context, constraints, criteria, conflict rule." },
    minutes: 6,
  },
  {
    id: "m13-04",
    moduleId: "m13",
    order: 4,
    kind: "code",
    title: "Checkpoints & Idempotency",
    goal: "Resume safely after failure and make retried side effects happen exactly once.",
    task: "Checkpoint after each step and dedupe side effects by operation id.",
    points: [
      "Checkpoint committed state after each step so a crash resumes from the last good step, not from zero.",
      "Give every side-effecting operation an idempotency key; a replay with the same key returns the stored result.",
      "Idempotency is what makes retries safe when sends, charges, or writes must not happen twice.",
    ],
    code: {
      js: `const checkpoints = new Map();
const doneOps = new Map();

function saveCheckpoint(runId, step, state) {
  checkpoints.set(runId, { step, state });
}

async function runOnce(opId, effect) {
  if (doneOps.has(opId)) return doneOps.get(opId);
  const result = await effect();
  doneOps.set(opId, result);
  return result;
}`,
      python: `checkpoints = {}
done_ops = {}

def save_checkpoint(run_id, step, state):
    checkpoints[run_id] = {"step": step, "state": state}

def run_once(op_id, effect):
    if op_id in done_ops:
        return done_ops[op_id]
    result = effect()
    done_ops[op_id] = result
    return result`,
      expectedOutput: "Replaying runOnce with the same opId returns the cached result without re-running the effect.",
    },
    check: {
      prompt: "A payment step is retried after a timeout. What prevents a double charge?",
      options: [
        { id: "a", label: "The idempotency key: the replay returns the stored result", correct: true, feedback: "Correct. Same key, same stored outcome, effect runs once." },
        { id: "b", label: "The checkpoint, which undoes the charge", correct: false, feedback: "Checkpoints record progress for resume; preventing duplicate effects is idempotency's job." },
        { id: "c", label: "Hope that the timeout meant it never ran", correct: false, feedback: "A timeout hides the outcome. Only a keyed, stored result makes the retry safe." },
      ],
    },
    sourceIds: ["hf-course"],
    lastReviewed: "2026-12-06",
    xp: 25,
    artifact: { id: "art-m13-04", name: "Checkpoint and idempotency guard", note: "Resume from last step; replay returns stored result." },
    minutes: 9,
  },
  {
    id: "m13-05",
    moduleId: "m13",
    order: 5,
    kind: "visual",
    title: "When Deterministic Workflows Win",
    goal: "Choose a fixed workflow over agents when the path is known and must be auditable.",
    task: "Classify three processes as workflow-first or agent-first.",
    points: [
      "When steps, order, and approvals are fixed, a deterministic workflow is cheaper, faster, and auditable.",
      "Agents earn their variance only when the path cannot be known in advance and exploration is required.",
      "Hybrid designs put agents inside workflow stages, keeping the outer path fixed and predictable.",
    ],
    steps: [
      { heading: "Is the path known?", body: "Regulated approvals, billing, and compliance flows have fixed steps; script them." },
      { heading: "Is exploration required?", body: "Open-ended research or debugging where the next step depends on findings suits an agent." },
      { heading: "Hybridize deliberately", body: "Fix the outer stages and let an agent handle only the stage whose path is genuinely unknown." },
    ],
    check: {
      prompt: "A loan approval must follow fixed legal steps with an audit trail. Best design?",
      options: [
        { id: "a", label: "A free-running multi-agent system", correct: false, feedback: "Legal fixed steps need a predictable, auditable path, not exploratory agents." },
        { id: "b", label: "A deterministic workflow", correct: true, feedback: "Correct. Known steps plus audit requirements are exactly where workflows win." },
        { id: "c", label: "A chatbot that improvises the steps", correct: false, feedback: "Improvisation violates the fixed-step requirement and destroys the audit trail." },
      ],
    },
    sourceIds: ["hf-course"],
    lastReviewed: "2026-12-06",
    xp: 15,
    artifact: { id: "art-m13-05", name: "Workflow-vs-agent chooser", note: "Known and auditable means deterministic." },
    minutes: 5,
  },
];
