import { existsSync, readdirSync, readFileSync } from "node:fs"
import { basename, join } from "node:path"

import { isMarkdownFile } from "../../shared/file-utils"
import { parseFrontmatter } from "../../shared/frontmatter"
import { log } from "../../shared/logger"
import { parseToolsConfig } from "../../shared/parse-tools-config"
import { mapClaudeModelToOpenCode } from "../agents/claude-model-mapper"
import type { AgentFrontmatter, ClaudeCodeAgentConfig } from "../agents/types"

interface PluginAgentSource {
  name: string
  agentsDir?: string
}

export function loadPluginAgents(plugins: PluginAgentSource[]): Record<string, ClaudeCodeAgentConfig> {
  const agents: Record<string, ClaudeCodeAgentConfig> = {}

  for (const plugin of plugins) {
    if (!plugin.agentsDir || !existsSync(plugin.agentsDir)) {
      continue
    }

    const entries = readdirSync(plugin.agentsDir, { withFileTypes: true })

    for (const entry of entries) {
      if (!isMarkdownFile(entry)) {
        continue
      }

      const agentPath = join(plugin.agentsDir, entry.name)
      const agentName = basename(entry.name, ".md")
      const namespacedName = `${plugin.name}:${agentName}`

      try {
        const content = readFileSync(agentPath, "utf-8")
        const { data, body } = parseFrontmatter<AgentFrontmatter>(content)

        const mappedModelOverride = mapClaudeModelToOpenCode(data.model)
        const modelString = mappedModelOverride
          ? `${mappedModelOverride.providerID}/${mappedModelOverride.modelID}`
          : undefined

        const config: ClaudeCodeAgentConfig = {
          description: `(plugin: ${plugin.name}) ${data.description || ""}`,
          mode: data.mode ?? "subagent",
          prompt: body.trim(),
          ...(modelString ? { model: modelString } : {}),
        }

        const toolsConfig = parseToolsConfig(data.tools)
        if (toolsConfig) {
          config.tools = toolsConfig
        }

        agents[namespacedName] = config
        log(`Loaded plugin agent: ${namespacedName}`, { path: agentPath })
      } catch (error) {
        log(`Failed to load plugin agent: ${agentPath}`, error)
      }
    }
  }

  return agents
}