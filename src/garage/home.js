import {
  html,
  icon,
  logo,
  url,
  link,
  btn,
  tool,
  go,
  empty,
  modal,
  badge,
  cash,
  km,
  photo,
  date,
  enter,
} from "./ui"
import { seed, spec, vehicleName, current, stages, total, pending, art, nowDay } from "./model"
import { load } from "./store"
export const number = (suffix) => "+375 (00) 000-00-" + suffix
export function otp(ui, paint, done, registration = false, initial = "00") {
  const send = () => {
    ui.code = String(100000 + Math.floor(Math.random() * 900000))
    ui.until = Date.now() + 120000
    ui.error = ""
    paint()
  }
  function submit(e) {
    e.preventDefault()
    const data = Object.fromEntries(new FormData(e.target))
    if (!ui.code) {
      if (
        !/^\+375 \(00\) 000-00-\d\d$/.test(data.phone) ||
        (registration && (!data.name.trim() || data.phone.endsWith("00")))
      ) {
        ui.error =
          "Используйте тестовый номер " +
          number(registration ? "01" : "00") +
          (registration ? " и укажите имя." : ".")
        paint()
        return
      }
      ui.phone = data.phone.slice(-2)
      ui.name = data.name?.trim()
      send()
    } else if (Date.now() > ui.until) {
      ui.error = "Код истёк. Запросите новый."
      paint()
    } else if (data.code !== ui.code) {
      ui.error = "Неверный код. Проверьте шесть цифр."
      paint()
    } else {
      ui.wait = true
      paint()
      done(ui.phone, ui.name)
    }
  }
  function mask(e) {
    let s = e.target.value.replace(/\D/g, "").replace(/^375/, "").slice(0, 9)
    e.target.value =
      "+375 " +
      (s ? "(" + s.slice(0, 2) : "") +
      (s.length > 2 ? ") " + s.slice(2, 5) : "") +
      (s.length > 5 ? "-" + s.slice(5, 7) : "") +
      (s.length > 7 ? "-" + s.slice(7) : "")
  }
  return html`<form class="stack" autocomplete="off" @submit=${submit}>
    <div class="steps">
      <b>1</b>Телефон
      <hr />
      <b class=${ui.code ? "" : "future"}>2</b>Код подтверждения
    </div>
    ${
      !ui.code
        ? html`<label
              >Номер телефона<input
                type="tel"
                name="phone"
                required
                .value=${number(ui.phone || initial)}
                @input=${mask}
            /></label>
            <small>Только тестовые номера. Можно менять две последние цифры. SMS не отправляются.</small>
            ${
              registration
                ? html`<label
                      >Вымышленное имя<input
                        required
                        name="name"
                        maxlength="30"
                        value="Александр"
                        pattern=".*[А-Яа-яЁёA-Za-z].*" /></label
                    ><label class="row"
                      ><input type="checkbox" required /><span
                        >Принимаю <a class="text" href=${url("terms/")} target="_blank">условия</a> и
                        <a class="text" href=${url("privacy/")} target="_blank"
                          >политику конфиденциальности</a
                        >
                        (проекты)</span
                      ></label
                    >`
                : ""
            }`
        : html`<p>${number(ui.phone)} · Демо-код на 2 минуты <strong>${ui.code}</strong></p>
            <label
              >Код подтверждения<input
                name="code"
                inputmode="numeric"
                pattern="[0-9]{6}"
                maxlength="6"
                required
            /></label>
            <div class="between wrap">
              ${btn(
                "Изменить номер",
                () => {
                  ui.code = ""
                  ui.error = ""
                  paint()
                },
                "pencil",
                "plain",
              )}${btn("Получить новый код", send, "refresh", "plain")}
            </div>`
    }
    ${ui.error ? html`<span role="alert" class="error">${ui.error}</span>` : ""}
    <button class="btn primary" ?disabled=${ui.wait}>
      ${ui.wait ? "Загрузка…" : ui.code ? "Подтвердить" : "Получить код"}${icon("arrow-right")}
    </button>
  </form>`
}
export function auth({ section, login, ui, paint, reason }) {
  const reg = section === "register",
    recover = section === "forgot-password"
  const done = async (phone, name) => {
    try {
      const demo = await load("demo")
      if ((demo?.user.phone ?? "00") === phone) {
        if (!reg) return login("demo")
        ui.error = "Тестовый номер уже занят."
        ui.wait = false
        paint()
        return
      }
      const existing = await load("new")
      if (reg && !existing) return login("new", seed(name, phone, true))
      if (!existing) {
        ui.wait = false
        ui.error = "Профиль не найден. Создайте аккаунт на вкладке «Регистрация»."
        paint()
        return
      }
      if (existing?.user.phone === phone) return login("new")
      ui.error = "Есть другой локальный профиль. Используйте его тестовый номер."
    } catch {
      ui.error = "Хранилище недоступно."
    }
    ui.wait = false
    paint()
  }
  return html`<main class="auth" tabindex="-1">
    <div class="auth-side">
      ${logo}${link("login", "Мой гараж", "car", "plain")}<a class="row" href=${url()}
        >${icon("external-link")}На основной сайт</a
      >
    </div>
    <div class="card stack login">
      <div class="tabs">
        ${link("login", "Вход", "", reg ? "" : "on")}${link("register", "Регистрация", "", reg ? "on" : "")}
      </div>
      <h1 class="large">
        ${reg ? "Создайте демоаккаунт" : recover ? "Восстановление доступа" : html`Добро пожаловать<br />в «Мой гараж»`}
      </h1>
      <p>
        ${recover ? "Введите свой тестовый номер и получите новый код на этом устройстве." : "Следите за ремонтом, согласовывайте стоимость и храните историю обслуживания."}
      </p>
      ${reason ? html`<p role="status">${reason}</p>` : ""}
      ${!ui.code && !reg ? btn("Войти в демо-аккаунт", () => login("demo"), "user", "btn") : ""}
      ${otp(ui, paint, done, reg, reg ? "01" : "00")}
      ${recover ? link("login", "Вернуться ко входу", "arrow-left", "plain") : link("forgot-password", "Проблемы со входом?", "info-circle", "plain")}
      <hr />
      <small class="row"
        >${icon("shield-check", 28)}Демонстрация. Изменения сохраняются только в этом браузере.
        Используйте вымышленные данные.</small
      >
    </div>
  </main>`
}
export const carImage = (c, studio = false) =>
  c.photo
    ? html`<img src=${c.photo} alt=${vehicleName(c)} class="custom-car" />`
    : c.pic
      ? photo(studio && c.pic === "bmw" ? "studio" : c.pic, vehicleName(c), "car")
      : html`<div class="empty muted">${icon("car", 88)}Фото пока нет</div>`
