import type { TranscriptEntry } from "./types";
export declare function getTranscriptPath(sessionId: string): string;
export declare function appendTranscriptEntry(sessionId: string, entry: TranscriptEntry): void;
export declare function clearTranscriptCache(sessionId?: string): void;
export declare function hasTranscriptCacheEntry(sessionId: string): boolean;
export declare function buildTranscriptFromSession(client: {
    session: {
        messages: (opts: {
            path: {
                id: string;
            };
            query?: {
                directory: string;
            };
        }) => Promise<unknown>;
    };
}, sessionId: string, directory: string, currentToolName: string, currentToolInput: Record<string, unknown>): Promise<string | null>;
export declare function deleteTempTranscript(path: string | null): void;
