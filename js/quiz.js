/* quiz.js — picture question cards, used by lesson checks and by the test.
   question: { q, pic (svg string, optional), o: [text | {pic, label}], a: index of right answer, w: why } */
(function () {
  const esc = t => TL.render.esc(t);
  function card(qs, i, num) {
    const q = qs[i], picOpts = typeof q.o[0] === 'object';
    return `<div class="q" data-q="${i}"><h3>${num ? (i + 1) + '. ' : ''}${esc(q.q)}</h3>${q.pic ? `<div class="pic">${q.pic}</div>` : ''}
      <div class="opts${picOpts ? ' pics' : ''}">${q.o.map((o, k) => `<button class="opt" type="button" data-k="${k}">${picOpts ? o.pic + `<span>${String.fromCharCode(65 + k)}</span>` : esc(o)}</button>`).join('')}</div></div>`;
  }
  // render all questions into box; onScore(score, answered, total, detail) after each answer
  function mount(box, qs, onScore, opts = {}) {
    let score = 0, answered = 0; const detail = [];
    box.innerHTML = qs.map((_, i) => card(qs, i, opts.numbers)).join('');
    box.onclick = e => {
      const b = e.target.closest('.opt'); if (!b || b.disabled) return;
      const el = b.closest('.q'), i = +el.dataset.q, q = qs[i], k = +b.dataset.k, ok = k === q.a;
      el.querySelectorAll('.opt').forEach((o, j) => { o.disabled = true; if (j === q.a) o.classList.add('right'); });
      if (!ok) b.classList.add('wrong'); else score++;
      answered++; detail[i] = ok;
      el.insertAdjacentHTML('beforeend', `<p class="why"><b>${ok ? 'Correct.' : 'Not quite.'}</b> ${esc(q.w || '')}</p>`);
      onScore && onScore(score, answered, qs.length, detail);
    };
  }
  TL.quiz = { mount };
})();
