import { log } from "../../shared/logger"
import { loadOpencodeConfigAgents, loadOpencodeGlobalAgents, loadOpencodeProjectAgents, loadProjectAgents, loadUserAgents } from "../agents"
import { loadPluginAgents } from "./agent-loader"
import { discoverInstalledPlugins } from "./discovery"
import { loadPluginCommands } from "./command-loader"
import { loadPluginSkillsAsCommands } from "./skill-loader"
import type {
  PluginComponentsCommandResult,
  PluginLoaderOptions,
} from "./types"

interface PluginCommandComponentLoadDeps {
  discoverInstalledPlugins: typeof discoverInstalledPlugins
  loadPluginCommands: typeof loadPluginCommands
  loadPluginSkillsAsCommands: typeof loadPluginSkillsAsCommands
  loadPluginAgents: typeof loadPluginAgents
  loadUserAgents: typeof loadUserAgents
  loadProjectAgents: typeof loadProjectAgents
  loadOpencodeGlobalAgents: typeof loadOpencodeGlobalAgents
  loadOpencodeProjectAgents: typeof loadOpencodeProjectAgents
  readOpencodeConfigAgents: typeof loadOpencodeConfigAgents
}

const cachedResultsByKey = new Map<string, PluginComponentsCommandResult>()

const defaultDeps: PluginCommandComponentLoadDeps = {
  discoverInstalledPlugins,
  loadPluginCommands,
  loadPluginSkillsAsCommands,
  loadPluginAgents,
  loadUserAgents,
  loadProjectAgents,
  loadOpencodeGlobalAgents,
  loadOpencodeProjectAgents,
  readOpencodeConfigAgents: loadOpencodeConfigAgents,
}

function cloneResult(result: PluginComponentsCommandResult): PluginComponentsCommandResult {
  return structuredClone(result)
}

function isClaudeCodePluginsDisabled(): boolean {
  const disableFlag = process.env.OPENCODE_DISABLE_CLAUDE_CODE
  const disablePluginsFlag = process.env.OPENCODE_DISABLE_CLAUDE_CODE_PLUGINS
  return disableFlag === "true" || disableFlag === "1" || disablePluginsFlag === "true" || disablePluginsFlag === "1"
}

function getCacheKey(options?: PluginLoaderOptions): string {
  const overrideEntries = Object.entries(options?.enabledPluginsOverride ?? {})
    .sort(([leftKey], [rightKey]) => leftKey.localeCompare(rightKey))

  return JSON.stringify({
    defaultPluginEnabled: options?.defaultPluginEnabled ?? true,
    enabledPluginsOverride: overrideEntries,
    pluginsHomeOverride: options?.pluginsHomeOverride ?? null,
  })
}

export function clearPluginCommandComponentsCache(): void {
  cachedResultsByKey.clear()
}

async function loadPluginCommandComponentsInternal(
  options?: PluginLoaderOptions,
  deps: PluginCommandComponentLoadDeps = defaultDeps,
): Promise<PluginComponentsCommandResult> {
  if (isClaudeCodePluginsDisabled()) {
    log("Claude Code plugin loading disabled via OPENCODE_DISABLE_CLAUDE_CODE env var")
    return {
      commands: {},
      skills: {},
      agents: {},
      plugins: [],
      errors: [],
    }
  }

  const cacheKey = getCacheKey(options)
  const cachedResult = cachedResultsByKey.get(cacheKey)
  if (cachedResult) {
    return cloneResult(cachedResult)
  }

  const { plugins, errors } = deps.discoverInstalledPlugins(options)
  const commands = deps.loadPluginCommands(plugins)
  const skills = deps.loadPluginSkillsAsCommands(plugins)
  const agents = {
    ...deps.loadPluginAgents(plugins),
    ...deps.loadUserAgents(),
    ...deps.loadProjectAgents(),
    ...deps.loadOpencodeGlobalAgents(),
    ...deps.loadOpencodeProjectAgents(),
    ...deps.readOpencodeConfigAgents(process.cwd()),
  }

  log(`Loaded ${plugins.length} plugins with ${Object.keys(commands).length} commands, ${Object.keys(skills).length} skills, and ${Object.keys(agents).length} agents`)

  const result: PluginComponentsCommandResult = {
    commands,
    skills,
    agents,
    plugins,
    errors,
  }

  cachedResultsByKey.set(cacheKey, cloneResult(result))
  return cloneResult(result)
}

// 这个聚合器服务“独立包单独消费”场景：
// command、skill 和 plugin/global/project agents 都会在这里一起收拢。
export async function loadPluginCommandComponents(
  options?: PluginLoaderOptions,
): Promise<PluginComponentsCommandResult> {
  return loadPluginCommandComponentsInternal(options)
}