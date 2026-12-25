// Cheese toastie and honey crumpets: how they look, and what the toaster does for them alone (Kitchen.OWN).
// Every piece knows its place on the plate (HALVES, CRUMPETS), so that what flies out of the toaster lands exactly where the food lies.
{
  const { group, shape, ball, wave, rod } = Cooking.bits,
    { plate, dab, leaf } = BITS,
    G = 'gloss',
    O = [0, 0, 0],
    FLAT = [Math.PI / 2, 0, 0],
    QUARTER = Math.PI / 4,
    sin = Math.sin,
    cos = Math.cos,
    PLATE = [0.2, 0.012, 0.17], // where the toaster's plate waits (PLATE in kitchen.js), and how small it is there
    SMALL = 0.6,
    DOWN = 0.36, // when the lever has gone down and nobody sees that pale becomes golden
    many = (n, draw) => group(...Array.from({ length: n }, (_, i) => shape((k) => draw(k, i)))),
    // seconds since your tap
    since = (o) => (o.u < 1 ? o.u * 0.95 : 0.95 + o.since),
    onPlate = (v, [x, y, z]) => v.set(PLATE[0] + x * SMALL, PLATE[1] + y * SMALL, PLATE[2] + z * SMALL),
    turnOf = (r) => new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)),
    board = () => shape((k) => {
      k.lo('#c98f66', [0.02, 0.022, 0.24], 0.72, 0.04, 0.3, 0.02);
      k.lo('#dba67a', [0.02, 0.041, 0.24], 0.67, 0.01, 0.255, 0.005);
    }),
    // first there is a board to work on, then the plate
    table = (b, o) => {
      const away = o.turned || o.burnt ? 1 : smooth(0.36, 0.42, o.k);
      b.visible = away < 1;
      b.position.y = -0.1 * away;
      b.scale.setScalar(1 - 0.3 * away);
      o.f.visible = away > 0;
      o.f.scale.setScalar(SMALL * Math.max(0.01, away));
    },
    // these two take their time before the lever goes down
    wait = (p, { k, t, turned }) => {
      if (turned) return;
      const down = smooth(DOWN - 0.03, DOWN, k),
        eager = smooth(0.4, 0.44, k);
      p.bread.visible = false;
      p.lever.position.y = 0.26 - down * 0.15 + sin(t * 45) * 0.008 * eager;
      p.glow.visible = down > 0.1;
    },
    // a hop from a to b, high in the middle
    arc = (v, a, b, q, high) => v.lerpVectors(a, b, q).setY(lerp(a.y, b.y, q) + wave(q) * high),
    settle = (m, s, t) => {
      const w = t > 0 && t < 0.4 ? sin(t * 24) * 0.14 * (1 - t / 0.4) : 0;
      m.scale.set(s * (1 + w), s * (1 - w), s * (1 + w));
    };

  /* ---------- the toastie: half of it, its cut side along x at y = 0, its corner up at +y, its slices one behind the other along z ---------- */
  const SIDE = 0.4,
    CORNER = SIDE * Math.SQRT1_2,
    SLICE = 0.055, // how far each slice is from the cheese in the middle
    TOP = SLICE + 0.034,
    edge = (g, low) => {
      // g: how much smaller than the whole
      const c = CORNER - g,
        r = 0.034;
      return [[-c + 0.014, low], [-c + r, r], [-r * 0.9, c - r * 0.9], [0, c - r * 0.5], [r * 0.9, c - r * 0.9], [c - r, r], [c - 0.014, low]];
    },
    // one slice of bread, cut in half
    slice = (k, z, [crust, crumb, mark]) => {
      k.shape(crust, edge(0.012, 0), 0.036, [0, 0, z], O, 'lit', 0.012);
      k.shape(crumb, edge(0.046, -0.006), 0.048, [0, 0, z], O, 'lit', 0.01);
      if (!mark) return;
      // where the wires of the toaster have kissed it
      for (const c of [-0.09, 0, 0.09]) {
        const a = -c + 0.045,
          b = 0.145;
        if (b - a > 0.05) for (const s of [-1, 1]) k.lo(mark, [(c - (a + b) / 2) * Math.SQRT1_2, (c + (a + b) / 2) * Math.SQRT1_2, z + s * 0.0335], b - a, 0.02, 0.006, 0.003, [0, 0, QUARTER * 3], 'lit', 0);
      }
    },
    cheese = (k, c) => {
      const E = edge(-0.004, -0.018);
      k.shape(c, E.map(([x, y], i) => [x * (1 + (i % 2) * 0.03), y + (i % 3) * 0.004]), 0.032, O, O, G, 0.016);
    },
    half = (k, C) => {
      slice(k, -SLICE, C);
      slice(k, SLICE, C);
      cheese(k, C[3]);
    },
    PALE = ['#e6bd80', '#fff0cf', null, '#ffd862'],
    GOLD = ['#b8702c', '#f3bd68', '#c27a30', '#ffc22e'],
    COAL = ['#3a2f34', '#54474a', '#2c2429', '#7a5a3c'],
    // place on the plate and how each is turned: one lies flat, the other leans on it
    HALVES = [
      [[-0.01, 0.045 + TOP, 0.17], [-Math.PI / 2, 0, 0.1]],
      [[0.025, 0.318, 0.07], [-Math.PI / 2 + 0.09, 0, -0.5]],
    ],
    halves = (k, C) => HALVES.forEach(([p, r]) => {
      k.push(p[0], p[1], p[2], r[1], 1, r[0], r[2]);
      half(k, C);
      k.pop();
    });

  /* ---------- threads of melted cheese between the two halves; skin(d, gap, t) once a frame ---------- */
  const threads = () => {
    const AT = [-0.17, -0.09, 0.005, 0.08, 0.175],
      FAT = [0.017, 0.024, 0.02, 0.027, 0.018],
      M = 13,
      N = 6,
      g = new THREE.BufferGeometry(),
      pos = new Float32Array(AT.length * M * N * 3),
      nor = new Float32Array(pos.length),
      hue = new Float32Array(pos.length),
      C = col('#ffc22e'),
      I = [];
    for (let s = 0; s < AT.length; s++)
      for (let j = 0; j < M; j++)
        for (let i = 0; i < N; i++) {
          const q = (s * M + j) * N,
            a = (i / N) * TAU;
          nor.set([0, cos(a), sin(a)], (q + i) * 3);
          hue.set([C.r, C.g, C.b], (q + i) * 3);
          if (j < M - 1) I.push(q + i, q + ((i + 1) % N), q + i + N, q + ((i + 1) % N), q + ((i + 1) % N) + N, q + i + N);
        }
    g.setIndex(I);
    for (const [k, v] of [['position', pos], ['normal', nor], ['color', hue]]) g.setAttribute(k, new THREE.BufferAttribute(v, 3));
    const m = new THREE.Mesh(g, MAT[G]);
    m.frustumCulled = false; // its size changes all the time
    // they run from -d to d along x, hang through, and tear in the middle when gap goes from 0 to 1
    m.userData.skin = (d, gap, t) => {
      for (let s = 0; s < AT.length; s++)
        for (let j = 0; j < M; j++) {
          const w = j / (M - 1),
            e = 1 - Math.abs(w * 2 - 1), // 0 at both ends, 1 in the middle
            x = (w < 0.5 ? -1 : 1) * d * (1 - e * (1 - gap)),
            sag = (e * (2 - e)) * d * (0.32 + 0.1 * (s % 3)) + gap * e * 0.09,
            r = FAT[s] * (1 - 0.72 * Math.min(1, d * 4) * smooth(0, 0.7, e)) * (e > 0.8 ? 1 - smooth(0, 0.05, gap) : 1),
            y = AT[s] * SMALL - sag + sin(t * 13 + s * 2) * 0.006 * e;
          for (let i = 0; i < N; i++) {
            const q = ((s * M + j) * N + i) * 3;
            pos[q] = x;
            pos[q + 1] = y + nor[q + 1] * r;
            pos[q + 2] = nor[q + 2] * r;
          }
        }
      g.attributes.position.needsUpdate = true;
    };
    return m;
  };

  /* ---------- the crumpet: round and thick, full of holes ---------- */
  const R = 0.2,
    HIGH = 0.115,
    HOLES = Array.from({ length: 34 }, (_, i) => {
      const q = Math.sqrt((i + 0.6) / 34) * R * 0.84,
        a = i * 2.4;
      return [cos(a) * q, sin(a) * q, 0.0105 + ((i * 7) % 5) * 0.0022];
    }),
    // it lies on y = 0
    crumpet = (k, [side, waist, top, rim]) => {
      k.lathe(side, [[0, 0], [R * 0.9, 0], [R * 0.98, 0.014], [R, 0.034], [R * 0.985, 0.05]], O, 1, 'lit');
      k.lathe(waist, [[R * 0.985, 0.036], [R * 1.012, 0.06], [R * 0.985, 0.088]], O, 1, 'lit');
      k.lathe(rim, [[R * 0.985, 0.078], [R * 0.99, 0.096], [R * 0.95, HIGH - 0.003], [R * 0.88, HIGH + 0.003], [R * 0.82, HIGH]], O, 1, 'lit');
      k.lathe(top, [[R * 0.86, HIGH + 0.001], [R * 0.5, HIGH + 0.004], [0, HIGH + 0.005]], O, 1, 'lit');
    },
    holes = (k, c, from = 0, step = 1) => {
      for (let i = from; i < HOLES.length; i += step) {
        const [x, z, r] = HOLES[i];
        k.add(GEO.cyl(1, 8), c, [x, HIGH + 0.0035, z], [r, 0.005, r * 0.92], O, 'lit', 0);
      }
    },
    DOUGH = ['#f3d9a6', '#fdeecb', '#fff1cd', '#f7dfae'],
    TOAST = ['#cf8a3c', '#f8dca0', '#f0b863', '#d08a3a'],
    BLACK = ['#3a2f34', '#5c4d4c', '#54474a', '#3f3338'],
    HONEY = '#f7a315',
    SHINE = '#ffd05a',
    // how far down the side honey runs, all the way round: [angle, length]
    honey = (k, runs, wide) => {
      k.c(HONEY, [0, HIGH + 0.009, 0], R * wide, 0.014, 0.94, O, G, 0);
      for (const [a, l] of runs) {
        const x = cos(a),
          z = sin(a);
        k.e(HONEY, [x * R * 0.8, HIGH + 0.006, z * R * 0.8], [0.055, 0.012, 0.04], [0, -a, 0], G, 0);
        k.e(HONEY, [x * R * 0.965, HIGH - 0.008, z * R * 0.965], [0.024, 0.022, 0.03], [0, -a, 0], G, 0);
        k.cap(HONEY, [x * R * 1.015, HIGH - 0.01 - l / 2, z * R * 1.015], 0.019, l, O, G);
        k.e(HONEY, [x * R * 1.025, HIGH - 0.012 - l, z * R * 1.025], [0.025, 0.029, 0.025], O, G, 0);
      }
      // it has filled the holes; you still see where they are
      for (let i = 0; i < 16; i++) k.add(GEO.cyl(1, 8), '#c9700a', [HOLES[i][0], HIGH + 0.0155, HOLES[i][1]], [HOLES[i][2] * 0.85, 0.003, HOLES[i][2] * 0.78], O, G, 0);
    },
    // place on the plate and how each is turned: one lies flat, the other leans on it and shows its face
    CRUMPETS = [
      [[-0.11, 0.045, -0.085], [0, 0, 0]],
      [[0.075, 0.212, 0.08], [0.92, 0, 0]],
    ],
    sweet = (k, i) => {
      if (!i) return honey(k, [[2.5, 0.05], [3.2, 0.03], [1.95, 0.035], [5.4, 0.04]], 0.78);
      // on the one that leans it runs down over the holes in three streams
      const Y = HIGH + 0.009;
      k.add(GEO.sph(14, 6), HONEY, [0, Y, -0.09], [0.13, 0.011, 0.075], O, G, 0);
      for (const [x, z, r] of [[-0.08, 0.03, 0.021], [0.005, 0.135, 0.026], [0.085, -0.005, 0.019]]) {
        const l = z + 0.09;
        k.add(GEO.cap(1, 2), HONEY, [x, Y - 0.001, z - l / 2], [r, l / 4 + 0.006, 0.011], [Math.PI / 2, 0, 0], G, 0);
        k.e(HONEY, [x, Y + 0.002, z], [r * 1.35, 0.016, r * 1.6], O, G, 0);
      }
      dab(k, 0.0, Y + 0.012, 0.06, 0.006, 0.03);
      // butter, going soft
      k.e('#ffe98a', [0, Y + 0.008, -0.075], [0.075, 0.008, 0.06], O, G, 0);
      k.x('#fff0a0', [0, Y + 0.03, -0.085], 0.095, 0.05, 0.095, 0.022, [0.04, 0.5, 0.05], G);
    },
    // a turned wooden dipper, its knob in the origin, its handle up along y; full of honey
    dipper = (k) => {
      k.cap('#b5714a', [0, 0.2, 0], 0.014, 0.26, O, G);
      k.e('#c98f66', [0, 0.345, 0], [0.022, 0.024, 0.022], O, G, 0);
      for (let i = 0; i < 5; i++) k.c(i % 2 ? HONEY : '#c98f66', [0, -0.045 + i * 0.022, 0], [0.034, 0.045, 0.053, 0.045, 0.034][i], 0.019, 1, O, G, 0);
      k.e(HONEY, [0, -0.052, 0], [0.034, 0.024, 0.034], O, G, 0);
      k.c('#c98f66', [0, 0.062, 0], 0.022, 0.03, 0.7, O, G, 0);
    },
    DIP = [[-0.21, 0.23, -0.03], [0, 0, -0.96]]; // in the end it lies on one crumpet and leans on the other

  Object.assign(FOOD3, {
    toastie(k, b) {
      // cut in two, one half leaning on the other, cheese running out between
      plate(b, '#fffaf0', '#7fae62', 0.4);
      halves(k, GOLD);
      // cheese runs down over the cut sides
      const run = (x, y, z, l, r) => (k.cap('#ffc22e', [x, y - l / 2, z], r, l, O, G), k.s('#ffc22e', [x, y - l, z + 0.002], [r * 1.3, r * 1.45, r * 1.2], O, G, 0), k.e('#ffc22e', [x, y, z - 0.004], [r * 2.2, r * 1.1, r * 1.1], O, G, 0));
      run(-0.125, 0.318, 0.07, 0.035, 0.017);
      run(-0.03, 0.315, 0.122, 0.13, 0.024);
      run(0.07, 0.315, 0.176, 0.05, 0.018);
      run(-0.15, 0.13, 0.2, 0.03, 0.018);
      run(0.055, 0.13, 0.186, 0.07, 0.022);
      k.add(GEO.sph(10, 6), '#ffc22e', [0.055, 0.053, 0.225], [0.062, 0.012, 0.036], O, G, 0);
      dab(k, -0.037, 0.25, 0.147, 0.006, 0.026);
      // two little tomatoes and a leaf
      for (const [x, z, r] of [[-0.285, 0.12, 0.052], [-0.235, 0.215, 0.046]]) {
        k.add(GEO.sph(12, 8), '#ea4536', [x, 0.05 + r, z], r, O, G);
        for (let i = 0; i < 4; i++) k.add(GEO.sph(6, 4), '#5fb457', [x + cos(i * 1.57) * r * 0.42, 0.05 + r * 1.93, z + sin(i * 1.57) * r * 0.42], [r * 0.5, r * 0.12, r * 0.2], [0, -i * 1.57, 0], G, 0);
        dab(k, x - r * 0.4, 0.05 + r * 1.55, z + r * 0.65, 0.011, 0.009);
      }
      leaf(k, 0.27, 0.075, 0.18, -0.6, 1.15);
      leaf(k, 0.27, 0.08, 0.17, 0.7, 0.95, '#74c466');
    },
    crumpet(k, b) {
      // two of them, dripping with honey, on a plate with six corners like the cells of a comb
      const comb = (c, L) => Houses.parts.loft(b, c, L.map(([y, r]) => Array.from({ length: 6 }, (_, i) => [sin(-i * 1.0472) * r, y, cos(-i * 1.0472) * r])), G, 0);
      comb('#5f93d0', [[0, 0.24], [0.02, 0.27], [0.08, 0.42], [0.1, 0.425], [0.1, 0.395], [0.07, 0.37]]);
      comb('#f2f8ff', [[0.092, 0.392], [0.046, 0.3], [0.046, 0.01]]);
      CRUMPETS.forEach(([p, r], i) => {
        k.push(p[0], p[1], p[2], r[1], 1, r[0], r[2]);
        crumpet(k, TOAST);
        holes(k, '#a8642a');
        sweet(k, i);
        k.pop();
      });
      k.add(GEO.sph(12, 6), HONEY, [-0.14, 0.05, 0.13], [0.1, 0.012, 0.055], O, G, 0);
      dab(k, -0.17, 0.061, 0.145, 0.026, 0.004);
      const [p, r] = DIP;
      k.push(p[0], p[1], p[2], r[1], 1, r[0], r[2]);
      dipper(k);
      k.pop();
    },
  });

  /* ---------- how they are made ---------- */
  const V = () => new THREE.Vector3(),
    a = V(), c = V(), e1 = new THREE.Euler(0, 0, 0, 'YXZ'), q1 = new THREE.Quaternion(),
    LIE = HALVES.map(([, r]) => turnOf(r)),
    REST = CRUMPETS.map(([, r]) => turnOf(r)),
    LAID = turnOf(DIP[1]),
    slot = (v, p, y) => v.set(0, p.top + y, p.Z);

  Object.assign(Kitchen.OWN, {
    // bread, cheese, bread, and off it jumps into the toaster; at your tap it flies up, comes apart, and the cheese gets longer and longer
    toastie: {
      make: () => ({
        board: board(),
        // lying down: y is up. A slice, two sheets of cheese, a slice
        layers: many(4, (k, i) => {
          k.push(0, 0, 0, 0, 1, -Math.PI / 2);
          for (const s of [0, 1]) {
            k.push(0, 0, 0, 0, 1, 0, QUARTER + s * Math.PI);
            if (i % 3 === 0) slice(k, 0, PALE);
            else if (s) k.lo(i === 1 ? '#ffd862' : '#ffcf4c', O, 0.37, 0.37, 0.02, 0.009, [0, 0, QUARTER], G, 0);
            k.pop();
          }
          k.pop();
        }),
        pair: many(2, (k) => half(k, GOLD)),
        strings: threads(),
        bubbles: many(6, (k, i) => ball(k, i % 2 ? '#ffc22e' : '#ffe07a', O, 0.022)),
        drops: many(8, (k, i) => ball(k, i % 2 ? '#ffc22e' : '#ffe07a', O, [0.014, 0.018, 0.014])),
        coal: shape((k) => (k.push(...PLATE, 0, SMALL), halves(k, COAL), k.pop())),
      }),
      move({ board, layers, pair, strings, bubbles, drops, coal }, p, o) {
        const { k, t, turned, burnt, food, bad } = o,
          s = since(o),
          TEAR = 0.9,
          END = 1.38;
        table(board, o);
        wait(p, o);
        bad.scale.setScalar(0.001); // it stays a toastie, a black one
        coal.visible = burnt;
        food.visible = turned && s >= END;
        food.position.set(0, 0, 0);
        food.rotation.set(0, 0, 0);
        settle(food, 1, s - END);
        layers.visible = !turned && !burnt && k < DOWN;
        pair.visible = !burnt && !food.visible && (turned || k >= DOWN);
        strings.visible = turned && !burnt && s > 0.36 && s < TEAR + 0.14;
        bubbles.visible = !turned && !burnt && k > DOWN;
        drops.visible = turned && !burnt && s > TEAR && s < TEAR + 0.5;
        const eager = smooth(0.4, 0.44, k);
        if (layers.visible) {
          const shut = smooth(0.175, 0.2, k),
            go = clamp((k - 0.225) / 0.095, 0, 1),
            on = smooth(0, 1, go),
            clap = k > 0.2 && k < 0.24 ? sin(((k - 0.2) / 0.04) * TAU) * 0.22 * (1 - (k - 0.2) / 0.04) : 0;
          layers.position.copy(arc(a.set(0, 0, 0), a.set(0.02, 0.113, 0.24), slot(c, p, 0.06 - 0.1 * smooth(DOWN - 0.03, DOWN, k)), on, 0.38));
          layers.rotation.x = on * (Math.PI / 2 + TAU);
          layers.scale.set(SMALL * (1 + clap * 0.5), SMALL * (1 - clap), SMALL * (1 + clap * 0.5));
          layers.children.forEach((m, i) => {
            // each comes from the side and flops onto the one before
            const q = i ? clamp((k - [0, 0.025, 0.07, 0.125][i]) / 0.055, 0, 1) : 1,
              home = [-SLICE, -0.012, 0.012, SLICE][i],
              away = 1 - smooth(0, 1, q);
            m.visible = q > 0;
            m.position.set(away * (i % 2 ? 0.6 : -0.6), home + (i === 3 ? (1 - shut) * 0.035 : 0) + wave(q) * 0.42 + away * 0.15, 0);
            m.rotation.set(0, i === 2 ? 0.45 * (1 - go) : 0, away * (i % 2 ? -1.6 : 1.6));
            const flop = i % 3 && q >= 1 ? sin((k - 0.08 - i * 0.045) * 90) * 0.35 * Math.max(0, 1 - (k - 0.08 - i * 0.045) / 0.05) * (k > 0.08 + i * 0.045 ? 1 : 0) : 0;
            m.scale.set(1 - flop * 0.12, 1 + flop, 1 - flop * 0.12);
          });
        }
        if (bubbles.visible)
          bubbles.children.forEach((m, i) => {
            // cheese that cannot wait
            const q = (t * (0.9 + (i % 3) * 0.2) + i * 0.29) % 1;
            m.position.set((((i * 5) % 6) - 2.5) * 0.042, p.top + 0.055 + q * 0.05 * (0.5 + eager), p.Z + (i % 2 ? 0.012 : -0.012));
            m.scale.setScalar((0.3 + eager * 0.9) * (q < 0.85 ? smooth(0, 0.6, q) : 1.5 - q));
          });
        if (!pair.visible) return;
        const [A, B] = pair.children;
        if (!turned) {
          for (const m of pair.children) {
            slot(m.position, p, -0.03 + Math.abs(sin(t * 16)) * 0.035 * eager);
            m.position.x += sin(t * 45) * 0.006 * eager;
            m.rotation.set(0, 0, QUARTER + (m === B ? Math.PI : 0));
            m.scale.setScalar(SMALL);
          }
          return;
        }
        const up = smooth(0, 0.36, s),
          apart = smooth(0.36, 0.72, s) * 0.26 + smooth(0.72, TEAR, s) * 0.045 + (s < TEAR ? sin(s * 40) * 0.006 * smooth(0.6, 0.72, s) : 0),
          mid = arc(a, slot(a, p, 0), c.set(0.05, 0.6, 0.08), up, 0.16);
        const X = mid.x, Y = mid.y, Z = mid.z;
        pair.children.forEach((m, i) => {
          const fall = clamp((s - TEAR - 0.1 - i * 0.1) / 0.26, 0, 1),
            side = i ? 1 : -1;
          // up it goes, spinning, until the cut stands upright and the two can part
          e1.set(0, up * TAU, lerp(QUARTER, QUARTER * 2, up) + (i ? Math.PI : 0) + side * 0.22 * smooth(0.36, TEAR, s) * (1 - fall));
          m.quaternion.setFromEuler(e1);
          c.set(X + side * apart, Y, Z);
          if (fall > 0) {
            onPlate(a, HALVES[i][0]);
            m.position.lerpVectors(c, a, smooth(0, 1, fall)).setY(lerp(Y, a.y, fall * fall) + wave(fall) * 0.06);
            m.quaternion.slerp(LIE[i], smooth(0, 0.9, fall));
          } else m.position.copy(c);
          m.scale.setScalar(SMALL);
        });
        if (strings.visible) {
          strings.position.set(X, Y, Z);
          strings.userData.skin(Math.max(0.004, apart), smooth(TEAR - 0.02, TEAR + 0.15, s), t);
        }
        if (drops.visible)
          drops.children.forEach((m, i) => {
            const q = clamp((s - TEAR) / 0.45, 0, 1),
              w = i * 0.785;
            m.position.set(X + cos(w) * 0.2 * q, Y - 0.08 + sin(w) * 0.12 * q - q * q * 0.35, Z + 0.06 + sin(i * 2.4) * 0.08 * q);
            m.scale.setScalar(1.3 * (1 - q) + 0.01);
          });
      },
    },

    // bubbles rise and leave their holes, the crumpets roll into the toaster; at your tap they fly like coins, and then a bee brings the honey
    crumpet: {
      make: () => ({
        board: board(),
        raw: group(...[0, 1].map(() => group(shape((k) => crumpet(k, DOUGH)), ...[0, 1, 2, 3].map((n) => shape((k) => holes(k, '#d9ae6c', n, 4)))))),
        done: many(2, (k) => (crumpet(k, TOAST), holes(k, '#a8642a'))),
        gold: many(2, (k, i) => {
          // drawn from the middle of its top, so that it can spread
          k.push(0, -HIGH, 0);
          sweet(k, i);
          k.pop();
        }),
        bubbles: many(16, (k) => (ball(k, '#fff8e2', O, 1), k.e('#ffffff', [-0.35, 0.6, 0.55], [0.22, 0.14, 0.1], O, 'glow', 0))),
        bee: group(
          shape((k) => {
            k.s('#ffc93a', O, [0.075, 0.058, 0.058], O, G);
            for (const x of [-0.034, 0.008]) k.add(GEO.sph(12, 8), '#5a3f36', [x, 0, 0], [0.013, x < 0 ? 0.054 : 0.0605, x < 0 ? 0.054 : 0.0605], O, G, 0);
            k.s('#ffe08a', [0.068, 0.006, 0], [0.043, 0.043, 0.043], O, G);
            for (const z of [-1, 1]) {
              k.e('#3a2f3e', [0.099, 0.014, z * 0.021], [0.008, 0.011, 0.009], O, G, 0);
              k.e('#ff9a9a', [0.094, -0.006, z * 0.032], [0.007, 0.007, 0.009], O, G, 0);
              rod(k, '#5a3f36', [[0.075, 0.042, z * 0.012], [0.095, 0.075, z * 0.026]], 0.004, 4);
              k.e('#5a3f36', [0.097, 0.078, z * 0.027], 0.009, O, G, 0);
            }
          }),
          ...[-1, 1].map((z) => shape((k) => k.e('#eaf7ff', [-0.016, 0.03, z * 0.05], [0.036, 0.006, 0.056], [z * -0.35, z * 0.3, 0], G, 0))),
        ),
        stick: shape(dipper),
        pot: shape((k) => {
          k.lathe('#f0b03c', [[0, 0], [0.07, 0], [0.105, 0.04], [0.105, 0.1], [0.08, 0.135], [0.09, 0.15], [0.072, 0.15], [0.07, 0.12], [0, 0.12]], O, 1, G);
          k.c(HONEY, [0, 0.13, 0], 0.074, 0.016, 1, O, G, 0);
          k.t('#fff3dc', [0, 0.133, 0], 0.09, 0.1, TAU, FLAT, G);
          k.s('#fff3dc', [0, 0.07, 0.102], [0.045, 0.032, 0.008], O, G, 0);
          k.e(HONEY, [0, 0.07, 0.11], [0.018, 0.018, 0.004], O, G, 0);
        }),
        thread: shape((k) => k.c(HONEY, [0, -0.5, 0], 0.0085, 1, 1, O, G, 0)),
        coal: shape((k) => {
          k.push(...PLATE, 0, SMALL);
          for (const [q, r] of CRUMPETS) k.push(q[0], q[1], q[2], r[1], 1, r[0], r[2]), crumpet(k, BLACK), holes(k, '#2a2228'), k.pop();
          k.pop();
        }),
      }),
      move({ board, raw, done, gold, bubbles, bee, stick, pot, thread, coal }, p, o) {
        const { k, t, turned, burnt, food, bad } = o,
          s = since(o),
          POUR = 1.02, // the thread of honey runs
          STOP = 1.86,
          END = 2.15,
          HOME = [-0.36, 0.3]; // the honey pot
        table(board, o);
        wait(p, o);
        bad.scale.setScalar(0.001); // they stay crumpets, black ones
        coal.visible = burnt;
        food.visible = turned && s >= END;
        food.position.set(0, 0, 0);
        food.rotation.set(0, 0, 0);
        food.scale.setScalar(1);
        raw.visible = !turned && !burnt && k < DOWN;
        bubbles.visible = raw.visible && k < 0.24;
        done.visible = !burnt && !food.visible && (turned || k >= DOWN);
        gold.visible = turned && !burnt && s > POUR && s < END;
        thread.visible = turned && !burnt && s > POUR - 0.06 && s < STOP;
        const gone = turned ? smooth(END + 0.25, END + 0.6, s) : 0;
        pot.visible = !burnt && gone < 1;
        pot.position.set(HOME[0], 0, HOME[1]);
        pot.scale.setScalar(Math.max(0.01, smooth(0, 0.03, k) * (1 - gone)));
        if (raw.visible)
          raw.children.forEach((g, i) => {
            // up on its edge, a turn to gather speed, and in
            const stand = smooth(0.2 + i * 0.02, 0.235 + i * 0.02, k),
              go = clamp((k - 0.235 - i * 0.025) / 0.075, 0, 1),
              on = smooth(0, 1, go),
              x = i ? 0.19 : -0.13;
            slot(c, p, 0.06 - 0.1 * smooth(DOWN - 0.03, DOWN, k)).z += (i ? -0.055 : 0.055) - HIGH * 0.5 * SMALL;
            arc(g.position, a.set(x, lerp(0.047, 0.047 + R * SMALL, stand), 0.24 - HIGH * 0.5 * SMALL * stand), c, on, 0.36);
            g.position.y += wave(stand) * 0.05;
            g.rotation.set((Math.PI / 2) * stand, 0, 0);
            g.rotation.order = 'ZXY';
            g.rotation.z = -on * TAU * (i ? -1 : 1);
            const puff = 0.72 + 0.28 * smooth(0.02, 0.2, k) + (go > 0 ? 0 : sin(t * 11 + i) * 0.02);
            g.scale.set(SMALL, SMALL * puff, SMALL);
            for (let n = 1; n < 5; n++) g.children[n].visible = k > 0.035 + n * 0.035 + i * 0.012;
          });
        if (bubbles.visible)
          bubbles.children.forEach((m, j) => {
            // one is born, swells and bursts where a hole will be
            const i = j % 2,
              n = 1 + ((j >> 1) % 4),
              q = clamp((k - (0.035 + n * 0.035 + i * 0.012) + 0.036) / 0.038, 0, 1),
              h = HOLES[(n - 1) + 4 * (j >> 3 ? 5 : 2)];
            m.visible = q > 0 && q < 1;
            m.position.set((i ? 0.19 : -0.13) + h[0] * SMALL, 0.047 + HIGH * SMALL * 0.9 + q * 0.012, 0.24 + h[1] * SMALL);
            m.scale.setScalar(0.006 + 0.02 * q * q);
          });
        const eager = turned ? 0 : smooth(0.4, 0.44, k);
        if (done.visible)
          done.children.forEach((m, i) => {
            m.scale.setScalar(SMALL);
            slot(a, p, -0.03 + Math.abs(sin(t * 16 + i * 1.6)) * 0.04 * eager).z += (i ? -0.055 : 0.055) - HIGH * 0.5 * SMALL;
            if (!turned) return m.rotation.set(Math.PI / 2, 0, 0), m.position.copy(a);
            // like two coins, head over heels
            const q = clamp((s - i * 0.13) / 0.62, 0, 1),
              on = 1 - (1 - q) ** 1.5;
            onPlate(c, CRUMPETS[i][0]);
            arc(m.position, a, c, on, 0);
            m.position.y += wave(q) * 0.62;
            e1.set(Math.PI / 2 - q * (TAU * 1.5 + Math.PI / 2), 0, 0);
            m.quaternion.setFromEuler(e1).slerp(REST[i], smooth(0.75, 1, q));
            settle(m, SMALL, s - 0.62 - i * 0.13);
          });
        // honey fills the holes, spreads and runs down
        if (gold.visible)
          gold.children.forEach((m, i) => {
            const q = smooth(POUR + 0.02 + i * 0.36, POUR + 0.5 + i * 0.4, s);
            m.visible = q > 0;
            m.quaternion.copy(REST[i]);
            onPlate(m.position, CRUMPETS[i][0]).add(a.set(0, HIGH * SMALL, 0).applyQuaternion(REST[i]));
            m.scale.set(SMALL * (0.25 + 0.75 * q), SMALL * (0.2 + 0.8 * q), SMALL * (0.25 + 0.75 * q));
          });

        /* the bee: it wakes when it smells toast, waits by the pot, fetches the dipper and paints with it */
        const wake = turned ? 1 : smooth(0.26, 0.34, k),
          back = turned ? smooth(END - 0.1, END + 0.45, s) : 0;
        bee.visible = !burnt && wake > 0 && gone < 1;
        stick.visible = !burnt && (!turned || s < END);
        // over the pot, in small eights; faster when it is time
        const w = t * (3 + eager * 3),
          hx = HOME[0] + sin(w) * 0.07,
          hy = 0.44 + sin(w * 2) * 0.03 + (1 - wake) * 0.2,
          hz = HOME[1] + 0.02 + cos(w) * 0.03;
        const fetch = turned ? smooth(0.3, 0.62, s) : 0,
          bring = turned ? smooth(0.62, POUR, s) : 0,
          paint = clamp((s - POUR) / (STOP - POUR), 0, 1),
          over = smooth(0.38, 0.55, paint), // from one crumpet to the next
          ring = paint * TAU * 3,
          // where the honey falls
          tx = PLATE[0] + lerp(-0.13, 0.075, over) * SMALL + cos(ring) * lerp(0.045, 0.03, over),
          tz = PLATE[2] + lerp(-0.085, 0.13, over) * SMALL + sin(ring) * lerp(0.035, 0.012, over),
          ty = PLATE[1] + lerp(0.165, 0.335, over) * SMALL,
          sx = lerp(HOME[0], tx, bring),
          sy = lerp(0.17, ty + 0.23, bring) + wave(bring) * 0.16,
          sz = lerp(HOME[1], tz, bring),
          let0 = smooth(STOP, END, s); // it lets go, and the dipper lies down on the plate
        stick.position.set(sx, sy, sz);
        stick.rotation.set(0, 0, -0.22 * (1 - bring));
        stick.scale.setScalar(SMALL);
        if (let0 > 0) {
          onPlate(a, DIP[0]);
          stick.position.lerp(a, let0);
          stick.quaternion.slerp(LAID, let0);
        }
        // it holds the end of the handle
        const X = lerp(hx, sx, fetch),
          Y = lerp(hy, sy + 0.24, fetch),
          Z = lerp(hz, sz, fetch),
          free = smooth(STOP, STOP + 0.2, s);
        bee.position.set(lerp(X, HOME[0], back) + sin(back * TAU) * 0.12, lerp(Y, 0.42, back) + free * 0.06 + wave(back) * 0.12, lerp(Z, HOME[1], back));
        const left = turned ? (back > 0.05 ? 1 : 0) : cos(w) < 0 ? 1 : 0;
        bee.rotation.set(0, lerp(-0.55, -Math.PI + 0.55, left), sin(t * 7) * 0.12);
        bee.scale.setScalar(Math.max(0.01, 0.95 * wake * (1 - gone)));
        const flap = 0.55 * sin(t * 61);
        bee.children[1].rotation.x = flap;
        bee.children[2].rotation.x = -flap;
        if (thread.visible) {
          const len = (stick.position.y - 0.035 - ty) * smooth(POUR - 0.06, POUR + 0.04, s);
          thread.position.set(sx, stick.position.y - 0.03 - (paint > 0.94 ? len * smooth(0.94, 1, paint) : 0), sz);
          thread.scale.set(1 + sin(t * 31) * 0.12, Math.max(0.01, len * (1 - smooth(0.94, 1, paint))), 1);
        }
      },
    },
  });
}
