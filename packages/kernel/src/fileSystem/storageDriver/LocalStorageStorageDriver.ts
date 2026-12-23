import type { DirectoryNode, Node } from "../FileSystemNode";
import { FileType } from "../FileType";
import type { StorageDriver } from "./StorageDriver";

const STORAGE_KEY = "portfolio-os-filesystem";
const STORAGE_VERSION = 1;

interface SerializedNode {
    id: string;
    name: string;
    type: FileType;
    parentId: string | null;
    readOnly?: boolean;
    createdAt: string;
    modifiedAt: string;
    content?: string;
}

interface SerializedFileSystem {
    version: number;
    nodes: SerializedNode[];
}

function resolveStorage(): Storage | null {
    try {
        return typeof globalThis.localStorage === "undefined"
            ? null
            : globalThis.localStorage;
    } catch {
        return null;
    }
}

function isSerializedNode(value: unknown): value is SerializedNode {
    if (!value || typeof value !== "object") return false;

    const node = value as Record<string, unknown>;

    return (
        typeof node.id === "string" &&
        typeof node.name === "string" &&
        (node.type === FileType.File || node.type === FileType.Directory) &&
        (node.parentId === null || typeof node.parentId === "string") &&
        (node.readOnly === undefined || typeof node.readOnly === "boolean") &&
        typeof node.createdAt === "string" &&
        typeof node.modifiedAt === "string" &&
        (node.type !== FileType.File || typeof node.content === "string")
    );
}

function deserializeNode(node: SerializedNode): Node | null {
    const createdAt = new Date(node.createdAt);
    const modifiedAt = new Date(node.modifiedAt);

    if (
        Number.isNaN(createdAt.getTime()) ||
        Number.isNaN(modifiedAt.getTime())
    ) {
        return null;
    }

    if (node.type === FileType.File) {
        return {
            id: node.id,
            name: node.name,
            type: FileType.File,
            parentId: node.parentId,
            ...(node.readOnly ? { readOnly: true } : {}),
            content: node.content ?? "",
            createdAt,
            modifiedAt,
        };
    }

    return {
        id: node.id,
        name: node.name,
        type: FileType.Directory,
        parentId: node.parentId,
        ...(node.readOnly ? { readOnly: true } : {}),
        createdAt,
        modifiedAt,
    };
}

function serializeNode(node: Node): SerializedNode {
    return {
        id: node.id,
        name: node.name,
        type: node.type,
        parentId: node.parentId,
        ...(node.readOnly ? { readOnly: true } : {}),
        createdAt: node.createdAt.toISOString(),
        modifiedAt: node.modifiedAt.toISOString(),
        ...(node.type === FileType.File ? { content: node.content } : {}),
    };
}

export class LocalStorageStorageDriver implements StorageDriver {
    private readonly storageKey: string;
    private readonly storage: Storage | null;
    private readonly nodes = new Map<string, Node>();
    private readonly children = new Map<string | null, Set<string>>();

    constructor(storageKey = STORAGE_KEY, storage?: Storage | null) {
        this.storageKey = storageKey;
        this.storage = storage === undefined ? resolveStorage() : storage;
    }

    async initialize(): Promise<void> {
        this.nodes.clear();
        this.children.clear();

        const saved = this.read();

        if (saved) {
            for (const serialized of saved.nodes) {
                const node = deserializeNode(serialized);
                if (node) this.nodes.set(node.id, node);
            }

            const root = this.nodes.get("root");
            if (root?.type === FileType.Directory) {
                this.rebuildChildren();
                return;
            }

            this.nodes.clear();
        }

        this.createRoot();
        this.persist();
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

        this.persist();
    }

    async update(node: Node): Promise<void> {
        this.nodes.set(node.id, node);
        this.persist();
    }

    async delete(id: string): Promise<void> {
        const node = this.nodes.get(id);
        if (!node) return;

        this.children.get(node.parentId)?.delete(id);
        this.children.delete(id);
        this.nodes.delete(id);
        this.persist();
    }

    async get(id: string): Promise<Node | undefined> {
        return this.nodes.get(id);
    }

    async listChildren(parentId: string | null): Promise<Node[]> {
        const ids = this.children.get(parentId);
        if (!ids) return [];

        return [...ids]
            .map((id) => this.nodes.get(id))
            .filter((node): node is Node => node !== undefined);
    }

    async clear(): Promise<void> {
        this.nodes.clear();
        this.children.clear();

        try {
            this.storage?.removeItem(this.storageKey);
        } catch {
            // Storage can be unavailable in private or restricted contexts.
        }
    }

    private createRoot(): void {
        const now = new Date();
        const root: DirectoryNode = {
            id: "root",
            name: "/",
            parentId: null,
            type: FileType.Directory,
            createdAt: now,
            modifiedAt: now,
        };

        this.nodes.set(root.id, root);
        this.children.set(null, new Set([root.id]));
        this.children.set(root.id, new Set());
    }

    private rebuildChildren(): void {
        this.children.clear();
        this.children.set(null, new Set());

        for (const node of this.nodes.values()) {
            let siblings = this.children.get(node.parentId);
            if (!siblings) {
                siblings = new Set();
                this.children.set(node.parentId, siblings);
            }
            siblings.add(node.id);

            if (node.type === FileType.Directory) {
                this.children.set(node.id, new Set());
            }
        }
    }

    private read(): SerializedFileSystem | null {
        if (!this.storage) return null;

        try {
            const raw = this.storage.getItem(this.storageKey);
            if (!raw) return null;

            const parsed: unknown = JSON.parse(raw);
            if (!parsed || typeof parsed !== "object") return null;

            const data = parsed as Record<string, unknown>;
            if (
                data.version !== STORAGE_VERSION ||
                !Array.isArray(data.nodes) ||
                !data.nodes.every(isSerializedNode)
            ) {
                return null;
            }

            return {
                version: STORAGE_VERSION,
                nodes: data.nodes,
            };
        } catch {
            return null;
        }
    }

    private persist(): void {
        if (!this.storage) return;

        const payload: SerializedFileSystem = {
            version: STORAGE_VERSION,
            nodes: [...this.nodes.values()].map(serializeNode),
        };

        try {
            this.storage.setItem(this.storageKey, JSON.stringify(payload));
        } catch {
            // Quota or privacy errors should not crash the filesystem.
        }
    }
}
