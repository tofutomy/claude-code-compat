import type { Hooks } from "@opencode-ai/plugin"

export function mergeClaudeCodeCompatHooks(
  ...hookSets: Array<Partial<Hooks> | null | undefined>
): Partial<Hooks> {
  // 这里故意使用后写覆盖前写的浅合并语义，
  // 因为宿主 hook 名称是唯一键，后续局部覆写更符合组合场景。
  return hookSets.reduce<Partial<Hooks>>((mergedHooks, hookSet) => {
    if (!hookSet) {
      return mergedHooks
    }

    return {
      ...mergedHooks,
      ...hookSet,
    }
  }, {})
}