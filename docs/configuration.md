# Configuration

## File locations

The package reads config from:

- user: claude-code-compat.json or claude-code-compat.jsonc in the OpenCode config directory
- project: .opencode/claude-code-compat.json or .opencode/claude-code-compat.jsonc

Project values override user values.

## Fields

### mcp

Boolean master switch for Claude-style MCP loading.

### disabled_mcps

Array of MCP names to skip.
Only applies when mcp=true.

### commands

Boolean master switch for plugin commands.

### skills

Boolean master switch for plugin skills, exposed as commands.

### agents

Boolean master switch for agent loading.

### hooks

Boolean master switch for the Claude-style hook chain.

### plugins

Boolean master switch for plugin-scoped assets.

### plugins_override

Record of plugin-name to boolean.
Only applies when plugins=true.

## Behavior summary

- mcp=false disables all MCP loading regardless of disabled_mcps.
- plugins=false disables plugin commands, plugin skills, plugin agents, and plugin MCPs.
- plugins_override is a per-plugin allow or deny list applied during plugin discovery.
