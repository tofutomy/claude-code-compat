export type OpenCodeBinaryType = "opencode" | "opencode-desktop";
export interface OpenCodeConfigDirOptions {
    binary: OpenCodeBinaryType;
    version?: string | null;
    checkExisting?: boolean;
}
export declare function getOpenCodeConfigDir(options: OpenCodeConfigDirOptions): string;
