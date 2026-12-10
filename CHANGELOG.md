# Changelog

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

- Square plugin icon, privacy policy URL and marketplace description.
- Skill guidance on paging styles and time ranges, plus worked examples. Operation ids listed in the
  references can be called without a search first.
- `scripts/validate.mjs` and a CI workflow that check the manifests, MCP configs and skills.

### Changed

- Removed repeated guidance from the skill: the Common mistakes table and the duplicate post variant
  tables.

## 0.1.0

- First release: the `rixl` skill and plugin manifests for Claude Code, Codex and Cursor.
