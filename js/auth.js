/* auth.js — accounts with Supabase (email + password).
   Progress (lessons done, map, best test score) is saved to the account and synced between devices.
   If Supabase keys are empty in config.js, the site works as before without accounts. */
(function () {
  const CFG = window.TL_CONFIG || {};
  const ready = !!(CFG.supabaseUrl && CFG.supabaseAnonKey && window.supabase && window.supabase.createClient);
  // checked = the first session check has finished (js/guard.js waits for it)
  const A = TL.auth = { ready, user: null, client: null, listeners: [], checked: !ready };
  A.name = () => A.user ? (A.user.user_metadata && A.user.user_metadata.name) || A.user.email.split('@')[0] : '';
  // avatar button and menu in the top bar (built by nav.js)
  const setLink = () => {
    const name = A.name();
    document.querySelectorAll('[data-acc-initial]').forEach(e => { e.textContent = name ? name[0].toUpperCase() : '?'; });
    document.querySelectorAll('[data-acc-name]').forEach(e => { e.textContent = name || (ready ? 'Not signed in' : 'Accounts are off'); });
    document.querySelectorAll('[data-acc-mail]').forEach(e => { e.textContent = A.user ? A.user.email : ''; });
    document.querySelectorAll('[data-signout]').forEach(e => { e.hidden = !A.user; });
  };
  A.onChange = fn => { A.listeners.push(fn); fn(A.user); };
  const emit = () => { setLink(); A.listeners.forEach(fn => fn(A.user)); };
  if (!ready) { emit(); return; }

  A.client = window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseAnonKey);

  // ---- progress sync ----
  const merge = (a, b) => {
    const out = Object.assign({}, a, b);
    ['med', 'bis', 'alt', 'perp', 'map', 'build', 'euler', 'noHints'].forEach(k => { out[k] = !!(a[k] || b[k]); if (!out[k]) delete out[k]; });
    // lesson progress parts (learn / try / remember / check, 0..1): keep the bigger value
    const lp = {}; [a.lp || {}, b.lp || {}].forEach(src => Object.entries(src).forEach(([m, o]) => { lp[m] = lp[m] || {}; Object.entries(o || {}).forEach(([k, v]) => { lp[m][k] = Math.max(lp[m][k] || 0, +v || 0); }); }));
    if (Object.keys(lp).length) out.lp = lp; else delete out.lp;
    const t = [a.testBest, b.testBest].filter(v => typeof v === 'number');
    if (t.length) out.testBest = Math.max(...t); else delete out.testBest;
    // Build it: finished constructions (union) and best challenge score (max)
    const bd = Object.assign({}, a.buildDone, b.buildDone); ['med', 'bis', 'alt', 'perp'].forEach(k => { bd[k] = !!((a.buildDone || {})[k] || (b.buildDone || {})[k]); if (!bd[k]) delete bd[k]; });
    if (Object.keys(bd).length) out.buildDone = bd; else delete out.buildDone;
    // expedition: finished missions (union) and reflections (per stop, the newest answers win)
    const ms = {}; ['med', 'bis', 'alt', 'perp'].forEach(k => { if ((a.missions || {})[k] || (b.missions || {})[k]) ms[k] = true; });
    if (Object.keys(ms).length) out.missions = ms; else delete out.missions;
    const rf = {}; [a.refl || {}, b.refl || {}].forEach(src => Object.entries(src).forEach(([m, o]) => { if (o && Array.isArray(o.a) && (!rf[m] || (+o.t || 0) > (+rf[m].t || 0))) rf[m] = o; }));
    if (Object.keys(rf).length) out.refl = rf; else delete out.refl;
    const bb = [a.buildBest, b.buildBest].filter(v => typeof v === 'number');
    if (bb.length) out.buildBest = Math.max(...bb); else delete out.buildBest;
    return out;
  };
  let timer = 0;
  async function push() {
    if (!A.user) return;
    const { error } = await A.client.from('progress').upsert({ user_id: A.user.id, data: TL.store.get(), updated_at: new Date().toISOString() });
    if (error) console.warn('[auth] save failed', error.message);
  }
  async function pull() {
    if (!A.user) return;
    const { data, error } = await A.client.from('progress').select('data').eq('user_id', A.user.id).maybeSingle();
    if (error) { console.warn('[auth] load failed', error.message); return; }
    const merged = merge(TL.store.get(), (data && data.data) || {});
    Object.entries(merged).forEach(([k, v]) => TL.store.raw(k, v));
    await push();
  }
  // every local save also goes to the account (debounced)
  const localSet = TL.store.set;
  TL.store.raw = localSet;
  TL.store.set = (k, v) => { localSet(k, v); clearTimeout(timer); timer = setTimeout(push, 600); };

  A.signUp = (email, password, name, klass) => A.client.auth.signUp({ email, password, options: { data: { name, class: klass } } });
  A.signIn = (email, password) => A.client.auth.signInWithPassword({ email, password });
  A.signOut = () => A.client.auth.signOut();
  A.reset = email => A.client.auth.resetPasswordForEmail(email, { redirectTo: location.origin + '/account.html' });
  A.updatePassword = password => A.client.auth.updateUser({ password });
  A.pull = pull;

  A.client.auth.getSession().then(({ data }) => { A.user = data.session ? data.session.user : null; A.checked = true; emit(); if (A.user) pull().then(emit); });
  A.client.auth.onAuthStateChange((ev, session) => {
    const was = A.user && A.user.id; A.user = session ? session.user : null; A.checked = true; A.lastEvent = ev;
    if (A.user && A.user.id !== was) pull().then(emit); else emit();
  });
})();
