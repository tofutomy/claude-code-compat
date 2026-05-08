// tools 字段允许使用逗号分隔字符串或字符串数组。
// 输出统一折叠成小写布尔表，方便宿主快速判断某个工具是否启用。
export function parseToolsConfig(toolsValue: unknown): Record<string, boolean> | undefined {
  if (!toolsValue) {
    return undefined
  }

  let items: string[]
  if (typeof toolsValue === "string") {
    items = toolsValue.split(",").map((tool) => tool.trim()).filter(Boolean)
  } else if (Array.isArray(toolsValue)) {
    items = toolsValue
      .filter((tool) => typeof tool === "string" && tool.trim().length > 0)
      .map((tool) => (tool as string).trim())
  } else {
    return undefined
  }

  if (items.length === 0) {
    return undefined
  }

  const result: Record<string, boolean> = {}
  for (const tool of items) {
    result[tool.toLowerCase()] = true
  }

  return result
}