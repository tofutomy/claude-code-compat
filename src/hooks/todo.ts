import { existsSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from "node:fs"
import { join } from "node:path"

import { log } from "../shared/logger"
import { getOpenCodeConfigDir } from "../shared/opencode-config-dir"
import type { ClaudeCodeTodoItem, TodoFile, TodoItem } from "./types"

const TODO_DIR = join(getOpenCodeConfigDir({ binary: "opencode" }), "claude-code-compat", "todos")
const TODO_ITEM_STATUSES = new Set<TodoItem["status"]>([
  "pending",
  "in_progress",
  "completed",
  "cancelled",
])

export interface OpenCodeTodo {
  content: string
  status: string
  priority: string
  id: string
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

function isClaudeCodeTodoItem(value: unknown): value is ClaudeCodeTodoItem {
  return isRecord(value)
    && typeof value.content === "string"
    && typeof value.status === "string"
    && typeof value.activeForm === "string"
}

function isTodoItem(value: unknown): value is TodoItem {
  return isRecord(value)
    && typeof value.id === "string"
    && typeof value.content === "string"
    && typeof value.status === "string"
    && TODO_ITEM_STATUSES.has(value.status as TodoItem["status"])
    && typeof value.created_at === "string"
    && (value.updated_at === undefined || typeof value.updated_at === "string")
}

function isTodoFile(value: unknown): value is TodoFile {
  return isRecord(value)
    && typeof value.session_id === "string"
    && Array.isArray(value.items)
    && value.items.every(isTodoItem)
    && typeof value.created_at === "string"
    && typeof value.updated_at === "string"
}

export function getTodoPath(sessionId: string): string {
  return join(TODO_DIR, `${sessionId}-agent-${sessionId}.json`)
}

function ensureTodoDir(): void {
  if (!existsSync(TODO_DIR)) {
    mkdirSync(TODO_DIR, { recursive: true })
  }
}

function toClaudeCodeFormat(item: OpenCodeTodo | TodoItem): ClaudeCodeTodoItem {
  return {
    content: item.content,
    status: item.status === "cancelled" ? "completed" : item.status,
    activeForm: item.content,
  }
}

export function loadTodoFile(sessionId: string): TodoFile | null {
  const path = getTodoPath(sessionId)
  if (!existsSync(path)) {
    return null
  }

  try {
    const content = JSON.parse(readFileSync(path, "utf-8"))
    if (Array.isArray(content)) {
      if (!content.every(isClaudeCodeTodoItem)) {
        log("[todo] invalid Claude-format todo file contents", { sessionId, path })
        return null
      }

      return {
        session_id: sessionId,
        items: content.map((item: ClaudeCodeTodoItem, index: number) => ({
          id: String(index),
          content: item.content,
          status: item.status as TodoItem["status"],
          created_at: new Date().toISOString(),
        })),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }
    }

    if (isTodoFile(content)) {
      return content
    }

    log("[todo] invalid todo file structure", { sessionId, path })
    return null
  } catch (error) {
    log("[todo] failed to parse todo file", { sessionId, path, error })
    return null
  }
}

export function saveTodoFile(sessionId: string, file: TodoFile): void {
  ensureTodoDir()
  const path = getTodoPath(sessionId)
  writeFileSync(path, JSON.stringify(file.items.map(toClaudeCodeFormat), null, 2))
}

export function saveOpenCodeTodos(sessionId: string, todos: OpenCodeTodo[]): void {
  ensureTodoDir()
  const path = getTodoPath(sessionId)
  writeFileSync(path, JSON.stringify(todos.map(toClaudeCodeFormat), null, 2))
}

export function deleteTodoFile(sessionId: string): void {
  const path = getTodoPath(sessionId)
  if (existsSync(path)) {
    unlinkSync(path)
  }
}