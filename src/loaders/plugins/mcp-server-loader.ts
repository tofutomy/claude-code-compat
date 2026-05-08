import { existsSync } from "node:fs"
import { readFile } from "node:fs/promises"

import { log } from "../../shared/logger"
import { expandEnvVarsInObject } from "../mcp/env-expander"
import { shouldLoadMcpServer } from "../mcp/scope-filter"
import { transformMcpServer } from "../mcp/transformer"
import type { ClaudeCodeMcpConfig, McpServerConfig } from "../mcp/types"
import { resolvePluginPaths } from "./plugin-path-resolver"
import type { LoadedPlugin } from "./types"

export async function loadPluginMcpServers(
  plugins: LoadedPlugin[],
): Promise<Record<string, McpServerConfig>> {
  const servers: Record<string, McpServerConfig> = {}
  const cwd = process.cwd()

  for (const plugin of plugins) {
    if (!plugin.mcpPath || !existsSync(plugin.mcpPath)) {
      continue
    }

    try {
      const content = await readFile(plugin.mcpPath, "utf-8")
      let config = JSON.parse(content) as ClaudeCodeMcpConfig

      config = resolvePluginPaths(config, plugin.installPath)
      config = expandEnvVarsInObject(config)

      if (!config.mcpServers) {
        continue
      }

      for (const [name, serverConfig] of Object.entries(config.mcpServers)) {
        if (!shouldLoadMcpServer(serverConfig, cwd)) {
          log(`Skipping local plugin MCP server "${name}" outside current cwd`, {
            path: plugin.mcpPath,
            projectPath: serverConfig.projectPath,
            cwd,
          })
          continue
        }

        if (serverConfig.disabled) {
          log(`Skipping disabled MCP server "${name}" from plugin ${plugin.name}`)
          continue
        }

        try {
          const transformed = transformMcpServer(name, serverConfig)
          servers[`${plugin.name}:${name}`] = transformed

          log(`Loaded plugin MCP server: ${plugin.name}:${name}`, {
            path: plugin.mcpPath,
          })
        } catch (error) {
          log(`Failed to transform plugin MCP server "${name}"`, error)
        }
      }
    } catch (error) {
      log(`Failed to load plugin MCP config: ${plugin.mcpPath}`, error)
    }
  }

  return servers
}