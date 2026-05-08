import { existsSync, readFileSync } from "node:fs"
import { readFile } from "node:fs/promises"
import { homedir } from "node:os"
import { join } from "node:path"

import { getClaudeConfigDir } from "../../shared/claude-config-dir"
import { log } from "../../shared/logger"
import { shouldLoadMcpServer } from "./scope-filter"
import { transformMcpServer } from "./transformer"
import type {
  ClaudeCodeMcpConfig,
  LoadedMcpServer,
  McpLoadResult,
  McpScope,
} from "./types"

interface McpConfigPath {
  path: string
  scope: McpScope
}

export interface McpLoaderOptions {
  defaultMcpEnabled?: boolean
  mcpOverride?: Record<string, boolean>
}

function getMcpConfigPaths(): McpConfigPath[] {
  // 保持和 Claude Code 现有查找顺序一致：
  // 用户级 -> Claude 配置目录 -> 项目根 -> 项目本地 .claude 目录。
  const claudeConfigDir = getClaudeConfigDir()
  const cwd = process.cwd()

  return [
    { path: join(homedir(), ".claude.json"), scope: "user" },
    { path: join(claudeConfigDir, ".mcp.json"), scope: "user" },
    { path: join(cwd, ".mcp.json"), scope: "project" },
    { path: join(cwd, ".claude", ".mcp.json"), scope: "local" },
  ]
}

async function loadMcpConfigFile(
  filePath: string,
): Promise<ClaudeCodeMcpConfig | null> {
  if (!existsSync(filePath)) {
    return null
  }

  try {
    const content = await readFile(filePath, "utf-8")
    return JSON.parse(content) as ClaudeCodeMcpConfig
  } catch (error) {
    log(`Failed to load MCP config from ${filePath}`, error)
    return null
  }
}

export function getSystemMcpServerNames(): Set<string> {
  // 这个函数只关心“系统最终可见的 server 名称集合”，
  // 用于快速判断哪些 MCP 名字已经被 Claude 风格配置声明过。
  const names = new Set<string>()
  const paths = getMcpConfigPaths()
  const cwd = process.cwd()

  for (const { path } of paths) {
    if (!existsSync(path)) {
      continue
    }

    try {
      const content = readFileSync(path, "utf-8")
      const config = JSON.parse(content) as ClaudeCodeMcpConfig
      if (!config?.mcpServers) {
        continue
      }

      for (const [name, serverConfig] of Object.entries(config.mcpServers)) {
        if (serverConfig.disabled) {
          names.delete(name)
          continue
        }

        if (!shouldLoadMcpServer(serverConfig, cwd)) {
          continue
        }

        names.add(name)
      }
    } catch {
      continue
    }
  }

  return names
}

export async function loadMcpConfigs(
  options?: McpLoaderOptions,
): Promise<McpLoadResult> {
  // 这里按路径顺序依次加载，后面的同名配置会覆盖前面的结果，
  // 和当前主包行为保持一致，减少迁移期间的语义变化。
  const servers: McpLoadResult["servers"] = {}
  const loadedServers: LoadedMcpServer[] = []
  const paths = getMcpConfigPaths()
  const defaultMcpEnabled = options?.defaultMcpEnabled ?? true
  const mcpOverride = options?.mcpOverride
  const cwd = process.cwd()

  for (const { path, scope } of paths) {
    const config = await loadMcpConfigFile(path)
    if (!config?.mcpServers) {
      continue
    }

    for (const [name, serverConfig] of Object.entries(config.mcpServers)) {
      const overrideValue = mcpOverride?.[name]
      const isEnabled = overrideValue ?? defaultMcpEnabled

      if (!isEnabled) {
        log(`Skipping MCP "${name}" (disabled by default or mcp_override)`, { path })
        continue
      }

      if (!shouldLoadMcpServer(serverConfig, cwd)) {
        log(`Skipping MCP server "${name}" because local scope does not match cwd`, {
          path,
          projectPath: serverConfig.projectPath,
          cwd,
        })
        continue
      }

      if (serverConfig.disabled && overrideValue !== true) {
        log(`Disabling MCP server "${name}"`, { path })
        delete servers[name]

        const existingIndex = loadedServers.findIndex((server) => server.name === name)
        if (existingIndex !== -1) {
          loadedServers.splice(existingIndex, 1)
          log(`Removed previously loaded MCP server "${name}"`, { path })
        }

        continue
      }

      try {
        const transformed = transformMcpServer(name, serverConfig)
        servers[name] = transformed

        const existingIndex = loadedServers.findIndex((server) => server.name === name)
        if (existingIndex !== -1) {
          loadedServers.splice(existingIndex, 1)
        }

        loadedServers.push({ name, scope, config: transformed })

        log(`Loaded MCP server "${name}" from ${scope}`, { path })
      } catch (error) {
        log(`Failed to transform MCP server "${name}"`, error)
      }
    }
  }

  return { servers, loadedServers }
}

export function formatLoadedServersForToast(
  loadedServers: LoadedMcpServer[],
): string {
  // 这里只负责展示层字符串，不参与配置解析，
  // 让调用方可以在 toast、日志或调试输出里复用同一份格式。
  if (loadedServers.length === 0) {
    return ""
  }

  return loadedServers
    .map((server) => `${server.name} (${server.scope})`)
    .join(", ")
}