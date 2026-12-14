// Run from the repository root. Without --encode, save only the review frames.
import { chromium } from "playwright"
import { spawn } from "node:child_process"
import { once } from "node:events"
import fs from "node:fs"
import path from "node:path"
import { createServer } from "node:http"
import { fileURLToPath } from "node:url"
const root = fileURLToPath(new URL(".", import.meta.url))
const server = createServer((req, res) => {
  if (req.url === "/") {
    res.setHeader("Content-Type", "text/html")
    return res.end(
      `<link rel="icon" href="data:,"><script type="importmap">{"imports":{"three":"/node_modules/three/build/three.module.js","three/addons/":"/node_modules/three/examples/jsm/"}}</script><script type="module" src="/scene.mjs"></script>`,
    )
  }
  const svg = /^\/vilar-(horizontal|symbol)\.svg$/.test(req.url)
  const file = path.resolve(svg ? "public/img" : root, req.url.slice(1))
  if ((!svg && (!file.startsWith(root) || !file.endsWith("js"))) || !fs.existsSync(file))
    return res.writeHead(404).end()
  res.setHeader("content-type", svg ? "image/svg+xml" : "text/javascript")
  fs.createReadStream(file).pipe(res)
})
server.listen(0, "127.0.0.1")
const encode = process.argv.includes("--encode")
const fps = 30,
  seconds = 3.7
fs.mkdirSync("qa/arrival", { recursive: true })
const browser = await chromium.launch({ channel: "chrome" })
try {
  for (let portrait of process.argv.includes("--wide") ? [false] : [false, true]) {
    const page = await browser.newPage()
    page.on("pageerror", (e) => console.error(e.message.slice(0, 500)))
    page.on("console", (m) => {
      if (m.type() === "error") console.error(m.text().slice(-800))
    })
    const key = portrait ? "portrait" : "wide"
    const width = portrait ? 810 : 1600,
      height = portrait ? 1440 : 900
    await page.goto("http://127.0.0.1:" + server.address().port + "/")
    await page.waitForFunction(() => window.frameReady, null, { timeout: 10000 })
    await page.evaluate(([w, h]) => window.setup(w, h), [width, height])
    const file = "qa/arrival/arrival-" + key + ".mp4"
    const ffmpeg =
      process.env.FFMPEG || path.join(root, "node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe")
    const ff = encode
      ? spawn(
          ffmpeg,
          [
            "-hide_banner",
            "-loglevel",
            "error",
            "-y",
            "-f",
            "image2pipe",
            "-framerate",
            String(fps),
            "-vcodec",
            "mjpeg",
            "-i",
            "pipe:0",
            "-an",
            "-vcodec",
            "libx264",
            "-preset",
            "slow",
            "-crf",
            "21",
            "-pix_fmt",
            "yuv420p",
            "-movflags",
            "+faststart",
            file,
          ],
          { windowsHide: true, stdio: ["pipe", "ignore", "inherit"] },
        )
      : null
    const done = ff && once(ff, "close")
    const frames = encode
      ? Array.from({ length: fps * seconds }, (_, i) => i)
      : process.argv.includes("--first")
        ? [0]
        : [0, 30, 62, 86, 109]
    for (const i of frames) {
      const data = await page.evaluate((t) => window.renderFrame(t), i / (fps * seconds - 1))
      const buf = Buffer.from(data.split(",")[1], "base64")
      if ([0, 30, 62, 86, 109].includes(i)) fs.writeFileSync("qa/arrival/" + key + i + ".jpg", buf)
      if (ff && !ff.stdin.write(buf)) await once(ff.stdin, "drain")
      if (i % 30 === 0) console.log(key, i)
    }
    if (ff) {
      ff.stdin.end()
      const [code] = await done
      if (code) throw Error("FFmpeg error " + code)
      console.log(file, fs.statSync(file).size)
    }
    await page.close()
  }
} finally {
  await browser.close()
  server.close()
}
