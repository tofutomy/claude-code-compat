export declare function isMarkdownFile(entry: {
    name: string;
    isFile: () => boolean;
}): boolean;
export declare function resolveSymlink(filePath: string): string;
export declare function isSymbolicLink(filePath: string): boolean;
