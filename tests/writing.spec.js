const { test, expect } = require("@playwright/test");
const { releases, articlePath } = require("../src/data/releases.mjs");
const { log } = require("../src/data/projects.mjs");
const { execFileSync } = require("node:child_process");

test.describe("static publishing", () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 320, height: 600 } });
  for (const [id, first, second] of [
    ["billing-day", ["Jan 31", "Feb 28", "Mar 31"], ["Jan 31", "Feb 29", "Mar 31"]],
    ["dart-switch-negation", ["case Colors()", "Yes", "then"], ["case Colors()", "No", "else"]],
  ]) {
    test(`keyboard comparison and print fallback: ${id}`, async ({ page }) => {
      await page.goto(articlePath(id));
      const figure = page.locator(".comparison");
      const row = figure.locator("table:visible tbody tr:last-child > *");
      await expect(row).toHaveText(first);
      await figure.getByRole("radio").first().press("ArrowRight");
      await expect(row).toHaveText(second);
      await page.emulateMedia({ media: "print" });
      await expect(figure.locator("table:visible")).toHaveCount(2);
      await expect(figure.locator("fieldset")).toBeHidden();
      await page.goto("/log/");
      await expect(page.locator(`main a[href="${articlePath(id)}"]`)).toBeVisible();
    });
  }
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
  await page.emulateMedia({ media: "print" });
  for (const [id, token] of [["billing-day", "originalAnchorDay"], ["dart-switch-negation", "node.notOperator"]]) {
    await page.goto(articlePath(id));
    await expect(page.locator("pre.astro-code[data-language=dart]").filter({ hasText: token }).first()).toBeVisible();
    const text = execFileSync("pdftotext", ["-", "-"], { input: await page.pdf({ format: "A4" }) });
    expect(text.toString()).toContain(token);
  }
});
