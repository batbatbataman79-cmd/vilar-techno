import fs from "node:fs"
import { chromium } from "playwright"
import assert from "node:assert/strict"

const live = process.env.QA_URL
const root = live || "http://127.0.0.1:" + (process.env.PORT || 4325) + (process.env.BASE_PATH || "/")
const dir = "qa/arrival/" + (live ? "online" : "local")
fs.mkdirSync(dir, { recursive: true })
const checks = []
const errors = []
async function check() {
  if (!live) {
    await import("./serve.mjs")
    const pages = fs.readdirSync("dist", { recursive: true }).filter((x) => x.endsWith(".html"))
    for (const page of pages) {
      const html = fs.readFileSync("dist/" + page, "utf8")
      assert.equal(html.split("img/vilar-horizontal.svg").length - 1, 3, page)
      for (const path of [
        "vilar-vertical.svg",
        "vilar-symbol.svg",
        "arrival-portrait.mp4",
        "arrival-wide.mp4",
      ])
        assert.ok(html.includes(path), page)
      assert.ok(!/img\/(logo|favicon)\.webp/.test(html), page)
    }
    checks.push(pages.length + " pages")
  }
  const b = await chromium.launch({ channel: "chrome" })
  try {
    const p = await b.newPage()
    p.setDefaultTimeout(7000)
    const q = (s) => p.locator(s)
    const videos = new Set()
    p.on("pageerror", (e) => errors.push(String(e)))
    p.on("request", (r) => {
      if (r.url().endsWith(".mp4")) videos.add(r.url())
    })
    const open = async (path = "") => {
      videos.clear()
      const response = await p.goto(root + path, { waitUntil: "domcontentloaded" })
      assert.ok(response.ok(), response.status() + " " + path)
    }
    const shot = (name) => p.screenshot({ path: dir + "/" + name + ".png", timeout: 4000 })
    const visibleMark = () =>
      p.waitForFunction(() => {
        const logo = document.querySelector("#arrival picture")
        return (
          document.querySelector("#arrival").classList.contains("finishing") &&
          parseFloat(getComputedStyle(logo).opacity) > 0.98 &&
          new DOMMatrix(getComputedStyle(logo).transform).a > 0.999
        )
      })
    for (let [width, height, name, src] of [
      [1440, 860, "wide", "horizontal"],
      [390, 844, "portrait", "vertical"],
    ]) {
      await p.setViewportSize({ width, height })
      await open("?intro=1")
      await p.waitForFunction(() => document.querySelector("#arrival video")?.currentTime > 0.25)
      assert.deepEqual([...videos], [root + "arrival-" + name + ".mp4"])
      await shot(name + "-road")
      await p.waitForFunction(() => document.querySelector("#arrival video").currentTime > 2.91)
      await shot(name + "-bay")
      await visibleMark()
      assert.equal(
        await q("#arrival img").evaluate((el) => el.currentSrc),
        root + "img/vilar-" + src + ".svg",
      )
      const rect = await q("#arrival img").boundingBox()
      assert.ok(rect.width > width * 0.88 && rect.width <= width)
      await shot(name + "-finish")
      await q("#arrival").waitFor({ state: "hidden", timeout: 1900 })
      await shot(name + "-home")
      const logo = q("header .logo img")
      assert.equal(await logo.evaluate((img) => img.src), root + "img/vilar-horizontal.svg")
      assert.ok(await logo.evaluate((img) => img.naturalWidth > 0))
      assert.equal(
        await q("link[rel=icon]").evaluate((link) => link.href),
        root + "img/vilar-symbol.svg",
      )
      checks.push(name + " film, logo, header, icon")
    }
    await open("stati/")
    await q("footer .logo img").scrollIntoViewIfNeeded()
    await q("footer .logo img").evaluate((img) => img.decode())
    assert.equal(videos.size, 0)
    assert.ok(await q("#arrival").isHidden())
    checks.push("repeat and footer")
    if (!live) {
      await open("marki/bmw/?intro=1")
      await q("#arrival button").click()
      assert.ok(await q("#arrival").isHidden())
      await open("?intro=1")
      await p.waitForFunction(() => document.querySelector("video").currentTime > 0)
      await p.keyboard.press("Escape")
      assert.ok(await q("#arrival").isHidden())
      await p.route("**/*.mp4", (r) => r.abort())
      await open("?intro=1")
      await visibleMark()
      await q("#arrival").waitFor({ state: "hidden", timeout: 1700 })
      await p.emulateMedia({ reducedMotion: "reduce" })
      await open("?intro=1")
      assert.ok(await q("#arrival").isHidden())
      assert.equal(videos.size, 0)
      checks.push("skip, Escape, fallback, reduced")
    }
  } finally {
    await b.close()
  }
}
try {
  await check()
} catch (err) {
  errors.push(err.stack.slice(0, 510))
}
fs.writeFileSync(dir + "/report.json", JSON.stringify({ checks, errors }, null, 2))
console.log({ checks, errors })
process.exit(errors.length ? 1 : 0)
