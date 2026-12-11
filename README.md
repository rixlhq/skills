<p align="center">
  <img src="assets/icon.png" width="88" height="88" alt="RIXL Media Cloud">
</p>

<h1 align="center">RIXL Media Cloud for AI agents</h1>

<p align="center">
  Ask Claude Code, Codex or Cursor about your Rixl videos, HLS streaming, viewer analytics, social feeds, team IAM and billing.<br>
  An official plugin and <a href="https://agentskills.io">Agent Skill</a> powered by the Rixl MCP server.
</p>

<p align="center">
  <a href="https://github.com/rixlhq/skills/actions/workflows/validate.yml"><img src="https://github.com/rixlhq/skills/actions/workflows/validate.yml/badge.svg" alt="validate"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-Apache--2.0-blue" alt="Apache-2.0"></a>
</p>

[Rixl](https://rixl.com) (**RIXL Media Cloud**) is a developer platform for video & image uploads,
adaptive HLS streaming, viewer drop-off & engagement analytics, social feeds, team IAM, and
billing/usage management. This repository connects your AI agent to your live Rixl organization so
you can investigate media, playback performance, team access and spend in plain language.

## What you can ask

Ask in plain language. The agent picks the API calls and answers from your live data:

```
> Which of my videos had the most views this month, and where do viewers drop off in the top one?

Your top video this month (1–11 Dec) is "Product walkthrough" with 4,210 views, followed by
"Onboarding in 3 minutes" (2,980) and "Release notes: November" (1,145).

In "Product walkthrough", most viewers who leave do so between 5:40 and 6:20. Retention is steady
before that point.
```

### Find your best-performing content

Rank videos, images, posts and feeds by views and engagement for any period, then drill into one.

- "What were my top 5 videos this month?"
- "Which feed got the most engagement last week, and what were its best posts?"
- "How did the launch video do in its first 7 days?"

### See where viewers drop off

Read a video's retention heatmap and hot segments to find the moments people leave or rewatch.

- "Where do viewers drop off in Product walkthrough?"
- "Which parts of the onboarding video get rewatched most?"

### Check your video & image uploads

See what has been uploaded to each project, newest first, and inspect any video or image with its
subtitles, chapters and audio tracks.

- "What videos did we upload this week?"
- "Show the details of the latest image I uploaded."
- "Which videos have no subtitles yet?"

### Keep up with social feeds

Read the latest posts in each feed and see how they perform.

- "Show the latest posts in each feed."
- "Which posts in the news feed did best this month?"

### Track billing & usage

Compare storage and bandwidth with your plan's limits, see usage history, and review invoices.

- "Am I over my plan's storage or bandwidth limit?"
- "How has bandwidth grown over the last 30 days?"
- "What did my last three invoices total?"

### Audit team IAM

See who belongs to your organization, which policies they hold, and which API keys exist.

- "What can Alice do in our org?"
- "Who holds the billing-admin policy?"
- "Which API keys does this project have?"

### Catch up on support

- "Summarize my open support tickets."
- "What did support last say about my CDN ticket?"

## Upload, stream and deliver media

The agent answers questions about your media. Uploading and delivering it happens in the
[dashboard](https://dash.rixl.com), the [REST API](https://developers.rixl.com/api) or an
[SDK](https://developers.rixl.com/sdk):

| | What RIXL Media Cloud does | Docs |
|---|---|---|
| Video | Upload MP4, MOV, WebM and more up to 2 GB. Rixl transcodes it into adaptive HLS and DASH streams with poster thumbnails and serves it from a global CDN | [Video streaming](https://developers.rixl.com/home/video/overview) |
| Images | Upload JPEG, PNG, WebP, GIF or SVG up to 100 MB. Rixl converts it to AVIF and WebP with blur placeholders and responsive sizes | [Image optimization](https://developers.rixl.com/home/images/overview) |
| Feeds | Group videos and images into feeds for apps and websites, such as vertical short-video or story layouts | [Feeds](https://developers.rixl.com/home/feeds/overview) |
| Players and components | Video player, image and feed components for React, Vue, Svelte, Angular, Astro and Lit | [Media SDKs](https://developers.rixl.com/sdk) |
| Server SDKs | REST clients for TypeScript, Go, Python and Java | [Server SDKs](https://developers.rixl.com/sdk) |

Once media is live, ask the agent how it performs.

## Install

### 1. Create an API key

Create a Project API key from the [Rixl dashboard](https://dash.rixl.com) under **Project > API Keys**. The agent accesses
what that key's policies allow.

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

Start a new session and ask any question from [What you can ask](#what-you-can-ask).

## How it works

The Rixl MCP server exposes the platform's inspection and analytics operations through two tools, so
endpoint definitions stay out of the agent's context until it needs one:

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
supports Agent Skills and MCP can use the skill and the Rixl MCP server directly.

**Can it upload, edit or delete media?** No. It answers questions about your organization. Upload
and manage media in the [Rixl dashboard](https://dash.rixl.com), with the
[REST API](https://developers.rixl.com/api) or an [SDK](https://developers.rixl.com/sdk). See
[Upload, stream and deliver media](#upload-stream-and-deliver-media).

**What data can the agent see?** Only what your API key's policies allow, in the organization the
key belongs to.

## Security and privacy

- **Access follows your API key.** Your key's IAM policies control what the agent can inspect.
  Revoke or narrow a key in **Project > API Keys** at any time.
- **Your AI provider sees what the agent queries.** Answers are built from API responses, so the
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
| The agent says it cannot upload, edit or delete | Expected. Use the [Rixl dashboard](https://dash.rixl.com) or [REST API](https://developers.rixl.com/api) for writes |

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for the repository layout, local development, checks and
releases. Changes are listed in [CHANGELOG.md](CHANGELOG.md).

## License

[Apache-2.0](LICENSE)
