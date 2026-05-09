import type { ClaudeHookEvent, PluginExtendedConfig } from "./types";
export declare function clearPluginExtendedConfigCache(): void;
export declare function loadPluginExtendedConfig(): Promise<PluginExtendedConfig>;
export declare function isHookCommandDisabled(eventType: ClaudeHookEvent, command: string, config: PluginExtendedConfig | null): boolean;
