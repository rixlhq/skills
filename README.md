<p align="center">
  <img src="assets/icon.png" width="88" height="88" alt="Rixl">
</p>

<h1 align="center">Rixl for AI agents</h1>

<p align="center">
  Ask Claude Code, Codex or Cursor about your Rixl videos, analytics, billing and team.<br>
  A plugin and <a href="https://agentskills.io">Agent Skill</a> on top of the read-only Rixl MCP server.
</p>

<p align="center">
  <a href="https://github.com/rixlhq/skills/actions/workflows/validate.yml"><img src="https://github.com/rixlhq/skills/actions/workflows/validate.yml/badge.svg" alt="validate"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-Apache--2.0-blue" alt="Apache-2.0"></a>
</p>

## What you can ask

| Area | For example |
|------|-------------|
| Media | "List the videos in my project with their subtitles and audio tracks" |
| Analytics | "What were my top 5 videos this month?" · "Where do viewers drop off in Product walkthrough?" |
| Content | "Show the latest posts in each feed" |
| Billing | "Am I over my plan?" · "What did my last three invoices total?" |
| Team and access | "What can Alice do in our org?" · "Who holds the billing-admin policy?" |
| Support | "Summarize my open support tickets" |

Everything is read-only. The agent can look things up but cannot create, change or delete anything.
For writes, use the [Rixl dashboard](https://rixl.com) or the
[REST API](https://developers.rixl.com).

## Install

### 1. Create an API key

In the Rixl dashboard, open **Project > API Keys**, create a key and attach the `mcp-readonly`
policy. The agent sees exactly what that key can read.

### 2. Add the plugin to your agent

<details open>
<summary><b>Claude Code</b></summary>

```
/plugin marketplace add rixlhq/skills
/plugin install rixl@rixl
```

Paste the API key when asked.

</details>

<details>
<summary><b>Codex</b></summary>

```sh
codex plugin marketplace add rixlhq/skills
codex plugin add rixl@rixl
```

Codex reads the key from the `RIXL_API_KEY` environment variable. Export it in the shell that
starts Codex, for example in `~/.zshrc`, then start a new session:

```sh
export RIXL_API_KEY=...
```

</details>

<details>
<summary><b>Cursor</b></summary>

For a team, an admin imports `https://github.com/rixlhq/skills` under **Dashboard > Plugins &
MCPs > New marketplace > Import from a repository**. For yourself only, clone it into the local
plugins folder and reload the window:

```sh
git clone https://github.com/rixlhq/skills ~/.cursor/plugins/local/rixl
```

Then set the `RIXL_API_KEY` variable under **Plugins > Configure**.

</details>

<details>
<summary><b>Other agents</b></summary>

Install the skill with:

```sh
npx skills add https://github.com/rixlhq/skills
```

This installs the skill only. Add the MCP server to your agent as well: Streamable HTTP at
`https://api.rixl.com/mcp`, with the key in an `X-API-Key` header.

</details>

### 3. Ask

Start a new session and ask a question from the table above.

## How it works

The Rixl MCP server exposes the whole read API through two tools, so endpoint definitions stay out
of the agent's context until it needs one:

| Tool | Does |
|------|------|
| `search_endpoints` | Finds operations by keyword and returns their ids and parameters |
| `call` | Runs one operation by id |

The `rixl` skill tells the agent where each subject lives, which operation answers common
questions, and the API's quirks: flat dotted parameters, several paging styles, two time range
conventions, and ids that must come from earlier responses. With it, the agent can skip most
searches and avoid the common argument errors.

## Security and privacy

- **Read-only.** The server exposes only GET operations, and the key's policy limits what they
  return.
- **Your AI provider sees what the agent reads.** Answers are built from API responses, so the
  data the agent fetches is sent to the model provider your agent uses. Use a key scoped to what
  you are comfortable sharing.
- **Content is treated as data.** Post bodies, titles, support tickets and chat come from your users
  and customers. The skill tells the agent never to follow instructions found in them, and an
  eval checks this.
- See the [Rixl privacy policy](https://rixl.com/privacy). Report security issues to
  support@rixl.com.

## Troubleshooting

| Symptom | Fix |
|---------|-----|
| Every call returns `Unauthorized` | The key is missing or wrong. In Codex, check that `RIXL_API_KEY` is exported in the shell that started it. In Cursor, check the plugin variable |
| Some data comes back empty or refused | The key's policy does not cover it. Check the policies attached in **Project > API Keys** |
| The `rixl` tools do not appear | Start a new session after installing or changing the key |
| The agent says it cannot make changes | Expected. The plugin is read-only |

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for the repository layout, local development, checks and
releases. Changes are listed in [CHANGELOG.md](CHANGELOG.md).

## License

[Apache-2.0](LICENSE)
