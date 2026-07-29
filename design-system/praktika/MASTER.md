# Design System Master File

**Источник правды — CLAUDE.md. Этот файл описывает принятые решения, а не предлагает свои.**

> **LOGIC:** When building a specific page, first check `design-system/pages/[page-name].md`.
> If that file exists, its rules **override** this Master file.
> If not, strictly follow the rules below.

---

**Project:** Praktika
**Generated:** 2026-07-29 08:06:11 (отредактировано вручную под CLAUDE.md 2026-07-29)
**Category:** Medical Clinic
**Design Dials:** Variance 4/10 (Balanced / Modern) | Motion 3/10 (Subtle) | Density 3/10 (Spacious)

Утверждённый макет: `reference/praktika-mockup-v2.html`. Первоначальные
рекомендации генератора (teal-палитра, Figtree/Noto Sans, GSAP) отвергнуты —
ниже зафиксировано то, что реально принято.

---

## Global Rules

### Color Palette

Палитра из CLAUDE.md. Реализована в `src/styles/tokens.css` тремя слоями
(primitive → semantic → component); в коде используются только `var(--...)`.

| Роль | Hex | Primitive | Semantic |
|------|-----|-----------|----------|
| Фон страницы (холодный серо-зелёный) | `#ECEEE9` | `--paper` | `--color-bg-page` |
| Поднятые поверхности, поля ввода | `#F7F8F5` | `--surf` | `--color-surface` |
| Основной текст | `#131916` | `--ink` | `--color-text` |
| Вторичный текст | `#606A64` | `--mid` | `--color-text-muted` |
| Все линии сетки | `#D2D8D0` | `--line` | `--color-border` |
| Акцент: занято, автоматизировано, действия | `#2C5C4B` | `--green` | `--color-accent` |
| Приглушённый акцент, подписи | `#8FA99C` | `--green-2` | `--color-accent-muted` |
| Текст на акценте | `#FFFFFF` | `--white` | `--color-text-on-accent` |

**Color Notes:** Акцентный зелёный — цвет хирургической формы, не
«дентал-мятный». Пустые окна показываются пустыми: светлая ячейка
(`--color-surface`), без тревожных цветов и штриховки. Деструктивного
красного в системе нет — убеждать паникой не нужно.

### Typography

- **Heading Font:** Manrope 500/600 — заголовки
- **Body Font:** Golos Text 400/500 — текст, базовый кегль 18px, интерлиньяж 1.62
- **Label Font:** JetBrains Mono 400 — **только цифры, время и метки.**
  Не декорация: держит время как табло. В прозе не использовать.

Шрифты подключаются **локально** из `public/fonts/*.woff2`
(сабсеты: кириллица + латиница), объявления — `src/styles/fonts.css`.
**Google Fonts по CDN — запрещено** (см. CLAUDE.md).

### Spacing Variables

*Density: 3/10 — Spacious*

| Token | Value | Usage |
|-------|-------|-------|
| `--space-xs` | `4px` / `0.25rem` | Tight gaps |
| `--space-sm` | `8px` / `0.5rem` | Icon gaps, inline spacing |
| `--space-md` | `24px` / `1.5rem` | Standard padding |
| `--space-lg` | `32px` / `2rem` | Section padding |
| `--space-xl` | `48px` / `3rem` | Large gaps |
| `--space-2xl` | `64px` / `4rem` | Section margins |
| `--space-3xl` | `96px` / `6rem` | Hero padding |

### Shadow Depths

Теней в системе **нет**. Глубина передаётся линиями сетки
(`--color-border`) и сменой фона (`--color-surface`). Единственное
исключение — мягкая подсветка фокуса у полей ввода
(`box-shadow: 0 0 0 3px` с прозрачным акцентом, см. макет).

---

## Component Specs

Компоненты верстаются по `reference/praktika-mockup-v2.html` и используют
только семантические/компонентные токены. Ключевые решения:

### Buttons

- Прямоугольные, `border-radius: 2px`. Основная: фон `--color-accent`,
  текст `--color-text-on-accent`, hover — фон `--color-text`.
- Тихая (`btn-quiet`): прозрачный фон, рамка `--color-border`,
  hover — фон `--color-surface` и рамка `--color-text`.
- Шрифт Manrope 500, 16px. Без теней, без transform на hover.

### Cards

**Карточек со скруглениями в три колонки нет — это запрет из CLAUDE.md,
осознанное решение, а не недосмотр.** Контент живёт в ячейках сетки
расписания: блоки разделяются линиями `--color-border`, фоном
`--color-surface` и колонкой временных меток (`--layout-time-col`).

