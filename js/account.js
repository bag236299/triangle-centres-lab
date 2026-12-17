/* account.js — two pages:
   login.html   (data-page="login"):   create account / sign in / forgot password, then back to ?next=<our page>
   account.html (data-page="account"): profile with name, class, progress, change password, sign out */
(function () {
  const A = TL.auth, R = TL.render, G = TL.geo, esc = R.esc, page = document.body.dataset.page;
  const box = document.getElementById('acc');
  const ORDER = ['med', 'bis', 'alt', 'perp'];
  const ERR = e => {
    const t = (e && e.message) || String(e);
    if (/invalid login/i.test(t)) return 'Wrong email or password.';
    if (/already registered/i.test(t)) return 'This email already has an account. Sign in instead.';
    if (/at least 6/i.test(t)) return 'The password needs at least 6 characters.';
    if (/email not confirmed/i.test(t)) return 'Open the link in the email we sent you first.';
    if (/rate limit/i.test(t)) return 'Too many tries. Wait a minute and try again.';
    if (/different from the old/i.test(t)) return 'Choose a password you have not used before.';
    return t;
  };
  const msg = (t, bad) => { const m = document.getElementById('msg'); if (!m) return; m.className = 'amsg' + (bad ? ' bad' : ''); m.textContent = t; m.hidden = !t; };
  const okEmail = em => /^\S+@\S+\.\S+$/.test(em);
  // only our own pages, never an outside address
  const safeNext = () => { let n = new URLSearchParams(location.search).get('next') || ''; if (!n) { try { n = sessionStorage.getItem('tl-next') || ''; } catch (e) {} } return /^[a-z0-9-]+\.html(#[\w-]*)?$/i.test(n) && !/^login\.html/i.test(n) ? n : 'index.html'; };

  /* ---------- login page ---------- */
  let mode = 'in';
  function form() {
    const tabs = mode === 'reset' ? '' : `<div class="seg" role="tablist" aria-label="Account">${[['up', 'Create account'], ['in', 'Sign in']].map(([k, t]) => `<button type="button" role="tab" data-m="${k}" aria-selected="${mode === k}">${t}</button>`).join('')}</div>`;
    box.innerHTML = `<div class="aform">${tabs}
      ${mode === 'reset' ? '<h2>Forgot your password?</h2><p class="mute">Type your email. We send you a link to choose a new password.</p>' : ''}
      <form id="f" novalidate>
        ${mode === 'up' ? `<label for="nm">Your name</label><input id="nm" autocomplete="name" maxlength="40" required>
        <label for="cl">Class</label><input id="cl" maxlength="20" placeholder="7A">` : ''}
        <label for="em">Email</label><input id="em" type="email" autocomplete="email" required placeholder="name@example.com">
        ${mode === 'reset' ? '' : `<label for="pw">Password</label><input id="pw" type="password" autocomplete="${mode === 'up' ? 'new-password' : 'current-password'}" minlength="6" required placeholder="At least 6 characters">`}
        <button class="btn go" type="submit" id="sb">${mode === 'up' ? 'Create account' : mode === 'in' ? 'Sign in' : 'Send the link'}</button>
      </form>
      ${mode === 'in' ? '<button class="linkb" type="button" data-m="reset">Forgot password?</button>' : mode === 'reset' ? '<button class="linkb" type="button" data-m="in">← Back to sign in</button>' : ''}
      <p class="amsg" id="msg" role="status" hidden></p>
    </div>`;
    box.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { mode = b.dataset.m; form(); const f = box.querySelector('input'); if (f) f.focus(); });
    document.getElementById('f').onsubmit = async e => {
      e.preventDefault();
      const em = document.getElementById('em').value.trim(), sb = document.getElementById('sb');
      if (!okEmail(em)) return msg('Type a real email address.', true);
      if (mode === 'reset') {
        sb.disabled = true; msg('Please wait…');
        const { error } = await A.reset(em); sb.disabled = false;
        return msg(error ? ERR(error) : 'We sent a link to ' + em + '. Open it to choose a new password.', !!error);
      }
      const pw = document.getElementById('pw').value;
      if (pw.length < 6) return msg('The password needs at least 6 characters.', true);
      sb.disabled = true; msg('Please wait…');
      try {
        if (mode === 'up') {
          const nm = document.getElementById('nm').value.trim(); if (!nm) { sb.disabled = false; return msg('Type your name.', true); }
          const { data, error } = await A.signUp(em, pw, nm, document.getElementById('cl').value.trim());
          if (error) throw error;
          if (!data.session) msg('Almost done: open the link in the email we sent to ' + em + ', then sign in.');
        } else {
          const { error } = await A.signIn(em, pw); if (error) throw error;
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

  /* ---------- profile page ---------- */
  function profile(u) {
    const d = TL.store.get(), md = (u && u.user_metadata) || {}, n = ORDER.filter(m => d[m]).length, bd = d.buildDone || {};
    const name = u ? md.name || u.email.split('@')[0] : 'Student', next = ORDER.find(m => !d[m]);
    box.innerHTML = `<div class="prof">
      <div class="who"><span class="ava" aria-hidden="true">${esc(name[0].toUpperCase())}</span><div><h1>${esc(name)}</h1><p class="mute">${u ? esc(u.email) : 'Accounts are off in this copy: progress is saved in this browser.'}${md.class ? ' · class ' + esc(md.class) : ''}</p></div></div>
      ${A.lastEvent === 'PASSWORD_RECOVERY' ? '<p class="amsg">You opened the reset link. Choose a new password below.</p>' : ''}
      <div class="stats"><div><b>${n} / 4</b><span>lessons done</span></div><div><b>${ORDER.filter(m => bd[m]).length} / 4</b><span>built yourself</span></div><div><b>${d.testBest != null ? d.testBest + ' / 12' : '–'}</b><span>best test score</span></div></div>
      <ul class="badges brow" aria-label="Badges">${TL.route(d).badges.map(b => `<li title="${esc(b.how)}">${TL.orn.medal(b.id, b.earned, 44)}<span>${esc(b.name)}</span><span class="sr">${b.earned ? 'earned' : 'not yet'}</span></li>`).join('')}</ul>
      <div class="ls">${ORDER.map(m => `<a class="m-${m}" href="${TL.METHODS[m].page}"><span class="dot" aria-hidden="true"></span><span class="lsn">${TL.METHODS[m].name}</span><span class="pl" aria-hidden="true"><i style="width:${Math.round((d[m] ? Math.max(TL.lessonProgress(m), .25) : TL.lessonProgress(m)) * 100)}%"></i></span><span class="lsd">${d[m] ? '✓' : ''}</span></a>`).join('')}</div>
      <div class="cta"><a class="btn go" href="${next ? TL.METHODS[next].page : 'test.html'}">${next ? 'Continue learning →' : 'Take the test →'}</a>${u ? '<button class="btn" id="out" type="button">Sign out</button>' : ''}</div>
      ${u ? `<details class="more"${A.lastEvent === 'PASSWORD_RECOVERY' ? ' open' : ''}><summary>Change password</summary>
        <form id="pwf" novalidate><label for="np">New password</label><input id="np" type="password" autocomplete="new-password" minlength="6" placeholder="At least 6 characters"><button class="btn" type="submit">Save the new password</button></form></details>` : ''}
      <p class="amsg" id="msg" role="status" hidden></p>
    </div>`;
    const out = document.getElementById('out'); if (out) out.onclick = () => A.signOut();
    const pf = document.getElementById('pwf');
    if (pf) pf.onsubmit = async e => {
      e.preventDefault(); const pw = document.getElementById('np').value;
      if (pw.length < 6) return msg('The password needs at least 6 characters.', true);
      const { error } = await A.updatePassword(pw); msg(error ? ERR(error) : 'Your new password is saved.', !!error);
      if (!error) document.getElementById('np').value = '';
    };
  }
  if (!A.ready) { profile(null); return; }
  A.onChange(u => { if (u) profile(u); });
})();
