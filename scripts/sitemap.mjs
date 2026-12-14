import fs from "node:fs"
import { load } from "cheerio"
if (!process.env.SITE_URL?.startsWith("https://"))
  throw Error("Set SITE_URL to the approved HTTPS origin")
const pages = fs.readdirSync("dist", { recursive: true }).filter((x) => x.endsWith("index.html"))
const links = pages.map((file) => {
  const $ = load(fs.readFileSync("dist/" + file))
  if ($("meta[name=robots]").attr("content")?.includes("noindex"))
    throw Error("noindex remains: " + file)
  const canonical = $("link[rel=canonical]").attr("href")
  if (!canonical.startsWith(process.env.SITE_URL + "/")) throw Error("Unexpected origin")
  return "<url><loc>" + canonical + "</loc></url>"
})
fs.writeFileSync(
  "dist/sitemap.xml",
  '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    links.join("") +
    "</urlset>",
)
