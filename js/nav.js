/* nav.js — saved progress (TL.store) and the page shell: slim top bar, avatar menu, left sidebar, footer.
   Runs on every page. On login.html (data-page="login") it only sets up TL.store. */
(function () {
  const CFG = window.TL_CONFIG || {};
  const KEY = 'triangle-lab-progress', SIDE_KEY = 'triangle-lab-sidebar';
  TL.store = {
    get() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } },
    set(k, v) { try { const d = TL.store.get(); d[k] = v; localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { /* storage blocked: fine */ } }
  };
  // progress of one lesson, 0..1: four equal parts learn / try / remember / check (saved in d.lp[m])
  TL.lessonProgress = m => { const p = (TL.store.get().lp || {})[m] || {}; return Math.min(1, ((p.l || 0) + (p.t || 0) + (p.r || 0) + (p.c || 0)) / 4); };
  const page = document.body.dataset.page;
  if (page === 'login') return;

  const esc = TL.render.esc, TITLE = CFG.siteTitle || 'Steppe Expedition';
  const ICON = {
    home: '<circle cx="12" cy="12" r="9"/><path d="M15.6 8.4 13.4 13.4 8.4 15.6 10.6 10.6z"/>',
    fire: '<path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2.5 1.5-4 2.5-5 .3 1.6 1 2.6 2 3 0-3 0-5.5.5-8z"/><path d="M5 21h14"/>',
    build: '<circle cx="12" cy="4.5" r="1.8"/><path d="M11 6.2 6 21M13 6.2 18 21M8.2 14.5h7.6"/>',
    map: '<path d="M12 21s-6-6.1-6-11a6 6 0 0 1 12 0c0 4.9-6 11-6 11z"/><circle cx="12" cy="10" r="2.2"/>',
    test: '<path d="M5 12.5 10 17 19 7"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    side: '<path d="M15 6l-6 6 6 6"/>',
    profile: '<circle cx="12" cy="8.5" r="3.5"/><path d="M5 20c1.2-3.6 4-5.2 7-5.2s5.8 1.6 7 5.2"/>',
    out: '<path d="M14 5h4v14h-4M10 8l-4 4 4 4M6 12h9"/>',
    book: '<path d="M4 5.5C6.5 4 9.5 4 12 6c2.5-2 5.5-2 8-.5V19c-2.5-1.5-5.5-1.5-8 .5-2.5-2-5.5-2-8-.5z"/><path d="M12 6v13.5"/>',
    sound: '<path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>',
    mute: '<path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/>'
  };
  const icon = k => `<svg class="ic" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k]}</svg>`;
  // the sidebar is the expedition "Route": four stops, then the Final Camp (the test)
  const GROUPS = [
    { id: null, items: [{ id: 'home', href: 'index.html', name: 'Expedition map', icon: 'home' }] },
    { id: 'Route', items: [
      { id: 'med', href: 'medians.html', name: 'Medians', m: 'med', n: 1 },
      { id: 'bis', href: 'angle-bisectors.html', name: 'Angle bisectors', m: 'bis', n: 2 },
      { id: 'alt', href: 'altitudes.html', name: 'Altitudes', m: 'alt', n: 3 },
      { id: 'perp', href: 'perpendicular-bisectors.html', name: 'Perpendicular bisectors', m: 'perp', n: 4 },
      { id: 'test', href: 'test.html', name: 'Final Camp', icon: 'fire' }] },
    { id: 'Practise', items: [{ id: 'build', href: 'build.html', name: 'Build it', icon: 'build' }, { id: 'map', href: 'city-map.html', name: 'City map', icon: 'map' }] },
    { id: 'Journal', items: [{ id: 'reflections', href: 'reflections.html', name: 'My reflections', icon: 'book' }] }
  ];
  const TABS = GROUPS.flatMap(g => g.items).concat([{ id: 'account', href: 'account.html', name: 'Profile' }]);
  TL.TABS = TABS;
  const cur = TABS.find(t => t.id === page) || { name: '' };
  const isDone = (t, d) => !!(d[t.id] || (t.id === 'test' && d.testBest != null));
  // a stop is locked until the stop before it is finished (the pages stay reachable; the map shows the way)
  const isLocked = (t, d) => { const r = TL.route(d), i = TL.STOP_ORDER.indexOf(t.id); return t.id === 'test' ? !r.camp : i > 0 && !r.open[i]; };
  const lockMark = '<span class="lock" aria-label="locked">' + TL.orn.lock(14) + '</span>';
  const barW = (t, d) => Math.round((isDone(t, d) ? Math.max(TL.lessonProgress(t.m), .25) : TL.lessonProgress(t.m)) * 100);

  // skip link + top bar
  const main = document.querySelector('main'); if (main && !main.id) main.id = 'main';
  const head = document.createElement('header');
  head.className = 'top';
  head.innerHTML = `<a class="skip" href="#${main ? main.id : ''}">Skip to content</a>
    <button type="button" class="ibtn menu-btn" aria-controls="side" aria-expanded="false" aria-label="Open the menu">${icon('menu')}</button>
    <a class="logo" href="index.html" aria-label="${esc(TITLE)}: expedition map">${TL.orn.shanyrak(36)}<span class="lt"><b>${esc(TITLE)}</b><span>Triangle centres</span></span></a>
    <span class="ptitle"${cur.m ? ` style="--c:var(--${cur.m})"` : ''}>${esc(cur.name)}</span>
    <span class="offpill" data-acc-off hidden>Accounts are off in this copy</span>
    <div class="accm">
      <button type="button" class="ibtn snd" aria-pressed="false" aria-label="Sound effects" title="Sound effects (off by default)">${icon('mute')}</button>
      <button type="button" class="avatar" aria-haspopup="true" aria-expanded="false" aria-controls="accmenu" aria-label="Account menu"><span data-acc-initial>?</span></button>
      <div class="menu" id="accmenu" hidden>
        <div class="mhead"><b data-acc-name></b><span data-acc-mail></span></div>
        <a href="account.html"${page === 'account' ? ' aria-current="page"' : ''}>${icon('profile')}Profile</a>
        <button type="button" data-signout hidden>${icon('out')}Sign out</button>
      </div>
    </div>`;
  document.body.prepend(head);

  // sidebar
  const d0 = TL.store.get();
  const side = document.createElement('nav');
  side.className = 'side'; side.id = 'side'; side.setAttribute('aria-label', 'Sections');
  const item = t => `<a class="sl${t.m ? ' m-' + t.m : ''}" href="${t.href}" title="${t.name}"${t.id === page ? ' aria-current="page"' : ''}>${t.m ? `<span class="dot" aria-hidden="true">${t.n}</span>` : icon(t.icon)}<span class="sn">${t.name}</span>${isDone(t, d0) ? '<span class="ok" aria-label="done">✓</span>' : isLocked(t, d0) ? lockMark : ''}${t.m ? `<span class="pl" aria-hidden="true"><i style="width:${barW(t, d0)}%"></i></span>` : ''}</a>`;
  side.innerHTML = '<div class="sbody">' + GROUPS.map((g, i) => `<div class="sg"${g.id ? ` role="group" aria-labelledby="sg${i}"` : ''}>${g.id ? `<p class="sgh" id="sg${i}">${g.id}</p>` : ''}${g.items.map(item).join('')}</div>`).join('') + '</div>' +
    '<div class="side-orn orn-band" aria-hidden="true"></div>' +
    `<button type="button" class="sl collapse" aria-expanded="true">${icon('side')}<span class="sn">Collapse</span></button>`;
  head.after(side);
  const scrim = document.createElement('div'); scrim.className = 'scrim'; scrim.hidden = true; side.after(scrim);
  document.body.classList.add('shell');

  // collapsed / expanded (saved); medium screens start collapsed
  const root = document.documentElement, mq = matchMedia('(max-width: 1180px)'), phone = matchMedia('(max-width: 760px)');
  const pref = () => { try { return localStorage.getItem(SIDE_KEY); } catch (e) { return null; } };
  const colBtn = side.querySelector('.collapse');
  function applySide() {
    const mini = (pref() || (mq.matches ? 'mini' : 'full')) === 'mini';
    root.dataset.side = mini ? 'mini' : 'full';
    colBtn.setAttribute('aria-expanded', !mini); colBtn.title = mini ? 'Expand the menu' : 'Collapse the menu';
    colBtn.querySelector('.sn').textContent = mini ? 'Expand' : 'Collapse';
  }
  colBtn.onclick = () => { try { localStorage.setItem(SIDE_KEY, root.dataset.side === 'mini' ? 'full' : 'mini'); } catch (e) {} applySide(); };
  mq.addEventListener('change', applySide); applySide();

  // phone drawer
  const menuBtn = head.querySelector('.menu-btn');
  function drawer(open) {
    side.classList.toggle('open', open); scrim.hidden = !open; menuBtn.setAttribute('aria-expanded', open);
    menuBtn.setAttribute('aria-label', open ? 'Close the menu' : 'Open the menu');
    if (open) (side.querySelector('[aria-current]') || side.querySelector('a')).focus(); else menuBtn.focus();
  }
  menuBtn.onclick = () => drawer(!side.classList.contains('open'));
  scrim.onclick = () => drawer(false);
  phone.addEventListener('change', () => { if (!phone.matches && side.classList.contains('open')) drawer(false); });

  // avatar menu
  const av = head.querySelector('.avatar'), menu = head.querySelector('#accmenu');
  function accMenu(open, focus) { menu.hidden = !open; av.setAttribute('aria-expanded', open); if (open && focus) menu.querySelector('a').focus(); }
  av.onclick = e => { e.stopPropagation(); accMenu(menu.hidden, true); };
  document.addEventListener('click', e => { if (!menu.hidden && !e.target.closest('.accm')) accMenu(false); });
  menu.querySelector('[data-signout]').onclick = () => { if (TL.auth && TL.auth.signOut) TL.auth.signOut(); };
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (!menu.hidden) { accMenu(false); av.focus(); }
    else if (side.classList.contains('open')) drawer(false);
  });

  // sound toggle (off by default; saved in this browser)
  const snd = head.querySelector('.snd');
  const sndState = () => { const on = TL.sound.on(); snd.setAttribute('aria-pressed', on); snd.innerHTML = icon(on ? 'sound' : 'mute'); };
  snd.onclick = () => { TL.sound.set(!TL.sound.on()); sndState(); };
  sndState();

  // footer
  const foot = document.createElement('footer');
  foot.className = 'foot';
  const who = [CFG.authorName, CFG.className, CFG.schoolName].filter(Boolean).map(esc).join(' · ');
  foot.innerHTML = `<p><b>${esc(TITLE)}</b> · triangle centres across the steppe${who ? ' · ' + who : ''}</p><p>MYP Mathematics · Geometry summative · Criteria C and D</p>`;
  document.body.append(foot);

  // pages call this after saving progress, so the ✓ marks and progress lines update without a reload
  TL.refreshNav = () => {
    const d = TL.store.get();
    side.querySelectorAll('.sl[href]').forEach(a => {
      const t = TABS.find(x => x.href === a.getAttribute('href')); if (!t) return;
      const lk = a.querySelector('.lock'); if (lk && !isLocked(t, d)) lk.remove();
      if (isDone(t, d) && !a.querySelector('.ok')) a.querySelector('.sn').insertAdjacentHTML('afterend', '<span class="ok" aria-label="done">✓</span>');
      const bar = a.querySelector('.pl i'); if (bar) bar.style.width = barW(t, d) + '%';
    });
  };
})();
