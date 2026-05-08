import { createClaudeCodeCompatPluginModule } from "./plugin/server"
import { createDefaultConfigHandler } from "./plugin/default-config-handler"
import { createClaudeCodeHooksHook } from "./hooks/claude-code-hooks-hook"

// 统一公开新 package 的稳定 API，避免调用方直接依赖内部目录结构。
export {
  createClaudeCodeCompatPlugin,
  createClaudeCodeCompatPluginModule,
} from "./plugin/server"
export { mergeClaudeCodeCompatHooks } from "./plugin/interface"
export {
  ClaudeCodeCompatConfigSchema,
  type ClaudeCodeCompatConfig,
} from "./config/schema"
export {
  getClaudeCodeCompatConfig,
  parseClaudeCodeCompatConfig,
} from "./config/load-config"
export {
  getSystemMcpServerNames,
  loadMcpConfigs,
} from "./loaders/mcp/loader"
export {
  discoverInstalledPlugins,
  loadPluginCommands,
} from "./loaders/plugins"
export type {
  McpServerConfig,
} from "./loaders/mcp/types"
export type {
  CommandDefinition,
  LoadedPlugin,
  PluginLoadResult,
} from "./loaders/plugins/types"
export type {
  ClaudeCodeCompatPluginFactoryArgs,
  ClaudeCodeCompatPluginModule,
} from "./types"

const defaultPluginModule = createClaudeCodeCompatPluginModule({
  id: "claude-code-compat",
  createHooks: (input, config) => {
    if (config.hooks === false) {
      return {
        config: createDefaultConfigHandler({
          directory: input.directory,
          pluginConfig: config,
        }),
      }
    }

    return {
      config: createDefaultConfigHandler({
        directory: input.directory,
        pluginConfig: config,
      }),
      ...createClaudeCodeHooksHook(input, {}),
    }
  },
})

export default defaultPluginModule