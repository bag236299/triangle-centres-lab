/* test.js — the Final Camp: the same 12 picture questions, in 4 camp-fire rounds of 3.
   Every right answer feeds the fire. Results: a journal page with badges, bars by topic and a review.
   Pictures are drawn in one colour so the colour does not give the answer away. Best score: testBest. */
(function () {
  const G = TL.geo, R = TL.render, S = G.SMALL, box = document.getElementById('test');
  const NAMES = ['Medians', 'Angle bisectors', 'Altitudes', 'Perpendicular bisectors'];
  const CEN = ['Centroid', 'Incentre', 'Orthocentre', 'Circumcentre'];
  const L3 = p => [p + 0, p + 1, p + 2];
  const P = (T, m, show, extra = {}) => R.pic(T, Object.assign({ m, show, mono: true }, extra));
  const bank = () => [
    { t: 'med', q: 'Which lines are drawn here?', pic: P(S.b, 'med', [...L3('mid'), ...L3('line')]), o: NAMES, a: 0, w: 'Each line ends at the midpoint of a side (see the equal marks): medians.' },
    { t: 'bis', q: 'Which lines are drawn here?', pic: P(S.a, 'bis', [...L3('arc'), ...L3('line')]), o: NAMES, a: 1, w: 'The arcs show each angle cut into two equal parts: angle bisectors.' },
    { t: 'alt', q: 'Which lines are drawn here?', pic: P(S.c, 'alt', L3('line')), o: NAMES, a: 2, w: 'Each line meets a side at 90° (little squares) and starts at a vertex: altitudes.' },
    { t: 'perp', q: 'Which lines are drawn here?', pic: P(S.b, 'perp', [...L3('mid'), ...L3('line')]), o: NAMES, a: 3, w: 'Through the midpoints at 90°, not from the vertices: perpendicular bisectors.' },
    { t: 'alt', q: 'Which picture shows the altitudes?', o: ['med', 'bis', 'alt', 'perp'].map(m => ({ pic: P(S.a, m, [...L3('line'), ...(m === 'bis' ? L3('arc') : []), ...(m === 'perp' || m === 'med' ? L3('mid') : [])], { label: 'option' }) })), a: 2, w: 'Altitudes start at a vertex and meet the opposite side at 90°.' },
    { t: 'med', q: 'Which picture shows the medians?', o: ['perp', 'alt', 'med', 'bis'].map(m => ({ pic: P(S.c, m, [...L3('line'), ...(m === 'bis' ? L3('arc') : []), ...(m === 'perp' || m === 'med' ? L3('mid') : [])], { label: 'option' }) })), a: 2, w: 'Medians join each vertex to the midpoint of the opposite side.' },
    { t: 'perp', q: 'What is this meeting point called?', pic: P(S.a, 'perp', [...L3('line'), ...L3('mid'), 'centre', 'circle', 'radii']), o: CEN, a: 3, w: 'Perpendicular bisectors meet at the circumcentre; its circle passes through the vertices.' },
    { t: 'bis', q: 'What is this meeting point called?', pic: P(S.c, 'bis', [...L3('line'), 'centre', 'circle']), o: CEN, a: 1, w: 'The circle inside touches all three sides, so its centre is the incentre.' },
    { t: 'alt', q: 'Where is the orthocentre of this triangle?', pic: P(S.obt, null, []), o: ['Inside', 'Outside', 'On a vertex', 'On a side'], a: 1, w: 'The triangle is obtuse, so its altitudes meet outside.' },
    { t: 'med', q: 'AG = 8 cm. How long is the whole median AA₁?', pic: P(S.a, 'med', ['mid0', 'line0', 'centre', 'ratio']), o: ['12 cm', '16 cm', '10 cm', '4 cm'], a: 0, w: 'AG is 2 parts = 8 cm, so 1 part = 4 cm. Whole median = 3 parts = 12 cm.' },
    { t: 'perp', q: 'Which point is the same distance from A, B and C?', pic: P(S.obt, null, ['euler']), o: ['O', 'I', 'G', 'H'], a: 0, w: 'O, the circumcentre, is equally far from the three vertices.' },
    { t: 'bis', q: 'Angle B is 64°. The bisector from B makes each half…', pic: P(S.a, 'bis', ['arc1', 'line1']), o: ['32°', '64°', '128°', '90°'], a: 0, w: 'Halve the angle: 64 ÷ 2 = 32°.' }
  ];
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const ROUND = 3, esc = R.esc, O = TL.orn;
  let Q = [], i = 0, ans = [];
  const score = () => ans.filter(Boolean).length;

  // camp fire: logs, flames that grow with the score (level 0..1), a ring of stones
  function fire(level, size = 150) {
    const k = .35 + .65 * Math.max(0, Math.min(1, level)), fl = (sx, h, c, cls) => `<path class="${cls}" d="M${sx} 0C${sx - 14 * k} ${-8 * k} ${sx - 12 * k} ${-30 * k} ${sx - 2} ${-h * k}C${sx + 2} ${-30 * k * .7} ${sx + 12 * k} ${-26 * k} ${sx + 12 * k} ${-12 * k}C${sx + 12 * k} ${-4 * k} ${sx + 6} 0 ${sx} 0Z" fill="${c}"/>`;
    return `<svg class="fire" width="${size}" height="${size * .8}" viewBox="-60 -84 120 96" aria-hidden="true" focusable="false">
      <ellipse cx="0" cy="4" rx="${30 + 20 * k}" ry="${7 + 4 * k}" fill="var(--sun)" opacity="${(.12 + .25 * k).toFixed(2)}"/>
      ${[-40, -27, -12, 4, 20, 34].map((x, n) => `<ellipse cx="${x + 3}" cy="${n % 2 ? 6 : 3}" rx="8" ry="5" fill="var(--rock)" stroke="var(--rock2)"/>`).join('')}
      <path d="M-30 4L30 -6M-30 -6L30 4" stroke="var(--camel-d)" stroke-width="7" stroke-linecap="round"/>
      ${fl(-10, 52, 'var(--felt)', 'fl1')}${fl(8, 64, 'var(--felt)', 'fl2')}${fl(0, 44, 'var(--sun)', 'fl3')}${fl(-2, 26, '#fff3c4', 'fl4')}
    </svg>`;
  }

  function start() {
    const best = TL.store.get().testBest, r = TL.route(TL.store.get());
    const left = TL.STOP_ORDER.filter((m, k) => !r.done[k]);
    box.innerHTML = `<div class="tstart camp orn-c"><div><p class="crumb">Final Camp · the test</p><h1>Sit by the camp fire</h1>
      ${r.camp ? '' : `<p class="lockmsg">${O.lock(16)} The camp opens after all four stops. Still to do: ${left.map(m => `<a href="${TL.METHODS[m].page}">${TL.STOPS[m].title}</a>`).join(', ')}. You can practise here anyway.</p>`}
      <p style="margin-top:14px;font-size:17px">4 rounds of 3 picture questions about medians, angle bisectors, altitudes and perpendicular bisectors. Every right answer makes the fire bigger. The pictures are all one colour, so look at the shape, not the colour.</p>
      ${best != null ? `<p class="small">Your best so far: ${best} / 12</p>` : ''}
      <button class="btn go" id="go" type="button">${r.camp ? 'Light the fire →' : 'Practise anyway →'}</button></div>
      <div class="tfire">${fire(best != null ? best / 12 : .15, 220)}</div></div>`;
    document.getElementById('go').onclick = () => {
      Q = shuffle(bank()).map(q => { const idx = shuffle(q.o.map((_, k) => k)); return { ...q, o: idx.map(k => q.o[k]), a: idx.indexOf(q.a) }; });
      i = 0; ans = []; ask();
    };
  }
  function ask() {
    const rd = Math.floor(i / ROUND), inR = i % ROUND;
    box.innerHTML = `<div class="tq"><div class="tround"><div><p class="crumb">Round ${rd + 1} of 4 · question ${inR + 1} of ${ROUND}</p>
        <div class="tbar"><span>${i + 1} / ${Q.length}</span><div class="meter"><i style="width:${(i / Q.length) * 100}%"></i></div></div></div>
        <div class="tfire" aria-label="Fire: ${score()} right answers so far" role="img">${fire(score() / 12, 96)}</div></div>
      <div id="qslot"></div>
      <div class="next" style="margin-top:14px"><span class="small">Pick an answer, then continue.</span><button class="btn go" id="nx" type="button" disabled>${i === Q.length - 1 ? 'See the journal page' : inR === ROUND - 1 ? 'End the round →' : 'Next question →'}</button></div></div>`;
    TL.quiz.mount(document.getElementById('qslot'), [Q[i]], s => { ans[i] = s === 1; TL.sound.play(s === 1 ? 'ok' : 'bad'); const nx = document.getElementById('nx'); nx.disabled = false; nx.focus(); });
    document.getElementById('nx').onclick = () => { i++; if (i >= Q.length) results(); else if (i % ROUND === 0) roundEnd(); else ask(); };
    box.scrollIntoView({ block: 'start' });
  }
  function roundEnd() {
    const rd = i / ROUND, got = ans.slice(i - ROUND, i).filter(Boolean).length;
    TL.sound.play('fire');
    box.innerHTML = `<div class="tq"><div class="rend orn-c"><div class="tfire">${fire(score() / 12, 200)}</div>
      <p class="crumb">Round ${rd} of 4 finished</p><h2>${got} of ${ROUND} right</h2>
      <p>${got === ROUND ? 'The fire roars! Every answer fed it.' : got ? 'The fire grows. Keep going.' : 'The fire is low. Look closely at the shapes in the next round.'} So far: ${score()} / ${i}.</p>
      <button class="btn go" id="nr" type="button">Round ${rd + 1} →</button></div></div>`;
    document.getElementById('nr').onclick = ask; document.getElementById('nr').focus();
    box.scrollIntoView({ block: 'start' });
  }
  function results() {
    const sc = score(), prev = TL.store.get().testBest;
    if (prev == null || sc > prev) TL.store.set('testBest', sc);
    if (TL.refreshNav) TL.refreshNav();
    TL.sound.play('fire');
    const r = TL.route(TL.store.get());
    const msg = sc >= 11 ? 'Excellent. You really know your triangle centres: the whole camp is warm.' : sc >= 8 ? 'Good work. Look at the topics below with a lower bar.' : 'Keep going. Repeat the stops with the lowest bars, then light the fire again.';
    const tops = ['med', 'bis', 'alt', 'perp'].map(t => { const qs = Q.map((q, k) => [q, k]).filter(([q]) => q.t === t), ok = qs.filter(([, k]) => ans[k]).length; return `<div class="tp m-${t}"><a href="${TL.METHODS[t].page}">${TL.METHODS[t].name}</a><div class="meter"><i style="width:${ok / qs.length * 100}%"></i></div><b>${ok} / ${qs.length}</b></div>`; }).join('');
    box.innerHTML = `<article class="jpage orn-c">
      <div class="res"><div><p class="crumb">Expedition journal · Final Camp</p><span class="small">Your score</span><div class="grade">${sc}<span style="font-size:.4em;color:var(--mute)"> / ${Q.length}</span></div>
        <p style="margin-top:12px;font-size:17px">${msg}</p>${prev != null && sc > prev ? '<p class="amsg">New best score!</p>' : ''}
        <div class="cta"><button class="btn go" id="again" type="button">Light the fire again</button><a class="btn" href="index.html">← Expedition map</a></div></div>
        <div class="tfire">${fire(sc / 12, 220)}</div></div>
      ${O.rule()}
      <h2 style="font-size:20px;margin-bottom:12px">Badges collected: ${r.nBadges} of 6</h2>
      <ul class="badges brow">${r.badges.map(b => `<li title="${esc(b.how)}">${O.medal(b.id, b.earned, 52)}<span>${esc(b.name)}</span><span class="sr">${b.earned ? 'earned' : 'not yet'}</span></li>`).join('')}</ul>
      ${O.rule()}
      <h2 style="font-size:20px;margin-bottom:12px">By topic</h2><div class="tops">${tops}</div>
      <h2 style="font-size:20px;margin-top:32px">Review</h2>
      <div class="review">${Q.map((q, k) => `<div class="rv${ans[k] ? '' : ' bad'}">${q.pic || (q.o[q.a].pic)}<div><b>${k + 1}. ${esc(q.q)}</b><br>${ans[k] ? '✓ Correct' : '✗ Right answer: ' + (typeof q.o[q.a] === 'string' ? esc(q.o[q.a]) : 'picture ' + String.fromCharCode(65 + q.a))}<br><span class="small">${esc(q.w)}</span></div></div>`).join('')}</div>
    </article>`;
    document.getElementById('again').onclick = start;
    box.scrollIntoView({ block: 'start' });
  }
  start();
})();
