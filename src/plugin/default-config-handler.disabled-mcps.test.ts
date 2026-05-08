import { afterEach, beforeEach, describe, expect, mock, test } from "bun:test"

const mockLoadPluginCommandComponents = mock(async () => ({
  commands: {},
  skills: {},
  agents: {},
  plugins: [],
  errors: [],
}))
const mockLoadPluginMcpServers = mock(async () => ({}))
const mockLoadMcpConfigs = mock(async () => ({
  servers: {},
  loadedServers: [],
}))

async function importFreshDefaultConfigHandlerModule(): Promise<
  typeof import("./default-config-handler")
> {
  return import(`./default-config-handler?test=${Date.now()}-${Math.random()}`)
}

describe("default config handler disabled_mcps", () => {
  beforeEach(() => {
    mock.restore()

    mock.module("../loaders/mcp/loader", () => ({
      loadMcpConfigs: mockLoadMcpConfigs,
    }))

    mock.module("../loaders/plugins", () => ({
      loadPluginCommandComponents: mockLoadPluginCommandComponents,
      loadPluginMcpServers: mockLoadPluginMcpServers,
    }))

    mockLoadPluginCommandComponents.mockClear()
    mockLoadPluginMcpServers.mockClear()
    mockLoadMcpConfigs.mockClear()
  })

  afterEach(() => {
    mock.restore()
  })

  test("#given mcp enabled and disabled_mcps configured #when applying config #then it forwards the disabled names to the mcp loader", async () => {
    const { createDefaultConfigHandler } = await importFreshDefaultConfigHandlerModule()

    const handler = createDefaultConfigHandler({
      directory: process.cwd(),
      pluginConfig: {
        mcp: true,
        disabled_mcps: ["websearch", "context7"],
      },
    })

    const config: Record<string, unknown> = {}

    await handler(config)

    expect(mockLoadMcpConfigs).toHaveBeenCalledWith(["websearch", "context7"])
  })

  test("#given mcp disabled #when applying config #then it does not invoke the mcp loader", async () => {
    const { createDefaultConfigHandler } = await importFreshDefaultConfigHandlerModule()

    const handler = createDefaultConfigHandler({
      directory: process.cwd(),
      pluginConfig: {
        mcp: false,
        disabled_mcps: ["websearch"],
      },
    })

    const config: Record<string, unknown> = {}

    await handler(config)

    expect(mockLoadMcpConfigs).not.toHaveBeenCalled()
  })
})