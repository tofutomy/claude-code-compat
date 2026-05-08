import { log } from "../shared/logger"
import type { CommandResult } from "../shared/command-executor/execute-hook-command"
import type { HookHttp } from "./types"

const DEFAULT_HTTP_HOOK_TIMEOUT_S = 30
const ALLOWED_SCHEMES = new Set(["http:", "https:"])
const LOCALHOST_HOSTNAMES = new Set(["localhost", "127.0.0.1", "[::1]"])

function isLocalhost(url: URL): boolean {
  return LOCALHOST_HOSTNAMES.has(url.hostname)
}

function isPlainHttp(url: URL): boolean {
  return url.protocol === "http:"
}

export function interpolateEnvVars(value: string, allowedEnvVars: string[]): string {
  const allowedSet = new Set(allowedEnvVars)
  return value.replace(/\$\{(\w+)\}|\$(\w+)/g, (_match, bracedVar: string | undefined, bareVar: string | undefined) => {
    const varName = (bracedVar ?? bareVar) as string
    return allowedSet.has(varName) ? (process.env[varName] ?? "") : ""
  })
}

function resolveHeaders(hook: HookHttp): Record<string, string> {
  const headers: Record<string, string> = { "Content-Type": "application/json" }
  if (!hook.headers) {
    return headers
  }

  const allowedEnvVars = hook.allowedEnvVars ?? []
  for (const [key, value] of Object.entries(hook.headers)) {
    headers[key] = interpolateEnvVars(value, allowedEnvVars)
  }

  return headers
}

export async function executeHttpHook(hook: HookHttp, stdin: string): Promise<CommandResult> {
  let parsed: URL
  try {
    parsed = new URL(hook.url)
    if (!ALLOWED_SCHEMES.has(parsed.protocol)) {
      return { exitCode: 1, stderr: `HTTP hook URL scheme "${parsed.protocol}" is not allowed. Only http: and https: are permitted.` }
    }
  } catch {
    return { exitCode: 1, stderr: `HTTP hook URL is invalid: ${hook.url}` }
  }

  if (isPlainHttp(parsed) && !isLocalhost(parsed)) {
    log("HTTP hook URL uses insecure protocol", { url: hook.url })
    return {
      exitCode: 1,
      stderr: "HTTP hook URL must use HTTPS. Plain HTTP is only allowed for localhost, 127.0.0.1, and ::1.",
    }
  }

  const timeoutS = hook.timeout ?? DEFAULT_HTTP_HOOK_TIMEOUT_S

  try {
    const response = await fetch(hook.url, {
      method: "POST",
      headers: resolveHeaders(hook),
      body: stdin,
      redirect: "manual",
      signal: AbortSignal.timeout(timeoutS * 1000),
    })

    if (!response.ok) {
      return {
        exitCode: 1,
        stderr: `HTTP hook returned status ${response.status}: ${response.statusText}`,
        stdout: await response.text().catch(() => ""),
      }
    }

    const body = await response.text()
    if (!body) {
      return { exitCode: 0, stdout: "", stderr: "" }
    }

    try {
      const parsedBody = JSON.parse(body) as { exitCode?: number }
      if (typeof parsedBody.exitCode === "number") {
        return { exitCode: parsedBody.exitCode, stdout: body, stderr: "" }
      }
    } catch {
    }

    return { exitCode: 0, stdout: body, stderr: "" }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    return { exitCode: 1, stderr: `HTTP hook error: ${message}` }
  }
}