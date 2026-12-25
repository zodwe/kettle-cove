// For cosy evenings at home (HOMEWARE in data.js): a chair that rocks, wool, sewing, music, fish, a doll's house of your own cafe,
// bunks for the pets and a lamp that throws stars. Same rules as homeware.js. BUNK: where pets.js lets them sleep.
const Evenings = (() => {
  const { low } = Houses.parts,
    { rod } = Wear,
    { dot, ball, flat, ring, lie, pts, star, books, frond, fish } = Decor.tools,
    WOOD = '#a9714f',
    DARK = '#7d5040',
    PALE = '#e0b588',
    CREAM = '#fff3dc',
    GOLD = '#f0bd4e',
    INK = '#3a2f42',
    FLAT = [Math.PI / 2, 0, 0];

  // a ball of wool: a few strands run round it
  function wool(k, c, p, r) {
    const d = mixc(c, '#ffffff', 0.3);
    ball(k, c, p, r);
    for (const [q, a, b] of [[c, 0.5, 0.2], [d, 1.3, 0.5], [c, 2.1, -0.4], [d, 0.2, -0.9]]) k.add(GEO.tor(0.131, TAU, 14), q, p, r * 0.93, [a, b, 0], 'lit', 0);
  }

  /* ---------- the rocking chair ---------- */
  // It rolls on two round runners: ARC is how far above the floor the middle of that circle lies.
  const ARC = 1.35;
  function rocker(k) {
    const arc = (s, a) => [s * 0.34, ARC - Math.cos(a) * (ARC - 0.05), Math.sin(a) * (ARC - 0.05)];
    for (const s of [-1, 1]) {
      rod(k, WOOD, [-0.4, -0.2, 0, 0.18, 0.34].map((a) => arc(s, a)), 0.03, 7);
      rod(k, PALE, [[s * 0.34, 0.05, 0.27], [s * 0.33, 0.44, 0.27], [s * 0.36, 0.7, 0.24]], 0.03, 7);
      rod(k, PALE, [[s * 0.34, 0.06, -0.27], [s * 0.33, 0.44, -0.26], [s * 0.31, 0.9, -0.35], [s * 0.29, 1.3, -0.45]], 0.032, 7);
      rod(k, WOOD, [[s * 0.33, 0.72, -0.31], [s * 0.38, 0.73, 0], [s * 0.38, 0.71, 0.3]], [0.03, 0.036, 0.042], 7);
    }
    for (const z of [-0.27, 0.27]) rod(k, WOOD, [[-0.33, 0.24, z], [0.33, 0.24, z]], 0.02, 6);
    k.lo(PALE, [0, 0.44, 0], 0.7, 0.07, 0.64, 0.035);
    for (let i = 0; i < 5; i++) rod(k, PALE, [[-0.2 + i * 0.1, 0.46, -0.27], [-0.2 + i * 0.1, 0.9, -0.36], [-0.19 + i * 0.095, 1.22, -0.43]], 0.017, 5);
    k.push(0, 1.27, -0.445, 0, 1, -0.2);
    k.shape(WOOD, [[-0.34, -0.07], [0.34, -0.07], [0.33, 0.06], [0.17, 0.1], [0, 0.16], [-0.17, 0.1], [-0.33, 0.06]], 0.035, [0, 0, 0]);
    dot(k, GOLD, [0, 0.05, 0.035], [0.035, 0.035, 0.015]);
    k.pop();
    // a cushion, and the crocheted blanket somebody left over the back
    k.lo('#4aa3a8', [0, 0.52, 0.02], 0.6, 0.13, 0.56, 0.06);
    const C = ['#e8604f', CREAM, '#f0bd4e', CREAM, '#7fae72', CREAM, '#e88aa8'];
    k.push(-0.03, 0.9, -0.3, 0, 1, -0.2);
    C.forEach((c, i) => k.lo(c, [0, 0.36 - i * 0.085, 0.012 + Math.sin(i * 1.4) * 0.006], 0.44, 0.092, 0.05, 0.022));
    for (let i = 0; i < 7; i++) dot(k, C[(i * 2) % 7], [-0.18 + i * 0.06, -0.2, 0.012], [0.02, 0.035, 0.018]);
    k.pop();
    k.push(-0.03, 1.31, -0.45);
    k.lo(C[0], [0, 0.05, 0], 0.44, 0.06, 0.15, 0.028);
    k.lo(C[2], [0, -0.1, -0.055], 0.44, 0.3, 0.045, 0.02, [0.12, 0, 0]);
    k.pop();
  }

  /* ---------- the doll's house: your own cafe ---------- */
  function dolls(k) {
    const { wall, floor, stage = 1 } = LOOK.cafe || { wall: WALLS[0], floor: FLOORS[0] },
      ROOF = '#dd6f58',
      TEAL = '#3f9aa0',
      n = 11;
    // a chest it stands on, with two drawers of doll's things
    k.lo('#8fc0b4', [0, 0.2, 0], 1.16, 0.32, 0.56, 0.04);
    for (const s of [-1, 1]) {
      k.lo('#a9d3c8', [s * 0.28, 0.21, 0.28], 0.5, 0.21, 0.03, 0.03);
      dot(k, GOLD, [s * 0.28, 0.21, 0.305], 0.026);
      for (const z of [-0.2, 0.2]) low(k, WOOD, [s * 0.5, 0.03, z], 0.045, 0.06, 1.1, 8);
    }
    k.lo(WOOD, [0, 0.38, 0], 1.22, 0.05, 0.62, 0.025);
    k.push(0, 0.405, 0);
    // the room: open at the front, your own wallpaper, boards and floor in it
    for (let i = 0; i < n; i++) k.lo(i % 2 ? floor.b : floor.a, [-0.4 + i * 0.08, 0.015, 0.02], 0.078, 0.03, 0.44, 0.006);
    for (let i = 0; i < n; i++) {
      k.lo(i % 2 ? wall.b : wall.a, [-0.4 + i * 0.08, 0.27, -0.2], 0.082, 0.5, 0.03, 0.004, undefined, 'lit', 0);
      k.lo(mixc(wall.wood, '#ffffff', i % 2 ? 0.1 : 0), [-0.4 + i * 0.08, 0.1, -0.18], 0.076, 0.15, 0.025, 0.006);
    }
    for (const s of [-1, 1]) {
      k.lo(CREAM, [s * 0.46, 0.27, 0], 0.05, 0.54, 0.46, 0.022);
      k.lo(wall.wood, [s * 0.465, 0.1, 0.01], 0.055, 0.17, 0.47, 0.015);
    }
    // a window with a sea in it, the counter with a kettle, two tables, a lamp
    k.add(GEO.cyl(1, 18), WOOD, [0.2, 0.36, -0.18], [0.1, 0.02, 0.1], FLAT, 'lit', 0);
    k.add(GEO.cyl(1, 18), '#a9dbe8', [0.2, 0.36, -0.168], [0.08, 0.02, 0.08], FLAT, 'win', 0);
    k.lo('#4aa3a8', [0.2, 0.325, -0.155], 0.13, 0.035, 0.006, 0.003, undefined, 'lit', 0);
    k.lo('#c98f5c', [-0.2, 0.11, -0.1], 0.38, 0.16, 0.12, 0.015);
    k.lo(CREAM, [-0.2, 0.195, -0.1], 0.41, 0.025, 0.15, 0.01);
    ball(k, '#e8604f', [-0.3, 0.24, -0.1], [0.045, 0.04, 0.045]);
    dot(k, GOLD, [-0.3, 0.285, -0.1], 0.012);
    rod(k, '#e8604f', [[-0.265, 0.235, -0.1], [-0.235, 0.26, -0.1]], 0.011, 5);
    for (let i = 0; i < 3; i++) low(k, ['#ffd98a', '#7fb7c0', '#e88aa8'][i], [-0.18 + i * 0.055, 0.228, -0.1], 0.018, 0.04, 1.2, 8);
    k.lo(WOOD, [-0.2, 0.37, -0.17], 0.36, 0.02, 0.06, 0.006);
    for (let i = 0; i < 5; i++) low(k, ['#e8566f', '#ffd24d', '#8fb3d9', '#ff9f6e', '#7fc4a0'][i], [-0.32 + i * 0.06, 0.405, -0.165], 0.018, 0.05, 1, 8);
    for (const [x, z, c] of [[-0.18, 0.12, '#ffd98a'], [0.22, 0.08, '#ff9f8a']]) {
      low(k, WOOD, [x, 0.075, z], 0.014, 0.1, 1, 6);
      low(k, c, [x, 0.132, z], 0.072, 0.018, 1, 16);
      low(k, '#ffffff', [x + 0.01, 0.152, z], 0.016, 0.024, 1.2, 8);
      for (const s of [-1, 1]) low(k, TEAL, [x + s * 0.115, 0.06, z], 0.032, 0.06, 0.8, 9), k.lo(TEAL, [x + s * 0.14, 0.115, z], 0.012, 0.08, 0.055, 0.005);
    }
    rod(k, INK, [[0, 0.54, 0], [0, 0.47, 0]], 0.006, 4);
    k.add(GEO.cone(12), '#ee6c58', [0, 0.455, 0], [0.06, 0.05, 0.06]);
    dot(k, '#ffe6a0', [0, 0.425, 0], 0.028, 'glow');
    // the lid of the kettle for a roof, in three rows of tiles, with its knob, spout and handle
    k.lo(mixc(ROOF, '#ffffff', 0.25), [0, 0.545, 0.01], 1.04, 0.05, 0.54, 0.022);
    k.push(0, 0.56, 0, 0, [1, 1, 0.54]);
    k.lathe(ROOF, [[0.53, 0], [0.535, 0.03], [0.475, 0.115], [0.5, 0.115], [0.5, 0.135], [0.37, 0.215], [0.4, 0.215], [0.395, 0.235], [0.22, 0.3], [0.1, 0.325], [0, 0.33]], [0, 0, 0]);
    for (let i = 0; i < 24; i++) k.add(GEO.sph(8, 6), mixc(ROOF, i % 2 ? '#ffffff' : '#8a3a3a', 0.12), [Math.cos((i / 24) * TAU) * 0.525, 0.015, Math.sin((i / 24) * TAU) * 0.525], [0.07, 0.035, 0.04], [0, -(i / 24) * TAU + Math.PI / 2, 0]);
    k.pop();
    low(k, TEAL, [0, 0.905, 0], 0.045, 0.04, 0.8, 12);
    ball(k, stage > 3 ? '#ffce54' : CREAM, [0, 0.95, 0], 0.045);
    rod(k, CREAM, [[-0.46, 0.17, 0], [-0.52, 0.27, 0], [-0.55, 0.42, 0], [-0.59, 0.5, 0]], [0.06, 0.048, 0.036, 0.034], 9);
    ring(k, TEAL, [-0.555, 0.43, 0], 0.036, 0.16);
    rod(k, TEAL, [[0.47, 0.46, 0], [0.56, 0.46, 0], [0.59, 0.33, 0], [0.56, 0.18, 0], [0.47, 0.13, 0]], 0.02, 7);
    k.pop();
  }

  /* ---------- bunks for the pets ---------- */
  // height of the two cushions; how far in front of it they start their jump
  const BUNK = { low: 0.23, high: 0.99, from: 0.86 };
  function bunk(k) {
    const paw = (x, y, z, r) => {
      dot(k, CREAM, [x, y, z], [r, r * 0.85, 0.012]);
      for (let i = 0; i < 3; i++) dot(k, CREAM, [x + (i - 1) * r * 0.95, y + r * (i === 1 ? 1.35 : 1.05), z], [r * 0.42, r * 0.5, 0.012]);
    };
    for (const s of [-1, 1]) for (const z of [-0.41, 0.41]) low(k, PALE, [s * 0.64, z < 0 ? 0.68 : 0.62, z], 0.045, z < 0 ? 1.36 : 1.24, 1, 10), ball(k, '#e8604f', [s * 0.64, z < 0 ? 1.39 : 1.27, z], 0.062);
    for (const [y, c, d] of [[BUNK.low, '#4aa3a8', '#ffe2a0'], [BUNK.high, '#e88aa8', '#fff3dc']]) {
      k.lo(PALE, [0, y - 0.13, 0], 1.28, 0.08, 0.84, 0.03);
      k.lo(c, [0, y - 0.05, 0], 1.18, 0.14, 0.76, 0.07);
      ball(k, d, [0, y + 0.0, 0], [0.46, 0.05, 0.29]);
      for (const s of [-1, 1]) k.lo(PALE, [s * 0.64, y + 0.05, 0], 0.05, 0.14, 0.8, 0.02);
      k.lo(PALE, [0, y + 0.07, -0.41], 1.26, 0.2, 0.05, 0.02);
    }
    // the name board between the beds, a rail above, a ramp of three steps
    k.lo('#7fb7c0', [0, BUNK.high - 0.13, 0.43], 1.3, 0.13, 0.05, 0.03);
    for (const x of [-0.42, 0, 0.42]) paw(x, BUNK.high - 0.145, 0.46, 0.028);
    for (const s of [-1, 1]) rod(k, PALE, [[s * 0.64, BUNK.high + 0.15, 0.41], [s * 0.36, BUNK.high + 0.15, 0.41], [s * 0.3, BUNK.high - 0.02, 0.41]], 0.024, 6);
    for (const x of [0.42, 0.6]) rod(k, WOOD, [[x, 0.02, 0.56], [x, BUNK.high - 0.02, 0.45]], 0.022, 6);
    for (let i = 0; i < 4; i++) rod(k, WOOD, [[0.42, 0.17 + i * 0.21, 0.545 - i * 0.024], [0.6, 0.17 + i * 0.21, 0.545 - i * 0.024]], 0.018, 6);
    // a toy mouse and a ball that hang from the head
    rod(k, INK, [[-0.64, 1.3, -0.4], [-0.45, 1.44, -0.4], [-0.32, 1.38, -0.38], [-0.32, 1.26, -0.38]], 0.009, 5);
    ball(k, '#ffd24d', [-0.32, 1.22, -0.38], 0.055);
    k.lo('#e8604f', [-0.4, BUNK.low + 0.07, -0.26], 0.3, 0.13, 0.14, 0.06, [0, 0.2, 0]);
  }

  Object.assign(Decor.MAKE, {
    hrock() {}, // all of it moves: LIVE, below
    hknit(k) {
      low(k, '#c9975c', [0, 0.16, 0], 0.22, 0.3, 1.28, 20);
      for (let i = 0; i < 4; i++) lie(k, i % 2 ? '#b9834a' : '#dcae72', [0, 0.05 + i * 0.075, 0], 0.225 + i * 0.018, 0.1);
      rod(k, '#b9834a', [[-0.27, 0.3, 0], [-0.24, 0.52, 0], [0, 0.62, 0], [0.24, 0.52, 0], [0.27, 0.3, 0]], 0.02, 7);
      wool(k, '#e8604f', [-0.1, 0.38, 0.08], 0.12);
      wool(k, '#f0bd4e', [0.12, 0.37, 0.07], 0.105);
      wool(k, '#8fb3d9', [0.02, 0.37, -0.12], 0.12);
      // half a scarf, still on its needles, hangs over the rim
      const C = ['#7fae72', CREAM];
      for (let i = 0; i < 6; i++) k.lo(C[i % 2], [0.17, 0.35 - i * 0.052, 0.262 + (i < 2 ? i * 0.02 : 0.03 - i * 0.003)], 0.17, 0.056, 0.035, 0.014, [i < 1 ? -0.5 : 0, 0.55, 0]);
      for (const s of [-1, 1]) {
        rod(k, PALE, [[0.17 - s * 0.16, 0.39, 0.2], [0.17 + s * 0.2, 0.52, 0.27]], 0.011, 5);
        dot(k, '#e8566f', [0.17 + s * 0.2, 0.52, 0.27], 0.024);
      }
      // one ball got away
      wool(k, '#e88aa8', [-0.33, 0.1, 0.2], 0.1);
      rod(k, '#e88aa8', [[-0.33, 0.012, 0.24], [-0.2, 0.012, 0.32], [-0.06, 0.012, 0.29], [0.02, 0.012, 0.33], [0.1, 0.05, 0.27], [0.12, 0.2, 0.25]], 0.009, 4);
    },
    hsew(k) {
      // a table with an old machine, and somebody in a dress that is nearly done
      k.push(-0.3, 0, 0);
      k.lo(PALE, [0, 0.73, 0], 1.12, 0.06, 0.58, 0.03);
      k.lo(CREAM, [0.33, 0.47, 0], 0.38, 0.46, 0.5, 0.04);
      for (const y of [0.35, 0.57]) k.lo('#f2b7a4', [0.33, y, 0.255], 0.31, 0.18, 0.03, 0.02), dot(k, GOLD, [0.33, y, 0.28], 0.023);
      for (const z of [-0.2, 0.2]) low(k, WOOD, [-0.48, 0.35, z], 0.035, 0.7, 1.1, 8), low(k, WOOD, [0.33 + z * 0.7, 0.12, 0.17], 0.03, 0.24, 1.1, 8), low(k, WOOD, [0.33 + z * 0.7, 0.12, -0.17], 0.03, 0.24, 1.1, 8);
      k.lo(WOOD, [-0.17, 0.8, -0.05], 0.56, 0.08, 0.25, 0.03);
      const B = '#4f86a6';
      k.lo(B, [-0.17, 0.86, -0.05], 0.48, 0.05, 0.18, 0.02);
      rod(k, B, [[0.02, 0.88, -0.05], [0.02, 1.05, -0.05], [-0.04, 1.13, -0.05], [-0.2, 1.13, -0.05], [-0.34, 1.11, -0.05]], [0.06, 0.05, 0.055, 0.05, 0.05], 9);
      low(k, B, [-0.35, 1.05, -0.05], 0.045, 0.14, 1, 10);
      rod(k, '#dfe8ec', [[-0.35, 1.0, -0.05], [-0.35, 0.885, -0.05]], 0.011, 5);
      k.add(GEO.cyl(1, 16), GOLD, [0.1, 1.07, -0.05], [0.075, 0.03, 0.075], [0, 0, Math.PI / 2], 'lit', 0);
      for (const x of [-0.24, -0.1]) k.lo(GOLD, [x, 1.135, 0.003], 0.07, 0.03, 0.012, 0.006);
      low(k, '#e8566f', [-0.08, 1.22, -0.05], 0.032, 0.08, 1, 10);
      rod(k, '#e8566f', [[-0.08, 1.24, -0.03], [-0.25, 1.2, 0], [-0.35, 1.08, 0]], 0.005, 3);
      // the cloth runs under the needle and down in front
      k.lo('#ffd3dc', [-0.36, 0.895, 0.08], 0.24, 0.02, 0.36, 0.008);
      k.lo('#ffd3dc', [-0.36, 0.76, 0.31], 0.24, 0.28, 0.025, 0.01, [-0.1, 0, 0]);
      k.lo('#e88aa8', [-0.36, 0.635, 0.325], 0.245, 0.04, 0.028, 0.012, [-0.1, 0, 0]);
      for (let i = 0; i < 4; i++) low(k, ['#f0bd4e', '#7fae72', '#5b8fb8', '#e0705a'][i], [0.24 + (i % 2) * 0.1, 0.8, 0.06 + ((i / 2) | 0) * 0.11], 0.034, 0.075, 1, 10);
      ball(k, '#e2574c', [0.45, 0.8, -0.1], [0.075, 0.06, 0.075]);
      for (let i = 0; i < 5; i++) dot(k, i % 2 ? '#ffffff' : GOLD, [0.45 + Math.cos(i * 1.3) * 0.045, 0.865, -0.1 + Math.sin(i * 1.3) * 0.045], 0.013);
      k.pop();
      k.push(0.6, 0, 0.02);
      for (let i = 0; i < 3; i++) rod(k, WOOD, [[0, 0.17, 0], [Math.cos(i * 2.1 + 0.5) * 0.18, 0.03, Math.sin(i * 2.1 + 0.5) * 0.18]], 0.025, 6);
      rod(k, WOOD, [[0, 0.14, 0], [0, 0.7, 0]], 0.025, 7);
      k.lathe('#fff1e2', [[0.055, 1.42], [0.06, 1.34], [0.16, 1.27], [0.175, 1.13], [0.12, 0.98]], [0, 0, 0], [1, 1, 0.72]);
      dot(k, WOOD, [0, 1.45, 0], [0.05, 0.04, 0.05]);
      k.lathe('#e88aa8', [[0.17, 1.17], [0.18, 1.12], [0.125, 0.98], [0.16, 0.85], [0.24, 0.55], [0.225, 0.54], [0.1, 0.9]], [0, 0, 0], [1, 1, 0.8]);
      for (let i = 0; i < 14; i++) dot(k, CREAM, [Math.cos((i / 14) * TAU) * 0.235, 0.555, Math.sin((i / 14) * TAU) * 0.19], 0.032);
      for (let i = 0; i < 12; i++) dot(k, '#7fae72', [Math.cos((i / 12) * TAU) * 0.127, 0.98, Math.sin((i / 12) * TAU) * 0.1], [0.036, 0.022, 0.03]);
      rod(k, '#ffd24d', [[-0.1, 0.9, 0.12], [-0.075, 1.3, 0.09], [0, 1.37, -0.05], [0.075, 1.3, 0.09], [0.09, 1.02, 0.125]], 0.011, 5); // the measuring tape
      k.pop();
    },
    hstar(k) {
      // a small round table with a moon on it; the holes in the moon let out stars
      low(k, '#6a5a9a', [0, 0.5, 0], 0.27, 0.05, 1, 24);
      lie(k, GOLD, [0, 0.5, 0], 0.27, 0.05);
      rod(k, '#5a4a88', [[0, 0.5, 0], [0, 0.14, 0]], [0.035, 0.05], 8);
      for (let i = 0; i < 3; i++) rod(k, '#5a4a88', [[0, 0.2, 0], [Math.cos(i * 2.094 + 0.52) * 0.15, 0.1, Math.sin(i * 2.094 + 0.52) * 0.15], [Math.cos(i * 2.094 + 0.52) * 0.23, 0.025, Math.sin(i * 2.094 + 0.52) * 0.23]], 0.025, 6);
      low(k, GOLD, [0, 0.545, 0], 0.13, 0.04, 0.75, 18);
      rod(k, GOLD, [[-0.2, 0.74, 0], [-0.16, 0.6, 0], [0, 0.55, 0], [0.16, 0.6, 0], [0.2, 0.74, 0]], 0.016, 6);
      for (const s of [-1, 1]) dot(k, GOLD, [s * 0.2, 0.74, 0], 0.028);
    },
    haqua(k) {
      const c = '#e2946a',
        d = '#a9654a';
      // an open shelf: books and shells below, the fish in the middle, green on top
      for (const s of [-1, 1]) k.lo(c, [s * 0.66, 0.8, 0], 0.07, 1.6, 0.46, 0.03);
      k.lo(d, [0, 0.36, -0.2], 1.28, 0.6, 0.04, 0.02);
      k.lo(d, [0, 1.44, -0.2], 1.28, 0.24, 0.04, 0.02);
      for (const y of [0.08, 0.62, 1.32, 1.6]) k.lo(y === 1.6 ? WOOD : c, [0, y, 0], y === 1.6 ? 1.46 : 1.3, 0.06, y === 1.6 ? 0.52 : 0.46, 0.025);
      books(k, -0.58, -0.1, 0.11, -0.02, 21, 0.36);
      k.lathe('#f6e3c8', [[0, 0], [0.1, 0.01], [0.11, 0.06], [0.05, 0.13], [0.02, 0.21], [0, 0.22]], [0.42, 0.11, 0], 1.25);
      for (let i = 0; i < 5; i++) rod(k, '#ff8f7a', [[0.13, 0.11, 0], [0.13 + (i - 2) * 0.05, 0.27, 0], [0.13 + (i - 2) * 0.06, 0.38 + (i % 2) * 0.06, 0.02]], [0.028, 0.024, 0.016], 5);
      // the water
      k.lo('#a9e2ee', [0, 0.97, -0.19], 1.26, 0.64, 0.02, 0.01, [0, 0, 0], 'glow', 0);
      k.lo('#efd6a0', [0, 0.69, 0], 1.25, 0.09, 0.4, 0.035);
      for (const y of [0.67, 1.27]) k.lo('#e8f0f2', [0, y, 0.205], 1.27, 0.045, 0.035, 0.012);
      for (const s of [-1, 1]) k.lo('#e8f0f2', [s * 0.615, 0.97, 0.205], 0.035, 0.6, 0.035, 0.012);
      for (const [x, z, h, q] of [[-0.53, -0.08, 0.46, 0], [-0.44, 0.02, 0.3, 1], [-0.36, -0.1, 0.38, 0], [0.54, -0.08, 0.5, 1], [0.45, 0.03, 0.27, 0]])
        rod(k, q ? '#8cc470' : '#4fa06a', [[x, 0.71, z], [x + 0.04, 0.71 + h * 0.35, z], [x - 0.04, 0.71 + h * 0.7, z], [x + 0.02, 0.71 + h, z]], [0.026, 0.034, 0.026, 0.008], 5);
      for (const [x, r, q] of [[-0.26, 0.075, '#b9a9b8'], [-0.14, 0.05, '#d6c8bc'], [0.34, 0.06, '#ff9f8f']]) dot(k, q, [x, 0.74, 0.08], [r, r * 0.8, r]);
      // a little castle of sand
      low(k, '#f3dca0', [0.12, 0.79, 0], 0.075, 0.14, 0.9, 12);
      low(k, '#f3dca0', [0.22, 0.765, 0.02], 0.05, 0.1, 0.9, 10);
      k.add(GEO.cone(12), '#e2574c', [0.12, 0.9, 0], [0.085, 0.1, 0.085]);
      k.add(GEO.cone(10), '#4aa3a8', [0.22, 0.85, 0.02], [0.06, 0.08, 0.06]);
      k.lo(DARK, [0.12, 0.76, 0.07], 0.045, 0.07, 0.015, 0.015);
      // on top and in the narrow shelf
      for (const [x, q] of [[-0.42, '#ffd98a'], [-0.28, '#7fb7c0'], [0.36, '#e88aa8']]) low(k, q, [x, 1.4, 0.02], 0.05, 0.1, 1, 12), low(k, CREAM, [x, 1.46, 0.02], 0.052, 0.022, 1, 12);
      k.lo('#5b8fb8', [0.02, 1.375, 0.02], 0.32, 0.05, 0.24, 0.015, [0, 0.12, 0]);
      k.lo('#e0705a', [0.03, 1.42, 0.02], 0.27, 0.04, 0.2, 0.015, [0, -0.1, 0]);
      for (const [x, q, r] of [[-0.44, '#7fb7c0', 0.1], [0.42, '#e8a07a', 0.12]]) {
        low(k, q, [x, 1.7, 0.02], r * 0.8, 0.15, 1.3, 14);
        k.push(x, 0, 0.02);
        for (let i = 0; i < 9; i++) frond(k, i % 2 ? '#6bab5c' : '#8cc470', i * 2.4, r * 2.1, 0.1 + (i % 3) * 0.05, 1.74, 0.032);
        k.pop();
      }
      ball(k, CREAM, [0, 1.71, 0], [0.085, 0.09, 0.085]); // a snoozing china cat
      ball(k, CREAM, [0, 1.83, 0.02], [0.07, 0.06, 0.06]);
      for (const s of [-1, 1]) k.add(GEO.cone(5), CREAM, [s * 0.04, 1.89, 0.02], [0.024, 0.045, 0.02]), rod(k, INK, [[s * 0.045, 1.835, 0.074], [s * 0.03, 1.826, 0.08], [s * 0.015, 1.835, 0.082]], 0.005, 3);
    },
    hmusic(k) {
      // a small table with a cloth, and the box with its lid up
      low(k, '#fff8f0', [0, 0.27, 0], 0.045, 0.5, 1, 10);
      low(k, '#fff8f0', [0, 0.03, 0], 0.2, 0.06, 0.7, 18);
      low(k, '#fff8f0', [0, 0.52, 0], 0.32, 0.05, 1, 26);
      low(k, '#c9a6dc', [0, 0.545, 0], 0.325, 0.02, 1, 26);
      for (let i = 0; i < 16; i++) dot(k, i % 2 ? '#c9a6dc' : '#e6d3f0', [Math.cos((i / 16) * TAU) * 0.318, 0.525, Math.sin((i / 16) * TAU) * 0.318], [0.06, 0.045, 0.06]);
      const c = '#e8708a',
        q = '#ffd3dc';
      k.push(0, 0.55, 0);
      for (const s of [-1, 1]) for (const z of [-0.1, 0.13]) dot(k, GOLD, [s * 0.2, 0.015, z], 0.028);
      k.lo(c, [0, 0.105, 0.01], 0.48, 0.16, 0.32, 0.03);
      for (const s of [-1, 1]) k.shape(GOLD, [[0, -0.045], [0.05, 0.012], [0.026, 0.044], [0, 0.024], [-0.026, 0.044], [-0.05, 0.012]], 0.01, [s * 0.15, 0.1, 0.172], [0, 0, 0], 'lit', 0.004);
      k.lo(q, [0, 0.1, 0.175], 0.12, 0.08, 0.012, 0.012);
      k.lo(q, [0, 0.187, 0.01], 0.42, 0.014, 0.26, 0.006);
      low(k, GOLD, [0, 0.2, 0.02], 0.085, 0.02, 0.9, 20);
      // the lid holds a mirror; a key at the side winds it up
      k.push(0, 0.18, -0.15, 0, 1, -0.16);
      k.lo(c, [0, 0.21, -0.02], 0.48, 0.44, 0.05, 0.03);
      k.lo(q, [0, 0.21, 0.008], 0.41, 0.37, 0.02, 0.02);
      k.add(GEO.cyl(1, 26), GOLD, [0, 0.21, 0.02], [0.165, 0.012, 0.165], FLAT, 'lit', 0);
      k.add(GEO.cyl(1, 26), '#dff1f8', [0, 0.21, 0.027], [0.145, 0.012, 0.145], FLAT, 'win', 0);
      k.pop();
      rod(k, GOLD, [[0.23, 0.1, 0.01], [0.29, 0.1, 0.01]], 0.011, 5);
      for (const s of [-1, 1]) k.add(GEO.tor(0.3, TAU, 14), GOLD, [0.3, 0.1 + s * 0.026, 0.01], 0.024, [0, Math.PI / 2, 0], 'lit', 0);
      k.pop();
    },
    hdoll: dolls,
    hbunk: bunk,
  });

  /* ---------- the stars ---------- */
  // Every star is a ray from the moon that turns slowly; where it meets floor or wall a soft star lies. Nothing is drawn by day.
  const N = 46,
    RAY = Array.from({ length: N }, (_, i) => {
      const e = i % 5 < 2 ? -0.2 - ((i * 7) % 11) * 0.055 : 0.1 + ((i * 5) % 13) * 0.052;
      return [i * 2.399, Math.tan(e), 0.75 + ((i * 3) % 7) * 0.09, i % 3];
    }),
    ON = [[-Math.PI / 2, 0, 0], [0, 0, 0], [0, Math.PI / 2, 0], [0, -Math.PI / 2, 0]].map((r) => new THREE.Quaternion().setFromEuler(new THREE.Euler(...r))), // lying on the floor, on the back, left and right wall
    EYE = 0.75, // height of the moon
    at = new THREE.Vector3(),
    big = new THREE.Vector3(),
    mat = new THREE.Matrix4();
  let soft = null;
  function stars() {
    soft ||= {
      geo: new THREE.PlaneGeometry(1, 1),
      mat: patch(
        new THREE.MeshBasicMaterial({
          transparent: true,
          depthWrite: false,
          opacity: 0.95,
          map: canvasTex(64, 64, (g) => {
            const s = g.createRadialGradient(32, 32, 0, 32, 32, 32);
            s.addColorStop(0, 'rgba(255,255,255,.6)');
            s.addColorStop(0.5, 'rgba(255,255,255,.2)');
            s.addColorStop(1, 'rgba(255,255,255,0)');
            g.fillStyle = s;
            g.fillRect(0, 0, 64, 64);
            g.shadowColor = '#fff';
            g.shadowBlur = 5;
            g.fillStyle = '#fff';
            g.lineJoin = 'round';
            g.beginPath();
            star(17, 0.5).forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](32 + x, 32 - y));
            g.fill();
          }),
        }),
        { rim: 0, w: 2 },
      ),
    };
    const o = new THREE.InstancedMesh(soft.geo, soft.mat, N),
      C = ['#fff4c4', '#deebff', '#ffe0ea'].map(col);
    for (let i = 0; i < N; i++) o.setColorAt(i, C[RAY[i][3]]);
    o.count = 0;
    o.frustumCulled = false;
    o.boundingBox = new THREE.Box3(); // light has no size, for whoever measures the piece
    o.userData.keep = true;
    return o;
  }
  function shine(o, t) {
    const p = o.parent,
      dark = smooth(0.35, 0.75, World.night || 0);
    if (!p || !dark || !World.indoors) return void (o.count = 0);
    const { x, z } = p.position,
      W = Nest.W / 2,
      D = Nest.D;
    o.count = N;
    o.rotation.y = -p.rotation.y; // the room's own directions, however the lamp is turned
    for (let i = 0; i < N; i++) {
      const [turn, up, size] = RAY[i],
        a = turn + t * 0.045,
        dx = Math.sin(a),
        dz = Math.cos(a),
        side = dx > 0 ? (W - x) / dx : dx < 0 ? (-W - x) / dx : 99,
        back = dz < 0 ? -z / dz : 99,
        down = up < 0 ? -EYE / up : 99,
        far = Math.min(side, back, down),
        X = x + dx * far,
        Y = EYE + up * far,
        Z = z + dz * far,
        on = far === down ? 0 : far === back ? 1 : dx < 0 ? 2 : 3;
      // it fades where it would be bent round a corner, over the top of the wall or out of the open front
      const room = Math.min(on === 0 || on === 1 ? W - Math.abs(X) : 9, on === 1 ? 9 : Z, on === 0 ? D - Z : 9, on ? Y : 9, on ? Room.slope(Math.max(0, Z), D) - 0.1 - Y : 9),
        s = smooth(0.05, 0.3, room) * dark * size * (0.38 + Math.min(far, 5) * 0.055) * (1 + Math.sin(t * 1.1 + i * 2.3) * 0.14);
      at.set(X - x + (on === 2 ? 0.09 : on === 3 ? -0.09 : 0), on ? Y : 0.05, Z - z + (on === 1 ? 0.09 : 0));
      o.setMatrixAt(i, mat.compose(at, ON[on], big.setScalar(Math.max(s, 0.0001))));
    }
    o.instanceMatrix.needsUpdate = true;
  }

  Object.assign(Decor.LIVE, {
    hrock: [{
      object() {
        const k = new Kit();
        rocker(k);
        return k.mesh('dry');
      },
      tick(o, t) {
        // as if somebody has only just got up, and again after a while
        const a = Math.sin(t * 2.1) * (0.035 + 0.05 * smooth(-0.2, 1, Math.sin(t * 0.23)));
        o.rotation.x = a;
        o.position.set(0, ARC - Math.cos(a) * ARC, (a - Math.sin(a)) * ARC);
      },
    }],
    hstar: [
      {
        make(k) {
          ball(k, '#f7d98a', [0, 0, 0], 0.17);
          for (let i = 0; i < 16; i++) {
            const y = 1 - ((i + 0.5) / 16) * 2,
              r = Math.sqrt(1 - y * y);
            dot(k, '#fffbe6', [Math.cos(i * 2.4) * r * 0.162, y * 0.162, Math.sin(i * 2.4) * r * 0.162], i % 3 ? 0.02 : 0.03, 'glow');
          }
        },
        tick: (o, t) => (o.position.set(0, 0.74, 0), (o.rotation.y = t * 0.3)),
      },
      { object: stars, tick: shine, calm: (o) => shine(o, 1) },
    ],
    haqua: ['#ff9a4c', '#ffd24d', '#6fb3e0', '#ff8fae'].map((c, i) => ({
      make: (k) => (k.push(0, 0, 0, 0, 1.05 + (i % 2) * 0.25), fish(k, c, mixc(c, '#ffffff', 0.35)), k.pop()),
      tick(o, t) {
        const a = t * (0.36 + i * 0.09) + i * 1.9;
        o.position.set(Math.sin(a) * (0.48 - i * 0.05), 0.92 + i * 0.09 + Math.sin(a * 2.3) * 0.025, 0.1 - i * 0.065);
        o.rotation.y = Math.cos(a) > 0 ? 0 : Math.PI;
      },
    })),
    hmusic: [{
      make(k) {
        // she stands on one toe, arms round over her head
        rod(k, '#ffd9c0', [[0, 0, 0], [0, 0.12, 0]], [0.008, 0.014], 6);
        rod(k, '#ffd9c0', [[0, 0.12, 0], [0.055, 0.085, 0.01], [0.008, 0.06, 0.02]], [0.014, 0.012, 0.008], 6);
        for (let i = 0; i < 12; i++) dot(k, i % 2 ? '#ffffff' : '#ffe3ea', [Math.cos((i / 12) * TAU) * 0.062, 0.135 + (i % 2) * 0.006, Math.sin((i / 12) * TAU) * 0.062], [0.036, 0.012, 0.036]);
        low(k, '#e8566f', [0, 0.17, 0], 0.024, 0.075, 1.25, 10);
        ball(k, '#ffd9c0', [0, 0.245, 0], 0.036);
        ball(k, '#7a4a38', [0, 0.257, -0.008], [0.039, 0.034, 0.037]);
        dot(k, '#7a4a38', [0, 0.297, -0.006], 0.017);
        for (const s of [-1, 1]) rod(k, '#ffd9c0', [[s * 0.028, 0.2, 0], [s * 0.078, 0.25, 0.01], [s * 0.05, 0.315, 0.01], [s * 0.01, 0.335, 0.012]], 0.009, 5);
      },
      tick(o, t) {
        o.position.set(0, 0.76, 0.02);
        o.rotation.y = t * 1.5;
      },
    }],
  });
  return { BUNK };
})();
