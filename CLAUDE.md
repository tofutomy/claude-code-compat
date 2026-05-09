# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Claude Code Compat is a standalone compatibility layer for OpenCode-compatible hosts. It enables those hosts to load and use Claude-style MCP servers, plugins, skills, commands, agents, and hooks without reimplementing the integration layer themselves.

**For detailed session handoff and troubleshooting guidance, see [docs/session-handoff.zh-cn.md](docs/session-handoff.zh-cn.md).**

## Development Commands

```bash
bun install              # Install dependencies
bun run validate         # Full validation: typecheck + test + build + pack dry-run
bun run build            # Build to dist/
bun run typecheck        # TypeScript type checking
bun run test             # Run all tests via script
bun run test:all         # Run all tests with bun test src
bun test src/path/to/file.test.ts  # Run a single test file
```

## Architecture

The package is organized into these core directories:

- `src/index.ts` — Main entry point exposing public API and default PluginModule
- `src/config/` — Configuration loading, parsing, and schema validation
- `src/loaders/mcp/` — MCP server discovery from Claude-style `.mcp.json` files and transformation to OpenCode format
- `src/loaders/plugins/` — Discovery and loading of installed plugins, commands, skills, and agents
- `src/loaders/agents/` — Agent loading with Claude model alias mapping
- `src/hooks/` — Claude-style hook execution chain (pre-tool-use, post-tool-use, chat.message, etc.)
- `src/plugin/` — Plugin module factory and default config handler
- `src/shared/` — Shared utilities (logger, file utils, frontmatter parser, etc.)
- `src/types/` — Type definitions for commands, skills, and plugin module interfaces

## Key Design Principles

- Runtime code uses Node-compatible APIs and does not depend on Bun-only runtime features
- The public API surface is intentionally small and stable — internal implementation details are not exported from the root
- The default exported PluginModule has the fixed id `claude-code-compat`
- Configuration follows Claude Code conventions for seamless migration

## Configuration Sources

The default plugin entry reads configuration from (in order of priority):

1. Project config: `.opencode/claude-code-compat.json` or `.jsonc`
2. User config: `claude-code-compat.json` or `.jsonc` in OpenCode config directory

MCP configs are discovered from Claude Code standard paths:
- `~/.claude.json` (user scope)
- `~/.claude/.mcp.json` (user scope)
- `<cwd>/.mcp.json` (project scope)
- `<cwd>/.claude/.mcp.json` (local scope)

## Hook Names

The package implements these Claude-style hooks:

- `chat.message`
- `event`
- `tool.execute.before`
- `tool.execute.after`
- `experimental.chat.messages.transform`
- `experimental.session.compacting`

## Key Configuration Semantics (Important)

These are the most commonly misunderstood aspects of the configuration:

### `plugins` and `plugins_override`

- `plugins` is the **default value**, not a master switch
- `plugins_override` overrides the default by plugin name
- Rule: plugins not in override use `plugins` default; those in override use the override value

### `mcp` and `mcp_override`

- `mcp` is the **default value**, not a master switch
- `mcp_override` overrides the default by MCP server name
- `mcp_override[name] = true` can override `disabled: true` in `.mcp.json`
- Legacy field `disabled_mcps` has been removed

## Code Reading Order

For first-time contributors, read in this order:

1. [README.zh-cn.md](README.zh-cn.md)
2. [src/index.ts](src/index.ts)
3. [src/plugin/server.ts](src/plugin/server.ts)
4. [src/plugin/default-config-handler.ts](src/plugin/default-config-handler.ts)
5. [src/hooks/claude-code-hooks-hook.ts](src/hooks/claude-code-hooks-hook.ts)
6. [docs/configuration.md](docs/configuration.md)

## Troubleshooting Quick Reference

| Issue | Primary Files to Check |
|-------|----------------------|
| Config not working | [src/config/file-config.ts](src/config/file-config.ts), [src/config/load-config.ts](src/config/load-config.ts) |
| MCP behavior wrong | [src/loaders/mcp/loader.ts](src/loaders/mcp/loader.ts), [src/loaders/mcp/transformer.ts](src/loaders/mcp/transformer.ts) |
| Plugin/command/skill/agent issues | [src/loaders/plugins/discovery.ts](src/loaders/plugins/discovery.ts), [src/loaders/plugins/loader.ts](src/loaders/plugins/loader.ts) |
| Hooks chain issues | [src/hooks/claude-code-hooks-hook.ts](src/hooks/claude-code-hooks-hook.ts), [src/hooks/handlers](src/hooks/handlers) |

## Peer Dependencies

- `@opencode-ai/plugin` — Host plugin API
- `zod` — Schema validation
