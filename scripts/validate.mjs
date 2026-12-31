import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { parse } from "parse5";
import { XMLParser, XMLValidator } from "fast-xml-parser";
import { releases, articlePath } from "../src/data/releases.mjs";
import { publications, publishedIds } from "./publications.mjs";
import { projects, records, log, projectOrder, studyPath } from "../src/data/projects.mjs";
import { studies, readingOrder } from "../src/data/studies.mjs";

const read = (file) => readFileSync(`dist/${file}`, "utf8");
const withheld = releases.filter(id => !publishedIds.includes(id));
const origin = `https://${read("CNAME").trim()}`;
assert.deepEqual([...readingOrder].sort(), Object.keys(studies).sort());
assert.deepEqual([...projectOrder].sort(), Object.keys(projects).sort());
for (const id of releases) assert.match(id, /^[a-z0-9]+(-[a-z0-9]+)*$/);
assert.deepEqual(readdirSync("src/content/writing").sort(), releases.map(id => `${id}.md`).sort(),
  "Keep unlisted writing outside the repository");
const routes = ["/", "/about/", "/resume/", "/uses/", "/colophon/", "/writing/", "/log/",
  ...publishedIds.map(articlePath), ...readingOrder.map(studyPath)];
const filename = (path) => path.slice(1) + (path.endsWith("/") ? "index.html" : "");

// Astro copies public/ verbatim. Fail closed if an unreviewed file enters the artifact.
const allowed = new Set([
  ...routes.map(filename),
  "404.html",
  "about.html",
  "personal.css",
  "inter-print.woff2",
  "inter-print-bold.woff2",
  "inter-print-LICENSE.txt",
  "resume.pdf",
  "sitemap.xml",
  "rss.xml",
  ...publishedIds.map(id => `writing/${id}/cover.jpg`),
  ...readingOrder.map(id => `${studyPath(id).slice(1)}cover.jpg`),
  "robots.txt",
  "CNAME",
  "base.css",
  "style.css",
  "pages.css",
  "publication.css",
  "print.css",
  "site.js",
  "surface.js",
  "favicon.svg",
  "cover.jpg",
  "wire.webp",
  ...["navix", "electricity-en", "electricity-hi", "invoice", "fields"].map((name) => `media/${name}.webp`),
  "fold.webp",
  "fold-small.webp",
  ...["anton", "inter", "mono"].flatMap((font) => [`${font}.woff2`, `${font}-LICENSE.txt`]),
]);
const files = new Set();
for (const entry of readdirSync("dist", { recursive: true, withFileTypes: true })) {
  if (entry.isDirectory()) continue;
  assert(entry.isFile(), `Unexpected entry: ${entry.name}`);
  files.add(relative("dist", join(entry.parentPath, entry.name)).replaceAll("\\", "/"));
}
assert.deepEqual(files, allowed, "Public file list changed; review the output before publishing");

for (const [id, project] of Object.entries(projects)) {
  assert(/^[a-z0-9-]+$/.test(id) && project.role && project.title && project.summary, `Incomplete: ${id}`);
  const sources = Object.entries(project.sources);
  assert(sources.length || project.status, `Missing evidence or status: ${id}`);
  for (const [key, [label, url]] of sources) {
    assert(label && new URL(url).protocol === "https:", `Invalid source: ${id}/${key}`);
  }
}
for (const [i, [date, , id, key]] of log.entries()) {
  assert(/^\d{4}-(0[1-9]|1[0-2])(-\d\d)?$/.test(date) &&
    new Date(date).toISOString().startsWith(date), `Log date: ${date}`);
  const previous = log.slice(0, i).findLast(([d]) => d.length === date.length);
  assert((!i || date.slice(0, 7) <= log[i - 1][0].slice(0, 7)) &&
    (!previous || date <= previous[0]), `Log order: ${date}`);
  assert(records[id]?.sources[key], `Unknown evidence: ${id}/${key}`);
}

