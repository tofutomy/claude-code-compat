import type { Plugin } from "@opencode-ai/plugin";
import type { ClaudeCodeCompatConfig } from "../config/schema";
import type { ClaudeCodeCompatPluginFactoryArgs, ClaudeCodeCompatPluginModule } from "../types";
export declare function createClaudeCodeCompatPlugin(args: ClaudeCodeCompatPluginFactoryArgs): Plugin;
export declare function createClaudeCodeCompatPluginModule(args: ClaudeCodeCompatPluginFactoryArgs & {
    id?: string;
}): ClaudeCodeCompatPluginModule;
export type { ClaudeCodeCompatConfig };
