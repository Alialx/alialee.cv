// Generates clearly-labelled placeholder media for the project case studies:
// grey wireframe "screenshots" (PNG) and one short looping demo video (WebM).
// Replace these with real screenshots and recordings, then delete this script.
//
//   node scripts/make-placeholders.mjs
//
// Needs Chromium once: pnpm exec playwright install chromium
import { mkdir, readdir, rename, rm } from "node:fs/promises"
import { join } from "node:path"
import { chromium } from "playwright"

const W = 1600
const H = 1000

const base = `
  * { box-sizing: border-box; margin: 0 }
  body { width: ${W}px; height: ${H}px; background: #F7F7F5; color: #111110;
    font-family: -apple-system, "Segoe UI", sans-serif; overflow: hidden }
  .mono { font-family: ui-monospace, Consolas, monospace }
  .tag { position: absolute; right: 40px; bottom: 32px; font-size: 22px;
    color: #74746F; letter-spacing: .02em }
  .dots { position: absolute; inset: 0; opacity: .5;
    background-image: radial-gradient(#E6E6E3 1.5px, transparent 1.5px);
    background-size: 28px 28px }
  .bar { height: 14px; border-radius: 7px; background: #E6E6E3 }
  .card { background: #fff; border: 2px solid #E6E6E3; border-radius: 20px }
`

/** A dashboard-like wireframe: sidebar, header and a chart. */
const dashboard = (title, variant = 0) => `
<style>${base}
  .side { position:absolute; left:0; top:0; bottom:0; width:300px; border-right:2px solid #E6E6E3; background:#fff; padding:48px 36px; display:grid; gap:22px; align-content:start }
  .main { position:absolute; left:300px; right:0; top:0; bottom:0; padding:56px 64px }
  h1 { font-size: 44px; font-weight: 600; letter-spacing: -.02em }
  .grid { display:grid; grid-template-columns: repeat(3, 1fr); gap: 28px; margin-top: 44px }
  .kpi { height: 150px; padding: 28px; display:grid; gap:18px; align-content:start }
  .chart { margin-top: 28px; height: 460px; padding: 32px }
  svg { width: 100%; height: 100% }
</style>
<div class="side">
  <div class="bar" style="width:60%;height:22px;background:#111110"></div>
  ${Array.from({ length: 7 }, (_, i) => `<div class="bar" style="width:${70 - ((i * 13) % 35)}%"></div>`).join("")}
</div>
<div class="main">
  <h1>${title}</h1>
  <div class="grid">
    ${[0, 1, 2].map((i) => `<div class="card kpi"><div class="bar" style="width:40%"></div><div class="bar" style="width:${55 + i * 10}%;height:34px;background:#5C5C58"></div></div>`).join("")}
  </div>
  <div class="card chart">
    <svg viewBox="0 0 1000 380" preserveAspectRatio="none">
      ${[0, 1, 2, 3].map((i) => `<line x1="0" x2="1000" y1="${40 + i * 100}" y2="${40 + i * 100}" stroke="#EFEFEC" stroke-width="2"/>`).join("")}
      <polyline fill="none" stroke="#111110" stroke-width="5" stroke-linejoin="round"
        points="${Array.from({ length: 21 }, (_, i) => `${i * 50},${300 - i * 9 - Math.sin(i * (1.1 + variant)) * 40}`).join(" ")}"/>
      <line x1="0" y1="310" x2="1000" y2="120" stroke="#A3A39E" stroke-width="3" stroke-dasharray="12 10"/>
    </svg>
  </div>
</div>
<div class="tag mono">PLACEHOLDER · replace with a real screenshot</div>`

