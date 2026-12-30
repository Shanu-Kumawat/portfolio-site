const { test, expect } = require("@playwright/test");

test("one surface moves between the cover and contact, with idle sections in between", async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== "chromium", "Requires software WebGL");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.addInitScript(() => {
    window.drawCount = 0;
    const proto = WebGL2RenderingContext.prototype;
    const draw = proto.drawElements;
    proto.drawElements = function (...args) {
      window.drawCount++;
      return draw.apply(this, args);
    };
  });
  await page.goto("/");
  const draws = () => page.evaluate(() => window.drawCount);
  await expect.poll(draws).toBeGreaterThan(1);
  const surface = await page.locator(".fold canvas").elementHandle();
  await page.locator("#intent").evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
  await expect(page.locator(".cover")).not.toBeInViewport();
  await expect(page.locator(".return-art")).not.toBeInViewport();
  // Give the intersection observer two frames, then observe multiple ambient frame periods.
  const frames = (count) =>
    page.evaluate(
      (n) =>
        new Promise((resolve) => {
          function tick() {
            if (--n <= 0) resolve();
            else requestAnimationFrame(tick);
          }
          requestAnimationFrame(tick);
        }),
      count,
    );
  await frames(2);
  const idle = await draws();
  await frames(15);
  expect(await draws()).toBe(idle);
  await page.locator("#contact").evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
  await expect.poll(draws).toBeGreaterThan(idle);
  expect(await surface.evaluate((c) => c === document.querySelector(".return-art canvas"))).toBe(true);
  await expect(page.locator("canvas")).toHaveCount(1);
});

test("static reading routes load no renderer or third-party resources", async ({ page }) => {
  const requests = [];
  page.on("request", (req) => requests.push(new URL(req.url())));
  await page.goto("/");
  const links = await page.locator(".study-link").evaluateAll((items) => items.map((a) => a.href));
  requests.length = 0;
  for (const href of links) {
    await page.goto(href);
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator('script[src="/site.js"]')).toBeAttached();
  }
  for (const request of requests) {
    expect(request.origin).toBe(new URL(page.url()).origin);
    expect(request.pathname).not.toMatch(/\/(surface\.js|(?:fold(?:-small)?|wire)\.webp)$/);
  }
});
