/* Ski Chase drawing: every picture is drawn in code, in metres, with the origin where it touches the snow. Sun from the upper left. */
(function () {
  const TAU = Math.PI * 2, INK = '#2b1745', SHADE = 'rgba(92,72,170,.2)';
  const PISTE = { blue: '#1f6fd6', red: '#e4322b', black: '#231a2e' };
  const hash = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };

  function shape(c, fill, pts, close = true) {
    c.beginPath(); pts.forEach((p, i) => p.length === 2 ? (i ? c.lineTo(...p) : c.moveTo(...p)) : p.length === 4 ? c.quadraticCurveTo(...p) : c.bezierCurveTo(...p));
    if (close) c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); }
  }
  function oval(c, fill, x, y, rx, ry = rx, turn = 0) { c.beginPath(); c.ellipse(x, y, rx, ry, turn, 0, TAU); c.fillStyle = fill; c.fill(); }
  function limb(c, col, w, ...p) { c.beginPath(); c.moveTo(p[0], p[1]); if (p.length === 6) c.quadraticCurveTo(...p.slice(2)); else c.lineTo(p[2], p[3]); c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.stroke(); }

  /* ---- things on the hill ---- */
  function tree(c, look) {
    const h = 4.6 + (look % 3) * .6, w = 1.45 + (look % 2) * .2, greens = [['#1f6a5c', '#123f46'], ['#2a7a5a', '#17494a'], ['#185650', '#0f343f'], ['#33806a', '#1a5050']][look % 4];
    shape(c, SHADE, [[-.3, -.1], [.4, .25], [w * 2.5, h * .32], [.5, -.3]]);
    c.fillStyle = '#5a3440'; c.fillRect(-.2, -.8, .4, .85);
    const tiers = 4;
    for (let i = 0; i < tiers; i++) {
      const t = i / tiers, y = -.5 - t * (h - 1.5), tw = w * (1 - t * .68), th = h * .4 * (1 - t * .25);
      const out = [[0, y - th], [tw * .35, y - th * .35, tw, y], [tw * .72, y + .2, tw * .45, y + .02], [tw * .2, y + .26, 0, y + .06], [-tw * .25, y + .26, -tw * .48, y + .02], [-tw * .72, y + .2, -tw, y], [-tw * .35, y - th * .35, 0, y - th]];
      shape(c, greens[0], out);
      c.save(); shape(c, null, out); c.clip(); shape(c, greens[1], [[0, y - th], [tw * 1.2, y], [tw, y + .5], [tw * .1, y + .5], [tw * .3, y - th * .4, 0, y - th]]);
      shape(c, '#fffaf5', [[0, y - th - .1], [-tw * .3, y - th * .45, -tw * 1.05, y + .02], [-tw * .7, y - .1], [-tw * .5, y - th * .2, -tw * .3, y - .12], [-tw * .1, y - th * .5, tw * .1, y - th * .35], [tw * .2, y - th * .5, 0, y - th - .1]]); c.restore();
    }
  }
  function rock(c, look) {
    c.save(); if (look % 2) c.scale(-1, 1);
    shape(c, SHADE, [[-1.1, .05], [0, .45], [look % 2 ? 1.2 : 2.1, .3], [1, -.4]]);
    shape(c, '#7d6a8c', [[-1.15, .1], [-1, -.75], [-.35, -1.3], [.5, -1.15], [1.05, -.45], [1.15, .1], [0, .35, -1.15, .1]]);
    shape(c, '#574467', [[.5, -1.15], [1.05, -.45], [1.15, .1], [.6, .24, .1, .22], [.3, -.5]]);
    shape(c, '#9d8aa8', [[-1, -.75], [-.35, -1.3], [.3, -.5], [-.5, -.4]]);
    shape(c, '#e6e0f6', [[-1.05, -.7], [-.4, -1.42], [.55, -1.24], [.95, -.62], [.6, -.6, .5, -.82], [.2, -.5, -.05, -.88], [-.4, -.5, -.6, -.76], [-.85, -.5, -1.05, -.7]]);
    c.restore();
  }
  function snowman(c, look) {
    const scarf = ['#e4322b', '#f7b32b', '#1f6fd6', '#e0559a'][look % 4], ball = (y, r) => { oval(c, '#c9c6ea', 0, y, r); c.save(); c.beginPath(); c.arc(0, y, r, 0, TAU); c.clip(); oval(c, '#fffdf9', -r * .22, y - r * .2, r * .98); c.restore(); };
    shape(c, SHADE, [[-.8, .1], [.2, .45], [2.5, .9], [2.7, .4], [.8, -.3]]);
    limb(c, '#6b4230', .09, -.5, -1.5, -1.3, -2.1); limb(c, '#6b4230', .09, .5, -1.5, 1.3, -1.9); limb(c, '#6b4230', .07, 1.1, -1.8, 1.2, -2.2); limb(c, '#6b4230', .07, -1.1, -1.95, -1.4, -1.8);
    ball(-.62, .88); ball(-1.65, .64); ball(-2.5, .47);
    c.lineCap = 'round'; limb(c, scarf, .24, -.4, -2.1, 0, -1.92, .42, -2.12); limb(c, scarf, .22, .25, -2, .38, -1.45);
    for (const y of [-1.75, -1.45]) oval(c, INK, 0, y, .07);
    oval(c, INK, -.17, -2.62, .065); oval(c, INK, .17, -2.62, .065);
    shape(c, '#f47a1f', [[-.05, -2.55], [-.05, -2.38], [.55, -2.36]]);
    if (look % 2) { c.fillStyle = INK; c.fillRect(-.55, -2.95, 1.1, .11); c.fillRect(-.34, -3.5, .68, .6); c.fillStyle = scarf; c.fillRect(-.34, -3.08, .68, .13); }
    else { shape(c, scarf, [[-.46, -2.72], [-.4, -3.35, 0, -3.35], [.4, -3.35, .46, -2.72], [0, -2.9, -.46, -2.72]]); oval(c, '#fff', 0, -3.32, .15); }
  }
  function wreck(c) {   // what is left of a snowman
    oval(c, SHADE, .3, .1, 1.3, .4); oval(c, '#dcd9f2', 0, -.1, 1.1, .42); oval(c, '#fffdf9', -.15, -.2, .95, .36); oval(c, '#fffdf9', .8, -.12, .35, .28);
    shape(c, '#f47a1f', [[-.2, -.5], [-.1, -.35], [.35, -.6]]);
  }
  function ramp(c) {
    shape(c, SHADE, [[-1.7, 0], [1.7, 0], [2.6, .7], [-.8, .7]]);
    shape(c, '#e8e4f7', [[-1.7, -1.7], [1.7, -1.7], [1.7, -.55], [-1.7, -.55]]);
    shape(c, '#b9b2e2', [[-1.7, -.62], [1.7, -.62], [1.7, .06], [-1.7, .06]]);
    c.fillStyle = '#f7b32b'; c.fillRect(-1.7, -.7, 3.4, .16);
    for (const y of [-1.35, -.95]) shape(c, '#e4322b', [[-.55, y - .2], [0, y + .08], [.55, y - .2], [.55, y - .02], [0, y + .26], [-.55, y - .02]]);
  }

  /* ---- people ---- */
  // o: h heading, tuck, plough (novice), t time, suit, trim, hat, down (tumbling), fallen (sitting)
  function skier(c, o) {
    const { h = 0, t = 0, suit = '#e4322b', trim = '#f7b32b', hat = '#e4322b', air } = o, legs = o.legs || INK;
    if (o.down) {
      c.save(); c.translate(0, -.95); c.rotate(t * 9);
      for (const [a, col] of [[.5, trim], [2.2, trim]]) { c.save(); c.rotate(a); limb(c, col, .17, -1.5, .5, 1.5, .5); c.restore(); }
      limb(c, suit, .34, 0, 0, 1, -.7); limb(c, legs, .36, 0, 0, -.9, .8); oval(c, '#dcd9f2', .06, .06, .95); oval(c, '#fffdf9', -.06, -.06, .92); oval(c, suit, .35, -.45, .3); oval(c, '#f3b58d', -.5, -.35, .3); oval(c, hat, -.62, -.52, .28);
      c.restore(); return;
    }
    if (o.fallen) {
      limb(c, trim, .16, -.4, 0, -1.5, -.7); limb(c, trim, .16, .4, 0, 1.6, -.4);
      limb(c, legs, .36, 0, -.35, -.7, -.15); limb(c, legs, .36, 0, -.35, .75, -.1);
    } else {
      const sx = Math.sin(h);
      const ski = (x, a, col) => { const dx = Math.sin(a), dy = Math.cos(a) * .8; limb(c, INK, .24, x - dx * .8, -dy * .8 + .03, x + dx * 1.25, dy * 1.25 + .03); limb(c, col, .17, x - dx * .8, -dy * .8, x + dx * 1.25, dy * 1.25); };
      const wide = o.plough ? .62 : .24;
      if (o.plough) { ski(-wide, h + .42, trim); ski(wide, h - .42, trim); } else { ski(-wide * Math.cos(h), h, trim); ski(wide * Math.cos(h), h, trim); }
      const hip = o.tuck ? -.75 : -1.02;
      limb(c, legs, .38, -wide * .9, -.12, -.35 - sx * .15, hip * .5, -.14 + sx * .1, hip); limb(c, legs, .38, wide * .9, -.12, .35 - sx * .15, hip * .5, .14 + sx * .1, hip);
    }
    c.save(); c.translate(0, o.fallen ? -.3 : o.tuck ? -.68 : -.95); c.rotate(o.plough ? Math.sin(t * 5) * .12 : h * .32);
    const up = o.tuck ? .75 : 1, hy = -1.02 * up;
    // poles and arms
    if (o.plough || o.fallen || air) {
      const w = Math.sin(t * 7) * .3;
      limb(c, '#8d86a8', .07, -1.15, -1.1 + w, -1.7, -.3 + w); limb(c, '#8d86a8', .07, 1.15, -1.1 - w, 1.7, -.3 - w);
      limb(c, suit, .28, -.3, -.8, -1.15, -1.1 + w); limb(c, suit, .28, .3, -.8, 1.15, -1.1 - w); oval(c, INK, -1.15, -1.1 + w, .17); oval(c, INK, 1.15, -1.1 - w, .17);
    } else {
      const ax = o.tuck ? .45 : .82, ay = o.tuck ? -.35 : -.28;
      limb(c, '#8d86a8', .07, -ax, ay, -ax - .45, ay - (o.tuck ? .7 : -1)); limb(c, '#8d86a8', .07, ax, ay, ax + .45, ay - (o.tuck ? .7 : -1));
      limb(c, suit, .28, -.32, -.82 * up, -.75, -.6 * up, -ax, ay); limb(c, suit, .28, .32, -.82 * up, .75, -.6 * up, ax, ay); oval(c, INK, -ax, ay, .17); oval(c, INK, ax, ay, .17);
    }
    const body = [[-.36, .1], [-.5, -.5 * up, -.4, -.95 * up], [0, -1.12 * up, .4, -.95 * up], [.5, -.5 * up, .36, .1], [0, .2, -.36, .1]];
    shape(c, suit, body); c.save(); shape(c, null, body); c.clip(); c.fillStyle = 'rgba(43,23,69,.22)'; c.fillRect(.12, -1.3, .6, 1.6); c.fillStyle = trim; c.fillRect(-.6, -.62 * up, 1.2, .17); c.restore();
    // head
    oval(c, '#f3b58d', 0, hy - .3, .36, .38); limb(c, trim, .2, -.25, hy, .25, hy);
    if (o.scared) { oval(c, '#fff', -.14, hy - .32, .11); oval(c, '#fff', .14, hy - .32, .11); oval(c, INK, -.14, hy - .3, .05); oval(c, INK, .14, hy - .3, .05); oval(c, '#7a1f2b', 0, hy - .1, .1, .08); }
    else { limb(c, INK, .27, -.2, hy - .34, .2, hy - .34); limb(c, '#7fe0e6', .15, -.19, hy - .35, .19, hy - .35); limb(c, '#fff', .06, -.2, hy - .38, -.08, hy - .38); }
    shape(c, hat, [[-.4, hy - .42], [-.4, hy - 1, 0, hy - 1], [.4, hy - 1, .4, hy - .42], [0, hy - .58, -.4, hy - .42]]); limb(c, trim, .13, -.36, hy - .46, 0, hy - .6, .36, hy - .46); oval(c, '#fff', -h * .15, hy - 1, .17);
    c.restore();
  }

  // o: t time, mode run | snack | cheer | sulk
  function yeti(c, o) {
    const { t = 0, mode = 'run' } = o, run = mode === 'run', k = run ? Math.sin(t * 11) : 0, FUR = '#5cc3cf', DARK = '#2f8aa5', LIGHT = '#a9e8e6';
    oval(c, SHADE, .7, .1, 2, .55);
    c.save(); c.translate(0, run ? -Math.abs(Math.cos(t * 11)) * .28 : mode === 'cheer' ? -Math.abs(Math.sin(t * 8)) * .5 : 0);
    for (const s of [-1, 1]) { const lift = run ? Math.max(0, k * s) * .7 : 0; limb(c, DARK, .85, s * .55, -1.1, s * .65, -.4 - lift); oval(c, FUR, s * .72, -.18 - lift, .62, .32); for (const q of [-.3, 0, .3]) oval(c, '#fff4e4', s * .72 + q, -.04 - lift, .1, .12); }
    const arm = (s, front) => {
      let x = s * 1.9, y = -3.4 - k * s * .5, ex = s * 1.9, ey = -2.2;
      if (mode === 'snack') { x = s * .5; y = -2.35 + Math.sin(t * 18) * .1; ex = s * 2; ey = -1.6; }
      if (mode === 'cheer') { x = s * 1.7; y = -4.9; ex = s * 2.1; ey = -3; }
      if (mode === 'sulk') { x = s * 1.5; y = -.9; ex = s * 1.9; ey = -1.9; }
      limb(c, front ? FUR : DARK, .72, s * 1.05, -2.6, ex, ey, x, y); oval(c, front ? FUR : DARK, x, y, .5);
      for (const q of [-.28, 0, .28]) limb(c, '#fff4e4', .13, x + q, y - .4, x + q * 1.3, y - .66);
    };
    if (mode !== 'snack') { arm(-1, true); arm(1, false); }
    // body with a shaggy edge
    const P = [], n = 26; for (let i = 0; i < n; i++) { const a = i / n * TAU - Math.PI / 2, big = i % 2 ? 1 : 1.1, wide = 1.42 + .22 * Math.sin(a); P.push([Math.cos(a) * wide * big, -2.35 + Math.sin(a) * 1.75 * big]); }
    shape(c, FUR, P); c.save(); shape(c, null, P); c.clip(); shape(c, DARK, [[.7, -4.6], [2.2, -4], [2, 0], [0, 0], [1.3, -1.6, .7, -4.6]]); oval(c, LIGHT, -.15, -1.35, .85, .8); c.restore();
    for (const s of [-1, 1]) shape(c, '#fff4e4', [[s * .55, -3.85], [s * 1.25, -4.2, s * 1.05, -4.75], [s * .5, -4.6, s * .25, -4.05]]);
    // face
    oval(c, '#3a2260', 0, -3.05, .98, .82);
    const look = mode === 'snack' ? .06 : 0;
    for (const s of [-1, 1]) { oval(c, '#fff', s * .36, -3.25, .27, .3); oval(c, INK, s * .34, -3.18 + look, .13); if (mode !== 'cheer') limb(c, FUR, .2, s * .75, -3.72, s * .12, mode === 'sulk' ? -3.75 : -3.48); }
    if (mode === 'sulk') limb(c, '#fff4e4', .1, -.35, -2.55, 0, -2.85, .35, -2.55);
    else if (mode === 'snack') { oval(c, '#e4322b', 0, -2.68, .3, .13 + Math.abs(Math.sin(t * 14)) * .12); shape(c, '#f47a1f', [[-.15, -2.75], [-.12, -2.5], [.75, -2.5]]); }
    else { oval(c, '#b3243a', 0, -2.68, .5, .3); for (const q of [-.28, -.09, .1, .29]) shape(c, '#fff', [[q - .1, -2.92], [q + .1, -2.92], [q, -2.68]]); shape(c, '#fff', [[-.3, -2.42], [-.1, -2.41], [-.2, -2.6]]); shape(c, '#fff', [[.3, -2.42], [.1, -2.41], [.2, -2.6]]); }
    if (mode === 'snack') { arm(-1, true); arm(1, true); }
    c.restore();
  }

  function gatePole(c, x, y, red, lean, missed) {
    const col = red ? '#e4322b' : '#1f6fd6';
    c.save(); c.translate(x, y); shape(c, SHADE, [[0, 0], [.1, .1], [1.6, .7], [1.5, .5]]); c.rotate(lean); c.globalAlpha = missed ? .45 : 1;
    limb(c, col, .15, 0, 0, 0, -2.5); shape(c, col, [[0, -2.5], [.95, -2.4], [.8, -1.95], [.95, -1.5], [0, -1.6]]); shape(c, 'rgba(255,255,255,.35)', [[0, -2.5], [.35, -2.46], [.35, -1.56], [0, -1.6]]); c.restore();
  }
  function banner(c, w, word, col) {
    for (const s of [-1, 1]) { shape(c, SHADE, [[s * w, 0], [s * w + .3, .1], [s * w + 2.6, 1.3], [s * w + 2.2, 1.3]]); limb(c, INK, .34, s * w, 0, s * w, -5.4); limb(c, '#f7b32b', .2, s * w, -.1, s * w, -5.4); }
    shape(c, INK, [[-w, -5.45], [w, -5.45], [w, -3.6], [-w, -3.6]]); shape(c, col, [[-w, -5.6], [w, -5.6], [w, -3.8], [-w, -3.8]]);
    c.fillStyle = '#fff'; c.font = '1.45px "Titan One",Impact,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(word, 0, -4.66);
  }
  function lodge(c) {
    shape(c, SHADE, [[-6, .2], [6, .2], [10, 2.4], [-3, 2.4]]);
    c.fillStyle = '#8f4a35'; c.fillRect(-6, -4.2, 12, 4.4); c.fillStyle = '#6f3430'; for (let y = -3.7; y < 0; y += .6) c.fillRect(-6, y, 12, .1);
    for (const x of [-4.4, -1.9, 3]) { c.fillStyle = INK; c.fillRect(x - .1, -3.1, 1.7, 1.6); c.fillStyle = '#ffd36b'; c.fillRect(x, -3, 1.5, 1.4); c.fillStyle = INK; c.fillRect(x + .7, -3, .1, 1.4); }
    c.fillStyle = INK; c.fillRect(.6, -2.7, 1.6, 2.9);
    shape(c, '#5a2b33', [[-7, -4], [-3, -7.2], [3, -7.2], [7, -4]]); shape(c, '#fffaf5', [[-5.6, -5.3], [-3.1, -7.6], [3.1, -7.6], [5.6, -5.3], [4.6, -5, 3.8, -5.5], [2.5, -6.1, 1.4, -5.5], [0, -4.9, -1.4, -5.6], [-2.8, -6.1, -3.8, -5.4], [-4.8, -5, -5.6, -5.3]]);
  }

  /* ---- stored pictures: trees and so on are drawn once at the right size, then copied ---- */
  const NOVICE = [{ suit: '#f2a11f', trim: '#7d3fc4', hat: '#7d3fc4' }, { suit: '#d94f9b', trim: '#2aa6b8', hat: '#2aa6b8' }, { suit: '#37a36b', trim: '#ffd84d', hat: '#e0559a' }, { suit: '#3e7fe0', trim: '#ff8a4c', hat: '#ff8a4c' }];
  let stamps = {}, stampScale = 0;
  function stamp(ctx, name, draw, x, y, s, dpr) {
    const px = s * dpr; if (Math.abs(px - stampScale) > .01) { stamps = {}; stampScale = px; }
    let p = stamps[name];
    if (!p) {
      const cv = document.createElement('canvas'); cv.width = Math.ceil(9 * px); cv.height = Math.ceil(9 * px);
      const c = cv.getContext('2d'); c.scale(px, px); c.translate(3.5, 6.8); draw(c); p = stamps[name] = cv;
    }
    ctx.drawImage(p, x - 3.5 * s, y - 6.8 * s, p.width / dpr, p.height / dpr);
  }

  /* ---- the run ---- */
  const metres = (w, h, piste) => Math.min(w / 18, h / 28) / ({ red: 1.07, black: 1.15 }[piste] || 1);   // a wider view on the faster runs
  function run(ctx, W, H, dpr, g, fx, calm) {
    const s = metres(W, H, g.piste), { me } = g, HALF = Sim.HALF, ox = W / 2 - fx.camX * s, oy = H * .37 - me.y * s, X = x => ox + x * s, Y = y => oy + y * s;
    const top = (-oy) / s, bottom = (H - oy) / s, left = -ox / s, right = (W - ox) / s;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (fx.shake > 0 && !calm) ctx.translate((Math.random() - .5) * fx.shake * 14, (Math.random() - .5) * fx.shake * 14);
    ctx.fillStyle = '#e3e0f6'; ctx.fillRect(-20, -20, W + 40, H + 40);
    // groomed piste with soft edges
    const edge = (y, side) => side * (HALF + .7 + Math.sin(y * .31 + side) * .45);
    ctx.beginPath(); for (let y = top - 1; y <= bottom + 2; y += 1.5) ctx.lineTo(X(edge(y, -1)), Y(y)); for (let y = bottom + 2; y >= top - 1; y -= 1.5) ctx.lineTo(X(edge(y, 1)), Y(y)); ctx.closePath(); ctx.fillStyle = '#fffaf4'; ctx.fill();
    // bumps catching the light
    ctx.lineCap = 'round';
    for (let r = Math.floor(top / 3); r < bottom / 3; r++) for (let k = Math.floor(left / 5) ; k < right / 5; k++) {
      const a = hash(r, k); if (a > .55) continue; const x = X((k + hash(k, r)) * 5), y = Y((r + hash(r + 9, k)) * 3), w = (.5 + a * 2) * s;
      ctx.beginPath(); ctx.moveTo(x - w, y); ctx.quadraticCurveTo(x, y - w * .35, x + w, y); ctx.strokeStyle = a < .28 ? '#ece6f4' : '#f6e9e2'; ctx.lineWidth = .13 * s; ctx.stroke();
    }
    // ice
    for (const k of g.ice) if (k.y + k.ry > top && k.y - k.ry < bottom) {
      const edge = f => { ctx.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * TAU, q = f * (1 + Math.sin(a * 3 + k.look) * .05 + Math.sin(a * 5 + k.look * 2) * .035); ctx.lineTo(X(k.x + Math.cos(a) * k.rx * q), Y(k.y + Math.sin(a) * k.ry * q)); } ctx.closePath(); };
      edge(1.07); ctx.fillStyle = '#6db9e3'; ctx.fill(); edge(1); ctx.fillStyle = '#a5dcf4'; ctx.fill(); ctx.save(); ctx.clip();
      for (const [dx, w, c] of [[-.75, .42, '#d3f0fb'], [.05, .16, '#d3f0fb'], [.55, .3, '#8ccdec']]) shape(ctx, c, [[X(k.x + (dx + .5) * k.rx), Y(k.y - k.ry * 1.2)], [X(k.x + (dx + .5 + w) * k.rx), Y(k.y - k.ry * 1.2)], [X(k.x + (dx - .5 + w) * k.rx), Y(k.y + k.ry * 1.2)], [X(k.x + (dx - .5) * k.rx), Y(k.y + k.ry * 1.2)]]);
      ctx.restore();
    }
    // tracks
    for (const d of [-.24, .24]) { ctx.beginPath(); let pen = false; for (const p of fx.trail) { if (p.gap) { pen = false; continue; } const x = X(p.x + d * p.c), y = Y(p.y); pen ? ctx.lineTo(x, y) : ctx.moveTo(x, y); pen = true; } ctx.strokeStyle = '#cfc8ea'; ctx.lineWidth = .13 * s; ctx.lineJoin = 'round'; ctx.stroke(); }
    if (g.length < bottom + 3) { const y = Y(g.length); ctx.fillStyle = '#e4322b'; ctx.fillRect(X(-HALF), y, HALF * 2 * s, .5 * s); for (let k = 0; k < 40; k++) if (k % 2) { ctx.fillStyle = '#fff'; ctx.fillRect(X(-HALF + k * .75), y, .75 * s, .5 * s); } }

    // everything standing up, sorted from the back
    const list = [], at = (x, y, draw, lift = 0) => list.push([y, () => { ctx.save(); ctx.translate(X(x), Y(y) - lift * s); ctx.scale(s, s); draw(ctx); ctx.restore(); }]);
    const pic = (x, y, name, draw) => list.push([y, () => stamp(ctx, name, draw, X(x), Y(y), s, dpr)]);
    for (const o of g.things) {
      if (o.y < top - 2 || o.y > bottom + 6) continue;
      if (o.kind === 'novice') {
        const c = NOVICE[o.look], near = Math.hypot(o.x - me.x, o.y - me.y);
        list.push([o.y - .2, () => oval(ctx, SHADE, X(o.x + .4), Y(o.y), 1.1 * s, .3 * s)]);
        at(o.x, o.y, k => skier(k, { ...c, plough: !o.fell, fallen: o.fell > .6, down: o.fell && o.fell <= .6, t: g.time + o.phase, h: o.h, scared: true }));
        if (near < 11 && o.y > me.y - 3 && !o.fell || o.fell && o.fell < 2) list.push([1e9, () => bubble(ctx, o.fell ? 'Oof!' : o.say, X(o.x), Y(o.y) - 3.3 * s, W)]);
      } else if (o.kind === 'snowman') pic(o.x, o.y, o.broken ? 'wreck' : 'snowman' + o.look, o.broken ? wreck : c => snowman(c, o.look));
      else if (o.kind === 'ramp') list.push([o.y - 1.8, () => stamp(ctx, 'ramp', ramp, X(o.x), Y(o.y), s, dpr)]);
      else pic(o.x, o.y, o.kind + o.look, c => (o.kind === 'tree' ? tree : rock)(c, o.look));
    }
    // forest either side
    for (let r = Math.floor(top / 2.7) - 1; r < bottom / 2.7 + 3; r++) for (const side of [-1, 1]) for (let k = 0; k < 14; k++) {
      const x = side * (HALF + 3.1 + k * 2.7 + hash(r, k + side * 20) * 1.5), y = r * 2.7 + hash(k + side * 7, r) * 2; if (x < left - 3 || x > right + 3) { if (k > 1) break; continue; }
      if (y > g.length + 4 && k < 1) continue; const look = Math.floor(hash(r * 3, k + side) * 4); pic(x, y, 'tree' + look, c => tree(c, look));
    }
    for (let y = Math.max(20, Math.floor(top / 20) * 20); y < Math.min(bottom + 3, g.length); y += 20) for (const side of [-1, 1]) at(side * (HALF + .9), y, c => { limb(c, PISTE[g.piste], .16, 0, 0, 0, -1.9); oval(c, PISTE[g.piste], 0, -2.1, .4); limb(c, '#fff', .12, -.12, -2.1, .12, -2.1); });
    for (const q of g.gates) if (q.y > top - 2 && q.y < bottom + 3) for (const side of [-1, 1]) list.push([q.y, () => { const hit = q.hit === side ? .5 * Math.exp(-Math.max(0, me.y - q.y) * .12) * Math.cos((me.y - q.y)) : 0; ctx.save(); ctx.translate(ox, oy); ctx.scale(s, s); gatePole(ctx, q.x + side * q.half, q.y, q.red, hit, q.state === 'missed'); ctx.restore(); }]);
    if (top < 6) at(0, 1.5, c => banner(c, 5, 'Start', PISTE[g.piste]));
    if (bottom > g.length - 6) {
      at(0, g.length, c => banner(c, 8, 'Finish', '#e4322b')); at(-9, g.length + 18, lodge);
      for (let k = 0; k < 14; k++) { const side = k % 2 ? 1 : -1, happy = g.state === 'finished' ? Math.abs(Math.sin(fx.t * 7 + k)) * .5 : 0, c = NOVICE[k % 4]; at(side * (9.6 + (k >> 1) * .85), g.length + 1.4 + (k % 3) * .7, q => skierStanding(q, c, fx.t + k), happy); }
    }
    // the skier and the yeti
    list.push([me.y - .3, () => { ctx.globalAlpha = 1 / (1 + me.z * .3); oval(ctx, 'rgba(92,72,170,.3)', X(me.x + .4 + me.z * .7), Y(me.y) + me.z * .45 * s, .95 * s, .3 * s); ctx.globalAlpha = 1; }]);
    if (g.state !== 'caught' && !(me.safe > .4 && !me.down && Math.floor(fx.t * 14) % 2)) at(me.x, me.y + (me.z > 0 ? 2 : 0), c => skier(c, { h: me.h, tuck: me.tuck, down: me.down > 0, t: fx.t, air: me.z > .3 }), me.z + (me.z > 0 ? 2 : 0));
    if (g.yeti.awake) at(g.yeti.x, g.yeti.y, c => yeti(c, { t: fx.t, mode: g.state === 'caught' ? 'cheer' : g.yeti.snack > 0 ? 'snack' : g.state === 'finished' && !g.yeti.v ? 'sulk' : 'run' }));
    if (g.state === 'caught') at(g.yeti.x + 1.7, g.yeti.y + .01, c => { c.translate(0, 0); c.rotate(.5 + Math.sin(fx.t * 9) * .2); skier(c, { fallen: true, scared: true, t: fx.t }); }, 3.6 + Math.abs(Math.sin(fx.t * 8)) * .5);
    list.sort((a, b) => a[0] - b[0]); for (const l of list) l[1]();

    for (const p of fx.puffs) { ctx.globalAlpha = Math.min(1, p.life * 2.2); oval(ctx, p.col, X(p.x), Y(p.y) - p.z * s, p.r * s); } ctx.globalAlpha = 1;
    if (!calm) { ctx.fillStyle = 'rgba(200,190,235,.75)'; for (let i = 0; i < 46; i++) { const z = .5 + hash(i, 1), x = ((hash(i, 2) * W - fx.camX * s * z * .5 + Math.sin(fx.t + i) * 12) % W + W) % W, y = ((hash(i, 3) * H + fx.t * 40 * z - me.y * s * z * .35) % H + H) % H; ctx.fillRect(x, y, 2.4 * z, 2.4 * z); } }

    // which way to the next gate
    const next = g.gates.find(q => q.state === 'ahead');
    if (next && g.state === 'run') {
      const a = Math.atan2(Y(next.y) - Y(me.y), X(next.x) - X(me.x)), d = 2.9 * s; ctx.save(); ctx.translate(X(me.x) + Math.cos(a) * d, Y(me.y) + Math.sin(a) * d); ctx.rotate(a); ctx.scale(s, s);
      shape(ctx, next.red ? '#e4322b' : '#1f6fd6', [[.6, 0], [-.3, -.5], [-.05, 0], [-.3, .5]]); ctx.restore();
    }
    // yeti behind and out of sight: a badge at the top edge that grows as he closes in
    if (g.yeti.awake && g.state === 'run' && g.yeti.y < top + 1.2) {
      const gap = me.y - g.yeti.y, wide = W >= 640, r = Sim.clamp(38 - gap * .32, 21, 34) * (H < 480 ? .62 : 1), x = wide ? Sim.clamp(X(g.yeti.x), 240, W - 320) : Sim.clamp(X(g.yeti.x), 44, W - 100), y = (wide ? 6 : fx.top) + r + 10;   // on wide screens it fits between the clock and the buttons
      ctx.save(); ctx.translate(x, y); shape(ctx, INK, [[-9, -r + 4], [0, -r - 9], [9, -r + 4]]); oval(ctx, INK, 0, 0, r + 3); oval(ctx, '#ffd9b8', 0, 0, r); ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.clip(); ctx.translate(0, r * .15); ctx.scale(r / 1.9, r / 1.9); ctx.translate(0, 3.1); yeti(ctx, { t: fx.t, mode: g.yeti.snack > 0 ? 'snack' : 'run' }); ctx.restore();
      ctx.font = '700 17px Barlow,sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; const words = Math.round(gap) + ' m'; const tw = ctx.measureText(words).width; ctx.fillStyle = INK; ctx.beginPath(); ctx.roundRect(x + r + 8, y - 14, tw + 16, 28, 14); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillText(words, x + r + 16, y + 1);
    }
    // how far down the mountain
    const bx = W - 20 - fx.right, by = fx.top + 16, bh = Math.max(80, H * .42), dot = y => by + bh * Sim.clamp(y / g.length, 0, 1);
    limb(ctx, INK, 10, bx, by, bx, by + bh); limb(ctx, '#fff', 5, bx, by, bx, by + bh); limb(ctx, PISTE[g.piste], 5, bx, by, bx, dot(me.y));
    if (g.yeti.awake) { oval(ctx, INK, bx, dot(g.yeti.y), 10); oval(ctx, '#5cc3cf', bx, dot(g.yeti.y), 7.5); } oval(ctx, INK, bx, dot(me.y), 10); oval(ctx, '#f7b32b', bx, dot(me.y), 7.5);
  }
  function skierStanding(c, col, t) { const w = Math.sin(t * 6) * .3; oval(c, SHADE, .4, 0, .8, .25); limb(c, INK, .32, -.18, 0, -.15, -.9); limb(c, INK, .32, .18, 0, .15, -.9); limb(c, col.suit, .26, -.3, -1.6, -.8, -2.4 + w); limb(c, col.suit, .26, .3, -1.6, .8, -2.4 - w); shape(c, col.suit, [[-.4, -.8], [-.45, -1.8], [0, -2, .45, -1.8], [.4, -.8]]); oval(c, '#f3b58d', 0, -2.15, .34); shape(c, col.hat, [[-.37, -2.25], [-.35, -2.8, 0, -2.8], [.35, -2.8, .37, -2.25]]); }
  function bubble(ctx, words, x, y, W) {
    ctx.font = '700 15px Barlow,sans-serif'; const w = ctx.measureText(words).width + 20, cx = Sim.clamp(x, w / 2 + 6, W - w / 2 - 40);
    ctx.fillStyle = INK; ctx.beginPath(); ctx.roundRect(cx - w / 2, y - 28, w, 27, 9); ctx.fill(); shape(ctx, INK, [[x - 6, y - 4], [x + 6, y - 4], [x, y + 6]]); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(words, cx, y - 14);
  }

  /* ---- the poster behind the menu ---- */
  function poster(ctx, W, H, title = 0) {   // everything stands below the title
    const D = H - title, Y = f => title + D * f, u = Math.min(W * 1.15, D * 1.5) / 100, sky = ctx.createLinearGradient(0, 0, 0, Y(.75)); sky.addColorStop(0, '#f2614a'); sky.addColorStop(1, '#ffcf8f'); ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
    const ridge = (col, base, amp, seed, snow) => {
      const n = Math.max(5, Math.round(W / (amp * 1.5))), P = [[-10, H]]; for (let i = 0; i <= n * 2; i++) P.push([i / (n * 2) * W, base - (i % 2 ? amp * (.55 + hash(i, seed) * .45) : amp * hash(i, seed) * .25)]); P.push([W + 10, H]); shape(ctx, col, P);
      if (snow) for (let i = 1; i < n * 2; i += 2) { const p = P[i + 1], a = P[i], b = P[i + 2], m = (q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; shape(ctx, snow[1], [p, m(b, .5), m(b, .32).map((v, k) => k ? v + amp * .12 : v - amp * .1), [p[0] + amp * .03, p[1] + amp * .5]]); shape(ctx, snow[0], [p, [p[0] + amp * .03, p[1] + amp * .5], m(a, .34).map((v, k) => k ? v + amp * .12 : v + amp * .08), m(a, .55)]); }
    };
    oval(ctx, '#ffe9b0', W * .2, Y(.3), u * 8);
    ridge('#d9707c', Y(.58), D * .3, 3, ['#ffe6d2', '#f2a79c']); ridge('#8f4a86', Y(.66), D * .2, 8, ['#ffd9cf', '#c582a8']);
    const slope = [[-10, Y(.56)], [W * .3, Y(.5), W * .62, Y(.62)], [W * .85, Y(.7), W + 10, Y(.6)], [W + 10, H + 10], [-10, H + 10]];
    shape(ctx, '#fff6ee', slope); ctx.save(); shape(ctx, null, slope); ctx.clip();
    shape(ctx, '#d9d2f0', [[W * .62, Y(.6)], [W * .5, Y(.75), W * .8, H], [W + 20, H + 20], [W + 20, Y(.55)]]);
    shape(ctx, '#c3b9e6', [[W * .86, Y(.62)], [W * .8, Y(.8), W * 1.02, H], [W + 20, Y(.6)]]); ctx.restore();
    const put = (x, y, k, draw) => { ctx.save(); ctx.translate(x, y); ctx.scale(k * u, k * u); draw(ctx); ctx.restore(); };
    for (let i = 0; i < 9; i++) put(W * (.02 + i * .043), Y(.565 - Math.sin(i * .35) * .025), 1.4 + hash(i, 4), c => tree(c, i % 4));
    put(W * .95, Y(.72), 4.6, c => tree(c, 1)); put(W * .05, Y(.74), 4.2, c => tree(c, 2));
    const sx = W * .36, sy = Y(.84);
    for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sx + d * u * 1.6, sy - u); ctx.bezierCurveTo(sx - u * 16, sy - u * 9, W * .6, Y(.76), W * .62 + d * u, Y(.6)); ctx.strokeStyle = '#c9bfe8'; ctx.lineWidth = u * .7; ctx.stroke(); }
    put(W * .67, Y(.76), 7.4, c => yeti(c, { t: .1, mode: 'run' }));
    for (let i = 0; i < 16; i++) oval(ctx, '#fff', sx + u * (3 + hash(i, 1) * 9), sy - u * hash(i, 2) * 6, u * (.4 + hash(i, 3) * 1.1));
    put(sx, sy, 6, c => skier(c, { h: -.75, t: 1 }));
  }

  window.Scene = { run, poster, metres, skier, yeti, tree, PISTE };
})();
