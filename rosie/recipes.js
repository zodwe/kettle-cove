// More dishes for the menu, drawn like those in food.js: k is what gets eaten, b is what it stands on.
{
  const G = 'gloss',
    O = [0, 0, 0],
    FLAT = [Math.PI / 2, 0, 0],
    { plate, dab, leaf, cream, berry, skin } = BITS,
    cos = Math.cos,
    sin = Math.sin;
  // a corn cob along x, its tip at +x: rows of plump kernels. rows: which of the 12 rows to draw, C: their colours, chance of a toasted one
  BITS.cob = (k, C, rows, toast = 0) => {
    const r = rng(6);
    k.s(C[0], [-0.01, 0, 0], [0.33, 0.112, 0.112], O, G, 0);
    for (let j = 0; j < 13; j++) {
      const x = -0.28 + j * 0.049,
        w = 0.122 * Math.sqrt(1 - Math.max(0, (x + 0.06) / 0.42) ** 2.4);
      for (let i = 0; i < rows; i++) {
        const a = (i - (rows - 1) / 2) * 0.5236 + (j % 2) * 0.06;
        k.add(GEO.sph(6, 4), r() < toast ? '#c9782a' : C[1 + ((i + j) % 3)], [x, cos(a) * w, sin(a) * w], [0.027, 0.026, w * 0.29], [a, 0, 0], G, 0.12);
      }
    }
  };
  // one side of a taco: half a round that stands on its fold, open along the curve
  BITS.half = (k, c, z, lean, spots) => {
    const P = [];
    for (let i = 0; i < 17; i++) P.push([cos((i / 16) * Math.PI) * 0.25, sin((i / 16) * Math.PI) * 0.25]);
    k.push(0, 0.012, z, 0, 1, lean);
    k.shape(c, P, 0.012, O, O, 'lit', 0.01);
    for (const [x, y, w] of spots) k.e('#e0923a', [x, y, 0.017], [w, w * 0.75, 0.004], O, 'lit', 0);
    k.pop();
  };
  Object.assign(FOOD3, {
    corn(k, b) {
      // one fat cob in its own green leaves, and the butter already on the run
      plate(b, '#fff8ea', '#6fae5c', 0.41);
      k.push(0.055, 0.18, 0.02, 0.42, 1, 0, 0.08);
      BITS.cob(k, ['#f2a92a', '#ffd23e', '#ffdc5c', '#ffc632'], 11, 0.07);
      k.s('#c4e08e', [-0.3, 0, 0], [0.05, 0.112, 0.112], O, G); // where it sat on the stalk
      // the husk, peeled back
      for (const [a, o, s] of [[-1.5, 0.35, 1], [1.5, 0.35, 1], [2.4, 0.12, 1.1], [-2.4, 0.12, 1.1]]) {
        k.push(-0.27, cos(a) * 0.06, sin(a) * 0.06, 0, s, a);
        k.push(0, 0, 0, 0, 1, 0, o);
        k.e('#8fcf6a', [0.13, 0.05, 0], [0.17, 0.014, 0.075], O, G);
        k.e('#6fb552', [0.12, 0.066, 0], [0.14, 0.006, 0.012], O, G, 0);
        k.pop();
        k.pop();
      }
      for (const [y, z, a] of [[0.05, 0, 0.5], [0, 0.05, -0.1], [0, -0.05, 0.1]]) k.e('#a8dc7e', [-0.35, y, z], [0.1, 0.018, 0.045], [0, z * -8, -a], G);
      k.cap('#a9c978', [-0.36, 0, 0], 0.035, 0.08, [0, 0, Math.PI / 2], G);
      // butter: a pat on top, a pool under it, and three runaways
      k.s('#ffeb8a', [0.0, 0.128, 0.015], [0.105, 0.022, 0.075], O, G, 0);
      for (const [x, a, l] of [[-0.06, 0.75, 0.05], [0.03, 1.05, 0.085], [0.08, 0.6, 0.04]]) k.s('#ffeb8a', [x, cos(a) * 0.142, sin(a) * 0.142], [0.026, 0.014, l], [a, 0, 0], G, 0);
      k.x('#fff6b8', [-0.005, 0.165, 0.01], 0.12, 0.055, 0.1, 0.02, [0.08, 0.4, 0.06], G, 0);
      dab(k, 0.16, 0.128, 0.05, 0.035, 0.008);
      k.pop();
      for (const [x, z, w] of [[0.1, 0.24, 0.07], [0.19, 0.2, 0.035]]) k.s('#ffdf6a', [x, 0.05, z], [w, 0.01, w * 0.6], O, G, 0);
      for (let i = 0; i < 6; i++) k.x('#58a548', [-0.12 + i * 0.075, 0.052, 0.25 - (i % 3) * 0.02], 0.026, 0.008, 0.011, 0.003, [0, i * 2, 0], G);
    },
    taco(k, b) {
      // two of them, filled in the colours of an evening sky: violet, rose, orange, gold
      plate(b, '#fff3e0', '#3f9fb0', 0.42);
      for (const z of [-0.23, 0.0, 0.225]) b.cap('#5fbcc6', [0, 0.06, z], 0.028, z ? 0.36 : 0.5, [0, 0, Math.PI / 2], G);
      // what is in it looks out along the curve; a: how far round
      const on = (a, r, z, draw) => {
        k.push(cos(a) * r, sin(a) * r, z, 0, 1, 0, a - Math.PI / 2);
        draw();
        k.pop();
      };
      const one = (x, z, a, s) => {
        k.push(x, 0.055, z, a, s);
        BITS.half(k, '#f0b048', -0.02, -0.26, []);
        for (let i = 0; i < 9; i++) {
          on(0.3 + i * 0.318, 0.262, -0.035, () => k.t(i % 2 ? '#8f4fb8' : '#b56ad0', [0, 0.012, 0], 0.046, 0.26, 4, [0.3, i, i * 1.3], G));
          on(0.28 + i * 0.323, 0.248, 0.052, () => k.e(i % 2 ? '#7cc25c' : '#98d672', [0, 0, 0], [0.05, 0.034, 0.026], [0.2, 0, (i % 3) * 0.3 - 0.3], G)); // salad looks over the edge
        }
        for (const q of [0.62, 1.57, 2.52])
          on(q, 0.262, 0.012, () => {
            k.s('#eda43e', O, [0.085, 0.036, 0.04], [0, 0.2, 0], G, 0.12);
            for (let i = -1; i < 2; i++) k.e('#f8c264', [i * 0.04, 0.028 - Math.abs(i) * 0.008, 0.008], [0.02, 0.012, 0.018], O, G, 0);
          });
        for (const [q, c] of [[0.36, '#ff7f6a'], [1.08, '#ff9d3e'], [1.36, '#ff7f6a'], [2.05, '#ffc53e'], [2.82, '#ff9d3e']]) on(q, 0.292, 0.026, () => k.x(c, O, 0.052, 0.046, 0.046, 0.014, [q * 5, q * 9, 0.4], G));
        k.tube('#fffaf0', Array.from({ length: 9 }, (_, i) => [cos(0.62 + i * 0.24) * (0.3 + (i % 2) * 0.016), sin(0.62 + i * 0.24) * (0.3 + (i % 2) * 0.016), 0.03 + (i % 2) * 0.028]), 0.011, G);
        BITS.half(k, '#ffcb62', 0.024, 0.26, [[-0.13, 0.1, 0.022], [0.04, 0.05, 0.026], [0.13, 0.12, 0.018], [-0.01, 0.16, 0.02], [-0.06, 0.04, 0.014], [0.07, 0.17, 0.012]]);
        k.pop();
      };
      one(0.09, -0.14, 0.12, 1.02);
      one(-0.06, 0.09, 0.12, 1.02);
      k.push(0.27, 0.085, 0.235, 0.5, 1, -0.5);
      k.s('#7cc25c', O, [0.075, 0.045, 0.042], O, G);
      k.e('#e4f5b0', [0, 0.02, 0.016], [0.062, 0.028, 0.026], O, G, 0);
      k.pop();
      leaf(k, -0.27, 0.075, 0.24, 0.5, 0.9);
      leaf(k, -0.25, 0.075, 0.26, -0.9, 0.8);
    },
    coffee(k, b) {
      // a stout blue cup, black as a moonless harbour
      plate(b, '#fff8ea', '#ee9450', 0.36);
      b.lathe('#5b8fb8', [[0, 0], [0.13, 0], [0.18, 0.05], [0.215, 0.16], [0.22, 0.3], [0.196, 0.3], [0.18, 0.12], [0, 0.06]], [0, 0.04, 0], 1, G);
      b.t('#fffaf0', [0, 0.17, 0], 0.212, 0.022, TAU, FLAT, G);
      b.t('#5b8fb8', [0.26, 0.19, 0.02], 0.085, 0.24, TAU, O, G);
      k.c('#4a2c20', [0, 0.3, 0], 0.196, 0.03, 1, O, G, 0);
      k.t('#a8714a', [0, 0.313, 0], 0.18, 0.045, TAU, FLAT, G);
      for (const [x, z, r] of [[-0.07, 0.07, 0.02], [-0.03, 0.1, 0.013], [0.08, -0.05, 0.015]]) k.s('#c99a6a', [x, 0.317, z], [r, r * 0.6, r], O, G, 0);
      dab(k, 0.09, 0.318, 0.08, 0.035, 0.006);
      for (const [x, z, a] of [[-0.25, 0.17, 0.4], [-0.19, 0.24, 1.9]]) k.s('#5a3626', [x, 0.1, z], [0.045, 0.026, 0.03], [0, a, 0], G);
    },
    biscuit(k, b) {
      // three from the jar, one with a bite in it
      plate(b, '#fff8ea', '#7fb8dd', 0.36);
      const one = (x, y, z, rx, rz, seed) => {
        k.push(x, y, z, seed, 1, rx, rz);
        k.c('#dfa258', [0, 0, 0], 0.17, 0.05, 0.94, O, G, 0.05);
        k.s('#ebb56c', [0, 0.02, 0], [0.155, 0.025, 0.155], O, 'lit', 0.05);
        for (let i = 0; i < 8; i++) k.s(i % 4 ? '#54301f' : '#8a5638', [cos(i * 2.4 + seed) * 0.043 * Math.sqrt(i + 0.6), 0.042, sin(i * 2.4 + seed) * 0.043 * Math.sqrt(i + 0.6)], [0.024, 0.018, 0.022], O, G, 0);
        k.pop();
      };
      one(-0.12, 0.09, 0.07, 0.05, 0.05, 0.4);
      one(0.13, 0.1, 0.05, -0.05, -0.1, 2);
      one(0.0, 0.2, -0.03, 0.42, 0.08, 4);
      for (const [x, z] of [[0.05, 0.25], [-0.05, 0.27], [0.27, -0.1]]) k.s('#ebb56c', [x, 0.055, z], [0.018, 0.012, 0.015], O, 'lit');
    },
    latte(k, b) {
      // a wide cup, and a cat in the foam
      plate(b, '#fff8ea', '#e58f7b', 0.38);
      b.lathe('#fffaf2', [[0, 0], [0.13, 0], [0.18, 0.05], [0.27, 0.2], [0.285, 0.26], [0.26, 0.26], [0.2, 0.12], [0, 0.06]], [0, 0.04, 0], 1, G);
      b.t('#e58f7b', [0, 0.27, 0], 0.274, 0.02, TAU, FLAT, G);
      b.t('#fffaf2', [0.32, 0.2, 0.0], 0.085, 0.24, TAU, O, G);
      k.c('#c08a5c', [0, 0.265, 0], 0.258, 0.03, 1, O, G, 0);
      k.push(0, 0.272, 0.01);
      k.s('#fff6e6', [0, 0.012, 0.02], [0.15, 0.022, 0.125], O, 'lit', 0);
      for (const s of [-1, 1]) {
        k.s('#fff6e6', [s * 0.1, 0.012, -0.095], [0.045, 0.02, 0.062], [0, -s * 0.5, 0], 'lit', 0);
        k.s('#5a3626', [s * 0.058, 0.032, 0.005], [0.016, 0.008, 0.02], O, G, 0);
        k.s('#f5a6a0', [s * 0.095, 0.03, 0.05], [0.024, 0.006, 0.016], O, G, 0);
        for (const q of [-1, 1]) k.cap('#a8714a', [s * 0.175, 0.02, 0.045 + q * 0.018], 0.005, 0.07, [Math.PI / 2, 0, Math.PI / 2 + q * 0.16 * s], G, 0);
      }
      k.s('#c0604f', [0, 0.034, 0.042], [0.013, 0.007, 0.01], O, G, 0);
      k.pop();
    },
    popcorn(k, b) {
      // a striped tub, full to the brim and then some
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * TAU;
        b.x(i % 2 ? '#e8505f' : '#fffaf0', [sin(a) * 0.2, 0.17, cos(a) * 0.2], 0.112, 0.33, 0.03, 0.012, [0.13, a, 0], G);
      }
      b.c('#fffaf0', [0, 0.02, 0], 0.18, 0.04, 1, O, G);
      const r = rng(3);
      for (let i = 0; i < 46; i++) {
        const a = i * 2.4,
          q = 0.036 * Math.sqrt(i),
          y = 0.34 + 0.17 * (1 - (q / 0.25) ** 2);
        k.add(GEO.sph(10, 7), ['#fff8dc', '#ffeeb0', '#fffdf4'][i % 3], [cos(a) * q, y, sin(a) * q], [0.05 + r() * 0.015, 0.042 + r() * 0.012, 0.05], [r() * 3, r() * 3, 0], 'lit', 0.12);
        if (i % 3 === 0) k.e('#f6b93f', [cos(a) * q * 1.08, y + 0.03, sin(a) * q * 1.08 + 0.02], 0.018, O, G, 0);
      }
      for (const [x, z] of [[0.3, 0.12], [-0.27, 0.2]]) k.s('#fff8dc', [x, 0.04, z], [0.05, 0.04, 0.045], O, 'lit');
    },
    lemonade(k, b) {
      // a jar with a handle, lemon wheels against the glass and one on the rim
      b.c('#d6f0f2', [0, 0.015, 0], 0.19, 0.03, 1, O, G);
      ['#ffc928', '#ffd23a', '#ffdc52', '#ffe678'].forEach((c, i) => k.c(c, [0, 0.085 + i * 0.1, 0], 0.18, 0.102, 1, O, G, 0));
      b.t('#eefafa', [0, 0.47, 0], 0.182, 0.03, TAU, FLAT, G);
      b.t('#d6f0f2', [0.24, 0.26, 0], [0.1, 0.13, 0.1], 0.2, TAU, O, G);
      const wheel = (x, y, z, ry, s) => {
        k.push(x, y, z, ry, s, Math.PI / 2);
        k.c('#ffb41c', O, 0.1, 0.024, 1, O, G, 0);
        k.c('#fffdf0', [0, 0.004, 0], 0.088, 0.022, 1, O, G, 0);
        for (let i = 0; i < 6; i++) k.e('#ffdf3e', [cos(i * 1.047) * 0.046, 0.015, sin(i * 1.047) * 0.046], [0.033, 0.005, 0.019], [0, -i * 1.047, 0], G, 0);
        k.pop();
      };
      for (const [a, y] of [[-0.45, 0.17], [0.4, 0.32]]) wheel(sin(a) * 0.176, y, cos(a) * 0.176, a, 1);
      wheel(0.155, 0.51, 0.06, 0.35, 1.05);
      for (const [x, z, a] of [[-0.07, 0.06, 0.4], [0.05, -0.05, 1]]) k.x('#f4fdff', [x, 0.475, z], 0.11, 0.08, 0.11, 0.025, [0.2, a, 0.15], G);
      leaf(k, -0.05, 0.53, 0.04, 0.6, 1.2);
      leaf(k, -0.05, 0.53, 0.04, 2.5, 1.1);
      for (let i = 0; i < 5; i++) b.c(i % 2 ? '#ffffff' : '#3fa3a8', [-0.06 - i * 0.02, 0.48 + i * 0.065, -0.07], 0.021, 0.07, 1, [0, 0, 0.3], G, 0);
      dab(k, -0.13, 0.39, 0.13, 0.012, 0.03);
    },
    icecream(k, b) {
      // two scoops in a wafer, resting in a little stand
      b.c('#c98f66', [0, 0.02, 0], 0.2, 0.04, 1, O, G);
      for (const s of [-1, 1]) b.cap('#c98f66', [s * 0.15, 0.13, 0], 0.02, 0.2, O, G);
      b.t('#c98f66', [0, 0.24, 0], 0.15, 0.04, TAU, FLAT, G);
      k.lathe('#e2a45c', [[0, 0.04], [0.03, 0.05], [0.155, 0.36], [0.165, 0.39], [0.14, 0.39]], O, 1, G);
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * TAU;
        for (const s of [-1, 1]) k.cap('#c07f3a', [cos(a) * 0.098, 0.21, sin(a) * 0.098], 0.007, 0.3, [sin(a) * 0.36 + s * 0.2 * cos(a), 0, -cos(a) * 0.36 + s * 0.2 * sin(a)], G);
      }
      k.s('#93d6f0', [0, 0.45, 0], [0.18, 0.15, 0.18], O, 'lit', 0.12);
      for (let i = 0; i < 9; i++) k.s('#93d6f0', [cos(i * 0.7) * 0.15, 0.385, sin(i * 0.7) * 0.15], [0.05, 0.035, 0.05], O, 'lit', 0);
      k.s('#fff6e4', [0.01, 0.62, 0], [0.145, 0.13, 0.145], O, 'lit', 0.12);
      for (let i = 0; i < 8; i++) k.s('#fff6e4', [0.01 + cos(i * 0.785) * 0.12, 0.555, sin(i * 0.785) * 0.12], [0.042, 0.03, 0.042], O, 'lit', 0);
      const r = rng(6);
      for (let i = 0; i < 9; i++) k.s('#ffffff', [cos(i * 2.4) * 0.15, 0.44 + r() * 0.08, sin(i * 2.4) * 0.15], 0.012, O, G, 0);
      k.push(0.02, 0.77, 0.03, 0.3, 1, -0.25); // a sugar starfish
      k.shape('#ff9a7c', Array.from({ length: 10 }, (_, i) => [sin((i / 10) * TAU) * (i % 2 ? 0.04 : 0.09), cos((i / 10) * TAU) * (i % 2 ? 0.04 : 0.09)]), 0.03, O, O, G, 0.01);
      k.pop();
    },
    waffle(k, b) {
      plate(b, '#fff6e6', '#8fc4a8', 0.4);
      const waf = (y, a, z = 0) => {
        k.push(0, y, z, a);
        k.c('#e0a04a', [0, 0, 0], 0.27, 0.075, 1, O, G);
        for (let i = -2; i < 3; i++) {
          const w = 2 * Math.sqrt(0.265 ** 2 - (i * 0.1) ** 2);
          k.x('#f0ba66', [i * 0.1, 0.042, 0], 0.034, 0.035, w, 0.012, O, G);
          k.x('#f0ba66', [0, 0.042, i * 0.1], w, 0.035, 0.034, 0.012, O, G);
        }
        k.pop();
      };
      waf(0.09, 0.2);
      waf(0.18, 0.55, 0.01);
      for (const [x, z, l] of [[0.1, 0.24, 0.15], [-0.14, 0.22, 0.1], [0.25, 0.04, 0.12]]) k.cap('#a85f24', [x, 0.2 - l / 2, z], 0.024, l, O, G), k.s('#a85f24', [x * 0.8, 0.235, z * 0.8], [0.08, 0.012, 0.06], O, G, 0);
      cream(k, -0.02, 0.23, -0.03, 0.95);
      berry(k, 0.13, 0.28, 0.06, 0.06);
      for (const [x, z] of [[-0.15, 0.09], [-0.08, 0.15], [0.05, 0.16]]) k.s('#4a5fb4', [x, 0.26, z], 0.036, O, G);
    },
    pizza(k, b) {
      // a whole small pizza on a board, one slice pulled away
      b.c('#c98f66', [0, 0.025, 0], 0.42, 0.05, 1, O, G);
      b.x('#c98f66', [0.46, 0.025, 0.12], 0.2, 0.05, 0.11, 0.03, [0, -0.26, 0], G);
      const slice = (a0, a1, dx, dz) => {
        const n = Math.max(2, Math.round((a1 - a0) / 0.3)),
          s = (a1 - a0) / n;
        const fan = (c, r, y, h) => {
          const P = [[0, 0]];
          for (let i = 0; i <= n; i++) P.push([sin(a0 + i * s) * r, cos(a0 + i * s) * r]);
          k.shape(c, P, h, [dx, y, dz], [Math.PI / 2, 0, 0], G);
        };
        fan('#e2a552', 0.34, 0.075, 0.045);
        fan('#d8452e', 0.305, 0.092, 0.03);
        fan('#ffdc7a', 0.285, 0.104, 0.028);
        for (let i = 0; i <= n; i++) k.s('#e8b05c', [dx + sin(a0 + i * s) * 0.335, 0.095, dz + cos(a0 + i * s) * 0.335], [0.055, 0.04, 0.055], O, G, 0.1);
      };
      slice(0.62, 5.95, -0.01, -0.01);
      slice(-0.3, 0.55, 0.03, 0.11);
      for (const [a, q] of [[1.2, 0.19], [2.3, 0.12], [3.1, 0.22], [4.2, 0.17], [5.2, 0.2]]) k.c('#e0503a', [sin(a) * q, 0.152, cos(a) * q], 0.064, 0.018, 1, O, G), k.s('#f08468', [sin(a) * q - 0.012, 0.161, cos(a) * q], [0.02, 0.005, 0.016], O, G, 0);
      k.c('#e0503a', [0.055, 0.152, 0.3], 0.055, 0.018, 1, O, G);
      for (const [a, q] of [[1.75, 0.22], [2.75, 0.24], [3.7, 0.1], [4.75, 0.24]]) k.t('#3f3a48', [sin(a) * q, 0.153, cos(a) * q], 0.022, 0.4, TAU, FLAT, G);
      leaf(k, 0, 0.156, -0.03, 0.4, 1.2);
      leaf(k, 0, 0.156, -0.03, 2.6, 1.1);
      leaf(k, -0.02, 0.156, -0.03, 4.4, 1);
    },
    cupcake(k, b) {
      plate(b, '#ffe3ea', '#f088a4', 0.34);
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * TAU;
        k.x(i % 2 ? '#8fd6cf' : '#6fc3bd', [sin(a) * 0.155, 0.15, cos(a) * 0.155], 0.062, 0.2, 0.03, 0.01, [0.2, a, 0], G);
      }
      k.c('#e8b46a', [0, 0.2, 0], 0.17, 0.12, 1.12, O, 'lit');
      // a cloud of icing with a sleepy face
      for (const [h, r] of [[0.28, 0.19], [0.35, 0.155], [0.42, 0.115], [0.485, 0.07]]) k.add(GEO.sph(14, 7), '#fffaf6', [h * 0.05, h, 0], [r, 0.06, r], [0.12, 0, 0.08], G, 0.12);
      k.s('#fffaf6', [0.03, 0.54, 0], [0.034, 0.04, 0.034], O, G);
      for (const s of [-1, 1]) {
        k.t('#5a4048', [s * 0.055, 0.345, 0.158], 0.02, 0.24, Math.PI, [-0.3, s * 0.3, Math.PI]);
        k.e('#ffa9a0', [s * 0.1, 0.31, 0.162], [0.026, 0.015, 0.01], [0, s * 0.6, 0], 'lit', 0);
      }
      const r = rng(12);
      for (let i = 0; i < 16; i++) {
        const a = r() * TAU,
          y = 0.3 + r() * 0.17,
          q = 0.21 - (y - 0.28) * 0.6;
        if (cos(a) < 0.55) k.cap(['#ff9fbd', '#ffd24d', '#8fd6cf', '#b99af0'][i % 4], [sin(a) * q, y, cos(a) * q], 0.009, 0.028, [r() * 3, r() * 3, 0], G);
      }
    },
    sushi(k, b) {
      // six rolls on a wooden stand, and two little bowls
      b.x('#c98f66', [0, 0.1, 0], 0.84, 0.05, 0.46, 0.02, O, G);
      for (const s of [-1, 1]) b.x('#a8704a', [s * 0.28, 0.045, 0], 0.06, 0.09, 0.42, 0.02, O, G);
      const mid = ['#ff8f6e', '#8fcf6a', '#ffd24d'];
      for (let i = 0; i < 6; i++) {
        const x = -0.28 + (i % 3) * 0.19,
          z = i < 3 ? -0.1 : 0.1;
        k.c('#2f4a40', [x, 0.185, z], 0.088, 0.12, 1, O, G);
        k.c('#fffdf6', [x, 0.194, z], 0.078, 0.115, 1, O, 'lit', 0);
        for (let q = 0; q < 6; q++) k.s('#ffffff', [x + cos(q * 1.05) * 0.056, 0.25, z + sin(q * 1.05) * 0.056], 0.016, O, 'lit', 0);
        k.c(mid[i % 3], [x, 0.2, z], 0.036, 0.115, 1, O, G, 0);
      }
      // and one of salmon on rice
      k.s('#fffdf6', [0.29, 0.17, -0.05], [0.075, 0.05, 0.13], O, 'lit');
      k.s('#ff8a66', [0.29, 0.215, -0.05], [0.08, 0.026, 0.15], O, G);
      for (let i = -1; i < 2; i++) k.x('#ffd3c0', [0.29, 0.241, -0.05 + i * 0.07], 0.11, 0.004, 0.012, 0.002, [0, 0.4, 0], G);
      b.c('#4f86c2', [0.3, 0.15, 0.15], 0.065, 0.05, 1.2, O, G);
      k.c('#5a3428', [0.3, 0.172, 0.15], 0.065, 0.012, 1, O, G, 0);
      for (const s of [-1, 1]) b.cap('#8a4a3c', [0.02 + s * 0.02, 0.14, 0.27], 0.011, 0.6, [0, s * 0.03, Math.PI / 2], G);
    },
    noodles(k, b) {
      b.lathe('#e0505f', [[0, 0], [0.16, 0], [0.17, 0.03], [0.31, 0.13], [0.365, 0.28], [0.365, 0.3], [0.335, 0.3], [0.27, 0.15], [0, 0.08]], O, 1, G);
      b.t('#fff3da', [0, 0.298, 0], 0.35, 0.05, TAU, FLAT, G);
      k.c('#c9803a', [0, 0.255, 0], 0.333, 0.03, 1, O, G, 0);
      // noodles heaped up in loops, the broth dark between them
      for (let i = 0; i < 11; i++) {
        const a = i * 2.4,
          q = i < 7 ? 0.13 : 0.05,
          r = i < 7 ? 0.105 + (i % 3) * 0.016 : 0.085;
        k.t(['#ffe08a', '#ffeeb4', '#ffd873'][i % 3], [cos(a) * q, 0.285 + (i < 7 ? (i % 3) * 0.012 : 0.03 + (i - 7) * 0.012), sin(a) * q], r, 0.17, TAU, [Math.PI / 2 + cos(i) * 0.16, sin(i) * 0.16, 0], G);
      }
      // half an egg, seaweed, a pink swirl and spring onions
      k.push(-0.16, 0.335, 0.15, 0, 1, 0.45, 0.15);
      k.s('#fffaf0', O, [0.1, 0.045, 0.082], O, G);
      k.s('#ff9f1e', [0, 0.026, 0.0], [0.052, 0.027, 0.046], O, G, 0);
      k.pop();
      for (let i = 0; i < 2; i++) k.x('#2f5a48', [-0.13 + i * 0.12, 0.41, -0.22 - i * 0.02], 0.17, 0.26, 0.014, 0.005, [-0.18, 0.3 - i * 0.2, 0.08 - i * 0.1], G);
      k.push(0.14, 0.35, 0.17, 0, 1, 0.45, -0.1);
      k.c('#ffffff', O, 0.085, 0.028, 1, O, G, 0);
      k.t('#ff6f9c', [0, 0.014, 0], 0.042, 0.24, 4.7, FLAT, G);
      k.pop();
      for (let i = 0; i < 9; i++) k.t(i % 2 ? '#5fae48' : '#8fd068', [-0.01 + cos(i * 2.4) * 0.03 * Math.sqrt(i), 0.36, 0.02 + sin(i * 2.4) * 0.026 * Math.sqrt(i)], 0.021, 0.4, TAU, [1.3, i, 0], G);
      for (const s of [-1, 1]) b.cap('#8a4a3c', [0.24 + s * 0.022, 0.325, 0.0], 0.013, 0.68, [Math.PI / 2, 0, s * 0.04 - 0.2], G); // across the rim
    },
    smoothie(k, b) {
      b.c('#d6f0f2', [0, 0.015, 0], 0.15, 0.03, 1, O, G);
      ['#8f4fb0', '#a862c4', '#c27cd4', '#dc9fe0'].forEach((c, i) => k.c(c, [0, 0.088 + i * 0.108, 0], 0.135 + i * 0.012, 0.11, 1.09, O, G, 0));
      b.lathe('#eefafa', [[0.182, 0.46], [0.196, 0.53], [0.186, 0.53], [0.172, 0.46]], O, 1, G);
      for (let i = 0; i < 9; i++) k.s('#efc4ee', [cos(i * 0.7) * 0.12, 0.5, sin(i * 0.7) * 0.12], [0.06, 0.035, 0.06], O, G, 0);
      k.s('#efc4ee', [0, 0.51, 0], [0.13, 0.035, 0.13], O, G, 0);
      berry(k, 0.17, 0.55, 0.05, 0.07);
      for (const [x, z] of [[-0.06, 0.08], [0.02, 0.1], [-0.02, 0.02]]) k.s('#4a5fb4', [x, 0.555, z], 0.036, O, G);
      leaf(k, -0.08, 0.55, 0.0, 2.7, 1.1);
      for (let i = 0; i < 5; i++) b.c(i % 2 ? '#ffffff' : '#7fc46a', [-0.05 - i * 0.02, 0.5 + i * 0.062, -0.06], 0.021, 0.066, 1, [0, 0, 0.31], G, 0);
      dab(k, -0.1, 0.4, 0.14, 0.012, 0.036);
    },
    smores(k, b) {
      // biscuit, chocolate, a marshmallow that gave in, biscuit; twice, in a tin tray
      b.x('#8fa6b4', [0, 0.02, 0], 0.82, 0.04, 0.5, 0.02, O, G);
      for (const s of [-1, 1]) b.x('#a9bdc9', [s * 0.4, 0.05, 0], 0.03, 0.07, 0.5, 0.015, O, G), b.x('#a9bdc9', [0, 0.05, s * 0.24], 0.82, 0.07, 0.03, 0.015, O, G);
      const one = (x, z, a, lid) => {
        k.push(x, 0.04, z, a);
        k.x('#d99a52', [0, 0.03, 0], 0.3, 0.045, 0.3, 0.02, O, 'lit');
        k.x('#6b3f28', [0, 0.066, 0], 0.27, 0.03, 0.27, 0.01, O, G);
        k.s('#6b3f28', [0.1, 0.04, 0.14], [0.035, 0.04, 0.02], O, G, 0);
        k.s('#fff6ea', [0, 0.13, 0], [0.17, 0.075, 0.17], O, G, 0.1);
        for (const [q, w] of [[0.4, 0.06], [2.2, 0.05], [4.4, 0.07]]) k.s('#fff6ea', [sin(q) * 0.13, 0.09, cos(q) * 0.13], [w, 0.045, w], O, G, 0);
        k.s('#e0a860', [0.03, 0.185, 0.03], [0.1, 0.022, 0.1], O, G, 0);
        k.push(0, 0.2, -0.02, 0.12, 1, lid);
        k.x('#e2a55c', [0, 0.01, 0], 0.3, 0.045, 0.3, 0.02, O, 'lit');
        for (let i = 0; i < 9; i++) k.s('#b87436', [((i % 3) - 1) * 0.085, 0.034, (((i / 3) | 0) - 1) * 0.085], [0.011, 0.005, 0.011], O, G, 0);
        k.pop();
        k.pop();
      };
      one(-0.2, 0, 0.2, 0.1);
      one(0.2, 0.02, -0.25, -0.16);
    },
    omelette(k, b) {
      // a golden blanket, not quite over all of the rice, with a wave of red sauce
      plate(b, '#eaf4fb', '#5b9cc9', 0.42);
      k.s('#f58f45', [0.1, 0.15, 0.02], [0.245, 0.12, 0.165], O, 'lit');
      const r = rng(8);
      for (let i = 0; i < 34; i++) {
        const u = 0.25 + r() * 0.68,
          a = 0.15 + r() * 2.4,
          w = Math.sqrt(1 - u * u);
        k.e(i % 6 ? ['#ffb06a', '#ffa052', '#ffc186'][i % 3] : '#7cc25c', [0.1 + u * 0.245, 0.15 + sin(a) * w * 0.123, 0.02 + cos(a) * w * 0.168], [0.03, 0.021, 0.021], [0, r() * 3, r() * 3], G, 0);
      }
      const at = (u, a, up = 0) => {
        const w = Math.max(0, 1 - Math.abs(u) ** 2.3) ** 0.62;
        return [u * 0.35 - 0.02, 0.06 + sin(a) * w * (0.235 + up), 0.02 + cos(a) * w * (0.215 + up)];
      };
      k.add(skin(26, 16, (u, v) => {
        const a = v * Math.PI,
          end = 0.36 + sin(a * 5) * 0.045,
          x = u * (end + 1) - 1;
        return [...at(x, a, u > 0.9 ? 0.012 : 0), 0.95 + 0.05 * sin(x * 9 + a * 3)];
      }), '#ffd34a', O, 1, O, G, 0.16);
      k.tube('#fff0a8', Array.from({ length: 13 }, (_, i) => at(0.36 + sin((i / 12) * Math.PI * 5) * 0.045, (i / 12) * Math.PI, 0.006)), 0.013, G); // how thick it is
      k.tube('#dc3a2a', Array.from({ length: 25 }, (_, i) => at(-0.72 + i * 0.041, 1.3 - 0.5 * sin(i * 1.047), 0.006)), 0.017, G);
      for (const [x, z, c] of [[-0.27, 0.21, '#5fae48'], [-0.33, 0.15, '#6fbf56'], [-0.21, 0.25, '#7cc25c']]) k.s(c, [x, 0.12, z], [0.05, 0.05, 0.05], O, 'lit', 0.15), k.cap('#a8d68a', [x, 0.08, z], 0.018, 0.03, O, G);
      k.s('#e8453c', [0.2, 0.1, 0.25], 0.05, O, G);
      leaf(k, 0.2, 0.145, 0.25, 0.5, 0.6);
      dab(k, -0.17, 0.235, 0.12, 0.05, 0.01, [0.7, 0, 0.12]);
    },
    dipped(k, b) {
      // five fat strawberries, each with its nose in chocolate, dark or white
      plate(b, '#fffaf0', '#c98fd6', 0.4);
      const one = (x, y, z, a, white, s = 1.35) => {
        k.push(x, y, z, a, s, -1.02);
        k.lathe('#f0384e', [[0, -0.15], [0.055, -0.115], [0.105, 0.0], [0.1, 0.06], [0, 0.085]], O, 1, G);
        k.lathe(white ? '#fff3e0' : '#5f3826', [[0, -0.165], [0.045, -0.142], [0.078, -0.09], [0.106, -0.022], [0.111, -0.01], [0.1, 0.0]], O, 1, G);
        for (let i = 0; i < 5; i++) k.e(white ? '#7a4a32' : '#fff3e0', [(i - 2) * 0.004, -0.128 + i * 0.026, 0.036 + i * 0.0165], [0.028 + i * 0.008, 0.0055, 0.008], [0, 0, i % 2 ? 0.35 : -0.35], G, 0);
        for (let i = 0; i < 9; i++) k.e('#ffe08a', [sin(i * 0.62 - 2.4) * 0.103, 0.022 + (i % 2) * 0.03, cos(i * 0.62 - 2.4) * 0.103], [0.0055, 0.009, 0.0055], O, G, 0);
        for (let i = 0; i < 6; i++) k.e(i % 2 ? '#5fb457' : '#7cc96a', [cos(i * 1.047) * 0.055, 0.09, sin(i * 1.047) * 0.055], [0.062, 0.013, 0.027], [0, -i * 1.047, 0.2], G, 0);
        k.cap('#5fb457', [0, 0.12, 0], 0.012, 0.05, O, G);
        k.pop();
      };
      one(-0.115, 0.29, -0.13, -0.2, 0);
      one(0.115, 0.29, -0.13, 0.2, 1);
      one(-0.21, 0.19, 0.08, -0.5, 1);
      one(0.0, 0.19, 0.11, 0, 0);
      one(0.21, 0.19, 0.08, 0.5, 0);
    },
    croissant(k, b) {
      plate(b, '#eef6ee', '#e8b45c', 0.42);
      // one big crescent: seven turns of dough, each tucked under its neighbour towards the tips
      k.add(skin(88, 14, (u, v) => {
        const p = u * 2 - 1,
          q = p * 1.5,
          a = v * TAU - 2, // the seam is underneath
          s = Math.abs(p) * 3.7 + 0.5 + 0.16 * sin(a) * (1 - Math.abs(p)),
          f = s % 1,
          w = 0.158 * (1 - 0.72 * Math.abs(p) ** 1.7) * Math.min(1, 14 * (1 - Math.abs(p)) + 0.05) ** 0.5 * (0.86 + 0.2 * f ** 0.6),
          R = 0.225 + cos(a) * w;
        return [sin(q) * R * 1.12, 0.06 + 0.135 * (1 - 0.6 * Math.abs(p) ** 1.7) + sin(a) * w * 0.95, 0.08 - cos(q) * R, f < 0.14 ? 0.52 : f > 0.86 ? 0.78 : 0.82 + 0.24 * Math.sin(f * 3.1)];
      }), '#f4b45a', O, 1, O, G, 0.2);
      b.c('#fffaf0', [0.0, 0.085, 0.24], 0.08, 0.09, 1.15, O, G);
      k.c('#e8503f', [0.0, 0.132, 0.24], 0.079, 0.012, 1, O, G, 0);
      dab(k, -0.025, 0.14, 0.255, 0.02, 0.004);
    },
    skewers(k, b) {
      plate(b, '#eaf4fb', '#3f9f9a', 0.42);
      for (const [x, z, a] of [[-0.24, 0.27, 0.6], [-0.2, 0.29, -0.5], [-0.27, 0.24, 2], [0.02, -0.3, 0.9], [-0.03, -0.3, 2.2]]) leaf(k, x, 0.075, z, a, 1.5, a > 1 ? '#7cc25c' : '#5fae48');
      // a prawn curled up tight, striped, with its tail in the air
      const bend = [0, 1, 2, 3, 4, 5].map((i) => skin(3, 9, (u, v) => {
        const s = (i + u) / 6,
          a = 2.5 - s * 4.5,
          w = (0.054 - 0.026 * s) * (0.93 + 0.14 * sin(u * Math.PI)) * (i === 0 ? Math.min(1, u * 2 + 0.02) ** 0.5 : 1),
          q = v * TAU,
          R = 0.07 + cos(q) * w;
        return [cos(a) * R, sin(a) * R, sin(q) * w];
      }));
      const prawn = (x) => {
        k.push(x, 0.01, 0, 0, 1, -0.75);
        bend.forEach((g, i) => k.add(g, i % 2 ? '#ffd0b8' : '#ff7f58', O, 1, O, G, 0.05));
        for (const s of [-1, 1]) k.e('#f0502e', [-0.055 + s * 0.012, -0.075 + s * 0.018, 0.0], [0.038, 0.013, 0.012], [0, 0, 0.35 + s * 0.35], G, 0);
        k.pop();
      };
      [[-0.12, 0.13, 0], [0.135, 0.13, 1]].forEach(([z, y, n]) => {
        k.push(0, y, z, 0.1);
        k.cap('#d9b37a', [0.01, 0, 0], 0.011, 0.86, [0, 0, Math.PI / 2], G);
        const x = (c, at, w) => k.x(c, [at, 0.01, 0], w, 0.13, 0.13, 0.025, [0.5, 0, 0], G);
        x(n ? '#5fae48' : '#ffc928', -0.29, 0.055);
        prawn(-0.155);
        x(n ? '#ffc928' : '#5fae48', -0.015, 0.05);
        prawn(0.125);
        k.s('#e8372e', [0.28, 0.01, 0], [0.062, 0.068, 0.068], O, G, 0.1);
        dab(k, 0.265, 0.055, 0.045, 0.014, 0.01);
        k.pop();
      });
      k.push(-0.02, 0.11, 0.3, 0.1, 1, -0.6);
      k.s('#ffd23e', O, [0.07, 0.042, 0.04], O, G);
      k.e('#fff3b0', [0, 0.018, 0.016], [0.058, 0.026, 0.024], O, G, 0);
      k.pop();
    },
    cake(k, b) {
      // the whole sunrise, on a stand
      b.lathe('#ffe3ea', [[0, 0], [0.16, 0], [0.15, 0.03], [0.05, 0.06], [0.05, 0.1], [0.14, 0.13], [0.37, 0.14], [0.385, 0.165], [0, 0.16]], O, 1, G);
      ['#ff8f7a', '#ffb06a', '#ffd46e', '#ffe9a0'].forEach((c, i) => {
        k.c(c, [0, 0.2 + i * 0.085, 0], 0.28, 0.072, 1, O, 'lit');
        k.c('#fffaf6', [0, 0.241 + i * 0.085, 0], 0.284, 0.018, 1, O, G, 0);
      });
      k.c('#fffaf6', [0, 0.515, 0], 0.288, 0.05, 1, O, G);
      for (let i = 0; i < 9; i++) {
        const a = i * 0.698,
          l = 0.05 + (i % 3) * 0.035;
        k.cap('#fffaf6', [cos(a) * 0.283, 0.5 - l / 2, sin(a) * 0.283], 0.03, l, O, G);
      }
      for (let i = 0; i < 8; i++) {
        const a = i * 0.785 + 0.2;
        i % 2 ? berry(k, cos(a) * 0.2, 0.585, sin(a) * 0.2, 0.052) : cream(k, cos(a) * 0.2, 0.53, sin(a) * 0.2, 0.42);
      }
      // half a sugar sun comes up in the middle
      k.push(0, 0.54, 0);
      k.c('#ffc233', [0, 0.02, 0], 0.105, 0.03, 1, [Math.PI / 2, 0, 0], G);
      for (let i = 0; i < 7; i++) k.k('#ff9d3e', [cos(i * 0.52) * 0.145, 0.02 + sin(i * 0.52) * 0.145, 0], 0.024, 0.06, [0, 0, i * 0.52 - Math.PI / 2], G);
      for (const s of [-1, 1]) k.t('#5a4048', [s * 0.036, 0.055, 0.017], 0.015, 0.26, Math.PI, [0, 0, Math.PI]);
      k.pop();
    },
  });
}
