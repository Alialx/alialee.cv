// Scans dist/ for anything that would make the browser contact another domain.
// Lists every absolute URL found and fails on ones that would load at runtime
// (src=, href on <link>/<script>, CSS url(), fetch, @import). Plain <a href>
// links to other sites are allowed: they only load when clicked.
//
// Run after `pnpm build`: pnpm verify:external
import { readdir, readFile } from "node:fs/promises"
import { join, extname } from "node:path"

const DIST = "dist"
const SITE_HOSTS = new Set(["alialee.cv", "www.alialee.cv"])
// Namespace URIs that appear inside SVG/XML but are never requested.
const IGNORE = [
  /^https?:\/\/www\.w3\.org\//,
  /^https?:\/\/www\.sitemaps\.org\//,
  /^https?:\/\/purl\.org\//,
  /^http:\/\/www\.google\.com\/schemas\/sitemap-/,
]
const TEXT = new Set([
  ".html",
  ".css",
  ".js",
  ".mjs",
  ".xml",
  ".txt",
  ".svg",
  ".json",
  ".webmanifest",
])

async function* walk(dir) {
  for (const d of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, d.name)
    if (d.isDirectory()) yield* walk(p)
    else yield p
  }
}

const runtime = []
const links = new Map()

for await (const file of walk(DIST)) {
  if (!TEXT.has(extname(file))) continue
  const src = await readFile(file, "utf8")
  for (const m of src.matchAll(
    /(?:https?:)?\/\/[a-z0-9.-]+\.[a-z]{2,}[^\s"'<>)`]*/gi
  )) {
    const url = m[0].startsWith("//") ? "https:" + m[0] : m[0]
    if (IGNORE.some((r) => r.test(url))) continue
    let host
    try {
      host = new URL(url).host
    } catch {
      continue
    }
    if (SITE_HOSTS.has(host)) continue
    const before = src.slice(Math.max(0, m.index - 80), m.index)
    const isAnchor = /<a\b[^>]*href=["']?$/i.test(before)
    const isMeta = /<(link rel="?(canonical|alternate|me)|meta)\b[^>]*$/i.test(
      before
    )
    const isFeed = extname(file) === ".xml"
    if (isAnchor || isMeta || isFeed) {
      links.set(url, (links.get(url) ?? 0) + 1)
    } else {
      runtime.push(`${file}: ${url}`)
    }
  }
}

console.log(`Outbound links (only followed when clicked): ${links.size}`)
for (const [u, n] of [...links].sort()) console.log(`  ${u}  ×${n}`)

if (runtime.length) {
  console.error(
    `\n✗ ${runtime.length} runtime reference(s) to external domains:`
  )
  for (const r of runtime) console.error("  " + r)
  process.exit(1)
}
console.log("\n✓ No runtime requests to external domains.")
