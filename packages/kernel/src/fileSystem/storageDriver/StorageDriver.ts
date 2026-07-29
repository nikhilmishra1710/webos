import type { Node } from "../FileSystemNode";

export interface StorageDriver {
    initialize(): Promise<void>;

    create(node: Node): Promise<void>;

    update(node: Node): Promise<void>;

    delete(id: string): Promise<void>;

    get(id: string): Promise<Node | undefined>;

    listChildren(parentId: string | null): Promise<Node[]>;

    clear(): Promise<void>;
}
