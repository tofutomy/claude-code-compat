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

describe("default config handler mcp and plugin overrides", () => {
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

  test("#given mcp default false and mcp_override enables one server #when applying config #then it forwards the default value and overrides to the mcp loader", async () => {
    const { createDefaultConfigHandler } = await importFreshDefaultConfigHandlerModule()

    const handler = createDefaultConfigHandler({
      directory: process.cwd(),
      pluginConfig: {
        mcp: false,
        mcp_override: {
          websearch: true,
          context7: false,
        },
      },
    })

    const config: Record<string, unknown> = {}

    await handler(config)

    expect(mockLoadMcpConfigs).toHaveBeenCalledWith({
      defaultMcpEnabled: false,
      mcpOverride: {
        websearch: true,
        context7: false,
      },
    })
  })

  test("#given mcp default false and no enabled override #when applying config #then it does not invoke the mcp loader", async () => {
    const { createDefaultConfigHandler } = await importFreshDefaultConfigHandlerModule()

    const handler = createDefaultConfigHandler({
      directory: process.cwd(),
      pluginConfig: {
        mcp: false,
        mcp_override: {
          websearch: false,
        },
      },
    })

    const config: Record<string, unknown> = {}

    await handler(config)

    expect(mockLoadMcpConfigs).not.toHaveBeenCalled()
  })

  test("#given plugins default false and plugins_override enables one plugin #when applying config #then plugin discovery receives the default value and overrides", async () => {
    const { createDefaultConfigHandler } = await importFreshDefaultConfigHandlerModule()

    const handler = createDefaultConfigHandler({
      directory: process.cwd(),
      pluginConfig: {
        plugins: false,
        plugins_override: {
          "playwright@claude-plugins-official": true,
        },
      },
    })

    const config: Record<string, unknown> = {}

    await handler(config)

    expect(mockLoadPluginCommandComponents).toHaveBeenCalledWith({
      defaultPluginEnabled: false,
      enabledPluginsOverride: {
        "playwright@claude-plugins-official": true,
      },
    })
  })
})