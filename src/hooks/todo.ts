import { existsSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from "node:fs"
import { join } from "node:path"

import { getClaudeConfigDir } from "../shared/claude-config-dir"
import type { ClaudeCodeTodoItem, TodoFile, TodoItem } from "./types"

const TODO_DIR = join(getClaudeConfigDir(), "todos")

export interface OpenCodeTodo {
  content: string
  status: string
  priority: string
  id: string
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

    return content
  } catch {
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