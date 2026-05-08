import { appendFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"

const LOG_FILENAME = "claude-code-compat.log"
const logFile = join(tmpdir(), LOG_FILENAME)

let buffer: string[] = []
let flushTimer: ReturnType<typeof setTimeout> | null = null

const FLUSH_INTERVAL_MS = 500
const BUFFER_SIZE_LIMIT = 50

function flush(): void {
  if (buffer.length === 0) {
    return
  }

  const data = buffer.join("")
  buffer = []

  try {
    appendFileSync(logFile, data)
  } catch {
  }
}

function scheduleFlush(): void {
  if (flushTimer) {
    return
  }

  flushTimer = setTimeout(() => {
    flushTimer = null
    flush()
  }, FLUSH_INTERVAL_MS)
}

export function log(message: string, data?: unknown): void {
  // 日志实现保持极简：缓冲、定时 flush、静默失败。
  // 兼容层不应该因为日志写入异常影响插件主流程。
  try {
    const timestamp = new Date().toISOString()
    const logEntry = `[${timestamp}] ${message} ${data ? JSON.stringify(data) : ""}\n`
    buffer.push(logEntry)

    if (buffer.length >= BUFFER_SIZE_LIMIT) {
      flush()
      return
    }

    scheduleFlush()
  } catch {
  }
}

export function getLogFilePath(): string {
  return logFile
}