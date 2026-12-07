/* nav.js — header tabs, footer, saved progress. Runs on every page. */
(function () {
  const CFG = window.TL_CONFIG || {};
  const KEY = 'triangle-lab-progress';
  TL.store = {
    get() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } },
    set(k, v) { try { const d = TL.store.get(); d[k] = v; localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { /* storage blocked: fine */ } }
  };
  const TABS = [
    { id: 'home', href: 'index.html', name: 'Start' },
    { id: 'med', href: 'medians.html', name: 'Medians', m: 'med' },
    { id: 'bis', href: 'angle-bisectors.html', name: 'Angle bisectors', m: 'bis' },
    { id: 'alt', href: 'altitudes.html', name: 'Altitudes', m: 'alt' },
    { id: 'perp', href: 'perpendicular-bisectors.html', name: 'Perpendicular bisectors', m: 'perp' },
    { id: 'build', href: 'build.html', name: 'Build it' },
    { id: 'map', href: 'city-map.html', name: 'City map' },
    { id: 'test', href: 'test.html', name: 'Test' },
    { id: 'account', href: 'account.html', name: '<span class="acc">Sign in</span>', cls: 'acct' }
  ];
  TL.TABS = TABS;
  const page = document.body.dataset.page, done = TL.store.get();
  const head = document.createElement('header');
  head.className = 'top';
  head.innerHTML = `<a class="logo" href="index.html"><svg width="26" height="24" viewBox="0 0 26 24" aria-hidden="true"><path d="M3 21 23 21 9 3Z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><circle cx="12" cy="15" r="3" fill="var(--med)"/></svg><span class="lt">${TL.render.esc(CFG.siteTitle || 'Triangle Lab')}</span></a>
  <nav class="tabsnav" aria-label="Sections">${TABS.map(t => `<a href="${t.href}"${t.m ? ` class="m-${t.m}"` : t.cls ? ` class="${t.cls}"` : ''}${t.id === page ? ' aria-current="page"' : ''}>${t.m ? '<span class="dot"></span>' : ''}${t.name}${done[t.id] || (t.id === 'test' && done.testBest != null) ? ' <span class="done" aria-label="done">✓</span>' : ''}</a>`).join('')}</nav>`;
  document.body.prepend(head);
  const cur = head.querySelector('[aria-current]'); if (cur) cur.scrollIntoView({ block: 'nearest', inline: 'center' });

  const foot = document.createElement('footer');
  foot.className = 'band'; foot.style.paddingBlock = '28px';
  const who = [CFG.authorName, CFG.className, CFG.schoolName].filter(Boolean).map(TL.render.esc).join(' · ');
  foot.innerHTML = `<div class="wrap" style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:10px"><p><b>${TL.render.esc(CFG.siteTitle || 'Triangle Centres Lab')}</b>${who ? ' · ' + who : ''}</p><p>MYP Mathematics · Geometry summative · Criteria C and D</p></div>`;
  document.body.append(foot);
})();
