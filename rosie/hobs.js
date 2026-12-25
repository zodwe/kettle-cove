// How the other dishes are made: every one in its own way, as you would really make it. Same rules as WAYS in cooking.js, which this adds to.
// make() gives the tools; move(tools, o) is the whole story: k 0..1 raw to done, u how far the big move in the middle has come, f the finished dish.
{
  const { WAYS, HOW, bits } = Cooking,
    { group, shape, ball, board, wave, rod, low } = bits,
    G = 'gloss',
    O = [0, 0, 0],
    FLAT = [Math.PI / 2, 0, 0],
    STEEL = '#c9d6dc',
    IRON = '#46506a',
    WOOD = '#b5714a',
    PALE = '#dfae78',
    sin = Math.sin,
    cos = Math.cos,
    big = (u) => (u < 1 ? wave(u) : 0), // 0, up to 1 and back while the big move lasts
    spots = (n, c, s, y = 0) => shape((k) => { for (let i = 0; i < n; i++) ball(k, Array.isArray(c) ? c[i % c.length] : c, [cos(i * 2.4) * 0.07 * Math.sqrt(i), y, sin(i * 2.4) * 0.07 * Math.sqrt(i)], s); }),
    many = (n, draw) => group(...Array.from({ length: n }, (_, i) => shape((k) => draw(k, i)))),
    pan = (c = IRON) =>
      shape((k) => {
        k.lathe(c, [[0, 0], [0.27, 0], [0.33, 0.1], [0.315, 0.1], [0.26, 0.03], [0, 0.025]], O, 1, G);
        k.cap(WOOD, [0.02, 0.09, 0.46], 0.04, 0.24, [Math.PI / 2 - 0.12, 0, 0]);
      }),
    tall = (c, h = 0.3) =>
      shape((k) => {
        k.lathe(c, [[0, 0], [0.28, 0], [0.32, 0.05], [0.33, h], [0.3, h], [0.29, 0.07], [0, 0.05]], O, 1, G);
        for (const s of [-1, 1]) rod(k, IRON, [[s * 0.32, h * 0.7, -0.07], [s * 0.41, h * 0.75, 0], [s * 0.32, h * 0.7, 0.07]], 0.022, 5);
      }),
    // the tools step back and shrink, the finished dish comes to the front
    serve = (parts, f, k, size = 0.78) => {
      const d = smooth(0.94, 1.06, k),
        s = 1 - 0.36 * d;
      for (const m of parts) {
        m.position.set(m.position.x * s - 0.14 * d, m.position.y * s, m.position.z * s - 0.24 * d);
        m.scale.multiplyScalar(s);
      }
      f.visible = d > 0.02;
      f.position.set(0.12, 0, 0.12);
      f.rotation.set(0, 0, 0);
      f.scale.setScalar(size * d);
      return d;
    },
    way = (id, name, colours, w) => ((HOW[id] = [name, colours, colours[0]]), (WAYS[name] = w)),
    fresh = (parts) => { for (const m of parts) m.position.set(0, 0, 0), m.rotation.set(0, 0, 0), m.scale.setScalar(1); };

  /* ---------- hot ---------- */
  way('popcorn', 'popper', ['#f6b93f', '#ffd24d', '#f6b93f'], {
    make: () => ({
      pot: tall('#e8505f', 0.24),
      lid: shape((k) => (k.lathe('#f0707c', [[0.33, 0], [0.33, 0.03], [0.2, 0.1], [0, 0.12]], O, 1, G), ball(k, '#5b3a30', [0, 0.15, 0], 0.045))),
      heap: spots(18, ['#fff8dc', '#ffeeb0'], 0.062),
      pops: many(9, (k) => (ball(k, '#fff8dc', O, 0.05), ball(k, '#ffeeb0', [0.035, 0.02, 0], 0.04), ball(k, '#fffdf4', [-0.02, 0.03, 0.02], 0.042))),
    }),
    move({ pot, lid, heap, pops }, { k, u, t, f }) {
      // it rattles, the lid hops, and corn flies about; in the middle it gets a proper shake
      fresh([pot, lid, heap]);
      const b = big(u),
        go = smooth(0.2, 0.45, k) * (1 - smooth(0.88, 0.98, k));
      pot.position.x = sin(t * 26) * 0.01 * go + sin(u * 25) * 0.16 * b;
      pot.position.y = b * 0.12;
      lid.position.set(pot.position.x, 0.24 + pot.position.y + Math.abs(sin(t * 11)) * 0.08 * go + b * 0.22, 0);
      lid.rotation.z = sin(t * 11) * 0.18 * go;
      heap.position.set(pot.position.x, 0.06 + 0.17 * smooth(0.25, 0.95, k) + pot.position.y, 0);
      heap.scale.setScalar(0.4 + 0.6 * smooth(0.25, 0.9, k));
      pops.children.forEach((m, i) => {
        const q = (t * (0.9 + (i % 3) * 0.14) + i * 0.37) % 1,
          a = i * 2.4;
        m.visible = go > 0.05 && q < 0.75;
        m.position.set(cos(a) * (0.14 + q * 0.42), 0.26 + 4 * q * (0.78 - q) * (0.55 + (i % 3) * 0.12), sin(a) * (0.14 + q * 0.42));
        m.rotation.set(q * 9, i, 0);
        m.scale.setScalar(go);
      });
      serve([pot, lid, heap], f, k);
    },
  });
  way('waffle', 'iron', ['#fff0c4', '#f9d593', '#ffe9b0'], {
    make: () => ({
      low: shape((k) => {
        k.lathe(IRON, [[0, 0], [0.33, 0], [0.35, 0.04], [0.33, 0.08], [0, 0.07]], O, 1, G);
        for (let i = -2; i < 3; i++) for (const [w, d] of [[0.03, 0.5 - Math.abs(i) * 0.06], [0.5 - Math.abs(i) * 0.06, 0.03]]) k.x('#5d6884', [w < 0.1 ? i * 0.1 : 0, 0.08, w < 0.1 ? 0 : i * 0.1], w, 0.025, d, 0.008, O, G);
        k.cap(WOOD, [0, 0.05, 0.47], 0.035, 0.2, FLAT);
      }),
      top: shape((k) => {
        // hinged at the back: its own origin is the hinge
        k.lathe('#55607c', [[0, 0.1], [0.3, 0.09], [0.35, 0.05], [0.33, 0], [0, 0.0]], [0, 0, 0.34], 1, G);
        ball(k, '#ffcf4a', [0, 0.1, 0.34], [0.06, 0.03, 0.06]);
        k.cap(WOOD, [0, 0.04, 0.81], 0.035, 0.2, FLAT);
      }),
      batter: shape((k) => (low(k, '#ffe9b0', O, 0.24, 0.04, 1, 18), low(k, '#fff3cf', [0.03, 0.02, 0.02], 0.13, 0.03, 1, 14))),
    }),
    move({ low: a, top, batter }, { k, u, t, turned, f }) {
      // batter in, lid down, steam at the edges; in the middle the whole iron turns over; at the end it opens
      const shut = smooth(0.12, 0.24, k) * (1 - smooth(0.86, 0.98, k)),
        b = big(u),
        d = smooth(0.94, 1.06, k);
      fresh([a, top, batter]);
      batter.visible = k < 0.3;
      batter.position.y = 0.09;
      batter.scale.set(0.3 + 0.7 * smooth(0, 0.14, k), 1, 0.3 + 0.7 * smooth(0, 0.14, k));
      top.position.set(0, 0.1 + Math.abs(sin(t * 9)) * 0.012 * shut, -0.34);
      top.rotation.x = -1.25 * (1 - shut);
      const r = u < 1 ? TAU * smooth(0, 1, u) : 0;
      for (const m of [a, top]) {
        // round the long axis, through the middle of the closed iron
        const y = m.position.y - 0.09;
        m.position.x = -sin(r) * y;
        m.position.y = 0.09 + cos(r) * y + b * 0.42;
        m.rotation.z = r;
      }
      if (!turned || d < 0.02) {
        f.visible = k > 0.86;
        f.position.set(0, 0.04, 0);
        f.scale.setScalar(0.72);
      } else serve([a, top], f, k);
    },
  });
  way('smores', 'fire', ['#c98f5a', '#fff6ea', '#6b3f28'], {
    make: () => ({
      logs: shape((k) => {
        for (let i = 0; i < 4; i++) k.cap('#8a5a3c', [cos(i * 1.57) * 0.12, 0.05, sin(i * 1.57) * 0.12], 0.045, 0.22, [0, -i * 1.57, 1.25]);
        for (let i = 0; i < 9; i++) ball(k, i % 2 ? '#9aa0a0' : '#b4b8b4', [cos(i * 0.698) * 0.31, 0.03, sin(i * 0.698) * 0.31], [0.07, 0.05, 0.06]);
      }),
      flame: shape((k) => {
        for (const [x, z, h, c] of [[0, 0, 0.4, '#ff9d3e'], [0.11, 0.05, 0.28, '#ffb84a'], [-0.1, 0.07, 0.3, '#ffb84a'], [0, 0.12, 0.24, '#ffe58f']]) k.k(c, [x, 0.05 + h / 2, z], 0.1, h, O, 'glow');
      }),
      stick: shape((k) => rod(k, '#a9714f', [[0, 0, 0], [0.62, 0.16, 0.12]], 0.016, 5)),
      white: shape((k) => k.lo('#fffaf0', O, 0.17, 0.14, 0.14, 0.06)),
      gold: shape((k) => (k.lo('#eebf78', O, 0.185, 0.15, 0.15, 0.065), k.lo('#c98a44', [0, 0.05, 0], 0.12, 0.07, 0.11, 0.03))),
    }),
    move({ logs, flame, stick, white, gold }, { k, u, t, turned, f }) {
      // a marshmallow turns over the fire until it is golden; the big move is it catching light for a moment
      const b = big(u),
        r = t * 2.2 + (u < 1 ? u * 9 : 0);
      fresh([logs, flame, stick, white, gold]);
      flame.scale.set(1 + sin(t * 9) * 0.08, 0.85 + sin(t * 13) * 0.13 + b * 0.7, 1 + cos(t * 11) * 0.08);
      const y = 0.4 + sin(t * 2) * 0.02 + b * 0.12;
      for (const m of [stick, white, gold]) m.position.set(0, y, 0.02), (m.rotation.x = r);
      stick.rotation.x = 0;
      const soft = smooth(0.6, 1, k);
      gold.scale.set(1 + soft * 0.12, 1 - soft * 0.12, 1.05);
      white.visible = !turned;
      gold.visible = turned;
      serve([logs, flame, stick, white, gold], f, k, 0.72);
    },
  });
  way('noodles', 'boil', ['#ffe9a0', '#ffdc7a', '#7cc25c'], {
    make: () => ({
      pot: tall('#4f9a94'),
      soup: shape((k) => (low(k, '#e8b25a', O, 0.3, 0.03, 1, 20), k.t('#f4cf80', [0.02, 0.018, 0], 0.16, 0.018, 5, FLAT))),
      nest: shape((k) => { for (let i = 0; i < 5; i++) k.t(i % 2 ? '#ffe9a0' : '#ffdc7a', [((i % 3) - 1) * 0.03, 0.01 * i, 0], 0.07 + i * 0.032, 0.05, 5.4, [Math.PI / 2, 0, i * 1.3], G); }),
      drape: shape((k) => { for (let i = 0; i < 6; i++) k.cap(i % 2 ? '#ffe9a0' : '#ffdc7a', [-0.06 + (i % 3) * 0.06, -0.17, i < 3 ? -0.02 : 0.03], 0.016, 0.34, [0, 0, ((i % 3) - 1) * 0.06], G); }),
      sticks: shape((k) => { for (const s of [-1, 1]) k.cap('#8a4a3c', [0.24, 0.12, s * 0.025], 0.014, 0.62, [0, s * 0.05, -1.12], G); }),
    }),
    move({ pot, soup, nest, drape, sticks }, { k, u, t, f }) {
      // chopsticks lift the noodles, up and down; in the middle one long, proud pull
      const b = big(u),
        lift = 0.5 - 0.5 * cos(t * 2.6),
        y = 0.27 + lift * 0.16 + b * 0.34;
      fresh([pot, soup, nest, drape, sticks]);
      soup.position.y = 0.2 + sin(t * 7) * 0.006;
      soup.rotation.y = t * 0.4;
      nest.position.y = 0.215;
      nest.rotation.y = sin(t * 1.3) * 0.5;
      nest.scale.setScalar(smooth(0.02, 0.2, k) * 0.9 + 0.01);
      drape.position.set(0.02, y + 0.06, 0);
      drape.scale.set(1, 0.35 + lift * 0.45 + b * 0.9, 1);
      drape.visible = k > 0.14;
      sticks.position.set(0.0, y + 0.02, 0);
      serve([pot, soup, nest, drape, sticks], f, k);
    },
  });
  way('omelette', 'fold', ['#fff8e4', '#ffd24d', '#ffffff'], {
    make: () => ({
      pan: pan('#3f4760'),
      half: shape((k) => k.add(new THREE.CylinderGeometry(0.25, 0.25, 0.03, 18, 1, false, 0, Math.PI), '#ffcf45', O, 1, O, G, 0)),
      over: shape((k) => k.add(new THREE.CylinderGeometry(0.25, 0.25, 0.03, 18, 1, false, 0, Math.PI), '#ffd960', O, 1, O, G, 0)),
      rice: shape((k) => { for (let i = 0; i < 15; i++) ball(k, i % 4 ? '#fffaf0' : '#ff9d6a', [0.05 + (i % 3) * 0.045, 0.035 + (i % 2) * 0.03, -0.12 + ((i / 3) | 0) * 0.06], [0.036, 0.028, 0.034]); }),
      sauce: shape((k) => (k.cap('#e2473a', [0, 0.12, 0], 0.065, 0.13, O, G), k.k('#fff3da', [0, -0.02, 0], 0.035, 0.09, [Math.PI, 0, 0], G))),
    }),
    move({ pan: p, half, over, rice, sauce }, { k, u, t, turned, f }) {
      // a round of egg, rice on one side; in the middle the other side folds over it; then a wiggle of red sauce
      const fold = turned ? smooth(0, 0.85, u) : 0,
        s = 0.35 + 0.65 * smooth(0, 0.25, k);
      fresh([p, half, over, rice, sauce]);
      p.position.x = sin(t * 5) * 0.02 * (1 - fold);
      for (const m of [half, over]) m.position.set(p.position.x, 0.05, 0), m.scale.set(s, 1, s);
      over.rotation.set(0, Math.PI, 0);
      over.rotation.z = -Math.PI * fold;
      over.position.y = 0.05 + 0.11 * fold;
      rice.position.set(p.position.x, 0.05, 0);
      rice.scale.setScalar(Math.max(0.01, smooth(0.25, 0.4, k)));
      const go = turned && k > 0.7 && k < 0.98;
      sauce.visible = go;
      sauce.position.set(0.12 + sin(t * 9) * 0.06, 0.34, sin(t * 3.1) * 0.13);
      sauce.rotation.z = 0.3;
      serve([p, half, over, rice, sauce], f, k);
    },
  });
  way('croissant', 'rollpin', ['#fff0c8', '#ffe9b0', '#fff6e0'], {
    make: () => ({
      board: board(),
      dough: shape((k) => k.shape('#ffe6ae', [[-0.24, -0.16], [0.24, -0.16], [0, 0.26]], 0.03, O, FLAT, 'lit', 0.015)),
      pin: shape((k) => (k.cap('#d9a066', O, 0.055, 0.34, [0, 0, Math.PI / 2], G), k.cap('#a8704a', O, 0.028, 0.56, [0, 0, Math.PI / 2], G))),
      roll: shape((k) => { for (let i = -3; i < 4; i++) k.s(i % 2 ? '#ffe2a0' : '#fff0c8', [i * 0.055, 0, Math.abs(i) * 0.018], [0.04, 0.085 - Math.abs(i) * 0.014, 0.085 - Math.abs(i) * 0.014], O, G); }),
    }),
    move({ board: bd, dough, pin, roll }, { k, u, t, turned, f }) {
      // the pin goes to and fro; in the middle the dough rolls itself up; then it puffs and turns gold
      const q = smooth(0, 0.45, k),
        r = turned ? smooth(0, 0.9, u) : 0,
        bake = turned ? smooth(0.6, 0.92, k) : 0;
      fresh([dough, pin, roll]);
      dough.position.y = 0.03;
      dough.scale.set(0.7 + 0.35 * q, 1.5 - 0.6 * q, (0.7 + 0.35 * q) * (1 - r));
      dough.visible = r < 0.97;
      pin.position.set(0, 0.105, sin(t * 4.2) * 0.16);
      pin.rotation.x = (sin(t * 4.2) * 0.16) / 0.055;
      pin.visible = !turned;
      roll.visible = turned && bake < 0.4;
      roll.position.set(0, 0.09 + big(u) * 0.2, 0.2 - r * 0.2);
      roll.rotation.x = -TAU * 2 * r;
      roll.scale.setScalar(0.6 + 0.4 * r);
      f.visible = turned && bake >= 0.4;
      f.position.set(0, 0, 0);
      f.rotation.set(0, 0, 0);
      f.scale.set(0.8, 0.8 * (0.55 + 0.45 * bake + Math.max(0, sin(t * 8)) * 0.03 * (1 - bake)), 0.8);
      bd.visible = true;
    },
  });
  way('skewers', 'grill', ['#ffb79c', '#7cc25c', '#ffd24d'], {
    make: () => ({
      fire: shape((k) => {
        k.x('#5d6884', [0, 0.08, 0], 0.8, 0.16, 0.5, 0.05, O, G);
        k.x('#3a3f52', [0, 0.155, 0], 0.72, 0.03, 0.42, 0.02);
        for (let i = 0; i < 16; i++) ball(k, i % 3 ? '#4a4452' : '#ff8a3c', [-0.3 + (i % 8) * 0.086, 0.165, i < 8 ? -0.09 : 0.1], [0.05, 0.03, 0.05]);
      }),
      glow: shape((k) => { for (let i = 0; i < 6; i++) k.s('#ffb24a', [-0.26 + i * 0.105, 0.17, sin(i * 3) * 0.1], [0.045, 0.026, 0.045], O, 'glow', 0); }),
      grate: shape((k) => { for (let i = 0; i < 8; i++) k.cap(STEEL, [-0.32 + i * 0.092, 0.22, 0], 0.011, 0.44, FLAT, G); }),
      brush: shape((k) => (k.cap(WOOD, [0, 0.24, 0], 0.02, 0.26, O), k.x('#fff3da', [0, 0.06, 0], 0.08, 0.1, 0.04, 0.02))),
    }),
    move({ fire, glow, grate, brush }, { k, u, t, turned, f }) {
      // they lie over the coals; in the middle they turn; a brush adds the shine
      const b = big(u),
        d = smooth(0.94, 1.06, k);
      fresh([fire, glow, grate, brush]);
      glow.scale.set(1, 1 + sin(t * 6) * 0.35, 1);
      brush.visible = turned && k > 0.62 && k < 0.96;
      brush.position.set(sin(t * 4) * 0.25, 0.3, 0.02);
      brush.rotation.z = 0.4 + cos(t * 4) * 0.2;
      for (const o of f.children) if (o !== f.userData.food) o.visible = d > 0.02;
      if (d < 0.02) {
        f.visible = true;
        f.position.set(0, 0.14 + b * 0.4, 0);
        f.rotation.set(u < 1 ? TAU * smooth(0, 1, u) : 0, 0, 0);
        f.scale.setScalar(0.8);
      } else serve([fire, glow, grate, brush], f, k);
    },
  });
  way('corn', 'griddle', ['#fff3a8', '#ffd23e', '#8fcf6a'], {
    make: () => {
      const cob = (C, toast) => shape((k) => BITS.cob(k, C, 12, toast));
      const silk = shape((k) => { for (let i = 0; i < 7; i++) k.tube(i % 2 ? '#c98a4a' : '#e0b068', [[0.28, 0, 0], [0.36, cos(i * 0.9) * 0.03, sin(i * 0.9) * 0.03], [0.42 + (i % 3) * 0.02, cos(i * 0.9) * 0.08, sin(i * 0.9) * 0.08]], 0.007, G); }),
        pale = group(cob(['#ecd88a', '#fff0a8', '#fff6c4', '#ffe98e'], 0), silk),
        gold = cob(['#f2a92a', '#ffd23e', '#ffdc5c', '#ffc632'], 0.08),
        husk = many(6, (k, i) => {
          k.e(i % 2 ? '#8fcf6a' : '#7cc058', [0.28, 0.076, 0], [0.33, 0.024, 0.115], O, G, 0.1);
          k.e('#b4e08c', [0.25, 0.096, 0], [0.24, 0.007, 0.012], O, G, 0);
        }),
        tail = shape((k) => k.cap('#a9c978', [-0.36, 0, 0], 0.036, 0.1, [0, 0, Math.PI / 2], G));
      const ear = group(pale, gold, husk, tail);
      ear.userData = { pale, gold, husk };
      return {
        iron: shape((k) => {
          k.lo(IRON, [0, 0.035, 0], 0.86, 0.07, 0.56, 0.035, O, G);
          k.x('#38415a', [0, 0.066, 0], 0.76, 0.012, 0.46, 0.005, O, G);
          for (let i = 0; i < 9; i++) k.cap('#5d6884', [-0.32 + i * 0.08, 0.072, 0], 0.012, 0.4, FLAT, G);
          k.cap(WOOD, [0, 0.05, 0.42], 0.036, 0.2, FLAT);
        }),
        ear,
        butter: shape((k) => (k.x('#fff3a4', [0, 0.03, 0], 0.13, 0.06, 0.11, 0.02, O, G, 0), k.s('#ffe470', O, [0.1, 0.014, 0.08], O, G, 0))),
        drops: many(6, (k) => ball(k, '#ffe470', O, [0.018, 0.026, 0.018])),
        hot: spots(9, ['#ffe89a', '#fff6cf'], 0.018),
      };
    },
    move({ iron, ear, butter, drops, hot }, { k, u, t, turned, burnt, f }) {
      // the cob rolls to and fro in its green coat; in the middle it leaps and throws the coat open; then butter rides on it until it has melted
      const { pale, gold, husk } = ear.userData,
        b = big(u),
        open = turned ? smooth(0.25, 0.8, u) : 0,
        fall = turned ? smooth(0.56, 0.64, k) : 0,
        melt = smooth(0.62, 0.95, k),
        z = sin(t * 2.4) * 0.09 * (1 - open * 0.75);
      fresh([iron, ear, butter, drops, hot]);
      iron.position.x = sin(t * 27) * 0.003;
      ear.position.set(0.03, 0.2 + b * 0.62, z);
      ear.rotation.set(z / 0.13 + (u < 1 ? TAU * 2 * smooth(0, 1, u) : 0), 0, b * 0.35);
      ear.scale.setScalar(0.92);
      gold.visible = turned && u > 0.45;
      pale.visible = !gold.visible;
      husk.children.forEach((m, i) => {
        const a = (i * TAU) / 6;
        m.position.set(-0.27, cos(a) * 0.045, sin(a) * 0.045);
        m.rotation.set(a, 0, open * (2.35 + sin(open * Math.PI) * 0.5) + (turned ? 0 : 0.03 + Math.max(0, sin(t * 5 + i * 2)) * 0.05 * smooth(0.15, 0.4, k)));
        m.scale.setScalar(1 - open * 0.42);
      });
      const on = turned && k > 0.56 && !burnt;
      butter.visible = on;
      butter.position.set(0.04 + sin(t * 1.9) * 0.15 * fall, 0.325 + 0.45 * (1 - fall * fall), z);
      butter.rotation.set(sin(t * 5) * 0.07, 0.4, cos(t * 1.9) * -0.16);
      butter.scale.set(1 + melt * 0.25, 1 - melt * 0.72, 1 + melt * 0.25);
      drops.children.forEach((m, i) => {
        const q = (t * 1.3 + i * 0.37) % 1,
          s = i % 2 ? 1 : -1;
        m.visible = on && fall >= 1 && k < 0.98;
        m.position.set(butter.position.x + ((i % 3) - 1) * 0.05, 0.3 - q * q * 0.21, z + s * (0.07 + Math.min(1, q * 2) * 0.075));
      });
      hot.visible = !b && k > 0.08 && k < 0.98;
      hot.position.set(0, 0.078, z * 0.5);
      hot.rotation.y = t;
      hot.scale.set(1.5, 1 + sin(t * 21) * 0.6, 1.1);
      const d = serve([iron, ear, butter, drops, hot], f, k, 0.82);
      ear.scale.multiplyScalar(Math.max(0.01, 1 - d * 1.6));
      ear.visible = d < 0.6;
      if (d > 0.3) butter.visible = false;
    },
  });
  way('cocoa', 'froth', ['#8a5a3c', '#6b4228', '#fff3dc'], {
    make: () => ({
      can: shape((k) => {
        k.lathe('#f0f0ea', [[0, 0], [0.2, 0], [0.23, 0.05], [0.23, 0.26], [0.25, 0.28], [0.21, 0.27], [0.2, 0.06], [0, 0.04]], O, 1, G);
        k.cap(WOOD, [0, 0.2, 0.38], 0.032, 0.22, [Math.PI / 2 - 0.1, 0, 0]);
        k.t('#d98a55', [0, 0.27, 0], 0.235, 0.022, TAU, FLAT, G);
      }),
      milk: shape((k) => { low(k, '#8a5638', O, 0.2, 0.03, 1, 18); for (let i = 0; i < 9; i++) ball(k, '#c99a78', [cos(i * 2.4) * 0.05 * Math.sqrt(i), 0.02, sin(i * 2.4) * 0.05 * Math.sqrt(i)], [0.04, 0.02, 0.04]); }),
      whisk: shape((k) => { k.cap(WOOD, [0, 0.46, 0], 0.024, 0.2, O); for (let i = 0; i < 6; i++) rod(k, STEEL, [[0, 0.36, 0], [cos(i * 1.047) * 0.075, 0.16, sin(i * 1.047) * 0.075], [0, 0.03, 0]], 0.008, 4); }),
      stream: shape((k) => k.cap('#8a5638', O, 0.022, 0.3, O, G)),
    }),
    move({ can, milk, whisk, stream }, { k, u, t, turned, f }) {
      // the whisk spins between two hands; then the pan pours into the mug
      const tip = u < 1 ? Math.sin(Math.min(1, u * 1.15) * Math.PI) : 0,
        side = turned ? smooth(0, 0.35, u) : 0;
      fresh([can, milk, whisk, stream]);
      whisk.visible = !turned;
      whisk.rotation.set(sin(t * 3) * 0.1, sin(t * 9) * 5, cos(t * 2.3) * 0.1);
      whisk.position.y = 0.04;
      milk.position.y = 0.09 + 0.12 * Math.min(1, k * 1.6);
      milk.rotation.y = t * 2.5;
      milk.visible = !turned;
      can.position.set(-0.24 * side, tip * 0.5, -0.18 * side);
      can.rotation.z = -tip * 1.15;
      can.scale.setScalar(1 - 0.2 * side);
      stream.visible = u > 0.25 && u < 0.85;
      stream.position.set(0.1, 0.42, 0);
      f.visible = turned;
      f.position.set(0.12, 0, 0.08);
      f.rotation.set(0, 0, 0);
      f.scale.setScalar(0.62 + 0.18 * Math.min(1, k));
    },
  });
  way('taco', 'comal', ['#eda43e', '#ffe2a0', '#ff9d3e'], {
    make: () => {
      // a flat round of dough in two halves, hinged in the middle
      const side = (s) =>
        shape((k) => {
          k.add(new THREE.CylinderGeometry(0.25, 0.25, 0.022, 20, 1, false, 0, Math.PI), '#ffd884', O, 1, [0, (-s * Math.PI) / 2, 0], 'lit', 0);
          for (const [x, z, w] of [[-0.12, 0.1, 0.024], [0.05, 0.16, 0.03], [0.14, 0.07, 0.02], [-0.03, 0.07, 0.018]]) for (const y of [-0.0125, 0.0125]) k.e('#e0923a', [x, y, s * z], [w, 0.002, w * 0.8], O, 'lit', 0);
        });
      const front = side(1),
        back = side(-1),
        puff = shape((k) => {
          k.add(new THREE.SphereGeometry(1, 18, 7, 0, TAU, 0, Math.PI / 2), '#ffe2a0', O, [0.235, 0.12, 0.235], O, 'lit', 0.1);
          for (const [a, q] of [[0.4, 0.4], [1.8, 0.7], [2.9, 0.45], [4.1, 0.75], [5.2, 0.55]]) k.e('#e8a850', [cos(a) * q * 0.235, Math.sqrt(1 - q * q) * 0.12, sin(a) * q * 0.235], [0.03, 0.007, 0.026], [sin(a) * q, 0, -cos(a) * q], 'lit', 0);
        }),
        fill = many(11, (k, i) => {
          if (i < 3) k.s('#eda43e', O, [0.085, 0.036, 0.042], O, G, 0.1), [-1, 0, 1].forEach((n) => k.e('#f8c264', [n * 0.04, 0.03, 0.01], [0.02, 0.011, 0.018], O, G, 0));
          else if (i < 6) for (let n = 0; n < 3; n++) k.t(n % 2 ? '#c07ad8' : '#9a5cc0', [(n - 1) * 0.05, 0, 0], 0.036, 0.24, 4, [0.3, n, n * 1.3], G);
          else if (i < 9) for (const n of [-1, 1]) k.x(['#ff7f6a', '#ff9d3e', '#ffc53e'][i % 3], [n * 0.032, 0, 0], 0.05, 0.046, 0.046, 0.014, [i, n, 0.4], G);
          else for (const n of [-1, 0, 1]) k.e(n ? '#7cc25c' : '#98d672', [n * 0.055, 0, 0], [0.04, 0.014, 0.03], [0.3, n, 0.3 * n], G);
        }),
        taco = group(front, back, puff, fill);
      taco.userData = { front, back, puff, fill };
      return {
        clay: shape((k) => {
          k.lathe('#c96f4a', [[0, 0], [0.34, 0], [0.43, 0.05], [0.43, 0.075], [0.4, 0.075], [0.35, 0.04], [0, 0.035]], O, 1, G);
          k.t('#e08a62', [0, 0.072, 0], 0.415, 0.035, TAU, FLAT, G);
          for (const s of [-1, 1]) k.t('#a8553a', [s * 0.45, 0.055, 0], 0.075, 0.24, TAU, FLAT, G);
        }),
        taco,
        lime: shape((k) => (k.add(new THREE.SphereGeometry(0.085, 14, 6, 0, TAU, 0, 1.57), '#7cc25c', O, 1, O, G, 0), low(k, '#e4f5b0', O, 0.078, 0.014, 1, 14))),
        drops: many(5, (k) => ball(k, '#e4f5a0', O, [0.014, 0.022, 0.014])),
        hot: spots(8, ['#fff0c0', '#ffdf90'], 0.016),
      };
    },
    move({ clay, taco, lime, drops, hot }, { k, u, t, turned, burnt, f }) {
      // the round of dough blows up like a cushion beside the frying fish; in the middle it somersaults and lands as a taco; then everybody jumps in, and a lime is squeezed over them
      const { front, back, puff, fill } = taco.userData,
        b = big(u),
        fold = turned ? smooth(0.3, 0.9, u) * 1.31 + (u < 1 ? 0 : sin(t * 7) * 0.015) : 0,
        air = turned ? 0 : smooth(0.12, 0.42, k) * (1 + sin(t * 6) * 0.1);
      fresh([clay, taco, lime, drops, hot]);
      clay.position.x = sin(t * 25) * 0.003;
      const x = -0.1 * (1 - smooth(0, 1, turned ? u : 0));
      taco.position.set(x, 0.056 + b * 0.75, 0);
      front.rotation.x = -fold;
      back.rotation.x = fold;
      front.position.z = 0.012 * fold;
      back.position.z = -0.012 * fold;
      const roll = u < 1 ? -TAU * smooth(0, 0.9, u) : 0;
      for (const m of [front, back]) m.rotation.x += roll;
      puff.visible = air > 0.02;
      puff.scale.set(1, Math.max(0.02, air), 1);
      puff.position.y = 0.008;
      fill.children.forEach((m, i) => {
        // where it lies on the clay (the fish) or comes flying from, and its place in the taco
        const s = i % 2 ? 1 : -1,
          q = turned ? smooth(0.54 + i * 0.024, 0.62 + i * 0.024, k) : 0,
          a = i > 8 ? (i === 9 ? 1.95 : 1.2) : i > 5 ? 0.75 + (i - 6) * 0.82 : 0.62 + (i % 3) * 0.95, // how far round the open edge
          r = i < 3 ? 0.245 : i < 6 ? 0.265 : i < 9 ? 0.285 : 0.3,
          px = cos(a) * r,
          py = sin(a) * r,
          fish = i < 3;
        m.visible = fish ? true : q > 0 && !burnt;
        const ax = fish ? 0.27 - taco.position.x : s * 0.55,
          ay = fish ? 0.03 - b * 0.75 + (turned ? 0 : Math.abs(sin(t * 7 + i * 2)) * 0.012) : 0.35,
          az = fish ? (i - 1) * 0.12 : -0.1;
        m.position.set(lerp(ax, px, q), lerp(ay, py, q) + 4 * q * (1 - q) * 0.32, lerp(az, i > 2 && i < 6 ? -0.03 : i > 8 ? 0.045 : 0.012, q));
        m.rotation.set(0, fish ? (1 - q) * 0.3 * (i - 1) : 0, q * (TAU * s + a - Math.PI / 2));
      });
      const go = turned && k > 0.84 && k < 0.98 && !burnt,
        press = 0.5 + 0.5 * sin(t * 9);
      lime.visible = go;
      lime.position.set(sin(t * 2.4) * 0.08, 0.62, 0.03);
      lime.scale.set(1 - press * 0.22, 1, 1 + press * 0.1);
      lime.rotation.z = sin(t * 9) * 0.12;
      drops.children.forEach((m, i) => {
        const q = (t * 1.9 + i * 0.2) % 1;
        m.visible = go;
        m.position.set(lime.position.x + cos(i * 2.4) * 0.03, 0.6 - q * q * 0.25, 0.03 + sin(i * 2.4) * 0.03);
      });
      hot.visible = k > 0.06 && k < 0.6;
      hot.position.set(turned ? 0.27 : 0.12, 0.045, 0);
      hot.rotation.y = -t;
      hot.scale.set(1.2, 1 + sin(t * 19) * 0.6, 1.4);
      const d = serve([clay, taco, lime, drops, hot], f, k, 0.82);
      taco.scale.multiplyScalar(Math.max(0.01, 1 - d * 1.6));
      taco.visible = d < 0.6;
    },
  });
  way('shell', 'shelltin', ['#f5d9a0', '#fff3dc', '#e8c07a'], {
    make: () => ({
      tin: shape((k) => {
        k.lo('#8fa0ac', [0, 0, 0], 0.76, 0.05, 0.48, 0.03);
        for (const s of [-1, 1]) {
          k.e('#6f818e', [s * 0.18, 0.018, 0], [0.15, 0.025, 0.18], O, G, 0);
          for (let i = -2; i < 3; i++) k.cap('#a9bac4', [s * 0.18 + i * 0.045, 0.036, 0.02], 0.01, 0.22, [Math.PI / 2, 0, i * 0.24], G);
        }
      }),
      batter: many(2, (k, i) => (k.e('#ffe9b8', [i ? 0.18 : -0.18, 0, 0], [0.14, 0.07, 0.165], O, G), k.e('#fff6da', [i ? 0.2 : -0.16, 0.055, 0], [0.05, 0.02, 0.06], O, G, 0))),
      bag: shape((k) => (k.lathe('#fff6e4', [[0, 0], [0.02, 0.0], [0.11, 0.24], [0.06, 0.34], [0, 0.36]], O, 1, 'lit'), k.t('#ff9fbd', [0, 0.3, 0], 0.07, 0.03, TAU, FLAT))),
    }),
    move({ tin, batter, bag }, { k, u, t, turned, f }) {
      // batter goes into the two shells and rises; then the tin turns over and out they drop
      const r = turned ? smooth(0, 0.7, u) : 0,
        b = big(u);
      fresh([tin, batter, bag]);
      tin.position.y = 0.08 + b * 0.5;
      tin.rotation.x = Math.PI * r;
      batter.position.y = tin.position.y + 0.03;
      batter.visible = !turned;
      batter.children.forEach((m, i) => { const q = Math.max(0.01, smooth(i * 0.12, 0.12 + i * 0.12, k)); m.scale.set(1, q * (0.7 + 0.6 * smooth(0.25, 0.5, k)), 1); });
      bag.visible = k < 0.25;
      bag.position.set(k < 0.12 ? -0.18 : 0.18, 0.2, 0);
      bag.scale.setScalar(1 - k);
      tin.position.z = -0.3 * r;
      tin.scale.setScalar(1 - 0.3 * r);
      if (turned) tin.rotation.x = Math.PI * r + 0.5 * r;
      f.visible = turned && u > 0.35;
      f.position.set(0.02, 0.35 * (1 - smooth(0.35, 0.8, u)), 0.1);
      f.rotation.set(0, 0, 0);
      f.scale.setScalar(0.82);
    },
  });
  way('toast', 'eggpan', ['#fff6dc', '#ffcf4a', '#5a8a5a'], {
    make: () => ({
      pan: pan(),
      egg: shape((k) => {
        for (const [x, z, s] of [[0, 0, 0.17], [0.1, 0.06, 0.1], [-0.1, 0.05, 0.11], [0.02, -0.11, 0.1]]) k.e('#fffdf6', [x, 0, z], [s, 0.022, s], O, G, 0);
        k.s('#ffb52e', [0, 0.035, 0.01], [0.075, 0.05, 0.075], O, G);
        k.s('#ffe6a0', [-0.02, 0.075, 0.03], [0.018, 0.008, 0.012], O, G, 0);
      }),
      shells: many(2, (k, i) => k.add(new THREE.SphereGeometry(0.11, 12, 6, 0, TAU, 0, 1.5), '#f6d9b8', O, [1, 1.15, 1], [i ? 0 : Math.PI, 0, 0], 'lit', 0)),
      hot: spots(10, '#fff3c0', 0.02),
    }),
    move({ pan: p, egg, shells, hot }, { k, u, t, turned, f }) {
      // an egg cracks open over the pan and sizzles; in the middle it hops into the air
      const b = big(u),
        fall = smooth(0.06, 0.16, k);
      fresh([p, egg, shells, hot]);
      shells.visible = k < 0.2;
      shells.children.forEach((m, i) => {
        const s = i ? 1 : -1;
        m.position.set(s * 0.16 * fall, 0.4 + 0.08 * fall, 0);
        m.rotation.z = s * -0.9 * fall;
      });
      p.position.x = sin(t * 29) * 0.005;
      p.rotation.x = u < 0.35 ? -sin((u / 0.35) * Math.PI) * 0.35 : 0;
      egg.visible = k > 0.06;
      egg.position.y = 0.05 + 0.32 * (1 - fall) + b * 0.75;
      egg.rotation.x = u < 1 ? TAU * u : 0;
      const w = 0.35 + 0.65 * fall;
      egg.scale.set(w * (1 + sin(t * 12) * 0.015), 1.6 - 0.6 * fall, w);
      hot.position.y = 0.045;
      hot.rotation.y = t * 1.2;
      hot.scale.set(2.1, 1 + sin(t * 21) * 0.6, 2.1);
      hot.visible = fall > 0.9 && !b;
      serve([p, egg, hot], f, k, 0.82);
    },
  });
  way('lobster', 'cauldron', ['#e2473a', '#ffd23e', '#7cc25c'], {
    make: () => ({
      pot: tall('#3f6f94', 0.36),
      soup: shape((k) => (low(k, '#bfe6ee', O, 0.3, 0.03, 1, 20), [...Array(8)].forEach((_, i) => ball(k, '#eafaff', [cos(i * 2.4) * 0.09 * Math.sqrt(i), 0.02, sin(i * 2.4) * 0.09 * Math.sqrt(i)], 0.03)))),
      lid: shape((k) => (k.lathe('#5488ae', [[0.34, 0], [0.34, 0.03], [0.2, 0.11], [0, 0.13]], O, 1, G), ball(k, '#ffcf4a', [0, 0.16, 0], 0.045))),
      claws: many(2, (k, i) => {
        const s = i ? 1 : -1;
        k.cap('#e2473a', [0, 0.05, 0], 0.03, 0.16, O, G);
        k.s('#f4705a', [0, 0.2, 0], [0.075, 0.1, 0.05], O, G);
        k.s('#e2473a', [s * 0.045, 0.3, 0], [0.028, 0.06, 0.028], [0, 0, -s * 0.25], G);
        k.s('#e2473a', [-s * 0.035, 0.29, 0], [0.024, 0.05, 0.024], [0, 0, s * 0.3], G);
      }),
    }),
    move({ pot, soup, lid, claws }, { k, u, t, f }) {
      // two claws hold the lid up like a hat; in the middle they give a cheer
      const b = big(u),
        go = smooth(0.12, 0.3, k) * (1 - smooth(0.9, 0.98, k)),
        hop = (0.5 + 0.5 * sin(t * 6)) * 0.05 * go;
      fresh([pot, soup, lid]);
      pot.rotation.z = sin(t * 22) * 0.012 * go;
      soup.position.y = 0.3;
      claws.children.forEach((m, i) => {
        const s = i ? 1 : -1;
        m.position.set(s * 0.17, 0.12 + 0.12 * go + hop + b * 0.12, 0.08);
        m.rotation.z = -s * (0.15 + sin(t * 6 + i) * 0.14 + b * 0.45);
        m.scale.setScalar(Math.max(0.01, go));
      });
      lid.position.set(0, 0.36 + (0.2 + hop) * go + b * 0.35, 0);
      lid.rotation.z = sin(t * 6) * 0.07 * go + sin(u * 12) * 0.3 * b;
      serve([pot, soup, lid], f, k, 0.8);
    },
  });

  /* ---------- from the oven, or out of a bowl ---------- */
  way('pizza', 'toss', ['#e0503a', '#ffdc7a', '#5fae48'], {
    make: () => ({
      dough: shape((k) => (low(k, '#ffe9bf', [0, 0, 0], 0.3, 0.035, 1, 24), k.t('#fff3d6', [0, 0.01, 0], 0.29, 0.05, TAU, FLAT, 'lit'))),
      oven: shape((k) => {
        k.lathe('#d97b5a', [[0.44, 0], [0.45, 0.14], [0.38, 0.34], [0.24, 0.46], [0, 0.5]], O, 1, 'lit');
        k.t('#fff3dc', [0, 0.03, 0], 0.44, 0.05, TAU, FLAT, 'lit');
        k.x('#4a3038', [0, 0.14, 0.4], 0.5, 0.2, 0.12, 0.08);
        k.x('#ffb24a', [0, 0.1, 0.44], 0.4, 0.09, 0.06, 0.04, O, 'glow', 0);
        for (const [x, y, z] of [[-0.3, 0.26, 0.2], [0.28, 0.3, 0.18], [0.02, 0.42, 0.18]]) k.e('#e8957a', [x, y, z], [0.06, 0.035, 0.03]);
      }),
    }),
    move({ dough, oven }, { k, u, t, turned, f }) {
      // the dough spins and grows in the air; the big move is a high throw; then into the brick oven and out again
      const b = big(u),
        g = 0.45 + 0.55 * smooth(0, 0.45, k),
        up = Math.abs(sin(t * 3.4)),
        bake = turned && u >= 1;
      fresh([dough, oven]);
      dough.visible = !bake;
      dough.position.y = 0.06 + up * 0.2 + b * 0.75;
      dough.rotation.set(sin(t * 3.4) * 0.16, t * 9, 0);
      dough.scale.set(g, 1.7 - 0.7 * g, g);
      oven.visible = bake;
      const inn = smooth(0.52, 0.66, k) * (1 - smooth(0.88, 1, k));
      oven.position.z = -0.26;
      oven.scale.setScalar(0.9);
      f.visible = bake;
      f.position.set(0, 0.02, 0.32 - 0.4 * inn);
      f.rotation.set(0, sin(t * 2) * 0.25 * inn, 0);
      f.scale.setScalar(0.74 - 0.2 * inn);
    },
  });
  way('cupcake', 'piping', ['#e8b46a', '#fff3dc', '#ffcf4a'], {
    make: () => ({
      cup: shape((k) => {
        for (let i = 0; i < 16; i++) k.x(i % 2 ? '#8fd6cf' : '#6fc3bd', [sin(i * 0.3927) * 0.155, 0.1, cos(i * 0.3927) * 0.155], 0.062, 0.2, 0.03, 0.01, [0.2, i * 0.3927, 0], G);
        low(k, '#fff3dc', [0, 0.02, 0], 0.15, 0.04, 1, 16);
      }),
      cake: shape((k) => (k.s('#e8b46a', O, [0.17, 0.1, 0.17], O, 'lit'), k.s('#f4cc8a', [-0.03, 0.05, 0.04], [0.09, 0.05, 0.08], O, 'lit', 0))),
      bag: shape((k) => (k.lathe('#fff6e4', [[0, 0], [0.022, 0.0], [0.13, 0.28], [0.07, 0.4], [0, 0.43]], O, 1, 'lit'), k.t('#ff9fbd', [0, 0.36, 0], 0.08, 0.032, TAU, FLAT), k.c(STEEL, [0, 0.02, 0], 0.035, 0.06, 1.3, O, G))),
    }),
    move({ cup, cake, bag }, { k, u, t, turned, f }) {
      // the little cake rises in its paper; then a bag of icing goes round and round, higher and higher
      const q = turned ? smooth(0.5, 0.95, k) : 0,
        a = t * 5.5;
      fresh([cup, cake, bag]);
      for (const m of [cup, cake]) m.scale.setScalar(1.15), (m.visible = !turned);
      cake.position.y = 0.08 + 0.13 * smooth(0.05, 0.45, k);
      f.visible = turned;
      f.position.set(0, 0, 0);
      f.rotation.set(0, 0, 0);
      f.scale.set(0.95, 0.95 * (0.5 + 0.5 * q), 0.95);
      bag.visible = turned && q < 0.99;
      const w = 0.13 * (1 - q);
      bag.position.set(cos(a) * w, 0.32 + q * 0.26 + big(u) * 0.3, sin(a) * w);
      bag.rotation.set(sin(a) * 0.25, 0, -cos(a) * 0.25);
      bag.scale.set(1 - q * 0.25, 1 - q * 0.1, 1 - q * 0.25);
    },
  });
  way('cake', 'layers', ['#ff8f7a', '#ffd46e', '#fffaf6'], {
    cold: 1,
    make: () => ({
      stand: shape((k) => k.lathe('#ffe3ea', [[0, 0], [0.16, 0], [0.15, 0.03], [0.05, 0.06], [0.05, 0.1], [0.14, 0.13], [0.37, 0.14], [0.385, 0.165], [0, 0.16]], O, 1, G)),
      tiers: many(4, (k, i) => (low(k, ['#ff8f7a', '#ffb06a', '#ffd46e', '#ffe9a0'][i], O, 0.28, 0.072, 1, 24), low(k, '#fffaf6', [0, 0.042, 0], 0.284, 0.018, 1, 24))),
      knife: shape((k) => (k.x(STEEL, [0, 0.2, 0], 0.012, 0.34, 0.07, 0.005, O, G), k.cap(WOOD, [0, 0.46, 0], 0.026, 0.14, O))),
    }),
    move({ stand, tiers, knife }, { k, u, t, turned, f }) {
      // four layers land, one on top of the other; then the stand spins while the icing is smoothed
      const spin = turned ? TAU * 2 * smooth(0, 1, u) + (k < 0.95 ? t * 2 : 0) : 0,
        S = 0.86;
      fresh([stand, tiers, knife]);
      stand.scale.setScalar(S);
      tiers.scale.setScalar(S);
      tiers.children.forEach((m, i) => {
        const q = smooth(i * 0.11, i * 0.11 + 0.1, k),
          land = clamp((k - i * 0.11 - 0.1) * 14, 0, 1);
        m.visible = q > 0;
        m.position.y = 0.2 + i * 0.085 + 0.55 * (1 - q * q);
        const sq = land > 0 && land < 1 ? sin(land * Math.PI) * 0.14 : 0;
        m.scale.set(1 + sq * 0.4, 1 - sq, 1 + sq * 0.4);
      });
      stand.visible = tiers.visible = !turned || u < 0.4;
      f.visible = !tiers.visible;
      f.position.set(0, 0, 0);
      f.rotation.set(0, k > 0.98 ? 0 : spin, 0);
      f.scale.setScalar(S);
      knife.visible = turned && k < 0.96;
      knife.position.set(0.27, 0.12 + sin(t * 3) * 0.05, 0.1);
      knife.rotation.z = -0.12;
    },
  });
  way('crab', 'stuff', ['#f2684c', '#fff3dc', '#8fcf6a'], {
    make: () => ({
      pan: pan('#5a4a5c'),
      buns: many(2, (k, i) => (k.s('#dd9a4c', O, [0.24, 0.075, 0.1], O, G), k.s('#fbe6bd', [0, 0.02, (i ? -1 : 1) * 0.03], [0.22, 0.062, 0.075], O, 'lit', 0))),
      salad: many(7, (k, i) => (i % 2 ? k.e('#9ccf6a', O, [0.075, 0.018, 0.055], O, G, 0) : ball(k, i % 4 ? '#ff9a7c' : '#fff4ea', O, [0.055, 0.038, 0.042]))),
      crab: shape((k) => {
        k.s('#f2684c', O, [0.12, 0.07, 0.085], O, G);
        for (const s of [-1, 1]) {
          k.s('#5a4048', [s * 0.04, 0.085, 0.045], 0.02, O, G, 0);
          k.s('#ff8464', [s * 0.17, 0.07, 0.03], [0.046, 0.06, 0.035], [0, 0, -s * 0.3], G);
          for (let i = 0; i < 2; i++) k.cap('#d9543c', [s * 0.12, -0.04, -0.02 - i * 0.04], 0.013, 0.06, [0, 0, s], G);
        }
      }),
    }),
    move({ pan: p, buns, salad, crab }, { k, u, t, turned, f }) {
      // the roll toasts with its soft side down, a little crab peeps in from the side; then it is filled and he climbs on top
      const open = turned ? smooth(0, 0.5, u) : 0,
        b = big(u);
      fresh([p, buns, salad, crab]);
      p.position.x = sin(t * 23) * 0.004;
      buns.children.forEach((m, i) => {
        const s = i ? 1 : -1;
        m.position.set(0, 0.11 + b * 0.28, s * (0.12 - open * 0.035));
        m.rotation.x = s * (1.35 - open * 1.1) + sin(t * 3 + i) * 0.03 * (1 - open);
      });
      salad.children.forEach((m, i) => {
        const q = turned ? smooth(0.52 + i * 0.03, 0.62 + i * 0.03, k) : 0;
        m.visible = q > 0;
        m.position.set(-0.17 + i * 0.056, 0.17 + 0.5 * (1 - q), ((i * 5) % 3 - 1) * 0.03);
        m.rotation.y = i;
      });
      const c = turned ? smooth(0.76, 0.92, k) : 0;
      crab.position.set(0.4 - 0.4 * c, 0.09 + 0.2 * c + 4 * c * (1 - c) * 0.3 + Math.abs(sin(t * 5)) * 0.02, 0.2 - 0.2 * c);
      crab.rotation.z = sin(t * 5) * 0.12;
      crab.scale.setScalar(0.85);
      serve([p, buns, salad, crab], f, k, 0.82);
    },
  });
  way('crumble', 'sprinkle', ['#e8453c', '#ffb06a', '#f2c46b'], {
    make: () => ({
      dish: shape((k) => (k.lathe('#e9735f', [[0, 0], [0.27, 0], [0.33, 0.05], [0.37, 0.22], [0.385, 0.24], [0.345, 0.24], [0.3, 0.08], [0, 0.05]], O, 1, G), k.t('#fff3e0', [0, 0.238, 0], 0.366, 0.035, TAU, FLAT, G))),
      fruit: shape((k) => { low(k, '#f0b04a', O, 0.33, 0.03, 1, 22); for (let i = 0; i < 12; i++) k.e(i % 2 ? '#ffd98a' : '#e8564a', [cos(i * 2.4) * 0.085 * Math.sqrt(i), 0.02, sin(i * 2.4) * 0.085 * Math.sqrt(i)], [0.06, 0.026, 0.04], [0, i, 0], G, 0); }),
      top: spots(30, ['#d99a52', '#ecb970', '#c9823c'], 0.05),
      rain: many(10, (k, i) => k.x(['#d99a52', '#ecb970'][i % 2], O, 0.04, 0.035, 0.04, 0.012)),
      sieve: shape((k) => { k.t(STEEL, O, 0.17, 0.03, TAU, FLAT, G); low(k, '#aab4c0', [0, -0.02, 0], 0.16, 0.012, 1, 16); k.cap(WOOD, [0.3, 0.01, 0], 0.022, 0.2, [0, 0, Math.PI / 2]); }),
    }),
    move({ dish, fruit, top, rain, sieve }, { k, u, t, turned, f }) {
      // apples bubble in the dish; a sieve shakes the crumble over them
      const b = big(u),
        q = turned ? smooth(0.5, 0.82, k) : 0,
        go = turned && k < 0.84;
      fresh([dish, fruit, top, rain, sieve]);
      fruit.position.y = 0.2 + sin(t * 8) * 0.008;
      fruit.rotation.y = sin(t * 1.4) * 0.2;
      top.visible = q > 0;
      top.position.y = 0.2 + 0.05 * q;
      top.scale.set(0.35 + 0.42 * q, Math.max(0.05, q), 0.35 + 0.42 * q);
      sieve.visible = go;
      sieve.position.set(sin(t * 15) * 0.05, 0.62 + b * 0.1, sin(t * 2.2) * 0.1);
      rain.children.forEach((m, i) => {
        const z = (t * 1.8 + i * 0.137) % 1;
        m.visible = go;
        m.position.set(cos(i * 2.4) * 0.05 * Math.sqrt(i) + sieve.position.x, 0.58 - z * 0.34, sin(i * 2.4) * 0.05 * Math.sqrt(i) + sieve.position.z);
        m.rotation.set(z * 5, i, 0);
      });
      serve([dish, fruit, top, sieve], f, k, 0.85);
    },
  });
  way('buns', 'icing', ['#fff3dc', '#c98a4e', '#ffffff'], {
    make: () => ({
      tin: shape((k) => k.lathe('#8fa0ac', [[0, 0], [0.33, 0], [0.38, 0.14], [0.36, 0.14], [0.31, 0.03], [0, 0.03]], O, 1, G)),
      swirls: many(3, (k) => { low(k, '#eebf7c', O, 0.145, 0.12, 1.06, 18); k.t('#a8622e', [0, 0.062, 0], 0.085, 0.13, 5.2, FLAT, G); k.t('#a8622e', [0, 0.062, 0], 0.035, 0.18, 4.4, FLAT, G); }),
      jug: shape((k) => { k.lathe('#ffe3ea', [[0, 0], [0.09, 0], [0.12, 0.06], [0.08, 0.17], [0.1, 0.22], [0.085, 0.22], [0, 0.05]], O, 1, G); k.t('#ffe3ea', [-0.12, 0.12, 0], 0.05, 0.25, TAU, O, G); }),
      ice: shape((k) => { for (let i = 0; i < 13; i++) k.e('#fffdfa', [-0.24 + i * 0.04, 0, (i % 2 ? 1 : -1) * 0.13], [0.03, 0.014, 0.14], [0, i % 2 ? 0.25 : -0.25, 0], G, 0); }),
    }),
    move({ tin, swirls, jug, ice }, { k, u, t, turned, f }) {
      // three swirls grow until they touch; then the icing runs over them from side to side
      const g = 0.62 + 0.42 * smooth(0.05, 0.5, k),
        q = turned ? smooth(0.52, 0.88, k) : 0;
      fresh([tin, swirls, jug, ice]);
      swirls.children.forEach((m, i) => (m.position.set(cos(i * 2.09 + 0.5) * 0.155, 0.04 + 0.06 * g, sin(i * 2.09 + 0.5) * 0.155), m.scale.set(g, g * (1 + sin(t * 4 + i) * 0.02), g), (m.rotation.y = i * 2 + smooth(0, 0.4, k) * 3)));
      swirls.position.y = big(u) * 0.2;
      jug.visible = turned && k < 0.92;
      jug.position.set(-0.3 + q * 0.5, 0.46, sin(t * 8) * 0.12);
      jug.rotation.z = -1.15;
      ice.visible = q > 0.02;
      ice.position.set(-0.24 * (1 - q), 0.185, 0);
      ice.scale.set(Math.max(0.02, q), 1, 1);
      serve([tin, swirls, ice], f, k, 0.82);
    },
  });

  /* ---------- cold ---------- */
  way('lemonade', 'squeeze', ['#ffd23e', '#fff3b0', '#ffe45c'], {
    cold: 1,
    make: () => ({
      press: shape((k) => {
        k.lathe('#dff1f6', [[0, 0], [0.22, 0], [0.27, 0.06], [0.27, 0.1], [0.24, 0.08], [0.1, 0.05], [0, 0.05]], O, 1, G);
        for (let i = 0; i < 8; i++) k.cap('#c6e4ec', [cos(i * 0.785) * 0.055, 0.12, sin(i * 0.785) * 0.055], 0.022, 0.11, [sin(i * 0.785) * -0.35, 0, cos(i * 0.785) * 0.35], G);
      }),
      juice: shape((k) => low(k, '#ffe45c', O, 0.23, 0.02, 1, 20)),
      half: shape((k) => (k.add(new THREE.SphereGeometry(0.15, 16, 7, 0, TAU, 0, 1.57), '#ffd23e', O, [1, 1.05, 1], O, G, 0), low(k, '#fff3b0', [0, 0.0, 0], 0.14, 0.02, 1, 16), ball(k, '#f2bd2e', [0, 0.155, 0], 0.03))),
      drops: many(6, (k) => ball(k, '#ffe45c', O, [0.02, 0.03, 0.02])),
    }),
    move({ press, juice, half, drops }, { k, u, t, turned, f }) {
      // half a lemon is pressed and twisted; then the dish tips it all into the jar
      const push = 0.5 + 0.5 * sin(t * 5),
        side = turned ? smooth(0, 0.35, u) : 0,
        tip = u < 1 ? sin(Math.min(1, u * 1.2) * Math.PI) : 0;
      fresh([press, juice, half, drops]);
      half.visible = drops.visible = !turned;
      half.position.y = 0.17 + push * 0.05;
      half.rotation.y = sin(t * 2.5) * 1.6;
      half.scale.set(1, 0.86 + push * 0.14, 1);
      juice.position.y = 0.05 + 0.035 * Math.min(1, k * 2);
      juice.visible = !turned;
      drops.children.forEach((m, i) => { const z = (t * 1.7 + i / 6) % 1, a = i * 1.05; m.position.set(cos(a) * (0.1 + z * 0.1), 0.17 - z * 0.1, sin(a) * (0.1 + z * 0.1)); });
      press.position.set(-0.26 * side, tip * 0.52, -0.16 * side);
      press.rotation.z = -tip * 1.2;
      press.scale.setScalar(1 - 0.25 * side);
      f.visible = turned;
      f.position.set(0.1, 0, 0.08);
      f.rotation.set(0, 0, 0);
      f.scale.set(0.82, 0.82 * (0.2 + 0.8 * smooth(0.2, 1, u)), 0.82);
    },
  });
  way('icecream', 'scoop', ['#bfe8f4', '#fff6e4', '#ffffff'], {
    cold: 1,
    make: () => ({
      tub: shape((k) => {
        k.x('#fff6e4', [0, 0.09, 0], 0.72, 0.18, 0.44, 0.06, O, G);
        k.x('#bfe8f4', [0, 0.17, 0], 0.62, 0.05, 0.34, 0.05, O, 'lit');
        for (let i = 0; i < 5; i++) k.cap('#d6f2fa', [-0.02, 0.196, -0.11 + i * 0.055], 0.018, 0.44, [0, 0, Math.PI / 2], 'lit');
      }),
      spoon: shape((k) => (k.add(new THREE.SphereGeometry(0.105, 14, 7, 0, TAU, 1.5, 1.64), STEEL, O, 1, O, G, 0), k.cap(STEEL, [0.17, 0.05, 0], 0.017, 0.16, [0, 0, -1.25], G), k.cap('#ff9a7c', [0.31, 0.1, 0], 0.03, 0.14, [0, 0, -1.25], G))),
      scoop: shape((k) => { k.s('#bfe8f4', O, 0.1, O, 'lit'); for (let i = 0; i < 6; i++) k.s('#d6f2fa', [cos(i) * 0.07, 0.04, sin(i) * 0.07], 0.04, O, 'lit', 0); }),
    }),
    move({ tub, spoon, scoop }, { k, u, t, turned, f }) {
      // the scoop pulls a curl along the tub, and it grows into a ball; then it flies onto the cone
      const back = turned ? smooth(0, 0.5, u) : 0,
        z = (t * 0.75) % 1,
        x = z < 0.7 ? 0.24 - (z / 0.7) * 0.48 : -0.24 + ((z - 0.7) / 0.3) * 0.48,
        up = z < 0.7 ? 0 : sin(((z - 0.7) / 0.3) * Math.PI) * 0.16;
      fresh([tub, spoon, scoop]);
      tub.position.set(-0.1 * back, 0, -0.3 * back);
      tub.scale.setScalar(1 - 0.25 * back);
      const s = turned ? 1 : 0.35 + 0.65 * Math.min(1, k * 2);
      spoon.position.set(turned ? 0.05 * (1 - back) : x, turned ? 0.35 + big(u) * 0.55 : 0.25 + up, 0.02);
      spoon.rotation.z = turned ? Math.PI * smooth(0.3, 0.7, u) : 0.25;
      spoon.visible = k < 0.9 && (!turned || u < 1);
      scoop.position.copy(spoon.position);
      scoop.position.y += 0.02;
      scoop.scale.setScalar(s);
      scoop.visible = !turned || u < 0.55;
      f.visible = turned;
      f.position.set(0.06, 0, 0.14);
      f.rotation.set(0, 0, 0);
      const land = smooth(0.5, 0.8, u),
        sq = u < 1 ? sin(clamp((u - 0.55) / 0.45, 0, 1) * Math.PI) * 0.14 : 0;
      f.scale.set(0.86 + sq * 0.3, 0.86 * (0.62 + 0.38 * land) - sq, 0.86 + sq * 0.3);
    },
  });
  way('sushi', 'mat', ['#fffdf6', '#ff8f6e', '#8fcf6a'], {
    cold: 1,
    make: () => ({
      mat: shape((k) => { for (let i = 0; i < 13; i++) k.cap(i % 2 ? '#e8c98a' : '#d9b36c', [0, 0, -0.27 + i * 0.045], 0.024, 0.6, [0, 0, Math.PI / 2], G); }),
      sheet: shape((k) => { k.x('#2f4a40', [0, 0.03, 0], 0.5, 0.014, 0.42, 0.005, O, G); k.x('#fffdf6', [0, 0.045, 0.02], 0.48, 0.03, 0.34, 0.015); k.cap('#ff8f6e', [0, 0.075, 0.04], 0.022, 0.42, [0, 0, Math.PI / 2], G); k.cap('#8fcf6a', [0, 0.075, 0.085], 0.02, 0.42, [0, 0, Math.PI / 2], G); }),
      roll: shape((k) => { k.c('#2f4a40', O, 0.085, 0.5, 1, [0, 0, Math.PI / 2], G); k.c('#fffdf6', O, 0.074, 0.508, 1, [0, 0, Math.PI / 2], 'lit', 0); k.c('#ff8f6e', O, 0.032, 0.514, 1, [0, 0, Math.PI / 2], G, 0); }),
      knife: shape((k) => { k.x(STEEL, [0, 0.07, 0.1], 0.014, 0.13, 0.34, 0.006, O, G); k.cap(WOOD, [0, 0.11, 0.36], 0.026, 0.13, FLAT); }),
    }),
    move({ mat, sheet, roll, knife }, { k, u, t, turned, f }) {
      // the mat rolls it up; in the middle the knife goes tock, tock, tock
      const r = smooth(0.12, 0.44, k),
        back = turned ? smooth(0.7, 1, u) : 0;
      fresh([mat, sheet, roll, knife]);
      mat.position.y = 0.025;
      mat.scale.z = 1 - 0.35 * r;
      mat.rotation.x = sin(t * 4) * 0.03 * (r > 0 && r < 1 ? 1 : 0);
      sheet.visible = r < 0.98;
      sheet.position.set(0, 0.02, -0.17 * r);
      sheet.scale.z = Math.max(0.02, 1 - r);
      roll.visible = r > 0.02 && !back;
      roll.position.set(0, 0.06 + 0.085 * (0.4 + 0.6 * r), 0.2 - 0.2 * r);
      roll.scale.set(1, 0.4 + 0.6 * r, 0.4 + 0.6 * r);
      roll.rotation.x = -r * 9;
      knife.visible = u < 1;
      knife.position.set(-0.18 + 0.36 * Math.min(1, u * 1.1), 0.1 + Math.abs(cos(u * 11)) * 0.22, -0.05);
      mat.visible = !back;
      f.visible = back > 0;
      f.position.set(0, 0, 0);
      f.rotation.set(0, 0, 0);
      f.scale.setScalar(0.5 + 0.32 * back);
    },
  });
  way('smoothie', 'blender', ['#4a5fb4', '#ee3a50', '#fffaf0'], {
    cold: 1,
    make: () => ({
      base: shape((k) => (k.lathe('#ff9fbd', [[0, 0], [0.2, 0], [0.2, 0.05], [0.14, 0.17], [0, 0.17]], O, 1, G), ball(k, '#fffaf0', [0, 0.07, 0.175], [0.035, 0.035, 0.015]))),
      jar: shape((k) => { for (const a of [0.4, 1.97, 3.54, 5.11]) k.cap('#dff1f6', [cos(a) * 0.165, 0.22, sin(a) * 0.165], 0.012, 0.36, [sin(a) * 0.1, 0, -cos(a) * 0.1], G); k.t('#dff1f6', [0, 0.02, 0], 0.145, 0.05, TAU, FLAT, G); k.t('#dff1f6', [0, 0.42, 0], 0.185, 0.05, TAU, FLAT, G); low(k, '#ff9fbd', [0, 0.45, 0], 0.17, 0.05, 0.9, 16); ball(k, '#fffaf0', [0, 0.49, 0], 0.04); k.t('#ff9fbd', [-0.24, 0.24, 0], [0.07, 0.12, 0.07], 0.2, TAU, O, G); }),
      bits: many(9, (k, i) => (i % 3 ? ball(k, i % 2 ? '#4a5fb4' : '#6f7fd0', O, 0.04) : ball(k, '#ee3a50', O, [0.05, 0.055, 0.05]))),
      mix: shape((k) => { k.c('#a862c4', [0, 0.17, 0], 0.13, 0.34, 1.2, O, G, 0); k.t('#dc9fe0', [0, 0.345, 0], 0.09, 0.14, 5, FLAT, G); }),
    }),
    move({ base, jar, bits: fruit, mix }, { k, u, t, turned, f }) {
      // fruit whirls round until it is one colour; the big move lifts the jar off and pours
      const run = turned ? 0 : smooth(0.06, 0.14, k),
        side = turned ? smooth(0, 0.35, u) : 0,
        tip = u < 1 ? sin(Math.min(1, u * 1.2) * Math.PI) : 0,
        m = smooth(0.1, 0.42, k);
      fresh([base, jar, fruit, mix]);
      base.position.set(sin(t * 47) * 0.006 * run - 0.24 * side, 0, -0.2 * side);
      jar.position.set(base.position.x, 0.17 + tip * 0.4, base.position.z);
      jar.rotation.z = -tip * 1.1;
      for (const o of [base, jar]) o.scale.setScalar(1 - 0.2 * side);
      fruit.visible = mix.visible = !turned;
      fruit.children.forEach((o, i) => { const a = i * 2.4 + t * 13 * run; o.position.set(cos(a) * (0.05 + (i % 3) * 0.032), 0.23 + ((i * 0.31 + t * run * 0.8) % 1) * 0.27, sin(a) * (0.05 + (i % 3) * 0.032)); o.scale.setScalar(1 - m * 0.9); });
      mix.position.set(base.position.x, 0.18, 0);
      mix.scale.set(1, Math.max(0.02, m), 1);
      mix.rotation.y = t * 11 * run;
      f.visible = turned;
      f.position.set(0.12, 0, 0.1);
      f.rotation.set(0, 0, 0);
      f.scale.set(0.82, 0.82 * (0.2 + 0.8 * smooth(0.2, 1, u)), 0.82);
    },
  });
  way('dipped', 'dip', ['#5f3826', '#7a4a32', '#fff3e0'], {
    make: () => {
      const straw = (choc) =>
        shape((k) => {
          k.lathe('#ee3a50', [[0, -0.17], [0.062, -0.13], [0.118, 0], [0.11, 0.075], [0, 0.095]], O, 1, G);
          if (choc) k.lathe('#5f3826', [[0, -0.186], [0.07, -0.138], [0.122, -0.03], [0.126, 0.0], [0.114, 0.006]], O, 1, G), k.k('#5f3826', [0, -0.2, 0], 0.02, 0.05, [Math.PI, 0, 0], G);
          for (let i = 0; i < 5; i++) k.e('#5fb457', [cos(i * 1.257) * 0.055, 0.1, sin(i * 1.257) * 0.055], [0.06, 0.013, 0.028], [0, -i * 1.257, 0.25], G, 0);
          k.cap('#5fb457', [0, 0.14, 0], 0.012, 0.08, O, G);
        });
      return { bowl: shape((k) => { k.lathe('#fff3e0', [[0, 0], [0.18, 0], [0.31, 0.14], [0.33, 0.23], [0.3, 0.23], [0.27, 0.15], [0, 0.06]], O, 1, G); k.t('#c98fd6', [0, 0.225, 0], 0.315, 0.035, TAU, FLAT, G); }), choc: shape((k) => (low(k, '#5f3826', O, 0.295, 0.03, 1, 22), k.t('#8a5a42', [0.02, 0.018, 0], 0.17, 0.02, 4.8, FLAT, G))), red: straw(0), dark: straw(1) };
    },
    move({ bowl, choc, red, dark }, { k, u, t, turned, f }) {
      // down into the melted chocolate and up again; the big move is a twirl to shake off the drips
      const dip = 0.5 + 0.5 * cos(t * 3),
        b = big(u),
        y = 0.24 + dip * 0.3 + b * 0.35;
      fresh([bowl, choc, red, dark]);
      choc.position.y = 0.185;
      choc.rotation.y = -t;
      const wet = turned || k > 0.2;
      red.visible = !wet;
      dark.visible = wet;
      for (const m of [red, dark]) m.position.set(0, y, 0), (m.rotation.y = t * 1.5 + (u < 1 ? u * 18 : 0)), (m.rotation.z = sin(t * 3) * 0.12);
      serve([bowl, choc, red, dark], f, k, 0.84);
    },
  });
  way('trifle', 'spoonful', ['#ee4a5f', '#ffe08a', '#fffaf0'], {
    cold: 1,
    make: () => ({
      bowl: shape((k) => { k.lathe('#dff1f6', [[0, 0], [0.15, 0], [0.15, 0.03], [0.05, 0.06], [0.05, 0.1], [0.2, 0.14]], O, 1, G); for (let i = 0; i < 8; i++) k.cap('#dff1f6', [cos(i * 0.785) * 0.29, 0.3, sin(i * 0.785) * 0.29], 0.011, 0.3, [sin(i * 0.785) * 0.12, 0, -cos(i * 0.785) * 0.12], G); k.t('#eefafa', [0, 0.47, 0], 0.315, 0.035, TAU, FLAT, G); }),
      tiers: many(4, (k, i) => low(k, ['#f2c98a', '#ee4a5f', '#ffe08a', '#fffaf0'][i], O, 0.235 + i * 0.016, 0.078, 1.04, 22)),
      jug: shape((k) => { k.lathe('#8fc4e0', [[0, 0], [0.08, 0], [0.11, 0.06], [0.075, 0.17], [0.095, 0.22], [0.08, 0.22], [0, 0.05]], O, 1, G); k.t('#8fc4e0', [-0.11, 0.12, 0], 0.05, 0.25, TAU, O, G); }),
    }),
    move({ bowl, tiers, jug }, { k, u, t, turned, f }) {
      // sponge, jam, custard, cream; it is given a little turn to settle, and the top goes on
      fresh([bowl, tiers, jug]);
      const S = 0.86;
      bowl.scale.setScalar(S);
      tiers.scale.setScalar(S);
      tiers.children.forEach((m, i) => {
        const q = smooth(i * 0.12, i * 0.12 + 0.11, k);
        m.visible = q > 0;
        m.position.y = 0.17 + i * 0.078 + (i === 0 ? 0.5 * (1 - q * q) : 0);
        m.scale.set(i ? 0.3 + 0.7 * q : 1, 1, i ? 0.3 + 0.7 * q : 1);
      });
      jug.visible = k > 0.13 && k < 0.47 && !turned;
      jug.position.set(-0.2, 0.68, 0);
      jug.rotation.z = -1.1 + sin(t * 4) * 0.08;
      const show = turned && u > 0.45;
      bowl.visible = tiers.visible = !show;
      bowl.rotation.y = tiers.rotation.y = turned ? u * 6 : 0;
      f.visible = show;
      f.position.set(0, big(u) * 0.15, 0);
      f.rotation.set(0, u < 1 ? TAU * smooth(0.4, 1, u) : 0, 0);
      f.scale.setScalar(0.85);
    },
  });
  way('float', 'fizz', ['#6fc3c8', '#fffaf0', '#8fcf7a'], {
    cold: 1,
    make: () => ({
      board: board(),
      bottle: shape((k) => { k.lathe('#4fae9a', [[0, 0], [0.1, 0], [0.11, 0.03], [0.11, 0.24], [0.045, 0.36], [0.04, 0.44], [0.05, 0.46], [0, 0.46]], O, 1, G); k.c('#fff6dc', [0, 0.14, 0], 0.113, 0.1, 1, O, 'lit', 0); k.s('#e8566f', [0, 0.14, 0.108], [0.035, 0.035, 0.01], O, G, 0); }),
      fizz: many(9, (k) => ball(k, '#e6fbff', O, 0.022)),
      scoop: shape((k) => (k.s('#fffaf0', O, [0.12, 0.105, 0.12], O, 'lit'), [...Array(6)].forEach((_, i) => k.s('#fffaf0', [cos(i) * 0.09, -0.05, sin(i) * 0.09], [0.04, 0.03, 0.04], O, 'lit', 0)))),
    }),
    move({ bottle, fizz, scoop }, { k, u, t, turned, f }) {
      // soda in, and it fizzes; then a scoop of ice cream lands with a splash
      const pour = smooth(0.02, 0.1, k) * (1 - smooth(0.42, 0.48, k)) * (turned ? 0 : 1),
        full = turned ? 1 : smooth(0.06, 0.44, k),
        drop = turned ? smooth(0, 0.5, u) : 0,
        hit = u < 1 ? sin(clamp((u - 0.45) / 0.55, 0, 1) * Math.PI) : 0;
      fresh([bottle, fizz, scoop]);
      bottle.visible = !turned;
      bottle.position.set(-0.3 + 0.02 * pour, 0.12 + 0.42 * pour, 0);
      bottle.rotation.z = -1.9 * pour;
      f.visible = true;
      f.position.set(0.05, 0, 0.05);
      f.rotation.set(0, 0, 0);
      f.scale.set(0.82 + hit * 0.05, 0.82 * (turned ? (drop < 1 ? 0.7 : 1) : 0.12 + 0.58 * full) - hit * 0.08, 0.82 + hit * 0.05);
      scoop.visible = turned && drop < 1;
      scoop.position.set(0.05, 0.42 + 0.6 * (1 - drop * drop), 0.05);
      fizz.children.forEach((m, i) => { const z = (t * 0.9 + i * 0.23) % 1; m.visible = full > 0.1 && k < 1; m.position.set(0.05 + cos(i * 2.4) * (0.05 + (i % 3) * 0.03 + hit * 0.12), 0.2 + full * 0.25 + z * (0.22 + hit * 0.25), 0.05 + sin(i * 2.4) * (0.05 + (i % 3) * 0.03 + hit * 0.12)); m.scale.setScalar(1 - z); });
    },
  });
}
