import {
  html,
  icon,
  link,
  btn,
  empty,
  badge,
  cash,
  km,
  photo,
  date,
  confirmAction,
  tabs,
  modal,
  close,
  go,
} from "./ui"
import { spec, vehicleName, total, art, day, nowDay } from "./model"
import { carImage, book, due, upcoming } from "./home"
import { filtered } from "./orders"
function group(list, key, draw) {
  return [...new Set(list.map(key))].map(
    (k) =>
      html`<h2 class="group">${k}</h2>
        ${list.filter((i) => key(i) === k).map(draw)}`,
  )
}
function see(update, props) {
  update(props, ".focus-panel")
  if (matchMedia("(max-width: 900px)").matches) document.querySelector(".focus-panel")?.scrollIntoView()
}
export function historyView(ctx) {
  const { db, id, ui, update } = ctx
  const { filters, list } = filtered(ctx, true)
  const car = (o) => db.cars.find((c) => c.id === o.car)
  const o = list.find((i) => i.id === (ui.chosenId || id)) || list[0]
  if (!o) return html`${filters}${empty("Нет завершённых заказов по выбранным условиям")}`
  if (id && !db.orders.some((i) => i.id === id && i.stage === 7))
    return empty("Завершённый заказ не найден", link("history", "Вся история"))
  const parts = ui.sub === 1
  const cost = (i) => (parts ? i.parts : i.labor)
  return html`<p>Все выполненные работы по вашим автомобилям</p>
    ${filters}
    <div class="grid feed">
      <div class="stack">
        ${group(
          list,
          (x) => x.finished.slice(0, 4) + " год",
          (x) =>
            html`<button
              class=${"card row entry " + (x === o ? "active" : "")}
              @click=${() => see(update, { chosenId: x.id, sub: 0 })}
            >
              ${photo(art(x.service))}<span class="grow compact"
                ><small>${date(x.finished)}</small><b>${x.title}</b
                ><small>${vehicleName(car(x))} · №${x.id}</small></span
              ><span class="compact">${badge("Завершён", "green")}<b>${cash(total(x.items))}</b></span
              >${icon("chevron-right")}
            </button>`,
        )}
      </div>
      <div class="card stack focus-panel">
        <div class="between">Заказ №${o.id} ${badge("Завершён", "green", "check")}</div>
        <h2>${o.title}</h2>
        <p>${vehicleName(car(o))} · ${date(o.finished)}</p>
        <div class="row">
          <div class="half">${carImage(car(o))}</div>
          <div class="compact">
            ${km(o.mileage)}
            <p>${spec(car(o))}</p>
          </div>
        </div>
        ${tabs(["Выполненные работы", "Запчасти"], ui.sub || 0, (sub) => update({ sub }), "pills")}
        ${o.items.filter((i) => cost(i)).map((i) => html`<div class="between">${parts ? i.part : i.name}<b>${cash(cost(i))}</b></div>`)}
        <div class="between">
          ${parts ? "Итого за запчасти" : "Итого за работы"}<b
            >${cash(o.items.reduce((s, i) => s + cost(i), 0))}</b
          >
        </div>
        <div class="result between">
          Итоговая стоимость
          <h2>${cash(total(o.items))}</h2>
        </div>
        <h3>Рекомендации специалиста</h3>
        <p>${o.advice || "Отдельных рекомендаций по заказу нет."}</p>
        <div class="actions">
          ${book(car(o), o.service, "Повторить запись", "btn")}${book(car(o), "Плановое ТО", "Записаться на ТО")}
        </div>
      </div>
    </div>`
}
export function recommendations({ db, car, cars, commit }) {
  if (!car) return empty("Сначала добавьте автомобиль", link("garage/add", "Добавить автомобиль"))
  const list = db.recs.filter((r) => r.car === car.id)
  const visible = upcoming(db, car)
  const plan = list.find((r) => r.target && !r.done)
  const edit = link("garage/" + car.id + "/edit", "Обновить пробег", "gauge", "plain")
  function open(r) {
    modal(
      r.service,
      html`<div class="stack">
        <p>${r.reason}</p>
        <small>${r.source} · До ${date(r.due)}</small>${book(car, r.service)}
        ${
          r.urgent
            ? ""
            : btn(
                "Напомнить через неделю",
                () => {
                  close()
                  commit((d) => {
                    const rec = d.recs.find((i) => i.id === r.id)
                    const next = new Date()
                    next.setDate(next.getDate() + 7)
                    rec.later = day(next)
                  }, "Напоминание отложено на 7 дней")
                },
                "clock",
              )
        }
        ${btn(
          "Выполнено в другом сервисе",
          () =>
            confirmAction(
              "Отметить выполненным?",
              r.service + " · Запись не попадёт в историю VILAR.",
              "Отметить",
              () =>
                commit((d) => {
                  d.recs.find((i) => i.id === r.id).done = "Выполнено в другом сервисе"
                }, "Рекомендация закрыта"),
            ),
          "check",
        )}
      </div>`,
    )
  }
  return html`<p>Персональные рекомендации по обслуживанию ваших автомобилей</p>
    <div class="actions carswitch">
      ${cars.map(
        (c) =>
          html`<a
            class=${"row card " + (car === c ? "active" : "")}
            href=${"#/recommendations/?car=" + c.id}
            >${carImage(c)}
            <div>
              <h3>${vehicleName(c)}</h3>
              <small>${spec(c)}</small>
            </div></a
          >`,
      )}${link("garage/add", "Добавить автомобиль", "plus", "btn")}
    </div>
    <div class="split">
      <div class="stack">
        <h2>Ближайшие рекомендации</h2>
        ${
          visible.length
            ? visible.map(
                (r) =>
                  html`<div class="card row rec">
                    ${photo(art(r.service))}
                    <div class="compact grow">
                      <div class="between wrap">
                        <h3>${r.service}</h3>
                        ${badge(r.urgent ? "Высокий приоритет" : r.target ? "Плановое ТО" : "Рекомендуется", r.urgent ? "red" : r.target ? "amber" : "blue")}
                      </div>
                      <p>${r.reason}</p>
                      <small>${r.source} · До ${date(r.due)}</small>
                      <div class="between wrap">
                        <strong>от ${cash(r.price)}</strong
                        >${btn("Подробнее", () => open(r), "", "plain")}${book(car, r.service, "Записаться")}
                      </div>
                    </div>
                  </div>`,
              )
            : empty("Нет ближайших рекомендаций")
        }
      </div>
      <div class="stack">
        <div class="card stack">
          <h2>План обслуживания</h2>
          ${
            list.length
              ? list.map(
                  (r) =>
                    html`<div class="row line">
                      ${icon(r.done ? "circle-check" : "clock")}
                      <div>
                        <h3>${r.service}</h3>
                        <p>
                          ${r.done || (r.later > nowDay() ? "Напомним " + date(r.later) : due(car, r))}
                        </p>
                      </div>
                    </div>`,
                )
              : "План пока не составлен"
          }
        </div>
        <div class="card stack">
          <h2>До следующего ТО</h2>
          ${
            plan
              ? html`<strong class="large">${due(car, plan)}</strong>
                  <p>Плановое ТО · ${km(plan.target)}</p>`
              : "Срок пока не указан"
          }
          <p>Текущий пробег · ${km(car.mileage)}</p>
          ${edit}${book(car, "Плановое ТО")}
        </div>
      </div>
    </div>`
}
const clock = (n) => new Date(n.at).toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" })
const tile = (n) =>
  html`<span class=${"tile " + (n.action ? "red" : "")}
    >${icon(n.action ? "alert-triangle" : ["tool", "stack", "calendar-event", "bell"][n.category])}</span
  >`
