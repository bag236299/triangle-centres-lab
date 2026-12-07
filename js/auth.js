/* auth.js — accounts with Supabase (email + password).
   Progress (lessons done, map, best test score) is saved to the account and synced between devices.
   If Supabase keys are empty in config.js, the site works as before without accounts. */
(function () {
  const CFG = window.TL_CONFIG || {};
  const ready = !!(CFG.supabaseUrl && CFG.supabaseAnonKey && window.supabase && window.supabase.createClient);
  const A = TL.auth = { ready, user: null, client: null, listeners: [] };
  const link = () => document.querySelector('.tabsnav a[href="account.html"]');
  const setLink = () => {
    const a = link(); if (!a) return;
    const name = A.user ? (A.user.user_metadata && A.user.user_metadata.name) || A.user.email.split('@')[0] : null;
    a.querySelector('.acc').textContent = name ? name : 'Sign in';
  };
  A.onChange = fn => { A.listeners.push(fn); fn(A.user); };
  const emit = () => { setLink(); A.listeners.forEach(fn => fn(A.user)); };
  if (!ready) { emit(); return; }

  A.client = window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseAnonKey);

  // ---- progress sync ----
  const merge = (a, b) => {
    const out = Object.assign({}, a, b);
    ['med', 'bis', 'alt', 'perp', 'map', 'build'].forEach(k => { out[k] = !!(a[k] || b[k]); if (!out[k]) delete out[k]; });
    const t = [a.testBest, b.testBest].filter(v => typeof v === 'number');
    if (t.length) out.testBest = Math.max(...t); else delete out.testBest;
    // Build it: finished constructions (union) and best challenge score (max)
    const bd = Object.assign({}, a.buildDone, b.buildDone); ['med', 'bis', 'alt', 'perp'].forEach(k => { bd[k] = !!((a.buildDone || {})[k] || (b.buildDone || {})[k]); if (!bd[k]) delete bd[k]; });
    if (Object.keys(bd).length) out.buildDone = bd; else delete out.buildDone;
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
  A.pull = pull;

  A.client.auth.getSession().then(({ data }) => { A.user = data.session ? data.session.user : null; emit(); if (A.user) pull().then(emit); });
  A.client.auth.onAuthStateChange((ev, session) => {
    const was = A.user && A.user.id; A.user = session ? session.user : null;
    if (A.user && A.user.id !== was) pull().then(emit); else emit();
  });
})();
