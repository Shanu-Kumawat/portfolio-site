const { test, expect } = require("@playwright/test");
const { studies } = require("../src/data/studies.mjs");
const { studyPath } = require("../src/data/projects.mjs");
const { articlePath } = require("../src/data/releases.mjs");
const { publishedIds } = require("../scripts/publications.mjs");

test.beforeEach(({ page }) => {
  page.on("pageerror", (error) => {
    throw error;
  });
  page.on("response", (response) => expect(response.status(), response.url()).toBeLessThan(400));
});

for (const path of [
  "/",
  "/about/",
  "/uses/",
  "/writing/",
  "/log/",
  ...publishedIds.map(articlePath),
  "/resume/",
  "/colophon/",
  "/404.html",
  ...Object.keys(studies).map(studyPath),
]) {
  test(`layout and accessibility ${path}`, async ({ page, browserName }) => {
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);
    if (browserName === "chromium") await page.addScriptTag({ path: require.resolve("axe-core/axe.min.js") });
    for (const [width, height] of [
      [1440, 900],
      [844, 390],
      [320, 600],
      [390, 844],
    ]) {
      await page.setViewportSize({ width, height });
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      if (browserName !== "chromium" || ![1440, 390].includes(width)) continue;
      if (width === 390 && path !== "/404.html") await page.click("#theme-toggle");
      const violations = await page.evaluate(async () =>
        (
          await axe.run({
            runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] },
          })
        ).violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
      );
      expect(violations).toEqual([]);
      if (path === "/")
        await expect(page).toHaveScreenshot(`cover-${width}.png`, { maxDiffPixelRatio: 0.01 });
    }
  });
}
