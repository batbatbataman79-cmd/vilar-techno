import { services } from "../data/site"
export const stages = [
  "Автомобиль принят",
  "Диагностика",
  "Ожидает согласования",
  "Ожидание запчастей",
  "В работе",
  "Контроль качества",
  "Готов к выдаче",
  "Завершён",
  "Отменён",
]
export const states = [
  "Ожидает подтверждения",
  "Предложено другое время",
  "Подтверждена",
  "Отклонена",
  "Отменена",
  "Автомобиль принят",
]
export const prefs = [
  "Информация о заказах",
  "Согласование работ",
  "Напоминания о ТО",
  "Рекомендации",
  "Новости и акции",
]
export const catalog = [
  ...services.map((s) => s.title),
  "Плановое ТО",
  "Не знаю, какая услуга необходима",
]
export const oil = "Замена масла в двигателе",
  brake = "Замена передних тормозных колодок",
  filter = "Замена воздушного фильтра",
  diag = "Диагностика подвески"
export const art = (s) =>
  s === brake
    ? "brake"
    : s === filter
      ? "filter"
      : s?.includes("масла") || s === "Плановое ТО"
        ? "oil"
        : "engine"
export const vehicleName = (c) => c.brand + " " + c.model
export const spec = (c) => [c.series, c.year, c.engine, c.gear].filter(Boolean).join(" · ")
export const total = (items) => items.reduce((sum, i) => sum + i.labor + i.parts, 0)

