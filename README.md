# Rixl Skills

An [Agent Skill](https://www.anthropic.com/engineering/equipping-agents-for-the-real-world-with-agent-skills)
and plugin for reading Rixl media, analytics, billing and content data through the Rixl MCP server.

Read-only. Only GET operations are exposed, so nothing can create, change or delete.

## API key

Every client needs a Rixl API key. Create one in the dashboard under **Project > API Keys** and
attach the `mcp-readonly` policy. The server sends it as the `X-API-Key` header.

## Installing

### Claude Code

```
/plugin marketplace add rixlhq/skills
/plugin install rixl@rixl
```

You are asked for the API key during install.

### Codex

```sh
codex plugin marketplace add rixlhq/skills
codex plugin add rixl@rixl
```

Codex reads the key from the `RIXL_API_KEY` environment variable. Export it in the shell that
starts Codex, for example in `~/.zshrc`:

```sh
export RIXL_API_KEY=...
```

Then start a new Codex session.

### Cursor

Team admins can import `https://github.com/rixlhq/skills` under **Dashboard > Plugins & MCPs > New
marketplace > Import from a repository**. To install it for yourself only, clone it into the local
plugins folder and reload the window:

```sh
git clone https://github.com/rixlhq/skills ~/.cursor/plugins/local/rixl
```

Set the `RIXL_API_KEY` variable under **Plugins > Configure**.

### npx skills

```sh
npx skills add https://github.com/rixlhq/skills
```

This installs the skill only. Add the MCP server to your agent yourself. Use the
Streamable HTTP endpoint `https://api.rixl.com/mcp` with an `X-API-Key` header.

## Try it

- Show me my top videos by engagement this month
- What is my current storage and bandwidth usage against my plan?
- List the feeds in my project and the most recent posts in each
- Which members have access to billing?
- Summarize my open support tickets

## Skills

| Skill | Useful for |
|-------|------------|
| rixl  | Videos, images, feeds, posts, playback and engagement metrics, dashboards, invoices, usage, members, access policies, support tickets |

## MCP server

| Server | Purpose |
|--------|---------|
| rixl   | Read-only access to the Rixl API through two tools, `search_endpoints` and `call` |

## Troubleshooting

| Symptom | Fix |
|---------|-----|
| Every call returns `Unauthorized` | The key is missing or wrong. In Codex, check that `RIXL_API_KEY` is exported in the shell that started it. In Cursor, check the plugin variable |
| Calls are refused for some data | The key lacks the `mcp-readonly` policy. Attach it in **Project > API Keys** |
| The `rixl` tools do not appear | Start a new session after installing or changing the key |

## Repository layout

Each client reads its own manifest and MCP config, because they substitute credentials differently.

| Client | Manifest | MCP config | Key comes from |
|--------|----------|------------|----------------|
| Claude Code | `.claude-plugin/plugin.json` | `.claude-plugin/mcp.json` | `userConfig`, asked at install |
| Codex | `.codex-plugin/plugin.json` | `.codex-plugin/mcp.json` | `RIXL_API_KEY` environment variable |
| Cursor | `.cursor-plugin/plugin.json` | `.cursor-plugin/mcp.json` | `RIXL_API_KEY` plugin variable |

Do not add a root `plugin.json`, `mcp.json` or `.mcp.json`. A root `plugin.json` makes Codex ignore
`.codex-plugin`. Claude Code loads a root `.mcp.json` as this repo's own config, without resolving
the plugin's variables.

## Local development

```
/plugin marketplace add /path/to/skills
/plugin install rixl@rixl
```

To point Claude Code at a local Rixl gateway, set the plugin's MCP endpoint option to its address,
for example `http://localhost:8080/mcp`. For Codex and Cursor, change `url` in that client's
`mcp.json`.

Keep the version in all three manifests in step, and add an entry to [CHANGELOG.md](CHANGELOG.md).
Before pushing, run the same checks as CI:

```sh
node scripts/validate.mjs
claude plugin validate .
```

## Privacy

Data is read with the permissions of the API key you supply. See the
[Rixl privacy policy](https://rixl.com/privacy).

## License

[Apache-2.0](LICENSE)
