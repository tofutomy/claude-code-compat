# Monorepo Migration

This document covers the practical steps for moving this package out of the current monorepo into its own Git repository.

## Migration target

Yes: the migration target is only the [packages/claude-code-compat](../package.json) package directory.

After migration, that directory becomes the new repository root.

Do not migrate other monorepo directories such as:

- `src/`
- `packages/windows-x64/`
- `web/`
- root-level build scripts from the main repository

The standalone repository should contain only the files that already live inside `packages/claude-code-compat/`.

## Option 1: Copy the directory into a new repository

Use this when you only need the current package state and do not need commit history.

1. Create a new empty repository.
2. Copy the contents of `packages/claude-code-compat/` into the new repository root.
3. Remove `dist/` and `node_modules/` if they were copied.
4. Run the local bootstrap commands from [standalone-repository.md](./standalone-repository.md).
5. Update repository metadata in [package.json](../package.json).

If you use Windows PowerShell for step 2, copy `.gitignore` and `.github` explicitly. A wildcard copy can skip those entries.

## Option 2: Preserve package history with git subtree

Use this when you want the standalone repository to keep the package history.

From the monorepo root:

```bash
git subtree split --prefix=packages/claude-code-compat -b claude-code-compat-split
```

Then create the new repository and push the split branch:

```bash
git remote add claude-code-compat-origin <new-repository-url>
git push claude-code-compat-origin claude-code-compat-split:main
```

Windows PowerShell example with a real sequence:

```powershell
Push-Location F:\AI\oh-my-openagent
git subtree split --prefix=packages/claude-code-compat -b claude-code-compat-split
git remote add claude-code-compat-origin <new-repository-url>
git push claude-code-compat-origin claude-code-compat-split:main
Pop-Location
```

After the push finishes, clone the new repository somewhere else and validate it as an independent package.

After the first push, clone the new repository and run:

```bash
bun install
bun run validate
```

## Required post-migration checks

- update [package.json](../package.json) repository metadata
- confirm [.github/workflows/ci.yml](../.github/workflows/ci.yml) passes in the new repository
- confirm [.github/workflows/publish.yml](../.github/workflows/publish.yml) has access to `NPM_TOKEN`
- verify the OpenCode plugin entry remains `claude-code-compat` unless you intentionally rename the package

## Recommended order

1. Split or copy the package.
2. Push it to the new repository.
3. Fix repository metadata.
4. Run local validation.
5. Wait for CI to pass.
6. Publish the first standalone release.