import { html, render, nothing } from "lit-html"
import { animate } from "motion"
import { url, img } from "../data/site"
export { html, render, nothing, url, img }
export const nav = [
  ["", "Главная", "home"],
  ["garage", "Мой гараж", "car"],
  ["bookings", "Запись", "calendar-event"],
  ["orders", "Мои заказы", "stack"],
  ["history", "История", "clock"],
  ["recommendations", "Рекомендации", "tool"],
  ["notifications", "Уведомления", "bell"],
  ["profile", "Настройки", "settings"],
]
export const icon = (name, size = 22) =>
  name
    ? html`<svg
        aria-hidden="true"
        width=${size}
        height=${size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.65"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <use href=${"#i-" + name} />
      </svg>`
    : nothing
export const photo = (name, alt = "", cls = "thumb") =>
  html`<img class=${cls} src=${img("garage/" + name)} alt=${alt} loading="lazy" />`
export const path = (route = "") => "#/" + route
export const go = (route) => (location.hash = path(route))
export const link = (route, label, i = "", cls = "btn primary") =>
  html`<a href=${path(route)} class=${cls}>${icon(i)}${label}</a>`
export const btn = (label, fn, i = "", cls = "btn", disabled = false) =>
  html`<button type="button" class=${cls} @click=${fn} ?disabled=${disabled}>${icon(i)}${label}</button>`
export const tool = (label, i, fn, disabled = false) =>
  html`<button
    type="button"
    ?disabled=${disabled}
    class="tool"
    aria-label=${label}
    title=${label}
    @click=${fn}
  >
    ${icon(i)}
  </button>`
export const empty = (text, action = nothing) =>
  html`<div class="card empty">
    ${icon("info-circle", 30)}
    <p>${text}</p>
    ${action}
  </div>`
export const badge = (text, color = "blue", i = "") =>
  html`<span class=${"badge " + color}>${icon(i, 17)}${text}</span>`
export const tabs = (items, active, choose, cls = "tabs") =>
  html`<div class=${cls}>
    ${items.map(
      (item, k) =>
        html`<button
          type="button"
          aria-pressed=${active === k}
          @click=${(e) => {
            choose(k)
            e.currentTarget.scrollIntoView({ block: "nearest", inline: "nearest" })
          }}
        >
          ${item}
        </button>`,
    )}
  </div>`
export const select = (label, value, options, fn) =>
  html`<select aria-label=${label} @change=${(e) => fn(e.target.value)}>
    ${options.map(([id, text]) => html`<option value=${id} .selected=${value === id}>${text}</option>`)}
  </select>`
export const search = (label, fn) =>
  html`<label class="search"
    >${icon("search")}<input
      type="search"
      placeholder=${label}
      aria-label=${label}
      @input=${(e) => fn(e.target.value.trim().toLowerCase())}
  /></label>`
export const date = (v, short = false) =>
  new Date(v.length === 10 ? v + "T12:00" : v)
    .toLocaleDateString("ru-RU", { day: "numeric", month: short ? "short" : "long", year: "numeric" })
    .replace(/ г\.$/, "")
export const km = (n) => (n == null ? "—" : n.toLocaleString("ru-RU") + " км")
export const cash = (n) => n + " BYN"
export function enter(el) {
  if (el && !matchMedia("(prefers-reduced-motion: reduce)").matches)
    animate(
      el,
      { opacity: [0.5, 1], transform: ["translateY(4px)", "translateY(0px)"] },
      { duration: 0.18, ease: "easeOut" },
    )
}
let timer
export function toast(text) {
  const el = document.querySelector("#toast")
  el.textContent = text
  enter(el)
  clearTimeout(timer)
  timer = setTimeout(() => (el.textContent = ""), 3600)
}
const dialog = document.querySelector("dialog")
export const close = () => dialog.close()
export function modal(title, content, drawer = false) {
  dialog.className = drawer ? "drawer" : ""
  render(
    html`<div class="between">
        <h2 id="modal-heading">${title}</h2>
        ${tool("Закрыть", "x", close)}
      </div>
      ${content}`,
    dialog,
  )
  if (!dialog.open) dialog.showModal()
  enter(dialog)
}
export function confirmAction(title, body, action, accept) {
  modal(
    title,
    html`<div class="stack">
      <div>${body}</div>
      <div class="row wrap">
        ${btn("Назад", close)}${btn(
          action,
          () => {
            close()
            accept()
          },
          "check",
          "btn primary",
        )}
      </div>
    </div>`,
  )
}
export const logo = html`<a class="brand" href=${url()}
  ><img alt="VILAR TECHNO" src=${url("img/vilar-horizontal.svg")}
/></a>`
export function shell(ctx, section, title, content, alerts, profile) {
  const { db, logout, simulate } = ctx
  const count = db.notes.filter((n) => !n.read).length
  const entries = nav.map(
    ([route, label, i], k) =>
      html`<a href=${path(route)} aria-current=${section === route ? "page" : nothing} @click=${close}
        >${icon(i, 24)}${label}${k === 6 && count ? html`<b class="count">${count}</b>` : nothing}</a
      >`,
  )
  const links = html`<nav class="side">
      ${entries}
      <hr />
      ${btn("Симуляция", simulate, "player-play", "plain")}
    </nav>
    <div class="bottom">
      <a href=${url()}>${icon("external-link")}На основной сайт</a
      >${btn("Выйти", logout, "logout", "plain")}
    </div>`
  return html`<a
      href="#main"
      class="skip"
      @click=${(e) => {
        e.preventDefault()
        document.querySelector("main").focus()
      }}
      >К содержанию</a
    >
    <aside class="rail">
      ${logo}
      <p>Мой гараж</p>
      ${links}
    </aside>
    <main id="main" tabindex="-1">
      <header>
        ${tool("Меню", "menu-2", () => modal("Мой гараж", links, true))}
        <h1>${title}</h1>
        <div class="row tools">
          <button class="demo" @click=${simulate}>Демо</button>
          <div class="alert">
            ${tool("Уведомления, непрочитанных " + count, "bell", alerts)}${count ? html`<b class="count">${count}</b>` : nothing}
          </div>
          <button class="user" title="Меню профиля" @click=${profile}>
            <span class="avatar">${db.user.name[0]}</span
            ><span>${db.user.name}</span>${icon("chevron-down", 18)}
          </button>
        </div>
      </header>
      <div id="view">${content}</div>
    </main>
    <nav class="dock">
      ${[0, 1, 2, 3, 7].map((k, l) => html`<a href=${path(nav[k][0])} aria-current=${section === nav[k][0] ? "page" : nothing}>${icon(nav[k][2])}${["Главная", "Гараж", "Запись", "Заказы", "Профиль"][l]}</a>`)}
    </nav>`
}
