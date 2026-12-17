/* build.js — "Build it yourself": the student constructs the lines with tools and the board checks every step live.
   Words: js/build-data.js · maths: js/geometry.js · drawing: TL.render.board.
   Every drawn thing is an object in st.objs; undo/redo keeps copies of that list. */
(function () {
  const G = TL.geo, R = TL.render, D = TL.BUILD, U = D.ui, N = TL.N, FT = TL.FT;
  const { V, sub, add, mul, dot, dist, mid, unit, nrm } = G;
  const TOL = 0.15, ANG = 2.5;                       // tolerance: 0.15 cm and 2.5°
  const STR = new Set(['seg', 'ray', 'line']), CIRC = new Set(['circle', 'arc']);
  const FAMS = ['med', 'bis', 'alt', 'perp'], CEN = { G: 'med', I: 'bis', H: 'alt', O: 'perp' };
  const DEF = { x0: 0, y0: 0, ww: 20, wh: 12.6 };
  const f2 = n => n.toFixed(2);
  const sideOf = (T, i) => [T[(i + 1) % 3], T[(i + 2) % 3]];
  const sn = i => N[(i + 1) % 3] + N[(i + 2) % 3];
  const clone = o => JSON.parse(JSON.stringify(o));
  const normA = a => { while (a > Math.PI) a -= 2 * Math.PI; while (a <= -Math.PI) a += 2 * Math.PI; return a; };
  const fmtTime = ms => { const s = Math.max(0, Math.floor(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const $ = id => document.getElementById(id);

  let st = null, hover = null, raw = null, down = null, dragV = -1, busy = null, timer = 0, cache = null;

  /* ---------- state ---------- */
  // key: 'med' | 'bis' | 'alt' | 'perp' | 'chal' | 'mis-med' ... (missions: the expedition stops on a story map)
  function fresh(key) {
    const mis = key.startsWith('mis-'), mode = mis ? key.slice(4) : key, chal = mode === 'chal', old = st || {};
    return {
      key, mis, mode, chal, pin: null, T: chal ? G.randomTri(['acute', 'right', 'obtuse'][Math.floor(Math.random() * 3)]) : G.copy(G.PRESETS[(mis ? D.missions : D.methods)[mode].preset]),
      started: false, view: { ...DEF }, objs: [], undo: [], redo: [], nextId: 1, ver: 0,
      tool: old.tool || 'point', rmode: old.rmode || 'seg', cmode: old.cmode || 'circle', keep: !!old.keep, opening: null,
      pend: null, hints: old.hints !== false, hintLv: [], hintsUsed: 0, answers: {}, draft: '', ev: null, msg: null,
      fresh: [], freshT: 0, finished: false, t0: 0, t1: 0
    };
  }
  const tasks = () => st.chal ? D.challenge.tasks : st.mis ? D.missions[st.mode].tasks : D.methods[st.mode].tasks;
  const famOf = tk => tk.check.f || (tk.check.c && CEN[tk.check.c]) || (st.chal ? 'ink' : st.mode);
  const famNow = () => { const list = tasks(), k = st.ev ? st.ev.cur : 0; return list[k] ? famOf(list[k]) : (st.chal ? 'ink' : st.mode); };

  /* ---------- geometry of the student's objects ---------- */
  const sd = (p, o) => G.straightDist(p, o.a, o.b, o.type);
  const spans = (p, o) => G.spans(p, o.a, o.b, o.type, TOL);
  const dirOf = o => sub(o.b, o.a);
  function ctx() {
    const T = st.T;
    return { T, C: G.centres(T), M: [0, 1, 2].map(i => mid(...sideOf(T, i))), F: [0, 1, 2].map(i => G.foot(T[i], ...sideOf(T, i))),
      Dp: [0, 1, 2].map(i => G.bisFoot(T, i)), pts: st.objs.filter(o => o.type === 'point'), strs: st.objs.filter(o => STR.has(o.type)), circs: st.objs.filter(o => CIRC.has(o.type)) };
  }
  // how well a straight object fits family line i
  function famErr(f, o, i, c) {
    const A = c.T[i], [B, Cc] = sideOf(c.T, i), side = sub(Cc, B);
    if (f === 'med') { const e1 = sd(A, o), e2 = sd(c.M[i], o); return { ok: e1 <= TOL && e2 <= TOL, e1, e2, score: e1 + e2 }; }
    if (f === 'bis') {
      const e1 = sd(A, o), bd = G.bisDir(c.T, i), ang = G.lineAngle(dirOf(o), bd), inside = sd(add(A, mul(bd, .6)), o) <= TOL, reach = spans(c.Dp[i], o);
      return { ok: e1 <= TOL && ang <= ANG && inside && reach, e1, ang, inside, reach, score: e1 + ang / 10 + (inside ? 0 : 1) + (reach ? 0 : .5) };
    }
    if (f === 'alt') { const e1 = sd(A, o), ang = Math.abs(90 - G.lineAngle(dirOf(o), side)), reach = spans(c.F[i].F, o); return { ok: e1 <= TOL && ang <= ANG && reach, e1, ang, reach, score: e1 + ang / 10 + (reach ? 0 : .5) }; }
    const e1 = sd(c.M[i], o), ang = Math.abs(90 - G.lineAngle(dirOf(o), side));
    return { ok: e1 <= TOL && ang <= ANG, e1, ang, score: e1 + ang / 10 };
  }
  function lineNums(f, o, i, c) {
    const A = c.T[i], [B, Cc] = sideOf(c.T, i), side = sub(Cc, B);
    if (f === 'med') return { len: dist(A, c.M[i]) };
    if (f === 'bis') { let d = dirOf(o); if (dot(d, G.bisDir(c.T, i)) < 0) d = mul(d, -1); const Q = add(A, d); return { a1: G.angle3(B, A, Q), a2: G.angle3(Q, A, Cc) }; }
    if (f === 'alt') return { ang: G.lineAngle(dirOf(o), side), len: dist(A, c.F[i].F) };
    const X = G.straightX(o.a, o.b, 'line', B, Cc, 'line') || c.M[i];
    return { d1: dist(B, X), d2: dist(X, Cc), ang: G.lineAngle(dirOf(o), side) };
  }
  function lineDiag(f, o, i, c) {
    const e = famErr(f, o, i, c), m = D.msg, s = sn(i), A = N[i], side = sub(...sideOf(c.T, i).reverse());
    if (f === 'med') return e.e1 > TOL ? m.startVertex(A, e.e1) : m.medEnd(s, e.e2);
    if (f === 'bis') {
      if (e.e1 > TOL) return m.startVertex(A, e.e1);
      if (e.ang > ANG) { const n = lineNums('bis', o, i, c); return m.bisAng(A + N[(i + 1) % 3], A + N[(i + 2) % 3], n.a1, n.a2); }
      return m.reach(s);
    }
    if (f === 'alt') return e.e1 > TOL ? m.startVertex(A, e.e1) : e.ang > ANG ? m.altAng(s, G.lineAngle(dirOf(o), side)) : m.reach(s);
    return e.e1 > TOL ? m.perpMid(s, e.e1) : m.perpAng(s, G.lineAngle(dirOf(o), side));
  }
  function famGhost(f, i, c) {
    const A = c.T[i], [B, Cc] = sideOf(c.T, i);
    if (f === 'med') return [{ type: 'seg', a: A, b: c.M[i] }];
    if (f === 'bis') return [{ type: 'seg', a: A, b: c.Dp[i] }];
    if (f === 'alt') { const g = [{ type: 'seg', a: A, b: c.F[i].F }]; if (c.F[i].t < 0 || c.F[i].t > 1) g.push({ type: 'line', a: B, b: Cc }); return g; }
    return [{ type: 'line', a: c.M[i], b: add(c.M[i], nrm(sub(Cc, B))) }];
  }
  function crossings(a, b) {
    const sa = STR.has(a.type), sb = STR.has(b.type);
    const onA = (o, p) => o.type !== 'arc' || G.onArc(o.c, p, o.a0, o.sw);
    if (sa && sb) { const p = G.straightX(a.a, a.b, a.type, b.a, b.b, b.type); return p ? [p] : []; }
    if (sa || sb) { const [l, k] = sa ? [a, b] : [b, a]; return G.circleLineX(k.c, k.r, l.a, l.b, l.type).filter(p => onA(k, p)); }
    return G.circleX(a.c, a.r, b.c, b.r).filter(p => onA(a, p) && onA(b, p));
  }
  const whereIdx = () => { const k = G.kind(st.T).k; return k === 'right' ? 2 : k === 'obtuse' ? 1 : 0; };

  /* ---------- the checks: test (is the step done?), diag (what is off in the newest object?), ghost (hint level 3) ---------- */
  const CHECK = {
    mid: {
      test(k, c) {
        const p = c.pts.find(o => dist(o.p, c.M[k.i]) <= TOL); if (!p) return { ok: false };
        const [B, Cc] = sideOf(c.T, k.i); return { ok: true, ids: [p.id], labels: { [p.id]: FT[k.i] }, n: { d1: dist(B, p.p), d2: dist(p.p, Cc) } };
      },
      diag(k, c, o) {
        if (o.type !== 'point') return null; const [B, Cc] = sideOf(c.T, k.i);
        if (G.straightDist(o.p, B, Cc, 'seg') > .25) return D.msg.notOnSide(sn(k.i));
        return D.msg.midOff(dist(o.p, c.M[k.i]), sn(k.i), N[(k.i + 1) % 3], N[(k.i + 2) % 3], dist(B, o.p), dist(o.p, Cc));
      },
      ghost: (k, c) => [{ type: 'point', p: c.M[k.i] }]
    },
    line: {
      test(k, c) {
        const need = k.need || k.is.length, ids = [], labels = {}; let n = null, got = 0;
        k.is.forEach(i => {
          const o = c.strs.find(s => famErr(k.f, s, i, c).ok); if (!o) return;
          got++; ids.push(o.id); n = lineNums(k.f, o, i, c);
          if (k.f === 'med') c.pts.forEach(p => { if (dist(p.p, c.M[i]) <= TOL) { labels[p.id] = FT[i]; ids.push(p.id); } });
        });
        return { ok: got >= need, ids, labels, n, got, need };
      },
      diag(k, c, o) {
        if (!STR.has(o.type)) return null;
        const r = this.test(k, c);
        if (k.is.some(i => famErr(k.f, o, i, c).ok)) return { good: true, t: D.msg.oneMore(r.need - r.got) };
        const open = k.is.filter(i => !c.strs.some(s => famErr(k.f, s, i, c).ok));
        const i = (open.length ? open : k.is).reduce((bi, j) => famErr(k.f, o, j, c).score < famErr(k.f, o, bi, c).score ? j : bi);
        return lineDiag(k.f, o, i, c);
      },
      ghost(k, c) { const i = k.is.find(j => !c.strs.some(s => famErr(k.f, s, j, c).ok)); return i == null ? [] : famGhost(k.f, i, c); }
    },
    pt: {
      test(k, c) { const P = c.C[k.c], p = c.pts.find(o => dist(o.p, P) <= TOL); return p ? { ok: true, ids: [p.id], labels: { [p.id]: k.c }, n: {} } : { ok: false }; },
      diag: (k, c, o) => o.type === 'point' ? D.msg.ptOff(dist(o.p, c.C[k.c])) : null,
      ghost: (k, c) => [{ type: 'point', p: c.C[k.c] }]
    },
    ext: {
      need: c => [0, 1, 2].filter(i => c.F[i].t < -0.01 || c.F[i].t > 1.01),
      test(k, c) {
        const need = this.need(c); if (!need.length) return { ok: true, ids: [], n: { none: true } };
        const ids = []; let all = true;
        need.forEach(i => { const [B, Cc] = sideOf(c.T, i), o = c.strs.find(s => sd(B, s) <= TOL && sd(Cc, s) <= TOL && spans(c.F[i].F, s)); if (o) ids.push(o.id); else all = false; });
        return { ok: all, ids, n: { sides: need.map(sn).join(' and ') } };
      },
      diag(k, c, o) {
        if (!STR.has(o.type)) return null;
        const need = this.need(c), col = j => { const [B, Cc] = sideOf(c.T, j); return sd(B, o) <= TOL && sd(Cc, o) <= TOL; };
        if (need.some(j => col(j) && spans(c.F[j].F, o))) { const r = this.test(k, c); return { good: true, t: D.msg.oneMore(need.length - r.ids.length) }; }
        const i = need.find(col);
        return i == null ? null : D.msg.extMore(sn(i));
      },
      ghost(k, c) { return this.need(c).map(i => { const [B, Cc] = sideOf(c.T, i); return { type: 'line', a: B, b: Cc }; }); }
    },
    perpTo: {
      fit(o, c, P) { return [0, 1, 2].find(i => { const [B, Cc] = sideOf(c.T, i); return sd(P, o) <= TOL && Math.abs(90 - G.lineAngle(dirOf(o), sub(Cc, B))) <= ANG && spans(G.foot(P, B, Cc).F, o); }); },
      test(k, c) { for (const o of c.strs.filter(x => !c.used.has(x.id))) { const i = this.fit(o, c, c.C[k.c]); if (i != null) return { ok: true, ids: [o.id], n: { r: c.C.r, s: sn(i) } }; } return { ok: false }; },
      diag(k, c, o) {
        if (!STR.has(o.type)) return null; const P = c.C[k.c];
        if (sd(P, o) > TOL) return D.msg.throughI(k.c, sd(P, o));
        const a = [0, 1, 2].map(i => G.lineAngle(dirOf(o), sub(...sideOf(c.T, i).reverse()))).reduce((x, y) => Math.abs(90 - y) < Math.abs(90 - x) ? y : x);
        return D.msg.perpSide(a);
      },
      ghost(k, c) { const P = c.C[k.c], [B, Cc] = sideOf(c.T, 0); return [{ type: 'seg', a: P, b: G.foot(P, B, Cc).F }]; }
    },
    circle: {
      target: (k, c) => ({ P: c.C[k.c], r: k.c === 'I' ? c.C.r : c.C.R }),
      test(k, c) { const t = this.target(k, c), o = c.circs.find(q => q.type === 'circle' && dist(q.c, t.P) <= TOL && Math.abs(q.r - t.r) <= TOL); return o ? { ok: true, ids: [o.id], n: { r: o.r } } : { ok: false }; },
      diag(k, c, o) {
        if (!CIRC.has(o.type)) return null; const t = this.target(k, c), m = D.msg;
        if (o.type === 'arc') return m.fullCircle;
        if (dist(o.c, t.P) > TOL) return m.circCentre(k.c, dist(o.c, t.P));
        return o.r > t.r ? m.circBig(k.c, o.r) : m.circSmall(k.c, o.r);
      },
      ghost(k, c) { const t = this.target(k, c); return [{ type: 'circle', c: t.P, r: t.r }]; }
    },
    arcs: {
      test(k, c) {
        const [B, Cc] = sideOf(c.T, k.i), half = dist(B, Cc) / 2;
        const atB = c.circs.filter(o => dist(o.c, B) <= TOL), atC = c.circs.filter(o => dist(o.c, Cc) <= TOL);
        for (const p of atB) for (const q of atC) if (Math.abs(p.r - q.r) <= TOL && p.r > half + .05 && crossings(p, q).length >= 2) return { ok: true, ids: [p.id, q.id], n: { r: p.r, half } };
        return { ok: false };
      },
      diag(k, c, o) {
        if (!CIRC.has(o.type)) return null;
        const [B, Cc] = sideOf(c.T, k.i), nB = N[(k.i + 1) % 3], nC = N[(k.i + 2) % 3], m = D.msg, half = dist(B, Cc) / 2;
        const atB = dist(o.c, B) <= TOL; if (!atB && dist(o.c, Cc) > TOL) return m.arcCentre(nB, nC);
        if (o.r <= half + .05) return m.arcSmall(sn(k.i));
        const others = c.circs.filter(q => q !== o && dist(q.c, atB ? Cc : B) <= TOL);
        if (!others.length) return { good: true, t: m.arcOther(atB ? nC : nB) };
        const q = others[others.length - 1];
        return Math.abs(q.r - o.r) > TOL ? m.arcSame(q.r, o.r) : m.arcCross;
      },
      ghost(k, c) { const [B, Cc] = sideOf(c.T, k.i), r = dist(B, Cc) * .7; return [{ type: 'circle', c: B, r }, { type: 'circle', c: Cc, r }]; }
    },
    ratio: {
      test: (k, c, ti) => st.answers[ti] ? { ok: true, n: { ag: dist(c.T[0], c.C.G), ga: dist(c.C.G, c.M[0]) } } : { ok: false },
      ghost: (k, c) => [{ type: 'mlen', a: c.T[0], b: c.C.G }, { type: 'mlen', a: c.C.G, b: c.M[0] }]
    },
    where: {
      test: (k, c, ti) => st.answers[ti] ? { ok: true, n: { k: ['acute', 'obtuse', 'right'][whereIdx()] } } : { ok: false },
      ghost: (k, c) => [{ type: 'point', p: c.C.H }]
    },
    /* ---- missions ---- */
    // stop 1: the support pin must be at the centroid (the felt tilts toward G otherwise)
    balance: {
      test(k, c) { const p = c.pts.find(o => dist(o.p, c.C.G) <= TOL); return p ? { ok: true, ids: [p.id], labels: { [p.id]: 'G' }, n: { off: dist(p.p, c.C.G) } } : { ok: false }; },
      diag(k, c, o) { if (o.type !== 'point') return null; const d = sub(c.C.G, o.p); return D.msg.tilt(G.len(d), d.x >= 0 ? 'right' : 'left'); },
      ghost: (k, c) => [{ type: 'point', p: c.C.G }]
    },
    // stop 2: a circle with its centre inside that touches all three roads (side lines): gap = distance to the line − radius
    touch: {
      gaps: (o, c) => [0, 1, 2].map(i => G.lineDist(o.c, ...sideOf(c.T, i)) - o.r),
      test(k, c) { const o = c.circs.find(q => q.type === 'circle' && G.pointIn(q.c, c.T) && this.gaps(q, c).every(g => Math.abs(g) <= TOL)); return o ? { ok: true, ids: [o.id], n: { r: o.r, g: this.gaps(o, c) } } : { ok: false }; },
      diag(k, c, o) {
        if (!CIRC.has(o.type)) return null; if (o.type === 'arc') return D.msg.fullCircle;
        if (!G.pointIn(o.c, c.T)) return D.msg.touchIn;
        return D.msg.touch(this.gaps(o, c).map((g, i) => D.msg.touchRow(sn(i), g)));
      },
      ghost: (k, c) => [{ type: 'circle', c: c.C.I, r: c.C.r }]
    },
    // stop 4: the well is fair when its three distances to the auls differ by at most TOL
    fair: {
      d: (p, c) => c.T.map(q => dist(p, q)),
      spread(p, c) { const d = this.d(p, c); return Math.max(...d) - Math.min(...d); },
      test(k, c) { const p = c.pts.find(o => this.spread(o.p, c) <= TOL); return p ? { ok: true, ids: [p.id], labels: { [p.id]: 'O' }, n: { d: this.d(p.p, c) } } : { ok: false }; },
      diag(k, c, o) { return o.type === 'point' ? D.msg.fairOff(this.d(o.p, c), this.spread(o.p, c)) : null; },
      ghost: (k, c) => [{ type: 'point', p: c.C.O }]
    },
    // challenge bonus: one straight line through G, H and O
    euler: {
      test(k, c) { const P3 = [c.C.G, c.C.H, c.C.O], o = c.strs.find(x => P3.every(p => sd(p, x) <= TOL)); return o ? { ok: true, ids: [o.id], n: { hg: dist(c.C.H, c.C.G), go: dist(c.C.G, c.C.O) } } : { ok: false }; },
      diag(k, c, o) { return STR.has(o.type) ? D.msg.eulerOff(sd(c.C.G, o), sd(c.C.H, o), sd(c.C.O, o)) : null; },
      ghost: (k, c) => dist(c.C.O, c.C.H) < .05 ? [{ type: 'point', p: c.C.G }] : [{ type: 'line', a: c.C.O, b: c.C.H }]
    }
  };

  function evaluate() {
    const c = ctx(), list = tasks(), res = [], okMap = {}, labels = {}; let cur = list.length;
    for (let k = 0; k < list.length; k++) {
      c.used = new Set(Object.keys(okMap).map(Number));
      const tk = list[k], r = CHECK[tk.check.k].test(tk.check, c, k);
      res.push(r);
      (r.ids || []).forEach(id => { okMap[id] = famOf(tk); });   // partly done steps are coloured too
      Object.assign(labels, r.labels || {});
      if (!r.ok) { cur = k; break; }
    }
    return { c, res, cur, okMap, labels };
  }

  /* ---------- history ---------- */
  const snapS = () => ({ objs: clone(st.objs), nextId: st.nextId, answers: clone(st.answers) });
  function push() { st.undo.push(snapS()); if (st.undo.length > 300) st.undo.shift(); st.redo = []; }
  function restore(s) { st.objs = s.objs; st.nextId = s.nextId; st.answers = s.answers; st.pend = null; }
  function undo() { if (!st.undo.length || busy) return; st.redo.push(snapS()); restore(st.undo.pop()); changed(null); }
  function redo() { if (!st.redo.length || busy) return; st.undo.push(snapS()); restore(st.redo.pop()); changed(null); }
  function addObj(o) { push(); o.id = st.nextId++; st.objs.push(o); changed(o); }
  function clearAll() { if (!st.objs.length || busy) return; push(); st.objs = []; st.answers = {}; st.pend = null; changed(null); say('info', U.cleared); }
  const say = (kind, html) => { st.msg = { kind, html }; panel(); draw(); };

  function changed(o) {
    st.ver++;
    const before = st.ev ? st.ev.cur : 0, list = tasks();
    if (o && o.type === 'point' && st.mis && list[before] && list[before].check.k === 'balance') st.pin = o.id;   // the support pin of stop 1
    st.ev = evaluate();
    const cur = st.ev.cur;
    if (cur > before) {
      const k = cur - 1, r = st.ev.res[k];
      st.fresh = r.ids || []; st.freshT = performance.now();
      st.msg = { kind: 'ok', html: '✓ ' + list[k].ok(r.n || {}) };
      TL.sound.play('ok');
      if (cur === list.length) finish();
    } else if (cur < before) { st.msg = { kind: 'info', html: U.reopened }; st.finished = false; }
    else if (o && cur < list.length) {
      const tk = list[cur], ch = CHECK[tk.check.k], d = ch.diag ? ch.diag(tk.check, st.ev.c, o) : null;
      if (d) { st.msg = typeof d === 'string' ? { kind: 'bad', html: d } : { kind: d.good ? 'ok' : 'bad', html: d.t }; if (d.good) { st.fresh = [o.id]; st.freshT = performance.now(); } TL.sound.play(st.msg.kind === 'ok' ? 'step' : 'bad'); }
      else if (o.type !== 'mlen' && o.type !== 'mang') st.msg = { kind: 'info', html: U.notNow(tk.t) };
    }
    draw(); panel();
  }

  function finish() {
    if (st.finished) return;
    st.finished = true;
    if (st.chal) {
      st.t1 = performance.now(); clearInterval(timer);
      const n = tasks().length, score = Math.max(0, n - st.hintsUsed), best = TL.store.get().buildBest;
      st.score = score; st.newBest = typeof best !== 'number' || score > best;
      if (st.newBest) TL.store.set('buildBest', score);
      st.msg.html += '<br>' + U.chalDone(score, n, fmtTime(st.t1 - st.t0)) + (st.newBest ? ' ' + U.newBest : '');
      TL.award('euler');                                  // the last challenge step is the Euler line
    } else if (st.mis) {
      st.msg.html = `<b>${U.missionDone}</b><br>` + st.msg.html;
      TL.award('mission', st.mode);
      if (st.hintsUsed === 0) TL.award('noHints');
    } else {
      const d = Object.assign({}, TL.store.get().buildDone || {}); d[st.mode] = true;
      TL.store.set('buildDone', d);
      if (FAMS.every(m => d[m])) { st.allFour = !TL.store.get().build; TL.store.set('build', true); markTab(); }
    }
    modes();
  }
  function markTab() { if (TL.refreshNav) TL.refreshNav(); }

  /* ---------- start, view ---------- */
  function fitView() {
    const C = G.centres(st.T), pts = [...st.T];
    (st.chal ? ['G', 'I', 'H', 'O'] : [{ med: 'G', bis: 'I', alt: 'H', perp: 'O' }[st.mode]]).forEach(k => pts.push(C[k]));
    if (st.mode === 'perp' || st.chal) pts.push(V(C.O.x - C.R, C.O.y - C.R), V(C.O.x + C.R, C.O.y + C.R));
    if (st.mis) pts.push(...st.T.map(p => add(p, mul(unit(sub(p, C.G)), 1.4))));   // room for the auls / labels
    const xs = pts.map(p => p.x), ys = pts.map(p => p.y), pad = 1.9;
    let x0 = Math.min(...xs) - pad, x1 = Math.max(...xs) + pad, y0 = Math.min(...ys) - pad, y1 = Math.max(...ys) + pad;
    if (x1 - x0 < 16) { const m = (x0 + x1) / 2; x0 = m - 8; x1 = m + 8; }
    if (y1 - y0 < 10) { const m = (y0 + y1) / 2; y0 = m - 5; y1 = m + 5; }
    return { x0, y0, ww: x1 - x0, wh: y1 - y0 };
  }
  function start() {
    if (st.started) return;
    st.started = true; st.view = fitView(); st.t0 = performance.now(); cache = null;
    if (st.chal) { clearInterval(timer); timer = setInterval(tick, 1000); }
    st.ev = evaluate(); st.msg = null; draw(); panel();
  }
  function tick() { const el = $('btime'); if (el && st.chal && st.started && !st.finished) el.textContent = fmtTime(performance.now() - st.t0); }

  /* ---------- snapping ---------- */
  function cands() {
    if (cache && cache.ver === st.ver && cache.T === st.T) return cache;
    const T = st.T, pts = T.map((p, i) => ({ p, k: 'v', i }));
    const lines = [0, 1, 2].map(i => { const [a, b] = sideOf(T, i); return { type: 'seg', a, b, side: i }; });
    st.objs.forEach(o => {
      if (o.type === 'point') pts.push({ p: o.p, k: 'pt' });
      else if (STR.has(o.type)) { pts.push({ p: o.a, k: 'end' }); if (o.foot) pts.push({ p: o.foot, k: 'end' }); else if (o.type !== 'ray') pts.push({ p: o.b, k: 'end' }); lines.push(o); }
      else if (CIRC.has(o.type)) { pts.push({ p: o.c, k: 'end' }); lines.push(o); }
    });
    const xs = [];
    for (let i = 0; i < lines.length; i++) for (let j = i + 1; j < lines.length; j++) crossings(lines[i], lines[j]).forEach(p => xs.push({ p, k: 'x' }));
    return (cache = { ver: st.ver, T: st.T, pts, xs, lines });
  }
  function snapAt(p) {
    const s = svg._t.s, c = cands();
    const best = (list, r) => { let b = null, bd = r / s; list.forEach(q => { const d = dist(p, q.p); if (d < bd) { bd = d; b = q; } }); return b; };
    const b = best(c.pts, 16) || best(c.xs, 14); if (b) return b;
    let bo = null, bd = 10 / s;
    c.lines.forEach(o => {
      let q;
      if (STR.has(o.type)) q = G.straightNear(p, o.a, o.b, o.type).q;
      else { q = add(o.c, mul(unit(sub(p, o.c)), o.r)); if (o.type === 'arc' && !G.onArc(o.c, q, o.a0, o.sw)) return; }
      const d = dist(p, q); if (d < bd) { bd = d; bo = { p: q, k: 'on' }; }
    });
    if (bo) return bo;
    const g = V(Math.round(p.x), Math.round(p.y));
    return dist(g, p) < 9 / s ? { p: g, k: 'grid' } : { p, k: 'free' };
  }
  function sideAt(p) { const s = svg._t.s; let bi = -1, bd = 16 / s; [0, 1, 2].forEach(i => { const d = G.straightDist(p, ...sideOf(st.T, i), 'seg'); if (d < bd) { bd = d; bi = i; } }); return bi; }
  function refAt(p) {
    const s = svg._t.s, i = sideAt(p); if (i >= 0) { const [a, b] = sideOf(st.T, i); return { a, b, side: i }; }
    let best = null, bd = 14 / s; st.objs.forEach(o => { if (STR.has(o.type)) { const d = sd(p, o); if (d < bd) { bd = d; best = { a: o.a, b: o.b, obj: o }; } } });
    return best;
  }
  function objAt(p) {
    const s = svg._t.s; let best = null, bd = 14 / s;
    st.objs.forEach(o => {
      let d = 1e9;
      if (o.type === 'point') d = dist(p, o.p);
      else if (STR.has(o.type)) d = sd(p, o);
      else if (o.type === 'circle') d = Math.abs(dist(p, o.c) - o.r);
      else if (o.type === 'arc') { const q = add(o.c, mul(unit(sub(p, o.c)), o.r)); d = G.onArc(o.c, q, o.a0, o.sw) ? dist(p, q) : 1e9; }
      else if (o.type === 'mlen') d = G.straightDist(p, o.a, o.b, 'seg');
      else if (o.type === 'mang') d = Math.min(dist(p, o.v), G.straightDist(p, o.v, o.a, 'seg'), G.straightDist(p, o.v, o.b, 'seg'));
      if (o.type === 'point') d -= 4 / s;   // points win over the line under them
      if (d < bd) { bd = d; best = o; }
    });
    return best;
  }
  // protractor: direction of the ray from vertex v toward the pointer, in whole degrees, with a magnet at half the angle
  function protDir(v, p) {
    const A = st.T[v], [B, Cc] = sideOf(st.T, v), a1 = Math.atan2(B.y - A.y, B.x - A.x), s = normA(Math.atan2(Cc.y - A.y, Cc.x - A.x) - a1), total = Math.abs(s) * 180 / Math.PI;
    let t = normA(Math.atan2(p.y - A.y, p.x - A.x) - a1) * Math.sign(s) * 180 / Math.PI;
    if (t < 0) t = t < -90 - (180 - total) / 2 ? total : 0;
    t = Math.min(total, Math.max(0, Math.round(t)));
    if (Math.abs(t - total / 2) < 1.5) t = total / 2;
    const a = a1 + Math.sign(s) * t * Math.PI / 180;
    return { dir: V(Math.cos(a), Math.sin(a)), p1: t, p2: total - t, total };
  }
  function setsqLine(ref, p) {
    const F = G.straightNear(p, ref.a, ref.b, 'line').q, n = unit(nrm(sub(ref.b, ref.a)));
    return { type: 'line', a: V(p.x, p.y), b: add(p, n), foot: F, ra: V(ref.a.x, ref.a.y), rb: V(ref.b.x, ref.b.y) };
  }
  function arcSweep(pd, p) {
    const a = Math.atan2(p.y - pd.c.y, p.x - pd.c.x);
    pd.sw = Math.max(-2 * Math.PI, Math.min(2 * Math.PI, (pd.sw || 0) + normA(a - (pd.last == null ? pd.a0 : pd.last))));
    pd.last = a; return pd.sw;
  }

  /* ---------- tools ---------- */
  function act(sp, rp) {
    const p = V(sp.p.x, sp.p.y), m = D.msg, t = st.tool, pd = st.pend;
    if (t === 'point') return addObj({ type: 'point', p });
    if (t === 'ruler') {
      if (!pd) { st.pend = { a: p }; return draw(); }
      st.pend = null; if (dist(pd.a, p) < .1) return say('info', m.short);
      return addObj({ type: st.rmode, a: pd.a, b: p });
    }
    if (t === 'compass') {
      if (!pd) {
        if (st.keep && st.opening) { if (st.cmode === 'circle') return addObj({ type: 'circle', c: p, r: st.opening }); st.pend = { c: p, r: st.opening, stage: 2 }; return draw(); }
        st.pend = { c: p, stage: 1 }; return draw();
      }
      if (pd.stage === 1) {
        const r = dist(pd.c, p); if (r < .1) return;
        st.opening = r; opts();
        if (st.cmode === 'circle') { st.pend = null; return addObj({ type: 'circle', c: pd.c, r }); }
        st.pend = { c: pd.c, r, stage: 3, a0: Math.atan2(p.y - pd.c.y, p.x - pd.c.x) }; return draw();
      }
      if (pd.stage === 2) { st.pend = { c: pd.c, r: pd.r, stage: 3, a0: Math.atan2(p.y - pd.c.y, p.x - pd.c.x) }; return draw(); }
      const sw = arcSweep(pd, p); st.pend = null;
      if (Math.abs(sw) < .05) return draw();
      return addObj({ type: 'arc', c: pd.c, r: pd.r, a0: pd.a0, sw });
    }
    if (t === 'fold') { const i = sideAt(rp); return i < 0 ? say('info', m.foldSide) : runFold(i); }
    if (t === 'prot') {
      if (!pd) { if (sp.k !== 'v') return say('info', m.protVertex); st.pend = { v: sp.i }; return draw(); }
      const A = st.T[pd.v], d = protDir(pd.v, rp); st.pend = null;
      return addObj({ type: 'ray', a: V(A.x, A.y), b: add(A, mul(d.dir, 2)) });
    }
    if (t === 'setsq') {
      if (!pd) { const ref = refAt(rp); if (!ref) return say('info', m.setsqRef); st.pend = { ref }; return draw(); }
      st.pend = null; return addObj(setsqLine(pd.ref, p));
    }
    if (t === 'measure') {
      if (!pd) { st.pend = { pts: [p] }; return draw(); }
      if (pd.pts.length === 1) { const a = pd.pts[0]; if (dist(a, p) < .05) return; addObj({ type: 'mlen', a, b: p }); st.pend = { pts: [a, p], id: st.nextId - 1 }; return draw(); }
      const [a, v] = pd.pts, idx = st.objs.findIndex(o => o.id === pd.id); st.pend = null;
      if (idx < 0 || dist(v, p) < .05) return draw();
      push(); st.objs[idx] = { type: 'mang', id: st.objs[idx].id, a, v, b: p }; return changed(st.objs[idx]);
    }
    if (t === 'eraser') { const o = objAt(rp); if (o) { push(); st.objs = st.objs.filter(x => x !== o); changed(null); } }
  }
  function runFold(i) {
    const spec = R.foldSpec(st.T, 'pp', i); spec.col = st.chal ? 'ink' : st.mode;
    let done = false;
    busy = R.fold(svg, st.T, st.view, spec, () => { if (done) return; done = true; busy = null; addObj({ type: 'point', p: mid(...sideOf(st.T, i)), fold: true }); });
  }
  function stopBusy() { if (busy) { busy(); busy = null; } }

  /* ---------- drawing ---------- */
  function previews() {
    const pv = [], hl = [], h = hover && hover.p, pd = st.pend, t = st.tool, fam = famNow();
    let tag = null, hlSide = null, dir = null;
    if (down && down.ext) { const x = down.ext, ob = st.objs.find(o => o.id === x.id); if (ob && raw) { const L = Math.max(x.L0, dot(sub(raw, x.fixed), x.dir)), e = add(x.fixed, mul(x.dir, L)); pv.push({ type: 'seg', a: x.fixed, b: e }); tag = { p: e, text: f2(L) + ' cm' }; dir = x.dir; } return { pv, hl, tag, hlSide, dir }; }
    if (t === 'ruler' && pd && h) { pv.push({ type: st.rmode, a: pd.a, b: h }); tag = { p: h, text: f2(dist(pd.a, h)) + ' cm' }; dir = sub(h, pd.a); }
    if (t === 'compass' && h) {
      if (!pd && st.keep && st.opening) pv.push({ type: 'circle', c: h, r: st.opening });
      else if (pd && pd.stage === 1) { const r = dist(pd.c, h); pv.push({ type: 'circle', c: pd.c, r }, { type: 'seg', a: pd.c, b: h }); tag = { p: h, text: 'r = ' + f2(r) + ' cm' }; }
      else if (pd && pd.stage === 2) { pv.push({ type: 'circle', c: pd.c, r: pd.r, col: 'grid2' }); tag = { p: h, text: 'r = ' + f2(pd.r) + ' cm' }; }
      else if (pd && pd.stage === 3) { pv.push({ type: 'circle', c: pd.c, r: pd.r, col: 'grid2' }, { type: 'arc', c: pd.c, r: pd.r, a0: pd.a0, sw: pd.sw || .001, col: fam }); }
    }
    if (t === 'prot' && pd) {
      const A = st.T[pd.v], [B, Cc] = sideOf(st.T, pd.v), s = svg._t.s;
      pv.push({ type: 'mang', a: B, v: A, b: Cc, rpx: 50, col: fam }, { type: 'point', p: add(A, mul(G.bisDir(st.T, pd.v), 50 / s)), col: fam });
      if (raw) { const d = protDir(pd.v, raw); pv.push({ type: 'ray', a: A, b: add(A, d.dir), col: fam }); tag = { p: raw, text: `${+d.p1.toFixed(1)}° | ${+d.p2.toFixed(1)}°` }; dir = d.dir; }
    }
    if (t === 'setsq') {
      const ref = pd ? pd.ref : raw && refAt(raw);
      if (ref) { if (ref.side != null) hlSide = ref.side; else hl.push(ref.obj); }
      if (pd && h) { const L = setsqLine(pd.ref, h); pv.push(L); tag = { p: h, text: '90°' }; dir = sub(L.b, L.a); }
    }
    if (t === 'measure' && pd && h) {
      if (pd.pts.length === 1) { pv.push({ type: 'seg', a: pd.pts[0], b: h }); tag = { p: h, text: f2(dist(pd.pts[0], h)) + ' cm' }; }
      else { pv.push({ type: 'mang', a: pd.pts[0], v: pd.pts[1], b: h }); tag = { p: h, text: G.angle3(pd.pts[0], pd.pts[1], h).toFixed(1) + '°' }; }
    }
    if (t === 'fold' && raw && !busy) { const i = sideAt(raw); if (i >= 0) hlSide = i; }
    if (t === 'eraser' && raw) { const o = objAt(raw); if (o) hl.push(o); }
    return { pv, hl, tag, hlSide, dir };
  }
  function ghost() {
    if (!st.hints || !st.started || st.finished || !st.ev) return [];
    const k = st.ev.cur, tk = tasks()[k]; if (!tk || (st.hintLv[k] || 0) < 3) return [];
    return CHECK[tk.check.k].ghost(tk.check, st.ev.c);
  }
  function draw() {
    if (busy || !st || !svg) return;
    const ev = st.ev || { okMap: {}, labels: {} }, pv = previews(), age = (performance.now() - st.freshT) / 1000;
    const showSnap = st.started && hover && !['eraser', 'fold'].includes(st.tool) && !(down && down.ext);
    R.board(svg, st.T, { view: st.view, objs: st.objs, ok: ev.okMap, labels: ev.labels, fresh: age < 1.2 ? st.fresh : [], freshAge: age,
      preview: pv.pv, hl: pv.hl, hlSide: pv.hlSide, ghost: ghost(), fam: famNow(), snap: showSnap ? hover : null, tag: pv.tag, drag: !st.started && !st.chal && !st.mis,
      terrain: st.mis ? D.missions[st.mode].terrain : null, felt: feltOpt() });
    live(pv);
  }

  // stop 1: where the felt is pinned and how far it tips (toward the side where G is)
  function feltOpt() {
    if (!(st.mis && st.mode === 'med')) return null;
    const Gp = G.centres(st.T).G, ev = st.ev, list = tasks(), bi = list.findIndex(t => t.check.k === 'balance');
    if (ev && ev.cur > bi) { const id = (ev.res[bi].ids || [])[0], p = st.objs.find(o => o.id === id); return { pin: p ? p.p : Gp, ang: 0, level: true }; }
    const pin = st.pin != null && st.objs.find(o => o.id === st.pin);
    if (!pin) return { pin: null, ang: 0 };
    const d = sub(Gp, pin.p);
    return { pin: pin.p, ang: (d.x >= 0 ? 1 : -1) * Math.min(16, G.len(d) * 9) };
  }

  /* ---------- live numbers ---------- */
  function live(pv) {
    const box = $('blive'); if (!box) return;
    const T = st.T, row = (a, b) => `<div class="row"><span>${a}</span><b>${b}</b></div>`;
    if (!st.started) {
      const K = G.kind(T), C = G.centres(T);
      box.innerHTML = row(U.kind[K.k], `${U.angles}: ${K.A.map(a => a.toFixed(1) + '°').join(' · ')}`) + row(U.sides + ' BC · CA · AB', `${f2(C.a)} · ${f2(C.b)} · ${f2(C.c)} cm`);
      return;
    }
    const P = hover ? hover.p : null;
    if (!P) { box.innerHTML = row(U.pointer, '—'); return; }
    const d = T.map(q => dist(P, q)), s = [0, 1, 2].map(i => G.straightDist(P, ...sideOf(T, i), 'seg')), ni = s.indexOf(Math.min(...s));
    const L = { P, d, s, near: s[ni] < .3, sn: sn(ni), e1: N[(ni + 1) % 3], e2: N[(ni + 2) % 3], p1: dist(T[(ni + 1) % 3], P), p2: dist(P, T[(ni + 2) % 3]) };
    if (pv && pv.dir) { L.dir = pv.dir; L.ang = [0, 1, 2].map(i => G.lineAngle(pv.dir, sub(...sideOf(T, i).reverse()))); }
    if (st.mode === 'med' && st.ev) { const gid = Object.keys(st.ev.labels).find(id => st.ev.labels[id] === 'G'), g = gid && st.objs.find(o => String(o.id) === gid); if (g) { const M0 = mid(T[1], T[2]); L.Gu = { ag: dist(T[0], g.p), ga: dist(g.p, M0) }; } }
    const rows = (st.chal ? D.challenge : D.methods[st.mode]).live(L);
    box.innerHTML = (pv && pv.tag ? row(toolName(), pv.tag.text) : '') + rows.map(r => row(r[0], r[1])).join('');
  }
  const toolName = () => D.tools.find(t => t.id === st.tool).name;

  /* ---------- page ---------- */
  const ICON = {
    point: '<circle cx="12" cy="12" r="4.5" fill="currentColor" stroke="none"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3"/>',
    ruler: '<path d="M3 16.5 16.5 3 21 7.5 7.5 21z"/><path d="M7 12.5l2 2M10 9.5l2 2M13 6.5l2 2"/>',
    compass: '<circle cx="12" cy="4.5" r="1.8"/><path d="M11 6.2 6 21M13 6.2 18 21M8.2 14.5h7.6"/>',
    fold: '<path d="M4 20 12 4l8 16z"/><path d="M12 4v16" stroke-dasharray="2.5 2.5"/>',
    prot: '<path d="M3 18a9 9 0 0 1 18 0z"/><path d="M12 18l5-7"/>',
    setsq: '<path d="M4 20V4l16 16z"/><path d="M8 16v-4.5l4.5 4.5z"/>',
    measure: '<path d="M3 12h18M3 8v8M21 8v8M8 10.5v3M12 10v4M16 10.5v3"/>',
    eraser: '<path d="M4 15.5 13.5 6l5 5-8 8H8z"/><path d="M9 10.5l5 5M8 19h12"/>',
    undo: '<path d="M9 6 4 11l5 5"/><path d="M4 11h10a6 6 0 0 1 0 12h-2"/>',
    redo: '<path d="M15 6l5 5-5 5"/><path d="M20 11H10a6 6 0 0 0 0 12h2"/>',
    clear: '<path d="M4 7h16M9 7V4h6v3M6.5 7l1 13h9l1-13"/>',
    hints: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-4 10.5c.8.8 1 1.6 1 2.5h6c0-.9.2-1.7 1-2.5A6 6 0 0 0 12 3z"/>'
  };
  const icon = k => `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k]}</svg>`;

  const main = $('build');
  main.innerHTML = `<section class="bhero"><div>
    <div class="bhead"><div><p class="crumb" id="bcrumb" hidden></p><h1 id="btitle">${U.title}</h1><p class="mute" id="blead" style="margin:10px 0 0">${U.lead}</p></div><div class="chips" id="bmodes" role="group" aria-label="Construction"></div></div>
    <div class="bgrid">
      <div class="bbox">
        <div class="tools" role="toolbar" aria-label="${U.toolbar}">
          ${D.tools.map(t => `<button type="button" class="tl" data-tool="${t.id}" aria-pressed="false" title="${t.name} (${t.key.toUpperCase()})">${icon(t.id)}<span>${t.name}</span></button>`).join('')}
          <span class="tsep"></span>
          ${['undo', 'redo', 'clear', 'hints'].map(a => `<button type="button" class="tl ta" data-act="${a}" title="${D.acts[a]}${a === 'undo' ? ' (Ctrl+Z)' : a === 'redo' ? ' (Ctrl+Y)' : a === 'hints' ? ' (H)' : ''}"${a === 'hints' ? ' aria-pressed="true"' : ''}>${icon(a)}<span>${D.acts[a]}</span></button>`).join('')}
        </div>
        <div class="bopts" id="bopts"></div>
        <div class="fig"><svg id="board" role="img" aria-label="${U.boardLabel}"></svg></div>
        <p class="btip" id="btip"></p>
      </div>
      <aside class="bpanel" id="bpanel">
        <div id="bp-head"></div>
        <div id="bp-task"></div>
        <div class="bmsg" id="bp-msg" aria-live="polite"></div>
        <div id="bp-hint"></div>
        <div id="bp-end"></div>
        <div id="bp-refl"></div>
        <div id="bp-steps"></div>
        <div><h3 class="bh">${U.live}</h3><div class="rows" id="blive"></div></div>
      </aside>
    </div>
    <p class="keys">${U.keys}</p>
  </div></section>`;
  const svg = $('board');

  function modes() {
    if (st.mis) { $('bmodes').innerHTML = `<a class="btn" href="index.html">${U.backMap}</a><a class="btn" href="${TL.METHODS[st.mode].page}#mission">${U.toStop}</a>`; return; }
    const d = TL.store.get().buildDone || {};
    $('bmodes').innerHTML = FAMS.map(m => `<button type="button" class="chip m-${m}" data-mode="${m}" aria-pressed="${st.mode === m}">${D.methods[m].name}${d[m] ? ' ✓' : ''}</button>`).join('') +
      `<button type="button" class="chip" data-mode="chal" aria-pressed="${st.chal}">${U.challenge}</button>`;
  }
  function opts() {
    const t = st.tool, seg = (k, list) => `<div class="seg2" role="group">${list.map(v => `<button type="button" data-${k}="${v}" aria-pressed="${st[k] === v}">${D.modes[v]}</button>`).join('')}</div>`;
    let h = '';
    if (t === 'ruler') h = seg('rmode', ['seg', 'ray', 'line']);
    if (t === 'compass') h = seg('cmode', ['circle', 'arc']) + `<button type="button" class="tgl" data-keep aria-pressed="${st.keep}">${D.modes.keep}${st.opening ? ': ' + f2(st.opening) + ' cm' : ''}</button>`;
    $('bopts').innerHTML = h; $('bopts').hidden = !h;
    $('btip').textContent = D.tools.find(x => x.id === t).tip;
    document.querySelectorAll('.tl[data-tool]').forEach(b => b.setAttribute('aria-pressed', b.dataset.tool === t));
    document.querySelector('.tl[data-act="hints"]').setAttribute('aria-pressed', st.hints);
  }
  function setTool(id) { if (busy) return; st.tool = id; st.pend = null; opts(); draw(); }

  function panel() {
    const list = tasks(), cur = st.ev ? st.ev.cur : 0, name = st.chal ? U.challenge : st.mis ? U.mission(TL.STOPS[st.mode].n) : D.methods[st.mode].name, best = TL.store.get().buildBest;
    // head
    let head = `<div class="crumb"><span>${name}</span><span>${st.started ? U.stepOf(Math.min(cur + 1, list.length), list.length) : ''}</span></div>`;
    if (st.chal) head += `<div class="bstat"><div><span>${U.time}</span><b id="btime">${st.started ? fmtTime((st.finished ? st.t1 : performance.now()) - st.t0) : '0:00'}</b></div><div><span>${U.hintsUsed}</span><b>${st.hintsUsed}</b></div><div><span>${U.score}</span><b>${st.finished ? st.score : '—'}</b></div></div>` + (typeof best === 'number' ? `<p class="small" style="margin:0">${U.best(best)}</p>` : '');
    if (!st.started) {
      if (st.mis) head += `<p style="margin:0">${TL.STOPS[st.mode].story}</p><p class="small" style="margin:0">${D.missions[st.mode].scale} ${U.tol}</p><div class="bar0"><button type="button" class="btn go" data-start>${U.start}</button></div>`;
      else head += `<p style="margin:0">${st.chal ? U.chalIntro : U.chooseTri}</p>` + (st.chal ? `<p class="small" style="margin:0">${U.kind[G.kind(st.T).k]}</p>` : `<div class="bar0">${Object.keys(U.presets).map(k => `<button type="button" class="btn" data-pre="${k}">${U.presets[k]}</button>`).join('')}</div>`) +
        `<div class="bar0">${st.chal ? `<button type="button" class="btn" data-new>${U.newTri}</button>` : ''}<button type="button" class="btn go" data-start>${st.chal ? U.startChal : U.start}</button></div>`;
    }
    $('bp-head').innerHTML = head;
    // task
    const tk = list[cur];
    let task = '';
    if (st.started && tk && !st.finished) {
      task = `<h3 class="bh">${U.task}</h3><div class="btask"><b>${tk.t}</b><p>${tk.do}</p>`;
      if (tk.input === 'ratio') task += `<form class="ans" id="ansf"><label for="ansi" class="small">${U.answer}</label><div class="ansrow"><input id="ansi" autocomplete="off" inputmode="decimal" placeholder="?:?" value="${R.esc(st.draft)}"><button class="btn go" type="submit">${U.check}</button></div></form>`;
      if (tk.input === 'choice') task += `<div class="opts">${tk.opts.map((o, i) => `<button type="button" class="opt" data-ch="${i}">${o}</button>`).join('')}</div>`;
      task += '</div>';
    }
    $('bp-task').innerHTML = task;
    // message
    const msg = $('bp-msg'); msg.className = 'bmsg' + (st.msg ? ' ' + st.msg.kind : ''); msg.innerHTML = st.msg ? st.msg.html : ''; msg.hidden = !st.msg;
    // hints
    let hint = '';
    if (st.started && tk && !st.finished) {
      const lv = st.hintLv[cur] || 0;
      if (!st.hints) hint = `<p class="small" style="margin:0">${U.noHints}</p>`;
      else {
        const texts = [tk.hint[0], tk.hint[1], U.ghost].slice(0, lv);
        hint = (texts.length ? `<ol class="bhints">${texts.map(t => `<li>${t}</li>`).join('')}</ol>` : '') + (lv < 3 ? `<button type="button" class="btn" data-hint>${icon('hints')}${U.hint(lv + 1)}</button>` : '');
      }
    }
    $('bp-hint').innerHTML = hint;
    // finished
    let end = '';
    if (st.finished) {
      const why = st.chal ? D.challenge.why : st.mis ? D.missions[st.mode].why : D.methods[st.mode].why, i = FAMS.indexOf(st.mode), nxt = st.chal || st.mis ? null : (FAMS[i + 1] || 'chal');
      end = `<div class="bwhy"><h3>${U.why}</h3>${why}</div>${st.allFour ? `<p class="bmsg ok">${U.allFour}</p>` : ''}
        <div class="bar0"><button type="button" class="btn" data-again>${U.again}</button>${nxt ? `<a class="btn go" href="#${nxt}">${U.next}</a>` : ''}${st.chal ? '' : st.mis ? `<a class="btn go" href="index.html">${U.backMap}</a>` : `<a class="btn" href="${TL.METHODS[st.mode].page}">${U.toLesson}</a>`}</div>`;
    } else if (st.started && !st.chal) end = `<div class="bar0"><button type="button" class="btn" data-new>${st.mis ? U.again : U.newTri}</button></div>`;
    $('bp-end').innerHTML = end;
    // reflection after a mission: mounted once, so drawing more does not wipe what the student types
    const rf = $('bp-refl');
    if (st.mis && st.finished && !rf.dataset.m) { rf.dataset.m = st.mode; rf.innerHTML = `<p class="small" style="margin:0 0 8px">${U.reflectLead}</p><div></div>`; TL.reflect.mount(rf.lastChild, st.mode); }
    if (!(st.mis && st.finished) && rf.dataset.m) { delete rf.dataset.m; rf.innerHTML = ''; }
    // steps
    $('bp-steps').innerHTML = st.started ? `<h3 class="bh">${U.steps}</h3><ol class="bsteps">${list.map((t, k) => `<li class="${k < cur ? 'done' : k === cur ? 'on' : ''}"><span>${k < cur ? '✓' : k + 1}</span>${t.t}</li>`).join('')}</ol>` : '';
    live();
  }

  /* ---------- events ---------- */
  $('bpanel').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.pre) { st.T = G.copy(G.PRESETS[b.dataset.pre]); cache = null; draw(); live(); return; }
    if (b.hasAttribute('data-start')) return start();
    if (b.hasAttribute('data-new')) return load(st.key);
    if (b.hasAttribute('data-again')) return load(st.key);
    if (b.hasAttribute('data-hint')) { const k = st.ev.cur; st.hintLv[k] = (st.hintLv[k] || 0) + 1; st.hintsUsed++; panel(); draw(); return; }
    if (b.dataset.ch != null) {
      const k = st.ev.cur, ok = +b.dataset.ch === whereIdx();
      if (ok) { st.answers[k] = true; changed(null); } else say('bad', D.msg.whereBad);
    }
  });
  $('bpanel').addEventListener('input', e => { if (e.target.id === 'ansi') st.draft = e.target.value; });
  $('bpanel').addEventListener('submit', e => {
    if (e.target.id !== 'ansf') return; e.preventDefault();
    const s = st.draft.trim().replace(/\s+/g, '').replace(/,/g, '.'), m = s.match(/^(\d+(?:\.\d+)?)(?:[:/](\d+(?:\.\d+)?))?$/);
    if (!m) return say('bad', D.msg.ratioFormat);
    const x = +m[1] / (m[2] ? +m[2] : 1);
    if (Math.abs(x - 2) < .15) { st.answers[st.ev.cur] = true; changed(null); } else say('bad', D.msg.ratioBad(R.esc(st.draft.trim())));
  });
  document.querySelector('.tools').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.tool) return setTool(b.dataset.tool);
    const a = b.dataset.act;
    if (a === 'undo') undo(); if (a === 'redo') redo(); if (a === 'clear') clearAll();
    if (a === 'hints') { st.hints = !st.hints; opts(); panel(); draw(); }
  });
  $('bopts').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.rmode) st.rmode = b.dataset.rmode;
    if (b.dataset.cmode) st.cmode = b.dataset.cmode;
    if (b.hasAttribute('data-keep')) st.keep = !st.keep;
    st.pend = null; opts(); draw();
  });
  $('bmodes').addEventListener('click', e => { const b = e.target.closest('[data-mode]'); if (b) location.hash = b.dataset.mode; });

  const toW = e => { const r = svg.getBoundingClientRect(), t = svg._t; return V((e.clientX - r.left - t.ox) / t.s, (e.clientY - r.top - t.oy) / t.s); };
  svg.addEventListener('pointerdown', e => {
    if (busy || !svg._t || (e.button && e.button !== 0)) return;
    const p = toW(e); raw = p;
    if (!st.started) {
      if (!st.chal && !st.mis) { let bi = -1, bd = 26 / svg._t.s; st.T.forEach((q, i) => { const d = dist(p, q); if (d < bd) { bd = d; bi = i; } }); if (bi >= 0) { dragV = bi; try { svg.setPointerCapture(e.pointerId); } catch (_) {} e.preventDefault(); return; } }
      start();
    }
    if (st.finished && !st.chal) { /* keep drawing freely after finishing */ }
    hover = snapAt(p);
    down = { x: e.clientX, y: e.clientY, had: !!st.pend, sp: hover };
    try { svg.setPointerCapture(e.pointerId); } catch (_) {}
    e.preventDefault();
    if (st.tool === 'ruler' && !st.pend) down.extSeg = st.objs.find(o => o.type === 'seg' && (dist(o.a, hover.p) < 1e-9 || dist(o.b, hover.p) < 1e-9));
    act(hover, p);
  });
  svg.addEventListener('pointermove', e => {
    if (busy || !svg._t) return;
    const p = toW(e); raw = p;
    if (dragV >= 0) {
      const q = V(Math.max(.6, Math.min(19.4, Math.round(p.x * 2) / 2)), Math.max(.6, Math.min(12, Math.round(p.y * 2) / 2))), old = st.T[dragV];
      st.T = st.T.map((x, i) => i === dragV ? q : x); if (G.centres(st.T).area < 3) st.T[dragV] = old;
      cache = null; draw(); return;
    }
    if (down && down.extSeg && !down.ext && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 12) {
      const s = down.extSeg, atA = dist(s.a, down.sp.p) < 1e-9, fixed = atA ? s.b : s.a, endP = atA ? s.a : s.b, dir = unit(sub(endP, fixed));
      if (dot(unit(sub(p, endP)), dir) > Math.cos(Math.PI / 12)) { down.ext = { id: s.id, key: atA ? 'a' : 'b', fixed, dir, L0: dist(fixed, endP) }; st.pend = null; }
    }
    hover = down && down.ext ? null : snapAt(p);
    if (st.tool === 'compass' && st.pend && st.pend.stage === 3) arcSweep(st.pend, hover.p);
    draw();
  });
  const up = e => {
    if (dragV >= 0) { dragV = -1; draw(); return; }
    if (!down) return;
    const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y) > 10, p = toW(e), d0 = down; down = null;
    if (d0.ext) {
      const x = d0.ext, L = Math.max(x.L0, dot(sub(p, x.fixed), x.dir)), ob = st.objs.find(o => o.id === x.id);
      if (ob && L > x.L0 + .05) { push(); ob[x.key] = add(x.fixed, mul(x.dir, L)); changed(ob); } else draw();
      return;
    }
    if (moved && st.pend && !d0.had && e.type === 'pointerup') { hover = snapAt(p); act(hover, p); }
    draw();
  };
  svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
  svg.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && !down) { hover = null; raw = null; draw(); } });

  document.addEventListener('keydown', e => {
    if (e.target.closest && e.target.closest('input,textarea,select')) return;
    const k = e.key.toLowerCase(), mod = e.ctrlKey || e.metaKey;
    if (mod && k === 'z') { e.preventDefault(); return e.shiftKey ? redo() : undo(); }
    if (mod && k === 'y') { e.preventDefault(); return redo(); }
    if (mod || e.altKey) return;
    if (k === 'escape') { if (st.pend) { st.pend = null; draw(); } return; }
    if (k === 'h') { st.hints = !st.hints; opts(); panel(); draw(); return; }
    const tl = D.tools.find(t => t.key === k); if (tl) setTool(tl.id);
  });

  function load(key) {
    stopBusy(); clearInterval(timer);
    st = fresh(key); hover = null; down = null; dragV = -1; cache = null;
    main.className = 'page' + (st.chal ? '' : ' m-' + st.mode);
    const stop = st.mis && TL.STOPS[st.mode];
    $('btitle').textContent = stop ? stop.title : U.title;
    $('blead').innerHTML = stop ? stop.mission : U.lead;
    $('bcrumb').hidden = !stop; $('bcrumb').textContent = stop ? U.mission(stop.n) + ' · ' + TL.METHODS[st.mode].name : '';
    const top = document.querySelector('.ptitle'); if (top) top.textContent = stop ? stop.title : 'Build it';
    modes(); opts(); panel(); draw();
  }
  const fromHash = () => { const h = location.hash.slice(1); return FAMS.includes(h) || h === 'chal' || (h.startsWith('mis-') && FAMS.includes(h.slice(4))) ? h : 'med'; };
  window.addEventListener('hashchange', () => { const m = fromHash(); if (!st || m !== st.key) load(m); });
  new ResizeObserver(() => draw()).observe(svg);
  load(fromHash());
})();
