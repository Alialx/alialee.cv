/**
 * Every piece of personal text on the site lives here.
 * Edit this file to change your name, links, location or "now" status.
 * Anything still marked TODO is shown on the site as a visible TODO.
 */

export const site = {
  name: "Alia Lee",
  // Used in "Cite this". TODO: your family name as it should appear in citations.
  author: { given: "Alia Lee", family: "TODO" },
  // One line under your name on the home page.
  descriptor: "Builder · AI agents, blockchain & applied systems",
  // Used for <meta name="description"> and Open Graph on the home page.
  description: "Alia's home for research notes and project case studies",
  // TODO: real domain (also update public/CNAME and astro.config.mjs).
  url: "https://alialee.cv",
  domain: "alialee.cv",
  email: "TODO@example.com",
  location: "Kuala Lumpur",
  timeZone: "Asia/Kuala_Lumpur",
  locale: "en-GB",
} as const

export type Social = { label: string; href: string; todo?: boolean }

export const socials: Social[] = [
  { label: "GitHub", href: "https://github.com/TODO", todo: true },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/TODO", todo: true },
]

/**
 * The "Dynamic Island" status pill on the home page and the /now page.
 * `status` is the short closed text. `items` show when the pill opens.
 * Bump `updated` whenever you change it.
 */
export const now = {
  updated: "2026-12-07",
  status: "Applying for master's 2027",
  items: [
    { label: "Building", text: "TODO: what you're building right now" },
    { label: "Reading", text: "TODO: a paper or book" },
    { label: "Writing", text: "Why naive trend tests overstate confidence" },
  ],
} as const
