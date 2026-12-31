import assert from "node:assert/strict";
import { execFileSync, spawn } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve, sep } from "node:path";
import { once } from "node:events";
import { publicationDay, releases } from "../src/data/releases.mjs";

// Build an independent copy, including Astro's caches. Never mount a private directory.
const input = process.argv[2];
const check = input === "--check";
assert(input, "Pass the path to a trusted Markdown draft outside this repository");
if (!check) assert(!realpathSync(input).startsWith(realpathSync(".") + sep), "Keep drafts outside the repository");
const root = mkdtempSync(join(tmpdir(), "writing-"));
const read = path => readFileSync(join(root, path), "utf8");
const write = (path, text) => writeFileSync(join(root, path), text);
const marker = "unlisted-article-probe";
try {
  for (const path of ["src", "public", "package.json", "astro.config.mjs", "node_modules"]) {
    cpSync(resolve(path), join(root, path), {
      recursive: true,
      filter: source => !source.startsWith(resolve("node_modules/.astro")) && !source.startsWith(resolve("node_modules/.vite")),
    });
  }
  const build = () => execFileSync(process.execPath, ["node_modules/astro/bin/astro.mjs", "build"], {
    cwd: root, env: { ...process.env, ASTRO_TELEMETRY_DISABLED: "1" }, stdio: "inherit",
  });
  const sample = read(`src/content/writing/${releases[0]}.md`);
  const path = "src/content/writing/preview.md";
  if (check) {
    write(path, `${sample}\n\n${marker}`);
    const next = new Date(Date.parse(publicationDay) + 86400000).toISOString().slice(0, 10);
    write("src/content/writing/tomorrow.md", `---
title: "Future publication probe"
description: "A check of the date boundary"
project: rent-khata
status: published
published: "${next}"
---
No headings are required.
`);
    write("src/data/releases.mjs", `${read("src/data/releases.mjs")}\nreleases.push("tomorrow");\n`);
    build();
    for (const file of readdirSync(join(root, "dist"), { recursive: true })) {
      assert(!/preview|tomorrow/.test(file));
      if (/\.(html|xml)$/.test(file)) {
        const content = read(`dist/${file}`);
        assert(!content.includes(marker));
        assert.doesNotMatch(content, /Future publication probe|\/writing\/tomorrow\//);
      }
    }
    // Simulate midnight only in the disposable checkout.
    write("src/data/releases.mjs", read("src/data/releases.mjs").replace(
      /export const publicationDay = .+;/, `export const publicationDay = "${next}";`));
  }
  const draft = check ? `${sample.replace("status: published", "status: draft")}\n\n${marker}` : readFileSync(input, "utf8");
  assert(/^status: draft\r?$/m.test(draft), "Expected status: draft");
  write(path, draft.replace(/^status: draft\r?$/m, "status: published"));
  write("src/data/releases.mjs", `${read("src/data/releases.mjs")}\nreleases.push("preview");\n`);
  build();
  const html = read("dist/writing/preview/index.html");
  if (check) {
    assert(html.includes(marker));
    assert(!read("dist/writing/tomorrow/index.html").includes('class="outline"'));
    for (const file of ["writing/index.html", "rss.xml", "sitemap.xml", "work/rent-khata/index.html"])
      assert(read(`dist/${file}`).includes("/writing/tomorrow/"), file);
    console.log("Verified unlisted content isolation and private preview.");
  } else {
    // Serve just the reading page and its local styles, fonts and images.
    const output = join(root, "review");
    cpSync("public", output, { recursive: true });
    write("review/index.html", html.replace("<head>", `<head><meta name="robots" content="noindex,nofollow">
      <meta name="referrer" content="no-referrer">
      <meta http-equiv="Content-Security-Policy" content="default-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'none'; form-action 'none'">`)
      .replace("<h1>", "<h1>Draft / "));
    console.log("Private reading preview: http://127.0.0.1:4177/ (Ctrl+C to remove)");
    const server = spawn("python3", ["-m", "http.server", "4177", "--bind", "127.0.0.1", "--directory", output],
      { stdio: "inherit" });
    for (const signal of ["SIGINT", "SIGTERM"]) process.once(signal, () => server.kill());
    const [code] = await once(server, "exit");
    if (code) process.exitCode = code;
  }
} finally {
  rmSync(root, { recursive: true, force: true });
}
