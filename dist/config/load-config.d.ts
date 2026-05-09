import type { PluginInput } from "@opencode-ai/plugin";
import { type ClaudeCodeCompatConfig } from "./schema";
export declare function parseClaudeCodeCompatConfig(rawConfig: unknown, source?: string): ClaudeCodeCompatConfig;
export declare function getClaudeCodeCompatConfig(rawConfig: unknown): ClaudeCodeCompatConfig;
export declare function getClaudeCodeCompatConfigFromPluginInput(_input: PluginInput, rawConfig?: unknown): ClaudeCodeCompatConfig;