### Inputs

- Поле в обёртке с рамкой `--color-border` на фоне `--color-surface`,
  `border-radius: 3px`; цифры — JetBrains Mono.
- Фокус: рамка `--color-accent` + мягкая подсветка кольца фокуса.
- Степперы «−/+» — квадратные кнопки внутри обёртки поля.

### Modals

Модальных окон на странице нет. Все взаимодействия — инлайн в сетке
(переключатель ролей, калькулятор, форма). Не добавлять.

---

## Style Guidelines

**Style:** Interactive Product Demo — сайт сам является демонстрацией
продукта. Мы продаём скорость, поэтому страница обязана быть быстрой:
LCP ≤ 1.2 с, JS первого экрана ≤ 100 КБ, Lighthouse Performance ≥ 95.

**Сигнатура — сетка расписания:** кресла по горизонтали, время по
вертикали. Это герой первого экрана и структурный каркас всей страницы;
колонки секций совпадают с колонками сетки.

**Разделители секций — временные метки** (`09:00` … `18:00`), потому что
день клиники — последовательность. Нумерация `01 / 02 / 03` запрещена
как декоративная.

### Page Pattern

**Pattern Name:** Product Demo + Features

- **Conversion Strategy:** интерактивное демо вместо видео: живая сетка
  расписания, диалог бота, калькулятор с открытой формулой. Автоплей-видео
  не используется.
- **CTA Placement:** шапка + герой; якоря ведут к секциям `09:00`/`18:00`.
- **Section Order:** шапка → герой (сетка + заголовок) → 09:00 запись →
  10:00 лента событий → 11:00 автоматизация → 13:00 роли → 15:00
  было/стало → 18:00 расчёт → подвал (демо-проект + ФОРМА).

---

## Motion

**Движение — только CSS transition + `@media (prefers-reduced-motion)`.
GSAP, Framer Motion и любые анимационные библиотеки запрещены (CLAUDE.md).**

- Смена состояний (hover, выбор роли): `transition` 150–300 мс
  (`--motion-fast`).
- Заполнение ячеек расписания: `transition: background` ~450 мс
  (`--motion-cell`).
- Скролл-ривилы, параллакс и появление контента по скроллу не используются:
  контент виден сразу, без JS-зависимой видимости.
- При `prefers-reduced-motion: reduce` все transition/animation отключаются
  глобально (см. `global.css`).

---

## Anti-Patterns (Do NOT Use)

- ❌ Outdated interface
- ❌ Confusing booking
- ❌ AI purple/pink gradients
- ❌ shadcn/ui, Radix, React ради четырёх интерактивных элементов
- ❌ GSAP / Framer Motion / анимационные библиотеки
- ❌ Захардкоженные цвета — только `var(--...)`
- ❌ Карточки со скруглениями в три колонки
- ❌ Нумерация секций `01 / 02 / 03`
- ❌ Токены и ключи в клиентском коде (Telegram — только с сервера)
- ❌ Скрытые коэффициенты в калькуляторе — все вводные задаёт пользователь

### Additional Forbidden Patterns

- ❌ **Emojis as icons** — Use SVG icons (Heroicons, Lucide, Simple Icons)
- ❌ **Missing cursor:pointer** — All clickable elements must have cursor:pointer
- ❌ **Layout-shifting hovers** — Avoid scale transforms that shift layout
- ❌ **Low contrast text** — Maintain 4.5:1 minimum contrast ratio
- ❌ **Instant state changes** — Always use transitions (150-300ms)
- ❌ **Invisible focus states** — Focus states must be visible for a11y

---

## Pre-Delivery Checklist

Before delivering any UI code, verify:

- [ ] No emojis used as icons (use SVG instead)
- [ ] All icons from consistent icon set (Heroicons/Lucide)
- [ ] `cursor-pointer` on all clickable elements
- [ ] Hover states with smooth transitions (150-300ms)
- [ ] Light mode: text contrast 4.5:1 minimum
- [ ] Focus states visible for keyboard navigation
- [ ] `prefers-reduced-motion` respected
- [ ] Responsive: 360px, 768px, 1024px, 1440px
- [ ] No content hidden behind fixed navbars
- [ ] No horizontal scroll on mobile
- [ ] Нет захардкоженных цветов: `node scripts/validate-tokens.cjs --dir src/`
- [ ] Бюджет: LCP ≤ 1.2 с, CLS ≤ 0.1, JS ≤ 100 КБ, Lighthouse ≥ 95
- [ ] Смоделированные данные подписаны как демо
