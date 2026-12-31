import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parse } from "yaml";
import { releases, publicationDay } from "../src/data/releases.mjs";

// Independently derive expected output from reviewed Markdown, including for browser tests.
export const publications = releases.map(id => {
  assert.match(id, /^[a-z0-9]+(-[a-z0-9]+)*$/);
  const text = readFileSync(`src/content/writing/${id}.md`, "utf8");
  const header = text.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  assert(header, `Missing frontmatter: ${id}`);
  const { status, published, revised, project } = parse(header[1]);
  assert.equal(status, "published");
  return { id, published, revised, project };
}).filter(entry => entry.published <= publicationDay)
  .sort((a, b) => b.published.localeCompare(a.published) || a.id.localeCompare(b.id));
export const publishedIds = publications.map(entry => entry.id);
