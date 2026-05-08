import { parse, type ParseError, printParseErrorCode } from "jsonc-parser"

export interface JsoncParseResult<T> {
  data: T | null
  errors: Array<{ message: string; offset: number; length: number }>
}

function stripBom(content: string): string {
  return content.charCodeAt(0) === 0xfeff ? content.slice(1) : content
}

// agent json/jsonc 定义和 OpenCode 配置都依赖这份解析器。
// 这里允许注释和 trailing comma，保持与现有配置格式兼容。
export function parseJsoncSafe<T = unknown>(content: string): JsoncParseResult<T> {
  const errors: ParseError[] = []
  const data = parse(stripBom(content), errors, {
    allowTrailingComma: true,
    disallowComments: false,
  }) as T | null

  return {
    data: errors.length > 0 ? null : data,
    errors: errors.map((error) => ({
      message: printParseErrorCode(error.error),
      offset: error.offset,
      length: error.length,
    })),
  }
}