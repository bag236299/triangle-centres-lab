/* lesson.js — builds a lesson page from TL.LESSONS[method]:
   sub-tabs Learn (step-by-step stage) | Try (sandbox) | Remember (card slider) | Check (quick check).
   The URL hash keeps the open sub-tab (#learn, #try, #remember, #check). Progress of each part is saved in lp[m]. */
(function () {
  const G = TL.geo, R = TL.render, m = document.body.dataset.method, L = TL.LESSONS[m], M = TL.METHODS[m];
  const main = document.getElementById('lesson');
  const order = ['med', 'bis', 'alt', 'perp'], idx = order.indexOf(m);
  const prev = idx > 0 ? TL.METHODS[order[idx - 1]] : null, next = idx < 3 ? TL.METHODS[order[idx + 1]] : null;
  const cm = n => n.toFixed(2), deg = n => n.toFixed(1) + '°';

  main.className = 'lesson m-' + m;
  // the four lesson parts count for progress (lp[m]); the Mission tab is the expedition challenge (missions[m])
  const PARTS = [['learn', 'Learn', 'l'], ['try', 'Try', 't'], ['remember', 'Remember', 'r'], ['check', 'Check', 'c'], ['mission', 'Mission', null]];
  const STOP = TL.STOPS[m], route = TL.route(TL.store.get()), locked = !route.open[idx];
  main.innerHTML = `
  <div class="lhead">
    <div><p class="crumb">Lesson ${idx + 1} of 4</p><h1>${M.name}</h1></div>
    <p class="lead">${L.intro}</p>
    <div class="lstory"><p class="ls-k">Stop ${STOP.n} · ${STOP.title}</p><p>${STOP.story}</p></div>
    ${locked ? `<p class="lockmsg">${TL.orn.lock(16)} This stop is still locked on the route: finish stop ${idx} first. You can look around anyway.</p>` : ''}
  </div>
  <div class="subtabs" role="tablist" aria-label="Parts of the lesson">${PARTS.map(([id, name]) => `<button type="button" role="tab" id="tab-${id}" aria-controls="p-${id}" aria-selected="false" tabindex="-1">${name}<span class="pd" aria-hidden="true"></span></button>`).join('')}</div>
  <section class="stage" id="p-learn" role="tabpanel" aria-labelledby="tab-learn" hidden>
    <div class="fig"><svg id="stage" aria-label="${M.name}: step by step drawing"></svg></div>
    <div class="card">
      <div class="crumb"><span id="count"></span></div>
      <div class="prog" id="prog" role="group" aria-label="Steps">${L.steps.map((s, i) => `<button type="button" data-s="${i}" aria-label="Step ${i + 1}: ${R.esc(s.t)}">${i + 1}</button>`).join('')}</div>
      <h2 id="st"></h2>
      <div class="say" id="say" aria-live="polite"></div>
      <div class="tip" id="tip" hidden></div>
      <div class="ctrl">
        <button class="btn" id="back" type="button">← Back</button>
        <button class="btn" id="again" type="button">↻ Replay</button>
        <button class="btn go" id="fwd" type="button">Next →</button>
      </div>
      <p class="keys">Keyboard: ← and → move between steps.</p>
    </div>
  </section>
  <section class="lpanel" id="p-try" role="tabpanel" aria-labelledby="tab-try" hidden>
    <p class="lead">Drag <i class="v">A</i>, <i class="v">B</i> or <i class="v">C</i>. The lines move, and the numbers prove the rule is still true. One grid square = 1 cm.</p>
    <div class="try">
      <div class="board"><div class="fig"><svg id="sand" aria-label="Triangle you can drag"></svg></div>
        <div class="bar"><button class="btn" data-pre="acute" type="button">Acute</button><button class="btn" data-pre="right" type="button">Right</button><button class="btn" data-pre="obtuse" type="button">Obtuse</button><button class="btn" data-pre="equi" type="button">Equilateral</button></div></div>
      <aside class="proof" id="proof" aria-live="polite"></aside>
    </div>
  </section>
  <section class="lpanel" id="p-remember" role="tabpanel" aria-labelledby="tab-remember" hidden>
    <div class="slider" role="region" aria-roledescription="carousel" aria-label="Remember cards">
      <div class="track" id="track" tabindex="0">${L.sum.map((c, i) => `<div class="slide" role="group" aria-roledescription="card" aria-label="${i + 1} of ${L.sum.length}"><span class="sk">${i + 1} / ${L.sum.length}</span><h3>${c[0]}</h3><p>${c[1]}</p></div>`).join('')}</div>
      <div class="sctrl"><button class="ibtn" type="button" id="sprev" aria-label="Previous card">←</button><div class="dots" id="dots">${L.sum.map((c, i) => `<button type="button" data-d="${i}" aria-label="Card ${i + 1}: ${R.esc(c[0])}"></button>`).join('')}</div><button class="ibtn" type="button" id="snext" aria-label="Next card">→</button></div>
    </div>
  </section>
  <section class="lpanel" id="p-check" role="tabpanel" aria-labelledby="tab-check" hidden>
    <div class="next"><p class="lead" style="margin:0">Three quick questions. Pick an answer to see why.</p><b id="cscore">0 / ${L.check.length}</b></div>
    <div class="qgrid" id="cbox"></div>
  </section>
  <section class="lpanel" id="p-mission" role="tabpanel" aria-labelledby="tab-mission" hidden>
    <div class="mgrid2">
      <div class="mcard orn-c">
        <p class="crumb">Mission · stop ${STOP.n}</p><h2>${STOP.title}</h2>
        <p>${STOP.story}</p>
        <p><b>Your challenge:</b> ${STOP.mission}</p>
        <div class="bar0"><a class="btn go" href="build.html#mis-${m}">Start the mission on the board →</a></div>
      </div>
      <div class="mbadge" id="mbadge"></div>
    </div>
    <div id="mrefl"></div>
  </section>
  <nav class="lnext" aria-label="More lessons">
    ${prev ? `<a class="btn" href="${prev.page}">← ${prev.name}</a>` : '<a class="btn" href="index.html">← Expedition map</a>'}
    <a class="btn" href="build.html#${m}">Build it yourself →</a>
    ${next ? `<a class="btn go" href="${next.page}">Next: ${next.name} →</a>` : '<a class="btn go" href="city-map.html">Next: City map →</a>'}
  </nav>`;

  /* ---------- progress of each part (saved as lp[m] = {l, t, r, c}, each 0..1) ---------- */
  function saveLp(k, v) {
    const d = TL.store.get(), lp = Object.assign({}, d.lp), o = Object.assign({}, lp[m]);
    if ((o[k] || 0) >= v) return;
    o[k] = Math.min(1, v); lp[m] = o; TL.store.set('lp', lp);
    if (TL.refreshNav) TL.refreshNav();
    markParts();
  }
  function markParts() { const d = TL.store.get(), o = (d.lp || {})[m] || {}; PARTS.forEach(([id, , k]) => { document.getElementById('tab-' + id).classList.toggle('done', k ? (o[k] || 0) >= 1 : !!(d.missions || {})[m]); }); }

  /* ---------- mission tab: badge, status, reflection (after the mission) ---------- */
  function missionPanel() {
    const d = TL.store.get(), done = !!(d.missions || {})[m], b = TL.BADGES.find(x => x.id === m), r = (d.refl || {})[m];
    document.getElementById('mbadge').innerHTML = `${TL.orn.medal(m, done, 88)}<b>${b.name}</b><span class="small">${done ? 'Badge earned ✓' : b.how}</span>`;
    const box = document.getElementById('mrefl');
    if (done) { if (!box.dataset.on) { box.dataset.on = 1; TL.reflect.mount(box, m); } }
    else box.innerHTML = `<p class="small">${TL.orn.lock(14)} Finish the mission on the board, then write your reflection here${r ? ' (you already saved one)' : ''}.</p>`;
  }

  /* ---------- sub-tabs (URL hash keeps the open one) ---------- */
  let part = 'learn';
  function show(id, focus) {
    if (!PARTS.some(p => p[0] === id)) id = 'learn';
    part = id;
    PARTS.forEach(([p]) => { const on = p === id, t = document.getElementById('tab-' + p); t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; document.getElementById('p-' + p).hidden = !on; });
    if (focus) document.getElementById('tab-' + id).focus();
    if (location.hash.slice(1) !== id) history.replaceState(null, '', '#' + id);
    if (id === 'remember') slideState();
    if (id === 'mission') missionPanel();
  }
  const tabs = main.querySelector('.subtabs');
  tabs.addEventListener('click', e => { const b = e.target.closest('[role=tab]'); if (b) show(b.id.slice(4)); });
  tabs.addEventListener('keydown', e => {
    const i = PARTS.findIndex(p => p[0] === part), n = PARTS.length;
    const j = e.key === 'ArrowRight' ? (i + 1) % n : e.key === 'ArrowLeft' ? (i + n - 1) % n : e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : -1;
    if (j >= 0) { e.preventDefault(); show(PARTS[j][0], true); }
  });
  window.addEventListener('hashchange', () => show(location.hash.slice(1)));

  /* ---------- remember slider (native scroll-snap) ---------- */
  const track = document.getElementById('track'), slides = [...track.children];
  const smooth = () => matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  const step0 = () => slides.length > 1 ? slides[1].offsetLeft - slides[0].offsetLeft : track.clientWidth;
  const curSlide = () => Math.round(track.scrollLeft / Math.max(1, step0()));
  function slideState() {
    if (!track.clientWidth) return;
    const i = curSlide(), vis = Math.max(1, Math.round(track.clientWidth / step0())), end = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
    document.querySelectorAll('#dots button').forEach((b, k) => b.setAttribute('aria-current', k >= i && k < i + vis ? 'true' : 'false'));
    document.getElementById('sprev').disabled = i <= 0; document.getElementById('snext').disabled = end;
    saveLp('r', end ? 1 : (i + vis) / slides.length);
  }
  const goSlide = i => track.scrollTo({ left: Math.max(0, Math.min(slides.length - 1, i)) * step0(), behavior: smooth() });
  document.getElementById('sprev').onclick = () => goSlide(curSlide() - 1);
  document.getElementById('snext').onclick = () => goSlide(curSlide() + 1);
  document.getElementById('dots').onclick = e => { const b = e.target.closest('[data-d]'); if (b) goSlide(+b.dataset.d); };
  track.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); e.stopPropagation(); goSlide(curSlide() + (e.key === 'ArrowRight' ? 1 : -1)); } });
  let st0 = 0; track.addEventListener('scroll', () => { clearTimeout(st0); st0 = setTimeout(slideState, 80); });
  new ResizeObserver(slideState).observe(track);
  show(location.hash.slice(1));
  markParts();

  /* ---------- stage ---------- */
  const svg = document.getElementById('stage');
  let step = 0, seen = new Set([0]), stopFold = null, T = G.copy(G.PRESETS.acute);
  // zoom the stage so the triangle (and an outside H or O) fills it
  function fit(T2) {
    const C = G.centres(T2), pts = [...T2];
    if (m === 'alt') pts.push(C.H); if (m === 'perp') pts.push(C.O);
    const xs = pts.map(p => p.x), ys = pts.map(p => p.y), pad = 1.7, x0 = Math.min(...xs) - pad, y0 = Math.min(...ys) - pad;
    return { x0, y0, ww: Math.max(...xs) + pad - x0, wh: Math.max(...ys) + pad - y0 };
  }
  function lastPreset() { for (let i = step; i >= 0; i--) if (L.steps[i].T) return L.steps[i].T; return null; }
  function draw(animate) {
    const s = L.steps[step];
    T = G.copy(G.PRESETS[lastPreset() || 'acute']);
    if (stopFold) { stopFold(); stopFold = null; }
    const F = fit(T);
    if (s.fold && animate) {
      const sp = R.foldSpec(T, s.fold.kind, s.fold.i); sp.col = m;
      stopFold = R.fold(svg, T, F, sp, () => { stopFold = null; R.scene(svg, T, { ...F, m, show: [], anim: s.after || [], crease: sp.crease }); });
    } else if (s.fold) {
      const sp = R.foldSpec(T, s.fold.kind, s.fold.i);
      R.scene(svg, T, { ...F, m, show: s.after || [], crease: sp.crease });
    } else R.scene(svg, T, { ...F, m, show: s.show || [], anim: animate ? (s.anim || []) : [], highlightSide: s.side, ...(animate ? {} : { show: [...(s.show || []), ...(s.anim || [])] }) });
    const c = Object.assign(G.centres(T), { T });
    document.getElementById('st').textContent = s.t;
    document.getElementById('say').innerHTML = typeof s.x === 'function' ? s.x(c) : s.x;
    const tip = document.getElementById('tip'); tip.hidden = !s.tip; tip.innerHTML = s.tip || '';
    document.getElementById('count').textContent = `Step ${step + 1} of ${L.steps.length}`;
    document.querySelectorAll('#prog button').forEach((b, i) => { b.classList.toggle('on', i === step); b.classList.toggle('seen', seen.has(i) && i !== step); b.setAttribute('aria-current', i === step ? 'step' : 'false'); });
    document.getElementById('back').disabled = step === 0;
    document.getElementById('fwd').textContent = step === L.steps.length - 1 ? 'Try it yourself →' : 'Next →';
    saveLp('l', (Math.max(...seen) + 1) / L.steps.length);
    if (step === L.steps.length - 1) { TL.store.set(m, true); if (TL.refreshNav) TL.refreshNav(); }
  }
  function go(i) { if (i >= L.steps.length) { show('try', true); return; } step = Math.max(0, i); seen.add(step); draw(true); }
  document.getElementById('fwd').onclick = () => go(step + 1);
  document.getElementById('back').onclick = () => go(step - 1);
  document.getElementById('again').onclick = () => draw(true);
  document.getElementById('prog').onclick = e => { const b = e.target.closest('[data-s]'); if (b) go(+b.dataset.s); };
  document.addEventListener('keydown', e => {
    if (part !== 'learn' || (e.target.closest && e.target.closest('input,textarea,[role=tab],.track'))) return;
    if (e.key === 'ArrowRight') { go(step + 1); e.preventDefault(); }
    if (e.key === 'ArrowLeft' && step > 0) { go(step - 1); e.preventDefault(); }
  });
  const roStage = new ResizeObserver(() => { if (!stopFold) draw(false); }); roStage.observe(svg);
  requestAnimationFrame(() => draw(true));

  /* ---------- sandbox ---------- */
  const sand = document.getElementById('sand'), box = { T: G.copy(G.PRESETS.acute) };
  const all = ['line0', 'line1', 'line2', 'mid0', 'mid1', 'mid2', 'arc0', 'arc1', 'arc2', 'centre', 'hext', 'circle', 'radii'].filter(l => !(m === 'bis' && l === 'radii'));
  const SO = { m, ww: 20, wh: 12.6, drag: true };
  function drawSand(anim) { R.scene(sand, box.T, anim ? { ...SO, show: [], anim: ['line0', 'line1', 'line2', 'mid0', 'mid1', 'mid2', 'arc0', 'arc1', 'arc2', 'hext', 'centre', 'circle'], gap: .12 } : { ...SO, show: all }); proof(); }
  function proof() {
    const T2 = box.T, C = G.centres(T2), K = G.kind(T2), rows = [];
    const row = (a, b) => rows.push(`<div class="row"><span>${a}</span><b>${b}</b></div>`);
    for (let i = 0; i < 3; i++) {
      const j = (i + 1) % 3, k = (i + 2) % 3, A = T2[i], B = T2[j], Cc = T2[k], N = TL.N, F = TL.FT;
      if (m === 'med') { const Mi = G.mid(B, Cc); row(`${N[j]}${F[i]} = ${F[i]}${N[k]} and ${N[i]}G : G${F[i]}`, `${cm(G.dist(B, Mi))} = ${cm(G.dist(Mi, Cc))} cm · ${cm(G.dist(A, C.G))} : ${cm(G.dist(C.G, Mi))} = <span class="ok">2 : 1</span>`); }
      if (m === 'bis') row(`∠${N[j]}${N[i]}I = ∠I${N[i]}${N[k]}`, `${deg(G.angle3(B, A, C.I))} = ${deg(G.angle3(C.I, A, Cc))}`);
      if (m === 'alt') { const { F: Fo } = G.foot(A, B, Cc); row(`Altitude ${N[i]}${F[i]} ⟂ ${N[j]}${N[k]}`, `h = ${cm(G.dist(A, Fo))} cm · ½ · ${cm(G.dist(B, Cc))} · ${cm(G.dist(A, Fo))} = ${cm(G.dist(B, Cc) * G.dist(A, Fo) / 2)} cm²`); }
      if (m === 'perp') row(`O${N[i]}`, `${cm(G.dist(C.O, A))} cm`);
    }
    if (m === 'bis') row('Distance from I to each side', `<span class="ok">${cm(C.r)} cm</span> to all three`);
    if (m === 'alt') row('Same area from every side', `<span class="ok">${cm(C.area)} cm²</span>`);
    if (m === 'perp') row('All three equal R', '<span class="ok">OA = OB = OC</span>');
    const pc = { med: C.G, bis: C.I, alt: C.H, perp: C.O }[m];
    let pos = `<b>${M.pt}</b> is ${G.pointIn(pc, T2) ? 'inside' : 'outside'} the triangle`;
    if (K.k === 'right' && m === 'alt') pos = '<b>H</b> is on the right-angle vertex';
    if (K.k === 'right' && m === 'perp') pos = '<b>O</b> is the middle of the hypotenuse';
    if (K.k === 'equilateral') pos += '. Equilateral: all four centres are the same point';
    document.getElementById('proof').innerHTML = `<h3>${M.centre} <i class="v">${M.pt}</i></h3>
      <div class="kind"><b>${K.k[0].toUpperCase() + K.k.slice(1)} triangle</b> · ∠A ${deg(K.A[0])} · ∠B ${deg(K.A[1])} · ∠C ${deg(K.A[2])}<br>${pos}</div>
      <div class="rows">${rows.join('')}</div>`;
  }
  R.drag(sand, () => box.T, SO, () => { drawSand(false); saveLp('t', 1); }, .5);
  document.querySelectorAll('[data-pre]').forEach(b => b.onclick = () => { box.T = G.copy(G.PRESETS[b.dataset.pre]); drawSand(true); saveLp('t', 1); });
  const roSand = new ResizeObserver(() => drawSand(false)); roSand.observe(sand);

  /* ---------- quick check ---------- */
  const qs = L.check.map(q => ({ ...q, pic: R.pic(q.pic.T, { m, show: q.pic.show, label: q.q }) }));
  TL.quiz.mount(document.getElementById('cbox'), qs, (s, n, t) => { document.getElementById('cscore').textContent = `${s} / ${t}`; saveLp('c', n / t); });
})();
