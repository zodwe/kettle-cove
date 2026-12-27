// Somebody new comes to stay: they walk up to the empty plot with a suitcase, say one line, and up goes the house.
// Movein.start({ who, name, role, line, house, ... }) plays it; game.js says who is next and draws the camera with Movein.view().
const Movein = (() => {
  const KNOCK = [4.3, 4.75, 5.2, 5.65], // the hammer falls
    UP = 5.95, // and there it stands
    END = 9.4,
    GAY = ['#ff9fbd', '#ffd98a', '#9fdcd6', '#ffb59a', '#c9b4f0'];
  let G = null, // what game.js lends
    on = null;
  // a small suitcase with a flower tucked under the strap, carried in the left hand
  function suitcase() {
    const k = new Kit();
    k.lo('#c98a55', [0, -0.2, 0.05], 0.16, 0.34, 0.46, 0.05);
    for (const z of [-0.09, 0.19]) k.lo('#7a4c3a', [0, -0.2, z], 0.18, 0.36, 0.05, 0.02);
    k.t('#7a4c3a', [0, -0.02, 0.05], 0.07, 0.25, Math.PI, [0, Math.PI / 2, 0]);
    k.e('#ffffff', [0.1, -0.08, 0.14], [0.03, 0.07, 0.07]);
    k.e('#ffd24d', [0.12, -0.08, 0.14], 0.035);
    return k.mesh();
  }
  // a point of the plot: a to the right of its door, b in front of it
  function at(a, b) {
    const { x, z, ry } = on.home;
    return [x + a * Math.cos(ry) + b * Math.sin(ry), z - a * Math.sin(ry) + b * Math.cos(ry)];
  }
  const free = (a, b) => Walk.near(...at(a, b));
  function start(o) {
    const home = World.homes[o.house];
    on = { ...o, home, slow: Math.max(0, READ(o.line1) - 3.6), t: 0, hit: 0, up: !!o.stands, line: 0 };
    const d = o.small ? 2.1 : 3;
    on.spot = free(0.9, d);
    // the way in: a short walk that really leads there
    let best = null;
    for (const [a, b] of [[5, d + 0.6], [-5, d + 0.6], [3.4, d + 3], [-3.4, d + 3], [0, d + 4]]) {
      const from = free(a, b),
        way = Walk.path(...from, ...on.spot),
        L = way.reduce((s, p, i) => s + Math.hypot(p[0] - (i ? way[i - 1] : from)[0], p[1] - (i ? way[i - 1] : from)[1]), 0);
      if (way.length && L > 2 && (!best || Math.abs(L - 5) < Math.abs(best.L - 5))) best = { from, way, L };
    }
    best ||= { from: on.spot, way: [], L: 0 };
    const b = (on.b = G.body(o.look || o.who, ...best.from));
    b.path = best.way;
    b.ry = b.R.g.rotation.y = best.way.length ? Math.atan2(best.way[0][0] - b.x, best.way[0][1] - b.z) : 0;
    on.sp = Math.max(1.2, best.L / 2.4); // there after two and a half seconds
    b.R.hands[0].add((on.bag = suitcase()));
    on.bag.position.set(0, -0.3, 0);
    // you stand to one side and wave
    const y = G.you();
    const tall = innerWidth < innerHeight,
      wide = o.small ? 2.15 : 2.35, // what a tall screen shows on either side
      place = (a) => free(a, d + 0.3),
      fits = ([x, z]) => Math.abs(x - home.x - 0.2 - (o.side || 0)) < wide && Math.hypot(x - on.spot[0], z - on.spot[1]) > 1.3;
    [y.x, y.z] = place(o.you || (tall ? -1.7 : -2.4));
    // something in the way there pushed you out of the picture: a little nearer, or on the other side
    if (tall && !fits([y.x, y.z])) [y.x, y.z] = [-1.4, -1.1, -0.8, 2.2, 2.6, 3, 3.4].map(place).find(fits) || [y.x, y.z];
    y.y = World.y(y.x, y.z);
    y.path = [];
    y.ry = y.R.g.rotation.y = Math.atan2(on.spot[0] - y.x, on.spot[1] - y.z);
    const e = document.getElementById('movein');
    e.innerHTML = `<div><i data-i="folk:${o.who}:76"></i><b></b><span></span></div>`;
    e.querySelector('b').textContent = o.name;
    e.querySelector('span').textContent = o.role;
    G.icons(e);
    e.className = '';
    e.hidden = false;
    e.onclick = skip;
    if (G.calm) (b.path = []), ([b.x, b.z] = on.spot), (on.t = 2.6);
  }
  const skip = () => {
    if (!on || on.t < (G.calm ? 2.8 : 2.2)) return;
    if (on.glad) return finish();
    if (!on.line) {
      on.t = Math.max(on.t, 2.7);
      document.getElementById('movein').className = 'in';
      return;
    }
    const { b, spot } = on;
    if (b.path.length) (b.path = []), ([b.x, b.z] = spot), (b.y = World.y(b.x, b.z)); // whoever was still on the way is there
    if (!on.up) raise();
    on.t = Math.max(on.t, END + on.slow - (on.glad ? 0.5 : 1.6)); // time enough to see who it was
  };
  function dust(n, r, up) {
    const { x, y, z } = on.home;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + on.hit;
      Life.puff('puff', x + Math.cos(a) * r, y + 0.2, z + Math.sin(a) * r, Math.cos(a) * 1.1, up, Math.sin(a) * 1.1, 0.36, 0.9, '#c9b08e');
    }
  }
  function raise() {
    on.up = 1;
    G.built();
    World.grow(on.house, 1);
    Sound.play('bell');
    G.buzz(30);
    const { x, y, z } = on.home,
      r = on.small ? 1.3 : 2.1;
    dust(14, r, 0.8);
    for (let i = 0; i < 40; i++) {
      const a = i * 2.4;
      Life.puff('puff', x + Math.cos(a) * r * 0.7, y + 1.2 + (i % 4) * 0.5, z + Math.sin(a) * r * 0.7, Math.cos(a) * 1.3, 2.2 + (i % 3) * 0.8, Math.sin(a) * 1.3, 0.08 + (i % 3) * 0.02, 2.2, GAY[i % 5], 2.6);
    }
  }
  function tick(dt, t) {
    if (!on) return;
    const o = on,
      b = o.b,
      y = G.you(),
      was = o.t;
    o.t += dt;
    const past = (s) => was < s && o.t >= s;
    G.go(b, dt, o.sp);
    if (!b.path.length && !o.there) {
      o.there = o.t;
      b.ry = Math.atan2(o.home.x - b.x, o.home.z - b.z);
      gesture(b, 'look', 1.1);
      gesture(y, 'wave', 1.4);
    }
    if (past(1.2)) document.getElementById('movein').className = 'in';
    if (o.t > 2.7 && o.there && !o.line) {
      o.line = 1;
      b.ry = Math.atan2(y.x - b.x, y.z - b.z) * 0.5; // half to you, half to the camera
      G.say(b, o.line1);
      gesture(b, 'wave', 1.3);
      Sound.play('heart');
    }
    if (past(4)) {
      b.ry = Math.atan2(o.home.x - b.x, o.home.z - b.z);
      if (!o.stands) {
        o.bag.visible = false;
        gesture(b, 'hammer', 1.9);
      }
    }
    if (!o.stands) {
      for (const q of KNOCK)
        if (past(q) && !o.up) {
          const c = Sound.ctx?.currentTime || 0;
          Sound.note(52 + o.hit * 2, c, 0.12, 0.2, 'triangle');
          Sound.note(83, c, 0.05, 0.05, 'square');
          G.buzz(12);
          o.hit++;
          dust(12, o.small ? 1.3 : 2.1, 0.9);
        }
      if (o.t > UP && !o.up) raise();
      if (o.up) {
        // out of the dust, a little too tall, then just right
        const q = (o.grown = (o.grown || 0) + dt),
          s = Math.min(1, q / 0.22);
        G.calm || q > 1.6 ? World.grow(o.house, 1) : World.grow(o.house, 0.25 + 0.75 * s, Math.exp(-q * 4.2) * Math.sin(q * 15) * 0.26);
      }
    } else if (past(5.2)) Sound.play('bell');
    if (o.t >= UP + 0.3 && !o.glad) {
      o.glad = 1;
      b.ry = Math.atan2(y.x - b.x, y.z - b.z);
      gesture(b, 'cheer', 1.6);
      gesture(y, 'cheer', 1.4);
      G.emote(b, 'heart', 2.4);
      G.emote(y, 'heart', 2);
      const s = document.querySelector('#movein span');
      s.textContent = o.done;
      s.append(Object.assign(document.createElement('button'), { textContent: 'Tap to continue ›' }));
      document.getElementById('movein').className = 'in done';
    }
    if (o.glad) o.t = Math.min(o.t, END + o.slow);
  }
  function finish() {
    const o = on;
    if (!o) return;
    if (!o.stands) World.grow(o.house, 1);
    o.b.R.hands[0].remove(o.bag);
    o.bag.traverse((m) => m.geometry?.dispose());
    document.getElementById('movein').hidden = true;
    on = null;
    o.then(o.b);
  }
  // slowly closer; a tall screen stands further back
  function view(a) {
    const { x, y, z } = on.home,
      k = G.calm ? 0.6 : Math.min(1, on.t / 8),
      q = 1 - (1 - k) ** 2,
      D = (on.far || (on.small ? 8.6 : 10.8)) * (a < 1 ? 1.32 : 1) - q * 1.4,
      lx = x + 0.2 + (on.side || 0),
      lz = z + 1.1;
    return [[lx + 1.6 - q * 2 + (on.side || 0), y + 1.7 + D * 0.36, lz + D * 0.93], [lx, y + (on.small ? 1.35 : 1.75) - (a < 1 ? 0.2 : 0), lz], [lx, y, lz]];
  }
  return {
    init: (g) => (G = g),
    start,
    tick,
    view,
    skip,
    get on() {
      return on;
    },
  };
})();
