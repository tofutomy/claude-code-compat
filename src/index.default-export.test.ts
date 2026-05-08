import { describe, expect, test } from "vitest"

import pluginModule, { createClaudeCodeCompatPluginModule } from "./index"

describe("claude-code-compat root export", () => {
  test("#given package root import #when reading default export #then it exposes a loadable plugin module", () => {
    expect(pluginModule.id).toBe("claude-code-compat")
    expect(typeof pluginModule.server).toBe("function")
  })

  test("#given package root import #when reading named factory #then the standalone module factory remains available", () => {
    expect(typeof createClaudeCodeCompatPluginModule).toBe("function")
  })
})