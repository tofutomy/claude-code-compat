import { beforeEach, describe, expect, mock, test } from "bun:test"

const mockLog = mock(() => {})

async function importFreshLoadConfigModule(): Promise<typeof import("./load-config")> {
  return import(`./load-config?test=${Date.now()}-${Math.random()}`)
}

describe("claude-code-compat load config", () => {
  beforeEach(() => {
    mock.restore()
    mock.module("../shared/logger", () => ({
      log: mockLog,
    }))
    mockLog.mockClear()
  })

  test("#given invalid schema config #when parsing config #then it logs a warning and returns an empty config", async () => {
    const { parseClaudeCodeCompatConfig } = await importFreshLoadConfigModule()

    const parsed = parseClaudeCodeCompatConfig({ mcp: "yes" }, "unit test config")

    expect(parsed).toEqual({})
    expect(mockLog).toHaveBeenCalledWith(
      "[config] invalid claude-code-compat config",
      expect.objectContaining({
        source: "unit test config",
      }),
    )
  })
})