// The cafe's tables and chairs. All tables share one look and all chairs another; both are bought as sets (TABLES and CHAIRS in data.js).
// A table seats one, two or four. PLAN says where: plate, chair and which way the guest looks, from the middle of the table.
const Furnish = (() => {
  const { rod, low } = Houses.parts,
    FLAT = [Math.PI / 2, 0, 0],
    WOOD = '#a9714f',
    CREAM = '#fff3dc',
    BRASS = '#e8b04a',
    dot = (k, c, p, s, b) => k.add(GEO.sph(6, 4), c, p, s, [0, 0, 0], b, 0.12),
    back = (x) => ({ at: [x, 0], chair: [x, -0.95], ry: 0 }),
    end = (s) => ({ at: [s * 1.22, 0.06], chair: [s * 2.05, 0.06], ry: -s * 1.25 });
  const PLAN = {
      1: { w: 0.7, d: 0.7, seats: [{ at: [0, 0], chair: [0, -0.92], ry: 0 }], foot: [0.72, -0.29, 1.01] },
      2: { w: 1.24, d: 0.62, seats: [back(-0.62), back(0.62)], foot: [1.26, -0.32, 0.98] },
      4: { w: 1.6, d: 0.7, seats: [back(-0.6), back(0.6), end(-1), end(1)], foot: [2.38, -0.29, 1.02] },
    },
    of = (n) => PLAN[n] || PLAN[1];

  /* ---------- tables: k, how many seats ---------- */
  // the top: round for one, a long soft board for more
  function top(k, c, n, y = 0.77, h = 0.09, more = 0) {
    const { w, d } = of(n);
    if (n === 1) low(k, c, [0, y, 0], w - 0.02 + more, h, 1, 26);
    else k.lo(c, [0, y, 0], (w + more) * 2, h, (d + more) * 2, 0.045);
  }
  const corners = (n, fn, inset = 0.16) => {
    const { w, d } = of(n);
    for (const a of [-1, 1]) for (const b of [-1, 1]) fn(a * (w - inset), b * (d - inset), a, b);
  };
  const foot3 = (k, c, r = 0.06) => {
    for (let j = 0; j < 3; j++) {
      const a = j * 2.094 + 0.5;
      rod(k, c, [[0, 0.32, 0], [Math.cos(a) * 0.2, 0.16, Math.sin(a) * 0.2], [Math.cos(a) * 0.44, 0.04, Math.sin(a) * 0.44]], [r, r * 0.8, r * 0.95], 7);
    }
  };
  const turned = (k, c, x, z, r = 1) => k.lathe(c, [[0.05, 0], [0.065, 0.05], [0.04, 0.12], [0.06, 0.3], [0.075, 0.48], [0.045, 0.58], [0.075, 0.64], [0.075, 0.73]].map(([a, b]) => [a * r, b]), [x, 0, z]);
  const TABLE = {
    pine(k, n) {
      top(k, '#e8c08c', n);
      top(k, '#c08a5c', n, 0.715, 0.05, -0.05);
      if (n === 1) turned(k, WOOD, 0, 0, 1.25), foot3(k, WOOD);
      else {
        const { w, d } = of(n);
        for (let i = 1; i < 5; i++) k.lo('#c99a68', [0, 0.8165, -d + (i * 2 * d) / 5], w * 2 - 0.08, 0.004, 0.012, 0.002); // the boards it is made of
        corners(n, (x, z) => turned(k, WOOD, x, z));
      }
    },
    cream(k, n) {
      top(k, '#fff8ea', n);
      top(k, '#7dbfb8', n, 0.715, 0.07, -0.04);
      if (n === 1) turned(k, CREAM, 0, 0, 1.35), foot3(k, CREAM);
      else corners(n, (x, z) => (turned(k, CREAM, x, z, 1.05), dot(k, '#7dbfb8', [x, 0.05, z], [0.075, 0.05, 0.075])));
    },
    drift(k, n) {
      const { w, d } = of(n),
        C = ['#d9cdbb', '#cbbca8', '#e4dacb'];
      if (n === 1) {
        top(k, C[0], 1);
        for (let i = -2; i <= 2; i++) k.lo('#b3a48f', [0, 0.8165, i * 0.25], Math.sqrt(0.66 * 0.66 - (i * 0.25) ** 2) * 2, 0.004, 0.014, 0.002);
      } else for (let i = 0; i < 4; i++) k.lo(C[i % 3], [(i % 2 ? 1 : -1) * 0.03, 0.77, -d + ((i + 0.5) * d) / 2], w * 2 - 0.06, 0.09, d / 2 - 0.02, 0.03);
      const leg = (x, z, a, b) => rod(k, '#b9a88f', [[x * 0.55, 0.73, z * 0.55], [x * 0.8 + a * 0.05, 0.45, z * 0.9], [x * 0.95 - a * 0.05, 0.2, z], [x * 1.02, 0, z]], [0.06, 0.05, 0.065, 0.055], 7);
      if (n === 1) for (let j = 0; j < 4; j++) leg(Math.cos(j * 1.571 + 0.785) * 0.52, Math.sin(j * 1.571 + 0.785) * 0.52, 1, 1);
      else corners(n, leg);
      const r = rng(n * 7);
      for (let i = 0; i < 3; i++) k.add(GEO.sph(7, 5), ['#ffd9c9', '#fff3dc', '#f7c27a'][i], [(n === 1 ? 0.5 : w - 0.12) * (i % 2 ? 1 : -1) * (0.8 + r() * 0.2), 0.83, -0.2 + i * 0.16], [0.05, 0.022, 0.045]);
    },
    tile(k, n) {
      const { w, d } = of(n),
        C = ['#f7f3e8', '#6fb2c9', '#f7f3e8', '#3f86a8', '#f2c46b'];
      top(k, '#3d4a5c', n);
      if (n === 1) {
        k.add(GEO.cyl(1, 24), '#f7f3e8', [0, 0.822, 0], [0.61, 0.012, 0.61], [0, 0, 0], 'lit', 0);
        for (let i = 0; i < 14; i++) for (const [q, s, c] of [[0.52, 0.1, i % 2 ? 1 : 3]]) k.lo(C[c], [Math.cos((i * TAU) / 14) * q, 0.832, Math.sin((i * TAU) / 14) * q], 0.15, 0.012, s + 0.05, 0.01, [0, -(i * TAU) / 14 - Math.PI / 2, 0]);
        for (let i = 0; i < 8; i++) k.add(GEO.sph(6, 4), C[i % 2 ? 1 : 4], [Math.cos((i * TAU) / 8) * 0.2, 0.832, Math.sin((i * TAU) / 8) * 0.2], [0.11, 0.01, 0.045], [0, -(i * TAU) / 8, 0], 'lit', 0);
        k.add(GEO.cyl(1, 12), '#3f86a8', [0, 0.834, 0], [0.08, 0.014, 0.08], [0, 0, 0], 'lit', 0);
      } else {
        const a = Math.round((w * 2 - 0.1) / 0.2),
          b = Math.round((d * 2 - 0.1) / 0.2),
          sx = (w * 2 - 0.1) / a,
          sz = (d * 2 - 0.1) / b;
        for (let i = 0; i < a; i++)
          for (let j = 0; j < b; j++) {
            const rim = !i || !j || i === a - 1 || j === b - 1;
            k.lo(rim ? C[(i + j) % 2 ? 1 : 3] : (i + j) % 2 ? '#f7f3e8' : (i * 3 + j) % 5 ? '#fffaf0' : C[4], [-w + 0.05 + sx * (i + 0.5), 0.822, -d + 0.05 + sz * (j + 0.5)], sx - 0.02, 0.014, sz - 0.02, 0.006);
          }
      }
      const curl = (x, z, a) => rod(k, '#3d4a5c', [[x * 0.3, 0.72, z * 0.3], [x * 0.75, 0.55, z * 0.75], [x * 0.7, 0.3, z * 0.7], [x, 0.06, z], [x * 1.08, 0.03, z * 1.08]], 0.032, 6);
      if (n === 1) for (let j = 0; j < 4; j++) curl(Math.cos(j * 1.571 + 0.785) * 0.46, Math.sin(j * 1.571 + 0.785) * 0.46);
      else corners(n, (x, z, a) => rod(k, '#3d4a5c', [[x - a * 0.2, 0.72, z], [x, 0.6, z], [x - a * 0.07, 0.3, z], [x + a * 0.02, 0.02, z]], 0.035, 6));
    },
    shell(k, n) {
      const { w, d } = of(n);
      if (n === 1) {
        for (let i = 0; i < 12; i++) k.add(GEO.cyl(1, 12), i % 2 ? '#ffc4c8' : '#ffb3bb', [Math.cos((i * TAU) / 12) * 0.56, 0.765, Math.sin((i * TAU) / 12) * 0.56], [0.18, 0.08, 0.18]);
        low(k, '#ffe3df', [0, 0.78, 0], 0.58, 0.09, 1, 24);
      } else {
        const m = Math.round(w * 6);
        for (const s of [-1, 1]) for (let i = 0; i < m; i++) k.add(GEO.cyl(1, 12), i % 2 ? '#ffc4c8' : '#ffb3bb', [-w + 0.13 + (i * (w * 2 - 0.26)) / (m - 1), 0.765, s * (d - 0.1)], [0.16, 0.08, 0.16]);
        k.lo('#ffe3df', [0, 0.78, 0], w * 2 - 0.02, 0.09, d * 2 - 0.2, 0.045);
      }
      top(k, BRASS, n, 0.71, 0.04, -0.12);
      if (n === 1) k.lathe('#fff3ee', [[0.34, 0], [0.3, 0.05], [0.13, 0.12], [0.08, 0.34], [0.12, 0.55], [0.26, 0.7]], [0, 0, 0]);
      else for (const s of [-1, 1]) k.lathe('#fff3ee', [[0.34, 0], [0.3, 0.05], [0.13, 0.12], [0.08, 0.34], [0.12, 0.55], [0.26, 0.7]], [s * (w - 0.5), 0, 0]);
    },
    moon(k, n) {
      const { w, d } = of(n);
      top(k, '#3a4680', n);
      top(k, BRASS, n, 0.77, 0.06, 0.025);
      const r = rng(5 + n);
      for (let i = 0; i < 9 * n + 4; i++) {
        const a = r() * TAU,
          q = Math.sqrt(r()) * 0.58,
          [x, z] = n === 1 ? [Math.cos(a) * q, Math.sin(a) * q] : [(r() - 0.5) * 2 * (w - 0.12), (r() - 0.5) * 2 * (d - 0.1)],
          s = 0.012 + r() * 0.016;
        k.add(GEO.sph(5, 4), '#ffe9a8', [x, 0.818, z], [s, 0.006, s], [0, 0, 0], 'glow', 0);
      }
      const leg = (x, z) => (rod(k, BRASS, [[x, 0.72, z], [x, 0.05, z]], 0.032, 8), dot(k, BRASS, [x, 0.05, z], 0.06));
      if (n === 1) {
        rod(k, BRASS, [[0, 0.72, 0], [0, 0.1, 0]], 0.05, 9);
        low(k, BRASS, [0, 0.04, 0], 0.34, 0.07, 0.8, 20);
      } else corners(n, leg);
    },
  };

  /* ---------- chairs: seat 0.45 high, the guest looks towards +z ---------- */
  const legs = (k, c, w = 0.2, d = 0.19, r = 0.035, out = 0.04) => {
    for (const a of [-1, 1]) for (const b of [-1, 1]) rod(k, c, [[a * w, 0.38, b * d], [a * (w + out), 0, b * (d + out)]], r, 6);
  };
  const pad = (k, c, y = 0.45, r = 0.27) => k.add(GEO.sph(12, 7), c, [0, y, 0], [r, 0.075, r]);
  const CHAIR = {
    pine(k) {
      legs(k, WOOD);
      low(k, '#c98f66', [0, 0.395, 0], 0.3, 0.07, 1, 18);
      pad(k, '#e8685a');
      rod(k, WOOD, [[-0.25, 0.38, -0.17], [-0.29, 0.75, -0.25], [-0.2, 1.05, -0.3], [0, 1.15, -0.32], [0.2, 1.05, -0.3], [0.29, 0.75, -0.25], [0.25, 0.38, -0.17]], 0.036, 7);
      for (const x of [-0.12, 0, 0.12]) rod(k, WOOD, [[x, 0.4, -0.23], [x * 1.1, 1.12 - Math.abs(x) * 0.5, -0.31]], 0.02, 5);
    },
    ladder(k) {
      const C = '#6fb0ac';
      legs(k, C, 0.21, 0.2, 0.034, 0.02);
      k.lo(C, [0, 0.4, 0], 0.54, 0.07, 0.5, 0.035);
      pad(k, '#fff3dc', 0.455, 0.24);
      for (const s of [-1, 1]) rod(k, C, [[s * 0.22, 0.38, -0.2], [s * 0.23, 0.8, -0.25], [s * 0.23, 1.16, -0.31]], [0.036, 0.034, 0.04], 7);
      for (const [y, z] of [[0.66, -0.235], [0.86, -0.262], [1.06, -0.292]]) k.lo(mixc(C, '#ffffff', 0.18), [0, y, z], 0.44, 0.09, 0.035, 0.03, [-0.12, 0, 0]);
    },
    stool(k) {
      low(k, '#fff3dc', [0, 0.19, 0], 0.17, 0.38, 0.85, 12);
      k.add(GEO.sph(16, 9), '#e4574c', [0, 0.39, 0], [0.37, 0.15, 0.37]);
      for (let j = 0; j < 7; j++) dot(k, '#fff8ea', [Math.cos(j * 0.9 + 0.3) * 0.28, 0.465 - (j % 2) * 0.02, Math.sin(j * 0.9 + 0.3) * 0.28], [0.045, 0.02, 0.045]);
      dot(k, '#fff8ea', [0, 0.54, 0], [0.06, 0.015, 0.06]);
    },
    wicker(k) {
      const C = '#e0b477';
      legs(k, '#b98550', 0.2, 0.18, 0.04, 0.03);
      low(k, C, [0, 0.36, 0], 0.32, 0.12, 0.95, 18);
      pad(k, '#8fc7b5', 0.45, 0.28);
      // the woven back goes round in one curve
      for (let i = 0; i < 5; i++) {
        const y = 0.5 + i * 0.13,
          q = 0.32 + i * 0.018,
          P = [];
        for (let j = 0; j <= 10; j++) {
          const a = Math.PI + (j / 10) * Math.PI;
          P.push([Math.cos(a) * q, y - Math.abs(Math.cos(a)) * i * 0.07, Math.sin(a) * q * 0.95 + 0.02]);
        }
        rod(k, i % 2 ? '#cf9f60' : C, P, i === 4 ? 0.05 : 0.044, 6);
      }
      for (let j = 0; j <= 8; j++) {
        const a = Math.PI + (j / 8) * Math.PI;
        rod(k, '#c08e52', [[Math.cos(a) * 0.32, 0.4, Math.sin(a) * 0.31 + 0.02], [Math.cos(a) * 0.392, 1.02 - Math.abs(Math.cos(a)) * 0.28, Math.sin(a) * 0.372 + 0.02]], 0.02, 5);
      }
    },
    shell(k) {
      legs(k, BRASS, 0.18, 0.17, 0.03, 0.05);
      low(k, '#ffb3bb', [0, 0.38, 0], 0.32, 0.08, 1, 18);
      pad(k, '#fff3ee', 0.45, 0.28);
      for (let i = -3; i <= 3; i++) {
        const a = i * 0.3,
          L = 0.72 - Math.abs(i) * 0.05;
        k.add(GEO.sph(8, 7), i % 2 ? '#ffc9cc' : '#ffaab4', [Math.sin(a) * L * 0.55, 0.44 + Math.cos(a) * L * 0.55, -0.27 - Math.cos(a) * 0.05 + Math.abs(i) * 0.02], [0.095, L * 0.55, 0.05], [-0.1, 0, -a]);
      }
      dot(k, BRASS, [0, 0.5, -0.2], 0.05);
    },
    velvet(k) {
      const C = '#3f7a68',
        L = mixc(C, '#ffffff', 0.14);
      legs(k, BRASS, 0.22, 0.2, 0.03, 0.04);
      k.lo(C, [0, 0.35, 0], 0.66, 0.16, 0.6, 0.08);
      k.lo(L, [0, 0.45, 0.03], 0.5, 0.09, 0.48, 0.045);
      k.lo(C, [0, 0.8, -0.27], 0.6, 0.72, 0.15, 0.075, [-0.1, 0, 0]);
      k.add(GEO.cyl(1, 18), C, [0, 1.13, -0.305], [0.3, 0.14, 0.2], [Math.PI / 2 - 0.1, 0, 0]);
      for (const s of [-1, 1]) k.lo(L, [s * 0.32, 0.58, -0.03], 0.11, 0.2, 0.48, 0.05);
      for (const [x, y] of [[-0.14, 0.95], [0.14, 0.95], [0, 0.8], [-0.14, 0.66], [0.14, 0.66]]) dot(k, BRASS, [x, y, -0.19 - (y - 0.8) * 0.1], 0.02);
    },
  };

  /* ---------- together ---------- */
  function chairs(k, style, n) {
    for (const s of of(n).seats) {
      k.push(s.chair[0], 0, s.chair[1], s.ry);
      (CHAIR[style] || CHAIR.pine)(k);
      k.pop();
    }
  }
  const BLOOMS = [['#ffb52e', '#e0705a', '#ffe08a'], ['#e23d4b', '#ffffff', '#e23d4b'], ['#ff9fbd', '#ffffff', '#ffd24d'], ['#ffd24d', '#ff8b5a', '#ffffff']],
    LEAF = ['#8a9a4a', '#4a7a5a', '#6fb85c', '#58a04f'];
  // a candle in a jar and a sprig of the season, out of the way of the plates
  function dressed(k, n, season) {
    const x = n === 1 ? 0.4 : 0,
      z = n === 1 ? -0.28 : -0.3;
    k.push(n === 1 ? 0 : 0.12, 0, 0);
    low(k, '#ffcf7a', [-x, 0.88, z], 0.07, 0.13, 1, 10, [0, 0, 0], 'glow', 0);
    low(k, CREAM, [-x, 0.835, z], 0.1, 0.03, 1, 10);
    k.pop();
    const a = n === 1 ? 0.38 : -0.12;
    low(k, '#7fb6c6', [a, 0.88, z - 0.03], 0.055, 0.14, 0.8, 9);
    dot(k, LEAF[season], [a, 0.99, z - 0.03], 0.075);
    dot(k, BLOOMS[season][0], [a + 0.03, 1.06, z], 0.06);
    dot(k, BLOOMS[season][1], [a - 0.05, 1.03, z + 0.02], 0.05);
    dot(k, BLOOMS[season][2], [a, 1.02, z + 0.05], 0.045);
  }
  // seat: the kit its chairs go into
  function table(k, { set = 'pine', chair = 'pine', n = 1, season = 0, seat = k, bare = false, mark } = {}) {
    (TABLE[set] || TABLE.pine)(k, n);
    if (!bare) dressed(k, n, season);
    mark?.(); // so far it is the table, from here on the chairs
    chairs(seat, chair, n);
  }
  // for the shop: kind is table, chair or seats
  function pic(kind, id) {
    const k = new Kit(),
      g = new THREE.Group();
    if (kind === 'cset') {
      k.push(0, 0, 0, 0.5);
      (CHAIR[id] || CHAIR.pine)(k);
      k.pop();
    } else if (kind === 'tset') (TABLE[id] || TABLE.pine)(k, 1), dressed(k, 1, 2);
    else table(k, { n: +id.split('.')[0], set: id.split('.')[1], chair: id.split('.')[2], season: 2 });
    g.add(k.mesh());
    return { o: g, look: kind === 'cset' ? [0.6, 0.75, 2.6] : kind === 'tset' ? [0.52, 1.1, 3.1] : [0.5, 2, +id[0] > 2 ? 8 : 5.4] };
  }
  return { PLAN: of, table, chairs, pic, TABLE, CHAIR };
})();
