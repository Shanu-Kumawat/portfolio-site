import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { releases } from "./data/releases.mjs";
import { readingOrder } from "./data/studies.mjs";
import { log } from "./data/projects.mjs";

const date = z.iso.date().refine(value => value <= new Date().toISOString().slice(0, 10));
const writing = defineCollection({
  loader: glob({ base: "./src/content/writing", pattern: releases.map(id => `${id}.md`) }),
  schema: z.strictObject({
    title: z.string().trim().min(1),
    description: z.string().trim().min(1),
    project: z.enum(readingOrder),
    event: z.string().optional(),
    published: date,
    revised: date.optional(),
    status: z.literal("published"),
  }).refine(({ published, revised }) => !revised || revised > published, "Revision must follow publication")
    .refine(({ event, project }) => event === undefined ||
      log.some(([, , id, key]) => id === project && event === key), "Unknown project log entry"),
});
export const collections = { writing };
