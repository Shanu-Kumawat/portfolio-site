const { test, expect } = require("@playwright/test");
const { profile } = require("../src/data/profile.mjs");
const { readingOrder } = require("../src/data/studies.mjs");
const { studyPath } = require("../src/data/projects.mjs");
const { articlePath } = require("../src/data/releases.mjs");
const { publishedIds } = require("../scripts/publications.mjs");

test("contact and the complete footer share the viewport where space allows", async ({ page }) => {
  for (const [width, height] of [[1837, 973], [1366, 768], [1280, 720], [390, 844], [360, 800]]) {
    await page.setViewportSize({ width, height });
    await page.goto("about:blank");
    await page.goto("/#contact");
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator(".email")).toBeInViewport({ ratio: .99 });
    await expect(page.locator(".imprint")).toBeInViewport({ ratio: .98 });
    await expect(page.locator("#contact a[href='#top']")).toHaveCount(0);
  }
  await page.setViewportSize({ width: 320, height: 420 });
  const top = page.locator(".imprint a");
  await top.scrollIntoViewIfNeeded();
  await top.click();
  await expect(page.locator("header")).toBeInViewport();
});

test("external footer labels stay on one line with their arrows", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  for (const width of [1837, 1121, 801, 390, 320]) {
    await page.setViewportSize({ width, height: 800 });
    const links = page.locator('.destinations a[href^="https:"]');
    await expect(links).toHaveCount(3);
    expect(await links.evaluateAll(nodes => nodes.every(link => {
      const text = document.createRange();
      text.selectNodeContents(link.firstChild);
      const arrow = link.querySelector("span").getBoundingClientRect();
      const label = text.getBoundingClientRect();
      return text.getClientRects().length === 1 && label.top < arrow.bottom &&
        label.bottom > arrow.top && arrow.right <= innerWidth;
    })), `${width}px`).toBe(true);
  }
});

test("work introduction and menu adapt to viewport changes", async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 390 });
  await page.goto("/#work");
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator(".preface")).toHaveCSS("position", "static");
  const links = await page.locator(".work-directory a").evaluateAll(nodes =>
    nodes.map(node => [node.offsetLeft, node.offsetTop]));
  expect(links[0][0]).toBe(links[2][0]);
  expect(links[1][0]).toBe(links[3][0]);
  expect(links[0][1]).toBe(links[1][1]);
  expect(links[2][1]).toBe(links[3][1]);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.click("summary");
  await expect(page.locator('.menu a[href="/resume/"]')).toBeVisible();
  await page.setViewportSize({ width: 1024, height: 768 });
  await expect(page.locator(".menu")).not.toHaveAttribute("open");
  await expect(page.locator(".preface")).toHaveCSS("position", "sticky");
});

test("reading pages identify the parent section and offer direct contact", async ({ page }) => {
  await page.goto("/writing/billing-day/");
  await expect(page.locator("header a[aria-current]:visible")).toHaveAttribute("href", "/writing/");
  await expect(page.locator('footer a[href^="mailto:"]')).toHaveAttribute("href", `mailto:${profile.email}`);
  await page.click('.onward a[href^="/work/"]');
  await expect(page.locator("header a[aria-current]:visible")).toHaveAttribute("href", "/#work");
  await page.click('footer a[href="/resume/"]');
  await expect(page.locator('footer [aria-current="page"]')).toHaveAttribute("href", "/resume/");
  await page.click('footer .imprint a[href="#top"]');
  await expect(page.locator("header")).toBeInViewport();
});

test("skip the cover and return to a study by keyboard", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await expect(page.locator("#work")).toBeFocused();
  const link = page.locator("#rent-khata .study-link");
  await link.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("h1")).toHaveText("Rent Khata");
  await page.goBack();
  await expect(link).toBeFocused();
  await expect(link).toBeInViewport();
});

test("copy success uses a separate confirmation", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: async (text) => {
          window.copied = text;
        },
      },
    });
  });
  await page.goto("/#contact");
  await page.click("#copy-email-btn");
  expect(await page.evaluate(() => window.copied)).toBe("hello@shanukumawat.com");
  await expect(page.getByRole("status")).toHaveText("Email copied");
});

test("reduced motion avoids creating a homepage WebGL context", async ({ page }) => {
  await page.addInitScript(() => {
    window.contexts = 0;
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (...args) {
      if (args[0] === "webgl2") window.contexts++;
      return original.apply(this, args);
    };
  });
  await page.goto("/");
  expect(await page.evaluate(() => window.contexts)).toBe(0);
});

test("copy denial leaves a plain address selected and a stable action", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", { value: undefined });
    document.execCommand = () => false;
  });
  await page.goto("/#contact");
  await page.click("#copy-email-btn");
  await expect(page.locator("#copy-email-btn")).toHaveText("Copy email");
  await expect(page.getByRole("status")).toContainText("manually");
  expect(await page.evaluate(() => getSelection().toString())).toBe("hello@shanukumawat.com");
});

test("saved theme survives legacy and missing routes", async ({ page }) => {
  await page.goto("/");
  await page.click("#theme-toggle");
  await page.goto("/about.html");
  await expect(page).toHaveURL(/\/colophon\/$/);
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.goto("/404.html");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});

test("text spacing at 320px", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  for (const path of [
    "/",
    "/about/",
    "/uses/",
    "/resume/",
    ...readingOrder.map(studyPath),
    "/log/",
    "/writing/",
    ...publishedIds.map(articlePath),
    "/404.html",
    "/colophon/",
  ]) {
    await page.goto(path);
    await page.addStyleTag({
      content:
        "*{letter-spacing:.12em!important;word-spacing:.16em!important;line-height:1.5!important}p{margin-bottom:2em!important}",
    });
    await page.evaluate(() => document.fonts.ready);
    expect(await page.evaluate(() => document.documentElement.scrollWidth), path).toBe(320);
  }
});

test("rapid theme changes and resuming motion preserve intent", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await page.evaluate(() => {
    const theme = document.querySelector("#theme-toggle");
    theme.click();
    theme.click();
    const pause = document.querySelector("nav .motion-switch");
    pause.click();
    pause.click();
  });
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  expect(await page.evaluate(() => document.getAnimations().map((a) => a.animationName))).not.toContain(
    "press",
  );
});
