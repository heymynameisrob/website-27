import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

const posts = defineCollection({
  loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/posts" }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.date(),
    type: z.string().optional().default("post"),
    company: z.string().optional(),
    component: z.string().optional(),
    hide: z.boolean().default(false).optional(),
    isExternal: z.boolean().default(false).optional(),
    externalLink: z.string().optional(),
  }),
});

export const collections = { posts };
