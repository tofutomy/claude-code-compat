import type { ClaudeCodeAgentConfig } from "../agents/types";
interface PluginAgentSource {
    name: string;
    agentsDir?: string;
}
export declare function loadPluginAgents(plugins: PluginAgentSource[]): Record<string, ClaudeCodeAgentConfig>;
export {};
