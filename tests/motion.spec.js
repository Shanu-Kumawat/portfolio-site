const { test, expect } = require("@playwright/test");

test.use({ reducedMotion: "no-preference" });

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    window.entrances = [];
    document.addEventListener("animationstart", event => {
      if (event.animationName !== "withdraw") window.entrances.push(event.animationName);
    });
  });
});

test("project hover preserves the row height at the desktop breakpoint", async ({ page }) => {
  await page.setViewportSize({ width: 961, height: 800 });
  await page.goto("/#native-memory-inspector");
  await page.evaluate(() => document.fonts.ready);
  const row = page.locator("#native-memory-inspector");
  const height = await row.evaluate(el => el.offsetHeight);
  await row.locator(".study-link").hover();
  await row.evaluate(el => Promise.all(el.getAnimations({ subtree: true }).map(a => a.finished)));
  expect(await row.evaluate(el => el.offsetHeight)).toBe(height);
});

test("the compact menu stays above moving titles", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/work/navix/");
  await page.click("summary");
  await page.click('.menu a[href="/log/"]');
  await expect(page).toHaveURL(/\/log\/$/);
});

test("fresh study draws its shared edge once, including after scroll reversal", async ({ page }) => {
  await page.goto("/work/navix/");
  const events = () => page.evaluate(() => window.entrances);
  await expect.poll(events).toContain("typeset");
  await expect.poll(events).toContain("draw-rule");
  const edge = page.locator(".shared-edge");
  await edge.scrollIntoViewIfNeeded();
  await expect.poll(events).toContain("connect");
  expect(await events()).not.toContain("rule-in");
  const rule = page.locator(".opening");
  await expect(rule).toHaveCSS("border-top-color", "rgba(0, 0, 0, 0)");
  await expect.poll(() => rule.evaluate(el => {
    const line = getComputedStyle(el, "::before");
    return line.height === "1px" && line.opacity === "1" && line.transform === "none";
  })).toBe(true);
  await page.locator("h1").scrollIntoViewIfNeeded();
  await edge.scrollIntoViewIfNeeded();
  await page.locator('[name="triangle"][value="second"]').check();
  await expect(page.locator(".demo svg")).not.toHaveClass(/entered/);
  expect((await events()).filter(name => name === "connect")).toHaveLength(1);
  await page.goto("/about/");
  await page.goto("/work/navix/");
  await expect(page.locator("html")).toHaveAttribute("data-settled", "");
  await edge.scrollIntoViewIfNeeded();
  expect(await events()).toEqual([]);
});

test("deep links and study history skip the cover and reveal sequence", async ({ page }) => {
  await page.goto("/#work");
  await expect(page.locator(".preface")).toBeInViewport();
  const study = page.locator("#overview .study-link");
  await study.click();
  await expect(page.locator("h1")).toHaveText("Quickshell Overview");
  await page.goBack();
  await expect(study).toBeInViewport();
  await expect(page.locator("html")).toHaveAttribute("data-settled", "");
  expect(await page.evaluate(() => window.entrances)).toEqual([]);
});

test("motion preference changes settle all subsequent groups", async ({ page }) => {
  await page.goto("/uses/");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator("html")).toHaveAttribute("data-settled", "");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.locator(".directory").scrollIntoViewIfNeeded();
  await expect(page.locator(".entered")).toHaveCount(0);
  await page.goto("/resume/");
  await expect(page.locator(".cv h1")).toBeVisible();
  expect(await page.locator(".cv").evaluate(el => el.getAnimations({ subtree: true }).length)).toBe(0);
});
