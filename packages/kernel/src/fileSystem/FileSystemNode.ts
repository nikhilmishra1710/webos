import { FileType } from "./FileType";

export interface FileSystemNode {
    id: string;
    name: string;
    type: FileType;
    parentId: string | null;
    readOnly?: boolean;
    createdAt: Date;
    modifiedAt: Date;
}

export interface FileNode extends FileSystemNode {
    type: typeof FileType.File;
    content: string;
}

export interface DirectoryNode extends FileSystemNode {
    type: typeof FileType.Directory;
}

export interface DirectoryEntry {
    id: string;
    name: string;
    type: FileType;
    parentId: string | null;
    path: string;
    readOnly: boolean;
    createdAt: Date;
    modifiedAt: Date;
}

export type Node = FileNode | DirectoryNode;
