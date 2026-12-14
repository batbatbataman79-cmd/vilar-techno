import fs from "node:fs"
import { load } from "cheerio"
import { chromium } from "playwright"
import "./serve.mjs"
const folder = "qa/revision"
fs.mkdirSync(folder, { recursive: true })
const base = "http://127.0.0.1:" + (process.env.PORT || 4325) + (process.env.BASE_PATH || "/")
const groups = { brand: [], service: [] }
for (const f of fs.readdirSync("dist", { recursive: true }).filter((x) => x.endsWith("index.html"))) {
  const raw = fs.readFileSync("dist/" + f, "utf8")
  const kind = raw.includes('class="brand-hero')
    ? "brand"
    : raw.includes('class="service-hero')
      ? "service"
      : null
  if (!kind) continue
  const $ = load(raw)
  groups[kind].push({
    url: f.replaceAll("\\", "/").replace("index.html", ""),
    content: $("." + kind + "-hero").prop("outerHTML"),
  })
}
const [brand, service] = Object.values(groups).map((g) => g.length)
if (brand !== 43 || service !== 207) throw Error("Unexpected counts " + brand + " " + service)
const b = await chromium.launch({ channel: "chrome" })
const p = await b.newPage({ reducedMotion: "reduce" })
await p.route("https://**", (r) => r.abort())
const errors = []
let checks = 0
for (const [kind, items] of Object.entries(groups)) {
  await p.goto(base + items[0].url)
  // Render the production sections together under the same stylesheet for a fast layout matrix.
  await p.evaluate(async (items) => {
    const main = document.querySelector("main")
    main.innerHTML = items.map((x) => x.content).join("")
    await Promise.all([...main.querySelectorAll("img")].map((img) => img.decode()))
    await document.fonts.ready
  }, items)
  for (const width of [1920, 1672, 1440, 1280, 1024, 768, 430, 390, 360, 320]) {
    await p.setViewportSize({ width, height: 900 })
    const issues = await p.evaluate(() => {
      const errors = []
      const header = document.querySelector("header")
      if (header.scrollWidth > innerWidth + 1) errors.push([-1, "header overflow"])
      if (document.body.scrollWidth > innerWidth + 1) errors.push([-1, "body overflow"])
      document.querySelectorAll("main>section").forEach((el, i) => {
        const title = el.querySelector("h1"),
          range = new Range()
        const box = el.getBoundingClientRect()
        const walker = document.createTreeWalker(title, NodeFilter.SHOW_TEXT)
        while (walker.nextNode()) {
          const text = walker.currentNode
          for (const m of text.data.matchAll(/[^\s-]+/g)) {
            range.setStart(text, m.index)
            range.setEnd(text, m.index + m[0].length)
            if (
              range.getBoundingClientRect().height >
              parseFloat(getComputedStyle(title).lineHeight) * 1.6
            )
              errors.push([i, "word split", m[0]])
          }
        }
        const name = el.querySelector(".marque")?.getBoundingClientRect()
        if (name && (name.x < -1 || name.right > innerWidth + 1))
          errors.push([i, "marque", name.x, name.right])
        for (const c of el.querySelectorAll("h1,p,.btn,.brand-shortcuts a")) {
          const r = c.getBoundingClientRect()
          if (c.scrollWidth > c.clientWidth + 2 || r.right > box.right + 1 || r.bottom > box.bottom + 2)
            errors.push([i, "content overflow", c.tagName])
        }
        if (
          !el.querySelector(".actions [data-open=book]")?.dataset.context ||
          !el.querySelector(".actions [data-open=estimate]")?.dataset.context
        )
          errors.push([i, "context missing"])
      })
      return errors
    })
    checks += items.length
    errors.push(...issues.map(([i, ...msg]) => [width, items[i]?.url, ...msg]))
  }
}
await b.close()
console.log({ brand, service, checks, errors: errors.length }, errors.slice(0, 5))
fs.writeFileSync(folder + "/matrix.json", JSON.stringify({ brand, service, checks, errors }))
process.exit(errors.length ? 1 : 0)
