import { containsPath } from "../../shared/contains-path"
import type { ClaudeCodeMcpServer } from "./types"

export function shouldLoadMcpServer(
  server: Pick<ClaudeCodeMcpServer, "scope" | "projectPath">,
  cwd = process.cwd(),
): boolean {
  // 只有 local scope 需要做项目路径校验；
  // user 和 project scope 默认认为对当前 cwd 可见。
  if (server.scope !== "local") {
    return true
  }

  if (!server.projectPath) {
    return false
  }

  return containsPath(server.projectPath, cwd)
}