# CLAUDE.md — Steppe Expedition (Triangle Centres Lab)

Static multi-page site (no build step, no framework) for an MYP 3 maths summative on
medians, angle bisectors, altitudes and perpendicular bisectors. Audience: 12–13 year olds.
Theme: "Steppe Expedition", a route across the Kazakh steppe where each centre solves a nomad problem
(1 centroid: balance the shanyrak felt · 2 incentre: yurt between three roads · 3 orthocentre: plumb line from an obtuse peak ·
4 circumcentre: fair well for three auls · 5 Final Camp = the test).

## Rules
- Plain HTML + CSS + classic `<script>` files. No ES modules (the site must also open via double-click / file://).
- Everything lives on the global `window.TL` namespace. Load order on every page:
  `config.js → geometry.js → render.js → expedition.js → nav.js → supabase + auth.js → guard.js → (quiz.js) → (lessons-data.js | build-data.js) → page script`.
  `login.html` is the only page without guard.js.
- All maths in `js/geometry.js` (pure functions). All drawing in `js/render.js`.
- Lesson text lives ONLY in `js/lessons-data.js`. `js/lesson.js` is the engine; do not hard-code text there.
- Expedition words (stop titles, mission stories, reflection questions, badge names) live ONLY in `TL.STOPS` / `TL.CAMP` / `TL.BADGES` in `js/expedition.js`.
- Maths terms must stay exact: median, angle bisector, altitude, perpendicular bisector, centroid, incentre, orthocentre, circumcentre.
- Site language: English, simple words for Grade 7. British spelling: centre, colour.
- Colours per family (CSS variables): `--med` sun gold, `--bis` steppe green, `--alt` sky blue, `--perp` felt crimson.
  Right / wrong use `--good` / `--bad`, never a family colour. Pages must look right in light and dark (`light-dark()` in `css/style.css`).
- Every animation must respect `prefers-reduced-motion` (layers start hidden only inside the no-preference media query).
- Settings come from `.env` → `npm run config` → `js/config.js`. Never put secrets in `.env`.
- Must work at 390 px wide with no sideways scroll.

## Theme rules (Steppe Expedition)
- Mood: hand-made expedition journal on felt and paper under a big sky. Palette: cream paper (`--bg`, `--card`), steppe ochre,
  deep sky blue (`--sky`), sun gold (`--sun`), felt red (`--felt`). Dark mode = night steppe (deep blue, cream ink; stars only on the map).
- Type: Unbounded (titles, `--f-title`), Manrope (text, `--f-text`), STIX Two italic for point names (`i.v`). All have Cyrillic.
- The sidebar is the felt "Route": it sets `color-scheme: dark`, so tokens inside it resolve to their dark values; its background is `--side-bg`.
- Keep it calm and readable at 1280 / 768 / 390 px.

## Ornament rules
- ORIGINAL SVG only, drawn in code (ram-horn / qoshqar müiz curls in `TL.orn.horns`, masks `--m-band`, `--m-tl`, `--m-br`, `--m-shan` in style.css).
  Never copy or trace existing artwork.
- Thin lines only, colour `--orn`. Allowed places: bands (`.orn-band`, top bar, footer, sidebar), dividers (`TL.orn.rule()`),
  corner marks (`.orn-c` on cards with ≥ 22 px padding), medal rims.
- Never behind text. Do not use ornament as a page or card background.
- Shanyrak = logo (`TL.orn.shanyrak`), loader (`html.guard::after`) and favicon. Camel = the map traveller. Badges = `TL.orn.medal`.

## Sign-in and page shell
- Every page except login.html starts with `<html lang="en" class="guard">` (CSS hides the body and shows a loader).
  `js/guard.js` removes the class when a session exists, else `location.replace('login.html?next=<page>')` (backup in sessionStorage 'tl-next', because clean-URL hosts drop the query).
  No Supabase keys (`!TL.auth.ready`) → never lock; show `[data-acc-off]` "Accounts are off in this copy".
- `next` must match `^[a-z0-9-]+\.html(#[\w-]*)?$` (our own pages only, never login.html, never an outside URL). See `safeNext` in account.js.
- `TL.auth`: ready, user, checked (session check answered), lastEvent, onChange(fn), name(), klass(), cleanNick, nickOk, nickToEmail, nickFits,
  signUp(nick, password, klass), signIn(nick, password), signOut, updatePassword, updateClass.
  Elements updated by auth.js: `[data-acc-initial]`, `[data-acc-name]`, `[data-acc-mail]` (shows the class, never an email), `[data-signout]`.
- Accounts use a NICKNAME + password, no email. `nickToEmail`: NFC, trim, collapse spaces, lowercase → UTF-8 bytes → hex →
  `"u" + hex + "@players.triangle-lab.app"` (local part must stay ≤ 64 chars: `nickFits`). Typed value with "@" = an old real-email account.
  Nickname rule: `/^\p{L}[\p{L}\p{N} _-]{2,14}$/u` (3–15 chars, starts with a letter). Password ≥ 6.
  Metadata: `{ nick, class }` (old accounts may have `name`). Show `nick || name || "Student"`; NEVER show the internal email.
- No "forgot password" emails: the owner resets passwords in Supabase → Authentication → Users. Supabase "Confirm email" must be OFF.
- The shell (top bar, avatar menu, sidebar, scrim, footer) is built by nav.js; pages only contain `<main>`. Sidebar groups live in `GROUPS` in nav.js.
  Collapse state: localStorage 'triangle-lab-sidebar' → `html[data-side="mini|full"]`; drawer ≤760 px.
  Locked stops get a padlock in the sidebar (`TL.route(d).open`); pages stay reachable (soft lock).
  After saving progress call `TL.refreshNav()` (✓ marks + progress lines).
- Lesson parts: sub-tabs Learn | Try | Remember | Check | Mission, hash `#learn|#try|#remember|#check|#mission`. Mission does not count in lp. Per-part progress in `lp[m] = {l,t,r,c}` (0..1, max is kept; `TL.lessonProgress(m)`); auth.js merge takes the max per field.
- Layout: spacing tokens `--s1..--s6` = 8/12/16/24/32/48 px; content in `.page` (centred column next to the sidebar), `.page.narrow` for Test/Profile. Check 1280 / 768 / 390 px, light and dark.

## Renderer layers (render.js)
`o.show` = layers drawn still, `o.anim` = layers drawn with animation in that order.
Layers: `line0..2`, `mid0..2`, `arc0..2` (bisectors), `compass0..2` (perp), `centre`, `radii`, `circle`, `hext` (altitudes extended to H), `ratio` (medians 2:1), `euler`.

## Expedition (expedition.js, home.js, reflections.js)
- `TL.route(d)` → { done, open, camp, cur, missions, badges, nDone, nBadges }. Stop i opens when lesson i−1 is done (`d[m]`); camp when all 4 are done.
- Progress keys: `missions {med,bis,alt,perp}` (union), `euler`, `noHints` (bool), `refl {m: {a:[..], t}}` (newest t wins). All merged in auth.js.
- `TL.award('mission', m) | TL.award('euler') | TL.award('noHints')` sets the key, shows a toast and plays a sound.
- `TL.sound`: Web Audio tones, OFF by default (localStorage 'tl-sound'). `TL.reflect.mount(el, m)`: the criterion D box.
- Camel position is remembered in localStorage 'tl-trail' (this browser only). Reduced motion: the camel jumps, nothing animates.

## Build it (build.html)
- Words ONLY in `js/build-data.js` (tools, tasks, hints, messages, "Why does it work?"). Engine: `js/build.js`. Maths helpers in geometry.js (straightX, circleX, circleLineX, onArc, spans, bisDir, randomTri). Drawing: `TL.render.board`.
- Load order: config → geometry → render → expedition → nav → supabase → auth → guard → build-data → build.
- Objects (world units = cm): point {p}, seg/ray/line {a,b,foot?}, circle {c,r}, arc {c,r,a0,sw}, mlen {a,b}, mang {a,v,b}. Undo/redo = copies of st.objs.
- A task = { t, do, check: {k, ...}, ok(n), hint: [idea, tool], input? }. Check kinds in build.js CHECK: mid, line (f: med|bis|alt|perp, is: [i], need), pt (c: G|I|H|O), ext, perpTo, circle, arcs, ratio, where. Each has test / diag / ghost.
- Tolerance TOL = 0.15 cm, ANG = 2.5°. Steps are checked in order; never show the answer before hint level 3.
- Missions: hash `#mis-med|#mis-bis|#mis-alt|#mis-perp`, words in `TL.BUILD.missions` (preset, terrain, scale, tasks, why).
  Mission triangles are presets in geometry.js (felt, roads, peak, auls) so `npm run check` covers them. Terrain + tilting felt: `TL.render.board` options `terrain`, `felt`.
  Extra checks: balance (point at G; the felt tilts toward G otherwise), touch (circle with centre inside, |distance to each side line − r| ≤ TOL),
  fair (max − min distance to the vertices ≤ TOL), euler (one straight object within TOL of G, H and O; last Challenge step).
- Progress keys: buildDone {med,bis,alt,perp}, build (all four done → ✓ on the tab), buildBest (challenge). auth.js merge handles them.

## Checks before finishing a change
- `npm run check` passes (geometry).
- Open every page (accounts off, and signed in / signed out with keys); browser console has no errors.
- Drag vertices in each sandbox: numbers update, nothing breaks for obtuse and right triangles.
- Build it: finish all four constructions, all four missions and one challenge (mouse and touch), at 1280 px and 390 px, light and dark.
- Map: unlocking, padlocks and the camel with fresh, partial and full progress; prefers-reduced-motion keeps everything visible.
