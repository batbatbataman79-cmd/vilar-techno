import { chromium } from "playwright"
import fs from "node:fs"
import sharp from "sharp"
import "./serve.mjs"
const b = await chromium.launch({ channel: "chrome" })
const p = await b.newPage({ reducedMotion: "reduce" })
const base = "http://127.0.0.1:" + (process.env.PORT || 4325) + (process.env.BASE_PATH || "/")
const widths = [1920, 1672, 1440, 1280, 1024, 768, 430, 390, 360, 320]
await p.route("https://**", (r) => r.abort())
const errors = []
fs.mkdirSync("qa", { recursive: true })
const pages =
  process.argv.length > 2
    ? process.argv.slice(2)
    : [
        "",
        "uslugi/",
        "uslugi/diagnostika/",
        "uslugi/diagnostika/kompyuternaya-diagnostika/",
        "kompleksnye-predlozheniya/",
        "kompleksnye-predlozheniya/planovoe-to/",
        "ceny/",
        "marki/",
        "marki/mercedes-benz/",
        "avtozapchasti/",
        "business/",
        "o-kompanii/",
        "raboty/",
        "raboty/mercedes-e/",
        "kontakty/",
        "zapis/",
        "otzyvy/",
        "terms/",
        "privacy/",
        "requisites/",
        "missing/",
      ]
for (const path of pages) {
  await p.goto(base + path, { waitUntil: "domcontentloaded" })
  await p.evaluate(() => document.fonts.ready)
  for (const width of widths) {
    await p.setViewportSize({ width, height: width > 1050 ? 941 : 850 })
    const issues = await p.evaluate(() => {
      const errors = []
      if (document.documentElement.scrollWidth > innerWidth + 1)
        errors.push("body " + document.documentElement.scrollWidth)
      for (const e of document.querySelectorAll(
        "h1,h2,h3,.btn,.tile,.photo:not(.hero),.glass>a,.cols>div,.list>div,.list a,.word:not(.hero-word),.columns>div,.form,header,summary",
      )) {
        if (
          e.clientWidth > 0 &&
          e.scrollWidth - e.clientWidth > 3 &&
          !e.matches(".word,.photo,.tile,header")
        )
          errors.push(
            e.className +
              " " +
              e.textContent.trim().slice(0, 18) +
              " " +
              (e.scrollWidth - e.clientWidth),
          )
      }
      return [...new Set(errors)].slice(0, 4)
    })
    if (issues.length) errors.push([path, width, issues])
    if (
      ["", "uslugi/", "marki/mercedes-benz/", "avtozapchasti/", "ceny/"].includes(path) &&
      [390, 768, 1672].includes(width)
    ) {
      await p.evaluate(async () =>
        Promise.all(
          [...document.images].map((x) => {
            x.loading = "eager"
            return x.decode()
          }),
        ),
      )
      const file = "qa/" + (path.replaceAll("/", "-") || "home-") + width + ".png"
      const ss = await p.screenshot({ path: file, fullPage: path !== "ceny/" })
      if (path === "")
        await sharp(ss)
          .resize(width === 390 ? 250 : 340)
          .toFile("tmp/full" + width + ".png")
    }
  }
}
console.log(
  pages.length * widths.length + " widths, " + errors.length + " with issues",
  JSON.stringify(errors.slice(0, 15)),
)
fs.writeFileSync("tmp/widths.json", JSON.stringify(errors))
await b.close()
process.exit(errors.length ? 1 : 0)
