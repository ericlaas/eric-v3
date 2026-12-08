// LAAS · the mail page (99.html): the choices, the price on every button, and the way to the checkout.
// The cart is the site's own (localStorage laas.cart.v1.en); checkout-v2.html hands it to Shopify with the code filled in.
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

  // the choice becomes the cart just before the click lands (so the statistics see it too)
  const fill = () => {
    const { finish, qty, flex } = pick(), name = finish === 'steel' ? 'Steel' : 'Black';
    const items = [{ id: 'ring-lock', name: 'Ring-Lock', finish: name, unit: PRICE, qty, img: `images/lock-${finish}-render.jpg` }];
    if (flex) items.push({ id: 'flex-mount', name: 'Flex-Mount', finish: '', unit: FLEX, qty, img: 'images/flexmount.jpg' });
    try { localStorage.setItem('laas.cart.v1.en', JSON.stringify(items)); return true; } catch { return false; }
  };
  const ids = { black: '43924317274379', steel: '43924324516107', flex: '43893585707275' };
  $$('[data-go]').forEach(a => {
    ['pointerdown', 'keydown'].forEach(t => a.addEventListener(t, e => { if (t === 'pointerdown' || e.key === 'Enter') fill(); }));
    a.addEventListener('click', e => {
      if (fill()) return;
      // storage blocked: straight to Shopify, code included
      e.preventDefault();
      const { finish, qty, flex } = pick();
      location.href = `https://laas-copenhagen.myshopify.com/cart/${ids[finish]}:${qty}${flex ? `,${ids.flex}:${qty}` : ''}?discount=${window.LAAS_CODE}&ref=laaslocks`;
    });
  });

  // a finish that sells out in Shopify cannot be picked
  ['black', 'steel'].forEach(f => fetch(`https://shop.laaslocks.com/products/ring-lock-${f}.js`).then(r => r.ok ? r.json() : null).then(p => {
    if (!p || p.available !== false) return;
    const i = $(`input[value="${f}"]`); i.disabled = true; i.checked = false;
    const other = $('input[name="finish"]:not(:disabled)'); if (other) other.checked = true;
    paint();
  }).catch(() => {}));

  // the bar at the bottom of a phone, once the card's own button is out of sight
  const bar = $('#bar'), seen = new Map();
  bar.hidden = false;
  const io = new IntersectionObserver(es => {
    es.forEach(e => seen.set(e.target, e.isIntersecting));
    bar.classList.toggle('is-on', ![...seen.values()].some(Boolean));
    bar.inert = !bar.classList.contains('is-on');
  });
  $$('main [data-go]').forEach(a => io.observe(a));

  // the films play while you see them
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const vo = new IntersectionObserver(es => es.forEach(({ target: v, isIntersecting: on }) => {
      if (on && !v.src) v.src = v.dataset.src;
      if (on) v.play().catch(() => {}); else v.pause();
    }), { rootMargin: '100px' });
    $$('video[data-src]').forEach(v => vo.observe(v));
  }
})();