/** A phone-style screen centred on a dotted background. */
const phone = (title) => `
<style>${base}
  .phone { position:absolute; left:50%; top:60px; width:420px; height:880px; margin-left:-210px; border-radius:56px; background:#fff; border:2px solid #E6E6E3; padding:40px 32px; display:grid; gap:24px; align-content:start }
  .photo { height: 360px; border-radius: 28px; background: repeating-linear-gradient(45deg,#EFEFEC 0 18px,#F7F7F5 18px 36px); display:grid; place-items:center; color:#74746F; font-size:22px }
  h2 { font-size: 30px; font-weight: 600 }
  .sheet { border-radius: 28px; border:2px solid #E6E6E3; padding: 28px; display:grid; gap: 16px }
</style>
<div class="dots"></div>
<div class="phone">
  <div class="bar" style="width:35%;margin:0 auto;height:10px"></div>
  <div class="photo mono">image</div>
  <h2>${title}</h2>
  <div class="sheet">
    <div class="bar" style="width:50%;background:#5C5C58;height:20px"></div>
    <div class="bar" style="width:90%"></div>
    <div class="bar" style="width:75%"></div>
  </div>
</div>
<div class="tag mono">PLACEHOLDER · replace with a real screenshot</div>`

/** An architecture-ish diagram. */
const diagram = (title) => `
<style>${base}
  h1 { position:absolute; left:64px; top:56px; font-size: 40px; font-weight: 600 }
  .box { position:absolute; width:300px; height:150px; display:grid; place-items:center; font-size:26px; color:#5C5C58 }
  svg { position:absolute; inset:0 }
</style>
<div class="dots"></div>
<h1>${title}</h1>
<svg viewBox="0 0 ${W} ${H}"><g stroke="#A3A39E" stroke-width="3" fill="none" stroke-dasharray="10 8">
  <path d="M410 500 H600"/><path d="M900 500 H1090"/><path d="M750 575 V720"/></g></svg>
<div class="box card mono" style="left:110px;top:425px">input</div>
<div class="box card mono" style="left:600px;top:425px">agent</div>
<div class="box card mono" style="left:1090px;top:425px">output</div>
<div class="box card mono" style="left:600px;top:720px">data</div>
<div class="tag mono">PLACEHOLDER · replace with a real diagram</div>`

/** Animated version of the dashboard for the demo video. */
const demo = (title) =>
  dashboard(title)
    .replace(
      "<polyline",
      `<style>polyline{stroke-dasharray:2000;stroke-dashoffset:2000;animation:d 2.4s ease-out .2s forwards}@keyframes d{to{stroke-dashoffset:0}}</style><polyline`
    )
    .replace("replace with a real screenshot", "replace with a real demo video")

const shots = {
  "src/content/projects/radar/cover.png": dashboard("Radar · trend explorer"),
  "src/content/projects/radar/screen-1.png": dashboard(
    "Radar · pick a region",
    1
  ),
  "src/content/projects/radar/screen-2.png": dashboard(
    "Radar · test significance",
    2
  ),
  "src/content/projects/radar/architecture.png": diagram(
    "Radar · architecture"
  ),
  "src/content/projects/ladago/cover.png": phone("Diagnosis (example)"),
  "src/content/projects/ladago/screen-1.png": phone("Scan a leaf"),
  "src/content/projects/dashy/cover.png": dashboard("Dashy", 3),
}

const browser = await chromium.launch()

for (const [file, html] of Object.entries(shots)) {
  await mkdir(join(file, ".."), { recursive: true })
  const page = await browser.newPage({ viewport: { width: W, height: H } })
  await page.setContent(html)
  await page.screenshot({ path: file })
  await page.close()
  console.log("✓", file)
}

// Demo video: record the animated dashboard (WebM via Chromium's recorder).
const outDir = "public/media/projects/radar"
const tmp = join(outDir, ".rec")
await mkdir(tmp, { recursive: true })
const ctx = await browser.newContext({
  viewport: { width: 1280, height: 800 },
  recordVideo: { dir: tmp, size: { width: 1280, height: 800 } },
})
const page = await ctx.newPage()
await page.setContent(
  `<div style="transform:scale(.8);transform-origin:0 0">${demo("Radar · trend explorer")}</div>`
)
await page.waitForTimeout(4000)
await ctx.close()
const [rec] = await readdir(tmp)
await rename(join(tmp, rec), join(outDir, "demo.webm"))
await rm(tmp, { recursive: true, force: true })
console.log("✓", join(outDir, "demo.webm"))

await browser.close()
