/* home.js — start page: looping demo, route, lesson cards, comparison, Euler line. */
(function () {
  const G = TL.geo, R = TL.render, done = TL.store.get(), order = ['med', 'bis', 'alt', 'perp'];

  /* looping demo */
  const svg = document.getElementById('demo'), chips = document.getElementById('chips');
  chips.innerHTML = order.map(m => `<button class="chip m-${m}" type="button" data-m="${m}">${TL.METHODS[m].name}</button>`).join('');
  const T = G.copy(G.PRESETS.acute); let cur = 0, timer = 0;
  const layers = { med: ['mid0', 'line0', 'mid1', 'line1', 'mid2', 'line2', 'centre'], bis: ['arc0', 'line0', 'arc1', 'line1', 'arc2', 'line2', 'centre', 'circle'], alt: ['line0', 'line1', 'line2', 'centre'], perp: ['mid0', 'line0', 'mid1', 'line1', 'mid2', 'line2', 'centre', 'circle'] };
  function play(i, auto) {
    cur = i; const m = order[i];
    R.scene(svg, T, { m, show: [], anim: layers[m], gap: .32 });
    chips.querySelectorAll('.chip').forEach((c, j) => c.setAttribute('aria-pressed', j === i));
    document.getElementById('demoCap').innerHTML = `<b>${TL.METHODS[m].centre} <i class="v">${TL.METHODS[m].pt}</i></b> · <a href="${TL.METHODS[m].page}">Open the lesson →</a>`;
    clearTimeout(timer); if (auto !== false) timer = setTimeout(() => play((cur + 1) % 4), 5200);
  }
  chips.onclick = e => { const b = e.target.closest('[data-m]'); if (b) play(order.indexOf(b.dataset.m), false); };
  const roDemo = new ResizeObserver(() => R.scene(svg, T, { m: order[cur], show: layers[order[cur]] })); roDemo.observe(svg);
  requestAnimationFrame(() => play(0));

  /* route + lesson cards */
  const n = order.filter(m => done[m]).length;
  document.getElementById('route').innerHTML = [
    ['Learn', `4 step-by-step lessons · ${n} of 4 done`, 'medians.html', n === 4],
    ['Try', 'Drag the triangle in each lesson and watch the numbers', 'medians.html#try', n === 4],
    ['Use it', 'Find a fair meeting point on a city map', 'city-map.html', !!done.map],
    ['Test', done.testBest != null ? `Best score: ${done.testBest} / 12` : '12 picture questions', 'test.html', done.testBest != null]
  ].map((r, i) => `<a class="rt" href="${r[2]}"><span class="num">${r[3] ? '✓' : i + 1}</span><b>${r[0]}</b><span>${r[1]}</span></a>`).join('');
  const PIC = { med: ['mid0', 'mid1', 'mid2', 'line0', 'line1', 'line2', 'centre'], bis: ['arc0', 'arc1', 'arc2', 'line0', 'line1', 'line2', 'centre', 'circle'], alt: ['line0', 'line1', 'line2', 'centre'], perp: ['line0', 'line1', 'line2', 'mid0', 'mid1', 'mid2', 'centre', 'circle'] };
  document.getElementById('cards').innerHTML = order.map((m, i) => `<a class="lc m-${m}" href="${TL.METHODS[m].page}">
    <div class="pic">${R.pic(G.SMALL.a, { m, show: PIC[m], label: TL.METHODS[m].name })}</div>
    <div class="body"><span class="small">Lesson ${i + 1}${done[m] ? ' · ✓ done' : ''}</span><h3>${TL.METHODS[m].name}</h3><p>${TL.LESSONS[m].intro}</p><span class="meet">${TL.METHODS[m].centre} ${TL.METHODS[m].pt}</span></div></a>`).join('');

  /* comparison table */
  const CMP = [['med', 'a vertex', 'ends at the midpoint of the opposite side', 'Centroid G', 'always inside', 'balance point; cuts medians 2 : 1'],
    ['bis', 'a vertex', 'splits the angle into two equal angles', 'Incentre I', 'always inside', 'same distance to the 3 sides; incircle'],
    ['alt', 'a vertex', 'meets the opposite side at 90°', 'Orthocentre H', 'inside, on a vertex, or outside', 'the height for area'],
    ['perp', 'the midpoint of a side', 'crosses the side at 90°', 'Circumcentre O', 'inside, on the hypotenuse, or outside', 'same distance to the 3 vertices; circumcircle']];
  const hd = ['Line', 'Starts at', 'Its rule', 'Meeting point', 'Where is the point?', 'Superpower'];
  document.getElementById('cmp').innerHTML = CMP.map(r => `<tr class="m-${r[0]}"><td data-l="${hd[0]}">${TL.METHODS[r[0]].name}</td>${r.slice(1).map((c, i) => `<td data-l="${hd[i + 1]}">${c}</td>`).join('')}</tr>`).join('');

  /* Euler line, draggable */
  const es = document.getElementById('euler'), ET = { T: G.copy(G.PRESETS.acute) }, EO = { ww: 20, wh: 12.6, drag: true };
  function drawE() {
    R.scene(es, ET.T, { ...EO, show: ['euler'] });
    const C = G.centres(ET.T), hg = G.dist(C.H, C.G), go = G.dist(C.G, C.O);
    document.getElementById('eulerNum').innerHTML = hg < .02 ? 'All centres are one point (equilateral).' : `<i class="v">HG</i> = ${hg.toFixed(2)} cm, <i class="v">GO</i> = ${go.toFixed(2)} cm → <b>HG = 2 · GO</b>`;
  }
  R.drag(es, () => ET.T, EO, drawE, .5);
  const roE = new ResizeObserver(drawE); roE.observe(es);
})();
