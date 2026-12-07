/* lesson.js — builds a lesson page from TL.LESSONS[method]:
   1) step-by-step stage, 2) sandbox you can drag, 3) remember cards, 4) quick check. */
(function () {
  const G = TL.geo, R = TL.render, m = document.body.dataset.method, L = TL.LESSONS[m], M = TL.METHODS[m];
  const main = document.getElementById('lesson');
  const order = ['med', 'bis', 'alt', 'perp'], idx = order.indexOf(m);
  const prev = idx > 0 ? TL.METHODS[order[idx - 1]] : null, next = idx < 3 ? TL.METHODS[order[idx + 1]] : null;
  const cm = n => n.toFixed(2), deg = n => n.toFixed(1) + '°';

  main.className = 'm-' + m;
  main.innerHTML = `
  <section class="stage">
    <div class="fig"><svg id="stage" aria-label="${M.name}: step by step drawing"></svg></div>
    <div class="card">
      <div class="crumb"><span>Lesson ${idx + 1} of 4</span><span id="count"></span></div>
      <h1>${M.name}</h1>
      <p class="mute" style="margin:0">${L.intro}</p>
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
  <section class="band" id="try"><div class="wrap">
    <h2>Try it yourself</h2>
    <p class="mute">Drag <i class="v">A</i>, <i class="v">B</i> or <i class="v">C</i>. The lines move, and the numbers prove the rule is still true. One grid square = 1 cm.</p>
    <div class="try">
      <div class="board"><div class="fig"><svg id="sand" aria-label="Triangle you can drag"></svg></div>
        <div class="bar"><button class="btn" data-pre="acute" type="button">Acute</button><button class="btn" data-pre="right" type="button">Right</button><button class="btn" data-pre="obtuse" type="button">Obtuse</button><button class="btn" data-pre="equi" type="button">Equilateral</button></div></div>
      <aside class="proof" id="proof" aria-live="polite"></aside>
    </div></div></section>
  <section class="band tint" id="remember"><div class="wrap"><h2>Remember</h2><div class="sum">${L.sum.map(c => `<div><h3>${c[0]}</h3><p>${c[1]}</p></div>`).join('')}</div></div></section>
  <section class="band" id="check"><div class="wrap">
    <div class="next"><h2>Quick check</h2><b id="cscore">0 / ${L.check.length}</b></div>
    <div class="qgrid" id="cbox"></div>
  </div></section>
  <section class="band" style="padding-top:0"><div class="wrap next">
    ${prev ? `<a class="btn" href="${prev.page}">← ${prev.name}</a>` : '<a class="btn" href="index.html">← Start</a>'}
    <a class="btn" href="build.html#${m}">Build it yourself →</a>
    ${next ? `<a class="btn go" href="${next.page}">Next: ${next.name} →</a>` : '<a class="btn go" href="city-map.html">Next: City map →</a>'}
  </div></section>`;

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
    document.getElementById('fwd').textContent = step === L.steps.length - 1 ? 'Try it yourself ↓' : 'Next →';
    if (step === L.steps.length - 1) { TL.store.set(m, true); }
  }
  function go(i) { if (i >= L.steps.length) { document.getElementById('try').scrollIntoView(); return; } step = Math.max(0, i); seen.add(step); draw(true); }
  document.getElementById('fwd').onclick = () => go(step + 1);
  document.getElementById('back').onclick = () => go(step - 1);
  document.getElementById('again').onclick = () => draw(true);
  document.getElementById('prog').onclick = e => { const b = e.target.closest('[data-s]'); if (b) go(+b.dataset.s); };
  document.addEventListener('keydown', e => {
    if (e.target.closest('input,textarea')) return;
    const r = svg.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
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
  R.drag(sand, () => box.T, SO, () => drawSand(false), .5);
  document.querySelectorAll('[data-pre]').forEach(b => b.onclick = () => { box.T = G.copy(G.PRESETS[b.dataset.pre]); drawSand(true); });
  const roSand = new ResizeObserver(() => drawSand(false)); roSand.observe(sand);

  /* ---------- quick check ---------- */
  const qs = L.check.map(q => ({ ...q, pic: R.pic(q.pic.T, { m, show: q.pic.show, label: q.q }) }));
  TL.quiz.mount(document.getElementById('cbox'), qs, (s, n, t) => { document.getElementById('cscore').textContent = `${s} / ${t}`; });
})();
