/* Matt's 40th birthday present: a wrapped box over the menu, then a card. It stays unwrapped on this device until it is wrapped up again. */
{
  const $ = id => document.getElementById(id), KEY = 'ski-chase-unwrapped', root = document.documentElement;
  const gift = $('gift'), box = $('gbox'), card = $('gcard'), menu = $('menu'), cv = $('confetti'), c = cv.getContext('2d'), still = matchMedia('(prefers-reduced-motion: reduce)');
  const COLOURS = ['#e4322b', '#f7b32b', '#1f6fd6', '#5cc3cf', '#e0559a', '#fff'];
  let W = 0, H = 0, flakes = [], bits = [], running = false, timers = [];

  function canvas(el, units, draw) {   // sized from its place on the page, drawn in game metres
    const w = el.clientWidth, h = el.clientHeight, d = Math.min(2, devicePixelRatio || 1); if (!w) return;
    el.width = w * d; el.height = h * d; const k = el.getContext('2d'), s = w * d / units; k.scale(s, s); k.translate(units / 2, 0); draw(k, h / w * units);
  }
  function hat(k) {
    k.fillStyle = '#e4322b'; k.beginPath(); k.moveTo(-.62, -4); k.lineTo(.05, -5.7); k.lineTo(.62, -4); k.quadraticCurveTo(0, -3.75, -.62, -4); k.fill();
    for (const [x, y, r] of [[-.2, -4.3, .13], [.22, -4.45, .13], [0, -4.95, .11]]) { k.fillStyle = '#fff8f0'; k.beginPath(); k.arc(x, y, r, 0, 7); k.fill(); }
    k.fillStyle = '#f7b32b'; k.beginPath(); k.arc(.05, -5.75, .24, 0, 7); k.fill();
  }
  function balloon(k, x, y, word, fill, shade, hx, hy) {
    k.strokeStyle = '#2b1745'; k.lineWidth = .06; k.beginPath(); k.moveTo(x, y + 1.4); k.quadraticCurveTo(x, hy - .6, hx, hy); k.stroke();
    k.fillStyle = shade; k.beginPath(); k.ellipse(x, y, 1.18, 1.36, 0, 0, 7); k.fill(); k.beginPath(); k.moveTo(x - .22, y + 1.6); k.lineTo(x, y + 1.25); k.lineTo(x + .22, y + 1.6); k.fill();
    k.save(); k.beginPath(); k.ellipse(x, y, 1.18, 1.36, 0, 0, 7); k.clip(); k.fillStyle = fill; k.beginPath(); k.ellipse(x - .22, y - .18, 1.16, 1.34, 0, 0, 7); k.fill(); k.restore();
    k.fillStyle = '#fff'; k.font = '1.7px "Titan One",Impact,sans-serif'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText(word, x, y + .08);
  }
  const drawPeek = () => canvas($('peek'), 6, k => { k.translate(0, 5.9); Scene.yeti(k, { t: 0, mode: 'run' }); hat(k); });
  const drawParty = () => canvas($('party'), 8.6, (k, h) => { k.translate(0, h - .4); balloon(k, -2.75, -7.1, '4', '#e4322b', '#b3201c', -1.7, -5); balloon(k, 2.75, -7.1, '0', '#1f6fd6', '#174f9c', 1.7, -5); Scene.yeti(k, { t: 0, mode: 'cheer' }); hat(k); });

  function size() {
    const d = Math.min(2, devicePixelRatio || 1); W = gift.clientWidth; H = gift.clientHeight; cv.width = W * d; cv.height = H * d; c.setTransform(d, 0, 0, d, 0, 0);
    flakes = Array.from({ length: Math.min(120, Math.round(W * H / 9000)) }, () => ({ x: Math.random() * W, y: Math.random() * H, r: 1 + Math.random() * 2.6, s: 18 + Math.random() * 50, p: Math.random() * 6 }));
    drawPeek(); if (!card.hidden) drawParty();
  }
  let last = 0;
  function tick(now) {
    if (!running) return; requestAnimationFrame(tick); const dt = Math.min(.05, (now - last) / 1000); last = now; c.clearRect(0, 0, W, H); c.fillStyle = '#fff';
    for (const f of flakes) { f.y += f.s * dt; f.p += dt; if (f.y > H + 5) { f.y = -5; f.x = Math.random() * W; } c.beginPath(); c.arc(f.x + Math.sin(f.p) * 12, f.y, f.r, 0, 7); c.fill(); }
    bits = bits.filter(b => b.y < H + 30);
    for (const b of bits) { b.vy += 620 * dt; b.vx *= 1 - .7 * dt; b.vy *= 1 - .7 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.va * dt; c.save(); c.translate(b.x, b.y); c.rotate(b.a); c.fillStyle = b.c; c.fillRect(-b.w / 2, -b.h / 2, b.w, b.h * Math.abs(Math.cos(b.a * 1.3)) + 1); c.restore(); }
  }
  function burst() {
    const r = box.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    for (let i = 0; i < 180; i++) { const a = Math.random() * 6.3, v = 240 + Math.random() * 560; bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 320, a: Math.random() * 6, va: (Math.random() - .5) * 24, w: 6 + Math.random() * 6, h: 8 + Math.random() * 8, c: COLOURS[i % COLOURS.length] }); }
  }
  function birthday() {   // Happy Birthday to You: note, length in beats
    let t = 0; const G = 392, A = 440, B = 493.9, C = 523.3, D = 587.3, E = 659.3, F = 698.5, G2 = 784;
    for (const [n, b] of [[G, .75], [G, .25], [A, 1], [G, 1], [C, 1], [B, 2], [G, .75], [G, .25], [A, 1], [G, 1], [D, 1], [C, 2], [G, .75], [G, .25], [G2, 1], [E, 1], [C, 1], [B, 1], [A, 1], [F, .75], [F, .25], [E, 1], [C, 1], [D, 1], [C, 2]]) { SkiChase.tone(n, n, b * .36 + .12, .16, 'triangle', t); t += b * .36; }
  }
  function popCard() { card.hidden = false; drawParty(); void card.offsetWidth; card.classList.add('pop'); card.scrollTop = 0; $('gopen').focus({ preventScroll: true }); }
  function show() {
    root.classList.add('gifting'); gift.className = ''; card.hidden = true; card.classList.remove('pop'); menu.inert = true; bits = []; size(); dispatchEvent(new Event('giftchange'));
    if (!still.matches && !running) { running = true; last = performance.now(); requestAnimationFrame(tick); }
    gift.focus({ preventScroll: true });
  }
  box.addEventListener('click', () => {
    if (gift.classList.contains('opened')) return; gift.classList.add('opened');
    timers = still.matches ? [setTimeout(birthday, 200)] : [setTimeout(burst, 550), setTimeout(birthday, 700), setTimeout(popCard, 1100)];
    if (still.matches) popCard();
  });
  $('gopen').addEventListener('click', () => {
    try { localStorage.setItem(KEY, '1'); } catch { /* it will be wrapped again next time */ }
    timers.forEach(clearTimeout); gift.classList.add('bye');
    setTimeout(() => { root.classList.remove('gifting'); running = false; menu.inert = false; dispatchEvent(new Event('giftchange')); $('start').focus({ preventScroll: true }); }, still.matches ? 0 : 700);
  });
  $('rewrap').addEventListener('click', () => { try { localStorage.removeItem(KEY); } catch { /* nothing saved */ } menu.scrollTop = 0; show(); });
  addEventListener('resize', () => { if (root.classList.contains('gifting')) size(); });
  document.fonts?.ready.then(() => { if (!card.hidden) drawParty(); });
  if (root.classList.contains('gifting')) show();
}
