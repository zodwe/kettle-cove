// The floors: boards, big tiles, herringbone, hexagons, terrazzo, painted boards, cobbles, mosaic, tatami, stars,
// and the six that go with a wallpaper: woven bricks, sweets, scales, parquet, a ship's deck, a star dial.
// Each kind is a plan of flat pieces, used for the room itself, for the samples in the shop and for the little pictures.
const Floors = (() => {
  // what a piece is made of, for the brushwork in paint.js
  const PAINT = 2,
    WOOD = 3,
    STONE = 4;
  // rim: how wide the soft edge of a piece is. An edge runs down into the joint, so no two faces share a height.
  const rect = (x, z, w, d) => [[x, z], [x + w, z], [x + w, z + d], [x, z + d]];
  const ring = (x, z, r, n, turn = 0) => Array.from({ length: n }, (_, i) => [x + Math.cos(turn + (i / n) * TAU) * r, z + Math.sin(turn + (i / n) * TAU) * r]);
  const star = (x, z, r, n, turn = 0, deep = 0.45) => Array.from({ length: n * 2 }, (_, i) => [x + Math.cos(turn + (i / n) * Math.PI) * r * (i % 2 ? deep : 1), z + Math.sin(turn + (i / n) * Math.PI) * r * (i % 2 ? deep : 1)]);

  // pieces n times as long as they are wide, each across the end of the next. put(corners, lying)
  function bones(R, w, n, turn, put) {
    const c = Math.cos(turn),
      s = Math.sin(turn),
      ox = (R[0] + R[2]) / 2,
      oz = (R[1] + R[3]) / 2,
      m = Math.ceil(Math.hypot(R[2] - R[0], R[3] - R[1]) / 2 / w) + n,
      spin = (P) => P.map(([x, z]) => [ox + x * c - z * s, oz + x * s + z * c]);
    for (let i = -m; i <= m; i++)
      for (let j = -Math.ceil(m / n) - 1; j <= Math.ceil(m / n) + 1; j++) {
        const a = i + 2 * n * j;
        if (Math.abs(a) <= m + n) put(spin(rect(a * w, i * w, n * w, w)), 1), put(spin(rect(i * w, (a - 2 * n + 1) * w, w, n * w)), 0);
      }
  }

  // put(colour, corners, { gap, rim, made, y, whole }); R: x0, z0, x1, z1
  const PLANS = {
    keep(f, R, put, r) {
      const rows = Math.ceil((R[3]-R[1])/.74), h = (R[3]-R[1])/rows;
      for (let j=0; j<rows; j++) {
        for (let x=R[0]; x<R[2]-.001;) {
          let w = j%2 && x===R[0] ? .55 : 1.04 + r()*.32;
          if (R[2]-x < w+.42) w=R[2]-x;
          const y=R[1]+j*h, a=.075;
          put(mixc(f.a,f.b,r()), [[x+a,y],[x+w-a,y],[x+w,y+a],[x+w,y+h-a],[x+w-a,y+h],[x+a,y+h],[x,y+h-a],[x,y+a]], {gap:.009,rim:.016,made:STONE});
          x+=w;
        }
      }
    },
    // long boards, each row broken in another place
    plank(f, R, put, r) {
      const m = Math.round((R[3] - R[1]) / 0.44),
        d = (R[3] - R[1]) / m;
      for (let j = 0; j < m; j++)
        for (let x = R[0]; x < R[2] - 0.01; ) {
          const L = Math.min(R[2] - x, 1.7 + r() * 1.9);
          put(mixc(f.a, f.b, r()), rect(x, R[1] + j * d, L, d), { gap: 0.007, rim: 0.012, made: WOOD });
          x += L;
        }
    },
    // big tiles in two colours by turns
    check(f, R, put, r) {
      const nx = Math.ceil((R[2] - R[0]) / 0.98),
        nz = Math.ceil((R[3] - R[1]) / 0.98),
        w = (R[2] - R[0]) / nx,
        d = (R[3] - R[1]) / nz;
      for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) put(Houses.parts.vary((i + j) % 2 ? f.a : f.b, r(), 0.16), rect(R[0] + i * w, R[1] + j * d, w, d), { gap: 0.006, rim: 0.014, made: PAINT });
    },
    // broad boards towards you, painted by turns
    painted(f, R, put, r) {
      const n = Math.max(3, Math.round((R[2] - R[0]) / 0.6)) | 1,
        w = (R[2] - R[0]) / n;
      for (let i = 0; i < n; i++)
        for (let z = R[1] - r() * 1.6; z < R[3]; ) {
          const L = 2.2 + r() * 1.7;
          put(mixc(i % 2 ? f.b : f.a, i % 2 ? f.a : f.b, r() * 0.16), rect(R[0] + i * w, z, w, L), { gap: 0.012, made: WOOD });
          z += L;
        }
    },
    // round-cornered stones in crooked rows
    cobble(f, R, put, r) {
      const w = 0.56,
        d = 0.42,
        nx = Math.ceil((R[2] - R[0]) / w) + 2,
        nz = Math.ceil((R[3] - R[1]) / d) + 1,
        P = [];
      for (let j = 0; j <= nz; j++) P.push(Array.from({ length: nx * 2 + 2 }, (_, i) => [R[0] + (i / 2 - 1) * w + (r() - 0.5) * 0.09, R[1] + j * d - 0.1 + (r() - 0.5) * 0.08]));
      const cut = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
      for (let j = 0; j < nz; j++)
        for (let i = 0; i < nx; i++) {
          const q = i * 2 + (j % 2),
            C = [P[j][q], P[j][q + 2] || P[j][q + 1], P[j + 1][q + 2] || P[j + 1][q + 1], P[j + 1][q]],
            O = [];
          C.forEach((c, k) => O.push(cut(c, C[(k + 3) % 4], 0.24), cut(c, C[(k + 1) % 4], 0.24)));
          put(mixc(f.a, f.b, r()), O, { gap: 0.016, rim: 0.05, made: STONE });
        }
    },
    // straw mats with a cloth hem along both long sides
    tatami(f, R, put, r) {
      const w = 0.98,
        hem = 0.055,
        at = (P, u, v) => [lerp(lerp(P[0][0], P[1][0], u), lerp(P[3][0], P[2][0], u), v), lerp(lerp(P[0][1], P[1][1], u), lerp(P[3][1], P[2][1], u), v)];
      bones(R, w, 2, 0, (P, lying) => {
        const Q = lying ? P : [P[1], P[2], P[3], P[0]], // u runs along the mat
          part = (a, b) => [at(Q, 0, a), at(Q, 1, a), at(Q, 1, b), at(Q, 0, b)],
          tone = r() * 0.5 + (lying ? 0 : 0.5),
          n = 11;
        for (let i = 0; i < n; i++) put(mixc(f.a, f.b, tone * 0.8 + (i % 2) * 0.2), part(lerp(hem, 1 - hem, i / n), lerp(hem, 1 - hem, (i + 1) / n)), { gap: 0.002, made: PAINT, base: f.b });
        for (const s of [0, 1 - hem]) put(f.c, part(s, s + hem), { gap: 0.004, made: PAINT });
      });
    },
    herring(f, R, put, r) {
      bones(R, 0.23, 4, Math.PI / 4, (P, lying) => put(mixc(f.a, f.b, r() * 0.5 + (lying ? 0 : 0.5)), P, { gap: 0.0075, made: WOOD }));
    },
    // three tones by turns, so that no two alike touch
    hex(f, R, put, r) {
      const s = 0.31,
        dx = s * Math.sqrt(3),
        C = [f.a, mixc(f.a, f.b, 0.45), f.b];
      for (let j = -1; j * s * 1.5 < R[3] - R[1] + s; j++)
        for (let i = -1; i * dx < R[2] - R[0] + dx; i++) put(mixc(C[(((i - ((j - (j & 1)) / 2) - j) % 3) + 3) % 3], '#ffffff', r() * 0.12), ring(R[0] + (i + (j & 1) / 2) * dx, R[1] + j * s * 1.5, s, 6, Math.PI / 6), { gap: 0.008, rim: 0.014, made: PAINT });
    },
    // pale slabs full of chips, with a thin line of brass between them
    terrazzo(f, R, put, r) {
      const nx = Math.max(2, Math.round((R[2] - R[0]) / 1.35)),
        nz = Math.max(2, Math.round((R[3] - R[1]) / 1.35)),
        w = (R[2] - R[0]) / nx,
        d = (R[3] - R[1]) / nz;
      for (let i = 0; i < nx; i++)
        for (let j = 0; j < nz; j++) {
          const x = R[0] + i * w,
            z = R[1] + j * d;
          put(mixc(f.a, f.b, r()), rect(x, z, w, d), { gap: 0.011, made: PAINT });
          for (let q = 0; q < 4; q++)
            for (let e = 0; e < 4; e++) {
              const s = 0.045 + r() * 0.055,
                n = 4 + ((r() * 2) | 0);
              put(f.chips[(r() * f.chips.length) | 0], ring(x + ((q + 0.2 + r() * 0.6) / 4) * w, z + ((e + 0.2 + r() * 0.6) / 4) * d, s, n, r() * TAU).map(([a, b]) => [a + (r() - 0.5) * s * 0.6, b + (r() - 0.5) * s * 0.6]), { y: 0.003, made: PAINT });
            }
        }
    },
    // little stones: slow waves of pale blue, and a border with a wave in it
    mosaic(f, R, put, r) {
      const s = 0.175,
        nx = Math.round((R[2] - R[0]) / s),
        nz = Math.round((R[3] - R[1]) / s),
        w = (R[2] - R[0]) / nx,
        d = (R[3] - R[1]) / nz;
      for (let i = 0; i < nx; i++)
        for (let j = 0; j < nz; j++) {
          const e = Math.min(i, j, nx - 1 - i, nz - 1 - j), // how many stones from the wall
            side = e === j || e === nz - 1 - j, // along the back or the front
            along = side ? i : j,
            half = (side ? nx : nz) >> 1, // the waves start in the middle, so both corners match
            c = e === 0 || e === 5 ? f.c : e < 5 ? e > [1, 1, 2, 3, 3, 2][Math.abs(along - half) % 6] ? f.d : mixc(f.c, f.b, 0.4) : mixc(f.a, f.b, 0.5 + 0.5 * Math.sin(j * 0.75 + Math.sin(i * 0.42) * 1.5));
          put(mixc(c, '#ffffff', r() * 0.09), rect(R[0] + i * w, R[1] + j * d, w, d), { gap: 0.008, made: STONE });
        }
    },
    // eight-sided tiles in the blues of a night, small pale ones between them, and here and there a star
    stars(f, R, put, r) {
      const nx = Math.max(2, Math.round((R[2] - R[0]) / 0.8)),
        nz = Math.max(2, Math.round((R[3] - R[1]) / 0.8)),
        w = (R[2] - R[0]) / nx,
        d = (R[3] - R[1]) / nz,
        q = 0.27;
      for (let i = 0; i <= nx; i++)
        for (let j = 0; j <= nz; j++) {
          const x = R[0] + i * w,
            z = R[1] + j * d;
          put(mixc(f.c, f.a, r() * 0.2), [[x - w * q, z], [x, z - d * q], [x + w * q, z], [x, z + d * q]], { gap: 0.01, rim: 0.012, made: PAINT });
          if (i === nx || j === nz) continue;
          put(mixc(f.a, f.b, r()), [[q, 0], [1 - q, 0], [1, q], [1, 1 - q], [1 - q, 1], [q, 1], [0, 1 - q], [0, q]].map(([a, b]) => [x + a * w, z + b * d]), { gap: 0.01, rim: 0.012, made: PAINT });
          const k = (i * 2 + j * 3) % 5;
          if (k === 0) put(f.d, star(x + w / 2, z + d / 2, 0.2, 5, -Math.PI / 2, 0.48), { y: 0.003, made: PAINT });
          else if (k === 2) for (let m = 0; m < 3; m++) put(f.d, star(x + w * (0.3 + r() * 0.4), z + d * (0.3 + r() * 0.4), 0.035 + r() * 0.03, 4, -Math.PI / 2, 0.4), { y: 0.003, made: PAINT });
        }
    },
    // bricks in twos, each pair across the next, with moss between them
    weave(f, R, put, r) {
      const nx = Math.round((R[2] - R[0]) / 0.52),
        nz = Math.round((R[3] - R[1]) / 0.52),
        w = (R[2] - R[0]) / nx,
        d = (R[3] - R[1]) / nz;
      for (let i = 0; i < nx; i++)
        for (let j = 0; j < nz; j++)
          for (let q = 0; q < 2; q++) {
            const x = R[0] + i * w,
              z = R[1] + j * d;
            put(mixc(f.a, f.b, r()), (i + j) % 2 ? rect(x + (q * w) / 2, z, w / 2, d) : rect(x, z + (q * d) / 2, w, d / 2), { gap: 0.009, rim: 0.016, made: STONE });
          }
    },
    // round-cornered tiles like sugar, a small sweet where four of them meet, and now and then a peppermint
    candy(f, R, put, r) {
      const nx = Math.max(2, Math.round((R[2] - R[0]) / 0.82)),
        nz = Math.max(2, Math.round((R[3] - R[1]) / 0.82)),
        w = (R[2] - R[0]) / nx,
        d = (R[3] - R[1]) / nz,
        q = 0.15;
      for (let i = 0; i <= nx; i++)
        for (let j = 0; j <= nz; j++) {
          const x = R[0] + i * w,
            z = R[1] + j * d;
          put(mixc(f.d, f.a, (i + j) % 2 ? 0.15 : 0.6), ring(x, z, 0.075, 10), { gap: 0.004, rim: 0.012, made: PAINT });
          if (i === nx || j === nz) continue;
          const c = (i + j) % 2 ? f.a : (i + 3 * j) % 4 ? f.b : f.c,
            P = [[1 - q, 1 - q, 0], [q, 1 - q, 1], [q, q, 2], [1 - q, q, 3]].flatMap(([a, b, t]) => [0, 0.5, 1].map((e) => [x + (a + Math.cos(((t + e) * Math.PI) / 2) * q) * w, z + (b + Math.sin(((t + e) * Math.PI) / 2) * q) * d]));
          put(mixc(c, '#ffffff', r() * 0.16), P, { gap: 0.008, rim: 0.018, made: PAINT });
          if ((i * 2 + j * 5) % 11 !== 3) continue;
          const mx = x + w / 2,
            mz = z + d / 2,
            on = (t, s) => [mx + Math.cos(t) * s, mz + Math.sin(t) * s];
          put(f.a, ring(mx, mz, 0.23, 18), { y: 0.003, made: PAINT });
          for (let m = 0; m < 6; m++) {
            const t = (m * TAU) / 6; // a slice that leans as it goes out
            put(f.d, [on(t, 0.02), on(t + 0.2, 0.12), on(t + 0.45, 0.21), on(t + 0.72, 0.21), on(t + 0.97, 0.21), on(t + 0.72, 0.12)], { y: 0.006, made: PAINT });
          }
        }
    },
    // scales in rows, paler and deeper in slow waves, here and there one like the inside of a shell
    scale(f, R, put, r) {
      const n = Math.max(3, Math.round((R[2] - R[0]) / 0.72)),
        s = (R[2] - R[0]) / n / 2,
        bow = (x, z, from, to, m) => Array.from({ length: m }, (_, i) => [x + Math.cos(lerp(from, to, i / m)) * s, z + Math.sin(lerp(from, to, i / m)) * s]);
      for (let j = 0; R[1] + (j - 1) * s < R[3]; j++)
        for (let i = 0; i <= n; i++) {
          const x = R[0] + (i * 2 + (j % 2)) * s,
            z = R[1] + j * s,
            c = (i * 3 + j * 5) % 23 === 4 ? f.c : mixc(f.a, f.b, clamp(0.5 + 0.38 * Math.sin(j * 0.55 + Math.sin(i * 0.8) * 1.3) + (r() - 0.5) * 0.3, 0, 1));
          // round towards us, hollow where the two behind it end
          put(c, [...bow(x, z, 0, Math.PI, 6), ...bow(x - s, z - s, Math.PI / 2, 0, 3), ...bow(x + s, z - s, Math.PI, Math.PI / 2, 3)], { gap: 0.008, rim: 0.014, made: PAINT });
        }
    },
    // framed squares of slanting birch, some with a snow star let in
    parquet(f, R, put, r) {
      const nx = Math.max(2, Math.round((R[2] - R[0]) / 1.24)),
        nz = Math.max(2, Math.round((R[3] - R[1]) / 1.24)),
        w = (R[2] - R[0]) / nx,
        d = (R[3] - R[1]) / nz,
        e = 0.11,
        how = { gap: 0.0055, made: WOOD };
      for (let i = 0; i < nx; i++)
        for (let j = 0; j < nz; j++) {
          const x = R[0] + i * w,
            z = R[1] + j * d,
            A = rect(x, z, w, d),
            B = rect(x + e, z + e, w - 2 * e, d - 2 * e);
          for (let q = 0; q < 4; q++) put(mixc(f.c, f.b, r() * 0.45), [A[q], A[(q + 1) % 4], B[(q + 1) % 4], B[q]], how);
          const n = 9,
            up = (i + j) % 2;
          for (let q = 0; q < n; q++) {
            const a = (q / n) * 2,
              b = ((q + 1) / n) * 2,
              // the slice of a square of one between x + z = a and x + z = b
              P = a < 1 && b > 1 ? [[a, 0], [1, 0], [1, b - 1], [b - 1, 1], [0, 1], [0, a]] : b <= 1 ? [[a, 0], [b, 0], [0, b], [0, a]] : [[1, a - 1], [1, b - 1], [b - 1, 1], [a - 1, 1]],
              Q = P.map(([u, v]) => [B[0][0] + (up ? u : 1 - u) * (w - 2 * e), B[0][1] + v * (d - 2 * e)]);
            put(mixc(f.a, f.b, r()), up ? Q : Q.reverse(), how);
          }
          if ((i + j * 3) % 5 !== 1) continue;
          const mx = x + w / 2,
            mz = z + d / 2;
          put(f.c, ring(mx, mz, 0.25, 6), { y: 0.003, made: PAINT });
          put(f.a, ring(mx, mz, 0.225, 6), { y: 0.006, made: PAINT });
          put(f.d, star(mx, mz, 0.2, 6, 0, 0.42), { y: 0.009, made: PAINT });
        }
    },
    // narrow boards with tar between them, a broad one all round, and a compass rose before the door
    deck(f, R, put, r) {
      const e = 0.3,
        n = Math.round((R[2] - R[0] - 2 * e) / 0.215),
        w = (R[2] - R[0] - 2 * e) / n,
        A = rect(R[0], R[1], R[2] - R[0], R[3] - R[1]),
        B = rect(R[0] + e, R[1] + e, R[2] - R[0] - 2 * e, R[3] - R[1] - 2 * e),
        how = { gap: 0.0105, made: WOOD };
      for (let q = 0; q < 4; q++) put(mixc(f.b, '#8a5a45', 0.28), [A[q], A[(q + 1) % 4], B[(q + 1) % 4], B[q]], how);
      for (let i = 0; i < n; i++)
        for (let z = R[1] + e, L; z < R[3] - e - 0.01; z += L) {
          L = Math.min(R[3] - e - z, (z === R[1] + e ? 0.8 : 2.4) + r() * 1.6);
          put(mixc(f.a, f.b, r()), rect(R[0] + e + i * w, z, w, L), how);
        }
      const x = (R[0] + R[2]) / 2,
        s = Math.min(1.05, Math.min(R[2] - R[0], R[3] - R[1]) * 0.22),
        z = Math.max((R[1] + R[3]) / 2, R[3] - e - s - 0.35), // tables and rugs lie further in
        on = (t, k) => [x + Math.sin(t) * s * k, z - Math.cos(t) * s * k];
      put(f.c, ring(x, z, s, 40), { y: 0.003, made: PAINT });
      put(f.a, ring(x, z, s * 0.93, 40), { y: 0.006, made: WOOD });
      for (let m = 0; m < 16; m++) if (m % 4) put(f.c, ring(...on((m * TAU) / 16, 0.8), s * (m % 2 ? 0.02 : 0.034), 8), { y: 0.009, made: PAINT });
      // eight points, the four small ones below, each half light and half dark
      for (const [odd, k, y] of [[1, 0.58, 0.009], [0, 0.88, 0.012]])
        for (let m = 0; m < 4; m++) {
          const t = ((m + odd / 2) * TAU) / 4;
          put(odd ? mixc(f.c, f.a, 0.35) : m ? f.c : f.e, [on(0, 0), on(t, k), on(t + TAU / 8, k * 0.24)], { y, made: PAINT });
          put(f.d, [on(0, 0), on(t - TAU / 8, k * 0.24), on(t, k)], { y, made: PAINT });
        }
      put(f.d, ring(x, z, s * 0.09, 14), { y: 0.015, made: PAINT });
    },
    // slabs in rings round a brass sun, and a small planet or two on every ring
    dial(f, R, put, r) {
      const x = (R[0] + R[2]) / 2,
        z = (R[1] + R[3]) / 2,
        s = 0.66,
        on = (t, k) => [x + Math.cos(t) * k, z + Math.sin(t) * k];
      put(f.b, ring(x, z, s * 0.75, 24), { gap: 0.008, made: STONE });
      put(f.c, star(x, z, s * 0.6, 12, 0, 0.62), { y: 0.003, made: PAINT });
      put(f.d, ring(x, z, s * 0.27, 18), { y: 0.006, made: PAINT });
      for (let j = 0, a = s * 0.75; a < Math.hypot(R[2] - R[0], R[3] - R[1]) / 2; j++, a += s) {
        const n = [8, 12, 16, 24, 24, 32][Math.min(j, 5)],
          b = a + s;
        for (let i = 0; i < n; i++) {
          const t = ((i + (j % 2) / 2) * TAU) / n,
            u = t + TAU / n,
            m = (t + u) / 2;
          put(mixc(f.a, f.b, (j % 2) * 0.55 + r() * 0.45), [on(t, b), on(t + TAU / n / 4, b), on(m, b), on(u - TAU / n / 4, b), on(u, b), on(u, a), on(m, a), on(t, a)], { gap: 0.007, made: STONE });
          if ((i * 3 + j * 4) % n !== 1) continue;
          const [px, pz] = on(m, (a + b) / 2);
          put(f.c, ring(px, pz, 0.13, 18), { y: 0.003, made: PAINT });
          put([f.d, '#e7a98c', '#a9cdc9'][j % 3], ring(px, pz, 0.1, 16), { y: 0.006, made: PAINT });
        }
      }
    },
  };

  // cut a piece off at the walls
  function clip(P, R) {
    for (let e = 0; e < 4 && P.length; e++) {
      const a = e % 2,
        v = R[e],
        s = e < 2 ? 1 : -1,
        O = [];
      if (P.every((p) => (p[a] - v) * s >= 0)) continue;
      P.forEach((p, i) => {
        const q = P[(i + 1) % P.length],
          A = (p[a] - v) * s,
          B = (q[a] - v) * s;
        if (A >= 0) O.push(p);
        if (A >= 0 !== B >= 0) O.push([lerp(p[0], q[0], A / (A - B)), lerp(p[1], q[1], A / (A - B))]);
      });
      P = O;
    }
    return P;
  }
  // every side moved in by t; the pieces go round one way, so inside is always on the same hand
  function inset(P, t) {
    const n = P.length;
    return P.map((p, i) => {
      const a = P[(i + n - 1) % n],
        b = P[(i + 1) % n];
      let ux = p[0] - a[0],
        uz = p[1] - a[1],
        vx = b[0] - p[0],
        vz = b[1] - p[1];
      const U1 = Math.hypot(ux, uz) || 1,
        V1 = Math.hypot(vx, vz) || 1;
      (ux /= U1), (uz /= U1), (vx /= V1), (vz /= V1);
      const k = t / Math.max(0.35, 1 + ux * vx + uz * vz);
      return [p[0] - (uz + vz) * k, p[1] + (ux + vx) * k];
    });
  }
  const area = (P) => P.reduce((s, p, i) => s + p[0] * P[(i + 1) % P.length][1] - P[(i + 1) % P.length][0] * p[1], 0) / 2;
  // all pieces of a floor inside R: each(colour, corners, how)
  function plan(f, R, each) {
    PLANS[f.kind](
      f,
      R,
      (c, P, o) => {
        P = clip(P, R);
        if (P.length > 2 && area(P) > 0.0006) each(c.isColor ? c : col(c), o.gap ? inset(P, o.gap) : P, o);
      },
      rng(7),
    );
  }

  // lays the floor into a kit, its top at y = 0. One flat bed below shows in the joints.
  const DEEP = 0.022,
    JOINT = (f) => f.joint || (f.kind === 'check' ? '#' + mixc(f.b, '#a59c94', 0.4).getHexString() : '#8a5a45'); // light between tiles, brown between boards
  function lay(k, f, R) {
    const B = (k.b.lit ||= { p: [], n: [], c: [], t: [], i: [] }),
      v = new THREE.Vector3(),
      N = new THREE.Matrix3().getNormalMatrix(k.m),
      dot = (x, y, z, nx, ny, nz, c, t, u, w, made) => {
        v.set(x, y, z).applyMatrix4(k.m);
        B.p.push(v.x, v.y, v.z);
        v.set(nx, ny, nz).applyMatrix3(N).normalize();
        B.n.push(v.x, v.y, v.z);
        B.c.push(c.r * t, c.g * t, c.b * t);
        B.t.push(u * 256, w * 256, 0, made);
      },
      fan = (P, y, c, made, seed) => {
        // the grain of a piece runs along its longest side
        let L = 0,
          ux = 1,
          uz = 0;
        P.forEach((p, i) => {
          const q = P[(i + 1) % P.length],
            l = Math.hypot(q[0] - p[0], q[1] - p[1]);
          if (l > L) (L = l), (ux = (q[0] - p[0]) / l), (uz = (q[1] - p[1]) / l);
        });
        const at = B.p.length / 3,
          [ox, oz] = P[0],
          tone = made === WOOD ? 0.95 + (seed % 1) * 0.1 : 1,
          m = P.length,
          mx = P.reduce((s, p) => s + p[0], 0) / m,
          mz = P.reduce((s, p) => s + p[1], 0) / m,
          put = (x, z) => dot(x, y, z, 0, 1, 0, c, tone, (x - ox) * ux + (z - oz) * uz + seed * 10, (z - oz) * ux - (x - ox) * uz + seed * 17, made);
        P.forEach((p) => put(...p));
        if (m > 8) {
          put(mx, mz); // a star is only whole from its middle
          for (let i = 0; i < m; i++) B.i.push(at + m, at + ((i + 1) % m), at + i);
        } else for (let i = 1; i < m - 1; i++) B.i.push(at, at + i + 1, at + i);
      };
    fan(rect(R[0], R[1], R[2] - R[0], R[3] - R[1]), -DEEP, col(JOINT(f)), PAINT, 0.3);
    let s = 0;
    plan(f, R, (c, P, o) => {
      s = (s * 7.13 + 0.37) % 1;
      const up = o.rim ? inset(P, o.rim) : P;
      fan(up, o.y || 0, c, o.made, s);
      if (!o.rim) return;
      // An edge falls half as far as it is wide. A steeper one would stand just along our line of sight, and such faces shine through a rug in tiny specks.
      const at = B.p.length / 3,
        m = P.length,
        drop = Math.min(DEEP * 0.8, o.rim * 0.5);
      for (let i = 0; i < m; i++) {
        const [x, z] = up[i],
          [X, Z] = P[i],
          l = Math.hypot(X - x, Z - z) || 1;
        dot(x, 0, z, 0, 1, 0, c, 1, x, z, o.made);
        dot(X, -drop, Z, (X - x) / l, 0.75, (Z - z) / l, c, 0.8, X, Z, o.made);
      }
      for (let i = 0; i < m; i++) {
        const a = at + i * 2,
          b = at + ((i + 1) % m) * 2;
        B.i.push(a, b, a + 1, b, b + 1, a + 1);
      }
    });
  }
  // the same floor as a small flat picture, about two metres of it on a square of n
  function picture(g, f, n) {
    const m = { mosaic: 2.8, deck: 3, dial: 2.8, parquet: 2.5, check: 3.9, plank: 2.6 }[f.kind] || 2.2,
      s = n / m;
    g.fillStyle = JOINT(f);
    g.fillRect(-n / 2, -n / 2, n, n);
    plan(f, [-m / 2, -m / 2, m / 2, m / 2], (c, P) => {
      g.fillStyle = '#' + c.getHexString();
      g.beginPath();
      P.forEach(([x, z], i) => (i ? g.lineTo(x * s, z * s) : g.moveTo(x * s, z * s)));
      g.fill();
    });
  }
  return { lay, picture };
})();
