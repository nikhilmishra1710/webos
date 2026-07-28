import { DirectoryNode, FileNode, Node } from "./FileSystemNode";
import { FileType } from "./FileType";
import { MemoryStorageDriver } from "./storageDriver";

export class FileSystemManager {
    private readonly storageDriver = new MemoryStorageDriver();

    constructor() {
        this.storageDriver.initialize();
    }

    private async resolve(path: string): Promise<Node | null> {
        if (path === "/") {
            const node = await this.storageDriver.get("root")!;
            if (!node) return null;
            return node;
        }

        const parts = path.split("/").filter(Boolean);

        let current = await this.storageDriver.get("root");
        if (!current) return null;

        for (const part of parts) {
            if (current.type !== FileType.Directory) {
                throw new Error("Not a directory.");
            }

            const childIds = await this.storageDriver.listChildren(current.id);

            if (!childIds) {
                throw new Error("Directory missing.");
            }

            let next: Node | undefined;

            for (const node of childIds) {
                if (node.name === part) {
                    next = node;
                    break;
                }
            }

            if (!next) {
                throw new Error(`Path "${path}" not found.`);
            }

            current = next;
        }

        return current;
    }

    private async resolveParent(path: string) {
        const parts = path.split("/").filter(Boolean);

        const name = parts.pop();

        if (!name) {
            throw new Error("Invalid path.");
        }

        const parent =
            parts.length === 0
                ? await this.resolve("/")
                : await this.resolve("/" + parts.join("/"));

        if (!parent || parent.type !== FileType.Directory) {
            throw new Error("Parent is not a directory.");
        }

        return {
            parent,
            name,
        };
    }

    async mkdir(path: string) {
        const { parent, name } = await this.resolveParent(path);

        const node: DirectoryNode = {
            id: crypto.randomUUID(),
            name,
            parentId: parent.id,
            type: FileType.Directory,
            createdAt: new Date(),
            modifiedAt: new Date(),
        };

        this.storageDriver.create(node);
    }

    async touch(path: string) {
        const { parent, name } = await this.resolveParent(path);

        const node: FileNode = {
            id: crypto.randomUUID(),
            name,
            parentId: parent.id,
            type: FileType.File,
            content: "",
            createdAt: new Date(),
            modifiedAt: new Date(),
        };

        this.storageDriver.create(node);
    }

    async writeFile(path: string, content: string) {
        const node = await this.resolve(path);
        if (!node) return;

        if (node.type !== FileType.File) {
            throw new Error("Not a file.");
        }

        node.content = content;
        node.modifiedAt = new Date();

        this.storageDriver.update(node);
    }

    async readFile(path: string): Promise<string> {
        const node = await this.resolve(path);

        if (!node) return "";

        if (node.type !== FileType.File) {
            throw new Error("Not a file.");
        }

        return node.content;
    }

    async remove(path: string) {
        const node = await this.resolve(path);
        if (!node) throw new Error("No such file/directory found");
        if (node.id === "root") {
            throw new Error("Cannot remove root.");
        }

        await this.storageDriver.delete(node.id);
    }

    async list(path: string): Promise<readonly Node[]> {
        const node = await this.resolve(path);
        if (!node) return [];

        if (node.type !== FileType.Directory) {
            throw new Error("Not a directory.");
        }

        const files = await this.storageDriver.listChildren(node.id);

        return files;
    }
}
