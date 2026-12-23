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

    private async find(path: string): Promise<Node | null> {
        try {
            return await this.resolve(path);
        } catch {
            return null;
        }
    }

    private async resolveParent(path: string) {
        const parts = path.split("/").filter(Boolean);

        const name = parts.pop();

        if (!name || name === "." || name === "..") {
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

    private async assertAvailable(parent: Node, name: string, path: string) {
        const siblings = await this.storageDriver.listChildren(parent.id);
        if (siblings.some((node) => node.name === name)) {
            throw new Error(`Path "${path}" already exists.`);
        }
    }

    private assertWritable(node: Node, path: string) {
        if (node.readOnly) {
            throw new Error(`"${path}" is read-only.`);
        }
    }

    async exists(path: string): Promise<boolean> {
        return (await this.find(path)) !== null;
    }

    async isReadOnly(path: string): Promise<boolean> {
        const node = await this.find(path);
        if (!node) throw new Error(`Path "${path}" not found.`);
        return Boolean(node.readOnly);
    }

    async setReadOnly(path: string, readOnly = true): Promise<void> {
        const node = await this.find(path);
        if (!node) throw new Error(`Path "${path}" not found.`);
        if (Boolean(node.readOnly) === readOnly) return;

        if (readOnly) {
            node.readOnly = true;
        } else {
            delete node.readOnly;
        }

        await this.storageDriver.update(node);
        this.eventBus.publish(FileSystemEvents.Changed, null);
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
        this.assertWritable(parent, path);
        await this.assertAvailable(parent, name, path);

        const node: DirectoryNode = {
            id: crypto.randomUUID(),
            name,
            parentId: parent.id,
            type: FileType.Directory,
            createdAt: new Date(),
            modifiedAt: new Date(),
        };

        await this.storageDriver.create(node);
        this.eventBus.publish(FileSystemEvents.Changed, null);
    }

    async touch(path: string) {
        const { parent, name } = await this.resolveParent(path);
        this.assertWritable(parent, path);
        await this.assertAvailable(parent, name, path);

        const node: FileNode = {
            id: crypto.randomUUID(),
            name,
            parentId: parent.id,
            type: FileType.File,
            content: "",
            createdAt: new Date(),
            modifiedAt: new Date(),
        };

        await this.storageDriver.create(node);
        this.eventBus.publish(FileSystemEvents.Changed, null);
    }

    async writeFile(path: string, content: string) {
        const existing = await this.find(path);

        if (existing) {
            if (existing.type !== FileType.File) {
                throw new Error("Not a file.");
            }

            this.assertWritable(existing, path);

            existing.content = content;
            existing.modifiedAt = new Date();

            await this.storageDriver.update(existing);
            this.eventBus.publish(FileSystemEvents.Changed, null);
            return;
        }

        const { parent, name } = await this.resolveParent(path);
        this.assertWritable(parent, path);

        const node: FileNode = {
            id: crypto.randomUUID(),
            name,
            parentId: parent.id,
            type: FileType.File,
            content,
            createdAt: new Date(),
            modifiedAt: new Date(),
        };

        await this.storageDriver.create(node);
        this.eventBus.publish(FileSystemEvents.Changed, null);
    }

    async readFile(path: string): Promise<string> {
        const node = await this.find(path);

        if (!node) {
            throw new Error(`Path "${path}" not found.`);
        }

        if (node.type !== FileType.File) {
            throw new Error("Not a file.");
        }

        return node.content;
    }

    async rename(path: string, nextName: string): Promise<string> {
        const name = nextName.trim();
        if (!name || name === "." || name === ".." || name.includes("/")) {
            throw new Error("Invalid name.");
        }

        const node = await this.find(path);
        if (!node) throw new Error(`Path "${path}" not found.`);
        if (node.id === "root") throw new Error("Cannot rename root.");
        if (node.name === name) return await this.getPath(node.id);
        this.assertWritable(node, path);

        const parent = await this.storageDriver.get(node.parentId ?? "root");
        if (!parent || parent.type !== FileType.Directory) {
            throw new Error("Parent is not a directory.");
        }
        this.assertWritable(parent, path);

        const nextPath = `${path.slice(0, path.lastIndexOf("/"))}/${name}`;
        await this.assertAvailable(parent, name, nextPath);
        node.name = name;
        node.modifiedAt = new Date();
        await this.storageDriver.update(node);
        this.eventBus.publish(FileSystemEvents.Changed, null);
        return await this.getPath(node.id);
    }

    async remove(path: string) {
        const node = await this.find(path);
        if (!node) throw new Error("No such file/directory found");
        if (node.id === "root") {
            throw new Error("Cannot remove root.");
        }

        const collectSubtree = async (target: Node): Promise<Node[]> => {
            const nodes = [target];
            if (target.type === FileType.Directory) {
                const children = await this.storageDriver.listChildren(
                    target.id,
                );
                for (const child of children) {
                    nodes.push(...(await collectSubtree(child)));
                }
            }
            return nodes;
        };

        const subtree = await collectSubtree(node);
        const protectedNode = subtree.find((entry) => entry.readOnly);
        if (protectedNode) {
            throw new Error(
                `"${await this.getPath(protectedNode.id)}" is read-only.`,
            );
        }

        for (const target of [...subtree].reverse()) {
            await this.storageDriver.delete(target.id);
        }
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
                readOnly: Boolean(file.readOnly),
                createdAt: file.createdAt,
                modifiedAt: file.modifiedAt,
                path: await this.getPath(file.id),
            })),
        );

        directoryNodes.sort((a, b) => {
            if (a.type !== b.type) {
                return a.type === FileType.Directory ? -1 : 1;
            }
            return a.name.localeCompare(b.name);
        });

        return Object.freeze(directoryNodes);
    }
}
