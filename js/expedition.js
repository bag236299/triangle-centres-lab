/* expedition.js — the "Steppe Expedition" layer, shared by every page.
   TL.orn: original SVG art drawn in code (shanyrak logo, ram-horn ornament, camel traveller).
   Ornament rule: thin lines only, used as borders, dividers and corner marks, never behind text.
   Loaded right after render.js (before nav.js) on every page. */
(function () {
  const r1 = n => Math.round(n * 10) / 10;

  /* Shanyrak (the crown of a yurt): a ring, two sets of crossing bars, and radial poles (uyk).
     The poles sit in their own <g class="rays"> so CSS can animate them. */
  function shanyrak(size = 28, o = {}) {
    let rays = '';
    for (let k = 0; k < 12; k++) {
      const a = k * Math.PI / 6, c = Math.cos(a), s = Math.sin(a);
      rays += `M${r1(24 + c * 13.5)} ${r1(24 + s * 13.5)}L${r1(24 + c * 22)} ${r1(24 + s * 22)}`;
    }
    return `<svg class="shan${o.cls ? ' ' + o.cls : ''}" width="${size}" height="${size}" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <g class="rays"><path d="${rays}" fill="none" stroke="${o.ray || 'var(--sun)'}" stroke-width="2.6" stroke-linecap="round"/></g>
      <circle cx="24" cy="24" r="10.5" fill="none" stroke="${o.ink || 'currentColor'}" stroke-width="2.8"/>
      <path d="M19.6 14.4Q18 24 19.6 33.6M24 13.5V34.5M28.4 14.4Q30 24 28.4 33.6M14.4 19.6Q24 18 33.6 19.6M13.5 24H34.5M14.4 28.4Q24 30 33.6 28.4" fill="none" stroke="${o.ink || 'currentColor'}" stroke-width="1.6" stroke-linecap="round"/>
    </svg>`;
  }

  /* One ram-horn (qoshqar müiz) pair: a stem that splits into two curls. Drawn for this site. */
  const horns = (x, y, k = 1) => {
    const p = (sx) => `M${x} ${y}C${x} ${y - 6 * k} ${x + sx * 5 * k} ${y - 10 * k} ${x + sx * 11 * k} ${y - 9 * k}C${x + sx * 16 * k} ${y - 8 * k} ${x + sx * 16 * k} ${y - 2 * k} ${x + sx * 12 * k} ${y - 1 * k}C${x + sx * 9 * k} ${y - .4 * k} ${x + sx * 8 * k} ${y - 3.4 * k} ${x + sx * 10 * k} ${y - 4.4 * k}`;
    return p(1) + p(-1);
  };

  // divider: thin line, a pair of horns and a small rhombus in the middle
  const rule = (cls = '') => `<div class="orn-rule ${cls}" role="presentation"><svg viewBox="0 0 64 24" width="64" height="24" aria-hidden="true" focusable="false"><path d="${horns(32, 15, 1)}M32 15V18M32 17.5l2.6 2.6-2.6 2.6-2.6-2.6z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg></div>`;

  // little camel with a felt saddle blanket: the traveller on the map (original drawing)
  const camel = (o = {}) => `<g class="camel"${o.attr || ''}>
    <ellipse cx="20" cy="29.5" rx="13" ry="2" fill="var(--ink)" opacity=".18"/>
    <path d="M10 21v8M13 21v8M24 21v8M27 21v8" stroke="var(--camel-d)" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M7 18C7 13 10 11 13 12C14 7 20 7 21 12C23 12 25 13 26 15L29 9C29.6 7.6 31.5 7 33 7.6L35.6 8.6L34.7 10.3H32.7L30.2 18C29.2 20.4 27 21.4 24 21.4H12C9 21.4 7 20.4 7 18Z" fill="var(--camel)" stroke="var(--camel-d)" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M14.2 12.6C15 10.6 19.2 10.6 20 12.6V16.4H14.2Z" fill="var(--felt)"/>
    <path d="M14.6 15.2H19.6" stroke="var(--sun)" stroke-width="1.1"/>
    <path d="M7.2 15.5C5.5 16 5 18 5.6 19.6" fill="none" stroke="var(--camel-d)" stroke-width="1.2" stroke-linecap="round"/>
    <circle cx="32.6" cy="8.9" r=".8" fill="var(--ink)"/>
  </g>`;

  const lock = (size = 16) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" focusable="false"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>`;

  /* ---------- badges: small medals with an ornament rim (original drawings) ---------- */
  const BADGE_ICON = {
    med: '<path d="M3 18H21L9 5Z"/><path d="M11 13.7V23"/><circle cx="11" cy="13.7" r="2" fill="currentColor"/>',
    bis: '<path d="M3 19Q3 10 12 7Q21 10 21 19Z"/><path d="M10 19v-5h4v5M12 7V4"/>',
    alt: '<path d="M2 20L9 6L22 20"/><path d="M9 6V20" stroke-dasharray="2 2"/><path d="M9 17h2.6v3"/>',
    perp: '<path d="M4 12L12 5L20 12M5 12h14M6 12v8h12v-8M12 12v3"/>',
    euler: '<path d="M2 19L22 5"/><circle cx="6" cy="16.2" r="2.2" fill="currentColor"/><circle cx="12" cy="12" r="2.2" fill="currentColor"/><circle cx="18" cy="7.8" r="2.2" fill="currentColor"/>',
    nohints: '<path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5Z"/>'
  };
  const BADGE_TINT = { med: '#f0bd4c', bis: '#72d18a', alt: '#8bb8ff', perp: '#f27aa8', euler: '#fffaf0', nohints: '#f2b940' };
  function medal(id, earned, size = 56) {
    let rim = '';
    if (earned) for (let k = 0; k < 8; k++) rim += `<path transform="rotate(${k * 45} 32 32)" d="${horns(32, 9.6, .38)}"/>`;
    return `<svg class="medal${earned ? '' : ' off'}" width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      ${earned ? `<circle cx="32" cy="32" r="30.5" fill="#e0a72c" stroke="#8a5f12" stroke-width="1.5"/><g fill="none" stroke="#7a5410" stroke-width="1.2" stroke-linecap="round">${rim}</g><circle cx="32" cy="32" r="17.5" fill="#163a63" stroke="#fffaf0" stroke-width="1.5"/>`
        : '<circle cx="32" cy="32" r="30" fill="var(--panel)" stroke="var(--edge)" stroke-width="2" stroke-dasharray="4 4"/><circle cx="32" cy="32" r="17.5" fill="none" stroke="var(--edge)" stroke-width="1.5"/>'}
      <g transform="translate(20 20)" fill="none" stroke="${earned ? BADGE_TINT[id] : 'var(--mute)'}" color="${earned ? BADGE_TINT[id] : 'var(--mute)'}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"${earned ? '' : ' opacity=".55"'}>${BADGE_ICON[id]}</g>
    </svg>`;
  }

  TL.orn = { shanyrak, horns, rule, camel, lock, medal };

  /* ---------- the route: four stops and the Final Camp. Mission stories + reflection questions live here ---------- */
  const ORDER = ['med', 'bis', 'alt', 'perp'];
  TL.STOPS = {
    med: { n: 1, title: 'Balance the Shanyrak', centre: 'centroid', pt: 'G',
      problem: 'Find the balance point of a triangular felt piece.',
      story: 'The shanyrak is the round crown at the top of a yurt. Before the masters sew a triangular felt piece for it, they test it: where can one pin hold it perfectly level? Medians lead you to that balance point, the <b>centroid</b>.',
      mission: 'Draw medians on the felt piece and put the support pin at the balance point. If the pin is wrong, the felt tips over.',
      reflect: ['A real felt piece is not perfectly flat and even. Would the pin still be at the centroid? Why or why not?', 'Name one more object at home or in the yurt where a balance point matters.'] },
    bis: { n: 2, title: 'The Yurt Between Three Roads', centre: 'incentre', pt: 'I',
      problem: 'Stand at the same distance from three roads (the sides).',
      story: 'Three caravan roads cross the steppe and make a triangle. A family wants its yurt inside, at the <b>same distance from all three roads</b>, so that one round fence touches every road. Angle bisectors find that place: the <b>incentre</b>.',
      mission: 'Bisect the corners between the roads, put the yurt where the bisectors meet, then draw a round fence that touches all three roads.',
      reflect: ['Is the incentre a good place for a real yurt? What else would a family think about (water, wind, grass)?', 'Real roads are not perfectly straight lines. How does that change the answer?'] },
    alt: { n: 3, title: 'Plumb Line from the Peak', centre: 'orthocentre', pt: 'H',
      problem: 'Heights at 90°. On an obtuse mountain, H is outside.',
      story: 'Surveyors want the height of a mountain ridge shaped like an <b>obtuse</b> triangle. A plumb line drops from the peak at exactly <b>90°</b>. All three altitudes meet at the <b>orthocentre</b>, and on this mountain it is not inside the rock at all!',
      mission: 'Drop the plumb line from the peak, extend the slopes, draw the other two altitudes and find where the orthocentre H is.',
      reflect: ['Why do surveyors measure the height of a mountain at 90° to the ground, and not along the slope?', 'Here the orthocentre H is outside the mountain. Does that point mean anything in real life? Explain.'] },
    perp: { n: 4, title: 'The Well for Three Auls', centre: 'circumcentre', pt: 'O',
      problem: 'Same distance to three villages (the vertices).',
      story: 'Three auls (villages) will share one new well. To be fair, the well must be the <b>same distance from every aul</b>. Perpendicular bisectors find that spot: the <b>circumcentre</b>.',
      mission: 'Build two perpendicular bisectors between the auls and drop the well. The map measures the distance to each aul and tells you if it is fair.',
      reflect: ['Is the circumcentre always a fair place for the well? Think about an obtuse triangle of auls, a river or a hill.', 'People walk on paths, not in straight lines. What are the limits of this model?'] }
  };
  TL.CAMP = { title: 'Final Camp', story: 'Sit by the camp fire for 4 rounds of picture questions about all four families of lines.' };
  TL.STOP_ORDER = ORDER;

  TL.BADGES = [
    { id: 'med', name: 'Shanyrak Balancer', how: 'Finish the mission at stop 1.' },
    { id: 'bis', name: 'Road Keeper', how: 'Finish the mission at stop 2.' },
    { id: 'alt', name: 'Peak Surveyor', how: 'Finish the mission at stop 3.' },
    { id: 'perp', name: 'Well Finder', how: 'Finish the mission at stop 4.' },
    { id: 'euler', name: 'Euler Line Explorer', how: 'In a Build it Challenge, draw one line through G, H and O.' },
    { id: 'nohints', name: 'No Hints', how: 'Finish any mission without using a hint.' }
  ];

  /* ---------- sound: OFF by default, short soft tones made with Web Audio (no files) ---------- */
  const SKEY = 'tl-sound';
  let actx = null;
  const TONES = { ok: [[660, 0, .12], [880, .09, .18]], bad: [[262, 0, .16], [220, .11, .2]], step: [[587, 0, .08]],
    badge: [[523, 0, .14], [659, .11, .14], [784, .22, .14], [1047, .33, .34]], fire: [[392, 0, .22], [523, .14, .3]] };
  TL.sound = {
    on() { try { return localStorage.getItem(SKEY) === 'on'; } catch (e) { return false; } },
    set(v) { try { localStorage.setItem(SKEY, v ? 'on' : 'off'); } catch (e) {} if (v) this.play('step'); },
    play(kind) {
      if (!this.on() || !TONES[kind]) return;
      try {
        actx = actx || new (window.AudioContext || window.webkitAudioContext)();
        if (actx.state === 'suspended') actx.resume();
        TONES[kind].forEach(([hz, at, len]) => {
          const o = actx.createOscillator(), g = actx.createGain(), t0 = actx.currentTime + at;
          o.type = kind === 'bad' ? 'triangle' : 'sine'; o.frequency.value = hz;
          g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(.1, t0 + .015); g.gain.exponentialRampToValueAtTime(.0001, t0 + len);
          o.connect(g); g.connect(actx.destination); o.start(t0); o.stop(t0 + len + .05);
        });
      } catch (e) { /* no audio: fine */ }
    }
  };

  /* ---------- badges: award + a small toast ---------- */
  function toast(b) {
    let box = document.getElementById('toasts');
    if (!box) { box = document.createElement('div'); box.id = 'toasts'; box.className = 'toasts'; box.setAttribute('role', 'status'); box.setAttribute('aria-live', 'polite'); document.body.append(box); }
    const el = document.createElement('div'); el.className = 'toast';
    el.innerHTML = `${medal(b.id, true, 44)}<div><b>Badge earned</b><span>${TL.render.esc(b.name)}</span></div>`;
    box.append(el); setTimeout(() => el.remove(), 6000);
  }
  // kind: 'mission' (with m) | 'euler' | 'noHints'. Returns the badges that are new.
  TL.award = (kind, m) => {
    const before = TL.route(TL.store.get()).badges.filter(b => b.earned).map(b => b.id);
    if (kind === 'mission') { const ms = Object.assign({}, TL.store.get().missions); ms[m] = true; TL.store.set('missions', ms); }
    else TL.store.set(kind, true);
    const fresh = TL.route(TL.store.get()).badges.filter(b => b.earned && !before.includes(b.id));
    fresh.forEach(toast); if (fresh.length) TL.sound.play('badge');
    if (TL.refreshNav) TL.refreshNav();
    return fresh;
  };

  /* ---------- reflection box (criterion D): answers are saved in refl[m] = {a: [..], t} and synced ---------- */
  TL.reflect = {
    mount(el, m) {
      const st = TL.STOPS[m], esc = TL.render.esc, cur = ((TL.store.get().refl || {})[m] || {}).a || [];
      el.innerHTML = `<div class="refl orn-c m-${m}"><p class="crumb">Reflection · criterion D</p><h3>Is the answer reasonable? What are the limits?</h3>
        ${st.reflect.map((q, i) => `<label for="rf-${m}-${i}">${i + 1}. ${esc(q)}</label><textarea id="rf-${m}-${i}" class="field" rows="3" maxlength="800">${esc(cur[i] || '')}</textarea>`).join('')}
        <div class="bar0"><button class="btn go" type="button" data-save>Save to my journal</button><span class="rsaved small" role="status"></span></div></div>`;
      el.querySelector('[data-save]').onclick = () => {
        const a = [...el.querySelectorAll('textarea')].map(t => t.value.trim()), refl = Object.assign({}, TL.store.get().refl);
        refl[m] = { a, t: Date.now() }; TL.store.set('refl', refl);
        el.querySelector('.rsaved').textContent = TL.auth && TL.auth.user ? 'Saved to your journal and your account ✓' : 'Saved to your journal ✓';
        TL.sound.play('ok');
      };
    }
  };

  // where is the student on the route? (d = TL.store.get())
  TL.route = d => {
    const done = ORDER.map(m => !!d[m]), missions = d.missions || {};
    const open = ORDER.map((m, i) => i === 0 || done[i - 1]);
    const camp = done.every(Boolean), cur = done.indexOf(false);
    const badges = TL.BADGES.map(b => ({ ...b, earned: b.id === 'euler' ? !!d.euler : b.id === 'nohints' ? !!d.noHints : !!missions[b.id] }));
    return { done, open, camp, cur: cur < 0 ? 4 : cur, missions, badges, nDone: done.filter(Boolean).length, nBadges: badges.filter(b => b.earned).length };
  };
})();
