# CLAUDE.md — Triangle Centres Lab

Static multi-page site (no build step, no framework) for an MYP 3 maths summative on
medians, angle bisectors, altitudes and perpendicular bisectors. Audience: 12–13 year olds.

## Rules
- Plain HTML + CSS + classic `<script>` files. No ES modules (the site must also open via double-click / file://).
- Everything lives on the global `window.TL` namespace. Load order on every page:
  `config.js → geometry.js → render.js → nav.js → (quiz.js) → (lessons-data.js) → page script`.
- All maths in `js/geometry.js` (pure functions). All drawing in `js/render.js`.
- Lesson text lives ONLY in `js/lessons-data.js`. `js/lesson.js` is the engine; do not hard-code text there.
- Site language: English, simple words for Grade 7. British spelling: centre, colour.
- Colours per family (CSS variables): `--med` orange, `--bis` green, `--alt` blue, `--perp` magenta.
  Pages must look right in light and dark (`light-dark()` in `css/style.css`).
- Every animation must respect `prefers-reduced-motion` (layers start hidden only inside the no-preference media query).
- Settings come from `.env` → `npm run config` → `js/config.js`. Never put secrets in `.env`.
- Must work at 390 px wide with no sideways scroll.

## Renderer layers (render.js)
`o.show` = layers drawn still, `o.anim` = layers drawn with animation in that order.
Layers: `line0..2`, `mid0..2`, `arc0..2` (bisectors), `compass0..2` (perp), `centre`, `radii`, `circle`, `hext` (altitudes extended to H), `ratio` (medians 2:1), `euler`.

## Checks before finishing a change
- `npm run check` passes (geometry).
- Open every page; browser console has no errors.
- Drag vertices in each sandbox: numbers update, nothing breaks for obtuse and right triangles.
