import { test, expect } from "@playwright/test";

const routes = ["/", "#/projects", "#/resume", "#/writing"];

test.describe("Route loading and asset integrity", () => {
    for (const route of routes) {
        test(`loads ${route} without errors and all images render`, async ({
            page,
        }) => {
            const failedRequests: string[] = [];

            // Capture any failed requests (status >= 400)
            page.on("requestfailed", (request) => {
                failedRequests.push(request.url());
            });
            page.on("response", (response) => {
                if (response.status() >= 400) {
                    failedRequests.push(
                        `${response.url()} (${response.status()})`,
                    );
                }
            });

            await page.goto(route, { waitUntil: "networkidle" });

            // Wait for React hydration
            await page.waitForTimeout(2000);
            
            await expect(page.locator("#root")).not.toBeEmpty()
            // Collect all images (including those in canvas/SVG wrappers)
            const images = await page.locator("img").all();
            console.log(`Route ${route}: found ${images.length} images`);

            for (const img of images) {
                // Check naturalWidth > 0 (image actually decoded)
                const naturalWidth = await img.evaluate((el) => {
                    const n = (el as HTMLImageElement).naturalWidth;
                    return n;
                });
                expect(naturalWidth).toBeGreaterThan(0);

                // Check the src is not empty
                const src = await img.getAttribute("src");
                expect(src).toBeTruthy();
                expect(src).not.toContain("/webos/webos/"); // no double base path
            }

            // No failed requests
            expect(failedRequests).toEqual([]);
        });
    }
});
