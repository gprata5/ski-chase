/* Offline play, and the "Add to Home Screen" bar. The bar shows only on the hosted site, in a browser tab, until it is closed or installed. */
{
  const box = document.getElementById('install'), txt = document.getElementById('installText'), go = document.getElementById('installGo'), menu = document.getElementById('menu'), KEY = 'ski-chase-install-hidden';
  if ('serviceWorker' in navigator && window.isSecureContext && window.top === window.self) {
    addEventListener('load', () => navigator.serviceWorker.register('sw.js').then(reg => {
      // Look for a new version on opening, and on coming back: a Home Screen copy can stay open for days.
      const check = () => { if (!document.hidden) reg.update().catch(() => { /* offline */ }); };
      check(); document.addEventListener('visibilitychange', check);
    }).catch(() => { /* still playable online */ }));
  }
  const hosted = location.protocol === 'https:' && window.top === window.self;
  const installed = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let off = false, offer = null, wanted = false;
  try { off = localStorage.getItem(KEY) === '1'; } catch { /* storage blocked */ }
  // Only on the menu, and with room left to scroll past it.
  const place = () => { box.hidden = !wanted || menu.hidden || document.documentElement.classList.contains('gifting'); menu.style.setProperty('--bar', box.hidden ? '0px' : box.offsetHeight + 'px'); };
  const open = on => { wanted = on; place(); };
  document.getElementById('installX').onclick = () => { open(false); try { localStorage.setItem(KEY, '1'); } catch { /* shows again next time */ } };
  go.onclick = () => { if (!offer) return; const o = offer; offer = null; open(false); o.prompt(); };
  if (hosted && !installed && !off) {
    new MutationObserver(place).observe(menu, { attributes: true, attributeFilter: ['hidden'] });
    addEventListener('resize', place); addEventListener('giftchange', place);
    if (ios) { txt.innerHTML = 'Play it like an app: tap <b>Share</b>, then <b>Add to Home Screen</b>.'; open(true); }
    addEventListener('beforeinstallprompt', e => { e.preventDefault(); offer = e; txt.textContent = 'Install Ski Chase on this device.'; go.hidden = false; open(true); });
    addEventListener('appinstalled', () => open(false));
  }
}
