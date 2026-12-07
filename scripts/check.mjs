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
console.log(fails ? `${fails} check(s) failed` : 'All geometry checks passed');
process.exit(fails ? 1 : 0);
