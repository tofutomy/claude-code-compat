import { dispatchHook, getHookIdentifier } from "./dispatch-hook"
import { isHookCommandDisabled } from "./config-loader"
import { getTodoPath } from "./todo"
import type { ClaudeHooksConfig, PluginExtendedConfig, StopInput, StopOutput } from "./types"
import { log } from "../shared/logger"
import { findMatchingHooks } from "../shared/pattern-matcher"

const stopHookActiveState = new Map<string, boolean>()

export function setStopHookActive(sessionId: string, active: boolean): void {
  stopHookActiveState.set(sessionId, active)
}

export function getStopHookActive(sessionId: string): boolean {
  return stopHookActiveState.get(sessionId) ?? false
}

export interface StopContext {
  sessionId: string
  parentSessionId?: string
  cwd: string
  transcriptPath?: string
  permissionMode?: "default" | "acceptEdits" | "bypassPermissions"
  stopHookActive?: boolean
}

export interface StopResult {
  block: boolean
  reason?: string
  stopHookActive?: boolean
  permissionMode?: "default" | "plan" | "acceptEdits" | "bypassPermissions"
  injectPrompt?: string
}

export async function executeStopHooks(
  ctx: StopContext,
  config: ClaudeHooksConfig | null,
  extendedConfig?: PluginExtendedConfig | null,
): Promise<StopResult> {
  if (ctx.parentSessionId || !config) {
    return { block: false }
  }

  const matchers = findMatchingHooks(config, "Stop")
  if (matchers.length === 0) {
    return { block: false }
  }

  const stdinData: StopInput = {
    session_id: ctx.sessionId,
    transcript_path: ctx.transcriptPath,
    cwd: ctx.cwd,
    permission_mode: ctx.permissionMode ?? "bypassPermissions",
    hook_event_name: "Stop",
    stop_hook_active: stopHookActiveState.get(ctx.sessionId) ?? false,
    todo_path: getTodoPath(ctx.sessionId),
    hook_source: "opencode-plugin",
  }

  for (const matcher of matchers) {
    if (!matcher.hooks || matcher.hooks.length === 0) continue
    for (const hook of matcher.hooks) {
      if (hook.type !== "command" && hook.type !== "http") continue

      const hookName = getHookIdentifier(hook)
      if (isHookCommandDisabled("Stop", hookName, extendedConfig ?? null)) {
        log("Stop hook command skipped (disabled by config)", { command: hookName })
        continue
      }

      const result = await dispatchHook(hook, JSON.stringify(stdinData), ctx.cwd)
      if (result.exitCode === 2) {
        const reason = result.stderr || result.stdout || "Blocked by stop hook"
        return { block: true, reason, injectPrompt: reason }
      }

      if (result.stdout) {
        try {
          const output = JSON.parse(result.stdout || "{}") as StopOutput
          if (output.stop_hook_active !== undefined) {
            stopHookActiveState.set(ctx.sessionId, output.stop_hook_active)
          }
          if (output.decision === "block") {
            return {
              block: true,
              reason: output.reason,
              stopHookActive: output.stop_hook_active,
              permissionMode: output.permission_mode,
              injectPrompt: output.inject_prompt ?? (output.reason || undefined),
            }
          }
        } catch {
        }
      }
    }
  }

  return { block: false }
}