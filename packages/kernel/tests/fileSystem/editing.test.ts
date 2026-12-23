import { describe, expect, it } from "vitest";
import { MemoryStorageDriver } from "../../src/fileSystem";
import { createKernel } from "../helpers/createKernel";

describe("FileSystemManager editing", () => {
    it("creates, writes, and updates files", async () => {
        const kernel = await createKernel();
        const fs = kernel.fileSystem;

        await fs.mkdir("/notes");
        await fs.writeFile("/notes/draft.txt", "hello world");
        expect(await fs.readFile("/notes/draft.txt")).toBe("hello world");
        expect(await fs.exists("/notes/draft.txt")).toBe(true);

        await fs.writeFile("/notes/draft.txt", "updated");
        expect(await fs.readFile("/notes/draft.txt")).toBe("updated");

        await fs.touch("/notes/empty.txt");
        expect(await fs.readFile("/notes/empty.txt")).toBe("");
    });

    it("rejects duplicate paths and missing parents", async () => {
        const kernel = await createKernel();
        const fs = kernel.fileSystem;

        await fs.mkdir("/docs");
        await expect(fs.mkdir("/docs")).rejects.toThrow(/already exists/);
        await expect(fs.touch("/missing/file.txt")).rejects.toThrow();
        await fs.touch("/file.txt");
        await expect(fs.touch("/file.txt")).rejects.toThrow(/already exists/);
        await expect(fs.writeFile("/docs", "nope")).rejects.toThrow(
            /Not a file/,
        );
    });

    it("renames files and folders", async () => {
        const kernel = await createKernel();
        const fs = kernel.fileSystem;

        await fs.mkdir("/notes");
        await fs.writeFile("/notes/old.txt", "content");

        await fs.rename("/notes/old.txt", "new.txt");
        expect(await fs.exists("/notes/old.txt")).toBe(false);
        expect(await fs.readFile("/notes/new.txt")).toBe("content");

        await fs.mkdir("/notes/topic");
        await fs.rename("/notes/topic", "topics");
        expect(await fs.exists("/notes/topics")).toBe(true);

        await fs.touch("/notes/other.txt");
        await expect(fs.rename("/notes/new.txt", "other.txt")).rejects.toThrow(
            /already exists/,
        );
        await expect(fs.rename("/notes/new.txt", "bad/name")).rejects.toThrow(
            /Invalid name/,
        );
    });

    it("removes directories recursively", async () => {
        const kernel = await createKernel();
        const fs = kernel.fileSystem;

        await fs.mkdir("/notes");
        await fs.mkdir("/notes/archive");
        await fs.writeFile("/notes/archive/old.txt", "old");
        await fs.writeFile("/notes/keep.txt", "keep");

        await fs.remove("/notes/archive");
        expect(await fs.exists("/notes/archive")).toBe(false);
        expect(await fs.exists("/notes/archive/old.txt")).toBe(false);
        expect(await fs.readFile("/notes/keep.txt")).toBe("keep");

        await fs.remove("/notes");
        expect(await fs.exists("/notes")).toBe(false);
        await expect(fs.remove("/")).rejects.toThrow(/Cannot remove root/);
    });

    it("lists directories before files in name order", async () => {
        const kernel = await createKernel();
        const fs = kernel.fileSystem;

        await fs.writeFile("/zeta.txt", "");
        await fs.mkdir("/beta");
        await fs.writeFile("/alpha.txt", "");
        await fs.mkdir("/omega");

        const entries = await fs.list("/");
        expect(entries.map((entry) => entry.name)).toEqual([
            "beta",
            "omega",
            "alpha.txt",
            "zeta.txt",
        ]);
    });

    it("publishes change events and works with injected drivers", async () => {
        const kernel = await createKernel();
        await kernel.fileSystem.mkdir("/events");

        let changes = 0;
        const unsubscribe = kernel.eventBus.subscribe("fs.changed", () => {
            changes += 1;
        });
        await kernel.fileSystem.writeFile("/events/log.txt", "one");
        unsubscribe();
        expect(changes).toBe(1);

        const driver = new MemoryStorageDriver();
        await driver.initialize();
        expect((await driver.get("root"))?.type).toBe("directory");
    });

    it("marks files read-only and blocks mutations", async () => {
        const kernel = await createKernel();
        const fs = kernel.fileSystem;

        await fs.mkdir("/published");
        await fs.writeFile("/published/essay.md", "v1");
        await fs.setReadOnly("/published/essay.md");

        expect(await fs.isReadOnly("/published/essay.md")).toBe(true);
        expect((await fs.list("/published"))[0].readOnly).toBe(true);

        await expect(
            fs.writeFile("/published/essay.md", "v2"),
        ).rejects.toThrow(/read-only/);
        await expect(
            fs.rename("/published/essay.md", "other.md"),
        ).rejects.toThrow(/read-only/);
        await expect(fs.remove("/published/essay.md")).rejects.toThrow(
            /read-only/,
        );
        await expect(fs.remove("/published")).rejects.toThrow(/read-only/);
        expect(await fs.readFile("/published/essay.md")).toBe("v1");
        expect(await fs.exists("/published")).toBe(true);

        await fs.setReadOnly("/published/essay.md", false);
        expect(await fs.isReadOnly("/published/essay.md")).toBe(false);
        await fs.writeFile("/published/essay.md", "v2");
        expect(await fs.readFile("/published/essay.md")).toBe("v2");
        await fs.remove("/published/essay.md");
        expect(await fs.exists("/published/essay.md")).toBe(false);
        await expect(fs.isReadOnly("/published/missing.md")).rejects.toThrow(
            /not found/,
        );
    });
});
