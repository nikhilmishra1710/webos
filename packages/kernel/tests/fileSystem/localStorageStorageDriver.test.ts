import { describe, expect, it } from "vitest";
import {
    FileType,
    LocalStorageStorageDriver,
    type FileNode,
} from "../../src/fileSystem";

function createMemoryStorage() {
    const data = new Map<string, string>();
    return {
        get length() {
            return data.size;
        },
        clear: () => data.clear(),
        getItem: (key: string) => data.get(key) ?? null,
        key: (index: number) => [...data.keys()][index] ?? null,
        removeItem: (key: string) => {
            data.delete(key);
        },
        setItem: (key: string, value: string) => {
            data.set(key, value);
        },
    };
}

describe("LocalStorageStorageDriver", () => {
    it("creates a root directory when initialized empty", async () => {
        const driver = new LocalStorageStorageDriver(
            "test-fs",
            createMemoryStorage() as unknown as Storage,
        );

        await driver.initialize();

        const root = await driver.get("root");
        expect(root?.type).toBe(FileType.Directory);
        expect(root?.parentId).toBeNull();
    });

    it("persists nodes across driver instances", async () => {
        const storage = createMemoryStorage();
        const first = new LocalStorageStorageDriver(
            "test-fs",
            storage as unknown as Storage,
        );
        await first.initialize();

        const createdAt = new Date("2026-01-02T03:04:05.000Z");
        const modifiedAt = new Date("2026-01-02T03:05:06.000Z");
        const file: FileNode = {
            id: "file-1",
            name: "notes.txt",
            type: FileType.File,
            parentId: "root",
            content: "hello",
            createdAt,
            modifiedAt,
        };

        await first.create(file);

        const second = new LocalStorageStorageDriver(
            "test-fs",
            storage as unknown as Storage,
        );
        await second.initialize();

        const restored = (await second.get("file-1")) as FileNode | undefined;
        expect(restored?.name).toBe("notes.txt");
        expect(restored?.content).toBe("hello");
        expect(restored?.createdAt).toBeInstanceOf(Date);
        expect(restored?.createdAt.toISOString()).toBe(createdAt.toISOString());
        expect(restored?.modifiedAt.toISOString()).toBe(modifiedAt.toISOString());
        expect(await second.listChildren("root")).toHaveLength(1);
    });

    it("keeps updates and deletes in sync with storage", async () => {
        const storage = createMemoryStorage();
        const driver = new LocalStorageStorageDriver(
            "test-fs",
            storage as unknown as Storage,
        );
        await driver.initialize();

        const file: FileNode = {
            id: "file-2",
            name: "draft.txt",
            type: FileType.File,
            parentId: "root",
            content: "draft",
            createdAt: new Date(),
            modifiedAt: new Date(),
        };
        await driver.create(file);

        file.content = "updated";
        await driver.update(file);

        const reloaded = new LocalStorageStorageDriver(
            "test-fs",
            storage as unknown as Storage,
        );
        await reloaded.initialize();
        expect((await reloaded.get("file-2"))?.type).toBe(FileType.File);
        expect(((await reloaded.get("file-2")) as FileNode).content).toBe(
            "updated",
        );

        await reloaded.delete("file-2");

        const afterDelete = new LocalStorageStorageDriver(
            "test-fs",
            storage as unknown as Storage,
        );
        await afterDelete.initialize();
        expect(await afterDelete.get("file-2")).toBeUndefined();
        expect(await afterDelete.listChildren("root")).toHaveLength(0);
    });

    it("ignores corrupt stored state and recreates the root", async () => {
        const storage = createMemoryStorage();
        storage.setItem("test-fs", "{not-json");

        const driver = new LocalStorageStorageDriver(
            "test-fs",
            storage as unknown as Storage,
        );
        await driver.initialize();

        const root = await driver.get("root");
        expect(root?.type).toBe(FileType.Directory);
    });

    it("works without localStorage", async () => {
        const driver = new LocalStorageStorageDriver("test-fs", null);
        await driver.initialize();
        expect((await driver.get("root"))?.type).toBe(FileType.Directory);
    });
});
