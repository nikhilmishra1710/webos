import type { EventBus } from "../eventManager/EventBus";

import { FileSystemEvents } from "./FileSystemEvents";
import type {
    DirectoryEntry,
    DirectoryNode,
    FileNode,
    Node,
} from "./FileSystemNode";
import { FileType } from "./FileType";
import { LocalStorageStorageDriver, type StorageDriver } from "./storageDriver";

export class FileSystemManager {
    private readonly storageDriver: StorageDriver;
    private readonly eventBus;

    constructor(eventBus: EventBus, storageDriver?: StorageDriver) {
        this.eventBus = eventBus;
        this.storageDriver = storageDriver ?? new LocalStorageStorageDriver();
        void this.storageDriver.initialize();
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

    async getPath(id: string): Promise<string> {
        const parts: string[] = [];

        let current = await this.storageDriver.get(id);

        if (!current) {
            throw new Error(`Node "${id}" not found.`);
        }

        while (current.parentId !== null) {
            parts.push(current.name);

            const parent = await this.storageDriver.get(current.parentId);

            if (!parent) {
                throw new Error(`Parent "${current.parentId}" not found.`);
            }

            current = parent;
        }

        return "/" + parts.reverse().join("/");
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
        this.eventBus.publish(FileSystemEvents.Changed, null);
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
        this.eventBus.publish(FileSystemEvents.Changed, null);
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
        this.eventBus.publish(FileSystemEvents.Changed, null);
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
        this.eventBus.publish(FileSystemEvents.Changed, null);
    }

    async list(path: string): Promise<readonly DirectoryEntry[]> {
        const node = await this.resolve(path);
        if (!node) return [];

        if (node.type !== FileType.Directory) {
            throw new Error("Not a directory.");
        }

        const files = await this.storageDriver.listChildren(node.id);

        const directoryNodes: DirectoryEntry[] = await Promise.all(
            files.map(async (file) => ({
                id: file.id,
                name: file.name,
                type: file.type,
                parentId: file.parentId,
                createdAt: file.createdAt,
                modifiedAt: file.modifiedAt,
                path: await this.getPath(file.id),
            })),
        );

        return Object.freeze(directoryNodes);
    }
}
