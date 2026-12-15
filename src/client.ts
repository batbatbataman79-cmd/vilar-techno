import { animate } from "motion"
const all = <T extends HTMLElement = HTMLElement>(s: string, root: ParentNode = document) =>
  Array.from(root.querySelectorAll<T>(s))
const reduced = matchMedia("(prefers-reduced-motion: reduce)")
function enter(el: Element) {
  if (!reduced.matches)
    animate(
      el,
      { opacity: [0.3, 1], transform: ["translateY(9px)", "translateY(0px)"] },
      { duration: 0.34, ease: "easeOut" },
    )
}
const observer = new IntersectionObserver((entries) =>
  entries.forEach((e) => {
    if (e.isIntersecting) {
      if (e.boundingClientRect.top > 0) enter(e.target)
      observer.unobserve(e.target)
    }
  }),
)
all("main section h2").forEach((el) => {
  if (el.getBoundingClientRect().top > innerHeight) observer.observe(el)
})
const menu = all("[data-menu]")[0],
  nav = document.querySelector("#nav")!
const header = document.querySelector("header")!
let lastY = 0
function trackHeader() {
  const y = Math.max(0, Math.min(scrollY, document.documentElement.scrollHeight - innerHeight))
  header.classList.toggle("scrolled", y > 4)
  if (y <= header.offsetHeight || Math.abs(y - lastY) >= 7) {
    header.classList.toggle(
      "retracted",
      y > header.offsetHeight &&
        y > lastY &&
        !header.querySelector('[aria-expanded="true"], :focus-visible'),
    )
    lastY = y
  }
}
window.addEventListener("scroll", trackHeader, { passive: true })
header.addEventListener("focusin", () => header.classList.remove("retracted"))
trackHeader()
function toggle(trigger: HTMLElement, open: boolean) {
  const panel = document.getElementById(trigger.getAttribute("aria-controls")!)!
  trigger.setAttribute("aria-expanded", String(open))
  if (trigger === menu) panel.classList.toggle("visible", open)
  else panel.hidden = !open
  if (open) enter(panel)
}
function closeMenus() {
  all("[data-sub]").forEach((x) => toggle(x, false))
  toggle(menu, false)
}
all("[data-sub],[data-menu]").forEach(
  (b) =>
    (b.onclick = () => {
      const open = b.getAttribute("aria-expanded") !== "true"
      all("[data-sub]").forEach((x) => toggle(x, false))
      toggle(b, open)
    }),
)
for (const type of ["click", "focusin"])
  document.addEventListener(type, (e) => {
    if (!nav.contains(e.target as Node) && !menu.contains(e.target as Node)) closeMenus()
  })
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    const sub = all("[data-sub][aria-expanded=true]")[0]
    if (sub) {
      toggle(sub, false)
      sub.focus()
    } else if (menu.getAttribute("aria-expanded") === "true") {
      closeMenus()
      menu.focus()
    }
  }
})
all("[data-open]").forEach(
  (b) =>
    (b.onclick = () => {
      const d = document.getElementById(b.dataset.open!) as HTMLDialogElement
      d.querySelector("[data-subject]")!.textContent = b.dataset.context || ""
      const link = d.querySelector<HTMLAnchorElement>("[data-account]")
      if (link) link.hash = "/bookings/new/?service=" + encodeURIComponent(b.dataset.context || "")
      d.showModal()
      enter(d)
    }),
)
all<HTMLDialogElement>("dialog").forEach((d) => {
  d.querySelector<HTMLButtonElement>(".close")!.onclick = () => d.close()
  d.onclick = (e) => {
    if (e.target === d) d.close()
  }
  d.onclose = () => {
    d.querySelector("form")!.reset()
  }
})
all<HTMLFormElement>("form").forEach((f) => {
  const btn = f.querySelector<HTMLButtonElement>("[type=submit]")!,
    status = f.querySelector<HTMLElement>("[role=status]")!,
    label = btn.textContent
  const phone = f.querySelector<HTMLInputElement>("[type=tel]")!
  let timer: number
  function restore() {
    clearTimeout(timer)
    btn.disabled = false
    btn.textContent = label
    f.removeAttribute("aria-busy")
  }
  const fields = all<HTMLInputElement>("input,textarea", f)
  f.onreset = () => {
    restore()
    status.textContent = ""
    fields.forEach((x) => {
      x.removeAttribute("aria-invalid")
      x.setCustomValidity("")
    })
  }
  restore()
  phone.oninput = () => {
    const n = phone.value
      .replace(/\D/g, "")
      .replace(/^(375|80)/, "")
      .slice(0, 9)
    phone.value = n
      ? "+375 (" +
        n.slice(0, 2) +
        (n.length > 2 ? ") " + n.slice(2, 5) : "") +
        (n.length > 5 ? "-" + n.slice(5, 7) : "") +
        (n.length > 7 ? "-" + n.slice(7) : "")
      : ""
  }
  f.oninput = (e) => {
    const el = e.target as HTMLInputElement
    el.removeAttribute("aria-invalid")
    el.setCustomValidity("")
    status.textContent = ""
  }
  f.onsubmit = (e) => {
    e.preventDefault()
    if (btn.disabled) return
    let first: HTMLInputElement | undefined
    for (const x of fields) {
      x.setCustomValidity("")
      if (x.type === "tel" && !/^375(25|29|33|44|17)\d{7}$/.test(x.value.replace(/\D/g, "")))
        x.setCustomValidity("Введите белорусский номер, например +375 (29) 000-00-00.")
      else if (x.required && !x.value.trim()) x.setCustomValidity("Заполните поле.")
      if (!x.validity.valid) {
        x.setAttribute("aria-invalid", "true")
        first ??= x
      }
    }
    if (first) {
      status.textContent =
        first.type === "checkbox"
          ? "Подтвердите согласие с документами."
          : first.type === "tel"
            ? first.validationMessage
            : "Проверьте выделенные поля и формат данных."
      first.focus()
      return
    }
    btn.disabled = true
    f.setAttribute("aria-busy", "true")
    btn.textContent = "Проверяем…"
    timer = window.setTimeout(() => {
      f.reset()
      status.textContent =
        "Проверка пройдена. Это демонстрация, данные не отправлены. Запись не создана."
    }, 550)
  }
})
all<HTMLDetailsElement>("details").forEach(
  (d) =>
    (d.ontoggle = () => {
      if (d.open) enter(d.querySelector("p")!)
    }),
)
all("[data-expand]").forEach(
  (b) =>
    (b.onclick = () => {
      const grid = document.getElementById(b.getAttribute("aria-controls")!)!
      const show = b.getAttribute("aria-expanded") !== "true"
      b.setAttribute("aria-expanded", String(show))
      b.querySelector("span")!.textContent = show ? "Свернуть" : "Все марки автомобилей"
      all("a", grid)
        .slice(16)
        .forEach((a) => {
          a.hidden = !show
          if (show) enter(a)
        })
      if (!show) grid.scrollIntoView({ block: "nearest" })
    }),
)
all("[data-carousel]").forEach((box) => {
  const track = box.querySelector<HTMLElement>(".track")!
  const [prev, next] = all<HTMLButtonElement>("button", box)
  const bar = box.querySelector<HTMLProgressElement>("progress")
  function sync() {
    const limit = track.scrollWidth - track.clientWidth
    prev.disabled = track.scrollLeft <= 1
    next.disabled = limit - track.scrollLeft <= 1
    if (bar) bar.value = prev.disabled ? 0 : next.disabled ? 1 : track.scrollLeft / limit
  }
  function move(dir: number) {
    const stride =
      track.children[1].getBoundingClientRect().left - track.children[0].getBoundingClientRect().left
    track.scrollBy({ left: stride * dir, behavior: reduced.matches ? "instant" : "smooth" })
  }
  prev.onclick = () => move(-1)
  next.onclick = () => move(1)
  track.onscroll = sync
  track.onkeydown = (e) => {
    if (["ArrowRight", "ArrowLeft"].includes(e.key)) {
      e.preventDefault()
      move(e.key === "ArrowRight" ? 1 : -1)
    }
  }
  new ResizeObserver(sync).observe(track)
  sync()
})
