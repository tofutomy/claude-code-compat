# Claude Code Compat

[English](./README.md) | [简体中文](./README.zh-cn.md)

Claude Code Compat is a compatibility layer for OpenCode-compatible hosts.

It lets those hosts load and use Claude-style MCP servers, plugins, skills, commands, agents, and hooks without reimplementing that integration layer themselves.

## What it includes

- Claude-style MCP discovery and transformation
- plugin, skill, and command discovery
- agent loading and model alias mapping
- Claude-style hook execution chain
- a default PluginModule entry for direct host loading

## What it does not include

- team-mode
- background agents
- OpenClaw
- unrelated built-in tool expansion
- Anthropic-only tuning hooks that are outside this package scope

## Install

### 1. Install Bun

Follow the official Bun installation guide for your platform:

https://bun.sh/docs/installation

### 2. Install Git if you need `git+https://` installs

If you install from a GitHub shorthand such as `github:tofutomy/claude-code-compat`, Bun can resolve it directly.

If you install from a raw Git URL such as `git+https://github.com/tofutomy/claude-code-compat.git`, make sure Git is installed and available in your shell first.

On Windows, the simplest path is installing Git for Windows:

https://git-scm.com/download/win

### 3. Add the package from GitHub

```bash
bun add github:tofutomy/claude-code-compat
```

Alternative:

```bash
bun add git+https://github.com/tofutomy/claude-code-compat.git
```

Expected peer dependencies:

- @opencode-ai/plugin
- zod

## Register in OpenCode

After installation, add the package to your OpenCode config:

```json
{
	"plugin": [
		"claude-code-compat"
	]
}
```

An example file is available at [examples/opencode.json](./examples/opencode.json).

## Configure

The default plugin entry reads:

- user config: claude-code-compat.json or claude-code-compat.jsonc in the OpenCode config directory
- project config: .opencode/claude-code-compat.json or .opencode/claude-code-compat.jsonc

Project config overrides user config.

Example:

```jsonc
{
	"hooks": true,
	"commands": true,
	"skills": true,
	"agents": true,
	"mcp": true,
	"plugins": true,
	"mcp_override": {
		"websearch": false,
		"context7": true
	},
	"plugins_override": {
		"ralph-loop@claude-plugins-official": true,
		"playwright@claude-plugins-official": false
	}
}
```

Behavior summary:

- mcp is the default value for discovered MCP servers
- mcp_override overrides the default mcp value for matching MCP names
- plugins is the default value for discovered plugin-scoped assets
- plugins_override overrides the default plugins value for matching plugin names

Recommendation:

- Prefer on-demand loading and keep the default config as small as possible. A practical default is to set mcp=false and plugins=false, then enable only the entries you actually need through mcp_override and plugins_override.

The full example lives at [examples/claude-code-compat.jsonc](./examples/claude-code-compat.jsonc).

## Use as a library

If your host wants to consume the package as a library rather than load the default plugin entry, use the named exports:

```ts
import {
	createClaudeCodeCompatPluginModule,
	loadMcpConfigs,
	discoverInstalledPlugins,
	loadPluginCommands,
} from "claude-code-compat"
```

The package root intentionally exposes a small stable surface. Internal hooks, todo storage helpers, session state, and other low-level implementation details are not part of the public root API.

## Development

```bash
bun install
bun run validate
```

## Package layout

```text
claude-code-compat/
├─ package.json
├─ tsconfig.json
├─ README.md
├─ LICENSE.md
├─ examples/
├─ docs/
└─ src/
	 ├─ index.ts
	 ├─ config/
	 ├─ hooks/
	 ├─ loaders/
	 ├─ plugin/
	 ├─ shared/
	 └─ types/
```

## Notes

- Runtime code stays on Node-compatible APIs and does not depend on Bun-only runtime features.
- The default exported PluginModule uses the fixed id claude-code-compat.
- A clean standalone copy has been validated under Windows with `bun install` and `bun run validate`.

## Docs

- [docs/getting-started.md](./docs/getting-started.md)
- [docs/configuration.md](./docs/configuration.md)
- [docs/publishing.md](./docs/publishing.md)