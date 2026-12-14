import { spawnSync } from "node:child_process"
import fs from "node:fs"
const ffmpeg = process.env.FFMPEG || "tools/intro/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe"
for (const [key, dims, bitrate] of [
  ["wide", "1280:720", "3050k"],
  ["portrait", "630:1120", "2070k"],
]) {
  const name = "arrival-" + key + ".mp4"
  for (let pass = 1; pass <= 2; pass++) {
    const run = spawnSync(
      ffmpeg,
      [
        "-loglevel",
        "error",
        "-y",
        "-i",
        "qa/arrival/" + name,
        "-vf",
        "scale=" + dims + ":flags=lanczos,hqdn3d=3:2:3:2",
        "-c:v",
        "libx264",
        "-preset",
        "slow",
        "-pix_fmt",
        "yuv420p",
        "-b:v",
        bitrate,
        "-pass",
        String(pass),
        "-passlogfile",
        "qa/arrival/" + key,
        "-movflags",
        "+faststart",
        ...(pass === 1 ? ["-f", "null", "-"] : ["public/" + name]),
      ],
      { windowsHide: true, stdio: "inherit" },
    )
    if (run.status) throw Error("Compression failed")
  }
  console.log(name, fs.statSync("public/" + name).size)
}