const anchors = new Map();
const refs = [];
function inspect(node, file) {
  if (node.tagName) {
    const attrs = Object.fromEntries(node.attrs.map(({ name, value }) => [name, value]));
    if (node.tagName === "img") {
      assert(attrs.src?.startsWith("/media/") && attrs.alt?.trim(), `Unverified image in ${file}`);
      assert(Number(attrs.width) > 0 && Number(attrs.height) > 0, `Missing image dimensions in ${file}`);
    }
    if (attrs.id) {
      const ids = anchors.get(file);
      assert(!ids.has(attrs.id), `Duplicate ID: ${file}#${attrs.id}`);
      ids.add(attrs.id);
    }
    for (const ref of [attrs.href, attrs.src, attrs.poster]) {
      if (ref !== undefined) refs.push([file, ref]);
    }
    if (["og:image", "twitter:image"].includes(attrs.property ?? attrs.name))
      refs.push([file, attrs.content]);
    if (attrs.rel === "canonical") {
      assert.equal(
        filename(new URL(attrs.href).pathname),
        file === "about.html" ? "colophon/index.html" : file,
      );
      assert.equal(new URL(attrs.href).origin, origin);
    }
    if (attrs.type === "application/ld+json") {
      const data = JSON.parse(node.childNodes[0].value);
      if (data["@type"] === "TechArticle") {
        const entry = publications.find(({ id }) => filename(articlePath(id)) === file);
        assert.equal(data.datePublished, entry.published);
        assert.equal(data.dateModified, entry.revised);
        assert.equal(data.url, origin + articlePath(entry.id));
      }
    }
  }
  for (const child of node.childNodes ?? []) inspect(child, file);
}

for (const file of files) {
  if (/\.(html|xml)$/.test(file)) {
    const content = read(file);
    for (const id of withheld)
      assert(!content.includes(articlePath(id)), `Premature reference to ${id} in ${file}`);
  }
  if (/\.(xml|html|css|js)$/.test(file))
    assert.doesNotMatch(read(file), /\/home\/|\/Users\/|file:\/\/|localhost:|127\.0\.0\.1:|data-review|Draft checklist/i);
  if (file.endsWith(".html")) {
    const html = read(file);
    assert.doesNotMatch(html, /\{\{|\[NEEDS |data-review|Local draft|Draft checklist|\/home\/|file:\/\//i);
    anchors.set(file, new Set());
    inspect(parse(html), file);
  }
  if (file.endsWith(".css")) {
    for (const [, ref] of read(file).matchAll(/url\(\s*['"]?([^'")\s]+)/g)) refs.push([file, ref]);
  }
}
for (const [file, ref] of refs) {
  const url = new URL(ref, `${origin}/${file}`);
  assert(["https:", "mailto:"].includes(url.protocol) && !url.username && !url.password,
    `Unexpected URL scheme or embedded credentials in ${file}`);
  if (url.origin !== origin) continue;
  const target = filename(url.pathname);
  assert(files.has(target), `Missing ${ref} in ${file}`);
  if (url.hash)
    assert(anchors.get(target)?.has(decodeURIComponent(url.hash.slice(1))), `Missing ${ref} in ${file}`);
}
const locations = [...read("sitemap.xml").matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]);
const feed = read("rss.xml");
assert.equal(XMLValidator.validate(feed), true);
const items = [new XMLParser().parse(feed).rss.channel.item ?? []].flat();
assert.deepEqual(items.map(item => item.link), publishedIds.map(id => origin + articlePath(id)));
for (const [i, item] of items.entries()) {
  assert.equal(item.guid, item.link);
  assert(item.title && item.description && Number.isFinite(Date.parse(item.pubDate)));
  assert(!i || Date.parse(items[i - 1].pubDate) >= Date.parse(item.pubDate));
  const body = item["content:encoded"];
  assert.match(body, /<p>/);
  assert.doesNotMatch(body, /<(?:script|iframe|style|fieldset|input)\b/i);
  const source = read(filename(new URL(item.link).pathname));
  const { published } = publications[i];
  assert.equal(item.pubDate, new Date(published).toUTCString());
  assert(source.includes(`property="article:published_time" content="${published}"`));
  assert(source.includes(`datetime="${published}"`));
  assert(source.includes('application/ld+json'));
  assert.equal(body.match(/<table\b/g)?.length, source.match(/<table\b/g)?.length, "RSS must preserve comparison tables");
  for (const [, url] of body.matchAll(/(?:href|src)="([^"]*)"/g)) {
    assert.match(url, /^(https:|mailto:)/);
    if (url.startsWith(origin + "/")) assert(files.has(filename(new URL(url).pathname)), url);
  }
}
assert.deepEqual(locations.sort(), routes.map((route) => origin + route).sort());
assert.match(
  read("index.html"),
  /<!--email_off--><a class="email" href="mailto:hello@shanukumawat.com">.*?<\/a><!--\/email_off-->/,
);
console.log(`Validated ${files.size} public files, ${anchors.size} pages and ${refs.length} references.`);
