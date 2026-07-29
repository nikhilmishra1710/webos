import { describe, it, expect } from "vitest";
import { createKernel } from "../helpers/createKernel";

describe("mkdir()", () => {
    it("creates a directory", async () => {
        const kernel = await createKernel();

        await kernel.fileSystem.mkdir("/docs");

        const entries = await kernel.fileSystem.list("/");

        expect(entries).toHaveLength(1);
        expect(entries[0].name).toBe("docs");
    });
});
