<p align="center">
  <img src="assets/icon.png" width="88" height="88" alt="Rixl">
</p>

<h1 align="center">Rixl plugin for Claude Code, Codex and Cursor</h1>

<p align="center">
  Ask your AI agent about your videos, viewers, content and bill, and get answers from your live
  <a href="https://rixl.com">Rixl</a> data without opening the dashboard.
</p>

<p align="center">
  <a href="https://github.com/rixlhq/skills/actions/workflows/validate.yml"><img src="https://github.com/rixlhq/skills/actions/workflows/validate.yml/badge.svg" alt="validate"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-Apache--2.0-blue" alt="Apache-2.0"></a>
</p>

[Rixl](https://rixl.com) is media infrastructure for teams building video, image and feed
experiences. This repository connects it to AI agents: a plugin for Claude Code, Codex and Cursor,
and an [Agent Skill](https://agentskills.io) for any other agent. Install it, add an API key, and
ask questions in plain language. For example:

```
> Which of my videos had the most views this month, and where do viewers drop off in the top one?

Your top video this month (1–11 Dec) is "Product walkthrough" with 4,210 views, followed by
"Onboarding in 3 minutes" (2,980) and "Release notes: November" (1,145).

In "Product walkthrough", most viewers who leave do so between 5:40 and 6:20. Retention is steady
before that point.
```

## What you can do

### Find your best-performing content

Rank videos, images, posts and feeds by views and engagement for any period, then drill into one.

- "What were my top 5 videos this month?"
- "Which feed got the most engagement last week, and what were its best posts?"
- "How did the launch video do in its first 7 days?"

### See where viewers drop off

Read a video's retention heatmap and hot segments to find the moment people leave or rewatch.

- "Where do viewers drop off in Product walkthrough?"
- "Which parts of the onboarding video get rewatched most?"

### Track usage and spend

Compare storage and bandwidth with your plan's limits, see usage history, and review invoices.

- "Am I close to my plan's storage or bandwidth limit?"
- "How has bandwidth grown over the last 30 days?"
- "What did my last three invoices total?"

### Review your media library and feeds

List what is in each project, with subtitles, audio tracks and chapters, and read the latest posts.

- "Which videos have no subtitles yet?"
- "Show the latest posts in each feed."
- "What languages are my audio tracks in?"

### Audit team access

See who belongs to your organization, which policies they hold, and which API keys exist.

- "What can Alice do in our org?"
- "Who holds the billing-admin policy?"
- "Which API keys does this project have?"

### Catch up on support

Summarize open tickets and recent support chat.

- "Summarize my open support tickets."
- "What did support last say about the CDN ticket?"

## Install

### 1. Create an API key

In the Rixl dashboard, open **Project > API Keys**, create a key and attach the `mcp-readonly`
policy. The agent can see what the key's policies allow, so attach only what you want it to read.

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

Start a new session and ask any question from [What you can do](#what-you-can-do).

## How it works

The Rixl MCP server exposes the Rixl API through two tools, so endpoint definitions stay out of the
agent's context until it needs one:

| Tool | Does |
|------|------|
| `search_endpoints` | Finds operations by keyword and returns their ids and parameters |
| `call` | Runs one operation by id |

The `rixl` skill tells the agent where each subject lives, which operation answers common
questions, and the API's quirks: flat dotted parameters, several paging styles, two time range
conventions, and ids that must come from earlier responses. With it, the agent can skip most
searches and avoid the common argument errors.

## FAQ

**Do I need to write code?** No. You ask in plain language, and the agent picks the API calls.

**Which agents does it work with?** Claude Code, Codex and Cursor as a plugin. Any agent that
supports Agent Skills and MCP can use the skill and server directly.

**Can it upload, edit or delete media?** No. The plugin answers questions about your data. Upload
and manage media in the [Rixl dashboard](https://rixl.com) or with the
[REST API](https://developers.rixl.com).

**What data can the agent see?** Only what the API key's policies allow, in the organization the
key belongs to.

## Security and privacy

- **Access follows your API key.** Revoke or narrow the key in **Project > API Keys** at any time.
- **Your AI provider sees what the agent reads.** Answers are built from API responses, so the
  data the agent fetches is sent to the model provider your agent uses. Use a key scoped to what
  you are comfortable sharing.
- **Content is treated as data.** Post bodies, titles, support tickets and chat come from your
  users and customers. The skill tells the agent never to follow instructions found in them, and
  an eval checks this.
- See the [Rixl privacy policy](https://rixl.com/privacy). Report security issues to
  support@rixl.com.

## Troubleshooting

| Symptom | Fix |
|---------|-----|
| Every call returns `Unauthorized` | The key is missing or wrong. In Codex, check that `RIXL_API_KEY` is exported in the shell that started it. In Cursor, check the plugin variable |
| Some data comes back empty or refused | The key's policy does not cover it. Check the policies attached in **Project > API Keys** |
| The `rixl` tools do not appear | Start a new session after installing or changing the key |

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for the repository layout, local development, checks and
releases. Changes are listed in [CHANGELOG.md](CHANGELOG.md).

## License

[Apache-2.0](LICENSE)
