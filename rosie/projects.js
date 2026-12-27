// The town projects made real: eight places that begin charming but unfinished and grow lovelier in three stages.
// Each place has its own drawing for every stage; only the places that changed are drawn again.
// World.setTown(S.town) shows the stages, Projects.raise(id, done) plays the building of one.
const Projects = (() => {
  const wood = '#c4946a',
    dark = '#8c5a44',
    pale = '#e3b98a',
    cream = '#fffaf0',
    iron = '#4a5568',
    teal = '#4aa3a8',
    coral = '#e8566f',
    gold = '#ffd24d',
    lamp = '#ffe7a8',
    green = '#6fb85c',
    GAY = ['#ff9fbd', '#ffd98a', '#9fdcd6', '#ffb59a', '#c9b4f0'],
    FLAT = [Math.PI / 2, 0, 0];
  /* sign: [x, z] of the picture sign. mid: middle of the place, room: how wide it is.
     tarp: [x, z, height of its foot, half width, height, half depth]. eye: how high and how far back the building is watched from. */
  const SITES = {
    lamps: { mid: [-5.2, 2.2], sign: [-4.2, 3.5], room: 0, tarp: [-5.2, 2.2, 0, 0.8, 3.4, 0.8], eye: [2.2, 11] },
    garden: { mid: [16.4, -4.6], sign: [16.8, -1.5], room: 0, tarp: [16.4, -4.8, 0, 3.3, 2, 2.4], eye: [0.8, 12.5] },
    bridge: { mid: [-9.4, 4.6], sign: [-7, 6.4], room: 0, tarp: [-9.4, 4.6, 0.5, 2.5, 1.9, 1.5], eye: [1.2, 11.5] },
    orchard: { mid: [-28.4, -0.1], sign: [-28.2, 2.9], room: 0, tarp: [-28.4, -0.3, 0, 3.2, 2.6, 1.6], eye: [1.2, 13.5] },
    bandstand: { mid: [10.6, 10.6], sign: [11.7, 13.9], room: 2.5, tarp: [10.6, 10.6, 0, 2.5, 4, 2.5], eye: [1.9, 13.5] },
    stage: { mid: [37.4, 6.4], sign: [40.6, 8.9], room: 3, tarp: [37.4, 6.4, 0, 2.7, 3.4, 1.8], eye: [1.6, 13] },
    harbour: { mid: [15.5, -23.6], sign: [16.4, -20.6], room: 0, tarp: [17.9, -23, 0, 1.1, 2.4, 1.1], eye: [1.4, 15] },
    baths: { mid: [-26.6, -6.1], sign: [-24.9, -3.6], room: 2.3, tarp: [-26.6, -6.4, 0, 2.6, 2.6, 2.4], eye: [1.3, 13] },
    lens: { mid: [30, -30], sign: [30.2, -25.3], room: 0, tarp: [30, -30, 6.3, 1.7, 2.8, 1.7], eye: [4.6, 17] },
  };
  const LAMPS = [
    [-5.2, 2.2],
    [5, 8.6],
    [-14.6, 7.1],
    [11.2, 6.9],
    [-22.8, -4.6],
    [-20.6, -13.8],
    [-26, -18.8],
    [12.2, -8.4],
    [13, -18.6],
    [24.2, -15.9],
    [26.6, -20],
    [-8.5, -6.6],
  ];
  // orchard trees grow from saplings: plants.js draws them like all others, gather.js puts the fruit on
  const TREES = [
      ['apple', -31.4, -0.9],
      ['cherry', -28.5, -1.1],
      ['apple', -25.9, -0.9],
    ],
    GROWN = [0.36, 0.62, 0.84, 1.02];
  let api = null,
    town = {}, // the stages you can see now
    grown = [];
  const st = {}; // id -> { g, n, blocks, lamps }

  /* ---------- small pieces, few triangles each ---------- */
  const c8 = (k, c, p, r, h, top = 1, rot, b, ao) => k.add(GEO.cyl(top, r < 0.2 ? 5 : 8), c, p, [r, h, r], rot, b, ao),
    b6 = (k, c, p, s, rot, b, ao) => k.add(GEO.sph(6, 4), c, p, s, rot, b, ao),
    dot = (k, c, p, s) => k.add(s < 0.09 ? GEO.sph(4, 2) : GEO.sph(5, 3), c, p, s), // 8 or 20 triangles
    leaf = (k, c, p, s, rot) => k.add(GEO.sph(5, 3), c, p, s, rot), // a tuft of leaves
    post = (k, c, x, y, z, h, w = 0.14) => k.lo(c, [x, y + h / 2, z], w, h, w, 0.04),
    // a cord that hangs from a to b; gives the points things can hang from
    cord = (k, c, a, b, sag, n = 6, r = 0.022) => {
      const P = [];
      for (let i = 0; i <= n; i++) {
        const u = i / n;
        P.push([lerp(a[0], b[0], u), lerp(a[1], b[1], u) - sag * 4 * u * (1 - u), lerp(a[2], b[2], u)]);
      }
      k.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.map((p) => new THREE.Vector3(...p))), n, r, 3), c, [0, 0, 0], 1, [0, 0, 0], 'lit', 0);
      return P;
    },
    paper = (k, c, [x, y, z], s = 1) => {
      // a round paper lantern
      k.add(GEO.sph(6, 3), c, [x, y - 0.24 * s, z], [0.17 * s, 0.21 * s, 0.17 * s], undefined, 'glow', 0.12);
      k.add(GEO.cyl(1, 5), dark, [x, y - 0.04 * s, z], [0.08 * s, 0.06 * s, 0.08 * s]);
    },
    lights = (k, a, b, sag, n, s = 0.8, m = 0) => cord(k, '#6a5148', a, b, sag, n).forEach((p, i, L) => i && i < L.length - 1 && paper(k, GAY[(i + m) % 5], p, s)),
    flags = (k, a, b, sag, n) =>
      cord(k, '#f3e2c4', a, b, sag, n).forEach((p, i, L) => {
        if (!i || i === L.length - 1) return;
        k.shape([coral, cream, gold, teal][i % 4], [[-0.15, 0], [0.15, 0], [0, -0.32]], 0.02, p, [0, Math.atan2(-(b[2] - a[2]), b[0] - a[0]), 0], 'lit', 0);
      }),
    blooms = (k, x, y, z, w, d, n, cols, r) => {
      // a low heap of leaves with flowers on it
      for (let i = 0; i < n; i++) k.add(GEO.sph(5, 3), i % 2 ? green : '#5a9f50', [x + (r() - 0.5) * w, y + r() * 0.05, z + (r() - 0.5) * d], [0.17, 0.13, 0.16]);
      for (let i = 0; i < n * 1.4; i++) dot(k, cols[(r() * cols.length) | 0], [x + (r() - 0.5) * w * 1.15, y + 0.12 + r() * 0.08, z + (r() - 0.3) * d], 0.065);
    },
    weeds = (k, x, y, z, n, r, w = 0.5) => {
      for (let i = 0; i < n; i++) k.add(GEO.cone(4), mixc('#7fae4e', '#b9c060', r()), [x + (r() - 0.5) * w, y + 0.12, z + (r() - 0.5) * w], [0.035, 0.24 + r() * 0.2, 0.035], [(r() - 0.5) * 0.7, 0, (r() - 0.5) * 0.7]);
    },
    crate = (k, x, y, z, a, c, r, s = 1) => {
      k.push(x, y, z, a, s);
      k.lo(wood, [0, 0.2, 0], 0.7, 0.4, 0.5, 0.04);
      for (const q of [-1, 1]) k.lo(pale, [0, 0.33, q * 0.25], 0.74, 0.08, 0.05, 0.02);
      if (c) for (let i = 0; i < 6; i++) dot(k, c, [-0.22 + (i % 3) * 0.22, 0.43 + r() * 0.04, i < 3 ? -0.11 : 0.12], 0.13);
      k.pop();
    };

  /* ---------- the eight places: draw(k, stage, H). Middle at 0,0; H.up(x, z) is the ground there above the middle ---------- */
  const DRAW = {
    lamps(k, n, H) {
      if (n < 1) return; // dark lanes, until you do something about it
      const [ox, oz] = SITES.lamps.mid,
        by = H.y;
      LAMPS.forEach(([X, Z], i) => {
        const x = X - ox,
          z = Z - oz,
          y = World.height(X, Z) - by,
          main = !i && n > 2;
        k.push(x, y, z);
        if (main) lanternTree(k, H, x, y, z);
        else {
          const arms = n > 1 ? [-1, 1] : [1];
          c8(k, iron, [0, 0.1, 0], 0.18, 0.2, 0.7);
          c8(k, iron, [0, 1.2, 0], 0.055, 2.1);
          for (const s of arms) {
            k.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 2.1, 0], [s * 0.06, 2.42, 0], [s * 0.3, 2.52, 0], [s * 0.43, 2.36, 0]].map((p) => new THREE.Vector3(...p))), 5, 0.038, 3), iron);
            b6(k, lamp, [s * 0.43, 2.12, 0], [0.17, 0.22, 0.17], undefined, 'glow', 0);
            c8(k, iron, [s * 0.43, 2.34, 0], 0.2, 0.08, 0.5);
          }
          H.lamp(0.42 + x, 2.12 + y, z);
          if (n > 1) {
            // a basket of flowers round the post
            const r = rng(40 + i);
            c8(k, wood, [0, 1.36, 0], 0.13, 0.2, 1.5);
            for (let q = 0; q < 3; q++) leaf(k, q % 2 ? green : '#5a9f50', [Math.cos(q * 2.1) * 0.13, 1.48, Math.sin(q * 2.1) * 0.13], [0.19, 0.13, 0.19]);
            for (let q = 0; q < 7; q++) dot(k, [GAY[i % 5], '#ffffff', GAY[(i + 3) % 5]][q % 3], [Math.cos(q * 2.4) * 0.27, 1.45 + r() * 0.16, Math.sin(q * 2.4) * 0.27], 0.065);
          }
          if (n > 2) {
            // a small star on top, and ribbons
            star(k, 0, 2.78, 0, 0.17);
            for (const s of [-1, 1]) k.lo(GAY[(i + s + 5) % 5], [s * 0.1, 1.04, 0.07], 0.07, 0.4, 0.02, 0.01, [0, 0, s * 0.2]);
          }
        }
        k.pop();
        H.block(x, z, main ? 0.42 : 0.22);
      });
      if (n > 2) {
        // garlands from the lantern tree across the square
        const at = (X, Y, Z) => [X - ox, Y + World.height(X, Z) - by, Z - oz];
        lights(k, at(-5.2, 3.7, 2.2), at(5, 2.6, 8.6), 0.55, 9);
        lights(k, at(-5.2, 3.7, 2.2), at(5.1, 2.35, 2.3), 0.4, 8, 0.8, 2);
      }
    },
    garden(k, n, H) {
      const r = rng(23),
        w = 3.6,
        d = 2.8,
        VEG = ['#7cb85a', '#ef8a3a', '#a6cf6a', '#d95f6a'];
      // beds: two at first, then four; the later the fuller
      [-2.55, 2.55, -0.95, 0.95].forEach((a, i) => {
        if (i > 1 && n < 1) return;
        const long = i < 2 ? 4.4 : 1.7,
          z = i < 2 ? 0 : n > 2 ? 1.25 : 0.9;
        k.lo('#8a6048', [a, 0.05, z], 1.05, 0.26, long, 0.09);
        if (n > 1) for (const s of [-1, 1]) k.lo(pale, [a + s * 0.55, 0.1, z], 0.08, 0.3, long + 0.1, 0.02);
        const m = Math.round(long / (n ? 0.62 : 1.1));
        for (let j = 0; j < m; j++) {
          const b = z + (j + 0.5 - m / 2) * (long / m) * 0.92,
            big = n ? 1 + n * 0.08 : 0.6;
          leaf(k, '#5f9f50', [a, 0.24, b], [0.3 * big, 0.17 * big, 0.27 * big]);
          b6(k, VEG[i], [a + 0.05, 0.36 * (n ? 1 : 0.8), b + 0.07], 0.18 * big);
        }
        H.block(a, z, 0.42, long / 2 - 0.1);
      });
      // the scarecrow stays, whatever happens; later he gets a flower
      const sz = n > 2 ? 2.15 : -0.6,
        sx = n > 2 ? 0 : 0;
      k.push(sx, 0, sz, n > 2 ? 0 : 0.1, 1, 0, n ? 0 : 0.08);
      c8(k, '#a9714f', [0, 0.8, 0], 0.06, 1.6);
      k.lo('#a9714f', [0, 1.22, 0], 1.4, 0.08, 0.08, 0.03);
      k.lo('#5f8fae', [0, 1.08, 0], 0.62, 0.62, 0.3, 0.1);
      for (const s of [-1, 1]) k.lo('#5f8fae', [s * 0.42, 1.2, 0], 0.36, 0.22, 0.24, 0.07), dot(k, '#f0cf6a', [s * 0.68, 1.2, 0], 0.11);
      k.e('#f3dcae', [0, 1.62, 0], 0.27);
      for (const s of [-1, 1]) dot(k, '#40384a', [s * 0.1, 1.66, 0.25], 0.035);
      c8(k, '#d9a24a', [0, 1.82, 0], 0.5, 0.05);
      c8(k, '#d9a24a', [0, 1.97, 0], 0.27, 0.3, 0.7);
      if (n) dot(k, coral, [0.2, 1.92, 0.2], 0.1);
      k.pop();
      H.block(sx, sz, 0.35);
      if (!n) {
        // weeds, a tipped barrow, what is left of a fence
        for (const [x, z] of [[-1.2, 1.6], [1.1, 1.9], [0.2, 1.1], [-0.9, -1.9], [1.2, -1.6], [-3.4, 2.4], [3.4, 1.9]]) weeds(k, x, 0, z, 6, r);
        for (const [x, a] of [[-3.3, 0.14], [-2.75, -0.1], [-2.2, 0.05], [2.7, -0.18], [3.25, 0.1]]) k.lo('#efe6d6', [x, 0.32, d], 0.17, 0.72, 0.07, 0.05, [0, 0, a]);
        k.lo('#efe6d6', [-2.75, 0.4, d - 0.03], 1.5, 0.08, 0.05, 0.02, [0, 0, 0.09]);
        k.push(0.6, 0.02, 1.55, 0.5, 1, 0, 0.25);
        k.lo('#7fae9c', [0, 0.36, 0], 0.8, 0.3, 0.55, 0.06);
        c8(k, dark, [-0.5, 0.18, 0], 0.18, 0.08, 1, FLAT);
        for (const s of [-1, 1]) k.lo(wood, [0.5, 0.4, s * 0.2], 0.8, 0.06, 0.06, 0.02);
        k.pop();
        H.block(0.6, 1.55, 0.5);
        return;
      }
      // white pickets all round, open to the south and to the lane in the west
      const run = (x0, z0, x1, z1) => {
        const L = Math.hypot(x1 - x0, z1 - z0),
          m = Math.round(L / 0.42),
          a = Math.atan2(-(z1 - z0), x1 - x0);
        for (let i = 0; i <= m; i++) {
          const x = lerp(x0, x1, i / m),
            z = lerp(z0, z1, i / m);
          k.add(GEO.box(0.16, 0.7, 0.06, 0.04, 1), cream, [x, 0.33 + H.up(x, z), z], 1, [0, a, 0]);
        }
        const c = [(x0 + x1) / 2, (z0 + z1) / 2];
        for (const h of [0.22, 0.48]) k.lo('#f3e9d8', [c[0], h + H.up(...c), c[1]], L, 0.07, 0.04, 0.02, [0, a, 0]);
        H.block(...c, L / 2, 0.07, a);
      };
      run(-w, -d, w, -d);
      run(w, -d, w, d);
      run(-w, d, 0.45, d);
      run(2, d, w, d);
      run(-w, -d, -w, -0.7);
      run(-w, 0.7, -w, d);
      k.lo('#d9d2c6', [1.22, 0.03, d + 0.3], 0.8, 0.1, 0.5, 0.05);
      k.lo('#cbc4bb', [1.35, 0.03, d + 1], 0.7, 0.1, 0.5, 0.05);
      // watering can
      c8(k, teal, [0.35, 0.2, -0.35], 0.17, 0.32, 0.9);
      k.lo(teal, [0.6, 0.27, -0.35], 0.3, 0.06, 0.06, 0.02, [0, 0, 0.6]);
      if (n < 2) return;
      // rose arch over the way in, sunflowers and bean poles at the back
      for (const s of [-1, 1]) {
        post(k, cream, 1.22 + s * 0.72, 0, d, 2.1, 0.11);
        post(k, cream, 1.22 + s * 0.72, 0, d - 0.45, 2.1, 0.11);
      }
      for (let i = 0; i <= 12; i++) {
        const a = (i / 12) * Math.PI,
          x = 1.22 + Math.cos(a) * 0.76,
          y = 2.05 + Math.sin(a) * 0.52;
        leaf(k, i % 2 ? green : '#5a9f50', [x, y, d - 0.22], [0.2, 0.17, 0.32]);
        for (const q of [0, 1]) dot(k, i % 3 ? '#ff8fab' : '#ffffff', [x + 0.05, y + 0.08, d - 0.02 - q * 0.36], 0.1);
      }
      for (const s of [-1, 1]) for (let i = 0; i < 5; i++) leaf(k, green, [1.22 + s * 0.74, 0.35 + i * 0.36, d - 0.22], [0.13, 0.2, 0.28]), dot(k, '#ff8fab', [1.22 + s * 0.74, 0.5 + i * 0.36, d + 0.06], 0.08);
      for (let i = 0; i < (n > 2 ? 4 : 7); i++) {
        const x = n > 2 ? [-3, -2.3, 2.3, 3][i] : -2.9 + i * 0.95,
          h = 1.5 + r() * 0.5,
          z = -d + 0.4;
        c8(k, '#5a9f50', [x, h / 2, z], 0.035, h);
        for (const s of [-1, 1]) leaf(k, green, [x + s * 0.14, h * 0.5, z], [0.15, 0.04, 0.09], [0, 0, s * 0.4]);
        k.add(GEO.cyl(1, 10), '#ffc93a', [x, h, z + 0.05], [0.27, 0.05, 0.27], [1.25, 0, 0]);
        c8(k, '#8a5a3a', [x, h + 0.01, z + 0.085], 0.14, 0.06, 1, [1.25, 0, 0]);
      }
      for (const x of [-1.9, 3.25]) blooms(k, x, 0.1, d + 0.2, 1.5, 0.25, 6, GAY, r);
      if (n < 3) return;
      // the glasshouse: panes that shine like windows after dark
      k.push(0, 0, -1.15);
      const gw = 3,
        gd = 1.9;
      k.lo('#d9cfc6', [0, 0.18, 0], gw + 0.16, 0.42, gd + 0.16, 0.06);
      for (let i = 0; i <= 4; i++) {
        const x = -gw / 2 + (i * gw) / 4;
        for (const s of [-1, 1]) {
          k.lo(cream, [x, 1, s * (gd / 2)], 0.09, 1.4, 0.09, 0.02);
          k.lo(cream, [x, 2.08, (s * gd) / 4], 0.08, 0.08, 1.22, 0.02, [s * 0.68, 0, 0]);
        }
      }
      for (const s of [-1, 1]) {
        for (let i = 0; i < 4; i++) {
          const x = -gw / 2 + ((i + 0.5) * gw) / 4;
          if (s < 0 || i !== 2) k.lo('#d8f4ee', [x, 1.02, s * (gd / 2 - 0.02)], gw / 4 - 0.08, 1.24, 0.03, 0.01, undefined, 'win', 0);
          k.lo(i % 2 ? '#e6fbf6' : '#d2f0ea', [x, 2.05, (s * gd) / 4], gw / 4 - 0.07, 0.03, 1.12, 0.01, [s * 0.68, 0, 0], 'win', 0);
        }
        k.lo('#d8f4ee', [s * (gw / 2 - 0.02), 1.02, 0], 0.03, 1.24, gd - 0.1, 0.01, undefined, 'win', 0);
        k.lo(cream, [0, 1.7, (s * gd) / 2], gw + 0.1, 0.1, 0.12, 0.02);
        k.shape('#d8f4ee', [[-gd / 2, 1.72], [gd / 2, 1.72], [0, 2.44]], 0.03, [s * (gw / 2 - 0.02), 0, 0], [0, Math.PI / 2, 0], 'win', 0);
      }
      k.lo(cream, [0, 2.48, 0], gw + 0.2, 0.12, 0.14, 0.04);
      star(k, 0, 2.78, 0, 0.2);
      // its door, with plants to see inside
      k.lo(teal, [0.38, 0.9, gd / 2 + 0.03], 0.66, 1.42, 0.07, 0.03);
      k.lo('#e6fbf6', [0.38, 1.1, gd / 2 + 0.07], 0.46, 0.8, 0.03, 0.02, undefined, 'win', 0);
      for (const x of [-1.15, -0.5, 1.15]) {
        k.lo(green, [x, 0.75, gd / 2 + 0.01], 0.36, 0.5, 0.05, 0.02);
        dot(k, x < -1 ? '#ff9a3c' : coral, [x, 0.86, gd / 2 + 0.05], 0.1);
        dot(k, gold, [x + 0.12, 0.66, gd / 2 + 0.05], 0.08);
      }
      k.pop();
      H.block(0, -1.15, gw / 2 + 0.1, gd / 2 + 0.1);
      H.lamp(0, 1.4, 0.2);
    },
    bridge(k, n, H) {
      const [x, , ry, L, w] = World.BRIDGE,
        Y = (u) => World.bridgeY(World.BRIDGE, u) - H.y,
        r = rng(41),
        m = n ? 12 : 13;
      k.push(0, 0, 0, ry);
      for (let j = 0; j <= m; j++) {
        const u = lerp(-L, L, j / m);
        if (n) k.lo(mixc('#a49aa4', '#ddd2c8', r()), [u, Y(u) - 0.1, 0], (2 * L) / m + 0.03, 0.22, w * 2 + 0.3, 0.04);
        else k.lo(j % 5 === 3 ? '#e6c99a' : mixc('#94694c', '#b88a62', r()), [u, Y(u) - 0.1 + r() * 0.03, (r() - 0.5) * 0.16], (2 * L) / m - 0.06, 0.15, w * 2 + 0.25 + r() * 0.2, 0.04, [0, (r() - 0.5) * 0.09, 0]);
      }
      if (n > 2) k.lo('#d95f6a', [0, Y(0) + 0.025, 0], 2.6, 0.04, 1.1, 0.01); // a runner over the top
      for (const s of [-1, 1]) {
        const z = s * (w + 0.08);
        if (!n) {
          // logs and a rope, moss creeping up
          const P = [-L, -L * 0.36, L * 0.36, L].map((u, i) => {
            c8(k, dark, [u, Y(u) + 0.24, z], 0.1, 0.95, 0.85, [0, 0, (i % 2 ? 1 : -1) * 0.07]);
            return [u, Y(u) + 0.58, z];
          });
          for (let i = 1; i < 4; i++) cord(k, '#e6cfa0', P[i - 1], P[i], 0.1, 5, 0.035);
          for (const u of [-1.9, -0.4, 1.2]) b6(k, '#7ba455', [u + s * 0.2, Y(u) - 0.05, z * 0.96], [0.3, 0.12, 0.17]);
        } else {
          const P = [];
          for (let j = 0; j <= 6; j++) {
            const u = lerp(-L, L, j / 6);
            P.push(new THREE.Vector3(u, Y(u) + 0.62, z));
            k.lo('#c4b9b6', [u, Y(u) + 0.28, z], 0.16, 0.72, 0.16, 0.04);
          }
          k.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), 12, 0.085, 6), cream);
          // the arch below, seen from the bank
          for (let j = 0; j < 7; j++) {
            const a = 0.35 + (j / 6) * (Math.PI - 0.7);
            k.lo(mixc('#b9aeb4', '#e0d6cc', r()), [Math.cos(a) * 1.35, Y(0) - 1.05 + Math.sin(a) * 0.78, s * (w + 0.12)], 0.42, 0.3, 0.2, 0.04, [0, 0, a - Math.PI / 2]);
          }
        }
        if (n > 1) {
          for (const q of [-1, 1]) {
            // a stone lantern at every corner
            const u = q * (L + 0.12),
              y = Y(q * L) - 0.15;
            k.lo('#c4b9b6', [u, y + 0.45, z], 0.36, 1, 0.36, 0.07);
            k.lo('#e6dccf', [u, y + 0.99, z], 0.5, 0.12, 0.5, 0.04);
            k.lo(lamp, [u, y + 1.22, z], 0.26, 0.34, 0.26, 0.06, undefined, 'glow', 0);
            k.add(GEO.cone(6), n > 2 ? coral : '#5f8fae', [u, y + 1.54, z], [0.38, 0.3, 0.38]);
            if (q === s) H.lamp(u, y + 1.22, z);
          }
          for (const u of [-1.15, 0, 1.15]) {
            // flower boxes hung on the outside of the rail
            k.lo(wood, [u, Y(u) + 0.36, z + s * 0.17], 0.8, 0.2, 0.22, 0.04);
            blooms(k, u, Y(u) + 0.5, z + s * 0.18, 0.7, 0.16, 5, u ? ['#ff9fbd', '#ffffff'] : [gold, coral], r);
          }
        }
      }
      if (n > 2) {
        // wisteria over the crown of the bridge: two arches, a roof of leaves, hanging blossom
        const y = Y(L * 0.52),
          top = y + 2.75;
        for (const q of [-1, 1]) {
          const u = q * L * 0.52;
          for (const s of [-1, 1]) {
            k.lo(cream, [u, y + 1.35, s * (w + 0.1)], 0.15, 2.8, 0.15, 0.04);
            k.lo(cream, [u + -q * 0.25, top - 0.3, s * (w + 0.1)], 0.7, 0.09, 0.09, 0.03, [0, 0, -q * 0.8]);
          }
          k.lo(cream, [u, top, 0], 0.14, 0.16, w * 2 + 0.9, 0.04);
        }
        for (const s of [-1, 0, 1]) k.lo(cream, [0, top + 0.12, s * (w + 0.1)], L * 1.45, 0.12, 0.12, 0.03);
        for (let i = 0; i < 34; i++) {
          const u = (((i * 5) % 17) / 16 - 0.5) * L * 1.5,
            z = i % 3 === 2 ? (r() - 0.5) * 1.6 : (i % 2 ? 1 : -1) * (w + 0.1 + (r() - 0.5) * 0.2);
          k.add(GEO.sph(5, 3), ['#a98be6', green, '#c9b0f5'][i % 3], [u, top + 0.2 + r() * 0.1, z], [0.27, 0.2, 0.25], [0, r() * 3, 0]);
          if (Math.abs(z) < 0.8) continue;
          for (let q = 0; q < 4; q++) dot(k, mixc('#9a7fe0', '#e6ccff', q / 3.4), [u, top + 0.04 - q * (0.14 + (i % 3) * 0.02), z * 1.07], 0.17 - q * 0.032);
        }
        for (const s of [-1, 1]) for (const u of [-0.75, 0.75]) paper(k, s > 0 ? '#ffd98a' : '#ffb59a', [u, top - 0.05, s * w], 0.95);
        H.lamp(0, top - 0.3, 0);
      }
      k.pop();
      if (n > 2)
        for (const [X, Z, c] of [[-9.5, 7.2, '#ffb59a'], [-9.7, 1.2, '#ffd98a'], [-9.4, 2.5, '#ff9fbd']]) {
          // little lights afloat on the stream
          const a = X - x,
            b = Z - SITES.bridge.mid[1],
            y = 0.16;
          for (let i = 0; i < 5; i++) b6(k, c, [a + Math.cos(i * 1.26) * 0.16, y, b + Math.sin(i * 1.26) * 0.16], [0.14, 0.07, 0.14]);
          b6(k, lamp, [a, y + 0.1, b], [0.09, 0.13, 0.09], undefined, 'glow', 0);
        }
      const c = Math.cos(ry),
        q = Math.sin(ry);
      for (const s of [-1, 1]) H.block(s * w * q, s * w * c, L, 0.05, ry);
      if (n > 1) for (const s of [-1, 1]) for (const e of [-1, 1]) H.block(e * (L + 0.12), s * (w + 0.12), 0.2);
    },
    orchard(k, n, H) {
      const r = rng(12),
        up = H.up,
        FRUIT = '#e8453c';
      TREES.forEach(([, X, Z], i) => {
        const x = X - SITES.orchard.mid[0],
          z = Z - SITES.orchard.mid[1],
          y = up(x, z);
        if (n < 2) {
          // a stake to lean on
          c8(k, pale, [x + 0.28, y + 0.7, z + 0.05], 0.045, 1.5, 0.9, [0, 0, 0.05]);
          k.lo(coral, [x + 0.14, y + 0.95, z + 0.05], 0.3, 0.06, 0.06, 0.02);
        }
        k.lo('#8a6048', [x, y + 0.02, z], 1.1, 0.12, 1, 0.06);
        if (n > 1) blooms(k, x, y + 0.1, z + 0.45, 1, 0.2, 5, [GAY[i], '#ffffff'], r);
        H.block(x, z, n > 1 ? 0.42 : 0.3);
      });
      if (!n) {
        // an old stump, a tipped crate, a ladder in the grass
        const y = up(1.7, 1.2);
        c8(k, dark, [1.6, y + 0.2, 1.1], 0.36, 0.44, 0.85);
        c8(k, '#e6c99a', [1.6, y + 0.43, 1.1], 0.3, 0.03);
        dot(k, '#e0705a', [1.98, y + 0.14, 1.25], [0.13, 0.08, 0.13]);
        dot(k, '#f0cf98', [1.98, y + 0.05, 1.25], [0.05, 0.08, 0.05]);
        H.block(1.6, 1.1, 0.42);
        for (const s of [-1, 1]) k.lo(wood, [-1.7, up(-1.7, 0.9) + 0.09, 0.9 + s * 0.2], 2.1, 0.08, 0.08, 0.02, [0, 0.14, 0]);
        for (let i = 0; i < 5; i++) k.lo(wood, [-2.5 + i * 0.4, up(-1.7, 0.9) + 0.09, 1.02 - i * 0.055], 0.07, 0.06, 0.42, 0.02, [0, 0.14, 0]);
        for (let i = 0; i < 9; i++) weeds(k, -4 + r() * 8, up(0, 1), -0.8 + r() * 2.4, 4, r);
        return;
      }
      crate(k, 1.35, up(1.35, 0.9), 0.9, 0.2, FRUIT, r);
      H.block(1.35, 0.9, 0.4);
      // a low fence at the back
      for (let x = -4.6; x < 4.4; x += 1.1) {
        const y = up(x, -1.95);
        post(k, dark, x, y - 0.1, -1.95, 0.95);
        if (x > -4.5) for (const h of [0.35, 0.65]) k.lo(wood, [x - 0.55, (y + up(x - 1.1, -1.95)) / 2 + h, -1.95], 1.15, 0.08, 0.06, 0.02);
      }
      if (n > 1) {
        crate(k, 2.05, up(2.05, 1.1), 1.15, -0.25, '#ffb52e', r);
        crate(k, 1.65, up(1.35, 0.9) + 0.42, 1, 0.05, '#d9304f', r, 0.9);
        H.block(2.05, 1.15, 0.4);
        // the ladder in its place, against the middle tree
        k.push(0.75, up(0.7, -0.4), -0.35, -0.5, 1, -0.24);
        for (const s of [-1, 1]) k.lo(pale, [s * 0.24, 1.2, 0], 0.08, 2.4, 0.08, 0.02);
        for (let i = 0; i < 6; i++) k.lo(wood, [0, 0.3 + i * 0.36, 0], 0.5, 0.06, 0.06, 0.02);
        k.pop();
        // two hives, striped like bees
        for (const [x, c] of [[-4.4, gold], [-3.85, '#ff9fbd']]) {
          const y = up(x, -1);
          for (let i = 0; i < 3; i++) c8(k, i % 2 ? cream : c, [x, y + 0.3 + i * 0.22, -1.1], 0.27 - i * 0.04, 0.22, 0.88);
          c8(k, dark, [x, y + 0.1, -1.1], 0.3, 0.1);
          H.block(x, -1.1, 0.3);
        }
      }
      if (n < 3) return;
      // harvest table for everybody, lanterns from tree to tree, and the apple gate
      const y = up(-1.2, 1.1);
      k.lo(pale, [-1.2, y + 0.66, 1.05], 2.5, 0.1, 0.8, 0.04);
      k.lo(cream, [-1.2, y + 0.72, 1.05], 1.2, 0.03, 0.84, 0.01);
      for (const s of [-1, 1]) {
        k.lo(dark, [-1.2 + s * 0.95, y + 0.33, 1.05], 0.1, 0.66, 0.6, 0.03);
        k.lo(wood, [-1.2, y + 0.36, 1.05 + s * 0.68], 2.3, 0.08, 0.26, 0.03);
        for (const q of [-1, 1]) k.lo(dark, [-1.2 + q * 0.9, y + 0.16, 1.05 + s * 0.68], 0.08, 0.36, 0.2, 0.02);
      }
      c8(k, '#d98a4a', [-1.2, y + 0.79, 1.05], 0.27, 0.09, 1.1); // a pie, of course
      c8(k, '#f2c06a', [-1.2, y + 0.84, 1.05], 0.25, 0.04, 0.9);
      for (const s of [-1, 1]) {
        c8(k, teal, [-1.2 + s * 0.75, y + 0.84, 0.95], 0.12, 0.24, 0.8);
        dot(k, FRUIT, [-1.2 + s * 0.45, y + 0.8, 1.22], 0.09);
      }
      H.block(-1.2, 1.05, 1.3, 0.78);
      const gx = 0.75,
        gz = 2.1,
        gy = up(gx, gz);
      for (const s of [-1, 1]) {
        c8(k, dark, [gx + s * 1.05, gy + 1.35, gz], 0.12, 2.8, 0.85);
        blooms(k, gx + s * 1.05, gy + 0.1, gz + 0.05, 0.5, 0.4, 5, GAY, r);
        H.block(gx + s * 1.05, gz, 0.24);
      }
      const A = [];
      for (let i = 0; i <= 10; i++) {
        const a = (i / 10) * Math.PI;
        A.push(new THREE.Vector3(gx + Math.cos(a) * 1.05, gy + 2.7 + Math.sin(a) * 0.55, gz));
        leaf(k, i % 2 ? green : '#8cc46a', [A[i].x, A[i].y + 0.05, gz], [0.26, 0.19, 0.24]);
        dot(k, i % 2 ? FRUIT : '#ffffff', [A[i].x + 0.08, A[i].y + 0.05, gz + 0.22], 0.1);
      }
      k.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(A), 10, 0.09, 5), dark);
      // one great shining apple
      for (const s of [-1, 1]) b6(k, '#ff7a5c', [gx + s * 0.13, gy + 2.72, gz + 0.04], [0.29, 0.33, 0.27], undefined, 'glow', 0.2);
      c8(k, dark, [gx, gy + 3.1, gz + 0.04], 0.035, 0.24);
      leaf(k, green, [gx + 0.15, gy + 3.12, gz + 0.04], [0.16, 0.05, 0.09], [0, 0, 0.5]);
      H.lamp(gx, gy + 2.7, gz);
      const T = TREES.map(([, X, Z]) => [X - SITES.orchard.mid[0], up(X - SITES.orchard.mid[0], 0) + 2.05, Z - SITES.orchard.mid[1] + 1]);
      lights(k, T[0], T[1], 0.25, 6, 0.75);
      lights(k, T[1], T[2], 0.25, 5, 0.75, 3);
      H.lamp(T[1][0] - 1, T[1][1] - 0.3, T[1][2]);
    },
    bandstand(k, n, H) {
      const R = 2.15,
        r = rng(9),
        ring = (m, rad, fn, a0 = 0) => {
          for (let i = 0; i < m; i++) fn(Math.cos(a0 + (i * TAU) / m) * rad, Math.sin(a0 + (i * TAU) / m) * rad, a0 + (i * TAU) / m, i);
        };
      if (!n) {
        // an old round floor somebody once danced on
        k.made = 4;
        ring(12, 1.72, (x, z, a, i) => i % 5 !== 2 && k.lo(mixc('#a69da6', '#d9cfc6', r()), [x, 0.05 + r() * 0.03 + H.up(x, z), z], 0.72, 0.16, 0.82, 0.07, [0, -a, (r() - 0.5) * 0.08]));
        ring(6, 0.82, (x, z, a) => k.lo(mixc('#a69da6', '#d9cfc6', r()), [x, 0.06, z], 0.76, 0.16, 0.7, 0.07, [0, -a, 0]), 0.3);
        c8(k, '#c9c0c0', [0, 0.06, 0], 0.42, 0.17);
        k.made = 0;
        ring(9, 1.3, (x, z) => weeds(k, x, 0.05, z, 5, r, 0.4), 0.2);
        ring(4, 2, (x, z, a, i) => blooms(k, x, H.up(x, z) + 0.05, z, 0.5, 0.4, 4, [GAY[i], '#ffffff'], r), 0.9);
        // a music stand and a log to sit on
        c8(k, iron, [0.3, 0.6, -0.5], 0.03, 1.1);
        k.lo(pale, [0.3, 1.18, -0.5], 0.56, 0.4, 0.04, 0.02, [-0.35, 0, 0.06]);
        k.lo(cream, [0.3, 1.21, -0.48], 0.4, 0.28, 0.03, 0.01, [-0.35, 0, 0.06]);
        c8(k, dark, [-0.75, 0.32, -0.85], 0.22, 1.1, 0.95, [0, 0.4, Math.PI / 2]);
        H.block(0.3, -0.5, 0.2);
        H.block(-0.75, -0.85, 0.6, 0.24, 0.4);
        return;
      }
      // the floor: a drum with a painted rim, boards on top
      k.add(GEO.cyl(1, 20), n > 1 ? cream : wood, [0, 0.14 - 0.1, 0], [R + 0.08, 0.5, R + 0.08]);
      k.add(GEO.cyl(1, 20), pale, [0, 0.31, 0], [R + 0.16, 0.07, R + 0.16]);
      for (let i = -5; i <= 5; i++) k.lo(mixc('#c4946a', '#e3b98a', r()), [i * 0.36, 0.345, 0], 0.34, 0.05, 2 * Math.sqrt(R * R - (i * 0.36) ** 2) * 0.99, 0.02);
      H.floor(R + 0.05, R + 0.05, 0.37);
      if (n < 2) {
        // four poles with bunting, a crate for a stage
        const P = [];
        ring(4, R - 0.12, (x, z) => (post(k, cream, x, 0.3, z, 2.5, 0.11), dot(k, gold, [x, 2.86, z], 0.11), P.push([x, 2.7, z]), H.block(x, z, 0.1)), Math.PI / 4);
        P.forEach((p, i) => flags(k, p, P[(i + 1) % 4], 0.35, 6));
        crate(k, 0.2, 0.37, -1.1, 0.1, null, r, 1.2);
        H.block(0.2, -1.1, 0.45);
        return;
      }
      const eave = 3.5;
      ring(8, R - 0.12, (x, z, a, i) => {
        c8(k, cream, [x, 1.93, z], 0.075, 3.2);
        c8(k, teal, [x, 0.5, z], 0.13, 0.3, 0.8);
        // curly brackets
        for (const s of [-1, 1]) k.lo(cream, [x - Math.sin(a) * s * 0.24, eave - 0.3, z + Math.cos(a) * s * 0.24], 0.07, 0.6, 0.07, 0.02, [Math.cos(a) * s * 0.8, 0, Math.sin(a) * s * 0.8]);
        // a rail along the back half only
        if (i < 8) H.block(x, z, 0.1);
      }, Math.PI / 8);
      ring(8, R - 0.2, (x, z, a) => {
        if (z > -0.4) return;
        k.lo(cream, [x, 0.95, z], 0.07, 0.07, 1.6, 0.02, [0, -a, 0]);
        for (const q of [-0.5, -0.25, 0, 0.25, 0.5]) k.lo(cream, [x - Math.sin(a) * q, 0.66, z + Math.cos(a) * q], 0.05, 0.55, 0.05, 0.01);
      });
      // striped roof in eight fields, with a scalloped hem
      const cone = (r0, r1, y0, y1, c1, c2) => {
        for (let i = 0; i < 16; i++) {
          const g = new THREE.CylinderGeometry(r1, r0, y1 - y0, 2, 2, true, (i * TAU) / 16, TAU / 16),
            p = g.attributes.position;
          for (let j = 0; j < p.count; j++) {
            const u = (p.getY(j) + (y1 - y0) / 2) / (y1 - y0),
              q = 1 - 0.13 * Math.sin(u * Math.PI); // it sags like cloth
            p.setX(j, p.getX(j) * q);
            p.setZ(j, p.getZ(j) * q);
          }
          k.add(g, i % 2 ? c1 : c2, [0, (y0 + y1) / 2, 0], 1, [0, 0, 0], 'lit', 0.12);
        }
      };
      c8(k, '#7a5a4c', [0, eave + 0.03, 0], R + 0.3, 0.05); // underside
      cone(R + 0.42, n > 2 ? 0.72 : 0.12, eave, n > 2 ? 4.55 : 4.95, teal, cream);
      ring(16, R + 0.42, (x, z, a, i) => k.add(GEO.sph(6, 4), i % 2 ? cream : teal, [x, eave - 0.02, z], [0.24, 0.2, 0.06], [0, Math.PI / 2 - a, 0]), Math.PI / 16);
      if (n < 3) {
        dot(k, gold, [0, 5.05, 0], 0.16);
        blooms(k, -1.5, 0.12, R + 0.35, 1.3, 0.3, 7, GAY, r);
        blooms(k, 1.5, 0.12, R + 0.35, 1.3, 0.3, 7, GAY, r);
      } else {
        // a second little roof, a golden note on top, lanterns under every arch
        ring(8, 0.62, (x, z) => k.lo(cream, [x, 4.74, z], 0.07, 0.44, 0.07, 0.02));
        c8(k, lamp, [0, 4.74, 0], 0.46, 0.4, 1, undefined, 'glow', 0);
        cone(0.98, 0.06, 4.95, 5.75, coral, cream);
        c8(k, gold, [0, 5.95, 0], 0.03, 0.5);
        b6(k, gold, [-0.1, 6.02, 0], [0.17, 0.13, 0.1], [0, 0, 0.3]);
        k.lo(gold, [0.05, 6.32, 0], 0.05, 0.62, 0.05, 0.02);
        k.lo(gold, [0.16, 6.56, 0], 0.27, 0.1, 0.05, 0.02, [0, 0, -0.5]);
        ring(8, R + 0.05, (x, z, a, i) => paper(k, GAY[i % 5], [x, eave - 0.12, z], 1.05));
        ring(12, R + 0.55, (x, z, a, i) => Math.abs(x) > 0.8 && blooms(k, x, H.up(x, z) + 0.08, z, 0.75, 0.5, 4, [GAY[i % 5], '#ffffff'], r), 0.13);
        // light under the rim of the floor
        ring(12, R + 0.17, (x, z) => k.add(GEO.sph(4, 2), lamp, [x, 0.2, z], 0.065, undefined, 'glow', 0));
        // garlands out to two tall poles
        for (const s of [-1, 1]) {
          const x = s * 2.95,
            z = 0.3,
            y = H.up(x, z);
          post(k, cream, x, y, z, 3, 0.12);
          star(k, x, y + 3.15, z, 0.16);
          lights(k, [s * (R + 0.35), eave, 0.6], [x, y + 2.9, z], 0.15, 3, 0.7, s + 1);
          H.block(x, z, 0.12);
        }
        H.lamp(0, eave - 0.6, 0.6);
        H.lamp(0, eave - 0.6, 2.4);
      }
    },
    // a stage on the lawn for Rory: three stages, and the last one has a shell behind it as big as a house
    stage(k, n, H) {
      const r = rng(77),
        W = 2.7,
        Q = 1.7,
        bench = (x, z, a, c) => {
          const y = H.up(x, z);
          k.push(x, y, z, a);
          if (n < 2) {
            c8(k, dark, [0, 0.22, 0], 0.21, 1.5, 0.96, [0, 0, Math.PI / 2]);
            for (const s of [-1, 1]) c8(k, '#e8c79a', [s * 0.75, 0.22, 0], 0.17, 0.03, 1, [0, 0, Math.PI / 2]);
          } else {
            k.lo(c, [0, 0.42, 0], 1.6, 0.09, 0.42, 0.03);
            for (const s of [-1, 1]) k.lo(cream, [s * 0.6, 0.2, 0], 0.1, 0.4, 0.34, 0.03);
          }
          k.pop();
          H.block(x, z, 0.72, 0.2, a);
        };
      if (!n) {
        // four fish crates, two planks and a broom for a microphone
        for (const s of [-1, 1]) for (const e of [-1, 1]) crate(k, s * 0.95, 0, e * 0.35, s * e * 0.1, null, r);
        for (let i = 0; i < 4; i++) k.lo(i % 2 ? pale : wood, [0.03 * i, 0.44, -0.52 + i * 0.35], 3 - (i % 3) * 0.16, 0.08, 0.32, 0.02, [0, (r() - 0.5) * 0.05, 0]);
        k.lo(dark, [0.35, 1.2, 0.2], 0.05, 1.5, 0.05, 0.02, [0, 0, 0.05]);
        c8(k, '#e8c25a', [0.31, 2.02, 0.2], 0.1, 0.32, 1.7, [0, 0, 0.05]);
        c8(k, dark, [-1.2, 0.2, 2.5], 0.2, 1.4, 0.96, [0, 0.3, Math.PI / 2]);
        H.block(0, 0, 1.45, 0.62);
        H.block(-1.2, 2.5, 0.65, 0.2, 0.3);
        weeds(k, 1.7, 0.02, 0.4, 6, r, 0.5);
        weeds(k, -1.9, 0.02, -0.3, 6, r, 0.5);
        blooms(k, 1.5, 0.06, 1.9, 0.5, 0.4, 4, ['#ffffff', GAY[1]], r);
        return;
      }
      // the boards: an oval you can walk on, with a painted edge and one step
      k.add(GEO.cyl(1, 28), n > 1 ? cream : wood, [0, 0.13, 0], [W, 0.46, Q]);
      k.add(GEO.cyl(1, 28), n > 1 ? coral : dark, [0, 0.32, 0], [W + 0.07, 0.08, Q + 0.07]);
      k.add(GEO.cyl(1, 28), '#cfa078', [0, 0.352, 0], [W - 0.03, 0.03, Q - 0.03]);
      for (let i = -7; i <= 7; i++) {
        const x = i * 0.35;
        k.lo(mixc('#c4946a', '#e3b98a', r()), [x, 0.36, 0], 0.33, 0.05, 2 * Q * Math.sqrt(1 - Math.min(0.96, ((Math.abs(x) + 0.1) / W) ** 2)) * 0.985, 0.015);
      }
      k.lo(pale, [0, 0.12, Q + 0.2], 1.3, 0.2, 0.42, 0.04);
      H.floor(W, Q, 0.385);
      // somewhere to sit
      const cols = [teal, '#ffb52e', '#8f7fd0', coral];
      for (const [i, [x, z, a]] of (n > 1 ? [[-1.35, 3.5, 0.14], [1.35, 3.5, -0.14], [-1.5, 4.75, 0.14], [1.5, 4.75, -0.14]] : [[-1.3, 3.5, 0.14], [1.3, 3.5, -0.14]]).entries()) bench(x, z, a, cols[i]);
      if (n < 3) {
        // two posts and a curtain made of bed sheets, or a proper striped one
        const top = n > 1 ? 3.2 : 2.7;
        for (const s of [-1, 1]) {
          post(k, n > 1 ? cream : wood, s * 2.05, 0.3, -1.05, top - 0.3, 0.14);
          dot(k, gold, [s * 2.05, top + 0.08, -1.05], 0.12);
          H.block(s * 2.05, -1.05, 0.14);
        }
        k.lo(n > 1 ? cream : wood, [0, top - 0.1, -1.05], 4.2, 0.1, 0.1, 0.03);
        const F = n > 1 ? 16 : 10,
          w = 3.9 / F;
        for (let i = 0; i < F; i++) {
          const c = n > 1 ? (i % 2 ? cream : teal) : ['#fff4dc', '#ffd9c4', '#d6ecee'][((i / 4) | 0) % 3];
          k.add(GEO.cyl(1, 7), c, [-1.95 + (i + 0.5) * w, (top - 0.15 + 0.5) / 2 + (n > 1 ? 0 : 0.12), -1.05], [w * 0.62, top - 0.7 - (n > 1 ? 0 : 0.25), 0.07 + (i % 2) * 0.03]);
        }
        H.block(0, -1.05, 1.95, 0.1);
        flags(k, [-2.05, top, -1], [2.05, top, -1], n > 1 ? 0.25 : 0.4, 8);
        if (n > 1) {
          lights(k, [-2.05, top + 0.05, -0.95], [-3.1, 2.2, 1.6], 0.2, 3, 0.7, 1);
          lights(k, [2.05, top + 0.05, -0.95], [3.1, 2.2, 1.6], 0.2, 3, 0.7, 2);
          for (const s of [-1, 1]) post(k, cream, s * 3.1, H.up(s * 3.1, 1.6), 1.6, 2.3, 0.11), H.block(s * 3.1, 1.6, 0.12);
          H.lamp(-1.6, 2.4, 0.6);
          H.lamp(1.6, 2.4, 0.6);
        } else {
          paper(k, GAY[1], [-1.5, 2.5, -0.85], 1);
          paper(k, GAY[0], [1.5, 2.5, -0.85], 1);
          H.lamp(0, 2.2, -0.4);
        }
        crate(k, 1.45, 0.385, -0.45, 0.25, null, r, 0.9);
        H.block(1.45, -0.45, 0.34);
        return;
      }
      // the shell: ribs in two warm colours that fan out from behind the singer, each with a lamp at its tip
      const N = 9,
        R0 = 3.5,
        SPAN = 2.5,
        rib = (i, back) => {
          // one rib: a wedge that swells to a round tip and curls forward; its back is the same, turned over
          const g = new THREE.BufferGeometry(),
            P = [],
            I = [],
            A = 6,
            U = 6;
          for (let u = 0; u <= U; u++)
            for (let q = 0; q <= A; q++) {
              const t = (q / A) * 2 - 1,
                a = ((i + 0.5 + t * 0.5) / N - 0.5) * SPAN,
                f = u / U,
                hill = Math.sqrt(1 - t * t * 0.96),
                R = R0 * (1 - 0.14 * Math.sin(a) ** 2) * (0.1 + 0.9 * f) * (1 + 0.09 * hill * f);
              P.push(Math.sin(a) * R, Math.cos(a) * R, 0.75 * f * f + hill * 0.2 * f - (back ? 0.1 : 0));
            }
          for (let u = 0; u < U; u++)
            for (let q = 0; q < A; q++) {
              const o = u * (A + 1) + q,
                b = [o, o + 1, o + A + 1, o + 1, o + A + 2, o + A + 1];
              I.push(...(back ? b.reverse() : b));
            }
          g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
          g.setIndex(I);
          g.computeVertexNormals();
          return g;
        };
      for (let i = 0; i < N; i++) {
        const c = i % 2 ? '#ffd3bd' : '#ff9d92',
          a = ((i + 0.5) / N - 0.5) * SPAN,
          R = R0 * (1 - 0.14 * Math.sin(a) ** 2) * 1.09;
        k.add(rib(i, 0), c, [0, 0.42, -1.35], 1, [0, 0, 0], 'lit', 0.1);
        k.add(rib(i, 1), '#fff0e2', [0, 0.42, -1.35], 1, [0, 0, 0], 'lit', 0.1);
        dot(k, lamp, [Math.sin(a) * R, 0.42 + Math.cos(a) * R, -0.42], 0.1);
        if (i % 3 === 1) H.lamp(Math.sin(a) * R * 0.85, 0.5 + Math.cos(a) * R * 0.85, -0.2);
      }
      k.add(GEO.sph(12, 8), '#fff4e0', [0, 0.5, -1.2], [0.9, 0.42, 0.3]);
      for (const s of [-1, 1]) {
        k.add(GEO.sph(8, 6), '#ffd9c4', [s * 0.95, 0.48, -1.12], [0.42, 0.3, 0.26]);
        // a great pearl of light on each side
        const x = s * 2.2;
        c8(k, gold, [x, 0.46, 0.35], 0.2, 0.16, 0.8);
        k.add(GEO.sph(10, 7), '#fff6dc', [x, 0.74, 0.35], 0.24, undefined, 'glow', 0);
        H.lamp(x, 0.9, 0.5);
        H.block(x, 0.35, 0.24);
        // lights out over the benches
        const px = s * 3.3,
          py = H.up(px, 3);
        post(k, cream, px, py, 3, 2.7, 0.12);
        star(k, px, py + 2.85, 3, 0.17);
        H.block(px, 3, 0.13);
        lights(k, [s * 2.7, 2.2, -0.5], [px, py + 2.6, 3], 0.3, 4, 0.75, s + 1);
        blooms(k, s * 2.9, H.up(s * 2.9, 0.9) + 0.08, 0.9, 0.6, 0.9, 5, [GAY[0], '#ffffff', GAY[1]], r);
      }
      H.block(0, -1.2, 2.3, 0.24);
    },
    harbour(k, n, H) {
      const r = rng(31),
        q = 0; // the quay is flat and is the middle
      if (!n) {
        // tangled nets, a leaky dinghy turned over, one brave little flag
        // A loose mesh hung to dry between two pegs.
        for(const x of [1.78,2.92])c8(k,dark,[x,.54,.55],.048,1.08);
        const point=(u,v)=>[1.78+1.14*u,1.02-.2*Math.sin(Math.PI*u)-.74*v,.55+.3*v*v];
        for(const dir of [-1,1])for(let i=-5;i<12;i++){
          const line=[];
          for(let j=0;j<=10;j++){
            const u=(i+dir*j*.5)/6;
            if(u>=0&&u<=1)line.push(point(u,j/10));
          }
          if(line.length>1)k.tube('#457579',line,.014,4);
        }
        k.tube('#b89466',Array.from({length:13},(_,i)=>point(i/12,0)),.029,5);
        for(let i=0;i<5;i++)dot(k,'#dda873',point(.09+i*.205,0),[.078,.055,.063]);
        H.block(2.35, 0.55, 0.6);
        c8(k, dark, [2.75, 0.75, 1.5], 0.05, 1.7, 0.8, [0, 0, -0.1]);
        k.shape(coral, [[0, 0], [0.55, 0.14], [0, 0.3]], 0.02, [2.84, 1.25, 1.5], [0, 0, 0], 'lit', 0);
        weeds(k, -2.9, 0, 2.6, 7, r);
        weeds(k, 2.9, 0, -0.4, 6, r);
        return;
      }
      // drying rack with fish, coiled rope, striped buoys
      const rack = n > 1 ? -1.4 : 2.35,
        rz = n > 1 ? 3 : 0.5;
      if (n < 2) {
        for (const s of [-1, 1]) for (const e of [-1, 1]) k.lo(wood, [rack + s * 0.65, 0.75, rz + e * 0.22], 0.08, 1.6, 0.08, 0.02, [-e * 0.28, 0, 0]);
        k.lo(dark, [rack, 1.44, rz], 1.6, 0.08, 0.08, 0.02);
        for (let i = 0; i < 5; i++) {
          const x = rack - 0.52 + i * 0.26;
          b6(k, i % 2 ? '#8fc3dc' : '#f0a58a', [x, 1.14, rz], [0.07, 0.2, 0.11]);
          k.add(GEO.cone(4), i % 2 ? '#6fa6c4' : '#d9836a', [x, 0.9, rz], [0.09, 0.14, 0.05]);
        }
        H.block(rack, rz, 0.8, 0.3);
      }
      for (const [x, z] of [[-2.7, -0.7], [2.7, -1.1]]) for (let i = 0; i < 3; i++) k.t('#e6cfa0', [x, 0.07 + i * 0.1, z], 0.26 - i * 0.03, 0.22, TAU, FLAT);
      for (const [x, z, c] of [[-3.05, 1.8, coral], [3.05, 1.8, gold], [-3.05, -2, teal]]) {
        b6(k, c, [x, 0.22, z], [0.2, 0.26, 0.2]);
        c8(k, cream, [x, 0.24, z], 0.21, 0.1);
        c8(k, dark, [x, 0.52, z], 0.03, 0.2);
      }
      if (n < 2) return;
      // the fish stall under a striped awning
      const sx = 2.25,
        sz = 0.25;
      k.push(sx, q, sz);
      k.lo(wood, [0, 0.42, 0.1], 1.5, 0.84, 0.75, 0.05);
      k.lo(pale, [0, 0.88, 0.12], 1.7, 0.09, 0.95, 0.03);
      k.lo('#d8f0f6', [0, 0.95, 0.15], 1.5, 0.08, 0.7, 0.03);
      for (let i = 0; i < 6; i++) b6(k, ['#8fc3dc', '#f0a58a', '#ffd07a'][i % 3], [-0.6 + i * 0.24, 1.04, 0.15 + (i % 2) * 0.18], [0.09, 0.07, 0.2], [0, 0.3, 0]);
      for (const s of [-1, 1]) {
        k.lo(cream, [s * 0.8, 1.15, -0.4], 0.1, 2.3, 0.1, 0.03);
        k.lo(cream, [s * 0.8, 1.02, 0.55], 0.1, 2.04, 0.1, 0.03);
      }
      for (let i = 0; i < 6; i++) {
        k.lo(i % 2 ? cream : coral, [-0.8 + i * 0.32, 2.24, 0.1], 0.33, 0.07, 1.5, 0.02, [0.2, 0, 0]);
        k.add(GEO.sph(6, 4), i % 2 ? cream : coral, [-0.8 + i * 0.32, 2.08, 0.84], [0.16, 0.16, 0.04]);
      }
      paper(k, '#ffd98a', [-0.72, 1.98, 0.62], 0.9);
      k.pop();
      H.block(sx, sz + 0.1, 0.85, 0.5);
      H.lamp(sx, 1.8, sz + 0.7);
      crate(k, 2.75, 0, 1.35, 0.3, '#8fc3dc', r);
      H.block(2.75, 1.35, 0.42);
      // flags along the quay
      for (const x of [-3, 3]) post(k, cream, x, 0, 3.05, 2.9, 0.12), dot(k, gold, [x, 3, 3.05], 0.12), H.block(x, 3.05, 0.14);
      if (n < 3) return flags(k, [-3, 2.8, 3.05], [3, 2.8, 3.05], 0.3, 11);
      lights(k, [-3, 2.8, 3.05], [3, 2.8, 3.05], 0.3, 9, 0.85);
      H.lamp(0, 2.4, 3.05);
      ship(k, H);
    },
    baths(k, n, H) {
      const r = rng(77),
        big = [0, 1.7, 2, 2.1][n] || 1.15,
        dz = big * 0.8,
        stone = () => mixc('#8f8a98', '#cfc6c2', r());
      // the spring itself: stones round warm water
      const m = n ? 18 : 11;
      k.made = 4;
      for (let i = 0; i < m; i++) {
        const a = (i / m) * TAU,
          x = Math.cos(a) * (big + 0.16),
          z = Math.sin(a) * (dz + 0.16);
        if (n) k.lo(stone(), [x, 0.12 + H.up(x, z), z], 0.8, 0.46 + r() * 0.06, 0.46, 0.13, [0, -a + Math.PI / 2, 0]);
        else b6(k, stone(), [x, 0.08 + H.up(x, z), z], [0.36, 0.2 + r() * 0.12, 0.28], [0, r() * 3, 0]);
      }
      k.made = 0;
      H.water(big + 0.02, dz + 0.02, 0.25);
      if (n) H.floor(big, dz, 0.02);
      const fern = (x, z, s = 1) => {
        for (let i = 0; i < 6; i++) leaf(k, i % 2 ? '#5f9f50' : '#86b85a', [x + Math.cos(i * 1.05) * 0.22 * s, 0.24 * s + H.up(x, z), z + Math.sin(i * 1.05) * 0.18 * s], [0.26 * s, 0.05, 0.08], [0, -i * 1.05, 0.5]);
      };
      fern(-big - 0.6, 0.5);
      fern(big + 0.5, -0.6);
      // bucket and ladle
      k.push(big + 0.6, H.up(big + 0.6, 0.85), 0.85, 0, 1, 0, n ? 0 : 0.5);
      c8(k, pale, [0, 0.17, 0], 0.19, 0.34, 1.12);
      c8(k, coral, [0, 0.22, 0], 0.215, 0.05);
      k.pop();
      if (!n) {
        fern(-0.7, dz + 0.55);
        weeds(k, 1.5, 0, 1.2, 6, r);
        weeds(k, -1.7, 0, -1, 6, r);
        // a towel on a stick says it all
        c8(k, dark, [-1.65, 0.7, -0.9], 0.045, 1.5, 0.8, [0, 0, 0.06]);
        k.lo('#ff9fbd', [-1.5, 1.2, -0.88], 0.42, 0.55, 0.05, 0.02, [0, 0, 0.06]);
        k.lo(cream, [-1.5, 1.02, -0.86], 0.43, 0.08, 0.05, 0.02, [0, 0, 0.06]);
        H.block(0, 0, 1.15, 0.9, 0);
        return;
      }
      // boards to walk in on
      for (let i = 0; i < 5; i++) k.lo(mixc('#c4946a', '#e3b98a', r()), [-0.72 + i * 0.36, 0.12, dz + 0.85], 0.34, 0.12, 1, 0.03);
      if (n < 2) {
        // a reed screen at the back
        for (const x of [-1.8, -0.6, 0.6, 1.8]) post(k, dark, x, 0, -dz - 0.75, 1.55, 0.1);
        for (let i = 0; i < 13; i++) k.lo(mixc('#d9b878', '#efd9a0', r()), [-1.74 + i * 0.29, 0.75, -dz - 0.75], 0.27, 1.3 + r() * 0.12, 0.06, 0.02);
        k.lo('#ff9fbd', [0.9, 1.3, -dz - 0.68], 0.45, 0.5, 0.06, 0.02);
        H.block(0, -dz - 0.75, 2, 0.1);
        return;
      }
      // the bathhouse
      const hz = -dz - 1.55,
        up2 = n > 2;
      k.lo('#d9cfc6', [0, 0.12, hz], 4.5, 0.34, 1.7, 0.08);
      k.lo('#fff4dc', [0, 1.15, hz], 4, 1.9, 1.3, 0.06);
      for (const x of [-2, -0.75, 0.75, 2]) k.lo(dark, [x, 1.15, hz + 0.64], 0.13, 1.95, 0.13, 0.03);
      for (const s of [-1, 1]) {
        k.lo(lamp, [s * 1.38, 1.25, hz + 0.63], 0.98, 1, 0.06, 0.02, undefined, 'win', 0);
        for (const q of [-0.25, 0, 0.25]) k.lo(dark, [s * 1.38 + q, 1.25, hz + 0.68], 0.045, 1, 0.04, 0.01);
        k.lo(dark, [s * 1.38, 1.25, hz + 0.68], 0.98, 0.05, 0.04, 0.01);
      }
      // door curtain
      k.lo('#ffca80', [0, 1.02, hz + 0.63], 1.36, 1.65, 0.05, 0.02, undefined, 'win', 0);
      for (let i = 0; i < 3; i++) k.lo(coral, [-0.44 + i * 0.44, 1.45, hz + 0.72], 0.42, 0.82, 0.04, 0.02, [0.05, 0, 0]);
      for (let i = 0; i < 3; i++) k.lo(cream, [0, 1.36 + i * 0.13, hz + 0.76], [0.5, 0.36, 0.2][i], 0.05, 0.03, 0.01);
      const hip = (y, w, d, h, c) => {
        // a roof with lifted corners
        const g = new THREE.CylinderGeometry(0.5, 1, 1, 24, 4, true),
          p = g.attributes.position;
        for (let j = 0; j < p.count; j++) {
          const a = Math.atan2(p.getZ(j), p.getX(j)),
            u = p.getY(j) + 0.5,
            sq = 1 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))),
            o = 1 - u,
            corner = (sq - 1) / 0.414;
          p.setXYZ(j, Math.cos(a) * sq * lerp(w * 0.62, w, o ** 1.5), y + u ** 0.85 * h + corner ** 2 * o * o * 0.28, Math.sin(a) * sq * lerp(0.06, d, o ** 1.35));
        }
        g.computeVertexNormals();
        k.made = 2;
        k.add(g, c, [0, 0, hz], 1, [0, 0, 0], 'lit', 0.25);
        k.made = 0;
        k.lo('#6a4a44', [0, y - 0.02, hz], w * 1.86, 0.08, d * 1.86, 0.03);
        k.lo(mixc(c, '#ffffff', 0.25), [0, y + h, hz], w * 1.3, 0.16, 0.2, 0.06);
        for (const s of [-1, 1]) dot(k, gold, [s * w * 0.66, y + h + 0.08, hz], 0.12);
      };
      hip(2.1, 2.6, 1.3, 0.85, '#4f8f9c');
      if (up2) {
        k.lo('#fff4dc', [0, 3.15, hz], 2.1, 0.8, 0.85, 0.04);
        for (const x of [-0.7, 0, 0.7]) k.lo(lamp, [x, 3.17, hz + 0.42], 0.48, 0.42, 0.05, 0.02, undefined, 'win', 0);
        for (const x of [-1.02, -0.35, 0.35, 1.02]) k.lo(dark, [x, 3.15, hz + 0.44], 0.09, 0.8, 0.07, 0.02);
        hip(3.52, 1.65, 0.95, 0.75, coral);
      }
      c8(k, '#a96d5c', [1.55, 3, hz - 0.3], 0.17, 1.4);
      c8(k, '#8a5a4c', [1.55, 3.7, hz - 0.3], 0.23, 0.14);
      H.block(0, hz, 2.1, 0.8);
      for (const s of [-1, 1]) paper(k, '#ff9a7a', [s * 0.75, 2.05, hz + 0.95], 1.15);
      H.lamp(0, 1.8, hz + 1.2);
      if (!up2) return;
      // lanterns by the water, a bamboo spout, golden fruit bobbing
      for (const s of [-1, 1]) {
        const x = s * (big + 0.5),
          z = dz * 0.55 + 0.75;
        k.lo('#b9aeb4', [x, 0.3, z], 0.24, 0.7, 0.24, 0.05);
        k.lo(lamp, [x, 0.78, z], 0.3, 0.3, 0.3, 0.06, undefined, 'glow', 0);
        k.add(GEO.cone(6), '#8f8a98', [x, 1.06, z], [0.4, 0.26, 0.4]);
        H.block(x, z, 0.2);
        H.lamp(x, 0.8, z);
      }
      for (let i = 0; i < 4; i++) c8(k, i % 2 ? '#8cb85a' : '#a6cf6a', [-big - 0.55, 0.55 + i * 0.28, -0.8], 0.09, 0.27, 0.94);
      c8(k, '#a6cf6a', [-big - 0.1, 1.2, -0.72], 0.08, 1, 1, [0, -0.15, 1.35]);
      c8(k, '#e8fbff', [-big + 0.36, 0.68, -0.65], 0.055, 0.9, 1);
      for (let i = 0; i < 6; i++) dot(k, i % 2 ? '#ffc23d' : '#ff9a3c', [Math.cos(i * 2.2) * big * 0.62, 0.27, Math.sin(i * 2.2) * dz * 0.62], 0.11);
    },
    lens(k, n, H) {
      // the lamp room is 7.25 up; the rest stands by the path where you can see it
      const r = rng(6),
        ring = (m, rad, fn) => {
          for (let i = 0; i < m; i++) fn(Math.cos((i * TAU) / m) * rad, Math.sin((i * TAU) / m) * rad, (i * TAU) / m, i);
        };
      if (!n) {
        // boards over the cracked panes
        for (const [a, t] of [[1.1, 0.3], [1.9, -0.25], [2.5, 0.12]]) k.lo(wood, [Math.cos(a) * 0.8, 7.2, Math.sin(a) * 0.8], 0.66, 0.24, 0.07, 0.02, [0, Math.PI / 2 - a, t]);
        // the old lens, waiting in its crate
        k.push(...H.near(-1.95, 3.1), 0.3);
        k.lo(wood, [0, 0.25, 0], 0.95, 0.5, 0.75, 0.04);
        for (let i = 0; i < 6; i++) k.add(GEO.cone(4), '#f0d890', [-0.35 + i * 0.14, 0.55, (r() - 0.5) * 0.4], [0.05, 0.3, 0.05], [r() - 0.5, 0, r() - 0.5]);
        k.t('#c9a24a', [0, 0.72, 0], 0.32, 0.16, TAU, [0, 0.3, 0.2]);
        c8(k, '#bfe6ea', [0, 0.72, 0], 0.28, 0.1, 1, [Math.PI / 2, 0, 0.2]);
        k.pop();
        H.block(-1.95, 3.1, 0.5);
        return;
      }
      // brass rings and a round eye of glass on each side of the lamp
      for (const y of [6.72, 7.8]) k.t('#d9a441', [0, y, 0], 0.76, 0.1, TAU, FLAT);
      for (let i = 0; i < (n > 1 ? 4 : 2); i++) {
        k.push(0, 7.25, 0, (i * Math.PI) / (n > 1 ? 2 : 1) + 0.2);
        c8(k, '#d9a441', [0, 0, 0.74], 0.43, 0.1, 1, FLAT);
        b6(k, '#fff6d0', [0, 0, 0.76], [0.36, 0.36, 0.16], undefined, 'glow', 0);
        k.pop();
      }
      // the plinth by the path: first a mended step with pots, then a small lens of its own
      k.push(...H.near(-1.95, 3.1), 0.2);
      c8(k, '#d9cfc6', [0, 0.14, 0], 0.56, 0.3, 0.9);
      c8(k, '#e9e2d6', [0, 0.5, 0], 0.3, 0.5, 0.85);
      if (n < 2) blooms(k, 0, 0.82, 0, 0.45, 0.45, 7, [coral, '#ffffff'], r);
      else {
        k.t('#d9a441', [0, 1.22, 0], 0.42, 0.13, TAU, [0, 0, 0]);
        b6(k, n > 2 ? '#fff2b8' : '#cfeff2', [0, 1.22, 0], [0.38, 0.38, 0.14], undefined, 'glow', 0.15);
        ring(8, 0.42, (x, y) => dot(k, '#ffe7a8', [x, 1.22 + y, 0], 0.06));
      }
      k.pop();
      H.block(-1.95, 3.1, 0.5);
      const step = H.near(-1.95, 3.1);
      // flowers on both sides of the door, more every time
      for (const [x, z, w] of [[-1.35, 2.15, 0.7], [0.95, 2.05, 0.8], [2.3, 2.3, 0.9]].slice(0, n + 1)) blooms(k, x, H.up(x, z) + 0.08, z, w, 0.5, 5 + n, [coral, '#ffffff', gold], r);
      if (n > 1) H.lamp(step[0], step[1] + 1.2, step[2] + 0.3);
      if (n < 2) return;
      // lanterns round the gallery and along the path
      ring(8, 1.62, (x, z, a, i) => paper(k, GAY[i % 5], [x, 6.62, z], 0.95));
      for (const [x, z] of [[0.95, 2.6], [1.1, 4.3], [-2.6, 4.9]]) {
        const p = H.near(x, z);
        k.push(...p);
        k.lo('#c4b9b6', [0, 0.24, 0], 0.26, 0.5, 0.26, 0.05);
        k.lo(lamp, [0, 0.62, 0], 0.26, 0.28, 0.26, 0.06, undefined, 'glow', 0);
        k.add(GEO.cone(6), coral, [0, 0.88, 0], [0.32, 0.24, 0.32]);
        k.pop();
        H.block(x, z, 0.2);
        H.lamp(p[0], p[1] + 0.65, p[2]);
      }
      if (n < 3) return;
      // garlands from the tower to two poles, like a tent of lights over the door
      for (const s of [-1, 1]) {
        const p = H.near(s * 2.7 - 0.3, 4.4);
        c8(k, cream, [p[0], p[1] + 1.4, p[2]], 0.07, 2.9);
        star(k, p[0], p[1] + 3, p[2], 0.19);
        lights(k, [s * 0.8, 4.75, 0.85], [p[0], p[1] + 2.8, p[2]], 0.35, 7, 1, s + 1);
        H.block(p[0], p[2], 0.14);
      }
      // a crown of light: a great star on the roof, and a string of lights winding all the way down
      star(k, 0, 9.55, 0, 0.62);
      ring(6, 0.98, (x, z, a, i) => k.add(GEO.cone(4), ['#9fe6ff', '#ffc4ea', '#fff0a8'][i % 3], [x, 7.35, z], [0.13, 0.62, 0.13], undefined, 'glow', 0));
      const P = [];
      for (let i = 0; i <= 54; i++) {
        const u = i / 54,
          a = 0.6 + u * TAU * 3.25,
          y = 6.05 - u * 5.2,
          q = 1.06 + 0.5 * Math.max(0, 1 - y / 5.5) ** 1.6;
        P.push(new THREE.Vector3(Math.cos(a) * q, y, Math.sin(a) * q));
        if (i % 2) k.add(GEO.sph(4, 2), GAY[(i >> 1) % 5], [P[i].x * 1.05, y - 0.07, P[i].z * 1.05], 0.11, undefined, 'glow', 0);
      }
      k.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), 60, 0.022, 3), '#6a5148', [0, 0, 0], 1, [0, 0, 0], 'lit', 0);
      H.lamp(0.2, 3.4, 1.6);
    },
  };
  // a five-pointed star that shines
  let starG = null;
  function star(k, x, y, z, s) {
    if (!starG) {
      const h = new THREE.Shape();
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * TAU + Math.PI / 2,
          q = i % 2 ? 0.52 : 1;
        i ? h.lineTo(Math.cos(a) * q, Math.sin(a) * q) : h.moveTo(Math.cos(a) * q, Math.sin(a) * q);
      }
      starG = new THREE.ExtrudeGeometry(h, { depth: 0.3, bevelEnabled: false }).translate(0, 0, -0.15);
    }
    k.add(starG, '#ffdf7a', [x, y, z], s, [0, 0, 0], 'glow', 0.12);
  }
  function lanternTree(k, H, x, y, z) {
    // the heart of the lit town: three rings of arms, a lantern on each
    c8(k, '#c4b9b6', [0, 0.16, 0], 0.62, 0.34, 0.9);
    c8(k, iron, [0, 0.45, 0], 0.26, 0.3, 0.6);
    c8(k, iron, [0, 2.4, 0], 0.09, 4.2, 0.6);
    let i = 0;
    for (const [h, q, m, a0] of [[2.35, 0.95, 5, 0.3], [3.15, 0.68, 4, 0.8], [3.85, 0.42, 3, 0.2]])
      for (let j = 0; j < m; j++) {
        const a = a0 + (j / m) * TAU,
          c = Math.cos(a),
          s = Math.sin(a);
        k.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, h, 0], [c * q * 0.5, h + 0.24, s * q * 0.5], [c * q, h + 0.06, s * q]].map((p) => new THREE.Vector3(...p))), 5, 0.03, 4), iron);
        paper(k, GAY[i++ % 5], [c * q, h + 0.07, s * q], 1.15);
      }
    star(k, 0, 4.75, 0, 0.32);
    const r = rng(3);
    for (let j = 0; j < 9; j++) leaf(k, j % 2 ? green : '#5a9f50', [Math.cos(j * 0.7) * 0.42, 0.4, Math.sin(j * 0.7) * 0.42], [0.18, 0.14, 0.17]), dot(k, GAY[j % 5], [Math.cos(j * 0.7 + 0.3) * 0.5, 0.48 + r() * 0.08, Math.sin(j * 0.7 + 0.3) * 0.5], 0.08);
    H.lamp(x, 2.4 + y, z + 0.5);
    H.lamp(x + 0.8, 3.2 + y, z + 1.4);
  }
  // a sailing ship at rest beyond the quay, dressed in lights
  function ship(k, H) {
    k.push(0.5, -0.95, -8.6, 0.06);
    const g = new THREE.CylinderGeometry(1, 0.62, 1, 22, 4),
      p = g.attributes.position;
    for (let j = 0; j < p.count; j++) {
      const u = p.getY(j) + 0.5,
        a = Math.atan2(p.getZ(j), p.getX(j)),
        q = Math.hypot(p.getX(j), p.getZ(j)),
        bow = Math.cos(a) * q;
      p.setXYZ(j, bow * 4 * (1 + 0.12 * u), u * 1.55 - 0.3 + u * bow * bow * 0.55, Math.sin(a) * q * 1.15 * (1 - 0.3 * bow * bow));
    }
    g.computeVertexNormals();
    k.made = 3;
    k.add(g, '#b0563f', [0, 0, 0]);
    k.made = 0;
    for (let i = 0; i <= 16; i++) {
      const a = (i / 16) * Math.PI,
        x = Math.cos(a);
      k.lo(cream, [x * 4.5, 1.42 + x * x * 0.55, Math.sin(a) * 1.18 * (1 - 0.3 * x * x)], 0.75, 0.13, 0.13, 0.04, [0, 0, x * 0.22]);
      if (i % 3 === 1) c8(k, lamp, [x * 3.95, 0.82 + x * x * 0.3, Math.sin(a) * 1.14 * (1 - 0.24 * x * x)], 0.17, 0.08, 1, FLAT, 'glow', 0);
    }
    k.lo('#e9c795', [-2.7, 2.05, -0.1], 1.7, 1, 1.3, 0.1);
    k.lo(coral, [-2.7, 2.62, -0.1], 2, 0.16, 1.6, 0.06);
    for (const x of [-3.1, -2.3]) k.lo(lamp, [x, 2.1, 0.57], 0.36, 0.4, 0.05, 0.03, undefined, 'win', 0);
    const sail = (x, y, w, h, c) => {
      const s = new THREE.PlaneGeometry(1, 1, 5, 4),
        q = s.attributes.position;
      for (let j = 0; j < q.count; j++) {
        const u = q.getX(j),
          v = q.getY(j) + 0.5;
        q.setXYZ(j, x + u * w * (1 - v * 0.24), y + v * h, 0.18 + Math.cos(u * 2.7) * Math.sin(0.35 + v * 2.5) * 0.55);
      }
      s.computeVertexNormals();
      k.add(s, c, [0, 0, 0], 1, [0, 0, 0], 'lit', 0.08);
      k.lo(dark, [x, y + h, 0.2], w * 0.86, 0.1, 0.1, 0.03);
      k.lo(dark, [x, y, 0.2], w * 1.08, 0.1, 0.1, 0.03);
    };
    for (const [x, h] of [[-0.6, 7.2], [2.2, 6.3]]) {
      c8(k, dark, [x, h / 2 + 0.8, 0], 0.13, h, 0.6);
      sail(x, 2.5, 2.5, 1.9, x > 0 ? '#ffe1c9' : '#fff6e4');
      sail(x, 4.75, 1.9, 1.5, x > 0 ? '#fff6e4' : '#ffd9c0');
      star(k, x, h + 1.02, 0, 0.24);
    }
    lights(k, [-4.4, 2.6, 0.2], [-0.6, 7.9, 0.2], -0.15, 8, 0.95);
    lights(k, [-0.6, 7.9, 0.2], [2.2, 7, 0.2], 0.4, 4, 0.95, 2);
    lights(k, [2.2, 7, 0.2], [5.6, 2.6, 0], -0.1, 7, 0.95, 1);
    c8(k, dark, [5, 2.4, 0], 0.09, 2.2, 0.6, [0, 0, -1.15]);
    k.pop();
    H.lamp(0, 1.4, -7);
    H.lamp(-2.6, 1.4, -7.2);
  }

  /* ---------- putting a place into the world ---------- */
  const v = new THREE.Vector3();
  let water = null;
  const waterMat = () =>
    (water ||= patch(new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.9, depthWrite: false }), {
      rim: 0,
      extra(s) {
        // slow rings of light on warm water
        s.fragmentShader = s.fragmentShader.replace(
          '#include <opaque_fragment>',
          `{ float a=sin(vWP.x*5.+uTime*.9+sin(vWP.z*4.-uTime*.6)*1.4)*sin(vWP.z*6.-uTime*.7+sin(vWP.x*3.+uTime*.5)*1.6); outgoingLight+=vec3(.22,.24,.2)*smoothstep(.55,.95,a); }
          #include <opaque_fragment>`,
        );
      },
      hot: 1,
    }));
  // thin boards need no rounded edges: a quarter of the triangles
  const slim = (k) => {
    k.lo = (c, p, w, h, d, rad = 0.04, r, b, ao) => k.add(GEO.box(w, h, d, rad, rad > 0.045 && Math.min(w, h, d) > 0.15 ? 2 : 1), c, p, 1, r, b, ao);
    const T = {};
    k.t = (c, p, R, tube, arc, r, b) => k.add((T[tube] ||= new THREE.TorusGeometry(1, tube, 4, 14)), c, p, R, r, b);
    return k;
  };
  // everything one place consists of; with `model` only its picture is wanted, drawn round 0,0
  function make(id, n, model) {
    const S = SITES[id],
      [x, z] = S.mid,
      quay = id === 'harbour',
      y = quay ? World.QUAY.y + 0.02 : id === 'bridge' ? 0 : World.height(x, z),
      ry = id === 'lens' ? World.PLACES.light[2] : 0,
      s = Math.sin(ry),
      c = Math.cos(ry),
      k = slim(new Kit()).push(x, y, z, ry),
      M = k.m.clone(),
      o = { n, x, y, z, blocks: [], lamps: [], floor: null, g: null, wet: null },
      up = (a, b) => World.height(x + a * c + b * s, z - a * s + b * c) - y;
    DRAW[id](k, n, {
      y,
      up,
      near: (a, b) => [a, up(a, b), b],
      lamp: (a, b, d) => o.lamps.push(v.set(a, b, d).applyMatrix4(M).toArray()),
      block: (a, b, w, d, r = 0) => o.blocks.push([x + a * c + b * s, z - a * s + b * c, w, ...(d ? [d, ry + r] : [])]),
      floor: (w, d, h) => (o.floor = [x, z, w, d, y + h]),
      water(w, d, h) {
        const g = new THREE.CircleGeometry(1, 28).rotateX(-Math.PI / 2).scale(w, 1, d).translate(x, y + h, z),
          C = [];
        for (let i = 0; i < g.attributes.position.count; i++) C.push(...col(i ? '#58bfc9' : '#a8ece4').toArray());
        g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
        o.wet = new THREE.Mesh(g, waterMat());
        o.wet.renderOrder = -0.5; // before the steam
      },
    });
    if (!model) {
      const [sx, sz] = S.sign;
      if (n < 3 && signed(id)) {
        // the post of the picture sign; its face is drawn by faces()
        const h = quay ? World.QUAY.y : World.height(sx, sz);
        k.st = [];
        k.m = new THREE.Matrix4();
        k.push(sx, h, sz, 0, 1, -0.12);
        k.lo(dark, [0, 0.42, -0.05], 0.13, 0.95, 0.11, 0.03);
        k.add(GEO.cyl(1, 14), wood, [0, 1.16, -0.03], [0.5, 0.09, 0.5], FLAT);
        leaf(k, green, [0.17, 0.05, 0.03], [0.17, 0.11, 0.13]);
        k.pop();
      }
    }
    const g = (o.g = k.mesh());
    if (o.wet) g.add(o.wet);
    // leave room round each mesh for the curve of the world, then let the camera skip what it cannot see
    for (const m of g.children) m.geometry.computeBoundingSphere(), (m.geometry.boundingSphere.radius += 3);
    return o;
  }
  const signBlock = {};
  function put(id, n) {
    const old = st[id];
    if (old) {
      World.scene.remove(old.g);
      old.g.traverse((q) => q.geometry?.dispose());
      World.blocks = World.blocks.filter((b) => !old.blocks.includes(b));
      World.lamps = World.lamps.filter((b) => !old.lamps.includes(b));
    }
    const o = (st[id] = make(id, n));
    o.sign = signed(id);
    if (n < 3 && o.sign) o.blocks.push((signBlock[id] ||= [...SITES[id].sign, 0.16]));
    World.blocks.push(...o.blocks);
    World.lamps.push(...o.lamps);
    World.scene.add(o.g);
    town[id] = n;
    if (id === 'orchard') grow(GROWN[n]);
    if (id === 'lens') World.beam = [0.3, 0.7, 1.1, 1.7][n];
    floors = Object.values(st).filter((q) => q.floor).map((q) => q.floor);
    World.towned = (World.towned || 0) + 1;
    World.lit = 0; // shade at its foot and pools of light are painted again
    faces.stale = 1;
  }
  // a picture sign stands only where you can build soon
  let signs = null;
  const signed = (id) => !signs || signs(id);
  // show the stages of a saved town; what is being built just now waits for its big moment
  function setTown(t = {}, near = null) {
    let any = 0;
    signs = near;
    for (const id in SITES) {
      const n = clamp(t[id] | 0, 0, 3);
      if ((st[id] && st[id].n === n && (n > 2 || st[id].sign === signed(id))) || show?.id === id) continue;
      put(id, n);
      any = 1;
    }
    if (any) World.halos();
    return any;
  }

  /* ---------- for the rest of the world ---------- */
  let floors = [];
  // raised floors and the bottom of the bath
  const floor = (x, z) => {
    for (const f of floors) if (((x - f[0]) / f[2]) ** 2 + ((z - f[1]) / f[3]) ** 2 < 1) return f[4];
    return null;
  };
  // places where nothing may be planted
  const room = (x, z, r) => {
    for (const id in SITES) {
      const S = SITES[id];
      if (S.room && Math.hypot(x - S.mid[0], z - S.mid[1]) < S.room + r) return true;
      if (Math.hypot(x - S.sign[0], z - S.sign[1]) < 0.35 + r) return true;
    }
    // the benches before the stage, the bathhouse, the glasshouse way in, the orchard
    return (Math.abs(x - 37.4) < 4.3 + r && z > 6 && z < 14 + r) || (Math.abs(x + 26.6) < 2.7 + r && z > -10.2 - r && z < -3.2 + r) || (Math.abs(x + 28.4) < 4.8 + r && z > -2.2 - r && z < 2.7 + r) || (Math.abs(x - 17.8) < 0.8 + r && z > -1.8 && z < 3);
  };
  // where no grass may poke through: floors, beds and basins that come sooner or later, and the foot of every sign
  const bare = (x, z) =>
    Object.values(SITES).some((S) => Math.hypot(x - S.sign[0], z - S.sign[1] - 0.3) < 0.75) || Math.hypot(x - 10.6, z - 10.6) < 2.3 || Math.hypot((x - 37.4) / 2.75, (z - 6.4) / 1.75) < 1 || (Math.abs(x + 26.6) < 2.3 && z > -9.8 && z < -3.7);
  function grow(s) {
    for (const t of grown) {
      t.s = s * t.full;
      t.off = town.orchard ? 0 : 1; // no fruit on a sapling
      World.leanTree?.(t, 0, 0);
    }
  }
  const plant = (add) => {
    grown = TREES.map(([k, x, z], i) => add(k, x, z, 1, { full: 1 + (i % 2) * 0.08, off: 1, fruit: 1 }));
    grow(GROWN[town.orchard || 0]);
  };

  /* ---------- the picture signs: what is needed, and a ring that fills ---------- */
  const NEED = {}; // id -> what is drawn now
  const faces = { m: null, c: null, t: 0, stale: 1 };
  const nextCost = (id) => PROJECTS.find((p) => p.id === id).stages[town[id] || 0];
  function drawFace(i, id) {
    const p = PROJECTS.find((p) => p.id === id),
      open = api.open(p),
      cost = nextCost(id),
      // the thing you are furthest from having enough of; coins only when nothing else is short
      mats = Object.keys(cost).filter((k) => k !== 'coins' && cost[k]),
      short = mats.map((k) => [k, Math.min(1, api.have(k) / cost[k])]).sort((a, b) => a[1] - b[1])[0],
      coins = Math.min(1, api.have('coins') / cost.coins),
      kind = short && (short[1] < 1 || coins >= 1) ? short[0] : 'coin',
      v = open ? Math.floor(api.paid(cost) * 40) / 40 : 0,
      key = [open, kind, v, town[id]].join();
    if (NEED[id] === key) return 0;
    NEED[id] = key;
    const g = faces.c;
    g.save();
    g.translate((i % 4) * 128 + 64, (i >> 2) * 128 + 64); // four in a row, three rows
    g.beginPath();
    g.rect(-64, -64, 128, 128);
    g.clip();
    g.clearRect(-64, -64, 128, 128);
    g.lineJoin = g.lineCap = 'round';
    el(g, 0, 0, 60, 60, '#fff6de');
    if (open) {
      const ring = (c, a, w) => {
        g.beginPath();
        g.arc(0, 0, 50, -Math.PI / 2, -Math.PI / 2 + TAU * a);
        g.strokeStyle = c;
        g.lineWidth = w;
        g.stroke();
      };
      ring('#d9c49a', 1, 15);
      if (v > 0.01) ring(v >= 1 ? '#ffb81f' : '#3f9f6a', v, 13);
      g.scale(1.85, 1.85);
      ICON[v >= 1 ? 'p-' + id : kind](g);
    } else {
      g.globalAlpha = 0.5;
      g.scale(1.9, 1.9);
      g.translate(0, -4);
      ICON['p-' + id](g);
      g.globalAlpha = 1;
      g.translate(0, 4);
      rr(g, -15, 7, 30, 17, 8, '#1f4657');
      g.fillStyle = '#fff';
      g.font = '15px "Yusei Magic","Kiwi Maru",sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(p.lv, 0, 16);
    }
    g.restore();
    return 1;
  }
  function paintFaces() {
    const ids = Object.keys(SITES);
    if (!faces.m) {
      const c = document.createElement('canvas');
      c.width = 512;
      c.height = 384;
      faces.c = c.getContext('2d');
      const t = (faces.tex = new THREE.CanvasTexture(c));
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 4;
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(ids.length * 12), 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(ids.flatMap(() => [0, 0.12, 0.99, 0, 0.12, 0.99, 0, 0.12, 0.99, 0, 0.12, 0.99]), 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(ids.flatMap((_, i) => [[0, 0], [1, 0], [1, 1], [0, 1]].flatMap(([a, b]) => [((i % 4) + a) / 4, 1 - ((i >> 2) + 1 - b) / 3])), 2));
      g.setIndex(ids.flatMap((_, i) => [0, 1, 2, 0, 2, 3].map((q) => q + i * 4)));
      faces.m = new THREE.Mesh(g, patch(new THREE.MeshLambertMaterial({ map: t, alphaTest: 0.5 }), { rim: 0, sign: 1 }));
      faces.m.frustumCulled = false;
      World.scene.add(faces.m);
    }
    if (faces.stale) {
      faces.stale = 0;
      const P = faces.m.geometry.attributes.position;
      ids.forEach((id, i) => {
        const [x, z] = SITES[id].sign,
          y = World.y(x, z),
          h = st[id]?.n > 2 || !st[id]?.sign ? 0 : 0.5;
        [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b], j) => P.setXYZ(i * 4 + j, x + a * h, y + 1.15 + b * h * 0.99, z + 0.05 - (1.15 + b * h) * 0.12));
      });
      P.needsUpdate = true;
    }
    let any = 0;
    ids.forEach((id, i) => (st[id]?.n ?? 0) < 3 && st[id]?.sign && (any |= drawFace(i, id)));
    if (any) faces.tex.needsUpdate = true;
  }

  /* ---------- building: a cloth goes over it, hammering underneath, and off it comes ---------- */
  let show = null, // { id, n, t, hits, done }
    tarp = null;
  const HITS = [0.55, 0.88, 1.21, 1.54],
    REVEAL = 1.9,
    LONG = 3;
  function cloth() {
    const g = new THREE.SphereGeometry(1, 24, 9, 0, TAU, 0, Math.PI / 2).toNonIndexed(),
      p = g.attributes.position,
      C = [],
      T = [],
      a = col('#f4b8a4'),
      b = col(cream);
    for (let i = 0; i < p.count; i += 3) {
      // whole stripes: colour by the middle of the triangle
      const t = Math.atan2(p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2), p.getX(i) + p.getX(i + 1) + p.getX(i + 2)),
        c = Math.floor((t / TAU) * 24 + 0.01) & 2 ? a : b;
      for (let j = 0; j < 3; j++) {
        const x = p.getX(i + j),
          y = p.getY(i + j),
          z = p.getZ(i + j),
          an = Math.atan2(z, x),
          f = 1 + (1 - y) ** 2 * 0.1 * Math.sin(an * 8);
        p.setXYZ(i + j, x * f, Math.max(0, y - 0.0) ** 0.8, z * f);
        C.push(c.r * (0.7 + y * 0.3), c.g * (0.7 + y * 0.3), c.b * (0.75 + y * 0.25));
        T.push(x * 400, y * 400, z * 400, 1);
      }
    }
    // round, though every stripe has corners of its own
    const N = g.attributes.normal;
    for (let i = 0; i < p.count; i++) {
      const l = Math.hypot(p.getX(i), p.getY(i), p.getZ(i)) || 1,
        f = 0.18 * Math.cos(Math.atan2(p.getZ(i), p.getX(i)) * 8);
      N.setXYZ(i, p.getX(i) / l - p.getZ(i) * f, p.getY(i) / l, p.getZ(i) / l + p.getX(i) * f);
    }
    g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
    g.setAttribute('aT', new THREE.Int16BufferAttribute(T, 4));
    const m = new THREE.Mesh(g, MAT.folk);
    m.frustumCulled = false;
    m.castShadow = true;
    World.scene.add(m);
    return m;
  }
  function raise(id, done) {
    const n = clamp(api.town()[id] | 0, 0, 3),
      y = api.you(),
      S = SITES[id];
    if (show) finish();
    y.ry = Math.atan2(S.tarp[0] - y.x, S.tarp[1] - y.z);
    show = { id, n, t: 0, hits: 0, out: 0, done, who: api.pals().filter((b) => Math.hypot(b.x - S.mid[0], b.z - S.mid[1]) < 13) };
    if (api.calm) return finish();
    const [sx,sz]=S.sign;
    const dir=y.x<=sx?1:-1;
    const b=show.builder=api.builder(sx+dir*1.7,sz+.44);
    b.ry=-dir*1.4;
    show.side=dir;
    gesture(y, 'hammer', REVEAL - 0.1);
    for (const b of show.who) if (!b.L?.stop?.wade) b.wait = Math.max(b.wait || 0, LONG);
  }
  const tarpY = (S) => (S.tarp[2] || 0) + (st[show.id]?.y ?? 0);
  function reveal() {
    const S = SITES[show.id],
      [x, z, , w, h, d] = S.tarp,
      y0 = tarpY(S);
    show.out = 1;
    put(show.id, show.n);
    World.halos();
    Sound.play('bell');
    api.buzz?.(30);
    gesture(api.you(), 'cheer', 1.44);
    show.who.forEach((b, i) => {
      gesture(b, 'cheer', 1.44 + (i % 3) * 0.3);
      emote(b, ['star', 'heart', 'spark'][i % 3], 1.8);
    });
    for (let i = 0; i < 34; i++) {
      const a = i * 2.4,
        q = 0.4 + (i % 5) * 0.16;
      Life.puff('puff', x + Math.cos(a) * w * q, y0 + h * (0.55 + (i % 4) * 0.13), z + Math.sin(a) * d * q, Math.cos(a) * 1.1, 2 + (i % 3) * 0.8, Math.sin(a) * 1.1, 0.075 + (i % 3) * 0.02, 2.2, GAY[i % 5], 2.6);
    }
    for (let i = 0; i < 6; i++) Life.puff('spark', x + Math.cos(i) * w, y0 + h * 0.8, z + d * 0.6, 0, 0.6, 0, 0.32, 1.1, '#fff3b0', 0, 1);
  }
  function finish() {
    const s = show;
    if (!s) return;
    if (!s.out) reveal();
    if(s.builder)api.removeBuilder(s.builder);
    const o = st[s.id];
    o.g.scale.setScalar(1);
    o.g.position.set(0, 0, 0);
    show = null;
    if (tarp) tarp.visible = false;
    s.done?.();
  }
  let soft = 0;
  function tick(dt) {
    if (!api) return;
    if ((faces.t -= dt) < 0 || faces.stale) {
      faces.t = 0.5;
      paintFaces();
    }
    const u = api.you();
    if (!api.calm && (soft -= dt) < 0 && u) {
      soft = 0.28;
      airs(u);
    }
    if (!show) return;
    const S = SITES[show.id],
      [x, z, , w, h, d] = S.tarp,
      y0 = tarpY(S),
      was = show.t,
      t = (show.t += dt);
    if(show.builder){
      const b=show.builder;
      b.x=S.sign[0]+show.side*(1.7-smooth(0,.46,t)*.93);
      b.mv=+(t<.46);
      if(was<.46&&t>=.46){b.ry=Math.atan2(x-b.x,z-b.z);gesture(b,'hammer',REVEAL-.46)}
      if(was<REVEAL&&t>=REVEAL){b.ry=0;gesture(b,'cheer',1.45)}
      api.poseBuilder(b,dt);
    }
    tarp ||= cloth();
    tarp.visible = true;
    const down = smooth(0, 0.32, t),
      away = smooth(REVEAL, REVEAL + 0.45, t);
    let squash = 0;
    for (const q of HITS) {
      if (t > q) squash += Math.exp(-(t - q) * 13) * Math.cos((t - q) * 26) * 0.1;
      if (was <= q && t > q) {
        const c = Sound.ctx?.currentTime || 0;
        Sound.note(52 + show.hits * 2, c, 0.12, 0.2, 'triangle');
        Sound.note(83, c, 0.05, 0.05, 'square');
        api.buzz?.(12);
        for (let i = 0; i < 9; i++) {
          const a = (i / 9) * TAU + show.hits;
          Life.puff('puff', x + Math.cos(a) * w, y0 + 0.15, z + Math.sin(a) * d, Math.cos(a) * 0.9, 0.5, Math.sin(a) * 0.9, 0.27, 0.75, '#b39a7a');
        }
        for (const b of show.who) if ((show.hits + b.x) & 1) b.act || gesture(b, 'cheer', 0.72);
        show.hits++;
      }
    }
    tarp.position.set(x, y0 + (1 - down) * 2.5 + away * (h * 0.7 + 1.5), z);
    tarp.rotation.y = away * 1.4;
    const f = (0.6 + down * 0.4) * (1 - away * 0.96);
    tarp.scale.set(w * 1.12 * f * (1 + squash * 0.7), h * (0.4 + 0.6 * down) * (1 - squash) * (1 - away * 0.8), d * 1.12 * f * (1 + squash * 0.7));
    if (t > REVEAL && !show.out) reveal();
    if (show.out) {
      // up it springs
      const q = t - REVEAL,
        s = 1 + Math.exp(-q * 5) * Math.cos(q * 15) * -0.16,
        w2 = 1 + Math.exp(-q * 5) * Math.cos(q * 15) * 0.05,
        o = st[show.id],
        near = show.id === 'lamps' || show.id === 'lens' ? 0.4 : 1; // those reach far: less of it
      const sy = 1 + (s - 1) * near,
        sx = 1 + (w2 - 1) * near;
      o.g.scale.set(sx, sy, sx);
      o.g.position.set(o.x * (1 - sx), o.y * (1 - sy), o.z * (1 - sx));
    }
    if (t > LONG) finish();
  }
  // steam, sparkles on a sign that can be paid, music lights: a little at a time, only where you are
  function airs(u) {
    const near = (id, r = 15) => Math.hypot(u.x - SITES[id].mid[0], u.z - SITES[id].mid[1]) < r;
    if (near('baths')) {
      const o = st.baths;
      if (floor(u.x, u.z) !== null && u.mv) Life.puff('ring', u.x, o.y + 0.28, u.z, 0, 0, 0, 0.75, 1.1, '#ffffff', 0, 0, 1);
    }
    for (const id in SITES) {
      const [x, z] = SITES[id].sign;
      if (st[id].n < 3 && Math.random() < 0.3 && Math.hypot(u.x - x, u.z - z) < 12 && ready(id)) Life.puff('spark', x + (Math.random() - 0.5) * 0.9, World.y(x, z) + 1 + Math.random() * 0.7, z + 0.2, 0, 0.3, 0, 0.2, 0.8, '#ffe27a', 0, 1);
    }
  }
  // drawn afresh every frame by life.js: steam over the bath
  function steam(t, u, night) {
    const o = st.baths;
    if (Math.hypot(u.x - o.x, u.z - o.z) > 24) return;
    waterMat().color.setScalar(1 - night * 0.4);
    const w = [0.9, 1.5, 1.8, 1.9][o.n];
    // thin sprites come out brighter than their colour, so the grey here is white steam
    for (let i = 0; i < 9; i++) {
      const k = (t * 0.17 + i / 9) % 1,
        a = i * 2.4 + Math.floor(t * 0.17 + i / 9) * 1.7;
      Life.spark('puff', o.x + Math.cos(a) * w * 0.7 + Math.sin(t * 0.6 + i) * 0.15 + k * 0.3, o.y + 0.35 + k * 1.7, o.z + Math.sin(a) * w * 0.55, 0.4 + k * 0.7, '#747c84', 0.5 * Math.sin(k * Math.PI));
    }
  }
  const ready = (id) => api.open(PROJECTS.find((p) => p.id === id)) && api.canPay(nextCost(id));

  /* ---------- what residents do with it ---------- */
  // PLAN is life.js's list of stops; finished places come first in the evening and join the round by day
  function habits(PLAN) {
    const full = (id) => (town[id] || 0) > 2,
      half = (id) => (town[id] || 0) > 1,
      add = (who, when, s) => (PLAN[who][when] = when === 'eve' ? [s, ...PLAN[who].eve] : [...PLAN[who].day, s]);
    const play = PLAN.marlo.eve[0].does,
      snow = PLAN.hush.eve[0].does;
    if (st.stage?.n > 0) {
      const [x, z] = SITES.stage.mid,
        sing = PLAN.rory.eve[0].does;
      add('rory', 'day', { at: [x, z + 0.3, 0], secs: 60, act: 'sing', does: sing });
      add('rory', 'eve', { at: [x, z + 0.3, 0], secs: 600, act: 'sing', does: sing });
      add('iris', 'eve', { at: [x - 2.6, z + 3.2, 2.5], secs: 40, act: 'frame' });
      add('rusty', 'eve', { at: [x + 0.2, z + 3, 3.1], secs: 40, act: 'sway' });
      if (half('stage')) add('poppy', 'eve', { at: [x - 0.35, z + 5.7, 3], secs: 50, act: 'sway' });
      if (full('stage')) add('basil', 'eve', { at: [x + 1.1, z + 5.8, 3.3], secs: 50, act: 'sway' });
    }
    if (half('bandstand')) {
      const [x, z] = SITES.bandstand.mid;
      add('marlo', 'eve', { at: [x, z - 0.6, 0], secs: 600, act: 'habit', does: play });
      add('marlo', 'day', { at: [x, z - 0.6, 0], secs: 50, act: 'habit', does: play });
      if (full('bandstand')) {
        // dancing on the boards and on the grass before them
        [['burl', -1.05, 0.75], ['mabel', 1.05, 0.7], ['pell', 0.1, 3.4], ['nim', 2.4, 2.9]].forEach(([w, a, b]) => add(w, 'eve', { at: [x + a, z + b, a > 0 ? -0.5 : 0.5], secs: 70, act: 'dance' }));
      }
    }
    if (st.baths?.n > 0) {
      const { x, z } = st.baths,
        soak = (a, b, ry, secs) => ({ at: [x + a * 0.4, z + 2.4, Math.PI], wade: [x + a, z + b], turn: ry, secs, act: 'sleep', sit: 1, sink: 0.42 });
      add('bram', 'day', soak(-1, -0.45, 0.5, 45));
      if (full('baths')) add('bram', 'eve', soak(-1, -0.45, 0.5, 90)), add('thimble', 'eve', soak(0.95, -0.5, -0.5, 80));
    }
    if (half('garden')) add('nim', 'day', { at: [17.6, -2.75, 2.6], secs: 14, act: 'habit' });
    if (half('orchard')) {
      add('juniper', 'day', { at: [-28.2, 0.35, 3], secs: 12, act: 'look' });
      if (full('orchard')) add('hush', 'day', { at: [-29.6, -0.35, 0], secs: 40, act: 'habit', does: snow });
    }
    if (half('bridge')) add('mabel', 'day', { at: [-9.2, 5.35, 0], secs: 14, act: 'look' });
    if (half('harbour')) add('quill', 'day', { at: [17.75, -22.15, 3.1], secs: 18, act: 'look' });
  }

  /* ---------- the picture on the card ---------- */
  // a small model of a place at a stage: { o, look } for Pics
  function model(key) {
    const id = key.slice(0, -1),
      n = +key.slice(-1),
      o = make(id, n, true),
      g = new THREE.Group(),
      S = SITES[id];
    o.g.position.set(-o.x, -o.y, -o.z);
    g.add(o.g);
    const from = { lamps: [2.1, 2.6, 12.5], garden: [0.8, 6, 20], bridge: [1.5, 3.6, 15.5], orchard: [1.5, 4.6, 21], bandstand: [2.5, 3.6, 17.5], stage: [2, 3.4, 16.5], harbour: [1.4, 5, 19], baths: [1.4, 5.4, 18], lens: [7.4, 1.4, 19] }[id];
    if (id === 'orchard')
      TREES.forEach(([k, x, z], i) => {
        const t = World.green.tree(k, api.season(), GROWN[n] * (1 + (i % 2) * 0.08));
        t.position.set(x - o.x, World.height(x, z) - o.y, z - o.z);
        g.add(t);
      });
    if (id === 'lens') {
      const h = new THREE.Group();
      for (const m of World.houses.light.children) h.add(new THREE.Mesh(m.geometry, m.material));
      h.position.copy(o.g.position);
      g.add(h);
    }
    if (n > 2 && id === 'harbour') (from[0] = 3), (from[2] = 34);
    return { o: g, look: from, own: o.g };
  }

  const init = (o) => {
    api = o;
  };
  return {
    SITES,
    TREES,
    init,
    setTown,
    floor,
    room,
    bare,
    plant,
    raise,
    finish,
    tick,
    habits,
    steam,
    model,
    ready,
    hide: (on) => Object.values(st).forEach((o) => (o.g.visible = !on)), // for counting what they cost
    opened: (id) => !!api?.open(PROJECTS.find((p) => p.id === id)),
    make,
    get busy() {
      return !!show;
    },
    get town() {
      return town;
    },
    // where to watch the building from: [eye, look, focus]
    watch(a) {
      const S = SITES[show.id],
        u = api.you(),
        x = lerp(S.tarp[0], u.x, 0.25),
        z = S.tarp[1],
        y = st[show.id].y,
        d = S.eye[1] * clamp(0.5 / a, 0.75, 1.15);
      return [[x, y + S.eye[0] + d * 0.42 + 0.4, z + d * 0.9], [x, y + S.eye[0] + 0.3, z], [x, y, (u.z + z) / 2]];
    },
  };
})();
