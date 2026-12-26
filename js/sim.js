/* Ski Chase rules: the mountain, the skier and the yeti. No drawing and no page access, so it can be tested in Node.
   Units are metres and seconds. y runs down the hill, x runs across it. */
(function (root) {
  const HALF = 15;            // half the width of the piste
  const GATE_PENALTY = 3;     // seconds added for each missed gate
  const MAX_TURN = 1.08;      // steepest angle across the hill, in radians

  const PISTES = {
    blue:  { name: 'Blue',  length: 900,  row: 7.5, most: 2, novices: .16, yeti: 14.1, gate: 36, gap: 3.6, swing: 7 },
    red:   { name: 'Red',   length: 1300, row: 6.2, most: 3, novices: .2,  yeti: 14.9, gate: 31, gap: 3.2, swing: 8 },
    black: { name: 'Black', length: 1700, row: 5.2, most: 3, novices: .22, yeti: 16,   gate: 27, gap: 2.8, swing: 8.5 }
  };
  const SIZE = { tree: .7, rock: .95, snowman: .85, novice: .75, ramp: 1.7 };
  const SAYINGS = ['How do I stop?', 'Sorry!', 'Is this the green run?', 'Pizza! Pizza!', 'Mind out!', 'I want my hot chocolate'];

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  function random(seed) {
    let a = seed >>> 0;
    return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }

  // Every mountain has a clear line from top to bottom. Obstacles are only placed away from it.
  function clearLine(points) {
    return y => {
      let i = 1; while (i < points.length - 1 && points[i].y < y) i++;
      const a = points[i - 1], b = points[i], t = clamp((y - a.y) / (b.y - a.y), 0, 1);
      return a.x + (b.x - a.x) * (1 - Math.cos(t * Math.PI)) / 2;
    };
  }

  function mountain(mode, piste, seed) {
    const P = PISTES[piste], r = random(seed), L = P.length, slalom = mode === 'slalom';
    const points = [{ x: 0, y: 0 }], gates = [], things = [];
    let x = 0, side = r() < .5 ? -1 : 1;
    if (slalom) {
      for (let y = 45; y < L - 25; y += P.gate) {
        x = side * (P.swing * (.45 + r() * .3)) + (r() - .5) * 3; side = -side;
        gates.push({ x, y, half: P.gap, red: gates.length % 2 === 0, state: 'ahead', hit: 0 });
        points.push({ x, y });
      }
    } else {
      for (let y = 24; y < L - 12; y += 22) { x = clamp(x + (r() - .5) * 17, 5 - HALF, HALF - 5); points.push({ x, y }); }
    }
    points.push({ x: 0, y: L + 40 });
    const line = clearLine(points), room = slalom ? 3.6 : 2.5;
    const free = (px, py, d) => Math.abs(px - line(py)) > room && things.every(o => Math.abs(o.y - py) > d || Math.hypot(o.x - px, o.y - py) > d)
      && gates.every(g => Math.abs(g.y - py) > 3 || Math.abs(g.x - px) > g.half + 2);
    const add = (kind, px, py, more) => things.push(Object.assign({ kind, x: px, y: py, r: SIZE[kind], look: Math.floor(r() * 4) }, more));
    let nextRamp = 120 + r() * 60;
    for (let y = 30; y < L - 18; y += P.row) {
      if (!slalom && y > nextRamp && y < L - 90) {      // a ramp on the clear line, with a wall of rocks to fly over
        const rx = line(y); nextRamp = y + 190 + r() * 120;
        add('ramp', rx, y);
        for (let k = -1; k <= 1; k++) add('rock', rx + k * 2.1, y + 9 + Math.abs(k) * .5, { wall: true });
        y += 14; continue;
      }
      const busy = slalom ? .5 : .75 + .25 * y / L;
      for (let k = 0; k < P.most; k++) {
        if (r() > busy) continue;
        // half of them crowd the clear line, or the middle of the piste would be the only busy part
        const py = y + r() * P.row * .8, px = r() < .5 ? clamp(line(py) + (r() < .5 ? -1 : 1) * (room + .3 + r() * 4), 1 - HALF, HALF - 1) : (r() * 2 - 1) * (HALF - 1);
        if (!free(px, py, 3)) continue;
        const pick = r();
        if (pick < P.novices) add('novice', px, py, { say: SAYINGS[Math.floor(r() * SAYINGS.length)], phase: r() * 6, h: 0, fell: 0 });
        else if (pick < .6) add('tree', px, py);
        else if (pick < .82) add('rock', px, py);
        else add('snowman', px, py, { broken: 0 });
      }
    }
    return { length: L, gates, things: things.sort((a, b) => a.y - b.y), line };
  }

  // A sideways nudge that keeps novices and the yeti from walking through trees and rocks.
  function dodge(who, things) {
    let push = 0;
    for (const o of things) if ((o.kind === 'tree' || o.kind === 'rock') && o.y > who.y - .5 && o.y < who.y + 6 && Math.abs(o.x - who.x) < 2) push += (who.x >= o.x ? 1 : -1) * (2.2 - Math.abs(o.x - who.x));
    return push;
  }

  function create({ mode = 'chase', piste = 'blue', seed = 1 } = {}) {
    const P = PISTES[piste], m = mountain(mode, piste, seed);
    return {
      mode, piste, P, ...m, time: 0, state: 'run', since: 0, events: [], clean: 0, missed: 0, streak: 0, crashes: 0,
      me: { x: 0, y: 0, v: 4, h: 0, z: 0, vz: 0, down: 0, safe: 0, boost: 0, tuck: false },
      yeti: { x: 0, y: -60, awake: false, snack: 0, v: 0, roar: 0 }
    };
  }

  function step(g, dt, input) {
    // Small steps, so nothing is skipped over at low frame rates.
    for (let left = Math.min(dt, .1); left > 1e-6; left -= 1 / 60) tick(g, Math.min(left, 1 / 60), input || {});
  }

  function tick(g, dt, input) {
    const { me, yeti } = g, emit = (type, more) => g.events.push(Object.assign({ type }, more));
    g.since += dt;
    if (g.state === 'caught') return;
    const done = g.state === 'finished', before = me.y;
    if (!done) g.time += dt;
    me.safe = Math.max(0, me.safe - dt); me.boost = Math.max(0, me.boost - dt); yeti.roar = Math.max(0, yeti.roar - dt);

    // skier
    if (me.down > 0) {
      me.down -= dt; me.v = Math.max(0, me.v - 26 * dt); me.h *= 1 - 5 * dt; me.tuck = false;
      if (me.down <= 0) { me.down = 0; me.safe = 1.3; me.v = 5; }
    } else {
      const air = me.z > 0, steer = done ? 0 : (input.right ? 1 : 0) - (input.left ? 1 : 0);
      me.tuck = !done && !!input.tuck && !air;
      const aim = done ? -1.4 : steer * MAX_TURN * (me.tuck ? .5 : 1), rate = (steer || done ? 3.4 : 2.9) * (air ? .35 : me.tuck ? .7 : 1) * dt;
      me.h += clamp(aim - me.h, -rate, rate);
      let top = (me.tuck ? 21.5 : 17) * (.35 + .65 * Math.cos(me.h));
      if (me.boost) top += 2.5;
      if (input.brake && !air) top *= .45;
      if (Math.abs(me.x) > HALF) top = Math.min(top, 8);        // deep snow at the edges
      if (done) top = 0;
      if (!air) me.v += clamp(top - me.v, -(done ? 13 : 15) * dt, 9 * dt);
    }
    me.x = clamp(me.x + Math.sin(me.h) * me.v * dt, -HALF - 1.6, HALF + 1.6);
    me.y += Math.cos(me.h) * me.v * dt;
    if (me.z > 0 || me.vz > 0) {
      me.vz -= 15 * dt; me.z += me.vz * dt;
      if (me.z <= 0) { me.z = me.vz = 0; emit('land'); }
    }

    // novices, wobbling down in a snowplough
    for (const o of g.things) {
      if (o.kind !== 'novice') continue;
      if (o.fell) { o.fell += dt; continue; }
      if (o.y > me.y + 34 || o.y < me.y - 25 || o.y > g.length - 8) continue;
      const vx = Math.sin(g.time * 1.3 + o.phase) * 2.6 + dodge(o, g.things) * 2.5;
      o.h = clamp(vx / 5, -.8, .8); o.x = clamp(o.x + vx * dt, 1 - HALF, HALF - 1); o.y += 3.6 * dt;
    }

    if (!done) {
      if (!me.down) for (const o of g.things) {
        const dy = o.y - me.y; if (dy > 3 || dy < -3) continue;
        if (o.kind === 'ramp') {
          if (!me.z && before < o.y && me.y >= o.y && Math.abs(o.x - me.x) < o.r) { me.vz = 8.6; me.z = .01; me.v = Math.max(me.v, 15); emit('jump'); }
          continue;
        }
        if (o.broken || o.fell || me.safe || Math.hypot(o.x - me.x, dy) > o.r + .42) continue;
        if (me.z > (o.kind === 'tree' ? 3.5 : .5)) continue;
        if (o.kind === 'snowman') { o.broken = g.time || .01; me.v *= .35; me.safe = .35; emit('snowman', { x: o.x, y: o.y }); continue; }
        if (o.kind === 'novice') o.fell = .01;
        me.down = 1.05; me.v = Math.min(me.v, 9); me.z = me.vz = 0; g.crashes++; g.streak = 0;
        emit('crash', { what: o.kind, x: me.x, y: me.y }); break;
      }
      for (const q of g.gates) if (q.state === 'ahead' && me.y >= q.y) {
        const off = Math.abs(me.x - q.x);
        if (Math.abs(off - q.half) < .5) q.hit = Math.sign(me.x - q.x);
        if (off <= q.half + .3) { q.state = 'clean'; g.clean++; g.streak++; me.boost = .9; emit('gate', { streak: g.streak }); }
        else { q.state = 'missed'; g.missed++; g.streak = 0; if (yeti.awake) yeti.y = Math.min(yeti.y + 5, me.y - 4); emit('miss'); }
      }
    }

    // yeti
    if (!yeti.awake) {
      yeti.y = me.y - 48; yeti.x = me.x * .5;
      if (me.y > 110 && !done) { yeti.awake = true; yeti.roar = 1.2; emit('yeti'); }
    } else if (yeti.snack > 0) yeti.snack -= dt;
    else {
      const gap = me.y - yeti.y;
      // He presses when far behind and tires a little when close, so the chase stays tight.
      let v = g.P.yeti * (1 + clamp((gap - 28) / 70, -.12, .45));
      if (done) v = yeti.y < g.length - 5 ? 13 : 0;
      yeti.v = v; yeti.y += v * dt;
      if (done) yeti.y = Math.min(yeti.y, g.length - 4.9); else yeti.y = Math.min(yeti.y, me.y - .5);
      yeti.x = clamp(yeti.x + (clamp((me.x - yeti.x) * 2.5, -9, 9) + (gap > 6 ? dodge(yeti, g.things) * 3 : 0)) * dt, -HALF - 1, HALF + 1);
      for (const o of g.things) if (o.kind === 'snowman' && !o.broken && Math.abs(o.y - yeti.y) < 1 && Math.abs(o.x - yeti.x) < 2.4) { o.broken = g.time; yeti.snack = 1.1; emit('snack'); break; }
      if (!done && !yeti.snack && me.y - yeti.y < 1.6 && Math.abs(me.x - yeti.x) < 1.8 && me.z < 1.5) { g.state = 'caught'; g.since = 0; emit('caught'); return; }
    }
    if (yeti.snack < 0) yeti.snack = 0;

    if (!done && me.y >= g.length) { g.state = 'finished'; g.since = 0; g.total = g.time + g.missed * GATE_PENALTY; me.down = 0; emit('finish'); }
  }

  const Sim = { HALF, GATE_PENALTY, PISTES, create, step, mountain, random, clamp };
  if (typeof module !== 'undefined') module.exports = Sim; else root.Sim = Sim;
})(typeof window === 'undefined' ? globalThis : window);
