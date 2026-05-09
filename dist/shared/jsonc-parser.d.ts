export interface JsoncParseResult<T> {
    data: T | null;
    errors: Array<{
        message: string;
        offset: number;
        length: number;
    }>;
}
export declare function parseJsoncSafe<T = unknown>(content: string): JsoncParseResult<T>;
