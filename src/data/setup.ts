/**
 * Everything on the /setup page: workstation, agent flow and tools.
 * Anything containing "TODO" shows on the site as a visible TODO.
 *
 * Entries marked "seen in this repo" were filled in from what this site is
 * built with. Confirm or change them.
 */

/**
 * Workstation: one row per label, values listed left to right.
 * `home: true` includes the row's values in the Setup preview on the home page.
 */
export const workstation: { label: string; items: string[]; home?: boolean }[] =
  [
    { label: "Device", items: ["TODO: laptop / desktop"], home: true },
    { label: "OS", items: ["Windows 11"], home: true }, // seen in this repo
    { label: "Peripherals", items: ["TODO: monitor, keyboard, mouse"] },
    { label: "Shell", items: ["PowerShell", "Git Bash"] }, // seen in this repo
    { label: "Editor", items: ["VS Code"], home: true }, // seen in this repo
    { label: "Browser", items: ["TODO: browser"] },
    { label: "Design", items: ["TODO: design tools"] },
    { label: "Notes", items: ["TODO: notes / productivity"] },
  ]

/**
 * Agent flow: the steps you go through with AI agents, in order.
 * `short` is a one- or two-word name for the home page preview (e.g. "Plan").
 * `tools` appear as small chips. `output` is what the step hands to the next.
 * `loop` describes when a step sends work back to an earlier one.
 */
export type FlowStep = {
  title: string
  short: string
  text: string
  tools?: string[]
  output?: string
  loop?: string
}

export const agentFlow: FlowStep[] = [
  {
    title: "TODO: step one (e.g. frame the problem)",
    short: "TODO",
    text: "TODO: what you do here and why.",
    tools: ["TODO"],
    output: "TODO: what this step produces",
  },
  {
    title: "TODO: step two (e.g. plan with an agent)",
    short: "TODO",
    text: "TODO: how you prompt or brief the agent.",
    tools: ["Claude Code"], // seen in this repo
    output: "TODO",
  },
  {
    title: "TODO: step three (e.g. build and verify)",
    short: "TODO",
    text: "TODO: how the agent works, and how you check its output.",
    tools: ["TODO"],
    output: "TODO",
  },
  {
    title: "TODO: step four (e.g. review and ship)",
    short: "TODO",
    text: "TODO: what you review yourself before it goes out.",
    tools: ["TODO"],
    loop: "TODO: when you send work back, and to which step",
  },
]

/**
 * Tools, grouped. Logos come from Simple Icons (https://simpleicons.org) in
 * full brand colour: set `slug` to the icon's slug (search the site; e.g.
 * "nodedotjs" for Node.js). Some brands aren't in Simple Icons (VS Code,
 * Playwright, Windows, PowerShell, OpenAI): for those, put an SVG in
 * public/icons/tools/ and set `file` (e.g. "vscode.svg"). With neither, a
 * letter tile is shown.
 *
 * `home: true` puts the tool in the logo strip on the home page.
 */
export type Tool = {
  name: string
  slug?: string
  file?: string
  home?: boolean
}

export const tools: { group: string; items: Tool[] }[] = [
  {
    group: "Languages",
    // TypeScript: seen in this repo
    items: [
      { name: "TypeScript", slug: "typescript", home: true },
      { name: "TODO" },
    ],
  },
  {
    group: "Frameworks",
    // Astro: seen in this repo
    items: [{ name: "Astro", slug: "astro", home: true }, { name: "TODO" }],
  },
  {
    group: "AI & agents",
    // Claude Code: seen in this repo
    items: [
      { name: "Claude Code", slug: "claude", home: true },
      { name: "TODO" },
    ],
  },
  {
    group: "Dev tools",
    // seen in this repo
    items: [
      { name: "VS Code" }, // not in Simple Icons: add public/icons/tools/vscode.svg and set file
      { name: "Git", slug: "git", home: true },
      { name: "GitHub", slug: "github", home: true },
      { name: "Node.js", slug: "nodedotjs", home: true },
      { name: "pnpm", slug: "pnpm", home: true },
      { name: "Playwright" }, // not in Simple Icons
    ],
  },
]
