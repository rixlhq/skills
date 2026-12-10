#!/usr/bin/env node
// Checks that the per-client manifests agree with each other and that every
// path, variable and skill they reference exists. No dependencies.
//
//   node scripts/validate.mjs

import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const errors = [];
const fail = (msg) => errors.push(msg);
const read = (p) => readFileSync(join(root, p), "utf8");
const exists = (p) => existsSync(join(root, p));

function json(p) {
  try {
    return JSON.parse(read(p));
  } catch (e) {
    fail(`${p}: invalid JSON (${e.message})`);
    return null;
  }
}

// Every tracked JSON file parses.
const tracked = execFileSync("git", ["ls-files", "*.json"], { cwd: root, encoding: "utf8" })
  .split("\n")
  .filter(Boolean);
for (const p of tracked) json(p);

// Root Agent Plugins files shadow .codex-plugin in Codex and cannot carry the API key.
for (const p of ["plugin.json", "mcp.json", ".mcp.json"]) {
  if (exists(p)) {
    fail(
      `${p}: remove it. A root plugin.json makes Codex ignore .codex-plugin, and a root .mcp.json ` +
        `is loaded unresolved as this repo's own MCP config. Each client has its own mcp.json.`,
    );
  }
}

const manifests = {
  claude: ".claude-plugin/plugin.json",
  codex: ".codex-plugin/plugin.json",
  cursor: ".cursor-plugin/plugin.json",
};
const m = Object.fromEntries(Object.entries(manifests).map(([k, p]) => [k, json(p)]));

if (Object.values(m).every(Boolean)) {
  for (const field of ["name", "version", "description", "keywords", "license", "homepage", "repository"]) {
    const values = new Set(Object.values(m).map((x) => JSON.stringify(x[field])));
    if (values.size !== 1) {
      fail(`"${field}" differs across manifests: ${Object.entries(m).map(([k, x]) => `${k}=${JSON.stringify(x[field])}`).join(", ")}`);
    }
  }

  for (const p of [".claude-plugin/marketplace.json", ".cursor-plugin/marketplace.json"]) {
    const entry = json(p)?.plugins?.find((x) => x.name === m.claude.name);
    if (!entry) fail(`${p}: no plugin entry named "${m.claude.name}"`);
    else if (entry.description !== m.claude.description) fail(`${p}: description differs from plugin.json`);
  }

  // The Codex marketplace installs this repository under the same plugin name.
  const codexEntry = json(".agents/plugins/marketplace.json")?.plugins?.find((x) => x.name === m.claude.name);
  if (!codexEntry) fail(`.agents/plugins/marketplace.json: no plugin entry named "${m.claude.name}"`);
  else if (codexEntry.source?.url !== `${m.claude.repository}.git`) {
    fail(`.agents/plugins/marketplace.json: source url ${codexEntry.source?.url} is not ${m.claude.repository}.git`);
  }

  // The released version has a changelog entry.
  const version = m.claude.version;
  if (!new RegExp(`^## ${version.replace(/\./g, "\\.")}( |$)`, "m").test(read("CHANGELOG.md"))) {
    fail(`CHANGELOG.md: no "## ${version}" entry for the manifest version`);
  }

  const claudeMarket = json(".claude-plugin/marketplace.json")?.description;
  const cursorMarket = json(".cursor-plugin/marketplace.json")?.metadata?.description;
  if (claudeMarket !== cursorMarket) fail("marketplace descriptions differ between .claude-plugin and .cursor-plugin");

  // Paths referenced by each manifest exist.
  const paths = {
    claude: [m.claude.mcpServers, m.claude.icon],
    codex: [m.codex.skills, m.codex.mcpServers, m.codex.interface?.logo, m.codex.interface?.composerIcon],
    cursor: [m.cursor.skills, m.cursor.mcpServers, m.cursor.logo],
  };
  for (const [client, list] of Object.entries(paths)) {
    for (const p of list) {
      if (typeof p !== "string") fail(`${manifests[client]}: missing a referenced path`);
      else if (!exists(p)) fail(`${manifests[client]}: ${p} does not exist`);
    }
  }

  // ${user_config.*} is substituted only by Claude Code.
  for (const client of ["codex", "cursor"]) {
    const p = m[client].mcpServers;
    if (typeof p === "string" && exists(p) && read(p).includes("${user_config.")) {
      fail(`${p}: \${user_config.*} is only substituted by Claude Code`);
    }
  }

  // Every ${VAR} in the Cursor MCP config is a declared plugin variable.
  const cursorMcp = m.cursor.mcpServers;
  if (typeof cursorMcp === "string" && exists(cursorMcp)) {
    const declared = new Set(Object.keys(m.cursor.variables?.properties ?? {}));
    for (const [, name] of read(cursorMcp).matchAll(/\$\{([A-Za-z_][A-Za-z0-9_]*)\}/g)) {
      if (!declared.has(name)) fail(`${cursorMcp}: \${${name}} is not declared under variables in ${manifests.cursor}`);
    }
  }
}

// Skills: frontmatter is valid and relative links resolve.
for (const dir of readdirSync(join(root, "skills"), { withFileTypes: true })) {
  if (!dir.isDirectory()) continue;
  const skill = `skills/${dir.name}/SKILL.md`;
  if (!exists(skill)) {
    fail(`skills/${dir.name}: no SKILL.md`);
    continue;
  }
  const fm = read(skill).match(/^---\n([\s\S]*?)\n---\n/);
  if (!fm) {
    fail(`${skill}: no YAML frontmatter`);
    continue;
  }
  const meta = Object.fromEntries(
    fm[1].split("\n").map((l) => l.match(/^([a-z_-]+):\s*(.*)$/)).filter(Boolean).map((x) => [x[1], x[2].trim()]),
  );
  if (meta.name !== dir.name) fail(`${skill}: name "${meta.name}" does not match directory "${dir.name}"`);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(meta.name ?? "") || meta.name.length > 64) fail(`${skill}: invalid name`);
  if (!meta.description) fail(`${skill}: missing description`);
  else if (meta.description.length > 1024) fail(`${skill}: description is ${meta.description.length} chars, max 1024`);
}

const markdown = execFileSync("git", ["ls-files", "skills/*.md", "*.md"], { cwd: root, encoding: "utf8" })
  .split("\n")
  .filter(Boolean);
for (const p of markdown) {
  for (const [, target] of read(p).matchAll(/\]\(([^)\s]+)\)/g)) {
    if (/^[a-z]+:/.test(target) || target.startsWith("#")) continue;
    if (!exists(join(dirname(p), target.split("#")[0]))) fail(`${p}: broken link ${target}`);
  }
}

if (errors.length) {
  console.error(errors.map((e) => `✘ ${e}`).join("\n"));
  process.exit(1);
}
console.log("✔ manifests, MCP configs and skills are consistent");
