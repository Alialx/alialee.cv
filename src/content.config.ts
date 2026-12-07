import { defineCollection, reference } from "astro:content"
import { glob } from "astro/loaders"
import { z } from "astro/zod"

const writing = defineCollection({
  loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/writing" }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      /** 1–2 sentence abstract. */
      description: z.string(),
      date: z.coerce.date(),
      updated: z.coerce.date().optional(),
      type: z.enum(["research-note", "explainer", "technical-report", "essay"]),
      topics: z.array(z.string()).default([]),
      status: z.enum(["draft", "published"]).default("draft"),
      featured: z.boolean().default(false),
      /** e.g. "10.5281/zenodo.1234567" (no https://doi.org/ prefix). */
      doi: z.string().optional(),
      /** Link to code or a notebook. */
      code: z.url().optional(),
      /** Slugs of related projects, e.g. [radar]. */
      projects: z.array(reference("projects")).default([]),
      hero: image().optional(),
      heroAlt: z.string().optional(),
    }),
})

const projects = defineCollection({
  // One folder per project: src/content/projects/<slug>/index.mdx + its images.
  loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/projects" }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      /** One plain sentence under the card. */
      summary: z.string(),
      year: z.number().int(),
      status: z.enum(["shipped", "in-progress", "archived"]),
      stack: z.array(z.string()).default([]),
      links: z
        .object({
          demo: z.url().optional(),
          repo: z.url().optional(),
          poster: z.string().optional(),
          docs: z.url().optional(),
        })
        .default({}),
      featured: z.boolean().default(false),
      /** Lower comes first. */
      order: z.number().default(100),
      /**
       * Awards or results, each shown on its own line with a ✦. Optional.
       * A list (highlights: [One, Two]) or a single line (highlights: One).
       */
      highlights: z
        .union([z.string(), z.array(z.string())])
        .default([])
        .transform((h) => (typeof h === "string" ? [h] : h)),
      /** Cover image (card + top of the case study). Path relative to the .mdx. */
      cover: image().optional(),
      coverAlt: z.string().default(""),
      /**
       * Optional looping cover video, served from public/, e.g.
       * "/media/projects/radar/demo.webm". The cover image is its poster.
       * It never autoplays with reduced motion and pauses off-screen.
       */
      coverVideo: z.string().optional(),
      /** Hidden in production builds, like writing drafts. */
      draft: z.boolean().default(false),
    }),
})

export const collections = { writing, projects }
