import { animate } from "motion"

// World units are metres. The camera follows the car, then stops at the entrance.
export function start(layer: HTMLElement) {
  const canvas = layer.querySelector("canvas")!
  const logo = layer.querySelector("img")!
  const sign = document.querySelector<HTMLImageElement>("header .logo img")!
  const ctx = canvas.getContext("2d", { alpha: false })
  if (!ctx || layer.hidden) {
    layer.hidden = true
    return
  }
  const c = ctx
  const motion = matchMedia("(prefers-reduced-motion: reduce)")
  const clamp = (n: number) => Math.max(0, Math.min(1, n))
  const smooth = (n: number) => clamp(n) ** 2 * (3 - 2 * clamp(n))
  let w = 0
  function resize() {
    const scale = Math.min(devicePixelRatio, 2, 1920 / innerWidth, 1280 / innerHeight)
    canvas.width = Math.round(innerWidth * scale)
    canvas.height = Math.round(innerHeight * scale)
    w = (1000 * canvas.width) / canvas.height
    const unit = canvas.height / 1000
    c.setTransform(unit, 0, 0, unit, canvas.width / 2, 0)
  }
  type Paint = string | CanvasGradient
  function box(x: number, y: number, width: number, height: number, color: Paint) {
    c.fillStyle = color
    c.fillRect(x, y, width, height)
  }
  function grad(y: number, end: number, ...colors: string[]) {
    const g = c.createLinearGradient(0, y, 0, end)
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v))
    return g
  }
  function glow(x: number, y: number, r: number, color: string) {
    const g = c.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, color)
    g.addColorStop(1, "transparent")
    box(x - r, y - r, 2 * r, 2 * r, g)
  }
  function shape(path: string, fill: Paint) {
    c.fillStyle = fill
    c.fill(new Path2D(path))
  }
  function car(x: number, y: number, size: number, main: boolean, stop: number) {
    c.save()
    c.translate(x, y)
    c.scale(size, size)
    shape("M-102 -5 Q-110 -44 -86 -158 L86 -158 Q110 -44 102 -5 Q0 19 -102 -5", "#0008")
    if (main) {
      for (const d of [-1, 1]) {
        c.save()
        c.translate(d * 72, 17)
        c.scale(0.44, 1.8)
        glow(0, 0, 49, "#ff343350")
        c.restore()
      }
    }
    box(-96, -43, 26, 43, "#03060a")
    box(70, -43, 26, 43, "#03060a")
    if (main) {
      glow(0, -195, 170, "#9edbff44")
      shape("M-78 -133 L-53 -197 Q0 -213 53 -197 L78 -133Z", "#eff9ff")
    }
    shape(
      "M-97 -39 L-90 -134 Q-86 -182 -65 -197 Q0 -207 65 -197 Q86 -182 90 -134 L97 -39Z",
      main ? grad(-200, -80, "#f7ffff", "#9cabb8", "#f4fbff") : "#485466",
    )
    shape("M-79 -136 L-72 -173 Q0 -195 72 -173 L79 -136Z", grad(-181, -134, "#112034", "#56697c"))
    for (const dir of [-1, 1]) {
      c.save()
      c.scale(dir, 1)
      shape("M75 -136 Q119 -155 108 -136 L78 -125Z", main ? "#cdd8e1" : "#2f3d54")
      shape("M79 -158 L90 -80 L68 -104Z", "#0b1626")
      c.restore()
    }
    shape(
      "M-99 -37 L-96 -84 L-73 -161 Q-67 -181 0 -181 Q67 -181 73 -161 L96 -84 L99 -37Z",
      main ? grad(-174, -33, "#feffff", "#b2c3d0", "#ffffff", "#b8c5cc") : "#354258",
    )
    shape(
      "M-72 -129 Q-72 -168 -57 -169 Q0 -179 57 -169 Q72 -168 72 -129Z",
      grad(-176, -125, "#20364a", "#0b1220"),
    )
    shape(
      "M-83 -89 L-69 -122 Q0 -132 69 -122 L83 -89 Q0 -81 -83 -89",
      grad(-126, -82, "#070c13", "#203040", "#0c1722"),
    )
    shape(
      "M-98 -73 Q0 -61 98 -73 L96 -34 Q91 -8 75 -7 L-75 -7 Q-91 -8 -96 -34Z",
      main ? grad(-74, -7, "#fbfcff", "#6b7787", "#b8c4cc", "#192632") : "#202c3e",
    )
    shape("M-96 -37 L-76 -27 L76 -27 L96 -37 L90 -12 Q0 -2 -90 -12Z", "#0a1119")
    box(-26, -46, 52, 13, "#111c27")
    box(-19, -42, 38, 5, "#5a6674")
    shape("M-98 -75 Q0 -65 98 -75 L96 -55 L-96 -55Z", "#111421")
    box(-88, -66, 176, 2, "#f83945")
    for (const dir of [-1, 1]) {
      c.save()
      c.scale(dir, 1)
      shape("M95 -71 L42 -66 L52 -60 L94 -62Z", main ? "#ff3e47" : "#ba3d4d")
      if (main) {
        glow(72, -65, 38 + stop * 17, "#ff20248c")
        box(53, -66, 38, 2, "#ffb2a1")
        glow(73, -10, 28 + stop * 30, "#ff20243a")
        box(61, -22, 19, 6, "#65717c")
      }
      c.restore()
    }
    if (stop > 0) {
      c.globalAlpha = stop
      box(-29, -123, 58, 4, "#ff4151")
      glow(0, -123, 50, "#fa212462")
    }
    c.restore()
  }
  const horizon = 318
  const f = 840
  const eye = 4.25
  const roadY = (z: number) => horizon + (eye * f) / z
  function strip(x: number, breadth: number, near: number, far: number, color: Paint) {
    const a = f / near,
      b = f / far
    c.fillStyle = color
    c.beginPath()
    c.moveTo((x - breadth / 2) * a, horizon + eye * a)
    c.lineTo((x + breadth / 2) * a, horizon + eye * a)
    c.lineTo((x + breadth / 2) * b, horizon + eye * b)
    c.lineTo((x - breadth / 2) * b, horizon + eye * b)
    c.fill()
  }
  function showroom(z: number, open: number) {
    const k = f / z
    c.save()
    c.translate(0, roadY(z))
    c.scale(k, k)
    glow(0, -4, 12, "#2683ed66")
    box(-12, -7, 24, 7, grad(-7, -1, "#303f52", "#101e31", "#030912"))
    box(-12, -7, 24, 0.06, "#90caff")
    for (let i = -11; i < 12; i++) {
      if (i >= -3 && i < 3) continue
      box(i, -4.8, 0.96, 4.7, grad(-5, 0, "#467199", "#16314a", "#0a1223", "#324864"))
      box(i, -4.52, 0.96, 0.04, "#b2ddff")
      box(i, -1.45, 0.96, 0.024, "#587896")
      box(i + 0.08, -4.8, 0.012, 4.7, "#7294b1")
    }
    for (const x of [-7, 7]) {
      c.save()
      c.translate(x, -0.45)
      c.scale(1, 0.52)
      car(0, 0, 0.014, false, 0)
      c.restore()
      glow(x, -4.5, 2, "#a8cdff52")
    }
    box(-3, -5, 6, 5, "#07101b")
    box(-2.87, -4.85, 5.74, 4.85, grad(-4.85, 0, "#7996b4", "#1b293e", "#354b63", "#859eb0"))
    for (const side of [-1, 1]) {
      c.save()
      c.scale(side, 1)
      shape("M2.84 -4.85 L1.56 -3.1 L1.56 -1.45 L2.84 0Z", "#1b2f48")
      for (let j = 0; j < 4; j++)
        box(1.59 + j * 0.33, -3.05 - j * 0.43, 0.05, 1.58 + j * 0.78, "#addefe")
      c.restore()
    }
    for (let j = 0; j < 4; j++) box(-2.45 + j * 0.32, -4.67 + j * 0.42, 4.9 - j * 0.64, 0.075, "#e8fcff")
    box(-2.9, -4.92, 5.8, 4.92 * (1 - open), "#172b41")
    for (let i = 0; i < 11; i++) {
      let row = -4.92 + 4.92 * (1 - open) - i * 0.45
      if (row > -4.92) box(-2.9, row - 0.03, 5.8, 0.03, "#46647e")
    }
    box(-3, -5, 6, 0.08, "#5bbcff")
    box(-3, -5, 0.08, 5, "#5bbcff")
    box(2.92, -5, 0.08, 5, "#5bbcff")
    for (const d of [-1, 1]) glow(d * 3, -4.9, 1.8, "#008dff8f")
    if (sign.naturalWidth) {
      c.globalCompositeOperation = "screen"
      const span = Math.min(4, (w * 0.84) / k)
      c.drawImage(sign, -span / 2, -6 - span * 86 / 624, span, span * 172 / 624)
    }
    c.restore()
  }
  function draw(t: number) {
    // Ease out over the last part of the approach. Independent travel after braking.
    const arrival = clamp(t / 0.89)
    const remaining = (1 - arrival) ** 1.62
    const z = 8.9 + 75 * remaining
    const back = 7.65 + 4.4 * smooth((t - 0.675) / 0.325)
    const brake = smooth((t - 0.62) / 0.28)
    box(-w / 2, 0, w, horizon + 1, grad(0, horizon, "#010311", "#0b1c34", "#476582"))
    glow(0, 290, 370, "#579feb44")
    for (let i = -38; i <= 38; i++) {
      let h = 28 + 105 * Math.sin(i * 12.23) ** 4
      let x = i * 59 * (1 + t * 0.13)
      box(x, horizon - h, 61 * (1 + t * 0.13), h, "#0a1424be")
      for (let j = 0; j < 7; j++)
        if (h > 18 + j * 10) box(x + 12 + (j % 3) * 7, horizon - h + 9 + j * 10, 3, 2, "#9ed9ff61")
    }
    box(-w / 2, horizon, w, 1000, grad(horizon, 1000, "#172336", "#060e1e", "#040814"))
    strip(0, 13, 4, z, grad(horizon, 1000, "#34455c", "#121c2c", "#0b101e"))
    for (const s of [-1, 1]) {
      strip(s * 7.5, 1.3, 4, z, "#243348")
      strip(s * 7.07, 0.04, 4, z, "#536e92")
      strip(s * 8.15, 0.12, 4, z, "#445874")
      for (let d = 0; z - d > 4; d += 3.5) {
        strip(s * 7.5, 1.3, Math.max(4, z - d - 0.045), z - d, "#060f1f")
        strip(s * 6.92, 0.1, Math.max(4, z - d - 0.45), z - d, "#9fdaff")
      }
      strip(s * 6.5, 0.15, 4, z, "#687f97")
      strip(s * 6.7, 0.06, 4, z, "#1b91f0")
      for (let d = 6; d < 85; d += 5.5) {
        if (z - d > 4) strip(s * 2.08, 0.13, Math.max(4, z - d - 2.6), z - d, "#d4e5f58a")
      }
    }
    showroom(z, smooth((t - 0.36) / 0.39))
    const end = Math.min(z, back)
    strip(0, 0.92, 4.1, z, grad(340, 960, "#46c7ff", "#007dff", "#0068ff00"))
    strip(0, 1.62, 4.1, z, "#008cff1a")
    for (let d = 6; d < 85; d += 8) {
      if (z - d < 4) continue
      const k = f / (z - d),
        y = roadY(z - d)
      for (const s of [-1, 1]) {
        const x = s * k * 6.8
        box(x, y - 5.8 * k, 0.085 * k, 5.8 * k, "#111d2d")
        box(x - (s > 0 ? 1.55 : 0) * k, y - 5.8 * k, 1.62 * k, 0.08 * k, "#b7dfff")
        glow(x - s * 1.12 * k, y - 5.8 * k, 1.55 * k, "#5baeff7d")
        glow(x - s * k, y, 1.5 * k, "#64b6ff23")
      }
    }
    for (let i = 0; i < 8; i++) {
      const dz = z - 10 - i * 7.9 - 10 * (1 - t)
      if (dz > 5) car((-4.15 * f) / dz, roadY(dz), (f / dz) * 0.0097, false, 0)
      if (dz > 10) car((4.15 * f) / (dz - 4), roadY(dz - 4), (f / (dz - 4)) * 0.0097, false, 0)
    }
    glow(0, roadY(end), (f / end) * 1.85, "#0188ff46")
    car(0, roadY(back), (f / back) * 0.0097, true, brake)
  }
  resize()
  draw(0)
  const controller = new AbortController()
  const { signal } = controller
  let animation: ReturnType<typeof animate> | undefined
  function finish() {
    animation?.stop()
    controller.abort()
    layer.hidden = true
    canvas.width = 0
  }
  window.addEventListener("resize", resize, { signal })
  motion.addEventListener("change", finish, { signal })
  window.addEventListener(
    "keydown",
    (e) => {
      if (e.key === "Escape" || e.key === "Tab") finish()
    },
    { signal },
  )
  window.addEventListener("pagehide", finish, { signal })
  layer.querySelector("button")!.addEventListener("click", finish, { signal })
  animation = animate(0, 1, {
    duration: 2.9,
    ease: "linear",
    onUpdate: draw,
    onComplete: () => {
      animate(canvas, { opacity: 0 }, { duration: 0.32 })
      animate(
        logo,
        { opacity: [0, 1], transform: ["scale(0.9)", "scale(1)"] },
        { duration: 0.48, ease: "easeOut", delay: 0.09 },
      )
      animation = animate(layer, { opacity: 0 }, { duration: 0.32, delay: 0.92, onComplete: finish })
    },
  })
}
