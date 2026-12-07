import rss from "@astrojs/rss"
import type { APIContext } from "astro"
import { getCollection } from "astro:content"

import { site } from "@/data/site"
import { typeLabel } from "@/lib/writing"

export async function GET(context: APIContext) {
  // The feed only ever lists published posts, even with SHOW_DRAFTS=1.
  const posts = (
    await getCollection("writing", (p) => p.data.status === "published")
  ).sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf())

  return rss({
    title: `${site.name}: Writing`,
    description: "Research notes, explainers and technical reports.",
    site: context.site ?? site.url,
    items: posts.map((p) => ({
      title: p.data.title,
      description: p.data.description,
      pubDate: p.data.date,
      link: `/writing/${p.id}/`,
      categories: [typeLabel[p.data.type], ...p.data.topics],
    })),
    customData: "<language>en</language>",
  })
}
