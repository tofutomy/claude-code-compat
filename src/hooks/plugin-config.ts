const isWindows = process.platform === "win32"

// hooks 执行配置保持极小：这里只保留当前 handler 层会依赖的默认 shell 行为。
// 后续如果命令执行器一起迁入，可以继续在这里扩展。
export const DEFAULT_HOOK_PLUGIN_CONFIG = {
  forceZsh: !isWindows,
  zshPath: "/bin/zsh",
}