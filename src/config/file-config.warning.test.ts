import { afterEach, beforeEach, describe, expect, mock, test } from "bun:test"
import { mkdirSync, rmSync, writeFileSync } from "node:fs"
import { join } from "node:path"

const tempRoot = join(process.cwd(), ".tmp-claude-code-compat-config-warning-test")
const mockLog = mock(() => {})

async function importFreshFileConfigModule(): Promise<typeof import("./file-config")> {
  return import(`./file-config?test=${Date.now()}-${Math.random()}`)
}

describe("claude-code-compat file config warnings", () => {
  beforeEach(() => {
    mock.restore()
    mock.module("../shared/logger", () => ({
      log: mockLog,
    }))
    mockLog.mockClear()
  })

  afterEach(() => {
    rmSync(tempRoot, { recursive: true, force: true })
    delete process.env.OPENCODE_CONFIG_DIR
    mock.restore()
  })

  test("#given invalid jsonc file #when loading file config #then it logs a parse warning and falls back to defaults", async () => {
    const userConfigDir = join(tempRoot, "user")
    mkdirSync(userConfigDir, { recursive: true })
    process.env.OPENCODE_CONFIG_DIR = userConfigDir

    writeFileSync(
      join(userConfigDir, "claude-code-compat.jsonc"),
      '{ "mcp": true,, }',
    )

    const { loadClaudeCodeCompatFileConfig } = await importFreshFileConfigModule()
    const config = loadClaudeCodeCompatFileConfig(join(tempRoot, "project"))

    expect(config).toEqual({})
    expect(mockLog).toHaveBeenCalledWith(
      "[config] failed to parse claude-code-compat config file",
      expect.objectContaining({
        path: expect.stringContaining("claude-code-compat.jsonc"),
      }),
    )
  })
})