export const facts = (c) =>
  html`<div class="facts">
    <div><strong>${km(c.mileage)}</strong><small>Пробег</small></div>
    <div><strong>${c.plate || "—"}</strong><small>Гос. номер</small></div>
    <div><strong>VIN</strong><small>${c.vin ? "••••" + c.vin : "—"}</small></div>
  </div>`
export function tracker(o) {
  if (o.stage === 8) return badge(stages[8], "red")
  const steps = [
    [0, "Принят"],
    [1, "Осмотр"],
    ...(o.stage === 2 ? [[2, "Смета"]] : o.stage === 3 ? [[3, "Запчасти"]] : []),
    [4, "Ремонт"],
    [5, "Контроль"],
    [6, "Готов"],
  ]
  return html`<ol class="tracker">
    ${steps.map(([k, t]) => html`<li aria-current=${k === o.stage ? "step" : "false"} class=${k < o.stage ? "done" : k === o.stage ? "now" : ""}><b>${k < o.stage ? icon("check", 16) : ""}</b>${t}</li>`)}
  </ol>`
}
export const servicePanel = (db, c) => {
  const o = current(db, c.id)
  return o
    ? html`<a class="card stack status" href=${"#/orders/" + o.id + (pending(o) ? "/approval" : "")}
        ><div class="between">Текущий заказ <span>№${o.id}</span></div>
        <div class="row">
          <span class="tile accent">${icon("tool", 30)}</span>
          <div>
            <h2>${stages[o.stage]}</h2>
            <p>${vehicleName(c)} · ${o.title}</p>
          </div>
        </div>
        ${pending(o) ? html`<div class="between wrap">${badge("Проверить смету", "amber", "clock")}<strong>+${cash(total(o.versions.at(-1).items))}</strong></div>` : ""}
        ${tracker(o)}
        <div class="between">Согласовано <strong>${cash(total(o.items))}</strong></div></a
      >`
    : empty("Нет активных заказов", book(c))
}
export const book = (c, s = "", label = "Записаться на обслуживание", cls) =>
  link("bookings/new/?car=" + c.id + "&service=" + encodeURIComponent(s), label, "calendar-event", cls)
