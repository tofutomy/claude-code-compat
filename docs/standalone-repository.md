# Standalone Repository Extraction

This package is already independently buildable inside the monorepo.

Use this checklist when moving it into its own repository.

The migration scope is only the `packages/claude-code-compat/` directory. After extraction, that directory becomes the repository root.

## Copy boundary

Copy the package directory as the new repository root:

- package.json
- tsconfig.json
- README.md
- LICENSE.md
- CONTRIBUTING.md
- .gitignore
- .github/workflows/
- docs/
- examples/
- src/

On Windows PowerShell, do not rely on a wildcard copy like `Copy-Item packages/claude-code-compat/* <target>` because it can miss dotfiles and dot-directories such as `.github`.

Use an explicit directory copy instead:

```powershell
Copy-Item -Recurse -Force F:\AI\oh-my-openagent\packages\claude-code-compat\* C:\path\to\new-repo
Copy-Item -Force F:\AI\oh-my-openagent\packages\claude-code-compat\.gitignore C:\path\to\new-repo
Copy-Item -Recurse -Force F:\AI\oh-my-openagent\packages\claude-code-compat\.github C:\path\to\new-repo
```

Do not carry over:

- dist/
- node_modules/
- bun.lock from the monorepo unless you intend to regenerate it immediately

## First edits after copy

Update [package.json](../package.json):

- repository.url
- bugs.url
- homepage
- author if the standalone repository owner changes
- package name only if you want to publish under a different scope

If you keep the same package name, users can continue loading the plugin with the same OpenCode config entry.

## Bootstrap the new repository

From the new repository root:

```bash
bun install
bun run validate
```

The package has been smoke-tested from a clean standalone copy under Windows with this validation flow.

## Publish gate

Before the first public release, verify:

- the README no longer describes the package as being prepared for extraction
- the repository metadata points to the standalone repository
- the GitHub workflow secrets include NPM_TOKEN if you use the publish workflow
- the package tarball still contains docs and examples

## Recommended first release flow

1. Copy the package into a fresh repository.
2. Update repository metadata in [package.json](../package.json).
3. Run the local validation chain.
4. Push the new repository and enable the bundled CI workflow.
5. Publish only after the new repository passes the same validation chain in CI.

If you want to preserve package history instead of doing a plain copy, use [monorepo-migration.md](./monorepo-migration.md).