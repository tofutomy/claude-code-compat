import type { PluginComponentsCommandResult, PluginLoaderOptions } from "./types";
export declare function clearPluginCommandComponentsCache(): void;
export declare function loadPluginCommandComponents(options?: PluginLoaderOptions): Promise<PluginComponentsCommandResult>;
