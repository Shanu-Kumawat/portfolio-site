import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { chromium } from "@playwright/test";
import { publishedIds } from "./publications.mjs";
import { articlePath } from "../src/data/releases.mjs";
import { studyPath } from "../src/data/projects.mjs";
import { readingOrder } from "../src/data/studies.mjs";

const font = name => readFileSync(`public/${name}.woff2`).toString("base64");
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.route("**/*", route => route.abort());
  await page.setContent(`<style>
    @font-face{font-family:Anton;src:url(data:font/woff2;base64,${font("anton")})}
    @font-face{font-family:Mono;src:url(data:font/woff2;base64,${font("mono")})}
    body{background:#0a0a0a;color:#f5f2e9;margin:58px;font:24px Mono;text-transform:uppercase}
    div{display:flex;justify-content:space-between;border-bottom:2px solid;padding-bottom:22px}
    h1{font:112px/1.09 Anton;letter-spacing:-.02em;text-wrap:balance;margin:44px 0}
    p{position:absolute;left:58px;bottom:58px;font-size:30px;letter-spacing:.03em;margin:0}
  </style><div>Shanu Kumawat <span></span></div><h1></h1><p></p>`);
  for (const path of [...publishedIds.map(articlePath), ...readingOrder.map(studyPath)]) {
    const html = readFileSync(`dist${path}index.html`, "utf8");
    const fits = await page.evaluate(async ({html, path}) => {
      document.querySelector("span").textContent = `${path.startsWith("/work/") ? "Work" : "Writing"} / shanukumawat.com`;
      const heading = document.querySelector("h1");
      const source = new DOMParser().parseFromString(html, "text/html");
      heading.textContent = source.querySelector("h1").textContent;
      const subtitle = document.querySelector("p");
      subtitle.textContent = source.querySelector("[data-project] .opening h2")?.textContent ?? "";
      heading.style.fontSize = "";
      await document.fonts.ready;
      for (let size = 110; size >= 60; size -= 2) {
        if (heading.getBoundingClientRect().bottom <= (subtitle.textContent ? 510 : 580)
          && heading.scrollWidth <= heading.clientWidth && subtitle.offsetWidth <= 1084) return true;
        heading.style.fontSize = `${size}px`;
      }
      return false;
    }, { html, path });
    assert(fits, `Review cover typography: ${path}`);
    await page.screenshot({ path: `dist${path}cover.jpg`, quality: 90 });
  }
} finally {
  await browser.close();
}
