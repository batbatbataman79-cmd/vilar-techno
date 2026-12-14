import { chromium } from "playwright"
import lighthouse from "lighthouse"
import fs from "node:fs"
import "./serve.mjs"
const folder = process.env.LH_FOLDER || "qa/lighthouse"
fs.mkdirSync(folder, { recursive: true })
const scores = {}
const port = 9533
const b = await chromium.launch({ channel: "chrome", args: ["--remote-debugging-port=" + port] })
try {
  for (const path of process.argv.slice(2)) {
    const url = "http://127.0.0.1:" + (process.env.PORT || 4325) + (process.env.BASE_PATH || "/") + path
    const { lhr, report } = await lighthouse(url, {
      port,
      output: "html",
      logLevel: "error",
      onlyCategories: ["performance", "accessibility", "best-practices", "seo"],
    })
    const name = path.replaceAll("/", "-") || "home"
    fs.writeFileSync(folder + "/" + name + ".html", report)
    scores[name] = Object.values(lhr.categories).map((x) => Math.round(x.score * 100))
    console.log(
      name,
      scores[name],
      Object.values(lhr.audits)
        .filter((a) => a.score === 0 && a.scoreDisplayMode === "binary")
        .map((a) => a.id)
        .slice(0, 10),
    )
    fs.writeFileSync(folder + "/scores.json", JSON.stringify(scores))
  }
} finally {
  await b.close()
}
process.exit()
