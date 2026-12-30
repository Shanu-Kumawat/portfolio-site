const { test, expect } = require("@playwright/test");
const { PDFDocument } = require("pdf-lib");
const { resume, profile } = require("../src/data/profile.mjs");

test("native mobile navigation reaches the résumé without scripts", async ({ browser, baseURL }) => {
  const page = await browser.newPage({
    baseURL,
    javaScriptEnabled: false,
    viewport: { width: 320, height: 568 },
  });
  try {
    await page.goto("/");
    await page.click("summary");
    await page.click('.menu a[href="/about/"]');
    await page.click('main a[href="/resume/"]');
    await expect(page.locator("h1")).toHaveText(profile.name);
    await expect(page.locator("main a[download]")).toHaveAttribute("href", "/resume.pdf");
    await expect(page.locator('main a[href^="mailto:"]')).toHaveText(profile.email);
    for (const section of resume)
      await expect(page.getByRole("heading", { name: section.title, exact: true })).toBeVisible();
    await page.click('footer a[href="/uses/"]');
    await expect(page.locator("main")).toContainText("Niri");
  } finally {
    await page.close();
  }
});

test("mobile menu returns focus on Escape", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.click("summary");
  await page.locator('.menu a[href="/resume/"]').focus();
  await page.keyboard.press("Escape");
  await expect(page.locator("summary")).toBeFocused();
  await expect(page.locator(".menu a").first()).toBeHidden();
});

test("download and print retain the full résumé on one page", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium", "Chromium PDF export");
  await page.goto("/resume/");
  const downloaded = page.waitForEvent("download");
  await page.click("main a[download]");
  const file = await downloaded;
  expect(file.suggestedFilename()).toBe("Shanu-Kumawat-Resume.pdf");
  expect(await file.failure()).toBeNull();
  await page.emulateMedia({ media: "print" });
  await page.evaluate(() => document.fonts.ready);
  for (const format of ["A4", "Letter"]) {
    const pdf = await PDFDocument.load(await page.pdf({ format }));
    expect(pdf.getPageCount(), format).toBe(1);
  }
});
