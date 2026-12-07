// Screenshots every page given at 390 / 768 / 1280 px, in light and dark,
// with and without reduced motion. Needs a running server (pnpm preview).
//
//   pnpm build && pnpm preview &
//   pnpm screenshots / /writing /projects
//
// Output: .verify/screens/<page>__<width>__<theme>[__reduced].png
import { mkdir } from "node:fs/promises"
import { chromium } from "playwright"

const BASE = process.env.BASE_URL ?? "http://localhost:4321"
const pages = process.argv.slice(2).length ? process.argv.slice(2) : ["/"]
const widths = [390, 768, 1280]
const themes = ["light", "dark"]
const motions = (process.env.MOTION ?? "full,reduced").split(",")
const OUT = ".verify/screens"
await mkdir(OUT, { recursive: true })

const browser = await chromium.launch()
for (const path of pages) {
  for (const width of widths) {
    for (const theme of themes) {
      for (const motion of motions) {
        const ctx = await browser.newContext({
          viewport: { width, height: 900 },
          deviceScaleFactor: 1,
          colorScheme: theme,
          reducedMotion: motion === "reduced" ? "reduce" : "no-preference",
        })
        const page = await ctx.newPage()
        await page.goto(BASE + path, { waitUntil: "networkidle" })
        // Scroll through to trigger reveals, then return to the top.
        await page.evaluate(async () => {
          for (let y = 0; y < document.body.scrollHeight; y += 400) {
            window.scrollTo(0, y)
            await new Promise((r) => setTimeout(r, 60))
          }
          window.scrollTo(0, 0)
        })
        await page.waitForTimeout(700)
        const name =
          (path === "/"
            ? "home"
            : path.replace(/^\/|\/$/g, "").replace(/\//g, "_")) +
          `__${width}__${theme}` +
          (motion === "reduced" ? "__reduced" : "")
        await page.screenshot({ path: `${OUT}/${name}.png`, fullPage: true })
        await ctx.close()
        console.log("✓", name)
      }
    }
  }
}
await browser.close()
