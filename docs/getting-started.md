# Getting Started

## 1. Install Bun

Follow the official Bun installation guide for your platform:

https://bun.sh/docs/installation

## 2. Install Git if you use raw Git URLs

If you install from `github:tofutomy/claude-code-compat`, Bun can resolve the GitHub source directly.

If you install from `git+https://github.com/tofutomy/claude-code-compat.git`, install Git first and make sure it is available in your shell.

On Windows, install Git for Windows:

https://git-scm.com/download/win

## 3. Install the package from GitHub

```bash
bun add github:tofutomy/claude-code-compat
```

Alternative:

```bash
bun add git+https://github.com/tofutomy/claude-code-compat.git
```

Peer dependencies expected by the host environment:

- @opencode-ai/plugin
- zod

## 4. Register the plugin

Add the package to your OpenCode config:

```json
{
  "plugin": [
    "claude-code-compat"
  ]
}
```

## 5. Add compat config

Create one of these files:

- user config: .config/opencode/claude-code-compat.json or .jsonc
- project config: .opencode/claude-code-compat.json or .jsonc

Project config overrides user config.

Start from the example in [examples/claude-code-compat.jsonc](../examples/claude-code-compat.jsonc).
