import type { MarkdownHeading } from "astro"
import { type CollectionEntry, getCollection } from "astro:content"

import { site } from "@/data/site"

export type Post = CollectionEntry<"writing">

/**
 * Drafts show in `pnpm dev` and are hidden from production builds.
 * Set SHOW_DRAFTS=1 to include them in a build (useful for previewing).
 */
export const showDrafts = import.meta.env.DEV || process.env.SHOW_DRAFTS === "1"

/** All visible posts, newest first. */
export async function getPosts(): Promise<Post[]> {
  const posts = await getCollection(
    "writing",
    (p) => showDrafts || p.data.status === "published"
  )
  return posts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf())
}

export const typeLabel: Record<Post["data"]["type"], string> = {
  "research-note": "Research note",
  explainer: "Explainer",
  "technical-report": "Technical report",
  essay: "Essay",
}

export const topicLabel = (t: string) =>
  ({ "ai-agents": "AI agents" })[t] ?? t.replace(/-/g, " ")

export const fmtDate = (d: Date, opts: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-US", { timeZone: "UTC", ...opts }).format(d)

/** "Dec 3, 2026" */
export const longDate = (d: Date) =>
  fmtDate(d, { month: "short", day: "numeric", year: "numeric" })

/** "Dec 3" */
export const shortDate = (d: Date) =>
  fmtDate(d, { month: "short", day: "numeric" })

// ---------------------------------------------------------------------------
// Sections: H2s become steps in the navigator, H3s become sub-steps.
// Reading time and content badges are measured from the raw MDX per section.
// ---------------------------------------------------------------------------

const WPM = 230

export type Badge = "maths" | "code" | "open-question"

export type Section = {
  slug: string
  text: string
  seconds: number
  badges: Badge[]
  subs: { slug: string; text: string }[]
}

type RawSection = { body: string; h3: number }

/** Splits the MDX source at H2s, ignoring headings inside code fences. */
function splitRaw(body: string): { intro: string; parts: RawSection[] } {
  const lines = body.split(/\r?\n/)
  let fence: string | null = null
  let intro = ""
  const parts: RawSection[] = []
  for (const line of lines) {
    const f = /^\s*(`{3,}|~{3,})/.exec(line)
    if (f) {
      if (!fence) fence = f[1][0]
      else if (line.trim().startsWith(fence)) fence = null
    }
    if (!fence && /^##\s/.test(line)) {
      parts.push({ body: "", h3: 0 })
      continue
    }
    if (!fence && /^###\s/.test(line) && parts.length) parts.at(-1)!.h3++
    if (parts.length) parts.at(-1)!.body += line + "\n"
    else intro += line + "\n"
  }
  return { intro, parts }
}

function measure(src: string) {
  const codeLines = [...src.matchAll(/^(`{3,}|~{3,})[^\n]*\n([\s\S]*?)^\1/gm)]
    .map((m) => m[2].split("\n").filter(Boolean).length)
    .reduce((a, b) => a + b, 0)
  const displayMath = (src.match(/^\s*\$\$/gm)?.length ?? 0) / 2
  const prose = src
    .replace(/^(`{3,}|~{3,})[\s\S]*?^\1/gm, " ")
    .replace(/\$\$[\s\S]*?\$\$/g, " ")
    .replace(/<\/?[A-Za-z][^>]*>/g, " ")
    .replace(/^import .*$/gm, " ")
  const words = prose.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length
  const seconds = (words / WPM) * 60 + codeLines * 3 + displayMath * 15
  const badges: Badge[] = []
  if (displayMath >= 1 || /^\s*```math/m.test(src)) badges.push("maths")
  if (codeLines > 0) badges.push("code")
  if (/<OpenQuestion\b/.test(src)) badges.push("open-question")
  return { seconds, badges }
}

/** Pairs the rendered headings (real slugs) with per-section measurements. */
export function getSections(
  body: string,
  headings: MarkdownHeading[]
): { sections: Section[]; introSeconds: number } {
  const hs = headings.filter(
    (h) => (h.depth === 2 || h.depth === 3) && h.slug !== "footnote-label"
  )
  const { intro, parts } = splitRaw(body)
  const sections: Section[] = []
  for (const h of hs) {
    if (h.depth === 2) {
      const raw = parts[sections.length]
      const m = raw ? measure(raw.body) : { seconds: 0, badges: [] }
      sections.push({ slug: h.slug, text: h.text, subs: [], ...m })
    } else if (sections.length) {
      sections.at(-1)!.subs.push({ slug: h.slug, text: h.text })
    }
  }
  return { sections, introSeconds: measure(intro).seconds }
}

/** "43s", "2m" */
export const fmtSeconds = (s: number) =>
  s < 60 ? `${Math.max(5, Math.round(s / 5) * 5)}s` : `${Math.round(s / 60)}m`

export const readingMinutes = (body: string) =>
  Math.max(1, Math.round(measure(body).seconds / 60))

// ---------------------------------------------------------------------------
// Citation
// ---------------------------------------------------------------------------

export function citation(post: Post, url: string) {
  const { title, date, doi, type } = post.data
  const year = date.getUTCFullYear()
  const month = fmtDate(date, { month: "short" }).toLowerCase()
  const { family, given } = site.author
  const link = doi ? `https://doi.org/${doi}` : url
  const plain = `${family}, ${given[0]}. (${year}). ${title} [${typeLabel[type]}]. ${site.domain}. ${link}`
  const key = `${family.toLowerCase().replace(/[^a-z]/g, "")}${year}${
    title
      .toLowerCase()
      .split(/\W+/)
      .find((w) => w.length > 3) ?? ""
  }`
  const bib = [
    `@misc{${key},`,
    `  author       = {${family}, ${given}},`,
    `  title        = {{${title}}},`,
    `  year         = {${year}},`,
    `  month        = ${month},`,
    `  howpublished = {\\url{${url}}},`,
    ...(doi ? [`  doi          = {${doi}},`] : []),
    `  note         = {${typeLabel[type]}}`,
    `}`,
  ].join("\n")
  return { plain, bib }
}
