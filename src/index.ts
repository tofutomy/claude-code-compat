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
// 先公开 MCP 相关能力，后续继续追加 plugins、agents、hooks 的真实实现。
export {
  formatLoadedServersForToast,
  getSystemMcpServerNames,
  loadMcpConfigs,
} from "./loaders/mcp/loader"
export {
  expandEnvVars,
  expandEnvVarsInObject,
} from "./loaders/mcp/env-expander"
export {
  getAllowedMcpEnvVars,
  isAllowedMcpEnvVar,
  isSensitiveMcpEnvVar,
  resetAdditionalAllowedMcpEnvVars,
  setAdditionalAllowedMcpEnvVars,
} from "./loaders/mcp/configure-allowed-env-vars"
export { transformMcpServer } from "./loaders/mcp/transformer"
export { shouldLoadMcpServer } from "./loaders/mcp/scope-filter"
export {
  clearPluginCommandComponentsCache,
  discoverInstalledPlugins,
  loadPluginAgents,
  loadPluginCommandComponents,
  loadPluginCommands,
  loadPluginHooksConfigs,
  loadPluginMcpServers,
  loadPluginSkillsAsCommands,
} from "./loaders/plugins"
export {
  loadAgentDefinitions,
  loadOpencodeConfigAgents,
  loadOpencodeGlobalAgents,
  loadOpencodeProjectAgents,
  loadProjectAgents,
  loadUserAgents,
  parseJsonAgentFile,
  parseMarkdownAgentFile,
} from "./loaders/agents"
export { mapClaudeModelToOpenCode } from "./loaders/agents/claude-model-mapper"
export {
  clearClaudeHooksConfigCache,
  getClaudeSettingsPaths,
  loadClaudeHooksConfig,
} from "./hooks/config"
export {
  clearPluginExtendedConfigCache,
  isHookCommandDisabled,
  loadPluginExtendedConfig,
} from "./hooks/config-loader"
export { DEFAULT_HOOK_PLUGIN_CONFIG } from "./hooks/plugin-config"
export { createClaudeCodeHooksHook } from "./hooks/claude-code-hooks-hook"
export {
  appendTranscriptEntry,
  buildTranscriptFromSession,
  clearTranscriptCache,
  deleteTempTranscript,
  getTranscriptPath,
  hasTranscriptCacheEntry,
} from "./hooks/transcript"
export {
  cacheToolInput,
  clearToolInputCache,
  getToolInput,
  stopToolInputCacheCleanup,
} from "./hooks/tool-input-cache"
export {
  clearAllSessionHookState,
  clearSessionHookState,
  sessionErrorState,
  sessionFirstMessageProcessed,
  sessionInterruptState,
} from "./hooks/session-hook-state"
export {
  deleteTodoFile,
  getTodoPath,
  loadTodoFile,
  saveOpenCodeTodos,
  saveTodoFile,
} from "./hooks/todo"
export {
  dispatchHook,
  getHookIdentifier,
} from "./hooks/dispatch-hook"
export {
  executeHttpHook,
  interpolateEnvVars,
} from "./hooks/execute-http-hook"
export { executePreToolUseHooks } from "./hooks/pre-tool-use"
export { executePostToolUseHooks } from "./hooks/post-tool-use"
export { executeUserPromptSubmitHooks } from "./hooks/user-prompt-submit"
export {
  executeStopHooks,
  getStopHookActive,
  setStopHookActive,
} from "./hooks/stop"
export { executePreCompactHooks } from "./hooks/pre-compact"
export { isHookDisabled } from "./shared/hook-disabled"
export type {
  ClaudeCodeMcpConfig,
  ClaudeCodeMcpServer,
  LoadedMcpServer,
  McpLoadResult,
  McpLocalConfig,
  McpOAuthConfig,
  McpRemoteConfig,
  McpScope,
  McpServerConfig,
} from "./loaders/mcp/types"
export type {
  ClaudeHookEvent,
  ClaudeHooksConfig,
  HookAction,
  HookCommand,
  HookHttp,
  HookMatcher,
  PluginExtendedConfig,
  DisabledHooksConfig,
  PluginHookConfig,
  TodoFile,
  TodoItem,
  ClaudeCodeTodoItem,
  TranscriptEntry,
  PreToolUseInput,
  PostToolUseInput,
  UserPromptSubmitInput,
  StopInput,
  PreCompactInput,
  PreToolUseOutput,
  PostToolUseOutput,
  StopOutput,
  PreCompactOutput,
  PermissionDecision,
} from "./hooks/types"
export type {
  ClaudeHooksContextCollector,
  ClaudeHooksHookFactoryResult,
} from "./hooks/host-interfaces"
export type {
  AgentFrontmatter,
  AgentJsonDefinition,
  AgentScope,
  ClaudeCodeAgentConfig,
  LoadedAgent,
} from "./loaders/agents/types"
export type {
  ClaudeSettings,
  CommandDefinition,
  CommandFrontmatter,
  LoadedPlugin,
  PluginComponentsCommandResult,
  PluginRuntimeComponentsResult,
  PluginInstallation,
  PluginLoadError,
  PluginLoaderOptions,
  PluginManifest,
  PluginScope,
  SkillMetadata,
} from "./loaders/plugins/types"
export {
  CLAUDE_CODE_COMPAT_HOOK_NAMES,
  isClaudeCodeCompatHookName,
  type ClaudeCodeCompatHookName,
} from "./hooks"
// 类型单独导出，方便主包回接和测试时只依赖契约层。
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