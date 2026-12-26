/* A simple skier for the tests: follows the clear line down the mountain, looking a little way ahead. */
const Sim = require('../js/sim.js');
module.exports = function ski(opts, { tuck = false, handicap = () => false } = {}) {
  const g = Sim.create(opts), seen = {};
  while (g.state === 'run' && g.time < 400) {
    const me = g.me; let x = g.line(me.y + 7);
    for (const o of g.things) if (o.kind === 'novice' && !o.fell && o.y > me.y && o.y < me.y + 9 && Math.abs(o.x - x) < 1.8) x = o.x + (x >= o.x ? 2 : -2);
    const want = Math.atan2(x - me.x, 7), off = want - me.h, idle = handicap(g);
    Sim.step(g, 1 / 60, { left: !idle && off < -.08, right: !idle && off > .08, tuck: tuck && Math.abs(want) < .25 });
    for (const e of g.events) seen[e.type] = (seen[e.type] || 0) + 1;
    g.events.length = 0;
  }
  return Object.assign(g, { seen });
};
