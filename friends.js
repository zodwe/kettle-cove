// Friendships: what each neighbour likes to do with you, what they think of presents, and what a friend is good for.
// game.js keeps S.pts (points), S.told (hearts, 0 to 4) and S.bond (today's visit and present, tastes you have learned).
// way: what they like to do (see Bond). loves, likes, nope: presents (presents.js) or whole kinds of them; anything else is a kind thought. bonus and each: what every heart gives you.
const BONDS = {
  pell: { way: 'letter', loves: ['corange', 'postcards', 'marmalade'], likes: ['sweet', 'flower'], nope: ['cdark', 'smoky'], bonus: 'guests', each: 0.015, tip: 'Carry a letter for her' },
  bram: { way: 'sit', loves: ['smoky', 'seabook', 'cdark'], likes: ['jam', 'cosy'], nope: ['bubblegum', 'bubbles'], bonus: 'coins', each: 0.015, tip: 'Sit with him, quietly' },
  finlo: { way: 'bring', item: 'fish', n: 1, loves: ['csalt', 'breeze', 'bubbles'], likes: ['choc', 'seabook'], nope: ['lavender'], bonus: 'fish', each: 0.25, tip: 'Show him a fish' },
  thimble: { way: 'bring', item: 'shell', n: 3, loves: ['globe', 'necklace', 'mug'], likes: ['breeze', 'choc', 'clever'], nope: ['skykite'], bonus: 'ground', each: 0.25, tip: 'Bring three shells' },
  nim: { way: 'splash', loves: ['daisies', 'flowercrown', 'bubbles'], likes: ['flower', 'sweet', 'jam'], nope: ['vanilla', 'pine', 'breeze'], bonus: 'fruit', each: 0.25, tip: 'Jump in puddles together' },
  juniper: { way: 'race', loves: ['skykite', 'lemondrops', 'windup'], likes: ['sweet', 'fun'], nope: ['chamomile'], bonus: 'xp', each: 0.015, tip: 'Race her. She’s quick!' },
  marlo: { way: 'song', loves: ['musicbox', 'ccherry', 'roses'], likes: ['choc', 'flower'], nope: ['liquorice'], bonus: 'guests', each: 0.015, tip: 'Sing his tune back' },
  poppy: { way: 'bring', item: 'ground', n: 3, loves: ['seeds', 'sunflowers', 'honey'], likes: ['flower', 'jam'], nope: ['cactus'], bonus: 'ground', each: 0.25, tip: 'Bring wild things to plant' },
  rusty: { way: 'bring', item: 'wood', n: 3, loves: ['toffee', 'puzzle', 'bottle'], likes: ['sweet', 'tea'], nope: ['lavender'], bonus: 'coins', each: 0.015, tip: 'Bring wood for his stove' },
  iris: { way: 'bring', item: 'ground', n: 2, loves: ['postcards', 'paints', 'cwhite'], likes: ['flower', 'made'], nope: ['cdark'], bonus: 'guests', each: 0.015, tip: 'Bring something pretty to snap' },
  rory: { way: 'song', loves: ['poembook', 'honey', 'socks'], likes: ['tea', 'musicbox'], nope: ['mints'], bonus: 'xp', each: 0.015, tip: 'Hum his new song with him' },
  tumble: { way: 'letter', loves: ['chamomile', 'puzzle', 'toffee'], likes: ['tea', 'jam'], nope: ['windup'], bonus: 'coins', each: 0.015, tip: 'Carry a parcel for him' },
  basil: { way: 'bring', item: 'fruit', n: 2, loves: ['paints', 'tulips', 'plum'], likes: ['flower', 'pine'], nope: ['cwhite'], bonus: 'lucky', each: 0.004, tip: 'Bring fruit to paint' },
  olive: { way: 'stars', night: 1, loves: ['ghostbook', 'cdark', 'globe'], likes: ['clever', 'tea'], nope: ['sunflowers'], bonus: 'xp', each: 0.015, tip: 'Look at the stars tonight' },
  quill: { way: 'sit', night: 1, loves: ['breeze', 'lavender', 'poembook'], likes: ['tea', 'seabook'], nope: ['bubblegum', 'windup'], bonus: 'lucky', each: 0.004, tip: 'Keep him company at night' },
  hush: { way: 'sit', loves: ['vanilla', 'cwhite', 'socks'], likes: ['cosy', 'flower'], nope: ['smoky', 'liquorice'], bonus: 'easy', each: 0.06, tip: 'Sit very, very still' },
};
const WAYS_TO = {
  letter: { word: 'Letter', pic: 'gift:letter' },
  stars: { word: 'Stars', pic: 'icon:star' },
  sit: { word: 'Sit', pic: 'gift:log' },
  bring: { word: 'Bring', pic: 'icon:parcel' },
  splash: { word: 'Splash', pic: 'icon:w-rain' },
  race: { word: 'Race!', pic: 'icon:ring' },
  song: { word: 'Sing', pic: 'icon:emo-note' },
};
const Bond = (() => {
  const { low } = Houses.parts,
    still = matchMedia('(prefers-reduced-motion:reduce)').matches,
    { rod } = Wear,
    ball = (k, c, p, s, b, r) => k.add(GEO.sph(13, 9), c, p, s, r || [0, 0, 0], b, 0.14),
    dot = (k, c, p, s, b, r) => k.add(GEO.sph(7, 5), c, p, s, r || [0, 0, 0], b, 0.08),
    bow = (k, c, y, z = 0) => {
      for (const s of [-1, 1]) ball(k, c, [s * 0.06, y, z], [0.055, 0.04, 0.028], 'lit', [0, 0, s * 0.35]);
      dot(k, c, [0, y, z + 0.01], 0.025);
    };
  // the presents are in presents.js; a letter and a log belong to the things you do together
  const MAKE = {
    ...Presents.MAKE,
    // wrapped by Truffle; the paper says what sort of thing is inside
    ...Object.fromEntries(Object.entries({ flower: ['#fff3dc', '#8fbf72'], sweet: ['#ffd98a', '#e8607c'], choc: ['#c98a68', '#fff3dc'], tea: ['#a9d8c0', '#d9764c'], jam: ['#f7b3a6', '#8a5ab0'], cosy: ['#8fb8e0', '#fff3dc'], fun: ['#ffcf4a', '#4aa3a8'], clever: ['#c9b4f0', '#ffcf4a'], made: ['#f3d7a6', '#e8566f'], thanks: ['#ff9fbd', '#fff6e4'] }).map(([id, [c, r]]) => ['box-' + id, (k) => {
      k.lo(c, [0, 0.15, 0], 0.32, 0.29, 0.3, 0.025);
      k.lo(r, [0, 0.15, 0], 0.06, 0.296, 0.308, 0.008);
      k.lo(r, [0, 0.15, 0], 0.328, 0.296, 0.06, 0.008);
      for (let i = 0; i < 6; i++) dot(k, r, [-0.11 + (i % 3) * 0.11 + (i > 2 ? 0.012 : -0.012), i > 2 ? 0.21 : 0.085, 0.151], [0.013, 0.013, 0.004]);
      for (const s of [-1, 1]) ball(k, r, [s * 0.07, 0.33, 0], [0.072, 0.045, 0.045], 'lit', [0, 0, s * 0.45]), ball(k, r, [s * 0.03, 0.325, s * 0.055], [0.036, 0.034, 0.055], 'lit', [0.3 * s, 0, 0]);
      dot(k, r, [0, 0.33, 0], 0.036);
    }])),
    letter(k) {
      k.push(0, 0.18, 0, 0, 1, -0.15);
      k.lo('#fff6e4', [0, 0, 0], 0.42, 0.28, 0.03, 0.015);
      rod(k, '#d9c4a0', [[-0.2, 0.13, 0.018], [0, -0.02, 0.022], [0.2, 0.13, 0.018]], 0.009, 5);
      ball(k, '#e0505f', [0, -0.02, 0.02], [0.045, 0.045, 0.016]);
      k.pop();
    },
    // a log for two, and something warm
    log(k) {
      k.add(GEO.cyl(1, 16), '#a9714f', [0, 0.27, 0], [0.25, 1.9, 0.25], [0, 0, Math.PI / 2], 'lit', 0.1);
      for (const s of [-1, 1]) {
        k.add(GEO.cyl(1, 16), '#e8c79a', [s * 0.955, 0.27, 0], [0.225, 0.02, 0.225], [0, 0, Math.PI / 2], 'lit', 0);
        k.add(GEO.tor(0.09, TAU, 14), '#c99a68', [s * 0.967, 0.27, 0], 0.12, [0, Math.PI / 2, 0], 'lit', 0);
      }
      ball(k, '#8fb85a', [-0.55, 0.47, -0.1], [0.2, 0.05, 0.12]);
      ball(k, '#8fb85a', [0.8, 0.44, -0.12], [0.1, 0.04, 0.1]);
    },
  };
  const made = {};
  const mesh = (id) => (made[id] ||= (() => {
    const k = new Kit();
    MAKE[id](k);
    return k.mesh('folk');
  })()).clone();
  function pic(id) {
    const o = new THREE.Group(),
      m = mesh(id);
    o.add(m);
    m.rotation.y = id === 'log' ? 0.75 : -0.25;
    return { o, look: id === 'log' ? [0.27, 1.4, 5.6] : PRESENT[id]?.kind === 'flower' || id === 'bouquet' || id === 'liquorice' ? [0.245, 0.45, 1.62] : [0.19, 0.42, 1.55] };
  }
  /* what they think of it: 3 loves, 2 likes, 1 a kind thought, 0 not for them (but they are polite about it) */
  const taste = (who, g) => {
    const b = BONDS[who],
      is = (L) => L.includes(g) || L.includes(PRESENT[g].kind);
    return b.loves.includes(g) ? 3 : b.nope.includes(g) ? 0 : is(b.likes) ? 2 : 1;
  };

  /* ---------- things to do together ---------- */
  let D = null; // { k: way, b: friend, y: you, api, t, ... }
  const bits = [];
  const put = (id, x, z, ry = 0) => {
    const m = mesh(id);
    m.position.set(x, World.y(x, z), z);
    m.rotation.y = ry;
    World.scene.add(m);
    bits.push(m);
    return m;
  };
  const good = (x, z) => World.stands(x, z, 0.02) && !World.wet(x, z);
  // a free place at about this distance that you can walk to
  function somewhere(x, z, r0, r1) {
    for (let i = 0; i < 60; i++) {
      const a = Math.random() * TAU,
        r = r0 + Math.random() * (r1 - r0),
        p = x + Math.cos(a) * r,
        q = z + Math.sin(a) * r * 0.8;
      if (!good(p, q)) continue;
      const w = Walk.path(x, z, p, q),
        end = w[w.length - 1];
      if (end && Math.hypot(end[0] - p, end[1] - q) < 0.3) return { at: [p, q], path: w };
    }
    return null;
  }
  const SEAT = 0.57, // from the middle of the log to each of them
    BEFORE = 0.8, // where they stand before it
    HOP = 0.45, // seconds up and down again
    REST = 10.2; // and how long they sit
  // an open place close by, with nothing and nobody on it, or right in front of it either
  function clearing(mx, mz, wide) {
    const others = (D.api.people?.() || []).filter((o) => o !== D.b && o !== D.y);
    for (let r = 0; r < 13; r += 1)
      for (let i = 0; i < (r ? 12 : 1); i++) {
        const x = mx + Math.cos(i * 0.524) * r,
          z = mz + Math.sin(i * 0.524) * r,
          y = World.y(x, z),
          flat = (p, q) => good(p, q) && Math.abs(World.y(p, q) - y) < 0.12;
        if (![-1.4, -0.7, 0, 0.7, 1.4].every((k) => (wide ? [-0.7, 0, 0.8, 1.6, 2.4] : [0, 0.8]).every((q) => flat(x + k, z + q)))) continue;
        if (!World.trees.every((t) => Math.abs(t.x - x) > 2.2 || t.z < z - 0.5 || t.z > z + 7)) continue;
        if (others.some((o) => Math.abs(o.x - x) < 2.4 && o.z > z - 1.6 && o.z < z + (wide ? 5 : 2))) continue;
        const e = Walk.path(D.y.x, D.y.z, x, z + BEFORE).pop(),
          f = Walk.path(D.b.x, D.b.z, x, z + BEFORE).pop();
        if ([e, f].every((q) => q && Math.hypot(q[0] - x, q[1] - z - BEFORE) < 0.6)) return [x, z];
      }
    return null;
  }
  // what happens while they sit: [when, what]
  const QUIET = [
    [0.7, ({ b }) => emote(b, 'heart', 1.6)],
    [1.2, () => glance(1)],
    [2.8, () => glance(0)],
    [3.2, ({ y }) => gesture(y, 'hum', 4)],
    [4.4, ({ b }) => emote(b, 'note', 1.6)],
    [6.6, ({ b }) => glance(1, b)],
    [7.6, ({ y }) => (glance(1, y), emote(y, 'heart', 1.6))],
    [9.6, () => glance(0)],
  ];
  // they turn their heads to each other (1) or look out in front of them (0)
  function glance(k, only) {
    for (const { o, side } of D.two) if (!only || only === o) o.gaze = side * 1.05 * k;
  }
  // from the ground (0) up onto the log (1): h
  function perch(h) {
    const up = h > 0 && h < 1;
    for (const { o, x } of D.two) {
      const k = up ? h * h * (3 - 2 * h) : h;
      o.x = x;
      o.z = D.c[1] + BEFORE + (0.1 - BEFORE) * k;
      o.lift = up ? Math.sin(h * Math.PI) * 0.34 : 0;
      o.sit = h > 0.5 ? 1 : 0;
      o.mv = 0;
      o.ry = 0;
    }
  }
  function sitting(dt) {
    const { b, y } = D,
      was = D.u || 0;
    D.u = was + dt;
    if (D.log.scale.x < 1) {
      // down it plops while they are still on their way
      const u = Math.min(1, D.t / 0.5),
        [x, z] = D.c;
      D.log.scale.setScalar(Math.max(0.001, still ? 1 : u < 0.6 ? u / 0.6 : 1 + Math.sin(((u - 0.6) / 0.4) * Math.PI) * 0.08));
      if (u >= 1) D.log.scale.setScalar(1);
      if (!D.thud && u >= 0.6) {
        D.thud = 1;
        Sound.play('thud');
        for (let i = 0; i < 6; i++) Life.puff('dust', x + (i - 2.5) * 0.36, World.y(x, z) + 0.1, z + 0.28, (i - 2.5) * 0.12, 0.25, 0.25, 0.3, 0.8, '#efe2c8');
      }
    }
    if (D.st === 'walk') {
      let there = true;
      for (const { o, x } of D.two) if (!o.done && !(o.done = D.api.go(o, dt, 3.1))) there = false;
      if (!there && D.u < 9) return;
      for (const { o } of D.two) (o.done = 0), (o.path = []), (o.mv = 0), (o.from = [o.x, o.z]);
      D.st = 'turn';
      D.u = 0;
    } else if (D.st === 'turn') {
      // the last step into place, and round to face the view
      const k = Math.min(1, D.u / 0.45);
      for (const { o, x } of D.two) {
        o.x = o.from[0] + (x - o.from[0]) * k;
        o.z = o.from[1] + (D.c[1] + BEFORE - o.from[1]) * k;
        o.ry = 0;
        o.act = null;
      }
      if (D.u > 0.6) (D.st = 'up'), (D.u = 0);
    } else if (D.st === 'up') {
      perch(Math.min(1, D.u / HOP));
      if (D.u < HOP) return;
      Sound.play('plop');
      glance(0);
      D.st = 'rest';
      D.u = 0;
    } else if (D.st === 'rest') {
      perch(1);
      for (const [at, f] of QUIET) if (was < at && D.u >= at) f(D);
      if (D.u > REST) (D.st = 'down'), (D.u = 0), (b.act = y.act = null);
    } else {
      perch(1 - Math.min(1, D.u / HOP));
      if (D.u < HOP) return;
      // the log stays until you have gone on
      left = { you: y, log: D.log, at: D.c, box: [D.c[0], D.c[1], 0.95, 0.25, 0] };
      bits.length = 0;
      World.blocks.push(left.box);
      end(4);
    }
  }
  let left = null; // the log you sat on last
  function tidy(now) {
    if (!left || (!now && Math.hypot(left.you.x - left.at[0], left.you.z - left.at[1]) < 17)) return;
    World.scene.remove(left.log);
    const i = World.blocks.indexOf(left.box);
    if (i >= 0) World.blocks.splice(i, 1);
    left = null;
  }
  const BEGIN = {
    // the two of you stroll over to a log, hop up on it, and sit for a while
    sit() {
      const { b, y } = D,
        c = clearing((b.x + y.x) / 2, (b.z + y.z) / 2, true) || clearing((b.x + y.x) / 2, (b.z + y.z) / 2, false);
      if (!c) return false;
      D.c = c;
      D.log = put('log', ...c);
      D.log.scale.setScalar(0.001);
      D.st = 'walk';
      // whoever is further left takes the left end: nobody walks through the other
      const s = y.x <= b.x ? -1 : 1;
      D.two = [y, b].map((o, i) => {
        const x = c[0] + (i ? -s : s) * SEAT;
        o.path = Walk.path(o.x, o.z, x, c[1] + BEFORE);
        o.sit = 0;
        o.act = null;
        return { o, x, side: i ? s : -s }; // side: where the other one sits
      });
      b.mine = 1;
      return true;
    },
    race() {
      const { b, y } = D,
        to = somewhere(y.x, y.z, 18, 27) || somewhere(y.x, y.z, 9, 18);
      if (!to) return false;
      D.at = to.at;
      b.path = Walk.path(b.x, b.z, ...to.at);
      b.mine = 1;
      b.sit = 0;
      return true;
    },
    splash() {
      D.n = 0;
      return next();
    },
    song() {
      D.n = 3;
      D.b.mine = 1;
      D.b.sit = 0;
      return compose();
    },
  };
  function next() {
    const to = somewhere(D.y.x, D.y.z, 3, 6);
    if (to) D.at = to.at;
    return !!to;
  }
  const NOTES = [60, 64, 67];
  function compose() {
    D.tune = Array.from({ length: D.n }, () => (Math.random() * 3) | 0);
    D.i = -1;
    D.t = -0.7;
    D.mine = 0; // how many you have sung back
    D.turn = 0;
    return true;
  }
  function start(k, b, y, api) {
    stop();
    tidy(true);
    D = { k, b, y, api, t: 0 };
    if (BEGIN[k]()) return true;
    stop();
    return false;
  }
  function stop() {
    if (!D) return;
    const { b, y, k } = D;
    b.mine = 0;
    b.run = 0;
    if (k === 'sit')
      for (const o of [y, b]) (o.sit = o.lift = o.done = 0), (o.mv = 0), (o.path = []), (o.gaze = undefined);
    for (const m of bits) World.scene.remove(m);
    bits.length = 0;
    Walk.ring('goal2', 0, 0, 1, 0);
    D = null;
  }
  const end = (n) => {
    const { api, b } = D;
    stop();
    api.over(n, b);
  };
  // one of the three notes, by you
  function sing(i) {
    if (!D || D.k !== 'song') return;
    if (!D.turn) {
      if (D.i < D.n - 1) return;
      D.turn = 1; // the last note still sounds, and you know it already
      D.api.show(-1);
    }
    Sound.note(NOTES[i], Sound.ctx?.currentTime || 0, 0.3, 0.12, 'triangle');
    if (D.tune[D.mine] !== i) {
      D.api.wrong();
      return end(D.n - 2);
    }
    emote(D.y, 'note', 0.6);
    if (++D.mine < D.n) return;
    if (++D.n > 5) return end(4);
    D.api.right();
    compose();
  }
  function tick(dt) {
    if (!D) return tidy();
    const { b, y, k, api } = D;
    D.t += dt;
    if (k === 'sit') {
      sitting(dt);
    } else if (k === 'race') {
      b.run = 1;
      const there = D.t > 0.5 && Town_go(b, dt, 5.2),
        won = Math.hypot(y.x - D.at[0], y.z - D.at[1]) < 1;
      Walk.ring('goal2', ...D.at, 0.9 + Math.sin(D.t * 5) * 0.08, 0.95, '#ffe27a');
      if (won) return end(5);
      if (there) return end(3);
    } else if (k === 'splash') {
      Walk.ring('goal2', ...D.at, 0.75 + Math.sin(D.t * 4) * 0.05, 0.95, '#8fd0ee');
      if (Math.hypot(y.x - D.at[0], y.z - D.at[1]) < 0.75) {
        api.splash(...D.at);
        if (++D.n > 2 || !next()) end(4);
      } else if (D.t > 45) end(2);
    } else if (k === 'song' && !D.turn) {
      const i = Math.floor(D.t / 0.55);
      if (i > D.i && i >= 0) {
        D.i = i;
        if (i < D.n) {
          Sound.note(NOTES[D.tune[i]], Sound.ctx?.currentTime || 0, 0.4, 0.12, 'sine');
          api.show(D.tune[i]);
        } else {
          D.turn = 1;
          api.show(-1);
        }
      }
    }
  }
  const Town_go = (b, dt, v) => D.api.go(b, dt, v);
  // both of you, on the log: from in front, a little to one side
  function view(a) {
    const [x, z] = D.c,
      y = World.y(x, z) + 0.95,
      R = Math.max(5.6, 3.9 / (0.933 * a));
    return [[x + 1.1 + (still ? 0 : Math.sin(D.t * 0.16) * 0.6), y + R * 0.27, z + R * 0.96], [x, y + 0.25, z], [x, y - 0.9, z]];
  }
  return { MAKE, mesh, pic, taste, start, stop, tick, sing, view, get on() { return D; }, get left() { return left; }, get close() { return D?.k === 'sit' && D.st !== 'walk'; } };
})();
