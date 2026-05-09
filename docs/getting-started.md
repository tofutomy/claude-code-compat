# Getting Started

## 1. Register the GitHub source

Current installation support is GitHub-source based.

Add the GitHub source directly to your OpenCode config:

```json
{
  "plugin": [
    "github:tofutomy/claude-code-compat"
  ]
}
```

Alternative:

```json
{
  "plugin": [
    "git+https://github.com/tofutomy/claude-code-compat.git"
  ]
}
```

Some hosts load the repository contents directly for GitHub-source installs, so this repository keeps a prebuilt `dist/` output for that path.

## 2. Add compat config

Create one of these files:

- user config: .config/opencode/claude-code-compat.json or .jsonc
- project config: .opencode/claude-code-compat.json or .jsonc

Project config overrides user config.

Start from the example in [examples/claude-code-compat.jsonc](../examples/claude-code-compat.jsonc).
