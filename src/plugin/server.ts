import type { Hooks, Plugin, PluginInput, PluginModule } from "@opencode-ai/plugin"

import { loadClaudeCodeCompatFileConfig } from "../config/file-config"
import { getClaudeCodeCompatConfig } from "../config/load-config"
import type { ClaudeCodeCompatConfig } from "../config/schema"
import type { ClaudeCodeCompatPluginFactoryArgs, ClaudeCodeCompatPluginModule } from "../types"

export function createClaudeCodeCompatPlugin(
  args: ClaudeCodeCompatPluginFactoryArgs,
): Plugin {
  // 这个工厂只做两件事：解析配置，调用外部提供的 hook 创建函数。
  // 这样后续迁移 hook 实现时，不需要反复改插件入口层。
  return async (input: PluginInput, _options): Promise<Hooks> => {
    const fileConfig = loadClaudeCodeCompatFileConfig(input.directory)
    const resolvedConfig = args.resolveConfig?.(input) ?? {}
    const config = getClaudeCodeCompatConfig({
      ...fileConfig,
      ...resolvedConfig,
    })
    return args.createHooks(input, config)
  }
}

export function createClaudeCodeCompatPluginModule(
  args: ClaudeCodeCompatPluginFactoryArgs & { id?: string },
): ClaudeCodeCompatPluginModule {
  // 保持和宿主 PluginModule 兼容，但默认 id 不再使用主包名字，
  // 避免后续独立发布时和主插件混淆。
  const server = createClaudeCodeCompatPlugin(args)

  return {
    id: args.id ?? "claude-code-compat",
    server,
  } satisfies PluginModule
}

export type { ClaudeCodeCompatConfig }