import { type CommandResult } from "../shared/command-executor/execute-hook-command";
import type { HookAction } from "./types";
export declare function getHookIdentifier(hook: HookAction): string;
export declare function dispatchHook(hook: HookAction, stdinJson: string, cwd: string): Promise<CommandResult>;
