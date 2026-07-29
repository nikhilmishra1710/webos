export const FileType = {
    File: "file",
    Directory: "directory",
} as const;

// Extract the type so you can still use `FileType` as a type annotation
export type FileType = (typeof FileType)[keyof typeof FileType];
