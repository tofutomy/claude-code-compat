import { lstatSync, realpathSync } from "node:fs"

function normalizeDarwinRealpath(filePath: string): string {
  return filePath.startsWith("/private/var/") ? filePath.slice("/private".length) : filePath
}

// plugin commands 只接受显式的 markdown 文件，
// 避免隐藏文件或其他杂项文件进入加载链。
export function isMarkdownFile(entry: { name: string; isFile: () => boolean }): boolean {
  return !entry.name.startsWith(".") && entry.name.endsWith(".md") && entry.isFile()
}

export function resolveSymlink(filePath: string): string {
  try {
    return normalizeDarwinRealpath(realpathSync(filePath))
  } catch {
    return filePath
  }
}

export function isSymbolicLink(filePath: string): boolean {
  try {
    return lstatSync(filePath, { throwIfNoEntry: false })?.isSymbolicLink() ?? false
  } catch {
    return false
  }
}