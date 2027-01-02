import { test, expect } from "@playwright/test";

const routes = ["/", "#/projects", "#/resume", "#/writing"];

test.describe("Route loading and asset integrity", () => {
    for (const route of routes) {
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
