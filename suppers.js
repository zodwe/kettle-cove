// Two more suppers from the stove: how they look (FOOD3, as in food.js) and how each is made (Cooking.WAYS, as in hobs.js).
// Both tell a story that runs from your tap until the food is golden; however late you tap, all of it is told.
{
  const { WAYS, HOW, bits } = Cooking,
    { group, shape, ball, rod, low } = bits,
    { dab } = BITS,
    G = 'gloss',
    O = [0, 0, 0],
    FLAT = [Math.PI / 2, 0, 0],
    WOOD = '#b5714a',
    STEEL = '#c9d6dc',
    sin = Math.sin,
    cos = Math.cos,
    many = (n, draw) => group(...Array.from({ length: n }, (_, i) => shape((k) => draw(k, i)))),
    copies = (n, m) => group(...Array.from({ length: n }, (_, i) => (i ? m.clone() : m))),
    arc = (q) => 4 * q * (1 - q),
    part = (a, b, p) => clamp((p - a) / (b - a), 0, 1),
    // it lands, and is a little too big for a moment
    pop = (q) => (q >= 1 ? 1 : q <= 0 ? 0.001 : 1 + 1.9 * (q - 1) ** 3 + 0.9 * (q - 1) ** 2),
    // how far the story after the tap has come, 0..1; at is where the tap is remembered
    told = (at, k, turned) => (turned ? clamp((k - (at.k0 ??= Math.min(k, 0.9))) / (1 - at.k0), 0, 1) : 0);

  /* ---------- golden curry ---------- */
  const GOLD = '#f2a01c',
    ISLE = [-0.06, 0.115, -0.07], // the middle of the rice
    SEA = 0.136; // how high the curry stands
  const dish = (b) => {
      b.lathe('#2b8f8a', [[0, 0], [0.22, 0], [0.25, 0.02], [0.38, 0.09], [0.42, 0.16], [0.42, 0.175], [0.39, 0.175], [0.345, 0.1], [0.2, 0.055], [0, 0.05]], O, 1, G);
      b.t('#fff0d2', [0, 0.172, 0], 0.405, 0.045, TAU, FLAT, G);
      for (let i = 0; i < 14; i++) b.add(GEO.sph(6, 5), '#ffd98a', [sin(i * 0.449) * 0.4, 0.118, cos(i * 0.449) * 0.4], [0.018, 0.018, 0.01], [0.5, i * 0.449, 0], G, 0);
    },
    // a hill of rice that is fast asleep
    isle = (k) => {
      k.push(...ISLE);
      k.add(GEO.sph(18, 12), '#fff8ea', [0, 0, 0], [0.205, 0.2, 0.185], O, 'lit', 0.12);
      const r = rng(4);
      for (let i = 0; i < 74; i++) {
        const y = 0.12 + 0.86 * ((i + 0.5) / 74),
          a = i * 2.4,
          q = Math.sqrt(1 - y * y),
          face = sin(a) * q > 0.72 && y < 0.62; // the face stays clean
        if (!face) k.add(GEO.sph(5, 4), i % 3 ? '#fffdf6' : '#f6ead0', [cos(a) * q * 0.205, y * 0.2, sin(a) * q * 0.185], [0.024, 0.011, 0.012], [r() * 3, r() * 3, r() * 3], 'lit', 0);
      }
      for (const s of [-1, 1]) {
        k.t('#5a4048', [s * 0.058, 0.098, 0.158], 0.023, 0.24, Math.PI, [-0.45, s * 0.3, Math.PI], G);
        k.e('#ffb0a0', [s * 0.1, 0.066, 0.152], [0.022, 0.013, 0.008], [-0.3, s * 0.6, 0], 'lit', 0);
      }
      k.e('#e8806a', [0, 0.07, 0.175], [0.011, 0.009, 0.006], O, 'lit', 0);
      k.pop();
    },
    // broccoli, standing on its foot
    tree = (k) => {
      k.c('#b6d98a', [0, 0.035, 0], 0.026, 0.08, 0.75, O, G);
      for (const [x, y, z, s] of [[0, 0.115, 0, 0.052], [0.045, 0.09, 0.01, 0.04], [-0.045, 0.092, 0.008, 0.04], [0.004, 0.09, 0.044, 0.038], [0, 0.09, -0.042, 0.04]]) k.add(GEO.sph(8, 6), '#4f9f48', [x, y, z], s, O, 'lit', 0.3);
      for (let i = 0; i < 9; i++) k.add(GEO.sph(5, 4), i % 2 ? '#7cc25c' : '#68b350', [cos(i * 2.4) * 0.055 * Math.sqrt(i / 9), 0.158 - i * 0.0055, sin(i * 2.4) * 0.055 * Math.sqrt(i / 9)], 0.017, O, 'lit', 0);
    },
    TREES = [[-0.115, 0.292, -0.075, 0.92, 0.18], [0.015, 0.298, -0.085, 1.12, -0.12], [0.18, SEA - 0.012, -0.21, 1.05, -0.1]], // x y z, how big, how it leans
    bloom = (k) => {
      for (let i = 0; i < 5; i++) k.add(GEO.sph(8, 5), '#ff7a2e', [cos(i * 1.257) * 0.034, 0, sin(i * 1.257) * 0.034], [0.028, 0.017, 0.028], O, G, 0.1);
      k.e('#ffc46a', [0, 0.012, 0], [0.022, 0.012, 0.022], O, G, 0);
    },
    potato = (k) => k.lo('#ffe290', O, 0.095, 0.07, 0.08, 0.028, O, G),
    shroom = (k) => {
      k.push(0, 0, 0, 0, 1, -1.2);
      k.add(new THREE.SphereGeometry(1, 12, 5, 0, TAU, 0, 1.7), '#a8683e', O, [0.056, 0.048, 0.02], O, G, 0);
      k.add(GEO.sph(8, 5), '#f7e4c6', [0, 0.004, 0.012], [0.038, 0.026, 0.014], O, G, 0);
      k.e('#f7e4c6', [0, -0.026, 0], [0.018, 0.034, 0.015], O, G, 0);
      k.pop();
    },
    // what swims in the curry: which, where, turned how far
    SWIM = [[bloom, 0.02, 0.235, 0.3, 1.15], [potato, 0.215, 0.05, 0.5, 1], [bloom, 0.255, -0.075, 1.1, 0.95], [shroom, 0.155, 0.185, -0.5, 1.15], [potato, -0.155, 0.215, -0.5, 0.95], [shroom, -0.29, 0.07, 0.8, 1], [potato, 0.075, -0.285, 0.3, 0.8]],
    swim = (k, i) => {
      const [what, x, z, a, s] = SWIM[i];
      k.push(x, SEA + 0.02, z, a, s, 0.12);
      what(k);
      k.pop();
    },
    PEAS = [[0.115, 0.255], [0.29, 0.03], [-0.07, 0.27], [0.22, 0.14], [-0.25, 0.155], [0.135, 0.07], [-0.3, -0.03]],
    pea = (k, i) => k.add(GEO.sph(7, 5), '#8ad05a', [PEAS[i][0], SEA + 0.016, PEAS[i][1]], 0.021, O, G, 0),
    sea = (k) => {
      k.c(GOLD, [0, 0, 0], 0.362, 0.02, 1, O, G, 0);
      k.t('#ffc650', [ISLE[0], 0.008, ISLE[2]], 0.225, 0.05, TAU, FLAT, G); // where it laps at the shore
      k.t('#ffbe44', [0.06, 0.009, 0.04], 0.25, 0.022, 1.7, [Math.PI / 2, 0, 0.1], G);
    };
  FOOD3.curry = (k, b) => {
    // an island of rice, asleep in a golden sea, with broccoli for trees
    dish(b);
    k.push(0, SEA, 0);
    sea(k);
    k.pop();
    isle(k);
    for (const [x, y, z, s, a] of TREES) {
      k.push(x, y, z, 0.6, s, 0, a);
      tree(k);
      k.pop();
    }
    SWIM.forEach((_, i) => swim(k, i));
    PEAS.forEach((_, i) => pea(k, i));
    dab(k, -0.13, SEA + 0.012, 0.3, 0.035, 0.005);
  };

  HOW.curry = ['curry', ['#ff7a2e', '#ffe290', '#8ad05a'], GOLD];
  WAYS.curry = {
    make: () => ({
      pot: shape((k) => {
        k.lathe('#e8604c', [[0, 0], [0.27, 0], [0.32, 0.05], [0.33, 0.27], [0.345, 0.29], [0.3, 0.29], [0.29, 0.07], [0, 0.05]], O, 1, G);
        k.t('#fff0d2', [0, 0.288, 0], 0.325, 0.05, TAU, FLAT, G);
        for (const s of [-1, 1]) rod(k, '#fff0d2', [[s * 0.33, 0.2, -0.07], [s * 0.42, 0.22, 0], [s * 0.33, 0.2, 0.07]], 0.024, 5);
      }),
      pale: shape((k) => (low(k, '#f6dfb4', O, 0.292, 0.03, 1, 20), k.t('#fdf0d0', [0.02, 0.016, 0], 0.17, 0.05, 4.6, FLAT, G))),
      gold: shape((k) => (low(k, GOLD, O, 0.294, 0.03, 1, 20), k.t('#ffc650', [0, 0.016, 0], 0.2, 0.06, 4.8, FLAT, G), k.t('#ffc650', [0, 0.016, 0], 0.1, 0.09, 4.2, FLAT, G))),
      veg: many(6, (k, i) => [bloom, potato, shroom][i % 3](k)),
      spoon: shape((k) => (rod(k, WOOD, [[0, 0, 0], [0.05, 0.6, 0]], 0.022, 6), ball(k, WOOD, O, [0.055, 0.03, 0.07]))),
      scoop: shape((k) => {
        k.cap('#d9a24a', [0.19, 0.015, 0], 0.014, 0.24, [0, 0, Math.PI / 2 + 0.12], G);
        k.lathe('#d9a24a', [[0, -0.03], [0.045, -0.022], [0.07, 0.01], [0.062, 0.012], [0, -0.01]], O, 1, G);
      }),
      heap: shape((k) => (k.add(GEO.cone(12), '#ffb52e', [0, 0.04, 0], [0.058, 0.075, 0.058], O, 'lit', 0), k.e('#e8702a', [0.012, 0.045, 0.02], [0.026, 0.026, 0.022], O, 'lit', 0))),
      dust: many(16, (k, i) => k.s(['#ffc23a', '#ff9d3e', '#ffe48a', '#e8663a'][i % 4], O, 0.016 + (i % 3) * 0.006, O, i % 4 === 2 ? 'glow' : 'lit', 0)),
      bubbles: many(5, (k) => ball(k, '#ffd77a', O, [0.03, 0.022, 0.03])),
      plate: shape(dish),
      rice: shape(isle),
      bowl: shape((k) => {
        k.lathe('#4a7fc0', [[0.232, 0], [0.24, 0.012], [0.215, 0.13], [0.13, 0.235], [0.085, 0.245], [0.09, 0.275], [0, 0.275]], O, 1, G);
        k.t('#fff8ea', [0, 0.012, 0], 0.234, 0.05, TAU, FLAT, G);
      }),
      ladle: shape((k) => {
        k.add(new THREE.SphereGeometry(0.085, 14, 6, 0, TAU, Math.PI / 2, Math.PI / 2), STEEL, O, 1, O, G, 0);
        low(k, GOLD, [0, -0.006, 0], 0.08, 0.012, 1, 14);
        rod(k, STEEL, [[-0.08, 0, 0], [-0.13, 0.16, 0], [-0.15, 0.36, 0]], 0.014, 5);
        k.cap(WOOD, [-0.155, 0.4, 0], 0.022, 0.1, O);
      }),
      stream: shape((k) => k.c('#f7ad2c', [0, -0.5, 0], 0.02, 1, 1, O, G, 0)),
      water: shape(sea),
      trees: copies(3, shape(tree)),
      top: many(SWIM.length, swim),
      peas: shape((k) => PEAS.forEach((_, i) => pea(k, i))),
    }),
    move({ pot, pale, gold, veg, spoon, scoop, heap, dust, bubbles, plate, rice, bowl, ladle, stream, water, trees, top, peas }, { k, t, turned, burnt, f }) {
      const S = 0.8,
        AT = burnt ? O : [0.1, 0, 0.13], // where the plate stands
        p = told(pot.userData, k, turned),
        alone = !turned && !burnt ? smooth(0.94, 1.06, k) : 0, // nobody turned it: it is just put on a plate
        back = burnt ? 1 : Math.max(smooth(0.34, 0.47, p), alone),
        whirl = arc(part(0.03, 0.42, p)),
        s = 1 - 0.5 * back,
        px = -0.29 * back,
        pz = -0.31 * back,
        jump = arc(part(0.02, 0.2, p)) * 0.1,
        level = (0.17 + 0.05 * smooth(0, 0.3, k)) * s + jump,
        on = !burnt && p > 0.34 && p < 0.985, // from here on the plate is laid
        full = Math.max(smooth(0.1, 0.32, p), alone);
      pot.position.set(px, jump, pz);
      pot.rotation.z = whirl * sin(t * 26) * 0.035 + sin(t * 23) * 0.006 * (1 - back);
      pot.scale.setScalar(s);
      pale.visible = full < 1;
      pale.position.set(px, level, pz);
      pale.rotation.y = -t * 1.4;
      pale.scale.setScalar(s);
      // the gold runs out from the middle
      gold.visible = full > 0.01;
      gold.position.set(px, level + 0.004, pz);
      gold.rotation.y = -t * 1.4 - whirl * 6;
      gold.scale.set(s * Math.max(0.01, full), s, s * Math.max(0.01, full));
      veg.children.forEach((m, i) => {
        const q = part(0.02 + i * 0.035, 0.12 + i * 0.035, k),
          a = i * 1.047 - t * 1.1 - whirl * 5,
          r = (i % 2 ? 0.2 : 0.13) + whirl * 0.04;
        m.visible = q > 0 && !burnt;
        m.position.set(px + lerp((i % 2 ? 1 : -1) * 0.55, cos(a) * r, q) * s, lerp(0.3, level + 0.012, q) + arc(q) * 0.4 + sin(t * 4 + i * 2) * 0.007 + whirl * 0.05 * (i % 2), pz + lerp(0.1, sin(a) * r, q) * s);
        m.rotation.set((1 - q) * 5, a, sin(t * 3 + i) * 0.14);
        m.scale.setScalar(s * 0.95);
      });
      // round and round goes the spoon; then it leans in its corner
      const a = t * 2.6 + whirl * 9;
      spoon.visible = !burnt && k > 0.02;
      spoon.position.set(px + cos(a) * 0.16 * s * (1 - back) - 0.08 * back, level - 0.03 * s, pz + sin(a) * 0.16 * s * (1 - back));
      spoon.rotation.set(sin(a) * -0.2 * (1 - back), 0, cos(a) * 0.25 * (1 - back) + 0.35 * back);
      spoon.scale.setScalar(s);
      // a spoon of spice waits over the pot, all of a tremble; the tap tips it in
      const come = smooth(0.24, 0.36, k) * (1 - smooth(0.16, 0.26, p)) * (1 - alone),
        tip = smooth(0, 0.09, p);
      scoop.visible = come > 0.01 && !burnt;
      scoop.position.set(lerp(0.6, 0.2, come), 0.5 + sin(t * 31) * 0.004 * (1 - tip), 0.09);
      scoop.rotation.set(tip * 2.3, 0, sin(t * 5) * 0.05);
      heap.visible = scoop.visible && p < 0.14;
      heap.position.set(scoop.position.x, 0.5 - 0.27 * part(0.05, 0.13, p) ** 2, 0.09);
      heap.scale.setScalar(1 - 0.5 * part(0.05, 0.14, p));
      // and up comes a whirlwind of gold
      dust.children.forEach((m, i) => {
        const q = part(0.08 + i * 0.008, 0.36 + i * 0.008, p),
          b = i * 0.785 + q * 11,
          r = 0.05 + 0.2 * sin(q * Math.PI) * (0.6 + (i % 4) * 0.16);
        m.visible = turned && !burnt && q > 0 && q < 1;
        m.position.set(cos(b) * r, 0.24 + arc(q) * (0.24 + (i % 5) * 0.075), sin(b) * r);
        m.scale.setScalar(0.5 + arc(q) * 0.9);
      });
      bubbles.children.forEach((m, i) => {
        const q = (t * 0.9 + i * 0.37) % 1,
          b = i * 2.4 + Math.floor(t * 0.9 + i * 0.37);
        m.visible = !burnt && k > 0.12 && q < 0.8;
        m.position.set(px + cos(b) * 0.2 * s, level + 0.012, pz + sin(b) * 0.2 * s);
        m.scale.setScalar(s * Math.max(0.01, sin((q / 0.8) * Math.PI)) * (0.7 + (i % 3) * 0.3));
      });

      /* the plate */
      const lay = part(0.36, 0.47, p),
        put = (m, x, y, z, q = 1) => (m.position.set(AT[0] + x * S, AT[1] + y * S, AT[2] + z * S), m.scale.setScalar(S * q));
      plate.visible = burnt || on;
      put(plate, burnt ? 0 : (1 - smooth(0, 1, lay)) * 0.5, 0, 0, burnt ? 1 : pop(lay));
      // plop: a bowl upside down, and under it the island
      const drop = part(0.43, 0.52, p),
        lift = part(0.55, 0.66, p),
        wob = p > 0.52 && p < 0.72 ? sin((p - 0.52) * 90) * Math.exp((0.52 - p) * 22) * 0.12 : 0;
      bowl.visible = on && drop > 0 && lift < 1;
      put(bowl, ISLE[0] - lift * lift * 0.5, 0.09 + (1 - drop * drop) * 0.6 + smooth(0, 1, lift) * 0.55, ISLE[2] - lift * lift * 0.25, 1 - 0.75 * lift * lift);
      bowl.rotation.z = lift * 0.9;
      rice.visible = on && drop >= 1;
      put(rice, 0, 0, 0);
      rice.scale.set(S * (1 + wob), S * (1 - wob), S * (1 + wob));
      // a ladle comes over from the pot, and the sea comes in
      const over = smooth(0.62, 0.69, p) * (1 - smooth(0.82, 0.9, p)),
        pour = smooth(0.68, 0.71, p) * (1 - smooth(0.78, 0.82, p)),
        tide = smooth(0.69, 0.85, p),
        X = 0.23,
        Z = 0.17;
      ladle.visible = on && p > 0.61 && p < 0.9;
      ladle.position.set(lerp(px, AT[0] + X * S - 0.046, over), lerp(0.17, 0.4, over) + arc(over) * 0.12, lerp(pz, AT[2] + Z * S, over));
      ladle.rotation.z = -pour * 0.85;
      ladle.scale.setScalar(0.62 + 0.3 * over);
      stream.visible = on && pour > 0.3;
      stream.position.set(AT[0] + X * S, 0.345, AT[2] + Z * S);
      stream.scale.set(1 + sin(t * 40) * 0.15, 0.345 - (0.06 + 0.07 * tide) * S, 1 + sin(t * 40) * 0.15);
      water.visible = on && tide > 0.01;
      put(water, X * 0.75 * (1 - tide), 0.062 + (SEA - 0.062) * tide, Z * 0.75 * (1 - tide));
      water.scale.set(S * (0.12 + 0.88 * tide), S, S * (0.12 + 0.88 * tide));
      // the trees plant themselves, and the rest comes up to swim
      trees.children.forEach((m, i) => {
        const q = part(0.8 + i * 0.04, 0.88 + i * 0.04, p),
          [x, y, z, w, lean] = TREES[i];
        m.visible = on && q > 0;
        put(m, x, y + 0.32 * (1 - q * q), z, w);
        m.rotation.set(0, 0.6, lean + (q < 1 ? 0 : sin((p - 0.88 - i * 0.04) * 120) * 0.12 * (1 - p)));
      });
      top.children.forEach((m, i) => {
        const q = part(0.78 + i * 0.018, 0.86 + i * 0.018, p);
        m.visible = on && q > 0;
        put(m, 0, (smooth(0, 1, q) - 1) * 0.07 + arc(q) * 0.05, 0);
      });
      peas.visible = on && p > 0.88;
      put(peas, 0, 0.3 * (1 - part(0.88, 0.95, p) ** 2), 0);
      f.visible = p >= 0.985 || alone > 0.02;
      f.position.set(...AT);
      f.scale.setScalar(S * (turned ? 1 : alone));
    },
  };

  /* ---------- cove paella ---------- */
  const NAVY = '#36406a',
    BED = 0.128, // how high the rice stands in its pan
    PAN = 0.04, // the pan stands on its tile
    N = 5,
    RING = (i) => (i / N) * TAU + 0.942, // the mussels go round here; the prawns lie between them, one of them in front
    TURN = [0.5, -0.5, -1.2, 0, 1.2], // which way each opens: so that you can look in
    OUT = 0.245;
  const skillet = (k) => {
      k.lathe('#4c5a78', [[0, 0], [0.33, 0], [0.37, 0.025], [0.42, 0.105], [0.42, 0.118], [0.4, 0.118], [0.355, 0.04], [0, 0.03]], O, 1, G);
      k.t('#a9b8c8', [0, 0.114, 0], 0.41, 0.028, TAU, FLAT, G);
      for (const s of [-1, 1]) rod(k, '#e8503f', [[s * 0.4, 0.095, -0.1], [s * 0.485, 0.125, -0.06], [s * 0.485, 0.125, 0.06], [s * 0.4, 0.095, 0.1]], 0.02, 6);
    },
    tile = (k) => {
      k.c('#fff6e4', [0, 0.02, 0], 0.4, 0.036, 1, O, G);
      k.t('#3f78c0', [0, 0.032, 0], 0.385, 0.05, TAU, FLAT, G);
    },
    bed = (k, c, grain) => {
      k.lathe(c, [[0.365, -0.03], [0.388, 0], [0.3, 0.012], [0.15, 0.02], [0, 0.022]], O, 1, 'lit');
      const r = rng(8);
      for (let i = 0; i < 84; i++) {
        const q = 0.375 * Math.sqrt((i + 0.5) / 84),
          a = i * 2.4;
        k.add(GEO.sph(5, 4), grain[i % 3], [cos(a) * q, 0.021 - q * 0.05, sin(a) * q], [0.025, 0.011, 0.013], [0, r() * 3, 0], 'lit', 0);
      }
    },
    // half a mussel, from its hinge outwards along +z; the hollow side looks up
    half = (k) => {
      k.add(GEO.sph(10, 6), NAVY, [0, 0, 0.082], [0.054, 0.03, 0.086], O, G, 0);
      k.add(GEO.sph(6, 4), '#5a6aa0', [0.018, -0.018, 0.075], [0.022, 0.014, 0.05], O, G, 0);
      k.add(GEO.sph(10, 6), '#c4d0f0', [0, 0.013, 0.083], [0.043, 0.02, 0.071], O, G, 0);
    },
    meat = (k) => (k.add(GEO.sph(8, 6), '#ff9a48', [0, 0.034, 0.088], [0.03, 0.018, 0.045], O, G, 0), k.add(GEO.sph(6, 4), '#ffc888', [0.004, 0.046, 0.092], [0.016, 0.009, 0.026], O, G, 0)),
    LID = 1.15, // how far they stand open
    // a prawn lying curled on its side
    prawn = (k, a, c, tail) => {
      for (let q = 0; q < 7; q++) {
        const g = 0.35 + q * 0.6;
        k.add(GEO.sph(8, 5), q % 2 ? a : c, [cos(g) * 0.055, 0, sin(g) * 0.055], [0.041 - q * 0.0032, 0.036 - q * 0.0022, 0.041 - q * 0.0032], O, G, 0.1);
      }
      for (const s of [-1, 1]) k.add(GEO.sph(6, 4), tail, [cos(4.5) * 0.055 + 0.028, 0.004, sin(4.5) * 0.06 + s * 0.017 - 0.006], [0.032, 0.008, 0.013], [0, s * 0.5, 0], G, 0);
      rod(k, tail, [[0.055, 0.02, 0.03], [0.088, 0.05, 0], [0.085, 0.052, -0.05]], 0.005, 4);
      k.add(GEO.sph(5, 4), '#40384a', [0.062, 0.028, 0.03], 0.008, O, G, 0);
    },
    PINK = ['#ff8f6e', '#ffc0a4', '#f0603f'],
    GREY = ['#b9c6d4', '#d6e0e8', '#93a4b8'],
    lay = (k, i) => k.push(cos(RING(i)) * OUT - sin(TURN[i]) * 0.082, BED + 0.034, sin(RING(i)) * OUT - cos(TURN[i]) * 0.082, TURN[i]),
    // where prawn i lies
    spot = (i) => RING(i) + Math.PI / N,
    ray = (k) => k.add(GEO.sph(7, 5), '#f0402f', [0.115, 0, 0], [0.056, 0.017, 0.019], O, G, 0),
    RAYS = 8,
    sun = (k) => {
      // a slice of lemon
      k.c('#ffd52e', O, 0.088, 0.026, 1, O, G, 0);
      k.c('#fffbe0', [0, 0.003, 0], 0.078, 0.026, 1, O, G, 0);
      for (let i = 0; i < 8; i++) k.add(GEO.sph(6, 4), '#ffdf4a', [cos(i * 0.785) * 0.044, 0.016, sin(i * 0.785) * 0.044], [0.028, 0.006, 0.014], [0, -i * 0.785, 0], G, 0);
    },
    GREENS = [[0.335, 0.4], [0.33, 1.02], [0.335, 1.7], [0.33, 2.25], [0.33, 2.95], [0.335, 3.5], [0.33, 4.2], [0.335, 4.75], [0.33, 5.5], [0.335, 6.05]], // peas at the edge: how far out, which way
    green = (k, i) => k.add(GEO.sph(7, 5), i % 2 ? '#8ad05a' : '#74bf4c', [cos(GREENS[i][1]) * GREENS[i][0], BED + 0.018, sin(GREENS[i][1]) * GREENS[i][0]], 0.02, O, G, 0),
    SUN = BED + 0.066,
    TILT = 0.34; // the lemon leans back a little and shows its face
  FOOD3.paella = (k, b) => {
    // a sun of lemon and peppers over the whole catch of the cove, in the pan it was made in
    tile(b);
    b.push(0, PAN, 0);
    skillet(b);
    b.pop();
    k.push(0, PAN, 0);
    k.push(0, BED - 0.03, 0);
    bed(k, '#f9b92e', ['#ffdc6a', '#ffcb48', '#f5ab20']);
    k.pop();
    for (let i = 0; i < N; i++) {
      lay(k, i);
      half(k);
      meat(k);
      k.push(0, 0, 0, 0, 1, -LID);
      k.push(0, 0.012, 0, 0, 1, 0, Math.PI);
      half(k);
      k.pop();
      k.pop();
      k.pop();
      const a = spot(i);
      k.push(cos(a) * 0.25, BED + 0.03, sin(a) * 0.25, -a - 0.4, 1.12);
      prawn(k, ...PINK);
      k.pop();
    }
    for (let i = 0; i < RAYS; i++) {
      k.push(0, BED + 0.032, 0, i * 0.785 + 0.2);
      ray(k);
      k.pop();
    }
    k.push(0, SUN, 0, 0, 1, TILT);
    sun(k);
    k.pop();
    GREENS.forEach((_, i) => green(k, i));
    k.pop();
  };

  HOW.paella = ['paella', ['#fff4d0', '#ffd86a', '#fffaf0'], '#ffd05a'];
  WAYS.paella = {
    make: () => {
      const low1 = shape((k) => (half(k), meat(k))),
        up1 = shape((k) => (k.push(0, 0.012, 0, 0, 1, 0, Math.PI), half(k), k.pop())),
        pink = shape((k) => prawn(k, ...PINK)),
        grey = shape((k) => prawn(k, ...GREY));
      return {
        pan: shape(skillet),
        tile: shape(tile),
        broth: shape((k) => (low(k, '#f6dfae', O, 0.372, 0.02, 1, 24), k.t('#fff2d0', [0, 0.01, 0], 0.27, 0.03, 4.6, FLAT, G), k.t('#fff2d0', [0, 0.01, 0], 0.15, 0.05, 4, FLAT, G))),
        raw: shape((k) => bed(k, '#f7ecd2', ['#fffaf0', '#f3e6c6', '#fff4dc'])),
        rice: shape((k) => bed(k, '#f9b92e', ['#ffdc6a', '#ffcb48', '#f5ab20'])),
        shells: group(...Array.from({ length: N }, (_, i) => group(i ? low1.clone() : low1, i ? up1.clone() : up1))),
        prawns: group(...Array.from({ length: N }, (_, i) => group(i ? grey.clone() : grey, i ? pink.clone() : pink))),
        rays: copies(RAYS, shape(ray)),
        lemon: shape(sun),
        peas: many(5, (k, i) => (green(k, i * 2), green(k, i * 2 + 1))),
        hot: many(7, (k, i) => ball(k, i % 2 ? '#fff6dc' : '#ffeebc', O, [0.026, 0.02, 0.026])),
        notes: many(8, (k, i) => k.s(['#ffd24d', '#ff8f6e', '#fff6c8'][i % 3], O, 0.016, O, 'glow', 0)),
      };
    },
    move({ pan, tile: under, broth, raw, rice, shells, prawns, rays, lemon, peas, hot, notes }, { k, t, turned, burnt, f }) {
      const S = 0.86,
        p = told(pan.userData, k, turned),
        alone = !turned && !burnt ? smooth(0.95, 1.05, k) : 0,
        on = !burnt && p < 0.985 && alone < 0.5,
        e = part(0.03, 0.42, p), // the dance
        air = arc(e),
        // the pan swings the lot into the air, and at the end hops onto its tile
        hop = arc(part(0.86, 0.96, p)) * 0.1,
        slide = smooth(0.84, 0.93, p),
        y0 = PAN * smooth(0.88, 0.96, p) + hop + arc(part(0, 0.12, p)) * 0.06,
        boil = smooth(0.05, 0.2, k) * (1 - smooth(0.3, 0.6, p)),
        spin = sin(t * 1.7) * 0.05 * (1 - smooth(0.7, 0.9, p)) * (turned ? 1 - e : 1),
        swell = smooth(0.12, 0.42, k), // the rice drinks the broth
        gold = smooth(0.06, 0.4, p),
        set = (m, x, y, z, s = 1) => (m.position.set(x * S, (y0 + y) * S, z * S), m.scale.setScalar(S * s));
      pan.visible = burnt || on;
      set(pan, burnt ? 0 : sin(t * 27) * 0.004 * boil, 0, 0);
      pan.rotation.set(0, spin, burnt ? 0 : arc(part(0, 0.12, p)) * 0.05);
      under.visible = on && slide > 0.01;
      under.position.set((1 - slide) * 0.5, 0.0, 0);
      under.scale.setScalar(S * Math.max(0.01, slide));
      const soup = on && swell < 0.98;
      broth.visible = soup;
      set(broth, 0, 0.075 + 0.02 * smooth(0, 0.1, k), 0);
      broth.scale.set(S * 0.98, S, S * 0.98);
      broth.rotation.y = t * 0.5;
      const bedY = lerp(0.05, BED - 0.03, turned ? 1 : swell);
      raw.visible = on && k > 0.05 && gold < 1;
      set(raw, 0, bedY, 0);
      raw.scale.set(S * lerp(0.86, 0.985, turned ? 1 : swell), S, S * lerp(0.86, 0.985, turned ? 1 : swell));
      raw.rotation.y = rice.rotation.y = spin;
      // saffron: the gold runs out from the middle
      rice.visible = on && gold > 0.01;
      set(rice, 0, bedY + 0.002 + 0.022 * (1 - gold), 0);
      rice.scale.set(S * Math.max(0.01, gold), S, S * Math.max(0.01, gold));
      const top = turned ? BED : bedY + 0.028;
      shells.children.forEach((g, i) => {
        // in they hop, shut tight; soon they begin to knock; the tap sets them dancing round the pan like castanets
        const b = g.children[1],
          q = part(0.08 + i * 0.03, 0.18 + i * 0.03, k),
          go = TAU * smooth(0, 1, e) - spin,
          w = RING(i) + go,
          yaw = TURN[i] - go,
          r = OUT + air * 0.05,
          knock = !turned && q >= 1 ? Math.max(0, sin(t * 9 + i * 2.1)) * 0.16 * smooth(0.28, 0.42, k) : 0,
          clap = e < 1 ? 0.5 + 0.5 * cos(e * TAU * 4) : 0;
        g.visible = on && q > 0;
        set(g, cos(w) * r * lerp(2, 1, q) - sin(yaw) * 0.082, lerp(0.4, top + 0.034, q) + arc(q) * 0.25 + knock * 0.08 + air * (0.42 + (i % 2) * 0.05), sin(w) * r * lerp(1.4, 1, q) - cos(yaw) * 0.082);
        g.rotation.set((1 - q) * 5 - air * 0.5, yaw, 0, 'YXZ');
        const o = turned ? (e < 1 ? lerp(clap * 1.1, LID, smooth(0.75, 1, e)) : LID) : knock;
        b.rotation.x = -o;
        // shut, the two halves lie face to face
        b.position.y = lerp(0.028, 0, clamp(o / 0.6, 0, 1));
      });
      prawns.children.forEach((g, i) => {
        const q = part(0.02 + i * 0.03, 0.12 + i * 0.03, k),
          d = part(0.05 + i * 0.012, 0.36 + i * 0.012, p),
          w = spot(i) - spin,
          done = d > 0.5;
        g.visible = on && q > 0;
        // a somersault: up they go grey, down they come pink
        set(g, cos(w) * 0.25 * lerp(2, 1, q), lerp(0.35, top + 0.03, q) + arc(q) * 0.3 + arc(d) * (0.3 + (i % 2) * 0.06) + sin(t * 8 + i) * 0.004 * boil, sin(w) * 0.25 * lerp(1.4, 1, q), 1.12);
        g.rotation.set((1 - q) * 4 + d * TAU, -w - 0.4, 0, 'YXZ');
        g.children[0].visible = !done;
        g.children[1].visible = done;
      });
      // the peppers fan out, the lemon comes up in the middle, and it rains peas
      rays.children.forEach((m, i) => {
        const q = part(0.45 + i * 0.022, 0.53 + i * 0.022, p);
        m.visible = on && q > 0;
        set(m, 0, BED + 0.032 + (1 - q * q) * 0.35, 0, 0.4 + 0.6 * q);
        m.rotation.y = i * 0.785 + 0.2 - (1 - q) * 2.4;
      });
      const l = part(0.62, 0.76, p),
        bump = p > 0.76 && p < 0.9 ? Math.abs(sin((p - 0.76) * 45)) * 0.05 * (1 - part(0.76, 0.9, p)) : 0;
      lemon.visible = on && l > 0;
      set(lemon, (1 - l) * 0.42, SUN + bump + arc(l) * 0.38 + (1 - l) * 0.1, 0);
      lemon.rotation.set(TILT + (1 - l) * 1.4, 0, (1 - l) * 9);
      peas.children.forEach((m, i) => {
        const q = part(0.74 + i * 0.02, 0.82 + i * 0.02, p);
        m.visible = on && q > 0;
        set(m, 0, (1 - q * q) * 0.42, 0);
      });
      hot.children.forEach((m, i) => {
        const q = (t * 1.1 + i * 0.31) % 1,
          a = i * 2.4 + Math.floor(t * 1.1 + i * 0.31) * 1.3,
          r = 0.1 + ((i * 0.37) % 1) * 0.24;
        m.visible = on && boil > 0.05;
        set(m, cos(a) * r, (turned ? BED - 0.01 : lerp(0.094, BED - 0.005, swell)), sin(a) * r, Math.max(0.01, sin(q * Math.PI) * boil));
      });
      notes.children.forEach((m, i) => {
        const q = part(0.1 + (i % 4) * 0.05, 0.34 + (i % 4) * 0.05, p),
          a = i * 0.785 + q * 2;
        m.visible = on && q > 0 && q < 1;
        set(m, cos(a) * (0.2 + q * 0.25), 0.35 + arc(q) * 0.38, sin(a) * (0.2 + q * 0.25), 1.2 - q * 0.8);
      });
      f.visible = !on;
      f.position.set(0, 0, 0);
      f.rotation.y = 0;
      f.scale.setScalar(S * (turned ? 1 : 0.9 + 0.1 * alone));
    },
  };
}
