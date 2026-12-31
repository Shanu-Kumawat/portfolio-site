const { test, expect } = require("@playwright/test");
const { articlePath } = require("../src/data/releases.mjs");
const { publishedIds } = require("../scripts/publications.mjs");
const { log } = require("../src/data/projects.mjs");
const { execFileSync } = require("node:child_process");

test.describe("static publishing", () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 320, height: 600 } });
  for (const [id, first, second] of [
    ["billing-day", ["Jan 31", "Feb 28", "Mar 31"], ["Jan 31", "Feb 29", "Mar 31"]],
    ["dart-switch-negation", ["case Colors()", "Yes", "then"], ["case Colors()", "No", "else"]],
  ]) {
    if (!publishedIds.includes(id)) continue;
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
    expect(await page.locator(".opening h2 a").evaluateAll(links => links.map(a => a.pathname)))
      .toEqual(publishedIds.map(articlePath));
    for (const id of publishedIds) {
      const path = articlePath(id);
      await page.click(`main a[href="${path}"]`);
      await expect(page.locator('meta[property="og:type"]')).toHaveAttribute("content", "article");
      if (await page.locator(".outline").count()) {
        await page.locator("aside li a").first().click();
        await expect(page.locator("h2:target")).toBeVisible();
      }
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
    if (!publishedIds.includes(id)) continue;
    await page.goto(articlePath(id));
    await expect(page.locator("pre.astro-code[data-language=dart]").filter({ hasText: token }).first()).toBeVisible();
    const text = execFileSync("pdftotext", ["-", "-"], { input: await page.pdf({ format: "A4" }) });
    expect(text.toString()).toContain(token);
  }
});

test("article outline follows scrolling without changing history or trapping short screens", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/writing/billing-day/#which-bill-includes-february-28");
  await page.evaluate(() => document.fonts.ready);
  const outline = page.getByRole("navigation", { name: "Article sections" });
  const current = outline.locator('[aria-current="location"]');
  await expect(current).toHaveAttribute("href", "#which-bill-includes-february-28");
  await expect(outline).toHaveCSS("position", "sticky");
  await expect(outline).toBeInViewport();
  const url = page.url();
  await page.keyboard.press("End");
  // Chromium can still be scrolling to the bottom after the last section activates.
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollHeight - innerHeight - scrollY))
    .toBeLessThan(2);
  await expect(current).toHaveAttribute("href", "#test-the-month-after-february");
  expect(page.url()).toEqual(url);
  await outline.locator("a").first().click();
  await expect(current).toHaveAttribute("href", "#keep-the-move-in-day");
  await expect(page.locator("h2:target")).toBeInViewport();
  await page.setViewportSize({ width: 1280, height: 390 });
  await expect(outline).toHaveCSS("position", "static");
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(outline).toHaveCSS("position", "static");
  await page.setViewportSize({ width: 1280, height: 800 });
  await outline.evaluate(el => { el.style.height = "850px"; });
  await expect(outline).toHaveCSS("position", "static");
});
