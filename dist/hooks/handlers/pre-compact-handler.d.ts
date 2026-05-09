import type { PluginInput } from "@opencode-ai/plugin";
import type { PluginHookConfig } from "../types";
export declare function createPreCompactHandler(ctx: PluginInput, config: PluginHookConfig): (input: {
    sessionID: string;
}, output: {
    context: string[];
}) => Promise<void>;
