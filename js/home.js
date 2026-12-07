/* home.js — home page: welcome, "continue where you stopped", lesson cards, and the "More" section
   (comparison table + draggable Euler line). */
(function () {
  const G = TL.geo, R = TL.render, CFG = window.TL_CONFIG || {}, order = ['med', 'bis', 'alt', 'perp'];
  const done = TL.store.get(), lp = done.lp || {};
  const pct = m => Math.round((done[m] ? Math.max(TL.lessonProgress(m), .25) : TL.lessonProgress(m)) * 100);

  /* welcome with the student's name */
  const hi = () => { const n = (TL.auth && TL.auth.name && TL.auth.name()) || CFG.authorName || ''; document.getElementById('hi').textContent = n ? `Hi, ${n.split(' ')[0]}` : 'Hi!'; };
  if (TL.auth) TL.auth.onChange(hi); else hi();

  /* continue where you stopped: the first lesson that is not finished, at its first unfinished part */
  const next = order.find(m => !done[m]);
  const cont = document.getElementById('cont');
  if (next) {
    const p = lp[next] || {}, part = !(p.l >= 1) ? ['learn', 'Step-by-step lesson'] : !p.t ? ['try', 'Try it yourself'] : !p.r ? ['remember', 'Remember'] : ['check', 'Quick check'];
    const started = pct(next) > 0;
    cont.className = 'cont m-' + next;
    cont.href = TL.METHODS[next].page + '#' + part[0];
    cont.innerHTML = `<span class="ck">${started ? 'Continue where you stopped' : 'Start here'}</span><b>${TL.METHODS[next].name}</b><span class="mute">Lesson ${order.indexOf(next) + 1} of 4 · ${part[1]}</span>
      <span class="pl" aria-hidden="true"><i style="width:${pct(next)}%"></i></span><span class="go">${started ? 'Continue' : 'Start'} →</span>`;
  } else {
    const built = order.every(m => (done.buildDone || {})[m]);
    cont.href = built ? 'test.html' : 'build.html';
    cont.innerHTML = `<span class="ck">All four lessons done</span><b>${built ? 'Test yourself' : 'Build it yourself'}</b><span class="mute">${built ? '12 picture questions' : 'Construct each family with ruler, compass and protractor'}</span><span class="go">Open →</span>`;
  }

  /* lesson cards */
  const PIC = { med: ['mid0', 'mid1', 'mid2', 'line0', 'line1', 'line2', 'centre'], bis: ['arc0', 'arc1', 'arc2', 'line0', 'line1', 'line2', 'centre', 'circle'], alt: ['line0', 'line1', 'line2', 'centre'], perp: ['line0', 'line1', 'line2', 'mid0', 'mid1', 'mid2', 'centre', 'circle'] };
  document.getElementById('cards').innerHTML = order.map((m, i) => `<a class="lc m-${m}" href="${TL.METHODS[m].page}">
    <div class="pic">${R.pic(G.SMALL.a, { m, show: PIC[m], label: TL.METHODS[m].name })}</div>
    <div class="body"><span class="small">Lesson ${i + 1}${done[m] ? ' · ✓ done' : ''}</span><h3>${TL.METHODS[m].name}</h3><p>${TL.LESSONS[m].intro}</p>
    <span class="pl" aria-hidden="true"><i style="width:${pct(m)}%"></i></span></div></a>`).join('');

  /* comparison table */
  const CMP = [['med', 'a vertex', 'ends at the midpoint of the opposite side', 'Centroid G', 'always inside', 'balance point; cuts medians 2 : 1'],
    ['bis', 'a vertex', 'splits the angle into two equal angles', 'Incentre I', 'always inside', 'same distance to the 3 sides; incircle'],
    ['alt', 'a vertex', 'meets the opposite side at 90°', 'Orthocentre H', 'inside, on a vertex, or outside', 'the height for area'],
    ['perp', 'the midpoint of a side', 'crosses the side at 90°', 'Circumcentre O', 'inside, on the hypotenuse, or outside', 'same distance to the 3 vertices; circumcircle']];
  const hd = ['Line', 'Starts at', 'Its rule', 'Meeting point', 'Where is the point?', 'Superpower'];
  document.getElementById('cmp').innerHTML = CMP.map(r => `<tr class="m-${r[0]}"><td data-l="${hd[0]}">${TL.METHODS[r[0]].name}</td>${r.slice(1).map((c, i) => `<td data-l="${hd[i + 1]}">${c}</td>`).join('')}</tr>`).join('');

  /* Euler line, draggable (drawn when its <details> opens and the board gets a size) */
  const es = document.getElementById('euler'), ET = { T: G.copy(G.PRESETS.acute) }, EO = { ww: 20, wh: 12.6, drag: true };
  function drawE() {
    R.scene(es, ET.T, { ...EO, show: ['euler'] });
    const C = G.centres(ET.T), hg = G.dist(C.H, C.G), go = G.dist(C.G, C.O);
    document.getElementById('eulerNum').innerHTML = hg < .02 ? 'All centres are one point (equilateral).' : `<i class="v">HG</i> = ${hg.toFixed(2)} cm, <i class="v">GO</i> = ${go.toFixed(2)} cm → <b>HG = 2 · GO</b>`;
  }
  R.drag(es, () => ET.T, EO, drawE, .5);
  new ResizeObserver(drawE).observe(es);
})();
