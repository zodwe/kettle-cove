// Eight more floor pieces for the cafe, each a little corner of its own: harbour, woodland, toy shop, tea house. Same rules as decor.js.
// What moves is small and lies on top: a cafe seen from the street (cafe.js) shows only MAKE, and that must look whole.
(() => {
  const { low } = Houses.parts,
    { rod } = Wear,
    { dot, ball, flat, ring, lie, star, pot, frond, legs, flower } = Decor.tools,
    FLAT = [Math.PI / 2, 0, 0],
    WOOD = '#a9714f',
    DARK = '#7d5040',
    PALE = '#e0b588',
    DRIFT = '#c4ab92',
    CREAM = '#fff3dc',
    GOLD = '#f0bd4e',
    RED = '#e2574c',
    TEAL = '#3f9aa0',
    MOSS = '#7fae62',
    INK = '#3a2f42',
    GLASS = ['#8fd8c8', '#a9dfee', '#c6ecd0', '#7fc4dc', '#f6c9d2', '#ffe3a3'],
    // a shape turned on the wheel, for things that are round from above
    cap = (k, c, x, y, z, r, h) => k.lathe(c, [[0, 0], [r * 0.8, -0.01], [r, h * 0.12], [r * 0.97, h * 0.36], [r * 0.74, h * 0.76], [r * 0.38, h * 0.97], [0, h]], [x, y, z]),
    // an empty raincoat on a peg: the peg is at 0, 0
    coat = (k, c, h) => {
      const d = mixc(c, '#7a4a3a', 0.22),
        w = h * 0.26;
      k.lathe(c, [[0, -h], [w * 1.12, -h], [w * 1.16, -h + 0.03], [w * 0.95, -h * 0.55], [w * 0.82, -h * 0.25], [w * 0.55, -h * 0.1], [0, -h * 0.05]], [0, 0, 0], [1, 1, 0.55]);
      for (const s of [-1, 1]) {
        ball(k, c, [s * w * 0.6, -h * 0.2, 0], [w * 0.36, w * 0.3, w * 0.3]);
        rod(k, c, [[s * w * 0.66, -h * 0.2, 0], [s * w * 1.05, -h * 0.4, 0.02], [s * w * 1.2, -h * 0.68, 0.05]], [w * 0.27, w * 0.27, w * 0.31], 9);
        rod(k, d, [[s * w * 1.195, -h * 0.655, 0.048], [s * w * 1.203, -h * 0.7, 0.052]], w * 0.335, 9);
        k.lo(d, [s * w * 0.55, -h * 0.68, w * 0.54], w * 0.5, 0.035, 0.03, 0.012, [0, s * 0.25, 0]);
      }
      // the hood hangs open, a collar folds over it
      k.add(GEO.sph(14, 9), c, [0, -h * 0.07, -0.02], [w * 0.66, w * 0.52, w * 0.4]);
      k.add(GEO.sph(14, 9), mixc(c, INK, 0.45), [0, -h * 0.065, w * 0.08], [w * 0.5, w * 0.36, w * 0.325]);
      for (const s of [-1, 1]) k.add(GEO.sph(10, 6), c, [s * w * 0.3, -h * 0.19, w * 0.36], [w * 0.36, w * 0.17, w * 0.14], [0.3, s * 0.4, s * 0.45]);
      for (let i = 0; i < 4; i++) dot(k, CREAM, [0, -h * (0.33 + i * 0.16), w * (0.46 + i * 0.055)], [0.024, 0.024, 0.014]);
    },
    boot = (k, c, x, z, ry) => {
      k.push(x, 0, z, ry);
      low(k, c, [0, 0.17, -0.03], 0.07, 0.26, 1.12, 12);
      k.add(GEO.sph(10, 7), c, [0, 0.055, 0.035], [0.075, 0.062, 0.125]);
      k.add(GEO.cyl(1, 14), CREAM, [0, 0.014, 0.02], [0.08, 0.028, 0.142]);
      lie(k, CREAM, [0, 0.29, -0.03], 0.073, 0.18);
      low(k, INK, [0, 0.292, -0.03], 0.068, 0.012, 1, 12);
      k.pop();
    },
    // a suitcase lying flat, its handle to the front
    trunk = (k, c, y, w, h, d) => {
      const b = mixc(c, '#5a3a34', 0.35);
      k.lo(c, [0, y + h / 2, 0], w, h, d, 0.055);
      k.lo(b, [0, y + h * 0.62, 0], w - 0.1, 0.016, d + 0.012, 0.006);
      k.lo(b, [0, y + h * 0.62, 0], w + 0.012, 0.016, d - 0.1, 0.006);
      for (const s of [-1, 1]) {
        k.lo(b, [s * w * 0.31, y + h / 2, 0], 0.06, h + 0.014, d + 0.014, 0.02);
        k.lo(GOLD, [s * w * 0.31, y + h * 0.6, d / 2 + 0.012], 0.045, 0.06, 0.02, 0.01);
        for (const q of [-1, 1]) for (const e of [0.04, h - 0.04]) dot(k, GOLD, [s * (w / 2 - 0.034), y + e, q * (d / 2 - 0.034)], 0.034);
      }
      rod(k, b, [[-0.09, y + h * 0.42, d / 2], [-0.08, y + h * 0.42, d / 2 + 0.045], [0.08, y + h * 0.42, d / 2 + 0.045], [0.09, y + h * 0.42, d / 2]], 0.016, 6);
    },
    shell = (k, c, p, r, rz = 0) => {
      k.push(p[0], p[1], p[2], 0, 1, 0, rz);
      for (let i = 0; i < 5; i++) k.add(GEO.sph(7, 5), i % 2 ? mixc(c, '#ffffff', 0.45) : c, [Math.sin((i - 2) * 0.5) * r * 0.55, Math.cos((i - 2) * 0.5) * r * 0.55, 0], [r * 0.22, r * 0.55, r * 0.2], [0, 0, -(i - 2) * 0.5]);
      dot(k, c, [0, 0, 0], [r * 0.32, r * 0.2, r * 0.2]);
      k.pop();
    },
    note = (k, c) => {
      k.add(GEO.sph(8, 6), c, [0, 0, 0], [0.045, 0.034, 0.02], [0, 0, 0.4], 'lit', 0);
      rod(k, c, [[0.036, 0.01, 0], [0.036, 0.15, 0], [0.085, 0.115, 0]], 0.01, 5);
    };

  Object.assign(Decor.MAKE, {
    raincoats(k) {
      // a driftwood post, everybody's wet things, and a tin for the drips
      low(k, DARK, [0, 0.035, 0], 0.27, 0.07, 0.9, 18);
      rod(k, DRIFT, [[0, 0.05, 0], [0.025, 0.6, 0], [-0.02, 1.15, 0], [0, 1.68, 0]], [0.06, 0.05, 0.045, 0.035], 9);
      for (const [s, y, z] of [[-1, 1.42, 0.07], [1, 1.2, 0.08], [0, 1.5, 0.14]]) {
        const x = s * 0.215;
        rod(k, DRIFT, [[0, y - 0.06, 0], [x * 0.6, y - 0.02, z * 0.7], [x, y + 0.05, z]], [0.028, 0.024, 0.02], 7);
        dot(k, PALE, [x, y + 0.055, z], 0.032);
      }
      k.push(-0.22, 1.43, 0.09, -0.25);
      coat(k, '#f6c445', 0.8);
      k.pop();
      k.push(0.23, 1.21, 0.1, 0.25);
      coat(k, '#5fb0b4', 0.62);
      k.pop();
      // a sou’wester on top
      k.push(0, 1.66, 0, 0.3, 1, 0.12, 0.1);
      k.lathe(RED, [[0.24, -0.03], [0.25, -0.015], [0.15, 0.03], [0.14, 0.09], [0.09, 0.15], [0, 0.165]], [0, 0, -0.02], [1, 1, 1.12]);
      lie(k, CREAM, [0, 0.035, -0.02], 0.148, 0.09);
      k.pop();
      // a striped scarf from the middle peg
      for (let i = 0; i < 7; i++) for (const s of [-1, 1]) if (i < 6 || s > 0) k.lo(i % 2 ? CREAM : RED, [s * 0.043, 1.47 - i * 0.075, 0.175 + Math.sin(i * 0.5) * 0.012], 0.075, 0.078, 0.03, 0.012);
      boot(k, RED, -0.2, 0.3, -0.25);
      boot(k, RED, -0.035, 0.31, 0.12);
      low(k, '#9fb2bc', [0.25, 0.09, 0.26], 0.105, 0.18, 1.2, 14);
      lie(k, '#c9d6dc', [0.25, 0.18, 0.26], 0.126, 0.1);
      low(k, '#6fc4dc', [0.25, 0.158, 0.26], 0.112, 0.012, 1, 14);
    },
    toadstools(k) {
      const r = rng(6);
      k.add(GEO.cyl(0.94, 28), '#8fbb68', [0, 0.02, 0], [0.73, 0.04, 0.63]);
      for (let i = 0; i < 15; i++) {
        const a = i * 0.419;
        k.add(GEO.sph(8, 6), i % 2 ? MOSS : '#9cc873', [Math.cos(a) * 0.63, 0.03, Math.sin(a) * 0.53], [0.09, 0.045 + r() * 0.03, 0.08]);
      }
      const stool = (x, z, h, w, c) => {
        k.lathe('#fbeed8', [[w * 0.5, 0], [w * 0.4, h * 0.3], [w * 0.36, h * 0.75], [w * 0.5, h]], [x, 0.03, z]);
        k.add(GEO.cyl(1, 18), '#f3dcc0', [x, h + 0.02, z], [w * 0.86, 0.03, w * 0.86]);
        cap(k, c, x, h + 0.03, z, w, w * 0.62);
        for (let i = 0; i < 7; i++) {
          const a = i * 0.898 + x * 5,
            q = i % 2 ? 0.84 : 0.72;
          k.add(GEO.sph(7, 5), CREAM, [x + Math.cos(a) * w * q, h + 0.03 + w * (i % 2 ? 0.36 : 0.47), z + Math.sin(a) * w * q], [w * 0.12, w * 0.1, w * 0.12]);
        }
      };
      // the table is an old stump, laid for tea
      k.lathe('#9a6f50', [[0.34, 0], [0.27, 0.07], [0.24, 0.25], [0.26, 0.44], [0.25, 0.46], [0, 0.46]], [0, 0.03, -0.1]);
      low(k, PALE, [0, 0.495, -0.1], 0.235, 0.02, 1, 20);
      for (const q of [0.17, 0.11, 0.05]) lie(k, '#c98f66', [0, 0.506, -0.1], q, 0.05);
      for (let i = 0; i < 4; i++) rod(k, '#9a6f50', [[Math.cos(i * 1.57 + 0.8) * 0.25, 0.14, -0.1 + Math.sin(i * 1.57 + 0.8) * 0.25], [Math.cos(i * 1.57 + 0.8) * 0.4, 0.04, -0.1 + Math.sin(i * 1.57 + 0.8) * 0.36]], [0.06, 0.03], 7);
      stool(-0.43, 0.16, 0.27, 0.225, RED);
      stool(0.44, 0.12, 0.33, 0.215, '#f0a04c');
      stool(0.06, 0.37, 0.2, 0.19, '#d98ab0');
      // an acorn teapot and two acorn cups
      k.lathe('#c98f5a', [[0, 0], [0.05, 0.005], [0.078, 0.05], [0.07, 0.1], [0, 0.12]], [0.01, 0.51, -0.16]);
      k.lathe(DARK, [[0.083, 0], [0.075, 0.035], [0.03, 0.058], [0, 0.06]], [0.01, 0.595, -0.16]);
      rod(k, DARK, [[0.01, 0.65, -0.16], [0.018, 0.685, -0.16]], 0.01, 5);
      rod(k, '#c98f5a', [[0.07, 0.55, -0.16], [0.11, 0.575, -0.16], [0.125, 0.61, -0.16]], [0.018, 0.014, 0.01], 6);
      ring(k, '#c98f5a', [-0.08, 0.56, -0.16], 0.03, 0.25);
      for (const [x, z] of [[-0.12, -0.03], [0.12, -0.02]]) low(k, DARK, [x, 0.53, z], 0.026, 0.045, 1.35, 10), low(k, '#e9b45a', [x, 0.55, z], 0.031, 0.008, 1, 10);
      // ferns, clover and small red ones at the back
      for (let i = 0; i < 9; i++) k.push(-0.36, 0, -0.33), frond(k, i % 2 ? '#6bab5c' : '#8cc470', i * 2.4, 0.2, 0.2 + (i % 3) * 0.06, 0.04, 0.035), k.pop();
      for (const [x, z, h] of [[0.36, -0.32, 0.2], [0.45, -0.26, 0.13], [0.29, -0.38, 0.12]]) low(k, '#fbeed8', [x, h / 2 + 0.02, z], 0.024, h, 0.8, 8), cap(k, '#b98ad0', x, h, z, 0.06, 0.065);
      flower(k, '#ffffff', -0.2, 0.11, 0.51, 0.026);
      flower(k, '#ffffff', 0.32, 0.1, 0.45, 0.024);
    },
    luggage(k) {
      k.push(0, 0, 0, 0.04);
      trunk(k, '#a9654a', 0, 0.98, 0.32, 0.6);
      k.pop();
      k.push(-0.03, 0, 0, -0.1);
      trunk(k, '#5f9f95', 0.32, 0.84, 0.26, 0.53);
      k.pop();
      k.push(0.04, 0, 0, 0.12);
      trunk(k, '#f0c987', 0.58, 0.72, 0.22, 0.47);
      k.pop();
      // the smallest stands open a crack: somebody travels along
      k.push(0.0, 0.8, 0, -0.06);
      k.lo('#e08a8a', [0, 0.09, 0], 0.54, 0.18, 0.38, 0.045);
      k.lo('#7a4550', [0, 0.182, 0.0], 0.47, 0.012, 0.32, 0.005);
      for (const s of [-1, 1]) k.lo('#a85f66', [s * 0.17, 0.09, 0], 0.05, 0.19, 0.392, 0.018), k.lo(GOLD, [s * 0.17, 0.13, 0.197], 0.04, 0.05, 0.02, 0.01);
      rod(k, '#a85f66', [[-0.07, 0.08, 0.19], [-0.06, 0.08, 0.23], [0.06, 0.08, 0.23], [0.07, 0.08, 0.19]], 0.014, 6);
      k.push(0, 0.185, -0.18, 0, 1, -1.0);
      k.lo('#e08a8a', [0, 0.045, 0.19], 0.54, 0.09, 0.38, 0.04);
      k.lo('#ffe1d6', [0, -0.004, 0.19], 0.47, 0.012, 0.32, 0.005);
      for (const s of [-1, 1]) k.lo('#a85f66', [s * 0.17, 0.045, 0.19], 0.05, 0.094, 0.392, 0.018);
      k.pop();
      k.lo('#8fc0d8', [-0.15, 0.2, 0.03], 0.15, 0.05, 0.2, 0.02);
      k.lo(CREAM, [0.17, 0.2, 0.05], 0.12, 0.05, 0.16, 0.02);
      k.pop();
      // stickers from far away
      k.push(0, 0, 0, 0.04);
      flat(k, CREAM, [-0.41, 0.13, 0.302], 0.07, 0.07, 0.012);
      k.shape(RED, star(0.045), 0.006, [-0.41, 0.13, 0.31], [0, 0, 0.2], undefined, 0);
      k.lo('#8fc0d8', [0.41, 0.14, 0.303], 0.11, 0.09, 0.012, 0.005, [0, 0, -0.12]);
      k.shape(CREAM, [[-0.04, 0], [0.04, 0], [0, 0.045]], 0.006, [0.41, 0.125, 0.312], [0, 0, -0.12], undefined, 0);
      k.pop();
      k.push(-0.03, 0, 0, -0.1);
      k.lo('#ffd98a', [0.0, 0.52, 0.268], 0.13, 0.07, 0.012, 0.005, [0, 0, 0.1]);
      flat(k, '#e88aa8', [0.36, 0.45, 0.268], 0.05, 0.05, 0.012);
      k.pop();
      // a name tag, and a sun hat on the corner
      rod(k, DARK, [[0.12, 0.67, 0.27], [0.17, 0.6, 0.29], [0.18, 0.54, 0.3]], 0.007, 4);
      k.lo(CREAM, [0.185, 0.49, 0.305], 0.07, 0.1, 0.012, 0.005, [0, 0, 0.15]);
      k.push(-0.44, 0.35, 0.24, 0.2, 1, 0.95, 0.25);
      k.lathe('#f3d08a', [[0, 0], [0.19, 0], [0.195, 0.015], [0.1, 0.025], [0.095, 0.08], [0.06, 0.115], [0, 0.12]], [0, 0, 0]);
      lie(k, TEAL, [0, 0.035, 0], 0.1, 0.13);
      k.pop();
    },
    owlstand(k) {
      // a brass perch with a sleeper on it
      low(k, DARK, [0, 0.03, 0], 0.3, 0.06, 0.92, 22);
      low(k, GOLD, [0, 0.075, 0], 0.13, 0.05, 0.6, 16);
      rod(k, GOLD, [[0, 0.08, 0], [0, 1.0, 0]], 0.026, 8);
      ball(k, GOLD, [0, 0.55, 0], [0.045, 0.03, 0.045]);
      const hoop = Array.from({ length: 15 }, (_, i) => [Math.sin(-2.5 + (i / 14) * 5) * 0.37, 1.35 + Math.cos(-2.5 + (i / 14) * 5) * 0.42, -0.05]);
      rod(k, GOLD, [[0, 1.0, 0], [-0.12, 0.985, -0.03], ...hoop.slice(1, 14), [0.12, 0.985, -0.03], [0, 1.0, 0]], 0.018, 6);
      ball(k, GOLD, [0, 1.79, -0.05], 0.03);
      rod(k, WOOD, [[-0.33, 1.08, 0], [0.33, 1.08, 0]], 0.028, 8);
      // the owl
      const B = '#a5806a',
        L = '#f4e2c6';
      k.lathe(B, [[0, 0], [0.13, 0.01], [0.195, 0.1], [0.2, 0.2], [0.18, 0.31], [0.185, 0.38], [0.14, 0.47], [0, 0.5]], [0, 1.075, 0.02], [1, 1, 0.88]);
      for (const s of [-1, 1]) {
        k.add(GEO.cone(7), B, [s * 0.115, 1.56, 0.02], [0.05, 0.11, 0.04], [0, 0, -s * 0.35]);
        k.add(GEO.sph(10, 7), '#86634f', [s * 0.185, 1.24, 0.0], [0.05, 0.16, 0.11], [0.1, 0, s * 0.12]);
        for (let i = 0; i < 3; i++) k.add(GEO.sph(7, 5), '#75543f', [s * 0.19, 1.2 - i * 0.045, -0.02 - i * 0.02], [0.04, 0.07, 0.07], [0.3, 0, s * 0.1]);
        k.add(GEO.sph(12, 8), L, [s * 0.075, 1.435, 0.155], [0.085, 0.085, 0.045], [0, s * 0.3, 0]);
        rod(k, INK, [[s * 0.115, 1.437, 0.197], [s * 0.078, 1.417, 0.207], [s * 0.04, 1.437, 0.203]], 0.009, 5);
        for (const q of [-0.025, 0.02]) k.add(GEO.sph(6, 4), '#f0a04c', [s * 0.08 + q, 1.095, 0.13], [0.018, 0.035, 0.035]);
      }
      k.add(GEO.cone(6), '#f0a04c', [0, 1.395, 0.205], [0.024, 0.05, 0.022], [2.9, 0, 0]);
      k.add(GEO.sph(8, 5), '#86634f', [0, 1.03, -0.1], [0.075, 0.13, 0.03], [0.35, 0, 0]);
      // a nightcap, a cup of seeds and a pot of ivy at the foot
      k.push(0.02, 1.545, 0.02, 0, 1, 0, -0.1);
      rod(k, '#7f9fd0', [[0, 0, 0], [0.02, 0.09, 0], [0.1, 0.15, 0], [0.2, 0.08, 0.02]], [0.105, 0.075, 0.045, 0.02], 10);
      lie(k, CREAM, [0, 0.005, 0], 0.1, 0.24);
      ball(k, CREAM, [0.21, 0.055, 0.025], 0.036);
      k.pop();
      low(k, GOLD, [-0.29, 1.125, 0.0], 0.035, 0.06, 1.4, 10);
      low(k, '#8a5a3c', [-0.29, 1.15, 0.0], 0.043, 0.015, 1, 10);
      k.push(0.14, 0.05, 0.18, 0, 0.42);
      pot(k, '#e8a07a', 0.2, 0.3);
      for (let i = 0; i < 9; i++) frond(k, i % 2 ? '#6bab5c' : '#8cc470', i * 2.4, 0.26, 0.18, 0.3, 0.06);
      k.pop();
      for (const [x, z, a] of [[-0.12, 0.19, 0.7], [-0.02, 0.24, -0.5]]) k.add(GEO.sph(7, 4), a > 0 ? '#c79a80' : L, [x, 0.068, z], [0.065, 0.008, 0.02], [0, a, 0]);
    },
    cuckoopost(k) {
      // a pillar box with a cuckoo upstairs, painted like a toy
      const c = '#e06a5a',
        d = '#c24f48';
      low(k, d, [0, 0.05, 0], 0.32, 0.1, 0.94, 24);
      low(k, c, [0, 0.55, 0], 0.265, 0.92, 1, 24);
      lie(k, CREAM, [0, 0.16, 0], 0.267, 0.07);
      lie(k, CREAM, [0, 0.99, 0], 0.27, 0.09);
      low(k, d, [0, 1.03, 0], 0.31, 0.06, 1, 24);
      // the slot, the little door and what people painted on it
      k.lo(d, [0, 0.85, 0.255], 0.3, 0.11, 0.06, 0.025);
      k.lo(INK, [0, 0.845, 0.283], 0.22, 0.028, 0.012, 0.005);
      k.lo('#ffffff', [0.03, 0.875, 0.3], 0.15, 0.075, 0.012, 0.004, [0.35, 0, 0.08]);
      dot(k, RED, [0.03, 0.87, 0.31], [0.015, 0.015, 0.006]);
      k.lo(CREAM, [0, 0.5, 0.25], 0.3, 0.42, 0.06, 0.03);
      k.lo(d, [0, 0.5, 0.26], 0.24, 0.37, 0.06, 0.025);
      dot(k, GOLD, [0.095, 0.5, 0.297], 0.02);
      flower(k, '#ffffff', -0.01, 0.52, 0.3, 0.042);
      for (const s of [-1, 1]) k.add(GEO.sph(7, 5), '#8cc470', [-0.01 + s * 0.05, 0.42, 0.293], [0.045, 0.018, 0.008], [0, 0, s * 0.5]);
      rod(k, '#8cc470', [[-0.01, 0.48, 0.292], [-0.01, 0.37, 0.292]], 0.008, 4);
      // the house of the cuckoo
      k.lo(PALE, [0, 1.28, 0], 0.46, 0.46, 0.34, 0.03);
      k.shape(PALE, [[-0.23, 0], [0.23, 0], [0, 0.2]], 0.32, [0, 1.5, 0], [0, 0, 0], undefined, 0.01);
      for (const s of [-1, 1]) {
        k.lo(TEAL, [s * 0.155, 1.62, 0], 0.44, 0.05, 0.46, 0.02, [0, 0, -s * 0.72]);
        for (let i = 0; i < 4; i++) dot(k, CREAM, [s * (0.035 + i * 0.085), 1.685 - i * 0.075, 0.235], 0.028);
      }
      flat(k, WOOD, [0, 1.21, 0.172], 0.135, 0.135, 0.03, 24);
      flat(k, CREAM, [0, 1.21, 0.18], 0.115, 0.115, 0.03, 24);
      for (let i = 0; i < 12; i++) dot(k, i % 3 ? WOOD : RED, [Math.sin(i * 0.5236) * 0.092, 1.21 + Math.cos(i * 0.5236) * 0.092, 0.196], i % 3 ? 0.007 : 0.012);
      rod(k, INK, [[0, 1.21, 0.2], [-0.045, 1.24, 0.2]], 0.009, 4);
      rod(k, INK, [[0, 1.21, 0.202], [0.03, 1.282, 0.202]], 0.006, 4);
      k.lo(INK, [0, 1.46, 0.168], 0.15, 0.15, 0.012, 0.005); // the dark behind the shutters
      for (const s of [-1, 1]) k.lo(RED, [s * 0.108, 1.46, 0.2], 0.075, 0.155, 0.018, 0.006, [0, -s * 0.9, 0]);
      k.lo(WOOD, [0, 1.375, 0.2], 0.24, 0.025, 0.08, 0.01);
      // window boxes at the sides, and a parcel that did not fit
      for (const s of [-1, 1]) {
        k.lo(WOOD, [s * 0.26, 1.14, 0], 0.08, 0.07, 0.24, 0.02);
        for (let i = 0; i < 4; i++) ball(k, '#7dbb5a', [s * 0.265, 1.19, -0.09 + i * 0.06], 0.036), dot(k, ['#ffd24d', '#f59ab8'][i % 2], [s * 0.285, 1.22, -0.09 + i * 0.06], 0.024);
      }
      k.push(0.23, 0, 0.27, -0.3);
      k.lo('#d9a870', [0, 0.1, 0], 0.22, 0.2, 0.18, 0.02);
      k.lo(CREAM, [0, 0.1, 0], 0.03, 0.206, 0.186, 0.006);
      k.lo(CREAM, [0, 0.1, 0], 0.226, 0.03, 0.186, 0.006);
      for (const s of [-1, 1]) k.add(GEO.sph(7, 5), CREAM, [s * 0.035, 0.215, 0], [0.04, 0.02, 0.018], [0, 0, s * 0.4]);
      k.pop();
    },
    gramcorner(k) {
      // a tea house chest with a flower for a horn, records to look through and a cushion to do it on
      const c = '#8a5a48';
      legs(k, DARK, 0.42, 0.17, 0.12, 0.035);
      k.lo(c, [-0.02, 0.38, -0.14], 1.12, 0.54, 0.44, 0.035);
      k.lo('#a5705a', [-0.02, 0.66, -0.14], 1.2, 0.05, 0.5, 0.02);
      for (const x of [-0.3, 0.26]) {
        k.lo('#f7e2b8', [x, 0.38, 0.078], 0.47, 0.4, 0.02, 0.01, [0, 0, 0], 'glow', 0);
        for (let i = 0; i < 4; i++) k.lo(c, [x - 0.234 + i * 0.156, 0.38, 0.09], 0.022, 0.42, 0.02, 0.006);
        for (let i = 0; i < 3; i++) k.lo(c, [x, 0.19 + i * 0.19, 0.09], 0.49, 0.022, 0.02, 0.006);
      }
      for (const s of [-1, 1]) flat(k, GOLD, [-0.02 + s * 0.045, 0.38, 0.094], 0.022, 0.022, 0.02, 10);
      // the player
      k.lo('#c98f66', [-0.24, 0.735, -0.12], 0.42, 0.1, 0.38, 0.025);
      k.lo(GOLD, [-0.24, 0.7, -0.12], 0.44, 0.02, 0.4, 0.008);
      low(k, INK, [-0.26, 0.793, -0.09], 0.155, 0.014, 1, 26);
      rod(k, GOLD, [[-0.02, 0.76, -0.12], [0.03, 0.76, -0.12], [0.03, 0.7, -0.12]], 0.011, 5);
      // the horn opens like a morning glory
      rod(k, GOLD, [[-0.1, 0.78, -0.27], [-0.09, 0.93, -0.29], [-0.14, 1.04, -0.25]], [0.022, 0.026, 0.035], 8);
      k.push(-0.14, 1.03, -0.25, -0.25, 1, 0.95);
      k.lathe('#e88a94', [[0.035, 0], [0.05, 0.1], [0.09, 0.2], [0.18, 0.3], [0.26, 0.34], [0.262, 0.35], [0.17, 0.315], [0.08, 0.22], [0, 0.12]], [0, 0, 0]);
      for (let i = 0; i < 8; i++) k.add(GEO.sph(14, 6), i % 2 ? '#f3aab0' : '#e88a94', [Math.cos(i * 0.785) * 0.245, 0.345, Math.sin(i * 0.785) * 0.245], [0.075, 0.022, 0.1], [0, -i * 0.785, 0]);
      for (let i = 0; i < 8; i++) rod(k, CREAM, [[Math.cos(i * 0.785) * 0.07, 0.225, Math.sin(i * 0.785) * 0.07], [Math.cos(i * 0.785) * 0.16, 0.32, Math.sin(i * 0.785) * 0.16], [Math.cos(i * 0.785) * 0.215, 0.35, Math.sin(i * 0.785) * 0.215]], [0.012, 0.012, 0.005], 4);
      k.pop();
      // a paper lamp and a cup of tea beside it
      low(k, DARK, [0.38, 0.7, -0.2], 0.09, 0.025, 1, 14);
      k.add(GEO.sph(14, 10), '#ffedc2', [0.38, 0.85, -0.2], [0.125, 0.135, 0.125], [0, 0, 0], 'glow', 0);
      for (const y of [0.76, 0.805, 0.85, 0.895, 0.94]) lie(k, '#e6bf86', [0.38, y, -0.2], 0.127 * Math.sqrt(1 - ((y - 0.85) / 0.137) ** 2 * 0.98), 0.035);
      low(k, DARK, [0.38, 0.985, -0.2], 0.045, 0.02, 1, 12);
      low(k, TEAL, [0.17, 0.72, 0.0], 0.034, 0.07, 1.3, 12);
      low(k, '#b9803f', [0.17, 0.75, 0.0], 0.04, 0.008, 1, 12);
      // records in a crate, a cushion on the floor
      k.push(0.33, 0, 0.27, -0.12);
      for (const z of [-0.115, 0.115]) for (const y of [0.06, 0.15]) k.lo(PALE, [0, y, z], 0.38, 0.07, 0.022, 0.008);
      for (const s of [-1, 1]) k.lo(PALE, [s * 0.18, 0.105, 0], 0.022, 0.19, 0.24, 0.008);
      ['#e0705a', '#5b8fb8', '#f0bd4e', '#7fae72', '#c79ad0', CREAM].forEach((q, i) => k.lo(q, [(i % 2) * 0.012, 0.18, -0.08 + i * 0.031], 0.3, 0.3, 0.016, 0.004, [-0.13, 0, 0]));
      low(k, INK, [0.0, 0.265, 0.108], 0.09, 0.008, 1, 20, [Math.PI / 2 - 0.13, 0, 0]);
      low(k, RED, [0.0, 0.265, 0.113], 0.032, 0.01, 1, 12, [Math.PI / 2 - 0.13, 0, 0]);
      k.pop();
      k.add(GEO.sph(18, 9), '#5f9f95', [-0.27, 0.075, 0.26], [0.25, 0.085, 0.17]);
      dot(k, GOLD, [-0.27, 0.155, 0.26], [0.03, 0.016, 0.03]);
    },
    chimearch(k) {
      // two pieces of driftwood and a bough across: you can walk your eyes through it
      for (const s of [-1, 1]) {
        k.add(GEO.sph(20, 7), '#f0dcb0', [s * 0.72, 0.03, 0], [0.24, 0.08, 0.25]);
        for (const [x, z, r, q] of [[0.1, 0.16, 0.07, '#c9b8ae'], [-0.12, 0.13, 0.055, '#a8b0a8'], [0.08, -0.15, 0.065, '#b7a49c'], [-0.1, -0.13, 0.05, '#d8c9bd']]) ball(k, q, [s * 0.72 + x, 0.07, z], [r, r * 0.75, r]);
        rod(k, DRIFT, [[s * 0.72, 0.03, 0], [s * 0.78, 0.6, 0.02], [s * 0.7, 1.2, 0], [s * 0.6, 1.78, 0]], [0.065, 0.055, 0.05, 0.04], 9);
        rod(k, DRIFT, [[s * 0.745, 0.9, 0.01], [s * 0.6, 1.2, 0.06], [s * 0.56, 1.3, 0.05]], [0.028, 0.02, 0.01], 6);
        for (const y of [1.66, 1.71]) lie(k, CREAM, [s * 0.62, y, 0], 0.055, 0.3);
      }
      rod(k, DRIFT, [[-0.86, 1.64, 0], [-0.4, 1.78, 0.02], [0.1, 1.74, -0.01], [0.5, 1.8, 0.01], [0.86, 1.7, 0]], [0.03, 0.05, 0.052, 0.048, 0.025], 9);
      // a net with glass floats over one shoulder, a starfish on the other
      for (const [x, y, z, r, q] of [[-0.62, 1.52, 0.09, 0.09, '#7fc4dc'], [-0.72, 1.36, 0.09, 0.075, '#8fd8c8'], [-0.6, 1.33, 0.11, 0.06, '#f0bd4e']]) {
        ball(k, q, [x, y, z], r);
        ring(k, '#e9dcc0', [x, y, z], r * 1.02, 0.09);
        lie(k, '#e9dcc0', [x, y, z], r * 1.02, 0.09);
        dot(k, '#ffffff', [x - r * 0.35, y + r * 0.45, z + r * 0.75], r * 0.17);
      }
      rod(k, '#e9dcc0', [[-0.55, 1.78, 0.05], [-0.61, 1.62, 0.09]], 0.008, 4);
      rod(k, '#e9dcc0', [[-0.66, 1.75, 0.05], [-0.72, 1.44, 0.09]], 0.008, 4);
      k.shape('#f0917a', star(0.11, 0.42), 0.02, [0.66, 1.5, 0.055], [0, 0, 0.25], undefined, 0.012);
      for (let i = 0; i < 5; i++) dot(k, CREAM, [0.66 + Math.sin(i * 1.257 - 0.25) * 0.055, 1.5 + Math.cos(i * 1.257 - 0.25) * 0.055, 0.082], 0.009);
      // sea flowers in the sand
      for (const s of [-1, 1]) for (let i = 0; i < 4; i++) {
        const x = s * 0.72 - s * 0.13 + (i - 1.5) * 0.035,
          h = 0.24 + ((i * 3) % 4) * 0.045;
        rod(k, '#7fa870', [[x, 0.05, 0.1], [x + (i - 1.5) * 0.03, h, 0.12]], 0.008, 4);
        ball(k, i % 2 ? '#f59ab8' : '#d98ab0', [x + (i - 1.5) * 0.03, h, 0.12], 0.034);
      }
      // the knots of the cords; the chimes themselves swing (LIVE)
      for (let i = 0; i < 6; i++) dot(k, CREAM, [-0.4 + i * 0.16, 1.7, 0.02], 0.022);
    },
    glassfall(k) {
      const r = rng(21);
      low(k, '#c3b6ad', [0, 0.05, 0], 0.62, 0.1, 0.96, 30);
      // a basin set with sea glass all round
      k.lathe('#efe4d4', [[0.5, 0], [0.57, 0.05], [0.6, 0.25], [0.61, 0.31], [0.55, 0.32], [0.53, 0.24], [0, 0.22]], [0, 0.09, 0]);
      for (let j = 0; j < 2; j++) for (let i = 0; i < 26; i++) {
        const a = ((i + j * 0.5) / 26) * TAU;
        k.add(GEO.sph(7, 5), GLASS[(r() * 6) | 0], [Math.cos(a) * 0.59, 0.19 + j * 0.095, Math.sin(a) * 0.59], [0.052 + r() * 0.012, 0.04, 0.026], [0, Math.PI / 2 - a, r() - 0.5]);
      }
      k.add(GEO.cyl(1, 30), '#7fcfdc', [0, 0.35, 0], [0.545, 0.02, 0.545], [0, 0, 0], 'glow', 0);
      // the tower: bowls like opened shells, held by a twist of glass
      low(k, '#d8c9bd', [0, 0.42, 0], 0.13, 0.22, 0.7, 16);
      for (let j = 0; j < 9; j++) for (let i = 0; i < 4; i++) {
        const a = i * 1.571 + j * 0.42;
        k.add(GEO.sph(7, 5), GLASS[(i + j) % 4], [Math.cos(a) * 0.068, 0.5 + j * 0.09, Math.sin(a) * 0.068], [0.055, 0.062, 0.055]);
      }
      const bowl = (y, q) => {
        k.lathe('#efe4d4', [[0.04, 0], [q * 0.7, 0.05], [q, 0.13], [q * 1.02, 0.145], [q * 0.9, 0.13], [0, 0.1]], [0, y, 0]);
        for (let i = 0; i < 12; i++) {
          const a = i * 0.5236;
          k.add(GEO.sph(8, 5), i % 2 ? '#f9d6cf' : '#fff6ea', [Math.cos(a) * q * 0.88, y + 0.1, Math.sin(a) * q * 0.88], [q * 0.27, 0.028, q * 0.2], [0, -a, 0.75]);
        }
        k.add(GEO.cyl(1, 22), '#a5e2ea', [0, y + 0.136, 0], [q * 0.9, 0.014, q * 0.9], [0, 0, 0], 'glow', 0);
      };
      bowl(0.72, 0.34);
      bowl(1.14, 0.215);
      // on top a glass float that catches the light
      ball(k, '#a9dfee', [0, 1.42, 0], 0.125);
      dot(k, '#ffffff', [-0.045, 1.475, 0.095], 0.022, 'glow');
      ring(k, GOLD, [0, 1.42, 0], 0.128, 0.07);
      lie(k, GOLD, [0, 1.42, 0], 0.128, 0.07);
      shell(k, '#f59a8a', [0.0, 1.55, 0.0], 0.09);
      // things the sea brought, on the rim
      shell(k, '#f0a58a', [0.36, 0.42, 0.44], 0.1, -0.3);
      k.shape('#f0917a', star(0.09, 0.42), 0.018, [-0.38, 0.425, 0.43], [-1.0, 0, 0.3], undefined, 0.01);
      for (const [a, q] of [[2.6, '#8fd8c8'], [2.75, '#ffe3a3'], [0.1, '#f6c9d2'], [-0.6, '#7fc4dc']]) dot(k, q, [Math.cos(a) * 0.57, 0.42, Math.sin(a) * 0.57], [0.042, 0.026, 0.036]);
    },
  });
  // six chimes in two groups, so that they swing against each other: glass, shells and silver pipes on cords
  function hang(k, g) {
    for (let i = g; i < 6; i += 2) {
      const x = -0.4 + i * 0.16,
        L = [0.4, 0.62, 0.78, 0.7, 0.86, 0.5][i],
        y = 1.7 - L;
      rod(k, '#e9dcc0', [[x, 1.7, 0.02], [x, y, 0.02]], 0.007, 4);
      for (let j = 1; j * 0.13 < L - 0.16; j++) k.add(GEO.sph(8, 6), GLASS[(i * 2 + j) % 6], [x, 1.7 - j * 0.13, 0.02], [0.04, 0.032, 0.022], [0, 0, (j % 3) * 0.5]);
      if (i % 3 === 1) low(k, '#cfdbe2', [x, y - 0.08, 0.02], 0.022, 0.26, 1, 9), low(k, '#f4f8fa', [x, y + 0.05, 0.02], 0.025, 0.02, 1, 9);
      else shell(k, ['#f59a8a', '#f0bd4e', '#b98ad0'][i % 3], [x, y - 0.06, 0.02], 0.085, Math.PI);
    }
  }

  const turnTo = (t, every, from, to) => {
      // 0 most of the time, 1 between `from` and `to` seconds of every round, softly
      const u = t % every;
      return smooth(from, from + 0.35, u) * (1 - smooth(to - 0.35, to, u));
    };
  Object.assign(Decor.LIVE, {
    // rain that still drips off the small coat into the tin
    raincoats: [{
      make: (k) => k.add(GEO.sph(7, 6), '#8fd0e0', [0, 0, 0], [0.018, 0.027, 0.018], [0, 0, 0], 'lit', 0),
      tick(o, t) {
        const u = (t * 0.55) % 1,
          f = Math.max(0, u - 0.45) / 0.55;
        o.position.set(0.25, 0.57 - f * f * 0.41, 0.26);
        o.scale.setScalar(Math.min(1, u * 2.4) + 0.01);
      },
    }],
    // a snail goes for a walk round the tree rings
    toadstools: [{
      make(k) {
        k.add(GEO.sph(8, 5), '#f0d3a8', [0, 0.012, 0], [0.055, 0.014, 0.02]);
        ball(k, '#c9785a', [-0.008, 0.042, 0], [0.034, 0.034, 0.022]);
        ring(k, '#f0bd8a', [-0.008, 0.042, 0.016], 0.018, 0.25);
        ball(k, '#f0d3a8', [0.05, 0.028, 0], [0.016, 0.024, 0.014]);
        for (const s of [-1, 1]) rod(k, '#f0d3a8', [[0.052, 0.04, s * 0.006], [0.064, 0.068, s * 0.013]], 0.004, 4), dot(k, INK, [0.065, 0.071, s * 0.013], 0.006);
      },
      tick(o, t) {
        const a = -t * 0.07;
        o.position.set(Math.cos(a) * 0.195, 0.506, -0.1 + Math.sin(a) * 0.195);
        o.rotation.y = -a + Math.PI / 2;
        o.scale.x = 1 + Math.sin(t * 2.2) * 0.06;
      },
    }],
    // the mouse in the smallest case has a look now and then
    luggage: [{
      make(k) {
        ball(k, '#b9a7a4', [0, 0, 0], [0.06, 0.056, 0.058]);
        ball(k, '#cdbdb8', [0, -0.012, 0.042], [0.032, 0.026, 0.032]);
        dot(k, '#f08a94', [0, -0.004, 0.075], 0.011);
        for (const s of [-1, 1]) {
          k.add(GEO.sph(10, 7), '#b9a7a4', [s * 0.05, 0.053, -0.008], [0.038, 0.038, 0.013]);
          k.add(GEO.sph(8, 6), '#f3b9bd', [s * 0.05, 0.053, 0.0], [0.026, 0.026, 0.01]);
          dot(k, INK, [s * 0.027, 0.012, 0.05], 0.0095);
          ball(k, '#cdbdb8', [s * 0.035, -0.055, 0.05], [0.014, 0.012, 0.018]);
        }
        ball(k, RED, [0, -0.07, 0], [0.05, 0.035, 0.045]);
      },
      tick(o, t) {
        const up = 1 - turnTo(t, 11, 7, 10);
        o.position.set(0.01, 1.06 - (1 - up) * 0.17, 0.045);
        o.rotation.set(0.06, Math.sin(t * 0.8) * 0.45, 0);
        o.scale.setScalar(0.55 + up * 0.45);
      },
    }],
    // the owl breathes, and opens one eye to see who is there
    owlstand: [
      {
        make(k) {
          k.add(GEO.sph(14, 9), '#f4e2c6', [0, 0, 0], [0.135, 0.15, 0.06]);
          for (let j = 0; j < 3; j++) for (let i = 0; i < 4 - (j % 2); i++) k.add(GEO.sph(6, 4), '#c79a80', [(i - (3 - (j % 2)) / 2) * 0.05, 0.065 - j * 0.055, 0.056 - Math.abs(i - (3 - (j % 2)) / 2) * 0.009 - Math.abs(0.065 - j * 0.055) * 0.12], [0.014, 0.02, 0.008]);
        },
        tick(o, t) {
          o.position.set(0, 1.225, 0.145);
          const b = Math.sin(t * 1.3) * 0.03;
          o.scale.set(1 + b, 1 + b * 0.6, 1 + b * 2);
        },
      },
      {
        make(k) {
          k.add(GEO.sph(12, 8), '#ffd24d', [0, 0, 0], [0.047, 0.047, 0.012], [0, 0, 0], 'lit', 0);
          k.add(GEO.sph(10, 7), INK, [0, 0, 0.007], [0.029, 0.029, 0.01], [0, 0, 0], 'lit', 0);
          dot(k, '#ffffff', [0.01, 0.012, 0.016], 0.008);
        },
        tick(o, t) {
          const u = turnTo(t, 9, 5, 7.4);
          o.position.set(0.078, 1.43, 0.203);
          o.rotation.y = 0.2;
          o.scale.y = u + 0.001;
          o.visible = u > 0.03;
        },
      },
    ],
    // out it comes, with a letter
    cuckoopost: [{
      make(k) {
        ball(k, '#6fb3e0', [0, 0, 0], [0.052, 0.055, 0.06]);
        ball(k, CREAM, [0, -0.014, 0.022], [0.038, 0.038, 0.042]);
        k.add(GEO.cone(6), '#f0a04c', [0, 0.008, 0.072], [0.015, 0.035, 0.015], FLAT);
        for (const s of [-1, 1]) dot(k, INK, [s * 0.025, 0.02, 0.05], 0.009), k.add(GEO.sph(7, 5), '#4f93c4', [s * 0.05, -0.004, -0.01], [0.012, 0.03, 0.042]);
        k.add(GEO.cone(4), '#4f93c4', [0, 0.066, 0], [0.012, 0.035, 0.012]);
        k.lo('#ffffff', [0, -0.012, 0.1], 0.085, 0.052, 0.008, 0.003, [0.1, 0, 0.08]);
        dot(k, RED, [0, -0.012, 0.106], [0.01, 0.01, 0.005]);
      },
      tick(o, t) {
        const u = 1 - turnTo(t, 8, 4.4, 7.7);
        o.position.set(0, 1.455, 0.06 + u * 0.16);
        o.rotation.x = u * Math.max(0, Math.sin(t * 5)) * 0.28;
      },
    }],
    gramcorner: [
      {
        make(k) {
          low(k, RED, [0, 0, 0], 0.05, 0.008, 1, 18);
          dot(k, CREAM, [0.03, 0.005, 0], [0.012, 0.003, 0.012]);
          for (const q of [0.085, 0.12]) k.add(GEO.tor(0.012, 1.1, 8), '#8a7f98', [0, 0.001, 0], q, FLAT, 'lit', 0);
        },
        tick(o, t) {
          o.position.set(-0.26, 0.803, -0.09);
          o.rotation.y = -t * 2.2;
        },
      },
      ...[0, 1].map((i) => ({
        make: (k) => note(k, [TEAL, '#e0705a'][i]),
        tick(o, t) {
          const u = (t * 0.22 + i * 0.5) % 1;
          o.position.set(-0.24 + i * 0.1 + Math.sin(t * 1.6 + i * 2) * 0.05, 1.32 + u * 0.4, 0.1);
          o.scale.setScalar(Math.sin(u * Math.PI) + 0.01);
          o.rotation.z = Math.sin(t * 2 + i) * 0.2;
        },
      })),
    ],
    // a breath of wind goes through: the two groups swing against each other
    chimearch: [0, 1].map((g) => ({
      make(k) {
        k.push(0, -1.72, 0);
        hang(k, g);
        k.pop();
      },
      tick(o, t) {
        const w = 0.35 + 0.65 * Math.max(0, Math.sin(t * 0.42));
        o.position.y = 1.72;
        o.rotation.x = Math.sin(t * 1.9 + g * 2.4) * 0.09 * w;
        o.rotation.z = Math.sin(t * 1.4 + g * 3) * 0.035 * w;
      },
    })),
    glassfall: [
      {
        make(k) {
          // water over the lip of both bowls
          for (const [n, a0, y, q, h] of [[5, 0.3, 1.28, 0.21, 0.42], [7, 0, 0.86, 0.335, 0.5]])
            for (let i = 0; i < n; i++) {
              const a = a0 + (i / n) * TAU,
                w = (f, z) => [Math.cos(a) * f, z, Math.sin(a) * f];
              rod(k, '#dcf6fa', [w(q * 0.9, y - 0.005), w(q + 0.035, y - 0.01), w(q + 0.06, y - h * 0.45), w(q + 0.07, y - h)], [0.018, 0.022, 0.016, 0.012], 5, 'glow');
            }
        },
        tick(o, t) {
          o.rotation.y = Math.sin(t * 0.35) * 0.12;
          o.scale.x = o.scale.z = 1 + Math.sin(t * 5) * 0.012;
        },
      },
      {
        // a paper boat, round and round
        make(k) {
          k.shape('#ffffff', [[-0.045, 0], [0.045, 0], [0.085, 0.045], [-0.085, 0.045]], 0.045, [0, 0, 0], [0, 0, 0], undefined, 0.004);
          k.shape('#ffd9d2', [[-0.04, 0], [0.04, 0], [0, 0.085]], 0.008, [0, 0.04, 0], [0, 0, 0], undefined, 0.003);
        },
        tick(o, t) {
          const a = -t * 0.25;
          o.position.set(Math.cos(a) * 0.475, 0.358 + Math.sin(t * 2) * 0.004, Math.sin(a) * 0.475);
          o.rotation.set(0, -a + Math.PI / 2, Math.sin(t * 2.3) * 0.08);
        },
      },
    ],
  });
})();
