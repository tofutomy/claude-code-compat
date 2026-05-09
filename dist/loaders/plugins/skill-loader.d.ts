import type { CommandDefinition } from "../../types/command";
import type { LoadedPlugin } from "./types";
export declare function loadPluginSkillsAsCommands(plugins: LoadedPlugin[]): Record<string, Omit<CommandDefinition, "name">>;
