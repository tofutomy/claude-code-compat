import { afterEach, describe, expect, test } from "bun:test"
import { mkdirSync, rmSync, writeFileSync } from "node:fs"
import { join } from "node:path"

import {
  getClaudeCodeCompatConfigPaths,
  loadClaudeCodeCompatFileConfig,
} from "./file-config"

const tempRoot = join(process.cwd(), ".tmp-claude-code-compat-config-test")

afterEach(() => {
  rmSync(tempRoot, { recursive: true, force: true })
  delete process.env.OPENCODE_CONFIG_DIR
})

describe("claude-code-compat file config", () => {
  test("#given user and project configs #when loading file config #then project overrides user", () => {
    const userConfigDir = join(tempRoot, "user")
    const projectDir = join(tempRoot, "project")

    mkdirSync(userConfigDir, { recursive: true })
    mkdirSync(join(projectDir, ".opencode"), { recursive: true })

    process.env.OPENCODE_CONFIG_DIR = userConfigDir

    writeFileSync(
      join(userConfigDir, "claude-code-compat.json"),
      JSON.stringify({
        mcp: false,
        mcp_override: {
          websearch: false,
        },
        commands: false,
        skills: true,
      }, null, 2),
    )
    writeFileSync(
      join(projectDir, ".opencode", "claude-code-compat.jsonc"),
      `{
        // project wins
        "commands": true,
        "agents": false,
        "mcp_override": {
          "context7": false,
          "grep_app": true
        }
      }`,
    )

    const config = loadClaudeCodeCompatFileConfig(projectDir)

    expect(config.mcp).toBe(false)
    expect(config.commands).toBe(true)
    expect(config.skills).toBe(true)
    expect(config.agents).toBe(false)
    expect(config.mcp_override).toEqual({
      context7: false,
      grep_app: true,
    })
  })

  test("#given project directory #when resolving config paths #then it uses old locations with new basename", () => {
    process.env.OPENCODE_CONFIG_DIR = join(tempRoot, "user")

    const paths = getClaudeCodeCompatConfigPaths(join(tempRoot, "project"))

    expect(paths.user.path.endsWith("claude-code-compat.json")).toBe(true)
    expect(paths.project.path.endsWith(".opencode\\claude-code-compat.json")).toBe(true)
  })
})