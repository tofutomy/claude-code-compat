# Configuration

## File locations

The package reads config from:

- user: claude-code-compat.json or claude-code-compat.jsonc in the OpenCode config directory
- project: .opencode/claude-code-compat.json or .opencode/claude-code-compat.jsonc

Project values override user values.

## Fields

### mcp

Boolean default value for Claude-style MCP loading.

### mcp_override

Record of MCP name to boolean.
Entries listed here override the top-level mcp value for matching MCP names.

### commands

Boolean master switch for plugin commands.

### skills

Boolean master switch for plugin skills, exposed as commands.

### agents

Boolean master switch for agent loading.

### hooks

Boolean master switch for the Claude-style hook chain.

### plugins

Boolean default value for plugin-scoped assets.

### plugins_override

Record of plugin-name to boolean.
Entries listed here override the top-level plugins value for matching plugin names.

## Behavior summary

- mcp provides the default enabled state for discovered MCP servers.
- mcp_override overrides the default mcp value for matching MCP names.
- plugins provides the default enabled state for discovered plugin-scoped assets.
- plugins_override overrides the default plugins value for matching plugin names.
