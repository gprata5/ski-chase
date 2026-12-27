const test = require('node:test'), assert = require('node:assert/strict');
const Sim = require('../js/sim.js'), ski = require('./bot.js');
const seeds = [11, 22, 33, 44, 55, 66], pistes = Object.keys(Sim.PISTES), modes = ['chase', 'slalom'];
const still = g => { g.things = []; g.gates = []; return g; };
const run = (g, secs, input) => { const seen = []; for (let t = 0; t < secs; t += 1 / 60) { Sim.step(g, 1 / 60, input); seen.push(...g.events.splice(0).map(e => e.type)); } return seen; };

test('the same seed gives the same mountain', () => assert.deepEqual(Sim.mountain('chase', 'red', 5).things, Sim.mountain('chase', 'red', 5).things));

test('every mountain has a clear way down', () => {
  for (const mode of modes) for (const piste of pistes) for (const seed of seeds) {
    const m = Sim.mountain(mode, piste, seed);
    for (const o of m.things) if (o.kind !== 'ramp' && !o.wall) assert.ok(Math.abs(o.x - m.line(o.y)) > o.r + 1, `${o.kind} on the ${mode} ${piste} line, seed ${seed}`);
    for (const q of m.gates) { assert.ok(Math.abs(q.x) + q.half < Sim.HALF); assert.ok(Math.abs(m.line(q.y) - q.x) < .01); }
  }
});
test('every kind of obstacle turns up, and gates only in slalom', () => {
  for (const piste of pistes) { const all = seeds.flatMap(s => Sim.mountain('chase', piste, s).things.map(o => o.kind)); for (const k of ['tree', 'rock', 'snowman', 'novice', 'ramp']) assert.ok(all.includes(k), k); assert.equal(Sim.mountain('chase', piste, 1).gates.length, 0); assert.ok(Sim.mountain('slalom', piste, 1).gates.length > 15); }
});
test('a careful skier reaches the bottom of the blue, and nobody survives the black hands-free', () => {
  for (const mode of modes) { assert.ok(seeds.filter(seed => ski({ mode, piste: 'blue', seed }).state === 'finished').length >= 5); for (const seed of seeds) assert.equal(ski({ mode, piste: 'black', seed }, { handicap: () => true }).state, 'caught'); }
});
test('only wandering novices can knock over a skier on the clear line', () => {
  for (const mode of modes) for (const seed of seeds) { const g = Sim.create({ mode, piste: 'red', seed }); g.things = g.things.filter(o => o.kind !== 'novice'); while (g.state === 'run' && g.time < 200) { const off = Math.atan2(g.line(g.me.y + 5) - g.me.x, 5) - g.me.h; Sim.step(g, 1 / 60, { left: off < -.08, right: off > .08 }); } assert.equal(g.crashes, 0); assert.equal(g.missed, 0); assert.equal(g.state, 'finished'); }
});
test('trees, rocks and novices knock you down; a snowman only slows you', () => {
  for (const kind of ['tree', 'rock', 'novice', 'snowman']) { const g = still(Sim.create()); g.things = [{ kind, x: 0, y: 20, r: .8, phase: 0, fell: 0, broken: 0 }]; if (kind === 'novice') g.things[0].y = 4;   // close, before they wobble aside
    const seen = run(g, 3, {}); assert.ok(seen.includes(kind === 'snowman' ? 'snowman' : 'crash'), kind); assert.equal(g.crashes, kind === 'snowman' ? 0 : 1); }
});
test('tucking is faster and turning is slower', () => {
  const far = input => { const g = still(Sim.create()); run(g, 5, input); return g.me.y; };
  assert.ok(far({ tuck: true }) > far({}) + 8); assert.ok(far({ left: true }) < far({}) - 20);
});
test('a missed gate costs three seconds and lets the yeti gain', () => {
  const g = still(Sim.create()); g.gates = [{ x: 9, y: 200, half: 3, state: 'ahead' }]; while (g.me.y < 198) Sim.step(g, 1 / 60, {});
  const before = g.me.y - g.yeti.y; assert.ok(g.me.y < 200); while (g.gates[0].state === 'ahead') Sim.step(g, 1 / 60, {}); assert.equal(g.gates[0].state, 'missed'); assert.ok(g.me.y - g.yeti.y < before - 3);
  while (g.state === 'run') Sim.step(g, 1 / 60, {}); assert.ok(Math.abs(g.total - g.time - 3) < 1e-9);
});
test('the yeti stops for a snowman, and catches anyone who stands still', () => {
  const g = still(Sim.create()); run(g, 9, {}); assert.ok(g.yeti.awake); g.things = [{ kind: 'snowman', x: g.yeti.x, y: g.yeti.y + 3, r: .8, broken: 0 }]; assert.ok(run(g, 1, {}).includes('snack'));
  run(g, 15, { brake: true, left: true }); assert.equal(g.state, 'caught');
});
test('runs get steeper, with fewer novices and more ice', () => {
  const count = (piste, f) => seeds.reduce((n, s) => n + f(Sim.mountain('chase', piste, s)), 0), novices = m => m.things.filter(o => o.kind === 'novice').length;
  assert.ok(count('blue', novices) > count('red', novices) && count('red', novices) > count('black', novices) && count('black', novices) > 0);
  assert.equal(count('blue', m => m.ice.length), 0); assert.ok(count('red', m => m.ice.length) > 0 && count('black', m => m.ice.length) > 2 * count('red', m => m.ice.length));
  for (const s of seeds) for (const k of Sim.mountain('chase', 'red', s).ice) assert.ok(Math.abs(k.x) > Sim.HALF / 2, 'red ice stays at the edges');
  const speed = piste => { const g = still(Sim.create({ piste })); g.ice = []; run(g, 5, {}); return g.me.v; };
  assert.ok(speed('red') > speed('blue') + 2 && speed('black') > speed('red') + 2);
});
test('you cannot turn or brake on ice', () => {
  const go = (ice, input) => { const g = still(Sim.create({ piste: 'black' })); g.ice = ice ? [{ x: 0, y: 60, rx: 15, ry: 60 }] : []; run(g, 2, {}); run(g, .6, input); return g.me; };
  assert.ok(Math.abs(go(true, { left: true }).x) < Math.abs(go(false, { left: true }).x) / 2); assert.ok(go(true, { brake: true }).v > go(false, { brake: true }).v + 4);
});
