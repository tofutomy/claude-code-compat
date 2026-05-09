import type { PluginLoaderOptions, PluginLoadResult, PluginManifest } from "./types";
export declare function loadPluginManifest(installPath: string): PluginManifest | null;
export declare function resolveActualInstallPath(configuredInstallPath: string, pluginKey?: string): string | null;
export declare function discoverInstalledPlugins(options?: PluginLoaderOptions): PluginLoadResult;
