import type { PluginInput } from "@opencode-ai/plugin"

import { log } from "../shared/logger"
import {
  ClaudeCodeCompatConfigSchema,
  type ClaudeCodeCompatConfig,
} from "./schema"

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

export function parseClaudeCodeCompatConfig(
  rawConfig: unknown,
  source = "claude-code-compat config",
): ClaudeCodeCompatConfig {
  // 配置解析失败时返回空对象而不是抛错，
  // 这样独立包可以逐步接入，不会因为宿主额外字段直接中断加载流程。
  const result = ClaudeCodeCompatConfigSchema.safeParse(rawConfig)
  if (!result.success) {
    log("[config] invalid claude-code-compat config", {
      source,
      issues: result.error.issues.map((issue) => ({
        path: issue.path.join("."),
        message: issue.message,
      })),
    })
    return {}
  }

  return result.data
}

export function getClaudeCodeCompatConfig(
  rawConfig: unknown,
): ClaudeCodeCompatConfig {
  // 同时兼容两种输入：
  // 1. 整个宿主配置对象
  // 2. 已经提取出来的 claude_code 子配置
  if (!isRecord(rawConfig)) {
    return {}
  }

  if (isRecord(rawConfig.claude_code)) {
    return parseClaudeCodeCompatConfig(rawConfig.claude_code, "host config claude_code")
  }

  return parseClaudeCodeCompatConfig(rawConfig, "host config")
}

export function getClaudeCodeCompatConfigFromPluginInput(
  _input: PluginInput,
  rawConfig?: unknown,
): ClaudeCodeCompatConfig {
  // 这个函数先保留签名位，后续如果要从宿主 input 中读取运行时配置，
  // 可以直接在这里扩展，而不用改上层工厂接口。
  return getClaudeCodeCompatConfig(rawConfig)
}