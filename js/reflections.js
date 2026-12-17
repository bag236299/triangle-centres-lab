/* reflections.js — "My reflections": the criterion D answers from every mission, in one place.
   Each box can be edited and saved again (refl[m] in TL.store, synced to the account). Print = a clean page for the report. */
(function () {
  const main = document.getElementById('refl'), O = TL.orn, esc = TL.render.esc;
  function render() {
    const d = TL.store.get(), r = TL.route(d), refl = d.refl || {};
    const written = TL.STOP_ORDER.filter(m => ((refl[m] || {}).a || []).some(Boolean)).length;
    main.innerHTML = `<section class="xhead"><p class="crumb">Expedition journal</p><h1>My reflections</h1>
        <p class="lead">After each mission you answered: <b>is the answer reasonable, and what are the limits?</b> Here are all your answers (${written} of 4 stops written). You can change them and save again.</p>
        <div class="bar0 noprint" style="margin-top:var(--s3)"><button type="button" class="btn" id="print">Print or save as PDF</button><a class="btn" href="index.html">← Expedition map</a></div></section>
      ${O.rule()}
      ${TL.STOP_ORDER.map(m => {
        const st = TL.STOPS[m], t = (refl[m] || {}).t;
        return `<section class="rstop m-${m}" aria-labelledby="rh-${m}">
          <div class="rhead">${O.medal(m, !!r.missions[m], 48)}<div><p class="crumb">Stop ${st.n} · ${TL.METHODS[m].name} → ${st.centre}</p><h2 id="rh-${m}">${st.title}</h2>
          <p class="small">${r.missions[m] ? 'Mission finished' : 'Mission not finished yet'}${t ? ' · last saved ' + esc(new Date(t).toLocaleDateString()) : ''}</p></div></div>
          <div class="rbox" data-m="${m}"></div></section>`;
      }).join('')}`;
    main.querySelectorAll('.rbox').forEach(el => TL.reflect.mount(el, el.dataset.m));
    document.getElementById('print').onclick = () => print();
  }
  render();
  // answers saved on another device arrive with the account a moment later
  if (TL.auth && TL.auth.ready) { let first = true; TL.auth.onChange(() => { if (first) { first = false; return; } if (!main.querySelector('textarea:focus')) render(); }); }
})();
