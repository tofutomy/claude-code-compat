import type { ClaudeCodeCompatConfig } from "./schema";
interface ConfigFileDetectionResult {
    path: string;
    format: "json" | "jsonc" | "none";
}
export declare function getClaudeCodeCompatConfigPaths(directory: string): {
    user: ConfigFileDetectionResult;
    project: ConfigFileDetectionResult;
};
export declare function loadClaudeCodeCompatFileConfig(directory: string): ClaudeCodeCompatConfig;
export {};
