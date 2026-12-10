# Contributing

## Layout

```
skills/rixl/SKILL.md          The skill: tools, rules, paging, time ranges, examples
skills/rixl/references/*.md   Operations per subject, loaded when needed
.claude-plugin/               Claude Code manifest, marketplace and MCP config
.codex-plugin/                Codex manifest and MCP config
.agents/plugins/              Codex marketplace
.cursor-plugin/               Cursor manifest, marketplace and MCP config
evals/                        `claude plugin eval` suite with a mocked Rixl server
scripts/                      Validation and live API checks
assets/                       Icon (SVG and 512px PNG)
```

Each client reads its own manifest and MCP config, because each passes the API key differently:

| Client | MCP config | Key comes from |
|--------|------------|----------------|
| Claude Code | `.claude-plugin/mcp.json` | `userConfig`, asked at install, as `${user_config.api_key}` |
| Codex | `.codex-plugin/mcp.json` | `RIXL_API_KEY` environment variable, through `env_http_headers` |
| Cursor | `.cursor-plugin/mcp.json` | `RIXL_API_KEY` plugin variable, as `${RIXL_API_KEY}` |

Do not add a root `plugin.json`, `mcp.json` or `.mcp.json`:

- A root `plugin.json` (the Agent Plugins format) makes Codex ignore `.codex-plugin` and load the
  root `mcp.json`. That format forbids credentials, and the Rixl server has no OAuth, so Codex
  would connect without a key.
- Claude Code loads a root `.mcp.json` as this repo's own MCP config without substituting
  `${user_config.*}`, so the server fails to connect in every session opened here.

`scripts/validate.mjs` fails if any of them comes back.

## Local development

```
/plugin marketplace add /path/to/skills
/plugin install rixl@rixl
```

To use a local Rixl gateway, set the plugin's MCP endpoint option to its address, for example
`http://localhost:8080/mcp`. For Codex and Cursor, change `url` in that client's `mcp.json`, and
do not commit the change.

## Editing the skill

- Keep `SKILL.md` short. It loads in full whenever the skill fires. Put per-subject detail in
  `references/`.
- List operations as table rows in the form ``| `pkg.v1.Service.Method` | `param`, `param` |``.
  `check-operations.mjs` parses that form, and rows in any other form are not checked.
- Write rules as instructions with the reason attached, and do not repeat a rule in a second
  section.

## Checks

| Command | Checks | When |
|---------|--------|------|
| `node scripts/validate.mjs` | Manifests agree; referenced paths, variables and links exist; skill frontmatter | CI on every push |
| `claude plugin validate .` | Claude manifest and plugin directory checks | CI on every push |
| `RIXL_API_KEY=... node scripts/check-operations.mjs` | Every listed operation id and parameter exists on the live server | CI weekly and on skill PRs, when the `RIXL_API_KEY` secret is set |
| `claude plugin eval . --trust-plugin` | The skill fires on Rixl questions, not on others; answers are right; injected instructions are ignored | Before a release that changes the skill |

The eval suite runs against an LLM-played server described in `evals/mocks/rixl/_server.md`, so
it needs no Rixl key. A full run is 8 cases × 3 runs × 2 arms (with and without the plugin), at
about $0.10 per run. For a quick check, add `--runs 1 --ablation none`.

## Releasing

1. Bump `version` in all three manifests. Clients cache plugins by version, so without a bump
   existing installs do not update.
2. Add an entry to `CHANGELOG.md`.
3. Merge to `main`.

## Commits

Use [Conventional Commits](https://www.conventionalcommits.org) with a scope:
`skill`, `claude`, `codex`, `cursor`, `plugin`, `evals`, `readme`, `logo`, or none for `ci`.
For example: `fix(codex): send the API key from RIXL_API_KEY`.
