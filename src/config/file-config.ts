import { existsSync, readFileSync } from "node:fs"
import { join } from "node:path"

import { parseJsoncSafe } from "../shared/jsonc-parser"
import { log } from "../shared/logger"
import { getOpenCodeConfigDir } from "../shared/opencode-config-dir"
import {
  parseClaudeCodeCompatConfig,
} from "./load-config"
import type { ClaudeCodeCompatConfig } from "./schema"

const CONFIG_BASENAME = "claude-code-compat"

interface ConfigFileDetectionResult {
  path: string
  format: "json" | "jsonc" | "none"
}

function detectConfigFile(basePath: string): ConfigFileDetectionResult {
  const jsoncPath = `${basePath}.jsonc`
  const jsonPath = `${basePath}.json`

  if (existsSync(jsoncPath)) {
    return { path: jsoncPath, format: "jsonc" }
  }

  if (existsSync(jsonPath)) {
    return { path: jsonPath, format: "json" }
  }

  return { path: jsonPath, format: "none" }
}

function readConfigFile(configPath: string): ClaudeCodeCompatConfig {
  if (!existsSync(configPath)) {
    return {}
  }

  try {
    const content = readFileSync(configPath, "utf-8")
    const parseResult = parseJsoncSafe<Record<string, unknown>>(content)
    if (!parseResult.data) {
      log("[config] failed to parse claude-code-compat config file", {
        path: configPath,
        errors: parseResult.errors,
      })
      return {}
    }

    return parseClaudeCodeCompatConfig(parseResult.data, `config file ${configPath}`)
  } catch (error) {
    log("[config] failed to read claude-code-compat config file", {
      path: configPath,
      error,
    })
    return {}
  }
}

export function getClaudeCodeCompatConfigPaths(directory: string): {
  user: ConfigFileDetectionResult
  project: ConfigFileDetectionResult
} {
  const userConfigDir = getOpenCodeConfigDir({ binary: "opencode" })

  return {
    user: detectConfigFile(join(userConfigDir, CONFIG_BASENAME)),
    project: detectConfigFile(join(directory, ".opencode", CONFIG_BASENAME)),
  }
}

export function loadClaudeCodeCompatFileConfig(directory: string): ClaudeCodeCompatConfig {
  const configPaths = getClaudeCodeCompatConfigPaths(directory)
  const userConfig = readConfigFile(configPaths.user.path)
  const projectConfig = readConfigFile(configPaths.project.path)

  return {
    ...userConfig,
    ...projectConfig,
  }
}