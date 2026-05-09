import type { Hooks, Plugin, PluginInput } from "@opencode-ai/plugin";
import type { ClaudeCodeCompatConfig } from "../config/schema";
export type { CommandDefinition, CommandFrontmatter, HandoffDefinition } from "./command";
export type { SkillMetadata } from "./skill";
export interface ClaudeCodeCompatPluginFactoryArgs {
    resolveConfig?: (input: PluginInput) => ClaudeCodeCompatConfig;
    createHooks: (input: PluginInput, config: ClaudeCodeCompatConfig) => Hooks | Promise<Hooks>;
}
export interface ClaudeCodeCompatPluginModule {
    id: string;
    server: Plugin;
}
