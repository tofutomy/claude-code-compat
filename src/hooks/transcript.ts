import { randomUUID } from "node:crypto"
import { appendFileSync, existsSync, mkdirSync, unlinkSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"

import { getClaudeConfigDir } from "../shared/claude-config-dir"
import { log } from "../shared/logger"
import { transformToolName } from "../shared/tool-name"
import type { TranscriptEntry } from "./types"

const TRANSCRIPT_DIR = join(getClaudeConfigDir(), "transcripts")
const TRANSCRIPT_CACHE_TTL_MS = 5 * 60 * 1000

interface OpenCodeMessagePart {
  type: string
  tool?: string
  state?: {
    status?: string
    input?: Record<string, unknown>
  }
}

interface OpenCodeMessage {
  info?: {
    role?: string
  }
  parts?: OpenCodeMessagePart[]
}

interface DisabledTranscriptEntry {
  type: "assistant"
  message: {
    role: "assistant"
    content: Array<{
      type: "tool_use"
      name: string
      input: Record<string, unknown>
    }>
  }
}

interface TranscriptCacheEntry {
  baseEntries: string[]
  tempPath: string | null
  createdAt: number
}

const transcriptCache = new Map<string, TranscriptCacheEntry>()

export function getTranscriptPath(sessionId: string): string {
  return join(TRANSCRIPT_DIR, `${sessionId}.jsonl`)
}

function ensureTranscriptDir(): void {
  if (!existsSync(TRANSCRIPT_DIR)) {
    mkdirSync(TRANSCRIPT_DIR, { recursive: true })
  }
}

export function appendTranscriptEntry(sessionId: string, entry: TranscriptEntry): void {
  ensureTranscriptDir()
  appendFileSync(getTranscriptPath(sessionId), `${JSON.stringify(entry)}\n`)
}

export function clearTranscriptCache(sessionId?: string): void {
  if (sessionId) {
    const entry = transcriptCache.get(sessionId)
    if (entry?.tempPath) {
      try {
        unlinkSync(entry.tempPath)
      } catch (error) {
        log("[transcript] failed to clean up cached temp transcript", { error })
      }
    }
    transcriptCache.delete(sessionId)
    return
  }

  for (const [, entry] of transcriptCache) {
    if (entry.tempPath) {
      try {
        unlinkSync(entry.tempPath)
      } catch (error) {
        log("[transcript] failed to clean up cached temp transcript", { error })
      }
    }
  }
  transcriptCache.clear()
}

export function hasTranscriptCacheEntry(sessionId: string): boolean {
  return transcriptCache.has(sessionId)
}

function isCacheValid(entry: TranscriptCacheEntry): boolean {
  return Date.now() - entry.createdAt < TRANSCRIPT_CACHE_TTL_MS
}

function buildCurrentEntry(toolName: string, toolInput: Record<string, unknown>): string {
  const entry: DisabledTranscriptEntry = {
    type: "assistant",
    message: {
      role: "assistant",
      content: [{ type: "tool_use", name: transformToolName(toolName), input: toolInput }],
    },
  }

  return JSON.stringify(entry)
}

function parseMessagesToEntries(messages: OpenCodeMessage[]): string[] {
  const entries: string[] = []

  for (const message of messages) {
    if (message.info?.role !== "assistant") {
      continue
    }

    for (const part of message.parts || []) {
      if (part.type !== "tool" || part.state?.status !== "completed" || !part.state?.input) {
        continue
      }

      entries.push(JSON.stringify({
        type: "assistant",
        message: {
          role: "assistant",
          content: [{
            type: "tool_use",
            name: transformToolName(part.tool as string),
            input: part.state.input,
          }],
        },
      } satisfies DisabledTranscriptEntry))
    }
  }

  return entries
}

// 这里把 OpenCode 会话消息折叠成 Claude 风格 transcript 文件，
// 并做每 session 的缓存，减少重复读取消息历史的成本。
export async function buildTranscriptFromSession(
  client: {
    session: {
      messages: (opts: { path: { id: string }; query?: { directory: string } }) => Promise<unknown>
    }
  },
  sessionId: string,
  directory: string,
  currentToolName: string,
  currentToolInput: Record<string, unknown>,
): Promise<string | null> {
  try {
    let baseEntries: string[]
    let previousTempPath: string | null = null

    const cached = transcriptCache.get(sessionId)
    if (cached && isCacheValid(cached)) {
      baseEntries = cached.baseEntries
      previousTempPath = cached.tempPath
    } else {
      const response = await client.session.messages({
        path: { id: sessionId },
        query: { directory },
      })

      const messages = (response as { "200"?: unknown[]; data?: unknown[] })["200"]
        ?? (response as { data?: unknown[] }).data
        ?? (Array.isArray(response) ? response : [])

      baseEntries = Array.isArray(messages)
        ? parseMessagesToEntries(messages as OpenCodeMessage[])
        : []

      if (cached?.tempPath) {
        try {
          unlinkSync(cached.tempPath)
        } catch (error) {
          log("[transcript] failed to clean up stale temp transcript", { error })
        }
      }

      transcriptCache.set(sessionId, {
        baseEntries,
        tempPath: null,
        createdAt: Date.now(),
      })
    }

    const allEntries = [...baseEntries, buildCurrentEntry(currentToolName, currentToolInput)]

    if (previousTempPath) {
      try {
        unlinkSync(previousTempPath)
      } catch (error) {
        log("[transcript] failed to clean up previous temp transcript", { error })
      }
    }

    const tempPath = join(tmpdir(), `opencode-transcript-${sessionId}-${randomUUID()}.jsonl`)
    writeFileSync(tempPath, `${allEntries.join("\n")}\n`)

    const cacheEntry = transcriptCache.get(sessionId)
    if (cacheEntry) {
      cacheEntry.baseEntries = allEntries
      cacheEntry.tempPath = tempPath
      cacheEntry.createdAt = Date.now()
    }

    return tempPath
  } catch (error) {
    log("[transcript] failed to build transcript from session", { error })
    try {
      const tempPath = join(tmpdir(), `opencode-transcript-${sessionId}-${randomUUID()}.jsonl`)
      writeFileSync(tempPath, `${buildCurrentEntry(currentToolName, currentToolInput)}\n`)
      return tempPath
    } catch (fallbackError) {
      log("[transcript] failed to write fallback transcript", { error: fallbackError })
      return null
    }
  }
}

export function deleteTempTranscript(path: string | null): void {
  if (!path) {
    return
  }

  try {
    unlinkSync(path)
  } catch (error) {
    log("[transcript] failed to delete temp transcript", { error })
  }
}