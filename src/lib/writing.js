import { getCollection } from "astro:content";
import { releases } from "../data/releases.mjs";

export async function articles() {
  const entries = await getCollection("writing", ({ id, data }) =>
    releases.includes(id) && data.status === "published");
  if (entries.length !== releases.length) throw new Error("Check the writing release list");
  return entries.sort((a, b) =>
    b.data.published.localeCompare(a.data.published) || a.id.localeCompare(b.id));
}
