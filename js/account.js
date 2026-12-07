/* account.js — sign up, sign in, profile with saved progress. */
(function () {
  const A = TL.auth, box = document.getElementById('acc'), esc = TL.render.esc;
  let mode = 'up';
  const msg = (t, bad) => { const m = document.getElementById('msg'); m.className = 'amsg' + (bad ? ' bad' : ''); m.textContent = t; m.hidden = !t; };
  const ERR = e => {
    const t = (e && e.message) || String(e);
    if (/invalid login/i.test(t)) return 'Wrong email or password.';
    if (/already registered/i.test(t)) return 'This email already has an account. Sign in instead.';
    if (/at least 6/i.test(t)) return 'The password needs at least 6 characters.';
    if (/email not confirmed/i.test(t)) return 'Open the link in the email we sent you first.';
    if (/rate limit/i.test(t)) return 'Too many tries. Wait a minute and try again.';
    return t;
  };

  function form() {
    box.innerHTML = `<div class="aform">
      <div class="seg" role="tablist"><button type="button" role="tab" data-m="up" aria-selected="${mode === 'up'}">Create account</button><button type="button" role="tab" data-m="in" aria-selected="${mode === 'in'}">Sign in</button></div>
      <form id="f" novalidate>
        ${mode === 'up' ? `<label for="nm">Your name</label><input id="nm" autocomplete="name" maxlength="40" required placeholder="Alikhan">
        <label for="cl">Class</label><input id="cl" maxlength="20" placeholder="7A">` : ''}
        <label for="em">Email</label><input id="em" type="email" autocomplete="email" required placeholder="name@example.com">
        <label for="pw">Password</label><input id="pw" type="password" autocomplete="${mode === 'up' ? 'new-password' : 'current-password'}" minlength="6" required placeholder="At least 6 characters">
        <button class="btn go" type="submit" id="sb">${mode === 'up' ? 'Create account' : 'Sign in'}</button>
        ${mode === 'in' ? '<button class="linkb" type="button" id="fg">Forgot password?</button>' : ''}
      </form>
      <p class="amsg" id="msg" hidden></p>
    </div>`;
    box.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { mode = b.dataset.m; form(); });
    document.getElementById('f').onsubmit = async e => {
      e.preventDefault();
      const em = document.getElementById('em').value.trim(), pw = document.getElementById('pw').value;
      if (!/^\S+@\S+\.\S+$/.test(em)) return msg('Type a real email address.', true);
      if (pw.length < 6) return msg('The password needs at least 6 characters.', true);
      const sb = document.getElementById('sb'); sb.disabled = true; msg('Please wait…');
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
    const fg = document.getElementById('fg');
    if (fg) fg.onclick = async () => {
      const em = document.getElementById('em').value.trim();
      if (!/^\S+@\S+\.\S+$/.test(em)) return msg('Type your email first, then press "Forgot password?".', true);
      const { error } = await A.reset(em); msg(error ? ERR(error) : 'We sent a link to reset your password.', !!error);
    };
  }

  function profile(u) {
    const d = TL.store.get(), md = u.user_metadata || {}, order = ['med', 'bis', 'alt', 'perp'];
    const n = order.filter(m => d[m]).length;
    box.innerHTML = `<div class="prof">
      <div class="who"><span class="ava">${esc((md.name || u.email)[0].toUpperCase())}</span><div><h2>${esc(md.name || u.email.split('@')[0])}</h2><p class="small">${esc(u.email)}${md.class ? ' · class ' + esc(md.class) : ''}</p></div></div>
      <div class="stats"><div><b>${n} / 4</b><span>lessons done</span></div><div><b>${d.map ? '✓' : '–'}</b><span>city map</span></div><div><b>${d.testBest != null ? d.testBest + ' / 12' : '–'}</b><span>best test score</span></div></div>
      <div class="ls">${order.map(m => `<a class="m-${m}" href="${TL.METHODS[m].page}"><span>${d[m] ? '✓' : '○'}</span>${TL.METHODS[m].name}</a>`).join('')}</div>
      <p class="small">Your progress is saved to this account, so it is the same on every device where you sign in.</p>
      <div class="cta"><a class="btn go" href="${n < 4 ? TL.METHODS[order.find(m => !d[m])].page : 'test.html'}">${n < 4 ? 'Continue learning →' : 'Take the test →'}</a><button class="btn" id="out" type="button">Sign out</button></div>
    </div>`;
    document.getElementById('out').onclick = () => A.signOut();
  }

  if (!A.ready) {
    box.innerHTML = '<div class="aform"><h2>Accounts are not switched on yet</h2><p class="small">The site owner needs to add the Supabase keys to the settings. Everything else works without an account: your progress is saved in this browser.</p></div>';
    return;
  }
  A.onChange(u => u ? profile(u) : form());
})();
