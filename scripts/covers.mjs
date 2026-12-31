import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { chromium } from "@playwright/test";
import { releases } from "../src/data/releases.mjs";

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
  </style><div>Shanu Kumawat <span>Writing / shanukumawat.com</span></div><h1></h1>`);
  for (const id of releases) {
    const html = readFileSync(`dist/writing/${id}/index.html`, "utf8");
    const fits = await page.evaluate(async html => {
      const heading = document.querySelector("h1");
      heading.textContent = new DOMParser().parseFromString(html, "text/html").querySelector("h1").textContent;
      heading.style.fontSize = "";
      await document.fonts.ready;
      for (let size = 110; size >= 60; size -= 2) {
        if (heading.getBoundingClientRect().bottom <= 580 && heading.scrollWidth <= heading.clientWidth) return true;
        heading.style.fontSize = `${size}px`;
      }
      return false;
    }, html);
    assert(fits, `Review cover typography: ${id}`);
    await page.screenshot({ path: `dist/writing/${id}/cover.jpg`, quality: 90 });
  }
} finally {
  await browser.close();
}
