/* map.js — city map: three draggable places and the fair meeting point (circumcentre). */
(function () {
  const G = TL.geo, R = TL.render, V = G.V, CFG = window.TL_CONFIG || {};
  const svg = document.getElementById('map'), info = document.getElementById('info');
  const st = { T: [V(4, 8.5), V(15.5, 9.3), V(9.5, 1.9)], names: (CFG.mapPlaces || ['School', 'Home', 'Mall']).slice(0, 3) };
  const WW = 20, WH = 12.4;

  // sample city: blocks, parks, a river, one diagonal avenue
  function bg(W, H, s, ox, oy) {
    const f = n => n.toFixed(1), X = x => ox + x * s, Y = y => oy + y * s;
    let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    let g = `<rect width="${W}" height="${H}" fill="var(--land)"/>`;
    for (let bx = -2.5; bx < WW + 2.5; bx += 2.5) for (let by = -2.2; by < WH + 2.2; by += 2.2) {
      const park = rnd() < .13, w = 2 * s, h = 1.7 * s;
      g += `<rect x="${f(X(bx) + .25 * s)}" y="${f(Y(by) + .25 * s)}" width="${f(w)}" height="${f(h)}" rx="6" fill="var(--${park ? 'park' : 'blk'})"/>`;
      if (park) for (let t = 0; t < 5; t++) g += `<circle cx="${f(X(bx) + .6 * s + rnd() * (w - .7 * s))}" cy="${f(Y(by) + .6 * s + rnd() * (h - .7 * s))}" r="${f(.18 * s + rnd() * 4)}" fill="var(--bis)" opacity=".45"/>`;
    }
    let d = `M-20 ${f(Y(10.9))}`; for (let x = 0; x <= W + 40; x += 30) d += `L${x} ${f(Y(10.9) + Math.sin(x / 90) * .45 * s)}`;
    g += `<path d="${d}" fill="none" stroke="var(--water)" stroke-width="${f(.9 * s)}" stroke-linecap="round"/>`;
    g += `<path d="M${f(X(-1))} ${f(Y(-1))}L${f(X(WW + 1))} ${f(Y(WH + 1))}" stroke="var(--road)" stroke-width="${f(.35 * s)}"/>`;
    // scale bar: 1 square = 100 m
    g += `<path d="M${f(X(.6))} ${f(Y(WH - .5))}h${f(s * 2)}" stroke="var(--ink)" stroke-width="3"/><text x="${f(X(.6))}" y="${f(Y(WH - .5) - 8)}" font-size="13" font-weight="600" fill="var(--ink)">200 m</text>`;
    return g;
  }
  const O = { ww: WW, wh: WH, bgStr: bg };
  function draw(anim) {
    const all = ['line0', 'line1', 'line2', 'mid0', 'mid1', 'mid2', 'radii', 'circle', 'centre'];
    R.scene(svg, st.T, { ...O, pins: st.names, show: anim ? [] : all, anim: anim ? all : [], gap: .2 });
    const C = G.centres(st.T), K = G.kind(st.T), m = Math.round(C.R * 100), min = Math.round(C.R * 100 / 83);
    const el = document.getElementById('dist');
    if (el) { el.textContent = m + ' m'; document.getElementById('walk').textContent = min; document.getElementById('note').innerHTML = note(K); return; }
    info.innerHTML = `<span class="small">The meeting point is</span><div class="big" id="dist">${m} m</div>
      <span style="font-size:15px">from <b>each</b> place in a straight line. About <b id="walk">${min}</b> min of walking at 5 km/h.</span>
      <div id="note">${note(K)}</div>
      <ol class="steps"><li>Join the three places into a triangle.</li><li>Draw the perpendicular bisector of each side.</li><li>Where they cross is the circumcentre: the same distance to all three.</li></ol>
      <div class="names">${st.names.map((n, i) => `<label for="pl${i}"><span>${i + 1}</span><input id="pl${i}" value="${R.esc(n)}" maxlength="18" aria-label="Name of place ${i + 1}"></label>`).join('')}</div>`;
    info.querySelectorAll('input').forEach((inp, i) => inp.oninput = () => { st.names[i] = inp.value || 'Place ' + (i + 1); R.scene(svg, st.T, { ...O, pins: st.names, show: all }); });
  }
  const note = K => K.k === 'obtuse' ? '<div class="warn">The triangle is obtuse, so the meeting point is <b>outside</b> it. Still fair, but far for everyone.</div>' : K.k === 'right' ? '<div class="warn">Right triangle: the meeting point is exactly the middle of the longest side.</div>' : '';
  R.drag(svg, () => st.T, { ...O, pins: true }, () => { draw(false); TL.store.set('map', true); }, 0);
  const ro = new ResizeObserver(() => draw(false)); ro.observe(svg);
  requestAnimationFrame(() => draw(true));
})();
