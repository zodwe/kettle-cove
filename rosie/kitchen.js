// The things on the counter that make the food: kettle, biscuit jar, toaster, stove, oven, blender, ice cream machine, coffee machine.
// Each takes one place, a metre wide, and makes one dish at a time. A kind comes in three makes (the stove in six), and every one in any colour.
// All of them work the same way: k 0..1 raw to golden, u 0..1 how far the big moment after your tap has come, turned: you have tapped.
// In front of each lies the plate it is made for. game.js decides what stands where (S.bar) and what it cooks (KIT_OF in data.js).
const Kitchen = (() => {
  const { group, shape, ball, wave, rod: stick, low } = Cooking.bits,
    G = 'gloss',
    O = [0, 0, 0],
    FLAT = [Math.PI / 2, 0, 0],
    IRON = '#46506a',
    WOOD = '#b5714a',
    GOLD = '#f2c25a',
    WHITE = '#fffaf0',
    sin = Math.sin,
    cos = Math.cos;
  const COLOURS = { cream: '#f7e3c0', rose: '#f29aaa', red: '#dc5a4e', orange: '#ee9450', butter: '#f4cd62', mint: '#8ccfb2', sky: '#7fb8dd', lilac: '#b8a1e0', navy: '#4d5f8c' },
    FIRST = { kettle: 'orange', jar: 'sky', toaster: 'mint', oven: 'red', blender: 'butter', icer: 'rose', coffee: 'navy' };
  const tor = (k, c, p, R, tube, arc, r, b) => k.t(c, p, R, tube / (R[0] || R), arc, r, b);
  // a bent rod without corners
  const rod = (k, c, P, r, n = 6) => {
    if (P.length < 3) return stick(k, c, P, r, n);
    const m = P.length * 3 - 2,
      R = Array.isArray(r) ? r : [r],
      Q = new THREE.CatmullRomCurve3(P.map((p) => new THREE.Vector3(...p))).getPoints(m - 1);
    // the plane it bends in tells how it is turned, so that it never twists
    const v = (i) => Q[Math.max(0, Math.min(m - 1, i))].clone(),
      side = v(m >> 1).sub(Q[0]).cross(v(m - 1).sub(Q[0])).normalize();
    if (side.length() < 0.5) return stick(k, c, P, r, n);
    Houses.parts.loft(k, c, Q.map((q, i) => {
      const f = (i / (m - 1)) * (R.length - 1),
        j = Math.min(R.length - 1, f | 0),
        w = lerp(R[j], R[j + 1] ?? R[j], f - j),
        out = v(i + 1).sub(v(i - 1)).normalize().cross(side);
      return Array.from({ length: n }, (_, e) => {
        const a = (e / n) * TAU;
        return [0, 1, 2].map((d) => q.getComponent(d) + (side.getComponent(d) * cos(a) + out.getComponent(d) * sin(a)) * w);
      });
    }), 'lit');
  };
  // light, plain and dark of one colour
  const pal = (c) => ({ a: c, l: mixc(c, '#ffffff', 0.38), d: mixc(c, '#3a2c44', 0.3) });

  // two eyes, cheeks and a mouth on a surface that faces us; asleep until there is something to do
  const face = (k, x, y, z, s = 1, mouth = 1) => {
    for (const q of [-1, 1]) {
      k.s('#3a2f3e', [x + q * 0.07 * s, y, z], [0.02 * s, 0.026 * s, 0.012], O, G, 0);
      k.s('#ffffff', [x + q * 0.07 * s + 0.006, y + 0.01 * s, z + 0.01], 0.007 * s, O, 'glow', 0);
      k.s('#f58a94', [x + q * 0.115 * s, y - 0.032 * s, z - 0.004], [0.024 * s, 0.014 * s, 0.008], O, G, 0);
    }
    if (mouth) tor(k, '#3a2f3e', [x, y - 0.018 * s, z], 0.018 * s, 0.006 * s, Math.PI, [0, 0, Math.PI], G, 0);
  };

  /* ---------- how each of them looks: still(k) stays, the others move ---------- */
  // everything stands at the back of its place (z about -0.16); the plate is in front of it
  const LOOK = {
    kettle(n, { a, l, d }) {
      const still = (k) => {
        low(k, IRON, [-0.17, 0.025, -0.14], 0.25, 0.05, 1, 20);
        tor(k, '#ff8a4c', [-0.17, 0.052, -0.14], 0.16, 0.018, TAU, FLAT, 'glow', 0);
      };
      const pot = shape((k) => {
        if (n === 1) {
          k.lathe(a, [[0, 0], [0.2, 0], [0.25, 0.09], [0.23, 0.22], [0.15, 0.3], [0.09, 0.31]], O, 1, G);
          tor(k, l, [0, 0.1, 0], 0.247, 0.014, TAU, FLAT, G);
          rod(k, a, [[0.2, 0.1, 0], [0.31, 0.18, 0], [0.37, 0.31, 0]], [0.05, 0.04, 0.03], 7);
          rod(k, WOOD, [[-0.17, 0.26, 0], [-0.15, 0.45, 0], [0, 0.52, 0], [0.13, 0.45, 0], [0.14, 0.27, 0]], 0.026, 6);
        } else if (n === 2) {
          // tall and thin, with a swan's neck
          k.lathe(a, [[0, 0], [0.19, 0], [0.2, 0.05], [0.14, 0.28], [0.1, 0.36], [0.08, 0.37]], O, 1, G);
          tor(k, GOLD, [0, 0.04, 0], 0.2, 0.014, TAU, FLAT, G);
          rod(k, GOLD, [[0.17, 0.06, 0], [0.29, 0.08, 0], [0.27, 0.28, 0], [0.36, 0.38, 0]], [0.03, 0.026, 0.02, 0.016], 7);
          rod(k, WOOD, [[-0.11, 0.33, 0], [-0.27, 0.34, 0], [-0.29, 0.16, 0], [-0.17, 0.09, 0]], 0.024, 6);
        } else {
          // a whale that blows steam
          k.s(a, [0, 0.17, 0], [0.26, 0.19, 0.22], O, G);
          k.s(WHITE, [0.02, 0.1, 0.03], [0.225, 0.13, 0.2], O, G, 0);
          rod(k, a, [[-0.2, 0.18, 0], [-0.33, 0.24, 0], [-0.36, 0.36, 0]], [0.09, 0.05, 0.03], 7);
          for (const s of [-1, 1]) k.s(a, [-0.37, 0.4, s * 0.06], [0.05, 0.025, 0.085], [s * 0.5, 0, 0.3], G);
          rod(k, d, [[0.22, 0.2, 0], [0.32, 0.25, 0], [0.37, 0.33, 0]], [0.045, 0.036, 0.03], 7);
          for (const s of [-1, 1]) (k.s('#3a2f3e', [0.13, 0.22, s * 0.185], [0.022, 0.026, 0.014], O, G, 0), k.s('#f58a94', [0.165, 0.17, s * 0.178], [0.022, 0.014, 0.01], O, G, 0));
          k.s(l, [-0.02, 0.09, 0.2], [0.07, 0.025, 0.05], [0.4, 0.3, 0], G);
        }
      });
      return { still, pot, top: [0.31, 0.37, 0.35][n - 1], lid: shape((k) => (n < 3 ? (low(k, l, [0, 0, 0], [0.1, 0.085][n - 1], 0.035, 1, 14), ball(k, n === 1 ? WOOD : GOLD, [0, 0.04, 0], 0.03)) : (low(k, d, O, 0.06, 0.05, 0.8, 12), k.s('#bfe6f2', [0, 0.05, 0], [0.035, 0.03, 0.035], O, G)))) };
    },
    jar(n, { a, l, d }) {
      const bis = (k, x, y, z, r) => (k.c('#dca25a', [x, y, z], 0.085, 0.035, 1, [1.2 + (r % 3) * 0.2, r, 0], G, 0.06), k.c('#5a3a2c', [x + 0.02, y + 0.02, z + 0.028], 0.012, 0.012, 1, [1.3, r, 0], G, 0));
      const still = (k) => {
        const x = -0.16,
          z = -0.15;
        if (n === 1) {
          // glass: what is in it is what you see
          low(k, a, [x, 0.03, z], 0.215, 0.06, 1, 20);
          for (let i = 0; i < 13; i++) bis(k, x + cos(i * 2.4) * 0.1, 0.1 + (i >> 2) * 0.075, z + sin(i * 2.4) * 0.09 + 0.02, i);
          for (const y of [0.09, 0.36]) tor(k, '#dff3f6', [x, y, z], 0.2, 0.012, TAU, FLAT, G, 0);
          for (let i = 0; i < 4; i++) k.cap('#eefafc', [x + cos(i * 1.57 + 0.5) * 0.2, 0.22, z + sin(i * 1.57 + 0.5) * 0.2], 0.007, 0.26, O, G, 0);
          tor(k, a, [x, 0.38, z], 0.175, 0.026, TAU, FLAT, G);
          k.s(WHITE, [x, 0.2, z + 0.205], [0.085, 0.05, 0.012], O, G);
          k.s('#dca25a', [x, 0.2, z + 0.217], [0.03, 0.03, 0.006], O, G, 0);
        } else if (n === 2) {
          // a bear with a full tummy
          k.s(a, [x, 0.19, z], [0.225, 0.21, 0.2], O, G);
          k.s(l, [x, 0.17, z + 0.075], [0.15, 0.135, 0.14], O, G, 0);
          for (const s of [-1, 1]) (k.s(a, [x + s * 0.2, 0.2, z + 0.11], [0.05, 0.09, 0.05], [0, 0, s * 0.5], G), k.s(d, [x + s * 0.11, 0.03, z + 0.15], [0.07, 0.045, 0.08], O, G));
          k.s('#dca25a', [x, 0.17, z + 0.212], [0.05, 0.05, 0.012], O, G);
          tor(k, GOLD, [x, 0.375, z], 0.13, 0.02, TAU, FLAT, G);
        } else {
          // a toadstool with a round door
          k.lathe('#fff3dc', [[0, 0], [0.2, 0], [0.205, 0.1], [0.16, 0.3], [0.15, 0.36]], [x, 0, z], 1, G);
          low(k, WOOD, [x, 0.13, z + 0.185], 0.075, 0.03, 1, 14, FLAT);
          k.s(GOLD, [x + 0.035, 0.13, z + 0.207], 0.011, O, G, 0);
          k.s('#ffe9a0', [x - 0.09, 0.26, z + 0.145], [0.03, 0.035, 0.012], [0, -0.5, 0], 'glow', 0);
          for (let i = 0; i < 5; i++) k.s('#8fc46a', [x + cos(i * 1.3 + 0.3) * 0.2, 0.02, z + sin(i * 1.3 + 0.3) * 0.19], [0.05, 0.035, 0.05], O, 'lit', 0);
        }
      };
      const lid = shape((k) => {
        if (n === 1) low(k, a, [0, 0.015, 0], 0.185, 0.04, 0.9, 18), ball(k, l, [0, 0.065, 0], 0.04);
        else if (n === 2) {
          k.s(a, [0, 0.11, 0], [0.17, 0.135, 0.15], O, G);
          for (const s of [-1, 1]) (k.s(a, [s * 0.125, 0.22, 0], [0.055, 0.055, 0.03], O, G), k.s(l, [s * 0.125, 0.218, 0.02], [0.032, 0.032, 0.02], O, G, 0));
          k.s(l, [0, 0.08, 0.13], [0.06, 0.045, 0.04], O, G, 0);
          k.s('#3a2f3e', [0, 0.1, 0.168], [0.018, 0.013, 0.012], O, G, 0);
          for (const s of [-1, 1]) k.s('#3a2f3e', [s * 0.07, 0.14, 0.132], [0.017, 0.022, 0.012], O, G, 0), k.s('#f58a94', [s * 0.11, 0.095, 0.112], [0.024, 0.015, 0.012], O, G, 0);
        } else {
          k.lathe(a, [[0.25, 0], [0.26, 0.03], [0.2, 0.15], [0.09, 0.215], [0, 0.225]], O, 1, G);
          k.lathe('#ffe9d0', [[0.25, 0.002], [0.1, 0.01], [0, 0.01]], O, 1, 'lit');
          for (const [q, y, r] of [[0.4, 0.09, 0.045], [1.7, 0.12, 0.036], [2.7, 0.07, 0.04], [4, 0.13, 0.034], [5.2, 0.08, 0.044]]) k.s(WHITE, [cos(q) * (0.255 - y * 0.62), y, sin(q) * (0.255 - y * 0.62)], [r, r * 0.8, r], O, G, 0);
        }
      });
      return { still, lid, top: [0.4, 0.37, 0.33][n - 1] };
    },
    toaster(n, { a, l, d }) {
      const Z = -0.17,
        still = (k) => {
          if (n === 1) {
            k.lo(a, [0, 0.17, Z], 0.62, 0.3, 0.3, 0.09);
            k.lo('#e9eef0', [0, 0.045, Z], 0.56, 0.07, 0.26, 0.03);
            face(k, -0.02, 0.19, Z + 0.153, 1.15);
          } else if (n === 2) {
            // a loaf that makes toast
            k.lo('#d9964e', [0, 0.14, Z], 0.62, 0.26, 0.28, 0.06);
            for (const x of [-0.2, 0, 0.2]) k.s('#e3a55c', [x, 0.27, Z], [0.125, 0.07, 0.155], O, G);
            k.lo(a, [0, 0.13, Z + 0.143], 0.4, 0.15, 0.02, 0.009);
            face(k, 0, 0.14, Z + 0.153);
            k.lo(d, [0, 0.02, Z], 0.56, 0.05, 0.24, 0.02);
          } else {
            // a rabbit; the toast comes up between its ears
            k.lo(a, [0, 0.18, Z], 0.58, 0.32, 0.3, 0.13);
            k.s(WHITE, [0, 0.1, Z + 0.145], [0.12, 0.07, 0.02], O, G, 0);
            for (const s of [-1, 1]) (k.cap(a, [s * 0.22, 0.46, Z], 0.05, 0.2, [0, 0, -s * 0.18], G), k.cap('#ffc4cf', [s * 0.222, 0.46, Z + 0.032], 0.026, 0.16, [0, 0, -s * 0.18], G, 0), k.s(WHITE, [s * 0.17, 0.02, Z + 0.15], [0.07, 0.035, 0.06], O, G));
            face(k, 0, 0.2, Z + 0.155, 1.25, 0);
            k.s('#f58a94', [0, 0.185, Z + 0.162], [0.017, 0.012, 0.01], O, G, 0);
            k.s(WHITE, [-0.3, 0.12, Z], 0.05, O, 'lit');
          }
          for (const z of [-0.055, 0.055]) k.lo('#3a3440', [0, [0.322, 0.335, 0.342][n - 1], Z + z], 0.36, 0.012, 0.05, 0.005);
        };
      const Y = [0.33, 0.34, 0.35][n - 1];
      return {
        still, top: Y, Z,
        lever: shape((k) => (k.lo(l, O, 0.06, 0.035, 0.09, 0.012), k.lo('#c3ced4', [-0.025, 0, 0], 0.03, 0.02, 0.03, 0.006))),
        glow: shape((k) => [-0.055, 0.055].forEach((z) => k.lo('#ff8a3c', [0, 0.004, z], 0.34, 0.012, 0.042, 0.004, O, 'glow', 0))),
        bread: shape((k) => [-0.055, 0.055].forEach((z) => (k.lo('#e6b46c', [0, 0, z], 0.24, 0.2, 0.038, 0.016), k.lo('#fff0c8', [0, 0.0, z], 0.2, 0.165, 0.042, 0.014)))),
      };
    },
    oven(n, { a, l, d }) {
      const Z = -0.2,
        F = Z + (n === 3 ? 0.222 : 0.17), // the dragon has a belly, and its mouth is in front of it
        still = (k) => {
          if (n === 1) {
            k.lo(a, [0, 0.27, Z], 0.72, 0.5, 0.34, 0.07);
            for (const s of [-1, 1]) k.lo(d, [s * 0.27, 0.02, Z], 0.09, 0.05, 0.28, 0.02);
            for (const x of [-0.24, 0, 0.24]) low(k, WHITE, [x, 0.46, F + 0.008], 0.032, 0.03, 1, 10, FLAT);
          } else if (n === 2) {
            // bricks, with a chimney
            k.lathe(a, [[0.38, 0], [0.38, 0.22], [0.31, 0.42], [0.15, 0.53], [0, 0.55]], [0, 0, Z + 0.02], [1, 1, 0.52], 'lit');
            for (const [x, y, w] of [[-0.27, 0.36, 0.1], [0.26, 0.38, 0.09], [-0.1, 0.475, 0.1], [0.12, 0.485, 0.08], [-0.33, 0.14, 0.07], [0.335, 0.2, 0.07]]) k.lo(l, [x, y, F - 0.03 - y * 0.12], w, 0.05, 0.05, 0.015, [-0.2, x * 0.9, 0]);
            k.lo(l, [0, 0.23, F - 0.04], 0.56, 0.4, 0.075, 0.035);
            low(k, d, [0.12, 0.6, Z], 0.06, 0.16, 0.9, 10);
            low(k, d, [0.12, 0.69, Z], 0.08, 0.03, 1, 10);
          } else {
            // a small dragon that is very good with cakes
            k.s(a, [0, 0.27, Z], [0.38, 0.3, 0.22], O, G);
            for (let i = 0; i < 3; i++) k.add(GEO.cone(6), GOLD, [0, 0.57 - i * 0.04, Z - 0.02 - i * 0.08], [0.04, 0.09, 0.05], [-i * 0.4, 0, 0], G);
            for (const s of [-1, 1]) {
              k.s(l, [s * 0.17, 0.52, Z + 0.13], [0.07, 0.07, 0.05], O, G);
              k.s('#3a2f3e', [s * 0.17, 0.525, Z + 0.178], [0.022, 0.032, 0.012], O, G, 0);
              k.s('#ffffff', [s * 0.17 + 0.008, 0.538, Z + 0.189], 0.008, O, 'glow', 0);
              k.s('#f58a94', [s * 0.27, 0.43, Z + 0.152], [0.035, 0.02, 0.014], [0, s * 0.7, 0], G, 0);
              k.s(a, [s * 0.36, 0.1, Z + 0.1], [0.07, 0.06, 0.09], O, G);
              rod(k, GOLD, [[s * 0.2, 0.55, Z], [s * 0.28, 0.62, Z], [s * 0.27, 0.72, Z]], [0.035, 0.026, 0.008], 7);
              k.s('#3a2f3e', [s * 0.045, 0.44, Z + 0.183], [0.014, 0.01, 0.01], O, G, 0);
              k.shape(l, s > 0 ? [[0, 0], [0.05, 0.27], [0.2, 0.3], [0.17, 0.2], [0.2, 0.12], [0.12, 0.1], [0.1, 0.0]] : [[0, 0], [-0.1, 0.0], [-0.12, 0.1], [-0.2, 0.12], [-0.17, 0.2], [-0.2, 0.3], [-0.05, 0.27]], 0.02, [s * 0.32, 0.36, Z - 0.08], [0, -s * 0.25, 0], G);
            }
          }
          if (n === 3) k.lo(a, [0, 0.23, F - 0.06], 0.5, 0.33, 0.13, 0.05, O, G);
          k.lo('#5a3a34', [0, 0.23, F + 0.004], 0.46, 0.3, 0.02, 0.009);
        };
      return {
        still, F,
        glow: shape((k) => k.lo('#ffa53c', [0, 0.23, 0], 0.42, 0.26, 0.01, 0.004, O, 'glow', 0)),
        door: shape((k) => {
          // a frame round the window, hinged at the bottom
          const c = n === 3 ? WHITE : l;
          for (const s of [-1, 1]) k.lo(c, [s * 0.215, 0.15, 0], 0.045, 0.3, 0.035, 0.015), k.lo(c, [0, 0.15 + s * 0.135, 0], 0.46, 0.045, 0.035, 0.015);
          rod(k, n === 2 ? IRON : GOLD, [[-0.13, 0.285, 0.05], [0.13, 0.285, 0.05]], 0.014, 6);
          if (n === 3) for (const x of [-0.13, 0, 0.13]) k.add(GEO.cone(4), WHITE, [x, 0.245, 0.01], [0.03, 0.045, 0.02], [Math.PI, 0, 0], G, 0);
        }),
      };
    },
    blender(n, { a, l, d }) {
      const Z = -0.16,
        X = -0.15,
        still = (k) => {
          if (n < 3) k.lathe(a, [[0, 0], [0.2, 0], [0.19, 0.08], [0.14, 0.17], [0, 0.17]], [X, 0, Z], 1, G);
          else {
            // a rocket waiting for its fuel
            k.lathe('#e9eef4', [[0, 0.04], [0.12, 0.04], [0.15, 0.1], [0.14, 0.17], [0, 0.17]], [X, 0, Z], 1, G);
            for (const q of [0.5, 2.6, 4.7]) k.shape(a, [[0.1, 0.15], [0.21, 0.04], [0.22, 0], [0.1, 0.03]], 0.025, [X, 0, Z], [0, q, 0], G);
          }
          if (n === 2) face(k, X, 0.09, Z + 0.185, 1.05);
          else low(k, n === 3 ? a : WHITE, [X, 0.095, Z + 0.165], 0.035, 0.03, 1, 12, [Math.PI / 2 - 0.3, 0, 0]);
        };
      return {
        still, X, Z,
        cup: group(
          shape((k) => {
            // the jug: rims and ribs, so that what whirls in it shows
            const c = '#e6f6fa';
            tor(k, c, [0, 0.012, 0], 0.115, 0.016, TAU, FLAT, G);
            tor(k, c, [0, 0.36, 0], 0.165, 0.014, TAU, FLAT, G);
            for (let i = 0; i < 5; i++) rod(k, c, [[cos(i * 1.257 + 0.94) * 0.12, 0.01, sin(i * 1.257 + 0.94) * 0.12], [cos(i * 1.257 + 0.94) * 0.166, 0.36, sin(i * 1.257 + 0.94) * 0.166]], 0.008, 4);
            rod(k, l, [[-0.16, 0.32, 0], [-0.27, 0.28, 0], [-0.25, 0.13, 0], [-0.135, 0.09, 0]], 0.02, 6);
            if (n === 2) for (const [x, y] of [[0.15, 0.2], [0.13, 0.08]]) (k.cap('#7fc07a', [x + 0.03, y, -0.05], 0.026, 0.05, [0, 0, 1.4], G), k.cap('#7fc07a', [x + 0.065, y + 0.045, -0.05], 0.026, 0.06, O, G));
          }),
        ),
        lid: shape((k) => {
          if (n === 1) low(k, a, [0, 0.015, 0], 0.17, 0.045, 0.92, 18), low(k, l, [0, 0.055, 0], 0.06, 0.04, 0.9, 12);
          else if (n === 2) {
            k.s('#7fc07a', [0, 0.02, 0], [0.17, 0.07, 0.17], O, G);
            for (let i = 0; i < 6; i++) k.s('#ff9fbd', [cos(i * 1.047) * 0.05, 0.09, sin(i * 1.047) * 0.05], [0.036, 0.02, 0.036], O, G, 0.05);
            k.s(GOLD, [0, 0.1, 0], 0.026, O, G, 0);
          } else k.add(GEO.cone(14), a, [0, 0.11, 0], [0.17, 0.22, 0.17], O, G), k.s(GOLD, [0, 0.23, 0], 0.028, O, G);
        }),
      };
    },
    icer(n, { a, l, d }) {
      const Z = -0.24,
        still = (k) => {
          if (n === 1) {
            k.lo(a, [0, 0.3, Z], 0.46, 0.6, 0.28, 0.07);
            k.lo(l, [0, 0.55, Z + 0.09], 0.42, 0.18, 0.32, 0.07);
            k.lo('#dfe8ec', [0, 0.02, 0.02], 0.5, 0.04, 0.72, 0.02);
            k.add(GEO.cone(12), '#e2a45c', [0.13, 0.72, Z + 0.06], [0.05, 0.12, 0.05], [Math.PI, 0, 0.25], G);
            k.s('#fff6e4', [0.145, 0.79, Z + 0.06], 0.055, O, 'lit');
          } else if (n === 2) {
            // a penguin that never gets cold
            k.s('#4a5674', [0, 0.32, Z], [0.25, 0.34, 0.19], O, G);
            k.s(WHITE, [0, 0.26, Z + 0.07], [0.18, 0.25, 0.14], O, G, 0);
            for (const s of [-1, 1]) (k.s('#4a5674', [s * 0.25, 0.32, Z + 0.03], [0.045, 0.16, 0.08], [0, 0, s * 0.35], G), k.s('#f0a040', [s * 0.1, 0.02, Z + 0.17], [0.075, 0.025, 0.09], O, G), k.s('#ffffff', [s * 0.08, 0.5, Z + 0.14], [0.055, 0.06, 0.03], O, G, 0), k.s('#3a2f3e', [s * 0.075, 0.5, Z + 0.168], [0.02, 0.026, 0.01], O, G, 0));
            tor(k, a, [0, 0.4, Z + 0.02], [0.2, 0.17, 0.2], 0.035, TAU, FLAT, 'lit');
            k.lo(a, [0.12, 0.3, Z + 0.18], 0.07, 0.18, 0.03, 0.015, [0, 0, 0.12]);
            k.lo('#cfe4ee', [0, 0.02, 0.02], 0.46, 0.04, 0.7, 0.02);
          } else {
            // a cloud with a rainbow behind it
            ['#f28a8a', '#f4cd62', '#8ccfb2', '#7fb8dd'].forEach((c, i) => tor(k, c, [0, 0.36, Z - 0.05], 0.36 - i * 0.045, 0.024, Math.PI, O, G, 0));
            k.c(a, [0, 0.2, Z], 0.1, 0.4, 1, O, G);
            for (const [x, y, r] of [[0, 0.52, 0.2], [-0.2, 0.46, 0.14], [0.2, 0.46, 0.145], [-0.1, 0.62, 0.13], [0.12, 0.61, 0.12]]) k.s(WHITE, [x, y, Z + 0.05], [r, r * 0.85, r * 0.9], O, 'lit', 0.1);
            face(k, 0, 0.54, Z + 0.235, 1.2);
            k.lo(l, [0, 0.02, 0.02], 0.46, 0.04, 0.7, 0.02);
          }
          // where it comes out
          low(k, n === 2 ? '#f0a040' : '#c3ced4', [0, 0.46, Z + 0.24], n === 2 ? 0.05 : 0.055, 0.08, n === 2 ? 1.4 : 1.3, 12);
        };
      return {
        still, Z,
        lever: shape((k) => (rod(k, '#c3ced4', [[0, 0, 0], [0, 0.13, 0.05]], 0.014, 5), ball(k, n === 1 ? '#e8566f' : a, [0, 0.15, 0.06], 0.036))),
      };
    },
    coffee(n, { a, l, d }) {
      const Z = -0.22,
        still = (k) => {
          if (n === 1) {
            k.lo(a, [0, 0.3, Z - 0.02], 0.62, 0.58, 0.26, 0.07);
            k.lo(l, [0, 0.5, Z + 0.08], 0.58, 0.18, 0.28, 0.06);
          } else if (n === 2) {
            // copper and brass, with an eagle's pride
            k.lo('#c97a4e', [0, 0.26, Z - 0.02], 0.6, 0.5, 0.24, 0.05);
            k.c('#d98a5a', [0, 0.5, Z + 0.05], 0.13, 0.62, 1, [0, 0, Math.PI / 2], G);
            for (const s of [-1, 1]) low(k, GOLD, [s * 0.31, 0.5, Z + 0.05], 0.14, 0.03, 1, 18, [0, 0, Math.PI / 2]);
            k.lathe(a, [[0.1, 0], [0.12, 0.06], [0.06, 0.13], [0, 0.15]], [0, 0.6, Z + 0.02], 1, G);
            k.s(GOLD, [0, 0.77, Z + 0.02], 0.03, O, G);
          } else {
            // a robot with a very important job
            k.lo(a, [0, 0.24, Z - 0.02], 0.56, 0.46, 0.24, 0.06);
            k.lo('#e6ecf0', [0, 0.6, Z + 0.03], 0.5, 0.26, 0.28, 0.08);
            k.lo('#35485a', [0, 0.61, Z + 0.165], 0.4, 0.17, 0.02, 0.009);
            for (const s of [-1, 1]) (k.s('#9ff2e4', [s * 0.09, 0.62, Z + 0.178], [0.032, 0.038, 0.008], O, 'glow', 0), k.s('#ff9fb0', [s * 0.15, 0.575, Z + 0.177], [0.022, 0.012, 0.006], O, 'glow', 0), low(k, l, [s * 0.27, 0.6, Z + 0.03], 0.05, 0.05, 1, 12, [0, 0, Math.PI / 2]), rod(k, '#aab6c0', [[s * 0.28, 0.36, Z], [s * 0.38, 0.28, Z + 0.1], [s * 0.36, 0.18, Z + 0.22]], 0.022, 6));
            tor(k, '#9ff2e4', [0, 0.6, Z + 0.177], 0.024, 0.006, Math.PI, [0, 0, Math.PI], 'glow', 0);
            rod(k, '#aab6c0', [[0, 0.72, Z + 0.03], [0, 0.8, Z + 0.03]], 0.01, 4);
            k.s('#ff8a6a', [0, 0.82, Z + 0.03], 0.028, O, 'glow', 0);
          }
          k.lo('#8d98a8', [0, 0.02, 0.04], 0.54, 0.04, 0.66, 0.02);
          for (let i = 0; i < 5; i++) k.lo('#59637a', [0, 0.042, 0.06 + i * 0.06], 0.4, 0.006, 0.02, 0.002);
          for (const s of [-1, 1]) rod(k, '#c3ced4', [[s * 0.045, 0.42, Z + 0.2], [s * 0.045, 0.36, Z + 0.24]], 0.018, 6);
          k.lo('#5b3a30', [0, 0.43, Z + 0.24], 0.15, 0.04, 0.08, 0.018);
          if (n < 3) (low(k, WHITE, [-0.2, 0.5, Z + 0.225], 0.055, 0.02, 1, 16, FLAT), tor(k, GOLD, [-0.2, 0.5, Z + 0.232], 0.055, 0.01, TAU, O, G, 0));
          rod(k, '#c3ced4', [[0.24, 0.44, Z + 0.2], [0.27, 0.36, Z + 0.27], [0.24, 0.2, Z + 0.3]], 0.014, 5);
        };
      return {
        still, Z,
        needle: n < 3 ? shape((k) => k.lo('#e8566f', [0, 0.018, 0], 0.01, 0.044, 0.008, 0.003)) : shape((k) => k.s('#ffe27a', O, [0.02, 0.02, 0.02], O, 'glow', 0)),
        foam: shape((k) => { for (let i = 0; i < 9; i++) k.s('#fff6e6', [cos(i * 2.4) * 0.03 * Math.sqrt(i), 0.02 + (i % 2) * 0.012, sin(i * 2.4) * 0.03 * Math.sqrt(i)], [0.055, 0.04, 0.055], O, 'lit', 0); }),
      };
    },
  };
  // the stoves are built into the counter: a door with a fire behind it, one ring on top
  const STOVE = [
    ,
    { plate: '#8d8580', trim: '#6b625e', front: '#a59a90', fire: '#ff9a4c' },
    { plate: '#4b5160', trim: '#2f3442', front: '#6a7080', fire: '#ff9a4c' },
    { plate: '#5a4a48', trim: '#ffb37e', front: '#c9764e', fire: '#ffc04c' },
    { plate: '#35505a', trim: '#fff3dc', front: '#5fb8a8', fire: '#ffb84c' },
    { plate: '#4a3a34', trim: '#fff0c0', front: '#e8b04a', fire: '#ff8a4c' },
    { plate: '#2b3160', trim: '#ffd98a', front: '#4a5490', fire: '#c8ff8a' },
  ];
  LOOK.stove = (n, C, tint) => {
    const { plate, trim, front: f0, fire } = STOVE[n],
      front = tint ? C.a : f0,
      d = 0.44;
    return {
      still(k) {
        k.lo(plate, [0, 0.03, 0], 0.98, 0.08, d * 2 - 0.02, 0.04);
        k.lo(front, [0, -0.53, d - 0.03], 0.98, 0.84, 0.13, 0.05);
        k.lo(trim, [0, -0.64, d + 0.04], 0.6, 0.4, 0.03, 0.05);
        k.lo(fire, [0, -0.66, d + 0.06], 0.44, 0.22, 0.02, 0.04, O, 'glow', 0);
        rod(k, trim, [[-0.24, -0.34, d + 0.09], [0.24, -0.34, d + 0.09]], 0.025, 6);
        if (n > 2) rod(k, trim, [[-0.45, 0.1, d - 0.02], [0.45, 0.1, d - 0.02]], 0.025, 6);
        if (n > 3) for (const x of [-0.46, 0.46]) rod(k, trim, [[x, 0.08, 0.06 - d], [x, 0.08, d - 0.06]], 0.025, 6);
        if (n > 4) for (const x of [-0.44, 0.44]) k.s(trim, [x, 0.12, d - 0.03], 0.055, O, G);
        if (n > 5) for (let i = 0; i < 7; i++) k.s('#e6ff9a', [-0.38 + ((i * 0.37) % 1) * 0.76, -0.88 + ((i * 0.61) % 1) * 0.7, d + 0.045], 0.018, O, 'glow', 0);
        low(k, '#2f3442', [0, 0.08, -0.02], 0.33, 0.03, 1, 18);
        k.add(GEO.tor(0.09), '#ff8a4c', [0, 0.09, -0.02], [0.24, 0.24, 0.12], FLAT, 'glow', 0);
        for (const x of [-0.3, 0.3]) low(k, '#fff3dc', [x, -0.16, d + 0.05], 0.045, 0.05, 1, 8, FLAT);
      },
    };
  };

  /* ---------- how they work ---------- */
  const PLATE = [0.2, 0.012, 0.17], // where the plate waits
    SMALL = 0.6;
  // the food leaves for its plate: from a place in the machine, in an arc, turning over once
  function hop(o, q, from, high = 0.5, spin = 1, s0 = 0.5) {
    const { food, f } = o,
      e = 1 - (1 - q) ** 1.4,
      z = f.scale.x || 1,
      s = lerp(s0, 1, smooth(0, 0.7, q)),
      land = q >= 1 ? 0 : 0;
    food.visible = q > 0;
    food.position.set(((from[0] - f.position.x) / z) * (1 - e), ((from[1] - f.position.y) / z) * (1 - e) + (4 * q * (1 - q) * high) / z + land, ((from[2] - f.position.z) / z) * (1 - e));
    food.rotation.x = q < 1 ? -TAU * spin * q : 0;
    food.scale.setScalar(s);
    const w = o.since; // it settles
    if (q >= 1 && w < 0.6) food.scale.set(1 + sin(w * 24) * 0.12 * (1 - w / 0.6), 1 - sin(w * 24) * 0.16 * (1 - w / 0.6), 1 + sin(w * 24) * 0.12 * (1 - w / 0.6));
  }
  const set = (f, [x, y, z] = PLATE, s = SMALL) => (f.position.set(x, y, z), f.scale.setScalar(s), (f.visible = true));
  const MOVE = {
    // it hums, rattles, whistles, and then pours itself
    kettle(p, o) {
      const { k, u, t, turned } = o,
        boil = smooth(0.08, 0.42, k) * (turned ? 0 : 1),
        tip = u < 1 ? smooth(0, 0.3, u) * (1 - smooth(0.75, 1, u)) : 0,
        jig = sin(t * 41) * 0.012 * boil;
      set(o.f);
      p.pot.position.set(-0.17 + jig - tip * (p.n === 2 ? 0.19 : 0.1), 0.05 + tip * 0.48 + Math.abs(sin(t * 17)) * 0.022 * boil, -0.14 + tip * 0.26);
      p.pot.rotation.set(0, 0, -tip * 0.82 + sin(t * 23) * 0.035 * boil);
      const c = cos(p.pot.rotation.z),
        s = sin(p.pot.rotation.z);
      p.lid.position.set(p.pot.position.x - s * p.top, p.pot.position.y + c * p.top + Math.abs(sin(t * 19)) * 0.055 * boil, p.pot.position.z);
      p.lid.rotation.z = p.pot.rotation.z + sin(t * 27) * 0.2 * boil;
      // the drink runs into the cup
      const run = turned && u > 0.28 && u < 0.82;
      p.stream.visible = run;
      if (run) {
        p.stream.position.set(0.2, 0.5, 0.17);
        p.stream.scale.set(1 + sin(t * 40) * 0.2, 0.36, 1);
      }
      const full = turned ? smooth(0.3, 0.8, u) : 0;
      o.food.visible = full > 0;
      o.food.scale.set(1, 0.2 + 0.8 * full, 1);
    },
    // somebody is knocking in there... out it hops
    jar(p, o) {
      const { k, u, t, turned } = o,
        knock = turned ? 0 : smooth(0.06, 0.42, k) * Math.max(0, sin(t * 6.3)) ** 0.5,
        up = turned ? (u < 1 ? smooth(0, 0.18, u) * (1 - smooth(0.75, 1, u)) : 0) : 0,
        peek = turned ? 0 : smooth(0.4, 0.46, k) * (0.5 + 0.5 * sin(t * 5));
      set(o.f);
      p.lid.position.set(-0.16 + sin(t * 37) * 0.012 * knock - up * 0.26, p.top + Math.abs(sin(t * 21)) * 0.04 * knock + peek * 0.09 + sin(up * 2) * 0.36, -0.15);
      p.lid.rotation.z = sin(t * 29) * 0.09 * knock + peek * 0.16 + up * 0.9;
      if (!turned && peek > 0.05) {
        // it has a look first
        const f = o.f,
          z = f.scale.x;
        o.food.visible = true;
        o.food.position.set((-0.16 - f.position.x) / z, (p.top - 0.13 + peek * 0.1) / z, (-0.15 - f.position.z) / z);
        o.food.rotation.set(0.5, 0, 0);
        o.food.scale.setScalar(0.5);
      } else hop(o, turned ? smooth(0.08, 0.85, u) : 0, [-0.16, p.top - 0.1, -0.15], 0.6, 1, 0.5);
    },
    // in they go, down goes the lever, tick tick tick, and up they fly
    toaster(p, o) {
      const { k, u, t, turned } = o,
        inn = smooth(0.0, 0.1, k),
        down = turned ? 1 - smooth(0, 0.08, u) : smooth(0.1, 0.15, k),
        hot = smooth(0.12, 0.35, k) * (turned ? 1 - smooth(0, 0.5, u) : 1),
        eager = turned ? 0 : smooth(0.38, 0.44, k);
      set(o.f);
      p.bread.visible = !turned;
      p.bread.position.set(sin(t * 45) * 0.006 * eager, p.top + 0.42 * (1 - inn) + 0.05 - down * 0.1 + Math.abs(sin(t * 16)) * 0.03 * eager, p.Z);
      p.glow.visible = hot > 0.02;
      p.glow.position.set(0, p.top + 0.002, p.Z);
      p.glow.scale.setScalar(0.98 + sin(t * 9) * 0.02);
      p.lever.position.set(0.32, 0.26 - down * 0.15 + sin(t * 45) * 0.008 * eager, p.Z);
      hop(o, turned ? smooth(0, 0.8, u) : 0, [0, p.top, p.Z], 0.85, 2, 0.45);
    },
    // it swells behind the window, and slides out all golden
    oven(p, o) {
      const { k, u, t, turned } = o,
        open = turned ? smooth(0, 0.2, u) * (1 - smooth(0.7, 1, u)) : 0,
        eager = turned ? 0 : smooth(0.4, 0.46, k);
      set(o.f);
      p.glow.position.set(0, 0, p.F + 0.012);
      p.door.position.set(0, 0.08, p.F + 0.035);
      p.door.rotation.x = open * 1.45 + Math.max(0, sin(t * 26)) * 0.035 * eager;
      if (!turned) {
        const f = o.f,
          z = f.scale.x,
          rise = smooth(0.05, 0.42, k);
        o.food.visible = true;
        o.food.position.set((0 - f.position.x) / z, (0.105 - f.position.y) / z, (p.F + 0.03 - f.position.z) / z);
        o.food.rotation.set(0, 0, 0);
        const pf = 1 + sin(t * 6) * 0.03;
        o.food.scale.set((0.72 + 0.12 * rise) / pf, (0.22 + 0.5 * rise) * pf, 0.16);
      } else hop(o, smooth(0.14, 0.85, u), [0, 0.12, p.F + 0.05], 0.42, 0, 0.7);
    },
    // brrrr. It wobbles, the lid wants off, and then it pours
    blender(p, o) {
      const { k, u, t, turned } = o,
        whirl = smooth(0.14, 0.24, k) * (turned ? 0 : 1),
        tip = u < 1 && turned ? smooth(0, 0.3, u) * (1 - smooth(0.78, 1, u)) : 0,
        full = turned ? 1 - smooth(0.32, 0.8, u) : smooth(0.03, 0.2, k),
        w = whirl * (0.6 + 0.4 * smooth(0.38, 0.44, k));
      set(o.f);
      p.cup.position.set(p.X + sin(t * 47) * 0.014 * w - tip * 0.02, 0.17 + tip * 0.3, p.Z + cos(t * 39) * 0.01 * w + tip * 0.32);
      p.cup.rotation.z = sin(t * 33) * 0.05 * w - tip * 1.25;
      const s = sin(p.cup.rotation.z),
        c = cos(p.cup.rotation.z),
        put = (m, y) => (m.position.set(p.cup.position.x - s * y, p.cup.position.y + c * y, p.cup.position.z), (m.rotation.z = p.cup.rotation.z));
      put(p.lid, 0.37 + Math.abs(sin(t * 24)) * 0.05 * w);
      p.lid.rotation.z += sin(t * 31) * 0.12 * w;
      p.lid.visible = !(turned && u > 0.2 && u < 0.85);
      put(p.mix, 0.02);
      p.mix.visible = full > 0.02;
      p.mix.scale.set(0.98, Math.max(0.02, 0.3 * full), 0.98);
      put(p.swirl, 0.05 + 0.24 * full);
      p.swirl.visible = whirl > 0.1;
      p.swirl.rotation.y = -t * 19;
      const run = turned && u > 0.3 && u < 0.8;
      p.stream.visible = run;
      if (run) p.stream.position.set(0.2, 0.46, 0.17), p.stream.scale.set(1.5, 0.36, 1.5);
      const got = turned ? smooth(0.32, 0.82, u) : 0;
      // the glass is put down first
      const down = turned ? smooth(0.02, 0.26, u) : 0;
      o.f.visible = down > 0.02;
      o.f.scale.setScalar(SMALL * Math.max(0.01, down));
      o.food.visible = got > 0;
      o.food.scale.set(1, 0.15 + 0.85 * got, 1);
    },
    // round and round and round, higher and higher, and oh dear, it leans
    icer(p, o) {
      const { k, u, t, turned } = o,
        run = turned ? 0 : smooth(0.05, 0.1, k) * (1 - smooth(0.4, 0.43, k)),
        grow = smooth(0.06, 0.42, k),
        lean = turned ? Math.exp(-u * 4) * sin(u * 22) * 0.3 : smooth(0.3, 0.44, k) * sin(t * 5.5) * 0.3;
      set(o.f, [0, 0.04, 0.12], 0.62);
      p.lever.position.set(0.2, 0.5, p.Z + 0.2);
      p.lever.rotation.x = run * 1.1;
      p.drip.visible = run > 0.3;
      p.drip.position.set(0, 0.14 + grow * 0.2, p.Z + 0.24 + 0.05 * sin(t * 9) * 0.3);
      p.drip.scale.set(1, Math.max(0.05, 0.3 - grow * 0.2), 1);
      const { food } = o;
      food.visible = grow > 0.02;
      food.rotation.set(0, turned ? u * TAU : t * 5 * run, lean);
      const pop = turned && u < 1 ? wave(u) : 0;
      food.position.y = pop * 0.35;
      food.scale.set(0.55 + 0.45 * grow + pop * 0.1, 0.12 + 0.88 * grow + sin(t * 10) * 0.04 * run, 0.55 + 0.45 * grow + pop * 0.1);
    },
    // hiss, drip, and a hat of foam that would like to be a picture
    coffee(p, o) {
      const { k, u, t, turned } = o,
        run = turned ? 0 : smooth(0.05, 0.1, k) * (1 - smooth(0.38, 0.42, k)),
        puffs = turned ? 1 - smooth(0, 0.35, u) : smooth(0.26, 0.44, k);
      set(o.f, [0, 0.045, 0.14], 0.6);
      p.drip.visible = run > 0.3;
      p.drip.position.set(0, 0.2, p.Z + 0.25);
      p.drip.scale.set(1 + sin(t * 37) * 0.2, 0.18, 1);
      if (p.n < 3) p.needle.position.set(-0.2, 0.5, p.Z + 0.24), (p.needle.rotation.z = 1.2 - smooth(0, 0.42, k) * 2.4 * (turned ? 0.4 : 1) + sin(t * 30) * 0.1 * run);
      else p.needle.position.set(cos(t * 6) * 0.05, 0.82, p.Z + 0.03 + sin(t * 6) * 0.05);
      p.foam.visible = puffs > 0.02;
      p.foam.position.set(0, 0.24, 0.14);
      p.foam.scale.set(0.7 + puffs * 0.8, (0.4 + puffs * 1.7) * (1 + sin(t * 8) * 0.08), 0.7 + puffs * 0.8);
      const got = turned ? smooth(0.1, 0.6, u) : 0;
      o.food.visible = turned && got > 0;
      o.food.scale.set(1, 0.5 + 0.5 * got + (u < 1 ? wave(u) * 0.35 : 0), 1);
      o.f.rotation.y = turned ? (1 - smooth(0, 1, u)) * -TAU : 0;
      o.f.position.x = run * sin(t * 43) * 0.004;
    },
  };

  // What one dish does more than its appliance does for all: OWN[dish] = { make() gives its extra tools, move(tools, parts, o) runs after MOVE each frame }.
  // It may move the appliance's own parts too, but only what MOVE sets again by itself. All in the appliance's space; o as in MOVE. See brews.js.
  const OWN = {};
  // as big as its place allows; the stove is part of the counter
  const SIZE = { stove: 1, oven: 1.24, icer: 1.24, coffee: 1.2 };
  /* ---------- one of them on the counter ---------- */
  const WET = { coffee: '#6b4228', tea: '#cf8038', chai: '#c98a58', moonmilk: '#b7a9f0', lemonade: '#ffe05c', smoothie: '#c0528a', blossom: '#ffc0d2', shake: '#f8a2b8', coconut: '#7fd8d2' },
    RUNS = { kettle: ['stream'], blender: ['mix', 'swirl', 'stream'], icer: ['drip'], coffee: ['drip'] },
    WETS = {
      stream: (k, c) => k.c(c, [0, -0.5, 0], 0.013, 1, 1, O, G, 0),
      mix: (k, c) => k.c(c, [0, 0.5, 0], 0.142, 1, 1.12, O, G, 0),
      swirl: (k, c) => (tor(k, c, O, 0.09, 0.02, 4.4, FLAT, G, 0), tor(k, c, [0, 0.02, 0], 0.045, 0.016, 4, FLAT, G, 0)),
      drip: (k, c, kit) => (kit === 'icer' ? k.c(c, [0, 0.5, 0], 0.035, 1, 0.8, O, 'lit', 0) : [-0.045, 0.045].forEach((x) => k.c(c, [x, 0.5, 0], 0.011, 1, 1, O, G, 0))),
    };
  const BY = {};
  for (const u of UPGRADES) if (u.kit) BY[u.id] = u;
  const looks = (id, tint) => {
    const { kit, make } = BY[id];
    return LOOK[kit](make, pal(COLOURS[tint] || COLOURS[FIRST[kit]] || '#888888'), tint);
  };
  // all of it at rest, drawn into somebody's kit
  function still(k, id, tint) {
    const { kit } = BY[id],
      L = looks(id, tint);
    L.still(k);
  }
  // { g, start(dish), stop(), move(o) }: a body that stands there, and what moves while it works
  function unit(id, tint) {
    const { kit, make } = BY[id],
      g = new THREE.Group(),
      L = looks(id, tint),
      body = shape(L.still),
      parts = { ...L, n: make };
    delete parts.still;
    g.add(body);
    const size = SIZE[kit] || 1.34;
    const moving = Object.values(parts).filter((p) => p?.isObject3D);
    for (const m of moving) g.add(m);
    // what runs and whirls has the colour of the dish
    const paint = (L) => {
      for (const n of RUNS[kit] || []) {
        if (parts[n]) g.remove(parts[n]), parts[n].traverse((q) => q.geometry?.dispose());
        g.add((parts[n] = shape((k) => WETS[n](k, L[n], kit))));
      }
    };
    paint({ mix: '#ffffff', swirl: '#ffffff', stream: '#ffffff', drip: '#ffffff' });
    // what is on it now
    let on = null;
    const rest = { k: 0, u: 1, t: 0, turned: false, since: 9, f: new THREE.Group(), food: new THREE.Group() };
    const idle = () => {
      if (kit === 'stove') return;
      MOVE[kit](parts, rest);
      for (const n of ['stream', 'drip', 'bread', 'glow', 'mix', 'swirl', 'foam']) if (parts[n]) parts[n].visible = false;
    };
    idle();
    const one = {
      g, id, kit, size,
      start(dish) {
        one.stop();
        if (kit === 'stove') {
          on = Cooking.start(dish);
          on.g.position.set(0, 0.1, -0.02);
          g.add(on.g);
        } else {
          const how = Cooking.HOW[dish] || Cooking.HOW.toast,
            C = how[1],
            f = food3(dish),
            food = f.userData.food;
          const crumbs = kit === 'oven' || kit === 'jar' || kit === 'toaster' ? [] : [0, 1, 2, 3, 4].map((i) => shape((k) => ball(k, C[i % 3], O, [0.045, 0.036, 0.04])));
          const bad = shape((k) => {
            if (kit === 'icer') {
              // it has melted
              for (let i = 0; i < 7; i++) k.add(GEO.cyl(1, 16), C[i % 2], [cos(i) * 0.1, 0.035 + i * 0.004, sin(i * 1.4) * 0.08], [0.15 - i * 0.01, 0.012, 0.13], O, G, 0);
            } else {
              const [a, b] = kit === 'jar' ? ['#8a6a4a', '#a5835c'] : kit === 'blender' ? ['#8a7a6a', '#a59a80'] : ['#3a3038', '#554450'];
              for (let i = 0; i < 6; i++) ball(k, i % 2 ? a : b, [cos(i) * 0.07, 0.07 + (i % 3) * 0.03, sin(i * 1.2) * 0.06], [0.08, 0.055, 0.075]);
            }
          });
          paint({ mix: WET[dish] || C[0], swirl: mixc(WET[dish] || C[0], '#ffffff', 0.5), stream: WET[dish] || C[0], drip: kit === 'coffee' ? '#6b4228' : C[0] });
          g.add(f, bad, ...crumbs);
          bad.position.set(...(kit === 'icer' ? [0, 0.03, 0.12] : kit === 'coffee' ? [0, 0.22, 0.14] : PLATE));
          const extra = OWN[dish]?.make() || {};
          for (const m of Object.values(extra)) g.add(m);
          on = { dish, f, food, crumbs, bad, extra, landed: 0 };
        }
        on.dish = dish;
      },
      stop() {
        if (!on) return;
        if (kit === 'stove') g.remove(on.g), on.gone();
        else {
          g.remove(on.f, on.bad, ...on.crumbs);
          g.remove(...Object.values(on.extra));
          for (const o of [on.bad, ...on.crumbs, ...Object.values(on.extra)]) o.traverse((q) => q.geometry?.dispose());
          idle();
        }
        on = null;
      },
      get dish() { return on?.dish; },
      move({ k, flip, burnt, t }) {
        if (!on) return;
        if (kit === 'stove') return on.move({ k, flip, burnt, t });
        const turned = flip !== undefined;
        const o = { k, u: turned ? Math.min(1, flip / 0.95) : 1, turned, burnt: !!burnt, t, since: turned ? flip - 0.95 : 0, f: on.f, food: on.food, bad: on.bad };
        MOVE[kit](parts, o);
        OWN[on.dish]?.move(on.extra, parts, o);
        on.bad.visible = !!burnt;
        if (burnt) on.food.visible = false;
        const top = kit === 'kettle' ? [-0.17, 0.4, -0.14] : kit === 'blender' ? [parts.X, 0.5, parts.Z] : [0, 0.75, parts.Z];
        on.crumbs.forEach((m, i) => {
          const q = clamp((k - i * 0.03) / 0.12, 0, 1);
          m.visible = q > 0 && q < 1;
          m.position.set(top[0] + (1 - q) * (i % 2 ? 0.4 : -0.4) * (0.6 + i * 0.1), top[1] + 4 * q * (1 - q) * 0.4, top[2] + (1 - q) * -0.15);
          m.rotation.set(q * 6, i, q * 4);
        });
      },
      gone() {
        one.stop();
        g.removeFromParent();
        g.traverse((q) => q.geometry && !q.userData.keep && q.geometry.dispose());
      },
    };
    return one;
  }
  // how far to push each into the middle of its portrait
  const PIC = { kettle: 0.12, jar: 0.16, blender: 0.13 };
  return { COLOURS, FIRST, BY, PIC, unit, still, looks, LOOK, MOVE, OWN };
})();
