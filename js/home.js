/* home.js — the expedition map (home page after sign-in):
   an illustrated steppe map with the route, the stop cards, the journal card,
   and the "More" section (comparison table + draggable Euler line). Words for the stops: TL.STOPS (expedition.js). */
(function () {
  const G = TL.geo, R = TL.render, O = TL.orn, CFG = window.TL_CONFIG || {}, esc = R.esc, order = TL.STOP_ORDER;
  const TRAIL = 'tl-trail';                                    // the stop the camel stood at last time (this browser only)
  const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const S = [[140, 400], [320, 210], [560, 390], [740, 170], [890, 400]];   // stop positions on the map
  const LEGS = ['M140 400C190 300 240 225 320 210', 'M320 210C420 190 470 320 560 390', 'M560 390C640 450 650 220 740 170', 'M740 170C830 120 900 300 890 400'];
  const pct = (d, m) => Math.round((d[m] ? Math.max(TL.lessonProgress(m), .25) : TL.lessonProgress(m)) * 100);

  /* ---------- the map picture (drawn once; stops and camel drawn by drawRoute) ---------- */
  let seed = 11; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const f = n => n.toFixed(1);
  const yurt = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-14 0V-8Q-14 -15 0 -19Q14 -15 14 -8V0Z" fill="var(--card)" stroke="var(--camel-d)" stroke-width="1.6"/><path d="M-14 -8H14" stroke="var(--felt)" stroke-width="2.4"/><path d="M-3 0V-6H3V0" fill="var(--felt)"/><circle cy="-19" r="2.2" fill="var(--sun)"/></g>`;
  const hut = (x, y) => `<g transform="translate(${x} ${y})"><path d="M-11 0V-7Q-11 -13 0 -15Q11 -13 11 -7V0Z" fill="var(--card)" stroke="var(--camel-d)" stroke-width="1.4"/><path d="M-11 -6H11" stroke="var(--perp)" stroke-width="2"/></g>`;
  function art() {
    let g = `<rect width="1000" height="600" rx="14" fill="var(--land)"/>`;
    // soft hills of the steppe
    [[230, 520, 260, 70], [520, 120, 300, 80], [860, 560, 220, 60], [90, 120, 160, 70], [700, 330, 160, 50]].forEach(([x, y, rx, ry]) => { g += `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="var(--steppe2)"/>`; });
    // night sky: stars only show in dark mode (fill is transparent in light mode)
    for (let k = 0; k < 70; k++) g += `<circle class="star" cx="${f(rnd() * 1000)}" cy="${f(rnd() * 600)}" r="${f(.6 + rnd() * 1.3)}"/>`;
    // lake and river
    g += '<path d="M150 95C200 70 285 82 300 125C312 160 270 190 215 186C160 182 120 160 118 132C117 115 130 103 150 95Z" fill="var(--water)"/>';
    g += '<path d="M120 132C150 120 190 130 215 150" fill="none" stroke="var(--card)" stroke-width="1.5" opacity=".6"/>';
    g += '<path d="M282 170C330 240 300 300 400 322C500 344 470 470 545 600" fill="none" stroke="var(--water)" stroke-width="10" stroke-linecap="round"/>';
    // grass tufts
    for (let k = 0; k < 90; k++) { const x = 20 + rnd() * 960, y = 30 + rnd() * 550; g += `<path d="M${f(x)} ${f(y)}l3-7M${f(x + 4)} ${f(y)}v-9M${f(x + 8)} ${f(y)}l-3-7" stroke="var(--grass)" stroke-width="1.5" stroke-linecap="round" opacity=".7"/>`; }
    // mountains in the south (stop 3), with snow caps and a plumb line
    [[455, 600, 545, 470, 640, 600], [560, 600, 640, 440, 735, 600], [650, 600, 720, 495, 800, 600], [400, 600, 470, 520, 540, 600]].forEach(([x1, y1, px, py, x2, y2]) => {
      g += `<path d="M${x1} ${y1}L${px} ${py}L${x2} ${y2}Z" fill="var(--rock)"/><path d="M${px} ${py}L${x2} ${y2}H${(px + x2) / 2}Z" fill="var(--rock2)"/>`;
      g += `<path d="M${px} ${py}L${f(px - (px - x1) * .22)} ${f(py + (y1 - py) * .22)}L${f(px - 4)} ${f(py + (y1 - py) * .17)}L${px + 3} ${f(py + (y1 - py) * .24)}L${f(px + (x2 - px) * .2)} ${f(py + (y2 - py) * .2)}Z" fill="var(--snow)"/>`;
    });
    g += '<path d="M640 440V600" stroke="var(--alt)" stroke-width="2" stroke-dasharray="6 5"/><path d="M640 586h12v14" fill="none" stroke="var(--alt)" stroke-width="2"/>';
    // stop 1: yurt camp; stop 2: three roads; stop 4: three auls and a well; stop 5: camp fire
    g += yurt(62, 330, 1.5) + yurt(110, 300, 1.2) + yurt(238, 520, 1.3);
    [[250, 150, 420, 175], [410, 140, 300, 300], [235, 255, 430, 230]].forEach(([x1, y1, x2, y2]) => { g += `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="var(--road)" stroke-width="9" stroke-linecap="round"/><path d="M${x1} ${y1}L${x2} ${y2}" stroke="var(--ochre)" stroke-width="1.4" stroke-dasharray="6 7"/>`; });
    g += hut(675, 100) + hut(830, 118) + hut(755, 262);
    g += '<circle cx="752" cy="165" r="6" fill="var(--water)" stroke="var(--camel-d)" stroke-width="1.5"/>';
    g += '<g transform="translate(950 525) scale(1.4)"><path d="M-18 6L18 -2M-18 -2L18 6" stroke="var(--camel-d)" stroke-width="4" stroke-linecap="round"/><path d="M0 2C-10 -4 -8 -16 -2 -26C0 -18 6 -16 8 -10C10 -4 8 0 0 2Z" fill="var(--felt)"/><path d="M0 1C-4 -3 -3 -9 0 -14C2 -9 4 -6 3 -2Z" fill="var(--sun)"/></g>';
    // compass rose with a small ornament (original)
    g += `<g transform="translate(935 70)" fill="none" stroke="var(--camel-d)" stroke-width="1.4"><circle r="26"/><path d="M0 -22L5 0L0 22L-5 0Z" fill="var(--card)"/><path d="M0 -22L5 0H-5Z" fill="var(--felt)" stroke="none"/><path d="${O.horns(0, -30, .5)}" stroke="var(--orn)"/></g><text x="935" y="118" text-anchor="middle" font-size="14" font-weight="800" fill="var(--camel-d)">N</text>`;
    return g;
  }

  /* ---------- route, stops and the camel ---------- */
  function drawRoute(d) {
    const r = TL.route(d);
    let g = '<g class="legs">';
    LEGS.forEach((p, i) => { g += `<path id="leg${i}" d="${p}" fill="none" stroke="var(--ink)" stroke-width="4" stroke-dasharray="1 11" stroke-linecap="round" opacity=".5"/>`; if (r.done[i]) g += `<path d="${p}" fill="none" stroke="var(--sun)" stroke-width="5" stroke-dasharray="12 8" stroke-linecap="round"/>`; });
    g += '</g>';
    S.forEach(([x, y], i) => {
      const m = order[i], camp = i === 4, open = camp ? r.camp : r.open[i], done = camp ? d.testBest != null : r.done[i], here = i === r.cur;
      const col = camp ? 'var(--felt)' : `var(--${m})`, title = camp ? TL.CAMP.title : TL.STOPS[m].title;
      g += `<g class="stop${open ? '' : ' locked'}${here ? ' here' : ''}">`;
      if (here) g += `<circle class="pulse" cx="${x}" cy="${y}" r="34" fill="none" stroke="${col}" stroke-width="3"/>`;
      g += `<circle cx="${x}" cy="${y}" r="28" fill="${open ? 'var(--card)' : 'var(--panel)'}" stroke="${open ? col : 'var(--mute)'}" stroke-width="4"${open ? '' : ' stroke-dasharray="6 5"'}/>`;
      if (!open) g += `<g transform="translate(${x - 12} ${y - 12})" color="var(--mute)">${O.lock(24).replace('<svg ', '<svg x="0" y="0" ')}</g>`;
      else if (camp) g += `<path transform="translate(${x} ${y + 12})" d="M0 0C-10 -6 -8 -18 -2 -28C0 -20 6 -18 8 -12C10 -6 8 -2 0 0Z" fill="var(--felt)"/>`;
      else g += `<text x="${x}" y="${y + 9}" text-anchor="middle" font-size="26" font-weight="700" font-family="Unbounded,sans-serif" fill="${col}" style="stroke:none">${i + 1}</text>`;
      if (done) g += `<circle cx="${x + 21}" cy="${y - 21}" r="11" fill="var(--good)" stroke="var(--card)" stroke-width="2.5"/><path d="M${x + 16} ${y - 21}l3.5 3.5 6-7" fill="none" stroke="var(--card)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`;
      g += `<text class="lbl" x="${x}" y="${y + 52}" text-anchor="middle" font-size="17" font-weight="800" fill="var(--ink)">${esc(title)}</text></g>`;
    });
    g += `<g id="trav">${O.camel()}</g>`;
    return { g, r };
  }

  const svg = document.getElementById('xmap'), title = svg.querySelector('title').outerHTML, base = art();
  function placeCamel(x, y, bob = 0) { const t = document.getElementById('trav'); if (t) t.setAttribute('transform', `translate(${f(x - 28)} ${f(y - 72)}) scale(1.4) rotate(${f(bob)} 20 28)`); }
  function walk(from, to) {
    // walk leg by leg from stop `from` to stop `to`; 1.5 s per leg; reduced motion: jump
    if (reduce() || to <= from) { placeCamel(...S[to]); return; }
    let leg = from, t0 = performance.now();
    const step = now => {
      const path = document.getElementById('leg' + leg); if (!path) return;
      const k = Math.min(1, (now - t0) / 1500), L = path.getTotalLength(), p = path.getPointAtLength(L * k);
      placeCamel(p.x, p.y, Math.sin(now / 90) * 4);
      if (k < 1) return requestAnimationFrame(step);
      leg++; t0 = now;
      if (leg < to) requestAnimationFrame(step); else placeCamel(...S[to]);
    };
    requestAnimationFrame(step);
  }

  /* ---------- stop cards and journal ---------- */
  function cards(d, r) {
    const ok = O.lock(15);
    const li = order.map((m, i) => {
      const st = TL.STOPS[m], M = TL.METHODS[m], open = r.open[i], done = r.done[i], mis = r.missions[m];
      const state = done ? `<span class="sst good">✓ Lesson done${mis ? ' · mission ✓' : ' · mission waiting'}</span>` : open ? `<span class="sst">${pct(d, m) ? pct(d, m) + '% of the lesson' : 'Ready to start'}</span>` : `<span class="sst">${ok} Finish stop ${i} to unlock</span>`;
      return `<li class="stop-card m-${m}${open ? '' : ' locked'}${i === r.cur ? ' here' : ''}">
        <span class="sc-n" aria-hidden="true">${open ? i + 1 : ok}</span>
        <div class="sc-b"><p class="sc-k">Stop ${i + 1} · ${M.name} → ${st.centre}</p><h3>${st.title}</h3><p>${st.problem}</p>${state}
          ${open ? `<span class="pl" aria-hidden="true"><i style="width:${pct(d, m)}%"></i></span>` : ''}</div>
        ${open ? `<a class="btn${i === r.cur ? ' go' : ''}" href="${M.page}"><span class="sr">Stop ${i + 1}: </span>${done ? 'Revisit' : pct(d, m) ? 'Continue' : 'Start'} →</a>` : `<span class="btn" aria-disabled="true">Locked</span>`}
      </li>`;
    }).join('');
    const camp = `<li class="stop-card camp${r.camp ? '' : ' locked'}${r.cur === 4 ? ' here' : ''}">
        <span class="sc-n" aria-hidden="true">${r.camp ? '<svg width="20" height="22" viewBox="0 0 20 22" aria-hidden="true"><path d="M10 21C0 15 2 7 8 1C10 7 16 8 18 13C19 18 15 21 10 21Z" fill="currentColor"/></svg>' : ok}</span>
        <div class="sc-b"><p class="sc-k">Final Camp · the test</p><h3>${TL.CAMP.title}</h3><p>${TL.CAMP.story}</p>${r.camp ? `<span class="sst${d.testBest != null ? ' good' : ''}">${d.testBest != null ? '✓ Best score ' + d.testBest + ' / 12' : 'The camp is open'}</span>` : `<span class="sst">${ok} Finish all four stops to light the fire</span>`}</div>
        ${r.camp ? `<a class="btn${r.cur === 4 ? ' go' : ''}" href="test.html">Sit by the fire →</a>` : '<span class="btn" aria-disabled="true">Locked</span>'}
      </li>`;
    document.getElementById('route').innerHTML = li + camp;
  }
  function journal(d, r) {
    const name = (TL.auth && TL.auth.name && TL.auth.name()) || CFG.authorName || '';
    const md = (TL.auth && TL.auth.user && TL.auth.user.user_metadata) || {};
    const nextHref = r.cur < 4 ? TL.METHODS[order[r.cur]].page : 'test.html';
    document.getElementById('journal').innerHTML = `<p class="crumb">Expedition journal</p>
      <h2 class="jname">${esc(name || 'Traveller')}</h2>${md.class ? `<p class="small">Class ${esc(md.class)}</p>` : ''}
      <div class="jstats"><div><b>${r.nDone} / 4</b><span>stops done</span></div><div><b>${r.nBadges} / 6</b><span>badges</span></div><div><b>${d.testBest != null ? d.testBest + ' / 12' : '–'}</b><span>Final Camp</span></div></div>
      <h3 class="bh">Badges</h3>
      <ul class="badges">${r.badges.map(b => `<li title="${esc(b.name)}: ${esc(b.how)}">${O.medal(b.id, b.earned, 50)}<span>${esc(b.name)}</span><span class="sr">${b.earned ? 'earned' : 'not yet: ' + esc(b.how)}</span></li>`).join('')}</ul>
      <div class="cta"><a class="btn go" href="${nextHref}">${r.cur < 4 ? 'Go to stop ' + (r.cur + 1) : 'Final Camp'} →</a></div>`;
  }

  function render() {
    const d = TL.store.get(), { g, r } = drawRoute(d);
    svg.innerHTML = title + base + g;
    cards(d, r); journal(d, r);
    let last = -1; try { last = +localStorage.getItem(TRAIL); if (localStorage.getItem(TRAIL) === null) last = -1; } catch (e) {}
    if (last >= 0 && last < r.cur) { placeCamel(...S[last]); walk(last, r.cur); } else placeCamel(...S[r.cur]);
    try { localStorage.setItem(TRAIL, r.cur); } catch (e) {}
    const n = (TL.auth && TL.auth.name && TL.auth.name()) || CFG.authorName || '';
    document.getElementById('hi').textContent = n ? `Welcome, ${n.split(' ')[0]}` : 'Welcome, traveller';
  }
  render();
  // the account loads saved progress a moment later: draw again when it arrives
  if (TL.auth && TL.auth.ready) { let first = true; TL.auth.onChange(() => { if (first) { first = false; return; } render(); }); }
  document.getElementById('ornmid').outerHTML = O.rule();

  /* ---------- comparison table ---------- */
  const CMP = [['med', 'a vertex', 'ends at the midpoint of the opposite side', 'Centroid G', 'always inside', 'balance point; cuts medians 2 : 1'],
    ['bis', 'a vertex', 'splits the angle into two equal angles', 'Incentre I', 'always inside', 'same distance to the 3 sides; incircle'],
    ['alt', 'a vertex', 'meets the opposite side at 90°', 'Orthocentre H', 'inside, on a vertex, or outside', 'the height for area'],
    ['perp', 'the midpoint of a side', 'crosses the side at 90°', 'Circumcentre O', 'inside, on the hypotenuse, or outside', 'same distance to the 3 vertices; circumcircle']];
  const hd = ['Line', 'Starts at', 'Its rule', 'Meeting point', 'Where is the point?', 'Superpower'];
  document.getElementById('cmp').innerHTML = CMP.map(r => `<tr class="m-${r[0]}"><td data-l="${hd[0]}">${TL.METHODS[r[0]].name}</td>${r.slice(1).map((c, i) => `<td data-l="${hd[i + 1]}">${c}</td>`).join('')}</tr>`).join('');

  /* ---------- Euler line, draggable (drawn when its <details> opens and the board gets a size) ---------- */
  const es = document.getElementById('euler'), ET = { T: G.copy(G.PRESETS.acute) }, EO = { ww: 20, wh: 12.6, drag: true };
  function drawE() {
    R.scene(es, ET.T, { ...EO, show: ['euler'] });
    const C = G.centres(ET.T), hg = G.dist(C.H, C.G), go = G.dist(C.G, C.O);
    document.getElementById('eulerNum').innerHTML = hg < .02 ? 'All centres are one point (equilateral).' : `<i class="v">HG</i> = ${hg.toFixed(2)} cm, <i class="v">GO</i> = ${go.toFixed(2)} cm → <b>HG = 2 · GO</b>`;
  }
  R.drag(es, () => ET.T, EO, drawE, .5);
  new ResizeObserver(drawE).observe(es);
})();
