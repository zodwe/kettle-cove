// Uncle Zak: brown skin, a big afro, a full beard and the widest grin in the cove. Modelled in clay (sculpt.js) and grown-up sized, with arms long
// enough to hold his nose. In the code he answers to 'gran', whose place he takes. His own gestures are at the end.
const Zak = (() => {
  const { egg, sausage, skin, hit, cling, curls } = Sculpt,
    SKIN = '#986040',
    HAIR = '#33231f',
    RED = '#cf3f3a',
    DEEP = '#a62d31',
    KNIT = '#fff0d8',
    JEANS = '#46608c',
    BOOT = '#8a5a3a',
    INK = '#2a1a1e',
    // joints, measured from the ground
    BODY = [0, 0.5, 0],
    HEAD = [0, 1.2, 0.01],
    ARM = [0.285, 1.03, 0],
    ELBOW = [0.285, 0.77, 0],
    WRIST = [0.285, 0.55, 0.01],
    LEG = [0.135, 0.5, 0],
    KNEE = [0.135, 0.29, 0.01];
  const S = [-1, 1],
    flat = [0, 0, 0],
    rel = (p, up) => p.map((v, i) => v - up[i]),
    side = (p, s) => [p[0] * s, p[1], p[2]],
    rot = (n) => [Math.atan2(-n[1], n[2]), Math.asin(clamp(n[0], -1, 1)), 0];

  FOLK3.gran = () =>
    folk3('gran', (D) => {
      D.bone('body', 'in', ...BODY).bone('head', 'body', ...rel(HEAD, BODY));
      D.o = { hip: 0.5, hipX: LEG[0], knee: LEG[1] - KNEE[1], foot: [0.1, 0.075, 0.17], size: 1, armZ: 0.34, gait: 'stroll', habit: 'laugh', blink: 3.9, tall: 2.08, back: 0, pic: [1.3, 0.42, 5.6] };
      S.forEach((s, i) => {
        D.bone('arm' + i, 'body', ...rel(side(ARM, s), BODY)).bone('el' + i, 'arm' + i, ...rel(side(ELBOW, s), side(ARM, s)));
        D.bone('leg' + i, 'in', ...side(LEG, s)).bone('kn' + i, 'leg' + i, ...rel(side(KNEE, s), side(LEG, s)));
      });

      /* ---------- a red jumper over a happy tummy ---------- */
      const torso = [
          egg('body', [0, 0.68, 0.035], [0.285, 0.22, 0.262], RED),
          egg('body', [0, 0.9, 0.0], [0.262, 0.2, 0.2], RED),
          sausage('body', [-0.2, 1.02, -0.005], [0.2, 1.02, -0.005], 0.1, 0.1, RED),
          egg('body', [0, 0.545, 0.005], [0.262, 0.09, 0.225], RED),
        ],
        T = skin({ parts: torso, k: 0.03, res: 0.04, shade: 0.4 });
      D.wear(T);
      const b = D.on('body', null, 1),
        ring = (y, c, r, off = 0) => {
          const L = Array.from({ length: 24 }, (_, i) => {
            const a = (i / 24) * TAU,
              q = hit(T.F, [0, y, 0], [Math.sin(a), 0, Math.cos(a)], 0.7);
            return new THREE.Vector3(...q.p.map((v, j) => v + q.n[j] * off));
          });
          b.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(L, true), 48, r, 7, true), c, flat, 1, flat, 'lit', 0.1);
        };
      ring(0.505, DEEP, 0.036, -0.012);
      // a thick rolled collar
      b.t(DEEP, [0, 1.1, 0.0], [0.142, 0.132, 0.2], 0.3, TAU, [Math.PI / 2 - 0.08, 0, 0]);
      b.t(RED, [0, 1.135, 0.003], [0.13, 0.12, 0.18], 0.24, TAU, [Math.PI / 2 - 0.08, 0, 0]);

      /* ---------- sleeves pushed up a little, strong hands ---------- */
      S.forEach((s, i) => {
        const A = side(ARM, s),
          E = side(ELBOW, s),
          W = side(WRIST, s);
        D.wear(
          skin({
            parts: [egg('arm' + i, [A[0] - s * 0.012, A[1], 0], [0.1, 0.1, 0.1], RED), sausage('arm' + i, A, E, 0.092, 0.082, RED), sausage('el' + i, E, [W[0], W[1] + 0.075, W[2]], 0.082, 0.076, RED)],
            k: 0.02, res: 0.04, soft: 0.05, shade: 0.3,
          }),
        );
        const k = D.on('el' + i, null, 1),
          u = D.on('arm' + i, null, 1);
        // two knitted bands round the sleeve
        for (const y of [0.905, 0.855]) u.t(KNIT, [A[0], y, 0], [0.087, 0.087, 0.1], 0.13, TAU, [Math.PI / 2, 0, 0]);
        k.t(DEEP, [W[0], W[1] + 0.065, W[2]], [0.07, 0.07, 0.13], 0.36, TAU, [Math.PI / 2, 0, 0]);
        const y = W[1];
        D.wear(
          skin({
            parts: [
              sausage('el' + i, [W[0], y + 0.06, W[2]], [W[0], y, W[2]], 0.052, 0.05, SKIN),
              egg('el' + i, [W[0], y - 0.045, W[2] + 0.004], [0.052, 0.066, 0.068], SKIN),
              ...[-1.5, -0.5, 0.5, 1.5].map((f) => sausage('el' + i, [W[0], y - 0.08, W[2] + f * 0.032], [W[0] - s * 0.014, y - 0.142 + Math.abs(f + 0.3) * 0.012, W[2] + f * 0.034], 0.022, 0.021, SKIN)),
              sausage('el' + i, [W[0] - s * 0.02, y - 0.03, W[2] + 0.05], [W[0] - s * 0.045, y - 0.085, W[2] + 0.088], 0.026, 0.021, SKIN),
            ],
            k: 0.009, res: 0.0185, shade: 0.45,
          }),
        );
        /* ---------- turned-up jeans and honest boots ---------- */
        const L = side(LEG, s),
          K = side(KNEE, s);
        D.wear(
          skin({
            parts: [egg('leg' + i, [L[0], 0.5, 0], [0.128, 0.11, 0.15], JEANS), sausage('leg' + i, L, K, 0.122, 0.106, JEANS), sausage('kn' + i, K, [K[0], 0.19, 0.005], 0.106, 0.1, JEANS)],
            k: 0.02, res: 0.04, soft: 0.05, shade: 0.35,
          }),
        );
        const f = D.on('kn' + i, null, 1);
        f.t('#7f9ac2', [K[0], 0.155, 0.005], [0.1, 0.1, 0.17], 0.22, TAU, [Math.PI / 2, 0, 0]);
        D.wear(
          skin({
            parts: [sausage('kn' + i, [K[0], 0.17, 0], [K[0], 0.08, 0], 0.082, 0.082, BOOT), egg('kn' + i, [K[0] + s * 0.008, 0.075, 0.075], [0.096, 0.07, 0.135], BOOT), egg('kn' + i, [K[0] + s * 0.01, 0.082, 0.145], [0.09, 0.062, 0.075], BOOT)],
            k: 0.02, res: 0.031, shade: 0.4,
            tint: (c, x, y) => y < 0.036 && c.set('#4a3029'),
          }),
        );
        for (const [y, z] of [[0.142, 0.098], [0.16, 0.076]]) f.c('#ffe3ae', [K[0], y, z], 0.0085, 0.09, 1, [0, 0, Math.PI / 2]);
      });

      /* ---------- the apron with the star, tied behind ---------- */
      const cloth = (c, y0, y1, half, nu, nv, off, hem) => {
        // y1 is the top. Below the tummy it hangs straight down
        const p = [],
          ix = [],
          at = (u, v, o) => {
            const y = lerp(y0, y1, v),
              a = u * half(v),
              h = hit(T.F, [0, Math.max(y, 0.62), 0], [Math.sin(a), 0, Math.cos(a)], 0.7),
              w = 0.016 * smooth(0.62, 0.36, y) * Math.sin(a * 6);
            return [h.p[0] + h.n[0] * (o + w), y + h.n[1] * o * (y > 0.62 ? 1 : 0), h.p[2] + h.n[2] * (o + w)];
          };
        for (let j = 0; j <= nv; j++)
          for (let i = 0; i <= nu; i++) {
            p.push(...at((i / nu) * 2 - 1, j / nv, off));
            const m = j * (nu + 1) + i;
            if (i < nu && j < nv) ix.push(m, m + 1, m + nu + 1, m + 1, m + nu + 2, m + nu + 1);
          }
        // and the inside, seen when he moves
        const n = p.length / 3;
        for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) p.push(...at((i / nu) * 2 - 1, j / nv, off - 0.012));
        for (let i = 0, m = ix.length; i < m; i += 3) ix.push(ix[i] + n, ix[i + 2] + n, ix[i + 1] + n);
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
        g.setIndex(ix);
        g.computeVertexNormals();
        b.add(g, c, flat, 1, flat, 'lit', 0.1);
        if (hem) {
          const q = [];
          for (let i = 0; i <= 12; i++) q.push(at((i / 12) * 2 - 1, 0, off - 0.004));
          for (let i = 1; i <= 8; i++) q.push(at(1, i / 8, off - 0.004));
          for (let i = 11; i >= 0; i--) q.push(at((i / 12) * 2 - 1, 1, off - 0.004));
          for (let i = 7; i > 0; i--) q.push(at(-1, i / 8, off - 0.004));
          b.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(q.map((v) => new THREE.Vector3(...v)), true, 'centripetal'), 90, 0.0095, 5, true), hem, flat, 1, flat, 'lit', 0);
        }
        return at;
      };
      const APRON = '#fff1d8';
      cloth(APRON, 0.34, 0.72, () => 1.32, 22, 12, 0.02, DEEP);
      const bib = cloth(APRON, 0.69, 0.985, (v) => lerp(0.86, 0.6, v), 12, 10, 0.022, DEEP);
      for (const s of S) {
        const q = bib(s * 0.9, 0.97, 0.022);
        b.tube(DEEP, [q, [s * 0.17, 1.07, 0.125], [s * 0.15, 1.13, 0.02], [s * 0.08, 1.15, -0.1]], 0.018);
        b.tube(DEEP, [[s * 0.292, 0.7, 0.07], [s * 0.293, 0.705, -0.06], [s * 0.18, 0.71, -0.21], [0, 0.71, -0.245]], 0.017);
        b.s(DEEP, [s * 0.062, 0.715, -0.265], [0.062, 0.04, 0.022], [0, 0, s * 0.45]);
        b.s(DEEP, [s * 0.03, 0.64, -0.262], [0.02, 0.07, 0.012], [0.12, 0, s * 0.25]);
      }
      b.s(DEEP, [0, 0.713, -0.268], [0.026, 0.026, 0.024]);
      // pocket and star
      const P = cloth('#4aa3a8', 0.47, 0.595, (v) => 0.4 + v * 0.02, 8, 4, 0.036, '#357f86'),
        st = P(0, 0.52, 0.04);
      b.shape('#ffd24d', Array.from({ length: 10 }, (_, i) => [Math.sin((i * TAU) / 10) * (i % 2 ? 0.021 : 0.045), Math.cos((i * TAU) / 10) * (i % 2 ? 0.021 : 0.045)]), 0.008, st, flat, undefined, 0.006);
      b.x('#c98a4b', [0.082, 0.62, st[2] - 0.018], 0.018, 0.11, 0.014, 0.006, [0.02, 0, -0.14]); // a wooden spoon, always
      b.s('#c98a4b', [0.092, 0.69, st[2] - 0.013], [0.029, 0.038, 0.012], [0, 0, -0.14]);

      /* ---------- the face ---------- */
      const face = [
          egg('head', [0, 1.47, 0.0], [0.365, 0.35, 0.335], SKIN),
          egg('head', [0, 1.33, 0.05], [0.3, 0.215, 0.27], SKIN),
          ...S.flatMap((s) => [
            egg('head', [s * 0.155, 1.375, 0.21], [0.135, 0.115, 0.125], '#a2653f'),
            egg('head', [s * 0.35, 1.42, -0.015], [0.055, 0.075, 0.05], SKIN),
          ]),
          sausage('body', [0, 1.05, -0.01], [0, 1.24, 0], 0.12, 0.12, SKIN),
        ],
        fine = [...face, egg('head', [0, 1.405, 0.35], [0.05, 0.042, 0.045], '#a06443'), ...S.map((s) => egg('head', [s * 0.036, 1.39, 0.335], [0.031, 0.026, 0.03], '#955b3b')), sausage('head', [0, 1.46, 0.322], [0, 1.41, 0.345], 0.022, 0.03, SKIN)],
        K = skin({
          parts: fine, k: 0.016, res: 0.031, soft: 0.03, shade: 0.35,
          // warm cheeks
          tint(c, x, y, z) {
            const w = Math.exp(-(((Math.abs(x) - 0.2) / 0.075) ** 2) - ((y - 1.372) / 0.055) ** 2) * smooth(0.12, 0.22, z);
            c.lerp(col('#c0593f'), 0.5 * w);
          },
        }),
        F = K.F;
      D.wear(K);
      const on = (x, y) => hit(F, [x, y, 0], [0, 0, 1], 0.7),
        out = (q, d) => q.p.map((v, j) => v + q.n[j] * d);

      /* ---------- the beard: from ear to ear, round the mouth, with a proud moustache ---------- */
      const wisp = (x, y, z) => 0.016 * (curls(x, y, z, 0.062) - 0.45),
        beard = [],
        mouth = [0, 1.262, 0.36],
        B = (p, r) => beard.push(egg('head', p, r, HAIR));
      for (const s of S) {
        B([s * 0.325, 1.42, 0.075], [0.045, 0.085, 0.06]);
        B([s * 0.312, 1.325, 0.095], [0.062, 0.085, 0.08]);
        B([s * 0.262, 1.235, 0.14], [0.085, 0.085, 0.095]);
        B([s * 0.17, 1.17, 0.205], [0.095, 0.08, 0.095]);
        B([s * 0.155, 1.235, 0.285], [0.055, 0.055, 0.045]);
        beard.push(sausage('head', [s * 0.018, 1.338, 0.372], [s * 0.1, 1.318, 0.345], 0.029, 0.034, HAIR), sausage('head', [s * 0.1, 1.318, 0.345], [s * 0.172, 1.3, 0.285], 0.034, 0.02, HAIR));
      }
      B([0, 1.145, 0.24], [0.13, 0.085, 0.105]);
      B([0, 1.165, 0.31], [0.1, 0.05, 0.05]);
      B([0, 1.1, 0.13], [0.2, 0.06, 0.14]);
      D.wear(skin({ parts: beard, k: 0.016, kc: 0.012, res: 0.0245, shade: 0.75, bump: wisp, cuts: [egg('', [0, 1.262, 0.4], [0.112, 0.05, 0.14]), ...S.map((s) => egg('', [s * 0.088, 1.279, 0.38], [0.042, 0.03, 0.1]))] }));

      /* ---------- the afro ---------- */
      const puff = [egg('head', [0, 1.7, -0.07], [0.475, 0.35, 0.42], HAIR), egg('head', [0, 1.52, -0.15], [0.45, 0.32, 0.34], HAIR), ...S.map((s) => egg('head', [s * 0.36, 1.53, -0.05], [0.15, 0.2, 0.18], HAIR))],
        light = col('#6b4a3a');
      D.wear(
        skin({
          parts: puff, k: 0.03, kc: 0.03, res: 0.031, shade: 0.8,
          bump: (x, y, z) => 0.034 * (curls(x, y, z, 0.098) - 0.5) + 0.012 * Math.sin(x * 9 + 1) * Math.sin(y * 8) * Math.sin(z * 9 + 2),
          cuts: [egg('', [0, 1.43, 0.36], [0.325, 0.245, 0.3]), ...S.map((s) => egg('', [s * 0.42, 1.415, 0.045], [0.12, 0.085, 0.07]))],
          tint: (c, x, y, z, nx, ny) => c.lerp(light, 0.34 * smooth(0.1, 0.95, ny) + 0.1),
        }),
      );

      /* ---------- eyes, brows and the grin ---------- */
      const joy = D.bone('joy', 'head', 0, 0, 0).on('joy', null, 1),
        shut = D.bone('shut', 'head', 0, 0, 0).on('shut', null, 1);
      S.forEach((s, i) => {
        const q = on(s * 0.138, 1.462),
          r = rot([q.n[0] * 0.85, q.n[1] * 0.8, q.n[2]]),
          at = out(q, 0.002),
          k = D.bone('eye' + i, 'head', ...rel(at, HEAD)).on('eye' + i),
          lit = (c, p, z) => k.add(GEO.sph(18, 10), c, p, z, flat, 'lit', 0);
        k.push(0, 0, 0, r[1], 1, r[0]);
        lit(INK, [0, 0, 0], [0.056, 0.073, 0.015]);
        lit('#6b3a1e', [0, -0.012, 0.004], [0.046, 0.054, 0.0145]);
        lit('#a9642f', [0, -0.031, 0.0065], [0.031, 0.025, 0.013]);
        lit(INK, [0, 0.004, 0.0085], [0.025, 0.03, 0.0125]);
        k.add(GEO.sph(10, 6), '#ffffff', [s * 0.0 + 0.017, 0.029, 0.0165], [0.0175, 0.02, 0.006], flat, 'glow', 0);
        k.add(GEO.sph(8, 5), '#ffffff', [-0.018, -0.033, 0.0165], [0.0085, 0.0085, 0.005], flat, 'glow', 0);
        const lift = out(q, 0.007);
        joy.push(...lift, r[1], 1, r[0]).add(arc3(0.2, 2.7), INK, [0, -0.02, 0], [0.058, 0.054, 0.05], flat, 'lit', 0).pop();
        shut.push(...lift, r[1], 1, r[0]).add(arc3(0.2, 2.3), INK, [0, 0.02, 0], [0.056, 0.042, 0.05], [0, 0, Math.PI], 'lit', 0).pop();
        // big friendly brows
        const w = on(s * 0.143, 1.583),
          e = D.bone('brow' + i, 'head', ...rel(out(w, 0.004), HEAD)).on('brow' + i),
          v = rot(w.n);
        e.push(0, 0, 0, v[1], 1, v[0]);
        for (const [x, y, a, m] of [[-0.05, -0.004, 0.3, 0.8], [-0.018, 0.007, 0.12, 1], [0.018, 0.007, -0.12, 1], [0.05, -0.004, -0.35, 0.8]]) e.add(GEO.sph(9, 6), HAIR, [x, y, 0], [0.03, 0.0155 * m, 0.013], [0, 0, a], 'lit', 0);
      });
      // teeth when he smiles, a whole laugh when it opens
      const m = [0, 1.268, 0.326],
        a = D.bone('smile', 'head', ...rel(m, HEAD)).on('smile'),
        o = D.bone('open', 'head', ...rel(m, HEAD)).on('open');
      const bow = (k, c, w, h0, h1, z, p) => {
        // a smile shape: straight on top, round below
        const n = 14,
          v = [],
          ix = [];
        for (let i = 0; i <= n; i++) {
          const u = (i / n) * 2 - 1,
            d = z - 0.055 * u * u * (w / 0.1) ** 2;
          const up = 0.024 * u * u; // the corners go up
          v.push(u * w, h0 * (1 - u * u * 0.4) + p + up, d, u * w * 0.985, h0 * (1 - u * u * 0.4) + p + up - (h0 + h1) * Math.sqrt(Math.max(0, 1 - u * u)), d + 0.004);
          if (i < n) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
        }
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
        g.setIndex(ix);
        g.computeVertexNormals();
        k.add(g, c, flat, 1, flat, 'lit', 0);
      };
      for (const k of [a, o]) k.made = 1;
      bow(a, '#5d2430', 0.112, 0.012, 0.036, 0.0, 0);
      bow(a, '#fffaf0', 0.1, 0.007, 0.024, 0.006, 0);
      bow(o, '#5d2430', 0.114, 0.018, 0.08, 0.0, 0);
      bow(o, '#fffaf0', 0.1, 0.01, 0.017, 0.007, 0.002);
      o.add(GEO.sph(12, 6), '#e8737f', [0, -0.05, 0.002], [0.05, 0.022, 0.012], [-0.2, 0, 0], 'lit', 0);
      return D;
    });

  /* ---------- how he moves ---------- */
  const A = Moves.ACTS,
    M = Moves.NOW,
    env = Moves.env,
    U = ARM[1] - ELBOW[1],
    L = ELBOW[1] - WRIST[1] + 0.06; // to the palm
  // a hand goes to a place, measured from the ground when he stands straight; the elbow follows
  function reach(i, k, x, y, z) {
    const s = i ? 1 : -1,
      dx = x - s * ARM[0],
      dy = y - ARM[1],
      dz = z,
      d = clamp(Math.hypot(dx, dy, dz), 0.14, (U + L) * 0.995),
      e = -(Math.PI - Math.acos(clamp((U * U + L * L - d * d) / (2 * U * L), -1, 1))),
      hy = -U - L * Math.cos(e),
      hz = -L * Math.sin(e),
      l = d / (Math.hypot(dx, dy, dz) || 1),
      r = Math.asin(clamp((-dx * l) / hy, -1, 1)),
      a = Math.atan2(dz, dy) - Math.atan2(hz, hy * Math.cos(r));
    Moves.arm(i, k, Math.atan2(Math.sin(a), Math.cos(a)), s * r, e);
  }
  // the big laugh: head back, both hands on the shaking tummy, then a slap on the knee
  function laugh(u) {
    const k = env(u, 0.05, 0.35, 2.7, 3.2),
      q = Math.sin(u * 19) * k * (0.75 + 0.25 * Math.sin(u * 3)),
      back = env(u, 0.1, 0.45, 1.5, 1.9),
      slap = env(u, 1.6, 1.95, 2.6, 3);
    M.joy += k;
    M.open = Math.max(M.open, k * (0.85 + q * 0.3));
    M.wide += k * 0.15;
    M.hx += slap * 0.2 - back * 0.3;
    M.bx += slap * 0.42 - back * 0.13;
    M.hz += Math.sin(u * 4) * 0.08 * k;
    M.y += Math.abs(q) * 0.025;
    M.sq += q * 0.03;
    reach(0, k, -0.14, 0.72 + q * 0.012, 0.33);
    reach(1, back, 0.14, 0.74 - q * 0.012, 0.33);
    reach(1, slap, 0.2, 0.62 + Math.max(0, Math.sin(u * 13)) * 0.12, 0.34);
    M.brow += k * 0.5;
  }
  HABITS.laugh[0] = 3.4;
  HABITS.laugh[1] = laugh;
  A.laugh = laugh;
  // "Peeeyoooo!" Pinches his nose, waves it all away, leans back as far as he can
  A.pew = (u) => {
    const hit = env(u, 0, 0.12, 0.2, 0.45),
      k = env(u, 0.12, 0.4, 3.1, 3.5),
      w = Math.sin(u * 17);
    M.big = Math.max(M.big, hit);
    M.brow += hit + k * 0.5;
    M.browz -= k * 0.3;
    M.shut += k > 0.5 ? 1 : 0;
    M.open = Math.max(M.open, env(u, 0.35, 0.5, 1.9, 2.3) * 0.75);
    M.bx -= k * 0.13;
    M.by -= k * 0.18;
    M.hx -= k * 0.05;
    M.hy -= k * 0.1;
    M.hz += Math.sin(u * 5) * 0.07 * k;
    M.x -= k * 0.06;
    reach(0, k, -0.012, 1.395, 0.44);
    reach(1, k, 0.36 + w * 0.12, 1.22 + Math.abs(w) * 0.03, 0.4);
    M.a1e += w * 0.2 * k;
  };
  // winds up, up on one leg, and lets fly
  A.throw = (u) => {
    const back = env(u, 0, 0.32, 0.4, 0.52),
      on = env(u, 0.42, 0.52, 0.85, 1.2);
    reach(1, back, 0.44, 1.3, -0.26);
    reach(1, on, 0.12, 1.2, 0.5);
    reach(0, back, -0.22, 1.12, 0.46);
    M.by += back * 0.5 - on * 0.45;
    M.bx += on * 0.24 - back * 0.16;
    M.g0 -= back * 0.75;
    M.k0 += back * 0.8;
    M.rz += back * 0.05;
    M.g1 += on * 0.35;
    M.k1 += on * 0.3;
    M.open = Math.max(M.open, on * 0.7);
    M.brow += on;
  };
  // bends down and rubs his head: who's a good boy?
  A.stroke = (u) => {
    const k = env(u, 0.1, 0.45, 2, 2.4);
    M.bx += k * 0.55;
    M.hx += k * 0.02;
    M.y -= k * 0.05;
    M.g0 -= k * 0.35;
    M.k0 += k * 0.6;
    M.g1 -= k * 0.35;
    M.k1 += k * 0.6;
    M.joy += k;
    M.open = Math.max(M.open, env(u, 0.5, 0.7, 1.6, 1.9) * 0.6);
    reach(1, k, 0.14 + Math.sin(u * 11) * 0.07, 0.86 + Math.cos(u * 11) * 0.02, 0.5);
    reach(0, k, -0.24, 0.62, 0.3);
  };
  // one finger draws a circle in the air: round you go!
  A.twirl = (u) => {
    const k = env(u, 0, 0.3, 1.7, 2);
    reach(1, k, 0.22 + Math.cos(u * 9) * 0.09, 1.2 + Math.sin(u * 9) * 0.09, 0.42);
    reach(0, k, -0.3, 0.64, 0.12);
    M.hx += k * 0.12;
    M.hz += Math.sin(u * 4.5) * 0.08 * k;
    M.brow += k * 0.8;
    M.open = Math.max(M.open, k * 0.35);
  };
  // holds up a treat: Benji's eyes follow it
  A.treat = (u) => {
    const k = env(u, 0, 0.35, 2.2, 2.6);
    reach(1, k, 0.16, 1.16 + Math.sin(u * 4) * 0.03, 0.46);
    reach(0, k, -0.26, 0.66, 0.2);
    M.bx += k * 0.16;
    M.hx += k * 0.14;
    M.joy += env(u, 1.2, 1.4, 2.2, 2.5);
  };
  // both arms wide, a bow from the hips: ta-daa!
  A.tada = (u) => {
    const k = env(u, 0, 0.25, 1.3, 1.7);
    reach(0, k, -0.62, 1.22, 0.24);
    reach(1, k, 0.62, 1.22, 0.24);
    M.joy += k;
    M.open = Math.max(M.open, k * 0.9);
    M.bx -= k * 0.08;
    M.y += Math.max(0, Math.sin(u * 9)) * 0.05 * k;
  };
  // something in his hands? Then he holds it, whatever else he is doing
  const ONE = ['throw', 'wave', 'treat', 'twirl', 'stroke'];
  Moves.ALSO.laugh = (o, R) => {
    const it = R.inner.children.find((c) => !c.isBone && c.position.z > 0.4);
    if (!it || o.act === 'pew') return;
    const { y, z } = it.position;
    reach(0, 1, -0.17, y + 0.02, z - 0.1);
    if (!ONE.includes(o.act)) reach(1, 1, 0.17, y + 0.02, z - 0.1);
  };
  // the rest of what everybody does, made for longer arms
  const own = (name, f) => {
    const was = A[name];
    A[name] = (u, R) => (R?.habit === 'laugh' ? f(u, R) : was?.(u, R));
  };
  own('wave', (u) => {
    const k = env(u, 0, 0.25, 1.7, 2.1),
      w = Math.sin(u * 11);
    reach(1, k, 0.66 + w * 0.09, 1.38 - w * 0.05, 0.2);
    reach(0, k, -0.32, 0.66, 0.1);
    M.hz -= k * 0.1;
    M.bz -= k * 0.05 * (1 + w * 0.3);
    M.joy += k;
    M.open = Math.max(M.open, k * 0.65);
    M.y += Math.max(0, Math.sin(u * 11)) * 0.02 * k;
  });
  own('cheer', (u) => {
    const k = env(u, 0, 0.18, 1.2, 1.6),
      j = Math.abs(Math.sin(u * 7)) * k;
    reach(0, k, -0.74, 1.34 + j * 0.1, 0.16);
    reach(1, k, 0.74, 1.34 + j * 0.1, 0.16);
    M.y += j * 0.13;
    M.sq += (j - 0.4) * 0.07 * k;
    M.joy += k;
    M.open = Math.max(M.open, k);
    M.k0 += j * 0.4;
    M.k1 += j * 0.4;
  });
  return { reach };
})();
