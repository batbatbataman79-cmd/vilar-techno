import { animate } from "motion"

// Download and decode only one format on the first visit. The site loads underneath.
export function start(layer: HTMLElement) {
  const film = layer.querySelector("video")!
  const logo = layer.querySelector("picture")!
  const reduced = matchMedia("(prefers-reduced-motion: reduce)")
  const controller = new AbortController()
  const { signal } = controller
  let revealing = false
  let guard = 0

  function finish() {
    clearTimeout(guard)
    controller.abort()
    layer.hidden = true
    film.pause()
    if (film.hasAttribute("src")) {
      film.removeAttribute("src")
      film.load()
    }
  }

  function reveal() {
    if (revealing || signal.aborted || layer.hidden) return
    revealing = true
    clearTimeout(guard)
    film.pause()
    layer.classList.add("finishing")
    const startY = film.videoWidth
      ? innerHeight * (film.videoWidth > film.videoHeight ? -0.24 : -0.14)
      : 0
    const scale = film.videoWidth ? (film.videoWidth > film.videoHeight ? 0.36 : 0.63) : 0.93
    const ease = [0.22, 0.72, 0.21, 1] as const
    animate(film, { opacity: 0 }, { duration: 0.46, ease: "easeOut" })
    animate(
      logo,
      {
        opacity: [0, 1],
        transform: [`translateY(${startY}px) scale(${scale})`, "translateY(0px) scale(1)"],
      },
      { duration: 0.71, ease, delay: 0.075, opacity: { duration: 0.33, delay: 0.075 } },
    )
    animate(
      layer,
      { opacity: 0 },
      { duration: 0.36, delay: 1.04, ease: "easeInOut", onComplete: finish },
    )
  }
  if (layer.hidden || reduced.matches) {
    finish()
    return
  }
  window.addEventListener(
    "keydown",
    (event) => {
      if (event.key === "Escape" || event.key === "Tab") finish()
    },
    { signal },
  )
  window.addEventListener("pagehide", finish, { signal })
  reduced.addEventListener("change", finish, { signal })
  layer.querySelector("button")!.addEventListener("click", finish, { signal })
  if (!film.hasAttribute("src") || film.error) {
    reveal()
    return
  }
  film.addEventListener("error", reveal, { signal })
  film.addEventListener("ended", reveal, { signal })
  // Fall back to the SVG if data is slow, playback stalls or autoplay is blocked.
  guard = window.setTimeout(reveal, 1450)
  film.addEventListener(
    "playing",
    () => {
      if (revealing) {
        film.pause()
        return
      }
      clearTimeout(guard)
      guard = window.setTimeout(reveal, 4200)
    },
    { once: true, signal },
  )
  film.play().catch(reveal)
}