export const upcoming = (db, c) =>
  db.recs.filter((r) => r.car === c.id && !r.done && (!r.later || r.later <= nowDay()))
export const due = (c, r) =>
  r.target && c.mileage != null
    ? r.target > c.mileage
      ? "Через " + km(r.target - c.mileage)
      : "Пора пройти ТО"
    : "До " + date(r.due)
export function home({ db, car, cars, commit }) {
  const cycle = (dir) => async () => {
    await commit((d) => {
      d.selected = cars[(cars.indexOf(car) + dir + cars.length) % cars.length].id
    })
    enter(document.querySelector(".hero-car"))
  }
  const visits = db.bookings.filter((b) => b.state < 3)
  const recs = car ? upcoming(db, car) : []
  return html`<div class="intro compact">
      <small>ЛИЧНЫЙ КАБИНЕТ</small>
      <h2 class="title">Добрый день, ${db.user.name}!</h2>
      <p>Здесь вся информация о ваших автомобилях, заказах и обслуживании.</p>
    </div>
    ${
      car
        ? html`<div class="split">
            <div class="card hero-car stack">
              <div class="between">
                <span>Текущий автомобиль</span
                >${cars.length > 1 ? html`<div class="row">${cars.indexOf(car) + 1} из ${cars.length}${tool("Предыдущий автомобиль", "chevron-left", cycle(-1))}${tool("Следующий автомобиль", "chevron-right", cycle(1))}</div>` : ""}
              </div>
              <a href=${"#/garage/" + car.id} class="row"
                ><div class="compact">
                  <h2 class="large">${vehicleName(car)}</h2>
                  <p>${spec(car)}</p>
                </div>
                <div class="visual">${carImage(car)}</div></a
              >${facts(car)}
            </div>
            ${servicePanel(db, car)}
          </div>`
        : empty("В гараже пока нет автомобилей", link("garage/add", "Добавить автомобиль", "plus"))
    }
    ${db.orders.filter((o) => pending(o) && o.car !== car?.id).map((o) => link("orders/" + o.id + "/approval", "Проверить смету · №" + o.id, "alert-triangle"))}
    ${visits.map((b) => link("bookings/" + b.id, "Ближайшая запись · " + b.service + " · " + date(b.day) + " в " + b.time, "calendar-event", "card row"))}
    <div class="quick">
      ${[
        ["bookings/new", "Записаться на обслуживание", "calendar-event"],
        ["orders", "Мои заказы", "file-text"],
        ["history", "История обслуживания", "clock"],
        ["recommendations", "Рекомендации сервиса", "tool"],
      ].map(
        ([r, t, i]) =>
          html`<a href=${"#/" + r} class="card row"
            >${icon(i, 32)}<span class="grow">${t}</span>${icon("arrow-right")}</a
          >`,
      )}
    </div>
    <div class="pair">
      <div class="card">
        <div class="between wrap">
          <h2>Уведомления</h2>
          ${link("notifications", "Все уведомления", "arrow-right", "plain small")}
        </div>
        ${db.notes.slice(0, 3).map(
          (n) =>
            html`<a class="line row" href=${"#/notifications/" + n.id}
              ><span class="tile">${icon(n.category === 2 ? "calendar-event" : "tool")}</span>
              <div class="grow">
                <strong>${n.title}</strong>
                <p class="small">${n.body}</p>
              </div>
              ${!n.read ? badge("Новое") : ""}</a
            >`,
        )}${db.notes.length ? "" : empty("Уведомлений пока нет")}
      </div>
      <div class="card">
        <div class="between wrap">
          <h2>Рекомендации сервиса</h2>
          ${link("recommendations", "Все рекомендации", "arrow-right", "plain small")}
        </div>
        ${recs.slice(0, 2).map(
          (r) =>
            html`<div class="line row suggestion">
              ${photo(art(r.service))}
              <div class="grow compact"><strong>${r.service}</strong><small>${due(car, r)}</small></div>
              <div class="compact">
                <b>от ${cash(r.price)}</b
                >${r.urgent ? link("recommendations/?car=" + car.id, "Подробнее", "", "btn small") : book(car, r.service, "Записаться", "btn primary small")}
              </div>
            </div>`,
        )}
        ${recs.length ? "" : empty("Нет ближайших рекомендаций")}
      </div>
    </div>`
}
