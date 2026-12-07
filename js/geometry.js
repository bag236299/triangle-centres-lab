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
    equi: [V(5.5, 10.4), V(14.5, 10.4), V(10, 2.606)]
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

  TL.geo = { V, sub, add, mul, dot, len, dist, mid, unit, nrm, centres, ang, angle3, foot, bisFoot, kind, lineDist, pointIn, clip, PRESETS, SMALL, copy };
  TL.N = ['A', 'B', 'C'];
  TL.FT = ['A₁', 'B₁', 'C₁'];
  TL.METHODS = {
    med:  { name: 'Medians', one: 'median', centre: 'Centroid', pt: 'G', page: 'medians.html' },
    bis:  { name: 'Angle bisectors', one: 'angle bisector', centre: 'Incentre', pt: 'I', page: 'angle-bisectors.html' },
    alt:  { name: 'Altitudes', one: 'altitude', centre: 'Orthocentre', pt: 'H', page: 'altitudes.html' },
    perp: { name: 'Perpendicular bisectors', one: 'perpendicular bisector', centre: 'Circumcentre', pt: 'O', page: 'perpendicular-bisectors.html' }
  };
})();
