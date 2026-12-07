/* test.js — 12 picture questions, one at a time, then results by topic.
   Pictures are drawn in one colour so the colour does not give the answer away. */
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
  let Q = [], i = 0, ans = [];

  function start() {
    const best = TL.store.get().testBest;
    box.innerHTML = `<div class="tstart"><div><h1>Test yourself</h1>
      <p style="margin-top:14px;font-size:18px">12 questions with pictures, 3 for each family of lines. The pictures are all one colour, so you need to look at the shape, not the colour.</p>
      ${best != null ? `<p class="small">Your best so far: ${best} / 12</p>` : ''}
      <button class="btn go" id="go" type="button">Start the test →</button></div>
      <div class="pic">${R.pic(S.obt, { show: ['euler'], label: 'The four centres' })}</div></div>`;
    document.getElementById('go').onclick = () => {
      Q = bank().map(q => { const idx = shuffle(q.o.map((_, k) => k)); return { ...q, o: idx.map(k => q.o[k]), a: idx.indexOf(q.a) }; });
      i = 0; ans = []; ask();
    };
  }
  function ask() {
    box.innerHTML = `<div class="tq"><div class="tbar"><span>Question ${i + 1} of ${Q.length}</span><div class="meter"><i style="width:${(i / Q.length) * 100}%"></i></div></div><div id="qslot"></div>
      <div class="next" style="margin-top:14px"><span class="small">Pick an answer, then continue.</span><button class="btn go" id="nx" type="button" disabled>${i === Q.length - 1 ? 'See results' : 'Next question →'}</button></div></div>`;
    TL.quiz.mount(document.getElementById('qslot'), [Q[i]], (s) => { ans[i] = s === 1; document.getElementById('nx').disabled = false; document.getElementById('nx').focus(); });
    document.getElementById('nx').onclick = () => { i++; i < Q.length ? ask() : results(); };
    box.scrollIntoView({ block: 'start' });
  }
  function results() {
    const score = ans.filter(Boolean).length, prev = TL.store.get().testBest;
    if (prev == null || score > prev) TL.store.set('testBest', score);
    if (TL.refreshNav) TL.refreshNav();
    const msg = score >= 11 ? 'Excellent. You really know your triangle centres.' : score >= 8 ? 'Good work. Look at the topics below with a lower bar.' : 'Keep going. Repeat the lessons with the lowest bars, then try again.';
    const tops = ['med', 'bis', 'alt', 'perp'].map(t => { const qs = Q.map((q, k) => [q, k]).filter(([q]) => q.t === t), ok = qs.filter(([, k]) => ans[k]).length; return `<div class="tp m-${t}"><a href="${TL.METHODS[t].page}">${TL.METHODS[t].name}</a><div class="meter"><i style="width:${ok / qs.length * 100}%"></i></div><b>${ok} / ${qs.length}</b></div>`; }).join('');
    box.innerHTML = `<div class="res"><div><span class="small">Your score</span><div class="grade">${score}<span style="font-size:.4em;color:var(--mute)"> / ${Q.length}</span></div><p style="margin-top:12px;font-size:18px">${msg}</p>
      <div class="cta"><button class="btn go" id="again" type="button">Try again</button><a class="btn" href="index.html">Back to start</a></div></div>
      <div><h2 style="font-size:26px;margin-bottom:12px">By topic</h2><div class="tops">${tops}</div></div></div>
      <h2 style="font-size:26px;margin-top:36px">Review</h2>
      <div class="review">${Q.map((q, k) => `<div class="rv${ans[k] ? '' : ' bad'}">${q.pic || (q.o[q.a].pic)}<div><b>${k + 1}. ${R.esc(q.q)}</b><br>${ans[k] ? '✓ Correct' : '✗ Right answer: ' + (typeof q.o[q.a] === 'string' ? R.esc(q.o[q.a]) : 'picture ' + String.fromCharCode(65 + q.a))}<br><span class="small">${R.esc(q.w)}</span></div></div>`).join('')}</div>`;
    document.getElementById('again').onclick = start;
  }
  start();
})();
