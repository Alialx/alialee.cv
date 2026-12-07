import { type CollectionEntry, getCollection } from "astro:content"

import { showDrafts } from "@/lib/writing"

export type Project = CollectionEntry<"projects">

/** Visible projects (drafts only in dev / SHOW_DRAFTS=1), by `order`. */
export async function getProjects(): Promise<Project[]> {
  const all = await getCollection(
    "projects",
    (p) => showDrafts || !p.data.draft
  )
  return all.sort(
    (a, b) => a.data.order - b.data.order || b.data.year - a.data.year
  )
}

export const statusLabel: Record<Project["data"]["status"], string> = {
  shipped: "Shipped",
  "in-progress": "In progress",
  archived: "Archived",
}

export const linkLabels = {
  demo: "Demo",
  repo: "Source",
  poster: "Poster",
  docs: "Docs",
} as const