const entry = (n) =>
  html`${tile(n)}<span class="grow compact"><strong>${n.title}</strong><small>${n.body}</small></span
    ><small>${clock(n)}${n.read ? "" : html`<br /><span class="text">Новое</span>`}</small>`
export function preview({ db }) {
  modal(
    "Уведомления",
    html`<div class="compact">
      ${db.notes.slice(0, 4).map((n) => html`<a class="row line" href=${"#/notifications/" + n.id}>${entry(n)}</a>`)}${link("notifications", "Все уведомления", "bell", "btn")}
    </div>`,
  )
}
export function notifications({ db, id, ui, update, commit }) {
  const all = db.notes,
    tab = ui.tab || 0
  const sets = [all, all.filter((n) => !n.read), all.filter((n) => n.action)]
  const list = sets[tab]
  const n = list.find((n) => n.id === (ui.focus || id)) || list[0]
  const read = (key) =>
    commit(
      (d) =>
        d.notes.forEach((x) => {
          if (!key || x.id === key) x.read = true
        }),
      "Прочитано",
    )
  return html`<div class="between wrap">
      ${tabs(
        ["Все", "Непрочитанные", "Требуют действия"].map((t, k) => t + " (" + sets[k].length + ")"),
        tab,
        (tab) => update({ tab, focus: null }),
        "pills",
      )}
      ${btn("Отметить все прочитанными", () => read(), "circle-check", "plain", !sets[1].length)}
    </div>
    ${
      !n
        ? empty("Здесь пока нет уведомлений")
        : html`<div class="grid feed">
            <div class="stack">
              ${group(
                list,
                (x) => (day(new Date(x.at)) === nowDay() ? "Сегодня" : date(x.at)),
                (x) =>
                  html`<button
                    class=${"card row entry " + (x === n ? "active" : "")}
                    @click=${() => see(update, { focus: x.id })}
                  >
                    ${entry(x)}${icon("chevron-right")}
                  </button>`,
              )}
            </div>
            <div class="card stack focus-panel">
              <div class="row">
                ${tile(n)}
                <h2>${n.title}</h2>
              </div>
              <small>${date(n.at)} · ${clock(n)}</small>
              ${n.category === 1 ? photo("engine", "", "wide") : ""}
              <h3>${n.body}</h3>
              ${n.action ? html`<p>Откройте подробности, чтобы принять решение. Отметка о прочтении не меняет статус.</p>` : ""}
              ${link(n.route, n.category === 1 ? "Посмотреть смету" : n.route.startsWith("orders") ? "Открыть заказ" : "Открыть подробности", "arrow-right")}
              ${n.read ? badge("Прочитано", "green") : btn("Отметить прочитанным", () => read(n.id), "check")}
            </div>
          </div>`
    }`
}
