import { describe, expect, test } from "bun:test"

import { createDefaultConfigHandler } from "./default-config-handler"

describe("default config handler", () => {
  test("#given default config handler #when applying config #then it injects compat surfaces", async () => {
    const handler = createDefaultConfigHandler({
      directory: process.cwd(),
      pluginConfig: {},
    })

    const config: Record<string, unknown> = {}

    await handler(config)

    expect(typeof config.agent).toBe("object")
    expect(typeof config.command).toBe("object")
    expect(typeof config.mcp).toBe("object")
  })
})