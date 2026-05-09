import type { PluginInput } from "@opencode-ai/plugin";
import type { ClaudeHooksContextCollector } from "../host-interfaces";
import type { PluginHookConfig } from "../types";
export declare function createChatMessageHandler(ctx: PluginInput, config: PluginHookConfig, contextCollector?: ClaudeHooksContextCollector): (input: {
    sessionID: string;
    agent?: string;
    model?: {
        providerID: string;
        modelID: string;
    };
    messageID?: string;
}, output: {
    message: Record<string, unknown>;
    parts: Array<{
        type: string;
        text?: string;
        [key: string]: unknown;
    }>;
}) => Promise<void>;
