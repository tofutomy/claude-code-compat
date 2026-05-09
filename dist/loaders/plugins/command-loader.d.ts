import type { CommandDefinition } from "../../types/command";
import type { LoadedPlugin } from "./types";
export declare function loadPluginCommands(plugins: LoadedPlugin[]): Record<string, Omit<CommandDefinition, "name">>;
