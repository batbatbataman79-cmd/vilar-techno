import { chromium } from "playwright"
import { AxeBuilder } from "@axe-core/playwright"
import fs from "node:fs"
import "./serve.mjs"
const browser = await chromium.launch({ channel: "chrome" })
const ctx = await browser.newContext({ reducedMotion: "reduce" })
const p = await ctx.newPage()
const base =
  (process.env.QA_URL ||
    "http://127.0.0.1:" + (process.env.PORT || 4325) + (process.env.BASE_PATH || "/")) + "account/"
const errors = [],
  checks = []
const dest = "qa/garage/"
fs.mkdirSync(dest, { recursive: true })
p.on("pageerror", (e) => {
  errors.push(e.message)
  console.log(e.message)
})
p.on("response", (r) => {
  if (r.status() >= 400) errors.push([r.status(), r.url()])
})
p.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text())
})
p.setDefaultTimeout(5000)
const widths = process.env.QA_URL ? [390] : [1440, 390, 320, 360, 430, 768, 1024, 1280, 1672, 1920]
const routes = [
  "login",
  "",
  "garage",
  "garage/bmw",
  "bookings/new/?service=Плановое ТО",
  "orders",
  "orders/000124?tab=3",
  "orders/000124/approval",
  "history",
  "recommendations",
  "notifications",
  "profile",
  "garage/add",
  "bookings",
]
try {
  await p.goto(base)
  await p.waitForSelector(".login")
  for (const [k, r] of routes.entries()) {
    if (k === 1) {
      await p.getByText("Войти в демо-аккаунт").click()
      await p.waitForSelector(".hero-car")
    }
    if (k > 1) {
      await p.goto(base + "#/" + r)
      await p.waitForFunction(() => window.scrollY === 0)
      await p.waitForTimeout(70)
    }
    if (k === 4) for (let i = 0; i < 2; i++) await p.getByText("Продолжить", { exact: true }).click()
    if (k === 7) await p.getByRole("checkbox").first().check()
    if (k === 8) await p.getByText("Замена масла и фильтров", { exact: true }).first().click()
    for (const width of widths) {
      await p.setViewportSize({ width, height: width < 600 ? 844 : 970 })
      await p.evaluate(async () => {
        await document.fonts.ready
        await Promise.all(
          [...document.images].map((x) => {
            x.loading = "eager"
            return x.decode()
          }),
        )
      })
      const info = await p.evaluate(() => [
        document.querySelector("h1")?.innerText,
        document.documentElement.scrollWidth - innerWidth,
      ])
      if (info[1] || !info[0]) errors.push([r, width, ...info])
      checks.push([r, width, ...info])
      if ([1440, 390, 320].includes(width))
        await p.screenshot({ path: dest + width + "-" + k + ".png", fullPage: true })
      if (width === 1440 && !process.env.SKIP_AXE) {
        const { violations } = await new AxeBuilder({ page: p })
          .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
          .analyze()
        for (const v of violations) errors.push([r, v.id, v.nodes[0].target, v.nodes[0].failureSummary])
      }
    }
    console.log(k, r, errors.length)
  }
} catch (e) {
  errors.push(String(e).slice(0, 350))
}
fs.writeFileSync(dest + "visual.json", JSON.stringify({ errors, checks }, null, 2))
console.log(checks.length, errors.slice(0, 4))
await browser.close()
process.exit(errors.length ? 1 : 0)
