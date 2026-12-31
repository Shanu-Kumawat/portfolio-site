import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { releases } from "./data/releases.mjs";
import { readingOrder } from "./data/studies.mjs";

const date = z.iso.date().refine(value => value <= new Date().toISOString().slice(0, 10));
const writing = defineCollection({
  loader: glob({ base: "./src/content/writing", pattern: releases.map(id => `${id}.md`) }),
  schema: z.strictObject({
    title: z.string().trim().min(1),
    description: z.string().trim().min(1),
    project: z.enum(readingOrder),
    published: date,
    revised: date.optional(),
    status: z.literal("published"),
  }).refine(({ published, revised }) => !revised || revised > published, "Revision must follow publication"),
});
export const collections = { writing };
