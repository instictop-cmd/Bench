import type { CurrLesson } from "./curriculum";

export const LESSONS_A: CurrLesson[] = [
  // ── m01 Digital & computing foundations ──────────────────────────────
  {
    id: "m01-n1",
    moduleId: "m01",
    order: 1,
    kind: "visual",
    title: "Clients, Servers & the Request Path",
    goal: "Trace what happens from a click in the browser to a response from a server.",
    task: "Map the path of one page load and one API call, naming who sends, who computes, and who renders at each step.",
    points: [
      "The client (browser or app) initiates every request; the server never calls first.",
      "HTTP requests carry a method, path, headers, and sometimes a body; responses carry a status code and content.",
      "Your private logic, data, and secrets belong on the server — anything sent to the client can be inspected.",
    ],
    steps: [
      { heading: "You ask", body: "You type a URL or tap a button. The browser resolves the domain to a server address and opens a connection, usually encrypted with TLS." },
      { heading: "The request travels", body: "The browser sends an HTTP request: a method such as GET or POST, the path, headers describing the client, and sometimes a body with data." },
      { heading: "The server answers", body: "The server runs your application code, reads or writes data, and returns a response with a status code (200, 404, 500) and content the client renders or parses." },
    ],
    check: {
      prompt: "Where should your database password and pricing rules live?",
      options: [
        { id: "a", label: "In the browser JavaScript, so the page loads faster", correct: false, feedback: "Anything sent to the client can be read by anyone. Secrets and pricing logic in browser code are effectively public." },
        { id: "b", label: "On the server, which the client talks to over HTTP", correct: true, feedback: "Correct. The server is the trusted side of the request path: it holds secrets, enforces rules, and decides what data to send back." },
        { id: "c", label: "It does not matter, because requests are encrypted", correct: false, feedback: "Encryption protects data in transit from eavesdroppers, but the client itself can still read whatever it receives — including its own code." },
      ],
    },
    sourceIds: ["mdn-http"],
    lastReviewed: "2026-12-06",
    xp: 15,
    artifact: { id: "art-m01-n1", name: "Request path map", note: "One diagram or list tracing a click from browser to server and back, with the status codes you expect." },
    minutes: 6,
  },
  {
    id: "m01-n2",
    moduleId: "m01",
    order: 2,
    kind: "code",
    title: "JSON: Data With a Shape",
    goal: "Convert between a JavaScript object and JSON text, and back again.",
    task: "Create a small user object, serialize it to JSON text, then parse the text back into an object you can read fields from.",
    points: [
      "JSON is text — a portable format for structured data sent between programs.",
      "Keys in JSON are always strings, and values can only be strings, numbers, booleans, null, arrays, or objects.",
      "APIs speak JSON: your app stringifies requests and parses responses.",
    ],
    code: {
      js: `
const user = { name: "Maya", credits: 12, pro: true };
const text = JSON.stringify(user);
console.log(text);
const back = JSON.parse(text);
console.log(back.name, back.credits);
console.log(typeof back);
`,
      python: `
import json

user = {"name": "Maya", "credits": 12, "pro": True}
text = json.dumps(user)
print(text)
back = json.loads(text)
print(back["name"], back["credits"])
print(type(back))
`,
      expectedOutput: "JSON text line, then: Maya 12, then: object",
    },
    check: {
      prompt: "What does JSON.parse(text) do?",
      options: [
        { id: "a", label: "Turns JSON text into a live object your code can read fields from", correct: true, feedback: "Correct. Parsing converts the portable text format back into data structures your program can work with directly." },
        { id: "b", label: "Runs the text as code so it executes", correct: false, feedback: "No. Parsing reads data only; it never executes code. That is exactly why JSON is a safe format for data received from untrusted sources." },
        { id: "c", label: "Sends the object to a server", correct: false, feedback: "Sending is a separate step done by fetch or a network call. JSON.parse and JSON.stringify only convert between text and objects in memory." },
      ],
    },
    sourceIds: ["json-schema"],
    lastReviewed: "2026-12-06",
    xp: 25,
    artifact: { id: "art-m01-n2", name: "JSON round-trip", note: "Your object before stringify, the JSON text it became, and the parsed fields logged after the round trip." },
    minutes: 8,
  },
  {
    id: "m01-n3",
    moduleId: "m01",
    order: 3,
    kind: "visual",
    title: "Databases, Files & Cloud Storage",
    goal: "Choose between a database, file storage, and object storage for three different kinds of data.",
    task: "For a photo upload, a user accounts table, and a report PDF, decide where each belongs and how your app reaches it.",
    points: [
      "Databases store structured records you query and update (users, orders, posts).",
      "Object storage (cloud buckets) stores blobs like images, videos, and backups, addressed by a key or URL.",
      "Your app reaches both through its server — browsers and models should never hold storage credentials.",
    ],
    steps: [
      { heading: "Store the blob", body: "A large file such as a photo goes to object storage as bytes under a key. The database keeps only metadata: the key, owner, and size." },
      { heading: "Query the records", body: "Structured facts live in a database. Your server runs a query such as find orders for this user and gets back rows in milliseconds." },
      { heading: "Serve it back", body: "When a request arrives, the server fetches metadata from the database and the bytes from storage, then streams the result to the client." },
    ],
    check: {
      prompt: "A user uploads a profile photo. Where does the photo itself belong?",
      options: [
        { id: "a", label: "Inside the users table, in a column on each row", correct: false, feedback: "Blobs inside database rows make queries slower and backups heavier. Databases are for structured records; large bytes belong in object storage, with only a reference kept in the row." },
        { id: "b", label: "In object storage, with its key stored on the user record", correct: true, feedback: "Correct. Object storage is built for large files addressed by a key, and the database keeps the link plus user metadata — a pattern every cloud app uses." },
        { id: "c", label: "On the user's own device, so the server never stores it", correct: false, feedback: "Device-only storage means the photo vanishes with the device and cannot be shared or shown to others. Multi-user apps need server-side storage." },
      ],
    },
    sourceIds: ["mdn-web-apis"],
    lastReviewed: "2026-12-06",
    xp: 15,
    artifact: { id: "art-m01-n3", name: "Storage choice table", note: "Three data types from your own project, each assigned to a database, file storage, or object storage with a one-line reason." },
    minutes: 6,
  },
  {
    id: "m01-n4",
    moduleId: "m01",
    order: 4,
    kind: "visual",
    title: "Auth: Authentication vs Authorization",
    goal: "Separate proving who you are from deciding what you may do.",
    task: "Write the two questions your server asks on every protected request, and the HTTP status each failure returns.",
    points: [
      "Authentication is identity: who are you? (password, passkey, token).",
      "Authorization is permission: may this identity do this thing? (roles, scopes, ownership).",
      "401 means not authenticated; 403 means authenticated but not allowed.",
    ],
    steps: [
      { heading: "Authenticate first", body: "The client proves identity — a password login, a signed-in session cookie, or an API key. If proof is missing or invalid, the server returns 401." },
      { heading: "Authorize second", body: "With identity established, the server checks permission: is this user an admin, and do they own the record being requested?" },
      { heading: "Enforce on the server", body: "Checks run server-side on every request. Hiding a button in the UI is decoration, not authorization — attackers call your API directly." },
    ],
    check: {
      prompt: "A signed-in user tries to open someone else's private invoice and gets blocked. Which concept stopped them, and what status did they see?",
      options: [
        { id: "a", label: "Authentication — 401 Unauthorized", correct: false, feedback: "401 means identity itself failed. This user is signed in, so authentication passed; the block happened when the server checked permission." },
        { id: "b", label: "Authorization — 403 Forbidden", correct: true, feedback: "Correct. The server knows who they are but does not allow them this record: that is authorization, answered with 403." },
        { id: "c", label: "Neither — the browser hid the link, so they could not click it", correct: false, feedback: "Hiding links is not enforcement. The server must check ownership on every request, because anyone can craft API calls by hand." },
      ],
    },
    sourceIds: ["mdn-http"],
    lastReviewed: "2026-12-06",
    xp: 15,
    artifact: { id: "art-m01-n4", name: "Auth checklist", note: "For one protected endpoint: how identity is proven, what permission is checked, and the 401/403 your server returns." },
    minutes: 7,
  },

  // ── m02 Understanding AI ─────────────────────────────────────────────
  {
    id: "m02-01",
    moduleId: "m02",
    order: 1,
    kind: "visual",
    title: "AI vs Traditional Programming",
    goal: "Distinguish code that follows written rules from models that learn patterns from examples.",
    task: "Take one task (spam filtering) and sketch both approaches: explicit rules code, and a model trained on labelled emails.",
    points: [
      "Traditional programming: a human writes rules, the rules process inputs into outputs.",
      "Machine learning: the system learns patterns from examples a human provides.",
      "ML trades exact rules for flexibility — and needs data plus evaluation instead of proof.",
    ],
    steps: [
      { heading: "Humans write the rules", body: "In classic software, you spell out every case: if the price is over 100, apply the discount. The output is exactly as correct as your rules." },
      { heading: "Models learn from examples", body: "In ML, you show examples with known-good answers — this email was spam, that one was not. The model finds patterns you never wrote down." },
      { heading: "Behavior differs at the edges", body: "Rules fail silently on cases you did not anticipate. Models generalize to new cases but can also fail in surprising, non-obvious ways." },
    ],
    check: {
      prompt: "Your invoice total must match the accounting rules to the cent, every time. Which approach fits?",
      options: [
        { id: "a", label: "Traditional programming — deterministic rules you control", correct: true, feedback: "Correct. Exact arithmetic and fixed business rules are classic software territory: same input, same output, verifiable every run." },
        { id: "b", label: "A language model, because it understands invoicing", correct: false, feedback: "Models produce plausible text, not guaranteed arithmetic. For money math, compute deterministically and let models help only with drafting or extraction." },
        { id: "c", label: "Does not matter — both give the same reliability", correct: false, feedback: "Reliability is precisely where they differ: rules are exact but brittle on novelty, models are flexible but probabilistic." },
      ],
    },
    sourceIds: ["hf-course"],
    lastReviewed: "2026-12-06",
    xp: 15,
    artifact: { id: "art-m02-01", name: "Two-approach sketch", note: "One task done both ways: the rules you would write, and the examples you would train a model on instead." },
    minutes: 6,
  },
  {
    id: "m02-02",
    moduleId: "m02",
    order: 2,
    kind: "visual",
    title: "Machine Learning in One Picture",
    goal: "Describe ML as data in, adjusted model, prediction out — and where the learning happens.",
    task: "Label the three parts of the ML picture (dataset, training, model) for an example you care about, like photo classification.",
    points: [
      "Training adjusts a model's internal numbers (parameters) to shrink its errors on examples.",
      "The trained model is then frozen and used to make predictions on new inputs.",
      "Dataset quality decides model quality: biased or wrong examples teach wrong patterns.",
    ],
    steps: [
      { heading: "Show examples", body: "You provide inputs together with known answers: this photo is a cat, that photo is a dog, repeated thousands of times." },
      { heading: "Adjust and check error", body: "The model predicts, its error is measured, and its parameters are nudged to reduce that error. This loop is training." },
      { heading: "Predict on new inputs", body: "Once training ends, the parameters freeze. The model now predicts answers for inputs it has never seen — that is inference." },
    ],
    check: {
      prompt: "Your classifier keeps calling tall photos dogs. What most likely went wrong?",
      options: [
        { id: "a", label: "The inference step forgot the training data", correct: false, feedback: "Inference does not revisit training data; it uses frozen parameters. Systematic errors like this point earlier, to what the model was taught." },
        { id: "b", label: "The training examples correlated height with the label, so the model learned the shortcut", correct: true, feedback: "Correct. Models learn whatever pattern reduces error on the training set — including accidental shortcuts. Fixing the data usually fixes the model." },
        { id: "c", label: "The model is broken and must be discarded", correct: false, feedback: "A consistent wrong pattern is a diagnostic gift, not scrap. It tells you exactly what the dataset taught, which you can correct." },
      ],
    },
    sourceIds: ["hf-course"],
    lastReviewed: "2026-12-06",
    xp: 15,
    artifact: { id: "art-m02-02", name: "ML picture, labelled", note: "Your example with dataset, training adjustment, and prediction named — plus one shortcut pattern a model might wrongly learn from it." },
    minutes: 6,
  },
  {
    id: "m02-03",
    moduleId: "m02",
    order: 3,
    kind: "visual",
    title: "Supervised, Unsupervised, Reinforcement",
    goal: "Sort three learning styles by what feedback each one learns from.",
    task: "For spam detection, customer grouping, and a game-playing agent, name the learning style and the signal it learns from.",
    points: [
      "Supervised learning learns from labelled examples (the right answer is given).",
      "Unsupervised learning finds structure in unlabelled data (clusters, patterns).",
      "Reinforcement learning learns from rewards and penalties by taking actions.",
    ],
    steps: [
      { heading: "Supervised: answers included", body: "Each training example carries its correct label — this email is spam. The model learns to predict labels for new inputs." },
      { heading: "Unsupervised: find the structure", body: "No labels exist. The model groups similar items together or compresses data into patterns humans can inspect, such as customer segments." },
      { heading: "Reinforcement: learn by doing", body: "An agent acts, receives rewards or penalties, and adjusts to earn more reward over time — how game and robotics agents are trained." },
    ],
    check: {
      prompt: "You have 10,000 support tickets with no labels, and want groups of similar issues. Which style fits?",
      options: [
        { id: "a", label: "Supervised — first label every ticket by hand", correct: false, feedback: "Labelling 10,000 tickets is exactly the cost unsupervised learning avoids. With no answers given, you are looking for structure, not prediction." },
        { id: "b", label: "Unsupervised — cluster the tickets by similarity", correct: true, feedback: "Correct. Clustering unlabelled text into groups of similar tickets is textbook unsupervised learning, and a human can name the groups afterwards." },
        { id: "c", label: "Reinforcement — reward the tickets that cluster well", correct: false, feedback: "Reinforcement needs an agent taking actions in an environment with rewards. Static documents to group is not that setup." },
      ],
    },
    sourceIds: ["hf-course"],
    lastReviewed: "2026-12-06",
    xp: 15,
    artifact: { id: "art-m02-03", name: "Learning style sorter", note: "Four tasks from your work, each tagged supervised, unsupervised, or reinforcement with the feedback signal it learns from." },
    minutes: 6,
  },
  {
    id: "m02-04",
    moduleId: "m02",
    order: 4,
    kind: "visual",
    title: "Neural Networks Without the Mystery",
    goal: "Explain a neural network as stacked layers of simple numeric transformations.",
    task: "Walk one input through a tiny network on paper: numbers in, simple math per layer, prediction out.",
    points: [
      "A network is layers of small units; each unit multiplies inputs by learned weights and adds them up.",
      "Between layers, a simple nonlinear function lets the network represent curved, complex patterns.",
      "Training (via gradient descent in frameworks like PyTorch) adjusts every weight to reduce error.",
    ],
    steps: [
      { heading: "Numbers in", body: "Inputs become numbers — pixel brightness values, word vectors, sensor readings. The network only ever sees numbers." },
      { heading: "Layers transform", body: "Each layer mixes its inputs with learned weights, passes the result through a small nonlinearity, and hands it to the next layer. Features build up layer by layer." },
      { heading: "Prediction out", body: "The final layer produces an output — a label, a number, or candidate next tokens — and training compares it against the known answer." },
    ],
    check: {
      prompt: "Why stack many layers instead of one big transformation?",
      options: [
        { id: "a", label: "Each layer can build features from the previous layer's features, representing complex patterns step by step", correct: true, feedback: "Correct. Edges combine into shapes, shapes into objects, words into meaning — composition is what makes deep networks powerful." },
        { id: "b", label: "More layers make the math exact, like a calculator", correct: false, feedback: "Networks are approximations fitted to data, not exact calculators. Depth buys representational power, not arithmetic certainty." },
        { id: "c", label: "Layers are where the network stores the training data", correct: false, feedback: "Layers store learned weights, not the examples themselves. The data is gone after training; only the adjusted numbers remain." },
      ],
    },
    sourceIds: ["hf-course", "pytorch"],
    lastReviewed: "2026-12-06",
    xp: 15,
    artifact: { id: "art-m02-04", name: "Tiny network walk-through", note: "One input traced through 3 hand-labelled layers: what each layer receives, transforms, and passes on." },
    minutes: 8,
  },
  {
    id: "m02-05",
    moduleId: "m02",
    order: 5,
    kind: "visual",
    title: "Training vs Inference",
    goal: "Separate the expensive one-time learning phase from the per-use prediction phase.",
    task: "For a model you use, list what training costs once versus what each inference call costs every time.",
    points: [
      "Training updates weights using many examples; it is slow, compute-heavy, and usually done by the provider.",
      "Inference runs the frozen model forward on your input; cost is roughly per token processed.",
      "You pay for inference on every call — and waiting time is inference time.",
    ],
    steps: [
      { heading: "Training adjusts weights", body: "The provider feeds enormous datasets through the model, measures errors, and nudges billions of weights. This happens before you ever see the model." },
      { heading: "Weights freeze", body: "After training, the published model is fixed. Your prompts do not retrain it — they only run it. (Fine-tuning is a separate, deliberate step.)" },
      { heading: "Inference spends per call", body: "Every request runs a forward pass: your tokens in, generated tokens out. That compute is billed per token and felt as latency." },
    ],
    check: {
      prompt: "You send a clever prompt and the model answers well. Did it learn from your prompt?",
      options: [
        { id: "a", label: "Yes — every prompt retrains the model slightly", correct: false, feedback: "Hosted model weights are frozen during inference. Your prompt influences this one answer via context, but produces no persistent learning." },
        { id: "b", label: "No — inference uses frozen weights; context shapes the answer, training does not change", correct: true, feedback: "Correct. Within a conversation the model conditions on your text, but the weights — the learned knowledge — stay exactly as shipped." },
        { id: "c", label: "Only if the answer was good enough to keep", correct: false, feedback: "Quality of output does not trigger learning either. Changing weights requires an explicit training or fine-tuning run by the provider." },
      ],
    },
    sourceIds: ["hf-course"],
    lastReviewed: "2026-12-06",
    xp: 15,
    artifact: { id: "art-m02-05", name: "Once vs every-time costs", note: "Two columns for a model you use: one-time training costs, and per-call inference costs in time and money." },
    minutes: 6,
  },
  {
    id: "m02-06",
    moduleId: "m02",
    order: 6,
    kind: "visual",
    title: "Generative vs Predictive AI",
    goal: "Tell apart models that forecast a value from models that create new content.",
    task: "Sort six use cases into predictive (forecast a label or number) and generative (create text, image, or code).",
    points: [
      "Predictive AI maps input to a label or number: will this customer churn? How much rain tomorrow?",
      "Generative AI creates new content: draft text, images, music, or code token by token.",
      "Both are machine learning; the difference is what comes out — a judgment vs an artifact.",
    ],
    steps: [
      { heading: "Predictive: a judgment", body: "Input goes in, a bounded answer comes out: spam or not spam, a churn risk score of 0.82, tomorrow's expected demand." },
      { heading: "Generative: an artifact", body: "Input goes in, new content comes out: an email draft, a summary, an image that did not exist before the request." },
      { heading: "They combine in apps", body: "Real products mix both: a classifier routes tickets (predictive), then a language model drafts the reply (generative). Design each part for its job." },
    ],
    check: {
      prompt: "Flagging which support tickets are urgent is…?",
      options: [
        { id: "a", label: "Generative — it produces a decision", correct: false, feedback: "Producing a new artifact is the generative hallmark. Flagging urgency outputs a judgment about existing input — predictive work." },
        { id: "b", label: "Predictive — it forecasts a label from the ticket text", correct: true, feedback: "Correct. Urgent or not is a classification of existing content, the classic predictive pattern. Drafting the reply afterwards would be generative." },
        { id: "c", label: "Neither — classification is just rules", correct: false, feedback: "Classifiers can be learned from examples rather than hand-written rules; that learned judgment is precisely predictive ML." },
      ],
    },
    sourceIds: ["hf-course"],
    lastReviewed: "2026-12-06",
    xp: 15,
    artifact: { id: "art-m02-06", name: "Predictive vs generative sort", note: "Six features from an app you want to build, sorted into predictive and generative with the output each produces." },
    minutes: 6,
  },
  {
    id: "m02-07",
    moduleId: "m02",
    order: 7,
    kind: "visual",
    title: "What AI Can and Cannot Reliably Do",
    goal: "Judge which jobs suit a probabilistic model and which demand guarantees, grounding, or secrecy you must add yourself.",
    task: "For three jobs you care about, mark where the raw model suffices and where it needs verification, retrieval, or a hard rule around it.",
    points: [
      "Models are fluent pattern-matchers: strong at drafting, summarizing, and transforming language.",
      "They cannot guarantee truth, arithmetic, or secrecy — outputs are plausible, not verified.",
      "Reliable systems wrap models with retrieval, checks, tools, and human review where stakes are high.",
    ],
    steps: [
      { heading: "Fluent is not factual", body: "A model produces text that sounds right whether or not it is right. Citations, dates, and numbers it invents look exactly like real ones." },
      { heading: "No memory, no secrets kept", body: "Each request starts fresh unless your app resends context, and anything you send may be logged. Never send secrets a model does not need." },
      { heading: "Verify where it matters", body: "Ground answers in your documents with retrieval, compute numbers with code, and let a human approve high-stakes outputs. The wrap-around is the engineering." },
    ],
    check: {
      prompt: "The model confidently cites a case study URL that turns out not to exist. What does this teach?",
      options: [
        { id: "a", label: "The model is lying on purpose and should be reported", correct: false, feedback: "Models do not hold beliefs or intent; they generate plausible-looking text. A fabricated URL is a capability limit, not deception." },
        { id: "b", label: "Fluency is not evidence — verify citations and facts outside the model", correct: true, feedback: "Correct. Treat every generated claim as a draft: check links, numbers, and quotes with retrieval or tools before they reach users." },
        { id: "c", label: "Ask the same question again and it will be accurate next time", correct: false, feedback: "Resampling gives you a different plausible answer, not a verified one. Verification must come from outside the model." },
      ],
    },
    sourceIds: ["owasp-llm"],
    lastReviewed: "2026-12-06",
    xp: 15,
    artifact: { id: "art-m02-07", name: "Reliability boundary list", note: "Three tasks: where the raw model suffices, and where you add retrieval, code checks, or human approval — and why." },
    minutes: 7,
  },

  // ── m03 How large language models work (pilot) ──────────────────────
  {
    id: "m03-01",
    moduleId: "m03",
    order: 1,
    kind: "visual",
    title: "What a Language Model Is",
    goal: "Define a language model precisely: a trained distribution over what token comes next.",
    task: "Given the context 'The capital of France is', list the top three plausible next tokens and roughly how a model would rank them.",
    points: [
      "A language model assigns probabilities to possible next tokens given the text so far.",
      "Generation is repeated prediction: predict a token, append it, predict again.",
      "The model holds no database and no beliefs — its knowledge is compressed into its weights.",
    ],
    steps: [
      { heading: "Context goes in", body: "Text so far — your prompt plus everything generated — is tokenized and fed to the network as context." },
      { heading: "Probabilities come out", body: "The model scores every candidate next token: Paris far ahead, London behind, banana essentially zero. The scores sum to 1." },
      { heading: "One token is chosen and appended", body: "A token is picked (greedily or by sampling), appended to the context, and the whole process repeats. That loop is all generation is." },
    ],
    check: {
      prompt: "After generating the token 'Paris', what happens next?",
      options: [
        { id: "a", label: "The model looks up the next sentence in its training data", correct: false, feedback: "There is no lookup. The model re-runs on the updated context — now ending in 'Paris' — and produces a fresh distribution for the following token." },
        { id: "b", label: "The chosen token joins the context and the model predicts the token after it", correct: true, feedback: "Correct. Generation is a loop: predict, append, predict again. Every token changes the context the next prediction conditions on." },
        { id: "c", label: "The model decides the answer is finished and stops", correct: false, feedback: "Stopping is just one special token (end-of-text) the model may or may not predict. The loop otherwise continues token by token." },
      ],
    },
    sourceIds: ["hf-course"],
    lastReviewed: "2026-12-06",
    xp: 15,
    artifact: { id: "art-m03-01", name: "Next-token ranking", note: "One prompt, your top three candidate next tokens ranked — plus what token you pick next after appending the winner." },
    minutes: 7,
  },
  {
    id: "m03-02",
    moduleId: "m03",
    order: 2,
    kind: "visual",
    title: "Parameters, Weights and Model Sizes",
    goal: "Explain what parameters are and why bigger models cost more to run.",
    task: "Move the slider across model sizes and note how capacity, memory, speed, and price move together.",
    points: [
      "Parameters (weights) are the learned numbers inside the network — the model's entire knowledge lives there.",
      "Size is quoted in billions: a 7B model has 7 billion parameters, consuming several GB of memory.",
      "More parameters usually means more capability, but also slower, pricier inference — size is a tradeoff, not a score.",
    ],
    steps: [
      { heading: "Weights are the knowledge", body: "During training, billions of numbers are adjusted until predictions match reality. The trained file is essentially those numbers." },
      { heading: "Bigger means more capacity", body: "More parameters let the model encode finer patterns — more languages, facts, and reasoning steps — up to diminishing returns." },
      { heading: "Bigger means more compute per token", body: "Every generated token touches every parameter, so a 100B model needs roughly 14x the math (and memory) of a 7B model per token." },
    ],
    slider: {
      label: "Parameter count",
      min: 0.1,
      max: 100,
      step: 0.1,
      defaultValue: 7,
      unit: "billion parameters",
      low: "Small model: fast and cheap to run, fits on modest hardware, handles simpler tasks.",
      mid: "Mid-size model: the practical sweet spot for most apps — strong language ability at moderate cost.",
      high: "Huge model: maximum capacity, but heavy memory use, slower tokens, and higher price per call.",
    },
    check: {
      prompt: "Your app handles short classification tasks 50,000 times a day. What does the slider argue for?",
      options: [
        { id: "a", label: "Always pick the largest model — more parameters is simply better", correct: false, feedback: "Capability beyond the task buys nothing but latency and cost. At 50,000 calls a day, per-token price dominates the decision." },
        { id: "b", label: "The smallest model that passes your quality bar on real examples", correct: true, feedback: "Correct. Evaluate accuracy on your own examples, then choose the cheapest, fastest model that clears the bar — parameters are a cost line, not a trophy." },
        { id: "c", label: "Parameter count is marketing; it affects nothing", correct: false, feedback: "Count directly drives memory footprint and compute per token. It is a poor quality guarantee but a very real cost and speed factor." },
      ],
    },
    sourceIds: ["hf-course"],
    lastReviewed: "2026-12-06",
    xp: 15,
    artifact: { id: "art-m03-02", name: "Model size shortlist", note: "Two candidate sizes for a real task: estimated memory, relative speed and cost, and the quality test that would decide between them." },
    minutes: 7,
  },
  {
    id: "m03-03",
    moduleId: "m03",
    order: 3,
    kind: "visual",
    title: "Tokens and Tokenization",
    goal: "Show how raw text is chopped into the model's native units before any prediction happens.",
    task: "Tokenize the sentence 'Tokenization splits text into pieces.' by hand, marking where spaces attach to the following piece.",
    points: [
      "Tokenizers split text into subword pieces — neither whole words nor single characters.",
      "A leading space usually attaches to the next piece, so ' world' is its own token.",
      "Token count decides cost and context limits, and varies by language and content type.",
    ],
    steps: [
      { heading: "Start from raw text", body: "Your prompt is plain characters: 'Tokenization splits text.' The model cannot read characters directly — they must become token IDs first." },
      { heading: "Chop into familiar pieces", body: "Common chunks become single tokens ('Token', 'ization'), rare words split further ('splits' might stay whole, an unusual name splits into fragments)." },
      { heading: "Map pieces to IDs", body: "Each piece is replaced by its integer ID from the model's vocabulary. From here on, the network sees only numbers." },
    ],
    check: {
      prompt: "Why is ' tokenization' usually one token while a rare surname splits into several?",
      options: [
        { id: "a", label: "The tokenizer chunks by frequency: common pieces get single tokens, rare text fragments", correct: true, feedback: "Correct. Vocabularies are built from frequent chunks in training text, so everyday words compress to one token and rarities break into subwords." },
        { id: "b", label: "Long words are always split; short words never are", correct: false, feedback: "Length alone does not decide — 'tokenization' is long yet usually one or two tokens because it is common. Frequency in the training corpus is the driver." },
        { id: "c", label: "The model splits whatever it does not understand, per request", correct: false, feedback: "Tokenization is a fixed preprocessing step with a fixed vocabulary; it happens before the model runs and does not adapt per request." },
      ],
    },
    sourceIds: ["hf-course"],
    lastReviewed: "2026-12-06",
    xp: 15,
    artifact: { id: "art-m03-03", name: "Hand tokenization", note: "One sentence split into pieces with the leading-space tokens marked, and your estimate of its token count." },
    minutes: 7,
  },
  {
    id: "m03-04",
    moduleId: "m03",
    order: 4,
    kind: "code",
    title: "Vocabulary and Token IDs",
    goal: "Implement the lookup every tokenizer performs: piece to integer ID via a fixed vocabulary.",
    task: "Build a four-entry vocabulary, map a token list to IDs in JavaScript and Python, and confirm both produce the same IDs.",
    points: [
      "A vocabulary is a fixed dictionary: token piece to integer ID, shipped with the model.",
      "Encoding turns text into IDs; decoding turns IDs back into text.",
      "Different models ship different vocabularies, so the same text gets different IDs per model.",
    ],
    code: {
      js: `
const vocab = { "Hello": 101, " world": 237, "!": 12, " Bench": 55 };
const tokens = ["Hello", " world", "!"];
const ids = tokens.map(function (t) { return vocab[t]; });
console.log(ids);
console.log(tokens.join(""));
`,
      python: `
vocab = {"Hello": 101, " world": 237, "!": 12, " Bench": 55}
tokens = ["Hello", " world", "!"]
ids = [vocab[t] for t in tokens]
print(ids)
print("".join(tokens))
`,
      expectedOutput: "[ 101, 237, 12 ] then: Hello world!",
    },
    check: {
      prompt: "The same sentence is fed to two different models and gets different ID sequences. Why?",
      options: [
        { id: "a", label: "Each model ships its own vocabulary, so pieces map to different IDs and split differently", correct: true, feedback: "Correct. Tokenizers are model-specific: different vocabularies chunk text differently and assign different IDs. IDs are meaningless outside their own model." },
        { id: "b", label: "One of the models is misconfigured", correct: false, feedback: "Nothing is wrong. Differing tokenizations across models are normal and expected — each tokenizer was trained with its model." },
        { id: "c", label: "IDs are assigned randomly on each call for security", correct: false, feedback: "Encoding is deterministic: the same text with the same tokenizer always yields the same IDs. Randomness enters only when sampling output tokens." },
      ],
    },
    sourceIds: ["hf-course"],
    lastReviewed: "2026-12-06",
    xp: 25,
    artifact: { id: "art-m03-04", name: "Tiny tokenizer output", note: "Your vocab, the token list you encoded, and the IDs both languages printed — proof the mapping is deterministic." },
    minutes: 8,
  },
  {
    id: "m03-05",
    moduleId: "m03",
    order: 5,
    kind: "visual",
    title: "Embeddings and Vector Space",
    goal: "Explain embeddings as meaning-bearing vectors and cosine similarity as the distance between them.",
    task: "Use the slider to compare near-duplicate, related, and unrelated sentence pairs, then describe what the score means geometrically.",
    points: [
      "An embedding turns text into a list of numbers (a vector) placed in a high-dimensional space.",
      "Texts with similar meaning land near each other; the angle between vectors measures similarity.",
      "Cosine similarity runs from -1 (opposite) through 0 (unrelated) to 1 (same direction).",
    ],
    steps: [
      { heading: "Text becomes a vector", body: "An embedding model converts 'The cat sat' into hundreds of numbers. Meaning becomes position: the vector points in a direction representing the content." },
      { heading: "Compare directions", body: "Cosine similarity ignores vector length and measures only the angle between two vectors. Small angle, similar meaning; wide angle, unrelated." },
      { heading: "Search by nearest neighbor", body: "To find relevant text, embed your query and compare it against every stored vector. The closest matches are your retrieved passages." },
    ],
    slider: {
      label: "Cosine similarity",
      min: -1,
      max: 1,
      step: 0.05,
      defaultValue: 0.8,
      unit: "",
      low: "Near -1 to 0: the texts point in unrelated or opposing directions — different topics entirely.",
      mid: "Around 0.3 to 0.6: same broad area, different specifics — related but not interchangeable.",
      high: "Above 0.8: near-duplicates in meaning — the kind of match you would retrieve as a direct answer source.",
    },
    check: {
      prompt: "Two vectors have cosine similarity 1.0 but very different lengths. What is true?",
      options: [
        { id: "a", label: "They point in exactly the same direction — cosine measures angle, not length", correct: true, feedback: "Correct. Cosine similarity divides out length, comparing only direction — which is why it captures meaning similarity regardless of vector magnitude." },
        { id: "b", label: "The texts are word-for-word identical", correct: false, feedback: "Identical direction means near-identical meaning as the embedding model sees it, but wording can differ entirely, as in paraphrases." },
        { id: "c", label: "Length is what cosine similarity measures", correct: false, feedback: "Length is precisely what cosine removes. Euclidean distance uses length; cosine uses angle alone." },
      ],
    },
    sourceIds: ["hf-embeddings"],
    lastReviewed: "2026-12-06",
    xp: 15,
    artifact: { id: "art-m03-05", name: "Similarity readings", note: "Three sentence pairs from your domain with estimated cosine ranges: near-duplicate, related, unrelated." },
    minutes: 8,
  },
  {
    id: "m03-06",
    moduleId: "m03",
    order: 6,
    kind: "visual",
    title: "Next-Token Prediction",
    goal: "Walk the predict-append-repeat loop and see where randomness enters generation.",
    task: "Move the temperature slider for the prompt 'The capital of France is' and narrate which tokens become likely at each setting.",
    points: [
      "Each step, the model outputs a probability for every candidate next token.",
      "Sampling picks one token according to those probabilities — the source of variety between runs.",
      "After each pick, the token joins the context and the loop repeats until a stop token or limit.",
    ],
    steps: [
      { heading: "Score the candidates", body: "Given 'The capital of France is', the model scores Paris highest, then London, Berlin, and a long tail of unlikely continuations." },
      { heading: "Sample one token", body: "Temperature reshapes the distribution before sampling. Low temperature sharpens it toward Paris; high temperature flattens it so surprises can win." },
      { heading: "Append and repeat", body: "Paris joins the context. Now the model predicts what follows '…is Paris' — perhaps ' , a', perhaps ' and' — one token at a time until done." },
    ],
    slider: {
      label: "Temperature",
      min: 0,
      max: 2,
      step: 0.1,
      defaultValue: 0.7,
      unit: "",
      low: "Near 0: almost always the top token — deterministic, factual, repetitive. Best for extraction and classification.",
      mid: "Around 0.7: the top tokens dominate but alternatives sometimes win — natural variety with coherence.",
      high: "Near 2: the distribution flattens toward uniform — surprising, erratic text; useful only for wild brainstorming.",
    },
    check: {
      prompt: "Temperature is set to 0 and the model still gives a wrong answer. Why?",
      options: [
        { id: "a", label: "Temperature 0 guarantees the correct token", correct: false, feedback: "Temperature 0 only guarantees the most probable token. If the model's top guess is wrong, it will be wrong every single time." },
        { id: "b", label: "Temperature controls randomness, not knowledge — the top-ranked token can still be wrong", correct: true, feedback: "Correct. Sampling settings shape how the model chooses among its beliefs; they cannot improve the beliefs themselves. Wrong knowledge at temperature 0 is just reproducible." },
        { id: "c", label: "Something is broken; temperature 0 should disable the model", correct: false, feedback: "Temperature 0 is a legitimate deterministic mode used widely for extraction tasks. The model running normally is the expected behavior." },
      ],
    },
    sourceIds: ["hf-course"],
    lastReviewed: "2026-12-06",
    xp: 15,
    artifact: { id: "art-m03-06", name: "Temperature narration", note: "For one prompt: the likely next token at temperature 0, 0.7, and 1.5 — and which setting your task calls for." },
    minutes: 8,
  },
  {
    id: "m03-07",
    moduleId: "m03",
    order: 7,
    kind: "visual",
    title: "Probability Distributions",
    goal: "Read a next-token distribution and apply top-p truncation to it.",
    task: "With candidates Paris 0.62, London 0.18, Berlin 0.09, Madrid 0.05, other 0.06, find the smallest top-p set that reaches 0.9.",
    points: [
      "A distribution assigns every candidate token a probability; they always sum to 1.",
      "Top-p keeps the smallest set of top tokens whose cumulative probability reaches p.",
      "Sampling happens only inside that kept set — the tail is cut off entirely.",
    ],
    steps: [
      { heading: "Rank the candidates", body: "Sort tokens by probability, highest first: Paris 0.62, London 0.18, Berlin 0.09, then the long tail." },
      { heading: "Accumulate from the top", body: "Add probabilities in rank order: 0.62, then 0.80, then 0.89, then 0.94. Stop once the running total reaches your top-p value." },
      { heading: "Sample inside the set", body: "With top-p 0.9, sampling chooses only among Paris, London, Berlin, and Madrid. Anything in the tail had zero chance this round." },
    ],
    slider: {
      label: "Top-p (nucleus size)",
      min: 0,
      max: 1,
      step: 0.05,
      defaultValue: 0.9,
      unit: "",
      low: "Near 0.1: only the single most likely token survives — extremely focused, often repetitive.",
      mid: "Around 0.9: the standard nucleus — covers the plausible tokens, cuts the junk tail.",
      high: "At 1.0: no truncation at all — even 0.0001-probability tokens can be sampled occasionally.",
    },
    check: {
      prompt: "Top-p is 0.5 and the top token has probability 0.62. Which tokens can be sampled?",
      options: [
        { id: "a", label: "Only the top token — its 0.62 already exceeds 0.5", correct: true, feedback: "Correct. The nucleus is the smallest top set reaching p; when the leader alone clears it, the set has one member and sampling is deterministic." },
        { id: "b", label: "Tokens totaling exactly 50 percent, chosen at random from the tail too", correct: false, feedback: "Top-p builds the set from the top down, in probability order. The tail is excluded, and the set usually overshoots p slightly rather than hitting it exactly." },
        { id: "c", label: "All tokens, because top-p only renames temperature", correct: false, feedback: "Temperature reshapes probabilities; top-p truncates the candidate set. They are independent controls that providers let you combine." },
      ],
    },
    sourceIds: ["hf-course"],
    lastReviewed: "2026-12-06",
    xp: 15,
    artifact: { id: "art-m03-07", name: "Nucleus by hand", note: "A five-candidate distribution of your own, ranked, accumulated, and cut at top-p 0.9 with the surviving set listed." },
    minutes: 8,
  },
  {
    id: "m03-08",
    moduleId: "m03",
    order: 8,
    kind: "visual",
    title: "Attention in One Picture",
    goal: "Explain attention as each token gathering relevant context from the others.",
    task: "In 'The trophy does not fit in the suitcase because it is too big', mark which tokens the word 'it' should attend to, and why.",
    points: [
      "Attention lets each token look at every other token and weight how much each matters.",
      "Queries, keys, and values implement the matching: tokens advertise (keys), ask (queries), and share content (values).",
      "Stacked attention layers build context progressively, from nearby words to whole-document meaning.",
    ],
    steps: [
      { heading: "Every token advertises and asks", body: "Each token emits a query ('what am I looking for?') and a key ('what do I offer?'). Matching queries to keys scores every pair of tokens." },
      { heading: "Relevant tokens get weight", body: "In the trophy sentence, 'it' scores trophy and suitcase highest, because both fit its meaning. Irrelevant tokens get near-zero weight." },
      { heading: "Context is mixed by weight", body: "Each token absorbs a weighted blend of other tokens' values. After several layers, 'it' carries trophy-flavored context — that is how the model resolves references." },
    ],
    check: {
      prompt: "A model resolves 'it' to 'trophy' correctly. What did attention actually do?",
      options: [
        { id: "a", label: "It looked up the dictionary definition of 'it' in context", correct: false, feedback: "There is no dictionary lookup. Attention weighted the tokens in this very sentence, and 'it' absorbed trophy's context because their query-key match scored highest." },
        { id: "b", label: "Representation of 'it' was blended with weighted context from 'trophy' and other tokens", correct: true, feedback: "Correct. Attention is weighted mixing of token representations. The blend is what lets later layers treat 'it' as referring to the trophy." },
        { id: "c", label: "It proved its reasoning step by step", correct: false, feedback: "Attention weights are mixing coefficients, not a proof or explanation. They cannot be read as guaranteed reasoning, however intuitive they look." },
      ],
    },
    sourceIds: ["attention-paper"],
    lastReviewed: "2026-12-06",
    xp: 15,
    artifact: { id: "art-m03-08", name: "Attention annotations", note: "One sentence of yours: pick a pronoun, list the three tokens it should attend to most, and why each matters." },
    minutes: 8,
  },
  {
    id: "m03-09",
    moduleId: "m03",
    order: 9,
    kind: "code",
    title: "How an Answer Emerges, Token by Token",
    goal: "Simulate sampling from a fixed distribution and watch an answer assemble token by token.",
    task: "Run the sampler with several rolls, print the token sequence it builds, and confirm the same roll always picks the same token.",
    points: [
      "Sampling maps a roll between 0 and 1 onto cumulative probability bands.",
      "Each picked token is appended to the context before the next pick — order matters.",
      "With fixed rolls the simulation is deterministic; real models draw fresh randomness per token.",
    ],
    code: {
      js: `
const candidates = [
  { token: "Paris", prob: 0.7 },
  { token: "London", prob: 0.2 },
  { token: "Rome", prob: 0.1 },
];

function pick(roll) {
  let acc = 0;
  for (const c of candidates) {
    acc += c.prob;
    if (roll < acc) return c.token;
  }
  return candidates[candidates.length - 1].token;
}

const rolls = [0.42, 0.85, 0.15];
const answerTokens = rolls.map(pick);
console.log("Tokens:", answerTokens.join(" "));
`,
      python: `
candidates = [("Paris", 0.7), ("London", 0.2), ("Rome", 0.1)]

def pick(roll):
    acc = 0.0
    for token, prob in candidates:
        acc += prob
        if roll < acc:
            return token
    return candidates[-1][0]

rolls = [0.42, 0.85, 0.15]
answer_tokens = [pick(r) for r in rolls]
print("Tokens:", " ".join(answer_tokens))
`,
      expectedOutput: "Tokens: Paris London Paris",
    },
    check: {
      prompt: "In the simulation, roll 0.85 produced 'London'. Why?",
      options: [
        { id: "a", label: "Paris covers rolls below 0.7, London covers 0.7 to 0.9 — and 0.85 lands in London's band", correct: true, feedback: "Correct. Cumulative bands translate each candidate's probability into a slice of the 0-to-1 range; the roll's landing spot decides the token." },
        { id: "b", label: "0.85 is closest to London's probability of 0.2", correct: false, feedback: "Sampling is not nearest-match. Bands are cumulative intervals laid end to end, sized by each probability." },
        { id: "c", label: "The context after 'Paris' forbade Paris", correct: false, feedback: "This simulation reuses one fixed distribution; real models recompute probabilities from the updated context each step, which is the missing piece this toy omits." },
      ],
    },
    sourceIds: ["hf-course"],
    lastReviewed: "2026-12-06",
    xp: 25,
    artifact: { id: "art-m03-09", name: "Sampler trace", note: "Your rolls, the band each landed in, the token it picked, and the assembled token sequence both languages printed." },
    minutes: 10,
  },
  {
    id: "m03-10",
    moduleId: "m03",
    order: 10,
    kind: "visual",
    title: "Pretraining and Post-Training",
    goal: "Separate broad knowledge acquisition from instruction-following polish.",
    task: "Describe what a base model trained only by pretraining would do with a question, and what post-training adds on top.",
    points: [
      "Pretraining on vast text teaches language, facts, and reasoning patterns via next-token prediction.",
      "Post-training (instruction tuning, RLHF) teaches the model to follow instructions and be helpful and safe.",
      "A base model completes patterns; an instruct model answers questions — same engine, different steering.",
    ],
    steps: [
      { heading: "Pretrain on everything", body: "The model reads a huge slice of the public web and learns to predict the next token. This one task, at scale, builds its knowledge and fluency." },
      { heading: "Post-train for instructions", body: "Example conversations and preference rankings show the model how answers should look: direct, formatted, refusing harmful requests." },
      { heading: "Ship the steered model", body: "Providers release the post-trained version. Its weights differ from the base model — the steering is baked into the numbers." },
    ],
    check: {
      prompt: "You prompt a raw base model: 'Question: What is 2+2? Answer:' and it continues with more questions instead. Why?",
      options: [
        { id: "a", label: "Pretraining only taught it to continue text patterns; answering questions is taught in post-training", correct: true, feedback: "Correct. The base model faithfully continues the document pattern — more Q&A pairs. Instruction-following behavior comes from the post-training stage." },
        { id: "b", label: "The model is too small to know arithmetic", correct: false, feedback: "Size is not the issue here; even huge base models ramble in document-completion mode without instruction tuning." },
        { id: "c", label: "Questions confuse tokenizers", correct: false, feedback: "Tokenization happens identically for base and instruct models. The difference is entirely in the post-training the weights received." },
      ],
    },
    sourceIds: ["hf-course"],
    lastReviewed: "2026-12-06",
    xp: 15,
    artifact: { id: "art-m03-10", name: "Base vs instruct contrast", note: "One prompt, and your predicted continuation from a base model versus an instruct model — plus which stage explains the difference." },
    minutes: 7,
  },
  {
    id: "m03-11",
    moduleId: "m03",
    order: 11,
    kind: "visual",
    title: "Hallucinations and Model Limits",
    goal: "Recognize fluent falsehood as a structural limit of next-token prediction, and name the mitigations that actually help.",
    task: "Take a model answer you received, mark every checkable claim, and list which mitigation — retrieval, tools, or review — verifies each.",
    points: [
      "Hallucination is confident fabrication: plausible text with no grounding in truth.",
      "The model optimizes for likely continuations, not for saying 'I do not know'.",
      "Mitigations are external: retrieval grounding, tool checks (calculators, databases), and human review.",
    ],
    steps: [
      { heading: "Likely beats true", body: "Training rewards text that resembles real text. A fake citation resembles a real one perfectly — the model cannot tell the difference from the inside." },
      { heading: "Errors look identical to facts", body: "Invented dates, quotes, and URLs arrive in the same confident tone as correct ones. Style gives you zero signal about accuracy." },
      { heading: "Ground it outside the model", body: "Retrieve passages from your documents and cite them, compute numbers with code, and route high-stakes output past a human. The model drafts; the system verifies." },
    ],
    check: {
      prompt: "Which mitigation actually reduces fabricated citations in a support bot?",
      options: [
        { id: "a", label: "Retrieval: answer only from indexed help-center passages, with links the system supplies", correct: true, feedback: "Correct. Grounding replaces the model's invention with your verified text and real URLs. The model still phrases the answer, but the facts come from outside." },
        { id: "b", label: "Raising the temperature so answers vary more", correct: false, feedback: "Temperature only reshuffles sampling. More randomness means more creative invention, not less — the opposite of what citations need." },
        { id: "c", label: "Asking the model to double-check its own answer", correct: false, feedback: "A model verifying itself uses the same weights that fabricated the claim. Self-review can catch inconsistencies but cannot supply missing facts." },
      ],
    },
    sourceIds: ["owasp-llm"],
    lastReviewed: "2026-12-06",
    xp: 15,
    artifact: { id: "art-m03-11", name: "Claim-check ledger", note: "Five checkable claims from a real model answer, each marked verified, false, or unverifiable, with the checker you used." },
    minutes: 8,
  },

  // ── m04 Context, generation and behaviour ───────────────────────────
  {
    id: "m04-01",
    moduleId: "m04",
    order: 1,
    kind: "visual",
    title: "Context Windows",
    goal: "Budget a finite context window across instructions, history, retrieved text, and the reply itself.",
    task: "Move the slider from empty to nearly full and list what you would drop first as the window fills.",
    points: [
      "The context window is a hard token budget for everything the model sees in one request.",
      "System prompt, history, retrieved documents, and tool results all draw from the same budget.",
      "Reserve room for the output — a window filled to the brim leaves nothing to generate with.",
    ],
    steps: [
      { heading: "Assemble the prompt", body: "Your app packs the system prompt, conversation history, retrieved passages, and the new user message into one token sequence." },
      { heading: "Budget is shared", body: "Every included token counts once, whether it is instruction, history, or data. Long documents crowd out everything else." },
      { heading: "Overflow gets trimmed", body: "Hit the limit and something is dropped or truncated — often the oldest history or the end of a document — usually without telling you." },
    ],
    slider: {
      label: "Tokens used",
      min: 0,
      max: 128000,
      step: 1000,
      defaultValue: 9000,
      unit: "tokens",
      low: "Plenty of room: instructions, history, and documents all fit comfortably with space to generate.",
      mid: "Filling up: you are choosing what to include — summarize history or trim retrieval before quality suffers.",
      high: "Near the limit: truncation is imminent. Reserve output tokens or the reply itself gets cut off.",
    },
    check: {
      prompt: "A 128k-window model still loses the user's first message in a long chat. Why?",
      options: [
        { id: "a", label: "The app truncates or summarizes old history to stay inside the window", correct: true, feedback: "Correct. Windows are finite no matter the headline number. When history outgrows the budget, apps drop or summarize the oldest turns — including that first message." },
        { id: "b", label: "Large windows are measured in words, so 128k ran out quickly", correct: false, feedback: "Windows are counted in tokens, and the loss mechanism is truncation by the app, not a unit mix-up." },
        { id: "c", label: "The model forgets on purpose to stay creative", correct: false, feedback: "Forgetting here is mechanical: what falls out of the context window cannot influence the next prediction, whatever the model 'wants'." },
      ],
    },
    sourceIds: ["openai-docs"],
    lastReviewed: "2026-12-06",
    xp: 15,
    artifact: { id: "art-m04-01", name: "Context budget", note: "For one real prompt: tokens for system, history, retrieval, and the output reserve you would protect — with a total." },
    minutes: 7,
  },
  {
    id: "m04-02",
    moduleId: "m04",
    order: 2,
    kind: "code",
    title: "Input vs Output Tokens",
    goal: "Calculate a request's cost from its input and output token counts.",
    task: "Price one request with different input and output token counts, then double the output and observe which change moves the bill more.",
    points: [
      "Providers bill input tokens and output tokens separately — output usually costs more per token.",
      "Generated text is billed too, including reasoning tokens you never see.",
      "Your prompt is a cost line: every resent history token is paid for again on each call.",
    ],
    code: {
      js: `
const inputTokens = 1200;
const outputTokens = 300;
const inputPricePer1k = 0.003;
const outputPricePer1k = 0.015;
const cost = (inputTokens / 1000) * inputPricePer1k
  + (outputTokens / 1000) * outputPricePer1k;
console.log("Cost USD:", cost.toFixed(5));
`,
      python: `
input_tokens = 1200
output_tokens = 300
input_price_per_1k = 0.003
output_price_per_1k = 0.015
cost = (input_tokens / 1000) * input_price_per_1k + (output_tokens / 1000) * output_price_per_1k
print("Cost USD:", round(cost, 5))
`,
      expectedOutput: "Cost USD: 0.0081",
    },
    check: {
      prompt: "You resend the full 20-turn history with every new message. What happens to cost?",
      options: [
        { id: "a", label: "Nothing — history is context, which is free", correct: false, feedback: "Context tokens are input tokens, billed on every call. Resent history is often the largest, most avoidable cost in chat apps." },
        { id: "b", label: "Input cost grows with every turn, since the whole history is re-billed each request", correct: true, feedback: "Correct. Stateless APIs re-read the entire conversation per call, so input tokens — and their cost — grow linearly with conversation length." },
        { id: "c", label: "Only the new message is billed, history is cached forever free", correct: false, feedback: "Some providers offer cached-input discounts, but the standard model bills what you send. Free, infinite history is not how pricing works." },
      ],
    },
    sourceIds: ["openai-docs"],
    lastReviewed: "2026-12-06",
    xp: 25,
    artifact: { id: "art-m04-02", name: "Per-request cost calc", note: "Your token counts and prices, the computed cost, and which knob — input or output — moves the total most." },
    minutes: 8,
  },
  {
    id: "m04-03",
    moduleId: "m04",
    order: 3,
    kind: "visual",
    title: "Context Is Not Memory",
    goal: "Distinguish the per-request context window from memory your app stores and resends.",
    task: "For a chat assistant that 'remembers' your name next week, list what lives in the database, what is resent each request, and what the model itself retains.",
    points: [
      "Context is the text included in one request; it vanishes when the request ends.",
      "Memory is storage your app owns — databases and files — reinserted into context on later requests.",
      "Model weights hold general skill, not your session facts; fine-tuning is not how apps remember users.",
    ],
    steps: [
      { heading: "Request by request", body: "Each API call starts blank. The model sees only the tokens in that call's context — prompt, resent history, retrieved notes." },
      { heading: "Your app does the remembering", body: "After the call, your code saves the exchange (or a summary) to a database. Next time, it loads and resends what matters." },
      { heading: "Weights are not a diary", body: "Trained weights encode general language and reasoning skill. Your name and preferences live in your storage, never in the provider's model." },
    ],
    check: {
      prompt: "A user returns tomorrow and the assistant greets them by name. What made that possible?",
      options: [
        { id: "a", label: "The model remembered them inside its weights", correct: false, feedback: "Hosted weights are frozen and shared across all users; your conversation does not write into them. The name arrived via context your app supplied." },
        { id: "b", label: "The app stored the name and included it in today's context window", correct: true, feedback: "Correct. App-side storage plus resending is the entire mechanism of model 'memory' — database, fetch, insert into context." },
        { id: "c", label: "The provider fine-tuned a private model overnight", correct: false, feedback: "Fine-tuning for each user's name would be absurdly slow and costly, and is unnecessary: context injection achieves the same effect per request." },
      ],
    },
    sourceIds: ["openai-docs"],
    lastReviewed: "2026-12-06",
    xp: 15,
    artifact: { id: "art-m04-03", name: "Memory boundary sketch", note: "Three columns — stored by your app, resent per request, held in weights — with one example fact in each." },
    minutes: 7,
  },
  {
    id: "m04-04",
    moduleId: "m04",
    order: 4,
    kind: "code",
    title: "Roles: System, User, Assistant, Tool",
    goal: "Structure a conversation as typed messages and predict what each role signals to the model.",
    task: "Build a four-message conversation with one of each role, print the role sequence, and say what job each message does.",
    points: [
      "System messages set durable instructions and constraints for the whole conversation.",
      "User messages carry the person's requests; assistant messages carry prior model replies.",
      "Tool messages deliver results from your code (search, databases, calculators) back to the model.",
    ],
    code: {
      js: `
const messages = [
  { role: "system", content: "You are a concise tutor. Answer in one sentence." },
  { role: "user", content: "Explain tokens in one sentence." },
  { role: "assistant", content: "Tokens are the pieces of text a model reads and writes." },
  { role: "tool", content: "Lookup: token = chunk of text mapped to an integer ID." },
];

console.log(messages.map(function (m) { return m.role; }).join(", "));
`,
      python: `
messages = [
    {"role": "system", "content": "You are a concise tutor. Answer in one sentence."},
    {"role": "user", "content": "Explain tokens in one sentence."},
    {"role": "assistant", "content": "Tokens are the pieces of text a model reads and writes."},
    {"role": "tool", "content": "Lookup: token = chunk of text mapped to an integer ID."},
]

print(", ".join(m["role"] for m in messages))
`,
      expectedOutput: "system, user, assistant, tool",
    },
    check: {
      prompt: "Your search code fetched a passage and you want the model to use it. How does it enter the conversation?",
      options: [
        { id: "a", label: "As a tool-role message containing the fetched text", correct: true, feedback: "Correct. Tool messages are the channel for results your code obtained; the model reads them as data to reason over when producing the next reply." },
        { id: "b", label: "By quietly editing the model's weights before the call", correct: false, feedback: "Weights are frozen during inference attempts to smuggle data in. Results always travel through the message context." },
        { id: "c", label: "As a second user, so it outranks the system prompt", correct: false, feedback: "Faking another user muddles instruction hierarchy. System sets rules, user asks, tool reports facts — keep each job in its own role." },
      ],
    },
    sourceIds: ["openai-docs"],
    lastReviewed: "2026-12-06",
    xp: 25,
    artifact: { id: "art-m04-04", name: "Role-labelled conversation", note: "Four messages with roles and jobs labelled, plus the printed role sequence from both languages." },
    minutes: 8,
  },
  {
    id: "m04-05",
    moduleId: "m04",
    order: 5,
    kind: "visual",
    title: "Temperature and Top-P",
    goal: "Choose sampling settings deliberately instead of accepting defaults by habit.",
    task: "For a data-extraction job and a brainstorming job, set temperature and top-p with a one-line justification each.",
    points: [
      "Temperature flattens or sharpens the distribution; top-p truncates the candidate set.",
      "Tune one knob at a time — adjusting both makes behavior hard to reason about.",
      "Extraction and classification want low settings; open-ended drafting tolerates higher ones.",
    ],
    steps: [
      { heading: "Temperature reshapes", body: "Below 1 sharpens toward the top token; above 1 flattens toward uniform. It changes relative odds among candidates." },
      { heading: "Top-p truncates", body: "Top-p removes the tail outright, no matter the temperature. A 0.9 nucleus keeps plausible tokens and discards junk continuations." },
      { heading: "Match settings to stakes", body: "JSON extraction at temperature 0 fails the same way every run — debuggable. Brainstorming at 1.0 explores — that is the point. Pick per job." },
    ],
    slider: {
      label: "Temperature",
      min: 0,
      max: 2,
      step: 0.1,
      defaultValue: 0.7,
      unit: "",
      low: "Near 0: deterministic top-token picks — right for extraction, classification, and code with tests.",
      mid: "Around 0.7: varied but coherent — the usual default for chat and drafting.",
      high: "Near 1.5 and above: wild exploration — brainstorming only, with human filtering downstream.",
    },
    check: {
      prompt: "Your extraction job flickers between two formats run to run. First fix?",
      options: [
        { id: "a", label: "Drop temperature toward 0 so the top token wins consistently", correct: true, feedback: "Correct. Run-to-run flicker is sampling variance. Sharpening the distribution removes it, making failures reproducible and fixable." },
        { id: "b", label: "Raise top-p to 1.0 so every option stays available", correct: false, feedback: "That widens the candidate set and increases variance — the opposite of the consistency this job needs." },
        { id: "c", label: "Add more examples and keep temperature at 1.2", correct: false, feedback: "Examples help steer format, but at temperature 1.2 sampling still rolls dice each run. Consistency jobs start by removing the dice." },
      ],
    },
    sourceIds: ["openai-docs"],
    lastReviewed: "2026-12-06",
    xp: 15,
    artifact: { id: "art-m04-05", name: "Sampling settings card", note: "Two jobs — one deterministic, one exploratory — each with temperature, top-p, and a one-line justification." },
    minutes: 7,
  },
  {
    id: "m04-06",
    moduleId: "m04",
    order: 6,
    kind: "visual",
    title: "Reasoning Models & Inference-Time Compute",
    goal: "Explain why some models think longer before answering, and when that trade is worth it.",
    task: "For a tricky multi-step question and a one-line lookup, decide whether extra reasoning tokens earn their latency and cost.",
    points: [
      "Reasoning models generate internal deliberation tokens before the visible answer.",
      "Extra inference-time compute buys accuracy on hard, multi-step problems.",
      "The bill and the wait both grow with thinking — simple tasks rarely repay it.",
    ],
    steps: [
      { heading: "Think before speaking", body: "Instead of answering immediately, the model spends tokens exploring approaches, checking steps, and backtracking — privately, before the final reply." },
      { heading: "Harder problems benefit", body: "Math, code debugging, and multi-constraint planning improve markedly with more deliberation. Trivia lookups do not." },
      { heading: "Latency and cost follow", body: "Deliberation tokens are generated and often billed like output, and they take wall-clock time. Budget them like any other spend." },
    ],
    check: {
      prompt: "Your app classifies sentiment on short reviews. Reasoning model or standard?",
      options: [
        { id: "a", label: "Standard model — the task is one step, so deliberation adds cost without accuracy", correct: true, feedback: "Correct. Sentiment on a short review needs no multi-step chain. Paying thinking-token prices there buys latency, not quality." },
        { id: "b", label: "Reasoning model, because newer is always more accurate", correct: false, feedback: "Reasoning gains concentrate on hard multi-step problems. On trivial tasks a standard model matches quality at a fraction of cost and time." },
        { id: "c", label: "Either — thinking tokens are free and instant", correct: false, feedback: "Deliberation tokens take real generation time and are typically billed. 'Think longer' is a purchase, not a free upgrade." },
      ],
    },
    sourceIds: ["openai-docs"],
    lastReviewed: "2026-12-06",
    xp: 15,
    artifact: { id: "art-m04-06", name: "Reasoning spend decision", note: "One hard task and one trivial task, each tagged reasoning or standard with the expected accuracy-versus-cost reasoning." },
    minutes: 7,
  },
  {
    id: "m04-07",
    moduleId: "m04",
    order: 7,
    kind: "code",
    title: "Streaming Responses",
    goal: "Consume a streamed answer chunk by chunk and assemble the full text.",
    task: "Loop over response chunks, print each as it arrives, and accumulate the complete message.",
    points: [
      "Streaming sends generated pieces as soon as they exist, instead of waiting for the full answer.",
      "The client appends each chunk to what it already shows the user.",
      "Total generation time is unchanged — time to first visible text is what improves.",
    ],
    code: {
      js: `
const chunks = ["Tok", "ens read", " like a", " stream."];
let full = "";
for (const chunk of chunks) {
  full += chunk;
  console.log(chunk);
}
console.log("Full:", full);
`,
      python: `
chunks = ["Tok", "ens read", " like a", " stream."]
full = ""
for chunk in chunks:
    full += chunk
    print(chunk)
print("Full:", full)
`,
      expectedOutput: "Each chunk on its own line, then: Full: Tokens read like a stream.",
    },
    check: {
      prompt: "A user sees text almost immediately with streaming. What actually got faster?",
      options: [
        { id: "a", label: "Generation itself — the model computes instantly", correct: false, feedback: "The model still generates token by token at the same speed. Streaming only removes the wait-before-showing-anything." },
        { id: "b", label: "Time to first visible token — chunks render as they are produced", correct: true, feedback: "Correct. Perceived latency drops because the user watches text arrive; total completion time is roughly the same as a buffered response." },
        { id: "c", label: "The total token count, since chunks are smaller", correct: false, feedback: "Chunk boundaries are transport packaging, not content. The same tokens arrive, just delivered incrementally instead of all at once." },
      ],
    },
    sourceIds: ["openai-docs"],
    lastReviewed: "2026-12-06",
    xp: 25,
    artifact: { id: "art-m04-07", name: "Stream assembler output", note: "The chunk-by-chunk log and the assembled full text, plus one sentence on what streaming changed for the user." },
    minutes: 7,
  },
  {
    id: "m04-08",
    moduleId: "m04",
    order: 8,
    kind: "code",
    title: "Latency, Throughput & Token Economics",
    goal: "Estimate response time and cost from generation speed and token counts.",
    task: "Compute completion time for an 800-token answer at 40 tokens per second, then price it and state both numbers.",
    points: [
      "Latency is wall-clock time; throughput is tokens per second (or requests per second).",
      "Longer outputs cost more money and more waiting — both scale with tokens.",
      "Token economics is a product decision: length caps are UX and budget controls at once.",
    ],
    code: {
      js: `
const tokensPerSecond = 40;
const outputTokens = 800;
const seconds = outputTokens / tokensPerSecond;
const pricePer1kOutput = 0.015;
const cost = (outputTokens / 1000) * pricePer1kOutput;
console.log("Seconds:", seconds);
console.log("Cost USD:", cost.toFixed(5));
`,
      python: `
tokens_per_second = 40
output_tokens = 800
seconds = output_tokens / tokens_per_second
price_per_1k_output = 0.015
cost = (output_tokens / 1000) * price_per_1k_output
print("Seconds:", seconds)
print("Cost USD:", round(cost, 5))
`,
      expectedOutput: "Seconds: 20 then: Cost USD: 0.012",
    },
    check: {
      prompt: "Users complain answers take 20 seconds. The cheapest effective lever is…?",
      options: [
        { id: "a", label: "Cap output length — fewer tokens means less time and less cost", correct: true, feedback: "Correct. Time and money both scale with generated tokens, so trimming verbosity (prompts, max tokens) attacks both complaints at once." },
        { id: "b", label: "Raise the temperature so tokens finish sooner", correct: false, feedback: "Temperature changes which tokens are picked, not how fast or how many are generated. It has no effect on generation time." },
        { id: "c", label: "Add more context so the model needs fewer steps", correct: false, feedback: "More input tokens make each step slower and pricier. Context helps quality, but it is not a latency remedy." },
      ],
    },
    sourceIds: ["openai-docs"],
    lastReviewed: "2026-12-06",
    xp: 25,
    artifact: { id: "art-m04-08", name: "Latency and cost estimate", note: "Your tokens-per-second and output assumptions, the seconds and dollars computed, and one length lever you would pull." },
    minutes: 8,
  },
  {
    id: "m04-09",
    moduleId: "m04",
    order: 9,
    kind: "visual",
    title: "Choosing a Model: Proprietary vs Open-Weight",
    goal: "Weigh hosted proprietary models against downloadable open-weight models on control, cost, and obligations.",
    task: "For one privacy-sensitive task and one everyday task, choose proprietary or open-weight and defend the choice in three lines.",
    points: [
      "Proprietary models are hosted: pay per token, scale instantly, but data leaves your boundary.",
      "Open-weight models run on your (or a rented) machine: control and privacy, operational burden yours.",
      "License terms, not just price, decide what you may ship — read them before building.",
    ],
    steps: [
      { heading: "Judge the task first", body: "Run both candidates on your real examples. Quality gaps narrow yearly; measure yours instead of assuming the biggest name wins." },
      { heading: "Count total cost", body: "API price per token versus GPU rental, maintenance, and your time. Open-weight looks free until you operate it at 3 a.m." },
      { heading: "Check control and license", body: "Where does data go? Can you fine-tune, self-host in a regulated region, or must outputs fit license restrictions? Decide before lock-in." },
    ],
    check: {
      prompt: "A hospital app may not send patient text to third-party servers. Which direction fits, and why?",
      options: [
        { id: "a", label: "Open-weight, self-hosted — text never leaves the hospital's boundary", correct: true, feedback: "Correct. When data residency is the hard constraint, running weights inside your boundary removes the third-party data flow entirely, at the cost of operating it yourself." },
        { id: "b", label: "Proprietary API — providers never retain any data, so it is equivalent", correct: false, feedback: "Retention policies vary and still involve sending the text to an external processor. A hard no-external-transfer rule needs self-hosting, not assurances." },
        { id: "c", label: "Either — the choice is only about code, not data flow", correct: false, feedback: "Where bytes travel is precisely the regulated question here. Deployment location is a compliance decision, not merely a code detail." },
      ],
    },
    sourceIds: ["hf-course"],
    lastReviewed: "2026-12-06",
    xp: 15,
    artifact: { id: "art-m04-09", name: "Model choice memo", note: "Two tasks, your proprietary-versus-open call for each, and the deciding factor: quality, total cost, data boundary, or license." },
    minutes: 8,
  },
];
