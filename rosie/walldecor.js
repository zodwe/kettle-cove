// More to hang on a wall and to lay on the floor, for the cafe and your house. Same rules as decor.js: a wall piece hangs around 0, 0 with
// the wall behind it at z = 0, a rug lies flat. Lamps and the paper moon throw a soft light on the wall once it is dark.
(() => {
  const { low } = Houses.parts,
    { rod } = Wear,
    { dot, ball, flat, ring, pts, star, flower } = Decor.tools,
    WOOD = '#a9714f',
    DARK = '#7d5040',
    PALE = '#e0b588',
    CREAM = '#fff3dc',
    GOLD = '#f0bd4e',
    TWINE = '#d9b98a',
    INK = '#3a2f42',
    UP = [-Math.PI / 2, 0, 0];

  // light on the wall round a lamp: nothing by day, a warm round glow at night. One material for all of them.
  const shine = patch(new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), { rim: 0 });
  const halo = (x, y, z, r, c) => {
    const N = 28,
      P = [x, y, z],
      C = col(c).toArray(),
      I = [];
    for (const [q, f] of [[0.2, 0.76], [0.4, 0.44], [0.6, 0.2], [0.8, 0.055], [1, 0]])
      for (let i = 0; i < N; i++) {
        const a = (i / N) * TAU;
        P.push(x + Math.cos(a) * r * q, y + Math.sin(a) * r * q, z);
        C.push(C[0] * f, C[1] * f, C[2] * f);
      }
    for (let i = 0; i < N; i++) {
      const j = (i + 1) % N;
      I.push(0, 1 + i, 1 + j);
      for (let q = 0; q < 4; q++) {
        const a = 1 + q * N;
        I.push(a + i, a + N + i, a + N + j, a + i, a + N + j, a + j);
      }
    }
    return [P, C, I];
  };
  const glow = (...L) => () => {
    const P = [],
      C = [],
      I = [];
    for (const [p, c, i] of L.map((q) => halo(...q))) {
      const n = P.length / 3;
      P.push(...p), C.push(...c), I.push(...i.map((v) => v + n));
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
    g.setIndex(I);
    const m = new THREE.Mesh(g, shine);
    m.renderOrder = 3;
    m.onBeforeRender = (R, scene) => (shine.opacity = scene === World.scene ? 0.4 * smooth(0.2, 0.8, World.night || 0) : 0); // never on the pictures in the shop
    return m;
  };

  // a flat piece of felt on the floor: points in x, z; layer j lies on top of j - 1
  const mat = (k, c, P, j = 0, s = 1) => k.shape(c, P.map(([x, z]) => [x * s, -z * s]), 0.014, [0, 0.012 + j * 0.006, 0], UP, undefined, 0),
    // a flat oval on the floor, turned by ry
    pad = (k, c, x, z, a, b, j, ry = 0, n = 16) => k.add(GEO.cyl(1, n), c, [x, 0.012 + j * 0.006, z], [a, 0.014, b], [0, ry, 0], 'lit', 0),
    // short stitches along a closed line
    stitch = (k, c, P, j, w = 0.05) => {
      for (const [i, [x, z]] of P.entries()) {
        const [a, b] = P[(i + 1) % P.length],
          L = Math.hypot(a - x, b - z),
          n = Math.max(1, Math.round(L / (w * 2)));
        for (let q = 0; q < n; q++) k.lo(c, [lerp(x, a, (q + 0.5) / n), 0.02 + j * 0.006, lerp(z, b, (q + 0.5) / n)], w, 0.006, 0.016, 0.002, [0, -Math.atan2(b - z, a - x), 0], 'lit', 0);
      }
    };
  // a flat little leaf on the wall
  const leaf = (k, c, x, y, z, a, b, r) => k.add(GEO.sph(7, 4), c, [x, y, z], [a, b, 0.009], [0, 0, r], 'lit', 0);

  const KITES = [
    [-0.42, 0.06, 0.24, 0.3, 0.32, '#e8705e', '#ffd98a'],
    [0.14, 0.2, 0.18, -0.22, 0.27, '#4fa3b8', '#fff3dc'],
    [0.52, -0.06, 0.13, 0.12, 0.23, '#8fbf6e', '#ff9fbd'],
  ];

  Object.assign(Decor.MAKE, {
    /* ---------- on the wall ---------- */
    wlamp(k) {
      // two bellflowers on a brass stem
      k.add(GEO.sph(12, 8), GOLD, [0, -0.02, 0.01], [0.075, 0.15, 0.035], [0, 0, 0], 'lit', 0.1);
      dot(k, '#ffe58f', [0, -0.02, 0.045], 0.03);
      for (const [s, y, r] of [[-1, 0.02, 1], [1, 0.13, 0.86]]) {
        rod(k, GOLD, [[0, -0.05, 0.03], [s * 0.07, y + 0.08, 0.1], [s * 0.17, y + 0.12, 0.17], [s * 0.245, y + 0.06, 0.19], [s * 0.25, y, 0.19]], [0.018, 0.016, 0.014, 0.012, 0.012], 6);
        k.push(s * 0.25, y, 0.19, 0, r);
        k.lathe('#f3cf98', [[0.155, -0.235], [0.112, -0.185], [0.098, -0.11], [0.082, -0.05], [0.03, -0.01], [0, 0]], [0, 0, 0], 1, 'glow');
        for (let i = 0; i < 6; i++) k.add(GEO.sph(6, 4), '#fbdcab', [Math.cos(i * 1.047) * 0.14, -0.225, Math.sin(i * 1.047) * 0.14], [0.052, 0.03, 0.052], [0, 0, 0], 'glow', 0);
        dot(k, '#fff6d8', [0, -0.235, 0], [0.05, 0.05, 0.05], 'glow');
        low(k, GOLD, [0, 0, 0], 0.042, 0.045, 0.5, 10);
        k.pop();
        leaf(k, '#7fa56a', s * 0.1, y + 0.02, 0.11, 0.075, 0.032, s * 0.75);
      }
      rod(k, GOLD, [[0, -0.14, 0.03], [0.03, -0.24, 0.05], [-0.02, -0.28, 0.06], [-0.045, -0.24, 0.06]], [0.014, 0.012, 0.01, 0.008], 5);
    },
    platerow(k) {
      // a rack with five plates in a row, and three cups on hooks
      k.lo(WOOD, [0, -0.02, 0.025], 1.5, 0.42, 0.05, 0.025);
      for (let i = 0; i < 9; i++) k.lo(i % 2 ? '#b98260' : '#c08a66', [-0.64 + i * 0.16, -0.0, 0.045], 0.15, 0.36, 0.03, 0.012);
      k.lo('#c98f66', [0, -0.18, 0.09], 1.56, 0.05, 0.18, 0.02);
      k.lo('#c98f66', [0, 0.21, 0.07], 1.6, 0.055, 0.14, 0.022);
      rod(k, '#c98f66', [[-0.74, -0.09, 0.165], [0.74, -0.09, 0.165]], 0.012, 6);
      for (const s of [-1, 1]) k.lo('#c98f66', [s * 0.755, 0, 0.08], 0.05, 0.4, 0.17, 0.02);
      const C = ['#5b9fc0', '#e0705a', '#7fae72', '#e8a83e', '#c98ab8'];
      C.forEach((c, i) => {
        k.push(-0.58 + i * 0.29, -0.005, 0.1, 0, 1, -0.12);
        flat(k, '#fffaf0', [0, 0, 0], 0.135, 0.135, 0.022, 22);
        ring(k, c, [0, 0, 0.012], 0.118, 0.1);
        flat(k, '#ffffff', [0, 0, 0.01], 0.085, 0.085, 0.012, 18);
        if (i === 0) leaf(k, c, -0.008, 0, 0.021, 0.045, 0.022, 0), k.add(GEO.cone(3), c, [0.045, 0, 0.021], [0.02, 0.032, 0.007], [0, 0, Math.PI / 2], 'lit', 0);
        else if (i === 1) flower(k, c, 0, 0, 0.018, 0.032);
        else if (i === 2) for (const s of [-1, 1]) leaf(k, c, s * 0.022, s * 0.012, 0.021, 0.04, 0.017, s * 0.7);
        else if (i === 3) k.shape(c, star(0.045, 0.5), 0.006, [0, 0, 0.022], [0, 0, 0], undefined, 0.003);
        else for (let j = 0; j < 5; j++) dot(k, c, [Math.cos(j * 1.257 + 0.3) * 0.045, Math.sin(j * 1.257 + 0.3) * 0.045, 0.018], [0.014, 0.014, 0.006]);
        k.pop();
      });
      for (const [x, c] of [[-0.44, '#8fc6cc'], [0, '#ffc9a8'], [0.44, '#a9cc90']]) {
        rod(k, GOLD, [[x, -0.2, 0.12], [x, -0.24, 0.12], [x, -0.255, 0.14], [x, -0.235, 0.155]], 0.008, 5);
        k.add(GEO.tor(0.24, TAU, 16), c, [x, -0.275, 0.135], [0.038, 0.038, 0.038], [0, Math.PI / 2, 0], 'lit', 0);
        k.push(x, -0.35, 0.135, 0, 1, 0, 0);
        k.lathe(c, [[0, -0.055], [0.045, -0.05], [0.066, 0], [0.07, 0.045], [0.06, 0.045], [0.05, 0]], [0, 0, 0]);
        ring(k, CREAM, [0, 0.002, 0.066], 0.012, 0.4);
        k.pop();
      }
    },
    pressed(k) {
      const card = (x, y, w, h, c, paper) => {
        k.lo(c, [x, y, 0.025], w, h, 0.05, 0.02);
        k.lo(mixc(c, '#3a2430', 0.25), [x, y, 0.042], w - 0.07, h - 0.07, 0.03, 0.008);
        k.lo(paper, [x, y, 0.05], w - 0.095, h - 0.095, 0.02, 0.004, [0, 0, 0], 'lit', 0);
      };
      const stem = (P, r = 0.006) => rod(k, '#7f9a58', P.map(([x, y]) => [x, y, 0.063]), r, 4);
      card(-0.36, 0.02, 0.46, 0.66, WOOD, '#fff8e6');
      card(0.1, 0.13, 0.36, 0.44, '#e0b588', '#f3f1dc');
      card(0.45, -0.07, 0.3, 0.56, '#8a9a86', '#fff3e4');
      // a poppy with a bud
      stem([[-0.38, -0.2], [-0.35, -0.02], [-0.36, 0.12]], 0.008);
      stem([[-0.37, -0.08], [-0.3, 0.02], [-0.25, 0.07]]);
      for (const [a, b, r] of [[-0.42, 0.14, 0.4], [-0.3, 0.14, -0.4], [-0.36, 0.2, 0], [-0.36, 0.1, 0]]) k.add(GEO.sph(10, 5), r ? '#e8705e' : '#f08a72', [a, b, 0.064 + (r ? 0 : 0.004)], [0.075, 0.066, 0.009], [0, 0, r], 'lit', 0);
      flat(k, INK, [-0.36, 0.15, 0.075], 0.026, 0.026, 0.008, 12);
      k.add(GEO.sph(8, 5), '#7f9a58', [-0.245, 0.09, 0.065], [0.024, 0.036, 0.009], [0, 0, -0.5], 'lit', 0);
      for (const [x, y, r] of [[-0.43, -0.12, 2.5], [-0.31, -0.15, 0.6], [-0.42, -0.04, 2.7]]) leaf(k, '#94ab68', x, y, 0.063, 0.062, 0.021, r);
      // two daisies
      for (const [x, y, r, a] of [[0.06, 0.19, 0.052, 0], [0.16, 0.12, 0.04, 0.3]]) {
        stem([[0.1, -0.03], [(x + 0.1) / 2, 0.06], [x, y]]);
        for (let i = 0; i < 9; i++) leaf(k, i % 2 ? '#d9c4ec' : '#c3a6e0', x + Math.cos(i * 0.698 + a) * r * 0.72, y + Math.sin(i * 0.698 + a) * r * 0.72, 0.067, r * 0.46, r * 0.2, i * 0.698 + a);
        flat(k, '#f3bf45', [x, y, 0.072], r * 0.36, r * 0.36, 0.008, 12);
      }
      leaf(k, '#94ab68', 0.05, 0.03, 0.063, 0.05, 0.018, 2.4);
      // a fern
      stem([[0.45, -0.28], [0.44, -0.1], [0.47, 0.1]], 0.007);
      for (let i = 0; i < 8; i++) for (const s of [-1, 1]) leaf(k, i % 2 ? '#7fae72' : '#93bd7c', 0.445 + i * 0.003 + s * (0.05 - i * 0.0045), -0.22 + i * 0.042, 0.063, 0.052 - i * 0.005, 0.015, s * 0.55);
      for (const [x, y] of [[-0.36, -0.235], [0.1, -0.045]]) k.lo('#d9c4a0', [x + 0.06, y, 0.062], 0.1, 0.012, 0.004, 0.002, [0, 0, 0], 'lit', 0); // the names, in tiny writing
    },
    kites(k) {
      // the line they hang from; the kites themselves are in LIVE, they stir a little
      rod(k, TWINE, [[-0.74, 0.34, 0.05], [-0.42, 0.29, 0.05], [0.14, 0.38, 0.05], [0.52, 0.27, 0.05], [0.74, 0.32, 0.05]], 0.008, 4);
      for (const s of [-1, 1]) dot(k, GOLD, [s * 0.74, s < 0 ? 0.34 : 0.32, 0.045], 0.026);
      for (const [x, y] of [[-0.42, 0.29], [0.14, 0.38], [0.52, 0.27]]) k.lo(PALE, [x, y - 0.005, 0.058], 0.028, 0.07, 0.022, 0.006);
    },
    helm(k) {
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI,
          c = Math.cos(a),
          s = Math.sin(a);
        rod(k, WOOD, [[-c * 0.36, -s * 0.36, 0.085], [c * 0.36, s * 0.36, 0.085]], 0.022, 8);
        for (const q of [-1, 1]) {
          rod(k, '#c98f66', [[q * c * 0.37, q * s * 0.37, 0.085], [q * c * 0.41, q * s * 0.41, 0.085], [q * c * 0.46, q * s * 0.46, 0.085], [q * c * 0.5, q * s * 0.5, 0.085]], [0.017, 0.029, 0.031, 0.018], 8);
          dot(k, '#e0b588', [q * c * 0.22, q * s * 0.22, 0.085], 0.034);
        }
      }
      ring(k, WOOD, [0, 0, 0.085], 0.335, 0.115);
      ring(k, '#c98f66', [0, 0, 0.112], 0.335, 0.05);
      for (let i = 0; i < 8; i++) dot(k, GOLD, [Math.cos(i * 0.785 + 0.39) * 0.335, Math.sin(i * 0.785 + 0.39) * 0.335, 0.124], [0.016, 0.016, 0.009]);
      flat(k, WOOD, [0, 0, 0.07], 0.11, 0.11, 0.13, 20);
      flat(k, GOLD, [0, 0, 0.14], 0.08, 0.08, 0.02, 20);
      k.shape('#fff0c0', star(0.055, 0.45), 0.008, [0, 0, 0.154], [0, 0, 0], undefined, 0.003);
      // a rope thrown over it, with a knot
      const T = pts(9, (_, i) => { const a = lerp(3.55, 5.0, i / 8); return [Math.cos(a) * (0.35 + Math.sin((i / 8) * Math.PI) * 0.1), Math.sin(a) * (0.35 + Math.sin((i / 8) * Math.PI) * 0.1), 0.14]; });
      rod(k, CREAM, T, 0.02, 6);
      for (const p of [T[0], T[8]]) k.add(GEO.tor(0.42, TAU, 12), CREAM, [p[0], p[1], 0.1], 0.052, [0, 0, 0], 'lit', 0), ball(k, '#e8d9b8', [p[0], p[1], 0.145], 0.028);
    },
    herbs(k) {
      // a bough on two loops, and what was picked hangs head down from it
      rod(k, '#b98a66', [[-0.72, 0.03, 0.11], [-0.3, 0.055, 0.12], [0.15, 0.035, 0.115], [0.7, 0.06, 0.11]], [0.024, 0.03, 0.028, 0.02], 8);
      rod(k, '#b98a66', [[0.42, 0.05, 0.12], [0.5, 0.11, 0.13]], [0.014, 0.007], 5);
      for (const s of [-1, 1]) {
        k.lo(DARK, [s * 0.56, 0.08, 0.015], 0.05, 0.15, 0.03, 0.015);
        rod(k, TWINE, [[s * 0.56, 0.12, 0.03], [s * 0.56, 0.06, 0.155], [s * 0.56, 0.0, 0.11], [s * 0.56, 0.05, 0.04]], 0.009, 5);
      }
      const r = rng(21),
        bunch = (x, len, wide, green, tip) => {
          rod(k, TWINE, [[x, 0.075, 0.12], [x, -0.06, 0.12]], 0.007, 4);
          k.add(GEO.cyl(1, 10), TWINE, [x, -0.085, 0.12], [0.034, 0.045, 0.034], [0, 0, 0], 'lit', 0);
          for (let i = 0; i < 9; i++) {
            const a = i * 2.4,
              q = (0.35 + (i % 3) * 0.32) * wide,
              L = len * (0.82 + r() * 0.18),
              ex = x + Math.cos(a) * q,
              ez = 0.12 + Math.sin(a) * q * 0.5;
            rod(k, green, [[x + Math.cos(a) * 0.02, -0.045, 0.12], [lerp(x, ex, 0.4), -0.1 - L * 0.3, lerp(0.12, ez, 0.4)], [ex, -0.09 - L, ez]], 0.008, 4);
            tip(ex, -0.09 - L, ez, i, x);
          }
        };
      bunch(-0.6, 0.25, 0.08, '#8fa86e', (x, y, z, i) => { for (let j = 0; j < 4; j++) dot(k, j % 2 ? '#9f86cf' : '#b7a0de', [x, y + j * 0.034, z], [0.022 - Math.abs(j - 1.5) * 0.003, 0.022, 0.022]); });
      bunch(-0.32, 0.3, 0.085, '#6f9a68', (x, y, z, i, o) => { for (let j = 0; j < 4; j++) k.add(GEO.sph(6, 4), (i + j) % 2 ? '#7fae78' : '#98bf88', [lerp(o, x, 1 - j * 0.17) + (j % 2 ? 0.022 : -0.022), y + j * 0.062, z], [0.034, 0.017, 0.02], [0, 0, j % 2 ? 0.7 : -0.7], 'lit', 0); });
      bunch(0.24, 0.24, 0.1, '#9aa868', (x, y, z) => { k.add(GEO.sph(8, 5), '#fffaf0', [x, y, z], [0.036, 0.014, 0.036], [0, 0, 0], 'lit', 0); dot(k, '#f3bf45', [x, y - 0.013, z], [0.018, 0.016, 0.018]); });
      bunch(0.62, 0.22, 0.075, '#7f9a58', (x, y, z, i) => { for (let j = 0; j < 3; j++) k.add(GEO.sph(6, 4), i % 2 ? '#8cb06a' : '#6fa06a', [x, y + 0.02 + j * 0.055, z], [0.032, 0.036, 0.013], [0, i, j - 1], 'lit', 0); });
      // red peppers on a string, and three heads of garlic
      rod(k, TWINE, [[-0.04, 0.07, 0.12], [-0.04, -0.36, 0.12]], 0.006, 4);
      for (let i = 0; i < 11; i++) k.add(GEO.cone(7), i % 3 ? '#e2574c' : '#f0843c', [-0.04 + (i % 2 ? 0.032 : -0.032), -0.05 - i * 0.031, 0.12 + (i % 3) * 0.014], [0.019, 0.09, 0.019], [Math.PI, 0, i % 2 ? 0.7 : -0.7], 'lit', 0);
      rod(k, TWINE, [[0.43, 0.08, 0.12], [0.43, -0.28, 0.12]], 0.01, 4);
      for (let i = 0; i < 3; i++) {
        const y = -0.09 - i * 0.095,
          x = 0.43 + (i % 2 ? 0.026 : -0.026);
        ball(k, '#fbf0e2', [x, y, 0.13], [0.052, 0.044, 0.05]);
        k.add(GEO.cone(6), '#efe0cc', [x, y + 0.05, 0.13], [0.018, 0.045, 0.018]);
      }
    },
    covemap(k) {
      // painted on a roll of paper: land below, the sea above
      const Z = 0.034,
        put = (c, P, j = 0) => k.shape(c, P, 0.004, [0, 0, Z + j * 0.005], [0, 0, 0], undefined, 0);
      for (const y of [0.43, -0.43]) {
        rod(k, WOOD, [[-0.64, y, 0.045], [0.64, y, 0.045]], 0.03, 9);
        for (const s of [-1, 1]) ball(k, GOLD, [s * 0.655, y, 0.045], 0.042);
      }
      rod(k, TWINE, [[-0.5, 0.45, 0.04], [0, 0.53, 0.02], [0.5, 0.45, 0.04]], 0.008, 4);
      dot(k, GOLD, [0, 0.53, 0.02], 0.024);
      k.lo('#f6e2b4', [0, 0, 0.018], 1.2, 0.84, 0.022, 0.005, [0, 0, 0], 'lit', 0);
      put('#8fcad2', [[-0.55, -0.37], [0.55, -0.37], [0.55, 0.37], [-0.55, 0.37]]);
      const shore = [[-0.55, 0.08], [-0.47, 0.1], [-0.38, 0.06], [-0.34, -0.03], [-0.24, -0.09], [-0.08, -0.115], [0.1, -0.1], [0.24, -0.05], [0.3, 0.05], [0.38, 0.13], [0.48, 0.15], [0.55, 0.12]],
        land = (d) => [[-0.55, -0.37], [0.55, -0.37], ...[...shore].reverse().map(([x, y]) => [x, y - d])];
      put('#bfe3e2', land(-0.045), 1);
      put('#f6dfa6', land(0), 2);
      put('#a5c983', land(0.05), 3);
      put('#8bb56f', pts(12, (a) => [-0.4 + Math.cos(a) * 0.12, -0.2 + Math.sin(a) * 0.09]), 4);
      put('#8bb56f', pts(12, (a) => [0.42 + Math.cos(a) * 0.11, -0.13 + Math.sin(a) * 0.1]), 4);
      // the lane, in stitches
      const lane = [[-0.42, -0.3], [-0.25, -0.24], [-0.08, -0.2], [0.1, -0.22], [0.24, -0.16], [0.33, -0.04]];
      for (let i = 0; i < 15; i++) {
        const f = (i / 14) * 4.99,
          a = lane[f | 0],
          b = lane[(f | 0) + 1];
        k.lo('#fff6dc', [lerp(a[0], b[0], f % 1), lerp(a[1], b[1], f % 1), Z + 0.024], 0.038, 0.013, 0.006, 0.003, [0, 0, Math.atan2(b[1] - a[1], b[0] - a[0])], 'lit', 0);
      }
      // the cafe, two houses, the lighthouse, trees
      const house = (x, y, s, wall, roof) => (k.lo(wall, [x, y, Z + 0.026], 0.085 * s, 0.065 * s, 0.012, 0.004), k.shape(roof, [[-0.06 * s, 0], [0.06 * s, 0], [0, 0.06 * s]], 0.012, [x, y + 0.03 * s, Z + 0.028], [0, 0, 0], undefined, 0));
      house(-0.08, -0.15, 1.35, '#fff3dc', '#2f8a92');
      house(-0.3, -0.18, 1, '#ffe3cf', '#e0705a');
      house(0.14, -0.29, 1, '#fff3dc', '#e8a83e');
      put('#fffaf0', [[0.385, 0.03], [0.445, 0.03], [0.43, 0.19], [0.4, 0.19]], 5);
      put('#e2574c', [[0.391, 0.08], [0.439, 0.08], [0.434, 0.115], [0.396, 0.115]], 6);
      put('#ffd24d', pts(10, (a) => [0.415 + Math.cos(a) * 0.024, 0.208 + Math.sin(a) * 0.022]), 6);
      for (const [x, y] of [[-0.46, -0.2], [-0.4, -0.15], [-0.36, -0.23], [0.42, -0.17], [0.48, -0.1], [0.36, -0.22], [-0.02, -0.3]]) k.shape('#4f8f5c', [[-0.028, 0], [0.028, 0], [0, 0.07]], 0.006, [x, y, Z + 0.028], [0, 0, 0], undefined, 0);
      // an island, a boat, waves and a compass
      put('#f6dfa6', pts(14, (a) => [0.02 + Math.cos(a) * 0.13, 0.16 + Math.sin(a) * 0.05]), 2);
      put('#8bb56f', pts(14, (a) => [0.02 + Math.cos(a) * 0.1, 0.175 + Math.max(-0.02, Math.sin(a) * 0.07)]), 3);
      put('#a5663f', [[-0.38, 0.215], [-0.24, 0.215], [-0.265, 0.18], [-0.355, 0.18]], 3);
      put('#ffffff', [[-0.305, 0.225], [-0.235, 0.225], [-0.305, 0.325]], 3);
      put('#ffd98a', [[-0.32, 0.225], [-0.37, 0.225], [-0.32, 0.3]], 3);
      for (const [x, y] of [[-0.14, 0.05], [0.18, 0.05], [-0.16, 0.27], [0.22, 0.3], [-0.45, 0.17]]) rod(k, '#5fa9b8', [[x - 0.035, y, Z + 0.006], [x - 0.017, y + 0.014, Z + 0.006], [x, y, Z + 0.006], [x + 0.017, y + 0.014, Z + 0.006], [x + 0.035, y, Z + 0.006]], 0.005, 4);
      put('#fff6dc', pts(18, (a) => [0.43 + Math.cos(a) * 0.075, 0.29 + Math.sin(a) * 0.068]), 1);
      k.shape('#e0705a', pts(8, (a, i) => [Math.sin(a) * (i % 2 ? 0.02 : 0.062), Math.cos(a) * (i % 2 ? 0.02 : 0.062)]), 0.004, [0.43, 0.29, Z + 0.012], [0, 0, 0], undefined, 0);
    },
    papermoon(k) {
      // the twig it hangs from; the moon itself is in LIVE, it turns a little on its thread
      rod(k, '#b98a66', [[-0.44, 0.44, 0.1], [-0.1, 0.47, 0.11], [0.2, 0.455, 0.11], [0.46, 0.48, 0.1]], [0.012, 0.018, 0.017, 0.01], 6);
      for (const s of [-0.28, 0.3]) dot(k, GOLD, [s, 0.465, 0.03], 0.026), rod(k, TWINE, [[s, 0.465, 0.03], [s, 0.49, 0.1], [s, 0.455, 0.13], [s, 0.445, 0.09], [s, 0.465, 0.03]], 0.007, 4);
    },
    /* ---------- rugs ---------- */
    rugdaisy(k) {
      for (let i = 0; i < 28; i++) pad(k, i % 2 ? '#8dbb8a' : '#79ab7c', Math.cos((i / 28) * TAU) * 0.91, Math.sin((i / 28) * TAU) * 0.91, 0.085, 0.085, 0, 0, 12);
      pad(k, '#79ab7c', 0, 0, 0.92, 0.92, 0.5, 0, 36);
      pad(k, '#94c08d', 0, 0, 0.85, 0.85, 1, 0, 36);
      for (let q = 0; q < 2; q++)
        for (let i = 0; i < 11; i++) {
          const a = ((i + q * 0.5) / 11) * TAU,
            R = q ? 0.44 : 0.5;
          pad(k, q ? '#fffdf6' : '#f1e6d6', Math.cos(a) * R, Math.sin(a) * R, q ? 0.24 : 0.29, q ? 0.115 : 0.135, 2 + q + (i % 2) * 0.35, -a, 18);
          if (q) k.lo('#efdcc8', [Math.cos(a) * 0.42, 0.0395, Math.sin(a) * 0.42], 0.22, 0.004, 0.014, 0.001, [0, -a, 0], 'lit', 0);
        }
      pad(k, '#e8a83e', 0, 0, 0.27, 0.27, 4, 0, 24);
      pad(k, '#f9cb55', 0, 0, 0.235, 0.235, 5, 0, 24);
      for (let i = 0; i < 16; i++) pad(k, '#e8a83e', Math.cos(i * 2.4) * Math.sqrt(i / 16) * 0.19, Math.sin(i * 2.4) * Math.sqrt(i / 16) * 0.19, 0.02, 0.02, 5.5, 0, 7);
    },
    rugwave(k) {
      const W = 1.25,
        band = (z0, z1, n, a, f, h) => {
          const wave = (z) => Array.from({ length: n + 1 }, (_, i) => [-W + (i / n) * W * 2, z + Math.sin((i / n) * TAU * a + f) * h]);
          return [...(z0 == null ? [[-W, -0.45], [W, -0.45]].map((p) => p) : wave(z0)), ...(z1 == null ? [[W, 0.45], [-W, 0.45]] : wave(z1).reverse())];
        };
      k.lo('#2f7f8c', [0, 0.008, 0], 2.54, 0.016, 0.98, 0.01, [0, 0, 0], 'lit', 0);
      mat(k, '#bfe6e4', [[-W, -0.45], [W, -0.45], [W, 0.45], [-W, 0.45]], 1);
      // each wave has a line of foam
      for (const [i, [z, c]] of [[-0.24, '#7fc8cc'], [0, '#4fa9b8'], [0.23, '#3a8fa6']].entries()) {
        mat(k, '#fffaf0', band(z, null, 40, 4, i * 1.9, 0.055), 2 + i * 2);
        mat(k, c, band(z + 0.045, null, 40, 4, i * 1.9, 0.055), 3 + i * 2);
      }
      // a paper boat on the middle one, a sun behind
      mat(k, '#ffd98a', pts(14, (a) => [0.78 + Math.cos(a) * 0.1, -0.35 + Math.sin(a) * 0.085]), 1.6);
      for (const [x, z, s] of [[-0.62, -0.03, 1], [0.32, 0.02, 0.62]]) {
        const B = (L) => L.map(([a, b]) => [x + a * s, z + b * s]);
        mat(k, '#ffffff', B([[-0.1, -0.09], [0, -0.27], [0.1, -0.09]]), 5.6);
        mat(k, s === 1 ? '#e8705e' : '#f0b04e', B([[-0.2, -0.09], [0.2, -0.09], [0.12, 0.03], [-0.12, 0.03]]), 6);
      }
      for (const s of [-1, 1]) for (let i = 0; i < 12; i++) k.lo(i % 2 ? '#bfe6e4' : '#fffaf0', [s * 1.3, 0.012, -0.44 + i * 0.08], 0.12, 0.016, 0.034, 0.006, [0, 0, 0], 'lit', 0);
    },
    rugpatch(k) {
      const X = 5,
        Y = 4,
        w = 0.42,
        C = ['#e88a78', '#f6cf7a', '#8fc0b4', '#f3e3c8', '#a9b8dc', '#c9d18a', '#f0b3c0', '#d99a6c'],
        O = [0, 3, 2, 6, 1, 4, 1, 5, 3, 0, 3, 6, 0, 2, 5, 5, 2, 7, 1, 4];
      k.lo('#b96a5c', [0, 0.012, 0], X * w + 0.14, 0.024, Y * w + 0.14, 0.012, [0, 0, 0], 'lit', 0);
      O.forEach((c, i) => {
        const x = ((i % X) - (X - 1) / 2) * w,
          z = (((i / X) | 0) - (Y - 1) / 2) * w,
          q = C[c],
          deep = mixc(q, '#7a3f4a', 0.28),
          pale = mixc(q, '#ffffff', 0.62),
          at = (P) => P.map(([a, b]) => [x + a, z + b]);
        k.lo(q, [x, 0.021, z], w - 0.012, 0.022, w - 0.012, 0.01, [0, 0, 0], 'lit', 0);
        // one small thing on every patch
        if (i % 5 === 0) {
          for (let j = 0; j < 5; j++) pad(k, pale, x + Math.cos(j * 1.257) * 0.07, z + Math.sin(j * 1.257) * 0.07, 0.054, 0.054, 3, 0, 10);
          pad(k, '#f3bf45', x, z, 0.042, 0.042, 3.6, 0, 10);
        } else if (i % 5 === 1) for (const a of [-1, 0, 1]) k.lo(deep, [x + a * 0.11, 0.034, z], 0.045, 0.006, w - 0.05, 0.002, [0, 0, 0], 'lit', 0);
        else if (i % 5 === 2) mat(k, pale, at(star(0.13, 0.5).map(([a, b]) => [a, -b])), 2.6);
        else if (i % 5 === 3) for (let j = 0; j < 9; j++) pad(k, deep, x + ((j % 3) - 1) * 0.12, z + (((j / 3) | 0) - 1) * 0.12, 0.026, 0.026, 3, 0, 8);
        else mat(k, i % 2 ? '#e2574c' : pale, at(pts(20, (a) => [0.0078 * 16 * Math.sin(a) ** 3, -0.0078 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))])), 2.6);
      });
      // quilted by hand
      for (let i = 1; i < X; i++) for (let j = 0; j < 14; j++) k.lo('#fffaf0', [(i - X / 2) * w, 0.034, (j - 6.5) * 0.118], 0.014, 0.006, 0.055, 0.002, [0, 0, 0], 'lit', 0);
      for (let i = 1; i < Y; i++) for (let j = 0; j < 18; j++) k.lo('#fffaf0', [(j - 8.5) * 0.115, 0.034, (i - Y / 2) * w], 0.055, 0.006, 0.014, 0.002, [0, 0, 0], 'lit', 0);
    },
    rugsheep(k) {
      // soft wool in low humps: an oval body, four short legs and a tail
      const r = rng(5),
        tuft = (x, z, s, h, c) => k.add(GEO.sph(9, 6), c, [x, 0.008, z], [s, h, s * (0.8 + r() * 0.25)], [0, r() * 3, 0], 'lit', 0.05);
      const L = pts(20, (a) => [Math.cos(a) * 0.72, Math.sin(a) * 0.48]);
      mat(k, '#cfae8a', L, 0, 1.16);
      for (const [x, z] of L) tuft(x, z, 0.17, 0.034, '#ecd8ba');
      for (const s of [-1, 1]) for (const q of [-1, 1]) for (let i = 0; i < 3; i++) tuft(s * (0.6 + i * 0.095), q * (0.42 + i * 0.06), 0.135 - i * 0.02, 0.036 - i * 0.004, i === 2 ? '#dcc19c' : '#efddc2');
      tuft(-0.88, 0, 0.1, 0.04, '#dcc19c');
      for (let q = 0; q < 3; q++) {
        const n = [15, 10, 4][q],
          R = [0.78, 0.5, 0.2][q];
        for (let i = 0; i < n; i++) {
          const a = ((i + q * 0.4) / n) * TAU;
          tuft(Math.cos(a) * R * 0.74, Math.sin(a) * R * 0.5, 0.21, 0.044 + q * 0.004, ['#fbf3e6', '#fffaf1', '#f7ecdc'][(i + q) % 3]);
        }
      }
      tuft(0, 0, 0.24, 0.054, '#fffaf1');
    },
    rugsun(k) {
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * TAU,
          L = i % 2 ? 0.92 : 1.04,
          h = i % 2 ? 0.1 : 0.14,
          q = (r, b) => [Math.cos(a + b) * r, Math.sin(a + b) * r];
        mat(k, i % 2 ? '#f7b64a' : '#ee8f4e', [q(0.6, -h * 1.5), q(0.8, -h * 0.85), q(L, 0), q(0.8, h * 0.85), q(0.6, h * 1.5)], i % 2 ? 0 : 0.5);
      }
      pad(k, '#ee8f4e', 0, 0, 0.7, 0.7, 1.5, 0, 36);
      pad(k, '#ffd668', 0, 0, 0.645, 0.645, 2.3, 0, 36);
      pad(k, '#ffe08a', -0.02, -0.03, 0.55, 0.53, 3, 0, 32);
      stitch(k, '#fff6dc', pts(22, (a) => [Math.cos(a) * 0.672, Math.sin(a) * 0.672]), 1.9, 0.07);
      // it is having a nap
      for (const s of [-1, 1]) {
        rod(k, '#8a4f3c', [[s * 0.3, 0.04, -0.04], [s * 0.255, 0.04, 0.015], [s * 0.19, 0.04, 0.03], [s * 0.125, 0.04, 0.0], [s * 0.1, 0.04, -0.05]], 0.012, 5);
        pad(k, '#f79d7c', s * 0.35, 0.13, 0.085, 0.06, 4, 0, 14);
      }
      rod(k, '#8a4f3c', [[-0.1, 0.04, 0.17], [-0.05, 0.04, 0.215], [0, 0.04, 0.225], [0.05, 0.04, 0.215], [0.1, 0.04, 0.17]], 0.012, 5);
      pad(k, '#f7b64a', 0, 0.09, 0.036, 0.028, 4, 0, 10);
    },
    rugcup(k) {
      const bowl = pts(18, (a, i) => { const t = (i / 17) * Math.PI; return [-0.06 + Math.cos(t) * 0.5 * (1 - 0.12 * Math.sin(t)), -0.28 + Math.pow(Math.sin(t), 0.62) * 0.74]; }),
        cup = (s) => bowl.map(([x, z]) => [-0.06 + (x + 0.06) * s, 0.09 + (z - 0.09) * s]);
      // the saucer, the handle, the cup
      pad(k, '#2f7f86', -0.06, 0.5, 0.94, 0.27, 0, 0, 34);
      pad(k, '#fff3dc', -0.06, 0.49, 0.87, 0.215, 1, 0, 34);
      pad(k, '#8fcfcb', -0.06, 0.48, 0.7, 0.14, 2, 0, 30);
      const arc = (R, r) => [...Array.from({ length: 13 }, (_, i) => [0.4 + Math.cos(lerp(-1.5, 1.9, i / 12)) * R, -0.02 + Math.sin(lerp(-1.5, 1.9, i / 12)) * R]), ...Array.from({ length: 13 }, (_, i) => [0.4 + Math.cos(lerp(1.9, -1.5, i / 12)) * r, -0.02 + Math.sin(lerp(1.9, -1.5, i / 12)) * r])];
      mat(k, '#2f7f86', arc(0.33, 0.14), 2.5);
      mat(k, '#ff9f8c', arc(0.285, 0.185), 3.2);
      mat(k, '#2f7f86', cup(1.08), 3.5);
      mat(k, '#ff9f8c', cup(1), 4.2);
      mat(k, '#ffb9a6', [[-0.47, -0.12], [-0.37, -0.12], [-0.33, 0.1], [-0.24, 0.29], [-0.33, 0.25], [-0.42, 0.1]], 4.7);
      // tea to the brim, with a heart on the cup
      pad(k, '#2f7f86', -0.06, -0.29, 0.545, 0.135, 5, 0, 30);
      pad(k, '#fff3dc', -0.06, -0.29, 0.5, 0.108, 5.6, 0, 30);
      pad(k, '#b9703f', -0.06, -0.285, 0.445, 0.08, 6.2, 0, 28);
      pad(k, '#d9975c', -0.16, -0.3, 0.2, 0.028, 6.7, 0.1, 16);
      mat(k, '#fff3dc', pts(24, (a) => [-0.02 + 0.0105 * 16 * Math.sin(a) ** 3, 0.13 - 0.0105 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))]), 5.4);
      // steam
      for (const [x, h] of [[-0.3, 0.26], [-0.04, 0.36], [0.2, 0.24]]) {
        const P = Array.from({ length: 9 }, (_, i) => [x + Math.sin((i / 8) * 5) * 0.05, -0.46 - (i / 8) * h]),
          fat = (w) => [...P.map(([a, b], i) => [a - w * Math.sin(((i + 0.8) / 9.6) * Math.PI), b]), ...[...P].reverse().map(([a, b], i) => [a + w * Math.sin(((8 - i + 0.8) / 9.6) * Math.PI), b])];
        mat(k, '#8fcfcb', fat(0.07), 0);
        mat(k, '#ffffff', fat(0.042), 1);
      }
    },
  });

  Object.assign(Decor.LIVE, {
    wlamp: [{ object: glow([-0.25, -0.16, 0.02, 0.95, '#ffb45c'], [0.25, -0.04, 0.03, 0.85, '#ffb45c'], /* the bells themselves */ [-0.25, -0.17, 0.38, 0.26, '#ffcf8a'], [0.25, -0.05, 0.36, 0.23, '#ffcf8a']), tick() {} }],
    // each kite swings on its own peg
    kites: KITES.map(([x, , z, tilt, s, c, d], n) => ({
      make(k) {
        const y = -s - 0.02;
        k.push(0, 0, 0, 0, 1, 0, tilt * 0.5);
        k.shape(c, [[0, y + s], [s * 0.68, y + s * 0.18], [0, y + s * 0.18]], 0.008, [0, 0, 0], [0, 0, 0], undefined, 0);
        k.shape(d, [[0, y + s], [0, y + s * 0.18], [-s * 0.68, y + s * 0.18]], 0.008, [0, 0, 0], [0, 0, 0], undefined, 0);
        k.shape(d, [[0, y + s * 0.18], [s * 0.68, y + s * 0.18], [0, y - s]], 0.008, [0, 0, 0], [0, 0, 0], undefined, 0);
        k.shape(c, [[0, y + s * 0.18], [0, y - s], [-s * 0.68, y + s * 0.18]], 0.008, [0, 0, 0], [0, 0, 0], undefined, 0);
        rod(k, PALE, [[0, y + s, 0.008], [0, y - s, 0.008]], 0.007, 4);
        rod(k, PALE, [[-s * 0.68, y + s * 0.18, 0.008], [s * 0.68, y + s * 0.18, 0.008]], 0.007, 4);
        // a tail with paper bows
        const T = Array.from({ length: 7 }, (_, i) => [Math.sin(i * 1.1 + n) * 0.035 * Math.min(1, i), y - s - i * s * 0.135, 0.004]);
        rod(k, TWINE, T, 0.005, 4);
        for (const i of [2, 4, 6]) for (const q of [-1, 1]) k.shape(i % 4 ? c : d, [[0, 0], [q * 0.05, 0.026], [q * 0.05, -0.026]], 0.006, [T[i][0], T[i][1], 0.008], [0, 0, 0], undefined, 0);
        k.pop();
      },
      tick(o, t) {
        o.position.set(x, [0.29, 0.38, 0.27][n], 0.06);
        o.rotation.z = Math.sin(t * 0.9 + n * 1.7) * 0.045;
        o.rotation.x = -0.015 + Math.sin(t * 0.7 + n) * 0.012;
      },
    })),
    papermoon: [
      {
        make(k) {
          // the hollow side looks to the right; folds run out from it
          const O = Array.from({ length: 19 }, (_, i) => { const a = lerp(0.95, TAU - 0.95, i / 18); return [Math.cos(a) * 0.36, Math.sin(a) * 0.36]; }),
            I = Array.from({ length: 17 }, (_, i) => { const a = lerp(TAU - 1.42, 1.42, (i + 1) / 18); return [0.165 + Math.cos(a) * 0.292, Math.sin(a) * 0.292]; });
          k.push(0, -0.045, 0);
          k.shape('#f3d9a4', [...O, ...I], 0.05, [0, 0, 0], [0, 0, 0], 'glow', 0.012);
          k.shape('#fff0cc', [...O, ...I].map(([x, y]) => [(x + 0.14) * 0.9 - 0.14, y * 0.88]), 0.078, [0, 0, 0], [0, 0, 0], 'glow', 0.006);
          // asleep
          rod(k, '#a9714f', [[-0.165, 0.055, 0.056], [-0.14, 0.032, 0.056], [-0.108, 0.034, 0.056], [-0.09, 0.058, 0.056]].map(([x, y, z]) => [x - 0.07, y, z]), 0.007, 4);
          rod(k, '#a9714f', [[-0.225, -0.1, 0.056], [-0.2, -0.122, 0.056], [-0.168, -0.116, 0.056]], 0.007, 4);
          flat(k, '#f7b79a', [-0.24, -0.045, 0.052], 0.034, 0.024, 0.006, 12);
          k.pop();
          rod(k, TWINE, [[0.1, 0.5, 0], [0.14, 0.24, 0]], 0.005, 4);
          rod(k, TWINE, [[-0.2, 0.5, 0], [-0.17, 0.27, 0]], 0.005, 4);
          for (const [x, y, s] of [[0.13, -0.02, 0.075], [0.29, 0.14, 0.055], [0.38, -0.18, 0.06]]) {
            rod(k, TWINE, [[x, 0.5, 0.012], [x, y + s * 0.6, 0.012]], 0.004, 3);
            k.shape('#ffe39a', star(s, 0.5), 0.014, [x, y, 0.012], [0, 0, x], 'glow', 0.008);
          }
        },
        tick(o, t) {
          o.position.set(0, -0.03, 0.12);
          o.rotation.y = Math.sin(t * 0.5) * 0.09;
          o.rotation.z = Math.sin(t * 0.8 + 1) * 0.012;
        },
      },
      { object: glow([-0.06, -0.06, 0.02, 1.1, '#ffd08a'], [-0.13, -0.06, 0.24, 0.42, '#c2a062']), tick() {} },
    ],
  });
})();
