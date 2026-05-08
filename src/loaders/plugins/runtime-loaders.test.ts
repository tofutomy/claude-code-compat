import { afterEach, describe, expect, it } from "bun:test"
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { dirname, join } from "node:path"

import { loadPluginAgents } from "./agent-loader"
import { loadPluginCommands } from "./command-loader"
import { loadPluginHooksConfigs } from "./hook-loader"
import { loadPluginMcpServers } from "./mcp-server-loader"
import { loadPluginSkillsAsCommands } from "./skill-loader"
import type { LoadedPlugin } from "./types"

const createdDirs: string[] = []

function createTempPluginRoot(): string {
  const root = mkdtempSync(join(tmpdir(), "claude-code-compat-plugin-"))
  createdDirs.push(root)
  return root
}

function writeFile(path: string, content: string): void {
  mkdirSync(dirname(path), { recursive: true })
  writeFileSync(path, content, "utf-8")
}

function createLoadedPlugin(installPath: string): LoadedPlugin {
  return {
    name: "demo-plugin",
    version: "1.0.0",
    scope: "user",
    installPath,
    pluginKey: "demo-plugin@test",
    commandsDir: join(installPath, "commands"),
    skillsDir: join(installPath, "skills"),
    agentsDir: join(installPath, "agents"),
    hooksPath: join(installPath, "hooks", "hooks.json"),
    mcpPath: join(installPath, ".mcp.json"),
  }
}

afterEach(() => {
  for (const dir of createdDirs.splice(0)) {
    rmSync(dir, { recursive: true, force: true })
  }
})

describe("plugin runtime loaders", () => {
  it("loads command, skill, agent, hooks, and MCP components from a plugin root", async () => {
    // given
    const installPath = createTempPluginRoot()

    writeFile(
      join(installPath, "commands", "review.md"),
      [
        "---",
        "description: Review code carefully",
        "argument-hint: PR number or path",
        "---",
        "Inspect the requested change and summarize risks.",
      ].join("\n"),
    )

    writeFile(
      join(installPath, "skills", "deploy", "SKILL.md"),
      [
        "---",
        "name: deploy-skill",
        "description: Deploy service safely",
        "---",
        "Check @docs/runbook.md before deployment.",
      ].join("\n"),
    )

    writeFile(
      join(installPath, "agents", "triage.md"),
      [
        "---",
        "description: Triage incoming issues",
        "tools: Bash,Read",
        "model: sonnet",
        "---",
        "Classify the report and propose next steps.",
      ].join("\n"),
    )

    writeFile(
      join(installPath, "hooks", "hooks.json"),
      JSON.stringify({
        hooks: {
          PreToolUse: [
            {
              matcher: "Edit",
              hooks: [{ type: "command", command: "echo pre-tool" }],
            },
          ],
        },
      }),
    )

    writeFile(
      join(installPath, ".mcp.json"),
      JSON.stringify({
        mcpServers: {
          localdemo: {
            type: "stdio",
            command: "node",
            args: ["server.js"],
            env: { PLUGIN_ROOT: "${CLAUDE_PLUGIN_ROOT}" },
          },
        },
      }),
    )

    const plugin = createLoadedPlugin(installPath)

    // when
    const commands = loadPluginCommands([plugin])
    const skills = loadPluginSkillsAsCommands([plugin])
    const agents = loadPluginAgents([plugin])
    const hooksConfigs = loadPluginHooksConfigs([plugin])
    const mcpServers = await loadPluginMcpServers([plugin])

    // then
    expect(commands["demo-plugin:review"]).toBeDefined()
    expect(commands["demo-plugin:review"].description).toBe("(plugin: demo-plugin) Review code carefully")
    expect(commands["demo-plugin:review"].argumentHint).toBe("PR number or path")

    expect(skills["demo-plugin:deploy-skill"]).toBeDefined()
    expect(skills["demo-plugin:deploy-skill"].description).toBe("(plugin: demo-plugin - Skill) Deploy service safely")
    expect(skills["demo-plugin:deploy-skill"].template).toContain(join(installPath, "skills", "deploy", "docs", "runbook.md"))

    expect(agents["demo-plugin:triage"]).toBeDefined()
    expect(agents["demo-plugin:triage"].description).toBe("(plugin: demo-plugin) Triage incoming issues")
    expect(agents["demo-plugin:triage"].tools).toEqual({ bash: true, read: true })
    expect(agents["demo-plugin:triage"].model).toBe("anthropic/claude-sonnet-4-6")

    expect(hooksConfigs).toHaveLength(1)
    expect(hooksConfigs[0].hooks?.PreToolUse?.[0].matcher).toBe("Edit")

    expect(mcpServers["demo-plugin:localdemo"]).toEqual({
      type: "local",
      command: ["node", "server.js"],
      environment: { PLUGIN_ROOT: installPath },
      enabled: true,
    })
  })
})