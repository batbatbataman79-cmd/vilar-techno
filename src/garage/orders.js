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
  select,
  search,
  tabs,
} from "./ui"
import { phone, tel, address, hours } from "../data/site"
import { spec, vehicleName, stages, total, quote, pending, art, decide } from "./model"
import { carImage, tracker } from "./home"
const status = (o) =>
  badge(
    stages[o.stage],
    pending(o) ? "amber" : o.stage === 8 ? "red" : o.stage >= 6 ? "green" : "blue",
    pending(o) ? "clock" : o.stage >= 6 ? "info-circle" : "tool",
  )
const delivery = (o) =>
  o.stage < 6
    ? "Ориентировочная готовность · " + (o.deadline ? date(o.deadline) : "уточняется")
    : stages[o.stage]
const line = (label, price) =>
  html`<div class="between"><span>${label}</span><b>${cash(price)}</b></div>`
const result = (label, price) =>
  html`<div class="between result">
    <h3>${label}</h3>
    <h2>${cash(price)}</h2>
  </div>`
export function filtered(ctx, history = false) {
  const { db, ui, params, update } = ctx
  const all = db.orders.filter((o) => !history || o.stage === 7)
  ui.car ??= params.get("car") || ""
  const field = (o) => (history ? o.finished : o.at)
  const years = [...new Set(all.map((o) => field(o).slice(0, 4)))].sort().reverse()
  const types = [...new Set(all.flatMap((o) => o.items.map((i) => i.name)))]
  const change = (value) => update({ ...value, chosenId: null, sub: 0 })
  const filters = html`<div class="filters">
    ${select("Автомобиль", ui.car, [["", "Все автомобили"], ...db.cars.map((c) => [c.id, vehicleName(c)])], (car) => change({ car }))}
    ${select("Период", ui.year || "", [["", "За весь период"], ...years.map((y) => [y, y + " год"])], (year) => change({ year }))}
    ${history ? select("Вид работ", ui.type || "", [["", "Все виды работ"], ...types.map((t) => [t, t])], (type) => change({ type })) : select("Статус заказа", ui.status || "", [["", "Все статусы"], ...stages.map((s, k) => [String(k), s])], (status) => change({ status, tab: 0 }))}
    ${search(history ? "Поиск по истории" : "Номер заказа или услуга", (q) => change({ q }))}
  </div>`
  const list = all
    .filter(
      (o) =>
        (!ui.car || ui.car === o.car) &&
        field(o).startsWith(ui.year || "") &&
        (!ui.type || o.items.some((i) => i.name === ui.type)) &&
        (!ui.status || +ui.status === o.stage) &&
        [
          o.title,
          o.id,
          ...o.items.map((i) => i.name),
          ...(!history && pending(o) ? quote(o).items.map((i) => i.name) : []),
        ]
          .join(" ")
          .toLowerCase()
          .includes(ui.q || ""),
    )
    .sort((a, b) => Number(pending(b)) - Number(pending(a)) || field(b).localeCompare(field(a)))
  return { filters, list }
}
export const costs = (items) =>
  html`<div class="compact">
    ${items.map((i) => html`<div class="compact line">${line(i.name, i.labor)}${i.parts ? line(i.part, i.parts) : ""}</div>`)}${result("Итого", total(items))}
  </div>`
