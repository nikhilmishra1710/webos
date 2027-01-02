import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";

const routes = [
    { route: "/", window: "About me" },
    { route: "#/about", window: "About me" },
    { route: "#/projects", window: "Projects" },
    {
        route: "#/projects/online-ide",
        window: "Online IDE & Code Execution Platform",
    },
    { route: "#/projects/tinyredis", window: "TinyRedis" },
    { route: "#/projects/clox", window: "clox" },
    {
        route: "#/projects/api-migration",
        window: "Latency-Critical API Migration",
    },
    {
        route: "#/projects/regional-health-checks",
        window: "Regional Health Checks",
    },
    { route: "#/files", window: "Files" },
    { route: "#/terminal", window: "Terminal" },
    { route: "#/architecture", window: "Architecture" },
    { route: "#/resume", window: "Resume" },
    { route: "#/notes", window: "Notepad" },
    { route: "#/writing", window: "Writing" },
    {
        route: "#/writing/designing-for-failure",
        window: "Designing for failure",
    },
    {
        route: "#/writing/latency-is-a-product-feature",
        window: "Latency is a product feature",
    },
    {
        route: "#/writing/what-clox-taught-me",
        window: "What building a VM taught me about debugging",
    },
    {
        route: "#/writing/small-systems-that-stay-small",
        window: "Small systems that stay small",
    },
    { route: "#/contact", window: "Contact" },
    { route: "#/settings", window: "Settings" },
    { route: "#/tasks", window: "Task Manager" },
    { route: "#/request-flow", window: "Request Flow" },
    { route: "#/bytecode", window: "Bytecode Runner" },
    { route: "#/playground", window: "Little Joys" },
];

async function skipBoot(page: import("@playwright/test").Page) {
    const skip = page.getByRole("button", {
        name: /skip boot sequence/i,
    });
    await skip.click();
    await expect(
        skip,
        "boot screen should close after Skip",
    ).toBeHidden({
        timeout: 15_000,
    });
    await page.waitForLoadState("networkidle");
}

test.describe("Route loading and asset integrity", () => {
    for (const { route, window } of routes) {
        test(`loads ${route} without errors`, async ({ page }) => {
            const errors: string[] = [];
            page.on("pageerror", (err) => errors.push(err.message));
            page.on("console", (msg) => {
                if (msg.type() === "error") errors.push(msg.text());
            });
            page.on("response", (res) => {
                if (res.status() >= 400)
                    errors.push(`${res.status()} ${res.url()}`);
            });

            await page.goto(route);
            await skipBoot(page);

            await expect(
                page.locator(".os-window.is-active"),
                `deep link should open the ${window} app`,
            ).toHaveAttribute("aria-label", `${window} window`);

            // every image that is present must have loaded
            await expect
                .poll(() =>
                    page
                        .locator("img")
                        .evaluateAll((imgs) =>
                            (imgs as HTMLImageElement[])
                                .filter(
                                    (img) =>
                                        !img.complete || img.naturalWidth === 0,
                                )
                                .map((img) => img.src),
                        ),
                )
                .toEqual([]);

            expect(errors).toEqual([]);
        });
    }
});

test("downloads the resume as a PDF", async ({ page }) => {
    await page.goto("#/resume");
    await skipBoot(page);

    for (const button of [
        page.locator('.resume-toolbar button[aria-label="Download resume"]'),
        page.locator(".resume-download"),
    ]) {
        const downloadPromise = page.waitForEvent("download");
        await button.click();
        const download = await downloadPromise;

        expect(download.suggestedFilename()).toBe("Nikhil-Mishra-Resume.pdf");
        expect(await download.failure()).toBeNull();

        const filePath = await download.path();
        expect(filePath).not.toBeNull();
        const bytes = await readFile(filePath!);
        expect(bytes.subarray(0, 5).toString("latin1")).toBe("%PDF-");
        expect(bytes.length).toBeGreaterThan(10_000);
    }
});
