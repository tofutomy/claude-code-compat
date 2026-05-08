import { z } from "zod"

// 这里先保持和主包 `claude_code` 子配置兼容，
// 这样迁移过程中可以直接复用现有配置格式，不需要用户先改配置文件。
export const ClaudeCodeCompatConfigSchema = z.object({
  mcp: z.boolean().optional(),
  mcp_override: z.record(z.string(), z.boolean()).optional(),
  commands: z.boolean().optional(),
  skills: z.boolean().optional(),
  agents: z.boolean().optional(),
  hooks: z.boolean().optional(),
  plugins: z.boolean().optional(),
  plugins_override: z.record(z.string(), z.boolean()).optional(),
})

export type ClaudeCodeCompatConfig = z.infer<typeof ClaudeCodeCompatConfigSchema>