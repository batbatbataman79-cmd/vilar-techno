import assert from "node:assert/strict"
import { chromium } from "playwright"
import { AxeBuilder } from "@axe-core/playwright"
import fs from "node:fs"
import "./serve.mjs"
const b = await chromium.launch({ channel: "chrome" })
const ctx = await b.newContext({ viewport: { width: 1440, height: 960 }, reducedMotion: "reduce" })
const p = await ctx.newPage()
const base =
  process.env.QA_URL || "http://127.0.0.1:" + (process.env.PORT || 4325) + (process.env.BASE_PATH || "/")
const failures = [],
  done = [],
  errors = []
const useMap = process.env.MAP === "1"
if (!useMap) await p.route("https://www.google.com/**", (r) => r.abort())
const q = (s) => p.locator(s)
p.setDefaultTimeout(5000)
p.on("pageerror", (e) => errors.push(String(e)))
p.on("console", (m) => {
  if (m.type() === "error" && m.location().url.startsWith(base) && !m.location().url.includes("missing"))
    errors.push(m.text())
})
p.on("request", (req) => {
  if ((req.method() === "POST" && req.url().startsWith(base)) || req.url().includes("example-test"))
    errors.push("External form request")
})
async function go(path = "") {
  const r = await p.goto(base + path, { waitUntil: "domcontentloaded", timeout: 20000 })
  assert.equal(r.status(), path.includes("missing") ? 404 : 200, path)
  await p.evaluate(() => document.fonts.ready)
}
fs.mkdirSync("qa/screens", { recursive: true })
async function shot(name, fullPage = true) {
  await p.evaluate(async () =>
    Promise.all(
      [...document.images].map((x) => {
        x.loading = "eager"
        return x.decode()
      }),
    ),
  )
  await p.screenshot({ path: "qa/screens/" + name + ".png", fullPage })
}
async function test(name, fn) {
  if (process.env.QA_CASE && process.env.QA_CASE !== name) return
  try {
    await fn()
    done.push(name)
  } catch (e) {
    failures.push([name, String(e).slice(0, 320)])
    console.log("FAIL", name, String(e).slice(0, 200))
  }
}
async function submit(f) {
  const submit = f.locator("[type=submit]")
  assert.equal(await f.locator("[type=checkbox][required]").isChecked(), false)
  await submit.click()
  assert.ok((await f.locator("[aria-invalid=true]").count()) > 0)
  for (const x of await f.locator("input[required]:not([type=checkbox]),textarea").all()) {
    const t = await x.getAttribute("type")
    await x.fill(t === "tel" ? "290000000" : t === "number" ? "2018" : "example-test")
  }
  assert.equal(await f.locator("[type=tel]").inputValue(), "+375 (29) 000-00-00")
  await submit.click()
  assert.ok(
    await f
      .locator("[role=status]")
      .textContent()
      .then((t) => t.includes("согласие")),
  )
  await f.locator("[type=checkbox][required]").check()
  await submit.click()
  assert.equal(await submit.isDisabled(), true)
  await f.getByText("Проверка пройдена.", { exact: false }).waitFor()
  assert.equal(await f.locator("[type=tel]").inputValue(), "")
}
const only = process.argv.slice(2)
if (!only.length || only.includes("flow")) {
  await test("header", async () => {
    await go()
    await q("[data-sub]").first().click()
    assert.equal(await q("#sub-uslugi a").count(), 13)
    await q("#sub-uslugi a").first().click()
    await p.waitForURL("**/uslugi/diagnostika/")
    await q("[data-sub]").last().click()
    await p.keyboard.press("Escape")
    assert.ok(await q("#sub-marki").isHidden())
  })
  await test("faq + brands", async () => {
    await go()
    assert.equal(await q("details[open]").count(), 1)
    await q("summary").nth(1).click()
    assert.ok((await q("details").nth(1).getAttribute("open")) !== null)
    assert.equal(await q("details[open]").count(), 1)
    assert.equal(await q(".marks a:visible").count(), 16)
    await q("[data-expand]").click()
    assert.equal(await q(".marks a:visible").count(), 43)
    await q("[data-expand]").click()
    assert.equal(await q(".marks a:visible").count(), 16)
  })
  await test("carousel", async () => {
    await go()
    for (const box of await q("[data-carousel]").all()) {
      const track = box.locator(".track")
      await track.focus()
      await p.keyboard.press("ArrowRight")
      await p.waitForFunction((e) => e.scrollLeft > 0, await track.elementHandle())
      await box.locator("button").first().click()
      await p.waitForFunction((e) => e.scrollLeft === 0, await track.elementHandle())
      await box.locator("button").last().click()
      assert.ok(await track.evaluate((e) => e.scrollLeft > 0))
    }
    assert.equal(await q("[data-carousel]").count(), 2)
  })
  await test("mobile", async () => {
    await p.setViewportSize({ width: 320, height: 760 })
    await go()
    await q("[data-menu]").click()
    await q("[data-sub]").last().click()
    await q("#sub-marki a").first().click()
    await p.waitForURL("**/marki/bmw/")
    await q(".actions [data-open=book]").click()
    assert.equal(await q("dialog[open] [data-subject]").innerText(), "BMW")
    await p.keyboard.press("Escape")
    assert.equal(await q('a[href*="?brand=bmw"]').count(), 2)
    await q('.brand-shortcuts a[href*="?brand=bmw"]').click()
    await p.waitForURL("**/avtozapchasti/?brand=bmw")
    assert.equal(await q("#request .fields input").first().inputValue(), "BMW")
  })
  await test("price", async () => {
    await p.setViewportSize({ width: 1440, height: 960 })
    await go("ceny/")
    await q("[type=search]").fill("замена масла в двигателе")
    assert.equal(await q("[data-item]:visible").count(), 1)
    await q("select").selectOption("to")
    await q("[data-item]:visible [data-open=book]").click()
    assert.match(await q("dialog[open] [data-subject]").innerText(), /Замена масла/)
    await shot("booking", false)
    await p.keyboard.press("Escape")
    await q("select").selectOption("turbiny")
    assert.equal(await q("[data-item]:visible").count(), 0)
    await q("[data-reset]").click()
    assert.equal(await q("[data-item]:visible").count(), 191)
  })
  await test("filters", async () => {
    await go("marki/")
    await q("input[type=search]").fill("шкода")
    assert.equal(await q("[data-item]:visible").count(), 1)
    await q("select").selectOption("Япония")
    assert.equal(await q("[data-item]:visible").count(), 0)
    await go("raboty/")
    await q("select").first().selectOption("1")
    await q("select").last().selectOption("podveska")
    assert.equal(await q("[data-item]:visible").count(), 1)
    await q("[data-item]:visible").click()
    await p.waitForURL("**/raboty/audi-a6/")
  })
  for (const [kind, path] of [
    ["parts", "avtozapchasti/"],
    ["biz", "business/"],
    ["book", "zapis/"],
    ["estimate", "uslugi/to/zamena-masla-v-dvigatele/"],
  ]) {
    await test(kind, async () => {
      await go(path)
      if (kind === "estimate") {
        await q(".actions [data-open=estimate]").click()
        assert.match(await q("dialog[open] [data-subject]").innerText(), /Замена масла/)
      }
      await submit(q("form[data-kind=" + kind + "]:visible").first())
    })
  }
  await test("404", async () => {
    await go("missing/deep/")
    assert.match(await q("h1").innerText(), /свернули/i)
    await q(".actions a").first().click()
    await p.waitForURL(base)
  })
}
if (!only.length || only.includes("shots") || only.includes("refresh")) {
  const paths = [
    "",
    "uslugi/",
    "uslugi/diagnostika/",
    "uslugi/to/zamena-masla-v-dvigatele/",
    "ceny/",
    "marki/",
    "marki/bmw/",
    "avtozapchasti/",
    "kompleksnye-predlozheniya/",
    "kompleksnye-predlozheniya/planovoe-to/",
    "o-kompanii/",
    "business/",
    "raboty/",
    "raboty/bmw-5/",
    "otzyvy/",
    "kontakty/",
    "zapis/",
    "privacy/",
    "terms/",
    "requisites/",
    "missing/",
  ]
  for (const path of only.includes("refresh") ? ["", "kontakty/", "o-kompanii/"] : paths) {
    await test("shot " + path, async () => {
      await go(path)
      if (useMap && (await q("iframe").count())) {
        await q("iframe").evaluate((el) => {
          el.loading = "eager"
          el.scrollIntoView({ block: "center" })
        })
        await p.frameLocator("iframe").locator("body").waitFor({ timeout: 15000 })
        await p.waitForTimeout(5000)
        console.log(
          path,
          p.frames().map((f) => f.url().slice(0, 35)),
          (await p.frameLocator("iframe").locator("body").innerText()).slice(0, 90),
        )
        await p.evaluate(() => scrollTo(0, 0))
      }
      await shot(path.replaceAll("/", "-").replace(/-$/, "") || "home", path !== "ceny/")
    })
  }
}
if (!only.length || only.includes("axe")) {
  for (const path of [
    "",
    "uslugi/",
    "ceny/",
    "marki/",
    "avtozapchasti/",
    "business/",
    "raboty/",
    "zapis/",
  ]) {
    await test("axe " + path, async () => {
      await go(path)
      const res = await new AxeBuilder({ page: p })
        .exclude("iframe")
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
        .analyze()
      if (res.violations.length)
        throw Error(JSON.stringify(res.violations.map((v) => [v.id, v.nodes[0].target, v.nodes.length])))
    })
  }
}
await b.close()
console.log(done.length + " passed", failures.length + " failed", errors.slice(0, 4))
fs.writeFileSync("tmp/results" + only.join("-") + ".json", JSON.stringify({ done, failures, errors }))
process.exit(failures.length || errors.length ? 1 : 0)
