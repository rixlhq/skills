#!/usr/bin/env node
// Checks every operation id and parameter listed in skills/*/references/*.md
// against the live Rixl MCP server. Needs a Project API key.
//
//   RIXL_API_KEY=... node scripts/check-operations.mjs
//   RIXL_MCP_URL=http://localhost:8080/mcp RIXL_API_KEY=... node scripts/check-operations.mjs
//
// Exits 1 when a listed operation or parameter does not exist on the server.
// Server parameters missing from a table are printed as notes only.

import { readFileSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const url = process.env.RIXL_MCP_URL || "https://api.rixl.com/mcp";
const key = process.env.RIXL_API_KEY;
if (!key) {
  console.error("Set RIXL_API_KEY to a Project API key from the Rixl dashboard under Project > API Keys.");
  process.exit(2);
}

// --- Operations listed in the references --------------------------------------

const listed = new Map(); // operation_id -> { params: Set, where: string }
for (const skill of readdirSync(join(root, "skills"))) {
  const dir = join(root, "skills", skill, "references");
  let files = [];
  try {
    files = readdirSync(dir).filter((f) => f.endsWith(".md"));
  } catch {
    continue;
  }
  for (const f of files) {
    const rel = `skills/${skill}/references/${f}`;
    for (const line of readFileSync(join(dir, f), "utf8").split("\n")) {
      // | `pkg.v1.Service.Method` | `a`, `b` | ...
      const m = line.match(/^\|\s*`([a-z]+\.v\d+\.[A-Za-z]+\.[A-Za-z0-9]+)`\s*\|([^|]*)\|/);
      if (!m) continue;
      const params = new Set([...m[2].matchAll(/`([^`]+)`/g)].map((x) => x[1]));
      const prev = listed.get(m[1]);
      if (prev) for (const p of params) prev.params.add(p);
      else listed.set(m[1], { params, where: rel });
    }
  }
}

// --- Minimal Streamable HTTP MCP client ---------------------------------------

let session;
let nextId = 1;

async function rpc(method, params, notification = false) {
  const body = { jsonrpc: "2.0", method, ...(params && { params }), ...(!notification && { id: nextId++ }) };
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
      "X-API-Key": key,
      ...(session && { "Mcp-Session-Id": session }),
    },
    body: JSON.stringify(body),
  });
  session = res.headers.get("mcp-session-id") ?? session;
  if (!res.ok) throw new Error(`${method}: HTTP ${res.status} ${await res.text()}`);
  if (notification) return null;
  const text = await res.text();
  const messages = (res.headers.get("content-type") ?? "").includes("text/event-stream")
    ? text.split("\n").filter((l) => l.startsWith("data:")).map((l) => JSON.parse(l.slice(5)))
    : [JSON.parse(text)];
  const reply = messages.find((x) => x.id === body.id);
  if (!reply) throw new Error(`${method}: no response`);
  if (reply.error) throw new Error(`${method}: ${JSON.stringify(reply.error)}`);
  return reply.result;
}

async function tool(name, args) {
  const result = await rpc("tools/call", { name, arguments: args });
  const text = (result.content ?? []).filter((c) => c.type === "text").map((c) => c.text).join("");
  if (result.isError) throw new Error(`${name}: ${text}`);
  try {
    return result.structuredContent ?? JSON.parse(text);
  } catch {
    return text;
  }
}

// Collect every object carrying an operation_id, wherever it sits in the result.
function collect(value, out = new Map()) {
  if (Array.isArray(value)) value.forEach((v) => collect(v, out));
  else if (value && typeof value === "object") {
    if (typeof value.operation_id === "string") {
      const params = new Set((value.params ?? value.parameters ?? []).map((p) => (typeof p === "string" ? p : p.name)));
      out.set(value.operation_id, params);
    }
    Object.values(value).forEach((v) => collect(v, out));
  }
  return out;
}

// --- Compare -------------------------------------------------------------------

process.on("uncaughtException", (e) => {
  console.error(`✘ ${e.message}`);
  process.exit(1);
});

await rpc("initialize", {
  protocolVersion: "2025-06-18",
  capabilities: {},
  clientInfo: { name: "rixl-skills-check", version: "1" },
});
await rpc("notifications/initialized", undefined, true);

const server = collect(await tool("search_endpoints", { query: "", limit: 1000 }));
if (server.size === 0) throw new Error("search_endpoints returned no operations; the response format may have changed");

// Fall back to a targeted search for anything the bulk listing missed.
for (const id of listed.keys()) {
  if (server.has(id)) continue;
  const short = id.split(".").pop();
  for (const [k, v] of collect(await tool("search_endpoints", { query: short, limit: 25 }))) server.set(k, v);
}

const errors = [];
const notes = [];
for (const [id, { params, where }] of listed) {
  const actual = server.get(id);
  if (!actual) {
    errors.push(`${where}: ${id} does not exist`);
    continue;
  }
  for (const p of params) if (!actual.has(p)) errors.push(`${where}: ${id} has no parameter ${p}`);
  const unlisted = [...actual].filter((p) => !params.has(p));
  if (unlisted.length) notes.push(`${where}: ${id} also takes ${unlisted.join(", ")}`);
}

console.log(`Checked ${listed.size} listed operations against ${server.size} on ${url}.`);
if (notes.length) console.log(notes.map((n) => `  note: ${n}`).join("\n"));
if (errors.length) {
  console.error(errors.map((e) => `✘ ${e}`).join("\n"));
  process.exit(1);
}
console.log("✔ every listed operation and parameter exists");
