import { homedir } from "node:os"
import { join } from "node:path"

export function getClaudeConfigDir(): string {
  // 允许通过环境变量覆盖 Claude 配置目录，
  // 这样测试和自定义宿主都能在不改用户真实目录的前提下复用逻辑。
  const envConfigDir = process.env.CLAUDE_CONFIG_DIR
  if (envConfigDir) {
    return envConfigDir
  }

  return join(homedir(), ".claude")
}