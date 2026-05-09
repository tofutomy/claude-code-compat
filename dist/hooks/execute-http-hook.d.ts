import type { CommandResult } from "../shared/command-executor/execute-hook-command";
import type { HookHttp } from "./types";
export declare function interpolateEnvVars(value: string, allowedEnvVars: string[]): string;
export declare function executeHttpHook(hook: HookHttp, stdin: string): Promise<CommandResult>;
