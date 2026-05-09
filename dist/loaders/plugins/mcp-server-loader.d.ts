import type { McpServerConfig } from "../mcp/types";
import type { LoadedPlugin } from "./types";
export declare function loadPluginMcpServers(plugins: LoadedPlugin[]): Promise<Record<string, McpServerConfig>>;
