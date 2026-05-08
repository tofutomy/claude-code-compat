import { existsSync, readdirSync } from "node:fs"
import { join } from "node:path"

import { isMarkdownFile } from "../../shared/file-utils"
import { getClaudeConfigDir } from "../../shared/claude-config-dir"
import { getOpenCodeConfigDir } from "../../shared/opencode-config-dir"
import { parseMarkdownAgentFile } from "./agent-definitions-loader"
import type { AgentScope, ClaudeCodeAgentConfig, LoadedAgent } from "./types"

function loadAgentsFromDir(agentsDir: string, scope: AgentScope): LoadedAgent[] {
  if (!existsSync(agentsDir)) {
    return []
  }

  const entries = readdirSync(agentsDir, { withFileTypes: true })
  const agents: LoadedAgent[] = []

  for (const entry of entries) {
    if (!isMarkdownFile(entry)) {
      continue
    }

    const agentPath = join(agentsDir, entry.name)
    const agent = parseMarkdownAgentFile(agentPath, scope)
    if (agent) {
      agents.push(agent)
    }
  }

  return agents
}

function toAgentRecord(agents: LoadedAgent[]): Record<string, ClaudeCodeAgentConfig> {
  const result: Record<string, ClaudeCodeAgentConfig> = Object.create(null)
  for (const agent of agents) {
    result[agent.name] = agent.config
  }
  return result
}

export function loadUserAgents(): Record<string, ClaudeCodeAgentConfig> {
  return toAgentRecord(loadAgentsFromDir(join(getClaudeConfigDir(), "agents"), "user"))
}

export function loadProjectAgents(directory?: string): Record<string, ClaudeCodeAgentConfig> {
  return toAgentRecord(loadAgentsFromDir(join(directory ?? process.cwd(), ".claude", "agents"), "project"))
}

export function loadOpencodeGlobalAgents(): Record<string, ClaudeCodeAgentConfig> {
  const configDir = getOpenCodeConfigDir({ binary: "opencode" })
  return toAgentRecord(loadAgentsFromDir(join(configDir, "agents"), "opencode"))
}

export function loadOpencodeProjectAgents(directory?: string): Record<string, ClaudeCodeAgentConfig> {
  return toAgentRecord(loadAgentsFromDir(join(directory ?? process.cwd(), ".opencode", "agents"), "opencode-project"))
}