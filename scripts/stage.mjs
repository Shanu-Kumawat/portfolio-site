import { copyFileSync, mkdirSync, rmSync, readFileSync } from "node:fs";

const files = `index.html about.html 404.html CNAME robots.txt sitemap.xml
base.css style.css pages.css print.css site.js surface.js favicon.svg cover.jpg
wire.webp fold.webp fold-small.webp anton.woff2 inter.woff2 mono.woff2
anton-LICENSE.txt inter-LICENSE.txt mono-LICENSE.txt`.split(/\s+/);

rmSync("_site", { recursive: true, force: true });
mkdirSync("_site");
for (const file of files) copyFileSync(file, `_site/${file}`);

const origin = `https://${readFileSync("CNAME", "utf8").trim()}`;
for (const file of files.filter((name) => /\.(html|css)$/.test(name))) {
  const source = readFileSync(file, "utf8");
  for (const [, ref] of source.matchAll(
    /(?:href="|src="|url\(["']?|property="og:image" content=")([^"')\s]+)/g,
  )) {
    const url = new URL(ref, `${origin}/${file}`);
    if (url.origin !== origin) continue;
    const target = url.pathname.slice(1) || "index.html";
    if (!files.includes(target)) throw Error(`${file}: missing ${target}`);
    if (url.hash && !readFileSync(target, "utf8").includes(`id="${url.hash.slice(1)}"`))
      throw Error(`${file}: missing anchor ${ref}`);
  }
}
