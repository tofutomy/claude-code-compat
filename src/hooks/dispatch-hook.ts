import { executeHookCommand, type CommandResult } from "../shared/command-executor/execute-hook-command"
import type { HookAction } from "./types"
import { executeHttpHook } from "./execute-http-hook"
import { DEFAULT_HOOK_PLUGIN_CONFIG } from "./plugin-config"

export function getHookIdentifier(hook: HookAction): string {
  return hook.type === "http"
    ? hook.url
    : (hook.command.split("/").pop() || hook.command)
}

export async function dispatchHook(
  hook: HookAction,
  stdinJson: string,
  cwd: string,
): Promise<CommandResult> {
  if (hook.type === "http") {
    return executeHttpHook(hook, stdinJson)
  }

  return executeHookCommand(hook.command, stdinJson, cwd, {
    forceZsh: DEFAULT_HOOK_PLUGIN_CONFIG.forceZsh,
    zshPath: DEFAULT_HOOK_PLUGIN_CONFIG.zshPath,
  })
}