/* Small things that happen around town when you walk past them: ducklings crossing, frogs practising, a late goose with a scarf.
   Each begins where you stand and never moves you; you look on for a moment, and then go on to where you were going. One in two days at most.
   Once you have seen one it may happen again on a later day, without words and without holding you up. */
const Sights = (() => {
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches,
    LEAD = 0.9, // the first words stand a moment before anything happens
    BEAT = 4.7, // seconds a line stands
    TALK = 11, // then you are free again, while the animals finish what they are doing
    ease = (u) => smooth(0, 1, u),
    hump = (u) => (u > 0 && u < 1 ? Math.sin(u * Math.PI) : 0),
    ground = (x, z) => Math.max(World.y(x, z), World.pondD(x, z) < 0 ? 0.72 : -0.05);
  let G = null,
    now = null, // { s, t, P, show }
    root = null;
  const el = () => document.getElementById('memory');
  /* ---------- building ---------- */
  // one animal or thing: a group you can place, with a skin of merged shapes
  function thing(fn, parent) {
    const g = new THREE.Group(),
      k = new Kit();
    fn(k);
    g.add(k.mesh());
    g.traverse((m) => (m.frustumCulled = false)); // the bent world puts them elsewhere than three.js thinks
    (parent || root).add(g);
    return g;
  }
  const eyes = (k, x, y, z, r = 0.03) => {
    for (const s of [-1, 1]) k.e('#2e2838', [s * x, y, z], r), k.e('#ffffff', [s * x + r * 0.25, y + r * 0.4, z + r * 0.75], r * 0.34, undefined, 'lit', 0);
  };
  const put = (g, x, y, z, ry = 0, rx = 0, rz = 0, s = 1) => (g.position.set(x, y, z), g.rotation.set(rx, ry, rz), g.scale.setScalar(Math.max(s, 0.0001)), g);
  // d metres along a line of points: [x, z, turn, whether it is over]
  function along(L, d) {
    for (let i = 1; i < L.length; i++) {
      const [a, b] = L[i - 1],
        [x, z] = L[i],
        l = Math.hypot(x - a, z - b);
      if (d < l || i === L.length - 1) {
        const u = d / l;
        return [lerp(a, x, u), lerp(b, z, u), Math.atan2(x - a, z - b), d > l];
      }
      d -= l;
    }
  }
  // small feet go round you, not through you
  function round(p, r = 0.75) {
    const y = G.you(),
      dx = p[0] - y.x,
      dz = p[1] - y.z,
      d = Math.hypot(dx, dz) || 0.01;
    if (d < r) (p[0] = y.x + (dx / d) * r), (p[1] = y.z + (dz / d) * r);
    return p;
  }
  const puffs = (n, kind, x, y, z, c, up = 1, size = 0.14) => {
    if (!calm) for (let i = 0; i < n; i++) Life.puff(kind, x, y, z, Math.cos(i * 2.4) * 0.7, up * (kind === 'drop' ? 1.7 : 0.8) + (i % 3) * 0.3, Math.sin(i * 2.4) * 0.7, size * (kind === 'drop' ? 0.5 : 1) * (0.7 + (i % 3) * 0.2), kind === 'drop' ? 0.75 : 0.6, c, kind === 'drop' ? 5 : 1.5);
  };
  const once = (P, id, when, fn) => {
    if (P.t - now.lead < when || P.did[id]) return;
    P.did[id] = 1;
    fn();
  };

  /* ---------- the animals ---------- */
  function duck(baby) {
    const c = baby ? '#ffd968' : '#b98a5e',
      d = baby ? '#f5c13c' : '#93683f';
    return thing((k) => {
      k.s(c, [0, 0.17, 0], [0.15, 0.13, 0.21]);
      k.s(baby ? '#ffe694' : '#e6cba2', [0, 0.13, 0.05], [0.12, 0.1, 0.16]);
      k.e(d, [0, 0.23, -0.2], [0.06, 0.05, 0.09], [0.7, 0, 0]);
      for (const s of [-1, 1]) k.e(d, [s * 0.135, 0.19, -0.02], [0.035, 0.075, 0.13], [-0.15, s * 0.12, 0]);
      const y = baby ? 0.33 : 0.42;
      if (!baby) k.s(c, [0, 0.3, 0.12], [0.065, 0.12, 0.065]), k.s('#fff6e4', [0, 0.32, 0.125], [0.069, 0.022, 0.069]);
      k.s(baby ? c : '#7d5a3a', [0, y, 0.14], baby ? 0.105 : 0.1);
      k.e('#ff9a3c', [0, y - 0.02, 0.255], [0.045, 0.018, 0.055]);
      eyes(k, 0.066, y + 0.025, 0.215, 0.017);
      for (const s of [-1, 1]) k.e('#ff9a3c', [s * 0.06, 0.02, 0.05], [0.035, 0.018, 0.055]);
    });
  }
  function frog(c, belly, hat) {
    return thing((k) => {
      k.s(c, [0, 0.16, 0], [0.2, 0.15, 0.2], [-0.25, 0, 0]);
      k.s(belly, [0, 0.13, 0.09], [0.15, 0.11, 0.12]);
      for (const s of [-1, 1]) {
        k.s(c, [s * 0.1, 0.31, 0.06], 0.068);
        k.e(c, [s * 0.19, 0.07, -0.05], [0.08, 0.07, 0.14]);
        k.e(c, [s * 0.14, 0.025, 0.15], [0.05, 0.02, 0.07]);
        k.e('#ff9d94', [s * 0.15, 0.2, 0.13], [0.03, 0.02, 0.012], [0, s * 0.8, 0]);
      }
      eyes(k, 0.105, 0.32, 0.112, 0.03);
      k.e('#4c7a3c', [0, 0.2, 0.182], [0.06, 0.008, 0.012]);
      if (hat) k.e('#f6c6d6', [0, 0.35, 0], [0.09, 0.03, 0.09]), k.e('#ffe27a', [0, 0.39, 0], 0.03);
    });
  }
  function hog() {
    return thing((k) => {
      k.s('#8a6a58', [0, 0.19, -0.03], [0.21, 0.18, 0.25]);
      for (let i = 0; i < 44; i++) {
        const a = i * 2.4,
          h = 0.05 + (i / 46) * 0.95,
          r = Math.sqrt(1 - h * h * 0.96),
          n = [Math.cos(a) * r, h, Math.sin(a) * r];
        if (n[2] > 0.7) continue;
        k.add(GEO.cone(5), i % 2 ? '#5f473d' : '#a5836c', [n[0] * 0.2, 0.19 + n[1] * 0.17, -0.03 + n[2] * 0.24], [0.035, 0.11, 0.035], [n[2] * 1.4 - 0.4, 0, -n[0] * 1.4]);
      }
      k.s('#f0d5b0', [0, 0.15, 0.2], [0.12, 0.1, 0.12]);
      k.e('#2e2838', [0, 0.15, 0.325], 0.03);
      eyes(k, 0.065, 0.195, 0.285, 0.022);
      for (const s of [-1, 1]) k.e('#d9b690', [s * 0.1, 0.24, 0.16], [0.04, 0.045, 0.02]), k.e('#c9a27e', [s * 0.1, 0.025, 0.1], [0.045, 0.03, 0.06]), k.e('#ffb0a0', [s * 0.1, 0.145, 0.265], [0.025, 0.018, 0.012], [0, s * 0.7, 0]);
    });
  }
  const apple = () =>
    thing((k) => {
      k.s('#e8453c', [0, 0.15, 0], [0.17, 0.155, 0.17]);
      k.s('#f2705a', [0.06, 0.2, 0.07], [0.09, 0.08, 0.08]);
      k.c('#7a4c30', [0, 0.32, 0], 0.014, 0.09);
      k.e('#7cc05c', [0.06, 0.34, 0], [0.065, 0.014, 0.035], [0, 0, 0.35]);
    });
  function turtle(i) {
    const S = ['#8fce8a', '#7fc9ba', '#b5d678'][i % 3],
      g = thing((k) => {
        k.s(S, [0, 0.075, 0], [0.13, 0.075, 0.16]);
        for (const [x, z] of [[0, 0], [0.065, 0.06], [-0.065, 0.06], [0.065, -0.06], [-0.065, -0.06]]) k.e('#e2f5b8', [x, 0.135 - Math.hypot(x, z) * 0.28, z], [0.033, 0.013, 0.04]);
        k.e('#ecdcae', [0, 0.045, 0], [0.125, 0.03, 0.155]);
        k.s('#c4ecc0', [0, 0.09, 0.2], [0.065, 0.06, 0.07]);
        eyes(k, 0.04, 0.115, 0.245, 0.016);
      });
    g.fins = [-1, 1].flatMap((s) => [0.09, -0.11].map((z) => put(thing((k) => k.e('#c4ecc0', [s * 0.07, 0, 0], [0.085, 0.014, z > 0 ? 0.04 : 0.03]), g), s * 0.1, 0.045, z)));
    return g;
  }
  const dolphin = () =>
    thing((k) => {
      k.s('#6fa3c8', [0, 0, 0], [0.3, 0.32, 1.0]);
      k.s('#f4f8fa', [0, -0.08, 0.06], [0.25, 0.26, 0.86]);
      k.s('#6fa3c8', [0, 0.03, -0.85], [0.12, 0.14, 0.42], [0.12, 0, 0]);
      k.s('#6fa3c8', [0, 0.03, 0.8], [0.24, 0.25, 0.34]);
      k.s('#8db9d6', [0, -0.04, 1.16], [0.085, 0.07, 0.2]);
      k.e('#5c8fb5', [0, 0.36, -0.12], [0.045, 0.2, 0.17], [-0.55, 0, 0]);
      for (const s of [-1, 1]) k.e('#5c8fb5', [s * 0.32, -0.1, 0.28], [0.2, 0.035, 0.11], [0, s * 0.5, s * -0.5]), k.e('#5c8fb5', [s * 0.18, 0.08, -1.24], [0.22, 0.03, 0.12], [0, s * 0.45, 0]), k.e('#ff9fa8', [s * 0.2, -0.03, 0.96], [0.02, 0.035, 0.05]);
      eyes(k, 0.2, 0.07, 0.99, 0.04);
    });
  function goose(scarf) {
    const g = thing((k) => {
      k.s('#c9b9a4', [0, 0, 0], [0.2, 0.18, 0.42]);
      k.s('#fff8ea', [0, -0.05, -0.1], [0.17, 0.14, 0.32]);
      k.tube('#5c4a42', [[0, 0.02, 0.32], [0, 0.07, 0.55], [0, 0.06, 0.78]], 0.055);
      k.s('#5c4a42', [0, 0.07, 0.84], [0.075, 0.07, 0.1]);
      for (const s of [-1, 1]) k.e('#fff8ea', [s * 0.05, 0.05, 0.84], [0.035, 0.04, 0.05]);
      k.e('#3f3632', [0, 0.05, 0.97], [0.035, 0.025, 0.07]);
      eyes(k, 0.062, 0.1, 0.87, 0.016);
      k.e('#8f7d6a', [0, 0.02, -0.46], [0.13, 0.02, 0.12]);
      if (scarf) k.t('#ff3f52', [0, 0.06, 0.6], 0.098, 0.73, TAU, [0.1, 0, 0]);
    });
    g.wing = [-1, 1].map((s) =>
      put(
        thing((k) => {
          k.e('#a8977f', [s * 0.36, 0, -0.02], [0.42, 0.025, 0.17]);
          k.e('#6d5c4d', [s * 0.72, 0, -0.07], [0.26, 0.02, 0.11], [0, s * 0.3, 0]);
        }, g),
        s * 0.12, 0.07, 0.05,
      ),
    );
    if (scarf) g.tail = [0, 1, 2].map((i) => thing((k) => k.x(i === 1 ? '#fff1dc' : '#ff3f52', [0, 0, -0.12], 0.21, 0.046, 0.30, 0.012), g));
    return g;
  }
  const HOUSES = ['#e8a15c', '#8fb7d8', '#e58aa6', '#a8c47a', '#c5a3dc', '#ffd98a'];
  function house(i, s) {
    return thing((k) => {
      k.push(0, 0, 0, 0, s);
      const c = HOUSES[i % HOUSES.length];
      k.s(c, [0, 0.2, -0.02], [0.22, 0.21, 0.24]);
      for (const [x, y, z, r] of [[0.02, 0.33, -0.12, 0.15], [0.05, 0.43, -0.19, 0.1], [0.07, 0.5, -0.23, 0.055]]) k.s(mixc(c, '#ffffff', 0.22), [x, y, z], r);
      k.t(mixc(c, '#fff6e4', 0.55), [0, 0.16, 0.17], 0.13, 0.22, TAU, [0.25, 0, 0]);
      k.s('#5a4250', [0, 0.16, 0.165], [0.115, 0.115, 0.03], [0.25, 0, 0]);
      k.pop();
    });
  }
  function crab(s) {
    return thing((k) => {
      k.push(0, 0, 0, 0, s);
      k.s('#ff9a86', [0, 0.1, 0], [0.12, 0.09, 0.11]);
      k.s('#ffc3b0', [0, 0.09, -0.13], [0.075, 0.07, 0.1]);
      for (const q of [-1, 1]) {
        k.c('#ff9a86', [q * 0.05, 0.22, 0.05], 0.013, 0.12);
        k.e('#ff7f70', [q * 0.15, 0.09, 0.13], [0.06, 0.045, 0.075], [0, q * -0.4, 0]);
        for (const z of [0.04, -0.03]) k.e('#ff8a78', [q * 0.15, 0.04, z], [0.07, 0.016, 0.016], [0, 0, q * -0.45]);
      }
      eyes(k, 0.05, 0.29, 0.055, 0.035);
      k.pop();
    });
  }
  function hare() {
    const g = thing((k) => {
      k.s('#fbfdff', [0, 0.2, -0.04], [0.19, 0.19, 0.25]);
      k.s('#fbfdff', [0, 0.4, 0.13], [0.145, 0.135, 0.145]);
      k.s('#ffffff', [0, 0.36, 0.23], [0.075, 0.055, 0.06]);
      k.e('#ff9fa8', [0, 0.39, 0.285], [0.02, 0.015, 0.012]);
      eyes(k, 0.085, 0.43, 0.235, 0.028);
      k.s('#ffffff', [0, 0.2, -0.29], 0.075);
      for (const s of [-1, 1]) k.e('#fbfdff', [s * 0.13, 0.05, 0.02], [0.05, 0.045, 0.14]), k.e('#ffc3c8', [s * 0.1, 0.375, 0.22], [0.026, 0.018, 0.012], [0, s * 0.6, 0]);
    });
    g.ear = [-1, 1].map((s) =>
      put(thing((k) => (k.s('#fbfdff', [0, 0.16, 0], [0.045, 0.18, 0.03]), k.e('#ffc3c8', [0, 0.16, 0.022], [0.024, 0.13, 0.015]), k.e('#59566a', [0, 0.32, 0], [0.025, 0.035, 0.02])), g), s * 0.065, 0.5, 0.1),
    );
    return g;
  }

  /* ---------- the sights ---------- */
  // at: where you walk past, r: how near. mid, off: what the camera looks at, and from where; turn: how far round it may go. se: seasons (0 autumn ... 3 summer); hour: day, night or any. secs: until everybody is gone.
  const ALL = [
    {
      id: 'hog', lv: 2, se: [0, 2, 3], hour: 'day', at: [10.5, 4.9], r: 2.4, mid: [10.4, 0.3, 4.9], off: [-4.5, 4.3, 2.6], turn:[0], secs: 13,
      say: ['An apple is going for a walk.', 'Oh! There’s a hedgehog under it.'], pic: 'icon:emo-spark', why: 'You let a hedgehog pass',
      make: () => ({ h: hog(), a: apple() }),
      tick(P, t) {
        // it carries the apple, drops it, comes back for it and rolls it home
        const L = [[14.6, 5], [11, 4.95], [8, 5.1], [2.6, 5.2]],
          go = t < 3.9 ? t * 0.95 : t < 7.4 ? 3.7 + hump((t - 4.4) / 3) * -0.25 : 3.7 + (t - 7.4) * 1.15,
          p = round(along(L, go), 1.25),
          y = World.y(p[0], p[1]),
          step = t < 3.9 || t > 7.4 ? Math.abs(Math.sin(t * 11)) * 0.025 : 0,
          look = smooth(3.9, 4.5, t) * (1 - smooth(6.9, 7.4, t)); // it turns to you, a little embarrassed
        put(P.h, p[0], y + step, p[1], p[2] + look * 1.45, 0, step ? Math.sin(t * 11) * 0.05 : 0, 1.9);
        const f = clamp((t - 3.9) / 0.55, 0, 1),
          fx = Math.sin(p[2]),
          fz = Math.cos(p[2]),
          ahead = 0.86 * ease(f),
          ax = p[0] + fx * ahead,
          az = p[1] + fz * ahead;
        put(P.a, ax, lerp(y + 0.6 + step, World.y(ax, az), f * f) + hump(f) * 0.18, az, 0, 0, 0, 1.6);
        const roll = Math.max(0, t - 7.4) * 1.15 * 4;
        P.a.children[0].position.y = -0.15;
        P.a.position.y += 0.15 * 1.6;
        P.a.rotation.set(0, p[2], 0);
        P.a.children[0].rotation.x = roll;
        P.a.children[0].position.set(0, -0.15 * Math.cos(roll), -0.15 * Math.sin(roll));
        once(P, 'drop', 4.4, () => (Sound.play('thud'), puffs(5, 'puff', ax, y + 0.1, az, '#e8d5b0', 0.4)));
        once(P, 'shy', 4.9, () => G.emote({ x: p[0], y: y + 0.2, z: p[1], look: 'hog', R: { tall: 0 } }, 'question', 1.6));
      },
    },
    {
      id: 'ducks', lv: 3, se: [0, 2, 3], hour: 'day', at: [-13.4, 12.9], r: 2.4, mid: [-13, 0.5, 11.8], off: [-1.2, 5.2, 4.6], turn:[0], secs: 19,
      say: ['Make way, please! Ducks crossing.', 'The last one has never seen a chef before.'], pic: 'icon:heart', why: 'You waited for the ducklings',
      make: () => ({ m: duck(0), L: [0, 1, 2, 3, 4].map(() => duck(1)) }),
      tick(P, t) {
        const L = [[-8.4, 12.1], [-11, 11.9], [-14.6, 12], [-17.4, 11.6], [-20, 11], [-25, 10.4]],
          one = (g, d, i, s) => {
            const p = round(along(L, Math.max(0, d))),
              wet = World.pondD(p[0], p[1]) < 0.1,
              y = wet ? 0.68 : ground(p[0], p[1]),
              w = d > 0 && !(g.still > 0) ? 1 : 0;
            if (wet && !g.wet) (g.wet = 1), Sound.play('plop'), puffs(6, 'drop', p[0], 0.85, p[1], '#dff4fb', 1, 0.14);
            put(g, p[0], y + (wet ? Math.sin(t * 3 + i) * 0.015 : Math.abs(Math.sin(t * 9 + i)) * 0.03 * w), p[1], p[2], 0, wet ? 0 : Math.sin(t * 9 + i) * 0.13 * w, s);
            return p;
          };
        one(P.m, 0.8 + t * 1.12, 0, 1.75);
        P.L.forEach((g, i) => {
          let d = t * 1.12 - 0.15 - i * 0.62;
          if (i === 4) {
            // it stops in front of you, and then has to run
            const stop = 4.1,
              wait = 3.1;
            g.still = t > stop && t < stop + wait ? 1 : 0;
            if (t > stop) d = stop * 1.12 - 0.15 - i * 0.62 + Math.min(Math.max(0, t - stop - wait) * 2.6, (t - stop) * 1.12);
            const p = one(g, d, i, 1.35);
            if (g.still) {
              const y = G.you(),
                u = smooth(stop, stop + 0.35, t) * (1 - smooth(stop + wait - 0.3, stop + wait, t));
              g.rotation.y = lerp(p[2], Math.atan2(y.x - p[0], y.z - p[1]) - (Math.atan2(y.x - p[0], y.z - p[1]) - p[2] > Math.PI ? TAU : 0), u);
              g.rotation.z = Math.sin(clamp((t - stop - 0.8) / 1.2, 0, 1) * Math.PI) * 0.3; // head on one side
              once(P, 'cheep', stop + 0.7, () => Sound.play('cheep'));
            }
            once(P, 'oh', stop + wait, () => (Sound.play('cheep'), puffs(4, 'puff', p[0], ground(p[0], p[1]) + 0.1, p[1], '#e8d5b0', 0.4)));
          } else one(g, d, i, 1.35);
        });
        for (const [i, s] of [0.7, 1.3, 2.9, 7.6].entries()) once(P, 'q' + i, s, () => Sound.play('quack'));
      },
    },
    {
      id: 'hare', lv: 5, se: [1], hour: 'day', snow: 1, at: [44.6, 1.2], r: 3, mid: [45.4, 0.5, -1.4], off: [0.3, 3, 4.8], secs: 12.5,
      say: ['Did that snowball just blink?', 'Three hares! And not one of them was cold.'], pic: 'icon:star', why: 'You found the snow hares',
      make: () => ({ L: [0, 1, 2].map(hare), M: [0, 1, 2].map(() => thing((k) => k.s('#f4f9ff', [0, 0.1, 0], [0.42, 0.34, 0.42]))) }),
      tick(P, t) {
        P.L.forEach((g, i) => {
          const [x, z] = [[45.2, -1], [46.7, -1.7], [44, -2]][i],
            up = 3.7 + i * 0.35,
            y = World.y(x, z),
            go = Math.max(0, t - 7.6 - i * 0.3),
            u = smooth(up, up + 0.35, t),
            peek = i ? 0 : smooth(1.6, 2, t) * 0.32,
            hop = go * 1.5,
            j = Math.abs(Math.sin(hop * Math.PI)),
            a = 0.5 + i * 0.25,
            q = Math.max(0, Math.floor(hop) + smooth(0.1, 0.9, hop % 1)) * 1.05;
          const px = x + Math.sin(a) * q,
            pz = z - Math.cos(a) * q;
          put(g, px, World.y(px, pz) - 0.62 * (1 - Math.max(u, peek)) + hump((t - up) / 0.6) * 0.7 + (go ? j * 0.5 : 0), pz, go ? Math.PI - a : (i - 1) * 0.3 + (i ? 0 : 0.25), go ? (j - 0.5) * -0.35 : 0, 0, 1.45);
          for (const [e, w] of g.ear.entries()) w.rotation.x = -1.5 * (1 - u) + (go ? -0.7 - j * 0.4 : Math.sin(t * 2 + i + e * 2) > 0.8 ? 0.25 : 0), (w.rotation.z = (e ? -1 : 1) * 0.14);
          const m = P.M[i];
          put(m, x, y, z, i, 0, 0, 1);
          m.scale.y = Math.max(0.001, 1 - u);
          m.scale.x = m.scale.z = 1 + u * 0.5;
          m.visible = u < 1;
          once(P, 'pop' + i, up, () => (Sound.play('thud'), puffs(10, 'puff', x, y + 0.15, z, '#ffffff', 0.7, 0.13)));
          once(P, 'go' + i, 7.6 + i * 0.3, () => puffs(5, 'puff', x, y + 0.1, z, '#ffffff', 0.6));
        });
      },
    },
    {
      id: 'frogs', lv: 6, se: [0, 2, 3], hour: 'night', at: [-21.6, 15.2], r: 3, mid: [-21.7, 1, 12], off: [0.4, 3.1, 5], secs: 15,
      say: ['The frogs are practising tonight.', 'The smallest one always comes in late.'], pic: 'icon:emo-note', why: 'You listened to the frogs',
      make: () => ({
        L: [['#7cc05c', '#e6f0b8'], ['#5fae74', '#dff0c4'], ['#a5c654', '#f6f0b4'], ['#6bbf9c', '#e2f6dc'], ['#8ed06a', '#f2f6c4']].map(([a, b], i) => frog(a, b, i === 3)),
        pad: [0, 1, 2, 3, 4].map(() => thing((k) => (k.s('#5fa956', [0, 0, 0], [0.42, 0.03, 0.4]), k.s('#8ccb70', [0.02, 0.012, 0.02], [0.33, 0.028, 0.31])))),
        stick: thing((k) => (k.c('#8c6a44', [0, 0.17, 0], 0.012, 0.34), k.e('#c98a4a', [0, 0.36, 0], [0.028, 0.06, 0.028]))),
      }),
      // [who, when]: a round that climbs, and the last note where nobody expects it
      SONG: [[0, 1.2], [1, 1.65], [2, 2.1], [0, 3.2], [1, 3.65], [2, 4.1], [4, 5.3], [0, 7], [1, 7.35], [2, 7.7], [0, 8.4], [1, 8.4], [2, 8.4], [4, 9.5], [0, 11], [1, 11], [2, 11], [4, 11]],
      tick(P, t) {
        const SPOT = [[-23.4, 11.9, 1.75], [-22.3, 11.3, 1.6], [-21.1, 11.4, 1.5], [-22, 13, 1.2], [-20.2, 12.2, 1.05]];
        P.L.forEach((g, i) => {
          const [x, z, s] = SPOT[i],
            b = Math.sin(t * 1.6 + i * 1.3) * 0.012;
          let c = 0;
          for (const [w, a] of this.SONG) if (w === i) c = Math.max(c, hump((t - a) / 0.5));
          const y = 0.76 + b,
            gone = smooth(13 + i * 0.2, 13.6 + i * 0.2, t);
          put(P.pad[i], x, y - 0.02, z, i * 2, 0, 0, i === 4 ? 0.8 : 1.1);
          put(g, x, y + hump((t - 13 - i * 0.2) / 0.6) * 0.6 - gone * 1.2, z - gone * 0.5, i === 3 ? Math.PI : (-22 - x) * -0.25 * -1, -c * 0.22, 0, s);
          g.scale.set(s * (1 + c * 0.16), s * (1 + c * 0.2), s * (1 + c * 0.16));
          if (i === 3) g.rotation.y = Math.PI - 0.5 + Math.sin(t * 2) * 0.12 + smooth(5.4, 5.8, t) * 1.0 * (1 - smooth(6.6, 7, t)) * -1; // the conductor turns round to the small one
          once(P, 'dive' + i, 13.4 + i * 0.2, () => (Sound.play('plop'), puffs(6, 'drop', x, 0.85, z, '#dff4fb', 1, 0.14)));
        });
        const beat = t < 12 ? Math.sin(t * 7) * 0.5 : 0;
        put(P.stick, -21.72, 0.95, 12.86, 0, -0.6 + beat * 0.5, -0.5 + beat, t < 13 ? 1.3 : 0);
        this.SONG.forEach(([w, a], j) =>
          once(P, 'n' + j, a, () => {
            Sound.play('croak', w);
            const [x, z] = SPOT[w];
            if (!calm) Life.puff('note', x, 1.5, z, (x + 22) * 0.12, 0.5, 0, w === 4 ? 0.2 : 0.17, 1.8, w === 4 ? '#ffd968' : '#e4f7b4', 0, 1);
          }),
        );
      },
    },
    {
      id: 'seeds', lv: 8, se: [2, 3], hour: 'day', at: [60.5, 2.8], r: 2.8, mid: [60.3, 1, -0.6], off: [0.8, 2.7, 5], secs: 15,
      say: ['The meadow is holding its breath.', 'And off they go, every single one!'], pic: 'icon:m-daisy', why: 'You saw the meadow fly',
      make() {
        const r = rng(77),
          C = [];
        for (let i = 0; i < 260 && C.length < 46; i++) {
          const x = 56.4 + r() * 8.6,
            z = -2.4 + r() * 5;
          if (World.pathD(x, z) > 0.15 && Math.hypot(...World.collide(x, z).map((v, j) => v - [x, z][j])) < 0.01 && C.every((c) => Math.hypot(c[0] - x, c[1] - z) > 0.38)) C.push([x, z, 0.75 + r() * 0.45, r() * 6]);
        }
        const all = (n, fn) => {
          const k = new Kit();
          fn(k);
          const src = k.mesh('lit', false).children[0],
            m = new THREE.InstancedMesh(src.geometry, src.material, n);
          m.frustumCulled = false;
          root.add(m);
          return m;
        };
        return {
          C,
          stem: all(C.length, (k) => (k.c('#8fb866', [0, 0.25, 0], 0.012, 0.5), k.e('#8fb866', [0, 0.02, 0.09], [0.03, 0.012, 0.1]), k.e('#8fb866', [0.08, 0.02, -0.04], [0.09, 0.012, 0.03]))),
          ball: all(C.length, (k) => (k.s('#fffdf4', [0, 0, 0], 0.115, undefined, 'lit', 0.06), [...Array(16)].forEach((_, i) => { const a = i * 2.4, y = 1 - (i + 0.5) / 8, q = Math.sqrt(1 - y * y); k.e('#ffffff', [Math.cos(a) * q * 0.125, y * 0.125, Math.sin(a) * q * 0.125], 0.03, undefined, 'lit', 0); }))),
          seed: all(C.length * 8, (k) => (k.c('#c9b48a', [0, -0.05, 0], 0.005, 0.1), k.e('#ffffff', [0, 0.015, 0], [0.05, 0.022, 0.05], undefined, 'lit', 0))),
          o: new THREE.Object3D(),
        };
      },
      tick(P, t) {
        const { o } = P,
          set = (m, i) => (o.updateMatrix(), m.setMatrixAt(i, o.matrix)),
          show = smooth(0, 0.7, t) * (1 - smooth(13.6, 14.8, t));
        P.C.forEach(([x, z, s, a], i) => {
          const y = World.y(x, z),
            go = 3.7 + (x - 56.6) * 0.17, // the gust comes from the west
            lean = hump((t - go + 0.5) / 2) * 0.55 + Math.sin(t * 1.5 + a) * 0.05,
            u = clamp((t - go) / 0.5, 0, 1);
          o.position.set(x, y, z);
          o.rotation.set(0, 0, -lean);
          o.scale.setScalar(s * show * 1.5 + 0.0001);
          set(P.stem, i);
          o.position.set(x + Math.sin(lean) * 0.75 * s, y + Math.cos(lean) * 0.75 * s * show, z);
          o.scale.setScalar(s * show * 1.35 * (1 - u) + 0.0001);
          set(P.ball, i);
          for (let j = 0; j < 8; j++) {
            const f = Math.max(0, t - go - j * 0.09),
              b = a + j * 0.785,
              w = 0.6 + (j % 4) * 0.22;
            o.position.set(x + 0.2 + f * w * 0.75 + Math.sin(f * 1.3 + b) * 0.5 * Math.min(1, f), y + 0.75 * s + f * (0.3 + (j % 3) * 0.12) + Math.sin(f * 2 + b) * 0.16, z + Math.cos(b + f * 0.9) * 0.55 * Math.min(1, f) - f * 0.12);
            o.rotation.set(Math.sin(f * 2 + b) * 0.3, b, Math.cos(f * 1.7 + b) * 0.3);
            o.scale.setScalar(f > 0 ? 1.5 * smooth(0, 0.3, f) * (1 - smooth(6, 9, f)) + 0.0001 : 0.0001);
            set(P.seed, i * 8 + j);
          }
        });
        for (const m of [P.stem, P.ball, P.seed]) m.instanceMatrix.needsUpdate = true;
        once(P, 'wind', 3.5, () => Sound.play('seeds'));
      },
    },
    {
      id: 'dolphins', lv: 10, se: [0, 2, 3], hour: 'day', at: [16, -23.6], r: 2.8, mid: [14.4, 1.7, -29.8], off: [-1.3, 1.7, 4.3], turn: [0], secs: 15.5,
      say: ['Something is racing the tide.', 'Dolphins! They know exactly how good they look.'], pic: 'icon:fish', why: 'You cheered for the dolphins',
      make: () => ({ L: [0, 1, 2].map(dolphin) }),
      tick(P, t) {
        P.L.forEach((g, i) => {
          // four leaps from west to east, the third one a turn in the air; then one stands up and claps
          const T0 = 1.5 + i * 0.42,
            n = Math.floor((t - T0) / 1.9),
            u = ((((t - T0) / 1.9) % 1) + 1) % 1,
            leap = clamp(u / 0.62, 0, 1),
            z = -28.8 - i * 1.15,
            x = 5.8 + (n + leap) * 3.7 + i * 0.7;
          if (t < T0 || n > 3) {
            const a = clamp((t - 11 - i * 0.35) / 3.6, 0, 1),
              up = smooth(0, 0.18, a) * (1 - smooth(0.82, 1, a));
            put(g, 13 + i * 1.9, -1.5 + up * 1.75, -28.4 - (i % 2) * 0.7, 0.35, -1.25, Math.sin(t * 9 + i) * 0.1 * up, 1.15);
            g.visible = a > 0 && a < 1;
            if (a > 0) once(P, 'up' + i, 11.2 + i * 0.35, () => (Sound.play('dolphin', i), puffs(8, 'drop', 13 + i * 1.9, 0.2, -28.4, '#e8f8ff', 1.4, 0.24)));
            return;
          }
          const h = 4 * leap * (1 - leap);
          g.visible = leap < 1;
          put(g, x, -0.75 + h * 2.15, z, Math.PI / 2, -(0.5 - leap) * 2.1, n === 2 ? leap * TAU : 0, 1.2);
          once(P, `o${i}${n}`, T0 + n * 1.9 + 0.12, () => (puffs(7, 'drop', x, 0.15, z, '#e8f8ff', 1.5, 0.22), Sound.play(i ? 'away' : 'plop')));
          once(P, `i${i}${n}`, T0 + n * 1.9 + 1.02, () => puffs(9, 'drop', x, 0.15, z, '#e8f8ff', 1.8, 0.26));
        });
      },
    },
    {
      id: 'geese', lv: 12, se: [0, 2], hour: 'day', at: [-29, -21.8], r: 2.6, mid: [-20.5, 7.6, -32], off: [-5.5, 4, 16.5], sky: 1, turn: [0], secs: 17,
      say: ['The geese are setting off.', 'One went back for its scarf.'], pic: 'icon:star', why: 'You waved to the geese',
      make: () => ({ L: [...Array(8)].map((_, i) => goose(i === 7)) }),
      tick(P, t) {
        P.L.forEach((g, i) => {
          const late = i === 7,
            row = Math.ceil(i / 2),
            s = i % 2 ? 1 : -1,
            f = late ? Math.max(0, t - 4) * 3.6 : t * 1.75,
            x = late ? -33 + f : -26.5 + f - row * 1.5,
            z = late ? -29.6 : -31.5 + s * row * 1.15,
            y = late ? 7.7 + Math.sin(t * 2.3) * 0.25 : 9.4 + Math.sin(t * 1.3 + i) * 0.12 - row * 0.05 + smooth(6, 17, t) * 2,
            w = Math.sin(t * (late ? 13 : 6.5) + i * 0.9);
          put(g, x, y + w * -0.06, z, Math.PI / 2, late ? -0.05 : -0.08, 0, 1.7);
          g.wing.forEach((q, e) => (q.rotation.z = (e ? 1 : -1) * (w * 0.62 + 0.1)));
          if (late) {
            let py = 0.05,
              pz = 0.5;
            g.tail.forEach((q, j) => {
              const a = Math.sin(t * 9 - j * 1.1) * 0.4;
              put(q, 0.06, py, pz, 0, a);
              py += Math.sin(a) * 0.23;
              pz -= Math.cos(a) * 0.23;
            });
          }
        });
        for (const [i, s] of [0.6, 1.9, 2.5, 5.2, 5.6, 6.9, 8].entries()) once(P, 'h' + i, s, () => Sound.play('honk', s > 5 && s < 6 ? 5 : i % 3));
      },
    },
    {
      id: 'turtles', lv: 14, se: [0, 2, 3], hour: 'night', at: [-3.4, -13.4], r: 2.6, mid: [-2.9, 0.3, -15.9], off: [0.5, 3.5, 4.8], secs: 21,
      say: ['The sand is moving.', 'Good luck out there, little ones!'], pic: 'icon:shell', why: 'You saw the turtles off',
      make: () => ({ L: [0, 1, 2, 3, 4, 5, 6].map(turtle), m: thing((k) => (k.s('#ecd2a0', [0, 0, 0], [0.62, 0.17, 0.55]), k.s('#d8b984', [0, 0.1, 0.02], [0.3, 0.09, 0.26]))) }),
      tick(P, t) {
        const N = [-2.9, -14.8],
          y0 = World.y(...N),
          shake = t > 0.8 && t < 5 ? Math.sin(t * 31) * 0.012 : 0;
        put(P.m, N[0] + shake, y0, N[1], 0, 0, 0, smooth(0, 0.5, t) * (1 - smooth(18, 20, t)));
        P.L.forEach((g, i) => {
          const born = 1.9 + i * 0.5,
            u = clamp((t - born) / 0.7, 0, 1),
            lost = i === 6,
            a = Math.PI + (i - 3) * 0.17 + (lost ? 0.05 : 0);
          let d = Math.max(0, t - born - 0.8) * (0.55 + (i % 3) * 0.07),
            x,
            z,
            ry = a;
          if (lost) {
            // the last one sets off towards you, looks up, thinks again and turns round
            const s = t - born - 0.8,
              out = smooth(0, 1.6, s) * 0.95 * (1 - smooth(3.4, 5, s));
            d = Math.max(0, s - 4.6) * 0.8;
            ry = lerp(0.12, -Math.PI, smooth(2.8, 3.8, s));
            x = N[0] + 0.2 + d * 0.02;
            z = N[1] + out - d;
          } else (x = N[0] + Math.sin(a) * d + Math.sin(d * 5 + i) * 0.05), (z = N[1] + Math.cos(a) * d);
          const wet = World.shoreD(x, z) < 0.1,
            sink = wet ? Math.min(0.5, -(World.shoreD(x, z) - 0.1) * 0.35) : 0,
            run = u >= 1 && (d > 0 || lost) ? 1 : 0,
            q = round([x, z], 0.6);
          if (wet && !g.wet) (g.wet = 1), Sound.play('plop'), puffs(4, 'drop', x, 0.15, z, '#dff4fb', 0.8, 0.12);
          put(g, q[0], World.y(x, z) + 0.13 * hump(u) + (u - 1) * 0.35 + 0.02 - sink, q[1], ry + Math.sin(t * 12 + i) * 0.13 * run, 0, Math.sin(t * 12 + i) * 0.1 * run, u ? 1.8 : 0);
          g.visible = u > 0 && sink < 0.45;
          g.fins.forEach((f, j) => (f.rotation.y = Math.sin(t * 12 + i + j * 2) * 0.6 * run));
          once(P, 'b' + i, born, () => (Sound.play('nibble'), puffs(4, 'puff', N[0], y0 + 0.2, N[1], '#ecd2a0', 0.7, 0.12)));
        });
      },
    },
    {
      id: 'crabs', lv: 16, se: [0, 2, 3], hour: 'day', at: [49.3, -17.4], r: 2.6, mid: [47.4, 0.35, -18.5], off: [-0.1, 2.9, 2.7], turn: [0, -0.35, 0.35, -0.7], secs: 15.5,
      say: ['The crabs are lining up, biggest first.', 'Three, two, one... everybody move house!'], pic: 'icon:shell', why: 'You kept the crabs’ place in line',
      make: () => ({ C: [0, 1, 2, 3, 4].map((i) => crab(1.35 - i * 0.2)), H: [0, 1, 2, 3, 4, 5].map((i) => house(i, 1.55 - i * 0.21)) }),
      tick(P, t) {
        // house 0 is the big empty one. Crab i lives in house i + 1, and moves into house i, all at the same moment
        const X = [46, 46.85, 47.6, 48.25, 48.8, 49.25],
          Z = -18.5,
          off = Math.max(0, t - 9.4);
        P.H.forEach((h, i) => {
          const own = i < 5 && t > 6.2, // somebody new lives here
            c = i - 0,
            go = own ? Math.max(0, off - i * 0.35) * 0.62 : 0,
            nod = t > 1.4 && t < 3.4 && i ? Math.abs(Math.sin(t * 5 + i)) * 0.05 : 0,
            x = X[i] - go,
            w = go > 0 ? Math.sin(t * 14 + c) : 0;
          put(h, x, World.y(x, Z) + 0.02 + (own ? 0.05 + Math.abs(w) * 0.02 : 0) + nod + (own ? hump((t - 6.2 - i * 0.05) / 0.4) * 0.12 : 0), Z - 0.1, own && go ? -0.9 : 0, own ? -0.12 : 0, w * 0.06);
        });
        P.C.forEach((g, i) => {
          const u = clamp((t - 4.2) / 0.45, 0, 1), // out
            v = clamp((t - 4.9 - i * 0.06) / 0.75, 0, 1), // along
            n = clamp((t - 5.75) / 0.45, 0, 1), // and in, backwards
            go = Math.max(0, off - i * 0.35) * 0.62,
            x = lerp(X[i + 1], X[i], ease(v)) - go,
            out = 0.2 + (ease(u) * 0.42 - ease(n) * 0.38);
          put(g, x, World.y(x, Z) + 0.02 + Math.abs(Math.sin(v * Math.PI * 4)) * 0.06 + (go ? Math.abs(Math.sin(t * 14 + i)) * 0.02 : 0), Z + out * (1.2 - i * 0.12) - (go ? 0.04 : 0), go ? -0.9 : 0, 0, Math.sin(v * Math.PI * 6) * 0.15);
          if (go) (g.position.x = x - 0.16), (g.position.z = Z + 0.06);
        });
        for (const i of [0, 1, 2]) once(P, 'c' + i, 2 + i * 0.7, () => Sound.play('count', i));
        once(P, 'out', 4.2, () => Sound.play('count', 3));
        for (const i of [0, 1, 2, 3, 4]) once(P, 'in' + i, 5.9 + i * 0.06, () => (Sound.play('tink', i), puffs(3, 'puff', X[i], World.y(X[i], Z) + 0.1, Z, '#ecd2a0', 0.5, 0.12)));
        once(P, 'joy', 6.7, () => G.emote({ x: X[0], y: World.y(X[0], Z) + 0.4, z: Z, look: 'crab', R: { tall: 0 } }, 'heart', 1.8));
      },
    },
  ];

  /* ---------- running one ---------- */
  function clear() {
    if (!now) return;
    World.scene.remove(root);
    root.traverse((m) => m.geometry?.dispose());
    root = now = null;
  }
  function line(i) {
    const e = el(),
      L = now.s.say,
      d = e.querySelector('div');
    e.querySelector('p').textContent = L[i];
    d.className = '';
    void d.offsetWidth;
    d.className = 'in';
    e.querySelector('i').innerHTML = L.map((_, j) => `<b class="${j <= i ? 'on' : ''}"></b>`).join('');
  }
  // show: with words, and you stand still; else it just happens while you walk by. then: when you are free again
  function start(id, show, then) {
    clear();
    const s = ALL.find((q) => q.id === id);
    root = new THREE.Group();
    World.scene.add(root);
    now = { s, show, then, lead: show ? LEAD : 0, beat: 0, P: { ...s.make(), t: 0, did: {} } };
    s.tick(now.P, 0);
    if (!show) return;
    const y = G.you(),
      e = el();
    y.ry = Math.atan2(s.mid[0] - y.x, s.mid[2] - y.z);
    e.hidden = false;
    e.className = 'now';
    e.onclick = () => {
      // a tap goes on to the next line; the animals only hurry a little
      if (!now?.show || now.P.t < 0.8) return;
      now.hurry = now.beat ? TALK : BEAT;
    };
    document.getElementById('catch').hidden = true;
    line(0);
    Sound.play('bell');
  }
  function free() {
    const { then } = now;
    now.show = false;
    el().hidden = true;
    then?.();
  }
  function tick(dt) {
    if (!now) return;
    const { s, P } = now;
    if (now.hurry > P.t) dt = Math.max(dt, Math.min(0.12, now.hurry - P.t));
    const edge = now.beat ? TALK : BEAT;
    P.t = now.show && now.hurry !== edge ? Math.min(edge - 0.0001, P.t + dt) : P.t + dt;
    s.tick(P, Math.max(0, P.t - now.lead));
    if (now.show && !now.beat && P.t >= BEAT) {
      now.beat = 1;
      line(1);
      gesture(G.you(), { ducks: 'wave', geese: 'wave', dolphins: 'cheer', turtles: 'wave', seeds: 'gaze' }[s.id] || 'gasp', 2);
    }
    if (now.show && P.t >= TALK) free();
    if (!now.show && P.t > s.secs + now.lead) clear();
  }
  // from which side to look: straight, unless your own head, a tree or a house is in the way
  function side() {
    const { mid: m, off: o, sky } = now.s,
      y = G.you(),
      my = m[1] + (sky ? 0 : World.y(m[0], m[2]));
    let best = 0,
      most = -1;
    for (const q of now.s.turn || [0, 0.3, -0.3, 0.6, -0.6, 0.9, -0.9]) {
      const [c, s] = [Math.cos(q), Math.sin(q)],
        dx = o[0] * c + o[2] * s,
        dz = o[2] * c - o[0] * s,
        px = y.x - m[0],
        py = y.y + 0.9 - my,
        pz = y.z - m[2],
        L = dx * dx + o[1] * o[1] + dz * dz,
        u = clamp((px * dx + py * o[1] + pz * dz) / L, 0, 1),
        clear = Math.min(1.15, Math.hypot(px - dx * u, py - o[1] * u, pz - dz * u)) - Math.abs(q) * 0.1 - (!sky && G.blocked(m[0] + dx, my + o[1], m[2] + dz) ? 0.5 : 0);
      if (clear > most) (most = clear), (best = q);
    }
    return best;
  }
  function view(a) {
    const { mid: m, off: o, sky } = now.s,
      far = a < 0.8 ? 1.55 : a < 1.1 ? 1.12 : 1,
      u = calm ? 0.5 : clamp(now.P.t / TALK, 0, 1),
      q = (now.side ??= side()) + (u - 0.5) * 0.1,
      [c, s] = [Math.cos(q), Math.sin(q)],
      y = m[1] + (sky ? 0 : World.y(m[0], m[2]));
    const t=Math.max(0,now.P.t-now.lead);
    if(now.s.id==='geese'){
      const x=-26.6+Math.min(13,t*1.55);
      return [[x-2,11.2,-31+Math.max(13,9/a)],[x,8.7,-31],[x,0,-31]];
    }
    if(now.s.id==='ducks'){
      const x=-9.3-Math.max(0,t-1.1)*.98;
      return [[x-1.2,y+5.7*far,12+4*far],[x,y-.2,12],[x,0,12]];
    }
    return [[m[0] + (o[0] * c + o[2] * s) * far, y + o[1] * far, m[2] + (o[2] * c - o[0] * s) * far - u * 0.35], [m[0], y - (a < 0.8 ? 0.45 : 0.2) * far, m[2]], [m[0], 0, m[2]]];
  }
  // which one is waiting where you are now. o: { lv, season, night, snow, seen: {id: day}, x, z }
  function here(o) {
    return ALL.find((s) => o.lv >= s.lv && s.se.includes(o.season) && (s.hour === 'night' ? o.night > 0.55 : o.night < 0.3) && (!s.snow || o.snow) && Math.hypot(o.x - s.at[0], o.z - s.at[1]) < s.r) || null;
  }
  return {
    ALL, start, tick, view, here, clear,
    // After the dialogue the pod can still be swimming over a fishing spot.
    dolphinAt(px, py) {
      if (!now || now.show || now.s.id !== 'dolphins') return false;
      return now.P.L.some(g => {
        if (!g.visible || g.position.y < -.28) return false;
        const {x,y,z} = g.position, [u,v,visible] = World.project(x,y,z);
        return visible && Math.hypot(px-u, py-v) < 32;
      });
    },
    init: (g) => (G = g),
    get on() { return !!now?.show; }, // you are watching
    get busy() { return !!now; },
    get t() { return now ? now.P.t : 0; },
  };
})();
