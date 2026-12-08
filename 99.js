// LAAS · the mail page (99.html): the choices, the price on every button, and the way to the checkout.
// One click: Shopify's checkout opens with the lock in it and the code filled in.
(() => {
  if (!window.LAAS_CODE) return;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const card = $('#card'), root = document.documentElement;
  const PRICE = 99, LIST = 129, FLEX = 9.99;
  const eur = n => '€' + (Number.isInteger(n) ? n : n.toFixed(2));
  const pick = () => ({ finish: card.finish.value, qty: +card.qty.value, flex: card.flex.checked });
  $$('[data-code]').forEach(el => { el.textContent = window.LAAS_CODE; });

  const paint = () => {
    const { finish, qty, flex } = pick(), add = flex ? FLEX * qty : 0, sum = Math.round((PRICE * qty + add) * 100) / 100;
    root.dataset.finish = finish;
    $$('[data-label]').forEach(el => { el.textContent = (qty > 1 ? 'Get both for ' : 'Get it for ') + eur(sum); });
    $$('[data-sum]').forEach(el => { el.textContent = eur(sum); });
    $$('[data-was]').forEach(el => { el.textContent = eur(Math.round((LIST * qty + add) * 100) / 100); });
  };
  card.addEventListener('change', paint);
  card.addEventListener('submit', e => { e.preventDefault(); $('.card [data-go]').click(); });
  paint();

  // straight to Shopify's checkout (a cart permalink) with the lock, the code and the campaign; the site's own cart stays as it is
  const ids = { black: '43924317274379', steel: '43924324516107', flex: '43893585707275' };
  // Denmark pays in kroner (999 kr, a little more than €129), so the code alone stops at 767 kr: LAAS99DK takes it down to 739 kr, €99.
  // It only works in Denmark, and anywhere else the checkout would show a warning, so it goes along for Danes only.
  const danish = Intl.DateTimeFormat().resolvedOptions().timeZone === 'Europe/Copenhagen' || /^da\b/i.test(navigator.language || '');
  const to = () => {
    const { finish, qty, flex } = pick(), p = new URLSearchParams({ locale: 'en', ref: 'laaslocks', discount: window.LAAS_CODE + (danish ? ',LAAS99DK' : '') });
    Object.entries(window.LAAS_UTM || {}).forEach(([k, v]) => { p.set('utm_' + k, v); p.set(`attributes[utm_${k}]`, v); });
    p.set('attributes[landing]', '/99.html');
    return `https://laas-copenhagen.myshopify.com/cart/${ids[finish]}:${qty}${flex ? `,${ids.flex}:${qty}` : ''}?${p}`;
  };
  $$('[data-go]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); location.href = to(); }));

  // a finish that sells out in Shopify cannot be picked
  ['black', 'steel'].forEach(f => fetch(`https://shop.laaslocks.com/products/ring-lock-${f}.js`).then(r => r.ok ? r.json() : null).then(p => {
    if (!p || p.available !== false) return;
    const i = $(`input[value="${f}"]`); i.disabled = true; i.checked = false;
    const other = $('input[name="finish"]:not(:disabled)'); if (other) other.checked = true;
    paint();
  }).catch(() => {}));

  // the bar at the bottom, once the card's own button is out of sight (also behind the cookie row: consent.js sets --consent-h)
  const bar = $('#bar'), btn = $('.card [data-go]');
  bar.hidden = false;
  let queued = 0;
  const look = () => {
    queued = 0;
    const r = btn.getBoundingClientRect(), row = parseFloat(root.style.getPropertyValue('--consent-h')) || 0;
    const on = r.bottom < 0 || r.bottom - 12 > innerHeight - row;
    bar.classList.toggle('is-on', on); bar.inert = !on;
  };
  const later = () => { queued = queued || requestAnimationFrame(look); };
  addEventListener('scroll', later, { passive: true });
  addEventListener('resize', later);
  new MutationObserver(later).observe(root, { attributes: true, attributeFilter: ['style'] });
  look();

  // the films play while you see them
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const vo = new IntersectionObserver(es => es.forEach(({ target: v, isIntersecting: on }) => {
      if (on && !v.src) v.src = v.dataset.src;
      if (on) v.play().catch(() => {}); else v.pause();
    }), { rootMargin: '100px' });
    $$('video[data-src]').forEach(v => vo.observe(v));
  }
})();
