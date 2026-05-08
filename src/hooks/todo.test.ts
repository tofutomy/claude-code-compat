import { afterEach, describe, expect, test } from "bun:test"
import { mkdirSync, rmSync, writeFileSync } from "node:fs"
import { join } from "node:path"

const tempRoot = join(process.cwd(), ".tmp-claude-code-compat-todo-test")

afterEach(() => {
  rmSync(tempRoot, { recursive: true, force: true })
  delete process.env.OPENCODE_CONFIG_DIR
})

async function importFreshTodoModule(): Promise<typeof import("./todo")> {
  return import(`./todo?test=${Date.now()}-${Math.random()}`)
}

describe("todo storage", () => {
  test("#given opencode config dir #when resolving todo path #then it stores todos under the plugin-specific opencode directory", async () => {
    process.env.OPENCODE_CONFIG_DIR = join(tempRoot, "opencode")

    const { getTodoPath } = await importFreshTodoModule()
    const todoPath = getTodoPath("session-123")

    expect(todoPath).toContain(join("opencode", "claude-code-compat", "todos"))
    expect(todoPath.endsWith("session-123-agent-session-123.json")).toBe(true)
  })

  test("#given invalid object todo file #when loading todos #then it rejects the malformed payload", async () => {
    process.env.OPENCODE_CONFIG_DIR = join(tempRoot, "opencode")

    const { getTodoPath, loadTodoFile } = await importFreshTodoModule()
    const todoPath = getTodoPath("session-123")

    mkdirSync(join(tempRoot, "opencode", "claude-code-compat", "todos"), { recursive: true })
    writeFileSync(
      todoPath,
      JSON.stringify({ session_id: "session-123", items: [{ broken: true }] }, null, 2),
    )

    expect(loadTodoFile("session-123")).toBeNull()
  })

  test("#given Claude-format todo array #when loading todos #then it converts the legacy payload into a TodoFile", async () => {
    process.env.OPENCODE_CONFIG_DIR = join(tempRoot, "opencode")

    const { getTodoPath, loadTodoFile } = await importFreshTodoModule()
    const todoPath = getTodoPath("session-123")

    mkdirSync(join(tempRoot, "opencode", "claude-code-compat", "todos"), { recursive: true })
    writeFileSync(
      todoPath,
      JSON.stringify([
        {
          content: "Review publish flow",
          status: "pending",
          activeForm: "Review publish flow",
        },
      ], null, 2),
    )

    const loaded = loadTodoFile("session-123")

    expect(loaded?.session_id).toBe("session-123")
    expect(loaded?.items).toHaveLength(1)
    expect(loaded?.items[0].content).toBe("Review publish flow")
    expect(loaded?.items[0].status).toBe("pending")
  })
})