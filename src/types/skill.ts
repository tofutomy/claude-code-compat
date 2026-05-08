// skill 元数据当前只保留 commands/skills loader 需要的字段。
// 更完整的 skill 能力会在后续 skill 兼容迁移时再补充。
export interface SkillMetadata {
  name?: string
  description?: string
  model?: string
  "argument-hint"?: string
  agent?: string
  subtask?: boolean
  license?: string
  compatibility?: string
  metadata?: Record<string, string>
}