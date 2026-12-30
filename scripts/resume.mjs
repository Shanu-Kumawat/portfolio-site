import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { chromium } from "@playwright/test";
import { PDFDocument } from "pdf-lib";
import { profile, revision } from "../src/data/profile.mjs";

// Render the actual HTML with the canonical origin for links, entirely offline.
const origin = `https://${readFileSync("dist/CNAME", "utf8").trim()}`;
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ javaScriptEnabled: false, reducedMotion: "reduce" });
  const failed = [];
  page.on("requestfailed", (request) => failed.push(request.url()));
  await page.route("**/*", (route) => {
    const url = new URL(route.request().url());
    const path = url.pathname === "/resume/" ? "/resume/index.html" : url.pathname;
    if (url.origin !== origin || !/^\/(?:resume\/index\.html|[\w-]+\.(css|woff2|svg))$/.test(path))
      return route.abort();
    return route.fulfill({ path: `dist${path}` });
  });
  await page.emulateMedia({ media: "print" });
  await page.goto(`${origin}/resume/`);
  await page.evaluate(() => document.fonts.ready);
  assert.deepEqual(failed, []);
  assert(
    await page.evaluate(() =>
      [400, 700].every((weight) => document.fonts.check(`${weight} 10pt "Inter Print"`)),
    ),
  );
  const pdf = await PDFDocument.load(await page.pdf({ format: "A4", tagged: true }), {
    updateMetadata: false,
  });
  assert.equal(pdf.getPageCount(), 1, "Review résumé pagination before release");
  pdf.setTitle(`${profile.name} — Résumé`);
  pdf.setAuthor(profile.name);
  pdf.setSubject(profile.title);
  pdf.setLanguage("en");
  pdf.setCreator("Shanu Kumawat");
  pdf.setCreationDate(new Date(revision));
  pdf.setModificationDate(new Date(revision));
  writeFileSync("dist/resume.pdf", await pdf.save());
} finally {
  await browser.close();
}
