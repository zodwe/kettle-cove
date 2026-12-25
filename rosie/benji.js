// Benji, Uncle Zak's ginger labrador. He trots after Zak through the story (gran.js) and the Christmas card (xmas.js), fetches his ball,
// does his tricks, and now and then he lets one go. One smooth skin (sculpt.js) on 26 bones; every paw is told where to stand and the legs follow.
const Benji = (() => {
  const { egg, sausage, field, skin, hit } = Sculpt,
    COAT = '#c8783a',
    BACK = '#ab5a24',
    CREAM = '#ecc08c',
    EAR = '#a3551f',
    INK = '#2c1d1f',
    // legs from the top down: [shoulder or hip, elbow or knee, wrist or hock, where the paw stands]. x is for his left side
    FORE = [[0.108, 0.47, 0.17], [0.112, 0.275, 0.135], [0.112, 0.075, 0.175], [0.112, 0, 0.175]],
    HIND = [[0.108, 0.46, -0.27], [0.122, 0.29, -0.2], [0.118, 0.15, -0.345], [0.118, 0, -0.33]],
    HIP = [0, 0.5, -0.25],
    CHEST = [0, 0.54, 0.05],
    NECK = [0, 0.62, 0.24],
    HEAD = [0, 0.8, 0.36],
    JAW = [0, 0.8, 0.46],
    EARAT = [0.155, 0.985, 0.35],
    TAIL = [[0, 0.555, -0.39], [0, 0.57, -0.55], [0, 0.59, -0.69]];

  /* ---------- the model ---------- */
  const doll = () =>
    folk3('benji', (D) => {
      const rel = (p, up) => p.map((v, i) => v - up[i]),
        S = [-1, 1],
        x = (p, s) => [p[0] * s, p[1], p[2]];
      D.bone('hip', 'in', ...HIP)
        .bone('chest', 'hip', ...rel(CHEST, HIP))
        .bone('neck', 'chest', ...rel(NECK, CHEST))
        .bone('head', 'neck', ...rel(HEAD, NECK))
        .bone('jaw', 'head', ...rel(JAW, HEAD))
        .bone('t0', 'hip', ...rel(TAIL[0], HIP))
        .bone('t1', 't0', ...rel(TAIL[1], TAIL[0]))
        .bone('t2', 't1', ...rel(TAIL[2], TAIL[1]));
      S.forEach((s, i) => {
        for (const [n, L, up, at] of [['f', FORE, 'chest', CHEST], ['h', HIND, 'hip', HIP]])
          D.bone(n + 'a' + i, up, ...rel(x(L[0], s), at))
            .bone(n + 'b' + i, n + 'a' + i, ...rel(x(L[1], s), x(L[0], s)))
            .bone(n + 'c' + i, n + 'b' + i, ...rel(x(L[2], s), x(L[1], s)));
        D.bone('ear' + i, 'head', ...rel(x(EARAT, s), HEAD)).bone('tip' + i, 'ear' + i, s * 0.035, -0.11, 0.035);
      });
      D.o = { hip: 0.46, size: 1, tall: 1.2, habit: '', gait: '', blink: 3.6 };
      const P = [
        // barrel chest, tucked belly, round behind
        egg('chest', [0, 0.505, 0.13], [0.18, 0.2, 0.2], COAT),
        egg('chest', [0, 0.45, 0.275], [0.13, 0.14, 0.085], CREAM),
        egg('chest', [0, 0.51, -0.02], [0.168, 0.175, 0.17], COAT),
        egg('hip', [0, 0.51, -0.14], [0.158, 0.158, 0.16], COAT),
        egg('hip', [0, 0.51, -0.27], [0.165, 0.16, 0.14], COAT),
        // a strong neck
        sausage('neck', [0, 0.6, 0.2], [0, 0.8, 0.34], 0.155, 0.132, COAT),
        // the broad head: skull, cheeks, the step down to a deep square muzzle
        egg('head', [0, 0.915, 0.355], [0.198, 0.148, 0.18], COAT),
        egg('head', [0, 0.985, 0.36], [0.15, 0.066, 0.13], COAT),
        ...S.flatMap((s) => [
          egg('head', [s * 0.09, 0.862, 0.415], [0.108, 0.1, 0.115], COAT),
          egg('head', [s * 0.075, 0.985, 0.455], [0.055, 0.04, 0.045], COAT),
          egg('head', [s * 0.054, 0.846, 0.57], [0.064, 0.064, 0.1], CREAM),
        ]),
        egg('head', [0, 0.885, 0.54], [0.086, 0.06, 0.13], COAT),
        egg('head', [0, 0.868, 0.625], [0.068, 0.055, 0.05], CREAM),
        // the otter tail: thick at the root, round to the tip
        sausage('t0', TAIL[0], TAIL[1], 0.068, 0.058, COAT),
        sausage('t1', TAIL[1], TAIL[2], 0.058, 0.044, COAT),
        sausage('t2', TAIL[2], [0, 0.61, -0.79], 0.044, 0.026, COAT),
      ];
      S.forEach((s, i) => {
        P.push(
          egg('fa' + i, [s * 0.108, 0.46, 0.165], [0.072, 0.125, 0.098], COAT),
          sausage('fa' + i, x(FORE[0], s), x(FORE[1], s), 0.07, 0.06, COAT),
          sausage('fb' + i, x(FORE[1], s), x(FORE[2], s), 0.06, 0.054, COAT),
          egg('fc' + i, [s * 0.113, 0.046, 0.2], [0.064, 0.047, 0.08], '#d99a5c'),
          egg('ha' + i, [s * 0.108, 0.425, -0.26], [0.072, 0.135, 0.118], COAT),
          sausage('ha' + i, x(HIND[0], s), x(HIND[1], s), 0.085, 0.074, COAT),
          sausage('hb' + i, x(HIND[1], s), x(HIND[2], s), 0.068, 0.05, COAT),
          sausage('hc' + i, x(HIND[2], s), [s * 0.118, 0.06, -0.33], 0.05, 0.05, COAT),
          egg('hc' + i, [s * 0.12, 0.044, -0.295], [0.062, 0.045, 0.082], '#d99a5c'),
        );
        for (const t of [-1, 0, 1]) {
          P.push(egg('fc' + i, [s * 0.113 + t * 0.036, 0.036, 0.268 - Math.abs(t) * 0.014], [0.021, 0.031, 0.03], CREAM));
          P.push(egg('hc' + i, [s * 0.12 + t * 0.035, 0.034, -0.232 - Math.abs(t) * 0.014], [0.023, 0.031, 0.03], CREAM));
        }
      });
      const back = col(BACK),
        cream = col(CREAM),
        body = {
          parts: P, k: 0.022, res: 0.0235, soft: 0.04, blend: 0.028,
          // darker along the back, pale below and inside
          tint(c, px, py, pz, nx, ny, nz) {
            const head = smooth(0.74, 0.86, py) * smooth(0.12, 0.26, pz);
            c.lerp(back, 0.62 * smooth(0.25, 0.95, ny) * smooth(0.45, 0.6, py) * (1 - head * 0.55));
            c.lerp(cream, 0.7 * smooth(0.35, 0.95, -ny) * smooth(0.2, 0.35, py));
            c.lerp(cream, 0.45 * smooth(0.2, 0.8, -nx * Math.sign(px)) * (1 - smooth(0.36, 0.46, py)));
          },
        },
        raw = skin(body),
        F = raw.F;
      D.wear(raw);
      // the lower jaw opens on its own
      D.wear(skin({ parts: [sausage('jaw', [0, 0.803, 0.46], [0, 0.802, 0.61], 0.05, 0.04, CREAM), egg('jaw', [0, 0.797, 0.56], [0.058, 0.026, 0.075], CREAM)], k: 0.02, res: 0.022 }));
      // long soft ears, a little darker, folded over at the top
      S.forEach((s, i) => {
        const e = (y, a, z) => [s * a, y, z];
        D.wear(
          skin({
            parts: [
              egg('ear' + i, e(0.992, 0.15, 0.345), [0.055, 0.03, 0.062], EAR, [0, 0, -s * 0.5]),
              egg('ear' + i, e(0.94, 0.198, 0.355), [0.025, 0.07, 0.088], EAR, [0.12, 0, s * 0.18]),
              egg('tip' + i, e(0.865, 0.207, 0.385), [0.024, 0.07, 0.06], EAR, [-0.2, 0, s * 0.02]),
              egg('tip' + i, e(0.822, 0.205, 0.405), [0.022, 0.042, 0.036], EAR, [-0.3, 0, -s * 0.1]),
            ],
            k: 0.016, res: 0.018, soft: 0.05, shade: 0.35,
          }),
        );
      });
      /* the face */
      const on = (px, py) => hit(F, [px, py, 0.36], [0, 0, 1], 0.6),
        rot = (n) => [Math.atan2(-n[1], n[2]), Math.asin(clamp(n[0], -1, 1)), 0],
        flat = [0, 0, 0],
        h = D.on('head', null, 1);
      // a big wet nose
      h.add(GEO.sph(14, 10), INK, [0, 0.905, 0.667], [0.05, 0.036, 0.032], [-0.25, 0, 0], 'lit', 0);
      h.add(GEO.sph(8, 6), '#8d7a7d', [0.012, 0.928, 0.684], [0.02, 0.008, 0.008], [-0.5, 0, 0], 'lit', 0);
      for (const s of S) h.add(GEO.sph(6, 4), '#120b0d', [s * 0.024, 0.896, 0.69], [0.011, 0.008, 0.008], flat, 'lit', 0);
      // the line below it, and the corners of a smile
      const lip = [[0, 0.875], [0, 0.848], [0.024, 0.828], [0.052, 0.818], [0.08, 0.822], [0.094, 0.842]];
      for (const s of S)
        h.tube(INK, lip.map(([a, b]) => {
          const q = on(s * a, b);
          return q.p.map((v, j) => v + q.n[j] * 0.0015);
        }), 0.0052);
      h.made = 1;
      // inside the mouth
      h.add(GEO.sph(10, 6), '#5d2430', [0, 0.812, 0.53], [0.056, 0.02, 0.1], flat, 'lit', 0);
      D.bone('tong', 'jaw', 0, 0.02, 0.06);
      const pink = '#f0808f';
      D.wear(
        skin({
          parts: [egg('tong', [0, 0.822, 0.545], [0.04, 0.013, 0.075], pink), egg('tong', [0, 0.818, 0.62], [0.041, 0.014, 0.035], pink), egg('tong', [0, 0.788, 0.652], [0.041, 0.045, 0.014], pink, [-0.15, 0, 0])],
          k: 0.012, res: 0.0135, shade: 0.2, made: 1,
          tint: (c, x, y) => c.lerp(col('#c9566a'), 0.6 * smooth(0.012, 0, Math.abs(x))),
        }),
      );
      const joy = D.bone('joy', 'head', 0, 0, 0).on('joy', null, 1),
        shut = D.bone('shut', 'head', 0, 0, 0).on('shut', null, 1);
      // kind brown eyes
      S.forEach((s, i) => {
        const q = on(s * 0.095, 0.93),
          r = rot([q.n[0] * 0.75, q.n[1] * 0.55, q.n[2]]),
          k = D.bone('eye' + i, 'head', ...rel(q.p.map((v, j) => v + q.n[j] * 0.004), HEAD)).on('eye' + i),
          R = 0.0435;
        k.push(0, 0, 0, r[1], 1, r[0]);
        k.add(GEO.sph(14, 8), '#4a2414', [0, 0, -0.004], [R * 1.22, R * 1.27, 0.014], flat, 'lit', 0);
        k.add(GEO.sph(14, 8), '#1d1114', [0, 0, 0], [R, R * 1.12, 0.02], flat, 'lit', 0);
        k.add(GEO.sph(10, 6), '#8a4a1e', [0, -R * 0.38, 0.0065], [R * 0.7, R * 0.52, 0.0155], flat, 'lit', 0);
        k.add(GEO.sph(10, 6), '#1d1114', [0, R * 0.02, 0.0115], [R * 0.45, R * 0.5, 0.0125], flat, 'lit', 0);
        k.add(GEO.sph(8, 6), '#ffffff', [R * 0.32, R * 0.45, 0.0185], [R * 0.34, R * 0.36, 0.007], flat, 'glow', 0);
        k.add(GEO.sph(6, 4), '#ffffff', [-R * 0.36, -R * 0.45, 0.019], [R * 0.15, R * 0.15, 0.005], flat, 'glow', 0);
        const lift = q.p.map((v, j) => v + q.n[j] * 0.012);
        joy.push(...lift, r[1], 1, r[0]).add(arc3(0.2, 2.7), INK, [0, -R * 0.3, 0], [R * 1.1, R, R * 0.8], flat, 'lit', 0).pop();
        shut.push(...lift, r[1], 1, r[0]).add(arc3(0.2, 2.4), INK, [0, R * 0.3, 0], [R * 1.1, R * 0.7, R * 0.8], [0, 0, Math.PI], 'lit', 0).pop();
        // brows: two soft pale dots, they say everything
        const w = on(s * 0.077, 1.0);
        D.bone('brow' + i, 'head', ...rel(w.p, HEAD)).on('brow' + i).add(GEO.sph(10, 6), '#d58f52', [0, 0, 0], [0.034, 0.015, 0.011], [rot(w.n)[0], rot(w.n)[1], -s * 0.35], 'lit', 0);
      });
      /* a red neckerchief, like Zak's jumper, and a gold tag */
      const c = new h.constructor(), // clings to the coat, see the end
       
        ring = (a, off) => {
          // round the neck, square to it
          const o = [0, 0.685, 0.262],
            u = [Math.sin(a), 0, 0],
            f = [0, -0.58, 0.81].map((v) => v * Math.cos(a)),
            q = hit(F, o, [u[0], f[1], f[2]], 0.4);
          return q.p.map((v, j) => v + q.n[j] * off);
        };
      c.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 20 }, (_, i) => new THREE.Vector3(...ring((i / 20) * TAU, 0.008))), true), 40, 0.019, 7, true), '#cf3a3c', flat, 1, flat, 'lit', 0.1);
      const nu = 14,
        nv = 9,
        p = [],
        ix = [];
      for (let j = 0; j <= nv; j++)
        for (let i = 0; i <= nu; i++) {
          const v = j / nv,
            a = ((i / nu) * 2 - 1) * 1.35 * (1 - v * 0.985),
            top = ring(a, 0.016),
            y = top[1] - v * (0.205 * (1 - (a / 1.7) ** 2)),
            q = hit(F, [0, y, 0.13], [Math.sin(a) * 1.02, 0, Math.cos(a)], 0.5);
          p.push(...(v ? q.p.map((w, m) => w + q.n[m] * (0.013 + 0.006 * Math.sin(v * 7 + a * 3))) : top));
          if (i < nu && j < nv) {
            const m = j * (nu + 1) + i;
            ix.push(m, m + nu + 1, m + 1, m + 1, m + nu + 1, m + nu + 2);
          }
        }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
      g.setIndex(ix);
      g.computeVertexNormals();
      c.add(g, '#cf3a3c', flat, 1, flat, 'lit', 0.12);
      for (const [i, j] of [[3, 1], [7, 1], [11, 1], [5, 3], [9, 3], [7, 5], [3, 3], [11, 3]]) {
        const m = (j * (nu + 1) + i) * 3;
        c.add(GEO.sph(7, 4), '#fff4de', [p[m], p[m + 1], p[m + 2] + 0.001], [0.0135, 0.0135, 0.005], flat, 'lit', 0);
      }
      c.add(GEO.sph(10, 6), '#ffcf4a', (([x, y, z]) => [x, y - 0.03, z + 0.006])(ring(0, 0.016)), [0.026, 0.028, 0.009], [0.3, 0, 0], 'lit', 0);
      D.wear(Sculpt.cling(c, P, body.soft));
      return D;
    });

  /* ---------- how he moves ---------- */
  const len = (a, b) => Math.hypot(a[1] - b[1], a[2] - b[2]),
    ang = (a, b) => Math.atan2(b[2] - a[2], b[1] - a[1]), // the way from a to b, seen from his side
    LEG = [FORE, HIND].map((L) => ({ L, a: len(L[0], L[1]), b: len(L[1], L[2]), ra: ang(L[0], L[1]), rb: ang(L[1], L[2]), bend: L === FORE ? 1 : -1 }));
  // what a pose is made of; everything eases towards it. f/h: how far each paw is from where it stands at rest [x, y, z], right then left
  const REST = () => ({
    x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, hipx: 0, chestx: 0, chesty: 0, neckx: 0, headx: 0, heady: 0, headz: 0, jaw: 0, tong: 0, tailx: -0.12, taily: 0, curl: 0.12, earz: 0, earx: 0, joy: 0, shut: 0, brow: 0,
    f0x: 0, f0y: 0, f0z: 0, f0p: 0, f1x: 0, f1y: 0, f1z: 0, f1p: 0, h0x: 0, h0y: 0, h0z: 0, h0p: 0, h1x: 0, h1y: 0, h1z: 0, h1p: 0,
  });
  const paw = (P, n, x, y, z, p = 0) => ((P[n + 'x'] += x), (P[n + 'y'] += y), (P[n + 'z'] += z), (P[n + 'p'] += p)),
    env = (u, a, b, c, e) => smooth(a, b, u) * (1 - smooth(c, e, u)),
    mix = (P, k, o) => {
      for (const n in o) P[n] += (o[n] - P[n]) * k;
    };
  // sitting as labradors do: hind paws forward under him, front straight, chest out
  const SIT = { y: -0.265, hipx: -0.72, chestx: 0.06, neckx: 0.36, headx: 0.3, z: 0.02, f0z: -0.06, f1z: -0.06, h0z: 0.16, h1z: 0.16, h0x: -0.06, h1x: 0.06, tailx: 0.62, curl: -0.12 },
    // flat on the tummy, front paws out
    LIE = { y: -0.31, neckx: -0.12, headx: 0.1, f0z: 0.2, f1z: 0.2, h0z: 0.17, h1z: 0.17, h0x: -0.06, h1x: 0.06, tailx: 0.0 },
    BOW = { y: -0.05, hipx: 0.42, chestx: 0.12, neckx: -0.5, headx: -0.25, f0z: 0.2, f1z: 0.2, h0z: -0.02, h1z: -0.02, tailx: 1.0 },
    // up on his behind, front paws in the air
    UP = { y: -0.25, hipx: -1.12, chestx: -0.12, neckx: 0.55, headx: 0.5, z: -0.12, h0z: 0.2, h1z: 0.2, h0x: -0.085, h1x: 0.085, tailx: 0.85, curl: -0.2 };
  const V = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Matrix4()];
  function joints(d) {
    const b = d.R.b,
      S = d.S;
    b.in.position.set(S.x, S.y, S.z);
    b.in.rotation.set(S.rx, S.ry, S.rz, 'YXZ');
    b.hip.rotation.x = S.hipx;
    b.chest.rotation.set(S.chestx, S.chesty, 0);
    b.neck.rotation.set(S.neckx, S.heady * 0.35, 0);
    b.head.rotation.set(S.headx, S.heady * 0.65, S.headz, 'YXZ');
    b.jaw.rotation.x = S.jaw * 0.5;
    b.tong.scale.set(1, 1, clamp(S.tong, 0.3, 1.08));
    b.tong.rotation.x = S.tong > 0.5 ? 0.1 + S.jaw * 0.1 : -0.05;
    b.t0.rotation.set(S.tailx, S.taily, 0);
    b.t1.rotation.set(S.curl, S.taily * 0.75, 0);
    b.t2.rotation.set(S.curl * 1.4, d.lag ?? S.taily * 0.6, 0);
    // ears: a weight on a string
    for (const i of [0, 1]) {
      const s = i ? 1 : -1;
      b['ear' + i].rotation.set(S.earx, 0, s * Math.max(-0.05, d.ear + S.earz));
      b['tip' + i].rotation.set(S.earx * 0.8, 0, s * Math.max(-0.1, d.ear * 1.5 + S.earz * 0.4));
    }
    // legs: from the shoulder to where the paw stands, whatever the body does
    b.in.updateMatrixWorld(true);
    V[2].copy(b.in.matrixWorld).invert();
    for (const [w, n] of ['f', 'h'].entries()) {
      const G = LEG[w];
      for (const i of [0, 1]) {
        const s = i ? 1 : -1,
          a = b[n + 'a' + i],
          up = a.parent,
          pitch = S[n + i + 'p'],
          c = G.L[2],
          f = G.L[3],
          ox = c[2] - f[2],
          oy = c[1];
        // where the wrist has to be: the paw turns about its toes' ground
        V[0].set(s * f[0] + S[n + i + 'x'], S[n + i + 'y'] - S.y + oy * Math.cos(pitch) - ox * Math.sin(pitch), f[2] + S[n + i + 'z'] - S.z + ox * Math.cos(pitch) + oy * Math.sin(pitch));
        V[1].copy(V[0]);
        // into the space of the chest or hip
        up.updateMatrixWorld(true);
        V[0].applyMatrix4(b.in.matrixWorld);
        up.worldToLocal(V[0]);
        const dx = V[0].x - a.rest[0],
          dy = V[0].y - a.rest[1],
          dz = V[0].z - a.rest[2],
          L = clamp(Math.hypot(dx, dy, dz), Math.abs(G.a - G.b) + 0.02, (G.a + G.b) * 0.998),
          to = Math.atan2(dz, dy),
          A = Math.acos(clamp((G.a * G.a + L * L - G.b * G.b) / (2 * G.a * L), -1, 1)) * G.bend,
          B = Math.acos(clamp((G.a * G.a + G.b * G.b - L * L) / (2 * G.a * G.b), -1, 1)),
          ta = to - A, // the way the upper bone points now
          tb = ta - G.bend * (B - Math.PI);
        // atan2(z, y) grows as x-rotation does
        const ra = ta - G.ra,
          rb = tb - G.rb - ra;
        a.rotation.set(ra, 0, Math.atan2(dx, -dy) * (Math.abs(dy) > 0.05 ? 1 : 0));
        b[n + 'b' + i].rotation.x = rb;
        let q = 0;
        for (let o = up; o && o !== b.in; o = o.parent) q += o.rotation.x;
        b[n + 'c' + i].rotation.x = pitch - q - ra - rb;
      }
    }
    // the face
    const joy = S.joy > 0.5,
      shut = !joy && S.shut > 0.5,
      bl = d.t % 3.7 < 0.13 ? 0.08 : 1,
      e = joy || shut ? 0.001 : 1;
    b.joy.scale.setScalar(joy ? 1 : 0.001);
    b.shut.scale.setScalar(shut ? 1 : 0.001);
    for (const i of [0, 1]) {
      b['eye' + i].scale.set(e, e * bl, e);
      b['brow' + i].position.y = b['brow' + i].rest[1] + S.brow * 0.016;
      b['brow' + i].rotation.z = (i ? -1 : 1) * S.brow * -0.3;
    }
  }
  // walking, trotting and running: the paws stay where they were put down while the body goes over them
  function gait(d, P) {
    const v = d.mv;
    if (v < 0.05) return;
    const w = Math.min(1, v / 0.7),
      run = smooth(2.7, 3.6, v),
      stride = lerp(0.52, 0.95, clamp((v - 1) / 3, 0, 1)), // how far a paw reaches from front to back
      duty = lerp(0.5, 0.36, run);
    d.ph += (v * d.dt * duty) / (stride * d.big);
    const at = { h0: lerp(0, 0, run), f1: lerp(0.06, 0.42, run), h1: lerp(0.5, 0.12, run), f0: lerp(0.56, 0.54, run) };
    for (const n in at) {
      const u = (((d.ph + at[n]) % 1) + 1) % 1;
      if (u < duty) paw(P, n, 0, 0, stride * (0.5 - u / duty) * w, -0.25 * smooth(0.8, 1, u / duty) * -1);
      else {
        const q = (u - duty) / (1 - duty),
          k = q * q * (3 - 2 * q);
        paw(P, n, 0, Math.sin(q * Math.PI) * (0.075 + run * 0.09) * w, stride * (k - 0.5) * w, Math.sin(q * Math.PI) * 0.8 * w * (1 - q * 0.8));
      }
    }
    const s = Math.sin(d.ph * TAU),
      c2 = Math.cos(d.ph * TAU * 2);
    // trot: a spring in every step. run: he folds and stretches
    P.y += w * ((1 - run) * (0.018 * c2 - 0.012) + run * (0.06 * Math.sin(d.ph * TAU + 1.2) + 0.02));
    P.rx += run * 0.13 * Math.sin(d.ph * TAU + 2.4);
    P.chestx += run * 0.2 * Math.sin(d.ph * TAU);
    P.hipx -= run * 0.12 * Math.sin(d.ph * TAU);
    P.rz += w * (1 - run) * s * 0.035;
    P.chesty += w * (1 - run) * s * 0.05;
    P.neckx += w * (0.05 * c2 * (1 - run)) + run * (0.28 - 0.16 * Math.sin(d.ph * TAU));
    P.headx -= run * 0.2;
    P.tailx += 0.4 * w - run * 0.25;
    P.taily += s * 0.3 * w * (1 - run);
    P.jaw += 0.5 * w;
    P.tong += w;
    P.earx += run * 0.3;
  }

  /* ---------- his tricks: [how long, (P pose, d dog, u seconds into it, was)] ---------- */
  const hop = (P, u, a, b, h) => {
    // crouch, fly, land
    const c = env(u, a - 0.16, a, a, a + 0.08) + env(u, b - 0.02, b + 0.05, b + 0.05, b + 0.22),
      q = u > a && u < b ? (u - a) / (b - a) : 0,
      y = 4 * q * (1 - q) * h;
    P.y += y - c * 0.09;
    for (const n of ['f0', 'f1', 'h0', 'h1']) paw(P, n, 0, y ? y + 0.05 * Math.sin(q * Math.PI) : 0, y ? (n[0] === 'f' ? 0.09 : -0.07) * Math.sin(q * Math.PI) : 0, y ? 0.5 * Math.sin(q * Math.PI) : 0);
    P.earz += y * 2.2;
    return y;
  };
  const cloud = (d, u) => {
    const a = d.ry + Math.PI + (Math.random() - 0.5) * 0.9,
      s = Math.sin(a),
      c = Math.cos(a),
      o = d.big * 0.52;
    Life.puff('puff', d.x + s * o, d.y + 0.5 * d.big, d.z + c * o, s * 0.5, 0.35 + Math.random() * 0.3, c * 0.5, 0.17 + Math.random() * 0.1, 1.8, ['#5f8a1f', '#7fa62c', '#4c7a24'][Math.floor(u * 7) % 3]);
  };
  const TRICKS = {
    // round and round after his own tail
    spin: [1.7, (P, d, u) => {
      const k = env(u, 0, 0.25, 1.4, 1.7);
      P.ry = smooth(0.08, 1.55, u) * TAU * 2;
      P.chesty += k * 0.55;
      P.heady += k * 0.8;
      P.taily += k * 0.6;
      P.joy += k;
      const h = u * 5.5;
      for (const [n, o] of [['f0', 0], ['h1', 0.1], ['f1', 0.5], ['h0', 0.6]]) paw(P, n, 0, Math.max(0, Math.sin((h + o) * TAU)) * 0.08 * k, Math.cos((h + o) * TAU) * 0.05 * k, 0);
      P.y += Math.abs(Math.sin(h * TAU)) * 0.03 * k;
    }],
    // up on his behind, paws together: please, please, please
    beg: [2.6, (P, d, u) => {
      const k = env(u, 0.05, 0.45, 2.2, 2.55),
        w = Math.sin(u * 13) * env(u, 0.5, 0.7, 1.9, 2.1);
      mix(P, k, UP);
      paw(P, 'f0', 0.035 * k, (0.5 + w * 0.05) * k, 0.02 * k, 0.9 * k);
      paw(P, 'f1', -0.035 * k, (0.5 + w * 0.05) * k, 0.02 * k, 0.9 * k);
      P.brow += k;
      P.headz += Math.sin(u * 3) * 0.16 * k;
      P.jaw += 0.5 * k;
      P.tong += k;
    }],
    // down, over on his back with all four paws in the air, and round again
    roll: [2.3, (P, d, u) => {
      const k = env(u, 0, 0.35, 1.9, 2.25),
        r = smooth(0.35, 0.95, u) * 0.5 + smooth(1.2, 1.8, u) * 0.5,
        b = Math.sin(r * Math.PI) ** 2;
      mix(P, k, LIE);
      P.rz = r * TAU;
      P.y += b * 1.03;
      P.x += Math.sin(r * TAU) * 0.4;
      P.neckx += b * 0.75;
      P.headx += b * 0.25;
      for (const n of ['f0', 'f1', 'h0', 'h1']) P[n + 'y'] += b * 1.0;
      const w = Math.sin(u * 16) * b;
      for (const [n, s] of [['f0', 1], ['f1', -1], ['h0', -1], ['h1', 1]]) paw(P, n, 0, (0.03 + s * w * 0.06) * b, (n[0] === 'f' ? -0.18 : -0.1) * b, 0.9 * b);
      P.joy += b * 1.2;
      P.jaw += b;
      P.tong += b * 1.2;
      P.earz += b * 0.6;
    }],
    hop: [0.75, (P, d, u) => (hop(P, u, 0.18, 0.55, 0.3), (P.joy += 1), (P.jaw += 0.6))],
    sit: [1.4, (P, d) => (d.down = 1)],
    // the front goes down, the behind stays up: come on, throw it!
    bow: [1.7, (P, d, u) => {
      const k = env(u, 0, 0.22, 1.35, 1.65);
      mix(P, k, BOW);
      P.hipx += Math.sin(u * 14) * 0.02 * k;
      P.rz += Math.sin(u * 14) * 0.05 * k;
      P.jaw += k * 0.8;
      P.tong += k;
      P.earz += k * 0.25;
    }],
    // sits and gives a paw
    paw: [2.3, (P, d, u) => {
      const k = env(u, 0.35, 0.65, 1.75, 2.05);
      d.down = 1;
      paw(P, 'f1', -0.05 * k, (0.34 + Math.sin(u * 10) * 0.045 * env(u, 0.7, 0.8, 1.5, 1.7)) * k, 0.24 * k, -0.7 * k);
      P.rz -= 0.09 * k;
      P.headz += 0.22 * k;
      P.headx -= 0.1 * k;
      P.jaw += 0.5;
      P.tong += 1;
    }],
    // nose down, busy tongue
    lick: [2.4, (P, d, u) => {
      const k = env(u, 0, 0.35, 2.05, 2.4),
        s = Math.sin(u * 15);
      mix(P, k, { hipx: 0.1, neckx: 0.95, headx: 0.25, chestx: 0.12, f0z: 0.05, f1z: 0.03, y: -0.03 });
      P.headx += s * 0.07 * k;
      P.heady += Math.sin(u * 2.4) * 0.35 * k;
      P.jaw += (0.45 + s * 0.25) * k;
      P.tong += (0.9 + s * 0.5) * k;
      P.shut += k > 0.8 ? 1 : 0;
      P.tailx += 0.4 * k;
    }],
    // from the nose to the tip of the tail
    shake: [1.3, (P, d, u) => {
      const k = env(u, 0, 0.12, 0.9, 1.25),
        s = Math.sin(u * 42);
      P.rz += s * 0.17 * k;
      P.headz -= Math.sin(u * 42 - 1) * 0.4 * k;
      P.taily += s * 0.6 * k;
      P.earz += (0.5 + 0.5 * Math.sin(u * 42)) * 1.2 * k;
      P.shut += k;
      P.y -= 0.03 * k;
    }],
    // two barks, front paws off the ground
    woof: [0.9, (P, d, u, was) => {
      for (const a of [0.12, 0.42]) {
        if (was < a && u >= a && a < 0.2) Sound.play('woof');
        const k = env(u, a - 0.04, a + 0.03, a + 0.1, a + 0.22);
        P.jaw += k * 1.5;
        P.headx -= k * 0.3;
        P.hipx -= k * 0.12;
        P.y += k * 0.04;
        paw(P, 'f0', 0, k * 0.08, 0, 0);
        paw(P, 'f1', 0, k * 0.08, 0, 0);
        P.earz += k * 0.4;
      }
    }],
    // stands still, thinks, lifts the tail... a green cloud. Who, me? He looks round, sniffs it, is surprised, and very pleased
    toot: [4.2, (P, d, u, was) => {
      const a = env(u, 0, 0.35, 1.2, 1.55),
        l = env(u, 1.5, 1.8, 2.5, 2.75),
        j = smooth(2.7, 2.9, u);
      mix(P, a, { y: -0.05, hipx: -0.2, neckx: 0.12, tailx: 1.25, curl: 0.3, h0x: -0.03, h1x: 0.03, h0z: 0.05, h1z: 0.05 });
      P.rz += Math.sin(u * 40) * 0.025 * env(u, 0.5, 0.7, 1.1, 1.3);
      P.shut += env(u, 0.3, 0.4, 1.2, 1.3);
      P.brow += a + l;
      P.jaw -= a;
      if (was < 0.75 && u >= 0.75) Sound.play('toot');
      if (u > 0.75 && u < 2 && Math.floor(u * 7) !== Math.floor(was * 7)) cloud(d, u);
      P.taily += a * Math.sin(u * 30) * 0.12;
      P.chesty += l * 0.5;
      P.heady += l * 1.5;
      P.headx += l * (0.1 + Math.sin(u * 22) * 0.05);
      P.earz += env(u, 2.35, 2.45, 2.7, 2.9) * 0.8;
      if (j) (P.joy += j), (P.jaw += j * 0.9), (P.tong += j * 1.2), (d.glad = Math.max(d.glad, 0.2)), (P.headz += Math.sin(u * 5) * 0.12 * j);
    }],
    // eyes up at whoever is petting him, and the hind leg cannot keep still
    bliss: [2.6, (P, d, u) => {
      const k = env(u, 0, 0.3, 2.2, 2.6);
      d.down = 1;
      P.headx -= 0.32 * k;
      P.headz += (0.2 + Math.sin(u * 5) * 0.1) * k;
      P.joy += k;
      P.jaw += k * 0.6;
      P.tong += k;
      paw(P, 'h1', 0, Math.abs(Math.sin(u * 24)) * 0.05 * env(u, 0.7, 0.9, 2, 2.3), 0, 0);
    }],
  };
  // what he does while he waits: [first second, last second of a 9 second round, what]
  const IDLE = [
    (P, k) => ((P.headz += 0.38 * k), (P.earz += 0.25 * k), (P.brow += k), (P.jaw -= k)), // what was that?
    (P, k, t) => ((P.heady += 0.75 * k), (P.headx += Math.sin(t * 12) * 0.03 * k), (P.jaw -= k)), // sniffs the wind
    (P, k) => ((P.heady -= 0.7 * k), (P.headx -= 0.3 * k), (P.joy += k)), // looks up at Zak
  ];
  function pose(d, T) {
    const P = REST(),
      t = d.t,
      still = d.mv < 0.05;
    const sit = d.sit;
    // breathing, panting, the tail that never stops
    P.chestx += Math.sin(t * 2.4) * 0.012;
    P.jaw += still ? 0.32 + 0.1 * Math.sin(t * 9) : 0.1;
    P.tong += still ? 0.8 + 0.12 * Math.sin(t * 9) : 0.6;
    P.headx += Math.sin(t * 9) * 0.008 + Math.sin(t * 1.1) * 0.03;
    P.neckx += Math.sin(t * 2.4) * 0.012;
    P.heady += d.look || 0;
    if (d.trick === 'hold') P.jaw = 0.42;
    mix(P, sit, { ...SIT, h0z: SIT.h0z, h1z: SIT.h1z });
    const wag = d.glad > 0 ? 17 : d.mv > 0.05 ? 0 : 8;
    P.taily += Math.sin(t * wag) * (d.glad > 0 ? 0.75 : 0.42);
    if (d.glad > 0) (P.chesty += Math.sin(t * 17) * 0.05), (P.rz += Math.sin(t * 17 + 0.6) * 0.03 * (1 - sit));
    gait(d, P);
    const job = d.todo[0];
    if (typeof job === 'string') TRICKS[job][1](P, d, d.at, d.was);
    else if (still && !job) {
      const u = (t + d.x * 3) % 9;
      if (u > 3 && u < 5.6) IDLE[Math.floor((t + d.x * 3) / 9) % 3](P, env(u, 3, 3.3, 5.2, 5.6), t);
    }
    if (d.ball && d.mouth) (P.jaw = 0.62), (P.tong = 0);
    // ease
    const dt = d.dt,
      S = d.S || (d.S = { ...P }),
      k = 1 - Math.exp(-dt * 22);
    if (Math.abs(S.ry - P.ry) > 5) S.ry -= Math.round((S.ry - P.ry) / TAU) * TAU;
    if (Math.abs(S.rz - P.rz) > 5) S.rz -= Math.round((S.rz - P.rz) / TAU) * TAU;
    const feet = 1 - Math.exp(-dt * 40);
    for (const n in P) S[n] += (P[n] - S[n]) * (/^[fh]\d/.test(n) ? feet : k);
    // ears and the tip of the tail swing after
    const up = S.y + S.headx * -0.1 + d.y,
      vy = clamp((up - (d.upWas ?? up)) / Math.max(dt, 0.008), -2, 2);
    d.upWas = up;
    d.earV = (d.earV || 0) + ((-vy * 0.55 - d.ear) * 160 - (d.earV || 0) * 9) * Math.min(dt, 0.03);
    d.ear = clamp(d.ear + d.earV * Math.min(dt, 0.03), -0.1, 1.1);
    d.lag = (d.lag || 0) + (S.taily * 0.9 - (d.lag || 0)) * (1 - Math.exp(-dt * 13));
    d.g.position.set(d.x, d.y, d.z);
    d.g.rotation.y = d.ry;
    d.g.scale.setScalar(d.big);
    joints(d);
    d.R.mesh.geometry.userData.used.add(d.R.mesh.skeleton);
  }

  /* ---------- what he does ---------- */
  function ballOf() {
    const k = new Kit();
    k.s('#d9ee4a', [0, 0, 0], 0.085);
    k.t('#fffdf0', [0, 0, 0], 0.078, 0.12, TAU, [0.6, 0.5, 0]);
    k.t('#fffdf0', [0, 0, 0], 0.078, 0.12, TAU, [-0.9, 0.7, 0]);
    return k.mesh('folk');
  }
  // u: whom he belongs to
  function come(u, x, z, ry = u.ry) {
    const R = doll(),
      d = { R, g: R.g, x, z, y: World.y(x, z), ry, mv: 0, ph: 0, sit: 0, glad: 1, look: 0, u, todo: [], t: 0, dt: 0.016, big: 1.12, ear: 0, S: null };
    World.scene.add(d.g);
    pose(d);
    return d;
  }
  // reindeer for a day (xmas.js)
  function antlers(d) {
    const k = new Kit(),
      wood = '#8a5f3f';
    k.t('#cf3a3c', [0, 0.02, -0.005], [0.196, 0.262, 0.12], 0.075, Math.PI, [0, 0, 0]);
    for (const s of [-1, 1]) {
      k.tube(wood, [[s * 0.075, 0.255, 0], [s * 0.115, 0.36, -0.01], [s * 0.2, 0.44, -0.02], [s * 0.22, 0.54, -0.02]], 0.019);
      k.tube(wood, [[s * 0.108, 0.34, 0], [s * 0.09, 0.43, 0.02], [s * 0.1, 0.49, 0.03]], 0.016);
      k.tube(wood, [[s * 0.185, 0.43, -0.02], [s * 0.26, 0.45, 0], [s * 0.29, 0.5, 0.01]], 0.015);
      for (const [x, y, z, r] of [[0.22, 0.54, -0.02, 0.019], [0.1, 0.49, 0.03, 0.016], [0.29, 0.5, 0.01, 0.015]]) k.e(wood, [s * x, y, z], r);
      k.s('#ffd24d', [s * 0.075, 0.258, 0.02], 0.03);
    }
    d.R.head.add(k.mesh('folk'));
  }
  function go(d) {
    d.g.removeFromParent();
    d.ball?.removeFromParent();
    d.ball?.geometry?.dispose();
    d.g.traverse((q) => (q.skeleton ? q.skeleton.dispose() : q.geometry?.dispose()));
  }
  // what he does next: 'spin', ..., or { to: [x, z] }, { face: angle }, { fetch: [x, z] }
  const then = (d, ...L) => void d.todo.push(...L);
  function walk(d, x, z, v, dt) {
    const dx = x - d.x,
      dz = z - d.z,
      q = Math.hypot(dx, dz);
    if (q < 0.1) return (d.mv = 0), true;
    const a = Math.atan2(dx, dz),
      off = Math.atan2(Math.sin(a - d.ry), Math.cos(a - d.ry)),
      // he gathers speed, turns in a curve, and slows down before he is there
      want = v * clamp(1.4 - Math.abs(off), 0.25, 1) * clamp(q / 0.5, 0.35, 1);
    d.v = (d.v || 0) + (want - (d.v || 0)) * Math.min(1, dt * 9);
    const m = Math.min(q, d.v * dt);
    d.ry += off * Math.min(1, dt * 10);
    d.x += (dx / q) * m;
    d.z += (dz / q) * m;
    d.mv = d.v;
    return false;
  }
  const turn = (d, a, dt, s = 9) => {
    const o = Math.atan2(Math.sin(a - d.ry), Math.cos(a - d.ry));
    d.ry += o * Math.min(1, dt * s);
    if (Math.abs(o) > 0.15) d.mv = 0.45; // little steps
    return Math.abs(o) < 0.08;
  };
  // the ball: he bows, it is thrown, chased, caught on the bounce and brought back
  function fetch(d, job, dt) {
    const f = (job.f ||= { st: 0, t: 0 }),
      [x, z] = job.fetch,
      u = d.u;
    f.t += dt;
    if (!f.st) {
      f.st = 1;
      d.ball ||= ballOf();
      World.scene.add(d.ball);
      u.ry = Math.atan2(x - u.x, z - u.z);
      gesture(u, 'throw', 1.2);
      Sound.play('woof');
    }
    if (f.st === 1) {
      const k = clamp((f.t - 0.5) / 0.75, 0, 1),
        y = World.y(x, z) + 0.085,
        s = Math.sin(u.ry),
        c = Math.cos(u.ry),
        b = clamp((f.t - 1.25) / 0.45, 0, 1);
      if (f.t < 0.5) {
        // in Zak's hand
        const h = u.R.hands[1];
        h.updateWorldMatrix(true, false);
        d.ball.position.set(0, -0.36, 0.05).applyMatrix4(h.matrixWorld);
        f.a = d.ball.position.toArray();
        turn(d, Math.atan2(u.x - d.x, u.z - d.z), dt);
      } else {
        d.ball.position.set(lerp(f.a[0], x, k) + s * b * 0.25, lerp(f.a[1], y, k) + 4 * k * (1 - k) * 0.9 + 4 * b * (1 - b) * 0.32, lerp(f.a[2], z, k) + c * b * 0.25);
        d.ball.rotation.x += dt * 12;
      }
      if (f.t > 0.62 && walk(d, x + s * 0.02, z + c * 0.02, 4.6, dt) && k === 1) {
        f.st = 2;
        d.mouth = 1;
        d.R.head.add(d.ball);
        d.ball.position.set(0, 0.012, 0.285);
        d.ball.scale.setScalar(0.92);
        d.v = 0.5;
      }
      return false;
    }
    if (f.st === 2) {
      const s = job.back || [u.x + 0.5, u.z + 0.75];
      if (!walk(d, s[0], s[1], 3.6, dt)) return false;
      f.st = 3;
      f.t = 0;
      d.glad = 4;
      gesture(u, 'stroke', 2.4);
      u.ry = Math.atan2(d.x - u.x, d.z - u.z);
      return false;
    }
    // in front of Zak: here you are!
    d.down = 1;
    turn(d, Math.atan2(u.x - d.x, u.z - d.z) * 0.5, dt);
    if (f.t < 0.7) return false;
    d.ball.removeFromParent();
    d.ball = null;
    d.mouth = 0;
    d.todo.splice(1, 0, 'bliss');
    Sound.play('heart');
    return true;
  }
  function tick(d, dt) {
    d.t += dt;
    d.dt = dt;
    d.mv = 0;
    d.down = 0;
    d.look += (0 - d.look) * Math.min(1, dt * 4);
    const job = d.todo[0];
    if (job) {
      let done;
      if (typeof job === 'string') {
        d.was = d.fresh ? d.at : 0;
        d.at = d.was + dt;
        d.fresh = 1;
        done = d.at >= TRICKS[job][0];
        if (done && job !== 'lick') d.glad = Math.max(d.glad, 1.6);
      } else if (job.to) done = walk(d, ...job.to, job.v || 2.2, dt);
      else if (job.fetch) done = fetch(d, job, dt);
      else done = turn(d, job.face, dt);
      if (done) {
        d.at = d.fresh = 0;
        d.todo.shift();
        if (job === 'spin' && d.S) d.S.ry = 0;
        if (job === 'roll' && d.S) d.S.rz = 0;
      }
    } else if (d.u.to || Math.hypot(d.u.x - d.x, d.u.z - d.z) > 2.1) {
      // at Zak's heels
      const a = d.u.ry + 0.9;
      walk(d, d.u.x + Math.sin(a) * 1.05, d.u.z + Math.cos(a) * 1.05, 2, dt);
    }
    if (!d.mv) d.v = 0;
    d.glad = Math.max(0, d.glad - dt);
    d.y = World.y(d.x, d.z);
    pose(d);
    d.sit += ((d.down || (!job && !d.mv) ? 1 : 0) - d.sit) * Math.min(1, dt * 6);
  }
  return { come, go, antlers, then, tick, pose, TRICKS, doll };
})();
