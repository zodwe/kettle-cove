// Counters: what the bench along the back wall and the counter before it are made of (COUNTERS in data.js), the shelf over them that fills up
// with every recipe, and the board that says what is on the menu today. Room.js decides where they stand and how long they are.
const Counters = (() => {
  const { rod } = Wear,
    { low } = Houses.parts,
    { dot } = Decor.tools,
    { sin, cos, round, max, min, PI } = Math,
    CREAM = '#fff3dc',
    WOOD = '#a9714f',
    BRASS = '#e8b04a',
    by = (id) => COUNTERS.find((c) => c.id === id) || COUNTERS[0],
    shade = (c, t) => mixc(c, t < 0 ? '#5a3b3a' : '#ffffff', Math.abs(t)),
    slab = (k, c, x, y, z, w, h, d, r = 0.02) => k.lo(c, [x, y, z], w, h, d, r);

  /* ---------- fronts ---------- */
  // each paints one front between x0 and x1, from the floor to y = .9, on the plane z, looking at us. i: the how-manieth piece
  const FRONT = {
    // two old fruit crates on top of each other: three slats, a gap, and the dark inside
    crates(k, s, x0, x1, z, i) {
      const w = x1 - x0 - 0.05,
        x = (x0 + x1) / 2;
      for (const j of [0, 1]) {
        const X = x + (j ? 0.018 : -0.012) * (i % 2 ? -1 : 1),
          y = 0.05 + j * 0.41;
        slab(k, shade(s.b, -0.42), X, y + 0.19, z - 0.06, w - 0.1, 0.34, 0.03);
        for (const q of [0, 1, 2]) slab(k, shade(q % 2 ? s.a : s.b, ((i * 3 + j * 2 + q) % 4) * 0.05), X, y + 0.065 + q * 0.13, z, w, 0.1, 0.035, 0.012);
        for (const q of [-1, 1]) {
          slab(k, s.b, X + q * (w / 2 - 0.05), y + 0.195, z + 0.02, 0.075, 0.37, 0.035, 0.012);
          for (const v of [0.07, 0.32]) dot(k, '#8c8f98', [X + q * (w / 2 - 0.05), y + v, z + 0.042], 0.011);
        }
      }
    },
    // the first kitchen of the cove: a cream door with a brass knob, drawers here and there
    cream(k, s, x0, x1, z, i) {
      const w = x1 - x0,
        x = (x0 + x1) / 2;
      slab(k, '#f2d7a8', x, 0.45, z - 0.06, w, 0.88, 0.08);
      slab(k, '#fbe9c6', x, 0.44, z, w - 0.08, 0.72, 0.05, 0.03);
      if (i % 3 === 1) {
        slab(k, '#e8cfa0', x, 0.58, z + 0.03, w - 0.2, 0.02, 0.03, 0.01);
        for (const y of [0.68, 0.36]) slab(k, BRASS, x, y, z + 0.04, 0.2, 0.04, 0.04, 0.015);
      } else dot(k, BRASS, [x + (i % 2 ? 0.3 : -0.3) * min(1, w), 0.6, z + 0.04], 0.04);
    },
    // upright boards in two tones
    boards(k, s, x0, x1, z) {
      const m = max(3, round((x1 - x0) / 0.21)),
        w = (x1 - x0) / m;
      for (let j = 0; j < m; j++) slab(k, j % 2 ? shade(s.a, 0.1) : mixc(s.a, s.b, 0.35), x0 + (j + 0.5) * w, 0.47, z, w - 0.012, 0.84, 0.07, 0.03);
    },
    // a door with a frame round a sunk panel
    door(k, s, x0, x1, z, i) {
      const w = x1 - x0 - 0.05,
        x = (x0 + x1) / 2;
      slab(k, shade(s.a, -0.12), x, 0.47, z - 0.03, w, 0.8, 0.05);
      for (const q of [-1, 1]) {
        slab(k, s.a, x + q * (w / 2 - 0.06), 0.47, z + 0.01, 0.12, 0.82, 0.06, 0.018);
        slab(k, s.a, x, 0.47 + q * 0.35, z + 0.01, w - 0.16, 0.12, 0.06, 0.018);
      }
      if (s.x) for (const q of [-1, 1]) k.lo(s.a, [x, 0.47, z], Math.hypot(w - 0.24, 0.58), 0.05, 0.03, 0.01, [0, 0, q * Math.atan2(0.58, w - 0.24)]);
      if (s.star) for (const [a, b, r] of [[-0.18, 0.62, 0.05], [0.16, 0.5, 0.034], [-0.06, 0.36, 0.04], [0.2, 0.32, 0.022], [0.04, 0.66, 0.02]]) star(k, x + a * w, b, z + 0.01, r, s.b);
      const h = i % 2 ? -1 : 1;
      if (!s.x) dot(k, s.b, [x + h * (w / 2 - 0.06), 0.56, z + 0.06], 0.035);
    },
    brick(k, s, x0, x1, z, i) {
      const w = x1 - x0;
      slab(k, s.c, (x0 + x1) / 2, 0.46, z - 0.035, w, 0.86, 0.06, 0.01);
      for (let r = 0; r < 6; r++) {
        const L = w / 3,
          o = r % 2 ? L / 2 : 0;
        for (let j = 0; j <= 3; j++) {
          const a = max(x0 + 0.008, x0 + j * L - o + 0.012),
            b = min(x1 - 0.008, x0 + (j + 1) * L - o - 0.012);
          if (b - a > 0.05) slab(k, mixc(s.a, s.b, ((r * 5 + j * 3 + i * 2) % 5) / 5), (a + b) / 2, 0.105 + r * 0.142, z, b - a, 0.118, 0.045, 0.014);
        }
      }
    },
    // small square tiles, a flower on every other one
    tiles(k, s, x0, x1, z, i) {
      const n = max(3, round((x1 - x0) / 0.27)),
        w = (x1 - x0) / n;
      slab(k, s.c, (x0 + x1) / 2, 0.46, z - 0.03, x1 - x0, 0.86, 0.06, 0.01);
      for (let r = 0; r < 3; r++)
        for (let j = 0; j < n; j++) {
          const x = x0 + (j + 0.5) * w,
            y = 0.175 + r * 0.275,
            odd = (r + j + i * n) % 2;
          slab(k, odd ? s.a : s.b, x, y, z, w - 0.02, 0.255, 0.035, 0.012);
          if (odd) for (let q = 0; q < 4; q++) k.add(GEO.sph(6, 4), s.b, [x + cos((q * PI) / 2) * 0.05, y + sin((q * PI) / 2) * 0.05, z + 0.018], [0.036, 0.036, 0.008], [0, 0, 0], 'lit', 0);
          if (odd) k.add(GEO.sph(6, 4), BRASS, [x, y, z + 0.024], [0.024, 0.024, 0.01], [0, 0, 0], 'lit', 0);
        }
    },
    // what the sea brought: grey planks of every width, tied with rope
    drift(k, s, x0, x1, z, i) {
      const w = x1 - x0;
      let y = 0.05;
      for (const [j, h] of [0.17, 0.12, 0.2, 0.14, 0.19].entries()) {
        k.lo(mixc(s.a, s.b, ((j * 3 + i * 2) % 5) / 5), [(x0 + x1) / 2, y + h / 2, z + (j % 2) * 0.012], w - 0.012, h - 0.014, 0.05, 0.02, [0, 0, (j % 2 ? 1 : -1) * 0.008]);
        y += h;
      }
      for (const q of [0.16, 0.2, 0.24]) rod(k, '#f0e2c4', [[x0 + w * q, 0.06, z + 0.04], [x0 + w * q, 0.86, z + 0.04]], 0.017, 5);
      if (i % 2) k.add(GEO.sph(8, 5), '#ffb9a4', [x1 - w * 0.25, 0.46, z + 0.04], [0.07, 0.06, 0.03]);
    },
    // canes side by side, bound twice
    canes(k, s, x0, x1, z) {
      const n = max(4, round((x1 - x0) / 0.115)),
        w = (x1 - x0) / n;
      for (let j = 0; j < n; j++) {
        const x = x0 + (j + 0.5) * w,
          c = mixc(s.a, s.b, (j * 3) % 4 / 5);
        rod(k, c, [[x, 0.04, z], [x, 0.9, z]], w * 0.5, 6);
        rod(k, shade(c, -0.16), [[x, 0.3 + (j % 3) * 0.16, z], [x, 0.32 + (j % 3) * 0.16, z]], w * 0.56, 6);
      }
      for (const y of [0.2, 0.74]) slab(k, s.c, (x0 + x1) / 2, y, z + 0.035, x1 - x0, 0.05, 0.07);
    },
    // round and shiny, with bands of chrome
    diner(k, s, x0, x1, z) {
      const w = x1 - x0,
        x = (x0 + x1) / 2;
      slab(k, s.a, x, 0.46, z, w, 0.84, 0.08);
      for (const y of [0.22, 0.32, 0.42]) slab(k, s.b, x, y, z + 0.045, w, 0.045, 0.03, 0.012);
      slab(k, s.c, x, 0.66, z + 0.04, w, 0.2, 0.03, 0.01);
    },
    // chips of every colour in something smooth
    chips(k, s, x0, x1, z, i) {
      const w = x1 - x0;
      slab(k, s.a, (x0 + x1) / 2, 0.46, z, w - 0.015, 0.86, 0.07, 0.035);
      const C = [s.b, s.c, '#ffffff', '#7fb5b0'];
      for (let j = 0; j < 15; j++) {
        const a = (j * 0.7549 + i * 0.37) % 1,
          b = (j * 0.5698 + i * 0.21) % 1;
        k.add(GEO.cyl(1, 5), C[j % 4], [x0 + 0.07 + a * (w - 0.14), 0.11 + b * 0.7, z + 0.035], [0.02 + (j % 3) * 0.012, 0.006, 0.026], [PI / 2, j, 0], 'lit', 0);
      }
    },
    // round stones from the beach, laid in sand
    stones(k, s, x0, x1, z, i) {
      const w = x1 - x0;
      slab(k, s.c, (x0 + x1) / 2, 0.46, z - 0.035, w, 0.86, 0.06, 0.01);
      const n = max(3, round(w / 0.24));
      for (let r = 0; r < 4; r++)
        for (let j = 0; j < n; j++) {
          const q = ((r * 7 + j * 5 + i * 3) % 6) / 6;
          k.add(GEO.sph(8, 5), mixc(s.a, s.b, q), [x0 + ((j + 0.5 + (r % 2 ? 0.18 : -0.18)) * w) / n, 0.15 + r * 0.205, z - 0.01], [(w / n) * (0.44 + q * 0.06), 0.1, 0.055]);
        }
    },
    // shells like roof tiles, row over row
    scales(k, s, x0, x1, z) {
      const w = x1 - x0,
        n = max(3, round(w / 0.25));
      slab(k, s.a, (x0 + x1) / 2, 0.46, z - 0.035, w, 0.86, 0.06, 0.01);
      for (let r = 0; r < 5; r++)
        for (let j = 0; j < n + (r % 2); j++) {
          const x = x0 + ((j + (r % 2 ? 0 : 0.5)) * w) / n,
            q = min(1, (x - x0) / 0.12, (x1 - x) / 0.12);
          if (q < 0.1 && r % 2 && (x > x1 - 0.01 || x < x0 + 0.01)) continue;
          k.add(GEO.cyl(1, 12), (r + j) % 3 ? s.a : s.b, [x, 0.8 - r * 0.165, z - 0.02 + r * 0.009], [(w / n) * 0.5, 0.02, 0.13], [PI / 2, 0, 0], 'lit', 0.1);
        }
    },
    // slim columns with gold between them
    flutes(k, s, x0, x1, z) {
      const n = max(4, round((x1 - x0) / 0.16)),
        w = (x1 - x0) / n;
      slab(k, shade(s.a, -0.2), (x0 + x1) / 2, 0.46, z - 0.04, x1 - x0, 0.86, 0.05, 0.01);
      for (let j = 0; j < n; j++) rod(k, s.a, [[x0 + (j + 0.5) * w, 0.12, z], [x0 + (j + 0.5) * w, 0.82, z]], w * 0.44, 7);
      for (const y of [0.1, 0.84]) slab(k, s.b, (x0 + x1) / 2, y, z + 0.02, x1 - x0, 0.05, 0.08, 0.015);
    },
  };
  function star(k, x, y, z, r, c) {
    const P = Array.from({ length: 10 }, (_, i) => [sin((i * PI) / 5) * (i % 2 ? r * 0.45 : r), cos((i * PI) / 5) * (i % 2 ? r * 0.45 : r)]);
    k.shape(c, P, 0.012, [x, y, z], [0, 0, 0], 'glow', 0);
  }

  /* ---------- tops ---------- */
  // over x0..x1 and z0..z1, its upper side at y. What lies on it is flat: things stand there
  const TOP = {
    plain: (k, s, x0, x1, z0, z1, y) => slab(k, s.top, (x0 + x1) / 2, y - 0.06, (z0 + z1) / 2, x1 - x0, 0.14, z1 - z0, 0.06),
    // three planks that nearly match
    planks(k, s, x0, x1, z0, z1, y) {
      const d = (z1 - z0) / 3;
      for (const j of [0, 1, 2]) slab(k, shade(s.top, j * 0.07 - 0.04), (x0 + x1) / 2 + (j - 1) * 0.03, y - 0.035, z0 + (j + 0.5) * d, x1 - x0 - (j % 2) * 0.05, 0.08, d - 0.014, 0.02);
    },
    // small blocks of wood glued into one
    block(k, s, x0, x1, z0, z1, y) {
      const n = round((x1 - x0) / 0.42),
        w = (x1 - x0) / n;
      for (let i = 0; i < n; i++) slab(k, mixc(s.top, s.vein, ((i * 5) % 4) / 5), x0 + (i + 0.5) * w, y - 0.055, (z0 + z1) / 2, w - 0.004, 0.13, z1 - z0, 0.012);
    },
    marble(k, s, x0, x1, z0, z1, y) {
      TOP.plain(k, s, x0, x1, z0, z1, y);
      const w = x1 - x0,
        n = round(w / 0.55),
        d = z1 - z0;
      for (let i = 0; i < n; i++) {
        const x = x0 + ((i + 0.3) / n) * w,
          P = [0, 0.3, 0.55, 1].map((t, j) => [min(x1 - 0.06, x + t * 0.42 + sin(i * 2 + j * 1.7) * 0.05), y + 0.006, z0 + 0.06 + t * (d - 0.12)]);
        for (let j = 1; j < 4; j++) line(k, s.vein, P[j - 1], P[j], 0.016 - j * 0.003);
        if (i % 2) line(k, s.vein, P[1], [min(x1 - 0.06, P[1][0] + 0.2), y + 0.006, P[1][2] - 0.13], 0.008);
      }
    },
    chips(k, s, x0, x1, z0, z1, y) {
      TOP.plain(k, s, x0, x1, z0, z1, y);
      const C = [s.b, s.c, s.vein, '#8fc0b4'];
      for (let i = 0, n = round((x1 - x0) * 12); i < n; i++) k.add(GEO.cyl(1, 5), C[i % 4], [x0 + 0.06 + ((i * 0.7549) % 1) * (x1 - x0 - 0.12), y + 0.009, z0 + 0.06 + ((i * 0.5698) % 1) * (z1 - z0 - 0.12)], [0.018 + (i % 3) * 0.01, 0.005, 0.024], [0, i, 0], 'lit', 0);
    },
    // beaten metal: a rim, and rivets along it
    metal(k, s, x0, x1, z0, z1, y) {
      TOP.plain(k, s, x0, x1, z0, z1, y);
      for (let x = x0 + 0.12; x < x1; x += 0.24) dot(k, s.vein, [x, y - 0.05, z1 + 0.002], 0.022);
      for (let i = 0, n = round((x1 - x0) * 3); i < n; i++) k.add(GEO.cyl(1, 10), shade(s.top, 0.16), [x0 + 0.12 + ((i * 0.618) % 1) * (x1 - x0 - 0.24), y + 0.0085, z0 + 0.1 + ((i * 0.383) % 1) * (z1 - z0 - 0.2)], [0.06, 0.004, 0.05], [0, 0, 0], 'lit', 0);
    },
  };
  // a thin flat stroke on a top
  function line(k, c, a, b, r) {
    const L = Math.hypot(b[0] - a[0], b[2] - a[2]);
    k.add(GEO.cyl(1, 5), c, [(a[0] + b[0]) / 2, a[1] + 0.003, (a[2] + b[2]) / 2], [r, 0.004, L / 2], [0, Math.atan2(b[0] - a[0], b[2] - a[2]), 0], 'lit', 0);
  }

  /* ---------- one piece of furniture ---------- */
  // n fronts side by side. role 'bench' along the wall, 'pass' before it
  function piece(k, id, { from, to, z, d, top, n, role }) {
    const s = by(id),
      w = (to - from) / n,
      mid = (from + to) / 2,
      cove = s.kind === 'cove',
      kind = cove ? (role === 'bench' ? 'cream' : 'boards') : s.kind,
      zf = z + d - 0.05;
    // the body behind the fronts
    if (s.kind === 'crates') {
      for (let i = 0; i <= n; i++) slab(k, shade(s.b, -0.1), clampX(from + i * w, from, to), 0.44, z - 0.04, 0.05, 0.84, d * 2 - 0.2, 0.012);
      slab(k, shade(s.b, -0.3), mid, 0.42, z - d + 0.1, to - from - 0.06, 0.8, 0.04, 0.01);
    } else {
      slab(k, cove && role !== 'bench' ? '#2f6e78' : s.body || shade(s.a, -0.1), mid, 0.45, z - 0.02, to - from - 0.06, 0.88, d * 2 - 0.16, 0.05);
      slab(k, s.foot || shade(s.a, -0.4), mid, 0.045, zf - 0.03, to - from - 0.1, 0.09, 0.1);
    }
    for (let i = 0; i < n; i++) FRONT[kind](k, s, from + i * w, from + (i + 1) * w, zf, i);
    TOP[s.tk || 'plain'](k, s, from - 0.05, to + 0.05, z - d - (role === 'bench' ? 0.0 : 0.05), z + d + 0.05, top + 0.01);
    if (role !== 'bench' && s.kind !== 'crates') rod(k, BRASS, [[from + 0.1, 0.16, z + d + 0.1], [to - 0.1, 0.16, z + d + 0.1]], 0.03, 6);
  }
  const clampX = (x, a, b) => max(a + 0.03, min(b - 0.03, x));
  // for a picture of it in the shop
  function sample(id) {
    const k = new Kit();
    piece(k, id, { from: -0.95, to: 0.95, z: 0, d: 0.42, top: 1, n: 2, role: 'pass' });
    return k.mesh('folk');
  }

  /* ---------- the shelf over the bench ---------- */
  // a jar for every recipe you can cook, and a pan on the rail for whatever is made in one. dishes: how many you know, pans: how many of those
  const J = ['#e8566f', '#ffd24d', '#8fb3d9', '#ff9f6e', '#7fc4a0', '#c79ad0', CREAM];
  function shelf(k, dishes, pans, { cup, jar }) {
    const y = 1.98,
      n = min(9, dishes - 2),
      m = min(5, pans);
    if (n > 0) {
      slab(k, WOOD, 0, y, 0.2, 2.5, 0.08, 0.4, 0.03);
      for (const q of [-1, 1]) slab(k, '#7d5040', q * 1.0, y - 0.13, 0.14, 0.07, 0.2, 0.24, 0.02);
      for (let i = 0; i < n; i++) {
        const x = -1.08 + i * 0.27,
          c = J[(i * 3 + 2) % 7];
        i % 3 === 1 ? cup(k, x, y + 0.04, 0.2, c) : jar(k, x, y + 0.04, 0.18, c, 0.92 + ((i * 7) % 3) * 0.07);
      }
    }
    if (m > 0) {
      rod(k, BRASS, [[-1.15, 2.92, 0.22], [1.15, 2.92, 0.22]], 0.025, 5);
      for (let i = 0; i < m; i++) {
        const x = -0.9 + i * 0.45,
          c = ['#c9764e', '#5b8fb8', '#e8b04a', '#e0705a', '#7fae72'][i];
        rod(k, c, [[x, 2.9, 0.24], [x, 2.74, 0.24]], 0.02, 4);
        low(k, c, [x, 2.65 - (i % 2) * 0.03, 0.24], 0.14 + (i % 2) * 0.03, 0.08, 1, 14, [PI / 2, 0, 0]);
      }
    }
  }

  /* ---------- the board with the menu ---------- */
  const BW = 1.26,
    BH = 1.34,
    PX = 560,
    PY = 596;
  function board(k) {
    // a wooden frame, a ledge for the chalk, and a little lamp that lights it
    slab(k, WOOD, 0, 0, 0, BW, BH, 0.07, 0.04);
    slab(k, '#c48a5e', 0, BH / 2 + 0.03, 0.02, BW * 0.62, 0.12, 0.08, 0.05);
    slab(k, '#c48a5e', 0, -BH / 2 + 0.01, 0.07, BW - 0.06, 0.05, 0.16, 0.02);
    for (const [x, c, r] of [[-0.38, '#fffaf0', 0.2], [-0.26, '#ffd98a', -0.3], [-0.16, '#ff9fbd', 0.1]]) rod(k, c, [[x, -BH / 2 + 0.05, 0.09], [x + 0.08, -BH / 2 + 0.05, 0.09 + r * 0.06]], 0.014, 5);
    slab(k, '#e8d3a8', 0.36, -BH / 2 + 0.06, 0.09, 0.16, 0.06, 0.07, 0.015);
    slab(k, '#8fb3d9', 0.36, -BH / 2 + 0.095, 0.09, 0.16, 0.03, 0.07, 0.01);
  }
  let face = null; // { m, c, tex, is }
  function writing() {
    if (face) return face.m;
    const c = document.createElement('canvas');
    c.width = PX;
    c.height = PY;
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    face = { c: c.getContext('2d'), tex, is: '', m: new THREE.Mesh(new THREE.PlaneGeometry(BW - 0.12, BH - 0.12), patch(new THREE.MeshLambertMaterial({ map: tex }), { rim: 0, sign: 1 })) };
    return face.m;
  }
  // L: [{ id, name, price, stars, best }], best: the dish of the day. Written anew only when something on it has changed
  function menu(L) {
    if (!face) return;
    const is = JSON.stringify(L);
    if (face.is === is) return;
    face.is = is;
    paint(L);
    for (const d of L)
      Pics.when('food', d.id, face.c.canvas, (pic, late) => {
        d.pic = pic;
        if (late && face.is === is) paint(L);
      });
    paint(L);
  }
  function paint(L) {
    const g = face.c,
      font = (n) => (g.font = `${n}px 'Yusei Magic', 'Kiwi Maru', sans-serif`),
      M = 30;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = '#34525a';
    g.fillRect(0, 0, PX, PY);
    // yesterday's menu, not quite wiped away
    for (let i = 0; i < 26; i++) {
      g.fillStyle = `rgba(255,255,255,${0.012 + (i % 4) * 0.008})`;
      g.beginPath();
      g.ellipse((i * 0.618 % 1) * PX, (i * 0.383 % 1) * PY, 60 + (i % 5) * 28, 14 + (i % 3) * 9, -0.35, 0, 7);
      g.fill();
    }
    g.lineCap = g.lineJoin = 'round';
    // a chalk border with a curl in every corner
    g.strokeStyle = 'rgba(255,250,235,.75)';
    g.lineWidth = 3;
    g.beginPath();
    g.roundRect(14, 14, PX - 28, PY - 28, 22);
    g.stroke();
    for (const [x, y, a, b] of [[14, 14, 1, 1], [PX - 14, 14, -1, 1], [14, PY - 14, 1, -1], [PX - 14, PY - 14, -1, -1]]) {
      g.beginPath();
      g.moveTo(x + a * 10, y + b * 46);
      g.bezierCurveTo(x + a * 12, y + b * 18, x + a * 18, y + b * 12, x + a * 46, y + b * 10);
      g.stroke();
    }
    // Menu, between two sprigs
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = '#ffe08a';
    font(58);
    g.fillText('Menu', PX / 2, 60);
    for (const s of [-1, 1]) {
      g.strokeStyle = g.fillStyle = '#a9d6b0';
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(PX / 2 + s * 96, 62);
      g.quadraticCurveTo(PX / 2 + s * 140, 50, PX / 2 + s * 188, 64);
      g.stroke();
      for (const [q, u] of [[112, -12], [130, 12], [148, -14], [166, 10], [186, -6]]) {
        g.beginPath();
        g.ellipse(PX / 2 + s * q, 57 + u, 10, 5.5, s * (u < 0 ? -0.7 : 0.7), 0, 7);
        g.fill();
      }
    }
    const n = max(1, L.length),
      y0 = 104,
      row = min(150, (PY - y0 - 24) / n),
      off = y0 + (PY - y0 - 24 - row * n) / 2;
    L.forEach((d, i) => {
      const y = off + (i + 0.5) * row,
        P = min(124, row + 6);
      if (i) {
        // a dotted line of chalk between two dishes
        g.strokeStyle = 'rgba(255,250,235,.35)';
        g.lineWidth = 3;
        g.setLineDash([2, 11]);
        g.beginPath();
        g.moveTo(M + 14, y - row / 2);
        g.lineTo(PX - M - 14, y - row / 2);
        g.stroke();
        g.setLineDash([]);
      }
      if (d.pic) (g.imageSmoothingQuality = 'high'), g.drawImage(d.pic, M + 4, y - P / 2, P, P);
      const x = M + 142,
        W = PX - M - 100 - x;
      g.textAlign = 'left';
      g.fillStyle = '#fffaf0';
      const lines = wrap(g, d.name, W, font, d.best || d.stars ? 34 : 38);
      const h = lines.size * 1.02,
        under = d.stars || d.best ? 15 : 0;
      font(lines.size);
      lines.forEach((t, j) => g.fillText(t, x, y - under + (j - (lines.length - 1) / 2) * h));
      const yy = y - under + (lines.length * h) / 2 + 13;
      for (let q = 0; q < d.stars; q++) starAt(g, x + 11 + q * 25, yy, 11, '#ffd76a');
      if (d.best) {
        font(21);
        g.fillStyle = '#ffb3c4';
        g.fillText('Special', x + (d.stars ? d.stars * 25 + 8 : 0), yy + 1);
      }
      // the price on a coin
      const cx = PX - M - 46;
      g.fillStyle = '#ffcf5c';
      g.strokeStyle = '#fff0bd';
      g.lineWidth = 4;
      g.beginPath();
      g.arc(cx, y, 36, 0, 7);
      g.fill();
      g.stroke();
      g.textAlign = 'center';
      g.fillStyle = '#6b4322';
      font(d.price.length > 3 ? 25 : 35);
      g.fillText(d.price, cx, y + 2);
    });
    face.tex.needsUpdate = true;
  }
  // a name on one line or two, as large as fits
  function wrap(g, t, W, font, big) {
    for (let s = big; s > 19; s -= 2) {
      font(s);
      if (g.measureText(t).width <= W) return Object.assign([t], { size: s });
      if (s <= big - 6) {
        const w = t.split(' ');
        for (let i = Math.ceil(w.length / 2); i > 0 && i < w.length; i++) {
          const a = w.slice(0, i).join(' '),
            b = w.slice(i).join(' ');
          if (g.measureText(a).width <= W && g.measureText(b).width <= W) return Object.assign([a, b], { size: s });
        }
      }
    }
    return Object.assign([t], { size: 20 });
  }
  function starAt(g, x, y, r, c) {
    g.fillStyle = c;
    g.beginPath();
    for (let i = 0; i < 10; i++) g.lineTo(x + sin((i * PI) / 5) * (i % 2 ? r * 0.48 : r), y - cos((i * PI) / 5) * (i % 2 ? r * 0.48 : r));
    g.fill();
  }
  return { by, piece, sample, shelf, board, writing, menu, BW, BH, get face() { return face; } };
})();
