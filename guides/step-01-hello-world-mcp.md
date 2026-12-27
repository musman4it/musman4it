# Step 01 — Build Your First Remote MCP Server: A Beginner's Guide

> **From zero to submission** — build, test, deploy and connect a remote MCP server on Cloudflare Workers, then prove it works in Claude and ChatGPT.
>
> Written by **Muhammad Usman ([@musman4it](https://github.com/musman4it))** after completing Step 01 of the Panaversity bootcamp **[Build and Sell MCP Apps: The CCDV-F Bootcamp Part I](https://github.com/panaversity/learn-mcp)**.
>
> **My live demo:** `https://learn-mcp-step-01.musman4it.workers.dev/mcp`

---

## What you will build

A small **remote MCP server** that:

- runs on **Cloudflare Workers**
- speaks **Streamable HTTP** at the endpoint **`/mcp`**
- has **no login** (public, stateless, read-only tools)
- offers two tools:

| Tool | Input | Output |
|---|---|---|
| `greet` | `name` (text) | `Hello, <name>! Nice to meet you.` |
| `get_time` | `timezone` (optional IANA name, e.g. `Asia/Karachi`) | current date & time; UTC by default; friendly error for unknown timezones |

**Stack:** TypeScript · MCP SDK v2 (`@modelcontextprotocol/server`) · `createMcpHandler` from `agents/mcp/server` · Zod 4 · Cloudflare Workers (`cf` CLI) · Vitest.

---

## First, understand MCP (30 seconds)

**MCP = Model Context Protocol** — a standard way for AI apps to discover and call tools on a server.

| Part | Analogy |
|---|---|
| LLM (Claude / ChatGPT) | Customer who orders food |
| **MCP server** (what you build) | **Waiter** who takes the order and brings the result |
| Tools (`greet`, `get_time`) | Dishes on the menu |
| Kitchen (your code) | Does the actual work |
| MCP client / host (Claude app, ChatGPT, OpenCode) | The table where you sit |

**What happens when a user says "Use the greet tool to say hello to Ayesha":**

```text
1. Client sends tools/list to the server
2. Server answers: tools = [greet, get_time]
3. Model picks greet and creates arguments: { "name": "Ayesha" }
4. Client sends tools/call: greet({ "name": "Ayesha" }) to POST /mcp
5. Server validates input with Zod, runs the tool, returns text
6. Model shows the user: "Hello, Ayesha! Nice to meet you."
```

**Important:** the connector URL in Claude/ChatGPT is your **deployed `/mcp` URL**, not your GitHub repo URL. GitHub holds the source code; the Worker is the running server.

---

## Prerequisites

- **Node.js** `^22.19 || ^24.11 || >=26` + npm
- **Git** + **GitHub Desktop** (or Git CLI) and a GitHub account
- **Cloudflare** free account (with a `workers.dev` subdomain)
- **Claude** account (Claude Free has **1 custom-connector slot**)
- **ChatGPT** account (`chatgpt.com/plugins`)
- Terminal (PowerShell, bash, etc.)

**Bootcamp rules (if you are doing this for Panaversity):**

- Work in **your own fork** of `panaversity/learn-mcp` — **never** open a pull request to the bootcamp repo.
- **Never edit** the bootcamp's `README.md`; put your notes in `NOTES.md`.
- Never commit secrets, `.dev.vars`, `node_modules/`, `.cloudflare/` or `.wrangler/`.

---

## Step 1 — Fork, clone and sync

1. Open `https://github.com/panaversity/learn-mcp` and click **Fork**.
2. Clone **your fork** (GitHub Desktop: *File → Clone repository → URL*):
   ```bash
   git clone https://github.com/<your-username>/learn-mcp.git
   cd learn-mcp
   ```
3. Check remotes:
   ```bash
   git remote -v
   # origin   → your fork
   ```
4. (Recommended) add the bootcamp as `upstream` so you can sync later:
   ```bash
   git remote add upstream https://github.com/panaversity/learn-mcp.git
   git fetch upstream
   git checkout main
   git merge --ff-only upstream/main
   git push origin main
   ```
   If the clone is shallow and push complains, run `git fetch origin --unshallow` first.

---

## Step 2 — Create the project and install

```bash
cd step-01-hello-world
npx cf init        # scaffold a Cloudflare Worker project (cf CLI)
npm install        # install dependencies
```

The bootcamp `step-01-hello-world/README.md` has the exact instructions and prompts. Your step folder needs these **12 files** (everything except the bootcamp's `README.md`):

```text
step-01-hello-world/
├── .gitignore
├── NOTES.md
├── chatgpt.png
├── claude.png
├── cloudflare.config.ts
├── package-lock.json
├── package.json
├── src/index.ts
├── test/mcp.test.ts
├── tsconfig.json
├── vite.config.ts
├── vitest.config.ts
└── README.md            ← bootcamp file: DO NOT EDIT
```

### `package.json`

```json
{
	"name": "learn-mcp-step-01",
	"private": true,
	"type": "module",
	"scripts": {
		"dev": "cf dev",
		"build": "cf build",
		"deploy": "cf deploy",
		"check": "cf workers types && vp check",
		"format": "vp fmt",
		"test": "vp test",
		"typecheck": "cf workers types && tsc"
	},
	"dependencies": {
		"@modelcontextprotocol/server": "^2.6.0",
		"agents": "^0.38.1",
		"zod": "^4.6.7"
	},
	"devDependencies": {
		"@cloudflare/oxlint-config": "0.3.0",
		"@cloudflare/vite-plugin": "^2.0.0",
		"@cloudflare/vitest-plugin": "^1.8.3",
		"@types/node": "^26.6.12",
		"cf": "^1.4.0",
		"typescript": "7.1.2",
		"vite": "npm:@voidzero-dev/vite-plus-core@8.4.2000",
		"vite-plus": "1.10.0",
		"vitest": "5.1.2"
	},
	"overrides": {
		"vite": "npm:@voidzero-dev/vite-plus-core@8.4.2000",
		"vitest": "5.1.2"
	},
	"engines": {
		"node": "^22.19.0 || ^24.11.0 || >=26.0.0"
	}
}
```

### `cloudflare.config.ts`

```ts
import { defineConfig } from "cf/config";
import * as entrypoint from "./src/index.ts" with { type: "cf-worker" };

export default defineConfig({
	worker: {
		name: "learn-mcp-step-01",
		compatibilityDate: "2026-12-26",
		entrypoint,
		observability: {
			enabled: true,
			logs: { enabled: true },
			traces: { enabled: true, headSamplingRate: 0.05 },
			issues: { enabled: true },
		},
	},
});
```

### `tsconfig.json`

```json
{
	"compilerOptions": {
		"target": "es2024",
		"lib": ["es2024"],
		"module": "preserve",
		"moduleResolution": "bundler",
		"types": ["@cloudflare/vitest-plugin/types", "node"],
		"strict": true,
		"noEmit": true,
		"allowImportingTsExtensions": true,
		"isolatedModules": true,
		"verbatimModuleSyntax": true,
		"skipLibCheck": true
	},
	"include": ["src", "test", "cloudflare.config.ts", ".cloudflare/types"]
}
```

### `vitest.config.ts`

```ts
import { cloudflareTest } from "@cloudflare/vitest-plugin";
import { defineConfig } from "vite-plus";

export default defineConfig({
	plugins: [cloudflareTest({ config: true })],
	test: {
		// The first test can wait a few seconds for the local Workers runtime to start.
		testTimeout: 20_000,
	},
});
```

### `vite.config.ts`

```ts
import workersLint from "@cloudflare/oxlint-config/vite-plus";
import { cloudflare } from "@cloudflare/vite-plugin";
import { defineConfig } from "vite-plus";

export default defineConfig({
	plugins: [cloudflare()],
	fmt: { useTabs: true },
	lint: {
		extends: [workersLint],
		env: workersLint.env,
		ignorePatterns: workersLint.ignorePatterns,
		options: { typeAware: true, typeCheck: true },
		overrides: [
			{
				// `import * as entrypoint` lets defineConfig infer the Worker's types.
				// cf only reads the entrypoint's path and doesn't load the module.
				files: ["cloudflare.config.ts"],
				rules: { "import/no-namespace": "off" },
			},
			{
				// Workers Logs captures console output from the Worker.
				files: ["src/**"],
				rules: {
					"no-console": ["error", { allow: ["log", "warn", "error"] }],
				},
			},
		],
	},
});
```

### `.gitignore`

```text
node_modules/
dist/
.cloudflare/
.wrangler/
.dev.vars*
!.dev.vars.example
.env*
!.env.example
*.log
.DS_Store
```

---

## Step 3 — Write the server (`src/index.ts`)

```ts
import { McpServer } from "@modelcontextprotocol/server";
import { createMcpHandler } from "agents/mcp/server";
import { z } from "zod";

const SERVER_NAME = "learn-mcp-step-01";
const SERVER_VERSION = "1.0.0";

/**
 * Build a fresh MCP server for a single request.
 *
 * This factory runs once per request, so no tool input, result, or other
 * request data is ever kept in module scope or shared between callers.
 */
function createServer(): McpServer {
	const server = new McpServer(
		{ name: SERVER_NAME, version: SERVER_VERSION },
		{
			instructions:
				"A minimal demo MCP server with two tools: greet returns a friendly greeting for a person's name, and get_time returns the current date and time, optionally in an IANA timezone.",
			// The tool list is fixed at build time, so clients never need to watch for changes.
			capabilities: { tools: { listChanged: false } },
		},
	);

	server.registerTool(
		"greet",
		{
			title: "Greet someone",
			description:
				"Return a friendly greeting for a person. Use when the user asks for a greeting, hello, or welcome message for a specific name.",
			inputSchema: z.object({
				name: z.string().min(1).describe("The name of the person to greet, for example 'Ali'."),
			}),
			annotations: { readOnlyHint: true, openWorldHint: false },
		},
		async ({ name }) => ({
			content: [{ type: "text", text: `Hello, ${name}! Nice to meet you.` }],
		}),
	);

	server.registerTool(
		"get_time",
		{
			title: "Get the current time",
			description:
				"Return the current date and time. Optionally pass an IANA timezone such as 'Asia/Karachi' or 'America/New_York'; without one it uses UTC. Use when the user asks what time or date it is.",
			inputSchema: z.object({
				timezone: z
					.string()
					.min(1)
					.optional()
					.describe("IANA timezone name, for example 'Asia/Karachi'. Omit it to use UTC."),
			}),
			annotations: { readOnlyHint: true, openWorldHint: false },
		},
		async ({ timezone }) => {
			const timeZone = timezone ?? "UTC";
			try {
				const now = new Date();
				const formatted = new Intl.DateTimeFormat("en-GB", {
					timeZone,
					dateStyle: "full",
					timeStyle: "long",
				}).format(now);
				return {
					content: [
						{
							type: "text",
							text: `${formatted} (timezone: ${timeZone}; UTC: ${now.toISOString()})`,
						},
					],
				};
			} catch {
				return {
					content: [
						{
							type: "text",
							text: `Unknown timezone "${timeZone}". Use an IANA timezone name such as "Asia/Karachi" or "America/New_York", or omit it for UTC.`,
						},
					],
					isError: true,
				};
			}
		},
	);

	return server;
}

// Create the handler once when the Worker starts. It holds no request data;
// for every request it calls createServer() to build a fresh McpServer.
const handler = createMcpHandler(createServer);

export default {
	fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
		return handler(request, env, ctx);
	},
} satisfies ExportedHandler<Env>;
```

### Why the code is written this way

| Decision | Reason |
|---|---|
| `createMcpHandler(createServer)` | The current Cloudflare stateless MCP handler (not the old `McpAgent`) |
| `createServer()` factory | A fresh `McpServer` per request → no shared state between callers |
| `z.object({ ... })` | One Zod schema gives TypeScript types + runtime validation + JSON Schema |
| Clear tool `description` | Tool names/descriptions/schemas **are prompts** — they help the model pick the right tool |
| `readOnlyHint: true`, `openWorldHint: false` | The tools only compute/read and never change anything |
| `isError: true` on bad timezone | A clear, recoverable tool error instead of a crash |
| `listChanged: false` | The tool list never changes at runtime |

---

## Step 4 — Write the tests (`test/mcp.test.ts`)

Four tests: tool list, `greet`, `get_time` (Karachi/UTC/bad timezone), and **20 concurrent `greet` calls** proving callers stay isolated.

```ts
import { exports } from "cloudflare:workers";
import { describe, expect, it } from "vite-plus/test";
import { z } from "zod";

const MCP_URL = "https://example.com/mcp";
const PROTOCOL_VERSION = "2026-07-28";
const CLIENT_META = {
	"io.modelcontextprotocol/protocolVersion": PROTOCOL_VERSION,
	"io.modelcontextprotocol/clientCapabilities": {},
	"io.modelcontextprotocol/clientInfo": {
		name: "step-01-vitest",
		version: "1.0.0",
	},
};

const JsonRpcResponseSchema = z.object({
	jsonrpc: z.literal("2.0"),
	id: z.union([z.number(), z.string()]),
	result: z
		.object({
			content: z.array(z.object({ type: z.string(), text: z.string().optional() })).optional(),
			isError: z.boolean().optional(),
			tools: z.array(z.object({ name: z.string(), description: z.string().optional() })).optional(),
		})
		.optional(),
	error: z.object({ code: z.number(), message: z.string() }).optional(),
});
type JsonRpcResponse = z.infer<typeof JsonRpcResponseSchema>;

const ToolArgumentsSchema = z.object({
	name: z.string().optional(),
	timezone: z.string().optional(),
});
type ToolArguments = z.infer<typeof ToolArgumentsSchema>;

type McpRequestParams = {
	name?: string;
	arguments?: ToolArguments;
};

/** Send one stateless MCP request (2026-07-28 revision: no initialize handshake). */
async function postMcp(method: string, params: McpRequestParams, id: number): Promise<Response> {
	const headers = new Headers({
		"Content-Type": "application/json",
		Accept: "application/json, text/event-stream",
		"MCP-Protocol-Version": PROTOCOL_VERSION,
		"Mcp-Method": method,
	});
	if (method === "tools/call" && typeof params.name === "string") {
		headers.set("Mcp-Name", params.name);
	}

	return exports.default.fetch(MCP_URL, {
		method: "POST",
		headers,
		body: JSON.stringify({
			jsonrpc: "2.0",
			id,
			method,
			params: { ...params, _meta: CLIENT_META },
		}),
	});
}

/** Read a JSON-RPC response that may arrive as JSON or as a server-sent event. */
async function readRpc(response: Response): Promise<JsonRpcResponse> {
	const text = await response.text();
	const contentType = response.headers.get("content-type") ?? "";
	let payload = text;
	if (contentType.includes("text/event-stream")) {
		const events = text.split(/\r?\n/).filter((line) => line.startsWith("data:"));
		const last = events.at(-1);
		if (last === undefined) {
			throw new Error(`No data event in SSE response: ${text}`);
		}
		payload = last.slice(5).trim();
	}
	const parsed: unknown = JSON.parse(payload);
	return JsonRpcResponseSchema.parse(parsed);
}

async function callTool(name: string, args: ToolArguments, id: number): Promise<JsonRpcResponse> {
	const response = await postMcp("tools/call", { name, arguments: args }, id);
	expect(response.status).toBe(200);
	return readRpc(response);
}

function textOf(rpc: JsonRpcResponse): string {
	return (rpc.result?.content ?? []).map((item) => item.text ?? "").join("");
}

describe("learn-mcp-step-01 MCP server", () => {
	it("lists the greet and get_time tools", async () => {
		const response = await postMcp("tools/list", {}, 1);
		expect(response.status).toBe(200);

		const rpc = await readRpc(response);
		expect(rpc.error).toBeUndefined();
		const tools = rpc.result?.tools ?? [];
		expect(tools.map((tool) => tool.name).sort()).toEqual(["get_time", "greet"]);
		for (const tool of tools) {
			expect(tool.description?.length ?? 0).toBeGreaterThan(20);
		}
	});

	it("greets the name it is given", async () => {
		const rpc = await callTool("greet", { name: "Ajwa" }, 2);
		expect(rpc.error).toBeUndefined();
		expect(rpc.result?.isError).toBeFalsy();
		expect(textOf(rpc)).toBe("Hello, Ajwa! Nice to meet you.");
	});

	it("returns the time in a requested IANA timezone and rejects unknown ones", async () => {
		const karachi = await callTool("get_time", { timezone: "Asia/Karachi" }, 3);
		expect(karachi.result?.isError).toBeFalsy();
		expect(textOf(karachi)).toContain("timezone: Asia/Karachi");

		const utc = await callTool("get_time", {}, 4);
		expect(utc.result?.isError).toBeFalsy();
		expect(textOf(utc)).toContain("timezone: UTC");

		const bogus = await callTool("get_time", { timezone: "Mars/Olympus_Mons" }, 5);
		expect(bogus.result?.isError).toBe(true);
		expect(textOf(bogus)).toContain("Unknown timezone");
	});

	it("keeps 20 concurrent greet calls separate (stateless per-request server)", async () => {
		const names = Array.from({ length: 20 }, (_, index) => `User-${index + 1}`);

		const responses = await Promise.all(
			names.map((name, index) =>
				postMcp("tools/call", { name: "greet", arguments: { name } }, index + 1),
			),
		);
		expect(responses.every((response) => response.status === 200)).toBe(true);

		const rpcs = await Promise.all(responses.map(readRpc));
		const expectedTexts = new Set(names.map((name) => `Hello, ${name}! Nice to meet you.`));
		const receivedTexts = new Set<string>();

		rpcs.forEach((rpc, index) => {
			expect(rpc.error).toBeUndefined();
			expect(rpc.result?.isError).toBeFalsy();
			const text = textOf(rpc);
			// Each response must carry its own caller's name and exact greeting.
			expect(text).toBe(`Hello, ${names[index]}! Nice to meet you.`);
			receivedTexts.add(text);
		});

		// All 20 responses are distinct: no caller received another caller's data.
		expect(receivedTexts.size).toBe(names.length);
		expect(receivedTexts).toEqual(expectedTexts);
	});
});
```

---

## Step 5 — Test locally

Run inside `step-01-hello-world/`:

```bash
npm run typecheck      # cf workers types && tsc
npm test               # Vitest → 4 tests passed
npm run check          # types + lint + format check
npm run dev            # local server → http://localhost:5173/mcp  (Ctrl+C to stop)
```

**Manual check with MCP Inspector** (in a second terminal):

```bash
npx @modelcontextprotocol/inspector --cli http://localhost:5173/mcp --protocol-era modern --method tools/list
npx @modelcontextprotocol/inspector --cli http://localhost:5173/mcp --protocol-era modern --method tools/call --tool-name greet --tool-arg name=Ali
npx @modelcontextprotocol/inspector --cli http://localhost:5173/mcp --protocol-era modern --method tools/call --tool-name get_time --tool-arg timezone=Asia/Karachi
```

---

## Step 6 — Deploy to Cloudflare Workers

```bash
npx cf auth login                     # opens browser → log in → approve
npx cf deploy                         # deploys Worker "learn-mcp-step-01"
```

- **First time on a Cloudflare account:** open the Cloudflare Dashboard → **Workers & Pages** → set your `workers.dev` subdomain (e.g. `<your-subdomain>`).
- Want a quick 60-minute demo URL first? `npx cf deploy --temporary-account` gives a temporary URL you can claim into your own account.
- **Your live MCP endpoint is the printed URL + `/mcp`:**

```text
https://learn-mcp-step-01.<your-subdomain>.workers.dev/mcp
```

---

## Step 7 — Verify the live server

```bash
URL="https://learn-mcp-step-01.<your-subdomain>.workers.dev/mcp"

npx --yes @modelcontextprotocol/inspector@2.21.0 --cli $URL --protocol-era modern --method tools/list
npx --yes @modelcontextprotocol/inspector@2.21.0 --cli $URL --protocol-era modern --method tools/call --tool-name greet --tool-arg name=Ayesha
npx --yes @modelcontextprotocol/inspector@2.21.0 --cli $URL --protocol-era modern --method tools/call --tool-name get_time --tool-arg timezone=Asia/Karachi
npx --yes @modelcontextprotocol/inspector@2.21.0 --cli $URL --protocol-era modern --method tools/call --tool-name get_time --tool-arg timezone=Mars/Olympus_Mons
```

**Expected:**
- `tools/list` → `greet`, `get_time`
- `greet("Ayesha")` → `Hello, Ayesha! Nice to meet you.`
- `get_time("Asia/Karachi")` → correct PKT date/time
- `get_time("Mars/Olympus_Mons")` → `isError: true` with `Unknown timezone ...` (expected)

### "Errors" that are actually normal

| Request | Response | Meaning |
|---|---|---|
| `GET /mcp` | `405 application/json` | Endpoint expects POST |
| `GET /` | `404` | No website at root — only `/mcp` matters |
| `GET /.well-known/oauth-*` | `404` | Step 01 has **no auth/OAuth** — correct |
| `POST /mcp` with valid MCP headers | `200` + tools JSON | ✅ Healthy |

---

## Step 8 — Connect it to Claude, ChatGPT and OpenCode

> **Golden rule:** use the deployed `/mcp` URL. Never the GitHub URL.

### OpenCode (fastest test host)

```bash
opencode mcp add learnmcp --global --url https://learn-mcp-step-01.<your-subdomain>.workers.dev/mcp
opencode mcp list
```
Ask it to call `greet` and `get_time`.

### Claude (claude.ai or Claude Desktop)

1. **Settings → Connectors**.
   - Claude **Free** allows only **1 custom connector** — remove an old connector if the slot is full.
2. **Add custom connector**:
   - Name: `learn-mcp-step-01`
   - URL: `https://learn-mcp-step-01.<your-subdomain>.workers.dev/mcp`
   - No authentication.
3. Open a **new chat**, make sure the connector is enabled, and ask:
   ```text
   Use the greet tool to say hello to Ayesha.
   ```
4. You should see the tool call + result. Screenshot (crop private info) → save as **`claude.png`** in the step folder.

### ChatGPT (Custom MCP server via Plugins)

1. Open `https://chatgpt.com/plugins` → create a plugin / custom connector.
2. Fill in:
   - **Connection:** Server URL
   - **Server URL:** `https://learn-mcp-step-01.<your-subdomain>.workers.dev/mcp`
   - **Authentication:** **`No authentication`** ⚠️ (NOT OAuth)
3. Click **Create as a plugin**.
4. Open a **brand-new chat** → open the tools/plugins menu → **turn ON** `learn-mcp-step-01`.
5. Ask:
   ```text
   Use the greet tool to say hello to Ayesha. Also show me the current time in Asia/Karachi.
   ```
6. You should see the **Greet** and **Get Time** tool calls with results. Screenshot (crop private info) → save as **`chatgpt.png`** in the step folder.

**Two real ChatGPT traps:**

| Symptom | Cause | Fix |
|---|---|---|
| *"Couldn't discover OAuth settings. Check the server URL or enter settings manually"* | Authentication dropdown is set to **OAuth**; this server has no OAuth metadata | Change Authentication to **No authentication / None**. Don't click "enter settings manually". URL is fine. |
| *"I don't have a greet tool available here, but I can greet her myself…"* | Plugin is **not enabled in that chat** (or it's an old chat) | Refresh `chatgpt.com/plugins`, check the plugin is saved, open a **new chat**, enable the plugin in the tools menu, ask again. |

---

## Step 9 — Screenshots and `NOTES.md`

### Screenshots
- `claude.png` — shows the `greet` tool actually working in Claude.
- `chatgpt.png` — shows the same in ChatGPT.
- Crop out emails, other chats, keys — **your fork is public**.
- Commit them **before** you tag the step.

### `NOTES.md`
- **First line** = your live `/mcp` URL.
- Written in **your own words**: what you built, choices you made, how to run it.
- Ends with **your own 3-line reflection** (graders check it is yours).

````markdown
Live server: https://learn-mcp-step-01.<your-subdomain>.workers.dev/mcp

# Step 01 notes: Hello World

Route: Semester edition
Hours: in class ___ · at home ___ · total ___

## What I built and how to run it

I built a small remote MCP server that runs on Cloudflare Workers. It speaks Streamable HTTP at `/mcp` and has no login. It gives the model two tools: `greet` takes a name and returns a friendly greeting, and `get_time` returns the current date and time, in UTC by default or in any IANA timezone I pass (for example `Asia/Karachi`).

The server is stateless: a `createMcpHandler(createServer)` handler is created once, and for every request it calls `createServer()` to build a fresh `McpServer` with the tools registered. A Vitest test sends 20 concurrent `tools/call` requests to `greet` with different names and checks that every response carries its own caller's name.

Commands (run inside `step-01-hello-world/`):
```bash
npm install
npm run dev          # local: http://localhost:5173/mcp
npm run typecheck
npm test             # 4 tests
npm run check
npx cf auth login
npx cf deploy
```

## My decisions

- I used MCP SDK v2 (`@modelcontextprotocol/server`) with `createMcpHandler` from `agents/mcp/server`, not the old SDK v1 or `McpAgent`.
- I put the `McpServer` inside a `createServer()` factory so each request gets its own server (20-concurrent-callers test passes).
- `get_time` uses UTC by default and returns `isError: true` for an unknown timezone instead of crashing.
- Both tools declare `readOnlyHint: true` and `openWorldHint: false`.
- I set the Worker compatibility date to today (UTC) and kept the bootcamp `README.md` unchanged.

## Practice

Practice: not done yet (optional, not graded)

## Reflection

- What I learned: ...
- What was hard, and how I got past it: ...
- What I will learn next on my own: ...
````

---

## Step 10 — Commit, tag and push

```bash
cd learn-mcp

git config user.name "Your Name"
git config user.email "<your-github-id>+<your-username>@users.noreply.github.com"

git status --short
git add step-01-hello-world
git diff --cached --name-only          # make sure README.md and node_modules are NOT staged
git commit -m "step-01: add hello world MCP server"
git tag step-01-done
git push origin main
git push origin step-01-done
```

**GitHub Desktop alternative:** review changes → commit → **History** tab → right-click the commit → **Create Tag…** → `step-01-done` → **Push origin**.

**Verify the push:**
```bash
git ls-remote origin refs/heads/main refs/tags/step-01-done
```
Both should show the same commit SHA. Then check on GitHub:
`https://github.com/<your-username>/learn-mcp/tree/step-01-done/step-01-hello-world`

> 💡 **Note about contributions:** commits made inside a **fork** do not count toward your GitHub contribution graph (GitHub counts commits on your own repos' default branches, or PRs merged into the parent). The bootcamp grades your **fork + tag**, so this doesn't affect your grade. Never open a PR to the bootcamp repo.

---

## Step 11 — Submit

- **Form:** `https://forms.gle/u1m8F7UjDJxk3J9M6`
- **Page 1:** name, WhatsApp number (with country code), where you study.
- **Next page:**
  - Fork URL: `https://github.com/<your-username>/learn-mcp`
  - Last step completed: `1`
  - Live MCP server URL: `https://learn-mcp-step-01.<your-subdomain>.workers.dev/mcp`
  - Defence video: leave blank (only needed for milestone steps 4, 8, 10, 15, 18, 21)
- Success screen: **"Your response has been recorded"**. Keep the **Edit your response** link.
- **Class learners (semester edition):** update your response after milestones — after classes **3, 7, 8, 10, 12, 14, 15** — with your last step, that step's live URL and latest defence link. Each step still needs its own `step-NN-done` tag.

---

## Troubleshooting quick table

| Problem | Fix |
|---|---|
| ChatGPT OAuth discovery error | Authentication → **No authentication** |
| ChatGPT says it has no `greet` tool | New chat → enable plugin in tools menu |
| Claude can't add connector | Free plan slot used → remove old connector |
| Connector says server not found | Use the live `/mcp` URL, not GitHub |
| `GET /mcp` 405 or `/.well-known` 404 | Normal for a no-auth server |
| `git push` stuck on account picker | Pick your account, or push in GitHub Desktop |
| Shallow clone / fork behind upstream | `git fetch origin --unshallow` then sync with `upstream` |
| Commit not on contribution graph | Fork commits don't count; build in your own repos too |
| `typecheck` fails on `Env` type | Run `npm run typecheck` (it runs `cf workers types` first) |

---

## Final checklist

- [ ] Fork has `step-01-hello-world/` with `src/index.ts`, `test/mcp.test.ts`, configs, `NOTES.md`
- [ ] `npm test` → 4 passed; `npm run typecheck` clean
- [ ] Worker deployed; live `POST /mcp` returns tools
- [ ] `claude.png` and `chatgpt.png` show the tools working
- [ ] `NOTES.md` starts with live `/mcp` URL and ends with your own 3-line reflection
- [ ] Commit pushed to your fork + tag `step-01-done` pushed
- [ ] Bootcamp `README.md` untouched; no secrets / `node_modules` / `.cloudflare` committed
- [ ] Submission form recorded

---

## References

- Bootcamp repo: https://github.com/panaversity/learn-mcp
- MCP spec (2026-07-28): https://modelcontextprotocol.io/docs/2026-07-28/getting-started/intro
- MCP changelog: https://modelcontextprotocol.io/specification/2026-07-28/changelog
- Cloudflare MCP docs: https://developers.cloudflare.com/agents/model-context-protocol/
- Submission guide: https://github.com/panaversity/learn-mcp/blob/main/SUBMITTING.md
- My live demo: https://learn-mcp-step-01.musman4it.workers.dev/mcp
- My Step 01 code: https://github.com/musman4it/learn-mcp/tree/step-01-done/step-01-hello-world

---

*If this guide helped you build your first MCP server, ⭐ the bootcamp repo and say salaam on GitHub — happy building!*
