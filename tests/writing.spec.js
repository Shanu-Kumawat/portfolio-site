const { test, expect } = require("@playwright/test");
const { releases, articlePath } = require("../src/data/releases.mjs");
const { log } = require("../src/data/projects.mjs");
const { execFileSync } = require("node:child_process");

test.describe("static publishing", () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 320, height: 600 } });
  test("navigate the archive, section links, study and log without scripts", async ({ page }) => {
    await page.goto("/");
    await page.click("summary");
    await page.click('.menu a[href="/writing/"]');
    await expect(page.locator('link[rel="alternate"]')).toHaveAttribute("href", "/rss.xml");
    for (const id of releases) {
      const path = articlePath(id);
      await page.click(`main a[href="${path}"]`);
      await expect(page.locator('meta[property="og:type"]')).toHaveAttribute("content", "article");
      await page.locator("aside li a").first().click();
      await expect(page.locator("h2:target")).toBeVisible();
      await page.click('.onward a[href^="/work/"]');
      await expect(page.locator(`main a[href="${path}"]`)).toBeVisible();
      await page.goto("/writing/");
    }
    await page.click('footer a[href="/log/"]');
    await expect(page.locator(".log-row")).toHaveCount(log.length);
    await page.goto("/");
    expect(await page.locator(".log-row").count()).toBeLessThan(log.length);
  });
});

test("highlighted code stays selectable in print", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium", "Chromium PDF export");
  await page.goto(articlePath("billing-day"));
  await expect(page.locator("pre.astro-code[data-language=dart]")).toBeVisible();
  await page.emulateMedia({ media: "print" });
  const text = execFileSync("pdftotext", ["-", "-"], { input: await page.pdf({ format: "A4" }) });
  expect(text.toString()).toContain("originalAnchorDay");
});
