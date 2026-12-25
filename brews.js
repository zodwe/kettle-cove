// Two more drinks from the kettle: how they look (FOOD3, as in food.js) and what each does by itself while the kettle works (Kitchen.OWN).
{
  const { group, shape, ball, rod, low } = Cooking.bits,
    { plate, dab, leaf } = BITS,
    G = 'gloss',
    O = [0, 0, 0],
    FLAT = [Math.PI / 2, 0, 0],
    sin = Math.sin,
    cos = Math.cos,
    CUP = [0.2, 0.012, 0.17], // where the kettle's cup waits (PLATE in kitchen.js), and how small it is there
    SMALL = 0.6,
    Z = new THREE.Vector3(0, 0, 1),
    many = (n, draw) => group(...Array.from({ length: n }, (_, i) => shape((k) => draw(k, i))));

  /* ---------- the drinks ---------- */
  // a star of anise: eight little boats, each with a shiny seed
  const anise = (k, x, y, z, s, a = 0, rx = 0) => {
    k.push(x, y, z, a, s, rx);
    for (let i = 0; i < 8; i++) {
      const q = i * 0.785;
      k.e('#8a4a28', [cos(q) * 0.055, 0, sin(q) * 0.055], [0.045, 0.02, 0.02], [0, -q, 0], G, 0);
      k.e('#d98e4c', [cos(q) * 0.06, 0.014, sin(q) * 0.06], [0.02, 0.01, 0.01], [0, -q, 0], G, 0);
    }
    k.e('#6b3820', [0, 0.008, 0], [0.018, 0.016, 0.018], O, G, 0);
    k.pop();
  };
  // a roll of bark, curled in from both sides
  const cinnamon = (k, p, len, r) => {
    k.push(p[0], p[1], p[2], r[1], 1, r[0], r[2]);
    for (const s of [-1, 1]) {
      k.cap('#b0643a', [s * 0.021, 0, 0], 0.025, len, O, G);
      k.c('#7a3f24', [s * 0.021, len / 2 + 0.02, 0], 0.015, 0.014, 1, O, G, 0);
    }
    k.pop();
  };
  // one petal of a moonflower, from its foot outwards along +x
  const petal = (k) => {
    k.e('#fdfaff', [0.092, 0, 0], [0.1, 0.018, 0.068], O, G, 0);
    k.e('#b9a8f0', [0.075, 0.013, 0], [0.066, 0.009, 0.012], O, G, 0);
  };
  const PETALS = 6,
    TEA = 0.295, // how high the moonflower tea stands in its cup
    LIE = 0.2; // how far an open petal still points up
  Object.assign(FOOD3, {
    chai(k, b) {
      // a fat clay cup on a little wooden tray, froth to the brim, cinnamon and a star of anise
      b.c('#c98f66', [0, 0.02, 0], 0.36, 0.04, 1, O, G);
      b.t('#a8704a', [0, 0.04, 0], 0.34, 0.05, TAU, FLAT, G);
      b.lathe('#d2774a', [[0, 0], [0.13, 0], [0.155, 0.02], [0.185, 0.12], [0.225, 0.25], [0.245, 0.36], [0.25, 0.38], [0.222, 0.38], [0.2, 0.25], [0, 0.1]], [0, 0.04, 0], 1, G);
      b.t('#2f9a94', [0, 0.27, 0], 0.222, 0.075, TAU, FLAT, G);
      b.t('#f0a070', [0, 0.418, 0], 0.236, 0.06, TAU, FLAT, G);
      for (let i = 0; i < 12; i++) b.e('#fff0d0', [sin(i * 0.5236) * 0.206, 0.19, cos(i * 0.5236) * 0.206], [0.014, 0.02, 0.008], [0.3, i * 0.5236, 0], G, 0);
      k.c('#c98a58', [0, 0.395, 0], 0.222, 0.03, 1, O, G, 0);
      k.t('#f0cfa2', [0, 0.41, 0], 0.18, 0.2, TAU, FLAT, 'lit');
      for (let i = 0; i < 11; i++) k.s(i % 3 ? '#f6dfba' : '#fff0d8', [cos(i * 0.571) * 0.17, 0.42 + (i % 2) * 0.008, sin(i * 0.571) * 0.17], [0.05, 0.026 + (i % 3) * 0.006, 0.05], O, G, 0);
      anise(k, -0.03, 0.445, 0.085, 1.25, 0.3, 0.12);
      cinnamon(k, [0.1, 0.53, -0.06], 0.27, [0.1, 0, -0.5]);
      anise(k, -0.27, 0.075, 0.17, 0.85, 0.7);
      for (const [x, z, a] of [[0.25, 0.2, 0.5], [0.17, 0.27, 1.5]]) k.e('#8fb060', [x, 0.07, z], [0.048, 0.026, 0.026], [0, a, 0], G, 0), k.e('#c2d690', [x, 0.092, z], [0.036, 0.007, 0.006], [0, a, 0], G, 0); // cardamom
    },
    moonmilk(k, b) {
      // a cup of night with gold stars on it and the moon for a handle; in it a white flower that opens in the dark
      plate(b, '#39407e', '#f2c25a', 0.39);
      b.lathe('#39407e', [[0, 0], [0.12, 0], [0.15, 0.035], [0.24, 0.12], [0.275, 0.25], [0.28, 0.27], [0.255, 0.27], [0.215, 0.13], [0, 0.06]], [0, 0.04, 0], 1, G);
      b.t('#f2c25a', [0, 0.31, 0], 0.268, 0.035, TAU, FLAT, G);
      for (const [a, y, s] of [[-0.75, 0.24, 1], [-0.1, 0.235, 1.25], [0.5, 0.255, 0.8], [2.6, 0.22, 1], [3.6, 0.24, 1], [4.4, 0.235, 1.1]]) {
        const q = 0.215 + (y - 0.17) * 0.62;
        b.push(sin(a) * q, y, cos(a) * q, a, s * 0.032, -0.5);
        b.shape('#ffe08a', Array.from({ length: 10 }, (_, i) => [sin((i / 10) * TAU) * (i % 2 ? 0.46 : 1), cos((i / 10) * TAU) * (i % 2 ? 0.46 : 1)]), 0.3, O, O, G, 0);
        b.pop();
      }
      // the handle: a crescent
      const H = [], R = [];
      for (let i = 0; i < 13; i++) H.push([0.27 + cos(-1.9 + i * 0.3167) * 0.12, 0.2 + sin(-1.9 + i * 0.3167) * 0.115, 0]), R.push(0.008 + 0.036 * sin((i / 12) * Math.PI));
      rod(b, '#f2c25a', H, R, 7);
      k.c('#a898ea', [0, TEA, 0], 0.254, 0.02, 1, O, G, 0);
      k.t('#c8bcfa', [0, TEA + 0.008, 0], 0.225, 0.07, TAU, FLAT, G);
      for (let i = 0; i < PETALS; i++) {
        k.push(0, TEA + 0.022, 0, (i / PETALS) * TAU, 1, 0, LIE);
        petal(k);
        k.pop();
      }
      k.s('#ffe27a', [0, TEA + 0.05, 0], [0.042, 0.036, 0.042], O, 'glow', 0);
      for (let i = 0; i < 5; i++) k.s('#fff6c8', [cos(i * 1.257) * 0.034, TEA + 0.08, sin(i * 1.257) * 0.034], 0.012, O, 'glow', 0);
      // a bud still asleep on the saucer
      leaf(k, -0.25, 0.1, 0.18, 2.4, 1);
      k.e('#fdfaff', [-0.22, 0.12, 0.2], [0.07, 0.036, 0.036], [0, 0.5, 0.15], G);
      k.e('#cfc2f5', [-0.215, 0.146, 0.212], [0.055, 0.01, 0.008], [0, 0.5, 0.15], G, 0);
      dab(k, -0.12, TEA + 0.014, 0.15, 0.03, 0.005);
    },
  });

  /* ---------- how they are made ---------- */
  Object.assign(Kitchen.OWN, {
    // spices are pounded in a small mortar and tipped into the kettle; then the chai is pulled: poured from high up, so that it froths
    chai: {
      make: () => ({
        mortar: shape((k) => {
          k.lathe('#e0b050', [[0, 0], [0.075, 0], [0.08, 0.02], [0.055, 0.04], [0.1, 0.09], [0.112, 0.17], [0.095, 0.17], [0.08, 0.1], [0, 0.07]], O, 1, G);
          k.t('#f6d68a', [0, 0.17, 0], 0.104, 0.09, TAU, FLAT, G);
        }),
        pestle: shape((k) => (k.cap('#e0b050', [0, 0.13, 0], 0.02, 0.18, O, G), ball(k, '#e0b050', [0, 0.02, 0], [0.036, 0.04, 0.036]), ball(k, '#f6d68a', [0, 0.25, 0], 0.03))),
        spice: many(6, (k, i) => (i % 3 === 0 ? anise(k, 0, 0, 0, 0.6) : i % 3 === 1 ? cinnamon(k, O, 0.06, [0, 0, 1.3]) : k.e('#8fb060', O, [0.034, 0.02, 0.02], O, G, 0))),
        tea: shape((k) => (low(k, '#c98a58', O, 0.215, 0.03, 1, 20), k.t('#f0cfa2', [0, 0.015, 0], 0.17, 0.2, TAU, FLAT, 'lit'))),
        froth: many(7, (k, i) => ball(k, i % 2 ? '#f6dfba' : '#fff0d8', O, 0.03)),
      }),
      move({ mortar, pestle, spice, tea, froth }, p, { k, u, t, turned, burnt, food, bad }) {
        bad.position.y = 0.1; // a tall cup, narrow at the foot
        bad.scale.setScalar(0.7);
        const pound = (1 - smooth(0.19, 0.22, k)) * smooth(0, 0.03, k),
          hit = Math.abs(sin(t * 7.5)), // 0: down in the bowl
          tip = turned ? 0 : smooth(0.21, 0.27, k) * (1 - smooth(0.34, 0.4, k)),
          home = [-0.33, 0.27];
        // it stands in front of the kettle, goes up and over, and comes back empty
        mortar.position.set(home[0] - tip * 0.06, tip * 0.5 + (1 - hit) * 0.006 * pound, home[1] - tip * 0.33);
        mortar.rotation.z = -tip * 1.5;
        mortar.scale.setScalar(1 - tip * 0.15);
        pestle.position.set(home[0] + sin(t * 3.7) * 0.02 * pound, pound > 0.02 ? 0.09 + hit * 0.11 * pound : 0.05, home[1]);
        if (pound <= 0.02) pestle.position.set(home[0] + 0.13, 0.03, home[1] + 0.06); // done with: it lies on the counter
        pestle.rotation.set(0, 0.35, pound > 0.02 ? sin(t * 3.7) * 0.16 - 0.12 : Math.PI / 2 - 0.05);
        if (tip > 0.3) p.lid.position.y += tip * 0.16, (p.lid.position.x += tip * 0.12), (p.lid.rotation.z -= tip * 0.6);
        spice.children.forEach((m, i) => {
          const a = i * 1.047,
            q = clamp((k - 0.255 - i * 0.012) / 0.07, 0, 1); // on its way into the kettle
          m.visible = !turned && q < 1;
          if (q > 0) m.position.set(lerp(-0.27, -0.17, q), 0.6 - q * q * 0.24, lerp(-0.06, -0.14, q)), m.rotation.set(q * 5, a, q * 3);
          else {
            m.position.set(cos(a) * 0.05, 0.135 + (1 - hit) * 0.05 * pound * (0.4 + (i % 3) * 0.3), sin(a) * 0.05).applyAxisAngle(Z, mortar.rotation.z).add(mortar.position);
            m.rotation.set(0, a, (1 - hit) * 0.5 * pound);
          }
          m.scale.setScalar(0.85);
        });
        // the long pull
        const high = u < 1 ? smooth(0.3, 0.52, u) * (1 - smooth(0.62, 0.86, u)) * 0.36 : 0;
        p.pot.position.y += high;
        p.lid.position.y += high;
        p.stream.position.y += high;
        if (p.stream.visible) p.stream.scale.set(1.25 - high, 0.24 + high, 1.25 - high);
        // it rises in the cup by itself, narrower lower down; when it is full the spices are on top
        const full = turned ? smooth(0.32, 0.8, u) : 0;
        tea.visible = full > 0 && u < 0.86 && !burnt;
        tea.position.set(CUP[0], CUP[1] + lerp(0.13, 0.395, full) * SMALL, CUP[2]);
        tea.scale.set(SMALL * (0.55 + 0.45 * full), SMALL, SMALL * (0.55 + 0.45 * full));
        food.visible = turned && u >= 0.86 && !burnt;
        food.scale.set(1, 1, 1);
        food.position.y = 0.12 * sin(smooth(0.86, 1, u) * Math.PI) * 0.4;
        froth.children.forEach((m, i) => {
          const q = clamp((u - 0.42 - i * 0.045) / 0.28, 0, 1),
            a = i * 2.4;
          m.visible = turned && !burnt && q > 0 && q < 1;
          m.position.set(CUP[0] + cos(a) * (0.06 + q * 0.13), 0.24 + 4 * q * (1 - q) * 0.13, CUP[2] + sin(a) * (0.06 + q * 0.13));
          m.scale.setScalar(1 - q * 0.6);
        });
      },
    },
    // while it boils a small moon comes up over the cup; the big moment: it slips into the cup, and the flower opens
    moonmilk: {
      make: () => ({
        moon: shape((k) => {
          const P = [];
          for (let i = 0; i <= 12; i++) P.push([cos(0.75 + (i / 12) * 4.78) * 0.13, sin(0.75 + (i / 12) * 4.78) * 0.13]);
          for (let i = 1; i < 9; i++) P.push([0.055 + cos(5.38 - (i / 9) * 4.48) * 0.096, sin(5.38 - (i / 9) * 4.48) * 0.096]);
          k.shape('#fff0b0', P, 0.03, O, O, 'glow', 0.012);
        }),
        motes: many(8, (k, i) => k.s(i % 2 ? '#fff6c8' : '#d8ccff', O, 0.013 + (i % 3) * 0.004, O, 'glow', 0)),
        tea: shape((k) => (low(k, '#a898ea', O, 0.254, 0.02, 1, 20), k.t('#c8bcfa', [0, 0.008, 0], 0.225, 0.07, TAU, FLAT, G))),
        flower: many(PETALS + 1, (k, i) => (i < PETALS ? petal(k) : k.s('#ffe27a', [0, 0.028, 0], [0.042, 0.036, 0.042], O, 'glow', 0))),
      }),
      move({ moon, motes, tea, flower }, p, { k, u, t, turned, burnt, f, food }) {
        const up = smooth(0.02, 0.4, k),
          dive = turned ? smooth(0.05, 0.42, u) : 0,
          full = turned ? smooth(0.3, 0.72, u) : 0,
          open = turned ? smooth(0.5, 0.92, u) : 0,
          show = turned && u < 1 && !burnt, // while the flower opens it is ours; then the real one takes over
          size = SMALL;
        moon.visible = !turned || dive < 1;
        // up from behind the cup, low enough to stay clear of the dial, then in with a small jump
        moon.position.set(CUP[0] + 0.1 * (1 - dive), lerp(0.1 + up * 0.36 + sin(t * 1.8) * 0.015 * up, 0.2, dive) + sin(dive * Math.PI) * 0.2, lerp(CUP[2] - 0.2, CUP[2], dive));
        moon.rotation.z = 0.35 + sin(t * 1.3) * 0.08 - dive * 3;
        moon.scale.setScalar((0.35 + 0.65 * up) * (1 - dive * 0.7));
        food.visible = turned && !show && !burnt;
        food.scale.set(1, 1, 1);
        tea.visible = show && full > 0;
        const y = lerp(0.12, TEA, full),
          s = 0.6 + 0.4 * full; // the cup is narrower lower down
        tea.position.set(CUP[0], CUP[1] + y * size, CUP[2]);
        tea.scale.set(size * s, size, size * s);
        flower.visible = show || (!turned && k > 0.02);
        // until then the bud lies in the empty cup
        const z = size * (0.72 + 0.28 * open + (open < 1 ? sin(open * Math.PI) * 0.35 : 0));
        flower.position.set(CUP[0], CUP[1] + (turned ? y + 0.022 : 0.14) * size + sin(open * Math.PI) * 0.05, CUP[2]);
        flower.scale.setScalar(z);
        flower.rotation.y = (1 - open) * -2.4;
        flower.children.forEach((m, i) => i < PETALS && m.rotation.set(0, (i / PETALS) * TAU, lerp(1.42 + sin(t * 2) * 0.03, LIE, open), 'YXZ'));
        if (turned) f.rotation.y = 0;
        // motes of light keep the moon company; when the flower opens they fly out of it
        motes.children.forEach((m, i) => {
          const a = i * 0.785 + t * 0.9;
          if (!turned) {
            m.visible = up > 0.1;
            m.position.set(moon.position.x + cos(a) * (0.17 + (i % 3) * 0.03), moon.position.y + sin(a * 1.3) * 0.12, moon.position.z + 0.05 + sin(a) * 0.1);
            m.scale.setScalar(up * (0.7 + 0.3 * sin(t * 5 + i)));
          } else {
            const q = clamp((u - 0.5) / 0.5, 0, 1);
            m.visible = q > 0 && q < 1;
            m.position.set(CUP[0] + cos(i * 0.785) * q * 0.27, 0.24 + q * (0.22 + (i % 3) * 0.08), CUP[2] + sin(i * 0.785) * q * 0.2);
            m.scale.setScalar((1 - q) * 1.6);
          }
        });
      },
    },
  });
}
