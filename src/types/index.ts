import type { Hooks, Plugin, PluginInput } from "@opencode-ai/plugin"

import type { ClaudeCodeCompatConfig } from "../config/schema"

export type { CommandDefinition, CommandFrontmatter, HandoffDefinition } from "./command"
export type { SkillMetadata } from "./skill"

// 这里定义的是独立包和宿主之间的最小契约：
// 宿主只需要给出“如何解析配置”和“如何创建 hooks”，
// 独立包就能生成一个可注册的插件模块。
export interface ClaudeCodeCompatPluginFactoryArgs {
  resolveConfig?: (input: PluginInput) => ClaudeCodeCompatConfig
  createHooks: (
    input: PluginInput,
    config: ClaudeCodeCompatConfig,
  ) => Hooks | Promise<Hooks>
}

export interface ClaudeCodeCompatPluginModule {
  id: string
  server: Plugin
}