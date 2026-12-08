// LAAS · the mail page (99.html): the personal code in the link (?code=LAAS-XXXXXX), read before anything is drawn and kept
// for this visit. It stays in the address bar, so the price survives "Open in Safari" from a mail app. No code, or the offer is over (28 Feb 2027): the normal buy page.
(() => {
  const ok = v => /^LAAS-[A-Z0-9]{6}$/.test(v || '') ? v : null, q = new URLSearchParams(location.search);
  let code = ok((q.get('code') || '').trim().toUpperCase());
  try {
    if (code) sessionStorage.setItem('laas.99', code); else code = ok(sessionStorage.getItem('laas.99'));
  } catch { /* storage blocked: the code is still in the address bar */ }
  if (!code || Date.now() > Date.UTC(2027, 1, 28, 22, 59, 59)) { location.replace('buy.html'); return; }
  // statistics (only after a yes, see consent.js) get the address without the code
  const u = new URL(location.href); u.searchParams.delete('code');
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { dataLayer.push(arguments); };
  gtag('set', { page_location: u.href });
  window.LAAS_CODE = code;
  // where the visitor came from, for the order
  window.LAAS_UTM = {};
  ['source', 'medium', 'campaign', 'content', 'term'].forEach(k => { const v = q.get('utm_' + k); if (v) window.LAAS_UTM[k] = v.slice(0, 100); });
})();
