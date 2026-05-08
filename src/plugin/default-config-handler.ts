import { type ClaudeCodeCompatConfig } from "../config/schema"
import { loadMcpConfigs } from "../loaders/mcp/loader"
import {
  loadPluginCommandComponents,
  loadPluginMcpServers,
} from "../loaders/plugins"

type OpenCodeConfigRecord = Record<string, unknown>

function splitPluginAgents(
  agents: Record<string, unknown>,
): { pluginAgents: Record<string, unknown>; nonPluginAgents: Record<string, unknown> } {
  const pluginAgents: Record<string, unknown> = {}
  const nonPluginAgents: Record<string, unknown> = {}

  for (const [name, agentConfig] of Object.entries(agents)) {
    if (name.includes(":")) {
      pluginAgents[name] = agentConfig
      continue
    }

    nonPluginAgents[name] = agentConfig
  }

  return { pluginAgents, nonPluginAgents }
}

export function createDefaultConfigHandler(args: {
  directory: string
  pluginConfig: ClaudeCodeCompatConfig
}) {
  const { pluginConfig } = args

  return async (config: OpenCodeConfigRecord): Promise<void> => {
    const defaultPluginEnabled = pluginConfig.plugins ?? true
    const includeCommands = pluginConfig.commands ?? true
    const includeSkills = pluginConfig.skills ?? true
    const includeAgents = pluginConfig.agents ?? true
    const defaultMcpEnabled = pluginConfig.mcp ?? true
    const mcpOverride = pluginConfig.mcp_override
    const shouldLoadConfiguredMcp = defaultMcpEnabled || Object.values(mcpOverride ?? {}).some(Boolean)

    const shouldLoadPluginComponents = includeCommands || includeSkills || includeAgents || defaultMcpEnabled

    const pluginComponents = shouldLoadPluginComponents
      ? await loadPluginCommandComponents({
          defaultPluginEnabled,
          enabledPluginsOverride: pluginConfig.plugins_override,
        })
      : {
          commands: {},
          skills: {},
          agents: {},
          plugins: [],
          errors: [],
        }

    if (includeAgents) {
      const existingAgents = (config.agent as Record<string, unknown> | undefined) ?? {}
      const { pluginAgents, nonPluginAgents } = splitPluginAgents(pluginComponents.agents)

      config.agent = {
        ...nonPluginAgents,
        ...pluginAgents,
        ...existingAgents,
      }
    }

    if (includeCommands || includeSkills) {
      const existingCommands = (config.command as Record<string, unknown> | undefined) ?? {}

      config.command = {
        ...(includeCommands ? pluginComponents.commands : {}),
        ...(includeSkills ? pluginComponents.skills : {}),
        ...existingCommands,
      }
    }

    if (shouldLoadConfiguredMcp || defaultMcpEnabled) {
      const existingMcp = (config.mcp as Record<string, unknown> | undefined) ?? {}
      const mcpResult = shouldLoadConfiguredMcp
        ? await loadMcpConfigs({
            defaultMcpEnabled,
            mcpOverride,
          })
        : { servers: {}, loadedServers: [] }
      const pluginMcpServers = defaultMcpEnabled
        ? await loadPluginMcpServers(pluginComponents.plugins)
        : {}

      config.mcp = {
        ...mcpResult.servers,
        ...pluginMcpServers,
        ...existingMcp,
      }
    }
  }
}