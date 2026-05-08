type CommandSource = "claude-code" | "opencode"

// Claude 兼容 command/skill 当前不把 model 字段直接透传给宿主，
// 这样可以保持与原兼容行为一致，避免宿主对未知模型值做额外分支。
export function sanitizeModelField(
  model: unknown,
  source: CommandSource = "claude-code",
): string | undefined {
  if (source === "claude-code") {
    return undefined
  }

  if (typeof model === "string" && model.trim().length > 0) {
    return model.trim()
  }

  return undefined
}