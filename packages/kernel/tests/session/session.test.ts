import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { Kernel, SESSION_STORAGE_KEY } from "../../src";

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

function registerApps(kernel: Kernel) {
    for (const id of ["alpha", "beta", "notes"]) {
        kernel.registerApplication({
            id,
            name: id,
            version: "1.0.0",
            component: () => null,
        });
    }
}

async function boot() {
    const kernel = new Kernel();
    registerApps(kernel);
    await kernel.initialize(() => {}, { instant: true });
    return kernel;
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

let originalDescriptor: PropertyDescriptor | undefined;

beforeEach(() => {
    originalDescriptor = Object.getOwnPropertyDescriptor(
        globalThis,
        "localStorage",
    );
    Object.defineProperty(globalThis, "localStorage", {
        value: createMemoryStorage(),
        configurable: true,
        writable: true,
    });
});

afterEach(() => {
    if (originalDescriptor) {
        Object.defineProperty(globalThis, "localStorage", originalDescriptor);
    } else {
        delete (globalThis as { localStorage?: Storage }).localStorage;
    }
});

describe("workspace session restore", () => {
    it("persists and restores windows, geometry, focus, and args", async () => {
        const first = await boot();
        first.runtime.launch("notes", { args: { path: "/notes/hello.txt" } });
        first.runtime.launch("alpha");
        first.runtime.launch("beta");

        const alpha = first.windowManager
            .list()
            .find((window) => window.applicationId === "alpha")!;
        const beta = first.windowManager
            .list()
            .find((window) => window.applicationId === "beta")!;
        first.windowManager.move(alpha.id, {
            x: 80,
            y: 110,
            width: 600,
            height: 460,
        });
        first.windowManager.move(beta.id, {
            x: 160,
            y: 140,
            width: 720,
            height: 520,
        });

        await wait(200);

        const saved = JSON.parse(localStorage.getItem(SESSION_STORAGE_KEY)!);
        expect(saved.version).toBe(1);
        expect(saved.windows).toHaveLength(3);

        const second = await boot();
        const restored = second.windowManager.list();
        expect(restored).toHaveLength(3);

        const restoredAlpha = restored.find(
            (window) => window.applicationId === "alpha",
        )!;
        const restoredBeta = restored.find(
            (window) => window.applicationId === "beta",
        )!;
        expect(restoredAlpha.x).toBe(80);
        expect(restoredAlpha.y).toBe(110);
        expect(restoredAlpha.width).toBe(600);
        expect(restoredAlpha.height).toBe(460);
        expect(restoredBeta.x).toBe(160);
        expect(restoredBeta.y).toBe(140);
        expect(restoredBeta.width).toBe(720);
        expect(restoredBeta.height).toBe(520);
        expect(restoredBeta.focused).toBe(true);
        expect(restoredAlpha.focused).toBe(false);

        const notes = restored.find(
            (window) => window.applicationId === "notes",
        )!;
        expect(
            second.runtime.getRunningApplication(notes.processId)?.context.args,
        ).toEqual({ path: "/notes/hello.txt" });
    });

    it("restores maximized and minimized window states", async () => {
        const first = await boot();
        first.runtime.launch("alpha");
        first.runtime.launch("beta");

        const alpha = first.windowManager
            .list()
            .find((window) => window.applicationId === "alpha")!;
        const beta = first.windowManager
            .list()
            .find((window) => window.applicationId === "beta")!;
        first.windowManager.maximize(beta.id);
        first.windowManager.minimize(alpha.id);
        await wait(200);

        const second = await boot();
        const restoredAlpha = second.windowManager
            .list()
            .find((window) => window.applicationId === "alpha")!;
        const restoredBeta = second.windowManager
            .list()
            .find((window) => window.applicationId === "beta")!;

        expect(restoredAlpha.state).toBe("Minimized");
        expect(restoredAlpha.focused).toBe(false);
        expect(restoredBeta.state).toBe("Maximized");
        expect(restoredBeta.focused).toBe(true);
        expect(restoredBeta.width).toBe(1200);
        expect(restoredBeta.height).toBe(736);
    });

    it("clamps restored geometry into the viewport and skips unknown apps", async () => {
        localStorage.setItem(
            SESSION_STORAGE_KEY,
            JSON.stringify({
                version: 1,
                windows: [
                    {
                        applicationId: "alpha",
                        x: 5000,
                        y: 5000,
                        width: 9000,
                        height: 9000,
                        restore: { x: 5000, y: 5000, width: 9000, height: 9000 },
                        state: "normal",
                        focused: true,
                        zIndex: 1,
                    },
                    {
                        applicationId: "missing-app",
                        x: 10,
                        y: 10,
                        width: 300,
                        height: 300,
                        restore: { x: 10, y: 10, width: 300, height: 300 },
                        state: "normal",
                        focused: false,
                        zIndex: 2,
                    },
                ],
            }),
        );

        const kernel = await boot();
        const windows = kernel.windowManager.list();
        expect(windows).toHaveLength(1);
        expect(windows[0].applicationId).toBe("alpha");
        expect(windows[0].width).toBe(1200);
        expect(windows[0].height).toBe(736);
        expect(windows[0].x).toBe(0);
        expect(windows[0].y).toBe(0);
    });

    it("ignores corrupt session data", async () => {
        localStorage.setItem(SESSION_STORAGE_KEY, "{not-json");
        const kernel = await boot();
        expect(kernel.windowManager.list()).toHaveLength(0);
    });

    it("resets the workspace and clears the saved session", async () => {
        const first = await boot();
        first.runtime.launch("alpha");
        first.runtime.launch("beta");
        await wait(160);

        first.resetWorkspace();
        expect(first.windowManager.list()).toHaveLength(0);
        expect(first.runtime.list()).toHaveLength(0);

        const saved = JSON.parse(localStorage.getItem(SESSION_STORAGE_KEY)!);
        expect(saved.windows).toHaveLength(0);

        const second = await boot();
        expect(second.windowManager.list()).toHaveLength(0);
    });
});
