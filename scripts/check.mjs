// Quick self-check of the maths: the four centres must satisfy their rules.
import { readFileSync } from 'node:fs';
globalThis.window = globalThis;
eval(readFileSync('js/geometry.js', 'utf8'));
const G = window.TL.geo;
let fails = 0;
const ok = (name, cond) => { if (!cond) { fails++; console.log('FAIL', name); } };
for (const [name, T] of Object.entries(G.PRESETS)) {
  const C = G.centres(T);
  ok(name + ' O equidistant', Math.abs(G.dist(C.O, T[0]) - G.dist(C.O, T[1])) < 1e-9 && Math.abs(G.dist(C.O, T[1]) - G.dist(C.O, T[2])) < 1e-9);
  ok(name + ' G splits median 2:1', Math.abs(G.dist(T[0], C.G) - 2 * G.dist(C.G, G.mid(T[1], T[2]))) < 1e-9);
  for (let i = 0; i < 3; i++) ok(name + ' I equal distance to side ' + i, Math.abs(G.lineDist(C.I, T[(i + 1) % 3], T[(i + 2) % 3]) - C.r) < 1e-9);
  const BC = G.sub(T[2], T[1]); ok(name + ' AH perpendicular to BC', Math.abs(G.dot(G.sub(C.H, T[0]), BC)) < 1e-9);
  ok(name + ' Euler HG = 2GO', Math.abs(G.dist(C.H, C.G) - 2 * G.dist(C.G, C.O)) < 1e-9);
}
// helpers used by the "Build it" board
const V = G.V, near = (p, q) => G.dist(p, q) < 1e-9;
ok('straightX lines cross', near(G.straightX(V(0, 0), V(2, 2), 'seg', V(0, 2), V(2, 0), 'seg'), V(1, 1)));
ok('straightX segments miss', G.straightX(V(0, 0), V(1, 1), 'seg', V(3, 0), V(3, 5), 'seg') === null);
ok('straightX ray reaches', near(G.straightX(V(0, 0), V(1, 1), 'ray', V(3, 0), V(3, 5), 'seg'), V(3, 3)));
ok('circleX two points', G.circleX(V(0, 0), 5, V(8, 0), 5).length === 2 && G.circleX(V(0, 0), 5, V(8, 0), 5).every(p => near(p, V(4, 3)) || near(p, V(4, -3))));
ok('circleLineX', G.circleLineX(V(0, 0), 5, V(-10, 3), V(10, 3), 'seg').length === 2);
ok('onArc inside / outside', G.onArc(V(0, 0), V(0, 5), 0, Math.PI) && !G.onArc(V(0, 0), V(0, -5), 0, Math.PI) && G.onArc(V(0, 0), V(0, -5), 0, -Math.PI));
ok('spans foot', G.spans(V(5, 1), V(0, 0), V(1, 0), 'ray') && !G.spans(V(5, 1), V(0, 0), V(1, 0), 'seg'));
for (const [name, T] of Object.entries(G.PRESETS)) for (let i = 0; i < 3; i++) {
  const d = G.bisDir(T, i), A = T[i];
  ok(name + ' bisDir halves angle ' + i, Math.abs(G.angle3(T[(i + 1) % 3], A, G.add(A, d)) - G.angle3(G.add(A, d), A, T[(i + 2) % 3])) < 1e-9);
}
for (const want of ['acute', 'right', 'obtuse']) for (let n = 0; n < 30; n++) {
  const T = G.randomTri(want), k = G.kind(T).k;
  ok('randomTri ' + want, k === want || (want === 'acute' && k === 'equilateral'));
}
console.log(fails ?`${fails} check(s) failed` : 'All geometry checks passed');
process.exit(fails ? 1 : 0);
