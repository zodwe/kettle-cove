// Printed wallpapers: what is painted on them, and the panels below. `art` and `pan` in WALLS (data.js) choose; room.js hangs them, icons.js draws the samples.
// Everything printed is a flat outline [colour, points, how] in metres, one strip of paper at a time, x from the middle of the strip, y from the floor.
// how: 1 hangs from the top of the wall and follows it where the wall sinks.
const Papers = (() => {
  const { vary } = Houses.parts;
  const TOP = 3.25,
    PI = Math.PI,
    // an oval, turned by r, or a slice of one
    oval = (x, y, a, b, r = 0, n = 12, from = 0, to = TAU) => {
      const c = Math.cos(r),
        s = Math.sin(r),
        whole = to - from > 6.2;
      return Array.from({ length: whole ? n : n + 1 }, (_, i) => {
        const t = from + ((to - from) * i) / n,
          p = Math.cos(t) * a,
          q = Math.sin(t) * b;
        return [x + p * c - q * s, y + p * s + q * c];
      });
    },
    // a soft closed line through some points
    soft = (P, n = 3) => P.flatMap((b, i) => {
      const a = P[(i + P.length - 1) % P.length],
        c = P[(i + 1) % P.length],
        d = P[(i + 2) % P.length];
      return Array.from({ length: n }, (_, j) => {
        const t = j / n;
        return [0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t));
      });
    }),
    // a brush stroke, w wide in the middle
    stroke = (P, w, thin = 1) => {
      const L = [],
        R = [];
      P.forEach(([x, y], i) => {
        const [a, b] = P[Math.max(0, i - 1)],
          [c, d] = P[Math.min(P.length - 1, i + 1)],
          l = Math.hypot(c - a, d - b) || 1,
          q = (w / 2) * lerp(thin, 1, Math.sin((PI * i) / (P.length - 1)));
        L.push([x - ((d - b) / l) * q, y + ((c - a) / l) * q]);
        R.unshift([x + ((d - b) / l) * q, y - ((c - a) / l) * q]);
      });
      return [...L, ...R];
    },
    arc = (x, y, r, from, to, n = 7) => Array.from({ length: n + 1 }, (_, i) => [x + Math.cos(lerp(from, to, i / n)) * r, y + Math.sin(lerp(from, to, i / n)) * r]),
    leaf = (x, y, l, w, r) => {
      const c = Math.cos(r),
        s = Math.sin(r);
      return [[0, 0], [0.25, 0.75], [0.55, 0.9], [1, 0], [0.55, -0.9], [0.25, -0.75]].map(([a, b]) => [x + a * l * c - b * w * 0.5 * s, y + a * l * s + b * w * 0.5 * c]);
    },
    rect = (x, y, w, h) => [[x - w / 2, y - h / 2], [x + w / 2, y - h / 2], [x + w / 2, y + h / 2], [x - w / 2, y + h / 2]],
    star = (x, y, r, turn = 0, n = 5) => Array.from({ length: n * 2 }, (_, i) => [x + Math.sin(turn + (i * PI) / n) * r * (i % 2 ? 0.48 : 1), y + Math.cos(turn + (i * PI) / n) * r * (i % 2 ? 0.48 : 1)]),
    flower = (x, y, r, c, eye, n = 5) => [...Array.from({ length: n }, (_, i) => [c, oval(x + Math.cos((i * TAU) / n + 0.3) * r * 0.62, y + Math.sin((i * TAU) / n + 0.3) * r * 0.62, r * 0.5, r * 0.36, (i * TAU) / n + 0.3, 8)]), [eye, oval(x, y, r * 0.32, r * 0.32, 0, 8)]],
    move = (L, x, y, r = 0, s = 1) => L.map(([c, P, h]) => [c, P.map(([a, b]) => [x + (a * Math.cos(r) - b * Math.sin(r)) * s, y + (a * Math.sin(r) + b * Math.cos(r)) * s]), h]);

  /* ---------- the pictures, about 30 cm across, around 0, 0 ---------- */
  const lemon = [
      ['#7fa56a', stroke([[-0.02, 0.16], [0.01, 0.11], [0, 0.06]], 0.016)],
      ['#8fbf77', leaf(0, 0.11, 0.14, 0.075, 0.35)],
      ['#6da366', leaf(0, 0.11, 0.12, 0.065, 2.6)],
      ['#f7cf3e', soft([[0, 0.085], [0.06, 0.05], [0.075, -0.02], [0.045, -0.085], [0.012, -0.115], [-0.012, -0.115], [-0.045, -0.085], [-0.075, -0.02], [-0.06, 0.05]])],
      ['#fde682', oval(-0.03, 0.0, 0.017, 0.045, -0.15, 8)],
    ],
    blossom = [['#a9cf90', leaf(0.02, -0.02, 0.1, 0.05, -0.5)], ...flower(0, 0, 0.062, '#ffffff', '#f7cf3e').flatMap((q, i) => (i < 5 ? [['#e6e2cf', q[1].map(([x, y]) => [x * 1.13, y * 1.13 - 0.003])], q] : [q]))],
    fan = Array.from({ length: 7 }, (_, i) => -1.02 + i * 0.34),
    shell = [
      ['#ea9a86', soft([[-0.05, -0.1], [0.05, -0.1], [0.035, -0.055], [-0.035, -0.055]], 2)],
      ['#f3b09b', [[0, -0.08], ...fan.flatMap((t) => arc(Math.sin(t) * 0.13, -0.06 + Math.cos(t) * 0.14, 0.032, t < 0 ? PI - t * 0.4 : PI - t * 0.4, -t * 0.4, 4))]],
      ...fan.slice(0, 6).map((t) => ['#fbd9c9', stroke([[Math.sin(t + 0.17) * 0.02, -0.055], [Math.sin(t + 0.17) * 0.125, -0.065 + Math.cos(t + 0.17) * 0.135]], 0.011)]),
    ],
    fish5 = [['#f0c27a', soft(star(0, 0, 0.095, 0.2), 2)], ...Array.from({ length: 5 }, (_, i) => ['#fbe3b4', oval(Math.sin(0.2 + (i * TAU) / 5) * 0.042, Math.cos(0.2 + (i * TAU) / 5) * 0.042, 0.01, 0.01, 0, 6)]), ['#fbe3b4', oval(0, 0, 0.012, 0.012, 0, 6)]],
    cup = [
      ['#fffdf6', oval(0, -0.085, 0.135, 0.02, 0, 14)],
      ['#6f9cc0', oval(0, -0.08, 0.06, 0.009, 0, 10)],
      ['#fffdf6', stroke(arc(0.095, 0.0, 0.038, -1.75, 1.75), 0.018)],
      ['#fffdf6', soft([[-0.1, 0.055], [0.1, 0.055], [0.085, -0.02], [0.04, -0.075], [-0.04, -0.075], [-0.085, -0.02]])],
      ['#6f9cc0', rect(0, 0.047, 0.196, 0.014)],
      ...flower(0, -0.008, 0.032, '#6f9cc0', '#f4c860'),
      ['#a5c6c1', stroke([[-0.02, 0.08], [-0.035, 0.1], [-0.015, 0.125], [-0.03, 0.15]], 0.013, 0.3)],
      ['#a5c6c1', stroke([[0.03, 0.08], [0.015, 0.1], [0.035, 0.12], [0.02, 0.14]], 0.012, 0.3)],
    ],
    pot = [
      ['#6f9cc0', stroke([[0.07, -0.03], [0.12, 0.0], [0.135, 0.05], [0.155, 0.065]], 0.034, 0.6)],
      ['#6f9cc0', stroke(arc(-0.1, 0.005, 0.045, 1.2, 5.0), 0.018)],
      ['#6f9cc0', soft([[0, 0.075], [0.075, 0.045], [0.1, -0.015], [0.06, -0.08], [-0.06, -0.08], [-0.1, -0.015], [-0.075, 0.045]])],
      ['#557fa3', oval(0, 0.066, 0.05, 0.014, 0, 10)],
      ['#6f9cc0', oval(0, 0.093, 0.016, 0.016, 0, 8)],
      ...flower(0, -0.012, 0.042, '#fffdf6', '#f4c860'),
    ],
    toadstool = [
      ['#9aa865', leaf(-0.045, -0.11, 0.1, 0.03, 2.1)],
      ['#b2bd77', leaf(0.045, -0.11, 0.085, 0.03, 1.0)],
      ['#fff4dc', soft([[-0.03, 0.02], [0.03, 0.02], [0.03, -0.05], [0.045, -0.11], [-0.045, -0.11], [-0.03, -0.05]])],
      ['#ecd9b4', oval(0, 0.0, 0.07, 0.014, 0, 10)],
      ['#d9604f', soft([[-0.115, 0.0], [-0.095, 0.06], [-0.045, 0.105], [0.045, 0.105], [0.095, 0.06], [0.115, 0.0], [0.06, 0.012], [-0.06, 0.012]])],
      ...[[-0.06, 0.045, 0.017], [0.0, 0.075, 0.019], [0.062, 0.04, 0.016], [0.012, 0.03, 0.011]].map(([x, y, r]) => ['#fff4dc', oval(x, y, r * 1.1, r, 0, 8)]),
    ],
    browns = [
      ...[[-0.04, -0.01, 0.9], [0.05, -0.045, 0.65]].flatMap(([x, y, s]) => move([
        ['#fff4dc', soft([[-0.016, 0.02], [0.016, 0.02], [0.02, -0.075], [-0.02, -0.075]], 2)],
        ['#b9794e', soft([[-0.065, 0.0], [-0.045, 0.05], [0, 0.07], [0.045, 0.05], [0.065, 0.0], [0, 0.01]])],
        ['#d29a6c', oval(-0.022, 0.038, 0.016, 0.009, 0.5, 7)],
      ], x, y, 0, s)),
      ['#9aa865', leaf(-0.005, -0.08, 0.06, 0.022, 1.9)],
    ],
    moon = [['#f8dd8c', [...arc(0, 0, 0.1, 0.75, 5.55, 14), ...arc(0.05, 0.0, 0.0735, 5.2, 1.08, 10)]], ['#e9c268', oval(-0.066, 0.02, 0.009, 0.009, 0, 6)], ['#e9c268', oval(-0.05, -0.035, 0.012, 0.012, 0, 6)]],
    gull = [['#ffffff', stroke([[-0.09, 0.025], [-0.05, 0.04], [0, 0], [0.05, 0.04], [0.09, 0.025]], 0.022, 0.2)]],
    boat = [
      ['#fff6e6', [[0.012, 0.03], [0.012, 0.25], [0.115, 0.05]]],
      ['#ee8f72', [[-0.012, 0.03], [-0.012, 0.21], [-0.085, 0.05]]],
      ['#8a6a5a', rect(0, 0.12, 0.012, 0.26)],
      ['#c8705a', soft([[-0.12, 0.02], [0.13, 0.02], [0.08, -0.05], [-0.08, -0.05]], 2)],
    ];
  // one bunch of wisteria, l long, hanging from 0, 0
  const bunch = (l, tones, turn) => {
      const out = [],
        n = Math.round(l / 0.055);
      for (let j = n; j--; ) {
        const t = j / n,
          r = 0.115 * Math.sin(PI * (0.22 + 0.78 * (1 - t)) * 0.62) * (1 - t * 0.55),
          m = t > 0.8 ? 1 : t > 0.5 ? 2 : t > 0.2 ? 3 : 4;
        for (let i = 0; i < m; i++) out.push([tones[(i + j * 2 + turn) % 3], oval((m > 1 ? (i / (m - 1)) * 2 - 1 : 0) * r + Math.sin(j * 1.7 + turn) * 0.01, -0.05 - t * l - (i % 2) * 0.014, 0.038 - t * 0.014, 0.033 - t * 0.01, 0.4 * (i - 1), 7)]);
      }
      return out;
    },
    hung = (L) => L.map(([c, P]) => [c, P, 1]);

  /* ---------- whole strips: i counts them, w wide, from b up ---------- */
  // two pictures by turns, set like the squares of a chess board
  const turns = (A, B, i, w, b, gap = 0.5, s = 1) => {
      const out = [];
      for (let j = 0, y = b + 0.3; y < TOP; j++, y += gap / 2) if ((i + j) % 2) out.push(...move(j % 4 < 2 === (i % 4 < 2) ? A : B, 0, y, Math.sin(i * 2.3 + j * 1.9) * 0.16, s));
      return out;
    },
    // a painted edge below the ceiling: a band and a row of bows
    scallops = (i, w, c, line, n = 2) => hung([
      ...Array.from({ length: n }, (_, q) => [c, oval(-w / 2 + ((q + 0.5) * w) / n, TOP - 0.17, w / n / 2, 0.075, 0, 8, PI, TAU)]),
      [c, rect(0, TOP - 0.09, w, 0.17)],
      [line, rect(0, TOP - 0.165, w, 0.018)],
    ]);
  const ART = {
    lemon: (p, i, w, b) => turns(lemon, blossom, i, w, b, 0.52, 1.12),
    gingham(p, i, w, b) {
      const out = [[p.c, rect(-w / 4, (b + TOP) / 2, w / 2, TOP - b)]],
        h = w / 2;
      for (let y = TOP - 0.3 - h / 2; y > b - h; y -= h * 2) out.push([p.c, rect(w / 4, y, h, h)], [p.d, rect(-w / 4, y, h, h)]);
      return [...out, ...hung([['#fffaf0', rect(0, TOP - 0.15, w, 0.3)], [p.d, rect(0, TOP - 0.29, w, 0.022)], ...move(flower(0, 0, 0.075, '#f7b7a6', '#ffe08a'), i % 2 ? 0.02 : -0.02, TOP - 0.18), ['#9cc48c', leaf(0.1, TOP - 0.2, 0.09, 0.04, 0.4)], ['#9cc48c', leaf(-0.1, TOP - 0.16, 0.09, 0.04, 3.5)]])];
    },
    shells: (p, i, w, b) => [...turns(shell, fish5, i, w, b, 0.56, 1.1), ...scallops(i, w, '#f6cdb9', '#fff6ea')],
    cups: (p, i, w, b) => [...turns(cup, pot, i, w, b, 0.6, 1.08), ...scallops(i, w, '#fffdf6', '#6f9cc0', 3)],
    mushrooms: (p, i, w, b) => turns(toadstool, browns, i, w, b, 0.54, 1.15),
    waves(p, i, w, b) {
      const out = [],
        sea = ['#4f9fae', '#5dabb8', '#70b8c1', '#86c6cb', '#a0d4d5'];
      // rows of round waves, the far ones first and paler
      if (i % 5 === 2) out.push(...move(boat, 0, b + 1.1, 0.06, 1.25));
      for (let j = 4; j >= 0; j--) {
        const y = b - 0.02 + j * 0.2;
        for (const x of j % 2 ? [0] : [-w / 2, w / 2]) [[1, '#eaf7f3'], [0.9, sea[j]], [0.56, mixc(sea[j], '#ffffff', 0.3)], [0.44, mixc(sea[j], '#ffffff', 0.08)]].forEach(([s, c]) => out.push([c, oval(x, y, (w / 2) * s, 0.25 * s, 0, 12, 0, PI)]));
        out.push([sea[j], rect(0, y - 0.1, w, 0.2)]);
      }
      for (let j = 0; j < 3; j++) if ((i * 2 + j * 3) % 7 === 1) out.push(...move(gull, 0, b + 1.55 + j * 0.36, 0.1 * (j - 1)));
      return out;
    },
    wisteria(p, i, w, b) {
      const T = [['#a68fd0', '#bfa9e0', '#d8c7ee'], ['#b99bd3', '#cfb4e2', '#e6d3f0']][i % 2],
        l = [0.85, 0.45, 0.66, 0.36, 1.0, 0.54][i % 6];
      return hung([
        ['#8b7560', stroke([[-w / 2, TOP - 0.1], [-w / 4, TOP - 0.07], [0, TOP - 0.1], [w / 4, TOP - 0.13], [w / 2, TOP - 0.1]], 0.03)],
        ...bunch(l, T, i).map(([c, P]) => [c, P.map(([x, y]) => [x, y + TOP - 0.12])]),
        ...[[-0.02, -0.12, 0.17, 3.7], [0.0, -0.1, 0.17, -0.55], [-0.14, -0.08, 0.15, 4.4], [0.13, -0.13, 0.15, 5.1], [0.1, -0.1, 0.13, 0.35]].map(([x, y, s, r], q) => [q % 2 ? '#8fb37a' : '#a9c78d', leaf(x, TOP + y, s, 0.065, r)]),
      ]).concat(Array.from({ length: 2 }, (_, j) => [T[2], oval(Math.sin(i * 4.1 + j * 2) * 0.12, b + 0.25 + ((i * 0.37 + j * 0.53) % 1) * 0.95, 0.018, 0.012, i + j, 7)])); // petals on the wind
    },
    stars(p, i, w, b) {
      const out = [];
      for (let j = 0, y = b + 0.26; y < TOP; j++, y += 0.27) {
        const q = i % 4 === (j >> 1) % 2 * 2 && j % 2 ? 0 : 1 + ((i * 5 + j * 3 + ((i * j) % 3)) % 7);
        if (!q) out.push(...move(moon, 0, y, 0.35));
        else if (q % 2) out.push(['#f8dd8c', star((q - 4) * 0.026, y, q === 3 ? 0.062 : 0.042, q * 0.4)]);
        else out.push(...[[-0.1, 0.03], [0.07, -0.05]].map(([x, d]) => ['#aebbe2', oval(x, y + d, 0.012, 0.012, 0, 6)]));
      }
      return out;
    },
  };
  // the older ones, only for their samples
  const OLD = {
    leaf: (c) => [[c, leaf(0, 0, 0.13, 0.08, 0.7)], [c, leaf(0, 0, 0.13, 0.08, 3.84)]],
    bloom: (c) => flower(0, 0, 0.1, c, '#ffd24d'),
    fish: (c) => [[c, oval(-0.02, 0, 0.09, 0.05)], [c, [[0.05, 0], [0.12, 0.05], [0.12, -0.05]]]],
    dot: (c) => [[c, oval(0, 0, 0.055, 0.055)]],
  };
  const strip = (p, i, w, b) => (p.art ? ART[p.art](p, i, w, b) : p.m ? [0, 1, 2, 3].flatMap((j) => ((i + j) % 2 ? move(OLD[p.m](p.c), 0, 1.42 + j * 0.46) : [])) : []);

  // what is left of an outline on the side of a line where a x + b y <= c
  const cut = (P, a, b, c) => {
    const out = [],
      f = ([x, y]) => a * x + b * y - c;
    P.forEach((q, i) => {
      const r = P[(i + 1) % P.length],
        u = f(q),
        v = f(r);
      if (u <= 0) out.push(q);
      if (u < 0 !== v < 0 && u !== v && u && v) out.push([0, 1].map((k) => q[k] + ((r[k] - q[k]) * u) / (u - v)));
    });
    return out;
  };
  // Hang it: S = strips [middle, number, height left, height right], all in one flat mesh for each colour. Kit k already looks at the wall.
  function hang(k, p, S, w, b) {
    if (!p.art) return;
    const by = {};
    for (const [u, i, l, r] of S) {
      const m = (r - l) / w,
        mid = (l + r) / 2,
        lid = mid - 0.1;
      ART[p.art](p, i, w, b).forEach(([c, P, how], n) => {
        if (how) {
          if (TOP - Math.min(...P.map((q) => q[1])) > mid - b) return; // no room left for it here
          P = P.map(([x, y]) => [x, y - TOP + mid + m * x]);
        }
        let Q = P;
        if (Q.some(([x]) => x < -w / 2)) Q = cut(Q, -1, 0, w / 2);
        if (Q.some(([x]) => x > w / 2)) Q = cut(Q, 1, 0, w / 2);
        if (Q.some(([, y]) => y < b)) Q = cut(Q, 0, -1, -b);
        if (!how && Q.some(([x, y]) => y > lid + m * x)) Q = cut(Q, -m, 1, lid);
        if (Q.length < 3) return;
        if (THREE.ShapeUtils.area(Q.map(([x, y]) => ({ x, y }))) < 0) Q = [...Q].reverse();
        const key = c.isColor ? '#' + c.getHexString() : c,
          B = (by[key] ||= { v: [], i: [] }),
          at = B.v.length / 3;
        for (const [x, y] of Q) B.v.push(u + x, y, 0.0006 * n);
        for (const f of THREE.ShapeUtils.triangulateShape(Q.map(([x, y]) => new THREE.Vector2(x, y)), [])) B.i.push(at + f[0], at + f[1], at + f[2]);
      });
    }
    const made = k.made;
    k.made = 2; // paint, never wood
    for (const c in by) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(by[c].v, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(by[c].v.map((_, i) => (i % 3 === 2 ? 1 : 0)), 3));
      g.setIndex(by[c].i);
      k.add(g, c, [0, 0, 0], 1, [0, 0, 0], 'lit', 0);
    }
    k.made = made;
  }

  /* ---------- the panels below ---------- */
  // how high each of them is; the rail lies on top, or lower, in front, where the panels end in a shape of their own
  const HIGH = { fence: 0.78, shell: 0.84, low: 0.7 },
    RAIL = { fence: 0.72, shell: 0.72, low: 0.74 },
    disc = [PI / 2, 0, 0];
  // one strip of panel, w wide and h high (less where the wall sinks), standing on 0, 0, its front at z = 0
  function panel(k, p, i, w, h, full) {
    const c = p.wood,
      own = vary(c, (i * 0.37) % 1, 0.3),
      light = mixc(c, '#ffffff', 0.3),
      dark = mixc(c, '#3a2430', 0.16),
      low = (h, c, x, y, w, z = 0.02, d = 0.04) => k.add(GEO.box(w, h, d, 0.016, 1), c, [x, y, z], 1, [0, 0, 0], 'lit', 0.1);
    if (p.pan === 'fence' && full) {
      k.lo(own, [0, 0.42, -0.02], w - 0.09, 0.84, 0.07, 0.025);
      k.add(GEO.cyl(1, 16), own, [0, 0.84, -0.02], [(w - 0.09) / 2, 0.07, (w - 0.09) / 2], disc, 'lit', 0);
      return;
    }
    k.lo(own, [0, h / 2, -0.06], w - (p.pan === 'shell' ? 0 : 0.012), h, 0.12, 0.03);
    if (!full) return;
    if (p.pan === 'shell') {
      k.add(GEO.cyl(1, 18), own, [0, h - 0.02, -0.04], [w / 2, 0.075, w / 2], disc, 'lit', 0);
      k.add(GEO.cyl(1, 18), light, [0, h - 0.02, -0.03], [w / 2 - 0.05, 0.075, w / 2 - 0.05], disc, 'lit', 0);
    } else if (p.pan === 'arch') {
      const r = w / 2 - 0.075;
      for (const [q, c, z] of [[0, p.trim || dark, 0], [0.028, light, 0.008]]) {
        k.add(GEO.cyl(1, 18), c, [0, 0.76, z], [r - q, 0.024, r - q], disc, 'lit', 0);
        low(0.56 - q, c, 0, 0.48 + q / 2, (r - q) * 2, z, 0.024);
      }
    } else if (p.pan === 'frame') {
      for (const [y, q] of [[0.88, 0.17], [0.46, 0.54]]) low(q, dark, 0, y, w - 0.1, 0, 0.02), low(q - 0.05, light, 0, y, w - 0.15, 0.006, 0.026);
    } else if (p.pan === 'tile') {
      const s = w / 2;
      for (let a = 0; a < 2; a++) for (let j = 0; j < 4; j++) low(0.2, (a + j) % 2 ? light : mixc(p.c, '#ffffff', 0.35), (a - 0.5) * s, 0.24 + j * 0.212, s - 0.012, 0.0, 0.03);
    } else if (p.pan === 'slat') {
      for (let a = 0; a < 3; a++) k.add(GEO.cyl(1, 8), a % 2 ? own : light, [(a - 1) * (w / 3), 0.58, 0], [w / 6.6, 0.88, 0.035], [0, 0, 0], 'lit', 0.12);
    } else if (p.pan === 'trellis') {
      for (const s of [-1, 1]) for (let j = 0; j < 2; j++) k.add(GEO.box(0.035, w * 1.4, 0.02, 0.006, 1), light, [0, 0.16 + w * (j + 0.5), s > 0 ? 0.004 : 0.016], 1, [0, 0, (s * PI) / 4], 'lit', 0);
    }
  }
  // a sample on paper for the shops: 34 wide, the middle at 0, 0
  function sample(g, p) {
    const w = 0.42,
      f = 34 / (w * 3), // three strips
      b = HIGH[p.pan] || 1.04,
      y0 = p.art === 'waves' || !p.art ? b : TOP - 1.0 - 0.12, // what matters most: the edge at the top, or the sea
      put = (c, P) => {
        g.fillStyle = c.isColor ? '#' + c.getHexString() : c;
        g.beginPath();
        for (const [x, y] of P) g.lineTo(x, y);
        g.fill();
      };
    for (let i = 0; i < 3; i++) {
      const x = (i - 1) * w * f;
      put(i % 2 ? p.a : p.b, rect(x, 0, w * f + 0.2, 34));
    }
    for (let i = 0; i < 3; i++) for (const [c, P] of strip(p, i + 1, w, y0)) put(c, P.map(([x, y]) => [((i - 1) * w + x) * f, 9 - (y - y0) * f]));
    put(p.wood, rect(0, 13.5, 36, 9));
    put(mixc(p.wood, '#ffffff', 0.4), rect(0, 9, 36, 1.8));
    for (let i = 0; i < 6; i++) put(mixc(p.wood, '#3a2430', 0.14), rect(-14.2 + i * 5.67, 14, 0.5, 8.4));
  }
  return { hang, panel, sample, high: (p) => HIGH[p.pan] || 1.04, rail: (p) => RAIL[p.pan] || 1.08, peak: (p) => ({ fence: 1.0, shell: 1.0 })[p.pan] || HIGH[p.pan] || 1.04 };
})();
