# Changelog

## Unreleased

### Changed

- README: an example exchange, a section per use case with example questions in place of the
  single table, and an FAQ.

## 0.1.2 - 2026-12-11

### Changed

- Positioned the plugin, skill, marketplaces, and README around **RIXL Media Cloud** capabilities:
  video & image uploads, adaptive HLS streaming, viewer drop-off & engagement analytics, social
  feeds, team IAM, and billing/usage management.
- Simplified API key setup copy across manifests, docs, and workflows to reference a Project API key
  from **Project > API Keys**.
- Expanded manifest keywords and aligned `evals/write-refused` and mock server copy with the updated
  skill messaging.

## 0.1.1 - 2026-12-10

### Fixed

- Codex now sends the API key, read from the `RIXL_API_KEY` environment variable. The root Agent
  Plugins `plugin.json` made Codex ignore `.codex-plugin` and connect without a key, so it was
  removed along with the root `mcp.json`.
- Cursor now sends the API key from a `RIXL_API_KEY` plugin variable.
- Opening this repo in Claude Code no longer fails to connect the `rixl` server. The plugin's MCP
  config moved from the root `.mcp.json` to `.claude-plugin/mcp.json`.
- The logo rendered blank because its path inherited `fill="none"`.
- The skill now treats post bodies, titles, tickets and chat as untrusted data.

### Added

- Square plugin icon (the rixl.com favicon), privacy policy URL and marketplace description.
- Skill guidance on paging styles and time ranges, plus worked examples. Operation ids listed in the
  references can be called without a search first.
- Skill guidance on answering: lead with the answer, use names and readable units, and state the
  organization, project and period. The description now names every area the skill covers.
- `scripts/validate.mjs` and a CI workflow that check the manifests, MCP configs, skills and links.
- `scripts/check-operations.mjs` and a weekly workflow that check the reference operation ids and
  parameters against the live server, when a `RIXL_API_KEY` secret is set.
- A `claude plugin eval` suite of eight cases against a mocked Rixl server.
- `CONTRIBUTING.md`, and Dependabot for GitHub Actions.

### Changed

- README reworked around what users can ask, with a security and privacy section. Maintainer docs
  moved to `CONTRIBUTING.md`.
- Keywords and marketplace owner details are the same in every manifest.
- Removed repeated guidance from the skill: the Common mistakes table and the duplicate post variant
  tables.

## 0.1.0

- First release: the `rixl` skill and plugin manifests for Claude Code, Codex and Cursor.
