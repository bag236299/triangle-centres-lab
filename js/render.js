/* render.js — draws triangles and their special lines as SVG.
   Every drawn thing belongs to a "layer" (line0, mid1, centre, circle...).
   o.show = layers drawn still, o.anim = layers drawn with animation, in that order. */
(function () {
  const G = TL.geo, { V, sub, add, mul, dot, dist, mid, unit, nrm } = G;
  const f = n => n.toFixed(1);
  const LBL = { med: 'G', bis: 'I', alt: 'H', perp: 'O' };

  function gridStr(W, H, s, ox, oy) {
    let g = '';
    for (let k = Math.floor(-ox / s); ox + k * s <= W; k++) { const x = ox + k * s; g += `<path d="M${f(x)} 0V${H}" stroke="var(--${k % 5 ? 'grid' : 'grid2'})"/>`; }
    for (let k = Math.floor(-oy / s); oy + k * s <= H; k++) { const y = oy + k * s; g += `<path d="M0 ${f(y)}H${W}" stroke="var(--${k % 5 ? 'grid' : 'grid2'})"/>`; }
    return g;
  }

  function sceneStr(W, H, T, o) {
    const ww = o.ww || 20, wh = o.wh || 12.6;
    const s = Math.min(W / ww, H / wh), ox = (W - ww * s) / 2 - (o.x0 || 0) * s, oy = (H - wh * s) / 2 - (o.y0 || 0) * s;
    const P = p => V(ox + p.x * s, oy + p.y * s);
    const show = new Set(o.show || []), anim = o.anim || [], m = o.m;
    const on = l => show.has(l) || anim.includes(l);
    const gap = o.gap || 0.6, base = o.base || 0.1;
    const at = (l, ex = 0) => { const i = anim.indexOf(l); return i < 0 ? null : base + i * gap + ex; };
    const cl = (l, k, ex) => { const d = at(l, ex); return d === null ? '' : ` class="a-${k}" style="animation-delay:${d.toFixed(2)}s"`; };
    const fs = o.small ? 15 : 15;
    let out = '';

    const seg = (l, p, q, c, w = 3, ex = 0) => { p = P(p); q = P(q); return `<path${cl(l, 'ln', ex)} d="M${f(p.x)} ${f(p.y)}L${f(q.x)} ${f(q.y)}" pathLength="1" fill="none" stroke="var(--${c})" stroke-width="${w}" stroke-linecap="round"/>`; };
    const dash = (l, p, q, c, w = 1.8, ex = 0) => { p = P(p); q = P(q); return `<path${cl(l, 'fx', ex)} d="M${f(p.x)} ${f(p.y)}L${f(q.x)} ${f(q.y)}" fill="none" stroke="var(--${c})" stroke-width="${w}" stroke-dasharray="5 6"/>`; };
    const ring = (l, cn, r, c, w = 2.2, ex = 0) => { cn = P(cn); r *= s; return `<path${cl(l, 'ln', ex)} d="M${f(cn.x - r)} ${f(cn.y)}a${f(r)} ${f(r)} 0 1 0 ${f(2 * r)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-2 * r)} 0" pathLength="1" fill="none" stroke="var(--${c})" stroke-width="${w}"/>`; };
    const dotp = (l, p, c, r = 4, ex = 0) => { p = P(p); return `<circle${cl(l, 'fx', ex)} cx="${f(p.x)}" cy="${f(p.y)}" r="${r}" fill="var(--${c})"/>`; };
    const txt = (l, p, t, c, size = fs, ex = 0, italic = true) => `<text${l ? cl(l, 'fx', ex) : ''} x="${f(p.x)}" y="${f(p.y)}" text-anchor="middle" font-size="${size}" ${italic ? `font-family="'STIX Two Text',Georgia,serif" font-style="italic" font-weight="500"` : 'font-weight="800"'} fill="var(--${c})">${t}</text>`;
    const ticks = (l, p, q, c, n, ex = 0) => { const a = P(p), b = P(q), mm = mid(a, b), u = unit(sub(b, a)), v = nrm(u); let d = ''; for (let k = 0; k < n; k++) { const cc = add(mm, mul(u, (k - (n - 1) / 2) * 5)); d += `M${f(cc.x + v.x * 6)} ${f(cc.y + v.y * 6)}L${f(cc.x - v.x * 6)} ${f(cc.y - v.y * 6)}`; } return `<path${cl(l, 'fx', ex)} d="${d}" stroke="var(--${c})" stroke-width="2"/>`; };
    const sq = (l, at0, along, toward, c, ex = 0) => { const F = P(at0), u = unit(sub(P(along), F)), v = unit(sub(P(toward), F)), k = 10, a = add(F, mul(u, k)), b = add(a, mul(v, k)), e = add(F, mul(v, k)); return `<path${cl(l, 'fx', ex)} d="M${f(a.x)} ${f(a.y)}L${f(b.x)} ${f(b.y)}L${f(e.x)} ${f(e.y)}" fill="none" stroke="var(--${c})" stroke-width="1.8"/>`; };
    const arcD = (cn, p1, p2, r) => { const c0 = P(cn), a1 = Math.atan2(P(p1).y - c0.y, P(p1).x - c0.x); let dA = Math.atan2(P(p2).y - c0.y, P(p2).x - c0.x) - a1; while (dA > Math.PI) dA -= 2 * Math.PI; while (dA < -Math.PI) dA += 2 * Math.PI; let d = ''; for (let t = 0; t <= 16; t++) { const a = a1 + dA * t / 16; d += (t ? 'L' : 'M') + f(c0.x + r * Math.cos(a)) + ' ' + f(c0.y + r * Math.sin(a)); } return d; };
    const arc = (l, cn, p1, p2, r, c, ex = 0) => `<path${cl(l, 'fx', ex)} d="${arcD(cn, p1, p2, r)}" fill="none" stroke="var(--${c})" stroke-width="2"/>`;
    const dot0 = (l, p, c, name, ex = 0) => { const q = P(p); return `<g${cl(l, 'pt', ex)}><circle cx="${f(q.x)}" cy="${f(q.y)}" r="14" fill="var(--${c})" opacity=".18"/><circle cx="${f(q.x)}" cy="${f(q.y)}" r="6.5" fill="var(--${c})" stroke="var(--bg)" stroke-width="2.5"/></g>` + (name ? txt(l, V(q.x + 16, q.y - 10), name, c, 19, ex) : ''); };

    const C = G.centres(T);
    const away = (p, px = 16) => { const a = P(p), g = P(C.G), u = unit(sub(a, g)); return V(a.x + u.x * px, a.y + u.y * px + 5); };

    // background
    if (o.bgStr) out += o.bgStr(W, H, s, ox, oy);
    else if (o.grid !== false) out += gridStr(W, H, s, ox, oy);
    const tp = T.map(P);
    out += `<path d="M${tp.map(p => f(p.x) + ' ' + f(p.y)).join('L')}Z" fill="${o.pins ? 'color-mix(in srgb,var(--perp) 12%,transparent)' : 'var(--trif)'}" stroke="var(--ink)" stroke-width="${o.pins ? 2 : 2.8}" stroke-linejoin="round"${o.pins ? ' stroke-dasharray="7 6"' : ''}/>`;
    if (o.highlightSide != null) { const i = o.highlightSide; out += `<path d="M${f(tp[(i + 1) % 3].x)} ${f(tp[(i + 1) % 3].y)}L${f(tp[(i + 2) % 3].x)} ${f(tp[(i + 2) % 3].y)}" stroke="var(--${o.m || 'ink'})" stroke-width="10" opacity=".3" stroke-linecap="round"/>` + txt(null, (() => { const a = mid(tp[(i + 1) % 3], tp[(i + 2) % 3]), u = unit(sub(a, P(C.G))); return V(a.x + u.x * 26, a.y + u.y * 26 + 5); })(), 'opposite side', o.m || 'ink', 14, 0, false); }

    for (let i = 0; i < 3; i++) {
      const j = (i + 1) % 3, k = (i + 2) % 3, A = T[i], B = T[j], Cc = T[k];
      if (m === 'med') {
        const M = mid(B, Cc);
        if (on('mid' + i)) out += ticks('mid' + i, B, M, 'med', i + 1) + ticks('mid' + i, M, Cc, 'med', i + 1) + dotp('mid' + i, M, 'med', 4.5) + (o.small ? '' : txt('mid' + i, away(M, 16), TL.FT[i], 'med'));
        if (on('line' + i)) out += seg('line' + i, A, M, 'med');
      }
      if (m === 'bis') {
        const D = G.bisFoot(T, i);
        if (on('arc' + i)) for (let n = 0; n <= i; n++) { const r = 24 + n * 5; out += arc('arc' + i, A, B, D, r, 'bis') + arc('arc' + i, A, D, Cc, r, 'bis'); }
        if (on('line' + i)) out += seg('line' + i, A, D, 'bis') + dotp('line' + i, D, 'bis', 4, .5);
      }
      if (m === 'alt') {
        const { F, t } = G.foot(A, B, Cc);
        if (on('line' + i)) {
          if (t < 0) out += dash('line' + i, B, add(F, mul(unit(sub(F, B)), .6)), 'ink');
          if (t > 1) out += dash('line' + i, Cc, add(F, mul(unit(sub(F, Cc)), .6)), 'ink');
          out += seg('line' + i, A, F, 'alt') + (dist(A, F) > .3 ? sq('line' + i, F, dist(B, F) > dist(Cc, F) ? B : Cc, A, 'alt', .55) : '') + (o.small ? '' : txt('line' + i, away(F, 16), TL.FT[i], 'alt', fs, .5));
        }
        if (on('hext')) { const dir = unit(sub(F, A)), tH = dot(sub(C.H, A), dir), tF = dist(A, F); if (tH > tF + .05) out += dash('hext', F, C.H, 'alt'); if (tH < -.05) out += dash('hext', A, C.H, 'alt'); }
      }
      if (m === 'perp' || o.pins) {
        const M = mid(B, Cc), n = unit(nrm(sub(Cc, B))), half = dist(B, Cc) / 2, rho = half * 1.18, h = Math.sqrt(rho * rho - half * half);
        const X1 = add(M, mul(n, h)), X2 = sub(M, mul(n, h));
        if (on('compass' + i)) {
          const rp = rho * s, sw = 0.35;
          [[B, X1], [B, X2], [Cc, X1], [Cc, X2]].forEach(([c0, X], q) => { const cP = P(c0), aX = Math.atan2(P(X).y - cP.y, P(X).x - cP.x); let d = ''; for (let t = 0; t <= 10; t++) { const a = aX - sw + 2 * sw * t / 10; d += (t ? 'L' : 'M') + f(cP.x + rp * Math.cos(a)) + ' ' + f(cP.y + rp * Math.sin(a)); } out += `<path${cl('compass' + i, 'ln', q * .15)} d="${d}" pathLength="1" fill="none" stroke="var(--perp)" stroke-width="1.6" opacity=".8"/>`; });
          out += dotp('compass' + i, X1, 'perp', 4, .7) + dotp('compass' + i, X2, 'perp', 4, .7);
        }
        if (on('mid' + i)) out += ticks('mid' + i, B, M, 'perp', i + 1) + ticks('mid' + i, M, Cc, 'perp', i + 1) + dotp('mid' + i, M, 'perp', 4);
        if (on('line' + i)) { const tO = dot(sub(C.O, M), n), t1 = Math.min(-h, tO) - 1, t2 = Math.max(h, tO) + 1; out += seg('line' + i, add(M, mul(n, t1)), add(M, mul(n, t2)), 'perp', o.pins ? 2.2 : 3) + sq('line' + i, M, Cc, add(M, n), 'perp', .55); }
      }
      if (m === 'med' && on('ratio') && i === 0) {
        const M = mid(B, Cc), u = unit(nrm(sub(M, A))), a1 = P(mid(A, C.G)), a2 = P(mid(C.G, M));
        out += `<path${cl('ratio', 'fx')} d="M${f(P(A).x)} ${f(P(A).y)}L${f(P(C.G).x)} ${f(P(C.G).y)}" stroke="var(--med)" stroke-width="11" opacity=".28" stroke-linecap="round"/><path${cl('ratio', 'fx', .3)} d="M${f(P(C.G).x)} ${f(P(C.G).y)}L${f(P(M).x)} ${f(P(M).y)}" stroke="var(--ink)" stroke-width="11" opacity=".18" stroke-linecap="round"/>`;
        out += txt('ratio', V(a1.x + u.x * 30, a1.y + u.y * 30 + 5), '2 parts', 'med', 15, 0, false) + txt('ratio', V(a2.x + u.x * 28, a2.y + u.y * 28 + 5), '1 part', 'ink', 15, .3, false);
      }
    }
    const cc = m && C[LBL[m]];
    if (m === 'bis') { if (on('radii')) for (let i = 0; i < 3; i++) { const { F } = G.foot(C.I, T[(i + 1) % 3], T[(i + 2) % 3]); out += dash('radii', C.I, F, 'bis', 2, i * .15) + sq('radii', F, T[(i + 1) % 3], C.I, 'bis', .3); } if (on('circle')) out += ring('circle', C.I, C.r, 'bis'); }
    if (m === 'perp' || o.pins) { if (on('radii')) T.forEach((p, i) => out += dash('radii', C.O, p, 'perp', 2, i * .15)); if (on('circle')) out += ring('circle', C.O, C.R, 'perp', 2); }
    if (m && on('centre') && !o.pins) out += dot0('centre', cc, m, o.small ? '' : LBL[m]);
    if (on('euler')) {
      out += ring('euler', C.O, C.R, 'perp', 1.2);
      if (dist(C.O, C.H) > .15) { const u = unit(sub(C.H, C.O)); out += seg('euler', sub(C.O, mul(u, 40)), add(C.O, mul(u, 40)), 'ink', 2); }
      out += dot0('euler', C.I, 'bis', 'I', .9) + dot0('euler', C.O, 'perp', 'O', .5) + dot0('euler', C.G, 'med', 'G', .7) + dot0('euler', C.H, 'alt', 'H', 1.1);
    }
    if (o.crease) { const [p, q] = o.crease; out += dash(null, p, q, o.crease[2] || m, 2.4); }

    if (o.pins) {
      const q = P(C.O);
      out += `<g${cl('centre', 'pt')}><circle cx="${f(q.x)}" cy="${f(q.y)}" r="16" fill="var(--perp)" opacity=".22"/><circle cx="${f(q.x)}" cy="${f(q.y)}" r="8" fill="var(--perp)" stroke="var(--bg)" stroke-width="3"/></g>` + txt('centre', V(q.x, q.y + 30), 'Meet here', 'perp', 14, 0, false);
      out += T.map((p, i) => { const q2 = P(p); return `<g style="cursor:grab"><ellipse cx="${f(q2.x)}" cy="${f(q2.y + 1)}" rx="7" ry="3" fill="var(--ink)" opacity=".25"/><path d="M${f(q2.x)} ${f(q2.y)}c-5-9-15-15-15-25a15 15 0 1 1 30 0c0 10-10 16-15 25z" fill="var(--ink)"/><text x="${f(q2.x)}" y="${f(q2.y - 20)}" text-anchor="middle" font-size="14" font-weight="800" fill="var(--bg)" style="stroke:none">${i + 1}</text>` + txt(null, V(q2.x, q2.y - 46), esc(o.pins[i]), 'ink', 14, 0, false) + '</g>'; }).join('');
    } else if (o.vertices !== false) {
      out += tp.map((p, i) => `<g${o.drag ? ' style="cursor:grab"' : ''}><circle cx="${f(p.x)}" cy="${f(p.y)}" r="${o.drag ? 9 : 4.5}" fill="var(--bg)" stroke="var(--ink)" stroke-width="2.6"/>${txt(null, away(T[i], 22), TL.N[i], 'ink', o.small ? 18 : 22)}</g>`).join('');
    }
    return { html: out, t: { s, ox, oy, ww, wh } };
  }

  const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // Draw into a live <svg> at its real pixel size
  function scene(svg, T, o) {
    const W = svg.clientWidth, H = svg.clientHeight; if (!W || !H) return;
    const r = sceneStr(W, H, T, o); svg._t = r.t; svg.innerHTML = r.html;
  }
  // A fixed-size picture as an svg string (quiz and test pictures)
  function pic(T, o, w = 360, h = 246) {
    const mono = o.mono ? ' style="--med:var(--ink);--bis:var(--ink);--alt:var(--ink);--perp:var(--ink)"' : '';
    return `<svg viewBox="0 0 ${w} ${h}" role="img"${mono} aria-label="${esc(o.label || 'triangle picture')}">${sceneStr(w, h, T, Object.assign({ ww: 12.4, wh: 8.9, x0: -0.2, y0: -0.6, small: true }, o)).html}</svg>`;
  }

  // Paper folding animation: the flap on the side of vertex `ref` folds over the crease and back.
  function fold(svg, T, o, spec, done) {
    const W = svg.clientWidth, H = svg.clientHeight; if (!W || !H) return () => {};
    const ww = o.ww || 20, wh = o.wh || 12.6, s = Math.min(W / ww, H / wh), ox = (W - ww * s) / 2 - (o.x0 || 0) * s, oy = (H - wh * s) / 2 - (o.y0 || 0) * s;
    const P = p => V(ox + p.x * s, oy + p.y * s);
    const rest = G.clip(T, spec.p, spec.dir, sub(mul(spec.p, 2), T[spec.ref]));
    const flap = G.clip(T, spec.p, spec.dir, T[spec.ref]);
    const poly = pts => pts.map(P).map(p => f(p.x) + ' ' + f(p.y)).join(' ');
    const pp = P(spec.p), deg = Math.atan2(spec.dir.y, spec.dir.x) * 180 / Math.PI;
    const far = 30, c1 = P(add(spec.p, mul(unit(spec.dir), -far))), c2 = P(add(spec.p, mul(unit(spec.dir), far)));
    const grid = gridStr(W, H, s, ox, oy);
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const t0 = performance.now(), dur = reduce ? 1 : 3600; let raf = 0;
    const lab = T.map((p, i) => ({ p: P(p), n: TL.N[i], flap: i === spec.ref }));
    function frame(now) {
      const t = Math.min(1, (now - t0) / dur);
      // 0-0.4 fold, 0.4-0.62 hold, 0.62-1 unfold
      let k = t < .4 ? ease(t / .4) : t < .62 ? 1 : 1 - ease((t - .62) / .38);
      const c = Math.cos(Math.PI * k), back = c < 0;
      const tr = `translate(${f(pp.x)} ${f(pp.y)}) rotate(${deg.toFixed(2)}) scale(1 ${c.toFixed(3)}) rotate(${(-deg).toFixed(2)}) translate(${f(-pp.x)} ${f(-pp.y)})`;
      const showCrease = t > .38;
      svg.innerHTML = grid +
        `<polygon points="${poly(rest)}" fill="var(--paper)" stroke="var(--ink)" stroke-width="2.6" stroke-linejoin="round"/>` +
        `<g transform="${tr}"><polygon points="${poly(flap)}" fill="${back ? 'var(--paperback)' : 'var(--paper)'}" stroke="var(--ink)" stroke-width="2.6" stroke-linejoin="round" opacity="${back ? .93 : 1}"/>` +
        lab.filter(l => l.flap).map(l => `<circle cx="${f(l.p.x)}" cy="${f(l.p.y)}" r="5" fill="var(--${spec.col})"/>`).join('') + '</g>' +
        (showCrease ? `<path d="M${f(c1.x)} ${f(c1.y)}L${f(c2.x)} ${f(c2.y)}" stroke="var(--${spec.col})" stroke-width="2.4" stroke-dasharray="7 6" clip-path="none" opacity="${Math.min(1, (t - .38) * 8).toFixed(2)}"/>` : '') +
        lab.filter(l => !(l.flap && t > .03 && t < .97)).map(l => `<text x="${f(l.p.x)}" y="${f(l.p.y - 14)}" text-anchor="middle" font-size="20" font-family="'STIX Two Text',Georgia,serif" font-style="italic" fill="var(--ink)">${l.n}</text>`).join('') +
        `<text x="${f(W / 2)}" y="${f(H - 16)}" text-anchor="middle" font-size="15" font-weight="800" fill="var(--${spec.col})">${t < .4 ? 'Folding…' : t < .62 ? 'Press the crease flat' : t < 1 ? 'Unfold: the crease stays' : ''}</text>`;
      if (t < 1) raf = requestAnimationFrame(frame); else done && done();
    }
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }
  const ease = x => x < .5 ? 2 * x * x : 1 - ((-2 * x + 2) ** 2) / 2;

  // The fold for each method, built from the triangle
  function foldSpec(T, kind, i) {
    const j = (i + 1) % 3, k = (i + 2) % 3, A = T[i], B = T[j], C = T[k];
    if (kind === 'pp') { const M = mid(B, C); return { p: M, dir: nrm(sub(C, B)), ref: j, crease: [add(M, mul(unit(nrm(sub(C, B))), 30)), sub(M, mul(unit(nrm(sub(C, B))), 30))] }; }
    if (kind === 'bis') { const d = add(unit(sub(B, A)), unit(sub(C, A))); return { p: A, dir: d, ref: j, crease: [sub(A, mul(unit(d), 30)), add(A, mul(unit(d), 30))] }; }
    const d = nrm(sub(C, B)); return { p: A, dir: d, ref: j, crease: [sub(A, mul(unit(d), 30)), add(A, mul(unit(d), 30))] };
  }

  // Drag vertices of a live svg
  function drag(svg, getT, o, after, snap) {
    let idx = -1;
    const w = e => { const r = svg.getBoundingClientRect(), t = svg._t; return V((e.clientX - r.left - t.ox) / t.s, (e.clientY - r.top - t.oy) / t.s); };
    svg.addEventListener('pointerdown', e => {
      if (!svg._t) return; const p = w(e), T = getT(); let best = -1, bd = 34 / svg._t.s;
      T.forEach((q, i) => { const d = Math.min(dist(p, q), o.pins ? dist(p, V(q.x, q.y - 25 / svg._t.s)) : 1e9); if (d < bd) { bd = d; best = i; } });
      if (best < 0) return; idx = best; svg.setPointerCapture(e.pointerId); svg.style.cursor = 'grabbing'; e.preventDefault();
    });
    svg.addEventListener('pointermove', e => {
      if (idx < 0) return; let p = w(e); const ww = o.ww || 20, wh = o.wh || 12.6;
      if (snap) p = V(Math.round(p.x / snap) * snap, Math.round(p.y / snap) * snap);
      p = V(Math.max(.4, Math.min(ww - .4, p.x)), Math.max(o.pins ? 1.4 : .4, Math.min(wh - .4, p.y)));
      const T = getT(), old = T[idx]; T[idx] = p; if (G.centres(T).area < .8) { T[idx] = old; return; } after();
    });
    const up = () => { idx = -1; svg.style.cursor = ''; };
    svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
  }

  /* ---------- "Build it" board ----------
     Draws the student's own construction. Objects (world units, 1 unit = 1 cm):
       point {p} · seg/ray/line {a, b, foot?, ra?, rb?} · circle {c, r} · arc {c, r, a0, sw}
       mlen {a, b} (measured length) · mang {a, v, b} (measured angle)
     o = { view:{x0,y0,ww,wh}, objs, ok:{id: family}, labels:{id: name}, fresh:[ids], freshAge (s), preview:[obj], ghost:[obj], fam,
           hl:[obj], hlSide, snap:{p,k}, tag:{p,text}, drag } */
  function board(svg, T, o) {
    const W = svg.clientWidth, H = svg.clientHeight; if (!W || !H) return;
    const v = o.view, s = Math.min(W / v.ww, H / v.wh), ox = (W - v.ww * s) / 2 - v.x0 * s, oy = (H - v.wh * s) / 2 - v.y0 * s;
    const P = p => V(ox + p.x * s, oy + p.y * s), FAR = 400;
    const C = G.centres(T), ok = o.ok || {}, labels = o.labels || {}, fresh = new Set(o.fresh || []);
    const label = (p, t, c, size = 19) => `<text x="${f(p.x)}" y="${f(p.y)}" text-anchor="middle" font-size="${size}" font-family="'STIX Two Text',Georgia,serif" font-style="italic" font-weight="500" fill="var(--${c})">${t}</text>`;
    const note = (p, t, c = 'ink') => `<text x="${f(p.x)}" y="${f(p.y)}" text-anchor="middle" font-size="13.5" font-weight="700" fill="var(--${c})">${t}</text>`;
    const pathOf = (a, b) => { a = P(a); b = P(b); return `M${f(a.x)} ${f(a.y)}L${f(b.x)} ${f(b.y)}`; };
    const arcPath = (c, r, a0, sw, rpx) => { const cp = P(c), rr = rpx || r * s; let d = ''; const n = Math.max(8, Math.ceil(Math.abs(sw) * 18)); for (let t = 0; t <= n; t++) { const a = a0 + sw * t / n; d += (t ? 'L' : 'M') + f(cp.x + rr * Math.cos(a)) + ' ' + f(cp.y + rr * Math.sin(a)); } return d; };
    const ends = ob => { const d = unit(sub(ob.b, ob.a)); return [ob.type === 'line' ? sub(ob.a, mul(d, FAR)) : ob.a, ob.type === 'seg' ? ob.b : add(ob.b, mul(d, FAR))]; };

    /* mission terrain (drawn under a faint grid). kind: felt | roads | mountain | auls */
    function terrain(kind) {
      let g = `<rect width="${W}" height="${H}" fill="var(--land)"/>`, seed = 5;
      const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
      for (let k = 0; k < 70; k++) { const q = P(V(v.x0 + rnd() * v.ww, v.y0 + rnd() * v.wh)); g += `<path d="M${f(q.x)} ${f(q.y)}l3-7M${f(q.x + 4)} ${f(q.y)}v-9M${f(q.x + 8)} ${f(q.y)}l-3-7" stroke="var(--grass)" stroke-width="1.4" stroke-linecap="round" opacity=".55"/>`; }
      if (kind === 'roads') for (let i = 0; i < 3; i++) {
        const a = T[(i + 1) % 3], b = T[(i + 2) % 3], d = unit(sub(b, a)), p1 = P(sub(a, mul(d, FAR))), p2 = P(add(b, mul(d, FAR)));
        const ln = `M${f(p1.x)} ${f(p1.y)}L${f(p2.x)} ${f(p2.y)}`;
        g += `<path d="${ln}" stroke="var(--steppe2)" stroke-width="${f(Math.max(18, .9 * s))}"/><path d="${ln}" stroke="var(--road)" stroke-width="${f(Math.max(14, .7 * s))}"/><path d="${ln}" stroke="var(--ochre)" stroke-width="1.4" stroke-dasharray="8 9" opacity=".7"/>`;
      }
      if (kind === 'mountain') {
        const [A, B, Cc] = T, lerp = (p, q, t) => add(p, mul(sub(q, p), t)), poly = pts => pts.map(P).map(q => f(q.x) + ' ' + f(q.y)).join(' ');
        g += `<polygon points="${poly(T)}" fill="var(--rock)"/><polygon points="${poly([Cc, B, lerp(A, B, .45)])}" fill="var(--rock2)" opacity=".7"/>`;
        g += `<polygon points="${poly([Cc, lerp(Cc, A, .26), lerp(Cc, lerp(A, B, .4), .16), lerp(Cc, lerp(A, B, .55), .24), lerp(Cc, B, .2)])}" fill="var(--snow)"/>`;
        const g1 = P(sub(A, mul(unit(sub(B, A)), FAR))), g2 = P(add(B, mul(unit(sub(B, A)), FAR)));
        g += `<path d="M${f(g1.x)} ${f(g1.y)}L${f(g2.x)} ${f(g2.y)}" stroke="var(--camel-d)" stroke-width="2" opacity=".35"/>`;
      }
      if (kind === 'auls') T.forEach(p => {
        const q = P(p), u = unit(sub(q, P(C.G))), y = add(q, mul(u, 34));
        g += `<g transform="translate(${f(y.x)} ${f(y.y + 8)})"><path d="M-13 0V-7Q-13 -14 0 -17Q13 -14 13 -7V0Z" fill="var(--card)" stroke="var(--camel-d)" stroke-width="1.5"/><path d="M-13 -6H13" stroke="var(--perp)" stroke-width="2.2"/><path d="M-3 0V-5H3V0" fill="var(--perp)"/></g>`;
      });
      return g;
    }
    /* the felt piece of stop 1: tilts around the pin until the pin is at the balance point */
    function feltStr(fe) {
      const g = P(C.G), pin = fe.pin ? P(fe.pin) : g, rot = fe.ang ? ` transform="rotate(${fe.ang.toFixed(1)} ${f(pin.x)} ${f(pin.y)})"` : '';
      const inner = tp.map(q => add(g, mul(sub(q, g), .9))), d = `M${inner.map(q => f(q.x) + ' ' + f(q.y)).join('L')}Z`;
      return `<g class="felt${fe.ang ? ' tilt' : ''}"${rot}><path d="${tri}" fill="var(--felt)" fill-opacity="${fe.level ? .38 : .26}" stroke="var(--felt)" stroke-width="2" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="var(--sun)" stroke-width="1.6" stroke-dasharray="5 5"/></g>`;
    }

    // style: col = colour name, w = width, dash, op = opacity, cls
    function shape(ob, st) {
      const stroke = `stroke="var(--${st.col})" stroke-width="${st.w}"${st.dash ? ` stroke-dasharray="${st.dash}"` : ''}${st.op ? ` opacity="${st.op}"` : ''}${st.cls ? ` class="${st.cls}" style="${st.sty || ''}"` : ''}`;
      if (ob.type === 'point') { const q = P(ob.p); return `<circle cx="${f(q.x)}" cy="${f(q.y)}" r="${st.r || 5}" fill="var(--${st.col})" stroke="var(--bg)" stroke-width="2"${st.op ? ` opacity="${st.op}"` : ''}${st.cls ? ` class="${st.cls}" style="${st.sty || ''}"` : ''}/>`; }
      if (ob.type === 'seg' || ob.type === 'ray' || ob.type === 'line') {
        const [a, b] = ends(ob); let g = `<path d="${pathOf(a, b)}" fill="none" stroke-linecap="round" ${stroke}/>`;
        if (ob.foot && ob.ra) { // little square = 90° with the side it was drawn against
          const F = P(ob.foot), u = unit(sub(P(ob.rb), P(ob.ra))), toward = dist(ob.a, ob.foot) > .05 ? ob.a : ob.b, w0 = unit(sub(P(toward), F)), k = 10;
          const a1 = add(F, mul(u, k)), b1 = add(a1, mul(w0, k)), e1 = add(F, mul(w0, k));
          g += `<path d="M${f(a1.x)} ${f(a1.y)}L${f(b1.x)} ${f(b1.y)}L${f(e1.x)} ${f(e1.y)}" fill="none" stroke="var(--${st.col})" stroke-width="1.6"${st.op ? ` opacity="${st.op}"` : ''}/>`;
        }
        return g;
      }
      if (ob.type === 'circle') return `<path d="${arcPath(ob.c, ob.r, 0, 2 * Math.PI)}Z" fill="none" ${stroke}/>` + (st.centre ? shape({ type: 'point', p: ob.c }, { col: st.col, r: 2.6, op: st.op }) : '');
      if (ob.type === 'arc') return `<path d="${arcPath(ob.c, ob.r, ob.a0, ob.sw)}" fill="none" stroke-linecap="round" ${stroke}/>`;
      if (ob.type === 'mlen') {
        const a = P(ob.a), b = P(ob.b), m = mid(a, b), n = unit(nrm(sub(b, a)));
        return `<path d="${pathOf(ob.a, ob.b)}" stroke="var(--mute)" stroke-width="1.4" stroke-dasharray="2 4"/>` + note(V(m.x + n.x * 14, m.y + n.y * 14 + 4), dist(ob.a, ob.b).toFixed(2) + ' cm', 'mute');
      }
      if (ob.type === 'mang') {
        const vp = P(ob.v), a1 = Math.atan2(P(ob.a).y - vp.y, P(ob.a).x - vp.x); let sw = Math.atan2(P(ob.b).y - vp.y, P(ob.b).x - vp.x) - a1;
        while (sw > Math.PI) sw -= 2 * Math.PI; while (sw < -Math.PI) sw += 2 * Math.PI;
        const r = ob.rpx || 26, mA = a1 + sw / 2, deg = G.angle3(ob.a, ob.v, ob.b);
        return (ob.rpx ? '' : `<path d="${pathOf(ob.v, ob.a)}M${f(vp.x)} ${f(vp.y)}L${f(P(ob.b).x)} ${f(P(ob.b).y)}" stroke="var(--mute)" stroke-width="1.2" stroke-dasharray="2 4" fill="none"/>`) +
          `<path d="${arcPath(ob.v, 0, a1, sw, r)}" fill="none" stroke="var(--${st.col === 'ink' ? 'mute' : st.col})" stroke-width="1.8"/>` +
          note(V(vp.x + (r + 20) * Math.cos(mA), vp.y + (r + 20) * Math.sin(mA) + 4), deg.toFixed(1) + '°', st.col === 'ink' ? 'mute' : st.col);
      }
      return '';
    }

    const tp = T.map(P), tri = `M${tp.map(p => f(p.x) + ' ' + f(p.y)).join('L')}Z`;
    let out = o.terrain ? terrain(o.terrain) + `<g opacity=".45">${gridStr(W, H, s, ox, oy)}</g>` : gridStr(W, H, s, ox, oy);
    if (o.felt) out += feltStr(o.felt);
    out += `<path d="${tri}" fill="${o.felt || o.terrain === 'mountain' ? 'none' : 'var(--trif)'}" stroke="var(--ink)" stroke-width="2.6" stroke-linejoin="round"/>`;
    if (o.hlSide != null) { const i = o.hlSide; out += `<path d="M${f(tp[(i + 1) % 3].x)} ${f(tp[(i + 1) % 3].y)}L${f(tp[(i + 2) % 3].x)} ${f(tp[(i + 2) % 3].y)}" stroke="var(--alt)" stroke-width="12" opacity=".28" stroke-linecap="round"/>`; }
    (o.hl || []).forEach(ob => { out += shape(ob, { col: 'alt', w: 12, op: .28 }); });
    (o.ghost || []).forEach(ob => { out += shape(ob, { col: o.fam || 'ink', w: 2.4, dash: '7 7', op: .75, r: 6, centre: true }); });
    const objs = o.objs || [];
    // lines and circles first, measurements next, points on top
    const order = ob => ob.type === 'point' ? 2 : ob.type === 'mlen' || ob.type === 'mang' ? 1 : 0;
    [0, 1, 2].forEach(layer => objs.filter(ob => order(ob) === layer).forEach(ob => {
      const fam = ok[ob.id];
      out += shape(ob, fam ? { col: fam, w: 3.2, r: 6, cls: fresh.has(ob.id) ? 'a-ok' : '', sty: `animation-delay:-${(o.freshAge || 0).toFixed(2)}s` } : { col: 'ink', w: 1.8, op: ob.type === 'point' ? 1 : .8, r: 4.5 });
      if (ob.type === 'point' && labels[ob.id]) { const q = P(ob.p), u = unit(sub(q, P(C.G))); out += label(V(q.x + (u.x || .7) * 18 + 4, q.y + (u.y || -.7) * 18 + 6), labels[ob.id], fam || 'ink', 18); }
    }));
    (o.preview || []).forEach(ob => { out += shape(ob, { col: ob.col || 'mute', w: 1.8, dash: ob.type === 'point' ? '' : '6 5', r: 3.5 }); });
    // vertices
    out += tp.map((p, i) => { const u = unit(sub(p, P(C.G))); return `<g${o.drag ? ' style="cursor:grab"' : ''}><circle cx="${f(p.x)}" cy="${f(p.y)}" r="${o.drag ? 9 : 4.5}" fill="var(--bg)" stroke="var(--ink)" stroke-width="2.6"/>${label(V(p.x + u.x * 22, p.y + u.y * 22 + 7), TL.N[i], 'ink', 22)}</g>`; }).join('');
    if (o.snap) { const q = P(o.snap.p); out += `<circle cx="${f(q.x)}" cy="${f(q.y)}" r="${o.snap.k === 'free' ? 3 : 11}" fill="none" stroke="var(--${o.snap.k === 'free' ? 'mute' : 'alt'})" stroke-width="2"${o.snap.k === 'free' ? '' : ' stroke-dasharray="4 3"'}/>`; }
    if (o.tag) { const q = P(o.tag.p), right = q.x < W - 120; out += `<text x="${f(q.x + (right ? 18 : -18))}" y="${f(Math.max(18, q.y - 16))}" text-anchor="${right ? 'start' : 'end'}" font-size="14.5" font-weight="800" fill="var(--ink)">${esc(o.tag.text)}</text>`; }
    svg._t = { s, ox, oy };
    svg.innerHTML = out;
  }

  TL.render = { sceneStr, scene, pic, fold, foldSpec, drag, esc, board };
})();
