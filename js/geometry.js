/* geometry.js — pure maths for triangles. No drawing here. */
window.TL = window.TL || {};
(function () {
  const V = (x, y) => ({ x, y });
  const sub = (p, q) => V(p.x - q.x, p.y - q.y);
  const add = (p, q) => V(p.x + q.x, p.y + q.y);
  const mul = (p, k) => V(p.x * k, p.y * k);
  const dot = (p, q) => p.x * q.x + p.y * q.y;
  const len = p => Math.hypot(p.x, p.y);
  const dist = (p, q) => len(sub(p, q));
  const mid = (p, q) => mul(add(p, q), 0.5);
  const unit = p => { const l = len(p) || 1; return mul(p, 1 / l); };
  const nrm = p => V(-p.y, p.x);

  // All four centres + useful sizes. a = BC, b = CA, c = AB.
  function centres(T) {
    const [A, B, C] = T;
    const a = dist(B, C), b = dist(C, A), c = dist(A, B);
    const G = mul(add(add(A, B), C), 1 / 3);
    const I = mul(add(add(mul(A, a), mul(B, b)), mul(C, c)), 1 / (a + b + c));
    const d = 2 * (A.x * (B.y - C.y) + B.x * (C.y - A.y) + C.x * (A.y - B.y));
    const q = p => p.x * p.x + p.y * p.y;
    const O = V(
      (q(A) * (B.y - C.y) + q(B) * (C.y - A.y) + q(C) * (A.y - B.y)) / d,
      (q(A) * (C.x - B.x) + q(B) * (A.x - C.x) + q(C) * (B.x - A.x)) / d
    );
    const H = sub(add(add(A, B), C), mul(O, 2)); // Euler: OH = OA + OB + OC
    const area = Math.abs(d) / 4;
    return { a, b, c, G, I, O, H, area, r: (2 * area) / (a + b + c), R: dist(O, A) };
  }

  const angle3 = (p, v, q) => {
    const u = sub(p, v), w = sub(q, v);
    return Math.acos(Math.max(-1, Math.min(1, dot(u, w) / len(u) / len(w)))) * 180 / Math.PI;
  };
  const ang = (T, i) => angle3(T[(i + 1) % 3], T[i], T[(i + 2) % 3]);
  const foot = (p, q, r) => { const d = sub(r, q), t = dot(sub(p, q), d) / dot(d, d); return { F: add(q, mul(d, t)), t }; };
  // point where the bisector from vertex i hits the opposite side
  const bisFoot = (T, i) => {
    const A = T[i], B = T[(i + 1) % 3], C = T[(i + 2) % 3], ab = dist(A, B), ac = dist(A, C);
    return add(B, mul(sub(C, B), ab / (ab + ac)));
  };
  function kind(T) {
    const A = [0, 1, 2].map(i => ang(T, i)), m = Math.max(...A);
    const equi = Math.max(...A) - Math.min(...A) < 0.6;
    return { A, k: equi ? 'equilateral' : Math.abs(m - 90) < 0.6 ? 'right' : m > 90 ? 'obtuse' : 'acute' };
  }
  const lineDist = (p, a, b) => { const d = sub(b, a); if (len(d) < 1e-6) return dist(p, a); return Math.abs(d.x * (p.y - a.y) - d.y * (p.x - a.x)) / len(d); };
  function pointIn(p, T) {
    const s = (a, b, c) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
    const d = [s(T[0], T[1], p), s(T[1], T[2], p), s(T[2], T[0], p)];
    return !(d.some(x => x < -1e-6) && d.some(x => x > 1e-6));
  }
  // keep the part of a polygon on the same side of line (P0, dir) as point ref
  function clip(poly, P0, dir, ref) {
    const side = p => dir.x * (p.y - P0.y) - dir.y * (p.x - P0.x);
    const k = Math.sign(side(ref)) || 1, out = [];
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i], b = poly[(i + 1) % poly.length], da = side(a) * k, db = side(b) * k;
      if (da >= 0) out.push(a);
      if (da * db < 0) { const t = da / (da - db); out.push(add(a, mul(sub(b, a), t))); }
    }
    return out;
  }

  // Ready-made triangles. Big stage world = 20 x 12.6 units, small pictures = 12 x 8.2 units.
  const PRESETS = {
    acute: [V(5, 10.5), V(15.5, 10), V(9, 2)],
    right: [V(4, 10.5), V(14, 10.5), V(4, 3)],
    obtuse: [V(3, 10), V(17, 10), V(6, 6.5)],      // H stays on screen
    obtuse2: [V(4, 5.5), V(16, 5.5), V(8, 2.6)],   // O stays on screen
    equi: [V(5.5, 10.4), V(14.5, 10.4), V(10, 2.606)],
    // mission triangles (Build it board, 20 x 12.6 world)
    felt: [V(4, 10.6), V(16, 9.6), V(8.5, 2.2)],     // stop 1: the felt piece
    roads: [V(3.5, 10.2), V(16.5, 10.8), V(11, 2.4)], // stop 2: three roads
    peak: [V(2.5, 10.5), V(17.5, 10.5), V(7, 5.5)],   // stop 3: obtuse at the peak C, H above the peak
    auls: [V(3.5, 9.8), V(16, 10.4), V(8, 2.4)]       // stop 4: three villages
  };
  const SMALL = {
    a: [V(1.4, 7), V(10.6, 6.6), V(4.6, 1.1)],
    b: [V(1.2, 6.8), V(9.8, 7.2), V(7.6, 1.0)],
    c: [V(1.6, 7.2), V(10.8, 7.0), V(6.0, 0.9)],
    obt: [V(1.2, 6.4), V(10.8, 6.4), V(4.2, 3.2)],
    obt2: [V(2.4, 3.3), V(9.6, 3.3), V(4.8, 1.56)],
    right: [V(2, 7.2), V(9.5, 7.2), V(2, 1.2)]
  };
  const copy = T => T.map(p => ({ x: p.x, y: p.y }));

  /* ---- helpers for the "Build it" board ----
     A straight object is (a, b, kind): kind 'seg' = from a to b, 'ray' = from a through b, 'line' = both ways. */
  const inRange = (t, kind, slack = 0) => kind === 'line' || (t >= -slack && (kind === 'ray' || t <= 1 + slack));
  // closest point of a straight object to p, and its parameter t (a = 0, b = 1)
  function straightNear(p, a, b, kind) {
    const d = sub(b, a), L = dot(d, d);
    if (L < 1e-12) return { q: a, t: 0 };
    let t = dot(sub(p, a), d) / L;
    if (kind === 'seg') t = Math.max(0, Math.min(1, t)); else if (kind === 'ray') t = Math.max(0, t);
    return { q: add(a, mul(d, t)), t };
  }
  const straightDist = (p, a, b, kind) => dist(p, straightNear(p, a, b, kind).q);
  // does the object reach far enough to contain the foot of p on its line? (slack in cm)
  function spans(p, a, b, kind, slack = 0) {
    const d = sub(b, a), L = len(d); if (L < 1e-9) return false;
    return inRange(dot(sub(p, a), d) / (L * L), kind, slack / L);
  }
  // angle between two directions, read as lines: 0..90 degrees
  const lineAngle = (u, v) => Math.acos(Math.min(1, Math.abs(dot(unit(u), unit(v))))) * 180 / Math.PI;
  // crossing point of two straight objects, or null
  function straightX(a1, b1, k1, a2, b2, k2) {
    const d1 = sub(b1, a1), d2 = sub(b2, a2), den = d1.x * d2.y - d1.y * d2.x;
    if (Math.abs(den) < 1e-9) return null;
    const w = sub(a2, a1), t = (w.x * d2.y - w.y * d2.x) / den, u = (w.x * d1.y - w.y * d1.x) / den;
    return inRange(t, k1, 1e-9) && inRange(u, k2, 1e-9) ? add(a1, mul(d1, t)) : null;
  }
  // crossing points of a circle (c, r) and a straight object
  function circleLineX(c, r, a, b, kind) {
    const d = sub(b, a), f0 = sub(a, c), A = dot(d, d), B = 2 * dot(f0, d), D = B * B - 4 * A * (dot(f0, f0) - r * r);
    if (D < 0 || A < 1e-12) return [];
    const s = Math.sqrt(D);
    return [(-B - s) / (2 * A), (-B + s) / (2 * A)].filter(t => inRange(t, kind, 1e-9)).map(t => add(a, mul(d, t)));
  }
  // crossing points of two circles
  function circleX(c1, r1, c2, r2) {
    const d = dist(c1, c2);
    if (d < 1e-9 || d > r1 + r2 + 1e-9 || d < Math.abs(r1 - r2) - 1e-9) return [];
    const a = (r1 * r1 - r2 * r2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, r1 * r1 - a * a));
    const u = unit(sub(c2, c1)), m = add(c1, mul(u, a)), n = nrm(u);
    return h < 1e-9 ? [m] : [add(m, mul(n, h)), sub(m, mul(n, h))];
  }
  // is the point p of a circle inside the arc that starts at angle a0 and turns by sw (radians, + or -)?
  function onArc(c, p, a0, sw) {
    let t = Math.atan2(p.y - c.y, p.x - c.x) - a0;
    if (sw < 0) t = -t;
    t = ((t % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
    return t <= Math.abs(sw) + 1e-6 || t >= 2 * Math.PI - 1e-6;
  }
  // direction of the bisector of the angle at vertex i (points into the triangle)
  const bisDir = (T, i) => unit(add(unit(sub(T[(i + 1) % 3], T[i])), unit(sub(T[(i + 2) % 3], T[i]))));
  // random triangle of a given kind inside the 20 x 12.6 world, with all four centres near the board
  function randomTri(want, rnd = Math.random) {
    const R = (a, b) => a + rnd() * (b - a);
    for (let n = 0; n < 4000; n++) {
      let T;
      if (want === 'right') {
        const A = V(R(3, 17), R(2.5, 10)), th = R(0, 2 * Math.PI), u = V(Math.cos(th), Math.sin(th));
        T = [A, add(A, mul(u, R(4.5, 9))), add(A, mul(nrm(u), R(4, 7.5)))];
      } else T = [V(R(1.5, 18.5), R(1.5, 11.1)), V(R(1.5, 18.5), R(1.5, 11.1)), V(R(1.5, 18.5), R(1.5, 11.1))];
      if (T.some(p => p.x < 1.2 || p.x > 18.8 || p.y < 1.2 || p.y > 11.4)) continue;
      const K = kind(T), C = centres(T), mn = Math.min(...K.A), mx = Math.max(...K.A);
      if (C.area < 16 || mn < 24) continue;
      if (want === 'acute' && !(K.k === 'acute' && mx < 82)) continue;
      if (want === 'right' && K.k !== 'right') continue;
      if (want === 'obtuse' && !(K.k === 'obtuse' && mx > 98 && mx < 125)) continue;
      if ([C.H, C.O].some(p => p.x < -4 || p.x > 24 || p.y < -4 || p.y > 16.6)) continue;
      if (want === 'right') { const i = K.A.findIndex(a => Math.abs(a - 90) < 0.6); return [0, 1, 2].map(k => T[(i + k) % 3]); }
      return T;
    }
    return copy(PRESETS[want === 'right' ? 'right' : want === 'obtuse' ? 'obtuse' : 'acute']);
  }

  TL.geo = { V, sub, add, mul, dot, len, dist, mid, unit, nrm, centres, ang, angle3, foot, bisFoot, kind, lineDist, pointIn, clip, PRESETS, SMALL, copy,
    straightNear, straightDist, spans, lineAngle, straightX, circleLineX, circleX, onArc, bisDir, randomTri };
  TL.N = ['A', 'B', 'C'];
  TL.FT = ['A₁', 'B₁', 'C₁'];
  TL.METHODS = {
    med:  { name: 'Medians', one: 'median', centre: 'Centroid', pt: 'G', page: 'medians.html' },
    bis:  { name: 'Angle bisectors', one: 'angle bisector', centre: 'Incentre', pt: 'I', page: 'angle-bisectors.html' },
    alt:  { name: 'Altitudes', one: 'altitude', centre: 'Orthocentre', pt: 'H', page: 'altitudes.html' },
    perp: { name: 'Perpendicular bisectors', one: 'perpendicular bisector', centre: 'Circumcentre', pt: 'O', page: 'perpendicular-bisectors.html' }
  };
})();
