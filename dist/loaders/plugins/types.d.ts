import type { CommandDefinition, CommandFrontmatter } from "../../types/command";
import type { SkillMetadata } from "../../types/skill";
import type { ClaudeCodeAgentConfig } from "../agents/types";
import type { McpServerConfig } from "../mcp/types";
export type PluginScope = "user" | "project" | "local" | "managed";
export interface PluginInstallation {
    scope: PluginScope;
    installPath: string;
    version: string;
    installedAt: string;
    lastUpdated: string;
    gitCommitSha?: string;
    isLocal?: boolean;
    projectPath?: string;
}
export interface InstalledPluginsDatabaseV1 {
    version: 1;
    plugins: Record<string, PluginInstallation>;
}
export interface InstalledPluginsDatabaseV2 {
    version: 2;
    plugins: Record<string, PluginInstallation[]>;
}
export interface InstalledPluginEntryV3 {
    name: string;
    marketplace: string;
    scope: PluginScope;
    version: string;
    installPath: string;
    lastUpdated: string;
    gitCommitSha?: string;
    projectPath?: string;
}
export type InstalledPluginsDatabase = InstalledPluginsDatabaseV1 | InstalledPluginsDatabaseV2 | InstalledPluginEntryV3[];
export interface PluginAuthor {
    name?: string;
    email?: string;
    url?: string;
}
export type HookEntry = {
    type: "command";
    command?: string;
} | {
    type: "prompt";
    prompt?: string;
} | {
    type: "agent";
    agent?: string;
} | {
    type: "http";
    url: string;
    headers?: Record<string, string>;
    allowedEnvVars?: string[];
    timeout?: number;
};
export interface HookMatcher {
    matcher?: string;
    hooks: HookEntry[];
}
export interface HooksConfig {
    hooks?: {
        PreToolUse?: HookMatcher[];
        PostToolUse?: HookMatcher[];
        PostToolUseFailure?: HookMatcher[];
        PermissionRequest?: HookMatcher[];
        UserPromptSubmit?: HookMatcher[];
        Notification?: HookMatcher[];
        Stop?: HookMatcher[];
        SubagentStart?: HookMatcher[];
        SubagentStop?: HookMatcher[];
        SessionStart?: HookMatcher[];
        SessionEnd?: HookMatcher[];
        PreCompact?: HookMatcher[];
    };
}
export interface PluginManifest {
    name: string;
    version?: string;
    description?: string;
    author?: PluginAuthor;
    homepage?: string;
    repository?: string;
    license?: string;
    keywords?: string[];
    commands?: string | string[];
    agents?: string | string[];
    skills?: string | string[];
    hooks?: string | HooksConfig;
    mcpServers?: string | Record<string, unknown>;
    lspServers?: string | Record<string, unknown>;
    outputStyles?: string | string[];
}
export interface LoadedPlugin {
    name: string;
    version: string;
    scope: PluginScope;
    installPath: string;
    manifest?: PluginManifest;
    pluginKey: string;
    commandsDir?: string;
    agentsDir?: string;
    skillsDir?: string;
    hooksPath?: string;
    mcpPath?: string;
    lspPath?: string;
}
export interface PluginLoadResult {
    plugins: LoadedPlugin[];
    errors: PluginLoadError[];
}
export interface PluginLoadError {
    pluginKey: string;
    installPath: string;
    error: string;
}
export interface ClaudeSettings {
    enabledPlugins?: Record<string, boolean>;
    [key: string]: unknown;
}
export interface PluginLoaderOptions {
    pluginsHomeOverride?: string;
    loadPluginManifestOverride?: (installPath: string) => PluginManifest | null;
    defaultPluginEnabled?: boolean;
    enabledPluginsOverride?: Record<string, boolean>;
}
export interface PluginComponentsCommandResult {
    commands: Record<string, Omit<CommandDefinition, "name">>;
    skills: Record<string, Omit<CommandDefinition, "name">>;
    agents: Record<string, ClaudeCodeAgentConfig>;
    plugins: LoadedPlugin[];
    errors: PluginLoadError[];
}
export interface PluginRuntimeComponentsResult {
    mcpServers: Record<string, McpServerConfig>;
    hooksConfigs: HooksConfig[];
}
export type { CommandDefinition, CommandFrontmatter, SkillMetadata };
