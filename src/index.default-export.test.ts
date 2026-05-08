import { describe, expect, test } from "bun:test"

import pluginModule, {
  createClaudeCodeCompatPluginModule,
  discoverInstalledPlugins,
  loadMcpConfigs,
  loadPluginCommands,
} from "./index"

describe("claude-code-compat root export", () => {
  test("#given package root import #when reading default export #then it exposes a loadable plugin module", () => {
    expect(pluginModule.id).toBe("claude-code-compat")
    expect(typeof pluginModule.server).toBe("function")
  })

  test("#given package root import #when reading named factory #then the standalone module factory remains available", () => {
    expect(typeof createClaudeCodeCompatPluginModule).toBe("function")
  })

  test("#given package root import #when reading named exports #then it exposes the documented stable runtime helpers", () => {
    expect(typeof loadMcpConfigs).toBe("function")
    expect(typeof discoverInstalledPlugins).toBe("function")
    expect(typeof loadPluginCommands).toBe("function")
  })
})