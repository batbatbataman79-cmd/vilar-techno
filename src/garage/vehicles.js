import {
  html,
  icon,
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
  confirmAction,
  select,
  search,
  tabs,
  nothing,
} from "./ui"
import {
  spec,
  vehicleName,
  current,
  stages,
  total,
  art,
  nowDay,
  day,
  uid,
  catalog,
  states,
  note,
  bookingState,
} from "./model"
import { carImage, facts, servicePanel, book, upcoming, due } from "./home"

const add = link("garage/add", "Добавить автомобиль", "circle-plus")
const missing = empty("Автомобиль не найден", link("garage", "Мой гараж"))
const year = new Date().getFullYear()
export function garage(ctx) {
  const { db, cars, id, action, params, commit, update, ui } = ctx
  if (id === "add") return vehicleForm(ctx)
  if (id) {
    const c = db.cars.find((x) => x.id === id)
    if (!c) return missing
    const locked = current(db, id) || db.bookings.some((b) => b.car === id && b.state < 3)
    const change = () =>
      confirmAction(
        "Архивировать автомобиль?",
        "История сохранится. Машину можно восстановить из архива.",
        "Архивировать",
        () =>
          commit(
            (d) => {
              d.cars.find((x) => x.id === id).archived = true
              if (d.selected === id) d.selected = cars.find((x) => x.id !== id)?.id || ""
            },
            "Автомобиль в архиве",
            "garage",
          ),
      )
    if (c.archived)
      return empty(
        vehicleName(c) + " · В архиве",
        btn(
          "Восстановить",
          () =>
            commit((d) => {
              d.cars.find((x) => x.id === id).archived = false
            }, "Автомобиль восстановлен"),
          "refresh",
        ),
      )
    if (action === "edit") return vehicleForm(ctx, c)
    const items = upcoming(db, c),
      jobs = db.orders.filter((o) => o.car === id && o.stage === 7)
    const tab = ui.tab || 0
    const details = html`<div class="card compact">
      <h2>Основные данные</h2>
      ${[
        ["Поколение", c.series],
        ["Двигатель", c.engine],
        ["Коробка передач", c.gear],
        ["Год выпуска", c.year],
        ["Владелец", db.user.name],
      ].map(
        ([k, v]) =>
          html`<div class="between line">
            <p>${k}</p>
            ${v || "—"}
          </div>`,
      )}${link("garage/" + id + "/edit", "Редактировать данные", "pencil", "btn")}
    </div>`
    const rec = html`<div class="card">
      <h2>Ближайшее обслуживание</h2>
      ${items.map(
        (r) =>
          html`<a class="line row" href=${"#/recommendations/?car=" + id}
            >${photo(art(r.service))}<span><b>${r.service}</b><br />${due(c, r)}</span></a
          >`,
      )}${items.length ? "" : empty("Рекомендаций нет")}
    </div>`
    const history = html`<div class="card">
      <div class="between wrap">
        <h2>Последние работы</h2>
        ${link("history/?car=" + id, "Вся история", "arrow-right", "plain")}
      </div>
      ${jobs.map(
        (o) =>
          html`<a class="line between" href=${"#/history/" + o.id}
            ><div>
              <small>${date(o.finished, true)}</small>
              <h3>${o.title}</h3>
            </div>
            ${cash(total(o.items))}</a
          >`,
      )}${jobs.length ? "" : empty("Работ пока нет")}
    </div>`
    return html`${link("garage", "Мой гараж", "arrow-left", "plain")}
      <div class="between wrap">
        <div>
          <h2 class="large">${vehicleName(c)}</h2>
          <p>${spec(c)}</p>
        </div>
        <div class="actions">
          ${book(c)}${link("garage/" + id + "/edit", "Изменить пробег", "gauge", "btn")}${tool("Архивировать", "archive", () => (locked ? modal("Есть активная запись или заказ", "Архивация доступна после завершения обслуживания или отмены заявки.") : change()))}
        </div>
      </div>
      <div class="split">
        <div class="card row studio">
          <div class="grow">${carImage(c, true)}</div>
          ${facts(c)}
        </div>
        ${servicePanel(db, c)}
      </div>
      ${tabs(["Обзор", "Обслуживание", "Рекомендации", "Характеристики"], tab, (tab) => update({ tab }, ".tabview"))}
      <div class=${"tabview " + (tab ? "" : "thirds")}>
        ${[html`${rec}${history}${details}`, history, rec, details][tab]}
      </div>`
  }
  const list = db.cars.filter(
    (c) =>
      (ui.mode === "archive"
        ? c.archived
        : !c.archived && (ui.mode !== "active" || current(db, c.id))) &&
      [vehicleName(c), c.plate, c.year]
        .join(" ")
        .toLowerCase()
        .includes(ui.q || ""),
  )
  const nearest = cars.flatMap((c) =>
    upcoming(db, c)
      .filter((r) => r.target && c.mileage != null)
      .map((r) => r.target - c.mileage),
  )
  return html`<div class="between wrap intro">
      <div class="compact">
        <h2 class="title">Ваши автомобили</h2>
        <p>Управляйте обслуживанием, следите за ремонтом и храните историю работ.</p>
      </div>
      ${add}
    </div>
    ${params.has("first") ? link("", "Пропустить и перейти на главную", "arrow-right", "plain") : ""}
    <div class="filters">
      <div class="card row stats">
        ${icon("car")}Всего · ${cars.length} ${icon("tool")}В сервисе ·
        ${cars.filter((c) => current(db, c.id)).length}
        ${nearest.length ? "ТО через " + km(Math.max(0, Math.min(...nearest))) : ""}
      </div>
      ${search("Поиск по гаражу", (q) => update({ q }))}${select(
        "Фильтр гаража",
        ui.mode || "",
        [
          ["", "Все автомобили"],
          ["active", "В сервисе"],
          ["archive", "Архив"],
        ],
        (mode) => update({ mode }),
      )}
    </div>
    <div class="thirds cars">
      ${list.map((c) => {
        const o = current(db, c.id)
        return html`<div class="card stack vehicle">
          ${carImage(c)}
          <div class="compact">
            <h2 class="large">${vehicleName(c)}</h2>
            <p>${spec(c)}</p>
          </div>
          ${c.archived ? badge("Архив") : o ? link("orders/" + o.id, "В сервисе · №" + o.id, "tool", "badge blue") : badge("Нет активных заказов", "green", "circle-check")}
          <hr />
          ${facts(c)}${link("garage/" + c.id, "Открыть автомобиль", "arrow-right", c.id === db.selected ? "btn primary" : "btn")}${c.archived ? "" : book(c, "", "Записаться", "plain")}
        </div>`
      })}
      ${!list.length ? empty(!db.cars.length ? "Добавьте первый автомобиль" : "Автомобили не найдены") : ""}
      ${ui.mode === "archive" ? "" : link("garage/add", "Добавить автомобиль", "circle-plus", "card empty addcar")}
    </div>`
}
function vehicleForm({ db, commit, ui, update, params }, c = {}) {
  async function submit(e) {
    e.preventDefault()
    const values = Object.fromEntries(new FormData(e.target))
    const { pic, ...info } = values
    for (const key in info) info[key] = info[key].trim()
    if (!info.brand || !info.model) return update({ error: "Укажите марку и модель." })
    info.year = +info.year
    info.mileage = info.mileage === "" ? null : +info.mileage
    info.vin = info.vin.slice(-4).toUpperCase()
    if (pic.size) {
      try {
        if (!["image/jpeg", "image/webp", "image/png"].includes(pic.type) || pic.size > 5000000)
          throw Error()
        const image = await createImageBitmap(pic, { resizeWidth: 840 })
        const canvas = document.createElement("canvas")
        canvas.width = 840
        canvas.height = Math.min(900, image.height)
        canvas.getContext("2d").drawImage(image, 0, 0)
        info.photo = canvas.toDataURL("image/webp", 0.84)
        image.close()
      } catch {
        return update({ error: "Выберите корректное фото JPG, PNG или WebP до 5 МБ." })
      }
    }
    const id = c.id || uid()
    commit(
      (d) => {
        if (c.id)
          Object.assign(
            d.cars.find((x) => x.id === id),
            info,
          )
        else d.cars.push({ ...info, id })
        d.selected = id
      },
      "Автомобиль сохранён",
      params.has("booking")
        ? "bookings/new/?car=" + id + "&service=" + encodeURIComponent(params.get("service") || "")
        : "garage/" + id,
    )
  }
  return html`${link(c.id ? "garage/" + c.id : "garage", "Назад", "arrow-left", "plain")}
    <form @submit=${submit} class="card stack" autocomplete="off">
      <h2>${c.id ? "Редактировать автомобиль" : "Добавить автомобиль"}</h2>
      <p>
        Только вымышленные данные. Поля со звёздочкой обязательны. Для VIN сохраняются последние 4
        символа.
      </p>
      <div class="grid">
        ${[
          ["brand", "Марка *"],
          ["model", "Модель *"],
          ["year", "Год выпуска *"],
          ["mileage", "Пробег, км"],
          ["plate", "Государственный номер"],
          ["vin", "VIN или последние 4 символа"],
          ["engine", "Двигатель"],
          ["gear", "Коробка передач"],
          ["series", "Поколение"],
        ].map(
          ([key, label], i) =>
            html`<label
              >${label}<input
                type=${[2, 3].includes(i) ? "number" : "text"}
                min=${i === 2 ? 1900 : 0}
                max=${i === 2 ? year + 1 : 9999999}
                maxlength="38"
                pattern=${i === 5 ? "[A-HJ-NPR-Za-hj-npr-z0-9]{4}([A-HJ-NPR-Za-hj-npr-z0-9]{13})?" : nothing}
                name=${key}
                .value=${String(c[key] ?? "")}
                ?required=${i < 3}
            /></label>`,
        )}
        <label
          >Демонстрационное фото<input type="file" name="pic" accept="image/jpeg,image/png,image/webp"
        /></label>
      </div>
      <span role="alert" class="error">${ui.error}</span
      ><button class="btn primary">Сохранить автомобиль</button>
    </form>`
}
const times = ["09:00", "10:00", "11:00", "12:00", "14:00", "15:00", "16:00", "17:00"]
const future = (d, t) => new Date(d + "T" + t) > new Date()
function calendar({ ui, update }) {
  const month = ui.month || new Date(new Date().getFullYear(), new Date().getMonth(), 1)
  const shift = (k) => new Date(month.getFullYear(), month.getMonth() + k, 1)
  const offset = (month.getDay() + 6) % 7
  const count = Math.ceil((offset + new Date(+shift(1) - 1).getDate()) / 7) * 7
  return html`<div class="card stack calendar">
    <h2>Выберите дату и время</h2>
    <hr />
    <div class="between">
      ${tool("Предыдущий месяц", "chevron-left", () => update({ month: shift(-1) }), day(shift(0)).slice(0, 7) <= nowDay().slice(0, 7))}
      <h3>${month.toLocaleDateString("ru-RU", { year: "numeric", month: "long" })}</h3>
      ${tool("Следующий месяц", "chevron-right", () => update({ month: shift(1) }))}
    </div>
    <div class="days">
      ${["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"].map((d) => html`<small>${d}</small>`)}
      ${Array.from({ length: count }, (_, k) => {
        const d = new Date(month.getFullYear(), month.getMonth(), k - offset + 1),
          s = day(d)
        return html`<button
          ?disabled=${d.getMonth() !== month.getMonth() || !future(s, "17:00")}
          aria-label=${date(s)}
          aria-pressed=${ui.day === s}
          @click=${() => update({ day: s, time: "" })}
        >
          ${d.getDate()}
        </button>`
      })}
    </div>
    <hr />
    <h3>Желаемое время ${ui.day ? "· " + date(ui.day) : ""}</h3>
    <div class="times">
      ${times.map((t) => html`<button class="btn" ?disabled=${!ui.day || !future(ui.day, t)} aria-pressed=${ui.time === t} @click=${() => update({ time: t })}>${t}</button>`)}
    </div>
    <p class="row small">${icon("info-circle")}Это предпочтение, свободный интервал не гарантирован.</p>
  </div>`
}
export function bookings(ctx) {
  const { db, id, cars, ui, params, update, commit } = ctx
  const carBy = (id) => db.cars.find((c) => c.id === id)
  const details = (b) =>
    html`<div class="compact">
      <h2>Заявка №${b.id}</h2>
      ${badge(states[b.state])}
      <h3>${vehicleName(carBy(b.car))} · ${b.service}</h3>
      <span>${date(b.day)} · ${b.time}</span>
      <p>${b.comment}</p>
    </div>`
  if (!id)
    return html`<div class="between wrap">
        <h2 class="title">Ваши заявки</h2>
        ${link("bookings/new", "Новая запись", "plus")}
      </div>
      ${db.bookings.length ? db.bookings.map((b) => html`<a class="card between" href=${"#/bookings/" + b.id}>${details(b)}${icon("arrow-right")}</a>`) : empty("Здесь появятся ваши заявки на обслуживание", link("bookings/new", "Записаться на обслуживание", "calendar-event"))}`
  if (id !== "new") {
    const b = db.bookings.find((x) => x.id === id)
    if (!b) return empty("Запись не найдена", link("bookings", "К записям"))
    return html`${link("bookings", "Мои записи", "arrow-left", "plain")}
      <div class="card stack">
        ${details(b)}
        <p>Демонстрационная заявка. Данные не отправляются в автосервис.</p>
        <div class="actions">
          ${
            b.state < 3
              ? html`${b.state === 1 ? btn("Принять время", () => commit((d) => bookingState(d, id, 2), "Время принято"), "check", "btn primary") : ""}
                ${link("bookings/new/?move=" + b.id, "Перенести", "calendar-event")}${btn("Отменить запись", () => confirmAction("Отменить запись?", details(b), "Подтвердить отмену", () => commit((d) => bookingState(d, id, 4), "Запись отменена")), "x")}`
              : book(carBy(b.car), b.service, "Повторить запись")
          }
          ${b.order ? link("orders/" + b.order, "Открыть заказ") : ""}
        </div>
      </div>`
  }
  const moving = db.bookings.find((x) => x.id === params.get("move") && x.state < 3)
  const requested = params.get("service") || ""
  const addRoute = "garage/add/?booking=1&service=" + encodeURIComponent(ui.service || requested)
  if (!cars.length)
    return empty("Сначала добавьте автомобиль", link(addRoute, "Добавить автомобиль", "plus"))
  ui.car ??= moving?.car || ctx.car.id
  ui.service ??=
    moving?.service || catalog.find((t) => t.toLowerCase() === requested.toLowerCase()) || ""
  ui.step ??= moving ? 2 : 0
  const c = carBy(ui.car),
    step = ui.step
  function advance(step) {
    update({ step }, ".booking")
    window.scrollTo(0, 0)
  }
  const summary = html`<div class="stack">
    <div class="card stack">
      <div class="between">
        <h2>Выбранный автомобиль</h2>
        ${btn("Изменить", () => advance(0), "pencil", "plain")}
      </div>
      <hr />
      <div class="row">
        <div class="grow">
          <h2 class="large">${vehicleName(c)}</h2>
          <p>${spec(c)}</p>
        </div>
        <div class="half">${carImage(c)}</div>
      </div>
      ${facts(c)}
    </div>
    <div class="card stack">
      <div class="between">
        <h2>Выбранная услуга</h2>
        ${btn("Изменить", () => advance(1), "pencil", "plain")}
      </div>
      <hr />
      <div class="row">
        ${photo(art(ui.service))}
        <div>
          <h2>${ui.service}</h2>
          <p>${ui.comment ?? moving?.comment}</p>
          ${ui.service === "Плановое ТО" ? html`<div class="compact line"><b>Включает</b>${["Замена моторного масла", "Замена масляного фильтра", "Проверка основных систем"].map((t) => html`<span class="row">${icon("circle-check", 18)}${t}</span>`)}</div>` : ""}
        </div>
      </div>
    </div>
  </div>`
  function finish() {
    if (!future(ui.day, ui.time)) return advance(2)
    const key = moving?.id || uid()
    const b = {
      id: key,
      car: c.id,
      service: ui.service,
      day: ui.day,
      time: ui.time,
      comment: ui.comment ?? moving?.comment ?? "",
      state: 0,
    }
    commit(
      (d) => {
        if (moving) {
          Object.assign(
            d.bookings.find((x) => x.id === key),
            b,
          )
          d.notes.filter((n) => n.route === "bookings/" + key).forEach((n) => (n.action = false))
        } else d.bookings.unshift(b)
        note(
          d,
          0,
          moving ? "Заявка перенесена" : "Заявка создана",
          b.service + " · " + b.day + " " + b.time,
          "bookings/" + key,
        )
      },
      moving ? "Заявка перенесена" : "Заявка создана",
      "bookings/" + key,
    )
  }
  return html`<div class="steps wizard">
      ${["Автомобиль", "Услуга", "Дата и время", "Подтверждение"].map((t, k) => html`${k ? html`<hr />` : ""}<b class=${step < k ? "future" : ""}>${k < step ? icon("check") : k + 1}</b><span class=${step === k ? "current" : ""}>${t}</span>`)}
    </div>
    <div class="booking stack">
      ${
        step === 0
          ? html`<h2>Выберите автомобиль</h2>
              <div class="thirds">
                ${cars.map(
                  (x) =>
                    html`<label class=${"card stack " + (x === c ? "active" : "")}
                      >${carImage(x)}<span class="row"
                        ><input
                          type="radio"
                          name="car"
                          .checked=${c === x}
                          @change=${() => update({ car: x.id })}
                        />${vehicleName(x)}</span
                      ></label
                    >`,
                )}${link(addRoute, "Добавить автомобиль", "plus", "card empty addcar")}
              </div>`
          : step === 1
            ? html`<div class="card stack">
                <h2>Выберите услугу</h2>
                ${select(
                  "Услуга",
                  ui.service,
                  [
                    ["", "Выберите услугу"],
                    ...catalog
                      .slice(-2)
                      .concat(catalog.slice(0, -2))
                      .map((t) => [t, t]),
                  ],
                  (service) => update({ service }),
                )}
                <label
                  >Комментарий к заявке<textarea
                    placeholder="Опишите неисправность без личных данных"
                    rows="4"
                    maxlength="600"
                    .value=${ui.comment ?? moving?.comment ?? ""}
                    @input=${(e) => (ui.comment = e.target.value)}
                  ></textarea>
                </label>
              </div>`
            : html`<div class="pair">
                ${summary}${
                  step === 2
                    ? calendar(ctx)
                    : html`<div class="card stack">
                        <h2>Проверьте заявку</h2>
                        <h3>${date(ui.day)} · ${ui.time}</h3>
                        <p>Желаемое время. Демо-заявка сохранится только в этом браузере.</p>
                        ${btn("Изменить время", () => advance(2), "calendar-event")}
                      </div>`
                }
              </div>`
      }
    </div>
    <div class="between line">
      ${btn("Назад", () => (step ? advance(step - 1) : go("bookings")), "arrow-left")}${btn(step === 3 ? "Подтвердить заявку" : "Продолжить", () => (step === 3 ? finish() : advance(step + 1)), "arrow-right", "btn primary", (step === 1 && !ui.service) || (step === 2 && !ui.time))}
    </div>`
}
