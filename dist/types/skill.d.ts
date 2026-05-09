export interface SkillMetadata {
    name?: string;
    description?: string;
    model?: string;
    "argument-hint"?: string;
    agent?: string;
    subtask?: boolean;
    license?: string;
    compatibility?: string;
    metadata?: Record<string, string>;
}
