import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";
import { profile, resume } from "../src/data/profile.mjs";

const file = "dist/resume.pdf";
const run = (command, ...args) => execFileSync(command, args, { encoding: "utf8" });
const info = run("pdfinfo", file);
assert.match(info, /Tagged:\s+yes/);
assert.match(info, /Pages:\s+1\b/);
assert.match(info, /Author:\s+Shanu Kumawat/);
const fonts = run("pdffonts", file).trim().split("\n").slice(2);
assert(
  fonts.every((font) => font.includes("TrueType")),
  "Use static print fonts",
);
assert(
  fonts.length && fonts.every((font) => /yes\s+yes\s+yes\s+\d+\s+\d+$/.test(font)),
  "Check embedded font subsets and Unicode maps",
);
const urls = run("pdfinfo", "-url", file);
const normalize = (text) => text.normalize("NFKC").replace(/\s+/g, " ").trim();
const text = normalize(run("pdftotext", file, "-"));
assert.doesNotMatch(text, /�|file:|localhost|\/home\//);
let cursor = 0;
function find(value) {
  const position = text.indexOf(normalize(value), cursor);
  assert(position >= 0, `Missing or out of order: ${value}`);
  cursor = position + normalize(value).length;
}
for (const value of [profile.name, profile.title, profile.email, profile.github]) find(value);
assert(urls.includes(`mailto:${profile.email}`) && urls.includes(`https://${profile.github}`));
for (const section of resume) {
  find(section.title);
  for (const entry of section.entries) {
    for (const value of [entry.name, entry.role, entry.period, entry.text, ...(entry.points ?? [])])
      if (value) find(value);
    if (entry.href) assert(urls.includes(entry.href), `Missing PDF link: ${entry.name}`);
  }
}
console.log("Verified résumé metadata, embedded fonts, links and text order.");
