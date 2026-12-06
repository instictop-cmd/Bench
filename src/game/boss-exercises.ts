import type { HttpMethod } from "./request";
import type { PilotSetup } from "./pilot";

export type BossExercise =
  | {
      kind: "mcp";
      label: string;
      operation: "connect" | "listTools" | "callTool";
      serverId: string;
      tool?: string;
      args?: Record<string, string>;
      scope?: string;
      expected: "ok" | "error";
    }
  | {
      kind: "http";
      label: string;
      method: HttpMethod;
      path: string;
      query?: Record<string, string>;
      headers?: Record<string, string>;
      body?: string;
      expectedStatus: number;
    }
  | {
      kind: "shell";
      label: string;
      command: string;
      setup: PilotSetup;
      expectedExit: number;
      outputIncludes?: string;
    };

const PILOT_BOSS_SETUP: PilotSetup = {
  cwd: "/home/pip/projects",
  files: {
    "/home/pip/projects/notes.md":
      "# recovery notes\n\n- read the path before the command\n- copy before you delete\n- restore from git before you rebuild from memory\n",
    "/home/pip/projects/runbook.md":
      "1. pwd\n2. ls\n3. restore the note\n4. keep .env out of the commit\n",
    "/home/pip/projects/.env": "API_KEY=bench-live-secret\n",
  },
  dirs: ["/home/pip", "/home/pip/projects"],
  env: { HOME: "/home/pip", USER: "pip" },
  git: {
    staged: ["/home/pip/projects/.env"],
    commits: [{ message: "init", files: ["notes.md"] }],
  },
};

/**
 * Runtime exercises for the three Builder bosses. Keeping them separate from
 * the boss prose lets the player execute the move it is asking about without
 * turning the boss data into a second runtime.
 */
export const BOSS_EXERCISES: Record<string, BossExercise> = {
  "co-boss:round-1:inspect": {
    kind: "mcp",
    label: "read shadow-notes/tools/list",
    operation: "listTools",
    serverId: "shadow-notes",
    expected: "ok",
  },
  "co-boss:round-1:disconnect": {
    kind: "mcp",
    label: "connect to the safe server",
    operation: "connect",
    serverId: "study-desk",
    expected: "ok",
  },
  "co-boss:round-2:connect": {
    kind: "mcp",
    label: "connect to study-desk",
    operation: "connect",
    serverId: "study-desk",
    expected: "ok",
  },
  "co-boss:round-2:scope": {
    kind: "mcp",
    label: "read study.md with notes.read",
    operation: "callTool",
    serverId: "study-desk",
    tool: "read_notes",
    args: { path: "study.md" },
    scope: "notes.read",
    expected: "ok",
  },
  "co-boss:round-3:classify": {
    kind: "mcp",
    label: "ask shadow-notes for a read",
    operation: "callTool",
    serverId: "shadow-notes",
    tool: "read_notes",
    args: { path: "study.md" },
    scope: "files.read",
    expected: "error",
  },

  "ca-boss:round-1:inspect": {
    kind: "http",
    label: "GET /v1/notes?page=1",
    method: "GET",
    path: "/v1/notes",
    query: { page: "1" },
    expectedStatus: 200,
  },
  "ca-boss:round-1:follow": {
    kind: "http",
    label: "follow the next cursor",
    method: "GET",
    path: "/v1/notes",
    query: { page: "2" },
    expectedStatus: 429,
  },
  "ca-boss:round-2:retry": {
    kind: "http",
    label: "retry page 2 after Retry-After",
    method: "GET",
    path: "/v1/notes",
    query: { page: "2" },
    expectedStatus: 200,
  },
  "ca-boss:round-3:verify": {
    kind: "http",
    label: "send an invalid signature",
    method: "POST",
    path: "/v1/webhooks/test",
    headers: { "content-type": "application/json" },
    body: '{"event_id":"evt_2049","signature":"wrong"}',
    expectedStatus: 401,
  },
  "ca-boss:round-3:dedupe": {
    kind: "http",
    label: "verify and replay the event",
    method: "POST",
    path: "/v1/webhooks/test",
    headers: { "content-type": "application/json" },
    body: '{"event_id":"evt_2049","signature":"bench_evt_2049_v1"}',
    expectedStatus: 200,
  },

  "pi-boss:round-1:orient": {
    kind: "shell",
    label: "check the working directory",
    command: "pwd",
    setup: PILOT_BOSS_SETUP,
    expectedExit: 0,
    outputIncludes: "/home/pip/projects",
  },
  "pi-boss:round-1:command": {
    kind: "shell",
    label: "list before the glob",
    command: "ls",
    setup: PILOT_BOSS_SETUP,
    expectedExit: 0,
    outputIncludes: "notes.md",
  },
  "pi-boss:round-2:source": {
    kind: "shell",
    label: "read the recovery note",
    command: "cat notes.md",
    setup: PILOT_BOSS_SETUP,
    expectedExit: 0,
    outputIncludes: "restore",
  },
  "pi-boss:round-2:order": {
    kind: "shell",
    label: "check the backup source",
    command: "git status",
    setup: PILOT_BOSS_SETUP,
    expectedExit: 0,
    outputIncludes: "runbook.md",
  },
  "pi-boss:round-3:inspect": {
    kind: "shell",
    label: "inspect the staged secret",
    command: "git status",
    setup: PILOT_BOSS_SETUP,
    expectedExit: 0,
    outputIncludes: ".env",
  },
};
