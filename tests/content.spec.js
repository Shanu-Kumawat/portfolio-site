const { test, expect } = require("@playwright/test");
const { studies } = require("../src/data/studies.mjs");
const { projects } = require("../src/data/projects.mjs");

test("ownership, private status and evidence", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#overview")).toContainText("creator and sole maintainer");
  await expect(page.locator("#overview")).toContainText("500+ GitHub stars");
  await expect(page.locator("#parallax")).toContainText("Experimental / Repo coming soon");
  await expect(page.locator("#parallax a")).toHaveCount(0);
  for (const id of Object.keys(projects)) {
    await expect(page.locator(`#${id} h3`)).toContainText(projects[id].title);
    if (studies[id]) await expect(page.locator(`#${id} .study-link`)).toHaveAttribute("href", `/work/${id}/`);
  }
});

test("case studies form a complete reading path without scripts", async ({ browser, baseURL }) => {
  const page = await browser.newPage({ javaScriptEnabled: false, baseURL });
  try {
    await page.goto("/");
    const ids = Object.keys(studies);
    await page.click(`#${ids[0]} .study-link`);
    for (const id of ids) {
      await expect(page).toHaveURL(`${baseURL}/work/${id}/`);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
        "href",
        `https://shanukumawat.com/work/${id}/`,
      );
      for (const { source, example } of studies[id].sections) {
        await expect(page.locator(`a[href="${projects[id].sources[source][1]}"]`).first()).toBeVisible();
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
