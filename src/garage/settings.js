import {
  html,
  icon,
  link,
  btn,
  empty,
  badge,
  modal,
  close,
  confirmAction,
  tabs,
  url,
  select,
  toast,
} from "./ui"
import {
  vehicleName,
  seed,
  states,
  stages,
  current,
  bookingState,
  changeStage,
  revise,
  prefs,
  day,
  note,
} from "./model"
import { number, otp } from "./home"
import { load } from "./store"
export function simulation(ctx) {
  const { db, commit, logout } = ctx
  const run = (fn) => {
    close()
    commit(fn, "Симуляция сохранена", "")
  }
  const visit = (b, s) =>
    btn(states[s], () =>
      run((d) => {
        if (s === 1) {
          const x = d.bookings.find((x) => x.id === b.id)
          const t = new Date(x.day + "T12:00")
          t.setDate(t.getDate() + 1)
          x.day = day(t)
        }
        bookingState(d, b.id, s)
      }),
    )
  const reset = () =>
    confirmAction(
      "Сбросить демо-данные?",
      "Изменения этого профиля будут удалены.",
      "Сбросить данные",
      () =>
        run(() =>
          sessionStorage["vilar-demo"] === "new" ? seed("Александр", db.user.phone, true) : seed(),
        ),
    )
  modal(
    "Симуляция событий",
    html`<div class="stack">
      <p>Только демонстрация. События создаются в этом браузере без участия сотрудников сервиса.</p>
      ${db.bookings
        .filter((b) => b.state < 3)
        .map(
          (b) =>
            html`<div class="compact line">
              <h3>Заявка №${b.id} · ${b.service}</h3>
              ${b.state === 2 ? (current(db, b.car) ? "Сначала завершите активный заказ по этой машине." : visit(b, 5)) : html`${visit(b, 2)}${visit(b, 1)}${visit(b, 3)}`}
            </div>`,
        )}
      ${db.orders
        .filter((o) => o.stage < 7)
        .map(
          (o) =>
            html`<div class="compact line">
              <h3>Заказ №${o.id} · ${stages[o.stage]}</h3>
              ${{ 0: [1], 1: [4], 2: [], 3: [4], 4: [3, 5], 5: [6], 6: [7] }[o.stage].map((k) => btn(stages[k], () => run((d) => changeStage(d, o.id, k)), "arrow-right", "btn primary"))}
              ${o.versions.length && o.stage < 6 ? btn("Изменить смету (+10 BYN)", () => run((d) => revise(d, o.id)), "refresh") : ""}
              ${o.stage === 2 ? link("orders/" + o.id + "/approval", "Проверить смету", "stack") : ""}
              ${btn("Отменить заказ", () => confirmAction("Отменить демозаказ?", o.title, "Да, отменить", () => run((d) => changeStage(d, o.id, 8))), "x", "plain")}
            </div>`,
        )}
      <hr />
      ${btn("Сбросить демо-данные", reset, "refresh")}${btn("Завершить демосеанс", () => ctx.logout("Демосеанс истёк."), "logout", "plain")}
    </div>`,
  )
}
function download(db) {
  const a = document.createElement("a")
  a.href = URL.createObjectURL(new Blob([JSON.stringify(db, null, 2)], { type: "application/json" }))
  a.download = "vilar-demo.json"
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}
export function profile({ db, cars, ui, update, commit, logout, simulate, paint }) {
  const u = db.user
  function save(e) {
    e.preventDefault()
    const values = Object.fromEntries(new FormData(e.target))
    for (const k in values) values[k] = values[k].trim()
    if (!values.name || (values.email && !/^[\w.-]+@example\.test$/i.test(values.email)))
      return update({ error: "Укажите имя и используйте только адрес вида name@example.test." })
    commit((d) => Object.assign(d.user, values), "Профиль сохранён")
  }
  function changeNumber() {
    ui.verification = {}
    const state = ui.verification
    const show = () =>
      modal(
        "Изменение тестового номера",
        otp(
          state,
          show,
          async (phone) => {
            try {
              const other = await load(sessionStorage["vilar-demo"] === "demo" ? "new" : "demo")
              if (
                other?.user.phone === phone ||
                (phone === "00" && sessionStorage["vilar-demo"] === "new")
              ) {
                state.wait = false
                state.error = "Этот номер зарезервирован."
                show()
                return
              }
              close()
              commit((d) => {
                d.user.phone = phone
              }, "Номер изменён")
            } catch {
              state.wait = false
              state.error = "Не удалось проверить номер."
              show()
            }
          },
          false,
          u.phone,
        ),
      )
    show()
  }
  const sections = ["Профиль", "Уведомления", "Безопасность", "Конфиденциальность"]
  const jump = (k) => {
    update({ tab: k })
    const target = document.getElementById("panel-" + k)
    target.focus({ preventScroll: true })
    target.scrollIntoView({ block: "center" })
  }
  return html`<div class="settings compact">
      <p>Управляйте профилем, уведомлениями и параметрами сервиса</p>
      ${tabs(sections, ui.tab || 0, jump, "pills")}
    </div>
    <div class="grid settings-grid">
      <form class="card stack" autocomplete="off" tabindex="-1" id="panel-0" @submit=${save}>
        <h2>Профиль</h2>
        <div class="row">
          <span class="avatar big">${u.name[0]}</span>
          <div class="compact">
            <h3>${u.name} ${u.surname}</h3>
            ${number(u.phone)}
            <p>${u.email}</p>
          </div>
        </div>
        <hr />
        <small>Только вымышленные данные. Аватар формируется из имени.</small>
        ${[
          ["name", "Имя"],
          ["surname", "Фамилия"],
          ["email", "E-mail · @example.test"],
        ].map(
          ([key, label]) =>
            html`<label
              >${label}<input
                type=${key === "email" ? "email" : "text"}
                name=${key}
                .value=${u[key]}
                maxlength="45"
                ?required=${key === "name"}
            /></label>`,
        )}
        <span role="alert" class="error">${ui.error}</span
        ><button class="btn primary">Сохранить профиль</button>
      </form>
      <div class="card stack" tabindex="-1" id="panel-1">
        <h2 class="row">${icon("bell", 28)}Уведомления</h2>
        <p>Настройки демоцентра. Необходимые действия всегда остаются видимыми.</p>
        ${prefs.map(
          (p, k) =>
            html`<label class="row line"
              ><span class="tile">${icon(["tool", "stack", "clock", "calendar-event", "mail"][k])}</span
              ><span class="grow">${p}</span
              ><input
                type="checkbox"
                role="switch"
                .checked=${u.prefs[k]}
                @change=${() =>
                  commit((d) => {
                    d.user.prefs[k] = !d.user.prefs[k]
                  }, "Настройки сохранены")}
            /></label>`,
        )}
        ${
          cars.length
            ? html`<label
                >Текущий
                автомобиль${select(
                  "Текущий автомобиль",
                  db.selected,
                  cars.map((c) => [c.id, vehicleName(c)]),
                  (id) =>
                    commit((d) => {
                      d.selected = id
                    }, "Автомобиль изменён"),
                )}</label
              >`
            : ""
        }
      </div>
      <div class="card stack" tabindex="-1" id="panel-2">
        <h2 class="row">${icon("shield-check", 28)}Безопасность</h2>
        <p>
          Тестовый код без SMS · ${number(u.phone)}. Локальная демоверсия не защищает реальные данные.
          Сеанс действует один час в этой вкладке.
        </p>
        ${btn("Изменить номер", changeNumber, "phone")}${btn("Выйти", () => logout(), "logout")}${btn("Симуляция событий", simulate, "player-play", "plain")}
      </div>
      <div class="card stack" tabindex="-1" id="panel-3">
        <h2 class="row">${icon("lock")}Конфиденциальность</h2>
        <p>Проекты документов. Данные и тестовые фото остаются на устройстве до удаления или сброса.</p>
        <a href=${url("privacy/")} class="text">Политика конфиденциальности</a
        ><a href=${url("terms/")} class="text">Пользовательское соглашение</a>
        ${btn("Получить копию данных", () => download(db), "download")}
        ${btn("Удалить аккаунт", () => confirmAction("Удалить локальный аккаунт?", "Исчезнут все данные этого профиля. При повторном демовходе будет создан новый набор примеров.", "Удалить данные", () => commit(() => null)), "trash")}
      </div>
    </div>`
}
