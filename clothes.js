// Everything the player can put on that is not in models.js. FOLK3.you asks here by id (see CLOTHES in data.js).
// hat, face: painted around the middle of the head. top: { c: colour, cuff, leg, long, paint }. feet: { c: foot, fs, paint(knee, side) }. back: paint(doll, body).
// `b` is the body, measured from the ground: feet at 0, shoulders at .8, the chin at .75. The body is .35 wide at most, a long robe .43.
const Wear = (() => {
  const FLAT = [Math.PI / 2, 0, 0],
    // a bendy rod: corners are rounded off first
    rod = (k, c, pts, r, n = 7, bucket) => {
      if (pts.length > 2) {
        const V = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))),
          m = (pts.length - 1) * 2,
          R = Array.isArray(r) ? (f) => lerp(r[Math.min(r.length - 1, f | 0)], r[Math.min(r.length - 1, (f | 0) + 1)], f % 1) : 0;
        pts = Array.from({ length: m + 1 }, (_, i) => V.getPoint(i / m).toArray());
        if (R) r = pts.map((_, i) => R(i / 2));
      }
      Houses.parts.rod(k, c, pts, r, n, bucket);
    },
    ball = (k, c, p, s, r, b) => k.add(GEO.sph(8, 6), c, p, s, r, b, 0.1),
    bit = (k, c, p, s, r, b) => k.add(GEO.sph(6, 4), c, p, s, r, b, 0),
    disc = (k, c, p, r, h, top = 1, n = 16) => k.add(GEO.cyl(top, n), c, p, [r, h, r], [0, 0, 0], 'lit', 0.1),
    hoop = (k, c, y, r, tube, deep = 0.9) => k.t(c, [0, y, 0], [r, r * deep, r], tube, TAU, FLAT);
  // how far out the body is at a height
  const SHORT = [[0.24, 0.3], [0.38, 0.352], [0.6, 0.31], [0.82, 0.215], [0.9, 0.13]],
    LONG = [[0.22, 0.42], [0.28, 0.43], [0.56, 0.335], [0.82, 0.21], [0.9, 0.13]];
  const wide = (y, P) => {
    for (let i = 1; i < P.length; i++) if (y <= P[i][0]) return lerp(P[i - 1][1], P[i][1], clamp((y - P[i - 1][0]) / (P[i][0] - P[i - 1][0]), 0, 1));
    return 0.13;
  };
  const on = (y, a, out = 0, P = SHORT) => {
    const r = wide(y, P) + out;
    return [Math.sin(a) * r, y, Math.cos(a) * r * 0.9];
  };
  // a coat of coloured patches round the body: f(column, row) gives the colour
  function patches(k, P, n, m, f, out = 0.004) {
    const y0 = P[0][0],
      y1 = P[P.length - 1][0];
    for (let j = 0; j < m; j++) {
      const a = lerp(y0, y1, j / m),
        b = lerp(y0, y1, (j + 1) / m);
      for (let i = 0; i < n; i++) k.add(new THREE.LatheGeometry([new THREE.Vector2(wide(a, P) + out, a), new THREE.Vector2(wide(b, P) + out, b)], 1, (i / n) * TAU, TAU / n), f(i, j), [0, 0, 0], [1, 1, 0.9], [0, 0, 0], 'lit', 0);
    }
  }
  const buttons = (b, c, ys, P, xs = [0], r = 0.032) => ys.forEach((y) => xs.forEach((a) => bit(b, c, on(y, a, 0.008, P), [r, r, r * 0.7])));
  const straps = (b, c) => {
    for (const s of [-1, 1]) rod(b, c, [[s * 0.15, 0.72, -0.26], [s * 0.19, 0.86, -0.08], [s * 0.2, 0.83, 0.1], [s * 0.21, 0.66, 0.25], [s * 0.27, 0.46, 0.22], [s * 0.3, 0.4, -0.05], [s * 0.2, 0.42, -0.3]], 0.028, 5);
  };
  // from the left shoulder to the right hip
  const sash = (b, c) => rod(b, c, [[0.2, 0.84, -0.02], [0.1, 0.72, 0.24], [-0.1, 0.56, 0.32], [-0.31, 0.4, 0.17], [-0.37, 0.36, -0.06], [-0.2, 0.44, -0.33], [0.1, 0.7, -0.27], [0.2, 0.84, -0.02]], 0.026, 5);
  const star = (r, q = 0.48) => Array.from({ length: 10 }, (_, i) => [Math.sin((i * TAU) / 10) * r * (i % 2 ? q : 1), Math.cos((i * TAU) / 10) * r * (i % 2 ? q : 1)]),
    heart = (r) => Array.from({ length: 13 }, (_, i) => {
      const t = (i / 13) * TAU;
      return [(r * 16 * Math.sin(t) ** 3) / 16, (r * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))) / 15];
    });
  const daisy = (k, c, x, y, z, r, ry = 0, rx = 0) => {
    k.push(x, y, z, ry, 1, rx);
    for (let i = 0; i < 6; i++) bit(k, c, [Math.cos((i * TAU) / 6) * r, Math.sin((i * TAU) / 6) * r, 0], [r * 0.62, r * 0.62, r * 0.35]);
    bit(k, '#ffc93f', [0, 0, r * 0.2], [r * 0.55, r * 0.55, r * 0.4]);
    k.pop();
  };
  const leaf = (k, c, p, w, h, r) => {
    k.add(leaf.g ||= (() => {
      // a pointed leaf, stalk at the top
      const g = new THREE.SphereGeometry(1, 7, 6),
        q = g.attributes.position;
      for (let i = 0; i < q.count; i++) {
        const y = q.getY(i);
        q.setX(i, q.getX(i) * (y < 0 ? 1 + y * 0.35 : 1 - y * 0.2));
        q.setY(i, y < 0 ? y * 1.25 : y * 0.8);
      }
      g.computeVertexNormals();
      return g;
    })(), c, p, [w, h, 0.022], r, 'lit', 0.12);
  };
  // glasses: two frames in front of the eyes and arms to the ears
  function specs(k, c, pts, tube = 0.017, arms = c) {
    for (const s of [-1, 1]) {
      k.push(s * 0.187, 0.005, 0.428, s * 0.32);
      rod(k, c, [...pts, pts[0]].map(([x, y]) => [x * s, y, 0]), tube, 5);
      k.pop();
      rod(k, arms, [[s * 0.3, 0.03, 0.375], [s * 0.42, 0.04, 0.23], [s * 0.485, 0.02, 0.02]], 0.014, 4);
    }
    rod(k, c, [[-0.075, 0.02, 0.458], [0, 0.04, 0.468], [0.075, 0.02, 0.458]], tube, 5);
  }
  // stand on a round thing: face outwards, then lean
  function turn(k, p, a, lean) {
    k.push(...p, a).push(0, 0, 0, 0, 1, lean);
    k.st.splice(-1); // one pop takes both away
  }
  const round = (r, n = 10) => Array.from({ length: n }, (_, i) => [Math.cos((i * TAU) / n) * r, Math.sin((i * TAU) / n) * r]);

  const hat = {
    bakerhat(k) {
      k.push(0.02, 0.24, -0.04, 0, 1, -0.1, -0.09);
      disc(k, '#fffdf6', [0, 0.09, 0], 0.4, 0.17, 1.02);
      hoop(k, '#f08a9c', 0.05, 0.405, 0.07, 1);
      for (let i = 0; i < 7; i++) k.s('#fffdf6', [0.24 * Math.cos((i * TAU) / 7), 0.3 + (i % 2) * 0.03, 0.24 * Math.sin((i * TAU) / 7)], [0.235, 0.19, 0.235]);
      k.s('#fffdf6', [-0.03, 0.42, 0], [0.27, 0.17, 0.27]);
      k.pop();
    },
    pothat(k) {
      // somebody forgot to take the daisy out
      k.push(-0.03, 0.3, -0.05, 0, 1, -0.08, 0.13);
      disc(k, '#d07a52', [0, 0.16, 0], 0.31, 0.3, 1.22);
      disc(k, '#e08d62', [0, 0.31, 0], 0.415, 0.11, 1.04);
      disc(k, '#6b4a3a', [0, 0.35, 0], 0.37, 0.05);
      rod(k, '#5fa04e', [[0, 0.34, 0], [0.05, 0.5, 0.02], [0.02, 0.66, 0.06]], 0.024, 5);
      for (const s of [-1, 1]) k.add(GEO.sph(7, 5), '#74b85a', [s * 0.13, 0.42, 0.04], [0.13, 0.035, 0.065], [0, 0, s * 0.5]);
      daisy(k, '#ffffff', 0.02, 0.7, 0.09, 0.115, 0.1, -0.25);
      k.pop();
    },
    antennae(k) {
      k.t('#4a3a42', [0, 0.02, 0], [0.5, 0.5, 0.5], 0.06, Math.PI);
      for (const s of [-1, 1]) {
        rod(k, '#4a3a42', [[s * 0.17, 0.48, 0], [s * 0.2, 0.66, 0.03], [s * 0.3, 0.8, 0.1]], 0.018, 5);
        ball(k, '#ffcf3f', [s * 0.31, 0.83, 0.11], 0.075);
      }
    },
    starhat(k) {
      k.push(0, 0.25, -0.05, 0, 1, -0.12);
      k.add(GEO.sph(18, 6), '#3f4b94', [0, 0.0, 0], [0.67, 0.045, 0.64], [0, 0, 0], 'lit', 0);
      rod(k, '#4a58a8', [[0, 0, 0], [0, 0.18, 0], [0.02, 0.42, -0.02], [0.1, 0.63, -0.05], [0.27, 0.75, -0.06], [0.43, 0.69, -0.03]], [0.46, 0.4, 0.27, 0.165, 0.085, 0.03], 14);
      hoop(k, '#ffd766', 0.07, 0.445, 0.07, 1);
      k.shape('#ffe58f', star(0.1), 0.03, [0.47, 0.6, -0.03], [0, 0, 0.2], 'glow', 0.012);
      for (const [a, y, r] of [[0.5, 0.2, 0.05], [-0.55, 0.26, 0.042], [0, 0.4, 0.04], [2.2, 0.24, 0.05], [-2.1, 0.32, 0.045], [1.5, 0.36, 0.035]]) {
        const q = lerp(0.42, 0.24, (y - 0.16) / 0.28);
        turn(k, [Math.sin(a) * q, y, Math.cos(a) * q], a, -0.45);
        k.shape('#ffe58f', star(r), 0.012, [0, 0, 0], [0, 0, a], 'glow', 0.004);
        k.pop();
      }
      k.pop();
    },
    octohat(k) {
      const c = '#f28a9a',
        d = '#f9b9b4';
      k.s(c, [0, 0.42, -0.05], [0.42, 0.36, 0.4]);
      for (let i = 0; i < 8; i++) {
        const a = ((i + 0.5) * TAU) / 8,
          u = Math.cos(a) > 0 ? 0.12 : 0, // the ones in front keep out of your eyes
          q = (r, y, t = 0) => [Math.sin(a + t) * r, y, Math.cos(a + t) * r - 0.05];
        rod(k, c, [q(0.34, 0.33), q(0.5, 0.2 + u), q(0.585, 0.06 + u, 0.05), q(0.68, 0.08 + u, 0.16), q(0.67, 0.17 + u, 0.24)], [0.11, 0.1, 0.07, 0.05, 0.03], 7);
        for (const [r, y, t] of [[0.6, 0.18, 0], [0.665, 0.1, 0.05]]) bit(k, d, q(r * 0.97, y + u, t), 0.03);
      }
      for (const s of [-1, 1]) {
        bit(k, '#3a2f42', [s * 0.13, 0.47, 0.325], [0.042, 0.055, 0.025], [0, s * 0.3, 0]);
        bit(k, '#ffffff', [s * 0.13 + 0.015, 0.495, 0.35], 0.014, [0, 0, 0], 'glow');
        bit(k, '#ff6f86', [s * 0.225, 0.4, 0.3], [0.045, 0.028, 0.02], [0, s * 0.6, 0]);
      }
      k.t('#8a3a52', [0, 0.42, 0.348], 0.032, 0.25, Math.PI, [0, 0, Math.PI]);
      for (const [x, y, z] of [[-0.2, 0.67, 0.1], [0.17, 0.7, 0.05], [0.02, 0.62, 0.29]]) bit(k, d, [x, y, z], [0.055, 0.03, 0.05], [0.4, 0, -x]);
    },
    earmuffs(k) {
      k.t('#e9d3a8', [0, 0.0, -0.02], [0.535, 0.53, 0.5], 0.05, Math.PI);
      for (const s of [-1, 1]) {
        k.s('#e9d3a8', [s * 0.49, -0.04, 0], [0.07, 0.15, 0.15]);
        k.s('#ffffff', [s * 0.545, -0.05, 0], [0.12, 0.19, 0.19]);
        for (let i = 0; i < 6; i++) ball(k, i % 2 ? '#ffffff' : '#f3f6ff', [s * 0.575, -0.05 + Math.sin(i * 1.05) * 0.13, Math.cos(i * 1.05) * 0.13], 0.085);
      }
    },
    ribbon(k) {
      const c = '#e2475a',
        d = '#c23349';
      k.push(0.19, 0.44, 0.1, 0.3, 1.1, -0.3, -0.28);
      for (const s of [-1, 1]) {
        k.s(c, [s * 0.21, 0.05, 0], [0.2, 0.145, 0.085], [0, s * -0.25, s * 0.22]);
        ball(k, d, [s * 0.12, 0.03, 0.05], [0.09, 0.05, 0.05], [0, 0, s * 0.2]);
        k.add(GEO.cone(4), c, [s * 0.13, -0.11, -0.01], [0.09, 0.22, 0.03], [0, 0, s * 0.55]);
        for (const [x, y] of [[0.25, 0.1], [0.3, 0.0], [0.16, 0.12]]) bit(k, '#ffffff', [s * x, y, 0.082 - Math.abs(x - 0.21) * 0.3], [0.024, 0.024, 0.012]);
      }
      k.s(d, [0, 0.02, 0.05], [0.075, 0.085, 0.07]);
      k.pop();
    },
    deerstalker(k) {
      const c = '#a5764f',
        d = '#7d5438',
        l = '#cda06e';
      k.push(0, 0.02, -0.05, 0, 1, -0.16);
      const P = [[0.19, 0.52], [0.34, 0.47], [0.47, 0.35], [0.56, 0.19], [0.6, 0.02]];
      patches(k, P, 16, 5, (i, j) => [c, i % 4 === 0 ? l : d, mixc(c, d, 0.5)][(i % 2) + (j % 2)] || c, 0);
      k.s(c, [0, 0.42, 0], [0.42, 0.165, 0.38]);
      for (const s of [-1, 1]) {
        k.add(GEO.sph(12, 6), d, [0, 0.17, s * 0.55], [0.33, 0.04, 0.24], [s * 0.3, 0, 0], 'lit', 0);
        // flaps, tied up on top
        k.s(l, [s * 0.44, 0.33, 0], [0.07, 0.2, 0.2], [0, 0, s * 0.42]);
        ball(k, '#e2574c', [s * 0.09, 0.63, 0], [0.1, 0.065, 0.045], [0, 0, s * 0.35]);
      }
      ball(k, '#c23f3c', [0, 0.62, 0], 0.045);
      k.pop();
    },
    mushhat(k) {
      k.push(0, 0.26, -0.05, 0, 1, -0.13, 0.05);
      k.lathe('#e5484a', [[0.6, 0], [0.66, 0.05], [0.63, 0.17], [0.5, 0.32], [0.28, 0.42], [0, 0.45]], [0, -0.02, 0]);
      k.lathe('#fff1d8', [[0.3, 0.06], [0.45, -0.02], [0.6, -0.035], [0.655, 0.03]], [0, -0.02, 0]);
      for (const [a, v, r] of [[0.15, 0.62, 0.115], [-0.75, 0.75, 0.085], [1.0, 0.8, 0.09], [2.0, 0.62, 0.11], [-2.0, 0.66, 0.12], [3.0, 0.8, 0.1], [-0.4, 0.18, 0.09], [1.5, 0.28, 0.07]]) {
        const u = v * 1.35;
        bit(k, '#fffaf0', [Math.sin(a) * Math.sin(u) * 0.645, Math.cos(u) * 0.39 + 0.04, Math.cos(a) * Math.sin(u) * 0.645], [r, r * 0.35, r], [Math.cos(a) * u * 0.85, 0, -Math.sin(a) * u * 0.85]);
      }
      k.pop();
    },
    fishhat(k) {
      // a sou'wester: low in front, long at the back, tied under the chin
      const c = '#ffc92e',
        d = '#e9a81c';
      k.push(0, 0.17, -0.05, 0, 1, -0.2);
      k.add(new THREE.SphereGeometry(1, 16, 6, 0, TAU, 0, 1.5), c, [0, 0.04, 0], [0.5, 0.43, 0.49]);
      const g = new THREE.CylinderGeometry(1, 1.36, 0.12, 20, 1, true),
        q = g.attributes.position;
      for (let i = 0; i < q.count; i++)
        if (q.getY(i) < 0) {
          const z = q.getZ(i);
          if (z < 0) q.setZ(i, z * 1.42), q.setY(i, -0.06 + z * 0.17);
          else q.setY(i, 0.02);
        }
      g.computeVertexNormals();
      k.add(g, c, [0, 0.07, 0], [0.49, 1, 0.48], [0, 0, 0], 'lit', 0);
      const u = g.clone();
      u.index.array.reverse();
      u.attributes.normal.array.forEach((v, i, a) => (a[i] = -v));
      k.add(u, d, [0, 0.055, 0], [0.485, 1, 0.475], [0, 0, 0], 'lit', 0);
      hoop(k, d, 0.115, 0.485, 0.045, 0.98);
      for (const a of [0, Math.PI / 2, -Math.PI / 2]) k.push(0, 0.04, 0, a).t(d, [0, 0, 0], [0.5, 0.435, 0.5], 0.02, Math.PI / 2, [0, Math.PI / 2, 0]).pop();
      ball(k, d, [0, 0.475, 0], [0.05, 0.03, 0.05]);
      k.pop();
      for (const s of [-1, 1]) rod(k, '#fff1cf', [[s * 0.49, 0.1, 0.0], [s * 0.45, -0.22, 0.1], [s * 0.24, -0.41, 0.21], [0, -0.45, 0.25]], 0.017, 4);
    },
  };

  const face = {
    specs: (k) => specs(k, '#7a4f35', round(0.112), 0.018),
    starspecs: (k) => specs(k, '#ffcf3f', star(0.158, 0.66), 0.021),
    heartspecs: (k) => specs(k, '#f0527a', heart(0.135), 0.021),
    tache(k) {
      for (const s of [-1, 1]) rod(k, '#6a463a', [[s * 0.005, -0.125, 0.45], [s * 0.09, -0.15, 0.452], [s * 0.18, -0.135, 0.428], [s * 0.245, -0.07, 0.4], [s * 0.225, -0.035, 0.405]], [0.036, 0.046, 0.034, 0.02, 0.01], 7);
    },
    snorkel(k, D, far) {
      const y = far && far(0.55, 0.28, 0.08) > 0.6 ? 0.38 : 0; // shorter under a wide brim
      const c = '#22a7b5';
      rod(k, c, [[0, 0.14, 0.455], [0.2, 0.145, 0.425], [0.335, 0.08, 0.335], [0.335, -0.06, 0.335], [0.2, -0.115, 0.42], [0.06, -0.06, 0.47], [-0.06, -0.06, 0.47], [-0.2, -0.115, 0.42], [-0.335, -0.06, 0.335], [-0.335, 0.08, 0.335], [-0.2, 0.145, 0.425], [0, 0.14, 0.455]], 0.034, 6);
      for (const s of [-1, 1]) rod(k, '#1d7f92', [[s * 0.34, 0.01, 0.33], [s * 0.47, 0.03, 0.15], [s * 0.47, 0.05, -0.12], [s * 0.2, 0.08, -0.5], [0, 0.08, -0.52]], 0.026, 4);
      rod(k, '#ff8a4a', [[0.12, -0.27, 0.41], [0.36, -0.28, 0.36], [0.54, -0.14, 0.2], [0.56, 0.2 - y * 0.6, 0.1], [0.55, 0.52 - y, 0.06]], [0.035, 0.04, 0.042, 0.042, 0.042], 7);
      rod(k, '#ffffff', [[0.557, 0.36 - y, 0.08], [0.552, 0.46 - y, 0.07]], 0.047, 7);
    },
    longscarf(k, D) {
      const b = D.on('body', null, 1),
        A = '#e2574c',
        B = '#fff1d0';
      b.t(A, [0, 0.83, 0.01], [0.27, 0.265, 0.25], 0.36, TAU, FLAT);
      b.t(B, [0, 0.765, 0.015], [0.285, 0.275, 0.2], 0.24, TAU, FLAT);
      // one end in front, a very long one down the back
      for (const [x, z, n, w] of [[0.13, 1, 4, 0], [-0.1, -1, 7, 0]])
        for (let i = 0; i < n; i++) {
          const y = 0.76 - i * 0.075;
          b.x(i % 2 ? B : A, [x + i * 0.006, y, z * (0.265 + wide(y, SHORT) * 0.25 + (z < 0 ? i * 0.018 : 0.02))], 0.165, 0.08, 0.06, 0.02, [z * -0.18, 0, 0]);
        }
    },
  };

  const DENIM = '#5f8fc4';
  const top = {
    bakercoat: {
      c: '#fffaf0',
      cuff: '#f08a9c',
      leg: '#8a7a86',
      paint(b) {
        hoop(b, '#f08a9c', 0.285, 0.325, 0.07);
        buttons(b, '#f08a9c', [0.4, 0.52, 0.64], SHORT, [-0.36, 0.36], 0.034);
        b.t('#f08a9c', [0, 0.84, 0.01], [0.19, 0.18, 0.2], 0.28, TAU, FLAT);
        for (const s of [-1, 1]) ball(b, '#f08a9c', [s * 0.055, 0.755, 0.225], [0.05, 0.075, 0.03], [-0.3, 0, s * 0.5]);
        ball(b, '#d96a80', [0, 0.795, 0.215], 0.036);
      },
    },
    dungarees: {
      c: '#ffd873',
      cuff: '#fff3c4',
      leg: DENIM,
      paint(b) {
        const P = SHORT;
        b.lathe(DENIM, [[0, 0], [0.31, 0.005], [0.362, 0.14], [0.34, 0.29], [0.325, 0.3]], [0, 0.235, 0], [1, 1, 0.91]);
        hoop(b, mixc(DENIM, '#ffffff', 0.25), 0.525, 0.335, 0.045, 0.91);
        b.add(new THREE.CylinderGeometry(0.262, 0.345, 0.21, 9, 1, true, -0.68, 1.36), DENIM, [0, 0.61, 0], [1, 1, 0.92]);
        for (const s of [-1, 1]) {
          rod(b, DENIM, [on(0.7, s * 0.55, 0.012), [s * 0.17, 0.83, 0.12], [s * 0.17, 0.84, -0.06], on(0.68, Math.PI - s * 0.4, 0.012), on(0.52, Math.PI - s * 0.15, 0.015)], 0.03, 5);
          bit(b, '#ffffff', on(0.69, s * 0.55, 0.03), [0.034, 0.034, 0.02]);
        }
        b.x(mixc(DENIM, '#ffffff', 0.2), [0, 0.5, 0.33], 0.2, 0.13, 0.04, 0.03, [-0.05, 0, 0]);
        daisy(b, '#ffffff', 0.02, 0.61, 0.335, 0.04, 0, -0.1);
        rod(b, '#5fa04e', [[0.02, 0.6, 0.325], [0.01, 0.53, 0.33]], 0.01, 4);
      },
    },
    beetop: {
      c: '#ffcf3f',
      cuff: '#4a3a42',
      leg: '#4a3a42',
      paint(b) {
        for (const y of [0.3, 0.46, 0.62]) {
          const r = wide(y, SHORT);
          b.lathe('#4a3a42', [[wide(y - 0.04, SHORT) + 0.002, -0.04], [r + 0.012, 0], [wide(y + 0.04, SHORT) + 0.002, 0.04]], [0, y, 0], [1, 1, 0.9]);
        }
        for (let i = 0; i < 9; i++) ball(b, i % 2 ? '#fff6d8' : '#ffffff', [Math.sin((i * TAU) / 9) * 0.19, 0.835, Math.cos((i * TAU) / 9) * 0.18], 0.082);
      },
    },
    nordic: {
      c: '#c9434d',
      cuff: '#ffffff',
      leg: '#4f5f85',
      paint(b) {
        const W = '#fff8ec';
        hoop(b, W, 0.28, 0.32, 0.08);
        b.t('#c9434d', [0, 0.85, 0], [0.18, 0.17, 0.18], 0.36, TAU, FLAT);
        for (let i = 0; i < 18; i++) {
          const a = (i * TAU) / 18;
          bit(b, W, on(0.62 + (i % 2) * 0.045, a, 0.003), [0.03, 0.03, 0.014], [0, a, 0]);
          bit(b, W, on(0.36, a, 0.003), [0.02, 0.02, 0.012], [0, a, 0]);
        }
        // snowflakes, front and back
        for (const a of [0, 1.05, -1.05, 2.1, -2.1, Math.PI]) {
          const p = on(0.485, a, 0.006);
          turn(b, p, a, -0.12);
          for (let i = 0; i < 3; i++) b.x(W, [0, 0, 0], 0.13, 0.02, 0.012, 0.005, [0, 0, (i * Math.PI) / 3]);
          for (let i = 0; i < 6; i++) bit(b, W, [Math.cos((i * TAU) / 6 + 0.52) * 0.045, Math.sin((i * TAU) / 6 + 0.52) * 0.045, 0], [0.013, 0.013, 0.008]);
          b.pop();
        }
      },
    },
    granapron: {
      c: '#c86a86',
      cuff: '#fff3e0',
      leg: 0,
      long: 1,
      paint(b) {
        // a faded rose dress, and over it the cream apron with one patched pocket
        b.add(new THREE.CylinderGeometry(0.235, 0.425, 0.42, 14, 1, true, -0.85, 1.7), '#fff6e2', [0, 0.47, 0.014], [1.02, 1, 0.97], [0, 0, 0], 'lit', 0.08);
        ball(b, '#fff6e2', [0, 0.74, 0.17], [0.13, 0.11, 0.06]);
        hoop(b, '#4aa3a8', 0.665, 0.262, 0.06);
        for (let i = 0; i < 9; i++) bit(b, '#ffffff', [Math.sin(-0.8 + i * 0.2) * 0.425, 0.275, Math.cos(-0.8 + i * 0.2) * 0.41], [0.05, 0.035, 0.03]);
        ball(b, '#4aa3a8', [0.14, 0.45, 0.335], [0.085, 0.075, 0.025], [-0.3, 0.35, 0]);
        ball(b, '#ffd24d', [0.145, 0.46, 0.355], [0.03, 0.03, 0.02], [-0.3, 0.35, 0]);
        for (const s of [-1, 1]) ball(b, '#fff6e2', [s * 0.07, 0.62, -0.27], [0.085, 0.05, 0.03], [0, 0, s * 0.4]);
      },
    },
    picnicdress: {
      c: '#fffaf2',
      cuff: '#e2475a',
      leg: 0, // bare legs
      long: 1,
      paint(b) {
        const P = [[0.215, 0.445], [0.3, 0.435], [0.5, 0.35], [0.58, 0.32]];
        patches(b, P, 24, 6, (i, j) => (i % 2 && j % 2 ? '#e2475a' : i % 2 || j % 2 ? '#f6a3a6' : '#fffaf2'), 0.014);
        hoop(b, '#ffffff', 0.215, 0.44, 0.045);
        hoop(b, '#e2475a', 0.575, 0.318, 0.085);
        for (const s of [-1, 1]) ball(b, '#e2475a', [s * 0.08, 0.565, 0.32], [0.085, 0.06, 0.035], [0, s * 0.3, s * 0.3]);
        ball(b, '#c23349', [0, 0.57, 0.335], 0.035);
        for (let i = 0; i < 12; i++) bit(b, '#ffffff', [Math.sin((i * TAU) / 12) * 0.185, 0.85, Math.cos((i * TAU) / 12) * 0.175], [0.062, 0.035, 0.062]);
      },
    },
    trench: {
      c: '#cfa877',
      cuff: '#a87d50',
      leg: '#5a5560',
      long: 1,
      paint(b) {
        const d = '#a87d50';
        hoop(b, d, 0.24, 0.425, 0.035);
        rod(b, d, [on(0.24, 0.04, 0.005, LONG), on(0.4, 0.05, 0.007, LONG), on(0.7, 0.05, 0.007, LONG)], 0.011, 4);
        buttons(b, '#6b4a34', [0.33, 0.44, 0.64], LONG, [-0.28, 0.34], 0.032);
        hoop(b, d, 0.55, 0.337, 0.085);
        b.x('#ffd766', [0.0, 0.55, 0.325], 0.11, 0.09, 0.03, 0.015);
        b.x(d, [0, 0.55, 0.34], 0.055, 0.045, 0.02, 0.008);
        // a big turned-up collar
        b.add(new THREE.CylinderGeometry(0.29, 0.19, 0.16, 14, 1, true, 0.55, TAU - 1.1), mixc('#cfa877', '#ffffff', 0.15), [0, 0.855, -0.015], [1, 1, 0.95], [0.1, 0, 0], 'lit', 0);
        const g = new THREE.CylinderGeometry(0.28, 0.18, 0.155, 14, 1, true, 0.55, TAU - 1.1);
        g.index.array.reverse();
        g.attributes.normal.array.forEach((v, i, a) => (a[i] = -v));
        b.add(g, d, [0, 0.855, -0.015], [1, 1, 0.95], [0.1, 0, 0], 'lit', 0);
        for (const s of [-1, 1]) {
          b.add(GEO.cone(4), mixc('#cfa877', '#ffffff', 0.15), [s * 0.105, 0.735, 0.235], [0.085, 0.17, 0.025], [-0.32, s * 0.3, Math.PI + s * 0.35]);
          b.x(d, on(0.4, s * 0.85, 0.01, LONG), 0.14, 0.035, 0.03, 0.012, [0, s * 0.85, 0]);
        }
      },
    },
    leaftunic: {
      c: '#7fb35c',
      cuff: '#cfe59a',
      leg: '#8a6a4c',
      paint(b) {
        const G = ['#6aa04e', '#8fc268', '#578a45'];
        for (let j = 0; j < 2; j++)
          for (let i = 0; i < 11; i++) {
            const a = ((i + j / 2) * TAU) / 11;
            leaf(b, G[(i + j) % 3], on(0.3 + j * 0.1, a, 0.035 - j * 0.005), 0.115, 0.13, [-0.3, a, 0, 'YXZ']);
          }
        rod(b, '#8a5f3e', Array.from({ length: 13 }, (_, i) => on(0.52, (i * TAU) / 12, 0.02)), 0.028, 5);
        for (const s of [-1, 1]) ball(b, '#d9483f', [s * 0.045 + 0.1, 0.49 - (s > 0 ? 0.03 : 0), 0.335], 0.045);
        for (let i = 0; i < 9; i++) {
          const a = (i * TAU) / 9;
          leaf(b, G[i % 3], [Math.sin(a) * 0.2, 0.8, Math.cos(a) * 0.185], 0.085, 0.1, [-0.75, a, 0, 'YXZ']);
        }
      },
    },
    fishcoat: {
      c: '#ffc92e',
      cuff: '#e9a81c',
      leg: '#3f5f8f',
      paint(b) {
        const c = '#ffc92e',
          d = '#e9a81c';
        // an oilskin that stands out a little at the hem
        b.lathe(c, [[0.4, 0], [0.405, 0.02], [0.355, 0.2], [0.3, 0.36]], [0, 0.255, 0], [1, 1, 0.92]);
        b.lathe(d, [[0.3, 0.05], [0.4, 0]], [0, 0.255, 0], [1, 1, 0.92]);
        const P = [[0.25, 0.41], [0.455, 0.36], [0.62, 0.305], [0.82, 0.215], [0.9, 0.13]];
        rod(b, d, [on(0.27, 0, 0.004, P), on(0.45, 0, 0.004, P), on(0.62, 0, 0.004, P), on(0.77, 0, 0.004, P)], 0.02, 4);
        for (const y of [0.39, 0.53, 0.67]) {
          const p = on(y, 0, 0.022, P);
          rod(b, '#8a5a3c', [[-0.075, y, p[2] - 0.012], [0.075, y, p[2] - 0.012]], [0.016, 0.022], 5);
          rod(b, '#fff1cf', [[-0.1, y + 0.012, p[2] - 0.022], [0, y + 0.012, p[2]], [0.02, y - 0.012, p[2]], [-0.1, y - 0.012, p[2] - 0.022]], 0.009, 4);
        }
        for (const s of [-1, 1]) b.x(d, on(0.4, s * 0.72, 0.012, P), 0.15, 0.045, 0.035, 0.015, [-0.15, s * 0.72, 0]);
        b.t(c, [0, 0.845, 0], [0.205, 0.195, 0.21], 0.32, TAU, FLAT);
        b.t('#4f86b8', [0, 0.89, 0], [0.16, 0.15, 0.16], 0.3, TAU, FLAT);
      },
    },
  };

  /* shoes: painted from the knee, where the ground is at -.22 */
  const G = -0.22,
    shaft = (k, c, y0, y1, r, t = 1.08) => disc(k, c, [0, (y0 + y1) / 2, 0], r, y1 - y0, t, 10),
    sole = (k, s, c, w = 0.124, d = 0.176) => ball(k, c, [0, G + 0.012, 0.056], [w, 0.028, d], [0, s * 0.18, 0]);
  const feet = {
    clogs: {
      c: '#e0a566',
      paint(k, s) {
        ball(k, '#e0a566', [s * 0.035, G + 0.09, 0.2], [0.07, 0.06, 0.09], [-0.7, 0, 0]);
        ball(k, '#4b5a7a', [0, G + 0.155, 0.01], [0.09, 0.03, 0.09]);
        k.push(s * 0.012, G + 0.148, 0.115, s * 0.2, 1, -1.0);
        for (let i = 0; i < 5; i++) bit(k, '#e2574c', [Math.cos((i * TAU) / 5) * 0.03, Math.sin((i * TAU) / 5) * 0.03, 0], [0.022, 0.022, 0.012]);
        bit(k, '#ffd24d', [0, 0, 0.006], [0.018, 0.018, 0.012]);
        k.pop();
      },
    },
    wellies: {
      c: '#4f9a5a',
      paint(k, s) {
        sole(k, s, '#ffe08a');
        shaft(k, '#4f9a5a', -0.16, 0.0, 0.108);
        k.t('#7fc47a', [0, 0.0, 0], 0.115, 0.17, TAU, FLAT);
        for (const [x, y, z] of [[0.1, -0.08, 0.05], [-0.09, -0.05, 0.065], [0.03, -0.1, 0.108]]) bit(k, '#ffffff', [x, y, z], 0.02);
      },
    },
    moonboots: {
      c: '#d9deee',
      fs: [0.14, 0.1, 0.185],
      paint(k, s) {
        sole(k, s, '#5a66a8', 0.142, 0.19);
        for (const [y, r] of [[-0.1, 0.13], [-0.02, 0.138]]) k.s('#e8ecf8', [0, y, 0], [r, 0.058, r]);
        k.t('#5a66a8', [0, -0.062, 0], 0.122, 0.12, TAU, FLAT);
        k.push(s * 0.12, -0.05, 0.05, s * 1.1);
        k.shape('#ffe58f', star(0.05), 0.014, [0, 0, 0.012], [0, 0, 0], 'glow', 0.004);
        k.pop();
      },
    },
    flippers: {
      c: '#ff8a4a',
      paint(k, s) {
        k.push(0, G, 0.1, s * 0.3);
        k.shape('#ff8a4a', [[-0.075, 0], [0.075, 0], [0.165, 0.33], [0.09, 0.375], [0.05, 0.35], [0, 0.39], [-0.05, 0.35], [-0.09, 0.375], [-0.165, 0.33]], 0.022, [0, 0.026, 0], [Math.PI / 2 - 0.05, 0, 0], undefined, 0.012);
        for (const x of [-1, 0, 1]) rod(k, '#ffb27a', [[x * 0.045, 0.05, 0.03], [x * 0.105, 0.06, 0.34]], 0.013, 4);
        k.pop();
        k.t('#22a7b5', [0, G + 0.1, -0.02], 0.1, 0.2, TAU, [Math.PI / 2 + 0.3, 0, 0]);
      },
    },
    snowboots: {
      c: '#9a6545',
      fs: [0.13, 0.092, 0.178],
      paint(k, s) {
        sole(k, s, '#5f4436', 0.133, 0.185);
        shaft(k, '#9a6545', -0.15, -0.01, 0.112);
        for (let i = 0; i < 8; i++) ball(k, i % 2 ? '#ffffff' : '#f6efe4', [Math.cos((i * TAU) / 8) * 0.1, 0.0, Math.sin((i * TAU) / 8) * 0.1], [0.058, 0.055, 0.058]);
        for (const y of [-0.06, -0.105]) k.x('#ffe08a', [0, y, 0.108 - (y + 0.06) * 0.3], 0.1, 0.017, 0.02, 0.006);
        for (const q of [-1, 1]) rod(k, '#ffffff', [[q * 0.02, 0.0, 0.14], [q * 0.05, -0.05, 0.17]], [0.012, 0.03], 5);
      },
    },
    sandals: {
      c: '#f6cba6',
      fs: [0.105, 0.07, 0.155],
      paint(k, s) {
        k.push(0, 0, 0, s * 0.18);
        k.x('#c98a55', [0, G + 0.018, 0.055], 0.225, 0.045, 0.36, 0.022);
        k.t('#e2475a', [0, G + 0.045, 0.125], [0.112, 0.09, 0.2], 0.17, Math.PI, [-0.15, 0, 0]);
        k.t('#e2475a', [0, G + 0.13, -0.005], 0.088, 0.17, TAU, [Math.PI / 2 + 0.15, 0, 0]);
        daisy(k, '#ffffff', 0, G + 0.14, 0.15, 0.03, 0, -0.9);
        k.pop();
      },
    },
    brogues: {
      c: '#fff1d8',
      paint(k, s) {
        sole(k, s, '#5a3a2c');
        k.push(0, 0, 0, s * 0.18);
        ball(k, '#8a5337', [0, G + 0.07, 0.15], [0.108, 0.068, 0.088]);
        ball(k, '#8a5337', [0, G + 0.085, -0.055], [0.108, 0.078, 0.075]);
        for (const z of [0.045, 0.085]) k.x('#5a3a2c', [0, G + 0.158 - z * 0.12, z], 0.07, 0.014, 0.014, 0.005, [0.2, 0, 0]);
        k.pop();
        k.t('#e2574c', [0, G + 0.15, 0], 0.095, 0.16, TAU, FLAT);
      },
    },
    bunnies: {
      c: '#ffc1cf',
      fs: [0.14, 0.105, 0.18],
      paint(k, s) {
        k.push(0, G, 0.05, s * 0.18);
        k.t('#fff4f4', [0, 0.155, -0.05], 0.09, 0.32, TAU, FLAT);
        for (const q of [-1, 1]) {
          k.add(GEO.sph(8, 5), '#ffc1cf', [q * 0.06, 0.235, 0.05], [0.038, 0.115, 0.028], [-0.35, 0, -q * 0.25]);
          bit(k, '#ff8fa8', [q * 0.061, 0.235, 0.073], [0.02, 0.08, 0.014], [-0.35, 0, -q * 0.25]);
          bit(k, '#3a2f42', [q * 0.05, 0.12, 0.16], [0.016, 0.022, 0.012]);
        }
        bit(k, '#ff6f8e', [0, 0.095, 0.182], [0.018, 0.013, 0.012]);
        ball(k, '#ffffff', [0, 0.09, -0.17], 0.05);
        k.pop();
      },
    },
    fishboots: {
      c: '#3f6f8f',
      paint(k, s) {
        sole(k, s, '#e2574c');
        shaft(k, '#3f6f8f', -0.16, 0.0, 0.112);
        shaft(k, '#ffc92e', -0.045, 0.02, 0.128, 1.05);
        k.t('#e2574c', [0, -0.15, 0], 0.105, 0.13, TAU, FLAT);
        k.x('#ffc92e', [0, -0.09, 0.108], 0.035, 0.07, 0.02, 0.008);
      },
    },
  };

  const WICKER = '#d6a563',
    weave = (k, x, y, z, w, h, d, c = WICKER) => {
      // a basket: bands of cane, light and dark by turns
      const n = Math.max(3, Math.round(h / 0.062));
      for (let j = 0; j < n; j++) k.x(j % 2 ? c : mixc(c, '#7d4f2c', 0.28), [x, y + (j + 0.5) * (h / n), z], w + (j / n) * 0.05, h / n + 0.012, d + (j / n) * 0.04, 0.05);
    };
  // a wing or cape hangs on its own joint, so that it can move (OWN.you in models.js)
  const back = {
    breadbag(D, b) {
      straps(b, '#8a5f3e');
      weave(b, 0, 0.36, -0.44, 0.4, 0.32, 0.23);
      rod(b, '#9a6a3e', [[-0.23, 0.69, -0.31], [0.23, 0.69, -0.31], [0.23, 0.69, -0.57], [-0.23, 0.69, -0.57], [-0.23, 0.69, -0.31]], 0.024, 5);
      b.s('#fff6e2', [0, 0.69, -0.44], [0.2, 0.04, 0.115]);
      for (const [x, h, r, z] of [[-0.12, 0.28, 0.22, -0.48], [0.02, 0.36, -0.06, -0.45], [0.14, 0.26, -0.3, -0.49]]) {
        b.push(x, 0.68, z, 0, 1, -0.34, r); // away from long hair
        rod(b, '#d8934a', [[0, -0.12, 0], [0, 0, 0], [0, h * 0.6, 0], [0, h, 0]], [0.06, 0.07, 0.066, 0.03], 8);
        for (let i = 0; i < 3; i++) b.add(GEO.sph(6, 4), '#f7d79c', [0, 0.05 + (i * h) / 3.6, -0.058], [0.04, 0.012, 0.018], [0, 0, 0.5], 'lit', 0);
        b.pop();
      }
    },
    beewings(D, b) {
      for (const i of [0, 1]) {
        const s = i ? 1 : -1,
          k = D.bone('wing' + i, 'body', s * 0.07, 0.66 - D.o.hip, -0.27).on('wing' + i),
          w = (c, x, y, a, h, z, r) => k.add(GEO.sph(10, 6), c, [s * x, y, 0], [a, h, z], [0, 0, s * r], 'lit', 0);
        w('#d5f0f4', 0.36, 0.2, 0.36, 0.2, 0.018, 0.5);
        w('#f2fdff', 0.37, 0.205, 0.29, 0.145, 0.026, 0.5);
        w('#d5f0f4', 0.25, -0.08, 0.24, 0.145, 0.018, -0.3);
        w('#f2fdff', 0.255, -0.082, 0.185, 0.1, 0.026, -0.3);
        rod(k, '#a9d6df', [[0, 0, 0.0], [s * 0.3, 0.17, 0.0], [s * 0.6, 0.33, 0.0]], [0.022, 0.016, 0.01], 4);
      }
      for (const s of [-1, 1]) rod(b, '#4a3a42', [[s * 0.05, 0.66, -0.27], [s * 0.2, 0.8, -0.1], [s * 0.21, 0.78, 0.1]], 0.018, 4);
    },
    starcape(D, b) {
      cape(D, b, '#3f4b94', '#7a68c0', (k, at) => {
        const r = rng(4);
        for (let i = 0; i < 13; i++) {
          const [p, a] = at((((i * 5) % 13) + 0.5) / 13, 0.18 + r() * 0.72);
          k.push(...p, a);
          k.shape('#ffe58f', star(0.026 + (i % 3) * 0.014), 0.008, [0, 0, 0.008], [-0.2, 0, i], 'glow', 0.003);
          k.pop();
        }
      });
      b.push(0, 0.79, 0.245, 0, 1, -0.3);
      b.shape('#ffd766', star(0.075), 0.025, [0, 0, 0], [0, 0, 0], 'glow', 0.01);
      b.pop();
    },
    leafcape(D, b) {
      const C = ['#c9553a', '#e8913f', '#f0b94a', '#a8b04c'];
      cape(D, b, '#b5653a', '#8a5138', (k, at) => {
        for (let j = 5; j >= 0; j--)
          for (let i = 0, n = 6 + (j >> 1); i < n; i++) {
            const [p, a] = at((i + (j % 2 ? 0.8 : 0.3)) / (n + 0.1), 0.06 + j * 0.175);
            turn(k, p, a, -0.16);
            leaf(k, C[(i * 3 + j) % 4], [0, -0.03, 0.02 - j * 0.002], 0.075 + j * 0.007, 0.1 + j * 0.005, [0, 0, ((i * 7 + j) % 5) * 0.09 - 0.18]);
            k.pop();
          }
      });
      ball(b, '#8a5a3c', [0, 0.79, 0.24], [0.05, 0.055, 0.045]);
      ball(b, '#6b4230', [0, 0.825, 0.235], [0.056, 0.03, 0.05]);
    },
    turtleshell(D, b) {
      straps(b, '#7a5a3e');
      b.push(0, 0.55, -0.29, Math.PI, 1, 0.1);
      b.s('#f0dca4', [0, 0, 0.02], [0.335, 0.375, 0.09]);
      b.s('#4f9a6a', [0, 0, 0.05], [0.305, 0.345, 0.215]);
      const plate = (x, y, r, c) => {
        const q = Math.sqrt(Math.max(0, 1 - (x / 0.305) ** 2 - (y / 0.345) ** 2));
        b.add(GEO.cyl(0.72, 6), c, [x, y, 0.05 + 0.213 * q], [r, 0.045, r], [Math.PI / 2 - y * 1.7, 0, -x * 1.9], 'lit', 0);
      };
      plate(0, 0.0, 0.105, '#8fd08a');
      for (let i = 0; i < 6; i++) plate(Math.sin((i * TAU) / 6) * 0.17, Math.cos((i * TAU) / 6) * 0.195, 0.082, i % 2 ? '#7cc07e' : '#6bb274');
      b.pop();
    },
    hamper(D, b) {
      straps(b, '#c23349');
      weave(b, 0, 0.36, -0.455, 0.46, 0.27, 0.26, '#e2b878');
      // the cloth hangs out under the lid
      for (let i = 0; i < 9; i++) for (const y of [0, 1]) b.x((i + y) % 2 ? '#e2475a' : '#fffaf2', [-0.224 + i * 0.056, 0.62 - y * 0.05, -0.597], 0.057, 0.052, 0.018, 0.004);
      b.x('#c98f56', [0, 0.665, -0.455], 0.54, 0.055, 0.32, 0.03);
      b.t('#a9714f', [0, 0.69, -0.455], [0.13, 0.1, 0.13], 0.16, Math.PI);
      b.x('#8a5a3c', [0, 0.56, -0.615], 0.06, 0.13, 0.02, 0.01);
      ball(b, '#ffd766', [0, 0.52, -0.628], 0.024);
      rod(b, '#7fb35c', [[0.17, 0.69, -0.47], [0.19, 0.81, -0.51], [0.195, 0.9, -0.54]], [0.06, 0.055, 0.024], 8);
      rod(b, '#e2574c', [[0.195, 0.9, -0.54], [0.197, 0.935, -0.55]], 0.03, 6);
    },
    satchel(D, b) {
      sash(b, '#7a4a30');
      b.push(0.05, 0.46, -0.4, 0, 1.12, 0, 0.05);
      b.x('#a86a42', [0, 0, 0], 0.42, 0.3, 0.15, 0.06);
      b.x('#8f5535', [0, 0.05, -0.025], 0.435, 0.21, 0.14, 0.05);
      for (const s of [-1, 1]) {
        b.x('#6a3f28', [s * 0.12, -0.03, -0.095], 0.045, 0.17, 0.02, 0.008);
        b.x('#ffd766', [s * 0.12, -0.08, -0.105], 0.055, 0.045, 0.018, 0.008);
      }
      // a magnifying glass looks out
      b.push(-0.1, 0.2, 0.01, 0, 1, -0.3, 0.3);
      b.t('#ffd766', [0, 0.1, 0], 0.101, 0.15);
      b.add(GEO.cyl(1, 14), '#c9ecf4', [0, 0.1, 0], [0.085, 0.014, 0.085], FLAT, 'lit', 0);
      rod(b, '#6a3f28', [[0, 0.02, 0], [0, -0.1, 0]], 0.022, 5);
      b.pop();
      b.x('#fff6e2', [0.09, 0.17, 0.02], 0.13, 0.13, 0.02, 0.006, [0, 0, -0.12]);
      b.pop();
    },
    fishbag(D, b) {
      sash(b, '#8a5a3c');
      b.push(0.02, 0.3, -0.43, 0, 1.08);
      const P = [[0.17, 0], [0.225, 0.03], [0.255, 0.13], [0.235, 0.24], [0.2, 0.33]];
      b.lathe('#dcb072', [[0, 0], ...P], [0, 0, 0], [1, 1, 0.68]);
      for (const y of [0.05, 0.12, 0.19, 0.26]) b.t('#b07c46', [0, y, 0], [lerp(0.25, 0.235, y * 3), lerp(0.25, 0.235, y * 3) * 0.68, 0.16], 0.05, TAU, FLAT);
      for (let i = 0; i < 10; i++) {
        const a = Math.PI / 2 + (i + 0.5) * (Math.PI / 10);
        rod(b, '#c08a50', P.slice(1).map(([r, y]) => [Math.cos(a + Math.PI / 2) * (r + 0.004), y, Math.sin(a + Math.PI / 2) * (r + 0.004) * 0.68]), 0.009, 3);
      }
      b.s('#c99a5c', [0, 0.335, 0], [0.225, 0.045, 0.155]);
      b.x('#8a5a3c', [0, 0.28, -0.155], 0.07, 0.17, 0.03, 0.012);
      ball(b, '#ffd766', [0, 0.22, -0.175], 0.026);
      // today's catch is a little too long
      b.push(0.13, 0.36, -0.03, 0.5, 1, -0.35, -0.5);
      rod(b, '#5fa9cf', [[0, -0.05, 0], [0, 0.1, 0], [0, 0.2, 0]], [0.075, 0.06, 0.024], 8);
      for (const s of [-1, 1]) b.add(GEO.sph(7, 4), '#3f86b8', [s * 0.06, 0.275, 0], [0.04, 0.095, 0.018], [0, 0, -s * 0.65], 'lit', 0);
      b.pop();
      b.pop();
    },
  };
  // a cloth from the shoulders to the knees; f paints on it: at(across 0..1, down 0..1) gives a point and the way it faces
  function cape(D, b, c, inner, f) {
    const k = D.bone('cape', 'body', 0, 0.82 - D.o.hip, -0.1).on('cape'),
      SPAN = 3.5,
      form = (u, v, out = 0) => {
        const a = Math.PI + (u - 0.5) * SPAN * (1 - 0.1 * v),
          r = lerp(0.2, 0.47, v ** 0.75) + Math.cos(u * TAU * 4) * 0.022 * v + out;
        return [[Math.sin(a) * r, 0.02 - v * 0.6, Math.cos(a) * r * 0.92 + 0.08], a];
      };
    for (const side of [1, -1]) {
      const nu = 28,
        nv = 6,
        P = [],
        I = [],
        g = new THREE.BufferGeometry();
      for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) P.push(...form(i / nu, j / nv, side > 0 ? 0.008 : -0.008)[0]);
      for (let j = 0; j < nv; j++)
        for (let i = 0; i < nu; i++) {
          const q = j * (nu + 1) + i,
            t = [q, q + nu + 1, q + 1, q + 1, q + nu + 1, q + nu + 2];
          I.push(...(side > 0 ? t : t.reverse()));
        }
      g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
      g.setIndex(I);
      g.computeVertexNormals();
      k.add(g, side > 0 ? c : inner, [0, 0, 0], 1, [0, 0, 0], 'lit', side > 0 ? 0.1 : 0);
    }
    b.t(c, [0, 0.83, 0], [0.215, 0.205, 0.22], 0.26, TAU, FLAT);
    f(k, (u, v) => form(u, v, 0.012));
  }
  /* how far out a hat reaches, seen from the middle of the head: hair stays below that, ears grow out of it (or beside it).
     id: remembered per hat. paint(kit) draws it. Gives far(x, y, z): the distance in that direction, 0 where there is no hat; with low the least of what is near */
  const SHELLS = {},
    NU = 72,
    NV = 36;
  function shell(id, paint) {
    if (SHELLS[id]) return SHELLS[id];
    const k = new Kit(),
      R = new Float32Array(NU * NV),
      ray = new THREE.Ray(),
      T = [0, 1, 2].map(() => new THREE.Vector3()),
      mid = new THREE.Vector3(),
      hit = new THREE.Vector3();
    paint(k);
    for (const { p, i } of Object.values(k.b))
      for (let n = 0; n < i.length; n += 3) {
        T.forEach((v, j) => v.fromArray(p, i[n + j] * 3));
        mid.set(0, 0, 0);
        for (const v of T) mid.addScaledVector(v, 1 / 3);
        const wide = Math.max(...T.map((v) => v.angleTo(mid))) + 0.01,
          pit = Math.asin(clamp(mid.y / (mid.length() || 1), -1, 1)),
          yaw = Math.atan2(mid.x, mid.z),
          v0 = Math.max(0, Math.floor(((pit - wide) / Math.PI + 0.5) * NV)),
          v1 = Math.min(NV - 1, Math.floor(((pit + wide) / Math.PI + 0.5) * NV)),
          rim = Math.abs(pit) + wide,
          span = rim > 1.5 ? Math.PI : Math.min(Math.PI, wide / Math.cos(rim)),
          u0 = Math.floor(((yaw - span) / TAU) * NU),
          u1 = Math.min(u0 + NU - 1, Math.floor(((yaw + span) / TAU) * NU));
        for (let v = v0; v <= v1; v++)
          for (let u = u0; u <= u1; u++) {
            const a = ((u + 0.5) / NU) * TAU,
              e = ((v + 0.5) / NV - 0.5) * Math.PI;
            ray.direction.set(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e));
            if (ray.intersectTriangle(T[0], T[1], T[2], false, hit)) {
              const q = v * NU + ((u + NU * 2) % NU);
              R[q] = Math.max(R[q], hit.length());
            }
          }
      }
    // the least of what is around, for hair: it stays under the seams too
    const L = R.map((r, q) => {
      if (r)
        for (const v of [-1, 0, 1])
          for (const u of [-1, 0, 1]) {
            const o = R[clamp(((q / NU) | 0) + v, 0, NV - 1) * NU + (((q % NU) + u + NU) % NU)];
            if (o) r = Math.min(r, o);
          }
      return r;
    });
    return (SHELLS[id] = (x, y, z, low) => {
      const u = Math.floor((Math.atan2(x, z) / TAU + 1) * NU) % NU,
        v = Math.min(NV - 1, Math.floor((Math.asin(clamp(y / Math.hypot(x, y, z), -1, 1)) / Math.PI + 0.5) * NV));
      return (low ? L : R)[v * NU + u];
    });
  }
  const LOOSE = ['crown', 'ribbon', 'antennae', 'earmuffs']; // these lie on the hair and leave the ears where they are
  // where an ear that grows at x, y, z comes out when this hat is on
  const BESIDE = { pothat: [0.41, 0.17], bakerhat: [0.44, 0.13] }; // too tall and straight to grow out of: the ears stand next to it
  const seat = (id, far) => (x, y, z) => {
    if (id === 'antennae' && Math.abs(x) < 0.25) return [Math.sign(x) * 0.36, 0.28, -0.08]; // long ears and feelers side by side
    if (!far) return [x, y, z];
    if (BESIDE[id]) return [Math.sign(x) * BESIDE[id][0], BESIDE[id][1], z];
    const r = Math.hypot(x, y, z),
      f = Math.max(1, (far(x, y, z) - 0.03) / r);
    return [x * f, y * f, z * f];
  };
  return { hat, face, top, feet, back, rod, shell, seat, LOOSE };
})();