export const quote = (o) => o.versions.at(-1)
export const pending = (o) => o.stage === 2 && !quote(o)?.decision
export const current = (db, id) => db.orders.find((o) => o.car === id && o.stage < 7)
export const stamp = () => new Date().toISOString()
export const day = (d) =>
  [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-")
export const nowDay = () => day(new Date())
export const uid = () => crypto.randomUUID().slice(0, 8)
export function note(db, category, title, body, route, action = false, at = stamp(), read = false) {
  if (!db.user.prefs[category] && !action) return
  db.notes.unshift({ id: uid(), category, title, body, route, action, at, read })
}
function item(name, labor, parts = 0, part = "", reason = "", priority = "") {
  return { name, labor, parts, part, reason, priority }
}
const proposals = [
  item(
    brake,
    80,
    150,
    "Комплект колодок",
    "В демонстрационном осмотре отмечен износ передних колодок.",
    "Высокий приоритет",
  ),
  item(
    filter,
    20,
    35,
    "Воздушный фильтр",
    "При осмотре обнаружено загрязнение фильтра.",
    "Рекомендуется",
  ),
]
function order(id, car, title, at, mileage, stage, items, service = title) {
  return {
    id,
    car,
    title,
    service,
    at,
    mileage,
    stage,
    items,
    versions: [],
    events: [{ at, text: stages[0] }],
    diagnosis: "",
    finished: stage === 7 ? at : null,
  }
}
export function seed(name = "Александр", phone = "00", newUser = false) {
  const db = {
    user: {
      name,
      surname: newUser ? "" : "Ковалёв",
      phone,
      email: newUser ? "" : "alex@example.test",
      prefs: [true, true, true, true, false],
    },
    selected: "",
    cars: [],
    orders: [],
    bookings: [],
    notes: [],
    recs: [],
    next: 125,
  }
  if (newUser) return db
  db.cars = [
    {
      id: "bmw",
      brand: "BMW",
      model: "530d",
      series: "G30",
      year: 2019,
      engine: "3.0 дизель",
      gear: "АКПП",
      mileage: 128450,
      plate: "DEMO-01",
      vin: "4721",
      pic: "bmw",
    },
    {
      id: "audi",
      brand: "Audi",
      model: "A6",
      series: "C8",
      year: 2021,
      engine: "2.0 TDI",
      gear: "АКПП",
      mileage: 86200,
      plate: "DEMO-02",
      vin: "9184",
      pic: "audi",
    },
  ]
  db.selected = "bmw"
  const at = "2026-12-15T09:00",
    active = order("000124", "bmw", "Диагностика и ремонт", at, 128450, 2, [item(diag, 60)], diag)
  active.diagnosis = "Мастер отметил износ передних колодок и загрязнение воздушного фильтра."
  active.deadline = "2026-12-17"
  active.events.push(
    { at: "2026-12-15T11:20", text: stages[1] },
    { at: "2026-12-15T12:45", text: stages[2] },
  )
  active.versions = [
    { id: 1, at, items: active.items, base: 0, decision: { at, chosen: [diag], sum: 60 } },
    { id: 2, at: "2026-12-15T12:45", items: proposals, base: 60 },
  ]
  db.orders = [
    active,
    order("000098", "bmw", diag, "2026-11-12T10:00", 127300, 7, [item(diag, 60)]),
    order(
      "000076",
      "bmw",
      "Замена масла и фильтров",
      "2026-09-18T10:00",
      121000,
      7,
      [
        item(oil, 40, 105, "Моторное масло"),
        item("Замена масляного фильтра", 10, 25, "Масляный фильтр"),
      ],
      oil,
    ),
    order("000061", "audi", "Компьютерная диагностика", "2025-08-24T11:00", 81400, 7, [
      item("Компьютерная диагностика", 60),
    ]),
  ]
  db.orders[2].advice = "Следующее плановое ТО при пробеге 131 000 км или до 18 марта 2027 года."
  db.recs = [
    {
      id: "oil",
      car: "bmw",
      service: oil,
      reason: "Плановое обслуживание по пробегу или сроку.",
      source: "План обслуживания",
      due: "2027-03-18",
      target: 131000,
      price: 120,
    },
    ...proposals.map((i, k) => ({
      id: art(i.name),
      car: "bmw",
      service: i.name,
      reason: i.reason,
      source: "Осмотр по заказу №000124",
      due: k ? "2027-03-18" : "2026-12-25",
      urgent: !k,
      price: total([i]),
    })),
    {
      id: "audi-oil",
      car: "audi",
      service: oil,
      reason: "Плановое обслуживание дизельного двигателя.",
      source: "План обслуживания",
      due: "2027-04-15",
      target: 94000,
      price: 120,
    },
  ]
  note(
    db,
    3,
    "Добавлена рекомендация",
    "Audi A6 · Замена масла в двигателе",
    "recommendations/?car=audi",
    false,
    "2025-08-24T11:30",
    true,
  )
  note(
    db,
    0,
    "Заказ завершён",
    "BMW 530d · Диагностика подвески",
    "history/000098",
    false,
    "2026-11-12T14:15",
    true,
  )
  note(
    db,
    2,
    "Приближается плановое ТО",
    "BMW 530d · Замена масла при 131 000 км",
    "recommendations/?car=bmw",
    false,
    "2026-12-15T09:00",
  )
  note(
    db,
    0,
    "Статус ремонта обновлён",
    "BMW 530d · Диагностика",
    "orders/000124",
    false,
    "2026-12-15T11:20",
  )
  note(
    db,
    1,
    "Требуется согласование ремонта",
    "BMW 530d · Заказ №000124 · Предложения на 285 BYN",
    "orders/000124/approval",
    true,
    "2026-12-15T12:45",
  )
  return db
}
export function decide(db, id, version, chosen) {
  const o = db.orders.find((x) => x.id === id),
    v = quote(o)
  if (!pending(o) || v.id !== version) throw Error("Смета устарела")
  const accepted = v.items.filter((i) => chosen.includes(i.name))
  o.items = [...o.items, ...accepted]
  v.decision = { at: stamp(), chosen: accepted.map((i) => i.name), sum: total(o.items) }
  db.notes
    .filter((n) => n.route === "orders/" + id + "/approval")
    .forEach((n) => {
      n.action = false
      n.read = true
    })
  changeStage(db, id, 4)
}
export function revise(db, id) {
  const o = db.orders.find((x) => x.id === id),
    last = quote(o)
  if (!last || o.stage >= 6) throw Error("Недоступно")
  // Only the unperformed optional bundles are repriced. Keep previous versions intact.
  const names = last.items.map((i) => i.name)
  o.items = o.items.filter((i) => !names.includes(i.name))
  const items = last.items.map((i, k) => ({ ...i, parts: i.parts + (k ? 0 : 10) }))
  o.versions.push({ id: last.id + 1, at: stamp(), base: total(o.items), items })
  db.notes.filter((n) => n.route === "orders/" + id + "/approval").forEach((n) => (n.action = false))
  o.stage = 2
  o.events.push({ at: stamp(), text: "Стоимость изменена. Нужна проверка сметы №" + quote(o).id })
  note(
    db,
    1,
    "Стоимость изменилась",
    "Заказ №" + id + " · Смета №" + quote(o).id,
    "orders/" + id + "/approval",
    true,
  )
}
export function changeStage(db, id, stage) {
  const o = db.orders.find((x) => x.id === id)
  o.stage = stage
  o.events.push({ at: stamp(), text: stages[stage] })
  if (stage === 7) {
    o.finished = stamp()
    db.recs
      .filter((r) => r.car === o.car && o.items.some((i) => i.name === r.service))
      .forEach((r) => (r.done = "Выполнено в VILAR"))
  }
  if (stage === 8)
    db.notes.filter((n) => n.route === "orders/" + id + "/approval").forEach((n) => (n.action = false))
  note(db, 0, stages[stage], "Заказ №" + id, (stage === 7 ? "history/" : "orders/") + id)
}
export function bookingState(db, id, state) {
  const b = db.bookings.find((x) => x.id === id)
  if (state === 5) {
    if (current(db, b.car)) throw Error("Есть активный заказ")
    const c = db.cars.find((c) => c.id === b.car)
    const service = b.service === catalog.at(-1) ? "Компьютерная диагностика" : b.service
    const items = proposals.filter((i) => i.name === service)
    const work = items.length
      ? items
      : service === "Плановое ТО"
        ? [
            item(oil, 40, 80, "Моторное масло"),
            item("Замена масляного фильтра", 10, 25, "Масляный фильтр"),
            item("Проверка основных систем", 25),
          ]
        : service === oil
          ? [item(oil, 40, 80, "Моторное масло")]
          : [item(service, 60)]
    b.order = String(db.next++).padStart(6, "0")
    db.orders.unshift(order(b.order, b.car, service, stamp(), c.mileage, 0, work))
  }
  b.state = state
  db.notes.filter((n) => n.route === "bookings/" + id).forEach((n) => (n.action = false))
  note(
    db,
    0,
    "Запись · " + states[state],
    b.service + " · " + b.day + " " + b.time,
    "bookings/" + id,
    state === 1,
  )
}
