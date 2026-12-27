// Hair and eyes for people. Hair is a grooved cap with a real hairline, and thick tapering locks laid over it, each lighter in the middle and with a soft shine.
// Eyes are thin painted layers that follow the curve of the head, so they look right from every side. Used by mirror.js and models.js.
const Hair = (() => {
  const { onHead } = HEAD,
    H = { s: [0.47, 0.44, 0.43], chub: 0.1 }, // the player's head, as in models.js
    V = (x, y, z) => new THREE.Vector3(x, y, z),
    dirOf = (yaw, pit) => V(Math.sin(yaw) * Math.cos(pit), Math.sin(pit), Math.cos(yaw) * Math.cos(pit)),
    // a point over the head in a direction, and the way it faces
    over = (d, lift) => {
      if (tight) lift = Math.min(lift, lerp(1, 0.012, smooth(0.42, 0.62, d.y))); // under a hat
      const q = onHead(H, Math.atan2(d.x, d.z), Math.asin(clamp(d.y, -1, 1)), lift);
      return V(...q.p);
    },
    on = (yaw, pit, lift) => over(dirOf(yaw, pit), lift),
    wrapA = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  let tight = false,
    hat = null; // how far out the hat is (Wear.shell)
  // nothing pokes out through a hat: what would, lies just under it
  const under = (x, y, z, gap = 0.02) => {
    const f = hat && hat(x, y, z, 1),
      r = Math.hypot(x, y, z);
    return f && r > f - gap ? Math.min(r, Math.max(r / Math.hypot(x / H.s[0], y / H.s[1], z / H.s[2]) + 0.012, f - gap)) / r : 1; // but never into the head
  };
  const tuck = (P) => {
    if (hat) for (let i = 0; i < P.length; i += 3) { const f = under(P[i], P[i + 1], P[i + 2]); (P[i] *= f), (P[i + 1] *= f), (P[i + 2] *= f); }
    return P;
  };
  function mesh(P, C, I) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
    g.setIndex(I);
    g.computeVertexNormals();
    return g;
  }
  // along a table of [angle, value], smooth in between
  const table = (T) => (a) => {
    a = Math.abs(wrapA(a));
    let i = 1;
    while (i < T.length - 1 && T[i][0] < a) i++;
    const [a0, v0] = T[i - 1],
      [a1, v1] = T[i];
    return lerp(v0, v1, smooth(a0, a1, a));
  };
  // where the hair ends, all round: 0 is the front, PI the nape
  const LINE = { short: table([[0, 0.6], [0.7, 0.5], [1.0, 0.18], [1.24, -0.12], [1.42, 0.12], [1.72, 0.1], [2.0, -0.42], [3.15, -0.68]]) };
  LINE.high = table([[0, 0.62], [0.8, 0.5], [1.12, 0.1], [1.4, 0.16], [1.75, 0.12], [2.05, -0.2], [3.15, -0.42]]);
  LINE.full = table([[0, 0.6], [0.7, 0.5], [1.0, 0.1], [1.3, -0.35], [2, -0.6], [3.15, -0.75]]);
  /* the cap. to: which way the hair runs ([yaw, pitch] of the whorl), n: how many locks go round, deep: how deep the grooves are */
  function cap(k, c, o = {}) {
    const { line = LINE.short, lift = 0.042, to = [Math.PI, 1.12], n = 17, deep = 0.013, shine = 0.21, bump } = o,
      A = 68,
      B = 13,
      pole = dirOf(...to),
      P = [],
      C = [],
      I = [],
      q = new THREE.Quaternion(),
      ax = V();
    for (let j = 0; j <= B; j++)
      for (let i = 0; i <= A; i++) {
        const yaw = (i / A) * TAU,
          e = dirOf(yaw, line(yaw)),
          u = j / B,
          v = Math.min(1, u * 1.09);
        ax.crossVectors(pole, e).normalize();
        const full = pole.angleTo(e);
        q.setFromAxisAngle(ax, full * v);
        const d = pole.clone().applyQuaternion(q),
          // locks of uneven width
          w = yaw * n + Math.sin(yaw * 3 + 1) * 0.9 + Math.sin(yaw * 5) * 0.5,
          g = Math.abs(Math.cos(w / 2)) ** 0.7, // 0 in a groove
          far = smooth(0.05, 0.5, u),
          rim = u > 0.93 ? 1 - (u - 0.93) / 0.07 : 1;
        let l = lift * (0.85 + 0.15 * Math.sin(Math.min(1, u * 1.4) * Math.PI)) + (g - 0.6) * deep * far;
        if (bump) l += bump(d, u);
        l = lerp(-0.012, l, Math.sqrt(rim));
        const p = over(d, l),
          band = Math.exp(-(((u - 0.46 - 0.035 * Math.sin(w)) / 0.085) ** 2)) * far, // the shine
          t = 0.8 + 0.2 * lerp(0.75, g, far) + band * shine * (0.5 + 0.5 * g) - (1 - rim) * 0.2;
        P.push(p.x, p.y, p.z);
        C.push(t, t, t);
        if (i < A && j < B) {
          const a = j * (A + 1) + i;
          I.push(a, a + A + 1, a + 1, a + 1, a + A + 1, a + A + 2);
        }
      }
    k.add(mesh(tuck(P), C, I), c, [0, 0, 0], 1, [0, 0, 0], 'lit', 0);
  }
  const ENDS = {
    tip: (t) => (0.45 + 0.55 * smooth(0, 0.32, t)) * (1 - smooth(0.42, 1.08, t) ** 1.25),
    round: (t) => (0.45 + 0.55 * smooth(0, 0.35, t)) * Math.sqrt(Math.max(0, 1 - (Math.max(0, t - 0.8) / 0.2) ** 2)),
    leaf: (t) => Math.sin(Math.PI * clamp(t * 0.96 + 0.03, 0, 1)) ** 0.7,
    even: (t) => (t < 0.06 ? t / 0.06 : t > 0.94 ? (1 - t) / 0.06 : 1) ** 0.5,
  };
  /* one lock. pts: a path through the air, w: half its width, h: half its thickness */
  function lock(k, c, pts, w, h, o = {}) {
    const { end = 'tip', seg = 11, mid = V(0, 0, -0.03), shine = 0.16, at = 0.36, root = 0.8 } = o,
      f = typeof end === 'function' ? end : ENDS[end],
      L = pts.map((p) => (p.isVector3 ? p : V(...p))),
      curve = new THREE.CatmullRomCurve3(L, false, 'centripetal'),
      N = 8,
      P = [],
      C = [],
      I = [];
    for (let j = 0; j <= seg; j++) {
      const t = j / seg,
        p = curve.getPoint(t),
        T = curve.getTangent(t),
        out = p.clone().sub(typeof mid === 'function' ? mid(t) : mid);
      out.addScaledVector(T, -out.dot(T)).normalize();
      const side = V().crossVectors(T, out).normalize(),
        a = Math.max(0.0015, w * f(t)),
        b = Math.max(0.0015, h * Math.sqrt(f(t)) * (f(t) > 0 ? 1 : 0));
      for (let i = 0; i < N; i++) {
        const q = (i / N) * TAU,
          x = Math.cos(q),
          y = Math.sin(q),
          r = p.clone().addScaledVector(side, x * a).addScaledVector(out, (y > 0 ? y : y * 0.6) * b),
          top = Math.max(0, y),
          s = lerp(root, 1, smooth(0, 0.35, t)) * (0.8 + 0.22 * top) + shine * top * Math.exp(-(((t - at) / 0.12) ** 2));
        P.push(r.x, r.y, r.z);
        C.push(s, s, s);
        if (j < seg) {
          const m = j * N + i,
            n = j * N + ((i + 1) % N);
          I.push(m, m + N, n, n, m + N, n + N);
        }
      }
    }
    k.add(mesh(tuck(P), C, I), c, [0, 0, 0], 1, [0, 0, 0], 'lit', 0);
  }
  // a lock lying on the head from one place to another; bow: how far it bends sideways, up: how it stands off in the middle
  const lay = (k, c, [y0, p0], [y1, p1], w, o = {}) => {
    const { up = 0.075, from = 0.002, tip = 0.05, bow = 0, h = 0.034 } = o,
      L = [];
    for (let i = 0; i <= 4; i++) {
      const t = i / 4,
        s = Math.sin(t * Math.PI);
      L.push(on(lerp(y0, y1, t ** 1.15) + bow * s, lerp(p0, p1, t), t < 0.5 ? lerp(from, up, t * 2) : lerp(up, tip, t * 2 - 1)));
    }
    lock(k, c, L, w, h, o);
  };
  // a lock that runs over the head and then hangs. len: how far below the ears, curl: 1 straight, less turns in, more turns out; sway: sideways
  const hang = (k, c, yaw, len, w, o = {}) => {
    const { curl = 0.92, sway = 0, from = 1.1, off = 0.055, h = 0.045, wave = 0 } = o,
      a = on(yaw, -0.12, off),
      L = [on(yaw, from, -0.02), on(yaw, (from - 0.12) / 2, off * 0.92), a],
      n = wave ? 5 : 3;
    for (let i = 1; i <= n; i++) {
      const t = i / n,
        q = lerp(1, curl, t * t),
        z = wave * Math.sin(t * 9 + yaw * 2);
      L.push(V(a.x * q + sway * t + z * Math.cos(yaw), a.y - len * t, a.z * q - z * Math.sin(yaw)));
    }
    lock(k, c, L, w, h, { seg: wave ? 18 : 13, end: 'round', at: 0.3, ...o });
  };
  const TIE = '#e8566f';
  const tie = (k, p, r, rot = [Math.PI / 2, 0, 0]) => k.add(GEO.tor(0.34, TAU, 14), TIE, p, r, rot, 'lit', 0.1);
  /* ---------- fringes ---------- */
  const FRINGE = {
    // swept to one side
    side(k, c) {
      for (const [a, b, w] of [[[-0.2, 1.05], [-0.98, 0.16], 0.085], [[-0.1, 1.08], [-0.66, 0.34], 0.088], [[0.02, 1.1], [-0.3, 0.42], 0.09], [[0.12, 1.1], [0.06, 0.47], 0.088], [[0.22, 1.08], [0.46, 0.42], 0.092], [[0.3, 1.02], [0.84, 0.26], 0.09], [[0.42, 0.95], [1.1, -0.02], 0.075]]) lay(k, c, a, b, w, { bow: b[0] * 0.12 });
    },
    // straight and full
    full(k, c) {
      for (let i = 0; i < 7; i++) {
        const q = i - 3;
        lay(k, c, [q * 0.17, 1.12], [q * 0.265, 0.33 + (i % 2) * 0.035 - Math.abs(q) * 0.012], 0.085 - Math.abs(q) * 0.003, { end: 'round', up: 0.078, tip: 0.05 });
      }
    },
    // parted in the middle, like curtains
    part(k, c) {
      for (const s of [-1, 1]) {
        lay(k, c, [s * 0.05, 1.2], [s * 0.4, 0.46], 0.088, { bow: s * 0.12 });
        lay(k, c, [s * 0.1, 1.14], [s * 0.76, 0.3], 0.095, { bow: s * 0.16 });
        lay(k, c, [s * 0.2, 1.05], [s * 1.1, 0.0], 0.09, { bow: s * 0.14 });
      }
    },
    // a few loose ones on tied hair
    wisp(k, c) {
      for (const [a, b, w] of [[[-0.05, 1.12], [-0.82, 0.24], 0.085], [[0.02, 1.14], [-0.42, 0.4], 0.09], [[0.08, 1.14], [0.12, 0.46], 0.07], [[0.14, 1.12], [0.62, 0.36], 0.09], [[0.2, 1.08], [1.0, 0.1], 0.078]]) lay(k, c, a, b, w, { bow: b[0] * 0.12 });
    },
  };
  const sides = (k, c, p = -0.32) => { for (const s of [-1, 1]) lay(k, c, [s * 0.92, 0.72], [s * 1.2, p], 0.07, { bow: s * 0.05, tip: 0.035 }); };
  const crown = (k, c) => { for (const [a, b, w] of [[[2.7, 1.2], [1.3, 0.72], 0.09], [[-2.7, 1.2], [-1.35, 0.7], 0.09], [[3.0, 1.1], [2.35, 0.35], 0.1], [[-3.0, 1.1], [-2.4, 0.3], 0.1], [[3.14, 1.05], [3.3, 0.1], 0.105]]) lay(k, c, a, b, w, { up: 0.07, tip: 0.045 }); };
  const nape = (k, c, len = 0.12) => { for (let i = -3; i < 4; i++) lay(k, c, [Math.PI + i * 0.33, 0.5], [Math.PI + i * 0.3, -0.7 - len - (i % 2 ? 0.08 : 0)], 0.1, { up: 0.062, tip: 0.02, from: -0.02 }); };
  /* ---------- the styles. bare: no hat, so there may be something on top ---------- */
  const STYLE = {
    tuft(k, c, bare) {
      cap(k, c);
      if (bare) crown(k, c);
      nape(k, c);
      FRINGE.side(k, c);
      sides(k, c);
      if (bare) {
        lock(k, c, [[0, 0.46, -0.1], [0.03, 0.56, -0.1], [0.11, 0.6, -0.06]], 0.035, 0.025, { mid: V(-0.1, 0.4, 0) });
        lock(k, c, [[-0.02, 0.46, -0.12], [-0.04, 0.53, -0.14], [-0.11, 0.55, -0.16]], 0.03, 0.022, { mid: V(0.1, 0.4, 0) });
      }
    },
    bob(k, c) {
      cap(k, c, { line: LINE.full });
      for (let i = -5; i < 6; i++) hang(k, c, Math.PI + i * 0.34, 0.2 - Math.abs(i) * 0.004, 0.118, { curl: 0.76, off: 0.06 });
      for (const s of [-1, 1]) hang(k, c, s * 1.18, 0.21, 0.09, { curl: 0.86, off: 0.055, end: 'tip' });
      FRINGE.full(k, c);
    },
    wave(k, c) {
      cap(k, c, { line: LINE.full });
      for (let i = -5; i < 6; i++) hang(k, c, Math.PI + i * 0.34, 0.36 + (i % 2 ? 0.04 : 0), 0.115, { curl: 1.0, off: 0.06, wave: 0.032, end: 'tip' });
      for (const s of [-1, 1]) hang(k, c, s * 1.2, 0.36, 0.085, { curl: 0.98, wave: 0.035, end: 'tip' });
      FRINGE.side(k, c);
    },
    long(k, c) {
      cap(k, c, { line: LINE.full });
      for (let i = -5; i < 6; i++) hang(k, c, Math.PI + i * 0.32, 0.66 - Math.abs(i) * 0.02 + (i % 2 ? 0.05 : 0), 0.12, { curl: 0.74, off: 0.055, end: 'tip', at: 0.24 });
      for (const s of [-1, 1]) hang(k, c, s * 1.16, 0.56, 0.078, { curl: 0.8, off: 0.05, end: 'tip' });
      FRINGE.part(k, c);
    },
    pony(k, c, bare) {
      const y = bare ? 0.2 : -0.02;
      cap(k, c, { line: LINE.high, to: [Math.PI, 0.45], n: 19, shine: 0.12 });
      FRINGE.wisp(k, c);
      sides(k, c, -0.38);
      tie(k, [0, y, -0.5], 0.078, [0.25, 0, 0]);
      const mid = V(0, y - 0.1, -0.35);
      for (const [x, d, l, w] of [[0, 0.1, 0.62, 0.12], [-0.1, 0.06, 0.52, 0.1], [0.1, 0.06, 0.54, 0.1], [-0.05, 0.15, 0.5, 0.09], [0.06, 0.15, 0.56, 0.09]]) lock(k, c, [[0, y, -0.49], [x * 0.9, y + 0.05, -0.6 - d], [x * 1.3, y - l * 0.45, -0.64 - d], [x * 0.7 + 0.04, y - l, -0.54 - d * 0.6]], w, 0.065, { mid, end: 'tip', at: 0.3, seg: 14 });
    },
    bun(k, c, bare) {
      cap(k, c, { line: LINE.high, to: bare ? [Math.PI, 1.3] : [Math.PI, 0.1], n: 19, shine: 0.13 });
      FRINGE.wisp(k, c);
      sides(k, c, -0.4);
      const [y, z] = bare ? [0.55, -0.1] : [-0.02, -0.53],
        mid = V(0, y, z),
        up = bare ? V(0, 0.98, -0.18) : V(0, 0.1, -1);
      up.normalize();
      const e1 = V(1, 0, 0),
        e2 = V().crossVectors(up, e1).normalize();
      k.add(GEO.sph(12, 8), c, [0, y, z], [0.15, 0.13, 0.15], [0, 0, 0], 'lit', 0.15);
      // three locks wound round it
      for (let j = 0; j < 3; j++) {
        const L = [];
        for (let i = 0; i <= 8; i++) {
          const a = j * 2.09 + i * 0.52,
            r = 0.165 - i * 0.012,
            h = -0.07 + i * 0.026;
          L.push(mid.clone().addScaledVector(e1, Math.cos(a) * r).addScaledVector(e2, Math.sin(a) * r).addScaledVector(up, h));
        }
        lock(k, c, L, 0.07, 0.045, { mid, end: 'leaf', seg: 18, at: 0.5 });
      }
      tie(k, mid.clone().addScaledVector(up, -0.1).toArray(), 0.115, bare ? [Math.PI / 2 - 0.18, 0, 0] : [0.1, 0, 0]);
    },
    buns(k, c, bare) {
      cap(k, c, { line: LINE.high, to: [Math.PI, 1.0], n: 19, shine: 0.13 });
      FRINGE.full(k, c);
      sides(k, c, -0.36);
      for (const s of [-1, 1]) {
        const m = bare ? V(s * 0.31, 0.42, -0.1) : V(s * 0.46, -0.14, -0.2);
        k.add(GEO.sph(11, 8), c, m.toArray(), [0.115, 0.115, 0.115], [0, 0, 0], 'lit', 0.15);
        const up = bare ? V(s * 0.6, 0.8, -0.1).normalize() : V(s, -0.1, -0.3).normalize(),
          e1 = V(0, 0.3, 1).cross(up).normalize(),
          e2 = V().crossVectors(up, e1);
        for (let j = 0; j < 3; j++) lock(k, c, Array.from({ length: 8 }, (_, i) => m.clone().addScaledVector(e1, Math.cos(j * 2.09 + i * 0.55) * (0.125 - i * 0.011)).addScaledVector(e2, Math.sin(j * 2.09 + i * 0.55) * (0.125 - i * 0.011)).addScaledVector(up, -0.05 + i * 0.022)), 0.055, 0.036, { mid: m, end: 'leaf', seg: 15, at: 0.5 });
      }
    },
    pigs(k, c) {
      cap(k, c, { line: LINE.high, to: [0, 1.35], n: 18 });
      FRINGE.full(k, c);
      for (const s of [-1, 1]) {
        const x = s * 0.475;
        tie(k, [x, -0.11, -0.13], 0.066, [0, 0, s * 0.5]);
        const mid = V(x * 0.9, -0.3, -0.13);
        for (const [d, z, l, w] of [[0.1, 0, 0.46, 0.085], [0.05, 0.075, 0.38, 0.072], [0.05, -0.075, 0.4, 0.072], [0.14, 0.03, 0.36, 0.066]]) lock(k, c, [[x, -0.11, -0.13], [x + s * (0.04 + d), -0.13, -0.13 + z], [x + s * (0.07 + d), -0.12 - l * 0.55, -0.12 + z * 1.2], [x + s * 0.03, -0.12 - l, -0.08 + z * 0.4]], w, 0.05, { mid, end: 'tip', seg: 13 });
      }
    },
    braid(k, c) {
      cap(k, c, { line: LINE.full, to: [-0.9, 1.3], n: 18 });
      FRINGE.side(k, c);
      nape(k, c, 0.02);
      sides(k, c, -0.3);
      // the plait lies over one shoulder: pairs of fat leaves, one over the other
      const spine = new THREE.CatmullRomCurve3([[0.38, -0.2, -0.22], [0.5, -0.36, -0.02], [0.45, -0.55, 0.2], [0.37, -0.78, 0.3]].map((p) => V(...p))),
        N = 11;
      for (let i = 0; i < N; i++) {
        const t = i / N,
          p = spine.getPoint(t),
          T = spine.getTangent(t),
          out = V(p.x, 0, p.z + 0.1).normalize(),
          side = V().crossVectors(T, out).normalize(),
          r = 0.1 * (1 - t * 0.4);
        for (const s of [-1, 1]) lock(k, c, [p.clone().addScaledVector(side, s * r * 1.0).addScaledVector(T, -r * 0.5).addScaledVector(out, 0.015), p.clone().addScaledVector(side, s * r * 0.75).addScaledVector(T, r * 0.35).addScaledVector(out, 0.045), p.clone().addScaledVector(side, -s * r * 0.15).addScaledVector(T, r * 1.25).addScaledVector(out, 0.02)], r * 0.62, r * 0.5, { mid: p.clone().addScaledVector(out, -0.2), end: 'leaf', seg: 8, at: 0.5 });
      }
      const e = spine.getPoint(1);
      tie(k, [e.x, e.y + 0.01, e.z], 0.05, [1.3, 0, 0.1]);
      for (const x of [-0.03, 0.03, 0]) lock(k, c, [[e.x, e.y, e.z], [e.x + x, e.y - 0.07, e.z + 0.02], [e.x + x * 0.8, e.y - 0.15, e.z + (x ? 0 : 0.02)]], 0.04, 0.03, { mid: V(0.3, e.y, 0.1), end: 'leaf', seg: 7 });
    },
    curls(k, c, bare) {
      cap(k, c, { line: LINE.short, lift: 0.03, n: 23 });
      const r = rng(8);
      // fat little corkscrews all over, longer at the sides and the back
      for (let i = 0; i < 46; i++) {
        const v = 1 - (i / 46) * 1.42,
          yaw = i * 2.39996,
          a = Math.abs(wrapA(yaw)),
          pit = Math.asin(clamp(v, -1, 1));
        if ((a < 0.95 && pit < 0.62) || (a < 1.35 && pit < -0.1) || (!bare && pit > 0.45)) continue;
        curl(k, mixc(c, i % 3 ? '#ffd9b0' : '#392433', .08), yaw, pit, 0.062 + r() * 0.016, 0.17 + r() * 0.05, r() * 6, i % 2 ? 1 : -1);
      }
      for (const [y, p, l] of [[-0.62, 0.62, 0.15], [-0.36, 0.7, 0.17], [-0.1, 0.72, 0.16], [0.16, 0.72, 0.17], [0.42, 0.68, 0.16], [0.68, 0.6, 0.15], [-0.86, 0.45, 0.17], [0.9, 0.42, 0.17]]) curl(k, c, y, p, 0.058, l, y * 5, y > 0 ? 1 : -1);
    },
    cloud(k, c, bare) {
      // one big soft cloud with a bumpy edge
      const f = (d, m) => Math.sin(d.x * m + 1) * Math.sin(d.y * m * 1.1 + 2) * Math.sin(d.z * m + 0.5);
      cap(k, c, {
        line: LINE.short, n: 2, deep: 0, shine: 0.05, lift: 0.05,
        bump: (d, u) => smooth(1.02, 0.55, u) * (hat ? 0.3 : 1) * (bare ? 1 : smooth(0.55, 0.2, d.y)) * (0.17 + 0.03 * clamp(-d.z, 0, 1)) + 0.02 * f(d, 9) + 0.014 * f(d, 17) * smooth(1, 0.8, u),
      });
      const r = rng(3);
      for (let i = 0; i < 88; i++) {
        const y = 1 - (i / 88) * 1.45,
          yaw = i * 2.39996,
          a = Math.abs(wrapA(yaw)),
          pit = Math.asin(clamp(y, -1, 1));
        if (pit < LINE.short(yaw) + (a < 1.1 ? 0.12 : 0.16) || (!bare && y > 0.4)) continue;
        const u = smooth(LINE.short(yaw) - 0.05, LINE.short(yaw) + 0.62, pit),
          p = on(yaw, pit, 0.05 + 0.15 * u),
          s = 0.088 + r() * 0.03;
        // no curl where the hat sits, or that would come up through it
        if (hat && [0, 0.6, 0.95].some((q) => { const f = hat(p.x, p.y + s * q, p.z); return f && f < Math.hypot(p.x, p.y + s * q, p.z) + s * (1 - q) + 0.01; })) continue;
        const curlTone = mixc(c, i % 4 ? '#ffd5a2' : '#301d26', .03 + .075 * u * (i % 3) / 2);
        k.add(GEO.sph(10, 8), curlTone, p.toArray(), [s, s * 1.06, s], [0, 0, yaw], 'lit', 0.18);
      }
    },
    spiky(k, c, bare) {
      cap(k, c);
      nape(k, c, 0.06);
      sides(k, c, -0.3);
      if (bare)
        for (const [y, p, l, lean] of [[0, 1.35, 0.27, 0.35], [0.6, 1.15, 0.25, 0.5], [-0.6, 1.15, 0.25, -0.5], [1.4, 1.0, 0.25, 0.9], [-1.4, 1.0, 0.25, -0.9], [2.2, 0.95, 0.24, 1], [-2.2, 0.95, 0.24, -1], [3.14, 0.95, 0.25, 0], [1.5, 0.5, 0.2, 1], [-1.5, 0.5, 0.2, -1], [2.5, 0.5, 0.2, 1], [-2.5, 0.5, 0.2, -1]]) {
          const a = on(y, p, 0.0),
            d = dirOf(y, p),
            b = a.clone().addScaledVector(d, l * 0.55),
            e = a.clone().addScaledVector(d, l * 0.9).add(V(lean * 0.05, 0.075, y === 0 ? 0.08 : -0.03));
          lock(k, c, [a, b, e], 0.125, 0.1, { mid: V(0, 0, -0.9), seg: 9, at: 0.45, root: 0.92, end: (t) => Math.max(0.02, 1 - 0.99 * t ** 1.25) });
        }
      for (const [a, b, w] of [[[-0.3, 1.1], [-0.9, 0.3], 0.08], [[-0.16, 1.1], [-0.5, 0.42], 0.085], [[0, 1.1], [-0.12, 0.5], 0.08], [[0.14, 1.1], [0.32, 0.36], 0.085], [[0.3, 1.1], [0.78, 0.36], 0.085]]) lay(k, c, a, b, w, { up: 0.1, tip: 0.085 });
    },
    // short at the sides, a wave on top
    quiff(k, c, bare) {
      cap(k, mixc(c, '#2a2030', 0.12), { lift: 0.018, deep: 0.003, n: 40, shine: 0.04 });
      const up = bare ? 1 : 0.45;
      for (let i = 0; i < 6; i++) {
        const q = i - 2.5,
          y = q * 0.27;
        lock(k, c, [on(y * 0.9, 0.62, 0.0), on(y, 0.74, 0.1 * up + 0.03), on(y * 1.15 + 0.05, 1.0, 0.15 * up + 0.02), on(y * 1.6 + 0.2, 1.36, 0.1 * up + 0.02), on(Math.PI - y * 1.1, 1.15, 0.04)], 0.1, 0.075, { seg: 14, at: 0.36, end: 'tip', mid: V(0, 0.1, -0.1) });
      }
    },
    buzz(k, c) {
      cap(k, c, { lift: 0.016, deep: 0.002, n: 60, shine: 0.05 });
    },
  };
  function curl(k, c, yaw, pit, r, len, turn, way) {
    const a = on(yaw, pit, 0.03),
      out = dirOf(yaw, pit),
      down = V(0, -1, 0).addScaledVector(out, out.y).normalize();
    if (down.lengthSq() < 0.5) down.set(0, 0, -1);
    const side = V().crossVectors(out, down).normalize(),
      L = [];
    for (let i = 0; i <= 9; i++) {
      const t = i / 9,
        q = turn + way * t * 8.5,
        s = r * (0.55 + 0.45 * Math.sin(t * Math.PI));
      L.push(a.clone().addScaledVector(down, (t - 0.25) * len).addScaledVector(side, Math.cos(q) * s).addScaledVector(out, Math.sin(q) * s + 0.035));
    }
    lock(k, c, L, 0.05, 0.046, { seg: 20, end: 'even', mid: a, at: 0.5, shine: 0.12, root: 0.86 });
  }
  function paint(k, style, c, worn, far) {
    const bare = !worn || ['crown', 'bow', 'flower'].includes(worn);
    tight = !bare;
    hat = far || null;
    (STYLE[style] || STYLE.tuft)(k, c, bare);
    tight = false;
    hat = null;
  }

  /* ---------- eyes ---------- */
  // Each eye hangs on its own joint, so that it can blink; everything is measured from its middle: u to the outside, v up, in metres.
  const INK = '#38262f',
    TYPES = ['round', 'bright', 'star', 'sleepy', 'sharp', 'dot'];
  function eye(k, s, yaw, pit, o) {
    const at = onHead(H, s * yaw, pit, 0).p,
      put = (u, v, lift) => {
        const q = onHead(H, s * (yaw + u / 0.45), pit + v / 0.44, lift * 0.6).p;
        return [q[0] - at[0], q[1] - at[1], q[2] - at[2]];
      },
      face = (L, I, c, b) => {
        const g = mesh(L.flat(), L.flatMap(() => [1, 1, 1]), s > 0 ? I : I.flatMap((_, i, a) => (i % 3 ? [] : [a[i], a[i + 2], a[i + 1]])));
        k.add(g, c, [0, 0, 0], 1, [0, 0, 0], b || 'lit', 0);
      },
      // a filled round shape. edge(a) gives how far it reaches at each angle
      disc = (c, u, v, w, h, lift, b, edge) => {
        const N = 26,
          L = [put(u, v, lift)],
          I = [];
        for (let j = 1; j <= 2; j++)
          for (let i = 0; i < N; i++) {
            const a = (i / N) * TAU,
              e = edge ? edge(a) : 1;
            L.push(put(u + (Math.cos(a) * w * e * j) / 2, v + (Math.sin(a) * h * e * j) / 2, lift));
          }
        for (let i = 0; i < N; i++) {
          const a = 1 + i,
            q = 1 + ((i + 1) % N);
          I.push(0, a, q, a, a + N, q, q, a + N, q + N);
        }
        face(L, I, c, b);
      },
      // a line with a changing thickness
      line = (c, pts, w, lift) => {
        const C = new THREE.CatmullRomCurve3(pts.map(([x, y]) => V(x, y, 0))),
          L = [],
          I = [];
        for (let i = 0; i <= 14; i++) {
          const t = i / 14,
            p = C.getPoint(t),
            d = C.getTangent(t),
            h = w(t);
          L.push(put(p.x - d.y * h, p.y + d.x * h, lift), put(p.x + d.y * h, p.y - d.x * h, lift));
          if (i < 14) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
        }
        face(L, I, c);
      },
      type = o.type || 'round',
      deep = mixc(o.iris, '#1d1226', 0.55),
      pale = mixc(o.iris, '#fff3d8', 0.42),
      soft = (a) => 1 + 0.035 * Math.cos(4 * a); // a little squarer than an egg
    // the light falls from the same side in both eyes
    const lit = (u) => u * s;
    if (type === 'dot') {
      disc(INK, 0, 0, 0.047, 0.066, 0.006);
      disc('#ffffff', lit(0.014), 0.026, 0.015, 0.018, 0.01, 'glow');
      return;
    }
    const white = type === 'bright' || type === 'sleepy' || type === 'sharp',
      W = white ? 0.088 : 0.074,
      T = type === 'sharp' ? 0.075 : white ? 0.088 : 0.098,
      w = white ? 0.058 : 0.067,
      h = type === 'sharp' ? 0.07 : white ? 0.079 : 0.09,
      y0 = white ? -0.002 : -0.003;
    k.wet = 1; // it catches the light (paint.js)
    if (white) disc('#fffaf3', 0, 0, W * 0.96, T * 0.95, 0.005, 'lit', soft);
    else disc(INK, 0, 0, W, T, 0.005, 'lit', soft);
    const x0 = white ? -0.008 : 0;
    disc(deep, x0, y0, w, h, 0.008, 'lit', soft);
    disc(o.iris, x0, y0 - h * 0.16, w * 0.9, h * 0.76, 0.0105);
    disc(pale, x0, y0 - h * 0.5, w * 0.62, h * 0.34, 0.013);
    disc(INK, x0, y0 + h * 0.06, w * 0.46, h * 0.46, 0.0155);
    k.wet = 0;
    if (type === 'star') disc('#ffffff', lit(0.022), 0.034, 0.036, 0.042, 0.0185, 'glow', (a) => 0.36 + 0.64 * Math.abs(Math.cos(2 * a)) ** 3);
    else disc('#ffffff', x0 + lit(0.021), y0 + h * 0.42, w * 0.35, h * 0.3, 0.0185, 'glow');
    disc('#ffffff', x0 - lit(0.024), y0 - h * 0.46, w * 0.16, h * 0.13, 0.0185, 'glow');
    // the upper lid: a thick soft line, thicker to the outside
    const top = type === 'sleepy' ? 0.022 : T * 0.96,
      out = type === 'sharp' ? 0.03 : 0;
    if (type === 'sleepy') disc(o.skin, 0, T * 0.76, W * 1.08, T * 0.6, 0.021, 'lit', (a) => (Math.sin(a) < 0 ? 0.93 : 1));
    const arch = type === 'sleepy' ? [[-W * 0.98, 0.0], [-W * 0.5, top], [0, top + 0.006], [W * 0.55, top], [W * 1.06, -0.004]] : [[-W * 0.96, T * 0.34], [-W * 0.55, T * 0.86], [0, top + 0.004], [W * 0.6, T * 0.84 + out * 0.4], [W * 1.04, T * 0.36 + out]];
    line(INK, arch, (t) => 0.004 + 0.0105 * Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.8)) ** 0.8, 0.0225);
    if (o.lash)
      for (const [t, l, a] of [[0.98, 0.036, 0.35], [0.84, 0.034, 0.8]]) {
        const C = new THREE.CatmullRomCurve3(arch.map(([x, y]) => V(x, y, 0))),
          p = C.getPoint(t);
        line(INK, [[p.x - 0.006, p.y - 0.004], [p.x + Math.cos(a) * l * 0.6, p.y + Math.sin(a) * l * 0.5], [p.x + Math.cos(a) * l, p.y + Math.sin(a) * l * 1.15]], (q) => 0.0075 * (1 - q) + 0.001, 0.0235);
      }
  }
  // a brow: a soft little brush stroke on its own joint
  function brow(k, s, yaw, pit, c, w = 1) {
    const at = onHead(H, s * yaw, pit, 0).p,
      L = [[-0.05, -0.004], [0, 0.013], [0.055, -0.006]].map(([u, v]) => {
        const q = onHead(H, s * (yaw + u / 0.45), pit + v / 0.44, 0.006).p;
        return V(q[0] - at[0], q[1] - at[1], q[2] - at[2]);
      });
    lock(k, c, L, 0.013 * w, 0.008, { mid: V(-at[0], -at[1], -at[2]), end: 'leaf', seg: 8, shine: 0 });
  }
  return { STYLES: Object.keys(STYLE), TYPES, paint, eye, brow, H };
})();
