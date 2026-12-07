# CLAUDE.md — Triangle Centres Lab

Static multi-page site (no build step, no framework) for an MYP 3 maths summative on
medians, angle bisectors, altitudes and perpendicular bisectors. Audience: 12–13 year olds.

## Rules
- Plain HTML + CSS + classic `<script>` files. No ES modules (the site must also open via double-click / file://).
- Everything lives on the global `window.TL` namespace. Load order on every page:
  `config.js → geometry.js → render.js → nav.js → supabase + auth.js → guard.js → (quiz.js) → (lessons-data.js | build-data.js) → page script`.
  `login.html` is the only page without guard.js.
- All maths in `js/geometry.js` (pure functions). All drawing in `js/render.js`.
- Lesson text lives ONLY in `js/lessons-data.js`. `js/lesson.js` is the engine; do not hard-code text there.
- Site language: English, simple words for Grade 7. British spelling: centre, colour.
- Colours per family (CSS variables): `--med` orange, `--bis` green, `--alt` blue, `--perp` magenta.
  Pages must look right in light and dark (`light-dark()` in `css/style.css`).
- Every animation must respect `prefers-reduced-motion` (layers start hidden only inside the no-preference media query).
- Settings come from `.env` → `npm run config` → `js/config.js`. Never put secrets in `.env`.
- Must work at 390 px wide with no sideways scroll.

## Sign-in and page shell
- Every page except login.html starts with `<html lang="en" class="guard">` (CSS hides the body and shows a loader).
  `js/guard.js` removes the class when a session exists, else `location.replace('login.html?next=<page>')` (backup in sessionStorage 'tl-next', because clean-URL hosts drop the query).
  No Supabase keys (`!TL.auth.ready`) → never lock; show `[data-acc-off]` "Accounts are off in this copy".
- `next` must match `^[a-z0-9-]+\.html(#[\w-]*)?$` (our own pages only, never login.html, never an outside URL). See `safeNext` in account.js.
- `TL.auth`: ready, user, checked (session check answered), lastEvent, onChange(fn), name(), signIn, signUp, signOut, reset, updatePassword.
  Elements updated by auth.js: `[data-acc-initial]`, `[data-acc-name]`, `[data-acc-mail]`, `[data-signout]`.
- The shell (top bar, avatar menu, sidebar, scrim, footer) is built by nav.js; pages only contain `<main>`. Sidebar groups live in `GROUPS` in nav.js.
  Collapse state: localStorage 'triangle-lab-sidebar' → `html[data-side="mini|full"]`; drawer ≤760 px.
  After saving progress call `TL.refreshNav()` (✓ marks + progress lines).
- Lesson parts: sub-tabs Learn | Try | Remember | Check, hash `#learn|#try|#remember|#check`. Per-part progress in `lp[m] = {l,t,r,c}` (0..1, max is kept; `TL.lessonProgress(m)`); auth.js merge takes the max per field.
- Layout: spacing tokens `--s1..--s6` = 8/12/16/24/32/48 px; content in `.page` (centred column next to the sidebar), `.page.narrow` for Test/Profile. Check 1280 / 768 / 390 px, light and dark.

## Renderer layers (render.js)
`o.show` = layers drawn still, `o.anim` = layers drawn with animation in that order.
Layers: `line0..2`, `mid0..2`, `arc0..2` (bisectors), `compass0..2` (perp), `centre`, `radii`, `circle`, `hext` (altitudes extended to H), `ratio` (medians 2:1), `euler`.

## Build it (build.html)
- Words ONLY in `js/build-data.js` (tools, tasks, hints, messages, "Why does it work?"). Engine: `js/build.js`. Maths helpers in geometry.js (straightX, circleX, circleLineX, onArc, spans, bisDir, randomTri). Drawing: `TL.render.board`.
- Load order: config → geometry → render → nav → supabase → auth → guard → build-data → build.
- Objects (world units = cm): point {p}, seg/ray/line {a,b,foot?}, circle {c,r}, arc {c,r,a0,sw}, mlen {a,b}, mang {a,v,b}. Undo/redo = copies of st.objs.
- A task = { t, do, check: {k, ...}, ok(n), hint: [idea, tool], input? }. Check kinds in build.js CHECK: mid, line (f: med|bis|alt|perp, is: [i], need), pt (c: G|I|H|O), ext, perpTo, circle, arcs, ratio, where. Each has test / diag / ghost.
- Tolerance TOL = 0.15 cm, ANG = 2.5°. Steps are checked in order; never show the answer before hint level 3.
- Progress keys: buildDone {med,bis,alt,perp}, build (all four done → ✓ on the tab), buildBest (challenge). auth.js merge handles them.

## Checks before finishing a change
- `npm run check` passes (geometry).
- Open every page (accounts off, and signed in / signed out with keys); browser console has no errors.
- Drag vertices in each sandbox: numbers update, nothing breaks for obtuse and right triangles.
- Build it: finish all four constructions and one challenge (mouse and touch), at 1280 px and 390 px, light and dark.
