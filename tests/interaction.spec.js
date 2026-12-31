const { test, expect } = require("@playwright/test");

test("keyboard, history and preferences", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.locator(".skip-link")).toBeFocused();
  await page.keyboard.press("i");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.click('nav a[href="#work"]');
  await expect(page.locator("#work")).toBeInViewport();
  await page.click('footer a[href="/colophon/"]');
  await page.uncheck("#shortcuts");
  await page.goBack();
  await expect(page).toHaveURL(/#work$/);
  await page.keyboard.press("g");
  await expect(page.locator("html")).not.toHaveAttribute("data-wire", "");
  await expect(page.locator("#theme-toggle")).toHaveAttribute("aria-pressed", "true");
});

test("static wireframe without WebGL", async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await page.goto("/about.html");
  await expect(page.locator("#fallback")).toBeVisible();
  await page.click("#grid");
  await expect(page.locator(".specimen")).toHaveCSS("background-image", /wire.webp/);
});

test.describe("no script", () => {
  test.use({ javaScriptEnabled: false });
  test("navigation and email remain available", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("button:visible")).toHaveCount(0);
    await page.click('nav a[href="#contact"]');
    await expect(page.locator("a.email")).toBeInViewport();
    await expect(page.locator("a.email")).toHaveAttribute("href", "mailto:hello@shanukumawat.com");
    await page.click('footer a[href="/colophon/"]');
    await expect(page.locator("#fallback")).toBeVisible();
    await expect(page.locator("button:visible")).toHaveCount(0);
  });
});

test.describe("rendering", () => {
  test.skip(({ browserName }) => browserName !== "chromium", "Uses Chromium software WebGL");
  test.use({ reducedMotion: "no-preference" });
  for (const path of ["/", "/about.html"]) {
    test(`GPU restoration ${path}`, async ({ page }) => {
      await page.goto(path);
      const canvas = page.locator("#surface");
      await expect(canvas).toHaveCSS("opacity", "1");
      if (path !== "/") await page.locator("[name=warp]").press("ArrowLeft");
      await canvas.evaluate((c) => {
        window.loss = c.getContext("webgl2").getExtension("WEBGL_lose_context");
        window.loss.loseContext();
      });
      await expect(canvas).toHaveCSS("opacity", "0");
      await page.evaluate(() => window.loss.restoreContext());
      await expect(canvas).toHaveCSS("opacity", "1");
      if (path !== "/") {
        await expect(page.locator("output").first()).toHaveText("99%");
        await page.click('[type="reset"]');
        await expect(page.locator("output").first()).toHaveText("100%");
      } else {
        await page.click("nav .motion-switch");
        await page.reload();
        await expect(page.locator("html")).toHaveAttribute("data-paused", "");
        await expect(canvas).toHaveCSS("opacity", "0");
      }
    });
  }
  test("touch, zoom and forced colors", async ({ browser, baseURL }) => {
    const page = await browser.newPage({
      baseURL,
      hasTouch: true,
      deviceScaleFactor: 3,
      viewport: { width: 390, height: 844 },
    });
    await page.goto("/");
    const canvas = page.locator("#surface");
    await expect(canvas).toHaveCSS("opacity", "0");
    await page.touchscreen.tap(190, 400);
    await expect(canvas).toHaveCSS("opacity", "1");
    await page.emulateMedia({ forcedColors: "active" });
    await expect(canvas).toHaveCSS("opacity", "0");
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.evaluate(() => {
      document.documentElement.style.zoom = "200%";
    });
    await expect(page.locator("nav")).toBeInViewport();
    await page.close();
  });
});
