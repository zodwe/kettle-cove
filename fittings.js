// Windows, shelves, what stands on them, and doormats (FITTINGS and FIXED in data.js): the parts of a room that were once built in.
// They are pieces like any other (decor.js), so room.js, nest.js and decorate.js move them about.
// What stands on a shelf is { id, s: which shelf, i: which place on it }; x, z and r only repeat where that is.
const Fittings = (() => {
  const { rod } = Wear,
    { low } = Houses.parts,
    { dot, ball, books, pot, flower } = Decor.tools,
    { MAKE, LIVE, BY } = Decor,
    CREAM = '#fff3dc',
    WOOD = '#a9714f',
    DARK = '#7d5040',
    GOLD = '#f0bd4e',
    INK = '#3a2f42',
    FLAT = [Math.PI / 2, 0, 0],
    UP = [-Math.PI / 2, 0, 0],
    light = (c, f = 0.3) => mixc(c, '#ffffff', f),
    dark = (c, f = 0.25) => mixc(c, '#5a3040', f),
    ringOf = (n, f) => Array.from({ length: n }, (_, i) => f((i / n) * TAU, i));

  /* ---------- windows ---------- */
  // the round, the square and the fancy ones: top(x) and low(x) say how high the glass goes, x from -1 to 1
  const SHAPE = {
    round: (r) => ({ w: r * 2, top: (x) => Math.sqrt(Math.max(0, 1 - x * x)) * r, low: (x) => -Math.sqrt(Math.max(0, 1 - x * x)) * r }),
    box: (w, h) => ({ w, square: 1, top: (x) => h / 2 + 0.05 * (1 - x * x), low: () => -h / 2 }),
    heart: (r) => ({
      w: r * 2,
      top: (x) => r * (0.28 + 0.62 * Math.sqrt(Math.max(0, 1 - (Math.abs(x) * 2 - 1) ** 2))),
      low: (x) => r * (0.28 - 1.22 * (1 - Math.abs(x) ** 1.35)),
    }),
    cloud: (w) => ({
      w,
      top: (x) => w * Math.max(0, ...[[-0.6, 0.02, 0.4], [-0.08, 0.13, 0.5], [0.58, 0.03, 0.42]].map(([a, y, r]) => (Math.abs(x - a) < r ? y + (Math.sqrt(r * r - (x - a) ** 2) / 2) * 0.95 : -1)), -0.1),
      low: (x) => -w * 0.24 * Math.sqrt(Math.max(0, 1 - Math.max(0, (Math.abs(x) - 0.76) / 0.24) ** 2)) + 0.02,
    }),
  };
  const outline = (S, n = 26, grow = 0) => {
    const P = [],
      // closer together at both ends, where round shapes turn quickly
      X = Array.from({ length: n + 1 }, (_, i) => -Math.cos((i / n) * Math.PI)),
      at = (x, y) => {
        const l = Math.hypot(x, y) || 1;
        return [x + (x / l) * grow, y + (y / l) * grow, 0.1];
      };
    for (const x of X) P.push(at((x * S.w) / 2, S.top(x)));
    for (const x of X.reverse()) P.push(at((x * S.w) / 2, S.low(x)));
    // no two in the same place, and round again to where it began
    const Q = P.filter((p, i) => !i || Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) > 0.012);
    return [...Q, Q[0]];
  };
  const glass = (S) => {
    const N = 22,
      g = new THREE.PlaneGeometry(1, 1, N, 18),
      P = g.attributes.position,
      UV = g.attributes.uv;
    let lo = 9,
      hi = -9;
    for (let i = 0; i < P.count; i++) {
      const x = Math.sin(P.getX(i) * Math.PI),
        v = P.getY(i) + 0.5,
        y = lerp(S.low(x), S.top(x), v);
      P.setXY(i, (x * S.w) / 2, y);
      lo = Math.min(lo, y);
      hi = Math.max(hi, y);
    }
    for (let i = 0; i < P.count; i++) UV.setXY(i, P.getX(i) / S.w + 0.5, (P.getY(i) - lo) / (hi - lo));
    g.lo = lo;
    g.high = hi - lo;
    return g;
  };
  // a round, square or fancy frame with its bars
  const sash = (k, S, c, bars = true) => {
    const P = outline(S, 24, 0.045);
    rod(k, c, P, 0.075, 7);
    // both sides, where the line turns back or ends
    for (const e of [-1, 1]) k.add(GEO.sph(8, 6), c, P.reduce((a, b) => (b[0] * e > a[0] * e ? b : a)), 0.077);
    rod(k, dark(c, 0.16), outline(S, 24, -0.012), 0.026, 5);
    if (!bars) return;
    k.lo(c, [0, (S.top(0) + S.low(0)) / 2, 0.1], 0.04, S.top(0) - S.low(0), 0.04, 0.014);
    k.lo(c, [0, 0, 0.1], S.w * 0.97, 0.04, 0.04, 0.014);
  };
  const box = (k, w, y, c, s) => {
    const G = [['#8a9a4a', '#b0ac58'], ['#4a7a5a', '#6b9670'], ['#6fb85c', '#a2d676'], ['#58a04f', '#86c062']][s],
      F = [['#ffb52e', '#e0705a', '#ffe08a'], ['#e23d4b', '#ffffff', '#e23d4b'], ['#ff9fbd', '#ffffff', '#ffd24d'], ['#ffd24d', '#ff8b5a', '#ffffff']][s],
      n = Math.round(w / 0.14);
    k.lo(c, [0, y, 0.2], w, 0.16, 0.2, 0.04);
    k.lo(light(c, 0.35), [0, y + 0.075, 0.2], w + 0.05, 0.035, 0.24, 0.014);
    for (let i = 0; i < n; i++) {
      const x = -w / 2 + 0.08 + (i * (w - 0.16)) / (n - 1);
      k.add(GEO.sph(7, 5), G[i % 2], [x, y + 0.11 + (i % 3) * 0.018, 0.21], [0.095, 0.08, 0.095]);
      k.add(GEO.sph(6, 4), F[i % 3], [x + 0.02, y + 0.19 + (i % 2) * 0.03, 0.25], [0.052, 0.042, 0.052]);
    }
  };
  const arch = (w, h, o) => ({ w, h, draw: (k, s, x) => (Outlook.frame(k, x.glass, x.high, { season: s, ...o }), o.more?.(k, x.glass, x.high, s)) });
  const WINDOWS = {
    cwin: arch(1.05, 0.72, { curtain: '#fff1d6', trim: '#f2b8a0' }),
    hwin: arch(1.05, 0.8, { curtain: '#fdf0dc', trim: '#9fc6c2' }),
    wrose: arch(1.05, 0.8, { curtain: '#ffc9d3', trim: '#e88aa8' }),
    wblue: arch(1.05, 0.8, { curtain: '#bcdcec', trim: '#4f8fb5' }),
    wsun: arch(1.05, 0.8, { curtain: '#ffe39a', trim: '#f0a24e' }),
    wleaf: arch(1.05, 0.8, {
      curtain: '#dfe8c4', trim: '#7fa860',
      more(k, w, h) {
        // ivy climbs up one side and over the top
        const R = w / 2 + 0.1,
          P = [[-R, -h / 2, 0.19], [-R - 0.03, -h * 0.1, 0.2], [-R + 0.02, h * 0.3, 0.19]];
        for (let i = 1; i < 9; i++) P.push([-Math.cos((i / 11) * Math.PI) * R, h / 2 + Math.sin((i / 11) * Math.PI) * R, 0.19]);
        rod(k, '#5f7a3c', P, 0.014, 4);
        P.forEach(([x, y, z], i) => [0, 1, 2].forEach((j) => k.add(GEO.sph(6, 4), ['#6b9a4a', '#8fbf62', '#5a8a44'][(i + j) % 3], [x + Math.cos(j * 2.1 + i) * 0.055, y + Math.sin(j * 2.1 + i) * 0.055, z + 0.03 + j * 0.012], [0.055, 0.042, 0.018], [0, 0, i + j])));
      },
    }),
    wstar: arch(1.05, 0.8, {
      curtain: '#4d5c94', trim: '#ffd98a', flowers: false,
      more(k, w, h) {
        // a string of small lamps
        const R = w / 2 + 0.2;
        for (let i = 0; i < 9; i++) {
          const a = Math.PI * (0.06 + (i / 8) * 0.88),
            p = [Math.cos(a) * R, h / 2 + Math.sin(a) * R * 0.86 - 0.04, 0.29];
          k.add(GEO.sph(8, 6), ['#ffe08a', '#ffc27a', '#fff0b8'][i % 3], p, 0.042, [0, 0, 0], 'glow', 0);
          low(k, '#8c6a4a', [p[0], p[1] + 0.045, p[2]], 0.02, 0.03, 1, 6);
        }
        for (const [x, y, s] of [[-0.2, 0.02, 0.05], [0.06, 0.05, 0.065], [0.25, 0.01, 0.04]]) k.shape('#ffd76a', ringOf(10, (a, i) => [Math.sin(a) * s * (i % 2 ? 0.46 : 1), Math.cos(a) * s * (i % 2 ? 0.46 : 1)]), 0.02, [x, -h / 2 + y, 0.3], [0, 0, x], 'glow', 0.008);
      },
    }),
    wround: { shape: SHAPE.round(0.46), draw(k) {
      sash(k, this.shape, '#e0a94e');
      for (const [x, y] of ringOf(8, (a) => [Math.cos(a + 0.39) * 0.505, Math.sin(a + 0.39) * 0.505])) dot(k, '#fff0c0', [x, y, 0.185], [0.028, 0.028, 0.016]);
      rod(k, '#a87a35', [[0.55, 0.12, 0.1], [0.62, 0.1, 0.12], [0.62, -0.1, 0.12], [0.55, -0.12, 0.1]], 0.026, 5); // the hinge
    } },
    wcot: { shape: SHAPE.box(0.92, 0.94), draw(k, s) {
      sash(k, this.shape, CREAM);
      k.lo(WOOD, [0, -0.57, 0.15], 1.2, 0.08, 0.3, 0.03);
      box(k, 0.9, -0.43, '#e29a72', s);
      // shutters with a heart cut into each
      for (const e of [-1, 1]) {
        k.lo('#5b93ae', [e * 0.74, 0.0, 0.07], 0.36, 1.06, 0.06, 0.03);
        for (let i = 0; i < 4; i++) k.lo('#76adc6', [e * 0.74, -0.38 + i * 0.17, 0.105], 0.27, 0.12, 0.02, 0.01);
        k.shape(CREAM, ringOf(16, (a) => [0.0042 * 16 * Math.sin(a) ** 3, 0.0042 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))]), 0.012, [e * 0.74, 0.37, 0.11], [0, 0, 0], 'lit', 0.004);
      }
      k.lo(WOOD, [0, 0.63, 0.13], 1.16, 0.07, 0.16, 0.025);
    } },
    wwide: { shape: SHAPE.box(1.7, 0.92), draw(k) {
      sash(k, this.shape, '#fff3dc', false);
      for (const x of [-0.3, 0.3]) k.lo(CREAM, [x, 0.01, 0.1], 0.05, 0.94, 0.05, 0.015);
      k.lo(CREAM, [0, 0.2, 0.1], 1.68, 0.035, 0.035, 0.012);
      k.lo(WOOD, [0, -0.57, 0.17], 2.0, 0.09, 0.36, 0.035);
      // a blind, half rolled up, and what lies on the sill
      rod(k, light('#7fb5b0', 0.1), [[-0.86, 0.5, 0.19], [0.86, 0.5, 0.19]], 0.07, 9);
      for (let i = 0; i < 9; i++) k.lo(i % 2 ? '#f7ead0' : '#8fc4be', [-0.76 + i * 0.19, 0.39, 0.17], 0.19, 0.17, 0.02, 0.006);
      for (let i = 0; i < 9; i++) k.add(GEO.sph(7, 5), i % 2 ? '#f7ead0' : '#8fc4be', [-0.76 + i * 0.19, 0.3, 0.17], [0.09, 0.045, 0.016]);
      ball(k, '#f3a48c', [-0.62, -0.47, 0.22], [0.1, 0.065, 0.08]);
      dot(k, '#fff3dc', [-0.42, -0.49, 0.25], [0.05, 0.04, 0.05]);
      k.push(0.6, -0.53, 0.2, 0.2, 0.62);
      pot(k, '#e8a07a', 0.13, 0.16);
      for (let i = 0; i < 5; i++) k.add(GEO.sph(7, 5), i % 2 ? '#6b9a4a' : '#8fbf62', [Math.cos(i * 1.26) * 0.09, 0.27 + (i % 2) * 0.05, Math.sin(i * 1.26) * 0.07], [0.1, 0.09, 0.09]);
      k.pop();
    } },
    wheart: { shape: SHAPE.heart(0.56), draw(k) {
      sash(k, this.shape, '#f59bb0', false);
      k.lo('#ffd9e0', [0, -0.02, 0.1], 0.036, 0.9, 0.036, 0.012);
      k.lo('#ffd9e0', [0, 0.14, 0.1], 1.06, 0.036, 0.036, 0.012);
      for (const e of [-1, 1]) k.shape('#fff3dc', [[0, 0], [e * 0.15, 0.085], [e * 0.16, -0.075]], 0.03, [0, 0.4, 0.17], [0, 0, 0], 'lit', 0.016);
      dot(k, '#ffd24d', [0, 0.4, 0.2], 0.042);
    } },
    wcloud: { shape: SHAPE.cloud(1.3), draw(k) {
      sash(k, this.shape, '#ffffff', false);
      k.lo('#eef4fb', [-0.2, 0.05, 0.1], 0.036, 0.72, 0.036, 0.012);
      k.lo('#eef4fb', [0.26, 0.02, 0.1], 0.036, 0.62, 0.036, 0.012);
      // three drops hang below it on threads
      for (const [x, y, c] of [[-0.36, -0.5, '#8fc4e0'], [0, -0.6, '#ffd98a'], [0.36, -0.52, '#f3a7b8']]) {
        rod(k, '#d9c4a8', [[x, -0.36, 0.1], [x, y + 0.06, 0.1]], 0.006, 3);
        ball(k, c, [x, y, 0.1], [0.042, 0.05, 0.03]);
        dot(k, c, [x, y + 0.045, 0.1], [0.02, 0.035, 0.016]);
      }
    } },
  };
  const DAY = { a: { value: col('#7fc4e8') }, m: { value: col('#bfe6f2') }, b: { value: col('#fff0d2') } };
  const kindOf = (id) => BY[id]?.window && (WINDOWS[id] || WINDOWS[id.replace(/\d+$/, '')]);
  for (const x of FIXED) BY[x.id] = x;
  for (const x of [...DECOR, ...FIXED].filter((x) => x.window)) {
    const w = kindOf(x.id);
    x.glass ||= w.w;
    x.high ||= w.h;
    MAKE[x.id] = (k, s = 0) => w.draw(k, s, x);
    LIVE[x.id] = [{
      object() {
        const looks = [],
          g = Outlook.pane(x.glass, x.high, looks, LOOK.season || 0, w.shape && glass(w.shape));
        g.name = 'pane';
        g.looks = looks; // room.js and nest.js give it the light of the hour
        Outlook.light(DAY, 0, looks);
        return g;
      },
      tick: (o) => o.position.set(0, 0, 0.06),
    }];
  }
  // every pane of glass in this room, for the light
  const panes = (g) => {
    const L = [];
    g?.traverse((o) => o.looks && L.push(...o.looks));
    return L;
  };
  // The first four windows of the cafe are as wide as its room allows; where they are until you move them.
  const FIRST = [
    [[-2.12, 0.64], [1.9, 0.62]],
    [[-2.45, 0.95], [2.3, 1.05]],
    [[-3.355, 1.25], [3.255, 1.25]],
    [[-3.855, 1.25], [3.755, 1.25]],
  ];
  const windows = (size) => [
    ...FIRST[size].map(([x], i) => ({ id: 'cwin' + (i + 1), x, z: 0, r: 0 })),
    ...[1, 3].map((r, i) => ({ id: 'cwin' + (i + 3), x: 0, z: Room.SIZES[size][1] * 0.2, r })),
  ];
  const step = (size) => ({ id: 'cmat', x: 0, z: Room.SIZES[size][1] + Room.STEP, r: 0 }); // before the door
  function fit(size) {
    FIRST[size].forEach(([, w], i) => {
      const x = BY['cwin' + (i + 1)];
      x.glass = w;
      x.high = w > 1 ? 0.95 : 0.9;
      x.w = w + 0.66;
      x.low = x.high / 2 + 0.1;
      x.top = x.high / 2 + w / 2 + 0.18;
    });
  }
  // a bigger cafe: windows nobody has moved go along with the walls
  const moved = (L, from, to) => {
    const was = [...windows(from), step(from)],
      now = [...windows(to), step(to)];
    // any other doormat before the door goes along as well
    L = L.map((p) => (BY[p.id]?.mat && Math.abs(p.z - was.at(-1).z) < 0.02 ? { ...p, z: now.at(-1).z } : p));
    return L.map((p) => {
      const i = was.findIndex((q) => q.id === p.id && q.r === (p.r || 0) && Math.abs(q.x - p.x) < 0.02 && Math.abs(q.z - p.z) < 0.02);
      return i < 0 ? p : now[i];
    });
  };

  /* ---------- shelves ---------- */
  const STEP = 0.42,
    row = (n, y, z = 0.2, step = STEP) => Array.from({ length: n }, (_, i) => [(i - (n - 1) / 2) * step, y, z]);
  const bracket = (k, c, x, y) => {
    k.lo(c, [x, y - 0.17, 0.05], 0.08, 0.3, 0.06, 0.022);
    rod(k, c, [[x, y - 0.27, 0.06], [x, y - 0.2, 0.2], [x, y - 0.06, 0.29]], 0.027, 5);
  };
  const BOARDS = {
    // one board on two brackets
    sb: { slots: row(3, 0), draw(k, c) {
      k.lo(c, [0, -0.045, 0.2], 1.36, 0.08, 0.36, 0.03);
      for (const s of [-1, 1]) bracket(k, dark(c), s * 0.44, -0.07), dot(k, light(c), [s * 0.44, -0.12, 0.09], 0.026);
    } },
    // a long one with a scalloped edge
    sl: { slots: row(5, 0), draw(k, c) {
      k.lo(c, [0, -0.045, 0.2], 2.2, 0.08, 0.36, 0.03);
      for (let i = 0; i < 13; i++) k.add(GEO.sph(8, 5), i % 2 ? light(c, 0.55) : light(c, 0.2), [-1.02 + i * 0.17, -0.085, 0.365], [0.085, 0.07, 0.016]);
      for (const s of [-1, 0, 1]) bracket(k, dark(c), s * 0.84, -0.07);
    } },
    // a little house: two floors and a roof
    sh: { slots: [...row(3, 0.02, 0.2, 0.4), ...row(3, -0.56, 0.2, 0.4)], draw(k, c) {
      k.lo(light(c, 0.55), [0, -0.05, 0.03], 1.26, 1.12, 0.05, 0.02);
      for (const y of [-0.02, -0.6]) k.lo(c, [0, y, 0.2], 1.32, 0.07, 0.36, 0.024);
      for (const s of [-1, 1]) {
        k.lo(c, [s * 0.66, -0.07, 0.2], 0.07, 1.14, 0.36, 0.024);
        k.push(s * 0.38, 0.69, 0.21, 0, 1, 0, -s * 0.52);
        k.lo(dark(c, 0.3), [0, 0, 0], 0.94, 0.08, 0.42, 0.03);
        k.pop();
      }
      k.shape(light(c, 0.55), [[-0.62, 0], [0.62, 0], [0, 0.38]], 0.04, [0, 0.5, 0.03], [0, 0, 0], 'lit', 0);
      k.add(GEO.cyl(1, 16), dark(c, 0.3), [0, 0.68, 0.07], [0.085, 0.03, 0.085], FLAT, 'lit', 0);
      k.add(GEO.cyl(1, 16), '#ffe9a8', [0, 0.68, 0.08], [0.06, 0.03, 0.06], FLAT, 'lit', 0);
    } },
  };
  for (const x of DECOR.filter((x) => x.board)) MAKE[x.id] = (k) => BOARDS[x.board].draw(k, x.tint);
  // Free spaces on the actual models, clear of the clock, flowers and typewriter.
  // Like a shelf, each surface carries its ornament as the furniture turns.
  const surfaces = {
    hfire: [[-0.39, 1.49, 0.075]],
    htable: [[0, 0.702, 0.272]],
    hdesk: [[-0.488, 0.795, 0.04]],
  };
  const rail = {id:'kitchenRail',r:0};
  const isShelf = (id) => !!surfaces[id] || !!BY[id]?.board || BY[id]?.kind === 'gems',
    // Each dining table has one place clear of the plates and the flowers.
    tableTop = (p) => p?.s?.[0] === '@',
    key = (p) => p===rail ? rail.id : !p.id ? '@' + p.table : BY[p.id].kind === 'gems' ? 'gems' : p.id,
    find = (s, L) => s===rail.id ? rail : s?.[0] === '@' ? L.filter((p) => !p.id)[+s.slice(1)] : L.find((p) => p.id && isShelf(p.id) && key(p) === s),
    on = (p) => !!p.id && BY[p.id]?.on === 'shelf',
    slots = (p) => p===rail ? [[.88,2.02,.21]] : !p.id ? [[0, 0.824, p.n > 1 ? 0.1 : 0.5]] : surfaces[p.id] || (BY[p.id].board ? BOARDS[BY[p.id].board].slots : Nest.slots());
  // is that place there, and free?
  const free = (q, L) => {
    const p = q.s && find(q.s, L);
    return !!p && !!slots(p)[q.i] && !L.some((o) => o !== q && on(o) && o.s === q.s && o.i === q.i);
  };
  const o3 = new THREE.Object3D(),
    v = new THREE.Vector3();
  // where a place is in the room R: [x, y, z, turned by]
  function spotOf(q, L, R) {
    const p = find(q.s, L),
      at = p && slots(p)[q.i];
    if (!at) return null;
    if(p===rail) return R.home ? null : [at[0],at[1],at[2]-Room.BACK,0];
    if (!p.id && !p.g) {
      const [x, z] = Room.offset(p.x, p.z, at[0], at[2], p.r);
      return [x, at[1], z, (p.r || 0) * Math.PI / 2];
    }
    const g = p.g || o3;
    if (!p.g) {
      // A shelf may tilt away from the wall rail. Keep that rotation and
      // any flattened window scale out of the next host's saved coordinates.
      g.rotation.set(0, 0, 0, 'XYZ');
      g.scale.set(1, 1, 1);
      R.place(g, p);
    }
    g.updateMatrix();
    v.set(...at).applyMatrix4(g.matrix);
    return [v.x, v.y, v.z, g.rotation.y];
  }
  function put(g, q, L, R) {
    const at = q.hover || spotOf(q, L, R);
    // The duck model looks along +X. Face it out of the mantel, away from the wall.
    if (at) g.position.set(at[0], at[1], at[2]), (g.rotation.y = at[3] - ((R.home||q.s===rail.id) && q.id === 'oduck' ? 1.04 : 0));
  }
  // every free place: { s, i, at }
  const places = (L, R, me) => L.filter((p) => p.id ? isShelf(p.id) : !R.home && p.table !== undefined).concat(R.home?[]:[rail]).flatMap((p) => slots(p).map((_, i) => ({ id: me.id, s: key(p), i })).filter((q) => free(q, L.filter((o) => o !== me))).map((q) => ({ ...q, at: spotOf(q, L, R) })));
  // the free place closest to where it was: on the same shelf, if there is one left
  function nearest(q, L) {
    const S = L.filter((p) => p.id && isShelf(p.id)),
      C = S.flatMap((p) => slots(p).map((_, i) => ({ ...q, s: key(p), i })).filter((c) => free(c, L)).map((c) => [(c.s === q.s ? 0 : 99) + Math.abs(c.i - (q.i ?? 0)), c]));
    return C.sort((a, b) => a[0] - b[0])[0]?.[1] || null;
  }
  // x, z and r of what stands on shelves, after a shelf was moved
  function sync(L, R, tables = []) {
    for (const q of L)
      if (on(q) && !q.hover) {
        const p = find(q.s, tableTop(q) ? tables : L);
        if (!p) continue;
        const at = spotOf(tableTop(q) ? { ...q, s: '@0' } : q, [{ id: p.id, x: p.x, z: p.z, r: p.r, n: p.n }], R);
        if (at) (q.x = +at[0].toFixed(2)), (q.z = +at[2].toFixed(2)), (q.r = p.r || 0);
      }
    return L;
  }
  const spot = ({ x, z, r, s, i }) => (s ? { x, z, r, s, i } : { x, z, r: r || 0 });

  /* ---------- what stands on a shelf ---------- */
  Object.assign(MAKE, {
    ocandle(k) {
      low(k, '#8fb8c9', [0, 0.02, 0], 0.11, 0.04, 1.2, 14);
      k.add(GEO.tor(0.18, TAU, 14), '#8fb8c9', [0.12, 0.04, 0], 0.035);
      low(k, '#fff3dc', [0, 0.13, 0], 0.045, 0.2, 0.95, 12);
      for (const [x, y, z] of [[0.04, 0.19, 0.01], [-0.02, 0.16, 0.04]]) dot(k, '#ffffff', [x, y, z], [0.014, 0.035, 0.014]);
      k.add(GEO.sph(8, 6), '#ffc65a', [0, 0.275, 0], [0.022, 0.045, 0.022], [0, 0, 0], 'glow', 0);
    },
    ocactus(k) {
      pot(k, '#e88f74', 0.1, 0.12);
      ball(k, '#7fae72', [0, 0.23, 0], [0.085, 0.12, 0.085]);
      for (let i = 0; i < 8; i++) for (const y of [0.17, 0.23, 0.29]) dot(k, '#f5f3d8', [Math.cos(i * 0.785) * 0.084 * (y === 0.23 ? 1 : 0.86), y, Math.sin(i * 0.785) * 0.084 * (y === 0.23 ? 1 : 0.86)], 0.008);
      for (const s of [-1, 1]) ball(k, '#8fbf82', [s * 0.095, 0.22 + s * 0.03, 0], [0.035, 0.05, 0.035]);
      k.push(0.01, 0.35, 0.03, 0, 1, -0.5);
      flower(k, '#ff9fbd', 0, 0, 0, 0.032);
      k.pop();
    },
    oduck(k) {
      ball(k, '#ffd24d', [0, 0.09, 0], [0.13, 0.09, 0.105]);
      ball(k, '#ffd24d', [0.05, 0.21, 0.01], 0.075);
      k.add(GEO.cone(7), '#ffd24d', [-0.13, 0.13, 0], [0.04, 0.09, 0.04], [0, 0, 0.9]);
      ball(k, '#ff8f4a', [0.13, 0.2, 0.02], [0.04, 0.018, 0.035]);
      for (const z of [-0.045, 0.07]) dot(k, INK, [0.105, 0.232, z], 0.011);
      for (const z of [-1, 1]) ball(k, '#f5bf36', [-0.02, 0.11, z * 0.095], [0.065, 0.045, 0.025]);
    },
    obooks(k) {
      books(k, -0.17, 0.09, 0, 0, 5, 0.23);
      k.lo('#e88aa8', [0.13, 0.105, 0], 0.045, 0.21, 0.16, 0.01, [0, 0, 0.26]);
      ball(k, '#9b8aa8', [-0.05, 0.255, 0.02], [0.05, 0.028, 0.034]); // a mouse sleeps on top
      for (const s of [-1, 1]) dot(k, '#c9b8d4', [-0.01, 0.28, 0.02 + s * 0.022], 0.014);
      rod(k, '#c98a9a', [[-0.095, 0.25, 0.02], [-0.13, 0.245, 0.05], [-0.13, 0.2, 0.075]], 0.005, 4);
    },
    ojar(k) {
      low(k, '#cfe8e4', [0, 0.115, 0], 0.11, 0.22, 1, 16);
      low(k, '#f3dcae', [0, 0.05, 0], 0.113, 0.09, 1, 16);
      for (let i = 0; i < 9; i++) ball(k, ['#ff9f8c', '#fff3dc', '#f3c0a0', '#a8d0dc'][i % 4], [Math.cos(i * 0.7) * 0.1, 0.09 + (i % 3) * 0.045, Math.sin(i * 0.7) * 0.1], [0.026, 0.022, 0.022]);
      low(k, '#c98d62', [0, 0.245, 0], 0.075, 0.05, 1.15, 12);
      k.add(GEO.tor(0.1, TAU, 18), '#e0705a', [0, 0.2, 0], 0.098, FLAT);
    },
    ovase(k) {
      k.lathe('#7fb5c9', [[0, 0], [0.055, 0], [0.09, 0.07], [0.07, 0.14], [0.035, 0.18], [0.045, 0.21]], [0, 0, 0]);
      for (let i = 0; i < 5; i++) dot(k, '#ffffff', [Math.cos(i * 1.257) * 0.083, 0.08, Math.sin(i * 1.257) * 0.083], 0.012);
      for (const [x, z, y, c] of [[-0.09, 0.01, 0.35, '#f3a7c0'], [0.02, 0.03, 0.4, '#c7a3dc'], [0.1, 0, 0.33, '#ffd1dc']]) {
        rod(k, '#6b9a4a', [[0, 0.18, 0], [x * 0.5, 0.27, z], [x, y, z]], 0.008, 4);
        for (let j = 0; j < 3; j++) dot(k, j ? light(c, 0.3 * j) : c, [x + (j - 1) * 0.022, y - j * 0.028, z + 0.018], [0.032, 0.03, 0.024]);
        dot(k, '#7fae5c', [x * 0.6, 0.27, z + 0.01], [0.03, 0.012, 0.018]);
      }
    },
    ocup(k) {
      low(k, '#fff3dc', [0, 0.012, 0], 0.12, 0.02, 1.15, 18);
      for (let i = 0; i < 3; i++) {
        const c = ['#f3a48c', '#9fcfc8', '#ffe08a'][i];
        k.push(0, 0.03 + i * 0.09, 0, i * 1.9);
        low(k, c, [0, 0.045, 0], 0.075, 0.09, 1.25, 16);
        k.add(GEO.tor(0.24, TAU, 12), c, [0.105, 0.05, 0], [0.034, 0.034, 0.034]);
        k.pop();
      }
      ball(k, '#c9764e', [0, 0.305, 0], [0.078, 0.012, 0.078]);
    },
    ocat(k) {
      // a china cat that waves
      ball(k, '#ffffff', [0, 0.1, 0], [0.095, 0.1, 0.085]);
      ball(k, '#ffffff', [0, 0.235, 0.01], [0.09, 0.078, 0.078]);
      for (const s of [-1, 1]) {
        k.add(GEO.cone(4), '#ffffff', [s * 0.055, 0.31, 0.01], [0.034, 0.055, 0.02]);
        k.add(GEO.cone(4), '#ffb3b8', [s * 0.055, 0.306, 0.022], [0.02, 0.036, 0.012]);
        rod(k, INK, [[s * 0.05, 0.24, 0.082], [s * 0.034, 0.25, 0.088], [s * 0.018, 0.24, 0.09]], 0.004, 4);
        ball(k, '#ffffff', [s * 0.045, 0.02, 0.07], [0.035, 0.024, 0.04]);
        dot(k, '#ffc4c4', [s * 0.058, 0.215, 0.075], [0.016, 0.01, 0.006]);
      }
      dot(k, '#e88f8f', [0, 0.224, 0.09], [0.01, 0.007, 0.006]);
      k.add(GEO.tor(0.16, TAU, 18), '#e0504a', [0, 0.17, 0.005], 0.066, FLAT);
      dot(k, GOLD, [0, 0.155, 0.078], 0.018);
      ball(k, '#f0a860', [0.03, 0.3, -0.02], [0.04, 0.016, 0.04]);
    },
    oboat(k) {
      k.push(0, 0.03, 0);
      for (const s of [-1, 1]) k.lo('#a9714f', [s * 0.08, 0.0, 0], 0.03, 0.06, 0.13, 0.01);
      k.shape('#e0604f', [[-0.17, 0.12], [-0.12, 0.03], [0.1, 0.03], [0.18, 0.12]], 0.075, [0, 0, 0], [0, 0, 0], 'lit', 0.018);
      k.lo('#fff3dc', [0, 0.125, 0], 0.32, 0.02, 0.1, 0.008);
      rod(k, DARK, [[0, 0.12, 0], [0, 0.42, 0]], 0.009, 5);
      k.shape('#fff8e8', [[0.015, 0.15], [0.15, 0.16], [0.015, 0.4]], 0.01, [0, 0, 0], [0, 0, 0], 'lit', 0);
      k.shape('#8fc4d9', [[-0.015, 0.16], [-0.12, 0.17], [-0.015, 0.36]], 0.01, [0, 0, 0], [0, 0, 0], 'lit', 0);
      k.shape('#ffd24d', [[0, 0.43], [0, 0.39], [-0.06, 0.41]], 0.006, [0, 0, 0], [0, 0, 0], 'lit', 0);
      k.pop();
    },
    oclock(k) {
      k.add(GEO.cyl(1, 24), '#7fbfb5', [0, 0.17, 0], [0.13, 0.1, 0.13], FLAT);
      k.add(GEO.cyl(1, 24), '#fff8e8', [0, 0.17, 0.048], [0.105, 0.02, 0.105], FLAT, 'lit', 0);
      for (let i = 0; i < 12; i++) dot(k, '#c98d62', [Math.sin(i * 0.5236) * 0.085, 0.17 + Math.cos(i * 0.5236) * 0.085, 0.06], i % 3 ? 0.005 : 0.009);
      for (const s of [-1, 1]) {
        ball(k, GOLD, [s * 0.075, 0.31, 0], [0.05, 0.034, 0.04], undefined, [0, 0, -s * 0.5]);
        rod(k, '#5f9d94', [[s * 0.06, 0.07, 0], [s * 0.1, 0.012, 0.02]], 0.014, 5);
      }
      rod(k, GOLD, [[-0.035, 0.33, 0], [0, 0.365, 0], [0.035, 0.33, 0]], 0.009, 5);
    },
    obear(k) {
      const c = '#c98f5f';
      ball(k, c, [0, 0.1, 0], [0.09, 0.1, 0.08]);
      ball(k, '#f0d5ae', [0, 0.1, 0.045], [0.06, 0.066, 0.045]);
      ball(k, c, [0, 0.245, 0.01], [0.085, 0.076, 0.072]);
      ball(k, '#f0d5ae', [0, 0.225, 0.07], [0.036, 0.027, 0.025]);
      dot(k, INK, [0, 0.236, 0.094], [0.012, 0.009, 0.007]);
      for (const s of [-1, 1]) {
        ball(k, c, [s * 0.066, 0.315, 0], 0.03);
        dot(k, '#f0b8a0', [s * 0.066, 0.315, 0.02], 0.017);
        dot(k, INK, [s * 0.034, 0.262, 0.075], 0.009);
        ball(k, c, [s * 0.065, 0.028, 0.07], [0.034, 0.032, 0.05]);
        dot(k, '#f0d5ae', [s * 0.065, 0.032, 0.117], [0.02, 0.02, 0.006]);
        ball(k, c, [s * 0.09, 0.13, 0.035], [0.028, 0.055, 0.03], undefined, [-0.5, 0, s * 0.5]);
        k.shape('#e0705a', [[0, 0], [s * 0.045, 0.026], [s * 0.045, -0.026]], 0.012, [0, 0.18, 0.074], [0, 0, 0], 'lit', 0.006);
      }
      dot(k, '#c9503f', [0, 0.18, 0.082], 0.013);
    },
    ogull(k) {
      low(k, '#c98d62', [0, 0.02, 0], 0.075, 0.04, 1, 14);
      rod(k, '#8c6a4a', [[0, 0.03, 0], [0, 0.15, 0]], 0.009, 5);
      ball(k, '#ffffff', [0, 0.21, 0], [0.12, 0.066, 0.06], undefined, [0, 0, 0.16]);
      ball(k, '#ffffff', [0.1, 0.285, 0], 0.048);
      for (const s of [-1, 1]) ball(k, '#9fb4c2', [-0.03, 0.225, s * 0.05], [0.1, 0.035, 0.02], undefined, [0, 0, 0.16]), dot(k, INK, [0.125, 0.298, s * 0.036], 0.008);
      k.add(GEO.cone(6), '#f0a24e', [0.165, 0.278, 0], [0.016, 0.055, 0.014], [0, 0, -1.66]);
      ball(k, '#5a6a7a', [-0.13, 0.19, 0], [0.045, 0.014, 0.024], undefined, [0, 0, 0.1]);
    },
    olight(k) {
      ball(k, '#8a9aa0', [0, 0.02, 0], [0.12, 0.04, 0.1]);
      for (let i = 0; i < 4; i++) low(k, i % 2 ? '#e0604f' : '#fff8e8', [0, 0.065 + i * 0.062, 0], 0.066 - i * 0.006, 0.064, 0.92, 14);
      low(k, '#5b6a78', [0, 0.292, 0], 0.062, 0.014, 1, 14);
      low(k, '#ffe08a', [0, 0.322, 0], 0.034, 0.05, 1, 10, [0, 0, 0], 'glow', 0);
      k.add(GEO.cone(12), '#e0604f', [0, 0.372, 0], [0.052, 0.05, 0.052]);
      k.lo('#5a4a50', [0, 0.06, 0.064], 0.03, 0.05, 0.012, 0.006);
    },
    oglobe(k) {
      // Oom under glass, in a flurry of petals
      low(k, '#a9714f', [0, 0.03, 0], 0.115, 0.06, 0.88, 18);
      k.add(GEO.tor(0.12, TAU, 20), GOLD, [0, 0.062, 0], 0.094, FLAT);
      ball(k, '#7fc4c9', [0, 0.085, 0], [0.098, 0.034, 0.098]);
      ball(k, '#7fb877', [0, 0.112, 0], [0.07, 0.048, 0.056]);
      for (const s of [-1, 1]) dot(k, INK, [s * 0.022, 0.125, 0.052], 0.007);
      dot(k, '#5a8a44', [0.0, 0.17, 0], [0.026, 0.024, 0.024]);
    },
    olamp(k) {
      low(k, '#fff3dc', [0, 0.075, 0], 0.05, 0.15, 0.8, 12);
      k.lathe('#ff9a86', [[0.03, 0], [0.125, 0.0], [0.14, 0.03], [0.115, 0.1], [0.06, 0.145], [0, 0.155]], [0, 0.145, 0], 1, 'glow');
      for (const [a, y, r] of [[0.3, 0.215, 0.026], [1.5, 0.24, 0.02], [2.6, 0.21, 0.024], [3.9, 0.235, 0.022], [5.1, 0.21, 0.02]]) k.add(GEO.sph(7, 5), '#fff3dc', [Math.sin(a) * (0.128 - (y - 0.2) * 0.5), y, Math.cos(a) * (0.128 - (y - 0.2) * 0.5)], [r, r, r * 0.7], [0, 0, 0], 'glow', 0);
      ball(k, '#8fbf62', [0.075, 0.015, 0.04], [0.04, 0.015, 0.03]);
    },
    oradio(k) {
      k.lo('#c9764e', [0, 0.13, 0], 0.33, 0.22, 0.15, 0.05);
      k.lo('#f7e6c4', [-0.055, 0.13, 0.073], 0.17, 0.16, 0.02, 0.02);
      for (let i = 0; i < 5; i++) k.lo('#a9714f', [-0.055, 0.08 + i * 0.025, 0.085], 0.14, 0.008, 0.008, 0.003);
      k.lo('#ffe9a8', [0.098, 0.17, 0.076], 0.085, 0.055, 0.014, 0.01, [0, 0, 0], 'glow', 0);
      for (const x of [0.074, 0.122]) k.add(GEO.cyl(1, 12), GOLD, [x, 0.092, 0.08], [0.017, 0.022, 0.017], FLAT);
      rod(k, '#8a929a', [[0.12, 0.23, -0.03], [0.17, 0.42, -0.03]], 0.005, 4);
      dot(k, '#8a929a', [0.17, 0.42, -0.03], 0.011);
      for (const s of [-1, 1]) k.lo(DARK, [s * 0.11, 0.01, 0], 0.04, 0.03, 0.1, 0.01);
    },
    ofish(k) {
      low(k, '#9fd4de', [0, 0.012, 0], 0.085, 0.02, 1, 16);
      ball(k, '#f3dcae', [0, 0.05, 0], [0.095, 0.03, 0.095]);
      for (const [x, z, h] of [[-0.05, -0.03, 0.11], [0.055, -0.04, 0.085]]) rod(k, '#6fae72', [[x, 0.05, z], [x + 0.014, 0.05 + h * 0.5, z], [x - 0.006, 0.05 + h, z]], [0.01, 0.012, 0.003], 4);
      dot(k, '#ff9f8c', [0.025, 0.075, 0.045], [0.022, 0.014, 0.016]);
    },
    opearl(k) {
      const shell = (y, tip) => {
        k.push(0, y, -0.045, 0, 1, tip);
        for (let i = 0; i < 7; i++) {
          const a = (i - 3) * 0.33;
          k.push(0, 0, 0, a);
          ball(k, i % 2 ? '#ffd3dc' : '#f7b0c2', [0, 0, 0.085], [0.034, 0.02, 0.1]);
          k.pop();
        }
        k.pop();
      };
      shell(0.035, 0);
      shell(0.065, -1.05);
      ball(k, '#fffaf0', [0, 0.092, 0.05], 0.046);
      dot(k, '#ffffff', [-0.014, 0.115, 0.083], 0.012);
    },
  });
  // glass you can see through, and what moves behind it
  const clear = () => (clear.m ||= new THREE.MeshBasicMaterial({ color: '#e4f6fa', transparent: true, opacity: 0.24, depthWrite: false })),
    dome = (r, y) => ({
      object() {
        const m = new THREE.Mesh(GEO.sph(20, 14), clear());
        m.userData.keep = true;
        m.renderOrder = 2;
        m.scale.setScalar(r);
        m.position.y = y;
        return m;
      },
      tick() {},
    });
  Object.assign(LIVE, {
    oclock: [{
      make: (k) => (k.lo(INK, [0, 0.032, 0], 0.012, 0.075, 0.006, 0.003), dot(k, GOLD, [0, 0, 0.004], 0.012)),
      tick: (o, t) => (o.position.set(0, 0.17, 0.064), (o.rotation.z = -t * 0.35)),
    }],
    ocat: [{
      make: (k) => (ball(k, '#ffffff', [0, 0.045, 0], [0.026, 0.055, 0.026]), dot(k, '#ffc4c4', [0, 0.08, 0.02], [0.013, 0.013, 0.006])),
      tick: (o, t) => (o.position.set(0.085, 0.165, 0.035), (o.rotation.x = Math.sin(t * 2.4) * 0.38), (o.rotation.z = -0.25)),
    }],
    oglobe: [
      {
        make: (k) => { for (let i = 0; i < 12; i++) dot(k, i % 3 ? '#ffffff' : '#ffc4d4', [Math.cos(i * 2.4) * 0.07 * ((i % 4) / 6 + 0.4), ((i * 0.618) % 1) * 0.11 - 0.055, Math.sin(i * 2.4) * 0.07 * ((i % 4) / 6 + 0.4)], 0.0065); },
        tick: (o, t) => (o.position.set(0, 0.185 + Math.sin(t * 0.7) * 0.008, 0), (o.rotation.y = t * 0.4)),
      },
      dome(0.118, 0.165),
    ],
    ofish: [
      {
        make(k) {
          ball(k, '#ff9a4a', [0, 0, 0], [0.036, 0.023, 0.016]);
          for (const s of [-1, 1]) k.shape('#ffb870', [[-0.028, 0], [-0.062, s * 0.024], [-0.05, 0]], 0.005, [0, 0, 0], [0, 0, 0], 'lit', 0), dot(k, INK, [0.021, 0.006, s * 0.013], 0.0045);
        },
        tick: (o, t) => (o.position.set(Math.cos(t * 0.8) * 0.055, 0.145 + Math.sin(t * 1.3) * 0.02, Math.sin(t * 0.8) * 0.05), (o.rotation.y = -t * 0.8 - Math.PI / 2)),
      },
      dome(0.128, 0.13),
    ],
  });

  /* ---------- doormats ---------- */
  const mat = (k, c, P, j) => k.shape(c, P.map(([x, z]) => [x, -z]), 0.012, [0, 0.01 + j * 0.006, 0], UP, undefined, 0),
    corner = (w, d, r) => [[1, 1], [-1, 1], [-1, -1], [1, -1]].flatMap(([a, b], q) => Array.from({ length: 5 }, (_, i) => { const t = ((q + i / 4) * Math.PI) / 2; return [a * (w - r) + Math.cos(t) * r, b * (d - r) + Math.sin(t) * r]; })),
    base = (k, edge, field, w = 0.68, d = 0.34) => {
      const n = 13;
      for (const s of [-1, 1]) for (let i = 0; i < n; i++) k.lo(light(edge, 0.25), [s * (w + 0.02), 0.012, -d + 0.03 + (i * (d * 2 - 0.06)) / (n - 1)], 0.07, 0.01, 0.022, 0.004, [0, 0, 0], 'lit', 0); // a fringe
      mat(k, edge, corner(w, d, 0.08), 0);
      mat(k, field, corner(w - 0.07, d - 0.07, 0.05), 1);
    };
  const heart = (x, z, s) => ringOf(20, (a) => [x + s * 16 * Math.sin(a) ** 3, z - s * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))]),
    oval = (x, z, a, b, r = 0, n = 16) => ringOf(n, (t) => { const p = Math.cos(t) * a, q = Math.sin(t) * b; return [x + p * Math.cos(r) - q * Math.sin(r), z + p * Math.sin(r) + q * Math.cos(r)]; });
  Object.assign(MAKE, {
    hmat: (k) => Room.bits.rug(k, 0, 0, 0.72, 0.36, ['#8a9a4a', '#d9c98a', '#8a9a4a']),
    cmat(k) {
      k.lo('#c97a5c', [0, 0, 0], 1.36, 0.06, 0.74, 0.03);
      k.lo('#f3dcae', [0, 0.02, 0], 1.12, 0.05, 0.52, 0.03);
    },
    mheart(k) {
      base(k, '#d9707a', '#ffe3dc');
      mat(k, '#e8566f', heart(0, 0, 0.0125), 2);
      for (const s of [-1, 1]) mat(k, '#f59bb0', heart(s * 0.4, 0.01, 0.0065), 2);
    },
    mpaw(k) {
      base(k, '#a9714f', '#f3dcae');
      for (const [x, z, s, r] of [[-0.3, 0.07, 1, -0.25], [0.24, -0.05, 1, 0.3]]) {
        k.push(x, 0, z, r, s);
        mat(k, '#8c5a44', oval(0, 0.05, 0.095, 0.075), 2);
        for (const [a, b] of [[-0.105, -0.03], [-0.04, -0.09], [0.04, -0.09], [0.105, -0.03]]) mat(k, '#8c5a44', oval(a, b, 0.032, 0.042), 2);
        k.pop();
      }
    },
    mwave(k) {
      base(k, '#2f7f96', '#bfe6ec');
      for (let j = 0; j < 3; j++) {
        const P = Array.from({ length: 25 }, (_, i) => [-0.58 + (i / 24) * 1.16, -0.13 + j * 0.14 + Math.sin((i / 24) * TAU * 3 + j * 1.6) * 0.035]);
        mat(k, ['#ffffff', '#5fb0c4', '#3f8fae'][j], [...P, ...[...P].reverse().map(([x, z]) => [x, z + 0.055])], 2);
      }
    },
    mdaisy(k) {
      base(k, '#6f9a58', '#dcecc0');
      for (const [x, z, s] of [[-0.36, 0.06, 1], [0, -0.07, 1.15], [0.37, 0.07, 0.95]]) {
        for (let i = 0; i < 9; i++) mat(k, '#ffffff', oval(x + Math.cos(i * 0.698) * 0.075 * s, z + Math.sin(i * 0.698) * 0.075 * s, 0.052 * s, 0.026 * s, i * 0.698, 10), 2 + (i % 2) * 0.4);
        mat(k, '#ffc83d', oval(x, z, 0.044 * s, 0.044 * s), 4);
      }
    },
    mfish(k) {
      // a mat in the shape of a fish
      const F = (g) => [...Array.from({ length: 17 }, (_, i) => { const a = -2.62 + (i / 16) * 5.24; return [0.12 + Math.cos(a) * (0.5 + g), Math.sin(a) * (0.32 + g)]; }), [-0.62 - g, 0.27 + g], [-0.54 - g * 0.4, 0], [-0.62 - g, -0.27 - g]];
      mat(k, '#d9604a', F(0.03), 0);
      mat(k, '#ff9a78', F(-0.035), 1);
      for (const [x, n] of [[-0.12, 3], [0.03, 4], [0.18, 3]]) for (let i = 0; i < n; i++) mat(k, '#ffc4a8', oval(x, (i - (n - 1) / 2) * 0.115, 0.05, 0.045), 2);
      mat(k, '#fff8ea', oval(0.42, -0.09, 0.05, 0.05), 2);
      mat(k, INK, oval(0.43, -0.09, 0.024, 0.024), 3);
    },
    mcat(k) {
      // a sleepy cat's face, whiskers and all
      const c = (g) => [[-0.62 - g, 0.1], [-0.56 - g, -0.34 - g], [-0.3, -0.22 - g], [0.3, -0.22 - g], [0.56 + g, -0.34 - g], [0.62 + g, 0.1], [0.46 + g * 0.6, 0.29 + g], [0.2, 0.35 + g], [-0.2, 0.35 + g], [-0.46 - g * 0.6, 0.29 + g]];
      mat(k, '#6a5a70', c(0.03), 0);
      mat(k, '#94829c', c(-0.03), 1);
      const line = (p, w = 0.016) => rod(k, '#3a2f42', p.map(([x, z]) => [x, 0.03, z]), w, 4);
      for (const s of [-1, 1]) {
        line([[s * 0.36, 0.02], [s * 0.27, 0.07], [s * 0.18, 0.02]]);
        line([[0, 0.14], [s * 0.05, 0.18], [s * 0.1, 0.15]], 0.011);
        for (const z of [0.1, 0.17]) line([[s * 0.3, z], [s * 0.54, z - 0.02 + (z - 0.1) * 0.8]], 0.007);
        mat(k, '#f3b8c4', oval(s * 0.48, -0.2, 0.06, 0.045, s * 0.5), 2);
      }
      mat(k, '#f3a0b0', oval(0, 0.12, 0.034, 0.024), 2);
    },
  });

  return { windows, step, fit, moved, panes, isShelf, tableTop, key, find, on, slots, free, spotOf, put, places, nearest, sync, spot };
})();
