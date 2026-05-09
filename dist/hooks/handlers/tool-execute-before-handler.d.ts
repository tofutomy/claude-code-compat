import type { PluginInput } from "@opencode-ai/plugin";
import type { PluginHookConfig } from "../types";
export declare function createToolExecuteBeforeHandler(ctx: PluginInput, config: PluginHookConfig): (input: {
    tool: string;
    sessionID: string;
    callID: string;
}, output: {
    args: Record<string, unknown>;
}) => Promise<void>;
