// 先把独立包打算承接的 Claude 兼容 hook 名称固定下来，
// 这样后面迁移实现时，入口、测试和文档都围绕同一份边界工作。
export const CLAUDE_CODE_COMPAT_HOOK_NAMES = [
  "chat.message",
  "event",
  "tool.execute.before",
  "tool.execute.after",
  "experimental.chat.messages.transform",
  "experimental.session.compacting",
] as const

const CLAUDE_CODE_COMPAT_HOOK_NAME_SET = new Set<string>(CLAUDE_CODE_COMPAT_HOOK_NAMES)

export type ClaudeCodeCompatHookName =
  (typeof CLAUDE_CODE_COMPAT_HOOK_NAMES)[number]

export function isClaudeCodeCompatHookName(
  hookName: string,
): hookName is ClaudeCodeCompatHookName {
  return CLAUDE_CODE_COMPAT_HOOK_NAME_SET.has(hookName)
}

export * from "./types"
export * from "./config"
export * from "./config-loader"
export * from "./plugin-config"
export * from "./execute-http-hook"
export * from "./dispatch-hook"
export * from "./pre-tool-use"
export * from "./post-tool-use"
export * from "./user-prompt-submit"
export * from "./stop"
export * from "./pre-compact"
export * from "./host-interfaces"
export * from "./claude-code-hooks-hook"