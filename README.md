# Triangle Centres Lab

Интерактивный сайт для суммативной работы по математике (MYP 3, критерии C и D), вариант 3.
Сайт объясняет **медианы, биссектрисы, высоты и серединные перпендикуляры** треугольника.

## Что на сайте (7 вкладок)

| Вкладка | Что там |
|---|---|
| Start (`index.html`) | Анимация всех четырёх линий, маршрут обучения, карточки уроков, таблица сравнения, прямая Эйлера |
| Medians | Пошаговый урок (8 шагов, со сгибанием бумаги), песочница, памятка, мини-проверка |
| Angle bisectors | То же самое для биссектрис (7 шагов) |
| Altitudes | То же самое для высот (8 шагов, острый, тупой и прямоугольный треугольник) |
| Perpendicular bisectors | То же самое для серединных перпендикуляров (9 шагов, с циркулем) |
| City map | Реальная жизнь (критерий D): честная точка встречи для трёх мест |
| Test | 12 вопросов с картинками, результат по темам и разбор ошибок |

Прогресс (пройденные уроки, лучший результат теста) сохраняется в браузере.

## Как запустить

**Самый простой способ:** открыть папку в VS Code, установить расширение **Live Server**
(VS Code сам предложит его из `.vscode/extensions.json`), нажать правой кнопкой на `index.html`
и выбрать **Open with Live Server**.

Можно и без VS Code: просто открыть `index.html` двойным щелчком.

**С Node.js (если установлен):**

```bash
npm run config   # переносит настройки из .env в js/config.js
npm start        # то же + локальный сервер на http://localhost:5500
npm run check    # проверяет математику (центры, 2 : 1, прямая Эйлера)
```

## Настройки (.env)

1. Скопируй `.env.example` в `.env` (уже сделано).
2. Впиши своё имя, класс, школу и названия трёх мест для карты.
3. Запусти `npm run config` или поправь `js/config.js` вручную.

Сайт статический, поэтому браузер читает настройки из `js/config.js`, а не из `.env` напрямую.
В `.env` **не клади пароли и ключи**: всё, что попадает в `config.js`, видно всем.

## Структура

```
triangle-centres-lab/
├── index.html, medians.html, angle-bisectors.html, altitudes.html,
│   perpendicular-bisectors.html, city-map.html, test.html
├── css/style.css          весь дизайн (цвета, светлая и тёмная тема)
├── js/
│   ├── config.js          настройки (генерируется из .env)
│   ├── geometry.js        вся математика: центры, углы, проекции
│   ├── render.js          рисование SVG, анимация сгибания, перетаскивание
│   ├── nav.js             вкладки, подвал, сохранение прогресса
│   ├── quiz.js            карточки вопросов с картинками
│   ├── lessons-data.js    ТЕКСТЫ уроков: шаги, памятки, вопросы
│   ├── lesson.js          движок урока (шаги, песочница, проверка)
│   ├── home.js, map.js, test.js   отдельные страницы
├── assets/favicon.svg
├── scripts/build-config.mjs, scripts/check.mjs
├── .env, .env.example, .gitignore, .editorconfig, .vscode/
└── CLAUDE.md              инструкции для Claude Code
```

Чтобы поменять текст урока, правь только `js/lessons-data.js`.

## Цвета линий

Медианы: оранжевые. Биссектрисы: зелёные. Высоты: синие. Серединные перпендикуляры: малиновые.

## Опубликовать (GitHub Pages)

```bash
git init
git add .
git commit -m "Triangle Centres Lab"
git branch -M main
git remote add origin https://github.com/<твой-логин>/triangle-centres-lab.git
git push -u origin main
```

Потом на GitHub: Settings → Pages → Branch `main`, папка `/ (root)`.
