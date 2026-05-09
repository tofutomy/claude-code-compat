export type ClaudeHookEvent = "PreToolUse" | "PostToolUse" | "UserPromptSubmit" | "Stop" | "PreCompact";
export interface HookMatcher {
    matcher: string;
    hooks: HookAction[];
}
export interface HookCommand {
    type: "command";
    command: string;
}
export interface HookHttp {
    type: "http";
    url: string;
    headers?: Record<string, string>;
    allowedEnvVars?: string[];
    timeout?: number;
}
export type HookAction = HookCommand | HookHttp;
export interface ClaudeHooksConfig {
    PreToolUse?: HookMatcher[];
    PostToolUse?: HookMatcher[];
    UserPromptSubmit?: HookMatcher[];
    Stop?: HookMatcher[];
    PreCompact?: HookMatcher[];
}
export interface DisabledHooksConfig {
    Stop?: string[];
    PreToolUse?: string[];
    PostToolUse?: string[];
    UserPromptSubmit?: string[];
    PreCompact?: string[];
}
export interface PluginExtendedConfig {
    disabledHooks?: DisabledHooksConfig;
}
export interface PluginHookConfig {
    disabledHooks?: boolean | ClaudeHookEvent[];
    keywordDetectorDisabled?: boolean;
}
export type PermissionDecision = "allow" | "deny" | "ask";
export interface PreToolUseInput {
    session_id: string;
    transcript_path?: string;
    cwd: string;
    permission_mode?: "default" | "plan" | "acceptEdits" | "bypassPermissions";
    hook_event_name: "PreToolUse";
    tool_name: string;
    tool_input: Record<string, unknown>;
    tool_use_id?: string;
    hook_source?: "opencode-plugin";
}
export interface PostToolUseInput {
    session_id: string;
    transcript_path?: string;
    cwd: string;
    permission_mode?: "default" | "plan" | "acceptEdits" | "bypassPermissions";
    hook_event_name: "PostToolUse";
    tool_name: string;
    tool_input: Record<string, unknown>;
    tool_response: {
        title?: string;
        output?: string;
        [key: string]: unknown;
    };
    tool_use_id?: string;
    hook_source?: "opencode-plugin";
}
export interface UserPromptSubmitInput {
    session_id: string;
    cwd: string;
    permission_mode?: "default" | "plan" | "acceptEdits" | "bypassPermissions";
    hook_event_name: "UserPromptSubmit";
    prompt: string;
    session?: {
        id: string;
    };
    hook_source?: "opencode-plugin";
}
export interface StopInput {
    session_id: string;
    transcript_path?: string;
    cwd: string;
    permission_mode?: "default" | "plan" | "acceptEdits" | "bypassPermissions";
    hook_event_name: "Stop";
    stop_hook_active: boolean;
    todo_path?: string;
    hook_source?: "opencode-plugin";
}
export interface PreCompactInput {
    session_id: string;
    cwd: string;
    hook_event_name: "PreCompact";
    hook_source?: "opencode-plugin";
}
export interface HookCommonOutput {
    continue?: boolean;
    stopReason?: string;
    suppressOutput?: boolean;
    systemMessage?: string;
}
export interface PreToolUseOutput extends HookCommonOutput {
    decision?: "allow" | "deny" | "approve" | "block" | "ask";
    reason?: string;
    hookSpecificOutput?: {
        hookEventName: "PreToolUse";
        permissionDecision: PermissionDecision;
        permissionDecisionReason?: string;
        updatedInput?: Record<string, unknown>;
    };
}
export interface PostToolUseOutput extends HookCommonOutput {
    decision?: "block";
    reason?: string;
    hookSpecificOutput?: {
        hookEventName: "PostToolUse";
        additionalContext?: string;
    };
}
export interface StopOutput {
    decision?: "block" | "continue";
    reason?: string;
    stop_hook_active?: boolean;
    permission_mode?: "default" | "plan" | "acceptEdits" | "bypassPermissions";
    inject_prompt?: string;
}
export interface PreCompactOutput extends HookCommonOutput {
    context?: string[];
    hookSpecificOutput?: {
        hookEventName: "PreCompact";
        additionalContext?: string[];
    };
}
export interface TranscriptEntry {
    type: "tool_use" | "tool_result" | "user" | "assistant";
    timestamp: string;
    tool_name?: string;
    tool_input?: Record<string, unknown>;
    tool_output?: Record<string, unknown>;
    content?: string;
}
export interface TodoItem {
    id: string;
    content: string;
    status: "pending" | "in_progress" | "completed" | "cancelled";
    priority?: "low" | "medium" | "high";
    created_at: string;
    updated_at?: string;
}
export interface ClaudeCodeTodoItem {
    content: string;
    status: string;
    activeForm: string;
}
export interface TodoFile {
    session_id: string;
    items: TodoItem[];
    created_at: string;
    updated_at: string;
}
