import type { LoadedMcpServer, McpLoadResult } from "./types";
export interface McpLoaderOptions {
    defaultMcpEnabled?: boolean;
    mcpOverride?: Record<string, boolean>;
}
export declare function getSystemMcpServerNames(): Set<string>;
export declare function loadMcpConfigs(options?: McpLoaderOptions): Promise<McpLoadResult>;
export declare function formatLoadedServersForToast(loadedServers: LoadedMcpServer[]): string;
