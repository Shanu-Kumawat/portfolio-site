const { test, expect } = require("@playwright/test");
const { studies, readingOrder } = require("../src/data/studies.mjs");
const { projects, studyPath } = require("../src/data/projects.mjs");

test("ownership, private status and evidence", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#overview")).toContainText("creator and sole maintainer");
  await expect(page.locator("#overview")).toContainText("500+ GitHub stars");
  await expect(page.locator("#parallax")).toContainText("Experimental / Repo coming soon");
  await expect(page.locator("#parallax a")).toHaveCount(0);
  for (const id of Object.keys(projects)) {
    await expect(page.locator(`#${id} h3`)).toContainText(projects[id].title);
    if (studies[id]) await expect(page.locator(`#${id} .study-link`)).toHaveAttribute("href", studyPath(id));
  }
});

test("case studies form a complete reading path without scripts", async ({ browser, baseURL }) => {
  const page = await browser.newPage({ javaScriptEnabled: false, baseURL });
  try {
    await page.goto("/");
    const ids = readingOrder;
    await page.click(`#${ids[0]} .study-link`);
    for (const id of ids) {
      await expect(page).toHaveURL(`${baseURL}${studyPath(id)}`);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
        "href",
        `https://shanukumawat.com${studyPath(id)}`,
      );
      for (const { source, example, more = [] } of studies[id].sections) {
        for (const key of [source, ...more])
          await expect(page.locator(`a[href="${projects[id].sources[key][1]}"]`).first()).toBeVisible();
        if (example) await expect(page.getByText(example.caption, { exact: true })).toBeVisible();
      }
      await expect(page.locator("[data-review], canvas, button:visible")).toHaveCount(0);
      await page.click(".onward a:last-child");
    }
    await page.click(".back-link");
    await expect(page.locator(`#${ids[0]}`)).toBeInViewport();
  } finally {
    await page.close();
  }
});

test("workspace and connectivity figures work without scripting", async ({ browser, baseURL }) => {
  const page = await browser.newPage({ javaScriptEnabled: false, baseURL, reducedMotion: "reduce" });
  try {
    await page.goto("/work/quickshell-overview/");
    const window = page.locator(".floating");
    const first = await window.boundingBox();
    await page.getByLabel("Workspace 1").focus();
    await page.keyboard.press("ArrowRight");
    await expect(page.getByLabel("Workspace 2")).toBeChecked();
    const second = await window.boundingBox();
    expect(second.x).toBeGreaterThan(first.x);
    // Firefox rounds SVG endpoints to fractional layout units.
    expect(Math.abs(second.width - first.width)).toBeLessThan(0.1);
    await page.goto("/work/navix/");
    await page.locator('[name="triangle"][value="second"]').check();
    await expect(page.locator(".triangle-b")).toHaveCSS("fill-opacity", "0.3");
    await expect(page.locator(".triangle-a")).toHaveCSS("fill-opacity", "0");
    await page.goto("/work/native-memory-inspector/");
    await page.getByLabel(/payload/).check();
    const highlighted = await page
      .locator(".bytes span")
      .evaluateAll((cells) =>
        cells
          .filter((cell) => getComputedStyle(cell).backgroundColor === getComputedStyle(document.body).color)
          .map((cell) => cell.textContent),
      );
    expect(highlighted).toEqual(["24", "25", "26", "27", "28", "29", "30", "31"]);
  } finally {
    await page.close();
  }
});
