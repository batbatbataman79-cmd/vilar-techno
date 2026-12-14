import http from "node:http"
import fs from "node:fs"
import path from "node:path"
const root = path.resolve("dist")
const base = process.env.BASE_PATH || "/"
const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css",
  ".js": "text/javascript",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".mp4": "video/mp4",
  ".woff2": "font/woff2",
  ".txt": "text/plain",
  ".xml": "application/xml",
}
http
  .createServer((req, res) => {
    let url
    try {
      url = decodeURIComponent(new URL(req.url, "http://localhost").pathname)
    } catch {
      res.writeHead(400).end()
      return
    }
    let file = path.resolve(
      root,
      url.slice(base.length).replace(/^\//, "") + (url.endsWith("/") ? "index.html" : ""),
    )
    if (
      !url.startsWith(base) ||
      !file.startsWith(root + path.sep) ||
      !fs.statSync(file, { throwIfNoEntry: false })?.isFile()
    ) {
      file = path.join(root, "404.html")
      res.statusCode = 404
    }
    if (!fs.existsSync(file)) {
      res.end()
      return
    }
    res.setHeader("content-type", types[path.extname(file)] || "application/octet-stream")
    fs.createReadStream(file).pipe(res)
  })
  .listen(Number(process.env.PORT || 4325), "127.0.0.1")
