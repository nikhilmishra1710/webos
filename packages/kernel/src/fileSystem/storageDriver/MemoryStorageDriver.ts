import type { DirectoryNode, Node } from "../FileSystemNode";
import { FileType } from "../FileType";
import type { StorageDriver } from "./StorageDriver";

export class MemoryStorageDriver implements StorageDriver {
    private readonly nodes = new Map<string, Node>();

    private readonly children = new Map<string | null, Set<string>>();

    async initialize(): Promise<void> {
        const root: DirectoryNode = {
            id: "root",
            name: "/",
            parentId: null,
            type: FileType.Directory,
            createdAt: new Date(),
            modifiedAt: new Date(),
        };

        this.nodes.set(root.id, root);

        this.children.set(null, new Set(["root"]));
        this.children.set(root.id, new Set());
    }

    async create(node: Node): Promise<void> {
        this.nodes.set(node.id, node);

        let children = this.children.get(node.parentId);

        if (!children) {
            children = new Set();
            this.children.set(node.parentId, children);
        }

        children.add(node.id);

        if (node.type === FileType.Directory) {
            this.children.set(node.id, new Set());
        }
    }

    async update(node: Node) {
        this.nodes.set(node.id, node);
    }

    async delete(id: string) {
        const node = this.nodes.get(id);

        if (!node) {
            return;
        }

        this.children.get(node.parentId)?.delete(id);

        this.children.delete(id);

        this.nodes.delete(id);
    }

    async get(id: string) {
        return this.nodes.get(id);
    }

    async listChildren(parentId: string | null) {
        const ids = this.children.get(parentId);

        if (!ids) {
            return [];
        }

        return [...ids].map((id) => this.nodes.get(id)!);
    }

    async clear() {
        this.nodes.clear();
        this.children.clear();
    }
}
