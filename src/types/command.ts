export interface HandoffDefinition {
  label: string
  agent: string
  prompt: string
  send?: boolean
}

// command 类型先只保留兼容层真正会消费的字段，
// 这样可以让新包独立演进，而不必继续依赖主包里的命令类型定义。
export interface CommandDefinition {
  name: string
  description?: string
  template: string
  agent?: string
  model?: string
  subtask?: boolean
  argumentHint?: string
  handoffs?: HandoffDefinition[]
}

export interface CommandFrontmatter {
  description?: string
  "argument-hint"?: string
  agent?: string
  model?: string
  subtask?: boolean
  handoffs?: HandoffDefinition[]
}