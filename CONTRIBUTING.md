# Contributing

## Development

This package is designed to remain independently buildable.

Use Bun for all local workflows:

```bash
bun install
bun run validate
```

## Scope

Keep changes focused on Claude Code compatibility only.

Included:

- MCP compatibility
- plugin, skill, and command discovery
- agent loading and model mapping
- Claude-style hook execution
- default OpenCode PluginModule entry

Excluded:

- team-mode
- background agents
- OpenClaw
- unrelated built-in tool expansion
- platform binaries and CLI doctor features

## Pull Requests

- Prefer small, reviewable changes.
- Preserve Node-compatible runtime behavior. Do not add Bun-only runtime APIs.
- Add or update focused tests when changing loader, hook, or config behavior.
