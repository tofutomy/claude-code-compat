import { readdirSync } from "node:fs"
import { join, relative } from "node:path"

const rootDir = process.cwd()
const srcDir = join(rootDir, "src")

function collectTestFiles(directory: string): string[] {
  const entries = readdirSync(directory, { withFileTypes: true })
  const files: string[] = []

  for (const entry of entries) {
    const fullPath = join(directory, entry.name)

    if (entry.isDirectory()) {
      files.push(...collectTestFiles(fullPath))
      continue
    }

    if (entry.isFile() && entry.name.endsWith(".test.ts")) {
      files.push(relative(rootDir, fullPath))
    }
  }

  return files.sort((left, right) => left.localeCompare(right))
}

const testFiles = collectTestFiles(srcDir)

if (testFiles.length === 0) {
  console.log("No test files found under src/")
  process.exit(0)
}

for (const testFile of testFiles) {
  console.log(`Running ${testFile}`)
  const result = Bun.spawnSync(["bun", "test", testFile], {
    cwd: rootDir,
    stdout: "inherit",
    stderr: "inherit",
  })

  if (result.exitCode !== 0) {
    process.exit(result.exitCode ?? 1)
  }
}