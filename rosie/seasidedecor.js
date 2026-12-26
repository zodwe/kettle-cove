// Eight more big pieces for the inside of the cafe, from a flower cart to a table of stars. Same rules as decor.js.
(() => {
  const { low } = Houses.parts,
    { rod } = Wear,
    { dot, ball, flat, ring, lie, star } = Decor.tools,
    WOOD = '#a9714f',
    DARK = '#7d5040',
    PALE = '#e0b588',
    CREAM = '#fff3dc',
    GOLD = '#f0bd4e',
    INK = '#3a2f42',
    LEMON = '#ffd83a',
    BLOOM = [['#ffb52e', '#e0705a', '#ffe08a'], ['#e23d4b', '#ffffff', '#b98ad0'], ['#ff9fbd', '#ffffff', '#ffd24d'], ['#ffd24d', '#ff8b5a', '#9fc4f0']];
  // where the lanterns hang from the tree: [x, y, z, from what height the branch grows]
  const ARMS = [[-0.52, 1.36, 0.16, 1.05], [0.52, 1.3, 0.14, 0.95], [0.16, 1.42, 0.44, 1.15], [-0.26, 1.42, -0.42, 1.1], [0.34, 1.4, -0.36, 1.15]];
  const lemon = (k, x, y, z, s = 1, tilt = 0.3) => {
    k.push(x, y, z, 0, s, 0, tilt);
    ball(k, LEMON, [0, 0, 0], [0.07, 0.053, 0.053]);
    for (const q of [-1, 1]) dot(k, '#f5c52a', [q * 0.068, 0, 0], [0.018, 0.016, 0.016]);
    k.pop();
  };
  // a round cloth roof of n gores, its tip at the origin
  const roof = (k, C, n, R, H) => {
    const L = Math.hypot(R, H),
      w = R * Math.tan(Math.PI / n);
    for (let i = 0; i < n; i++) {
      k.push(0, 0, 0, (i / n) * TAU);
      k.push(0, 0, 0, 0, 1, -Math.atan2(R, H));
      k.shape(C[i % C.length], [[0, 0], [-w, -L], [w, -L]], 0.016, [0, 0, 0], [0, 0, 0], undefined, 0);
      k.pop();
      for (const q of [-0.5, 0.5]) k.add(GEO.sph(8, 5), C[i % C.length], [q * w, -H - 0.01, R - 0.008], [w * 0.5, 0.055, 0.014], [0, 0, 0], 'lit', 0.05);
      k.pop();
    }
  };
  const lantern = (k, c, kind) => {
    rod(k, DARK, [[0, 0, 0], [0, -0.16, 0]], 0.006, 4);
    if (kind === 1) {
      k.shape(c, star(0.13, 0.52), 0.045, [0, -0.28, 0], [0, 0, 0], 'glow', 0.02);
      dot(k, GOLD, [0, -0.155, 0], 0.02);
      return;
    }
    const tall = kind === 2 ? 1.35 : 0.9;
    k.add(GEO.sph(14, 9), c, [0, -0.16 - 0.1 * tall, 0], [0.1, 0.1 * tall, 0.1], [0, 0, 0], 'glow', 0);
    for (const q of [-0.45, 0.45]) band(k, mixc(c, '#a0503a', 0.35), [0, -0.16 - 0.1 * tall + q * 0.1 * tall, 0], 0.1 * Math.sqrt(1 - q * q), 0.05);
    for (const q of [0, 2]) low(k, DARK, [0, -0.16 - 0.1 * tall * q, 0], 0.045, 0.025, 1, 10);
    rod(k, '#e2574c', [[0, -0.17 - 0.2 * tall, 0], [0, -0.26 - 0.2 * tall, 0]], [0.007, 0.016], 5);
  };
  // a lighter flower than the one in decor.js, for whole beds of them
  const bloom = (k, c, x, y, z, r, tilt = 0) => {
    for (let i = 0; i < 5; i++) k.add(GEO.sph(6, 3), c, [x + Math.cos(i * 1.257 + 0.3) * r, y + Math.sin(i * 1.257 + 0.3) * r, z], [r * 0.74, r * 0.74, r * 0.4], [tilt, 0, 0], 'lit', 0.1);
    k.add(GEO.sph(6, 3), '#ffd24d', [x, y, z + r * 0.25], r * 0.55, [0, 0, 0], 'lit', 0);
  };
  const band = (k, c, p, r, t) => k.add(GEO.cyl(1, 14), c, p, [r * (1 + t), r * t * 2, r * (1 + t)], [0, 0, 0], 'lit', 0);
  const cake = (k, i) => {
    const C = [['#f6dca6', '#ff9fbd', '#e2475a'], ['#8a5a44', '#fff3dc', '#e2475a'], ['#fff3dc', '#ffe08a', '#ff9a3f'], ['#d9a8d8', '#ffffff', '#8a6bc0'], ['#ffc9a0', '#a9e0c4', '#fff3dc'], ['#f6dca6', '#9fd0f0', '#ffffff']][i];
    low(k, '#ffffff', [0, 0, 0], 0.135, 0.02, 1.08, 16);
    low(k, C[0], [0, 0.065, 0], 0.105, 0.11, 0.98, 14);
    low(k, C[1], [0, 0.128, 0], 0.112, 0.035, 0.92, 14);
    for (let j = 0; j < 6; j++) {
      const x = Math.cos(j * 1.047),
        z = Math.sin(j * 1.047);
      dot(k, C[1], [x * 0.1, 0.105 - (j % 2) * 0.018, z * 0.1], [0.024, 0.034, 0.024]);
      dot(k, j % 2 ? C[1] : C[2], [x * 0.073, 0.15, z * 0.073], 0.018);
    }
    ball(k, C[2], [0, 0.165, 0], 0.032);
  };

  Object.assign(Decor.MAKE, {
    flowercart(k, s) {
      for (const z of [-0.29, 0.29]) {
        ring(k, '#5f9f95', [0.14, 0.27, z], 0.235, 0.12);
        ball(k, GOLD, [0.14, 0.27, z], [0.05, 0.05, 0.035]);
        for (let i = 0; i < 4; i++) rod(k, '#8fc7bb', [[0.14 + Math.cos(i * 0.785) * 0.22, 0.27 + Math.sin(i * 0.785) * 0.22, z], [0.14 - Math.cos(i * 0.785) * 0.22, 0.27 - Math.sin(i * 0.785) * 0.22, z]], 0.014, 5);
      }
      rod(k, DARK, [[0.14, 0.27, -0.29], [0.14, 0.27, 0.29]], 0.025, 6);
      for (const z of [-0.2, 0.2]) low(k, WOOD, [-0.4, 0.17, z], 0.028, 0.34, 1.2, 8), rod(k, WOOD, [[-0.4, 0.45, z], [-0.62, 0.5, z], [-0.7, 0.6, z]], 0.024, 6);
      rod(k, GOLD, [[-0.7, 0.6, -0.22], [-0.7, 0.6, 0.22]], 0.024, 6);
      k.lo(PALE, [0.04, 0.48, 0], 1.12, 0.22, 0.5, 0.04);
      for (const y of [0.4, 0.57]) k.lo(WOOD, [0.04, y, 0], 1.16, 0.04, 0.54, 0.015);
      k.lo('#8a6248', [0.04, 0.585, 0], 1.04, 0.03, 0.42, 0.01);
      // three rows of blooms, tall ones at the back
      for (let j = 0; j < 3; j++)
        for (let i = 0; i < 7; i++) {
          const x = -0.41 + i * 0.15 + (j % 2) * 0.03,
            z = -0.15 + j * 0.15,
            h = 0.98 - j * 0.12 + ((i * 3 + j) % 3) * 0.035;
          rod(k, '#5fa04e', [[x, 0.58, z], [x, h - 0.02, z]], 0.012, 4);
          bloom(k, BLOOM[s][(i + j) % 3], x, h, z + 0.03, 0.045, -0.35);
          ball(k, (i + j) % 2 ? '#7dbb5a' : '#5fa04e', [x + 0.05, 0.64 + (2 - j) * 0.03, z], [0.085, 0.07 + (2 - j) * 0.03, 0.07]);
        }
      // trailing over the side
      for (const [x, a] of [[-0.42, 0], [-0.2, 1], [0.44, 0], [0.55, 1]]) for (let i = 0; i < 4; i++) dot(k, i % 2 ? '#8cc470' : '#5fa04e', [x + (i % 2) * 0.03, 0.6 - i * 0.05, 0.275 + (i === 0 ? -0.02 : 0)], [0.036, 0.034, 0.02]), i === 3 && a && dot(k, BLOOM[s][1], [x, 0.42, 0.285], 0.024);
      for (const x of [-0.48, 0.56]) for (const z of [-0.22, 0.22]) rod(k, CREAM, [[x, 0.55, z], [x, z > 0 ? 1.34 : 1.5, z]], 0.02, 6);
      for (let i = 0; i < 8; i++) {
        const x = -0.485 + i * 0.15,
          c = i % 2 ? '#ffffff' : '#f0917a';
        k.lo(c, [x, 1.44, 0.03], 0.152, 0.03, 0.62, 0.008, [0.33, 0, 0]);
        k.add(GEO.sph(8, 5), c, [x, 1.325, 0.328], [0.076, 0.06, 0.014], [0, 0, 0], 'lit', 0.05);
      }
    },
    lemons(k) {
      low(k, '#8fc0b8', [0, 0.045, 0], 0.27, 0.09, 0.86, 20);
      rod(k, '#8fc0b8', [[0, 0.05, 0], [0, 1.96, 0]], 0.028, 8);
      low(k, '#ffe08a', [0, 0.72, 0], 0.46, 0.05, 1, 26);
      // the cloth hangs in folds
      for (let i = 0; i < 16; i++) k.add(GEO.sph(8, 6), i % 2 ? '#fff0c4' : '#ffd76e', [Math.cos(i * 0.3927) * 0.42, 0.64, Math.sin(i * 0.3927) * 0.42], [0.05, 0.13, 0.095], [0, -i * 0.3927, 0], 'lit', 0.12);
      low(k, '#fff3cf', [0, 0.752, 0], 0.43, 0.02, 1, 26);
      k.push(0, 1.98, 0);
      roof(k, [LEMON, '#fff6dc'], 10, 0.66, 0.34);
      k.pop();
      dot(k, GOLD, [0, 1.99, 0], 0.04);
      // a bowl of lemons, a jug, two glasses
      k.lathe('#6fb3c4', [[0.05, 0], [0.13, 0.05], [0.16, 0.11], [0.145, 0.11], [0, 0.04]], [-0.2, 0.76, 0.12]);
      for (const [x, y, z] of [[-0.26, 0.875, 0.12], [-0.15, 0.875, 0.16], [-0.18, 0.88, 0.05], [-0.2, 0.945, 0.115]]) lemon(k, x, y, z, 0.95, x * 3);
      for (const a of [0.4, 2.2]) k.add(GEO.sph(7, 4), '#6bab5c', [-0.2 + Math.sin(a) * 0.05, 0.985, 0.12], [0.045, 0.01, 0.022], [0, a, 0.4]);
      low(k, '#ffe98c', [0.17, 0.86, 0.1], 0.075, 0.18, 0.86, 14);
      low(k, '#eef9fb', [0.17, 0.965, 0.1], 0.07, 0.04, 1.06, 14);
      rod(k, '#eef9fb', [[0.235, 0.94, 0.1], [0.3, 0.92, 0.1], [0.29, 0.83, 0.1], [0.24, 0.81, 0.1]], 0.014, 5);
      flat(k, LEMON, [0.17, 0.87, 0.172], 0.04, 0.04, 0.014, 14);
      for (const [x, z] of [[0.04, 0.3], [0.3, -0.12]]) {
        low(k, '#fff0a8', [x, 0.81, z], 0.036, 0.1, 1.2, 10);
        rod(k, '#f0705a', [[x, 0.8, z], [x + 0.03, 0.93, z]], 0.007, 4);
      }
      for (const [x, z, a] of [[0.33, 0.26, 0.5], [-0.36, 0.3, 1.8]]) lemon(k, x, 0.052, z, 0.95, a * 0.1);
    },
    tidepool(k) {
      const c = '#f7c3b4',
        d = '#fbd3c4';
      k.add(GEO.cyl(1, 24), '#efd6a0', [0, 0.025, 0.05], [0.62, 0.05, 0.42]);
      for (const [x, z, r, q] of [[-0.5, 0.28, 0.07, '#b9a9b8'], [0.5, 0.24, 0.09, '#a9b8c0'], [0.4, 0.36, 0.05, '#d6c8bc'], [-0.53, 0.12, 0.05, '#d6c8bc']]) ball(k, q, [x, 0.05, z], [r, r * 0.7, r]);
      // the lower half of a giant shell, full of sea
      k.lathe(c, [[0, 0.05], [0.34, 0.08], [0.55, 0.24], [0.61, 0.38], [0.57, 0.39], [0.5, 0.3], [0, 0.26]], [0, 0, 0.03], [1, 1, 0.68]);
      for (let i = 0; i < 30; i++) {
        const a = (i / 30) * TAU,
          x = Math.cos(a),
          z = Math.sin(a) * 0.68;
        rod(k, i % 2 ? d : c, [[x * 0.33, 0.08, 0.03 + z * 0.33], [x * 0.52, 0.2, 0.03 + z * 0.52], [x * 0.6, 0.37, 0.03 + z * 0.6]], [0.035, 0.055, 0.058], 6);
        k.add(GEO.sph(8, 5), i % 2 ? d : c, [x * 0.6, 0.375, 0.03 + z * 0.6], 0.058, [0, 0, 0], 'lit', 0);
      }
      k.add(GEO.cyl(1, 28), '#6fcbd3', [0, 0.335, 0.03], [0.54, 0.03, 0.36], [0, 0, 0], 'glow', 0);
      k.add(GEO.cyl(1, 24), '#92dfe0', [0.05, 0.345, 0.06], [0.4, 0.02, 0.25], [0, 0, 0], 'glow', 0);
      // the upper half stands open behind it
      k.push(0, 0.4, -0.35, 0, 1, -0.12);
      const F = [[-0.1, -0.06]];
      for (let i = 0; i <= 44; i++) {
        const a = -1.2 + (i / 44) * 2.4,
          L = 0.76 - a * a * 0.13 + Math.abs(Math.sin((i / 44) * Math.PI * 9)) * 0.05;
        F.push([Math.sin(a) * L, Math.cos(a) * L]);
      }
      k.shape(c, [...F, [0.1, -0.06]].reverse(), 0.03, [0, 0, 0], [0, 0, 0], undefined, 0.025);
      for (let i = 0; i < 9; i++) {
        const a = -1.2 + ((i + 0.5) / 9) * 2.4,
          L = 0.77 - a * a * 0.13,
          q = (f, b) => [Math.sin(a) * L * f, Math.cos(a) * L * f, b];
        rod(k, '#fde6da', [q(0.08, 0.02), q(0.5, 0.035), q(0.85, 0.03), q(0.97, 0.01)], [0.016, 0.04, 0.052, 0.03], 7);
      }
      for (const f of [0.45, 0.72]) for (let i = 0; i < 9; i++) {
        const a = -1.2 + ((i + 0.5) / 9) * 2.4,
          L = (0.77 - a * a * 0.13) * f;
        k.add(GEO.sph(6, 4), '#f0a898', [Math.sin(a) * L, Math.cos(a) * L, 0.045 + f * 0.035], [0.045 * f, 0.014, 0.014], [0, 0, -a], 'lit', 0);
      }
      k.pop();
      ball(k, c, [0, 0.42, -0.33], [0.2, 0.09, 0.07]);
      // who lives here: starfish, weed, urchin, a pearl
      k.push(-0.3, 0.375, 0.12, 0.4, 1, -1.35);
      k.shape('#f0805a', star(0.1, 0.5), 0.02, [0, 0, 0], [0, 0, 0], undefined, 0.014);
      for (let i = 0; i < 5; i++) dot(k, '#ffd0a8', [Math.sin(i * 1.257) * 0.052, Math.cos(i * 1.257) * 0.052, 0.026], 0.011);
      k.pop();
      ball(k, '#8d98a0', [0.32, 0.35, -0.08], [0.13, 0.07, 0.1]);
      ball(k, '#8a6bb8', [0.34, 0.43, -0.08], [0.06, 0.05, 0.06]);
      for (let i = 0; i < 14; i++) {
        const y = 0.2 + (i % 3) * 0.33,
          r = Math.sqrt(1 - y * y),
          x = Math.cos(i * 2.4) * r,
          z = Math.sin(i * 2.4) * r;
        rod(k, '#a98ad0', [[0.34 + x * 0.05, 0.43 + y * 0.04, -0.08 + z * 0.05], [0.34 + x * 0.1, 0.43 + y * 0.09, -0.08 + z * 0.1]], [0.009, 0.003], 4);
      }
      ball(k, '#a8b0a8', [-0.12, 0.34, -0.17], [0.13, 0.06, 0.07]);
      ball(k, '#fffaf4', [-0.12, 0.43, -0.16], 0.055);
      dot(k, '#ffffff', [-0.135, 0.455, -0.12], 0.014);
      for (let i = 0; i < 3; i++) rod(k, i % 2 ? '#8cc470' : '#4fa06a', [[0.12 + i * 0.05, 0.34, -0.19], [0.1 + i * 0.07, 0.48, -0.19], [0.14 + i * 0.05, 0.6 - i * 0.05, -0.18]], [0.02, 0.022, 0.006], 5);
    },
    whalebench(k) {
      const c = '#6f9fc4',
        d = '#8bb6d6',
        w = '#fdf3e4';
      // it lies along the wall, nose to the right; its back is the seat
      k.add(GEO.sph(26, 18), c, [0.28, 0.36, 0], [0.7, 0.36, 0.42], [0, 0, 0], undefined, 0.18);
      k.add(GEO.sph(22, 16), c, [-0.2, 0.33, -0.01], [0.66, 0.31, 0.375], [0, 0, 0], undefined, 0.18);
      k.add(GEO.sph(30, 20), w, [0.36, 0.25, 0.01], [0.6, 0.25, 0.42], [0, 0, 0], undefined, 0.12);
      const on = (x, y) => [x, y, 0.012 + 0.42 * Math.sqrt(1 - ((x - 0.36) / 0.6) ** 2 - ((y - 0.25) / 0.25) ** 2)];
      for (let i = 0; i < 4; i++) rod(k, '#dcc8b0', [on(0.32 + i * 0.09, 0.09), on(0.36 + i * 0.09, 0.15), on(0.38 + i * 0.085, 0.21)], 0.009, 4);
      for (const s of [-1, 1]) {
        dot(k, INK, [0.68, 0.44, s * 0.325], [0.036, 0.042, 0.024]);
        dot(k, '#ffffff', [0.692, 0.457, s * 0.347], 0.012);
        dot(k, '#f59aa0', [0.6, 0.365, s * 0.375], [0.05, 0.03, 0.02]);
        rod(k, INK, [[0.72, 0.335, s * 0.325], [0.8, 0.325, s * 0.27], [0.86, 0.35, s * 0.215]], 0.009, 4);
        // a flipper
        k.add(GEO.sph(10, 7), d, [0.05, 0.17, s * 0.44], [0.2, 0.045, 0.1], [s * 0.7, s * 0.35, 0], 'lit', 0.1);
      }
      // cushion, blanket and a pillow like a scallop
      k.lo('#f5dcae', [-0.03, 0.67, 0], 0.86, 0.11, 0.6, 0.05);
      k.lo('#fff3dc', [-0.03, 0.722, 0], 0.76, 0.04, 0.5, 0.02);
      for (let i = 0; i < 5; i++) k.lo(i % 2 ? '#ffffff' : '#ef8f7c', [-0.38 + i * 0.055, 0.742, 0], 0.056, 0.035, 0.62, 0.012), k.lo(i % 2 ? '#ffffff' : '#ef8f7c', [-0.38 + i * 0.055, 0.61, 0.312], 0.056, 0.29, 0.03, 0.012);
      k.push(0.2, 0.84, -0.12, -0.15, 1, -0.45);
      for (let i = 0; i < 5; i++) k.add(GEO.sph(10, 8), i % 2 ? '#ffd0c4' : '#f7b0a4', [Math.sin((i - 2) * 0.42) * 0.09, Math.cos((i - 2) * 0.42) * 0.09 - 0.05, 0], [0.062, 0.14, 0.075], [0, 0, -(i - 2) * 0.42], 'lit', 0.1);
      ball(k, '#f7b0a4', [0, -0.09, 0], [0.12, 0.05, 0.075]);
      k.pop();
      dot(k, INK, [0.54, 0.695, 0], [0.045, 0.012, 0.03]);
      for (let i = 0; i < 4; i++) dot(k, d, [0.42 - i * 0.27, 0.58 - i * 0.05, 0.27], [0.03, 0.02, 0.02]);
    },
    carousel(k) {
      low(k, WOOD, [0, 0.05, 0], 0.48, 0.1, 0.96, 26);
      low(k, '#f7b7c6', [0, 0.27, 0], 0.42, 0.34, 1, 26);
      for (let i = 0; i < 12; i++) {
        const a = i * 0.5236;
        k.push(Math.sin(a) * 0.42, 0.28, Math.cos(a) * 0.42, a);
        k.lo(i % 2 ? '#fff3dc' : '#ffd98a', [0, -0.02, 0], 0.15, 0.24, 0.03, 0.03);
        k.shape(i % 2 ? '#e8708c' : '#ffffff', star(0.045, 0.5), 0.01, [0, -0.02, 0.02], [0, 0, 0], undefined, 0);
        dot(k, '#ffe9a8', [0, 0.13, 0.015], 0.024, 'glow');
        k.pop();
      }
      low(k, '#ffffff', [0, 0.47, 0], 0.47, 0.06, 0.98, 26);
      low(k, '#bfe3dc', [0, 0.51, 0], 0.43, 0.025, 1, 26);
      low(k, GOLD, [0, 1.02, 0], 0.055, 1.04, 1, 12);
      for (const y of [0.7, 1.3]) ball(k, '#fff3dc', [0, y, 0], [0.08, 0.05, 0.08]);
      k.push(0, 1.78, 0);
      roof(k, ['#f28ba2', '#ffffff'], 12, 0.5, 0.27);
      k.pop();
      low(k, '#fff3dc', [0, 1.515, 0], 0.46, 0.03, 1, 26);
      ball(k, GOLD, [0, 1.8, 0], 0.045);
      rod(k, GOLD, [[0, 1.8, 0], [0, 1.98, 0]], 0.01, 5);
    },
    nook(k) {
      const H = 1.62,
        X = 0.7,
        L = Math.hypot(H, X),
        a = Math.atan2(X, H);
      k.lo('#d9a08a', [0, 0.02, 0.03], 1.42, 0.04, 1.14, 0.02);
      k.lo('#fff3dc', [0, 0.09, 0.03], 1.22, 0.12, 1.06, 0.05);
      // two cloth walls with stripes, and the back with a moon in it
      for (const s of [-1, 1]) {
        k.push((s * X) / 2, H / 2 + 0.03, 0, 0, 1, 0, s * a);
        for (let i = 0; i < 6; i++) k.lo(i % 2 ? '#7fb3ab' : '#fdf0d6', [0, 0, -0.46 + i * 0.184], 0.035, L, 0.187, 0.012);
        k.pop();
        for (const z of [-0.53, 0.53]) rod(k, WOOD, [[s * 0.76, 0.0, z], [-s * 0.1, H + 0.27, z]], 0.026, 6);
      }
      k.shape('#6ba39b', [[-X, 0], [X, 0], [0, H]], 0.02, [0, 0.03, -0.53], [0, 0, 0], undefined, 0);
      k.add(GEO.cyl(1, 22), '#3f5f8c', [0, 0.8, -0.512], [0.19, 0.02, 0.19], [Math.PI / 2, 0, 0], 'lit', 0);
      k.add(GEO.cyl(1, 20), '#ffeaa8', [0, 0.8, -0.498], [0.12, 0.02, 0.12], [Math.PI / 2, 0, 0], 'glow', 0);
      for (const [x, y] of [[-0.14, 0.87], [0.145, 0.76], [0.11, 0.92]]) dot(k, '#ffffff', [x, y, -0.498], [0.013, 0.013, 0.006], 'glow');
      rod(k, WOOD, [[0, H + 0.05, -0.58], [0, H + 0.05, 0.58]], 0.028, 6);
      // front curtains, tied back
      for (const s of [-1, 1]) {
        rod(k, '#fff8e8', [[s * 0.03, 1.55, 0.52], [s * 0.27, 1.02, 0.52], [s * 0.53, 0.55, 0.53], [s * 0.6, 0.07, 0.55]], [0.03, 0.065, 0.04, 0.085], 8);
        lie(k, '#ef8f7c', [s * 0.525, 0.56, 0.53], 0.05, 0.3);
      }
      // cushions, books, and a light to read by
      k.push(-0.3, 0.33, -0.25, 0.3, 1, -0.4);
      k.lo('#ef8f7c', [0, 0, 0], 0.4, 0.38, 0.15, 0.07);
      k.shape('#ffd9c9', star(0.1, 0.55), 0.01, [0, 0, 0.075], [0, 0, 0], undefined, 0.008);
      k.pop();
      k.push(0.12, 0.31, -0.3, -0.12, 1, -0.4);
      k.lo('#ffd98a', [0, 0, 0], 0.36, 0.34, 0.14, 0.07);
      k.pop();
      for (const [y, c, r] of [[0.18, '#5b8fb8', 0.2], [0.235, '#e0705a', -0.1], [0.29, '#7fae72', 0.35]]) k.lo(c, [0.42, y, 0.02], 0.26, 0.05, 0.19, 0.012, [0, r, 0]), k.lo('#fffaf0', [0.42, y, 0.02], 0.262, 0.032, 0.175, 0.005, [0, r, 0]);
      low(k, DARK, [0.42, 0.33, 0.02], 0.055, 0.025, 1, 10);
      low(k, '#ffe08a', [0.42, 0.395, 0.02], 0.045, 0.11, 1, 10, undefined, 'glow', 0);
      low(k, DARK, [0.42, 0.46, 0.02], 0.058, 0.03, 0.6, 10);
      // an open book on the mattress
      for (const s of [-1, 1]) k.lo('#fffaf0', [0.13 + s * 0.075, 0.17, 0.33], 0.15, 0.02, 0.2, 0.008, [0, 0, s * 0.14]);
    },
    lanterntree(k) {
      low(k, '#9aa6a0', [0, 0.17, 0], 0.4, 0.34, 1.12, 22);
      for (let i = 0; i < 14; i++) k.add(GEO.sph(8, 6), ['#c9b8ae', '#b7a49c', '#d8c9bd', '#a8b0a8'][(i * 3) % 4], [Math.cos(i * 0.4488) * 0.43, 0.33, Math.sin(i * 0.4488) * 0.43], [0.1, 0.06, 0.08], [0, -i * 0.4488, 0], 'lit', 0.12);
      ball(k, '#7dab62', [0, 0.33, 0], [0.38, 0.1, 0.38]);
      for (let i = 0; i < 9; i++) bloom(k, i % 2 ? '#ffffff' : '#c9b4f0', Math.sin(i * 0.698) * 0.27, 0.44, Math.cos(i * 0.698) * 0.27 + 0.02, 0.026);
      const B = '#8a6c74';
      rod(k, B, [[-0.03, 0.34, 0], [0.09, 0.68, 0.02], [-0.06, 1.05, 0], [0.03, 1.4, 0]], [0.13, 0.09, 0.08, 0.055], 9);
      for (let i = 0; i < 4; i++) rod(k, B, [[0, 0.5, 0], [Math.cos(i * 1.57 + 0.5) * 0.17, 0.4, Math.sin(i * 1.57 + 0.5) * 0.17], [Math.cos(i * 1.57 + 0.5) * 0.26, 0.38, Math.sin(i * 1.57 + 0.5) * 0.26]], [0.06, 0.04, 0.015], 6);
      for (const [x, y, z, f] of ARMS) rod(k, B, [[0, f, 0], [x * 0.45, y + 0.05, z * 0.45], [x * 0.85, y + 0.07, z * 0.85], [x, y, z]], [0.05, 0.035, 0.024, 0.014], 6);
      const C = ['#cdb6ee', '#e4d5f8', '#b89ce0'];
      for (const [x, y, z, r] of [[0, 1.68, 0, 0.27], [-0.3, 1.6, 0.05, 0.2], [0.3, 1.63, 0.03, 0.21], [0.04, 1.6, -0.28, 0.2], [0.1, 1.61, 0.25, 0.17], [-0.17, 1.76, -0.05, 0.19], [0.19, 1.79, -0.04, 0.18]])
        for (let i = 0; i < 5; i++) {
          ball(k, C[i % 3], [x + Math.cos(i * 1.257 + x * 9) * r * 0.5, y + (i % 2) * r * 0.25, z + Math.sin(i * 1.257 + x * 9) * r * 0.5], [r * 0.62, r * 0.5, r * 0.62]);
          const a = i * 1.257 + x * 9;
          if (Math.sin(a) > 0.2) bloom(k, '#ffffff', x + Math.cos(a) * r * 0.5, y + (i % 2) * r * 0.25 - r * 0.1, z + Math.sin(a) * r * 0.5 + r * 0.6, 0.024);
        }
      for (let i = 0; i < 7; i++) dot(k, C[i % 3], [Math.cos(i * 2.4) * 0.54, 0.01, Math.sin(i * 2.4) * 0.54], [0.035, 0.008, 0.025]);
    },
    startable(k) {
      low(k, DARK, [0, 0.03, 0], 0.32, 0.06, 0.8, 20);
      // a midnight cloth in folds with a gold hem
      low(k, '#34406f', [0, 0.4, 0], 0.46, 0.62, 1.02, 26);
      for (let i = 0; i < 18; i++) {
        const a = i * 0.349;
        k.add(GEO.sph(8, 7), i % 2 ? '#3d4b82' : '#46558f', [Math.cos(a) * 0.45, 0.4, Math.sin(a) * 0.45], [0.055, 0.34, 0.085], [0, -a, 0], 'lit', 0.15);
        dot(k, GOLD, [Math.cos(a) * 0.5, 0.1, Math.sin(a) * 0.5], [0.025, 0.035, 0.025]);
        if (i % 3 === 0) k.push(Math.sin(a) * 0.506, 0.3 + (i % 4) * 0.12, Math.cos(a) * 0.506, a), k.shape('#ffe9b0', star(0.045, 0.5), 0.01, [0, 0, 0], [0, 0, 0], undefined, 0.004), k.pop();
      }
      low(k, GOLD, [0, 0.735, 0], 0.525, 0.035, 1, 28);
      low(k, '#2f3b6b', [0, 0.752, 0], 0.5, 0.03, 1, 28);
      const Y = 0.772;
      ring(k.push(0, Y, 0, 0, 1, Math.PI / 2), '#8fa3dc', [0, 0, 0], 0.4, 0.012);
      k.pop();
      // a constellation: a little boat of stars
      const P = [[-0.32, 0.2], [-0.22, 0.31], [-0.05, 0.37], [0.1, 0.33], [0.16, 0.24], [-0.32, 0.2]];
      P.forEach(([x, z], i) => {
        k.add(GEO.cyl(1, 8), '#fff3c4', [x, Y + 0.004, z], [0.017, 0.01, 0.017], [0, 0, 0], 'glow', 0);
        if (i) rod(k, '#a9b8f0', [[P[i - 1][0], Y, P[i - 1][1]], [x, Y, z]], 0.005, 3);
      });
      // a spyglass and a rolled map
      k.push(0.31, Y + 0.045, 0.2, 0.9);
      for (const [x, r, w] of [[-0.09, 0.042, 0.13], [0.03, 0.034, 0.12], [0.13, 0.027, 0.1]]) low(k, x > 0 && x < 0.1 ? DARK : GOLD, [x, 0, 0], r, w, 1, 12, [0, 0, Math.PI / 2]);
      k.pop();
      k.add(GEO.cyl(1, 12), '#f6e6c4', [-0.3, Y + 0.035, -0.16], [0.035, 0.3, 0.035], [Math.PI / 2, 0.5, 0]);
      lie(k, '#e2574c', [-0.3, Y + 0.035, -0.16], 0.038, 0.12);
      // the works in the middle
      low(k, GOLD, [0, Y + 0.03, 0], 0.13, 0.05, 0.75, 18);
      low(k, '#d99a3a', [0, 1.02, 0], 0.022, 0.46, 1, 8);
      for (const y of [0.92, 1.02, 1.12]) low(k, GOLD, [0, y, 0], 0.035, 0.03, 1, 10);
      ball(k, '#ffd76a', [0, 1.3, 0], 0.105, 'glow');
      for (let i = 0; i < 10; i++) k.add(GEO.cone(5), '#ffb93c', [Math.cos(i * 0.628) * 0.125, 1.3 + Math.sin(i * 0.628) * 0.125, 0], [0.026, 0.055, 0.02], [0, 0, i * 0.628 - Math.PI / 2], 'glow', 0);
      for (const s of [-1, 1]) rod(k, '#b0622e', [[s * 0.055, 1.32, 0.092], [s * 0.037, 1.308, 0.097], [s * 0.02, 1.32, 0.102]], 0.006, 4);
      rod(k, '#b0622e', [[-0.022, 1.28, 0.102], [0, 1.268, 0.102], [0.022, 1.28, 0.102]], 0.006, 4);
    },
  });

  Object.assign(Decor.LIVE, {
    // two butterflies that try every bloom
    flowercart: ['#8fb8f0', '#ffd24d'].flatMap((c, j) =>
      [-1, 1].map((s) => ({
        make(k) {
          k.add(GEO.sph(7, 5), c, [s * 0.034, 0, -0.012], [0.034, 0.006, 0.03]);
          k.add(GEO.sph(7, 5), mixc(c, '#ffffff', 0.4), [s * 0.026, 0, 0.026], [0.025, 0.006, 0.02]);
          if (s > 0) k.add(GEO.sph(6, 4), INK, [0, 0, 0], [0.007, 0.008, 0.036]);
        },
        tick(o, t) {
          const a = t * (0.45 + j * 0.12) + j * 3;
          o.position.set(Math.sin(a) * 0.4, 1.08 + Math.sin(a * 3.1) * 0.05 + j * 0.03, 0.3 + Math.cos(a * 1.7) * 0.06);
          o.rotation.set(0.5, Math.cos(a) * 0.9, s * (0.25 + Math.abs(Math.sin(t * 7 + j)) * 0.95));
        },
      })),
    ),
    lemons: [
      {
        make(k) {
          // lemons and leaves on threads from the rim
          for (let i = 0; i < 5; i++) {
            const a = i * 1.257 + 0.32,
              x = Math.sin(a) * 0.55,
              z = Math.cos(a) * 0.55,
              l = 0.13 + (i % 2) * 0.06;
            rod(k, '#6bab5c', [[x, 0, z], [x, -l, z]], 0.006, 4);
            k.push(x, -l - 0.06, z, a, 0.9, 0, Math.PI / 2);
            lemon(k, 0, 0, 0, 1, 0);
            k.pop();
            for (const s of [-1, 1]) k.add(GEO.sph(7, 4), '#6bab5c', [x + s * 0.035, -l + 0.012, z], [0.042, 0.009, 0.02], [0, 0, s * 0.45]);
          }
        },
        tick(o, t) {
          o.position.set(0, 1.69, 0);
          o.rotation.set(Math.sin(t * 1.3) * 0.018, Math.sin(t * 0.5) * 0.1, Math.cos(t * 1.1) * 0.018);
        },
      },
      {
        make(k) {
          // a small bird on top, looking about
          ball(k, '#7fb3d8', [0, 0.065, 0], [0.06, 0.06, 0.075]);
          ball(k, CREAM, [0, 0.055, 0.03], [0.045, 0.045, 0.05]);
          ball(k, '#7fb3d8', [0, 0.13, 0.03], 0.046);
          k.add(GEO.cone(6), '#ff9a3f', [0, 0.127, 0.083], [0.013, 0.035, 0.013], [Math.PI / 2, 0, 0]);
          for (const s of [-1, 1]) dot(k, INK, [s * 0.03, 0.14, 0.062], 0.008), k.add(GEO.sph(7, 5), '#5f93bb', [s * 0.055, 0.07, -0.01], [0.014, 0.035, 0.055], [0.3, 0, 0]);
          k.lo('#5f93bb', [0, 0.07, -0.095], 0.035, 0.012, 0.07, 0.005, [0.4, 0, 0]);
        },
        tick(o, t) {
          const u = t % 6;
          o.position.set(0, 2.022 + (u < 0.8 ? Math.abs(Math.sin(u * 7.85)) * 0.045 : 0), 0);
          o.rotation.y = 0.35 + 0.8 * (smooth(0, 0.8, u) - smooth(3.4, 3.7, u));
        },
      },
    ],
    tidepool: [
      {
        make(k) {
          // a crab that walks along the front rim
          ball(k, '#ef6f57', [0, 0.05, 0], [0.075, 0.045, 0.05]);
          for (const s of [-1, 1]) {
            rod(k, '#ef6f57', [[s * 0.05, 0.05, 0.02], [s * 0.1, 0.07, 0.04], [s * 0.095, 0.1, 0.05]], 0.012, 5);
            ball(k, '#f58a70', [s * 0.09, 0.115, 0.05], [0.03, 0.026, 0.02]);
            rod(k, '#ef6f57', [[s * 0.022, 0.08, 0.03], [s * 0.026, 0.115, 0.035]], 0.006, 4);
            dot(k, INK, [s * 0.026, 0.122, 0.04], 0.014);
            for (const z of [-0.02, 0.01]) rod(k, '#d95a45', [[s * 0.06, 0.04, z], [s * 0.1, 0.035, z], [s * 0.11, 0.0, z]], 0.008, 4);
          }
          rod(k, INK, [[-0.015, 0.053, 0.05], [0, 0.047, 0.052], [0.015, 0.053, 0.05]], 0.004, 3);
        },
        tick(o, t) {
          const u = Math.sin(t * 0.5) + Math.sin(t * 1.3) * 0.25,
            a = u * 0.62;
          o.position.set(Math.sin(a) * 0.605, 0.425 + Math.abs(Math.sin(t * 9)) * 0.008, 0.03 + Math.cos(a) * 0.41);
          o.rotation.set(0, a * 0.8, Math.sin(t * 9) * 0.04);
        },
      },
      ...[0, 1].map((i) => ({
        make: (k) => k.add(GEO.tor(0.05, TAU, 26), '#dff8f6', [0, 0, 0], [1, 0.62, 0.12], [Math.PI / 2, 0, 0], 'glow', 0),
        tick(o, t) {
          const u = (t * 0.22 + i / 2) % 1;
          o.position.set(0.06, 0.357, 0.1);
          o.scale.set(0.03 + u * 0.24, 0.12 * (1 - u) + 0.01, 0.03 + u * 0.24);
        },
      })),
    ],
    whalebench: [
      {
        make(k) {
          rod(k, '#6f9fc4', [[0.12, -0.05, 0], [-0.03, 0.04, 0], [-0.12, 0.22, 0], [-0.13, 0.4, 0]], [0.2, 0.15, 0.085, 0.05], 10);
          for (const s of [-1, 1]) k.add(GEO.sph(10, 7), '#8bb6d6', [-0.15, 0.47, s * 0.12], [0.075, 0.045, 0.17], [s * -0.42, s * 0.35, 0], 'lit', 0.1);
        },
        tick(o, t) {
          o.position.set(-0.76, 0.32, -0.02);
          o.rotation.z = Math.sin(t * 1.4) * 0.09;
        },
      },
      // it sprays when it feels like it
      ...[0, 1, 2, 3].map((i) => ({
        make: (k) => k.add(GEO.sph(8, 6), i % 2 ? '#c4ecf5' : '#e6f9fc', [0, 0, 0], [0.034, 0.042, 0.034], [0, 0, 0], 'glow', 0),
        tick(o, t) {
          const u = clamp(((t + 2.2) % 4.5) - i * 0.09, 0, 1),
            a = i * 1.57 + 0.7;
          o.position.set(0.54 + Math.cos(a) * 0.15 * u, 0.7 + u * (1 - u) * 1.75, Math.sin(a) * 0.12 * u);
          o.scale.setScalar(u > 0 && u < 1 ? 0.4 + Math.sin(u * Math.PI) * 0.8 : 0.001);
        },
      })),
    ],
    carousel: [0, 1].map((h) => ({
      make(k) {
        for (let i = h; i < 6; i += 2) {
          const x = Math.cos(i * 1.047) * 0.29,
            z = Math.sin(i * 1.047) * 0.29;
          k.push(x, 0, z);
          rod(k, i % 2 ? '#f28ba2' : GOLD, [[0, -0.02, 0], [0, 0.5, 0]], 0.011, 5);
          cake(k, i);
          k.pop();
        }
      },
      tick(o, t) {
        o.position.y = 0.72 + Math.sin(t * 1.5 + h * Math.PI) * 0.075;
        o.rotation.y = t * 0.35;
      },
    })),
    nook: [
      {
        make(k) {
          // a cat asleep on the mattress
          ball(k, '#f2a65e', [0, 0.075, 0], [0.16, 0.085, 0.12]);
          for (const x of [-0.05, 0.01, 0.07]) k.add(GEO.tor(0.1, Math.PI, 10), '#d9813f', [x, 0.06, 0], [0.102, 0.104, 0.11], [0, Math.PI / 2, 0], 'lit', 0);
          ball(k, '#f2a65e', [-0.13, 0.085, 0.06], [0.075, 0.062, 0.065]);
          for (const s of [-1, 1]) k.add(GEO.cone(5), '#d9813f', [-0.13 + s * 0.045, 0.147, 0.055], [0.024, 0.045, 0.018]), rod(k, INK, [[-0.13 + s * 0.045, 0.09, 0.117], [-0.13 + s * 0.031, 0.083, 0.123], [-0.13 + s * 0.017, 0.09, 0.125]], 0.005, 3);
          dot(k, '#ef8f8f', [-0.13, 0.077, 0.126], 0.009);
          rod(k, '#f2a65e', [[0.14, 0.05, 0.02], [0.13, 0.045, 0.12], [0.02, 0.04, 0.15], [-0.03, 0.04, 0.15]], [0.03, 0.03, 0.028, 0.02], 7);
        },
        tick(o, t) {
          o.position.set(-0.2, 0.148, 0.2);
          o.scale.y = 1 + Math.sin(t * 1.7) * 0.05;
        },
      },
      {
        make(k) {
          // little flags along the ridge
          for (let i = 0; i < 9; i++) {
            const s = i < 5 ? -1 : 1,
              u = i < 5 ? (4 - i) / 4 : (i - 4) / 4;
            k.shape(['#ef8f7c', '#ffd98a', '#fffaf0'][i % 3], [[-0.045, 0], [0.045, 0], [0, -0.1]], 0.008, [s * u * 0.5, -u * 1.15, 0], [0, 0, i === 4 ? 0 : -s * 0.9], undefined, 0);
          }
        },
        tick(o, t) {
          o.position.set(0, 1.56, 0.575);
          o.rotation.x = Math.sin(t * 1.6) * 0.02 + 0.005;
        },
      },
    ],
    lanterntree: [
      ...ARMS.map(([x, y, z], i) => ({
        make: (k) => lantern(k, ['#ffd98a', '#ffb3a0', '#ffe9a8', '#ffc4d6', '#c9e8a8'][i], [0, 2, 1, 0, 2][i]),
        tick(o, t) {
          o.position.set(x, y, z);
          o.rotation.set(Math.sin(t * 1.1 + i * 1.9) * 0.07, 0, Math.sin(t * 1.4 + i * 1.3) * 0.11);
        },
      })),
      ...[0, 1].map((i) => ({
        make: (k) => dot(k, '#f4ffb0', [0, 0, 0], 0.016, 'glow'),
        tick(o, t) {
          const a = t * 0.5 + i * 3.3;
          o.position.set(Math.cos(a) * 0.42, 0.75 + Math.sin(a * 1.9) * 0.2, Math.sin(a) * 0.42);
          o.scale.setScalar(0.5 + Math.max(0, Math.sin(t * 2.2 + i * 2)) * 0.7);
        },
      })),
    ],
    startable: [[0.92, 0.42, '#6fb3d0', 0.06, 0.32], [1.02, 0.31, '#ef8f7c', 0.048, -0.55], [1.12, 0.21, '#a9d8a0', 0.036, 0.9]].map(([y, r, c, s, v], i) => ({
      make(k) {
        rod(k, GOLD, [[-0.07, 0, 0], [r, 0, 0], [r, 0.09, 0]], 0.009, 5);
        dot(k, GOLD, [-0.08, 0, 0], 0.02);
        ball(k, c, [r, 0.09 + s, 0], s);
        if (i === 0) for (const [x, q, z] of [[0.03, 0.02, 0.045], [-0.03, -0.015, 0.045], [0.01, 0.02, -0.05]]) dot(k, '#8cc470', [r + x, 0.09 + s + q, z], [0.022, 0.018, 0.012]);
        if (i === 1) k.add(GEO.tor(0.13, TAU, 26), '#ffe08a', [r, 0.09 + s, 0], [0.08, 0.08, 0.03], [Math.PI / 2 - 0.35, 0, 0], 'lit', 0);
      },
      tick(o, t) {
        o.position.y = y;
        o.rotation.y = t * v + i * 2.2;
      },
    })),
  });
})();

