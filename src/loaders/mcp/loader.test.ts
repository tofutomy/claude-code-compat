import { afterEach, describe, expect, test } from "bun:test"
import { mkdirSync, rmSync, writeFileSync } from "node:fs"
import { join } from "node:path"

const tempRoot = join(process.cwd(), ".tmp-mcp-loader-test")
const originalCwd = process.cwd()
const originalUserProfile = process.env.USERPROFILE
const originalHome = process.env.HOME
const originalClaudeConfigDir = process.env.CLAUDE_CONFIG_DIR

async function importFreshLoaderModule(): Promise<typeof import("./loader")> {
  return import(`./loader?test=${Date.now()}-${Math.random()}`)
}

afterEach(() => {
  process.chdir(originalCwd)
  rmSync(tempRoot, { recursive: true, force: true })

  if (originalUserProfile === undefined) {
    delete process.env.USERPROFILE
  } else {
    process.env.USERPROFILE = originalUserProfile
  }

  if (originalHome === undefined) {
    delete process.env.HOME
  } else {
    process.env.HOME = originalHome
  }

  if (originalClaudeConfigDir === undefined) {
    delete process.env.CLAUDE_CONFIG_DIR
  } else {
    process.env.CLAUDE_CONFIG_DIR = originalClaudeConfigDir
  }
})

describe("loadMcpConfigs", () => {
  test("#given mcp default false and override true #when loading configs #then it loads only the overridden server", async () => {
    const projectDir = join(tempRoot, "project")

    mkdirSync(projectDir, { recursive: true })
    writeFileSync(
      join(projectDir, ".mcp.json"),
      JSON.stringify({
        mcpServers: {
          websearch: { command: "node", args: ["websearch.js"] },
          context7: { command: "node", args: ["context7.js"] },
        },
      }, null, 2),
    )

    process.env.USERPROFILE = tempRoot
    process.env.HOME = tempRoot
    process.env.CLAUDE_CONFIG_DIR = join(tempRoot, ".claude")
    process.chdir(projectDir)

    const { loadMcpConfigs } = await importFreshLoaderModule()
    const result = await loadMcpConfigs({
      defaultMcpEnabled: false,
      mcpOverride: {
        websearch: true,
      },
    })

    expect(Object.keys(result.servers)).toEqual(["websearch"])
  })

  test("#given mcp file marks a server disabled and override is true #when loading configs #then override wins", async () => {
    const projectDir = join(tempRoot, "project")

    mkdirSync(projectDir, { recursive: true })
    writeFileSync(
      join(projectDir, ".mcp.json"),
      JSON.stringify({
        mcpServers: {
          context7: {
            command: "node",
            args: ["context7.js"],
            disabled: true,
          },
        },
      }, null, 2),
    )

    process.env.USERPROFILE = tempRoot
    process.env.HOME = tempRoot
    process.env.CLAUDE_CONFIG_DIR = join(tempRoot, ".claude")
    process.chdir(projectDir)

    const { loadMcpConfigs } = await importFreshLoaderModule()
    const result = await loadMcpConfigs({
      defaultMcpEnabled: false,
      mcpOverride: {
        context7: true,
      },
    })

    expect(Object.keys(result.servers)).toEqual(["context7"])
  })
})