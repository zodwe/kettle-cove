// The buildings of the cove, one function each, so every one has its own outline. Built round (0, 0) facing +z; build() puts them where PLACES says.
const Houses = (() => {
  const TIMBER = '#a9714f',
    DARK = '#7d5140',
    CREAM = '#fff6e4',
    PALE = '#d9ad80';
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  /* ---------- soft shapes ---------- */
  // Skin over a row of closed rings with the same number of points. Turned the right way out by itself.
  // fold: the ring runs out along one line and back along another (a roof), so its ends are closed across, not to the middle.
  function loft(k, c, rings, bucket, ao, fold) {
    const n = rings[0].length,
      P = [],
      I = [];
    for (const g of rings) for (const p of g) P.push(...p);
    for (let j = 0; j < rings.length - 1; j++)
      for (let i = 0; i < n; i++) {
        const a = j * n + i,
          b = j * n + ((i + 1) % n);
        I.push(a, b, a + n, b, b + n, a + n);
      }
    for (const end of [0, 1]) {
      const g = rings[end ? rings.length - 1 : 0],
        o = P.length / 3,
        m = [0, 0, 0];
      for (const p of g) {
        P.push(...p);
        for (let q = 0; q < 3; q++) m[q] += p[q] / n;
      }
      if (fold) {
        for (let i = 0; i < n / 2 - 1; i++) {
          const a = o + i,
            b = o + n - 1 - i;
          end ? I.push(a, a + 1, b, a + 1, b - 1, b) : I.push(a + 1, a, b, b - 1, a + 1, b);
        }
        continue;
      }
      P.push(...m);
      for (let i = 0; i < n; i++) end ? I.push(o + i, o + ((i + 1) % n), o + n) : I.push(o + ((i + 1) % n), o + i, o + n);
    }
    let vol = 0;
    const V = (i) => [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]];
    for (let i = 0; i < I.length; i += 3) {
      const [a, b, d] = [V(I[i]), V(I[i + 1]), V(I[i + 2])];
      vol += a[0] * (b[1] * d[2] - b[2] * d[1]) - a[1] * (b[0] * d[2] - b[2] * d[0]) + a[2] * (b[0] * d[1] - b[1] * d[0]);
    }
    if (vol < 0) for (let i = 0; i < I.length; i += 3) [I[i + 1], I[i + 2]] = [I[i + 2], I[i + 1]];
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setIndex(I);
    g.computeVertexNormals();
    return k.add(g, c, [0, 0, 0], 1, [0, 0, 0], bucket, ao);
  }
  // Upright body from levels [y, width, depth, dx, dz]; square 0.25 gives a rounded box, 1 gives a round tower.
  const body = (k, c, levels, square = 0.25, n = 24, bucket, ao) =>
    loft(
      k,
      c,
      levels.map(([y, w, d, dx = 0, dz = 0]) =>
        Array.from({ length: n }, (_, i) => {
          const a = ((i + 0.5) / n) * TAU,
            p = (v) => Math.sign(v) * Math.abs(v) ** square;
          return [dx + (p(Math.cos(a)) * w) / 2, y, dz + (p(Math.sin(a)) * d) / 2];
        }),
      ),
      bucket,
      ao,
    );
  // Bent rod with few sides, for trims, ropes and planks
  function rod(k, c, pts, r, n = 5, bucket) {
    const v = pts.map((p) => new THREE.Vector3(...p)),
      up = new THREE.Vector3(0, 1, 0.01),
      side = new THREE.Vector3(1, 0, 0.01);
    return loft(
      k,
      c,
      v.map((p, i) => {
        const t = v[Math.min(i + 1, v.length - 1)].clone().sub(v[Math.max(i - 1, 0)]).normalize(),
          a = new THREE.Vector3().crossVectors(t, Math.abs(t.y) > 0.9 ? side : up).normalize(),
          b = new THREE.Vector3().crossVectors(t, a),
          R = Array.isArray(r) ? r[i] : r;
        return Array.from({ length: n }, (_, j) => {
          const q = (j / n) * TAU;
          return [0, 1, 2].map((m) => p.getComponent(m) + (a.getComponent(m) * Math.cos(q) + b.getComponent(m) * Math.sin(q)) * R);
        });
      }),
      bucket,
      0,
    );
  }
  // Soft saddle roof, ridge along x: sagging ridge, thick rolled edges, eaves that kick out. o: w, d, h, y, sag, thick, lean
  function saddle(k, c, o) {
    const { w, d, h, y = 0, sag = 0.12, thick = 0.16, pow = 1.25, nx = 6, nv = 6 } = o,
      f = (v) => h * v ** pow,
      ring = (u, s) => {
        const x = (u - 0.5) * w,
          R = [],
          dip = -sag * (1 - (2 * u - 1) ** 2);
        for (let i = -nv; i <= nv; i++) {
          const v = 1 - Math.abs(i) / nv;
          R.push([x, y + f(v) + dip * v, (i / nv) * (d / 2)]);
        }
        for (let i = nv; i >= -nv; i--) {
          const v = 1 - Math.abs(i) / nv;
          R.push([x, y + f(v) + dip * v - thick * 1.25, (i / nv) * (d / 2 - thick * 0.7)]);
        }
        if (s < 1) {
          const N = R.length;
          for (let i = 0; i < N / 2; i++) {
            const a = R[i],
              b = R[N - 1 - i];
            for (const q of [1, 2]) {
              const m = (a[q] + b[q]) / 2;
              a[q] = m + (a[q] - m) * s;
              b[q] = m + (b[q] - m) * s;
            }
          }
        }
        return R;
      },
      rings = [ring(-0.012, 0.45)];
    for (let i = 0; i <= nx; i++) rings.push(ring(i / nx, 1));
    rings.push(ring(1.012, 0.45));
    loft(k, c, rings, 'lit', 0.1, true);
    return (u, v) => {
      // point and slope on the top, for things that sit on it
      const e = 0.02,
        dip = -sag * (1 - (2 * u - 1) ** 2);
      return [y + f(v) + dip * v, (d / 2) * (1 - v), Math.atan2(f(Math.min(1, v + e)) - f(Math.max(0, v - e)) + dip * 2 * e, d * e)];
    };
  }
  // One big round-ended tile, 27 triangles: x across, y up the slope, z out
  const tileG = (top) =>
    G3('tile' + top, () => {
      const L = [[-top, 0.5]],
        P = [0, 0.02, 0.13],
        I = [];
      for (let i = 0; i <= 6; i++) {
        const a = Math.PI + (i / 6) * Math.PI;
        L.push([Math.cos(a) * 0.5, -0.1 + Math.sin(a) * 0.42]);
      }
      L.push([top, 0.5]);
      for (const [x, y] of L) P.push(x * 0.95, y, 0.09, x, y, 0);
      for (let i = 0; i < L.length - 1; i++) {
        const a = 1 + i * 2;
        I.push(0, a, a + 2, a, a + 1, a + 3, a, a + 3, a + 2);
      }
      I.push(0, 1 + (L.length - 1) * 2, 1); // the top edge, which lies under the row above
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
      g.setIndex(I);
      g.computeVertexNormals();
      return g;
    });
  const tile = (k, c, x, y, z, slope, w, h, top = 0.5) => k.add(tileG(top), c, [x, y, z], [w, h, 0.8], [slope - Math.PI / 2, 0, 0], 'lit', 0.12);
  const vary = (c, r, a = 0.3) => mixc(c, r < 0.5 ? '#6a2f4a' : '#ffe2b0', Math.abs(r - 0.5) * a * 2 * 0.6);
  function tileSaddle(k, at, o, cols, rows, across, seed = 5) {
    const r = rng(seed);
    for (const s of [0, 1]) {
      k.push(0, 0, 0, s * Math.PI);
      for (let i = 0; i < rows; i++)
        for (let j = 0; j < across; j++) {
          const v = (i + 0.42) / rows,
            u = (j + (i % 2 ? 0.75 : 0.25) + 0.25) / (across + 0.5),
            [y, z, a] = at(s ? 1 - u : u, v);
          tile(
            k,
            vary(cols[(r() * cols.length) | 0], r()),
            (u - 0.5) * o.w,
            y + 0.03 + r() * 0.02,
            z,
            a,
            (o.w / across) * 1.02,
            (Math.hypot(o.d / 2, o.h) / rows) * 1.35,
          );
        }
      k.pop();
    }
    const ridge = [0, 0.25, 0.5, 0.75, 1].map((u) => [(u - 0.5) * (o.w + 0.16), at(u, 1)[0] + 0.03, 0]);
    rod(k, mixc(cols[0], '#5a2a3a', 0.12), ridge, 0.12, 6);
  }
  // Pointed round roof in big tiles, tip bent over a little
  function hat(k, c, R, h, y, rows, across, bend = 0.12, seed = 7) {
    const r = rng(seed),
      q = (v) => [R * (1 - v) ** 0.86, y + h * v, bend * v * v * h];
    loft(
      k,
      mixc(c, '#5a2a3a', 0.22),
      [
        [0, 0.8, -0.1],
        [0, 1, 0],
        [0.35, 1, 0],
        [0.7, 1, 0],
        [1, 1, 0],
      ].map(([v, s, dy]) =>
        Array.from({ length: 16 }, (_, i) => {
          const [a, b, e] = q(v),
            t = (i / 16) * TAU,
            p = Math.max(0.05, a) * s;
          return [Math.cos(t) * p + e, b + dy, Math.sin(t) * p];
        }),
      ),
      'lit',
      0.1,
    );
    for (let i = 0; i < rows; i++) {
      const v = (i + 0.36) / rows,
        [a, b, e] = q(v),
        [a2] = q(v + 0.03),
        n = Math.max(5, Math.round(across * (1 - v * 0.72)));
      for (let j = 0; j < n; j++) {
        k.push(e, 0, 0, ((j + (i % 2) / 2) / n) * TAU);
        tile(k, vary(c, r()), 0, b + 0.03, a + 0.03, Math.atan2(h * 0.03, a - a2), ((a * TAU) / n) * 1.12, (Math.hypot(R, h) / rows) * 1.25, 0.3);
        k.pop();
      }
    }
    const [a, b, e] = q(0.8);
    k.add(GEO.cone(9), c, [lerp(e, bend * h, 0.6), lerp(b, y + h, 0.55), 0], [a * 1.25, h * 0.3, a * 1.25], [0, 0, -bend * 1.5]);
    return [bend * h, y + h, 0];
  }
  /* ---------- doors, windows, small things ---------- */
  const low = (k, c, p, rad, h, top = 1, n = 10, r, b, ao) => k.add(GEO.cyl(top, n), c, p, [rad, h, rad], r, b, ao);
  const FLAT = [Math.PI / 2, 0, 0];
  // Arched outline, used for doors, frames and windows
  const arch = (k, c, w, h, z, depth, bucket) => {
    const P = [[-w / 2, 0]];
    for (let i = 0; i <= 8; i++) {
      const a = Math.PI - (i / 8) * Math.PI;
      P.push([(Math.cos(a) * w) / 2, h - w / 2 + (Math.sin(a) * w) / 2]);
    }
    P.push([w / 2, 0]);
    k.shape(c, P, depth, [0, 0, z], [0, 0, 0], bucket, 0);
  };
  // the leaf of a door: on its own as well, for doors.js, where it swings
  function leaf(k, w, h, c, frame) {
    arch(k, c, w, h, 0.09, 0.1);
    for (const s of [-1, 1]) k.lo(mixc(c, '#1b2a3a', 0.25), [s * w * 0.17, h * 0.4, 0.145], 0.035, h * 0.76, 0.02, 0.01);
    low(k, frame, [0, h - w * 0.5, 0.13], w * 0.27, 0.06, 1, 12, FLAT);
    low(k, '#ffffff', [0, h - w * 0.5, 0.15], w * 0.2, 0.06, 1, 12, FLAT, 'win', -0.2);
    k.e('#ffd24d', [w * 0.34, h * 0.42, 0.19], 0.065);
  }
  function door(k, x, y, z, c, o = {}) {
    const { w = 1, h = 1.95, ry = 0, frame = TIMBER, tilt = 0 } = o;
    k.push(x, y, z, ry, 1, 0, tilt);
    (k.doors ||= []).push({ m: k.m.clone(), w, h, c, frame }); // where it is, for doors.js
    arch(k, frame, w + 0.28, h + 0.14, 0.02, 0.16);
    leaf(k, w, h, c, frame);
    k.lo('#c3b6b4', [0, 0.05, 0.4], w + 0.45, 0.2, 0.62, 0.09);
    k.pop();
  }
  function pane(k, x, y, z, o = {}) {
    const { w = 0.8, h = 0.85, ry = 0, frame = DARK, sill, tilt = 0 } = o;
    k.push(x, y, z, ry, 1, 0, tilt);
    k.lo(frame, [0, 0, 0], w + 0.22, h + 0.22, 0.14, 0.07);
    k.lo('#e6e4e2', [0, 0, 0.05], w, h, 0.09, 0.03, [0, 0, 0], 'win', -0.28); // darker under the lintel
    k.lo(CREAM, [0, 0, 0.1], 0.06, h, 0.03, 0.01);
    k.lo(CREAM, [0, h * 0.08, 0.1], w, 0.06, 0.03, 0.01);
    if (sill) {
      // flower box
      k.lo(TIMBER, [0, -h / 2 - 0.16, 0.18], w + 0.24, 0.22, 0.3, 0.05);
      for (let i = 0; i < 5; i++) {
        const X = ((i - 2) / 5) * (w + 0.1);
        k.e(i % 2 ? '#6fae58' : '#5a9a4e', [X, -h / 2 - 0.02, 0.2], [0.13, 0.11, 0.13]);
        k.e(i % 2 ? sill : '#fff6e4', [X + 0.03, -h / 2 + 0.09, 0.25], 0.07);
      }
    }
    k.pop();
  }
  function porthole(k, x, y, z, r, o = {}) {
    const { ry = 0, frame = DARK, deep = 0.12 } = o;
    k.push(x, y, z, ry);
    low(k, frame, [0, 0, 0], r + 0.1, deep, 1, 16, FLAT);
    low(k, '#e6e4e2', [0, 0, 0.04], r, deep, 1, 16, FLAT, 'win', -0.28);
    k.lo(CREAM, [0, 0, deep / 2 + 0.05], 0.05, r * 1.9, 0.03, 0.01);
    k.lo(CREAM, [0, 0, deep / 2 + 0.05], r * 1.9, 0.05, 0.03, 0.01);
    k.pop();
  }
  // Boulders round the foot of a wall, only as many as are seen
  function footing(k, w, d, n = 12, x0 = 0, z0 = 0) {
    const r = rng((w * 97 + d * 31) | 0);
    for (let i = 0; i < n; i++) {
      const a = ((i + r() * 0.5) / n) * TAU,
        q = (v) => Math.sign(v) * Math.abs(v) ** 0.45,
        s = 0.2 + r() * 0.14;
      k.e(mixc('#a69da6', '#dcd3d0', r()), [x0 + (q(Math.cos(a)) * w) / 2, 0.08, z0 + (q(Math.sin(a)) * d) / 2], [s * 1.25, s, s], [0, a, 0]);
    }
  }
  const bush = (k, x, z, s, c) => {
    k.e('#5f9f52', [x, s * 0.5, z], [s, s * 0.8, s]);
    k.e('#74b45e', [x + s * 0.6, s * 0.35, z + s * 0.3], s * 0.65);
    if (c) for (let i = 0; i < 5; i++) k.e(c, [x + Math.cos(i * 2.4) * s * 0.7, s * (0.6 + (i % 3) * 0.2), z + 0.35 * s + Math.sin(i * 2.4) * s * 0.5], 0.07);
  };
  const barrel = (k, x, z, c = '#b07a52') => {
    k.lathe(c, [[0, 0], [0.24, 0], [0.31, 0.32], [0.25, 0.64], [0, 0.62]], [x, 0, z]);
    for (const y of [0.16, 0.48]) low(k, '#5a6478', [x, y, z], 0.3, 0.05, 1, 12);
  };
  // a thin stovepipe with a hat, h tall
  const pipe = (k, x, y, z, h, c = '#5a6478') => {
    low(k, c, [x, y + h / 2, z], 0.1, h, 1, 8);
    k.add(GEO.cone(8), mixc(c, '#2a3040', 0.25), [x, y + h + 0.05, z], [0.21, 0.16, 0.21]);
  };
  // where the winter lights hang: along a line that sags, or round a wall
  const line = (a, b, n, sag = 0.1) => Array.from({ length: n }, (_, i) => { const t = i / (n - 1); return [lerp(a[0], b[0], t), lerp(a[1], b[1], t) - sag * Math.abs(Math.sin(t * Math.PI * Math.max(1, Math.round(n / 5)))), lerp(a[2], b[2], t)]; }),
    arc = (r, y, n, x = 0, from = -1.7, to = 1.7, rz = r) => Array.from({ length: n }, (_, i) => { const a = lerp(from, to, i / (n - 1)); return [x + Math.sin(a) * r, y - (i % 2) * 0.05, Math.cos(a) * rz]; });
  /* ---------- the shops ---------- */
  function work(k, H) {
    // Open barn with a two-toothed saw roof
    const W2 = '#efcf9d',
      B = '#5f8fae',
      T = [
        [-2.1, 0, 2.3, 3.3],
        [0, 2.1, 2.45, 3.8],
      ];
    k.lo('#b8a596', [0, 0.02, 0.05], 4.35, 0.26, 3.2, 0.1);
    const teeth = [[2.1, T[1][3]], [0.02, T[1][2]], [0, T[0][3]], [-2.1, T[0][2]]];
    k.shape(W2, [[-2.1, -0.4], [-1.78, -0.4], [-1.78, 2.12], [0.42, 2.12], [0.42, -0.4], [2.1, -0.4], ...teeth], 0.22, [0, 0, 1.38], [0, 0, 0], 'lit', 0);
    k.shape(W2, [[-2.1, -0.4], [2.1, -0.4], ...teeth], 0.18, [0, 0, -1.4], [0, 0, 0], 'lit', 0);
    for (const s of [-1, 1]) k.lo(W2, [s * 2, 1.1, 0], 0.2, 2.6, 2.8, 0.05);
    k.lo('#8a5a45', [0, 1.1, -1.27], 3.8, 2.4, 0.06, 0.02); // warm dark inside
    for (const x of [-1.86, 0.5]) k.lo(TIMBER, [x, 1.08, 1.5], 0.2, 2.26, 0.16, 0.06, [0, 0, x > 0 ? -0.02 : 0.03]);
    k.lo(TIMBER, [-0.68, 2.2, 1.52], 2.75, 0.22, 0.2, 0.07, [0, 0, 0.02]);
    // two half doors that swing when somebody walks through (doors.js), and swing a little longer
    k.push(-0.68, 0.12, 1.42);
    (k.doors ||= []).push({ m: k.m.clone(), w: 1.9, h: 2, c: B, frame: TIMBER });
    k.pop();
    for (const s of [-1, 1])
      H.part(-0.68 + s * 1.0, 0.62, 1.44, (v) => {
        for (let i = 0; i < 4; i++) v.lo(vary(B, [0.3, 0.8, 0.5, 0.9][i], 0.4), [-s * (0.13 + i * 0.235), 0.08 - Math.cos((i / 3) * 1.4) * 0.06, 0], 0.22, 0.86 - i * 0.05, 0.07, 0.03);
        for (const y of [-0.2, 0.28]) v.lo(TIMBER, [-s * 0.48, y, 0.05], 0.92, 0.1, 0.05, 0.02);
      }, (g) => (g.rotation.y = H.ry + s * 1.75 * Doors.gate));
    for (const x of [0.85, 1.22, 1.6, 1.96]) k.lo('#d3ab78', [x, 1.35, 1.5], 0.04, 2.5, 0.02, 0.01);
    for (const [a, b, y0, y1] of T) {
      const L = Math.hypot(b - a, y1 - y0) + 0.3,
        q = Math.atan2(y1 - y0, b - a);
      k.push((a + b) / 2, (y0 + y1) / 2 + 0.09, 0, 0, 1, 0, q);
      for (let i = 0; i < 6; i++) // wide boards, one patched
        k.lo(i === 2 && a < 0 ? '#e8b65e' : vary(B, [0.3, 0.8, 0.45, 0.9, 0.2, 0.65][i], 0.5), [-0.06, (i % 2) * 0.05, -1.45 + i * 0.58], L, 0.15, 0.62, 0.06);
      k.pop();
      // upright glass that catches the light
      const h = y1 - (a < 0 ? 2.45 : 2.3) - 0.2;
      k.lo('#ffffff', [b + 0.05, y1 - 0.12 - h / 2, 0], 0.08, h, 2.5, 0.02, [0, 0, 0], 'win', 0);
      for (const z of [-1.2, -0.4, 0.4, 1.2]) k.lo(CREAM, [b + 0.08, y1 - 0.12 - h / 2, z], 0.09, h, 0.08, 0.03);
      k.lo(CREAM, [b + 0.08, y1 - 0.14 - h, 0], 0.13, 0.1, 2.7, 0.04);
    }
    // the great door, slid aside on its rail
    k.lo('#5a6478', [0.35, 2.32, 1.62], 3.7, 0.07, 0.07, 0.02);
    k.push(1.33, 1.13, 1.64, 0, 1, 0, -0.025);
    k.lo('#d98a3c', [0, 0, 0], 1.42, 2.1, 0.12, 0.05);
    for (const y of [-0.85, 0.85]) k.lo(CREAM, [0, y, 0.08], 1.34, 0.17, 0.05, 0.03);
    k.lo(CREAM, [0, 0, 0.08], 0.16, 2.05, 0.05, 0.03, [0, 0, -0.62]);
    k.pop();
    // work going on inside
    k.lo(PALE, [-0.75, 0.86, -0.55], 1.9, 0.14, 0.8, 0.05);
    for (const s of [-1, 1]) k.lo(TIMBER, [-0.75 + s * 0.75, 0.42, -0.55], 0.14, 0.8, 0.6, 0.04);
    k.lo('#4aa3a8', [-1.3, 1.06, -0.5], 0.42, 0.28, 0.3, 0.06);
    k.lo('#e8566f', [-0.35, 1.0, -0.45], 0.5, 0.14, 0.2, 0.05, [0, 0.5, 0]);
    k.shape('#c9d3da', [[-0.5, 0], [0.45, 0.12], [0.45, 0.26], [-0.5, 0.3]], 0.03, [-0.9, 1.5, -1.2], [0, 0, 0.2], 'lit', 0);
    k.lo('#e8566f', [-0.3, 1.78, -1.18], 0.22, 0.3, 0.07, 0.06, [0, 0, 0.2]);
    rod(k, DARK, [[-0.7, 2.7, 0.6], [-0.7, 1.95, 0.6]], 0.02, 4);
    k.e('#ffd98a', [-0.7, 1.86, 0.6], [0.15, 0.18, 0.15], [0, 0, 0], 'glow', 0);
    H.lamp(-0.7, 1.86, 1.1);
    // hammer sign
    for (const s of [-1, 1]) k.lo(TIMBER, [-0.62 + s * 0.3, 2.7, 1.72], 0.08, 0.08, 0.24, 0.02);
    k.push(-0.62, 2.78, 1.9, 0, 1, 0, 0.05);
    low(k, DARK, [0, 0, 0], 0.55, 0.12, 1, 16, FLAT);
    low(k, '#fffaf0', [0, 0, 0.05], 0.46, 0.1, 1, 16, FLAT);
    k.push(0, 0, 0.13, 0, 1, 0, -0.6);
    k.lo('#c98a4a', [0, -0.08, 0], 0.11, 0.62, 0.08, 0.04);
    k.lo('#4b6f8c', [0, 0.2, 0.01], 0.46, 0.19, 0.13, 0.06);
    k.pop().pop();
    // log pile, pale ends to the front
    for (const [x, y, r] of [[1.05, 0.19, 0.2], [1.47, 0.18, 0.19], [1.87, 0.18, 0.18], [1.25, 0.52, 0.18], [1.67, 0.51, 0.19], [1.46, 0.83, 0.17]]) {
      low(k, '#8f6148', [x, y, 1.98], r, 0.62, 1, 9, FLAT);
      low(k, '#f0cf9f', [x, y, 2.27], r * 0.8, 0.1, 1, 9, FLAT, 'lit', 0);
    }
    low(k, '#6b7488', [-1.45, 3.3, -0.8], 0.15, 1.5, 1, 9, [0, 0, 0.07]);
    k.add(GEO.cone(9), '#566076', [-1.5, 4.15, -0.8], [0.3, 0.24, 0.3], [0, 0, 0.07]);
    H.smoke(-1.5, 4.2, -0.8);
    H.lights(line([-2, 2.36, 1.72], [2.05, 2.28, 1.78], 13));
    H.block(0, 0, 2.2, 1.65);
    H.block(1.46, 1.95, 0.65, 0.4);
    // whale weathervane
    rod(k, '#4b5668', [[1.75, 3.6, -0.3], [1.75, 4.62, -0.3]], 0.04, 5);
    H.part(1.75, 4.62, -0.3, (v) => {
      loft(
        v,
        '#e8b04a',
        [[-0.62, 0.05, 0.16], [-0.42, 0.06, 0.02], [-0.1, 0.17, 0], [0.2, 0.22, 0], [0.42, 0.16, 0], [0.5, 0.05, 0]].map(([x, r, y]) =>
          Array.from({ length: 8 }, (_, i) => [x, 0.12 + y + Math.sin((i / 8) * TAU) * r, Math.cos((i / 8) * TAU) * r * 0.5]),
        ),
      );
      for (const s of [-1, 1]) v.e('#e8b04a', [-0.68, 0.36, s * 0.1], [0.15, 0.05, 0.13], [s * 0.4, 0, 0.6]);
      rod(v, '#4b5668', [[-0.6, -0.12, 0], [0.6, -0.12, 0]], 0.028, 4);
      v.add(GEO.cone(6), '#e8566f', [0.68, -0.12, 0], [0.1, 0.22, 0.1], [0, 0, -Math.PI / 2]);
    }, (g, t) => {
      // it follows the wind; every so often it swims a whole round, up and down like a real one
      const u = U.uWind.value < 0.5 ? 0 : smooth(31, 34.5, t % 41);
      g.rotation.y = H.ry + Math.sin(t * 0.35) * 1.1 + Math.sin(t * 0.9) * 0.25 + u * TAU;
      g.rotation.z = Math.sin(u * TAU * 2) * 0.16;
    });
  }
  function tailor(k, H) {
    // Tall, narrow, leaning; patchwork roof; giant spool and washing
    const X = 0.55;
    body(k, '#f9d9dc', [[-0.4, 2.45, 2.3, X], [0.2, 2.45, 2.3, X], [1.2, 2.3, 2.2, X + 0.04], [2.12, 2.4, 2.3, X + 0.09]]);
    body(k, '#fff1e6', [[2.06, 2.7, 2.6, X + 0.09], [2.14, 2.86, 2.76, X + 0.1], [3.5, 2.78, 2.7, X + 0.28]]);
    footing(k, 2.6, 2.4, 11, X, 0);
    k.lo('#7d5fa8', [X + 0.09, 2.16, 1.32], 2.95, 0.2, 0.22, 0.08, [0, 0, -0.01]);
    // shaped timbers on the upper floor
    k.push(X + 0.18, 2.85, 1.38, 0, 1, 0, -0.1);
    for (const x of [-1.24, 1.24]) k.lo('#9a78b8', [x, 0, 0], 0.17, 1.3, 0.12, 0.05);
    k.pop();
    pane(k, X - 0.42, 2.88, 1.4, { w: 0.62, h: 0.72, frame: '#7d5fa8', tilt: -0.06 });
    pane(k, X + 0.68, 2.86, 1.4, { w: 0.62, h: 0.72, frame: '#7d5fa8', tilt: -0.06, sill: '#ffc23d' });
    const o = { w: 3.1, d: 3.5, h: 2.35, y: 3.3, sag: 0.3, thick: 0.18, pow: 1.4 };
    k.push(X + 0.3, 0, 0, Math.PI / 2, 1, 0.07);
    const at = saddle(k, '#a8557c', o);
    tileSaddle(k, at, o, ['#c8739a', '#d98bb0', '#b98bd0', '#e8a0a8', '#c8739a'], 4, 5, 21);
    k.pop();
    // gable: big button window
    k.shape('#fff1e6', [[-1.36, 0], [1.36, 0], [0.55, 0.95], [0.12, 1.75], [-0.12, 1.75], [-0.55, 0.95]], 0.16, [X + 0.28, 3.4, 1.3], [0, 0, -0.07], 'lit', 0);
    k.push(X + 0.36, 4.02, 1.42);
    low(k, '#ffc23d', [0, 0, 0], 0.5, 0.16, 1, 18, FLAT);
    low(k, '#ffffff', [0, 0, 0.04], 0.37, 0.16, 1, 18, FLAT, 'win', 0);
    for (const s of [-1, 1]) k.lo('#7d5fa8', [0, 0, 0.14], 0.07, 0.56, 0.03, 0.02, [0, 0, s * 0.785]);
    k.pop();
    door(k, X - 0.5, 0.05, 1.16, '#7d5fa8', { frame: CREAM });
    pane(k, X + 0.68, 1.12, 1.14, { w: 0.72, h: 0.95, frame: '#7d5fa8' });
    for (let i = 0; i < 5; i++) k.lo(i % 2 ? '#ffffff' : '#ff8fa3', [X + 0.32 + i * 0.19, 1.84, 1.42], 0.2, 0.07, 0.62, 0.03, [0.5, 0, 0]);
    // giant spool and needle
    k.push(-1.4, 0, 1.4, 0.2, 1, 0, 0.05);
    low(k, PALE, [0, 0.1, 0], 0.56, 0.22, 1, 16);
    k.lathe('#2fa3a8', [[0.3, 0.2], [0.44, 0.24], [0.4, 0.38], [0.46, 0.5], [0.41, 0.62], [0.46, 0.74], [0.4, 0.86], [0.44, 0.98], [0.3, 1.02]], [0, 0, 0]);
    low(k, PALE, [0, 1.12, 0], 0.56, 0.22, 1, 16);
    low(k, DARK, [0, 1.24, 0], 0.16, 0.04, 1, 10);
    rod(k, '#e3e8ee', [[0.62, 0.02, 0.3], [0.3, 1.1, 0.42], [0.1, 1.85, 0.46]], [0.01, 0.045, 0.06], 5);
    rod(k, '#2fa3a8', [[0.1, 1.8, 0.46], [-0.3, 1.35, 0.55], [-0.62, 0.9, 0.35], [-0.42, 0.55, 0.15]], 0.028, 4);
    k.pop();
    // washing line
    rod(k, TIMBER, [[-2.42, -0.2, -0.1], [-2.36, 1.4, -0.1], [-2.44, 2.62, -0.1]], 0.07, 6);
    rod(k, '#fffaf0', [[-2.42, 2.5, -0.1], [-1.6, 2.32, -0.1], [-0.72, 2.5, -0.1]], 0.02, 4);
    H.part(0, 2.36, -0.1, (v) => {
      for (const [x, w, h, c, s] of [[-2.08, 0.46, 0.95, '#ffc23d', '#ffffff'], [-1.55, 0.5, 1.15, '#5fb7c9', '#fff6e4'], [-1.02, 0.42, 0.85, '#ff8fa3', '#ffffff']]) {
        v.lo(c, [x, -h / 2, 0], w, h, 0.05, 0.03);
        for (const y of [0.3, 0.62]) v.lo(s, [x, -h * y, 0], w * 0.99, 0.09, 0.07, 0.02);
      }
    }, (g, t) => {
      // it swings, and now and then a gust gets under it, holds it up, and lets it fall with a flutter
      const u = t % 17,
        up = smooth(9, 9.9, u) * (1 - smooth(11.6, 12.5, u));
      g.rotation.x = (Math.sin(t * 1.4) * 0.16 * (1 - up * 0.7) + up * (0.7 + Math.sin(t * 13) * 0.05) + Math.sin((u - 12.5) * 6) * 0.22 * (u > 12.5 ? Math.exp((12.5 - u) * 1.3) : 0)) * Math.min(1.3, U.uWind.value) + 0.06;
      g.rotation.z = Math.sin(t * 1.9 + 1) * 0.02 * U.uWind.value;
    }, 1);
    k.made = 4;
    k.lo('#c98f78', [X - 0.6, 5.1, -0.6], 0.46, 1.5, 0.46, 0.08, [0, 0, 0.1]);
    k.lo('#a96d5c', [X - 0.68, 5.85, -0.6], 0.62, 0.18, 0.62, 0.07, [0, 0, 0.1]);
    k.made = 0;
    H.smoke(X - 0.68, 6, -0.6);
    H.lights(line([-0.85, 2.2, 1.5], [2.1, 2.17, 1.5], 10, 0.07));
    H.block(X, 0, 1.35, 1.3);
    H.block(-1.4, 1.4, 0.55);
    H.block(-2.4, -0.1, 0.15);
  }
  function post(k, H) {
    // Round tower with a bird perch, a low counter wing beside it
    const TX = -1.12,
      R = '#e0705a';
    k.lo('#e3eef2', [1.02, 0.98, -0.05], 2.6, 2.3, 2.4, 0.12);
    k.push(1.05, 0, -0.05);
    const o = { w: 2.8, d: 3.1, h: 1.3, y: 2.05, sag: 0.12, thick: 0.17 };
    tileSaddle(k, saddle(k, '#a94a48', o), o, [R, '#d9604f', '#ee8a6c'], 3, 5, 11);
    k.pop();
    body(k, '#f4f7f4', [[-0.4, 2.5, 2.5, TX], [0.1, 2.46, 2.46, TX], [1.6, 2.16, 2.16, TX], [3, 2.1, 2.1, TX], [3.9, 2.3, 2.3, TX]], 1, 20);
    footing(k, 4.6, 2.5, 13, 0.05, 0);
    for (const [y, r] of [[2.72, 1.09], [3.86, 1.2]]) low(k, '#3f7fc4', [TX, y, 0], r, 0.16, 1, 20);
    k.push(TX, 0, 0);
    const tip = hat(k, R, 1.62, 2.15, 3.9, 4, 12, 0.08);
    k.pop();
    k.e('#ffd24d', [TX + tip[0], tip[1] + 0.1, 0], [0.13, 0.17, 0.13]);
    door(k, TX, 0.05, 1.16, '#3f7fc4', { frame: CREAM });
    // envelope sign
    k.push(TX, 2.5, 1.2, 0, 1, -0.05, -0.05);
    k.lo('#d8b98a', [0, 0, 0], 1.12, 0.78, 0.1, 0.05);
    k.lo('#fffdf6', [0, 0, 0.04], 1.0, 0.66, 0.1, 0.04);
    for (const s of [-1, 1]) k.lo('#b9a58c', [s * 0.24, 0.13, 0.1], 0.6, 0.05, 0.03, 0.01, [0, 0, s * 0.62]);
    low(k, '#e8566f', [0, -0.03, 0.11], 0.13, 0.05, 1, 12, FLAT);
    k.pop();
    // pigeon hole and landing plank
    k.push(TX, 3.02, 1.02);
    arch(k, '#3a4a68', 0.46, 0.6, 0.02, 0.1);
    k.lo(PALE, [0, -0.03, 0.38], 1.05, 0.09, 0.8, 0.04);
    for (const s of [-1, 1]) rod(k, TIMBER, [[s * 0.35, -0.42, 0.05], [s * 0.35, -0.06, 0.62]], 0.04, 4);
    k.pop();
    H.part(TX + 0.12, 3.05, 1.52, (v) => {
      v.e('#fffaf0', [0, 0.17, 0], [0.15, 0.15, 0.21], [-0.3, 0, 0]);
      v.e('#fffaf0', [0, 0.36, 0.12], 0.115);
      v.add(GEO.cone(5), '#ffb03d', [0, 0.35, 0.26], [0.035, 0.09, 0.035], FLAT);
      for (const s of [-1, 1]) {
        v.e('#7fa6c9', [s * 0.13, 0.19, -0.05], [0.05, 0.1, 0.17], [-0.3, 0, 0]);
        v.e('#2a2a3a', [s * 0.07, 0.39, 0.21], 0.02);
        rod(v, '#ffb03d', [[s * 0.05, 0, 0.02], [s * 0.05, 0.08, 0.02]], 0.014, 3);
      }
      v.lo('#7fa6c9', [0, 0.16, -0.25], 0.12, 0.03, 0.2, 0.01, [0.3, 0, 0]);
    }, (g, t) => {
      const q = t % 7; // looks about, pecks, hops along the plank
      g.rotation.y = H.ry + (q < 3 ? 0.5 : q < 5 ? -0.6 : 0);
      g.rotation.x = q > 5.2 && q < 6.4 ? Math.max(0, Math.sin(q * 11)) * 0.5 : 0;
      g.position.y = g.userData.y + (q < 0.3 ? Math.sin((q / 0.3) * Math.PI) * 0.12 : 0);
    }, 1);
    // counter window with parcels
    k.lo('#3f7fc4', [1.15, 1.22, 1.15], 1.75, 1.12, 0.12, 0.06);
    k.lo('#ffffff', [1.15, 1.22, 1.19], 1.52, 0.9, 0.1, 0.03, [0, 0, 0], 'win', 0);
    for (const x of [0.77, 1.53]) k.lo(CREAM, [x, 1.22, 1.24], 0.06, 0.9, 0.03, 0.01);
    k.lo(PALE, [1.15, 0.64, 1.38], 1.95, 0.12, 0.5, 0.05);
    for (const [x, w, h, c, r] of [[0.62, 0.42, 0.3, '#dba46a', 0.1], [1.12, 0.32, 0.4, '#f0c98c', -0.15], [1.68, 0.46, 0.26, '#c98a55', 0.2]]) {
      k.made = 2; // paper, not planks
      k.lo(c, [x, 0.7 + h / 2, 1.4], w, h, 0.3, 0.04, [0, r, 0]);
      k.lo('#e8566f', [x, 0.7 + h / 2, 1.4], 0.06, h + 0.02, 0.32, 0.02, [0, r, 0]);
      k.made = 0;
    }
    // the red letterbox
    k.push(0.12, 0, 1.95, 0, 1.05, 0, 0.04);
    k.lathe('#e8485c', [[0, 0], [0.34, 0], [0.34, 0.12], [0.27, 0.17], [0.28, 1.1], [0.37, 1.14], [0.35, 1.26], [0.18, 1.4], [0, 1.43]], [0, 0, 0]);
    k.lo('#3a2a38', [0, 0.95, 0.27], 0.32, 0.06, 0.06, 0.02);
    k.lo('#fffdf6', [0.02, 0.93, 0.31], 0.2, 0.12, 0.03, 0.01, [0.3, 0, 0.12]);
    k.pop();
    k.made = 4;
    k.lo('#c98f78', [1.75, 3.2, -0.6], 0.5, 1.2, 0.5, 0.08, [0, 0, -0.05]);
    k.lo('#a96d5c', [1.78, 3.82, -0.6], 0.66, 0.18, 0.66, 0.07, [0, 0, -0.05]);
    k.made = 0;
    H.smoke(1.78, 3.95, -0.6);
    H.lights([...line([-0.1, 1.92, 1.56], [2.45, 1.92, 1.56], 9), ...arc(1.6, 3.84, 13, TX)]);
    H.block(1.0, -0.05, 1.4, 1.3);
    H.block(TX, 0, 1.2);
    H.block(0.12, 1.95, 0.3);
  }
  function bram(k, H) {
    // An old boat, keel to the sky
    const wall = '#eef0e2',
      S = 14;
    body(k, wall, [[-0.4, 4.1, 2.7, -0.15], [0.1, 4.1, 2.7, -0.15], [1.6, 3.9, 2.6, -0.15]], 0.3);
    footing(k, 4.2, 2.8, 12, -0.15);
    const st = [0, 0.03, 0.2, 0.42, 0.62, 0.78, 0.9, 0.97, 1],
      B = (t) => 1.68 * (1 - 0.18 * (1 - t) ** 2) * (1 - t ** 3.4) ** 0.62 + 0.05,
      top = (t) => 1.72 - 0.22 * (1 - t) ** 2 - 0.55 * t ** 5,
      g0 = (t) => 1.45 - 0.42 * t ** 3 + 0.05 * (1 - t),
      X = (t) => -2.35 + 4.95 * t,
      pt = (t, a, out = 0) => {
        const c = Math.cos(a),
          s = Math.sin(a);
        return [X(t), g0(t) + (top(t) + out) * Math.max(0, s) ** 0.72, (B(t) + out) * Math.sign(c) * Math.abs(c) ** 0.8];
      },
      ring = (t, from = 0, to = Math.PI, out = 0) => Array.from({ length: S }, (_, i) => pt(t, from + ((to - from) * i) / (S - 1), out));
    loft(k, '#3f6f94', st.map((t) => ring(t)), 'lit', 0.12);
    // painted band and lapped strakes, so it reads as a hull
    for (const [a, c, r] of [[0.03, CREAM, 0.12], [0.3, '#e0705a', 0.06], [0.62, '#5f93b8', 0.05], [0.98, '#5f93b8', 0.05]])
      for (const s of [0, 1]) rod(k, c, st.map((t) => pt(t, s ? Math.PI - a : a, 0.01)), r, 5);
    rod(k, '#c9573f', [...st.map((t) => pt(t, Math.PI / 2, 0.04)), [2.62, 0.95, 0]], 0.11, 5);
    rod(k, CREAM, [pt(0, 0.03), pt(0, 0.8), pt(0, 1.57), pt(0, 2.34), pt(0, 3.11)], 0.09, 5);
    // rudder left hanging on the stern
    k.lo('#c9573f', [-2.45, 2.55, 0], 0.12, 1.1, 0.5, 0.06, [0, 0, 0.12]);
    // round-topped porch
    k.push(-0.75, 0, 0);
    arch(k, wall, 1.5, 2.42, 1.1, 1.0);
    for (let i = 0; i < 7; i++) {
      const a = Math.PI * (0.04 + (i / 6) * 0.92);
      k.lo(i % 2 ? '#4a7da3' : '#3f6f94', [Math.cos(a) * 0.84, 1.67 + Math.sin(a) * 0.84, 1.12], 0.46, 0.12, 1.25, 0.05, [0, 0, a - Math.PI / 2]);
    }
    door(k, 0, 0.05, 1.6, '#f3b84a', { w: 0.98 });
    k.pop();
    porthole(k, 1.0, 1.02, 1.28, 0.36, { frame: '#d9a441' });
    porthole(k, 1.0, 2.32, 1.26, 0.27, { frame: '#d9a441', deep: 0.5 });
    // lifebelt, barrel and creel
    k.push(0.27, 1.02, 1.42);
    k.t('#fffaf0', [0, 0, 0], 0.24, 0.34);
    for (let i = 0; i < 4; i++) k.t('#e8566f', [0, 0, 0], 0.242, 0.36, 0.6, [0, 0, (i * Math.PI) / 2]);
    k.pop();
    barrel(k, 1.65, 1.62);
    k.e('#ffb03d', [1.65, 0.66, 1.62], [0.2, 0.1, 0.2]);
    rod(k, PALE, [[-1.95, 0, 1.55], [-1.75, 2.0, 1.45]], 0.045, 5);
    k.e(PALE, [-1.73, 2.2, 1.44], [0.14, 0.34, 0.05], [0, 0, -0.1]);
    // bent stovepipe
    rod(k, '#5a6478', [[-1.4, 2.7, -0.5], [-1.4, 3.7, -0.5], [-1.28, 3.95, -0.5], [-1.24, 4.3, -0.5]], 0.15, 8);
    k.add(GEO.cone(9), '#46505f', [-1.24, 4.5, -0.5], [0.32, 0.24, 0.32]);
    H.smoke(-1.24, 4.5, -0.5);
    H.lights(line([0.2, 1.62, 1.74], [2.1, 1.25, 1.3], 7, 0.05));
    // fish on a pole, swims in the wind
    rod(k, TIMBER, [[2.15, -0.2, -0.6], [2.2, 2.4, -0.6], [2.15, 4.3, -0.6]], 0.055, 5);
    H.part(2.15, 4.2, -0.6, (v) => {
      loft(v, '#ff8a5c', [[0.05, 0.15], [0.3, 0.2], [0.65, 0.15], [0.95, 0.06]].map(([x, r]) => Array.from({ length: 8 }, (_, i) => [x, Math.sin((i / 8) * TAU) * r, Math.cos((i / 8) * TAU) * r])));
      for (const [x, r] of [[0.3, 0.21], [0.62, 0.17]]) low(v, CREAM, [x, 0, 0], r, 0.1, 1, 8, [0, 0, Math.PI / 2]);
      for (const s of [-1, 1]) {
        v.lo('#ffc23d', [1.12, s * 0.09, 0], 0.4, 0.13, 0.04, 0.02, [0, 0, s * 0.45]);
        v.e('#2a2a3a', [0.13, 0.05, s * 0.16], 0.04);
      }
    }, (g, t) => {
      g.rotation.y = H.ry - 0.5 + Math.sin(t * 0.8) * 0.35;
      g.rotation.z = -0.25 / U.uWind.value + Math.sin(t * 2.3) * 0.1;
    });
    H.block(-0.15, 0, 2.15, 1.45);
    H.block(-0.75, 1.3, 0.8, 0.45);
    H.block(1.65, 1.62, 0.3);
  }
  function cot1(k, H) {
    // Turf house: a green hill with a face
    const N = 15,
      sec = (z, w, h, y, x = 0) =>
        Array.from({ length: N }, (_, i) => {
          const a = (i / (N - 1)) * Math.PI,
            c = Math.cos(a);
          return [x + Math.sign(c) * Math.abs(c) ** 0.85 * w, y + Math.sin(a) ** 0.95 * h, z];
        });
    // turf as an open arch: outer and inner line of every slice
    const slice = (z, w, h, th) => [...sec(z, w, h, 0.25), ...sec(z, w - th, h - th, 0.25).reverse()];
    loft(k, '#79ab55', [slice(1.6, 1.98, 3.02, 0.24), slice(1.42, 2.08, 3.16, 0.46), slice(0.5, 2.1, 3.0, 0.46), slice(-0.7, 2.06, 2.92, 0.46), slice(-1.5, 1.9, 2.75, 0.4), slice(-1.65, 1.8, 2.6, 0.2)], 'lit', 0.3, true);
    loft(k, '#fff0d2', [sec(1.28, 1.78, 2.85, -0.1), sec(-1.45, 1.6, 2.5, -0.1)], 'lit', 0.12);
    footing(k, 4.1, 3.1, 14);
    const r = rng(12);
    for (let i = 0; i < 44; i++) {
      // tufts and flowers growing on the roof
      const a = 0.35 + r() * 2.45,
        z = -1.4 + r() * 2.95,
        w = 2.04,
        c = Math.cos(a),
        x = Math.sign(c) * Math.abs(c) ** 0.85 * w,
        y = 0.2 + Math.sin(a) ** 0.95 * (2.76 + (z + 1.5) * 0.12);
      if (i % 3) k.add(GEO.cone(4), mixc('#5f9546', '#a5cf6a', r()), [x, y + 0.08, z], [0.13, 0.34, 0.13], [r() - 0.5, 0, -c * 0.7]);
      else {
        const f = ['#ffffff', '#ffd24d', '#ff9fbd'][(r() * 3) | 0];
        k.e(f, [x, y + 0.07, z], [0.14, 0.1, 0.14]);
      }
    }
    for (let i = 0; i < 9; i++) {
      // fringe over the front edge
      const a = 0.45 + (i / 8) * 2.25,
        c = Math.cos(a);
      k.e(i % 2 ? '#8fc063' : '#6b9c4b', [Math.sign(c) * Math.abs(c) ** 0.85 * 1.92, 0.2 + Math.sin(a) ** 0.95 * (2.9 + (i % 3) * 0.06), 1.52], [0.3 + (i % 4) * 0.05, 0.17 + (i % 3) * 0.05, 0.2], [0, 0, a - Math.PI / 2]);
    }
    door(k, -0.42, 0.05, 1.3, '#d94f5f', { w: 1.05, h: 1.98 });
    pane(k, 0.88, 1.08, 1.33, { w: 0.58, h: 0.66, sill: '#ff8fa3', frame: TIMBER });
    porthole(k, 0.25, 2.42, 1.31, 0.2, { frame: TIMBER });
    // crooked chimney
    let x = 1.05,
      y = 2.2,
      t = 0;
    for (const [q, h, s] of [[0.1, 0.62, 0.66], [0.28, 0.55, 0.58], [-0.12, 0.55, 0.52], [-0.3, 0.5, 0.48]]) {
      t = q;
      k.made = 4;
      k.lo(vary('#c79a86', (y * 7) % 1, 0.5), [x + Math.sin(t) * -h * 0.5, y + h / 2, -0.55], s, h + 0.1, s, 0.1, [0, y, t]);
      k.made = 0;
      x -= Math.sin(t) * h;
      y += h * Math.cos(t);
    }
    k.made = 4;
    k.lo('#a06e5e', [x, y, -0.55], 0.66, 0.17, 0.66, 0.07, [0, 0.4, t]);
    k.made = 0;
    low(k, '#d9805a', [x, y + 0.2, -0.55], 0.17, 0.3, 0.8, 9);
    H.smoke(x, y + 0.35, -0.55);
    H.lights(Array.from({ length: 13 }, (_, i) => { const a = 0.3 + i * 0.212, c = Math.cos(a); return [Math.sign(c) * Math.abs(c) ** 0.85 * 1.86, 0.2 + Math.sin(a) ** 0.95 * 2.72, 1.74]; }));
    bush(k, 1.65, 1.62, 0.34, '#ffffff');
    bush(k, -1.75, 1.55, 0.28, '#ff9fbd');
    // wind chime by the door
    rod(k, DARK, [[-1.12, 2.02, 1.3], [-1.2, 2.06, 1.75]], 0.03, 4);
    H.part(-1.2, 2.04, 1.72, (v) => {
      low(v, PALE, [0, -0.16, 0], 0.13, 0.05, 1, 8);
      rod(v, DARK, [[0, 0, 0], [0, -0.16, 0]], 0.012, 3);
      for (let i = 0; i < 4; i++) low(v, ['#7fc9c4', '#ffd24d', '#ff9fbd', '#a9d6ee'][i], [Math.cos(i * 1.57) * 0.09, -0.36 - (i % 2) * 0.05, Math.sin(i * 1.57) * 0.09], 0.028, 0.34, 1, 5);
    }, (g, t) => {
      g.rotation.z = Math.sin(t * 2.1) * 0.16 * U.uWind.value;
      g.rotation.x = Math.cos(t * 1.7) * 0.1;
    }, 1);
    H.block(0, 0, 2.05, 1.6);
  }
  function cot2(k, H) {
    // Little mill
    const O = '#d98a4a';
    body(k, '#b9aeb0', [[-0.5, 3.6, 3.6], [0.55, 3.35, 3.35], [0.68, 3.1, 3.1]], 1, 18);
    body(k, '#fbecd3', [[0.5, 3.0, 3.0], [1.6, 2.6, 2.6, 0.03], [3, 2.2, 2.2, 0.08], [3.75, 2.2, 2.2, 0.12]], 1, 20);
    footing(k, 3.7, 3.7, 12);
    k.push(0.12, 0, 0);
    low(k, TIMBER, [0, 3.72, 0], 1.2, 0.16, 1, 18);
    const tip = hat(k, O, 1.55, 1.75, 3.75, 4, 11, 0.16, 9);
    k.e('#4aa3a8', [tip[0], tip[1] + 0.08, 0], 0.15);
    k.pop();
    door(k, -0.1, 0.05, 1.56, '#4aa3a8', { h: 1.95 });
    arch(k.push(-0.1, 0, 0), '#fbecd3', 1.55, 2.25, 1.2, 0.62);
    k.pop();
    pane(k, 1.34, 1.45, 0.62, { ry: 1.12, w: 0.5, h: 0.6, sill: '#ffc23d' });
    pane(k, -1.36, 1.6, 0.4, { ry: -1.28, w: 0.45, h: 0.55 });
    porthole(k, 0.05, 2.62, 1.12, 0.2, { frame: TIMBER });
    // flour sacks and a cart wheel
    for (const [x, z, s] of [[1.15, 1.75, 0.3], [1.55, 1.45, 0.27]]) {
      k.e('#ecdcbc', [x, s, z], [s, s * 1.15, s * 0.85]);
      k.e('#d8c19a', [x, s * 2.1, z], [s * 0.4, s * 0.25, s * 0.35]);
    }
    k.push(-1.4, 0.5, 1.45, -0.6, 1, -0.2);
    k.t(TIMBER, [0, 0, 0], 0.46, 0.14);
    for (let i = 0; i < 3; i++) k.lo(PALE, [0, 0, 0], 0.07, 0.86, 0.06, 0.02, [0, 0, i * 1.05]);
    k.pop();
    k.made = 4;
    low(k, '#c98f78', [-0.75, 4.5, -0.55], 0.2, 1.2, 0.85, 9, [0, 0, 0.12]);
    k.made = 0;
    H.smoke(-0.82, 5.15, -0.55);
    H.lights(arc(1.58, 3.68, 14, 0.12));
    rod(k, DARK, [[0.12, 3.5, 0.7], [0.12, 3.55, 2.02]], 0.11, 7);
    H.part(0.12, 3.55, 1.96, (v) => {
      low(v, '#e8566f', [0, 0, 0.12], 0.2, 0.2, 0.7, 10, FLAT);
      const cl = ['#fffaf0', '#ffd9a0', '#fffaf0', '#a9d6d2'];
      for (let i = 0; i < 4; i++) {
        v.push(0, 0, 0, 0, 1, 0, (i * Math.PI) / 2 + 0.35);
        v.lo(TIMBER, [0, 0.82, 0], 0.09, 1.6, 0.08, 0.03);
        v.lo(cl[i], [0.23, 1.02, -0.02], 0.4, 1.12, 0.05, 0.03, [0, 0.16, 0]);
        for (const y of [0.56, 1.02, 1.48]) v.lo(TIMBER, [0.21, y, 0.03], 0.46, 0.05, 0.05, 0.02, [0, 0.16, 0]);
        v.pop();
      }
    }, (g, t) => (g.rotation.z = -t * 0.32));
    H.block(0, 0, 1.75);
    H.block(1.3, 1.6, 0.4);
    H.block(-1.4, 1.45, 0.4);
  }
  function light(k, H, W) {
    const red = '#e8566f',
      rad = (y) => 1.0 + 0.5 * Math.max(0, 1 - y / 5.5) ** 1.6,
      wall = (c, a, b, out = 0) => {
        const n = 4;
        body(k, c, Array.from({ length: n + 1 }, (_, i) => { const y = lerp(a, b, i / n), r = 2 * (rad(y) + out); return [y, r, r]; }), 1, 20);
      };
    wall('#fffaf0', -0.5, 6.35);
    wall(red, 1.95, 3.15, 0.03);
    wall(red, 4.35, 5.4, 0.03);
    footing(k, 3.1, 3.1, 12);
    // gallery
    loft(k, '#5a6478', [[6.1, 1.0], [6.45, 1.5], [6.6, 1.55]].map(([y, r]) => Array.from({ length: 18 }, (_, i) => [Math.cos((i / 18) * TAU) * r, y, Math.sin((i / 18) * TAU) * r])));
    for (let i = 0; i < 10; i++) k.lo('#fffaf0', [Math.cos((i * TAU) / 10) * 1.45, 6.88, Math.sin((i * TAU) / 10) * 1.45], 0.07, 0.62, 0.07, 0.02);
    k.t('#fffaf0', [0, 7.18, 0], 1.45, 0.03, TAU, FLAT);
    low(k, '#fff0b8', [0, 7.25, 0], 0.7, 1.3, 1, 12, [0, 0, 0], 'glow', 0);
    for (let i = 0; i < 6; i++) k.lo('#5a6478', [Math.cos((i * TAU) / 6) * 0.72, 7.25, Math.sin((i * TAU) / 6) * 0.72], 0.08, 1.3, 0.08, 0.02);
    const tip = hat(k, red, 1.15, 1.15, 7.88, 3, 9, 0.06, 4);
    k.e('#ffd24d', [tip[0], tip[1] + 0.12, 0], 0.16);
    // washing over the rail, a telescope and a pot: somebody lives here
    for (const [a, c] of [[1.25, '#ffc23d'], [1.6, '#7fc9c4']]) {
      k.push(Math.cos(a) * 1.5, 6.92, Math.sin(a) * 1.5, Math.PI / 2 - a);
      k.lo(c, [0, 0, 0], 0.42, 0.56, 0.06, 0.03);
      k.lo('#ffffff', [0, -0.14, 0], 0.42, 0.08, 0.08, 0.02);
      k.pop();
    }
    rod(k, '#d9a441', [[-0.95, 7.1, 1.0], [-1.45, 7.45, 1.5]], [0.06, 0.1], 7);
    // keeper's lean-to
    k.lo('#e9f1ee', [1.25, 0.72, 0.42], 1.35, 1.9, 1.5, 0.1);
    k.lo('#4aa3a8', [1.32, 1.76, 0.45], 1.65, 0.16, 1.85, 0.07, [0, 0, -0.3]);
    for (const z of [-0.2, 0.42, 1.05]) k.lo('#6fbcbc', [1.34, 1.87, z], 1.6, 0.07, 0.12, 0.03, [0, 0, -0.3]);
    pane(k, 1.32, 0.9, 1.2, { w: 0.55, h: 0.6, sill: '#ff8fa3', frame: TIMBER });
    door(k, -0.25, 0.05, 1.44, '#4aa3a8', { w: 0.95, frame: TIMBER });
    arch(k.push(-0.25, 0, 0), '#fffaf0', 1.45, 2.2, 1.0, 0.8);
    k.pop();
    porthole(k, 0, 3.72, 1.16, 0.22, { frame: DARK });
    porthole(k, 0.2, 5.75, 1.02, 0.18, { frame: DARK });
    low(k, '#5a6478', [1.65, 2.05, -0.05], 0.1, 0.9, 1, 7);
    k.add(GEO.cone(7), '#46505f', [1.65, 2.56, -0.05], [0.2, 0.16, 0.2]);
    H.smoke(1.65, 2.6, -0.05);
    H.lights(arc(1.6, 6.56, 16));
    // boots by the step
    for (const s of [-1, 1]) k.lo('#ffc23d', [-1.15 + s * 0.1, 0.17, 1.62], 0.14, 0.34, 0.2, 0.06, [0, 0.2 * s, 0]);
    W.light = H.at(0, 7.4, 0);
    H.block(0, 0, 1.6);
    H.block(1.25, 0.45, 0.8, 0.85);
    beam(W, H);
  }
  // Two soft shafts of light: crossed blades, bright along the middle, fading to nothing at the sides and the far end
  function beam(W, H) {
    const P = [],
      C = [],
      I = [];
    for (const s of [-1, 1])
      for (let b = 0; b < 3; b++) {
        const o = P.length / 3,
          cy = Math.sin((b * Math.PI) / 3 + 0.3),
          cz = Math.cos((b * Math.PI) / 3 + 0.3);
        for (const [x, r, l] of [[0.4, 0.45, 1], [4, 0.9, 0.3], [9, 1.5, 0.07], [14, 2.1, 0]])
          for (const e of [-1, 0, 1]) {
            P.push(s * x, -x * 0.05 + cy * r * e, cz * r * e);
            const v = e ? 0 : l;
            C.push(v, v * 0.68, v * 0.3);
          }
        for (let j = 0; j < 3; j++) for (const i of [0, 1]) I.push(o + j * 3 + i, o + j * 3 + i + 1, o + j * 3 + i + 3, o + j * 3 + i + 1, o + j * 3 + i + 4, o + j * 3 + i + 3);
      }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
    g.setIndex(I);
    const m = new THREE.Mesh(g, patch(new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }), { rim: 0, beam: 1 }));
    m.position.set(...W.light);
    m.frustumCulled = false;
    m.renderOrder = 3;
    H.scene.add(m);
    H.moving.push((t) => {
      m.visible = W.night > 0.05;
      m.material.color.setScalar(W.night * 0.085 * (W.beam ?? 1)); // the lens project makes it brighter
      m.rotation.y = still ? 0.6 : t * 0.22;
    });
  }
  // Your own: a round-shouldered cottage with a teal roof, a big round window and a red letter box.
  function home(k, H) {
    const TEAL = ['#4fa3a5', '#3f8f95', '#62b5b1'];
    footing(k, 4.0, 3.3, 16);
    body(k, '#fff1d8', [[0, 3.7, 3.0], [0.5, 3.78, 3.08], [1.9, 3.66, 2.96], [2.35, 3.5, 2.8]], 0.3, 28);
    for (const s of [-1, 1]) for (const z of [-1.36, 1.4]) rod(k, TIMBER, [[s * 1.72, 0.1, z], [s * 1.68, 2.25, z * 0.97]], 0.1, 7);
    k.push(0, 0, 0, 0);
    const o = { w: 4.7, d: 4.3, h: 1.75, y: 2.0, sag: 0.18, thick: 0.15 };
    tileSaddle(k, saddle(k, '#2f6f78', o), o, TEAL, 6, 11, 23);
    k.pop();
    // gables
    for (const s of [-1, 1]) body(k, '#fff1d8', [[2.2, 0.3, 2.6, s * 1.62], [2.8, 0.3, 1.9, s * 1.62], [3.5, 0.28, 0.3, s * 1.6]], 0.4, 16);
    door(k, -0.75, 0.05, 1.5, '#e0604f', { w: 1.0, h: 1.85 });
    porthole(k, 0.95, 1.28, 1.5, 0.48, { frame: TIMBER });
    k.lo('#d9a066', [0.95, 0.62, 1.66], 1.15, 0.22, 0.3, 0.05);
    for (let i = 0; i < 6; i++) k.e(['#ff9fbd', '#ffd24d', '#ffffff'][i % 3], [0.5 + i * 0.18, 0.8 + (i % 2) * 0.05, 1.7], 0.1);
    // a dormer eye in the roof
    k.add(GEO.sph(14, 9), TEAL[1], [0.1, 2.75, 1.22], [0.62, 0.52, 0.6]);
    porthole(k, 0.1, 2.72, 1.72, 0.26, { frame: '#fff6e4' });
    // chimney
    k.made = 4;
    k.lo('#c79a86', [1.25, 3.35, -0.6], 0.62, 1.3, 0.62, 0.1, [0, 0, -0.05]);
    k.lo('#a06e5e', [1.28, 4.02, -0.6], 0.76, 0.16, 0.76, 0.06);
    k.made = 0;
    low(k, '#d9805a', [1.28, 4.22, -0.6], 0.18, 0.3, 0.8, 9);
    H.smoke(1.28, 4.4, -0.6);
    H.lights(line([-2.3, 1.84, 2.17], [2.3, 1.84, 2.17], 16));
    // letter box and step stones
    low(k, TIMBER, [-2.0, 0.45, 2.3], 0.07, 0.9, 1, 7);
    k.lo('#e0604f', [-2.0, 1.02, 2.3], 0.34, 0.32, 0.5, 0.12);
    k.lo('#fff6e4', [-2.0, 1.05, 2.56], 0.2, 0.04, 0.03, 0.01);
    stones(k, -0.75, 3, 2.2);
    bush(k, 1.9, 1.75, 0.36, '#ff9fbd');
    bush(k, -1.6, 1.7, 0.27, '#ffd24d');
    barrel(k, 2.25, 0.3, '#5f8f9a');
    H.block(0, 0, 2.05, 1.7);
    H.block(-2.0, 2.3, 0.2, 0.25);
  }
  // A tarred net loft on stilts by the quay. Boarded up until somebody moves in: W.openBait(true) lights the lamp and hangs out the fish.
  function bait(k, H, W) {
    const T = '#4d6f7c',
      T2 = '#5b8391',
      SAIL = '#f4e3c0';
    for (const x of [-1.15, 1.15]) for (const z of [-0.9, 0.95]) low(k, DARK, [x, -0.35, z], 0.13, 1.3, 1, 8);
    k.lo('#c9b8ae', [0, 0.1, 0.1], 3.0, 0.2, 2.7, 0.07);
    // upright boards, no two the same
    const board = (x, y, z, h, i, ry = 0) => k.lo(vary(i % 2 ? T : T2, ((i * 37) % 10) / 10, 0.5), [x, y, z], 0.36, h, 0.12, 0.04, [0, ry, 0]);
    for (let i = 0; i < 7; i++) {
      const x = -1.08 + i * 0.36,
        h = 1.95 + (1.26 - Math.abs(x)) * 0.62;
      board(x, 0.2 + h / 2, -0.98, h, i);
      if (i > 1) board(x, 0.2 + h / 2, 0.98, h, i + 3);
      else board(x, 2.1 + (h - 1.95) / 2, 0.98, h - 1.55, i + 3);
    }
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) board(s * 1.22, 1.15, -0.85 + i * 0.34, 1.95, i + (s > 0 ? 5 : 0), Math.PI / 2);
    k.lo('#3a4650', [0, 1.1, 0], 2.3, 1.8, 1.8, 0.05); // dark inside
    k.push(0, 0, 0, Math.PI / 2);
    const o = { w: 2.75, d: 3.2, h: 1.12, y: 2.02, sag: 0.12, thick: 0.12 };
    tileSaddle(k, saddle(k, '#8a3f3c', o), o, ['#d9604c', '#e8795a', '#c9503f'], 4, 8, 11);
    k.pop();
    door(k, -0.72, 0.2, 1.0, '#e8b04c', { w: 0.62, h: 1.42 });
    // the hatch where things are sold
    k.lo('#ffe0a6', [0.5, 1.28, 0.98], 1.02, 0.7, 0.15, 0.04);
    k.lo(TIMBER, [0.5, 0.86, 1.18], 1.3, 0.1, 0.42, 0.04);
    // net and floats down the side
    for (let i = 0; i < 5; i++) rod(k, '#d9c08e', [[1.33, 1.95, -0.7 + i * 0.3], [1.42, 1.2, -0.75 + i * 0.33], [1.38, 0.5, -0.65 + i * 0.3]], 0.016, 3);
    for (let i = 0; i < 4; i++) rod(k, '#d9c08e', [[1.36, 1.75 - i * 0.35, -0.75], [1.43, 1.6 - i * 0.35, -0.1], [1.36, 1.75 - i * 0.35, 0.55]], 0.016, 3);
    for (const [y, z, c] of [[1.9, -0.5, '#ff8a4a'], [1.55, 0.1, '#7fd0c8'], [1.85, 0.45, '#ffd24d'], [0.75, -0.3, '#ff8a4a']]) k.e(c, [1.45, y, z], 0.12);
    barrel(k, 1.75, 0.75, '#5f8f9a');
    H.block(0, 0, 1.45, 1.25);
    const more = (draw) => {
      const q = new Kit();
      draw(q);
      const g = q.mesh();
      g.position.set(...H.at(0, 0, 0));
      g.rotation.y = H.ry;
      g.children.forEach((m) => (m.geometry.computeBoundingSphere(), (m.geometry.boundingSphere.radius += 3)));
      H.scene.add(g);
      return g;
    };
    const shut = more((q) => {
      for (const [x, y, w, a] of [[0.5, 1.45, 1.35, 0.12], [0.5, 1.15, 1.4, -0.16], [-0.72, 1.2, 0.95, 0.35], [-0.72, 0.75, 0.95, -0.28]]) {
        q.lo('#b9936a', [x, y, 1.16], w, 0.2, 0.07, 0.03, [0, 0, a]);
        for (const s of [-1, 1]) q.e('#6a6f7a', [x + Math.cos(a) * s * w * 0.42, y + Math.sin(a) * s * w * 0.42, 1.21], 0.03);
      }
      q.lo('#fff6e4', [0.15, 1.78, 1.2], 0.6, 0.34, 0.04, 0.02, [0, 0, -0.1]);
      for (const x of [0, 0.15, 0.3]) q.e('#e8566f', [x, 1.78 - (x - 0.15) * 0.1, 1.23], [0.04, 0.05, 0.015]);
    });
    const lit = more((q) => {
      // striped sailcloth over the hatch, on two sticks
      for (let i = 0; i < 6; i++) q.lo(i % 2 ? '#e8604f' : SAIL, [-0.02 + i * 0.21, 1.78, 1.38], 0.215, 0.05, 0.86, 0.02, [0.42, 0, 0]);
      for (const x of [-0.08, 1.08]) rod(q, TIMBER, [[x, 1.62, 1.72], [x, 1.02, 1.12]], 0.028, 5);
      // what is for sale
      for (const [x, c] of [[0.12, '#7fc4a0'], [0.4, '#ff9f8a'], [0.68, '#ffe08a']]) {
        q.lathe(c, [[0, 0], [0.09, 0], [0.105, 0.05], [0.1, 0.16], [0.07, 0.19]], [x, 0.91, 1.2]);
        q.c('#fff6e4', [x, 1.12, 1.2], 0.08, 0.04);
      }
      for (let i = 0; i < 3; i++) rod(q, ['#c98a55', '#7a5140', '#d9a864'][i], [[0.92 + i * 0.1, 0.9, 1.24], [1.02 + i * 0.13, 1.75, 1.08]], [0.024, 0.01], 5);
      // the sign: a fish that knows where the hook is
      for (const x of [-0.3, 0.2]) rod(q, DARK, [[x, 2.82, 1.1], [x, 2.82, 1.84]], 0.03, 5);
      q.push(-0.02, 2.74, 1.84, 0, 1.05, 0, 0.05);
      q.s('#ffb84a', [0, 0, 0], [0.5, 0.24, 0.07], undefined, 'lit', 0);
      q.shape('#ff9438', [[-0.42, 0], [-0.78, 0.26], [-0.68, 0], [-0.78, -0.26]], 0.07, [0, 0, 0]);
      q.shape('#ff9438', [[-0.18, 0.18], [-0.1, 0.38], [0.16, 0.2]], 0.05, [0, 0, 0]);
      q.e('#ffffff', [0.27, 0.06, 0.055], [0.075, 0.08, 0.03]);
      q.e('#33303f', [0.29, 0.06, 0.08], [0.042, 0.048, 0.02]);
      q.t('#a8543a', [0.4, -0.06, 0.05], 0.05, 0.2, Math.PI, [0, 0, Math.PI]);
      q.pop();
      // fish out to dry, and a lamp
      rod(q, '#f4e3c0', [[-1.35, 1.9, 1.05], [-1.65, 1.78, 1.5], [-1.95, 1.85, 1.9]], 0.018, 4);
      low(q, DARK, [-1.95, 0.85, 1.9], 0.06, 2.2, 0.8, 7);
      for (const [f, c] of [[0.3, '#7fb6d9'], [0.62, '#ff9f8a']]) {
        const x = lerp(-1.35, -1.95, f),
          z = lerp(1.05, 1.9, f);
        q.push(x, 1.56, z, 0.9);
        q.s(c, [0, 0, 0], [0.075, 0.2, 0.045]);
        q.shape(c, [[0, -0.16], [-0.1, -0.3], [0.1, -0.3]], 0.03, [0, 0, 0]);
        q.e('#33303f', [0.0, 0.1, 0.045], 0.02);
        q.pop();
      }
      rod(q, DARK, [[-1.95, 1.92, 1.9], [-1.95, 2.12, 1.95], [-1.8, 2.12, 1.98]], 0.026, 4);
      q.e('#ffd98a', [-1.8, 1.96, 1.98], [0.12, 0.15, 0.12], [0, 0, 0], 'glow', 0);
    });
    H.lamp(-1.8, 1.96, 2.0);
    H.lights([...line([-1.62, 1.96, 1.5], [0, 3.02, 1.5], 7, -0.03), ...line([0.24, 2.86, 1.5], [1.62, 1.96, 1.5], 6, -0.03)]);
    W.openBait = (on) => {
      lit.visible = on;
      shut.visible = !on;
    };
    W.openBait(false);
  }
  /* ---------- the far cove ---------- */
  // stepping stones from a door (x, z) all the way to the nearest lane: put() lays them once it knows where the house stands
  const stones = (k, x, n, z = 1.9) => (k.door = [x, z]);
  function layStones(k, o, W, height) {
    const [a, b] = k.door,
      s = Math.sin(o.ry),
      c = Math.cos(o.ry),
      x0 = o.x + a * c + b * s,
      z0 = o.z - a * s + b * c;
    let best = null,
      bd = 15;
    for (const L of W.PATHS)
      for (const p of L) {
        // a lane in front of the door is worth a few steps more than one behind the house
        const ahead = (p[0] - x0) * s + (p[1] - z0) * c,
          d = Math.hypot(p[0] - x0, p[1] - z0) + (ahead < 0 ? 5 : 0);
        if (d < bd) (bd = d), (best = p);
      }
    if (!best) return;
    const far = Math.hypot(best[0] - x0, best[1] - z0),
      m = [x0 + s * Math.min(2, far * 0.5), z0 + c * Math.min(2, far * 0.5)];
    const spots = [];
    let px = x0,
      pz = z0 - 9;
    for (let i = 0; i <= 80; i++) {
      const u = i / 80,
        w = 1 - u,
        x = w * w * x0 + 2 * u * w * m[0] + u * u * best[0],
        z = w * w * z0 + 2 * u * w * m[1] + u * u * best[1];
      if (Math.hypot(x - px, z - pz) < 0.62) continue;
      if (W.pathD(x, z) < -0.05) break;
      (px = x), (pz = z);
      spots.push([x, z]);
    }
    // round the back of the house is no way to lay a path: then only a few in front of the door
    const shut = spots.some(([x, z], i) => i && W.blocks.some((q) => Math.hypot(q[0] - x, q[1] - z) < (q.length > 3 ? Math.min(q[2], q[3]) : q[2]) + 0.15)),
      L = shut ? [0, 1, 2].map((i) => [x0 + s * i * 0.62, z0 + c * i * 0.62]) : spots;
    for (const [n, [x, z]] of L.entries()) {
      const X = x - o.x + Math.sin(n * 2) * 0.09,
        Z = z - o.z;
      low(k, n % 2 ? '#d6c8bc' : '#c4b6ae', [X * c - Z * s, height(x, z) - 0.01 - o.y, X * s + Z * c], 0.34 + (n % 3) * 0.03, 0.1, 0.95, 9);
      W.steps.push([x, z]);
    }
  }
  // Poppy: a glasshouse leaning on a potting shed
  function poppy(k, H, W) {
    footing(k, 4.4, 3.0, 15);
    body(k, '#ffe9c0', [[0, 2.3, 2.7, -0.95], [0.5, 2.36, 2.74, -0.95], [2.0, 2.26, 2.6, -0.95], [2.3, 2.1, 2.4, -0.95]], 0.3, 24);
    for (const s of [-1, 1]) for (const z of [-1.2, 1.24]) rod(k, TIMBER, [[-0.95 + s * 1.06, 0.1, z], [-0.95 + s * 1.02, 2.2, z * 0.97]], 0.09, 7);
    k.push(-0.95, 0, 0);
    hat(k, '#e0a052', 1.8, 1.75, 2.0, 7, 15, 0.12, 9);
    k.pop();
    door(k, -1.3, 0.05, 1.32, '#6fae72', { w: 0.95, h: 1.75 });
    porthole(k, -0.32, 1.28, 1.3, 0.34, { frame: TIMBER });
    // the glasshouse
    k.lo('#c4a184', [1.4, 0.3, 0.1], 2.3, 0.6, 2.3, 0.08);
    for (const x of [0.32, 1.4, 2.48]) for (const z of [-0.98, 1.18]) k.lo('#fffaf0', [x, 1.2, z], 0.09, 1.5, 0.09, 0.03);
    for (const z of [-0.98, 1.18]) for (const y of [0.62, 1.95]) k.lo('#fffaf0', [1.4, y, z], 2.3, 0.09, 0.09, 0.03);
    for (const y of [0.62, 1.95]) k.lo('#fffaf0', [2.48, y, 0.1], 0.09, 0.09, 2.2, 0.03);
    for (const x of [0.86, 1.94]) k.lo('#e2ece4', [x, 1.28, 1.17], 0.98, 1.24, 0.03, 0.01, [0, 0, 0], 'win', -0.28);
    k.lo('#e2ece4', [2.47, 1.28, 0.1], 0.03, 1.24, 2.05, 0.01, [0, 0, 0], 'win', -0.28);
    for (const s of [-1, 1]) {
      k.lo('#eef6f0', [1.4, 2.35, 0.1 + s * 0.6], 2.36, 0.05, 1.42, 0.02, [s * 0.62, 0, 0], 'win');
      for (const x of [0.28, 1.4, 2.52]) k.lo('#fffaf0', [x, 2.36, 0.1 + s * 0.6], 0.08, 0.08, 1.5, 0.03, [s * 0.62, 0, 0]);
    }
    k.lo('#fffaf0', [1.4, 2.77, 0.1], 2.45, 0.1, 0.12, 0.04);
    for (let i = 0; i < 6; i++) {
      // what grows inside, pressed against the glass
      const x = 0.52 + i * 0.35,
        y = 0.86 + ((i * 7) % 3) * 0.15;
      for (const [a, b, q] of [[-0.07, -0.16, 0.13], [0.08, -0.1, 0.12], [0, 0.02, 0.1]]) low(k, a ? (i % 2 ? '#5f9f52' : '#74b05c') : '#8cc46c', [x + a, y + b, 1.18 + b * 0.03], q, 0.03, 1, 8, FLAT, 'lit', 0);
      low(k, ['#ff8fab', '#ffd24d', '#ffffff'][i % 3], [x + 0.02, y + 0.12, 1.19], 0.085, 0.03, 1, 7, FLAT, 'lit', 0);
    }
    // pots, a barrow, sunflowers against the wall
    for (const [x, z, q] of [[0.2, 1.6, '#ff8fab'], [0.75, 1.72, '#ffffff'], [2.75, 1.4, '#ffd24d']]) low(k, '#d9805a', [x, 0.18, z], 0.19, 0.36, 1.25, 10), k.e('#6fae5c', [x, 0.46, z], [0.24, 0.18, 0.24]), k.e(q, [x - 0.07, 0.6, z + 0.1], 0.08), k.e(q, [x + 0.1, 0.55, z + 0.06], 0.07);
    H.smoke(-0.95, 3.8, -0.1);
    H.lights(arc(1.92, 1.92, 12, -0.95, -1.5, 1.1));
    stones(k, -1.3);
    H.block(0.1, 0.05, 2.45, 1.5);
  }
  // Tumble: a low round house like his own back
  function tumble(k, H, W) {
    footing(k, 4.0, 3.6, 16);
    body(k, '#f3e3bd', [[0, 3.5, 3.1], [0.4, 3.62, 3.2], [1.45, 3.5, 3.1], [1.7, 3.3, 2.9]], 1, 28);
    k.add(G3('shellroof', () => new THREE.SphereGeometry(1, 26, 11, 0, TAU, 0, 1.62)), '#7c9a5c', [0, 1.5, 0], [2.25, 1.65, 2.05]);
    k.add(GEO.tor(0.055, TAU, 30), '#5f7d46', [0, 1.5, 0], [2.24, 2.04, 2.24], [Math.PI / 2, 0, 0], 'lit', 0);
    for (const [a, p, r] of [[0, 0, 0.6], [0, 0.72, 0.46], [1.05, 0.72, 0.46], [2.1, 0.72, 0.46], [3.14, 0.72, 0.46], [4.2, 0.72, 0.46], [5.24, 0.72, 0.46], [0.5, 1.22, 0.36], [1.55, 1.22, 0.36], [-0.5, 1.22, 0.36], [-1.55, 1.22, 0.36], [2.6, 1.22, 0.36], [-2.6, 1.22, 0.36]]) {
      const x = Math.sin(p) * Math.sin(a),
        z = Math.sin(p) * Math.cos(a),
        y = Math.cos(p);
      k.add(GEO.sph(12, 7), '#94b372', [x * 2.2, 1.5 + y * 1.6, z * 2.0], [r, 0.13, r], [z * 1.05 * (p ? 1 : 0), 0, -x * 1.05 * (p ? 1 : 0)]);
    }
    door(k, -0.1, 0.05, 1.56, '#c9705a', { w: 1.1, h: 1.6 });
    porthole(k, -1.15, 1.0, 1.24, 0.3, { frame: TIMBER });
    porthole(k, 1.0, 1.0, 1.36, 0.3, { frame: TIMBER });
    k.lo('#c79a86', [1.2, 2.9, -0.7], 0.5, 1.0, 0.5, 0.1, [0, 0, -0.08]);
    low(k, '#d9805a', [1.24, 3.5, -0.7], 0.17, 0.3, 0.8, 9);
    H.smoke(1.25, 3.7, -0.7);
    H.lights(arc(2.3, 1.42, 17, 0, -1.6, 1.6, 2.1));
    // a very long bench and a stack of parcels nobody hurried
    k.lo('#c4946a', [2.35, 0.45, 1.75], 1.3, 0.1, 0.42, 0.04);
    for (const s of [-1, 1]) k.lo('#a9714f', [2.35 + s * 0.5, 0.2, 1.75], 0.12, 0.42, 0.36, 0.03);
    [['#e8c49a', 0, 0.25, 0.5], ['#d9ae80', 0.08, 0.68, 0.38], ['#f0d4ac', -0.03, 1.0, 0.27]].forEach(([c, x, y, s]) => (k.lo(c, [-2.15 + x, y, 1.6], s * 1.15, s * 0.85, s, 0.04, [0, x * 4, 0]), k.lo('#e8566f', [-2.15 + x, y, 1.6], s * 1.17, s * 0.87, 0.07, 0.02, [0, x * 4, 0])));
    stones(k, -0.1);
    bush(k, 1.75, 1.75, 0.3, '#ffd24d');
    H.block(0, 0, 1.95, 1.65);
    H.block(2.35, 1.75, 0.7, 0.25);
  }
  // Basil: a crooked studio with one enormous window
  function basil(k, H, W) {
    footing(k, 3.8, 3.2, 15);
    body(k, '#fdf3e2', [[0, 3.4, 2.8], [0.5, 3.5, 2.9], [2.2, 3.4, 2.8], [3.0, 3.3, 2.7]], 0.3, 26);
    for (const s of [-1, 1]) for (const z of [-1.26, 1.3]) rod(k, TIMBER, [[s * 1.6, 0.1, z], [s * 1.57, 2.95, z * 0.97]], 0.1, 7);
    // a single slope, so the north light gets in
    k.push(0, 3.05, 0, 0, 1, 0, 0);
    const r = rng(31);
    for (let j = 0; j < 6; j++)
      for (let i = 0; i < 8; i++) {
        // big round tiles, and a few where he tried a colour
        const z = 1.5 - j * 0.57,
          c = (i * 5 + j * 11) % 23 === 3 ? ['#ffd24d', '#7fb6e6', '#8fc7a0'][j % 3] : ['#c96a8a', '#b85a7c', '#d97f9a'][(r() * 3) | 0];
        tile(k, vary(c, r()), -1.72 + i * 0.47 + (j % 2) * 0.23, 0.5 - z * 0.388 + 0.05, z, 0.37, 0.48, 0.86);
      }
    k.lo('#a34d6e', [0, 0.45, 0.0], 3.86, 0.1, 3.5, 0.03, [0.37, 0, 0]);
    rod(k, '#a34d6e', [[-1.95, 1.13, -1.62], [0, 1.08, -1.62], [1.95, 1.13, -1.62]], 0.1, 6);
    k.pop();
    body(k, '#fdf3e2', [[2.9, 3.3, 1.5, 0, -0.5], [3.85, 3.2, 0.3, 0, -1.1]], 0.3, 20);
    // the big window
    k.lo(TIMBER, [0.72, 1.62, 1.42], 1.7, 1.75, 0.12, 0.05);
    k.lo('#e2ece4', [0.72, 1.62, 1.47], 1.5, 1.55, 0.06, 0.02, [0, 0, 0], 'win', -0.28);
    for (const x of [0.22, 0.72, 1.22]) k.lo('#fff6e4', [x, 1.62, 1.51], 0.06, 1.55, 0.04, 0.02);
    for (const y of [1.2, 1.75]) k.lo('#fff6e4', [0.72, y, 1.51], 1.5, 0.06, 0.04, 0.02);
    door(k, -0.95, 0.05, 1.4, '#4f8fae', { w: 0.95, h: 1.85 });
    // paint on the wall where he tried colours
    [['#e8566f', -0.35, 2.35], ['#ffd24d', -0.12, 2.5], ['#7fae72', -0.5, 2.6], ['#7fb6e6', -0.2, 2.75]].forEach(([c, x, y], i) => k.e(c, [x - 0.4, y - 0.1, 1.42], [0.13, 0.1 + (i % 2) * 0.05, 0.03]));
    // easel in the garden
    for (const [x, z] of [[-0.3, 0], [0.3, 0], [0, -0.45]]) rod(k, '#a9714f', [[-2.75 + x, 0, 2.0 + z], [-2.75 + x * 0.2, 1.6, 1.85]], 0.035, 5);
    k.lo('#fffaf0', [-2.75, 1.05, 2.0], 0.95, 0.75, 0.05, 0.02, [-0.12, 0, 0]);
    k.lo('#8fd0e0', [-2.75, 1.18, 2.02], 0.85, 0.38, 0.05, 0.01, [-0.12, 0, 0]);
    k.lo('#f3dfa8', [-2.75, 0.86, 2.06], 0.85, 0.2, 0.05, 0.01, [-0.12, 0, 0]);
    k.e('#ff9f4a', [-2.53, 1.24, 2.05], [0.08, 0.08, 0.02]);
    pipe(k, 1.2, 3.6, -0.9, 0.8);
    H.smoke(1.2, 4.5, -0.9);
    H.lights(line([-1.9, 2.78, 1.72], [1.9, 2.78, 1.72], 13));
    stones(k, -0.95);
    bush(k, -1.75, 1.65, 0.3, '#c9a0f0');
    H.block(0, 0, 1.85, 1.5);
    H.block(-2.75, 1.95, 0.4);
  }
  // The star dome on the hill: Olive's home, and the big telescope that everybody may use at night
  function dome(k, H, W) {
    footing(k, 4.6, 4.4, 18);
    body(k, '#e9e2f4', [[0, 4.0, 3.9], [0.5, 4.1, 4.0], [2.0, 3.95, 3.85], [2.3, 3.8, 3.7]], 1, 30);
    for (const y of [0.55, 2.1]) k.add(GEO.tor(0.035, TAU, 34), '#7d6f9c', [0, y, 0], [2.05, 2.0, 2.05], [Math.PI / 2, 0, 0], 'lit', 0);
    k.add(G3('domecap', () => new THREE.SphereGeometry(1, 28, 11, 0, TAU, 0, 1.6)), '#4c5f9f', [0, 2.3, 0], [2.0, 1.75, 1.95]);
    // the slit, with the telescope looking out to sea and up
    k.lo('#2c3763', [0.1, 3.35, 0.95], 0.75, 1.7, 0.7, 0.2, [-0.75, 0, 0]);
    k.push(0.1, 3.1, 1.0, 0, 1, 0.62);
    low(k, '#f2bd45', [0, 0.75, 0], 0.24, 1.7, 1.18, 14);
    low(k, '#d99f2f', [0, 1.62, 0], 0.31, 0.16, 1, 14);
    low(k, '#d99f2f', [0, 0.4, 0], 0.29, 0.12, 1, 14);
    k.add(GEO.cyl(1, 14), '#bfe6f6', [0, 1.71, 0], [0.25, 0.02, 0.25], [0, 0, 0], 'win', 0);
    k.pop();
    // stars painted flat on the dome: a and b say where, round it and up
    for (const [a, b, s] of [[-0.62, 0.5, 0.17], [0.75, 0.42, 0.15], [-1.15, 0.3, 0.12], [1.0, 0.85, 0.13], [-0.75, 0.95, 0.12], [1.5, 0.45, 0.14], [-1.75, 0.6, 0.15]]) {
      k.push(Math.sin(a) * Math.cos(b) * 2.0, 2.3 + Math.sin(b) * 1.75, Math.cos(a) * Math.cos(b) * 1.95, a);
      k.shape('#ffe58f', Array.from({ length: 10 }, (_, i) => [Math.sin((i / 10) * TAU) * s * (i % 2 ? 0.45 : 1), Math.cos((i / 10) * TAU) * s * (i % 2 ? 0.45 : 1)]), 0.03, [0, 0, -0.01], [-b, 0, 0], 'glow', 0.01);
      k.pop();
    }
    door(k, -0.75, 0.05, 1.86, '#4c5f9f', { w: 1.05, h: 1.8 });
    porthole(k, 0.85, 1.3, 1.78, 0.36, { frame: '#7d6f9c' });
    // the small telescope on the terrace: this is the one you use
    for (const a of [0.4, 2.5, 4.6]) rod(k, '#a9714f', [[2.7 + Math.cos(a) * 0.38, 0, 2.3 + Math.sin(a) * 0.38], [2.7, 1.05, 2.3]], 0.04, 5);
    k.push(2.7, 1.15, 2.3, Math.PI - 0.2, 1, 0.95);
    low(k, '#f2bd45', [0, 0.25, 0], 0.11, 1.0, 1.25, 12);
    low(k, '#8a5f2a', [0, -0.3, 0], 0.075, 0.18, 1, 10);
    low(k, '#d99f2f', [0, 0.74, 0], 0.155, 0.1, 1, 12);
    k.pop();
    H.lamp(-1.7, 1.9, 2.0);
    rod(k, DARK, [[-1.7, 2.3, 1.55], [-1.7, 2.35, 2.0], [-1.7, 2.1, 2.0]], 0.035, 5);
    k.lo('#ffe9a8', [-1.7, 1.95, 2.0], 0.22, 0.3, 0.22, 0.07, [0, 0, 0], 'win');
    H.lights(arc(2.09, 2.22, 17));
    stones(k, -0.75, 4, 2.3);
    H.block(0, 0, 2.15);
    H.block(2.7, 2.3, 0.38);
  }
  /* ---------- the square ---------- */
  function board(k, H) {
    for (const s of [-1, 1]) rod(k, DARK, [[s * 0.95, -0.3, 0], [s * 0.9, 1, 0], [s * 0.96, 2.1, 0]], [0.13, 0.1, 0.09], 7);
    k.lo(TIMBER, [0, 1.22, 0], 1.85, 1.28, 0.12, 0.08, [0, 0, 0.02]);
    k.lo('#e3b98a', [0, 1.22, 0.05], 1.62, 1.05, 0.1, 0.04, [0, 0, 0.02]);
    k.push(0, 0, 0);
    const o = { w: 2.3, d: 1.05, h: 0.5, y: 1.98, sag: 0.08, thick: 0.1 };
    tileSaddle(k, saddle(k, '#a94a48', o), o, ['#e0705a', '#ee8a6c'], 2, 6, 3);
    k.pop();
    // notes with pictures: cup, heart, star, fish
    const note = (x, y, c, q, f) => {
      k.push(x, y, 0.13, 0, 1, 0, q);
      k.lo(c, [0, 0, 0], 0.42, 0.44, 0.03, 0.02);
      k.e('#e8566f', [0, 0.18, 0.03], 0.04);
      f();
      k.pop();
    };
    note(-0.52, 1.42, '#fffdf4', 0.07, () => {
      low(k, '#4aa3a8', [-0.02, -0.04, 0.03], 0.09, 0.14, 1, 8);
      k.t('#4aa3a8', [0.08, -0.03, 0.03], 0.05, 0.3);
    });
    note(0.02, 1.24, '#ffe58f', -0.06, () => {
      for (const s of [-1, 1]) k.e('#e8566f', [s * 0.05, 0, 0.02], [0.07, 0.07, 0.03]);
      k.lo('#e8566f', [0, -0.05, 0.02], 0.11, 0.11, 0.04, 0.02, [0, 0, 0.785]);
    });
    note(0.54, 1.42, '#cfeef0', 0.05, () => {
      k.e('#e0705a', [0, -0.02, 0.02], [0.11, 0.07, 0.03]);
      k.lo('#e0705a', [0.12, -0.02, 0.02], 0.09, 0.09, 0.03, 0.01, [0, 0, 0.785]);
    });
    note(-0.4, 0.92, '#ffd3de', -0.08, () => k.e('#7d5fa8', [0, -0.03, 0.02], [0.09, 0.09, 0.03]));
    note(0.45, 0.92, '#fffdf4', 0.09, () => k.e('#ffc23d', [0, -0.03, 0.02], [0.1, 0.1, 0.03]));
    rod(k, DARK, [[0.95, 1.9, 0.1], [1.2, 1.94, 0.16], [1.24, 1.76, 0.17]], 0.028, 4);
    k.e('#ffd98a', [1.24, 1.6, 0.17], [0.13, 0.16, 0.13], [0, 0, 0], 'glow', 0);
    H.lamp(1.24, 1.6, 0.2);
    H.lights(line([-1.1, 1.93, 0.55], [1.1, 1.93, 0.55], 8, 0.05));
    bush(k, -0.95, 0.22, 0.22, '#ffc23d');
    bush(k, 0.85, 0.2, 0.18, '#ff8fa3');
    H.block(0, 0, 1, 0.3);
  }
  /* Water that moves: the pool of the fountain, what runs down into it, and the drops that jump up again.
     Pool and jets are drawn with the light of everything else, so they follow the hours by themselves. */
  const FALL = [1.08, 0]; // where the jet from the spout meets the pool
  function spring(k, H, dish) {
    const at = H.at(0, 0, 0),
      own = { uAt: { value: new THREE.Vector3(at[0], at[2], at[1]) } },
      water = (o, body, more) =>
        patch(new THREE.MeshLambertMaterial({ vertexColors: true, ...more }), {
          cut: 1, rim: 0.3, spring: o,
          extra(s) {
            Object.assign(s.uniforms, own);
            s.fragmentShader = 'uniform vec3 uAt;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n' + body);
          },
        }),
      add = (q, m, order) => {
        const g = q.mesh('lit', false).children[0];
        g.material = m;
        g.castShadow = false;
        g.renderOrder = order;
        g.geometry.computeBoundingSphere();
        g.geometry.boundingSphere.radius += 3; // for the curve of the world
        H.scene.add(g);
        H.keep(g);
      },
      kit = () => {
        const q = new Kit();
        q.push(...at);
        return q;
      };
    // the pool: deep in the middle, a net of light on its floor, rings that run out from where the jet falls in
    const pool = kit();
    low(pool, '#ffffff', [0, 0.41, 0], 1.17, 0.05, 1, 36, [0, 0, 0], 'lit', 0);
    add(pool, water('pool', `{ vec2 p=vWP.xz-uAt.xy; float r=length(p),d=length(p-vec2(${FALL.map((v) => v.toFixed(2))})),t=uTime;
      vec2 q=p*4.6+vec2(sin(p.y*5.+t*.8),cos(p.x*5.-t*.7))*.35; float net=abs(sin(q.x+sin(q.y*1.3+t*.6)))*abs(sin(q.y*1.1+sin(q.x*.9-t*.5))); net=smoothstep(.22,.0,net);
      float ring=sin(d*17.-t*6.5)*exp(-d*1.9),lap=sin(atan(p.y,p.x)*9.+t*1.4)*.012;
      vec3 c=mix(vec3(.035,.36,.44),vec3(.25,.74,.74),smoothstep(.25,1.12,r)); c+=net*vec3(.16,.26,.22)*smoothstep(.2,.9,r); c+=ring*vec3(.12,.17,.17);
      float foam=smoothstep(.2,.07,d+.03*sin(atan(p.y,p.x-1.08)*7.+t*9.))+smoothstep(1.1,1.135,r+lap)*.75;
      c=mix(c,vec3(.93,1.,.98),min(foam,1.)); float gl=sin(p.x*21.+sin(p.y*8.)*2.+t*1.7)*sin(p.y*19.+sin(p.x*7.)*2.3-t*1.3); c+=smoothstep(.95,1.,gl)*.5; diffuseColor.rgb=c; }`), 0);
    // the jet out of the spout, and thin threads over the edge of the dish
    const jets = kit(),
      jet = (L, r) => rod(jets, '#ffffff', L, r, 7);
    jet([[0.98, 1.74, 0], [1.03, 1.74, 0], [1.075, 1.6, 0], [1.08, 1.2, 0], [1.08, 0.42, 0]], [0.05, 0.062, 0.065, 0.075, 0.12]);
    for (const [x, z] of dish) jet([[x * 0.93, 1.17, z * 0.93], [x, 1.14, z], [x * 1.04, 0.9, z * 1.04], [x * 1.05, 0.42, z * 1.05]], [0.018, 0.026, 0.024, 0.04]);
    add(jets, water('jets', `{ vec2 p=vWP.xz-uAt.xy; float a=atan(p.y,p.x-1.08),y=vWP.y-uAt.z; float s=.5+.5*sin(y*9.+uTime*15.+a*2.),f=.5+.5*sin(a*5.+y*2.2+uTime*4.);
      diffuseColor.rgb=mix(vec3(.42,.83,.86),vec3(.96,1.,1.),max(s*s*.55,f*f*.6)+smoothstep(.75,.42,y)*.5); diffuseColor.a=.62+.34*max(f*f,smoothstep(.75,.42,y)); }`, { transparent: true, depthWrite: false }), 5);
    // drops that jump where the jet falls in
    const N = 14,
      g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(Array.from({ length: N }, () => H.at(FALL[0], 0.45, FALL[1])).flat(), 3));
    g.setAttribute('s', new THREE.Float32BufferAttribute(Array.from({ length: N }, (_, i) => (i * 0.618) % 1), 1));
    g.computeBoundingSphere();
    g.boundingSphere.radius += 3;
    const px = { value: 700 },
      drops = new THREE.Points(g, new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: { uFocus: U.uFocus, uBend: U.uBend, uTime: still ? { value: 3 } : U.uTime, uRim: U.uRim, uCut: U.uCut, px },
        vertexShader: `attribute float s;uniform vec3 uFocus;uniform float uBend,uTime,px;varying float f,w;void main(){ float q=fract(uTime*(1.1+s*.5)+s*7.),a=s*40.+floor(uTime*(1.1+s*.5)+s*7.)*2.4; vec3 p=position;
          p.xz+=vec2(cos(a),sin(a))*q*(.16+.2*s); p.y+=(q-q*q)*(1.1+s*1.1); f=1.-q*q; vec2 d=p.xz-uFocus.xz; p.y-=dot(d,d)*uBend; vec4 m=viewMatrix*vec4(p,1.); w=-m.z; gl_Position=projectionMatrix*m; gl_PointSize=(.05+.035*s)*px/w; }`,
        fragmentShader: 'uniform vec3 uRim;uniform vec4 uCut;varying float f,w;void main(){ float d=length(gl_PointCoord-.5); if(w<uCut.w&&length(gl_FragCoord.xy-uCut.xy)<uCut.z)discard; gl_FragColor=vec4(mix(vec3(.85,.97,1.),uRim,.35),smoothstep(.5,.3,d)*f*.9); }',
      }));
    drops.renderOrder = 6;
    drops.onBeforeRender = (R, sc, cam) => (px.value = (R.domElement.height * cam.projectionMatrix.elements[5]) / 2);
    H.scene.add(drops);
    H.keep(drops);
  }
  function fountain(k, H) {
    // A shell of water with a kettle that never runs dry
    const ring = (y, r, w, n = 9, m = 54) => Array.from({ length: m }, (_, i) => { const a = (i / m) * TAU, R = r * (1 + w * Math.abs(Math.sin((a * n) / 2))); return [Math.cos(a) * R, y, Math.sin(a) * R]; });
    // one round step, the shell on it with a rib in every fold, and a pale rim to sit on
    low(k, '#cdbdb4', [0, 0.0, 0], 1.56, 0.2, 0.97, 30);
    loft(k, '#ead9cc', [ring(0.08, 0.98, 0.03), ring(0.16, 1.14, 0.07), ring(0.32, 1.27, 0.1), ring(0.5, 1.35, 0.1), ring(0.54, 1.27, 0.09), ring(0.5, 1.17, 0.04), ring(0.3, 1.13, 0.02)]);
    const rim = ring(0.52, 1.31, 0.095, 9, 63);
    rod(k, '#fff6ea', [...rim, rim[0]], 0.066, 6);
    // a turned foot and the dish the kettle stands in
    body(k, '#e6d5c9', [[0.3, 0.52, 0.52], [0.44, 0.5, 0.5], [0.52, 0.34, 0.34], [0.78, 0.25, 0.25], [0.92, 0.32, 0.32], [1.0, 0.46, 0.46]], 1, 16);
    k.t('#fbf1e4', [0, 0.56, 0], 0.36, 0.13, TAU, FLAT);
    loft(k, '#fbf1e4', [ring(0.96, 0.4, 0.02, 7, 42), ring(1.03, 0.62, 0.08, 7, 42), ring(1.15, 0.77, 0.12, 7, 42), ring(1.18, 0.73, 0.12, 7, 42), ring(1.12, 0.62, 0.04, 7, 42)]);
    low(k, '#8fdde0', [0, 1.12, 0], 0.68, 0.03, 1, 20, [0, 0, 0], 'lit', 0);
    // the kettle: enamel with a gold belt and a gleam, nothing painted on it
    k.push(-0.08, 1.12, 0, 0, 1.06, 0, -0.16);
    const T = '#2f98a6';
    k.lathe(T, [[0, 0], [0.36, 0], [0.52, 0.12], [0.59, 0.3], [0.55, 0.48], [0.4, 0.66], [0.3, 0.71]], [0, 0, 0]);
    k.lathe('#ffc23d', [[0.3, 0], [0.4, 0.0], [0.44, 0.05], [0.4, 0.08]], [0, 0, 0]);
    k.lathe('#57b9c2', [[0.33, 0.69], [0.34, 0.73], [0.2, 0.81], [0, 0.84]], [0, 0, 0]);
    k.t('#ffc23d', [0, 0.7, 0], 0.33, 0.075, TAU, FLAT);
    k.e('#ffc23d', [0, 0.9, 0], 0.085);
    k.e('#c9f1f1', [-0.28, 0.53, 0.35], [0.1, 0.035, 0.03], [-0.6, -0.65, 0.35], 'lit', 0);
    rod(k, T, [[0.44, 0.2, 0], [0.7, 0.34, 0], [0.84, 0.6, 0], [0.98, 0.7, 0]], [0.15, 0.115, 0.085, 0.07], 10);
    rod(k, '#ffc23d', [[0.93, 0.67, 0], [1.0, 0.71, 0], [1.03, 0.73, 0]], [0.09, 0.095, 0.085], 10);
    rod(k, '#ffc23d', [[-0.42, 0.5, 0], [-0.42, 0.8, 0], [-0.33, 1.03, 0], [0, 1.15, 0], [0.33, 1.03, 0], [0.42, 0.8, 0], [0.42, 0.5, 0]], 0.034, 6);
    rod(k, '#a9714f', [[-0.27, 1.07, 0], [-0.12, 1.14, 0], [0.12, 1.14, 0], [0.27, 1.07, 0]], [0.05, 0.066, 0.066, 0.05], 8);
    k.pop();
    H.smoke(-0.1, 2.1, 0);
    // wishes on the rim and in the water, two lily pads, and what grows in the shelter of the step
    for (const [a, r, y, c] of [[1.2, 1.29, 0.6, '#ffc23d'], [1.42, 1.32, 0.6, '#ffd97a'], [2.3, 1.29, 0.6, '#ffc23d'], [1.9, 0.86, 0.445, '#e8b84a'], [2.5, 0.7, 0.445, '#f2cc66'], [0.9, 0.95, 0.445, '#e8b84a']]) low(k, c, [Math.cos(a) * r, y, Math.sin(a) * r], 0.07, 0.025, 1, 9);
    for (const [a, r, s] of [[2.75, 0.86, 0.17], [3.25, 0.95, 0.12]]) low(k, '#69b368', [Math.cos(a) * r, 0.45, Math.sin(a) * r], s, 0.025, 1, 12);
    for (let i = 0; i < 6; i++) k.e('#ffb3c9', [Math.cos(2.75) * 0.86 + Math.cos(i) * 0.05, 0.5, Math.sin(2.75) * 0.86 + Math.sin(i) * 0.05], [0.05, 0.055, 0.05]);
    k.e('#ffe08a', [Math.cos(2.75) * 0.86, 0.53, Math.sin(2.75) * 0.86], 0.035);
    for (const [a, c] of [[0.75, '#ff8f7a'], [2.05, '#fff4e6'], [2.45, '#ffc23d'], [3.6, '#ff8f7a'], [4.4, '#fff4e6'], [5.5, '#ffc23d']]) {
      const x = Math.cos(a) * 1.5,
        z = Math.sin(a) * 1.5;
      for (const [u, v, r] of [[0, 0, 0.17], [0.17, 0.06, 0.12], [-0.15, 0.05, 0.13]]) k.e('#79b65a', [x - Math.sin(a) * u, 0.1, z + Math.cos(a) * u - v], [r, r * 0.85, r]);
      for (const [u, h] of [[0, 0.25], [0.15, 0.2], [-0.14, 0.2], [0.06, 0.18]]) k.e(c, [x - Math.sin(a) * u + Math.cos(a) * 0.05, h, z + Math.cos(a) * u + Math.sin(a) * 0.05], [0.055, 0.045, 0.055]);
    }
    spring(k, H, Array.from({ length: 7 }, (_, i) => ((i + 0.5) / 7) * TAU).filter((a) => Math.cos(a) < 0.85).map((a) => [Math.cos(a) * 0.85, Math.sin(a) * 0.85]));
    H.block(0, 0, 1.55);
  }
  /* ---------- small homes, for friends who came to stay ---------- */
  // Thimble: a teapot, of course, only a size bigger
  function teapot(k, H) {
    footing(k, 2.5, 2.4, 11);
    k.lathe('#f3a3ad', [[0, 0], [0.95, 0], [1.28, 0.4], [1.36, 0.95], [1.12, 1.6], [0.72, 1.98], [0, 2]], [0, 0, 0]);
    k.lathe('#fff4e6', [[1.33, 0.62], [1.4, 0.72], [1.4, 1.12], [1.32, 1.22]], [0, 0, 0]);
    for (let i = 1; i < 12; i++) k.e(i % 2 ? '#e8566f' : '#ffc23d', [Math.sin((i / 12) * TAU) * 1.4, 0.92, Math.cos((i / 12) * TAU) * 1.4], [0.1, 0.1, 0.1]);
    k.lathe('#e98592', [[0.84, 1.88], [0.86, 2], [0.62, 2.2], [0.2, 2.36], [0, 2.38]], [0, 0, 0]);
    k.e('#ffc23d', [0, 2.52, 0], 0.17);
    rod(k, '#f3a3ad', [[1.15, 0.7, 0], [1.62, 0.95, 0], [1.8, 1.45, 0], [2.08, 1.72, 0]], [0.3, 0.22, 0.17, 0.15], 9);
    k.t('#f3a3ad', [-1.42, 1.05, 0], 0.46, 0.26, TAU, [0, 0, 0]);
    arch(k, '#f3a3ad', 1.0, 1.42, 1.0, 0.42);
    door(k, 0, 0.02, 1.36, '#4aa3a8', { w: 0.8, h: 1.25 });
    porthole(k, 0.78, 1.42, 0.95, 0.17, { ry: 0.68, frame: '#fff4e6' });
    stones(k, 0, 3, 1.75);
    H.smoke(2.1, 1.85, 0);
    H.block(0, 0, 1.35);
  }
  // Nim: a mushroom that likes rain; the cap keeps a small puddle
  function shroom(k, H) {
    body(k, '#fff2dc', [[-0.3, 1.9, 1.9], [0.3, 1.8, 1.8], [1.0, 1.5, 1.5], [1.75, 1.62, 1.62]], 1, 20);
    k.lathe('#7fa8d6', [[0, 1.6], [1.5, 1.62], [1.72, 1.78], [1.62, 2.12], [1.18, 2.62], [0.6, 2.92], [0, 2.98]], [0, 0, 0]);
    k.lathe('#e7eefb', [[0.7, 1.58], [1.5, 1.6], [0.7, 1.7]], [0, 0, 0]);
    for (const [a, y, r, s] of [[0.2, 2.2, 1.55, 0.24], [1.15, 2.45, 1.32, 0.2], [-0.8, 2.4, 1.36, 0.27], [2.3, 2.2, 1.55, 0.22], [-2, 2.25, 1.52, 0.25], [0.5, 2.78, 0.88, 0.2], [3.4, 2.7, 1.0, 0.22]]) k.e('#ffffff', [Math.sin(a) * r, y, Math.cos(a) * r], [s, s * 0.6, s]);
    door(k, -0.12, 0.02, 0.8, '#f2b84b', { w: 0.72, h: 1.22 });
    porthole(k, 0.62, 1.12, 0.55, 0.15, { ry: 0.8 });
    // little rain gauge, and two friends of the house
    k.lathe('#bfe6ef', [[0, 0], [0.1, 0], [0.1, 0.42], [0.13, 0.46]], [1.25, 0, 0.85]);
    for (const [x, z, h, c] of [[-1.3, 0.7, 0.42, '#7fa8d6'], [-1.55, 0.3, 0.3, '#a9c4ea']]) {
      low(k, '#fff2dc', [x, h / 2, z], 0.09, h, 0.8, 8);
      k.e(c, [x, h, z], [0.24, 0.15, 0.24]);
    }
    H.lights(arc(1.74, 1.72, 14));
    stones(k, -0.12, 3, 1.4);
    H.block(0, 0, 1.0);
  }
  // Curtis: a round salon whose roof is a head of hair, put up in a bun
  function salon(k, H) {
    const P = '#f59ab5',
      A = '#b4583a',
      B = '#cf7448';
    footing(k, 3.1, 3.1, 12);
    body(k, '#fff0ee', [[-0.4, 2.9, 2.9], [0.1, 2.86, 2.86], [2.35, 2.62, 2.62]], 1, 22);
    low(k, P, [0, 0.36, 0], 1.45, 0.34, 0.99, 22);
    low(k, '#fffaf2', [0, 0.56, 0], 1.45, 0.07, 1, 22);
    // hair: a dome, three fat coils laid round it, and the bun in its band
    k.lathe(A, [[0, 2.2], [1.62, 2.22], [1.7, 2.4], [1.5, 2.85], [1.0, 3.25], [0, 3.42]], [0, 0, 0]);
    for (const [y, r, q, t, c] of [[2.42, 1.5, 0.27, 0.05, B], [2.8, 1.26, 0.26, -0.07, A], [3.16, 0.92, 0.25, 0.06, B]]) k.t(c, [0, y, 0], r, q, TAU, [Math.PI / 2 + t, 0, 0]);
    k.t(P, [0.05, 3.44, 0], 0.46, 0.13, TAU, FLAT);
    k.e(A, [0.08, 3.9, 0], [0.68, 0.56, 0.66]);
    for (const [a, c] of [[0.5, B], [-0.5, B]]) k.t(c, [0.08, 3.9, 0], 0.5, 0.2, TAU, [a, 0.5, a]);
    // two hairpins through the bun, and a comb
    for (const s of [-1, 1]) {
      rod(k, '#ffd24d', [[0.08 - s * 1.05, 3.55, 0.25], [0.08 + s * 0.85, 4.45, 0.1]], 0.045, 6);
      k.e(s > 0 ? '#e8566f' : '#4aa3a8', [0.08 + s * 0.9, 4.48, 0.1], 0.12);
    }
    door(k, -0.35, 0.05, 1.36, '#4aa3a8', { w: 0.95, h: 1.72, frame: '#fffaf2' });
    pane(k, 0.78, 1.3, 1.14, { ry: 0.55, w: 0.62, h: 0.66, frame: P, sill: P });
    pane(k, -1.27, 1.32, 0.5, { ry: -1.2, w: 0.5, h: 0.6, frame: P });
    // scissors over the door
    rod(k, TIMBER, [[-0.35, 2.3, 1.2], [-0.35, 2.3, 1.98]], 0.04, 6);
    k.push(-0.35, 2.26, 2.04);
    low(k, '#fffaf2', [0, 0, 0], 0.36, 0.09, 1, 20, FLAT);
    k.t(P, [0, 0, 0.03], 0.35, 0.05);
    for (const s of [-1, 1]) {
      k.t('#e8566f', [s * 0.11, -0.14, 0.07], 0.065, 0.028);
      k.lo('#8fa3ad', [-s * 0.045, 0.07, 0.07], 0.045, 0.34, 0.03, 0.01, [0, 0, s * 0.38]);
    }
    k.pop();
    // the pole that every barber has, turning
    rod(k, '#fffaf2', [[1.62, 0, 1.25], [1.62, 0.5, 1.25]], 0.07, 8);
    low(k, '#4aa3a8', [1.62, 0.04, 1.25], 0.22, 0.09, 0.9, 14);
    low(k, '#ffd24d', [1.62, 0.52, 1.25], 0.17, 0.09, 1, 14);
    low(k, '#ffd24d', [1.62, 1.5, 1.25], 0.17, 0.09, 1, 14);
    k.e('#fffaf2', [1.62, 1.64, 1.25], 0.14);
    H.part(1.62, 1.01, 1.25, (v) => {
      low(v, '#fffaf2', [0, 0, 0], 0.13, 0.9, 1, 14);
      for (const [q, c] of [[0, '#e8566f'], [Math.PI, '#4aa3a8']]) rod(v, c, Array.from({ length: 15 }, (_, i) => [Math.cos(q + i * 0.6) * 0.125, -0.42 + i * 0.06, Math.sin(q + i * 0.6) * 0.125]), 0.036, 5);
    }, (g, t) => (g.rotation.y = t * 1.1));
    // towels drying by the side
    for (const s of [0, 1]) rod(k, TIMBER, [[-1.95, 0, 0.1 + s * 0.9], [-1.95, 1.2, 0.1 + s * 0.9]], 0.045, 6);
    rod(k, TIMBER, [[-1.95, 1.18, 0.1], [-1.95, 1.18, 1.0]], 0.03, 5);
    for (const [z, c] of [[0.32, P], [0.78, '#9fdcd6']]) k.lo(c, [-1.95, 0.92, z], 0.06, 0.54, 0.36, 0.03);
    pipe(k, -0.85, 2.9, -0.8, 1.0, '#e8a0b0');
    H.smoke(-0.85, 4.0, -0.8);
    H.lights(arc(1.95, 2.32, 16));
    H.lamp(-0.35, 1.9, 1.7);
    stones(k, -0.35, 3, 1.9);
    H.block(0, 0, 1.5);
    H.block(1.62, 1.25, 0.22);
    H.block(-1.95, 0.55, 0.12, 0.55);
  }
  const STAR = Array.from({ length: 10 }, (_, i) => [Math.sin(i * 0.6283) * (i % 2 ? 0.055 : 0.12), Math.cos(i * 0.6283) * (i % 2 ? 0.055 : 0.12)]);
  // Truffle: a present as big as a cottage. The lid does not quite fit, and the bow is the chimney’s neighbour
  function giftbox(k, H) {
    const C = '#fff1da',
      R = '#ee6f8a',
      R2 = '#d9566f',
      M = '#8fd0bd';
    footing(k, 3.1, 2.8, 13);
    // the box: papered in cream with little stars, a band of mint at the foot
    k.lo(C, [0, 1.16, 0], 2.72, 2.4, 2.42, 0.12);
    k.lo(M, [0, 0.24, 0], 2.8, 0.42, 2.5, 0.09);
    for (const [x, y] of [[-1.12, 0.78], [-0.62, 1.92], [1.13, 1.98], [0.66, 0.72]]) k.shape('#f6cf7a', STAR, 0.02, [x, y, 1.215], [0, 0, x], 'lit', 0);
    for (const s of [-1, 1]) for (const [y, z] of [[0.8, -0.75], [1.75, 0.8], [1.95, -0.65], [0.75, 0.75]]) k.shape('#f6cf7a', STAR, 0.02, [s * 1.365, y, z], [z * 0.6, Math.PI / 2, 0], 'lit', 0);
    // ribbon up all four sides
    k.lo(R, [0, 1.16, -0.02], 0.5, 2.42, 2.5, 0.03);
    k.lo(R, [0, 1.16, 0], 2.8, 2.42, 0.46, 0.03);
    // the lid, a little askew, with the ribbon over it
    k.push(0, 2.36, 0, 0.05, 1, 0, 0.035);
    k.lo(M, [0, 0.2, 0], 3.06, 0.56, 2.76, 0.12);
    k.lo('#7cc0ac', [0, -0.06, 0], 3.1, 0.1, 2.8, 0.04);
    k.lo(R, [0, 0.2, 0], 0.54, 0.6, 2.83, 0.05);
    k.lo(R, [0, 0.2, 0], 3.13, 0.6, 0.5, 0.05);
    // the bow: two loops of ribbon you could sleep in, and two tails over the edge
    for (const s of [-1, 1]) {
      k.push(s * 0.12, 0.56, 0, 0, 1, 0, s * 0.42);
      k.add(GEO.tor(0.3, TAU, 22), R, [s * 0.62, 0.16, 0], [0.62, 0.42, 0.95], [0, 0, 0], 'lit', 0.12);
      k.e(R2, [s * 0.62, 0.16, 0], [0.42, 0.24, 0.13]);
      k.pop();
      k.push(s * 0.34, 0.5, 0.3, s * 0.35, 1, 0.12);
      k.lo(R, [0, 0, 0.42], 0.34, 0.06, 0.95, 0.025);
      k.lo(R, [0, -0.2, 0.9], 0.34, 0.42, 0.06, 0.025);
      k.pop();
    }
    k.e('#ff8fa6', [0, 0.66, 0.02], [0.27, 0.25, 0.27]);
    k.pop();
    // the door in the ribbon, a striped awning on either side of it over the windows
    door(k, 0, 0.02, 1.27, '#4aa3a8', { w: 0.86, h: 1.62, frame: '#fffaf2' });
    for (const s of [-1, 1]) {
      pane(k, s * 0.88, 1.24, 1.2, { w: 0.5, h: 0.6, frame: '#fffaf2' });
      for (let i = 0; i < 4; i++) k.lo(i % 2 ? '#fffaf2' : R, [s * 0.88 - 0.27 + i * 0.18, 1.72, 1.4], 0.18, 0.05, 0.44, 0.02, [0.5, 0, 0]);
      for (let i = 0; i < 4; i++) k.e(i % 2 ? '#fffaf2' : R, [s * 0.88 - 0.27 + i * 0.18, 1.6, 1.59], [0.09, 0.06, 0.03]);
      // buckets of flowers under the windows
      low(k, '#a9c6d0', [s * 0.92, 0.18, 1.62], 0.2, 0.34, 1.12, 14);
      for (let i = 0; i < 9; i++) {
        const a = i * 2.4,
          r = 0.05 + (i % 3) * 0.055,
          c = (s < 0 ? ['#ff8f6b', '#ffd05a', '#f277a0'] : ['#ffffff', '#b59be8', '#ff9fbd'])[i % 3],
          y = 0.62 + ((i * 5) % 4) * 0.05;
        rod(k, '#7fae72', [[s * 0.92, 0.32, 1.62], [s * 0.92 + Math.sin(a) * r * 1.3, y, 1.62 + Math.cos(a) * r]], 0.014, 4);
        k.add(GEO.sph(6, 4), c, [s * 0.92 + Math.sin(a) * r * 1.3, y + 0.03, 1.62 + Math.cos(a) * r], [0.08, 0.065, 0.08]);
        k.add(GEO.sph(5, 3), i % 2 ? '#fff3c0' : '#ffcf4a', [s * 0.92 + Math.sin(a) * r * 1.3, y + 0.075, 1.63 + Math.cos(a) * r], 0.028);
      }
    }
    pane(k, 1.36, 1.3, -0.62, { ry: Math.PI / 2, w: 0.5, h: 0.6, frame: '#fffaf2' });
    pane(k, -1.36, 1.3, -0.62, { ry: -Math.PI / 2, w: 0.5, h: 0.6, frame: '#fffaf2' });
    // a gift tag for a sign, swinging from the lid
    H.part(-1.42, 2.1, 1.44, (v) => {
      v.shape('#fffaf2', [[-0.28, -0.52], [0.28, -0.52], [0.28, -0.1], [0.12, 0.06], [-0.12, 0.06], [-0.28, -0.1]], 0.05, [0, 0, 0], undefined, 'lit', 0.012);
      v.t('#d9a23a', [0, -0.02, 0.03], 0.035, 0.3);
      for (const s of [-1, 1]) v.e(R, [s * 0.066, -0.24, 0.045], [0.09, 0.09, 0.025]);
      v.add(GEO.cone(12), R, [0, -0.35, 0.045], [0.14, 0.18, 0.025], [Math.PI, 0, 0], 'lit', 0);
      rod(v, '#d9a23a', [[0, 0, 0], [0.02, 0.24, 0]], 0.014, 4);
    }, (g, t) => (g.rotation.z = Math.sin(t * 1.3) * 0.12));
    // parcels waiting to be fetched
    for (const [x, z, w, c, r, y, a] of [[1.62, 0.85, 0.46, '#8fb8e0', '#fff3dc', 0, 0.3], [1.66, 0.88, 0.3, '#ffd98a', R, 0.44, -0.2], [1.72, 0.3, 0.34, '#c9b4f0', '#ffcf4a', 0, 0.1]]) {
      k.push(x, y, z, a);
      k.lo(c, [0, w * 0.48, 0], w, w * 0.95, w, 0.03);
      k.lo(r, [0, w * 0.48, 0], w * 0.18, w * 0.97, w * 1.03, 0.01);
      k.lo(r, [0, w * 0.48, 0], w * 1.03, w * 0.97, w * 0.18, 0.01);
      for (const s of [-1, 1]) k.e(r, [s * w * 0.17, w * 1.03, 0], [w * 0.2, w * 0.1, w * 0.12], [0, 0, s * 0.4]);
      k.pop();
    }
    H.lamp(0, 1.86, 1.6);
    H.lights(line([-1.5, 2.16, 1.46], [1.5, 2.26, 1.46], 11, 0.06));
    stones(k, 0, 3, 1.95);
    H.block(0, 0, 1.4, 1.26);
    H.block(1.66, 0.6, 0.3, 0.45);
    H.block(-0.92, 1.62, 0.22);
    H.block(0.92, 1.62, 0.22);
  }
  // Rusty: a round little caravan that has stopped for good, and everything he could not throw away
  function wagon(k, H) {
    const T = '#5fa39a',
      C = '#fff3dc',
      sec = (z, g = 1) => Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * Math.PI; return [Math.cos(a) * 1.62 * g, 0.62 + Math.sin(a) ** 0.62 * 1.72 * g, z]; });
    footing(k, 3.4, 2.3, 9);
    k.lo('#7a5a48', [0, 0.52, 0], 3.3, 0.24, 2.1, 0.07);
    loft(k, C, [sec(1.06, 0.95), sec(1.02), sec(-1.02), sec(-1.06, 0.95)]);
    loft(k, T, [sec(1.17, 0.99), sec(1.17, 1.05), sec(-1.17, 1.05), sec(-1.17, 0.99)].map((L) => L.slice(3, 10)));
    k.lo(T, [0, 0.86, 1.07], 3.12, 0.46, 0.06, 0.04);
    k.lo('#ffd24d', [0, 1.12, 1.09], 3.14, 0.07, 0.06, 0.02);
    // wheels that have grown into the grass
    for (const s of [-1, 1]) {
      k.t('#4a4050', [s * 1.05, 0.36, 1.12], 0.32, 0.22, TAU);
      low(k, '#d9604c', [s * 1.05, 0.36, 1.12], 0.24, 0.1, 1, 16, FLAT);
      k.e('#ffd24d', [s * 1.05, 0.36, 1.2], 0.07);
    }
    door(k, -0.05, 0.42, 1.06, '#d9604c', { w: 0.8, h: 1.45, frame: TIMBER });
    for (const [y, z] of [[0.28, 1.62], [0.1, 1.95]]) k.lo('#c4946a', [-0.05, y, z], 1.0, 0.12, 0.36, 0.04);
    for (const s of [-1, 1]) k.lo('#8c5a44', [-0.05 + s * 0.42, 0.1, 1.68], 0.07, 0.24, 0.5, 0.02);
    porthole(k, 0.98, 1.55, 1.05, 0.25, { frame: TIMBER });
    pane(k, -0.98, 1.55, 1.05, { w: 0.44, h: 0.44, frame: TIMBER, sill: '#ffb23d' });
    // a striped awning on two poles
    for (let i = 0; i < 6; i++) k.lo(i % 2 ? C : '#ffb23d', [-1.05 + i * 0.4, 2.13, 1.46], 0.4, 0.06, 0.95, 0.02, [0.36, 0, 0]);
    for (const s of [-1, 1]) rod(k, TIMBER, [[-0.05 + s * 1.12, 0, 1.92], [-0.05 + s * 1.12, 1.98, 1.88]], 0.04, 6);
    // a stovepipe with a hat, and a dish that listens to the sky
    rod(k, '#6f8794', [[0.95, 2.05, -0.3], [0.95, 2.85, -0.3]], 0.1, 9);
    k.lathe('#4f6474', [[0.2, 0], [0.2, 0.04], [0, 0.2]], [0.95, 2.86, -0.3]);
    rod(k, '#8fa3ad', [[-0.9, 2.05, -0.2], [-0.9, 2.62, -0.2]], 0.045, 6);
    H.part(-0.9, 2.7, -0.2, (v) => {
      v.push(0, 0, 0, 0, 1, -0.9);
      v.lathe('#e3e9ee', [[0, -0.02], [0.2, 0.04], [0.36, 0.17], [0.37, 0.2], [0.18, 0.08], [0, 0.03]], [0, 0, 0]);
      rod(v, '#d9604c', [[0, 0.02, 0], [0, 0.28, 0]], 0.02, 5);
      v.e('#ffd24d', [0, 0.3, 0], 0.05);
      v.pop();
    }, (g, t) => (g.rotation.y = Math.sin(t * 0.35) * 1.4));
    // the heap: a bath tub full of finds, a bicycle wheel, a spade
    k.push(2.35, 0, 0.75, -0.35);
    k.lathe('#f4f8fa', [[0, 0.1], [0.42, 0.12], [0.58, 0.5], [0.66, 0.56], [0.62, 0.6], [0.5, 0.5], [0, 0.44]], [0, 0, 0], [1.1, 1, 0.75]);
    for (const [x, z] of [[-0.32, 0.22], [0.32, 0.22]]) k.e('#ffd24d', [x, 0.07, z], [0.09, 0.1, 0.09]);
    for (const [x, y, z, s, c] of [[-0.3, 0.6, 0, 0.17, '#ffcf4a'], [0.05, 0.62, 0.1, 0.19, '#a9bac4'], [0.32, 0.6, -0.04, 0.15, '#d9604c'], [0.0, 0.66, -0.14, 0.17, '#7fb7d8'], [-0.14, 0.76, 0.02, 0.12, '#c98a55']]) k.e(c, [x, y, z], s);
    k.t('#6f8794', [0.12, 0.88, -0.12], 0.24, 0.13, TAU, [0.2, 0.4, 0]);
    rod(k, '#c9d4d8', [[-0.42, 0.55, 0.05], [-0.62, 1.15, 0.1]], 0.03, 5);
    k.e('#c9d4d8', [-0.64, 1.2, 0.1], [0.08, 0.13, 0.03]);
    k.pop();
    k.t('#4a4050', [-2.0, 0.42, 0.6], 0.42, 0.1, TAU, [-0.22, 1.25, 0]);
    for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI; rod(k, '#cfd8de', [[-2.0 + Math.cos(a) * 0.12, 0.42 + Math.sin(a) * 0.4, 0.6 - Math.cos(a) * 0.37], [-2.0 - Math.cos(a) * 0.12, 0.42 - Math.sin(a) * 0.4, 0.6 + Math.cos(a) * 0.37]], 0.012, 4); }
    rod(k, TIMBER, [[-1.72, 0.3, 1.05], [-1.62, 1.35, 0.9]], 0.035, 6);
    k.lo('#8fa3ad', [-1.74, 0.16, 1.08], 0.26, 0.36, 0.05, 0.04, [-0.14, 0, -0.1]);
    stones(k, -0.05, 3, 2.35);
    H.smoke(0.95, 3.1, -0.3);
    H.lights(line([-1.2, 1.9, 1.94], [1.1, 1.9, 1.94], 8, 0.05));
    H.lamp(-0.05, 1.8, 1.75);
    H.block(-0.75, 0, 1.12);
    H.block(0.75, 0, 1.12);
    H.block(2.3, 0.75, 0.6);
    H.block(-1.9, 0.75, 0.35);
  }
  // Rory: a guitar as big as a cottage, stood on its end. The sound hole is a round window, the neck is the chimney
  function strumHouse(k, H) {
    const F = '#e0a05a',
      S = '#b56a3a',
      D = '#6b4234',
      C = '#fff4e0';
    footing(k, 3, 2.2, 10);
    // the ribs, then the face with a pale edge
    const bout = (c, z, d, g) => {
      low(k, c, [0, 1.28, z], 1.5 + g, d, 1, 32, FLAT);
      low(k, c, [0, 2.86, z], 1.12 + g, d, 1, 32, FLAT);
      k.lo(c, [0, 2.1, z], 1.86 + g * 2, 0.9, d, 0.02);
    };
    bout(S, 0, 1.6, 0);
    bout(C, 0.8, 0.1, 0.05);
    bout(F, 0.83, 0.12, -0.05);
    bout(C, -0.8, 0.1, 0.05);
    k.lo('#7a5a48', [0, 0.1, 0], 2.1, 0.3, 1.9, 0.08);
    // the sound hole
    low(k, D, [0, 2.32, 0.9], 0.6, 0.08, 1, 30, FLAT);
    low(k, C, [0, 2.32, 0.91], 0.54, 0.08, 1, 30, FLAT);
    low(k, '#d9604c', [0, 2.32, 0.92], 0.49, 0.08, 1, 30, FLAT);
    low(k, D, [0, 2.32, 0.93], 0.43, 0.08, 1, 30, FLAT);
    low(k, '#ffffff', [0, 2.32, 0.95], 0.37, 0.06, 1, 26, FLAT, 'win', 0);
    // the neck goes up through the roof line, with frets and pearl dots
    k.lo(D, [0, 4.1, 0.72], 0.5, 2.5, 0.34, 0.05);
    for (let i = 0; i < 6; i++) k.lo('#d9e0e4', [0, 3.2 + i * 0.36, 0.9], 0.5, 0.035, 0.03, 0.01);
    for (const y of [3.38, 4.1, 4.82]) k.e(C, [0, y, 0.9], [0.06, 0.06, 0.02]);
    // the head, with six pegs; three of them are bird perches
    k.lo(S, [0, 5.66, 0.66], 0.78, 0.92, 0.3, 0.1, [-0.1, 0, 0]);
    k.lo(C, [0, 5.24, 0.83], 0.6, 0.08, 0.1, 0.02);
    for (const s of [-1, 1])
      for (let i = 0; i < 3; i++) {
        rod(k, '#cfd8de', [[s * 0.36, 5.4 + i * 0.25, 0.64], [s * 0.56, 5.4 + i * 0.25, 0.64]], 0.03, 6);
        k.e('#fff4e0', [s * 0.62, 5.4 + i * 0.25, 0.64], [0.09, 0.08, 0.05]);
      }
    // strings from the head down to the bridge, which is the little roof over the door
    for (let i = 0; i < 4; i++) rod(k, '#f4ead2', [[-0.15 + i * 0.1, 5.2, 0.93], [-0.21 + i * 0.14, 1.74, 1.1]], 0.012, 4);
    k.lo(D, [0, 1.7, 1.05], 1.25, 0.16, 0.42, 0.05);
    for (let i = 0; i < 4; i++) k.e(C, [-0.21 + i * 0.14, 1.8, 1.12], 0.04);
    door(k, 0, 0.16, 0.9, '#4aa3a8', { w: 0.72, h: 1.2, frame: D });
    for (const s of [-1, 1]) porthole(k, s * 0.92, 1.25, 0.9, 0.2, { frame: D });
    // a strap for a hammock of flowers, a stool, and a songbook left open
    for (const s of [-1, 1]) {
      low(k, '#c98a55', [s * 1.35, 0.2, 1.15], 0.26, 0.4, 1.15, 14);
      for (let i = 0; i < 6; i++) k.e(['#ff9fbd', '#ffd98a', '#ffffff'][i % 3], [s * 1.35 + Math.cos(i * 1.05) * 0.18, 0.5 + (i % 2) * 0.09, 1.15 + Math.sin(i * 1.05) * 0.16], 0.09);
      k.e('#6fb85c', [s * 1.35, 0.42, 1.15], [0.27, 0.12, 0.25]);
    }
    k.push(2.05, 0, 1.75, -0.4);
    low(k, '#c98a55', [0, 0.36, 0], 0.27, 0.08, 1, 16);
    for (const a of [0.4, 2.5, 4.6]) rod(k, TIMBER, [[Math.cos(a) * 0.13, 0.34, Math.sin(a) * 0.13], [Math.cos(a) * 0.24, 0, Math.sin(a) * 0.24]], 0.035, 5);
    for (const s of [-1, 1]) k.lo('#fffaf0', [s * 0.11, 0.425, 0], 0.22, 0.025, 0.28, 0.008, [0, 0, s * 0.1]);
    k.pop();
    stones(k, 0, 3, 1.75);
    H.lamp(0, 2.32, 1.2);
    H.block(-0.75, 0, 0.98);
    H.block(0.75, 0, 0.98);
    H.block(1.35, 1.15, 0.3);
    H.block(-1.35, 1.15, 0.3);
    H.block(2.05, 1.75, 0.3);
  }
  // Iris: a camera as big as a cottage. The lens is a window, the flash lights the path, and the strap has become a fence
  function snapHouse(k, H) {
    const T = '#4f9a94',
      C = '#fff4e0',
      D = '#454354';
    footing(k, 3.5, 2.2, 10);
    k.lo(T, [0, 1.12, 0], 3.4, 1.75, 1.95, 0.24);
    k.lo(C, [0, 0.34, 0], 3.5, 0.36, 2.05, 0.14);
    k.lo(C, [0, 2.06, 0], 3.5, 0.4, 2.05, 0.16);
    // four stripes, like the old ones have
    ['#e8705f', '#ffb23d', '#ffe06a', '#7fc4b8'].forEach((c, i) => k.lo(c, [1.42 - i * 0.13, 1.2, 0.99], 0.12, 1.36, 0.03, 0.01));
    // the lens
    low(k, D, [0.32, 1.28, 1.02], 0.82, 0.3, 1, 28, FLAT);
    low(k, '#cfd8de', [0.32, 1.28, 1.16], 0.76, 0.14, 1, 28, FLAT);
    low(k, D, [0.32, 1.28, 1.24], 0.66, 0.12, 1, 28, FLAT);
    low(k, '#ffffff', [0.32, 1.28, 1.29], 0.53, 0.06, 1, 24, FLAT, 'win', 0);
    k.e('#ffffff', [0.14, 1.48, 1.33], [0.13, 0.08, 0.02], [0, 0, 0.6], 'glow', 0);
    door(k, -1.05, 0.14, 0.98, '#e8705f', { w: 0.68, h: 1.35, frame: C });
    // on top: the finder, the flash, a winder and a red button
    k.lo(C, [0.32, 2.42, 0], 1.15, 0.5, 1.3, 0.16);
    k.lo('#ffffff', [0.32, 2.46, 0.64], 0.62, 0.26, 0.07, 0.03, [0, 0, 0], 'win', 0);
    low(k, D, [-0.62, 2.36, 0], 0.3, 0.24, 1, 20);
    low(k, '#cfd8de', [-0.62, 2.5, 0], 0.24, 0.08, 1, 20);
    k.lo('#cfd8de', [-0.62, 2.56, 0], 0.4, 0.05, 0.08, 0.02);
    low(k, '#cfd8de', [-1.3, 2.32, 0.1], 0.24, 0.14, 1, 20);
    H.part(-1.3, 2.42, 0.1, (v) => low(v, '#e8566f', [0, 0, 0], 0.18, 0.14, 1, 20), (g, t) => (g.position.y = g.userData.y - (Math.sin(t * 0.7) > 0.96 ? 0.06 : 0)));
    k.lo('#6f8794', [1.3, 2.4, 0.1], 0.5, 0.36, 0.5, 0.06);
    k.lo('#fff3b0', [1.3, 2.42, 0.37], 0.4, 0.24, 0.05, 0.03, [0, 0, 0], 'glow', 0);
    // the strap runs down both sides and out along the grass
    for (const s of [-1, 1]) {
      low(k, '#cfd8de', [s * 1.76, 1.95, 0], 0.13, 0.1, 1, 14, [0, 0, Math.PI / 2]);
      rod(k, '#b06a4a', [[s * 1.8, 1.95, 0], [s * 2.02, 1.3, 0.2], [s * 1.98, 0.5, 0.7], [s * 2.05, 0.1, 1.4], [s * 1.7, 0.07, 2.1]], 0.07, 7);
    }
    // photos drying on a line
    rod(k, TIMBER, [[2.55, 0, 1.2], [2.55, 1.45, 1.2]], 0.05, 6);
    rod(k, '#fff8ec', [[1.75, 1.5, 0.9], [2.15, 1.3, 1.05], [2.55, 1.4, 1.2]], 0.015, 5);
    for (const [x, y, z, c] of [[1.98, 1.18, 0.98, '#8fd6f2'], [2.28, 1.13, 1.1, '#ffb9a0']]) {
      k.lo('#ffffff', [x, y, z], 0.24, 0.3, 0.02, 0.008, [0, -0.35, 0.06]);
      k.lo(c, [x + 0.004, y + 0.03, z + 0.012], 0.18, 0.18, 0.02, 0.006, [0, -0.35, 0.06]);
    }
    stones(k, -1.05, 3, 1.5);
    H.lamp(1.3, 2.4, 0.6);
    H.lights(line([-1.7, 2.24, 1.06], [1.7, 2.24, 1.06], 11, 0.05));
    H.block(-0.8, 0, 1.12);
    H.block(0.8, 0, 1.12);
    H.block(2.5, 1.2, 0.22);
  }
  // Penny: a piggy bank big enough to walk into, white china with blue flowers
  function piggy(k, H) {
    const C = '#fbf6ee',
      P = '#f3a9a0',
      B = '#5b86c4';
    footing(k, 3.0, 2.9, 11);
    k.lathe(C, [[0, 0], [1.2, 0], [1.58, 0.42], [1.74, 1.1], [1.64, 1.8], [1.26, 2.42], [0.7, 2.76], [0, 2.86]], [0, 0, 0]);
    // a slot with a coin as big as a cartwheel, forever going in
    k.lo('#7d6a72', [0, 2.8, -0.1], 1.25, 0.12, 0.3, 0.05);
    H.part(0, 3.12, -0.1, (v) => {
      low(v, '#ffc23d', [0, 0, 0], 0.62, 0.14, 1, 26, FLAT);
      low(v, '#ffe08a', [0, 0, 0], 0.48, 0.17, 1, 26, FLAT);
      v.lo('#e0a030', [0, 0, 0], 0.13, 0.5, 0.2, 0.03);
      v.lo('#e0a030', [0, 0, 0], 0.4, 0.12, 0.2, 0.03);
    }, (g, t) => (g.position.y = g.userData.y + Math.sin(t * 0.9) * 0.1));
    // ears, eyes and a snout with the lamp under it
    for (const s of [-1, 1]) {
      k.push(s * 1.0, 2.36, 0.55, s * 0.35, 1, 0.75, -s * 0.75);
      k.e(C, [0, 0.24, 0], [0.36, 0.46, 0.13]);
      k.e(P, [0, 0.22, 0.09], [0.24, 0.33, 0.08]);
      k.pop();
      k.e('#4a3440', [s * 0.72, 2.12, 1.22], [0.13, 0.19, 0.08], [-0.35, s * 0.5, 0]);
      k.e('#ffffff', [s * 0.72 + 0.04, 2.2, 1.28], [0.045, 0.055, 0.04]);
      k.e('#ffb3ae', [s * 1.13, 1.78, 1.13], [0.2, 0.13, 0.08], [-0.1, s * 0.75, 0]);
      for (const z of [0.95, -0.95]) low(k, C, [s * 1.15, 0.2, z], 0.4, 0.5, 0.85, 14), low(k, P, [s * 1.15, 0.04, z], 0.42, 0.14, 1, 14);
    }
    low(k, P, [0, 1.98, 1.52], 0.46, 0.42, 0.94, 20, [Math.PI / 2 - 0.12, 0, 0]);
    for (const s of [-1, 1]) k.e('#c9705e', [s * 0.16, 2.02, 1.73], [0.07, 0.12, 0.04]);
    rod(k, C, Array.from({ length: 12 }, (_, i) => [Math.sin(i * 0.8) * 0.16, 1.5 + Math.cos(i * 0.8) * 0.16, -1.66 - i * 0.045]), 0.07, 6);
    // painted flowers, a vine between them
    const at = (a, y) => {
      const r = y < 1.1 ? 1.58 + (y - 0.42) * 0.235 : 1.74 - (y - 1.1) * 0.14;
      return [Math.sin(a) * r, y, Math.cos(a) * r];
    };
    for (const [a, y, s] of [[0.72, 1.12, 1.15], [1.3, 1.4, 0.9], [2.1, 0.95, 1], [-0.72, 1.12, 1.15], [-1.3, 1.4, 0.9], [-2.1, 0.95, 1], [2.9, 1.3, 1]]) {
      k.push(...at(a, y), a);
      for (let i = 0; i < 5; i++) k.e(i % 2 ? B : '#7ba3da', [Math.sin(i * 1.257) * 0.15 * s, Math.cos(i * 1.257) * 0.15 * s, 0.01], [0.095 * s, 0.095 * s, 0.035]);
      k.e('#ffd24d', [0, 0, 0.03], [0.07 * s, 0.07 * s, 0.04]);
      k.pop();
    }
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) k.e('#8fb98a', at(s * (0.62 + i * 0.09), 0.78 + (i % 2) * 0.09), [0.07, 0.04, 0.05], [0, s, i]);
    // the door: a round vault door that somebody forgot to make scary
    arch(k, C, 1.18, 1.5, 1.3, 0.4);
    door(k, 0, 0.02, 1.62, '#3f5486', { w: 0.84, h: 1.26, frame: '#d9a23a' });
    // two pots with money trees
    for (const s of [-1, 1]) {
      k.lathe(B, [[0, 0], [0.18, 0], [0.24, 0.32], [0.2, 0.34], [0, 0.3]], [s * 1.02, 0, 2.05]);
      rod(k, TIMBER, [[s * 1.02, 0.3, 2.05], [s * 1.02, 0.72, 2.05]], 0.03, 5);
      k.e('#74b45e', [s * 1.02, 0.84, 2.05], [0.27, 0.25, 0.27]);
      for (let i = 0; i < 6; i++) low(k, '#ffd24d', [s * 1.02 + Math.sin(i * 1.1) * 0.21, 0.8 + (i % 3) * 0.09, 2.05 + Math.abs(Math.cos(i * 1.1)) * 0.22], 0.05, 0.025, 1, 9, FLAT);
    }
    stones(k, 0, 3, 2.2);
    H.lamp(0, 1.7, 1.9);
    H.block(0, 0, 1.75);
    H.block(-1.02, 2.05, 0.26);
    H.block(1.02, 2.05, 0.26);
  }
  // Marlo: a rowing boat, upside down, with a stage curtain for a door
  function hull(k, H) {
    const N = 13,
      sec = (z, w, h) => Array.from({ length: N }, (_, i) => { const a = (i / (N - 1)) * Math.PI; return [Math.cos(a) * w, 0.55 + Math.sin(a) ** 0.8 * h, z]; });
    k.lo('#e0b98a', [0, 0.3, 0], 2.5, 0.62, 2.3, 0.12);
    loft(k, '#3f8fa8', [sec(1.42, 1.36, 1.5), sec(1.3, 1.5, 1.66), sec(0.3, 1.5, 1.72), sec(-0.9, 1.3, 1.55), sec(-1.7, 0.75, 1.1), sec(-2.1, 0.12, 0.5)]);
    loft(k, '#fff4e6', [sec(1.46, 1.2, 1.36), sec(1.3, 1.2, 1.36)]);
    for (const s of [-1, 1]) rod(k, '#ffd24d', [[s * 1.42, 0.62, 1.5], [s * 1.56, 0.62, 0.3], [s * 1.36, 0.62, -0.9], [s * 0.78, 0.62, -1.7]], 0.075, 6);
    rod(k, '#8c5a44', [[0, 2.2, 1.5], [0, 2.34, 0.3], [0, 2.18, -0.9], [0, 1.72, -1.7]], 0.085, 6);
    // the curtain, pulled a little open
    arch(k, '#5a2f3f', 0.98, 1.5, 1.48, 0.05);
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) k.e(i % 2 ? '#e8566f' : '#d3455f', [s * (0.24 + i * 0.12), 0.72 - i * 0.02, 1.56], [0.09, 0.7, 0.07], [0, 0, s * 0.08]);
    k.e('#ffd24d', [0, 1.58, 1.58], [0.34, 0.12, 0.08]);
    porthole(k, 0.86, 1.16, 1.48, 0.15, { frame: '#ffd24d' });
    for (const [x, c] of [[-1.0, '#ffc23d'], [-0.86, '#ff9fbd'], [-1.14, '#9fdcd6']]) k.e(c, [x, 1.05 + (x + 1) * 0.5, 1.5], [0.1, 0.1, 0.05]);
    barrel(k, 1.7, 1.25, '#c98a55');
    pipe(k, 0.45, 2.1, -0.5, 0.7);
    H.smoke(0.45, 2.9, -0.5);
    H.lights(Array.from({ length: 11 }, (_, i) => { const a = 0.2 + i * 0.274; return [Math.cos(a) * 1.42, 0.57 + Math.sin(a) ** 0.8 * 1.56, 1.5]; }));
    H.block(0, -0.1, 1.45);
  }
  // Quill: a lantern you can live in
  function lampHouse(k, H) {
    footing(k, 1.9, 1.9, 9);
    body(k, '#4c5a78', [[-0.2, 1.9, 1.9], [0.35, 1.8, 1.8], [0.5, 1.6, 1.6]], 0.6, 20);
    body(k, '#f4e6cf', [[0.45, 1.5, 1.5], [1.6, 1.36, 1.36]], 0.6, 20);
    door(k, 0, 0.3, 0.7, '#4c5a78', { w: 0.68, h: 1.2, frame: '#a9805a' });
    low(k, '#4c5a78', [0, 1.68, 0], 0.88, 0.16, 1, 16);
    low(k, '#ffffff', [0, 2.12, 0], 0.62, 0.78, 1, 14, [0, 0, 0], 'win', 0);
    for (let i = 0; i < 6; i++) rod(k, '#4c5a78', [[Math.sin(i * 1.047) * 0.66, 1.7, Math.cos(i * 1.047) * 0.66], [Math.sin(i * 1.047) * 0.66, 2.55, Math.cos(i * 1.047) * 0.66]], 0.045, 5);
    hat(k, '#5f7199', 1.0, 0.9, 2.5, 3, 10, 0.05, 4);
    k.t('#f2bd45', [0.04, 3.52, 0], 0.17, 0.25);
    H.lamp(0, 2.1, 0.7);
    H.lights(arc(1.03, 2.5, 10));
    stones(k, 0, 3, 1.35);
    H.block(0, 0, 0.98);
  }
  // Hush: a paper cocoon hung from a bent branch, a quilt of snow on top
  function cocoon(k, H) {
    rod(k, '#8a7387', [[-1.5, -0.3, -0.5], [-1.45, 1.3, -0.5], [-1.05, 2.7, -0.35], [-0.2, 3.35, -0.1], [0.55, 3.2, 0]], [0.2, 0.17, 0.14, 0.1, 0.05], 8);
    rod(k, '#f4e9fb', [[0, 3.3, 0], [0, 2.7, 0]], 0.035, 5);
    k.lathe('#efe4fa', [[0, 0.18], [0.6, 0.24], [1.02, 0.7], [1.08, 1.2], [0.86, 1.9], [0.42, 2.5], [0, 2.78]], [0, 0, 0]);
    for (const [y, r] of [[0.55, 0.94], [1.0, 1.1], [1.5, 1.04], [1.98, 0.82]]) k.t('#d9c5ec', [0, y, 0], r, 0.06, TAU, [Math.PI / 2, 0, 0.05]);
    k.lathe('#ffffff', [[0.62, 2.22], [0.5, 2.46], [0.24, 2.76], [0, 2.86]], [0, 0, 0]);
    door(k, 0, 0.2, 0.92, '#b79ad6', { w: 0.7, h: 1.2, frame: '#fff8ff' });
    porthole(k, 0.7, 1.5, 0.72, 0.14, { ry: 0.75, frame: '#fff8ff' });
    for (const [x, y, z] of [[-1.2, 2.3, 0], [-0.85, 2.55, 0.1], [0.5, 2.85, 0.05]]) k.e('#ffd98a', [x, y, z], [0.09, 0.13, 0.09], [0, 0, 0], 'glow', 0);
    H.lamp(-1, 2.4, 0.2);
    stones(k, 0, 3, 1.4);
    H.block(0, 0, 1.05);
    H.block(-1.5, -0.5, 0.25);
  }
  // a plot nobody has built on yet: raked earth, string between pegs, and a sign
  function plot(k, w, d) {
    k.add(GEO.cyl(1, 22), '#c9a57c', [0, 0.02, 0], [w * 0.62, 0.06, d * 0.62], [0, 0, 0], 'lit', 0);
    const P = [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([a, b]) => [(a * w) / 2, (b * d) / 2]);
    P.forEach(([x, z], i) => {
      const [x2, z2] = P[(i + 1) % 4];
      rod(k, TIMBER, [[x, -0.3, z], [x + 0.03, 0.55, z]], 0.06, 5);
      k.e('#ff8a7a', [x + 0.03, 0.57, z], 0.08);
      rod(k, '#fff0d2', [[x, 0.42, z], [(x + x2) / 2, 0.3, (z + z2) / 2], [x2, 0.42, z2]], 0.018, 4);
    });
    rod(k, TIMBER, [[0, -0.3, d * 0.2], [0.02, 1.05, d * 0.2]], 0.065, 6);
    k.lo('#fff0d2', [0, 1.05, d * 0.2 + 0.07], 0.86, 0.58, 0.08, 0.05, [0, 0, 0.05]);
    k.shape('#e0604f', [[-0.27, 0], [0, 0.22], [0.27, 0]], 0.04, [0.01, 1.07, d * 0.2 + 0.12], [0, 0, 0.05]);
    k.lo('#4aa3a8', [0.01, 0.97, d * 0.2 + 0.13], 0.34, 0.2, 0.04, 0.02, [0, 0, 0.05]);
  }
  /* ---------- putting them in the world ---------- */
  let smokeM = null; // one for all the smoke: the drawing keeps every material of this kind for ever
  // Six puffs a chimney, and the little coloured lights that hang from the eaves in winter (L): all in one draw call
  function smokeCloud(P, scene, W, L = []) {
    const p = [],
      s = [];
    for (const c of P) for (let i = 0; i < 6; i++) (p.push(...c), s.push(i / 6 + c[0] * 0.13));
    L.forEach((c, i) => (p.push(...c), s.push(-1 - (i % 5)))); // below nothing: a light, and which colour
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    g.setAttribute('s', new THREE.Float32BufferAttribute(s, 1));
    const u = smokeM?.uniforms || { uFocus: U.uFocus, uBend: U.uBend, uTime: still ? { value: 3 } : U.uTime, uWind: U.uWind, uRim: U.uRim, uSnow: U.uSnow, uCut: U.uCut, px: { value: 700 }, k: { value: 1 }, n: { value: 0 } },
      m = new THREE.Points(
        g,
        (smokeM ||= new THREE.ShaderMaterial({
          uniforms: u,
          transparent: true,
          depthWrite: false,
          vertexShader: `attribute float s;uniform vec3 uFocus;uniform float uBend,uTime,uWind,uSnow,px,n;varying float a,w;varying vec4 c;
          void main(){ float q=fract(uTime*.13+s),z; vec3 p=position; c=vec4(0.);
            if(s<-.5){ float i=-s; z=(.17+n*.2)*uSnow; a=.8+.2*sin(uTime*1.6+i*2.4+p.x*3.);
              c=vec4(i<1.5?vec3(1.,.36,.33):i<2.5?vec3(1.,.8,.3):i<3.5?vec3(.35,.8,.75):i<4.5?vec3(1.,.55,.75):vec3(.5,.68,1.),1.); }
            else { p+=vec3(q*q*1.3*uWind+sin(q*6.+s*20.)*.14,q*2.3,cos(q*5.+s*9.)*.1); a=smoothstep(0.,.12,q)*(1.-q)*(.62+.2*uSnow); z=.34+q*.75; c.r=n*smoothstep(.4,0.,q); }
            vec2 d=p.xz-uFocus.xz; p.y-=dot(d,d)*uBend; vec4 m=viewMatrix*vec4(p,1.); gl_Position=projectionMatrix*m; w=-m.z; gl_PointSize=z*px/w; if(z<=0.)gl_Position.z=2.*gl_Position.w; }`,
          fragmentShader: `uniform vec3 uRim;uniform vec4 uCut;uniform float k,n;varying float a,w;varying vec4 c;
          void main(){ float d=length(gl_PointCoord-.5);
            if(c.a>.5){ vec2 q=gl_FragCoord.xy-uCut.xy; if(q.y<0.)q.y*=.42; if(uCut.z>1.&&w<uCut.w&&length(q)<uCut.z)discard; // gone where the house is seen through (kit.js, cut)
              float e=mix(.42,.2,n),o=smoothstep(e,e-.09,d),h=smoothstep(.5,.0,d); gl_FragColor=vec4(mix(c.rgb,vec3(1.,.97,.85),(.25+n*.35)*smoothstep(e,0.,d)),max(o,h*h*n*.6)*mix(1.,a,.6)*smoothstep(6.6,8.4,w)); }
            else gl_FragColor=vec4(mix(mix(vec3(1.),uRim,.4)*k,vec3(1.,.74,.45),c.r*.55),a*smoothstep(.5,.2,d)); }`,
        })),
      );
    m.frustumCulled = false;
    m.renderOrder = 3;
    m.onBeforeRender = (R, sc, cam) => {
      u.px.value = (R.domElement.height * cam.projectionMatrix.elements[5]) / 2;
      u.k.value = 1 - (W.night || 0) * 0.35;
      u.n.value = W.night || 0;
    };
    scene.add(m);
    return m;
  }
  const NOOK = ['gift', 'salon', 'bank', 'wagon', 'snap', 'strum', 'teapot', 'shroom', 'hull', 'lamp', 'cocoon'];
  function* build(W, scene, height, PLACES, square) {
    const moving = [],
      puffs = [],
      bulbs = [];
    // leave room round each mesh for the curve of the world, then let the camera skip what it cannot see
    const roomy = (g) => g.children.forEach((m) => (m.geometry.computeBoundingSphere(), (m.geometry.boundingSphere.radius += 3)));
    // where the low windows of a house are and which way they look, read from its glass: [x, y, z, nx, nz]
    W.panes = [];
    const lightFrom = (B, o) => {
      const L = [],
        P = [0, 0, 0].map(() => new THREE.Vector3());
      for (let i = 0; i < (B?.i.length || 0); i += 3) {
        P.forEach((p, j) => p.fromArray(B.p, B.i[i + j] * 3));
        const [p, q, r] = P,
          x = (p.x + q.x + r.x) / 3,
          y = (p.y + q.y + r.y) / 3,
          z = (p.z + q.z + r.z) / 3,
          n = q.sub(p).cross(r.sub(p)).multiplyScalar(0.5), // as long as the piece of glass is large
          s = n.length(),
          flat = Math.hypot(n.x, n.z);
        if (!s || flat < s * 0.85 || y - o.y > 2.6) continue;
        const a = L.find((e) => Math.hypot(e[0] / e[5] - x, e[2] / e[5] - z) < 1.1 && e[3] * n.x + e[4] * n.z > 0.7 * flat * Math.hypot(e[3], e[4])),
          v = [x * s, y * s, z * s, n.x, n.z, s];
        if (a) v.forEach((w, j) => (a[j] += w));
        else L.push(v);
      }
      // the thin edges of a pane are too small to count, and its back looks into the house
      o.panes = L.filter((e) => e[5] > 0.08 && (e[0] / e[5] - o.x) * e[3] + (e[2] / e[5] - o.z) * e[4] > 0).map(([x, y, z, nx, nz, s]) => [x / s, y / s, z / s, nx / Math.hypot(nx, nz), nz / Math.hypot(nx, nz)]);
    };
    const put = (fn, [x, z, ry = 0], id) => {
      const o = { x, z, y: height(x, z) - 0.03, ry, parts: [], blocks: [], lamps: [], panes: [], puffs: [puffs.length, 0], bulbs: [bulbs.length, 0], on: 1 }, // all that belongs to this house
        k = new Kit(),
        v = new THREE.Vector3(),
        s = Math.sin(ry),
        c = Math.cos(ry);
      k.push(x, height(x, z) - 0.03, z, ry);
      const M = k.m.clone(),
        at = (a, b, d) => v.set(a, b, d).applyMatrix4(M).toArray();
      fn(
        k,
        {
          ry,
          at,
          scene,
          moving,
          smoke: (a, b, d) => puffs.push(at(a, b, d)),
          lights: (L) => L.forEach((p) => bulbs.push(at(...p))),
          lamp: (a, b, d) => (o.lamps.push(at(a, b, d)), W.lamps.push(o.lamps.at(-1))),
          block: (a, b, w, d) => (o.blocks.push([x + a * c + b * s, z - a * s + b * c, w, ...(d ? [d, ry] : [])]), W.blocks.push(o.blocks.at(-1))),
          keep: (g) => o.parts.push(g),
          part(a, b, d, draw, turn, noShadow) {
            const q = new Kit();
            draw(q);
            const g = q.mesh('lit', !noShadow);
            g.position.set(...at(a, b, d));
            g.rotation.set(0, ry, 0, 'YXZ');
            g.userData.y = g.position.y;
            roomy(g);
            scene.add(g);
            o.parts.push(g);
            g.userData.at = g.position.clone();
            if (still) turn(g, 1);
            else moving.push((t) => turn(g, t));
          },
        },
        W,
      );
      if (k.door) layStones(k, o, W, height);
      o.door = k.doors?.[0];
      lightFrom(k.b.win, o);
      W.panes.push(...o.panes);
      const g = k.mesh('house');
      roomy(g);
      scene.add(g);
      o.g = g;
      g.userData.parts = o.parts;
      o.puffs[1] = puffs.length;
      o.bulbs[1] = bulbs.length;
      if (id) homes[id] = o;
      return g;
    };
    const homes = {};
    W.houses = {};
    W.steps = [];
    for (const [id, fn] of Object.entries({ work, tailor, post, bram, cot1, cot2, light, board, bait, home, poppy, tumble, basil, dome, teapot, shroom, hull, lamp: lampHouse, cocoon, salon, gift: giftbox, bank: piggy, wagon, snap: snapHouse, strum: strumHouse })) {
      W.houses[id] = put(fn, PLACES[id], id);
      yield;
    }
    W.SQUARE = square;
    W.houses.fountain = put(fountain, square);
    const smoke = smokeCloud(puffs, scene, W, bulbs);
    const hang = (o, up) => {
      const p = smoke.geometry.attributes.position;
      for (let i = o.bulbs[0]; i < o.bulbs[1]; i++) p.setY(puffs.length * 6 + i, bulbs[i][1] - (up ? 0 : 999));
      p.needsUpdate = true;
    };
    // which buildings stand: { work: 1, ... }; the cafe, your home and the landmarks always do
    const plots = {};
    W.setHomes = (on) => {
      let moved = 0;
      const p = smoke.geometry.attributes.position;
      for (const [id, o] of Object.entries(homes)) {
        const up = on[id] ? 1 : 0;
        if (o.on === up) continue;
        o.on = up;
        moved = 1;
        o.g.visible = !!up;
        for (const g of o.parts) (g.visible = !!up), (g.userData.out = !up);
        for (const [L, mine] of [[W.blocks, o.blocks], [W.lamps, o.lamps], [W.panes, o.panes]])
          for (const b of mine) up ? L.push(b) : L.splice(L.indexOf(b), 1);
        for (let i = o.puffs[0] * 6; i < o.puffs[1] * 6; i++) p.setY(i, puffs[(i / 6) | 0][1] - (up ? 0 : 999));
        hang(o, up);
        if (!up && !plots[id]) {
          const k = new Kit(),
            big = NOOK.includes(id) ? 2.2 : 3.4;
          k.push(o.x, o.y, o.z, o.ry);
          plot(k, big, big * 0.8);
          scene.add((plots[id] = k.mesh()));
          roomy(plots[id]);
        }
        if (plots[id]) plots[id].visible = !up;
      }
      if (moved) W.halos?.(), (W.lit = 0);
      return moved;
    };
    W.homes = homes;
    // up it springs: s is how much of it stands
    W.grow = (id, s, sq = 0) => {
      const o = homes[id],
        sy = Math.max(0.001, s * (1 + sq)),
        sx = Math.max(0.001, s * (1 - sq * 0.5));
      hang(o, s === 1 && !sq);
      o.g.scale.set(sx, sy, sx);
      o.g.position.set(o.x * (1 - sx), o.y * (1 - sy), o.z * (1 - sx));
      for (const g of o.parts) {
        const a = g.userData.at;
        g.visible = !g.userData.out && s > 0.5;
        g.position.set(o.x + (a.x - o.x) * sx, o.y + (a.y - o.y) * sy, o.z + (a.z - o.z) * sx);
      }
    };
    W.moveTown = (t) => {
      for (const f of moving) f(t);
    };
  }
  // shapes other buildings may use
  const parts = { loft, body, rod, tile, vary, hat, low, arch, leaf, door, pane, porthole, barrel, smokeCloud };
  return { build, parts };
})();
