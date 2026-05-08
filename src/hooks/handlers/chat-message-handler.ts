import type { PluginInput } from "@opencode-ai/plugin"

import { isHookDisabled } from "../../shared/hook-disabled"
import { log } from "../../shared/logger"
import { loadClaudeHooksConfig } from "../config"
import { loadPluginExtendedConfig } from "../config-loader"
import type { ClaudeHooksContextCollector } from "../host-interfaces"
import { sessionFirstMessageProcessed, sessionInterruptState } from "../session-hook-state"
import { appendTranscriptEntry } from "../transcript"
import type { PluginHookConfig } from "../types"
import {
  executeUserPromptSubmitHooks,
  type MessagePart,
  type UserPromptSubmitContext,
} from "../user-prompt-submit"

export function createChatMessageHandler(
  ctx: PluginInput,
  config: PluginHookConfig,
  contextCollector?: ClaudeHooksContextCollector,
) {
  return async (
    input: {
      sessionID: string
      agent?: string
      model?: { providerID: string; modelID: string }
      messageID?: string
    },
    output: {
      message: Record<string, unknown>
      parts: Array<{ type: string; text?: string; [key: string]: unknown }>
    },
  ): Promise<void> => {
    if (sessionInterruptState.get(input.sessionID)?.interrupted) {
      log("chat.message hook skipped - session interrupted", { sessionID: input.sessionID })
      return
    }

    const claudeConfig = await loadClaudeHooksConfig()
    const extendedConfig = await loadPluginExtendedConfig()
    const textParts = output.parts.filter((part) => part.type === "text" && part.text)
    const prompt = textParts.map((part) => part.text ?? "").join("\n")

    appendTranscriptEntry(input.sessionID, {
      type: "user",
      timestamp: new Date().toISOString(),
      content: prompt,
    })

    const messageParts: MessagePart[] = textParts.map((part) => ({ type: "text", text: part.text }))

    if (sessionInterruptState.get(input.sessionID)?.interrupted) {
      log("chat.message hooks skipped - interrupted during preparation", { sessionID: input.sessionID })
      return
    }

    let parentSessionId: string | undefined
    try {
      const sessionInfo = await ctx.client.session.get({ path: { id: input.sessionID } })
      parentSessionId = sessionInfo.data?.parentID
    } catch {
      parentSessionId = undefined
    }

    const isFirstMessage = !sessionFirstMessageProcessed.has(input.sessionID)
    sessionFirstMessageProcessed.add(input.sessionID)

    if (isHookDisabled(config, "UserPromptSubmit")) {
      return
    }

    const userPromptCtx: UserPromptSubmitContext = {
      sessionId: input.sessionID,
      parentSessionId,
      prompt,
      parts: messageParts,
      cwd: ctx.directory,
    }

    const result = await executeUserPromptSubmitHooks(userPromptCtx, claudeConfig, extendedConfig)
    if (result.block) {
      throw new Error(result.reason ?? "Hook blocked the prompt")
    }

    if (sessionInterruptState.get(input.sessionID)?.interrupted) {
      log("chat.message injection skipped - interrupted during hooks", { sessionID: input.sessionID })
      return
    }

    if (result.messages.length === 0 || !contextCollector) {
      return
    }

    const hookContent = result.messages.join("\n\n")
    log("[claude-code-hooks] injecting hook messages", {
      sessionID: input.sessionID,
      contentLength: hookContent.length,
      isFirstMessage,
    })

    contextCollector.register(input.sessionID, {
      id: "hook-context",
      source: "custom",
      content: hookContent,
      priority: "high",
    })
  }
}