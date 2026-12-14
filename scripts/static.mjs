import fs from "node:fs"
import { load } from "cheerio"
const base = process.env.BASE_PATH || "/"
const root = process.env.SITE_URL || "http://localhost:4321"
const files = fs.readdirSync("dist", { recursive: true }).map((x) => x.replaceAll("\\", "/"))
const paths = new Set(files)
const html = files.filter((x) => x.endsWith(".html"))
const titles = new Set(),
  descs = new Set(),
  links = new Set(),
  errors = new Set()
function verify(href, from) {
  if (/^(https?:|tel:|data:|#)/.test(href)) return
  const target = href.split(/[?#]/)[0]
  if (
    !target.startsWith(base) ||
    !paths.has(target.slice(base.length) + (target.endsWith("/") ? "index.html" : ""))
  )
    errors.add("missing " + target)
  links.add(target)
}
for (const file of html) {
  const $ = load(fs.readFileSync("dist/" + file))
  const title = $("title").text(),
    desc = $("meta[name=description]").attr("content")
  if (!title || titles.has(title)) errors.add("title " + title)
  if (!desc || descs.has(desc)) errors.add("description " + desc)
  titles.add(title)
  descs.add(desc)
  if (
    $("h1").length !== 1 ||
    !$("meta[name=robots]").attr("content")?.includes("noindex") ||
    $("img:not([alt])").length ||
    !$('meta[property="og:image"]').length ||
    $("link[rel=canonical]").attr("href") !== root + base + file.replace(/index.html$/, "")
  )
    errors.add("head or image " + file)
  $("a[href],link[href],img[src],script[src]").each((i, a) =>
    verify($(a).attr("href") || $(a).attr("src"), file),
  )
  $("img[srcset]").each((i, a) =>
    $(a)
      .attr("srcset")
      .split(",")
      .forEach((pair) => verify(pair.trim().split(" ")[0], file)),
  )
}
for (const path of html)
  if (path !== "404.html" && !links.has(base + path.replace("index.html", "")))
    errors.add("orphan " + path)
for (const row of fs.readFileSync("URL_MAP.csv", "utf8").trim().split(/\r?\n/).slice(1))
  verify(base + row.split(",")[1].slice(1), "map")
console.log(
  { html: html.length, titles: titles.size, descs: descs.size, paths: links.size, errors: errors.size },
  [...errors].slice(0, 8),
)
if (errors.size) process.exitCode = 1
