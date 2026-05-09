import type { PluginInput } from "@opencode-ai/plugin";
import type { ClaudeHooksContextCollector } from "../host-interfaces";
import type { PluginHookConfig } from "../types";
export declare function createSessionEventHandler(ctx: PluginInput, config: PluginHookConfig, contextCollector?: ClaudeHooksContextCollector): (input: {
    event: {
        type: string;
        properties?: unknown;
    };
}) => Promise<void>;
export declare function disposeSessionEventHandler(contextCollector?: ClaudeHooksContextCollector): void;
