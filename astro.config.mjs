// @ts-check
import { unified } from "@astrojs/markdown-remark"
import mdx from "@astrojs/mdx"
import sitemap from "@astrojs/sitemap"
import { defineConfig } from "astro/config"
import rehypeKatex from "rehype-katex"
import remarkMath from "remark-math"

import { codeBlock } from "./src/lib/shiki-code-block.mjs"

// TODO: replace with the real domain once bought (keep public/CNAME in sync).
const SITE = process.env.SITE_URL ?? "https://alialee.cv"

export default defineConfig({
  site: SITE,
  trailingSlash: "ignore",
  // Astro 7 defaults to JSX whitespace rules, which drop the space between
  // text and a link on the next line. `true` compresses without losing it.
  compressHTML: true,
  build: { format: "directory" },
  prefetch: false,
  integrations: [mdx(), sitemap({ filter: (page) => !page.includes("/404") })],
  markdown: {
    // Astro 7 defaults to Sätteri, which has no maths support. The unified
    // (remark/rehype) processor runs remark-math + rehype-katex at build time.
    processor: unified({
      remarkPlugins: [remarkMath],
      rehypePlugins: [[rehypeKatex, { output: "html", strict: false }]],
      smartypants: true,
    }),
    shikiConfig: {
      themes: { light: "github-light", dark: "github-dark" },
      defaultColor: false,
      wrap: false,
      transformers: [codeBlock()],
    },
  },
})
