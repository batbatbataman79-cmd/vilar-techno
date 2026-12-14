const shots = {
  scan: "Диагностический сканер в моторном отсеке",
  oil: "Заливка моторного масла",
  engine: "Поршни и клапаны двигателя в разрезе",
  strut: "Амортизатор с пружиной и рычаг подвески",
  disc: "Тормозной диск с синим суппортом",
  alternator: "Автомобильный генератор",
  steering: "Рулевая рейка с тягами",
  gearbox: "Коробка передач в разрезе",
  exhaust: "Секция выхлопной системы",
  cooling: "Радиатор с вентилятором",
  injectors: "Топливные форсунки",
  turbo: "Турбокомпрессор",
  filters: "Воздушный, салонный и масляный фильтры",
  timing: "Зубчатый ремень и шестерни ГРМ",
  light: "Светодиодная фара",
  spark: "Свечи и катушка зажигания",
  maintenance: "Канистра масла и фильтры",
  purchase: "Ключи на фоне автомобиля",
  winter: "Зимний протектор на снегу",
  road: "Горная дорога на закате",
} as const

type Shot = keyof typeof shots

const defaults: Record<string, Shot> = {
  diagnostika: "scan",
  to: "maintenance",
  dvigatel: "engine",
  podveska: "strut",
  tormoza: "disc",
  elektrika: "alternator",
  rul: "steering",
  transmissiya: "gearbox",
  vyhlop: "exhaust",
  ohlazhdenie: "cooling",
  toplivo: "injectors",
  turbiny: "turbo",
  "planovoe-to": "maintenance",
  "posle-pokupki": "purchase",
  sezon: "winter",
  poezdka: "road",
}
const subjects: [RegExp, Shot][] = [
  [/грм|распредвал/i, "timing"],
  [/фильтра/i, "filters"],
  [/масла в двигателе/i, "oil"],
  [/масла в (а?кпп|мкпп)/i, "gearbox"],
  [/замена жидкости гур|гидроусилител/i, "steering"],
  [/регулировка фар$|ламп|ксенон/i, "light"],
  [/зажигания|предпускового/i, "spark"],
  [/электропроводки|эбу|диагностика электрооборудования|диагностика генератора/i, "scan"],
  [/диагностика (а?кпп|мкпп)/i, "gearbox"],
  [/диагностика (вентиляции|системы охлаждения)/i, "cooling"],
  [/диагностика (бензиновых|дизельных)/i, "engine"],
  [/диагностика подвески/i, "strut"],
  [/диагностика выхлопной/i, "exhaust"],
  [/диагностика тормозной|проточка тормозных|ремонт abs/i, "disc"],
  [
    /стекло|зеркал|замков дверей|фаркопа|сабвуфера|парктроник|камеры заднего вида|автозвука|подогрева сидений/i,
    "purchase",
  ],
]
export function serviceShot(slug: string, title: string) {
  const shot = subjects.find(([match]) => match.test(title))?.[1] ?? defaults[slug] ?? "scan"
  return {
    src: "service/" + shot,
    alt: shots[shot],
    scene: ["maintenance", "scan", "oil", "light", "winter", "purchase", "road"].includes(shot),
  }
}
