/* Ski Chase: menu, controls, sound and the game loop. */
{
  const $ = id => document.getElementById(id), view = $('view'), ctx = view.getContext('2d'), menu = $('menu'), hero = $('hero'), poster = $('poster'), hud = $('hud'), veil = $('veil');
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), touch = matchMedia('(pointer: coarse)').matches;
  const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('ski-chase-' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('ski-chase-' + k, JSON.stringify(v)); } catch { /* storage blocked: play on without saving */ } } };
  const clock = t => { const n = Math.round(t * 10); return Math.floor(n / 600) + ':' + String(Math.floor(n % 600 / 10)).padStart(2, '0') + '.' + n % 10; };
  let W = 0, H = 0, dpr = 1, g = null, fx = null, paused = false, over = false, last = 0, opts = { mode: 'chase', piste: 'blue', ...store.get('last', {}) }, bests = store.get('bests', {}), muted = store.get('muted', false), callTimer = 0;
  if (!Sim.PISTES[opts.piste]) opts.piste = 'blue';
  if (opts.mode !== 'slalom') opts.mode = 'chase';

  /* sound: all made on the spot, nothing to download */
  let ac = null, out, noise, wind;
  /* A silent, looping track. While a media element is playing, iPhones treat the page as a media player, so silent mode
     no longer mutes the game. The audioSession request alone isn't honoured everywhere. */
  let quiet = null;
  function silentTrack() {
    const n = 8000, v = new DataView(new ArrayBuffer(44 + n)), put = (at, t) => [...t].forEach((c, i) => v.setUint8(at + i, c.charCodeAt(0)));
    put(0, 'RIFF'); v.setUint32(4, 36 + n, true); put(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); put(36, 'data'); v.setUint32(40, n, true);
    for (let i = 0; i < n; i++) v.setUint8(44 + i, 128);           // 8-bit silence, one second
    let bin = ''; for (let i = 0; i < v.byteLength; i++) bin += String.fromCharCode(v.getUint8(i));
    const a = new Audio('data:audio/wav;base64,' + btoa(bin)); a.loop = true; a.setAttribute('playsinline', ''); a.disableRemotePlayback = true; return a;
  }
  /* Only while there is something to hear (a run, or the birthday present), so it doesn't hold up your music the rest of the time. */
  function holdSound() {
    const on = !muted && !document.hidden && (!!g && !paused || document.documentElement.classList.contains('gifting'));
    try { if (navigator.audioSession) navigator.audioSession.type = on ? 'playback' : 'auto'; } catch { /* not supported */ }
    try { if (on) { quiet = quiet || silentTrack(); if (quiet.paused) quiet.play()?.catch?.(() => {}); } else quiet?.pause(); } catch { /* no media playback available */ }
  }
  function wake() {
    holdSound();
    if (muted) return;
    try {
      if (!ac || ac.state === 'closed') {
        ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createDynamicsCompressor(); out.connect(ac.destination);
        noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        const s = ac.createBufferSource(), f = ac.createBiquadFilter(); wind = ac.createGain(); s.buffer = noise; s.loop = true; f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = .6; wind.gain.value = 0; s.connect(f).connect(wind).connect(out); s.start(); wind.f = f;
      }
      if (ac.state !== 'running') ac.resume()?.catch?.(() => {});
    } catch { ac = null; /* no audio available */ }
  }
  for (const e of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(e, wake, true);
  const ready = () => ac && !muted && ac.state === 'running';
  function fade(src, vol, len, wait) { const a = ac.createGain(), t = ac.currentTime + wait; a.gain.setValueAtTime(.0001, t); a.gain.exponentialRampToValueAtTime(vol, t + .01); a.gain.exponentialRampToValueAtTime(.0001, t + len); src.connect(a).connect(out); src.start(t); src.stop(t + len + .05); }
  function tone(from, to, len, vol = .2, type = 'sine', wait = 0) { if (!ready()) return; const o = ac.createOscillator(), t = ac.currentTime + wait; o.type = type; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + len); fade(o, vol, len, wait); }
  function thump(freq, len, vol = .5) { if (!ready()) return; const s = ac.createBufferSource(), f = ac.createBiquadFilter(); s.buffer = noise; f.type = 'lowpass'; f.frequency.value = freq; s.connect(f); const a = ac.createGain(), t = ac.currentTime; a.gain.setValueAtTime(vol, t); a.gain.exponentialRampToValueAtTime(.0001, t + len); f.connect(a).connect(out); s.start(t, Math.random()); s.stop(t + len); }
  const roar = () => { tone(150, 60, 1, .3, 'sawtooth'); tone(97, 45, 1.1, .3, 'square'); thump(500, 1, .5); };
  const tune = notes => notes.forEach((n, i) => tone(n, n, .3, .18, 'triangle', i * .13));

  /* controls */
  const keys = {}, fingers = new Map(); let tuckHeld = false;
  const MAP = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowDown: 'tuck', KeyS: 'tuck', Space: 'tuck', ArrowUp: 'brake', KeyW: 'brake' };
  const playing = () => g && !paused && !over;
  addEventListener('keydown', e => {
    if (!g) return;
    if ((e.code === 'KeyP' || e.code === 'Escape') && !e.repeat && !over) { e.preventDefault(); paused ? resume() : pause(); return; }
    if (MAP[e.code] && playing()) { keys[MAP[e.code]] = true; e.preventDefault(); }
  });
  addEventListener('keyup', e => { if (MAP[e.code]) keys[MAP[e.code]] = false; });
  const letGo = () => { for (const k in keys) keys[k] = false; fingers.clear(); tuckHeld = false; $('tuck').classList.remove('on'); };
  addEventListener('blur', letGo);
  view.addEventListener('pointerdown', e => { if (!playing()) return; e.preventDefault(); try { view.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ } fingers.set(e.pointerId, e.clientX < W / 2 ? 'left' : 'right'); });
  view.addEventListener('pointermove', e => { if (fingers.has(e.pointerId)) fingers.set(e.pointerId, e.clientX < W / 2 ? 'left' : 'right'); });
  for (const n of ['pointerup', 'pointercancel']) view.addEventListener(n, e => fingers.delete(e.pointerId));
  view.addEventListener('contextmenu', e => e.preventDefault());
  $('tuck').addEventListener('pointerdown', e => { e.preventDefault(); $('tuck').setPointerCapture(e.pointerId); tuckHeld = true; $('tuck').classList.add('on'); });
  for (const n of ['pointerup', 'pointercancel']) $('tuck').addEventListener(n, () => { tuckHeld = false; $('tuck').classList.remove('on'); });
  $('tuck').addEventListener('contextmenu', e => e.preventDefault());
  // stop iPhones scrolling, zooming or selecting during a run
  document.addEventListener('touchmove', e => { if (playing()) e.preventDefault(); }, { passive: false });
  document.addEventListener('gesturestart', e => e.preventDefault());
  function input() { const f = [...fingers.values()], l = f.includes('left'), r = f.includes('right'); return { left: keys.left || l && !r, right: keys.right || r && !l, tuck: keys.tuck || tuckHeld || l && r, brake: keys.brake }; }

  /* menu */
  const key = () => opts.mode + '-' + opts.piste;
  function describe() {
    const P = Sim.PISTES[opts.piste], best = bests[key()];
    $('about').textContent = (opts.mode === 'slalom' ? `${P.length.toLocaleString('en-GB')} m with gates. Ski between each pair of poles. Miss one and you lose ${Sim.GATE_PENALTY} seconds, and the yeti gets closer.`
      : `${P.length.toLocaleString('en-GB')} m to the lodge. Dodge the trees, rocks, snowmen and novices, and get there before the yeti gets you.`) + { blue: '', red: ' Steeper and faster, with ice at the edges.', black: ' Steep and very fast, with ice all over: you can’t turn or brake on it.' }[opts.piste] + (best ? ` Your best is ${clock(best)}.` : '');
  }
  function showMenu() {
    g = null; paused = over = false; menu.hidden = false; hud.hidden = veil.hidden = true; if (wind) wind.gain.value = 0;
    for (const n of ['mode', 'piste']) for (const r of document.getElementsByName(n)) r.checked = r.value === opts[n];
    if (quiet) holdSound(); describe(); view.hidden = true; paint();
  }
  $('setup').addEventListener('change', e => { opts[e.target.name] = e.target.value; store.set('last', opts); describe(); });
  $('setup').addEventListener('submit', e => { e.preventDefault(); begin(); });
  $('keys').textContent = touch ? 'Hold the left or right side of the screen to turn. Hold Tuck to go faster.' : 'Left and right arrows turn, down tucks for speed, up brakes, P pauses.';

  /* a run */
  function begin() {
    g = Sim.create({ ...opts, seed: Math.floor(Math.random() * 2 ** 31) });
    fx = { t: 0, camX: 0, shake: 0, trail: [], puffs: [], top: 0, right: 0 };
    paused = over = false; wake(); letGo(); menu.hidden = veil.hidden = true; view.hidden = false; size(); hud.hidden = false; document.activeElement?.blur(); measure(); clearCall(); say(opts.mode === 'slalom' ? 'Through the gates!' : 'Go!'); tune([392, 392, 587]);
  }
  function measure() { if (!g) return; const r = $('tools').getBoundingClientRect(); fx.top = r.bottom; fx.right = Math.max(0, W - r.right - 10); }
  const clearCall = () => { clearTimeout(callTimer); $('call').classList.remove('on'); };
  function say(words) { clearCall(); $('call').textContent = words; $('call').classList.add('on'); callTimer = setTimeout(clearCall, 1300); }
  function puff(x, y, n, power = 1, col) { for (let i = 0; i < n; i++) fx.puffs.push({ x, y, z: .3, vx: (Math.random() - .5) * 7 * power, vy: (Math.random() - .3) * 5 * power, vz: Math.random() * 6 * power, r: .12 + Math.random() * .3, life: .4 + Math.random() * .4, col: col || (Math.random() < .5 ? '#fff' : '#dcd6f2') }); }

  const CRASH = { tree: 'Timber!', rock: 'Crunch!', novice: 'Sorry!' };
  const ON = {
    crash(e) { say(CRASH[e.what]); fx.shake = 1; puff(e.x, e.y, 26, 1.3); thump(420, .5, .9); tone(190, 60, .35, .3, 'triangle'); },
    snowman(e) { say('Snow in your face!'); fx.shake = .4; puff(e.x, e.y, 34, 1.5); thump(1500, .3, .6); },
    ice() { say('Ice!'); if (ready()) { tone(1900, 1300, .3, .05, 'sawtooth'); tone(2600, 1700, .22, .04, 'sawtooth'); } },
    jump() { say('Air time!'); tone(260, 720, .4, .16); },
    land() { puff(g.me.x, g.me.y, 16); thump(600, .22, .5); },
    gate(e) { tone(700 + Math.min(e.streak, 10) * 45, 900 + Math.min(e.streak, 10) * 45, .18, .16, 'triangle'); if (e.streak % 5 === 0) say(e.streak + ' gates in a row!'); },
    miss() { say('Missed gate, +' + Sim.GATE_PENALTY + ' s'); tone(230, 130, .35, .16, 'square'); },
    yeti() { say('The yeti is coming!'); fx.shake = .5; roar(); },
    snack() { say('He stopped for a snowman!'); thump(900, .25, .4); tone(320, 210, .15, .15, 'square'); tone(320, 210, .15, .15, 'square', .25); },
    caught() { say('Got you!'); fx.shake = 1; puff(g.me.x, g.me.y, 40, 1.6); roar(); },
    finish() { say('Finish!'); puff(g.me.x, g.me.y, 20); tune([523, 659, 784, 1047]); }
  };

  function result() {
    over = true; letGo(); const won = g.state === 'finished', rows = []; let title, text;
    if (won) {
      const best = bests[key()], record = !best || g.total < best;
      title = record && best ? 'New best time!' : 'You made it!'; text = 'The hot chocolate is on the yeti.';
      if (record) { bests[key()] = g.total; store.set('bests', bests); }
      rows.push(['Time', clock(g.total)]); if (g.missed) rows.push(['Includes penalties', '+' + g.missed * Sim.GATE_PENALTY + ' s']);
      if (!record) rows.push(['Best', clock(best)]); else if (best) rows.push(['Old best', clock(best)]);
    } else { title = 'The yeti got you!'; text = `${Math.max(1, Math.ceil(g.length - g.me.y)).toLocaleString('en-GB')} m short of the finish. Tuck on clear stretches, or lead him past a snowman: he can't resist one.`; rows.push(['Distance', Math.floor(g.me.y).toLocaleString('en-GB') + ' m of ' + g.length.toLocaleString('en-GB') + ' m']); }
    if (g.mode === 'slalom') rows.push(['Gates', g.clean + ' of ' + (won ? g.gates.length : g.clean + g.missed)]);
    rows.push(['Crashes', g.crashes]); card(title, text, rows, won ? 'Ski again' : 'Try again');
  }
  function card(title, text, rows, action) {
    $('cardTitle').textContent = title; $('cardText').textContent = text; $('again').textContent = action;
    $('facts').replaceChildren(...rows.map(([a, b]) => { const d = document.createElement('div'), t = document.createElement('dt'), v = document.createElement('dd'); t.textContent = a; v.textContent = b; d.append(t, v); return d; }));
    veil.hidden = false; $('again').focus({ preventScroll: true });
  }
  function pause() { if (!playing() || g.state !== 'run') return; paused = true; holdSound(); letGo(); if (wind) wind.gain.value = 0; card('Paused', 'The yeti is waiting politely.', [], 'Keep skiing'); }
  function resume() { paused = false; wake(); veil.hidden = true; letGo(); document.activeElement?.blur(); }
  $('pause').onclick = pause; $('again').onclick = () => paused ? resume() : begin(); $('quit').onclick = showMenu;
  const showSound = () => { $('sound').textContent = muted ? 'Sound off' : 'Sound on'; $('sound').setAttribute('aria-pressed', String(!muted)); };
  $('sound').onclick = () => { muted = !muted; store.set('muted', muted); if (muted && wind) wind.gain.value = 0; wake(); showSound(); measure(); $('sound').blur(); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) { pause(); holdSound(); ac?.suspend?.()?.catch?.(() => {}); } });

  function update(dt) {
    const me = g.me; fx.t += dt; fx.shake = Math.max(0, fx.shake - dt * 2.5);
    Sim.step(g, dt, g.state === 'run' ? input() : {});
    for (const e of g.events.splice(0)) ON[e.type]?.(e);
    const next = g.gates.find(q => q.state === 'ahead'), wide = W / Scene.metres(W, H, g.piste), room = Math.max(0, Sim.HALF + 5 - wide / 2);
    const aim = Sim.clamp(next ? me.x * .6 + next.x * .4 : me.x + Math.sin(me.h) * 1.5, -room, room);
    fx.camX += (Sim.clamp(aim, me.x - wide * .3, me.x + wide * .3) - fx.camX) * Math.min(1, dt * 4);
    fx.trail.push(me.z > 0 || me.down ? { gap: true, y: me.y } : { x: me.x, y: me.y, c: Math.cos(me.h) }); while (fx.trail[0].y < me.y - 18) fx.trail.shift();
    if (!me.z && !me.down && g.state !== 'caught' && Math.abs(me.h) > .5 && me.v > 5) puff(me.x - Math.sin(me.h) * .5, me.y, Math.random() < .5 ? 1 : 2, .5);
    if (g.yeti.awake && g.yeti.v && !g.yeti.snack && Math.random() < dt * 14) puff(g.yeti.x, g.yeti.y, 2, .7);
    for (const p of fx.puffs) { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z = Math.max(0, p.z + p.vz * dt); p.vz -= 14 * dt; } fx.puffs = fx.puffs.filter(p => p.life > 0);
    if (ready() && wind) { const run = g.state === 'caught' || me.down || me.z ? 0 : Math.min(1.2, me.v / 21); wind.gain.setTargetAtTime(run * (.05 + Math.abs(me.h) * .1), ac.currentTime, .06); wind.f.frequency.setTargetAtTime(500 + run * 900 + Math.abs(me.h) * 900, ac.currentTime, .06); }
    const gap = me.y - g.yeti.y; if (g.state === 'run' && g.yeti.awake && gap < 26) { fx.beat = (fx.beat || 0) - dt; if (fx.beat <= 0) { fx.beat = .22 + gap * .018; tone(85, 42, .16, .5); } }
    $('time').textContent = clock(g.time + g.missed * Sim.GATE_PENALTY); $('left').textContent = Math.max(0, Math.ceil(g.length - me.y)).toLocaleString('en-GB') + ' m to go' + (g.mode === 'slalom' ? `, ${g.clean}/${g.gates.length} gates` : '');
    if (g.state !== 'run' && g.since > (g.state === 'caught' ? 1.7 : 2.4)) { if (wind) wind.gain.setTargetAtTime(0, ac.currentTime, .05); result(); }
  }
  function frame(now) {
    requestAnimationFrame(frame); const dt = Math.min(.05, (now - last) / 1000 || 0); last = now;
    if (!g || paused) return;
    if (!over) update(dt); else return;
    Scene.run(ctx, W, H, dpr, g, fx, calm.matches);
  }
  // The menu has a picture of its own, so nothing from the last run can show behind it.
  function paint() {
    const w = hero.clientWidth, h = hero.clientHeight; if (menu.hidden || !w || !h) return;
    const d = Math.min(2, devicePixelRatio || 1), k = poster.getContext('2d'), title = $('title'); poster.width = Math.round(w * d); poster.height = Math.round(h * d);
    k.setTransform(d, 0, 0, d, 0, 0); Scene.poster(k, w, h, title.offsetTop + title.offsetHeight);
  }
  // On iPhones a Home Screen app can be told it is shorter than the screen, by the height of the status bar. Stretch over the gap.
  function stretch() {
    const probe = $('inset').offsetHeight, tall = innerHeight >= innerWidth, full = tall ? Math.max(screen.width, screen.height) : Math.min(screen.width, screen.height), gap = full - innerHeight;
    document.documentElement.style.setProperty('--extra', (navigator.standalone === true && gap > 0 && gap <= probe + 1 ? gap : 0) + 'px');
  }
  function size() {
    stretch(); if (view.hidden) return;
    W = view.clientWidth; H = view.clientHeight; dpr = Math.min(2, devicePixelRatio || 1); const w = Math.round(W * dpr), h = Math.round(H * dpr);
    if (view.width !== w || view.height !== h) { view.width = w; view.height = h; } measure(); if (g && fx) Scene.run(ctx, W, H, dpr, g, fx, true);
  }
  const watch = new ResizeObserver(() => { size(); paint(); }); watch.observe(hero); watch.observe(view);
  addEventListener('resize', size); document.fonts?.ready.then(paint);
  showSound(); showMenu(); size(); requestAnimationFrame(frame);
  window.SkiChase = { get run() { return g; }, get held() { return !!quiet && !quiet.paused; }, tone };   // the birthday present plays its tune through this
}