function decisions(o) {
  return html`<div class="card stack">
    <h2>История согласований</h2>
    ${
      o.versions.length
        ? o.versions
            .slice()
            .reverse()
            .map(
              (v) =>
                html`<div class="compact line">
                  <h3>Смета №${v.id} · ${date(v.at)}</h3>
                  ${v.items.map((i) => line(i.name + " · " + (v.decision ? (v.decision.chosen.includes(i.name) ? "согласовано" : "отклонено") : v === quote(o) && pending(o) ? "на рассмотрении" : "неактуально"), total([i])))}
                  ${v.decision ? html`<small>Решение от ${date(v.decision.at)}</small>${result("Согласовано с учётом базы " + cash(v.base), v.decision.sum)}` : ""}
                </div>`,
            )
        : "Дополнительных согласований нет."
    }
  </div>`
}
function diagnosis(o) {
  return html`<div class="card compact">
    <h2>Результаты диагностики</h2>
    <p>${o.diagnosis || "Отдельное заключение не добавлено."}</p>
  </div>`
}
const contacts = html`<div class="card stack">
  <h2>Контакты автосервиса</h2>
  <a class="row text" href=${tel}>${icon("phone")}${phone}</a>
  <p class="row">${icon("map-pin")}${address}</p>
  <p class="row">${icon("clock")}${hours}</p>
</div>`
export function orders(ctx) {
  const { db, id, action, ui, update } = ctx
  const car = (o) => db.cars.find((c) => c.id === o.car)
  if (id) {
    const o = db.orders.find((x) => x.id === id)
    if (!o) return empty("Заказ не найден", link("orders", "Мои заказы"))
    return action ? approval(ctx, o, car(o)) : detail(ctx, o, car(o))
  }
  const { filters, list } = filtered(ctx)
  const groups = [
    list,
    list.filter((o) => o.stage < 7 && !pending(o)),
    list.filter(pending),
    list.filter((o) => o.stage === 7),
    list.filter((o) => o.stage === 8),
  ]
  const tab = ui.tab || 0
  return html`${tabs(
      ["Все", "В работе", "Ожидают согласования", "Завершённые", "Отменённые"].map(
        (t, k) => t + " (" + groups[k].length + ")",
      ),
      tab,
      (tab) => update({ tab }, ".orderlist"),
    )}${filters}
    <div class="stack orderlist">
      ${
        groups[tab].length
          ? groups[tab].map(
              (o) =>
                html`<article class="card order">
                  ${carImage(car(o))}
                  <div class="compact">
                    <span>Заказ №${o.id}</span>
                    <h2 class="large">${vehicleName(car(o))}</h2>
                    <p>${spec(car(o))}</p>
                    <span class="row">${icon("tool")}${o.title}</span
                    ><small>Принят · ${date(o.at)}</small>
                  </div>
                  <div class="compact">
                    <div class="between wrap">${status(o)}<small>${delivery(o)}</small></div>
                    ${line("Согласовано", total(o.items))}
                    ${pending(o) ? result("Новые предложения", total(quote(o).items)) : tracker(o)}
                    <div class="between wrap">
                      ${link("orders/" + o.id, "Открыть заказ", "file-text", pending(o) ? "plain" : "btn")}${pending(o) ? link("orders/" + o.id + "?tab=3", "Посмотреть смету", "arrow-right") : ""}
                    </div>
                  </div>
                </article>`,
            )
          : empty("Нет заказов по выбранным условиям")
      }
    </div>`
}
function detail({ params, ui, update, db }, o, c) {
  const tab = ui.tab ?? (params.get("tab") === "3" ? 3 : 0)
  const proposal = link("orders/" + o.id + "/approval", "Проверить и согласовать", "circle-check")
  const agreed = html`<div class="card compact">
    <h2>Согласованные работы и запчасти</h2>
    ${costs(o.items)}
  </div>`
  const v = quote(o)
  const contents = [
    html`<div class="card stack">
      <h2>${o.title}</h2>
      ${result("Согласовано", total(o.items))}${pending(o) ? html`${line("Предложено дополнительно", total(v.items))}${proposal}` : o.stage === 7 ? link("history/" + o.id, "История обслуживания") : ""}
    </div>`,
    diagnosis(o),
    agreed,
    pending(o)
      ? html`<div class="card stack">
          <h2>Смета №${v.id}</h2>
          <p>Дополнительные работы от ${date(v.at)}</p>
          ${v.items.map(
            (i) =>
              html`<div class="line row">
                ${photo(art(i.name))}
                <div class="grow compact">
                  <h3>${i.name}</h3>
                  ${line("Работа", i.labor)}${line(i.part, i.parts)}${result("Итого", total([i]))}
                </div>
              </div>`,
          )}${proposal}
        </div>`
      : agreed,
    decisions(o),
    html`<div class="card stack">
      <h2>Рекомендации</h2>
      ${o.advice || "Актуальные рекомендации доступны в карточке автомобиля."}${link("recommendations/?car=" + c.id, "К рекомендациям", "tool", "btn")}
    </div>`,
    html`<div class="card compact">
      <h2>История изменений</h2>
      ${o.events.map((e) => html`<div class="between line">${e.text}<small>${date(e.at)} · ${new Date(e.at).toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" })}</small></div>`)}${o.finished && o.events.length === 1 ? "Завершён · " + date(o.finished) : ""}
    </div>`,
  ]
  return html`${link("orders", "Мои заказы / Заказ №" + o.id, "arrow-left", "plain")}
    <div class="between orderhero">
      <div>
        <h2 class="large">${vehicleName(c)}</h2>
        <p>${spec(c)}</p>
      </div>
      ${carImage(c)}
    </div>
    <div class="card stack">
      <div class="between wrap">
        ${status(o)}<span>Принят · ${date(o.at)}</span><span>Пробег · ${km(o.mileage)}</span
        ><small>${delivery(o)}</small>
      </div>
      ${tracker(o)}
    </div>
    ${tabs(["Обзор", "Диагностика", "Работы", "Смета", "Согласования", "Рекомендации", "История"], tab, (tab) => update({ tab }, ".tabview"))}
    <div class="split tabview">
      <div>${contents[tab]}</div>
      <div class="stack">
        <div class="card compact">
          <h2>Комментарий специалиста</h2>
          <p>${o.advice || o.diagnosis || "Комментариев пока нет."}</p>
        </div>
        ${contacts}
      </div>
    </div>`
}
function approval({ ui, update, commit }, o, c) {
  const back = link("orders/" + o.id, "Заказ №" + o.id, "arrow-left", "plain")
  if (!pending(o))
    return html`${back}${empty("Нет предложений для повторного согласования.")}${decisions(o)}`
  const v = quote(o)
  ui.chosen ??= []
  const chosen = v.items.filter((i) => ui.chosen.includes(i.name))
  const base = total(o.items),
    sum = base + total(chosen)
  const tab = ui.tab || 0
  const confirm = () =>
    confirmAction(
      "Подтвердите решение",
      html`<div class="compact">
        <p>Смета №${v.id} · ${vehicleName(c)}</p>
        ${v.items.map((i) => line((chosen.includes(i) ? "Согласовать · " : "Отклонить · ") + i.name, total([i])))}
        ${result("Итого с учётом " + cash(base), sum)}
        <small>Демонстрация. После сохранения изменить решение для этой версии нельзя.</small>
      </div>`,
      "Подтвердить решение",
      () => commit((d) => decide(d, o.id, v.id, ui.chosen), "Решение сохранено"),
    )
  return html`<div class="approval-title compact">
      ${back}
      <h2 class="large">Согласование стоимости</h2>
      <p>Выберите комплекты для согласования. Остальные будут отклонены.</p>
    </div>
    <div class="card between wrap approvebar">
      ${carImage(c)}
      <div>
        <h2>${vehicleName(c)}</h2>
        ${spec(c)} · ${km(o.mileage)}
      </div>
      <div>
        Заказ №${o.id}
        <p>Смета №${v.id} от ${date(v.at)}</p>
      </div>
      ${status(o)}
    </div>
    <div class="split">
      <div class="stack">
        ${tabs(["Предложенные работы", "Диагностика", "История согласований"], tab, (tab) => update({ tab }), "pills")}
        ${
          tab === 1
            ? diagnosis(o)
            : tab === 2
              ? decisions(o)
              : html`${v.items.map(
                    (i) =>
                      html`<label class="choice card"
                        ><input
                          type="checkbox"
                          aria-label=${i.name}
                          .checked=${chosen.includes(i)}
                          @change=${(e) => update({ chosen: e.target.checked ? [...ui.chosen, i.name] : ui.chosen.filter((n) => n !== i.name) }, ".summary")}
                        />
                        ${photo(art(i.name))}<span class="compact"
                          ><span class="between wrap"
                            ><strong>${i.name}</strong
                            >${badge(i.priority, i.name === v.items[0].name ? "red" : "blue")}</span
                          ><small>${i.reason}</small>
                          <hr />
                          ${line("Работа", i.labor)}${line(i.part, i.parts)}${result("Итого", total([i]))}</span
                        ></label
                      >`,
                  )}
                  <details class="card">
                    <summary>Ранее согласованные работы · ${cash(base)}</summary>
                    ${costs(o.items)}
                  </details>`
        }
      </div>
      <div class="stack">
        <div class="card stack summary">
          <h2>Итоговая стоимость</h2>
          <hr />
          ${line("Ранее согласовано", base)}${line("Выбрано (" + chosen.length + ")", total(chosen))}${line("Не выбрано (" + (v.items.length - chosen.length) + ")", total(v.items) - total(chosen))}
          <div aria-live="polite">${result("После подтверждения", sum)}</div>
        </div>
        ${tab === 1 ? contacts : diagnosis(o)}
      </div>
    </div>
    ${
      tab
        ? ""
        : html`<div class="card between wrap">
            <small>Выбор не меняет заказ до подтверждения.</small>
            <div class="actions">
              ${btn("Выбрать все", () => update({ chosen: v.items.map((i) => i.name) }, ".summary"), "check", "btn", chosen.length === v.items.length)}${chosen.length ? btn("Снять выбор", () => update({ chosen: [] }, ".summary"), "x") : ""}${btn(chosen.length ? "Согласовать выбранные" : "Отклонить все", confirm, chosen.length ? "circle-check" : "circle-x", chosen.length ? "btn primary" : "btn")}
            </div>
          </div>`
    }`
}