// Tidekeep Inn. All pieces share the room's batched geometry.
(() => {
  const { ball, dot, flat, ring, star, lie } = Decor.tools, { low } = Houses.parts;
  const gold='#ffbe48', cream='#ffefba', red='#ad354c', wine='#722944', oak='#81442e', dark='#492c36',
    blue='#246078', teal='#46ae9f', stone='#b18a74', sand='#e8c29a', mint='#99dbac', ink='#302336';
  const block=(k,c,x,y,z,w,h,d,a=0)=>k.lo(c,[x,y,z],w,h,d,Math.min(.035,w*.35,h*.35,d*.35),[0,0,a]),
    badge=(k,c,x,y,z,r)=>k.shape(c,star(r),.012,[x,y,z],[0,0,0],undefined,.002),
    candle=(k,x,y,z,h)=>{
      low(k,gold,[x,y,z],.09,.055,1.3,12);
      low(k,cream,[x,y+h/2,z],.055,h,1,12);
      ball(k,'#ffb327',[x,y+h+.064,z],[.043,.084,.043],'glow',[0,0,.13]);
    },
    crown=(k,x,y,z,s)=>{
      k.push(x,y,z,0,s);
      low(k,gold,[0,.035,0],.11,.07,1.13,14);
      for(let i=0;i<6;i++){
        const a=i*Math.PI/3, u=Math.sin(a)*.108,v=Math.cos(a)*.108;
        low(k,gold,[u,.107,v],.055,.113,.12,7);
        dot(k,cream,[u,.165,v],.018);
      }
      dot(k,teal,[0,.052,.12],[.028,.034,.014]);
      k.pop();
    };
  Object.assign(Decor.MAKE,{
    keepfire(k){
      block(k,stone,0,.095,0,1.64,.19,.74);
      block(k,dark,0,.59,-.2,1.38,.94,.23);
      for(const s of [-1,1]) for(let i=0;i<3;i++)
        block(k,i===1?stone:sand,.612*s,.325+i*.265,0,.31,.254,.55);
      for(let i=-2;i<=2;i++) block(k,i%2?stone:sand,i*.211,1.01-i*i*.032,.034,.215,.28,.52,-i*.27);
      block(k,oak,0,1.2,0,1.65,.15,.68);
      for(let i=-2;i<=2;i++) {
        const h=i===0?.58:i%2?.38:.25;
        ball(k,'#fa672b',[i*.142,.26+h/2,.04],[.129,h/2,.1],'glow',[0,0,-i*.16+.14]);
        ball(k,'#ffda57',[i*.142,.24+h*.29,.136],[.088,h*.31,.061],'glow');
      }
      for(const s of [-1,1]){
        block(k,oak,.135*s,.25,.22,.54,.12,.13,s*.15);
        candle(k,.6*s,1.29,0,s<0?.19:.29);
      }
      badge(k,gold,0,1.02,.315,.115);
    },
    keepsea(k){
      ball(k,wine,[0,.12,0],[.66,.14,.49]);
      lie(k,gold,[0,.12,0],[.65,.48,.48],.026);
      ball(k,teal,[.11,.375,-.073],[.46,.275,.335]);
      for(let i=0;i<8;i++){
        const a=i*.33;
        ball(k,teal,[.14+.395*Math.cos(a),.302,.337*Math.sin(a)],[.139-i*.009,.126-i*.009,.145-i*.009]);
      }
      for(let i=0;i<3;i++)ball(k,mint,[.22+i*.096,.582-i*.037,-.052],[.083,.166-i*.018,.16],undefined,[0,0,-.82]);
      ball(k,teal,[-.227,.477,.079],[.314,.277,.279]);
      for(const s of [-1,1]){
        const x=-.23+s*.15;
        low(k,cream,[x,.74,.042],.068,.205,.06,9);
        ball(k,mint,[x+s*.13,.62,.024],[.075,.154,.056],undefined,[0,0,-s*.93]);
        for(let j=-1;j<=1;j++)dot(k,ink,[x+j*.032,.495+.012*j*j,.33-j*s*.017],[.025,.013,.018]);
        dot(k,'#ff9e93',[x+s*.041,.454,.303],[.048,.027,.025]);
        ball(k,mint,[x,.272,.286],[.117,.072,.111]);
      }
      ball(k,mint,[-.23,.391,.346],[.167,.093,.115]);
      for(const s of [-1,1])dot(k,blue,[-.23+s*.065,.427,.441],.015);
    },
    keepchair(k){
      for(const x of [-.33,.33])for(const z of [-.33,.33])block(k,oak,x,.2,z,.12,.4,.12);
      block(k,oak,0,.425,0,.89,.18,.84);
      block(k,red,0,.56,0,.74,.14,.72);
      block(k,oak,0,.95,-.352,.88,1.16,.136);
      block(k,wine,0,1,-.27,.69,.93,.09);
      for(const s of [-1,1]){
        block(k,oak,s*.394,.674,0,.126,.37,.78);
        block(k,gold,s*.394,.867,0,.14,.057,.8);
        ball(k,gold,[s*.36,1.568,-.35],.078);
      }
      crown(k,0,1.532,-.346,1.46);
      badge(k,gold,0,1.245,-.205,.164);
    },
    keepchest(k){
      block(k,oak,0,.237,0,.98,.474,.62);
      block(k,dark,0,.467,0,.91,.066,.575);
      block(k,oak,0,.73,-.27,.98,.54,.119);
      for(const s of [-1,1]){
        block(k,gold,s*.34,.245,0,.072,.49,.65);
        block(k,gold,s*.34,.73,-.27,.072,.55,.13);
      }
      block(k,gold,0,.398,.32,.17,.18,.04);
      dot(k,dark,[0,.4,.35],.032);
      for(let i=0;i<17;i++)ball(k,[gold,cream,teal,gold][i%4],[(i%6-2.5)*.14,.52+Math.sin(i)*.034,Math.floor(i/6)*.143-.084],.095);
      crown(k,.071,.587,.042,1.17);
    },
    keepcandle(k){
      low(k,oak,[0,.07,0],.245,.14,.61,12);
      low(k,gold,[0,.65,0],.048,1.16,1,12);
      for(const y of [.18,.89,1.18])ball(k,gold,[0,y,0],[.093,.072,.093]);
      for(const s of [-1,1])block(k,gold,s*.119,1.009,0,.343,.06,.066,s*.676);
      for(const i of [-1,0,1])candle(k,i*.245,i?1.122:1.26,0,.24);
    },
    keepbook(k){
      block(k,oak,0,.062,0,.58,.124,.48);
      block(k,oak,0,.54,0,.157,.97,.164);
      k.push(0,1.025,0,0,1);
      block(k,oak,0,0,0,.83,.087,.605);
      for(const s of [-1,1]){
        block(k,wine,s*.195,.07,0,.393,.065,.54);
        block(k,cream,s*.184,.125,0,.356,.076,.503,-s*.062);
        for(let j=0;j<5;j++)block(k,j?oak:red,s*.185,.17,j*.071-.156,j===4?.142:.223,.015,.016,-s*.062);
      }
      block(k,red,-.07,.17,.206,.045,.019,.191);
      k.pop();
    },
    keepgarden(k){
      low(k,stone,[0,.354,0],.33,.708,.94,12);
      for(const y of [.08,.62])low(k,sand,[0,y,0],.366,.12,1,12);
      for(let i=0;i<10;i++){
        const a=i*.628,x=.277*Math.cos(a),z=.277*Math.sin(a);
        block(k,sand,x,.755,z,.123,.157,.124);
        ball(k,i%2?teal:mint,[x*.63,.905,z*.63],[.086,.252,.082],undefined,[z*2,0,-x*2]);
        if(i%2)ball(k,i%3?red:gold,[x*.83,1.087,z*.83],.071);
      }
    },
    keepcake(k){
      for(const x of [-.46,.46])for(const z of [-.262,.262]){
        flat(k,oak,[x,.123,z],.122,.122,.056);
        block(k,oak,x,.44,z,.084,.57,.088);
      }
      for(const h of [.25,.76])block(k,oak,0,h,0,1.19,.1,.69);
      for(let i=-1;i<=1;i++)ball(k,'#e69948',[i*.29,.411,0],[.167,.117,.189]);
      for(let i=0;i<3;i++){
        low(k,i%2?cream:red,[0,.891+i*.151,0],.302-.062*i,.16,1,18);
        low(k,gold,[0,.953+i*.151,0],.307-.062*i,.028,1,18);
      }
      crown(k,0,1.27,0,1);
      for(const s of [-1,1])candle(k,s*.461,.82,0,.184);
    },
    keepglass(k){
      flat(k,oak,[0,0,.04],.585,.585,.08);
      flat(k,blue,[0,0,.087],.521,.521);
      ring(k,gold,[0,0,.109],.509,.039);
      for(let i=0;i<10;i++){
        const a=i*.62832;
        ball(k,i%2?teal:'#ef7a70',[.311*Math.cos(a),.311*Math.sin(a),.109],[.159,.079,.022],undefined,[0,0,a]);
      }
      flat(k,gold,[0,0,.123],.155,.155);
      badge(k,cream,0,0,.147,.123);
    },
    keepbanner(k){
      block(k,oak,0,.49,.07,.85,.077,.081);
      for(const [c,w,y] of [[gold,.348,.067],[red,.305,.099]])
        k.shape(c,[[-w,-.36],[0,-.36-w*.86],[w,-.36],[w,.48],[-w,.48]],.02,[0,0,y]);
      badge(k,gold,0,.011,.123,.224);
      dot(k,cream,[0,-.409,.138],.043);
    },
    keeptower(k){
      block(k,gold,0,0,.04,1.33,1.075,.054);
      block(k,blue,0,0,.08,1.24,.99,.04);
      flat(k,cream,[.27,.242,.111],.157,.157,.012);
      for(const i of [-1,0,1]){
        const h=i?.32:.478;
        block(k,i?sand:cream,i*.216,-.25+h/2,.118,.215,h,.022);
        k.shape(red,[[-.143,0],[.143,0],[0,.18]],.014,[i*.216,h-.25,.141]);
        block(k,oak,i*.216,h-.344,.142,.056,.109,.013);
      }
      for(let i=-3;i<=3;i++)flat(k,teal,[i*.155,-.318+Math.sin(i)*.021,.144],.124,.077,.012);
    },
    keepkeys(k){
      block(k,oak,0,.123,.037,.52,.164,.066);
      for(let i=-1;i<=1;i++){
        const h=i?.171:.262,x=i*.158;
        ring(k,gold,[x,.051,.104],.063,.195);
        block(k,gold,x,-h/2,.104,.031,h,.033);
        block(k,gold,x+.026,-h,.104,.081,.045,.033);
        dot(k,cream,[x,.123,.117],.031);
      }
    },
    keeplute(k){
      ball(k,oak,[0,-.194,.077],[.289,.318,.082]);
      flat(k,'#e49b45',[0,-.198,.149],.246,.268,.028);
      block(k,oak,0,.248,.091,.112,.614,.102);
      flat(k,dark,[0,-.147,.168],.078,.078,.018);
      block(k,dark,0,-.336,.174,.173,.037,.029);
      for(const s of [-1,1]){
        block(k,cream,s*.023,.057,.187,.01,.789,.012);
        for(const y of [.383,.483])dot(k,gold,[s*.081,y,.098],.043);
      }
    },
    keepstar(k){
      for(const [i,c] of [wine,gold,red].entries())block(k,c,0,.007+i*.009,0,2.58-i*.149,.011,2-i*.149);
      for(const x of [-.883,0,.883])k.shape(cream,star(x?.22:.669),.007,[x,.034,0],[-Math.PI/2,0,0],undefined,0);
      k.shape(blue,star(.492),.007,[0,.044,0],[-Math.PI/2,0,0],undefined,0);
    },
    keepwalk(k){
      block(k,blue,0,.01,0,2.87,.018,.926);
      for(const s of [-1,1])block(k,gold,0,.024,s*.367,2.83,.011,.041);
      for(let i=-3;i<=3;i++) k.shape(i%2?teal:cream,[[0,-.255],[.157,0],[0,.255],[-.157,0]],.009,[i*.374,.027,0],[-Math.PI/2,0,0],undefined,0);
    },
    keepcup(k){
      low(k,gold,[0,.023,0],.081,.046,.49,12);
      low(k,gold,[0,.114,0],.025,.164,1,10);
      low(k,gold,[0,.226,0],.043,.137,2.36,14);
      low(k,wine,[0,.297,0],.084,.008,1,14);
      dot(k,red,[0,.213,.068],.029);
    },
    keepcrown(k){crown(k,0,0,0,.94);},
    keepcastle(k){
      for(const i of [-1,0,1]){
        const h=i?.144:.223;
        low(k,sand,[i*.109,h/2,0],.068,h,.89,10);
        low(k,red,[i*.109,h+.047,0],.07,.097,.04,10);
        dot(k,oak,[i*.109,h-.057,.06],[.021,.032,.009]);
      }
    },
  });
})();
