// Two more dishes from the ice cream machine, as in shakes.js: how they look (FOOD3) and what each does by itself while the machine works (Kitchen.OWN).
{
  const { group, shape, ball } = Cooking.bits,
    { plate, dab } = BITS,
    G = 'gloss',
    O = [0, 0, 0],
    FLAT = [Math.PI / 2, 0, 0],
    sin = Math.sin,
    cos = Math.cos,
    PI = Math.PI,
    AT = [0, 0.04, 0.12], // where MOVE.icer in kitchen.js puts the dish, and how small it is there
    SMALL = 0.62,
    many = (n, draw) => group(...Array.from({ length: n }, (_, i) => shape((k) => draw(k, i)))),
    pop = (q) => (q <= 0 ? 0 : q >= 1 ? 1 : 1 + 2.2 * (q - 1) ** 3 + 1.2 * (q - 1) ** 2), // it springs a little past its size
    part = (e, a, l) => clamp((e - a) / l, 0, 1),
    big = (m, s) => ((m.visible = s > 0.01), m.scale.setScalar(Math.max(0.01, s))),
    // a crumb of colour: hardly any triangles
    bit = (k, c, p, r, turn = O) => k.add(GEO.sph(6, 4), c, p, r, turn, G, 0),
    // a skin over nu by nv points; ring: the last column meets the first; its outside looks away from the point c
    skin = (nu, nv, ring, c, f) => {
      const P = [],
        I = [],
        g = new THREE.BufferGeometry(),
        W = ring ? nu : nu + 1;
      for (let j = 0; j <= nv; j++) for (let i = 0; i < W; i++) P.push(...f(i / nu, j / nv));
      for (let j = 0; j < nv; j++)
        for (let i = 0; i < nu; i++) {
          const a = j * W + i,
            b = j * W + ((i + 1) % W);
          I.push(a, b, a + W, b, b + W, a + W);
        }
      g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
      g.setIndex(I);
      g.computeVertexNormals();
      const N = g.attributes.normal.array;
      let d = 0;
      for (let i = 0; i < P.length; i++) d += N[i] * (P[i] - c[i % 3]);
      if (d < 0) {
        for (let i = 0; i < I.length; i += 3) [I[i], I[i + 1]] = [I[i + 1], I[i]];
        g.setIndex(I);
        for (let i = 0; i < N.length; i++) N[i] *= -1;
      }
      return g;
    },
    // a tube that ends in a point
    tentacle = (pts, r0, r1, n = 14) => {
      const C = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))),
        g = new THREE.TubeGeometry(C, n, 1, 7),
        p = g.attributes.position,
        c = new THREE.Vector3(),
        v = new THREE.Vector3();
      for (let i = 0; i < p.count; i++) {
        const u = Math.floor(i / 8) / n;
        C.getPointAt(u, c);
        v.fromBufferAttribute(p, i).sub(c).multiplyScalar(lerp(r0, r1, u)).add(c);
        p.setXYZ(i, v.x, v.y, v.z);
      }
      return g;
    };

  /* ---------- shipwreck sundae: a chocolate ship runs aground on the ice cream, and a strawberry kraken gives it a hug ---------- */
  const SEA = 0.2, // how high the sea stands in its bowl
    PINK = '#ff93a9',
    DEEP = '#f0708c',
    // a scoop with its ragged foot
    scoop = (k, c, r, n = 8) => {
      k.s(c, [0, r * 0.45, 0], [r, r * 0.95, r], O, G, 0.12);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU + 0.3;
        k.add(GEO.sph(7, 5), c, [sin(a) * r * 0.9, r * (0.08 + (i % 3) * 0.05), cos(a) * r * 0.9], [r * 0.32, r * 0.24, r * 0.3], [0, a, 0], G, 0);
      }
    },
    sea = (k) => {
      k.c('#45b5cb', O, 0.292, 0.03, 1, O, G, 0);
      k.t('#8fdbe2', [0, 0.012, 0], 0.245, 0.07, TAU, FLAT, G);
      for (let i = 0; i < 11; i++) {
        // small waves all the way round
        const a = i * 0.571;
        bit(k, i % 3 ? '#ffffff' : '#c8f0f2', [sin(a) * 0.255, 0.018, cos(a) * 0.255], [0.047 + (i % 3) * 0.008, 0.025, 0.027], [0, a, 0.1]);
      }
    },
    REEF = [[0.13, SEA, 0.02, 0.135, '#fff8e2'], [-0.1, SEA + 0.01, -0.12, 0.135, '#fff8e2']],
    reef = (k, i) => {
      const [, , , r, c] = REEF[i];
      scoop(k, c, r);
      for (let n = 0; n < 6; n++) {
        // splinters of chocolate
        const a = n * 1.1 - 0.9 + i,
          h = 0.5 + (n % 3) * 0.13;
        k.add(GEO.box(0.026, 0.011, 0.014, 0.003, 1), '#6b3a28', [sin(a) * r * 0.86, r * h * 1.3, cos(a) * r * 0.86], 1, [0.5, a * 2, 0.4], G, 0);
      }
    },
    HUG = [-0.12, SEA + 0.005, 0.12], // where the kraken sits
    KR = 0.142,
    kraken = (k) => {
      scoop(k, PINK, KR, 9);
      for (const [a, h, s] of [[-0.75, 0.95, 1], [-1.05, 0.7, 0.7], [0.95, 1.05, 0.8]]) bit(k, '#ffb8c6', [sin(a) * KR * 0.85, KR * h, cos(a) * KR * 0.85], [0.022 * s, 0.018 * s, 0.01], [-0.5, a, 0]);
      for (const s of [-1, 1]) {
        k.e('#43283a', [s * 0.048, 0.088, 0.131], [0.0165, 0.022, 0.01], [-0.12, s * 0.35, 0], G, 0);
        k.e('#ffffff', [s * 0.048 + 0.006, 0.096, 0.1405], [0.006, 0.007, 0.004], O, 'glow', 0);
        k.e('#ff6f8c', [s * 0.088, 0.06, 0.112], [0.02, 0.012, 0.008], [0, s * 0.7, 0], G, 0);
      }
      k.add(GEO.tor(0.25, PI, 8), '#43283a', [0, 0.071, 0.14], [0.015, 0.013, 0.012], [0, 0, PI], G, 0);
    },
    // its arms: where each begins, and the way it goes from there
    ARMS = [
      [[-0.245, SEA, 0.12], [[0, 0, 0], [-0.045, 0.07, 0.01], [-0.055, 0.16, 0.01], [-0.01, 0.225, 0.02], [0.035, 0.195, 0.03]]],
      [[0.03, SEA - 0.01, 0.215], [[0, 0, 0], [0.05, 0.075, 0.015], [0.075, 0.17, -0.02], [0.065, 0.235, -0.09], [0.045, 0.235, -0.16]]],
      [[0.19, SEA - 0.01, 0.16], [[0, 0, 0], [0.05, 0.08, 0.02], [0.06, 0.17, -0.02], [0.015, 0.245, -0.075], [-0.03, 0.235, -0.12]]],
      [[-0.09, SEA - 0.005, 0.262], [[0, 0, 0], [0.035, 0.035, 0.03], [0.09, 0.05, 0.02], [0.115, 0.025, -0.005], [0.09, 0.012, -0.012]]],
    ],
    arm = (k, i) => {
      const P = ARMS[i][1],
        C = new THREE.CatmullRomCurve3(P.map((p) => new THREE.Vector3(...p)));
      k.add(tentacle(P, 0.032, 0.013), PINK, O, 1, O, G, 0.1);
      k.e(PINK, P[4], 0.0165, O, G, 0);
      for (let n = 0; n < 5; n++) {
        // suckers on the side that shows
        const u = 0.12 + n * 0.17,
          q = C.getPointAt(u),
          r = lerp(0.032, 0.013, u);
        bit(k, '#ffd3dc', [q.x, q.y + r * 0.25, q.z + r * 0.85], [r * 0.42, r * 0.42, r * 0.3]);
      }
    },
    // the ship, its bow towards +x; h: across, -1..1, and round the bottom
    wide = (u) => (u > 0.42 ? 0.096 * Math.sqrt(Math.max(0, 1 - ((u - 0.42) / 0.58) ** 2)) : 0.096 - 0.03 * ((0.42 - u) / 0.42) ** 2),
    top = (u) => 0.03 + 0.09 * Math.abs(u - 0.4) ** 1.6 * 2,
    hull = (u, a, s = 1) => [lerp(-0.2, 0.24, u) + 0.06 * u * u * (1 - cos(a) * s), top(u) - (0.135 - 0.035 * u * u) * cos(a) * s, wide(u) * sin(a) * s],
    MAST = [0.0, 0.02, 0.0],
    HIGH = 0.37,
    ship = (k) => {
      const IN = [0, -0.02, 0];
      for (const s of [-1, 1])
        for (const [i, c] of ['#5e3324', '#7d4a32', '#6b3a28', '#8a5338'].entries()) k.add(skin(12, 2, false, IN, (u, v) => hull(u, (s * (i + v) * PI) / 8, i % 2 ? 1.025 : 1)), c, O, 1, O, G, 0);
      k.add(skin(8, 1, false, IN, (u, v) => hull(0, (u - 0.5) * PI, 1 - v * 0.98)), '#6b3a28', O, 1, O, G, 0);
      k.add(skin(2, 12, false, [0, -1, 0], (u, v) => [lerp(-0.2, 0.24, v) + 0.045 * v * v, top(v) - 0.018, wide(v) * (u * 2 - 1)]), '#e9bb78', O, 1, O, G, 0);
      for (const [u, w] of [[0.18, 0], [0.34, 0], [0.62, 0], [0.76, 0]]) k.lo('#c98f4e', [lerp(-0.2, 0.24, u) + 0.045 * u * u, top(u) - 0.016, w], 0.006, 0.005, wide(u) * 1.8, 0.002, O, G, 0);
      for (const s of [-1, 1]) k.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([0, 0.2, 0.42, 0.65, 0.84, 0.95, 1].map((u) => new THREE.Vector3(...hull(u, (s * PI) / 2)))), 14, 0.013, 6), '#ffd890', O, 1, O, G, 0);
      k.cap('#ffd890', [0.325, 0.105, 0], 0.011, 0.11, [0, 0, -1.05], G); // the bowsprit
      k.e('#f2c25a', [0.383, 0.139, 0], 0.017, O, G, 0);
      for (let i = 0; i < 3; i++) {
        // portholes of icing on the side you see
        const u = 0.3 + i * 0.2,
          p = hull(u, 1.12, 1.03);
        k.push(p[0], p[1], p[2], (u - 0.42) * 0.9, 1, 0.45);
        k.c('#ffe6b0', O, 0.026, 0.006, 1, FLAT, G, 0);
        k.c('#8fe0e6', O, 0.017, 0.012, 1, FLAT, G, 0);
        k.pop();
      }
      k.cap('#e2ab62', [MAST[0], MAST[1] + HIGH / 2, 0], 0.0145, HIGH - 0.02, O, G);
      k.c('#c98a4c', [0, MAST[1] + HIGH - 0.045, 0], 0.035, 0.03, 0.75, [PI, 0, 0], G, 0); // the crow's nest, and the cherry sits in it
    },
    sail = (k) => {
      // it hangs on the mast and has seen better days; 0 is its lowest corner
      const S = [[0.02, 0], [0.17, 0.012], [0.146, 0.045], [0.152, 0.07], [0.114, 0.082], [0.02, 0.255]];
      k.shape('#fffaf0', S, 0.006, O, O, G, 0.004);
      k.shape('#f2708c', [[0.02, 0.105], [0.099, 0.105], [0.084, 0.135], [0.02, 0.135]], 0.012, O, O, G, 0.003);
      k.shape('#f2708c', [[0.02, 0.178], [0.06, 0.178], [0.046, 0.206], [0.02, 0.206]], 0.012, O, O, G, 0.003);
      k.cap('#e2ab62', [0.09, -0.008, 0], 0.009, 0.16, [0, 0, PI / 2 + 0.07], G);
    },
    cherry = (k) => {
      k.s('#e5304a', O, [0.046, 0.044, 0.046], O, G, 0.1);
      k.add(tentacle([[0, 0.035, 0], [0.012, 0.075, 0], [0.04, 0.115, 0]], 0.006, 0.005, 6), '#6f9a4a', O, 1, O, G, 0);
      k.e('#ffffff', [-0.016, 0.02, 0.035], [0.01, 0.007, 0.005], [0, -0.4, 0.5], G, 0);
    },
    AGROUND = [0.075, 0.345, -0.005], // how the ship lies there: place, and its turns round y and z
    YAW = -0.22,
    TILT = 0.42,
    onShip = (() => {
      const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0, YAW, TILT));
      return (x, y, z) => new THREE.Vector3(x, y, z).applyMatrix4(m).add(new THREE.Vector3(...AGROUND));
    })(),
    CHERRY = onShip(0, MAST[1] + HIGH - 0.002, 0),
    loot = (k) => {
      // a chocolate coin and a wafer barrel wash ashore
      k.push(0.09, SEA + 0.032, 0.258, 0.2, 1, -0.55, 0.15);
      k.c('#f5c24e', O, 0.04, 0.014, 1, FLAT, G, 0);
      k.c('#ffe08a', O, 0.031, 0.019, 1, FLAT, G, 0);
      k.k('#fff0bc', [0, 0, 0.012], 0.013, 0.01, FLAT, G);
      k.pop();
      k.push(0.245, SEA + 0.03, 0.09, 0.7, 1, 0, 1.25);
      k.lathe('#d99a54', [[0, -0.045], [0.028, -0.045], [0.037, 0], [0.028, 0.045], [0, 0.045]], O, 1, G);
      for (const y of [-0.024, 0.024]) k.c('#8a5338', [0, y, 0], 0.0365, 0.01, 1, O, G, 0);
      k.pop();
    };

  /* ---------- rainbow lollies: three of them on a cloud ---------- */
  const BOW = ['#f4626c', '#ff9f4e', '#ffd84e', '#7fd07a', '#5cb8ea', '#a98be6'],
    TALL = 0.33, // a lolly without its stick
    BAND = TALL / BOW.length,
    // one stripe, 0 at the foot of the lolly; the first is the rounded top. Two grooves run down its front
    band = (k, i) => {
      const y0 = TALL - (i + 1) * BAND,
        roof = i === 0,
        rows = roof ? 5 : 3;
      k.add(
        skin(24, rows, true, [0, y0 + BAND / 2, 0], (u, v) => {
          const a = u * TAU,
            c = cos(a),
            s = sin(a),
            r = roof ? Math.sqrt(Math.max(0.0004, 1 - v * v)) : 0.955 + 0.05 * sin(v * PI),
            x = Math.sign(c) * Math.abs(c) ** 0.55,
            z = Math.sign(s) * Math.abs(s) ** 0.6 * (1 - 0.2 * Math.max(0, cos(x * 7.6)) * (1 - x * x));
          return [x * 0.074 * r, y0 + v * BAND * (roof ? 1.12 : 1.02), z * 0.043 * (roof ? 0.35 + 0.65 * r : r)];
        }),
        BOW[i], O, 1, O, G, 0,
      );
      if (roof) dab(k, -0.034, y0 + 0.034, 0.034, 0.013, 0.007, [0, 0, 0.6]);
      else if (i === 1 || i === 2) k.e('#ffffff', [-0.055, y0 + BAND / 2, 0.034], [0.005, 0.021, 0.004], O, G, 0);
    },
    stick = (k) => (k.lo('#f0cf98', [0, -0.05, 0], 0.036, 0.17, 0.016, 0.008, O, G, 0.1), k.e('#f0cf98', [0, -0.135, 0], [0.018, 0.014, 0.008], O, G, 0)),
    lolly = (k, i) => {
      for (let n = 0; n < 6; n++) band(k, n);
      stick(k);
      // it begins to melt, no two alike
      k.e(BOW[5], [0.03 - i * 0.032, -0.006, 0.024], [0.013, 0.022, 0.012], O, G, 0);
      k.e(BOW[5], [-0.045 + i * 0.036, 0, 0.02], [0.012, 0.014, 0.012], O, G, 0);
    },
    // their feet on the cloud, how they lean, how big
    PLACE = [[-0.165, 0.235, -0.015, 0.34, 0.92], [0, 0.275, 0.035, -0.04, 1.08], [0.165, 0.235, -0.015, -0.34, 0.92]],
    ice = (k) => {
      k.s('#e4f7ff', [0, 0.13, 0], [0.2, 0.06, 0.16], O, G, 0);
      for (let i = 0; i < 13; i++) {
        const a = i * 2.4,
          r = 0.05 * Math.sqrt(i);
        k.lo(i % 3 ? '#f4fcff' : '#c6eaf8', [cos(a) * r, 0.175 + (i % 2) * 0.012, sin(a) * r * 0.8], 0.06, 0.05, 0.055, 0.013, [i, i * 2, i], G, 0);
      }
    },
    puffs = (k) => {
      // the cloud they stand on
      k.s('#dcebf8', [0, 0.055, 0], [0.3, 0.055, 0.22], O, 'lit', 0);
      for (const [x, y, z, r] of [[0, 0.1, 0.16, 0.115], [-0.17, 0.09, 0.115, 0.095], [0.17, 0.09, 0.115, 0.1], [-0.285, 0.085, 0.01, 0.085], [0.285, 0.085, 0.01, 0.082], [-0.19, 0.11, -0.11, 0.1], [0.19, 0.11, -0.11, 0.105], [0, 0.12, -0.15, 0.11]]) k.s('#ffffff', [x, y, z], [r, r * 0.88, r], O, 'lit', 0.16);
      for (const s of [-1, 1]) {
        k.add(GEO.tor(0.2, PI, 8), '#5a6a90', [s * 0.05, 0.112, 0.27], [0.017, 0.017, 0.014], [-0.1, s * 0.3, 0], G, 0); // it smiles with its eyes shut
        k.e('#ffb3c2', [s * 0.09, 0.083, 0.252], [0.02, 0.012, 0.008], [0, s * 0.6, 0], G, 0);
      }
      k.add(GEO.tor(0.25, PI, 8), '#5a6a90', [0, 0.092, 0.274], [0.012, 0.011, 0.012], [0, 0, PI], G, 0);
    };

  Object.assign(FOOD3, {
    sundae(k, b) {
      // a bowl with a rope round its rim
      b.lathe('#fff6e4', [[0, 0], [0.15, 0], [0.155, 0.025], [0.08, 0.045], [0.08, 0.065], [0.21, 0.105], [0.29, 0.165], [0.315, 0.225], [0.29, 0.225], [0.26, 0.17], [0, 0.12]], O, 1, G);
      b.lathe('#5b86c4', [[0.2135, 0.103], [0.2535, 0.13], [0.255, 0.137], [0.216, 0.112]], O, 1, G);
      for (let i = 0; i < 26; i++) b.add(GEO.sph(6, 5), i % 2 ? '#e6c48c' : '#f6dfae', [sin(i * 0.2417) * 0.306, 0.228, cos(i * 0.2417) * 0.306], [0.043, 0.02, 0.021], [0, i * 0.2417 + 0.28, 0], 'lit', 0);
      k.push(0, SEA, 0);
      sea(k);
      k.pop();
      REEF.forEach(([x, y, z], i) => (k.push(x, y, z), reef(k, i), k.pop()));
      k.push(...HUG);
      kraken(k);
      k.pop();
      k.push(...AGROUND, YAW, 1, 0, TILT);
      ship(k);
      k.push(0, 0.075, 0);
      sail(k);
      k.pop();
      k.pop();
      ARMS.forEach(([p], i) => (k.push(...p), arm(k, i), k.pop()));
      k.push(CHERRY.x, CHERRY.y, CHERRY.z);
      cherry(k);
      k.pop();
      loot(k);
    },
    lolly(k, b) {
      puffs(b);
      ice(k);
      PLACE.forEach(([x, y, z, a, s], i) => (k.push(x, y, z, 0, s, 0, a), lolly(k, i), k.pop()));
    },
  });

  /* ---------- how they are made ---------- */
  Object.assign(Kitchen.OWN, {
    // sea, rocks and something pink run out of the machine; then it looks about and waits.
    // The big moment: a ship leaps in over a wave and runs aground, the arms come up for a hug, and a cherry climbs to the crow's nest
    sundae: {
      make: () => {
        const all = group(shape(sea), many(2, reef), group(shape(kraken)), many(4, arm), group(shape(ship), shape(sail)), shape(cherry), shape(loot), many(9, (k, i) => ball(k, ['#ffffff', '#45b5cb', '#8fdbe2'][i % 3], O, 0.03)));
        all.position.set(...AT);
        all.scale.setScalar(SMALL);
        return { all, flow: many(3, (k, i) => k.c(['#45b5cb', '#fff8e2', PINK][i], [0, -0.5, 0], [0.022, 0.034, 0.034][i], 1, 0.85, O, G, 0)) };
      },
      move({ all, flow }, p, { k, u, t, turned, burnt, since, f, food, bad }) {
        const [water, rocks, pet, arms, boat, last, gold, drops] = all.children,
          e = turned ? (u < 1 ? u * 0.95 : 0.95 + since) : 0, // seconds since the tap
          CRASH = 0.5,
          READY = 1.5,
          full = turned ? 1 : smooth(0.03, 0.14, k);
        f.rotation.y = 0;
        food.position.y = 0;
        food.scale.set(1, 1, 1);
        food.rotation.set(0, 0, 0);
        food.visible = turned && !burnt && e >= READY;
        all.visible = !burnt && !food.visible;
        // melted: the sea has turned pink, and only the wreck looks out
        bad.position.set(AT[0], AT[1] + 0.105, AT[2]);
        bad.scale.set(0.68, 1, 0.68);
        if (burnt) {
          all.visible = true;
          for (const m of all.children) m.visible = m === boat;
          boat.position.set(0.05, 0.215, 0);
          boat.rotation.set(0.25, YAW, 0.95);
          boat.children[1].visible = false;
        }
        // three things come out, one after the other
        p.drip.visible = false;
        flow.children.forEach((m, i) => {
          const a = 0.035 + i * 0.125,
            on = turned ? 0 : smooth(a, a + 0.02, k) * (1 - smooth(a + 0.09, a + 0.11, k));
          m.visible = on > 0.02;
          m.position.set(sin(t * 9) * 0.006, 0.43, p.Z + 0.265);
          m.scale.set(on * (1 + sin(t * 29) * 0.08), 0.24 - i * 0.03, on * (1 + sin(t * 29) * 0.08));
        });
        if (burnt) return;
        const thud = Math.exp(-Math.max(0, e - CRASH) * 7) * (e > CRASH ? 1 : 0),
          jolt = sin((e - CRASH) * 34) * thud;
        water.visible = full > 0.02;
        water.position.set(0, lerp(0.13, SEA, full) + sin(t * 5) * 0.004, 0);
        water.scale.set(0.62 + 0.38 * full, 1, 0.62 + 0.38 * full);
        water.rotation.y = turned ? Math.max(0, READY - e) * 0.8 : -(k - 0.5) * 3 + 1.2;
        rocks.children.forEach((m, i) => {
          const q = turned ? 1 : smooth(0.16 + i * 0.04, 0.24 + i * 0.05, k),
            [x, y, z] = REEF[i];
          m.position.set(x, y - 0.05 * (1 - q), z);
          big(m, q);
          m.scale.y *= 1 - jolt * 0.1 + sin(q * PI) * 0.15;
        });
        // it rises out of the sea, looks left and right, and ducks when the ship comes
        const up = turned ? 1 : smooth(0.29, 0.4, k),
          wait = turned ? 0 : smooth(0.4, 0.45, k),
          duck = smooth(0.12, 0.4, e) * (1 - smooth(CRASH, CRASH + 0.18, e)),
          bob = Math.max(0, sin(t * 6)) * wait;
        pet.position.set(HUG[0], HUG[1] - 0.13 * (1 - up) + bob * 0.03, HUG[2]);
        big(pet, 0.35 + 0.65 * up);
        pet.visible = up > 0.03;
        pet.scale.y *= 1 + sin(up * PI) * 0.2 + bob * 0.07 - duck * 0.32 - jolt * 0.16;
        pet.rotation.set(0, sin(t * 2.6) * 0.5 * wait + duck * 0.7, sin(t * 6) * 0.05 * wait);
        // the ship: out of nothing on the right, over the top of a wave, down on the rocks
        const s = turned ? part(e, 0.06, CRASH - 0.06) : 0,
          in_ = 1 - s;
        boat.visible = s > 0;
        boat.position.set(AGROUND[0] + 0.62 * in_, AGROUND[1] + 0.18 * in_ + sin(s * PI) * 0.36, AGROUND[2] + 0.14 * in_);
        boat.rotation.set(sin(s * 9) * 0.12 * in_, YAW + PI * in_ ** 1.4 * 0.35, TILT + 0.35 * sin(s * TAU) * in_ + jolt * 0.16);
        big(boat, smooth(0, 0.25, s));
        const wind = pop(part(e, 0.16, 0.3));
        boat.children[1].position.set(0, 0.075, 0);
        boat.children[1].visible = wind > 0.02;
        boat.children[1].scale.set(Math.max(0.02, wind), Math.max(0.02, wind), 1);
        boat.children[1].rotation.y = sin(t * 9) * 0.16 * (1 - smooth(1, READY, e));
        arms.children.forEach((m, i) => {
          const q = turned ? part(e, 0.62 + i * 0.09, 0.24) : 0;
          m.position.set(...ARMS[i][0]);
          big(m, pop(q));
          m.rotation.set(-0.5 * (1 - q), (1 - q) * 1.2, sin(t * 12 + i) * 0.09 * (1 - smooth(1.05, READY, e)));
        });
        const hop = part(e, 0.92, 0.38);
        last.visible = hop > 0;
        big(last, Math.min(1, hop * 5));
        last.position.set(CHERRY.x + 0.4 * (1 - hop) ** 1.5, CHERRY.y + 4 * hop * (1 - hop) * 0.16 + 0.05 * (1 - hop), CHERRY.z);
        last.rotation.z = (1 - hop) * -7;
        big(gold, turned ? pop(part(e, CRASH + 0.08, 0.25)) : 0);
        gold.position.y = 0;
        // spray when it strikes; before that, bubbles where something breathes
        drops.children.forEach((m, i) => {
          const a = i * 0.7 + 0.2,
            q = turned ? part(e, CRASH - 0.02, 0.5) : (t * 1.3 + i * 0.37) % 1,
            calm = !turned && i < 3 && k > 0.24;
          m.visible = turned ? q > 0 && q < 1 : calm;
          if (turned) m.position.set(0.06 + cos(a) * (0.12 + q * 0.34), SEA + 0.06 + 4 * q * (1 - q) * (0.24 + (i % 3) * 0.08) - q * 0.1, 0.04 + sin(a) * (0.12 + q * 0.3)), m.scale.setScalar(1.25 - q * 0.8);
          else m.position.set(HUG[0] - 0.08 + i * 0.12, SEA + 0.02 + q * 0.03, HUG[2] + 0.13 - i * i * 0.012), m.scale.setScalar(0.25 + 0.5 * sin(q * PI));
        });
      },
    },
    // one colour after another fills the mould, a small cloud drifts over and snows on it until everything is ice.
    // The big moment: a rainbow goes up, three lollies leap out and turn over, and the cloud slips under them just in time
    lolly: {
      make: () => {
        const UP = [-0.185, 0, 0.185],
          all = group(
            // the mould, open in front
            group(
              shape((k) => {
                k.lo('#8fc4e2', [0, 0.2, -0.055], 0.62, 0.4, 0.05, 0.02, O, G);
                k.lo('#a9d6ec', [0, 0.02, 0], 0.64, 0.04, 0.16, 0.015, O, G);
                for (const x of [-0.3, -0.0925, 0.0925, 0.3]) k.lo('#bfe4f4', [x, 0.2, 0], 0.028, 0.4, 0.13, 0.012, O, G, 0.1);
                for (const s of [-1, 1]) k.lo('#6fa9cc', [s * 0.335, 0.27, 0], 0.05, 0.1, 0.06, 0.018, O, G);
              }),
              many(6, (k, i) => {
                for (const x of UP) k.push(x, 0, 0, 0, 1, 0, PI), k.push(0, -TALL + i * BAND, 0), band(k, i), k.pop(), k.pop();
              }),
              many(3, (k) => (k.push(0, 0, 0, 0, 1, 0, PI), stick(k), k.pop())),
              // rime on its edges
              shape((k) => {
                for (let i = 0; i < 17; i++) k.e('#ffffff', [-0.32 + i * 0.04, 0.402 + (i % 3) * 0.004, ((i * 5) % 7) * 0.012 - 0.045], [0.032, 0.018 + (i % 2) * 0.008, 0.026], O, 'lit', 0);
                for (const s of [-1, 1]) for (let i = 0; i < 4; i++) k.e('#ffffff', [s * 0.312, 0.05 + i * 0.09, 0.055], [0.018, 0.03 - i * 0.003, 0.014], O, 'lit', 0);
              }),
            ),
            many(3, lolly),
            shape(ice),
            many(9, (k) => k.e('#ffffff', O, 0.017, O, 'glow', 0)),
            shape((k) => BOW.slice(0, 5).forEach((c, i) => k.add(new THREE.TorusGeometry(0.52 - i * 0.042, 0.0225, 6, 24, PI), c, O, 1, O, G, 0))),
            // what is left when it stood too long
            group(
              shape((k) => {
                for (let i = 0; i < 6; i++) {
                  const r = 0.25 - i * 0.04;
                  k.add(GEO.cyl(1, 20), BOW[i], [sin(i * 2) * 0.012, 0.185 + i * 0.005, 0.01 + cos(i * 3) * 0.01], [r, 0.012, r * 0.8], O, G, 0);
                  for (let n = 0; n < 3; n++) k.e(BOW[i], [sin(i + n * 2.1) * r, 0.187 + i * 0.005, 0.01 + cos(i + n * 2.1) * r * 0.8], [0.045 - i * 0.004, 0.009, 0.035 - i * 0.003], O, G, 0);
                }
              }),
              shape((k) => [-1, 0, 1].forEach((i) => (k.push(i * 0.1, 0.27, 0.03 - i * i * 0.05, i, 1, 0.1, -i * 0.75 + 0.2), stick(k), k.pop()))),
            ),
          );
        all.position.set(...AT);
        all.scale.setScalar(SMALL);
        return { all, flow: many(6, (k, i) => k.c(BOW[i], [0, -0.5, 0], 0.024, 1, 0.85, O, G, 0)) };
      },
      move({ all, flow }, p, { k, u, t, turned, burnt, since, f, food, bad }) {
        const [mould, three, cubes, flakes, bow, left] = all.children,
          [box, bands, sticks, rime] = mould.children,
          e = turned ? (u < 1 ? u * 0.95 : 0.95 + since) : 0,
          READY = 1.5,
          LEAP = 0.12,
          cold = turned ? 1 : smooth(0.37, 0.46, k),
          FILL = 0.052; // a colour takes this long
        food.position.y = 0;
        food.scale.set(1, 1, 1);
        food.rotation.set(0, 0, 0);
        food.visible = turned && !burnt && e >= READY;
        p.drip.visible = false;
        // the dish is the cloud: it watches from the side, comes over to snow, and comes down in the end
        const down = burnt ? 1 : smooth(0.26, 0.62, e),
          aside = turned ? smooth(0, 0.16, e) : 0, // out of the way of what comes up
          over = smooth(0.34, 0.41, k),
          kick = (n) => (e > n ? Math.exp(-(e - n) * 11) : 0),
          soft = turned ? kick(0.74) + kick(0.86) + kick(0.98) : 0,
          air = 1 - down;
        f.position.set(AT[0] + lerp(0.31, 0, over * (1 - aside)) * air, lerp(lerp(0.5, 0.45, over) + sin(t * 3) * 0.014, AT[1], down), AT[2] + 0.1 * air + sin(down * PI) * 0.1);
        f.rotation.set(0, sin(t * 2) * 0.12 * air, sin(t * 3.3) * 0.05 * air);
        f.scale.setScalar(lerp(0.44, SMALL, down));
        f.scale.y *= 1 - soft * 0.2 + sin(t * 9) * 0.03 * over * air;
        f.scale.x *= 1 + soft * 0.08;
        flow.children.forEach((m, i) => {
          const a = 0.025 + i * FILL,
            on = turned ? 0 : smooth(a, a + 0.008, k) * (1 - smooth(a + FILL - 0.006, a + FILL + 0.004, k));
          m.visible = on > 0.02;
          m.position.set(sin(t * 9) * 0.006, 0.43, p.Z + 0.29);
          m.scale.set(on, 0.13, on);
        });
        bad.scale.setScalar(0.001); // it melts in six colours of its own
        left.visible = burnt;
        all.visible = burnt || !food.visible;
        mould.visible = three.visible = cubes.visible = flakes.visible = bow.visible = !burnt;
        if (burnt) return;
        // the mould shivers as it fills, and when it is ready it cannot keep still
        const gone = smooth(0.3, 0.5, e),
          shake = turned ? 0 : 0.25 + cold,
          crouch = turned ? sin(part(e, 0, LEAP) * PI) : 0;
        mould.visible = gone < 0.98;
        mould.position.set(sin(t * 41) * 0.005 * shake, 0, 0);
        mould.rotation.z = sin(t * 23) * 0.022 * cold * (turned ? 0 : 1);
        mould.scale.set(1 + crouch * 0.05, Math.max(0.02, (1 - crouch * 0.14) * (1 - gone)), 1 - gone * 0.5);
        box.visible = true;
        bands.children.forEach((m, i) => {
          const q = turned ? 1 : part(k, 0.03 + i * FILL, FILL);
          m.visible = q > 0.01 && !(turned && e > LEAP);
          m.position.y = 0.05 + i * BAND;
          m.scale.y = Math.max(0.02, q);
        });
        sticks.children.forEach((m, i) => {
          const q = turned ? 1 : part(k, 0.33 + i * 0.022, 0.035);
          m.visible = q > 0 && !(turned && e > LEAP);
          m.position.set((i - 1) * 0.185, 0.05 + TALL + 0.32 * (1 - q * q), 0);
        });
        rime.visible = cold > 0.02;
        rime.scale.set(1, 1, 1);
        rime.position.y = 0.4 * (1 - cold);
        rime.scale.y = Math.max(0.02, cold);
        // each jumps, turns over at the top, and comes down on its place
        three.children.forEach((m, i) => {
          const n = [0, 2, 1][i],
            q = part(e, LEAP + n * 0.03, 0.62 + n * 0.09),
            [x, y, z, a, s] = PLACE[i],
            sq = kick(0.74 + n * 0.12),
            h = q * q * (3 - 2 * q);
          m.visible = turned && e > LEAP;
          m.position.set(lerp((i - 1) * 0.185, x, h) + (i - 1) * sin(q * PI) * 0.28, lerp(0.05 + TALL, y, q) + 4 * q * (1 - q) * (0.6 + (i === 1) * 0.2), lerp(0, z, h) + sin(q * PI) * 0.3);
          m.rotation.order = 'ZYX'; // the outer two spin and tip over sideways, the big one somersaults
          m.rotation.set(i === 1 ? PI * (1 - h) * 3 : 0, i === 1 ? 0 : h * TAU, (i - 1) * PI * (1 - h) + a * h + sin((e - 0.74) * 30) * sq * 0.16);
          m.scale.set(lerp(1, s, q) * (1 + sq * 0.12), lerp(1, s, q) * (1 - sq * 0.16), lerp(1, s, q));
        });
        cubes.visible = down > 0.6;
        big(cubes, smooth(0.55, 1, down));
        // snow under the cloud, then stars of ice where they land
        flakes.children.forEach((m, i) => {
          if (!turned) {
            const q = (t * 0.9 + i * 0.111) % 1;
            m.visible = cold > 0.1;
            m.position.set(sin(i * 2.4) * 0.26 + sin(t * 3 + i) * 0.02, lerp(0.68, 0.42, q), 0.14 + cos(i * 2.4) * 0.09);
            m.scale.setScalar(sin(q * PI) * 0.95 + 0.1);
          } else {
            const q = part(e, 0.74 + (i % 3) * 0.12, 0.42),
              a = i * 0.7;
            m.visible = q > 0 && q < 1;
            m.position.set(((i % 3) - 1) * 0.16 + cos(a) * q * 0.2, 0.22 + 4 * q * (0.85 - q) * 0.22, 0.12 + Math.abs(sin(a)) * q * 0.2);
            m.scale.setScalar(1.3 - q);
          }
        });
        // the rainbow behind it all
        const arch = pop(part(e, 0.14, 0.34)) * (1 - smooth(1.12, 1.42, e));
        bow.position.set(0, 0.06, -0.015);
        bow.visible = turned && arch > 0.02;
        bow.scale.set(Math.max(0.02, 0.75 + 0.25 * arch), Math.max(0.02, arch), Math.max(0.05, Math.min(1, arch)));
      },
    },
  });
}
