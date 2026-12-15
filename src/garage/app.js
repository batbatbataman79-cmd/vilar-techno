import { html, render, nav, go, url, btn, link, empty, close, modal, toast, enter, shell } from "./ui"
import { initialize, load, save, Conflict } from "./store"
import { seed, nowDay, note } from "./model"
import { auth, home } from "./home"
import { garage, bookings } from "./vehicles"
import { orders } from "./orders"
import { historyView, recommendations, notifications, preview } from "./feed"
import { profile, simulation } from "./settings"

const root = document.querySelector("#app")
const pages = [home, garage, bookings, orders, historyView, recommendations, notifications, profile]
const key = "vilar-demo",
  expiry = "vilar-until"
let account,
  db,
  ui = {},
  busy = false,
  redirect = "",
  reason = ""
function session() {
  return ["demo", "new"].includes(sessionStorage[key]) && Number(sessionStorage[expiry]) > Date.now()
    ? sessionStorage[key]
    : null
}
function logout(message = "") {
  sessionStorage.removeItem(key)
  sessionStorage.removeItem(expiry)
  account = db = null
  reason = message
  redirect = ""
  close()
  if (location.hash === "#/login") route()
  else go("login")
}
function guard() {
  if (account && account === session()) return true
  logout("Демосеанс истёк. Войдите снова.")
  return false
}
function fail(error) {
  root.querySelector(":scope > main:has(.skeleton)")?.remove()
  close()
  const stale = error instanceof Conflict
  render(
    html`<main>
      <h1>${stale ? "Данные изменились" : "Не удалось открыть данные"}</h1>
      ${empty(
        stale
          ? "Смета или другие данные устарели. Решение не сохранено. Обновите страницу и проверьте данные."
          : "Проверьте доступ к локальному хранилищу и свободное место в браузере.",
        btn("Обновить", () => location.reload(), "refresh"),
      )}<a href=${url()}>На основной сайт</a>
    </main>`,
    root,
  )
}
async function reminders(key, data) {
  const due = (r) => r.later && r.later <= nowDay() && !r.done
  if (!data?.recs.some(due)) return data
  return save(key, data.revision, (d) => {
    for (const r of d.recs.filter(due)) {
      delete r.later
      note(d, 2, "Напоминание о рекомендации", r.service, "recommendations/?car=" + r.car)
    }
  })
}
async function login(id, person) {
  if (busy) return
  busy = true
  try {
    db = await reminders(id, await initialize(id, person || seed()))
    account = id
    sessionStorage[key] = id
    sessionStorage[expiry] = Date.now() + 3600000
    reason = ""
    const next = redirect || (person ? "garage/?first=1" : "")
    redirect = ""
    if (location.hash === "#/" + next || location.hash === "#/" + encodeURI(next)) route()
    else go(next)
  } catch (e) {
    fail(e)
  } finally {
    busy = false
  }
}
async function commit(change, message = "", next) {
  if (busy || !guard()) return
  busy = true
  const owner = account
  try {
    const fresh = await save(owner, db.revision, change)
    if (owner !== account) return
    if (!fresh) {
      logout("Данные этого демоаккаунта удалены.")
      return
    }
    db = fresh
    if (next !== undefined && location.hash !== "#/" + next) go(next)
    else paint()
    if (message) toast(message)
  } catch (e) {
    fail(e)
  } finally {
    busy = false
  }
}
function paint() {
  root.querySelector(":scope > main:has(.skeleton)")?.remove()
  const [raw, query] = location.hash.slice(1).split("?")
  const [section = "", id, action, extra] = raw.split("/").filter(Boolean)
  const params = new URLSearchParams(query)
  if (!db) {
    if (!["login", "register", "forgot-password"].includes(section) && section)
      redirect = raw.replace(/^\/+/, "") + (query ? "?" + query : "")
    document.title = "Вход — Мой гараж"
    render(
      auth({
        section,
        login,
        ui,
        paint,
        reason: reason || (redirect ? "Для доступа к разделу войдите в демоаккаунт." : ""),
      }),
      root,
    )
    return
  }
  if (!guard()) return
  const index = nav.findIndex(([s]) => section === s)
  const cars = db.cars.filter((c) => !c.archived)
  const car = cars.find((c) => c.id === (params.get("car") || db.selected)) || cars[0]
  const ctx = {
    section,
    params,
    id,
    action,
    db,
    cars,
    car,
    ui,
    paint,
    commit,
    logout: (message) => logout(typeof message === "string" ? message : ""),
    simulate: () => simulation(ctx),
    update: (props, selector) => {
      Object.assign(ui, props)
      paint()
      if (selector) enter(document.querySelector(selector))
    },
  }
  const title =
    [
      "Главная",
      "Мой гараж",
      id === "new" ? "Запись на обслуживание" : "Мои записи",
      "Мои заказы",
      "История обслуживания",
      "Рекомендации",
      "Уведомления",
      "Настройки",
    ][index] || "Страница не найдена"
  const invalid =
    extra ||
    (action && !((index === 1 && action === "edit") || (index === 3 && action === "approval"))) ||
    (id && ![1, 2, 3, 4, 6].includes(index))
  const content =
    !invalid && pages[index]
      ? pages[index](ctx)
      : empty("404 · Такой страницы нет", link("", "На главную"))
  document.title = title + " — VILAR TECHNO"
  render(
    shell(
      ctx,
      section,
      title,
      content,
      () => preview(ctx),
      () =>
        modal(
          "Мой профиль",
          html`<div class="stack">
            ${link("profile", "Настройки", "settings")}${btn("Симуляция", ctx.simulate, "player-play")}${btn("Выйти", ctx.logout, "logout")}
          </div>`,
        ),
    ),
    root,
  )
}
function route() {
  close()
  ui = {}
  if (db && /^#\/(login|register|forgot-password)/.test(location.hash)) {
    go("")
    return
  }
  paint()
  window.scrollTo(0, 0)
  document.querySelector("main")?.focus({ preventScroll: true })
  enter(document.querySelector("#view"))
}
async function start() {
  try {
    account = session()
    db = account ? await reminders(account, await load(account)) : null
    if (!db && sessionStorage[key]) return logout("Демосеанс истёк или профиль удалён.")
    route()
  } catch (e) {
    fail(e)
  }
}
window.addEventListener("hashchange", route)
document.addEventListener("click", (e) => {
  if (e.target.closest("dialog a")) close()
})
window.addEventListener("pageshow", (e) => {
  if (e.persisted) start()
})
setInterval(() => {
  if (account) guard()
}, 10000)
start()
