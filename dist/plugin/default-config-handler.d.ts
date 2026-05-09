import { type ClaudeCodeCompatConfig } from "../config/schema";
type OpenCodeConfigRecord = Record<string, unknown>;
export declare function createDefaultConfigHandler(args: {
    directory: string;
    pluginConfig: ClaudeCodeCompatConfig;
}): (config: OpenCodeConfigRecord) => Promise<void>;
export {};
