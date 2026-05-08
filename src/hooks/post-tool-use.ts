import { dispatchHook, getHookIdentifier } from "./dispatch-hook"
import { buildTranscriptFromSession, deleteTempTranscript } from "./transcript"
import { isHookCommandDisabled } from "./config-loader"
import type { ClaudeHooksConfig, PluginExtendedConfig, PostToolUseInput, PostToolUseOutput } from "./types"
import { log } from "../shared/logger"
import { findMatchingHooks } from "../shared/pattern-matcher"
import { objectToSnakeCase } from "../shared/snake-case"
import { transformToolName } from "../shared/tool-name"

export interface PostToolUseClient {
  session: {
    messages: (opts: { path: { id: string }; query?: { directory: string } }) => Promise<unknown>
  }
}

export interface PostToolUseContext {
  sessionId: string
  toolName: string
  toolInput: Record<string, unknown>
  toolOutput: Record<string, unknown>
  cwd: string
  transcriptPath?: string
  toolUseId?: string
  client?: PostToolUseClient
  permissionMode?: "default" | "plan" | "acceptEdits" | "bypassPermissions"
}

export interface PostToolUseResult {
  block: boolean
  reason?: string
  message?: string
  warnings?: string[]
  elapsedMs?: number
  hookName?: string
  toolName?: string
  additionalContext?: string
  continue?: boolean
  stopReason?: string
  suppressOutput?: boolean
  systemMessage?: string
}

export async function executePostToolUseHooks(
  ctx: PostToolUseContext,
  config: ClaudeHooksConfig | null,
  extendedConfig?: PluginExtendedConfig | null,
): Promise<PostToolUseResult> {
  if (!config) {
    return { block: false }
  }

  const transformedToolName = transformToolName(ctx.toolName)
  const matchers = findMatchingHooks(config, "PostToolUse", transformedToolName)
  if (matchers.length === 0) {
    return { block: false }
  }

  let tempTranscriptPath: string | null = null

  try {
    if (ctx.client) {
      tempTranscriptPath = await buildTranscriptFromSession(
        ctx.client,
        ctx.sessionId,
        ctx.cwd,
        ctx.toolName,
        ctx.toolInput,
      )
    }

    const stdinData: PostToolUseInput = {
      session_id: ctx.sessionId,
      transcript_path: tempTranscriptPath ?? ctx.transcriptPath,
      cwd: ctx.cwd,
      permission_mode: ctx.permissionMode ?? "bypassPermissions",
      hook_event_name: "PostToolUse",
      tool_name: transformedToolName,
      tool_input: objectToSnakeCase(ctx.toolInput),
      tool_response: objectToSnakeCase(ctx.toolOutput),
      tool_use_id: ctx.toolUseId,
      hook_source: "opencode-plugin",
    }

    const messages: string[] = []
    const warnings: string[] = []
    let firstHookName: string | undefined
    const startTime = Date.now()

    for (const matcher of matchers) {
      if (!matcher.hooks || matcher.hooks.length === 0) continue
      for (const hook of matcher.hooks) {
        if (hook.type !== "command" && hook.type !== "http") continue

        const hookName = getHookIdentifier(hook)
        if (isHookCommandDisabled("PostToolUse", hookName, extendedConfig ?? null)) {
          log("PostToolUse hook command skipped (disabled by config)", { command: hookName, toolName: ctx.toolName })
          continue
        }

        if (!firstHookName) firstHookName = hookName

        const result = await dispatchHook(hook, JSON.stringify(stdinData), ctx.cwd)
        if (result.stdout) messages.push(result.stdout)

        if (result.exitCode === 2) {
          if (result.stderr) warnings.push(`[${hookName}]\n${result.stderr.trim()}`)
          continue
        }

        const tryParseOutput = (): PostToolUseOutput | null => {
          try {
            return JSON.parse(result.stdout || "{}") as PostToolUseOutput
          } catch {
            return null
          }
        }

        const output = tryParseOutput()
        if (output?.decision === "block") {
          return {
            block: true,
            reason: output.reason || result.stderr,
            message: messages.join("\n"),
            warnings: warnings.length > 0 ? warnings : undefined,
            elapsedMs: Date.now() - startTime,
            hookName: firstHookName,
            toolName: transformedToolName,
            additionalContext: output.hookSpecificOutput?.additionalContext,
            continue: output.continue,
            stopReason: output.stopReason,
            suppressOutput: output.suppressOutput,
            systemMessage: output.systemMessage,
          }
        }

        if (output && (
          output.hookSpecificOutput?.additionalContext
          || output.continue !== undefined
          || output.systemMessage
          || output.suppressOutput === true
          || output.stopReason !== undefined
        )) {
          return {
            block: false,
            message: messages.join("\n"),
            warnings: warnings.length > 0 ? warnings : undefined,
            elapsedMs: Date.now() - startTime,
            hookName: firstHookName,
            toolName: transformedToolName,
            additionalContext: output.hookSpecificOutput?.additionalContext,
            continue: output.continue,
            stopReason: output.stopReason,
            suppressOutput: output.suppressOutput,
            systemMessage: output.systemMessage,
          }
        }
      }
    }

    return {
      block: false,
      message: messages.length > 0 ? messages.join("\n") : undefined,
      warnings: warnings.length > 0 ? warnings : undefined,
      elapsedMs: Date.now() - startTime,
      hookName: firstHookName,
      toolName: transformedToolName,
    }
  } finally {
    deleteTempTranscript(tempTranscriptPath)
  }
}