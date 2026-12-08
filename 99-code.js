// LAAS · the mail page (99.html): the personal code in the link (?code=LAAS-XXXXXX), read before anything is drawn, kept for
// this visit and taken out of the address bar. No code, or the offer is over (28 Feb 2027): the normal buy page.
(() => {
  const ok = v => /^LAAS-[A-Z0-9]{6}$/.test(v || '') ? v : null, q = new URLSearchParams(location.search);
  let code = ok((q.get('code') || '').trim().toUpperCase()), kept = false;
  try {
    if (code) { sessionStorage.setItem('laas.99', code); kept = true; } else code = ok(sessionStorage.getItem('laas.99'));
  } catch { /* storage blocked: the code stays in the address bar */ }
  if (!code || Date.now() > Date.UTC(2027, 1, 28, 22, 59, 59)) { location.replace('buy.html'); return; }
  if (kept) { const u = new URL(location.href); u.searchParams.delete('code'); history.replaceState(history.state, '', u); }
  window.LAAS_CODE = code;
  // where the visitor came from, for the order
  window.LAAS_UTM = {};
  ['source', 'medium', 'campaign', 'content', 'term'].forEach(k => { const v = q.get('utm_' + k); if (v) window.LAAS_UTM[k] = v.slice(0, 100); });
})();
