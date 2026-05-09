import type { PluginInput } from "@opencode-ai/plugin";
import type { PluginHookConfig } from "../types";
export declare function createToolExecuteAfterHandler(ctx: PluginInput, config: PluginHookConfig): (input: {
    tool: string;
    sessionID: string;
    callID: string;
}, output: {
    title: string;
    output: string;
    metadata: unknown;
} | undefined) => Promise<void>;
