# Графика

Ресурсы находятся в public/img. Логотип (logo.webp) получен из блока 16 оригинала без перерисовки. Прочие изолированные фрагменты блоков 3, 5, 8–11 выделены из пользовательского PDF, преобразованы в WebP. Отдельно проверять право использования перед коммерческим запуском. Первые 16 эмблем из PDF, остальные из [справочника](https://github.com/filippofilip95/car-logos-dataset) для идентификации соответствующих марок. Права на товарные знаки принадлежат владельцам.

Встроенный ImageGen, без API. Фотографии иллюстративные. Промпты для hero.webp, why.webp, cta.webp и cars/*.webp (соответственно X1, X6, X14 и четыре сетки по 12 фрагментов, включая alternator, gear, exhaust, fuel и turbo).

- Recover the underlying full-bleed high resolution 16:9 photorealistic photograph ONLY. Inpaint away all typography including the huge white VILAR, menu, brand logo, small cards and buttons and all rounded corners. Keep the beautiful black BMW sedan and dark navy workshop, wet reflective flooring, lighting and exact shot. Absolutely keep BMW same size and same position: roof at 28% height, wheels touch floor at 69% height, bumper at 44% width and rear at 98% width. Leave left and top dark. No added lettering or graphics.
- Recover this 16:9 full bleed realistic photographic background, upscale to high resolution. Remove ALL website typography, buttons, interface, cards and icons. Preserve the sleek black BMW sedan, pose, blue white lights, dark left space and wet reflections exactly. No text.
- Recover the full bleed wide cinematic 2.35:1 photograph behind the UI. Remove all text, all buttons, form and graphic elements, leaving only this close up black BMW front and bright headlamp at 48% from left on dark garage background. Keep dark negative space on left identical. No text.
- Generate a precise contact sheet of 12 distinct photorealistic luxury editorial automotive photos, a strict regular 3 columns by 4 rows grid, width to height of total sheet 1:1, no gaps no margins no borders no captions, each individual photographic frame 4:3. Each shows ONE different whole car, body fills width with 10% margin and centered vertically, head-on three-quarter view. Authentic model shapes. Black or graphite or silver body, dark blue-black industrial service garage, cold white reflections, sleek and dramatic premium studio lighting. Blank plates. All badges authentic. No text overlays. Models, left to right then top to bottom: 
  - row 1 BMW 5 Series G30, Audi A6 C8, Mercedes E W213. row 2 Volkswagen Passat B8, Toyota Camry XV70, Lexus RX. row 3 Volvo XC60, Skoda Octavia A7, Honda CR-V. row 4 Hyundai Tucson, Kia Sportage, Nissan Qashqai.
  - row 1 Mazda 6, Ford Focus, Peugeot 508. row 2 Renault Duster, Suzuki Vitara, Seat Leon. row 3 SsangYong Rexton, Jeep Grand Cherokee, Rover 75 sedan. row 4 Dodge Journey, Fiat 500, Dacia Logan.
  - row 1 Lancia Delta, Opel Astra, Chevrolet Cruze. row 2 Citroen C5, Geely Atlas, Chrysler 300C. row 3 Infiniti FX, Lada Vesta, Daewoo Nexia. row 4 Subaru Outback, Alfa Romeo Giulia, Saab 9-3.
  - row 1 Mitsubishi Outlander, Chery Tiggo, Acura MDX. row 2 Land Rover Discovery, Daihatsu Terios, UAZ Patriot. row 3 ZAZ Chance sedan, closeup of a car alternator, closeup of a car transmission. row 4 automotive exhaust muffler, fuel injector, turbocharger.

## Обновление композиции

Встроенный ImageGen, без API. Новый public/img/parts.webp заменяет исходный фрагмент X8. Основа — старое фото деталей.

Extend this product photo into an immaculate square luxury automotive still life. Exactly this set of parts, realistic blue brake caliper and ventilated disk, strut, filters, belt, spark plugs. Reframe with 8% EMPTY navy margin around ALL sides so entire objects inside image, nothing cropped. No lettering whatsoever, remove stray letters and marks in background. Near-black extremely dark navy studio seamless background #010111 including edges, subtle cool blue rim lighting on steel and natural soft reflection fading into very dark navy floor. No line at horizon. No typography or UI.

Фон public/img/garage.webp и garage-sm.webp для 43 страниц марок. Встроенный ImageGen.

Create a full-bleed realistic 16:9 horizontal automotive advertising background plate. An EMPTY high-end European car repair workshop at night, near black ink blue navy shadows, industrial rafters, dark cabinets and workbench on the far left in soft focus. Cool soft white linear ceiling strip lights, very dark top 20 percent and left space for future copy. Wide empty spacious smooth wet reflective concrete floor begins at 55 percent from top of frame, reflections and a band of cool light on the right, subtle diagonal floor drainage channel across left foreground. Eye level 80cm above ground, straight-on perspective across wide service bay. ABSOLUTELY NO CAR, no people, no readable text or writing, no signs, no symbols, no logos or graphics. Dark cinematic lighting, editorial precision, mostly black. For compositing a dark car on the right later.

Для машин используются существующие иллюстрации cars/*.webp. В src/data/silhouettes.json хранятся параметры кадра для каждого файла. em — ширина названия при весе 620 и межбуквенном интервале −0,04 em. roof — высота отступа до крыши относительно ширины фото в процентах. line — координаты края крыши для clip-path. Обновляйте их при замене фото или изменении названия марки.

### Предметная съёмка для направлений и отдельных услуг

20 собственных иллюстраций в public/img/service/*.webp. Рендер через встроенный ImageGen, из 5 сеток экспортированы отдельные WebP. Нужный файл выбирается по типу работы в src/data/service-images.ts. Первые четыре промпта состояли из общего начала и одной группы ниже.

Produce a perfect uniform 2 columns x 2 rows photographic contact sheet of FOUR independent photographs, no frames margins gaps rules or dividers, square overall. Equal square quadrants. Cinematic hyperreal premium automotive equipment advertising photography for a dark navy website. Every photo has a single sculptural subject with silver edges, cool white strip light reflections, restrained cobalt blue kick light, detailed machining, dark near-black blue seamless studio floor with a subtle reflection, black shadows. No props. Entire product centered, filling the central 78% width of its photograph with surrounding dark space. No writing, logos, markings, borders, numbers or labels anywhere. Top left, top right, bottom left, bottom right in order: 

- 1. Rugged workshop diagnostic tablet with faint blue schematic of a car and connected diagnostic cable over the open engine bay. 2. Golden amber oil pouring from a cropped graphite oil bottle into engine valve cover filler hole. 3. Dramatic cutaway of intricately detailed metal automotive engine block with two gleaming pistons and crankshaft. 4. Glossy black automotive suspension coil spring strut with machined silver lower control arm.
- 1. Gleaming perforated brake disc with deep blue caliper and five lug holes. 2. Detailed silver automotive alternator with exposed copper windings. 3. Power steering rack with rubber bellows and long metal tie rods, angled diagonally. 4. Automatic automotive gearbox with cutaway revealing intricate steel gears.
- 1. Brushed steel exhaust silencer muffler with two chrome tips and curved welded pipe. 2. Black radiator with silver fins, fan and coolant hoses. 3. Macro of four diesel fuel injectors lined up diagonally, precise steel needles in focus. 4. Automotive turbocharger with silver compressor wheel blades, steel snail housing.
- 1. Golden pleated cylinder air filter and white flat rectangular cabin filter overlapping a cylindrical black oil filter. 2. Exposed car engine timing gears with taut black toothed timing belt, detailed teeth and tensioners. 3. Automotive LED headlamp and glossy dark sedan's front fender, lights on. 4. Two silver spark plugs alongside a black ignition coil.

A perfectly regular 2 by 2 grid contact sheet with four square premium automotive campaign photographs, each takes one equal quarter, no gaps no borders. Dark ink-blue cinematography with cool strip lighting, shadows around edges, image subjects in center of each quadrant. TOP LEFT: Studio photo of silver automotive engine oil jug with blank unbranded matte dark grey face alongside a cylinder pleated oil filter and a black oil filter on a blue black floor, tiny cool reflection. TOP RIGHT: macro of a car key fob in the foreground on a black workbench with soft dark blurred silver sports sedan behind it, car headlamps glowing cool white. BOTTOM LEFT: ultra detailed black tire tread with a little crystalline snow, lit blue on dark midnight navy backdrop. BOTTOM RIGHT: curving asphalt road leading into dramatic blue mountains at dusk, low warm light on horizon, dark foreground. No labels, lettering, branding or graphics.

### Автомобили в высоком разрешении

Для 43 первых экранов и превью ссылок экспортированы версии 808 × 598 из исходных PNG, созданных ImageGen. Использовано локальное двукратное масштабирование [Real-ESRGAN x2plus](https://huggingface.co/huggingworld/onnx-image-models/blob/main/2x-realesrgan-x2plus.onnx) через ONNX Runtime. Детали восстановлены алгоритмически. Файлы public/img/cars-hd в формате WebP весят до 118 КБ каждый. Для миниатюр сохранены исходные WebP.

### Логотип из VILAR_TECHNO_logo_pack_v2.zip

По обновлённому заданию три цветных SVG из архива владельца заменяют прежний логотип из PDF. В public/img сохранены исходные векторные контуры без перерисовки. vilar-horizontal.svg используется в навигации, подвале, на фасаде и в широком финале. vilar-vertical.svg используется в портретном финале заставки. vilar-symbol.svg используется как favicon.

### Анимация въезда

Оригинальная модель купе, ночная улица, фасад и движение камеры описаны в tools/intro. Логотипы на вывеске, кузове и номерной табличке используют SVG v2. Материалы и отражения рассчитаны локально в Three.js. В браузер передаётся готовый файл H.264 без звука, 30 кадров/с, длительность 3,7 с. Выбирается один ракурс — 1280 × 720 либо 630 × 1120.

Для повторного рендера в Windows с Chrome из корня репозитория после установки основных зависимостей выполнить `npm ci --prefix tools/intro --ignore-scripts`, затем `node tools/intro/render.mjs --encode`, затем `node tools/intro/compress.mjs`. Без параметра --encode рендер сохраняет только контрольные кадры. Промежуточные материалы остаются в qa/arrival. Сборка сайта использует только готовые файлы.

## Мой гараж
public/img/garage содержит сжатые WebP. Источники — отдельные автомобильные фотографии из присланных макетов 3, 4, 8, 10, 11, 12 и фон входа из ImageGen. Полных экранов в сборке нет. Логотип — существующий vilar-horizontal.svg. Иконки из @tabler/icons.
