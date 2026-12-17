/* account.js — two pages:
   login.html   (data-page="login"):   create account / sign in with a NICKNAME + password, then back to ?next=<our page>
   account.html (data-page="account"): profile with nickname, class, progress, badges, change class / password, sign out */
(function () {
  const A = TL.auth, R = TL.render, G = TL.geo, esc = R.esc, page = document.body.dataset.page;
  const box = document.getElementById('acc');
  const ORDER = ['med', 'bis', 'alt', 'perp'];
  const ERR = e => {
    const t = (e && e.message) || String(e);
    if (/invalid login/i.test(t)) return 'Wrong nickname or password.';
    if (/already (registered|exists)/i.test(t)) return 'This nickname is taken. Choose another one, or sign in.';
    if (/at least 6/i.test(t)) return 'The password needs at least 6 characters.';
    if (/email not confirmed/i.test(t)) return 'Your account is not active yet. Ask your teacher or the site owner.';
    if (/rate limit/i.test(t)) return 'Too many tries. Wait a minute and try again.';
    if (/different from the old/i.test(t)) return 'Choose a password you have not used before.';
    if (/invalid.*email|email.*invalid/i.test(t)) return 'This nickname cannot be used. Try another one.';
    return t;
  };
  const msg = (t, bad) => { const m = document.getElementById('msg'); if (!m) return; m.className = 'amsg' + (bad ? ' bad' : ''); m.textContent = t; m.hidden = !t; };
  const NICK_RULE = 'A nickname has 3 to 15 characters: letters, digits, spaces, _ or -. It must start with a letter.';
  // a password box with a show / hide (eye) button
  const EYE = { show: '<path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', hide: '<path d="M3 3l18 18M10.6 6.1A10 10 0 0 1 12 6c6.4 0 10 6 10 6a17 17 0 0 1-3.2 3.9M6.6 6.6C3.7 8.3 2 12 2 12s3.6 6.5 10 6.5c1.6 0 3-.4 4.3-1"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>' };
  const eyeSvg = k => `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${EYE[k]}</svg>`;
  const pwField = (id, label, ac, ph) => `<label for="${id}">${label}</label><div class="pwrap"><input id="${id}" type="password" autocomplete="${ac}" minlength="6" required${ph ? ` placeholder="${ph}"` : ''}><button type="button" class="eye" data-eye="${id}" aria-label="Show password" aria-pressed="false">${eyeSvg('show')}</button></div>`;
  function eyes(root) {
    root.querySelectorAll('[data-eye]').forEach(b => b.onclick = () => {
      const inp = document.getElementById(b.dataset.eye), show = inp.type === 'password';
      inp.type = show ? 'text' : 'password'; b.setAttribute('aria-pressed', show); b.setAttribute('aria-label', show ? 'Hide password' : 'Show password'); b.innerHTML = eyeSvg(show ? 'hide' : 'show');
    });
  }
  // only our own pages, never an outside address
  const safeNext = () => { let n = new URLSearchParams(location.search).get('next') || ''; if (!n) { try { n = sessionStorage.getItem('tl-next') || ''; } catch (e) {} } return /^[a-z0-9-]+\.html(#[\w-]*)?$/i.test(n) && !/^login\.html/i.test(n) ? n : 'index.html'; };

  /* ---------- login page: Create account = nickname, class, password ×2 · Sign in = nickname, password ---------- */
  let mode = 'in';
  function form() {
    const up = mode === 'up';
    box.innerHTML = `<div class="aform"><div class="seg" role="tablist" aria-label="Account">${[['up', 'Create account'], ['in', 'Sign in']].map(([k, t]) => `<button type="button" role="tab" data-m="${k}" aria-selected="${mode === k}">${t}</button>`).join('')}</div>
      <form id="f" novalidate>
        <label for="nk">Nickname</label><input id="nk" autocomplete="username" maxlength="${up ? 15 : 80}" required autocapitalize="off" spellcheck="false" aria-describedby="nkhelp">
        <p class="small" id="nkhelp" style="margin:0">${up ? NICK_RULE + ' Remember it: you sign in with it.' : 'The nickname you chose when you made your account.'}</p>
        ${up ? '<label for="cl">Class <span class="mute">(optional)</span></label><input id="cl" maxlength="20" placeholder="7A">' : ''}
        ${pwField('pw', 'Password', up ? 'new-password' : 'current-password', up ? 'At least 6 characters' : '')}
        ${up ? pwField('pw2', 'Repeat password', 'new-password', '') : ''}
        <button class="btn go" type="submit" id="sb">${up ? 'Create account' : 'Sign in'}</button>
      </form>
      ${up ? '' : '<p class="small" style="margin:0">Forgot your password? Ask your teacher or the site owner to reset it.</p>'}
      <p class="amsg" id="msg" role="status" hidden></p>
    </div>`;
    box.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { mode = b.dataset.m; form(); document.getElementById('nk').focus(); });
    eyes(box);
    document.getElementById('f').onsubmit = async e => {
      e.preventDefault();
      const raw = document.getElementById('nk').value, pw = document.getElementById('pw').value, sb = document.getElementById('sb');
      if (up) {
        if (!A.nickOk(raw)) return msg(NICK_RULE, true);
        if (!A.nickFits(raw)) return msg('This nickname is too long for the site. Try a shorter one.', true);
      } else if (!A.cleanNick(raw)) return msg('Type your nickname.', true);
      if (pw.length < 6) return msg('The password needs at least 6 characters.', true);
      if (up && pw !== document.getElementById('pw2').value) return msg('The two passwords are not the same.', true);
      sb.disabled = true; msg('Please wait…');
      try {
        if (up) {
          const { data, error } = await A.signUp(raw, pw, document.getElementById('cl').value.trim());
          if (error) throw error;
          // Supabase answers "no session" when the user already exists (or email confirmation is still on)
          if (!data.session) msg(data.user && data.user.identities && !data.user.identities.length ? 'This nickname is taken. Choose another one, or sign in.' : 'Your account is not active yet. Ask your teacher or the site owner.', true);
        } else {
          const { error } = await A.signIn(raw, pw); if (error) throw error;
        }
      } catch (err) { msg(ERR(err), true); }
      sb.disabled = false;
    };
  }
  function art() {
    const svg = document.getElementById('lgart'); if (!svg) return;
    const T = G.SMALL.a, fams = ['med', 'bis', 'alt', 'perp'], L = { med: ['mid0', 'line0', 'mid1', 'line1', 'mid2', 'line2', 'centre'], bis: ['arc0', 'line0', 'arc1', 'line1', 'arc2', 'line2', 'centre', 'circle'], alt: ['line0', 'line1', 'line2', 'centre'], perp: ['mid0', 'line0', 'mid1', 'line1', 'mid2', 'line2', 'centre', 'circle'] };
    let i = 0;
    const play = () => { const m = fams[i++ % 4]; svg.innerHTML = R.pic(T, { m, show: [], anim: L[m], gap: .28, label: TL.METHODS[m].name }); };
    play();
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) setInterval(play, 4200);
  }
  if (page === 'login') {
    const lg = document.getElementById('lglogo'); if (lg) lg.innerHTML = TL.orn.shanyrak(44, { ink: 'var(--ink)' });
    art();
    if (!A.ready) {
      box.innerHTML = `<div class="aform"><h2>Accounts are off in this copy</h2><p class="mute">This copy of the site has no account settings, so you do not need to sign in. Your progress is saved in this browser.</p><a class="btn go" href="${safeNext()}">Open the site →</a></div>`;
      return;
    }
    form();
    A.onChange(u => { if (A.checked && u) { const n = safeNext(); try { sessionStorage.removeItem('tl-next'); } catch (e) {} location.replace(n); } });
    return;
  }

  /* ---------- profile page: nickname (fixed), class and password can change ---------- */
  function profile(u) {
    const d = TL.store.get(), n = ORDER.filter(m => d[m]).length, bd = d.buildDone || {};
    const name = u ? A.name() : 'Student', klass = u ? A.klass() : '', next = ORDER.find(m => !d[m]);
    box.innerHTML = `<div class="prof">
      <div class="who"><span class="ava" aria-hidden="true">${esc(name[0].toUpperCase())}</span><div><h1>${esc(name)}</h1><p class="mute">${u ? (klass ? 'Class ' + esc(klass) : 'No class yet') : 'Accounts are off in this copy: progress is saved in this browser.'}</p></div></div>
      ${A.lastEvent === 'PASSWORD_RECOVERY' ? '<p class="amsg">Choose a new password below.</p>' : ''}
      <div class="stats"><div><b>${n} / 4</b><span>lessons done</span></div><div><b>${ORDER.filter(m => bd[m]).length} / 4</b><span>built yourself</span></div><div><b>${d.testBest != null ? d.testBest + ' / 12' : '–'}</b><span>best test score</span></div></div>
      <ul class="badges brow" aria-label="Badges">${TL.route(d).badges.map(b => `<li title="${esc(b.how)}">${TL.orn.medal(b.id, b.earned, 44)}<span>${esc(b.name)}</span><span class="sr">${b.earned ? 'earned' : 'not yet'}</span></li>`).join('')}</ul>
      <div class="ls">${ORDER.map(m => `<a class="m-${m}" href="${TL.METHODS[m].page}"><span class="dot" aria-hidden="true"></span><span class="lsn">${TL.METHODS[m].name}</span><span class="pl" aria-hidden="true"><i style="width:${Math.round((d[m] ? Math.max(TL.lessonProgress(m), .25) : TL.lessonProgress(m)) * 100)}%"></i></span><span class="lsd">${d[m] ? '✓' : ''}</span></a>`).join('')}</div>
      <div class="cta"><a class="btn go" href="${next ? TL.METHODS[next].page : 'test.html'}">${next ? 'Continue learning →' : 'Take the test →'}</a>${u ? '<button class="btn" id="out" type="button">Sign out</button>' : ''}</div>
      ${u ? `<details class="more"><summary>Change class</summary>
        <form id="clf" class="pform" novalidate><label for="ncl">Class</label><input id="ncl" class="field" maxlength="20" placeholder="7A" value="${esc(klass)}"><button class="btn" type="submit">Save the class</button></form></details>
        <details class="more"${A.lastEvent === 'PASSWORD_RECOVERY' ? ' open' : ''}><summary>Change password</summary>
        <form id="pwf" class="pform" novalidate>${pwField('np', 'New password', 'new-password', 'At least 6 characters')}${pwField('np2', 'Repeat the new password', 'new-password', '')}<button class="btn" type="submit">Save the new password</button></form></details>
        <p class="small" style="margin:0">Your nickname cannot be changed. Forgot your password? Ask your teacher or the site owner to reset it.</p>` : ''}
      <p class="amsg" id="msg" role="status" hidden></p>
    </div>`;
    eyes(box);
    const out = document.getElementById('out'); if (out) out.onclick = () => A.signOut();
    const cf = document.getElementById('clf');
    if (cf) cf.onsubmit = async e => {
      e.preventDefault(); const k = document.getElementById('ncl').value.trim();
      const { error } = await A.updateClass(k); msg(error ? ERR(error) : 'Your class is saved.', !!error);
    };
    const pf = document.getElementById('pwf');
    if (pf) pf.onsubmit = async e => {
      e.preventDefault(); const pw = document.getElementById('np').value;
      if (pw.length < 6) return msg('The password needs at least 6 characters.', true);
      if (pw !== document.getElementById('np2').value) return msg('The two passwords are not the same.', true);
      const { error } = await A.updatePassword(pw); msg(error ? ERR(error) : 'Your new password is saved.', !!error);
      if (!error) { document.getElementById('np').value = ''; document.getElementById('np2').value = ''; }
    };
  }
  if (!A.ready) { profile(null); return; }
  A.onChange(u => { if (u) profile(u); });
})();
