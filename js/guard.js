/* guard.js — every page except login.html needs a signed-in student.
   Loaded right after js/auth.js. Each page starts with <html class="guard">: CSS hides the page and shows a small
   loader until this script decides. Accounts not configured (no Supabase keys) → the site stays open with a notice. */
(function () {
  const A = TL.auth, root = document.documentElement;
  const open = () => root.classList.remove('guard');
  if (!A || !A.ready) {
    open();
    document.querySelectorAll('[data-acc-off]').forEach(e => { e.hidden = false; });
    return;
  }
  let file = location.pathname.split('/').pop() || 'index.html';
  if (!/\.html$/i.test(file)) file += '.html';             // hosts with "clean URLs" drop the .html
  const page = file + location.hash;
  const toLogin = () => {
    try { sessionStorage.setItem('tl-next', page); } catch (e) {}   // backup: some hosts drop the ?next= query
    location.replace('login.html?next=' + encodeURIComponent(page));
  };
  A.onChange(u => {
    if (!A.checked) return;          // the session check has not answered yet: keep the loader
    if (u) open(); else toLogin();   // also runs after "Sign out" on any page
  });
})();
