import { FileType } from "./FileType";

export interface FileSystemNode {
    id: string;
    name: string;
    type: FileType;
    parentId: string | null;
    createdAt: Date;
    modifiedAt: Date;
}

export interface FileNode extends FileSystemNode {
    type: FileType.File;
    content: string;
}

export interface DirectoryNode extends FileSystemNode {
    type: FileType.Directory;
}

export type Node = FileNode | DirectoryNode;
