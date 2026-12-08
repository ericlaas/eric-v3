// LAAS · the mail page (99.html): the personal code in the link (?code=LAAS-XXXXXX), read before anything is drawn.
// Kept in this browser (laas.code, as i18n.js does it) so the buy page and the checkout know it too, then taken out of the
// address bar. No code, or the offer is over (28 Feb 2027): the normal buy page.
(() => {
  const ok = v => /^LAAS-[A-Z0-9]{6}$/.test(v || '') ? v : null, q = new URLSearchParams(location.search);
  let code = ok((q.get('code') || '').trim().toUpperCase()), kept = false;
  try {
    if (code) { localStorage.setItem('laas.code', code); kept = true; }
    else code = ok(localStorage.getItem('laas.code'));
    // where the visitor came from, as cart-nav.js keeps it, for the order (shopify.js passes it on)
    const out = {};
    ['source', 'medium', 'campaign', 'content', 'term'].forEach(k => { const v = q.get('utm_' + k); if (v) out[k] = v.slice(0, 100); });
    if (Object.keys(out).length) localStorage.setItem('laas.utm', JSON.stringify({ ...out, landing: location.pathname.slice(0, 100), t: Date.now() }));
  } catch { /* storage blocked: the page still works, the code is typed in at the checkout */ }
  if (!code || Date.now() > Date.UTC(2027, 1, 28, 22, 59, 59)) { location.replace('buy.html'); return; }
  if (kept) { const u = new URL(location.href); u.searchParams.delete('code'); history.replaceState(history.state, '', u); }
  window.LAAS_CODE = code;
})();
