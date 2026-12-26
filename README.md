# Сумма технологии — спутник

Путеводитель по книге Станислава Лема «Сумма технологии» (1964; русский перевод 1968): логика глав, суть каждого раздела, словарь понятий, прогнозы и что из них сбылось, люди, цитаты и эпоха.

Сайт: https://samvelkoch.github.io/summa-technologiae/

## Устройство

| Файл | Что внутри |
| --- | --- |
| `index.html` | Разметка: шапка с поиском, 7 вкладок, страница раздела |
| `style.css` | Базовые стили (общие с «К востоку от Эдема») |
| `summa.css` | Стили этого сайта |
| `theme.js` | Темы оформления, выбор в `localStorage` |
| `app.js` | Рендер из `data.json`, маршруты `#book`, `#s-6a`, `#t-phantomatics`, `#f-vr`, `#p-wiener`, `#terms`, `#forecast`, `#ideas`, `#people`, `#quotes`, `#world`; фильтр вкладки в адресе: `#forecast/part`, `#quotes/faith`, `#terms/lem`, `#world/era` |
| `data.json` | Весь контент |
| `phscene.js` | Рисованный мир «Фантомата»: сцены (улица, комната, кабинет, салон, экскурсии) на canvas, дизеринг в два тона темы, режимы машины `real / crude / lag / subtle` (вне взгляда каркас или рябь) |
| `lab.html`, `lab.js`, `lab.css` | «Опыты»: игра «Фантомат» (гл. 6), «Молчание Вселенной» (гл. 3), «Мегабитовая бомба» и «Лотерея науки» (гл. 4). Тексты и цитаты прямо в `lab.js`, у каждой цитаты id раздела. Маршруты `lab.html#phantomat`, `#silence`, `#megabit`, `#farm` |
| `farm.js` | «Инфоферма» (гл. 7): модель отбора теорий `FarmSim` и рисунок резервуара на canvas |
| `tools/fetch_images.py` | Скачивает картинки (GitHub Actions) |

## data.json

- `chapters` — 8 глав + предисловия (`n: 0`) и заключение (`n: 9`).
- `sections` — 72 раздела: `id` (`6a`, `pre-2`, `z1`), `ch`, `title`, `thesis`, `summary[]`, `terms[]`, `people[]`, `src` (номер файла текста), необязательное `deep[]` — подробный разбор: `{h, p, q?}`.
- `notes` — 16 примечаний Лема: `n` (римская цифра), `sec`, `h`, `p`, `q?`, `reading?`; маршрут `#n-XIII`.
- `terms` — понятия: `def`, `secs[]`, `re` (регулярка для автоссылок), `today`, `lem` (слово Лема).
- `forecasts` — `lem` (что у Лема), `now` (факт), `reading` (трактовка), `status`: `yes | part | open | no`, `src[]` — источники факта `{t, u}`.
- `people`, `quotes`, `themes`, `world` (разделы «Эпохи», у пунктов `kind: fact | reading`), `ideas` (узлы, связи `+`/`-`, `flow` — логика книги).
- Картинки: `img: {wiki: "en:Title", cap}` — Action подставит `src`, `full`, `page`.

Проверка локально: `python3 -m http.server` → http://localhost:8000.
После правок app.js / CSS увеличивай `?v=N` в index.html.
