import type { PluginInput } from "@opencode-ai/plugin";
import type { ClaudeHooksContextCollector, ClaudeHooksHookFactoryResult } from "./host-interfaces";
import type { PluginHookConfig } from "./types";
export declare function createClaudeCodeHooksHook(ctx: PluginInput, config?: PluginHookConfig, contextCollector?: ClaudeHooksContextCollector): ClaudeHooksHookFactoryResult;
