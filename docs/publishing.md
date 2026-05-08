# Publishing

## Local release check

Run the same validation chain used before publishing:

```bash
bun run validate
```

That command performs:

- typecheck
- stable ordered tests
- build
- npm pack dry-run

## npm publish

After validation succeeds:

```bash
npm publish --access public
```

If you use GitHub Actions, the workflow template in [.github/workflows/publish.yml](../.github/workflows/publish.yml) can be copied into the standalone repository root.

## Standalone repository notes

This package already includes the files and workflow templates needed for standalone repository extraction.

Before publishing from a standalone repository, verify:

- repository, homepage, and bugs URLs point to the new repository
- LICENSE.md is preserved
- examples and docs are included in the published files
- peer dependency expectations are documented for users

For the full extraction checklist, see [standalone-repository.md](./standalone-repository.md).
