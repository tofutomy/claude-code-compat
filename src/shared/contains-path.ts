import { existsSync, realpathSync } from "node:fs"
import {
  basename,
  dirname,
  isAbsolute,
  join,
  normalize,
  relative,
  resolve,
} from "node:path"

function findNearestExistingAncestor(resolvedPath: string): string {
  let candidatePath = resolvedPath

  while (!existsSync(candidatePath)) {
    const parentPath = dirname(candidatePath)

    if (parentPath === candidatePath) {
      return candidatePath
    }

    candidatePath = parentPath
  }

  return candidatePath
}

function toCanonicalPath(pathToNormalize: string): string {
  // 这里专门处理“目标路径还不存在”的情况，
  // 否则 local scope 判断在新建目录或测试临时目录下会不稳定。
  const resolvedPath = resolve(pathToNormalize)

  if (existsSync(resolvedPath)) {
    try {
      return normalize(realpathSync.native(resolvedPath))
    } catch {
      return normalize(resolvedPath)
    }
  }

  const nearestExistingAncestor = findNearestExistingAncestor(resolvedPath)
  const canonicalAncestor = existsSync(nearestExistingAncestor)
    ? realpathSync.native(nearestExistingAncestor)
    : nearestExistingAncestor
  const relativePathFromAncestor = relative(nearestExistingAncestor, resolvedPath)

  return normalize(join(canonicalAncestor, relativePathFromAncestor || basename(resolvedPath)))
}

export function containsPath(rootPath: string, candidatePath: string): boolean {
  // 统一用规范化后的真实路径做比较，
  // 避免大小写、符号链接和相对路径导致的误判。
  const canonicalRootPath = toCanonicalPath(rootPath)
  const canonicalCandidatePath = toCanonicalPath(candidatePath)
  const relativePath = relative(canonicalRootPath, canonicalCandidatePath)

  return relativePath === "" || (!relativePath.startsWith("..") && !isAbsolute(relativePath))
}