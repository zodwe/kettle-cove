/* Fishing: one thumb and no hurry. Tap to cast, watch a shadow come to the float, tap when the float goes under.
   Big ones want one short tug: hold to reel, let go while they splash. A miss costs nothing, another one is always on its way.
   game.js says when (cast, press, release, tick, draw, view) and gets a call to caught(). */
const FISH = [
  // rod: comes only for a rod this good. loves: the bait it likes best (1..4), three times as keen on it. bait: comes only for bait this good.
  // sea: in the salt or not. when: only then. size: 1 small, 2 middling, 3 big (these pull). cm: smallest and biggest. pay: coins for a middling one. shade: its shadow
  { id: 'sardine', name: 'Sardine', sea: 1, size: 1, cm: [9, 18], often: 10, rod: 1, pay: 80, loves: 1, shade: 'slim' },
  { id: 'crab', name: 'Shore crab', sea: 1, size: 1, cm: [6, 14], often: 6, rod: 1, pay: 96, loves: 2, shade: 'crab' },
  { id: 'mackerel', name: 'Mackerel', sea: 1, size: 2, cm: [26, 44], often: 7, rod: 1, pay: 150, loves: 1, shade: 'fish' },
  { id: 'seahorse', name: 'Seahorse', sea: 1, size: 1, cm: [8, 17], often: 7, rod: 2, pay: 260, loves: 2, shade: 'curl', when: 'warm' },
  { id: 'flounder', name: 'Flounder', sea: 1, size: 2, cm: [22, 41], often: 7, rod: 2, pay: 220, loves: 1, shade: 'flat' },
  { id: 'puffer', name: 'Pufferfish', sea: 1, size: 2, cm: [18, 33], often: 7, rod: 2, pay: 280, loves: 2, shade: 'round' },
  { id: 'jelly', name: 'Moon jelly', sea: 1, size: 2, cm: [15, 34], often: 9, rod: 2, pay: 250, loves: 3, shade: 'jelly', when: 'night' },
  { id: 'lobster', name: 'Lobster', sea: 1, size: 2, cm: [28, 58], often: 6, rod: 3, pay: 680, loves: 2, shade: 'crab' },
  { id: 'octopus', name: 'Octopus', sea: 1, size: 3, cm: [48, 92], often: 7, rod: 3, pay: 780, loves: 3, shade: 'octo', when: 'night', bait: 1 },
  { id: 'cod', name: 'Snow cod', sea: 1, size: 3, cm: [55, 98], often: 8, rod: 3, pay: 700, loves: 2, shade: 'fish', when: 'winter', bait: 1 },
  { id: 'squid', name: 'Firefly squid', sea: 1, size: 2, cm: [20, 45], often: 5, rod: 3, pay: 660, loves: 3, shade: 'octo' },
  { id: 'tuna', name: 'Bluefin tuna', sea: 1, size: 3, cm: [110, 200], often: 6, rod: 4, pay: 1640, loves: 2, shade: 'fish' },
  { id: 'ray', name: 'Spotted ray', sea: 1, size: 3, cm: [80, 160], often: 5, rod: 4, pay: 1760, loves: 3, shade: 'flat' },
  { id: 'sunfish', name: 'Ocean sunfish', sea: 1, size: 3, cm: [90, 180], often: 6, rod: 4, pay: 1920, loves: 4, shade: 'round', when: 'warm' },
  { id: 'sword', name: 'Swordfish', sea: 1, size: 3, cm: [160, 280], often: 5, rod: 5, pay: 4400, loves: 2, shade: 'fish', bait: 2 },
  { id: 'angler', name: 'Lantern fish', sea: 1, size: 3, cm: [50, 110], often: 7, rod: 5, pay: 5000, loves: 3, shade: 'round', when: 'night', bait: 2 },
  { id: 'kettle', name: 'Kettlefish', sea: 1, size: 3, cm: [40, 66], often: 0.9, rod: 5, pay: 15000, loves: 4, shade: 'kettle', rare: 1, bait: 3 },
  { id: 'minnow', name: 'Minnow', size: 1, cm: [4, 9], often: 10, rod: 1, pay: 68, loves: 1, shade: 'slim' },
  { id: 'newt', name: 'Newt', size: 1, cm: [7, 13], often: 9, rod: 1, pay: 120, loves: 1, shade: 'newt', when: 'rain' },
  { id: 'perch', name: 'Stripy perch', size: 2, cm: [18, 38], often: 7, rod: 1, pay: 140, loves: 2, shade: 'fish' },
  { id: 'trout', name: 'Trout', size: 2, cm: [24, 46], often: 8, rod: 2, pay: 260, loves: 1, shade: 'fish' },
  { id: 'leaf', name: 'Leaf fish', size: 2, cm: [16, 29], often: 8, rod: 2, pay: 290, loves: 2, shade: 'flat', when: 'autumn' },
  { id: 'koi', name: 'Koi', size: 3, cm: [44, 78], often: 5, rod: 3, pay: 840, loves: 2, shade: 'fish', bait: 1 },
  { id: 'catfish', name: 'Old catfish', size: 3, cm: [60, 120], often: 6, rod: 3, pay: 740, loves: 1, shade: 'round' },
  { id: 'salmon', name: 'Salmon', size: 3, cm: [60, 125], often: 7, rod: 4, pay: 1660, loves: 2, shade: 'fish' },
  { id: 'moon', name: 'Moon carp', size: 3, cm: [58, 99], often: 1.6, rod: 4, pay: 6400, loves: 4, shade: 'round', when: 'night', rare: 1, bait: 2 },
  { id: 'axolotl', name: 'Axolotl', size: 2, cm: [18, 34], often: 6, rod: 5, pay: 4200, loves: 3, shade: 'newt' },
  { id: 'suntrout', name: 'Sun trout', size: 3, cm: [50, 105], often: 4, rod: 5, pay: 5400, loves: 4, shade: 'fish', bait: 3 },
];
// What else hangs on a hook. Nobody wants it.
const JUNK = [
  { id: 'j-boot', name: 'Old boot', say: 'Somebody has one cold foot.' },
  { id: 'j-can', name: 'Tin can', say: 'It’s older than the pier.' },
  { id: 'j-brolly', name: 'Umbrella', say: 'It got wet anyway.' },
  { id: 'j-sock', name: 'Stripy sock', say: 'So that’s where they go.' },
  { id: 'j-clock', name: 'Alarm clock', say: 'Still ringing.' },
  { id: 'j-duck', name: 'Rubber duck', say: 'It was fishing for you.' },
  { id: 'j-pan', name: 'Holey pan', say: 'Makes excellent drips.' },
].map((j) => ({ ...j, junk: 1, size: 1, cm: [20, 30], shade: 'round' }));

/* Every one faces +x and is about a metre long; the hand, the leap and the picture all use the same model. */
const CREATURE = (() => { // the later ones are in catches.js
  const DARK = '#33303f',
    // big shiny eyes, a blush and a small smile, on both sides
    face = (k, x, y, z, r = 0.075, lid) => {
      for (const s of [-1, 1]) {
        k.e('#fffdf6', [x, y, s * z], [r, r * 1.08, r * 0.6], undefined, 'lit', 0);
        k.e(DARK, [x + r * 0.2, y - r * 0.04, s * (z + r * 0.36)], [r * 0.66, r * 0.76, r * 0.38], undefined, 'lit', 0);
        k.e('#ffffff', [x + r * 0.36, y + r * 0.32, s * (z + r * 0.68)], r * 0.25, undefined, 'lit', 0);
        if (lid) k.e(lid, [x - r * 0.05, y + r * 0.62, s * z], [r * 1.12, r * 0.6, r * 0.78], [0, 0, -0.2], 'lit', 0);
        k.e('#ff9aa0', [x - r * 0.35, y - r * 1.35, s * (z + r * 0.05)], [r * 0.6, r * 0.36, r * 0.3], undefined, 'lit', 0);
      }
    },
    // a round body in one piece that is pale underneath, from `lo` to `hi` of its height (-1..1)
    two = (k, c, pale, p, s, lo = -0.45, hi = 0.02) => {
      const g = GEO.sph(20, 16),
        P = g.attributes.position,
        A = col(c),
        B = col(pale),
        from = k.b.lit?.c.length || 0;
      k.add(g, c, p, s, undefined, 'lit', 0);
      const C = k.b.lit.c;
      for (let i = 0; i < P.count; i++) {
        const y = P.getY(i),
          u = 1 - smooth(lo, hi, y),
          top = 0.94 + 0.1 * smooth(0.2, 1, y);
        for (let j = 0; j < 3; j++) C[from + i * 3 + j] = lerp([A.r, A.g, A.b][j], [B.r, B.g, B.b][j], u) * top;
      }
    },
    // fins: corners cut twice, so they come out soft
    soft = (P) => P.flatMap(([x, y], i) => {
      const [u, v] = P[(i + 1) % P.length];
      return [[x * 0.75 + u * 0.25, y * 0.75 + v * 0.25], [x * 0.25 + u * 0.75, y * 0.25 + v * 0.75]];
    }),
    fan = (k, c, pts, p, r, d = 0.03) => k.shape(c, soft(soft(pts)), d, p, r, 'lit', 0.02),
    TAIL = [[0, 0.05], [-0.2, 0.22], [-0.27, 0.2], [-0.19, 0], [-0.27, -0.2], [-0.2, -0.22], [0, -0.05]],
    // a plain fish: a body that thins towards the tail, a pale belly, fins
    fishy = (k, c, pale, fin, L, H, W, o = {}) => {
      two(k, c, pale, [0.06, 0, 0], [L * 0.42, H, W]);
      two(k, c, pale, [-L * 0.2, 0, 0], [L * 0.32, H * 0.66, W * 0.64], -0.75, -0.2);
      k.push(-L * 0.42, 0, 0, 0, o.tail || 1);
      fan(k, fin, TAIL, [0, 0, 0]);
      k.pop();
      fan(k, fin, [[-0.16, 0], [-0.13, 0.15], [0.02, 0.2], [0.14, 0]], [0.0, H * 0.86, 0]);
      fan(k, fin, [[-0.1, 0], [-0.12, -0.12], [0.06, 0]], [-L * 0.14, -H * 0.72, 0]);
      for (const s of [-1, 1]) fan(k, fin, [[0, 0.05], [-0.17, 0.02], [-0.19, -0.09], [0, -0.05]], [0.06, -H * 0.2, s * W * 0.98], [0, s * 0.5, 0]);
      face(k, L * 0.29, H * 0.2, W * 0.74, o.eye);
      k.e(mixc(pale, '#c0504a', 0.4), [L * 0.42 + 0.045, -H * 0.12, 0], [0.028, 0.03, 0.05], undefined, 'lit', 0);
    };
  const REST = {
    sardine(k) {
      fishy(k, '#5f9fce', '#f2fbff', '#8cc6e4', 1, 0.19, 0.13, { tail: 0.85 });
      for (let i = 0; i < 4; i++) for (const s of [-1, 1]) k.e('#2f6795', [0.1 - i * 0.13, 0.05, s * (0.125 - i * 0.012)], [0.03, 0.03, 0.016], undefined, 'lit', 0);
    },
    mackerel(k) {
      fishy(k, '#35a08e', '#f4fbf0', '#2b7f86', 1.05, 0.23, 0.16);
      for (let i = 0; i < 5; i++) k.push(0.12 - i * 0.12, 0.05, 0, 0, 1 - i * 0.075, 0, 0.35).t('#1c5a68', [0, 0, 0], [0.155, 0.19, 0.4], 0.09, Math.PI, [0, Math.PI / 2, 0], 'lit').pop();
    },
    cod(k) {
      fishy(k, '#a9c4dc', '#ffffff', '#7fa3c6', 1.15, 0.3, 0.23, { tail: 1.15, eye: 0.088 });
      for (const [x, y, z] of [[0.02, 0.2, 0.15], [-0.16, 0.14, 0.15], [-0.04, 0.06, 0.225], [-0.28, 0.06, 0.12], [0.16, 0.24, 0.1]]) for (const s of [-1, 1]) k.e('#ffffff', [x, y, s * z], [0.034, 0.034, 0.02], undefined, 'lit', 0);
      k.cap('#e8566f', [0.05, -0.02, 0], 0.001, 0.001);
      k.t('#e8566f', [0.13, -0.01, 0], [0.31, 0.25, 0.55], 0.15, TAU, [0, Math.PI / 2, 0.12]); // it came with a scarf
      k.x('#e8566f', [0.05, -0.25, 0.2], 0.1, 0.24, 0.05, 0.02, [0.25, 0, -0.2]);
    },
    trout(k) {
      fishy(k, '#b98a4e', '#fff0d2', '#e07f4c', 1.05, 0.23, 0.17);
      for (const [x, y, z] of [[0.08, 0.13, 0.13], [-0.06, 0.15, 0.12], [-0.04, 0.02, 0.16], [-0.2, 0.09, 0.11], [-0.32, 0.03, 0.08], [0.12, 0.02, 0.17]]) for (const s of [-1, 1]) k.e(x === -0.04 ? '#e8563c' : '#6b452c', [x, y, s * z], [0.03, 0.03, 0.016], undefined, 'lit', 0);
    },
    minnow(k) {
      fishy(k, '#c6d36a', '#fffbe0', '#eaa94a', 0.92, 0.17, 0.13, { tail: 0.8, eye: 0.085 });
      for (const s of [-1, 1]) k.e('#f5794a', [-0.06, 0.02, s * 0.125], [0.22, 0.022, 0.014], undefined, 'lit', 0);
    },
    koi(k) {
      fishy(k, '#fff6ea', '#ffffff', '#ffc9a6', 1.15, 0.28, 0.23, { tail: 1.25, eye: 0.08 });
      // orange patches, painted on the body itself
      const { p, c } = k.b.lit,
        o = col('#f0593a');
      for (let i = 0; i < p.length; i += 3) {
        const x = p[i],
          y = p[i + 1],
          d = Math.min(Math.hypot(x - 0.13, (y - 0.24) * 0.9), Math.hypot(x + 0.17, (y - 0.17) * 0.8), Math.hypot(x + 0.4, y - 0.05) * 1.6);
        if (Math.abs(p[i + 2]) > 0.025 && c[i] > 0.8 && c[i + 2] > 0.6 && d < 0.21) for (let j = 0; j < 3; j++) c[i + j] = lerp([o.r, o.g, o.b][j], c[i + j], smooth(0.12, 0.21, d));
      }
      for (const s of [-1, 1]) k.tube('#ffb38f', [[0.5, -0.07, s * 0.06], [0.58, -0.15, s * 0.1], [0.55, -0.22, s * 0.11]], 0.016);
    },
    moon(k) {
      fishy(k, '#5560b8', '#c9d2ff', '#8f9bf0', 1.1, 0.34, 0.24, { tail: 1.3, eye: 0.095 });
      for (const s of [-1, 1]) {
        k.t('#ffe9a0', [-0.02, 0.05, s * 0.225], 0.1, 0.28, Math.PI * 1.25, [0, 0, Math.PI * 0.45], 'glow');
        for (const [x, y, z] of [[-0.24, 0.12, 0.15], [-0.3, -0.03, 0.15], [0.12, 0.23, 0.15], [-0.13, 0.21, 0.15]]) k.e('#fff3c0', [x, y, s * z], 0.02, undefined, 'glow', 0);
      }
    },
    leaf(k) {
      // cut like a leaf, stalk and all
      fan(k, '#ef8a32', [[0.44, 0], [0.24, 0.2], [0.2, 0.13], [0.02, 0.3], [-0.04, 0.19], [-0.26, 0.24], [-0.38, 0], [-0.26, -0.24], [-0.04, -0.19], [0.02, -0.3], [0.2, -0.13], [0.24, -0.2]], [0, 0, 0], undefined, 0.12);
      k.s('#f7a83e', [0.08, 0, 0], [0.31, 0.15, 0.13], undefined, 'lit', 0);
      k.tube('#b5482a', [[-0.3, 0, 0], [-0.45, 0.02, 0], [-0.58, 0.1, 0]], 0.028);
      for (const s of [-1, 1]) {
        k.tube('#c9552c', [[0.2, 0.02, s * 0.13], [-0.1, 0, s * 0.115], [-0.36, 0, s * 0.075]], 0.013);
        for (const y of [-1, 1]) for (const x of [0, -0.16]) k.tube('#c9552c', [[x, 0, s * 0.12], [x - 0.08, y * 0.13, s * 0.085]], 0.011);
      }
      face(k, 0.24, 0.05, 0.1, 0.072);
    },
    flounder(k) {
      k.s('#c9a06a', [0, 0, 0], [0.42, 0.3, 0.1], undefined, 'lit', 0.05);
      k.s('#e8c78e', [0.02, 0, 0.03], [0.34, 0.22, 0.1], undefined, 'lit', 0);
      for (const y of [-1, 1]) for (let i = 0; i < 7; i++) k.e('#b5824e', [-0.28 + i * 0.085, y * (0.285 - Math.abs(i - 3.2) * 0.027), 0], [0.055, 0.065, 0.03]);
      fan(k, '#b5824e', TAIL, [-0.38, 0, 0], undefined, 0.05);
      for (const [x, y] of [[-0.12, 0.09], [-0.2, -0.07], [0.02, -0.12], [-0.02, 0.03]]) k.e('#a06d3e', [x, y, 0.12], [0.04, 0.036, 0.016], undefined, 'lit', 0);
      // both eyes on one side, looking surprised about it
      for (const y of [0.13, -0.01]) {
        k.e('#e8c78e', [0.24, y, 0.1], [0.08, 0.08, 0.05], undefined, 'lit', 0);
        k.e('#fffdf6', [0.25, y, 0.13], [0.064, 0.066, 0.045], undefined, 'lit', 0);
        k.e(DARK, [0.265, y, 0.162], [0.04, 0.046, 0.025], undefined, 'lit', 0);
        k.e('#ffffff', [0.277, y + 0.018, 0.182], 0.014, undefined, 'lit', 0);
      }
      k.e('#ff9aa0', [0.22, -0.12, 0.1], [0.045, 0.026, 0.02], undefined, 'lit', 0);
      k.t('#8a5636', [0.35, -0.09, 0.07], 0.04, 0.24, Math.PI, [0, 0.4, Math.PI]);
    },
    puffer(k) {
      two(k, '#ffc94f', '#fffbe6', [0, 0, 0], [0.36, 0.33, 0.33]);
      for (let i = 0; i < 26; i++) {
        const h = 1 - ((i + 0.5) / 26) * 2,
          a = i * 2.4,
          q = Math.sqrt(1 - h * h),
          x = Math.cos(a) * q,
          z = Math.sin(a) * q;
        if (x > 0.62) continue;
        k.push(x * 0.36, h * 0.33, z * 0.33, 0, 1, z * 1.55, -x * 1.55);
        k.add(GEO.cone(5), h > -0.1 ? '#e89a2c' : '#f2e2b8', [0, h < -0.5 ? -0.02 : 0.02, 0], [0.026, h < -0.5 ? -0.09 : 0.09, 0.026]);
        k.pop();
      }
      fan(k, '#ef8f35', TAIL.map(([x, y]) => [x * 0.75, y * 0.7]), [-0.33, 0, 0]);
      fan(k, '#ef8f35', [[-0.1, 0], [-0.1, 0.13], [0.04, 0]], [-0.12, 0.3, 0]);
      for (const s of [-1, 1]) fan(k, '#ef8f35', [[0, 0.07], [-0.16, 0.08], [-0.17, -0.07], [0, -0.06]], [-0.02, -0.02, s * 0.33], [0, s * 0.9, 0]);
      face(k, 0.23, 0.09, 0.2, 0.09);
      k.t('#d9775a', [0.36, -0.03, 0], [0.035, 0.03, 0.035], 0.45, TAU, [0, Math.PI / 2, 0]);
    },
    crab(k) {
      two(k, '#f0674a', '#ffc3a0', [0, 0.02, 0], [0.32, 0.2, 0.24], -0.6, -0.2);
      for (const s of [-1, 1]) {
        for (let i = 0; i < 3; i++) k.tube('#dd5238', [[s * 0.22, -0.05, 0.1 - i * 0.13], [s * (0.41 - i * 0.02), 0, 0.13 - i * 0.15], [s * (0.49 - i * 0.03), -0.17, 0.15 - i * 0.16]], 0.027);
        k.tube('#dd5238', [[s * 0.24, 0.04, 0.12], [s * 0.42, 0.1, 0.18], [s * 0.42, 0.22, 0.18]], 0.036);
        k.s('#f0674a', [s * 0.41, 0.29, 0.18], [0.12, 0.13, 0.08]);
        k.add(GEO.cone(4), '#b23c2e', [s * 0.4, 0.39, 0.19], [0.055, 0.14, 0.09], [Math.PI, 0, 0], 'lit', 0); // the gap of the claw
        k.cap('#f0674a', [s * 0.1, 0.23, 0.12], 0.024, 0.09);
        k.e('#fffdf6', [s * 0.1, 0.33, 0.13], [0.075, 0.08, 0.06], undefined, 'lit', 0);
        k.e(DARK, [s * 0.1, 0.325, 0.175], [0.046, 0.054, 0.03], undefined, 'lit', 0);
        k.e('#ffffff', [s * 0.1 + 0.018, 0.347, 0.202], 0.016, undefined, 'lit', 0);
        k.e('#ff9aa0', [s * 0.17, 0.03, 0.215], [0.045, 0.028, 0.02], undefined, 'lit', 0);
      }
      k.t('#8c2f2a', [0, 0.055, 0.236], 0.05, 0.2, Math.PI, [0.1, 0, Math.PI]);
    },
    seahorse(k) {
      k.push(0.02, 0.06, 0, 0, 1.1);
      const c = '#ff9f6a',
        q = '#ffe0b0';
      for (const [x, y, r] of [[0, 0.28, 0.13], [-0.04, 0.13, 0.1], [-0.04, 0, 0.135], [-0.02, -0.13, 0.12], [0, -0.25, 0.085], [0.03, -0.34, 0.06], [0.085, -0.4, 0.046], [0.145, -0.385, 0.038], [0.17, -0.33, 0.03], [0.135, -0.295, 0.026]]) k.s(c, [x, y, 0], [r, r * 0.86, r * 0.82], undefined, 'lit', 0.05);
      for (let i = 0; i < 4; i++) k.e(q, [0.035 + (i % 3) * 0.006, 0.05 - i * 0.075, 0], [0.085, 0.026, 0.075], undefined, 'lit', 0);
      k.cap(c, [0.17, 0.25, 0], 0.034, 0.13, [0, 0, Math.PI / 2 - 0.12]);
      k.e(q, [0.27, 0.24, 0], [0.026, 0.045, 0.045], undefined, 'lit', 0);
      for (let i = 0; i < 4; i++) k.k('#ff6f7f', [-0.09 - i * 0.022, 0.41 - i * 0.085, 0], 0.03, 0.1, [0, 0, 0.5 + i * 0.3]);
      fan(k, '#ff6f7f', [[0, 0.1], [-0.16, 0.12], [-0.2, 0], [-0.15, -0.1], [0, -0.08]], [-0.14, 0, 0]);
      face(k, 0.045, 0.31, 0.09, 0.066);
      k.pop();
    },
    octopus(k) {
      const c = '#b06fc4';
      k.s(c, [0, 0.17, 0], [0.27, 0.3, 0.26], undefined, 'lit', 0.08);
      k.s('#c98ad8', [0.03, 0.06, 0.02], [0.24, 0.17, 0.24], undefined, 'lit', 0);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU + 0.2,
          x = Math.cos(a),
          z = Math.sin(a),
          e = i % 2 ? 0.1 : -0.02;
        k.tube(c, [[x * 0.14, 0, z * 0.13], [x * 0.3, -0.16, z * 0.24], [x * 0.4, -0.27 + e * 0.5, z * 0.32], [x * 0.52, -0.2 + e, z * 0.4]], 0.056);
        k.e('#f3c4ec', [x * 0.52, -0.2 + e, z * 0.4], 0.06, undefined, 'lit', 0);
      }
      for (const [x, y, z] of [[-0.14, 0.32, 0.16], [0.02, 0.42, 0.1], [0.16, 0.36, 0.1]]) k.e('#8f4fa8', [x, y, z], [0.045, 0.045, 0.03], undefined, 'lit', 0);
      for (const s of [-1, 1]) {
        k.e('#fffdf6', [s * 0.11, 0.14, 0.225], [0.076, 0.084, 0.05], undefined, 'lit', 0);
        k.e(DARK, [s * 0.105, 0.135, 0.258], [0.048, 0.056, 0.03], undefined, 'lit', 0);
        k.e('#ffffff', [s * 0.105 + 0.018, 0.158, 0.284], 0.017, undefined, 'lit', 0);
        k.e('#ff8fb0', [s * 0.185, 0.045, 0.2], [0.05, 0.03, 0.03], undefined, 'lit', 0);
      }
      k.t('#6a3a80', [0, 0.04, 0.262], [0.03, 0.036, 0.03], 0.4);
    },
    jelly(k) {
      two(k, '#e6c9ff', '#a9e4ff', [0, 0.05, 0], [0.33, 0.3, 0.33], -0.1, 0.9);
      for (let i = 0; i < 9; i++) k.e('#ffffff', [0.31 * Math.cos(i * 0.698), 0.015, 0.31 * Math.sin(i * 0.698)], [0.085, 0.055, 0.085], undefined, 'glow', 0);
      for (let i = 0; i < 4; i++) k.t('#ff9fd0', [0.11 * Math.cos(i * 1.571 + 0.78), 0.325, 0.11 * Math.sin(i * 1.571 + 0.78)], 0.055, 0.28, TAU, [Math.PI / 2 - 0.25, 0, 0], 'glow');
      for (let i = 0; i < 6; i++) {
        const a = i * 1.047,
          x = 0.17 * Math.cos(a),
          z = 0.17 * Math.sin(a);
        k.tube(i % 2 ? '#ffc4e4' : '#d6e8ff', [[x, -0.1, z], [x * 1.4, -0.27, z], [x * 0.9, -0.42, z * 1.2], [x * 1.4, -0.58 + (i % 2) * 0.1, z]], 0.032, 'glow');
      }
      for (const s of [-1, 1]) {
        k.e(DARK, [s * 0.09, 0.13, 0.305], [0.034, 0.045, 0.02], undefined, 'lit', 0);
        k.e('#ffffff', [s * 0.09 + 0.01, 0.148, 0.325], 0.012, undefined, 'lit', 0);
        k.e('#ff8fb0', [s * 0.165, 0.085, 0.285], [0.036, 0.02, 0.02], undefined, 'lit', 0);
      }
      k.t(DARK, [0, 0.105, 0.322], 0.026, 0.24, Math.PI, [0, 0, Math.PI]);
    },
    newt(k) {
      k.s('#3f4a5c', [0.06, 0, 0], [0.24, 0.105, 0.12], undefined, 'lit', 0);
      k.s('#ff8a3c', [0.08, -0.045, 0], [0.22, 0.085, 0.105], undefined, 'lit', 0);
      k.s('#3f4a5c', [0.36, 0.05, 0], [0.16, 0.12, 0.15], undefined, 'lit', 0);
      k.s('#ff8a3c', [0.37, 0.0, 0], [0.14, 0.08, 0.13], undefined, 'lit', 0);
      k.tube('#3f4a5c', [[-0.08, 0, 0], [-0.28, 0, 0], [-0.44, 0.08, 0], [-0.52, 0.2, 0]], 0.062);
      for (let i = 0; i < 6; i++) k.k('#ff8a3c', [0.2 - i * 0.1, 0.12 - i * 0.012, 0], 0.035, 0.09);
      for (const x of [0.2, -0.08]) for (const s of [-1, 1]) {
        k.tube('#3f4a5c', [[x, -0.02, s * 0.09], [x + 0.02, -0.08, s * 0.18], [x + 0.06, -0.15, s * 0.2]], 0.032);
        k.e('#ff8a3c', [x + 0.07, -0.16, s * 0.2], [0.05, 0.024, 0.045]);
      }
      face(k, 0.4, 0.1, 0.108, 0.066);
    },
    kettle(k) {
      // half teapot, half fish; whistles when it is happy
      const c = '#e8a13c',
        d = '#b8662c';
      two(k, c, '#ffdf90', [0, -0.02, 0], [0.33, 0.27, 0.26], -0.6, -0.1);
      k.t(d, [0, 0.13, 0], [0.24, 0.24, 0.24], 0.1, TAU, [Math.PI / 2, 0, 0]);
      k.s('#ffc25c', [0, 0.15, 0], [0.22, 0.09, 0.2], undefined, 'lit', 0);
      k.e(d, [0, 0.27, 0], 0.05);
      k.tube(d, [[-0.2, 0.15, 0], [-0.16, 0.38, 0], [0.04, 0.45, 0], [0.2, 0.36, 0], [0.2, 0.15, 0]], 0.032);
      k.tube(c, [[0.28, -0.08, 0], [0.42, -0.02, 0], [0.47, 0.13, 0], [0.55, 0.19, 0]], 0.06);
      k.t(d, [0.55, 0.19, 0], 0.062, 0.3, TAU, [0, Math.PI / 2, 0.5]);
      k.e('#ffffff', [0.64, 0.29, 0], 0.055, undefined, 'glow', 0);
      k.e('#ffffff', [0.7, 0.4, 0], 0.075, undefined, 'glow', 0);
      fan(k, '#ff7a5c', TAIL.map(([x, y]) => [x * 1.1, y * 1.15]), [-0.3, -0.02, 0]);
      for (const s of [-1, 1]) fan(k, '#ff7a5c', [[0, 0.07], [-0.17, 0.05], [-0.17, -0.1], [0, -0.06]], [-0.03, -0.1, s * 0.25], [0, s * 0.7, 0]);
      face(k, 0.17, 0.02, 0.21, 0.078);
    },
  };
  return Object.assign(REST, CATCHES({ face, two, fan, fishy, soft, TAIL, DARK }));
})();
const fish3 = (id) => {
  const k = new Kit();
  CREATURE[id](k);
  return k.mesh('folk');
};

const Fish = (() => {
  const LONG = [0, 0.5, 0.82, 1.18], // metres in the arms
    PAY = [0, 2, 3, 5], // how many of the fish material, before the rod's level
    SAND = 0.03;
  // where, how far out the float lands, how wide the water is, how far the camera swings round
  let spots = null;
  const level = (x, z) => {
    // what the water stands at here: the sea, the pond, or the bit of stream that is nearest
    if (World.shoreD(x, z) < 0.6) return SAND;
    let best = 0.72,
      bd = 2.2;
    for (const p of World.flow || []) {
      const d = Math.hypot(p[0] - x, p[1] - z);
      if (d < bd) {
        bd = d;
        best = p[2];
      }
    }
    return best;
  };
  function lay() {
    const mk = ([x, z, ry, far = 3.6, wide = 1, swing = 0.5], own) => {
      const X = x + Math.sin(ry) * far,
        Z = z + Math.cos(ry) * far;
      return { x, z, ry, far, wide, swing, own, X, Z, Y: level(X, Z), sea: World.shoreD(X, Z) < 0 };
    };
    spots = [...World.SPOTS.fish.map((s) => mk(s)), mk([-9, -26, Math.PI, 3.8, 1.2, 0.5], 'jetty')];
    return spots;
  }

  let api = null, // { calm, you, rod, night, rain, season, has(id of an upgrade), first(id), play, buzz, caught(fish, cm), splash(x, y), nav }
    on = null, // the spot being fished
    st = 'ready', // ready, wind, fly, wait, nibble, bite, tug, land, show
    t = 0, // seconds in this state
    fish = null,
    cm = 0,
    dips = 0,
    dipT = 9,
    nap = 0, // until the next shadow turns up
    bar = 0,
    held = false,
    wild = 0, // how hard it is splashing, 0..1
    beat = 0,
    tick2 = 0,
    casts = 0,
    clock = 0,
    lit = 0;
  const float = { x: 0, y: 0, z: 0, vy: 0, tilt: 0 },
    shade = { x: 0, z: 0, a: 0, dir: 0, k: 0, x0: 0, z0: 0, bend: 0, wag: 0, gone: 0 },
    tip = new THREE.Vector3(),
    hand = new THREE.Vector3(),
    v = new THREE.Vector3(),
    q = new THREE.Quaternion(),
    UP = new THREE.Vector3(0, 1, 0);
  const box = new THREE.Box3(), // how high and how deep the catch is
    lap = new THREE.Vector3(); // where it is held
  let rod, line, bob, shadow, rings, drops, prize, prizeId, gear, built = false;

  /* ---------- things to look at ---------- */
  const SHADES = ['slim', 'fish', 'round', 'flat', 'crab', 'curl', 'jelly', 'octo', 'kettle', 'newt'];
  const drawShade = {
    // 128 x 64, nose to the right
    slim: (e, p) => (e(68, 32, 40, 9), p('30 32 8 18 14 32 8 46')),
    fish: (e, p) => (e(74, 32, 38, 15), e(46, 32, 28, 9), p('28 32 4 12 13 32 4 52'), p('66 20 52 6 80 18'), p('66 44 52 58 80 46')),
    round: (e, p) => (e(72, 32, 32, 24), p('44 32 10 12 20 32 10 52')),
    flat: (e, p) => (e(70, 32, 36, 22), e(60, 32, 32, 27), p('34 32 8 16 16 32 8 48')),
    crab: (e, p) => { e(64, 34, 20, 15); for (const s of [-1, 1]) { e(64 + s * 26, 14, 9, 8); e(64 + s * 24, 24, 5, 8); for (const y of [30, 38, 46]) e(64 + s * 25, y, 13, 2.6, s * (y - 36) * 0.03); } },
    curl: (e) => { e(84, 26, 15, 10); e(104, 28, 12, 4); e(64, 32, 17, 11); e(46, 38, 12, 6); e(32, 40, 8, 5); e(24, 33, 5, 6); },
    jelly: (e) => { e(80, 32, 24, 25); for (const y of [14, 26, 38, 50]) e(44, y, 24, 3, (y - 32) * 0.008); },
    octo: (e) => { e(88, 32, 23, 18); for (let i = 0; i < 6; i++) e(46 + (i % 2) * 6, 10 + i * 9, 27, 4, (i - 2.5) * 0.17); },
    kettle: (e, p) => { e(66, 32, 26, 21); p('42 32 8 10 20 32 8 54'); e(98, 26, 13, 5, -0.5); e(110, 19, 5, 6); },
    newt: (e) => { e(72, 32, 24, 8); e(102, 32, 13, 11); e(34, 32, 26, 4.5); for (const s of [-1, 1]) { e(88, 32 + s * 13, 4, 9, s * 0.5); e(58, 32 + s * 13, 4, 9, s * 0.5); } },
  };
  function build() {
    built = true;
    const cols = 4,
      rows = 3;
    const tex = canvasTex(512, 192, (g) => {
      SHADES.forEach((id, i) => {
        g.save();
        g.translate((i % cols) * 128, ((i / cols) | 0) * 64);
        g.scale(0.86, 0.86);
        g.translate(10, 5);
        g.filter = 'blur(2px)';
        g.fillStyle = '#fff';
        drawShade[id](
          (x, y, a, b, r = 0) => (g.beginPath(), g.ellipse(x, y, a, b, r, 0, TAU), g.fill()),
          (s) => {
            const n = s.split(' ').map(Number);
            g.beginPath();
            for (let j = 0; j < n.length; j += 2) g.lineTo(n[j], n[j + 1]);
            g.fill();
          },
        );
        g.restore();
      });
    });
    const water = (o) => patch(new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -30, ...o }), { rim: 0, soft: 1 });
    // the shadow: a strip of ten pieces, so that it can wag
    shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.5, 10, 1).rotateX(-Math.PI / 2), water({ map: tex, color: '#0d3350', opacity: 0.6 }));
    shadow.renderOrder = 3;
    // rings that spread on the water
    const round = canvasTex(128, 128, (g) => {
      const r = g.createRadialGradient(64, 64, 34, 64, 64, 62);
      r.addColorStop(0, '#ffffff00');
      r.addColorStop(0.55, '#ffffff22');
      r.addColorStop(0.8, '#ffffffff');
      r.addColorStop(1, '#ffffff00');
      g.fillStyle = r;
      g.fillRect(0, 0, 128, 128);
    });
    rings = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), water({ map: round, blending: THREE.AdditiveBlending }), RINGS);
    rings.renderOrder = 4;
    for (let i = 0; i < RINGS; i++) rings.setColorAt(i, tint.setRGB(1, 1, 1));
    drops = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 6, 5), patch(new THREE.MeshBasicMaterial({ color: '#e8fbff', transparent: true, opacity: 0.9 }), { rim: 0, soft: 1 }), DROPS);
    // the float: red cap, cream belly
    const k = new Kit();
    k.s('#fff6e4', [0, 0, 0], [0.13, 0.12, 0.13], undefined, 'lit', 0);
    k.add(new THREE.SphereGeometry(1, 14, 6, 0, TAU, 0, 1.45), '#ef4a4a', [0, 0.004, 0], [0.135, 0.128, 0.135], undefined, 'glow', 0);
    k.c('#8c5a44', [0, 0.18, 0], 0.02, 0.14);
    k.e('#ffd24d', [0, 0.27, 0], 0.036, undefined, 'glow', 0);
    bob = k.mesh('folk');
    // the rod: straight along y, bent by hand in draw()
    const r = new Kit();
    r.c('#8c5a44', [0, 0.02, 0], 0.045, 0.36);
    r.c('#ffd9a0', [0, 0.21, 0], 0.05, 0.05);
    r.e('#e8566f', [0, -0.17, 0], 0.055);
    r.add(new THREE.CylinderGeometry(0.013, 0.034, 1.75, 6, 10), '#c98a55', [0, 1.08, 0]);
    r.c('#e8566f', [0, 0.72, 0], 0.036, 0.05);
    r.c('#e8566f', [0, 1.3, 0], 0.028, 0.045);
    r.c('#cfdde4', [0.07, 0.12, 0], 0.075, 0.07, 1, [0, 0, Math.PI / 2]); // reel
    r.e('#ffd24d', [0.13, 0.17, 0], 0.03);
    rod = r.mesh('folk').children[0];
    rod.baseColours=rod.geometry.attributes.color.array.slice();
    rod.straight = rod.geometry.attributes.position.array.slice();
    rod.bent = 9;
    rod.frustumCulled = false;
    // the line: a thin ribbon that always faces the camera
    const g = new THREE.BufferGeometry(),
      ix = [];
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(LINE * 6), 3));
    for (let i = 0; i < LINE - 1; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    g.setIndex(ix);
    line = new THREE.Mesh(g, patch(new THREE.MeshBasicMaterial({ color: '#fffdf2', side: THREE.DoubleSide, transparent: true, opacity: 0.85 }), { rim: 0 }));
    line.renderOrder = 5;
    line.frustumCulled = shadow.frustumCulled = rings.frustumCulled = drops.frustumCulled = false;
    // a bucket and a spare rod mark every place, seen from far off
    const b = new Kit();
    for (const s of spots || lay()) {
      if (s.own) continue;
      const e = s.swing > 0 ? 0.95 : -0.95,
        x = s.x + Math.cos(s.ry) * e - Math.sin(s.ry) * 0.25,
        z = s.z - Math.sin(s.ry) * e - Math.cos(s.ry) * 0.25;
      b.push(x, World.y(x, z), z, s.x);
      b.lathe('#3fa7a6', [[0.001, 0.02], [0.17, 0.02], [0.23, 0.38], [0.255, 0.39], [0.25, 0.42], [0.2, 0.4], [0.001, 0.3]], [0, 0, 0]);
      b.t('#fff1d8', [0, 0.25, 0], [0.212, 0.212, 0.5], 0.12, TAU, [Math.PI / 2, 0, 0]);
      b.t('#8c5a44', [0, 0.4, 0], 0.235, 0.07, Math.PI, [0.5, 0, 0]);
      b.push(0.05, 0.42, 0, 0.4, 1.05, 0, 0.25);
      b.s('#7fc3e0', [0, 0, 0], [0.07, 0.17, 0.055]);
      b.shape('#ff9f5a', [[-0.03, 0], [-0.16, 0.2], [-0.13, 0.24], [0, 0.17], [0.13, 0.24], [0.16, 0.2], [0.03, 0]], 0.03, [0, 0.13, 0]);
      b.pop();
      b.add(GEO.cyl(0.4, 6), '#c98a55', [-0.2, 0.78, -0.06], [0.026, 1.6, 0.026], [0.08, 0, 0.16]);
      b.e('#ef4a4a', [-0.29, 1.22, 0], 0.07);
      b.pop();
    }
    gear = b.mesh('lit');
    World.scene.add(gear);
    prize = new THREE.Group();
    for (const m of [rod, line, bob, shadow, rings, drops, prize]) {
      m.visible = false;
      World.scene.add(m);
    }
  }
  const RINGS = 14,
    DROPS = 26,
    LINE = 15,
    tint = new THREE.Color(),
    O = new THREE.Object3D(),
    ring = Array.from({ length: RINGS }, () => ({ t: 9, len: 1, x: 0, y: 0, z: 0, s: 1 })),
    drop = Array.from({ length: DROPS }, () => ({ t: 9, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, s: 0 }));
  let ringN = 0,
    dropN = 0;
  function ripple(x, z, y, s, len = 1.5) {
    const r = ring[(ringN = (ringN + 1) % RINGS)];
    r.t = 0;
    r.x = x;
    r.y = y;
    r.z = z;
    r.s = s;
    r.len = len;
  }
  function splash(n, k) {
    if (api.calm) n = Math.min(n, 5);
    for (let i = 0; i < n; i++) {
      const d = drop[(dropN = (dropN + 1) % DROPS)],
        a = Math.random() * TAU;
      d.t = 0;
      d.x = float.x + Math.cos(a) * 0.1;
      d.z = float.z + Math.sin(a) * 0.1;
      d.y = on.Y;
      d.vx = Math.cos(a) * (0.5 + Math.random()) * k;
      d.vz = Math.sin(a) * (0.5 + Math.random()) * k;
      d.vy = (2 + Math.random() * 2.2) * k;
      d.s = 0.03 + Math.random() * 0.045;
    }
  }

  /* ---------- what bites ---------- */
  const fits = (f) => {
    const w = f.when;
    return !w || (w === 'night' ? api.night() > 0.5 : w === 'rain' ? api.rain() : w === 'warm' ? api.season() > 1 : w === 'winter' ? api.season() === 1 : api.season() === 0);
  };
  function choose() {
    const lv = api.rod(),
      bait = api.bait(),
      L = FISH.filter((f) => !!f.sea === on.sea && f.rod <= lv && (f.bait || 0) <= bait && fits(f)),
      // what this rod was made for comes most; the right bait counts more than anything; something never caught before is a little keener
      w = (f) => f.often * 0.62 ** (lv - f.rod) * (f.loves === bait ? 3 : 1) * (f.rare ? 1 + 0.3 * bait : 1) * (api.first(f.id) ? 1.4 : 1);
    let r = Math.random() * L.reduce((a, f) => a + w(f), 0);
    fish = L.find((f) => (r -= w(f)) <= 0) || L[0];
    if (casts < 2 && api.fresh()) fish = L.find((f) => f.size === 1); // the very first one is easy
    else fish = api.odd() || fish; // a boot, or something precious
    const part = Math.random() ** (1.9 - 0.22 * lv);
    cm = Math.round(fish.cm[0] + (fish.cm[1] - fish.cm[0]) * part);
    // it comes in from the far side, or along the stream
    const a = on.ry + (Math.random() - 0.5) * 1.7 * on.wide,
      d = on.wide < 0.3 ? 2.4 : 2.6 + Math.random() * 0.8;
    shade.x = shade.x0 = float.x + Math.sin(a) * d;
    shade.z = shade.z0 = float.z + Math.cos(a) * d;
    shade.dir = a + Math.PI;
    shade.bend = (Math.random() < 0.5 ? -1 : 1) * (0.5 + Math.random() * 0.5) * Math.min(1, on.wide);
    shade.a = 0;
    shade.k = 0;
    shade.gone = 0;
    const n = SHADES.indexOf(fish.shade),
      uv = shadow.geometry.attributes.uv;
    for (let j = 0; j < 2; j++) for (let i = 0; i < 11; i++) uv.setXY(j * 11 + i, ((n % 4) + i / 10) / 4, 1 - (((n / 4) | 0) + j) / 3);
    uv.needsUpdate = true;
    shadow.scale.setScalar((fish.size > 1 ? 1.35 : 1.6) * LONG[fish.size] * lerp(0.85, 1.2, part));
    dips = casts < 2 ? 1 : 1 + ((Math.random() * 3) | 0);
  }

  /* ---------- the player's part ---------- */
  const fresh = () => st === 'show' && t < 0.8; // quick fingers that were still reeling neither throw again nor walk off before the catch was seen
  const set = (s) => {
    st = s;
    t = 0;
    api.changed();
  };
  function begin(s) {
    if (!built) build();
    on = s;
    casts = 0;
    lit = 0;
    fish = null;
    cast();
  }
  function cast() {
    if (!on || (st !== 'ready' && (st !== 'show' || fresh())) || !api.may()) return;
    const y = api.you();
    y.act = 'fish';
    y.actT = 0;
    y.actLen = 1e9;
    y.ry = on.ry;
    y.path = [];
    casts++;
    put();
    fish = null;
    shade.gone = 1;
    float.x = float.y = float.z = 0;
    set('wind');
    api.play('cast');
  }
  function put() {
    // the catch swims off or goes into the bucket
    prize.visible = false;
  }
  // A finger goes down anywhere. True: it was meant for the line, not for walking.
  function press() {
    if (!on) return false;
    held = true;
    if (st === 'bite') {
      dipT = 9;
      wild = 0;
      beat = 0;
      bar = 0.12;
      api.buzz(16);
      if (fish.size > 2) {
        set('tug');
        splash(12, 0.9);
        api.play('reel');
      } else land();
      return true;
    }
    return st === 'tug' || st === 'land';
  }
  const release = () => (held = false);
  function land() {
    set('land');
    splash(18, 1);
    ripple(float.x, float.z, on.Y, 2.2);
    ripple(float.x, float.z, on.Y, 1.3, 1);
    api.play('catch');
    if (prizeId !== fish.id) {
      prizeId = fish.id;
      for (const m of prize.children) m.geometry.dispose();
      prize.clear();
      prize.add(...(fish.gem ? api.model(fish.id) : fish3(fish.id)).children);
      for (const m of prize.children) if (m.material === MAT.dry) m.material = MAT.folk; // the other kind is cut away in front of the camera, and a treasure stayed unseen
    }
    prize.scale.setScalar(LONG[fish.size] * lerp(0.9, 1.12, (cm - fish.cm[0]) / (fish.cm[1] - fish.cm[0])));
    box.makeEmpty();
    for (const m of prize.children) {
      m.geometry.computeBoundingBox();
      box.union(m.geometry.boundingBox);
    }
  }
  function leave() {
    if (!on) return;
    const y = api.you();
    if (y?.act === 'fish' || y?.act === 'lift') y.act = null;
    on = null;
    held = false;
    st = 'ready';
    if (built) for (const m of [rod, line, bob, shadow, prize]) m.visible = false;
    api.changed();
  }

  function dip(big) {
    dipT = 0;
    float.vy = big ? -2 : -0.9;
    ripple(float.x, float.z, on.Y, big ? 1.7 : 0.9);
  }
  let idle = 1;
  function step(dt) {
    if (!built) build();
    clock += dt;
    for (const r of ring) r.t += dt;
    for (const d of drop)
      if (d.t < 1.2) {
        d.t += dt;
        d.vy -= 11 * dt;
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        d.z += d.vz * dt;
        if (d.y < 0 || (d.vy < 0 && on && d.y < on.Y)) d.t = 9;
      }
    if (!on) {
      // something is always stirring where it is good to cast
      if ((idle -= dt) < 0) {
        idle = 0.9 + Math.random() * 1.6;
        const y = api.you();
        for (const s of spots)
          if ((!s.own || api.has(s.own)) && y && Math.abs(s.X - y.x) < 13 && Math.abs(s.Z - y.z) < 16) ripple(s.X + (Math.random() - 0.5) * 1.6 * s.wide, s.Z + (Math.random() - 0.5) * s.wide, s.Y, 1 + Math.random(), 1.8);
      }
      return;
    }
    t += dt;
    // a cheer for something else (a treasure, a new friend) never takes the rod or the catch out of the hands
    const you = api.you(),
      pose = st === 'show' ? 'lift' : 'fish';
    if (st !== 'ready' && you.act !== pose) {
      you.act = pose;
      you.actT = st === 'wind' ? t : 9;
      you.actLen = 1e9;
    }
    lit = Math.min(1, lit + dt);
    dipT += dt;
    const lv = api.rod(),
      Y = on.Y;
    if(rod&&rod.grade!==lv){
      rod.grade=lv;
      const v=rod.geometry.attributes.color, timber=new THREE.Color(['#c98a55','#c98a55','#348c82','#4063af','#783c78','#9c374b'][Math.min(lv,5)]),rim=new THREE.Color(lv>=3?'#ffd361':'#c8f4ec');
      v.array.set(rod.baseColours);
      if(lv>1)for(let i=0;i<v.count;i++){const y=rod.straight[3*i+1];if(y>.2){const c=y<.25||Math.abs(y-.72)<.04||Math.abs(y-1.3)<.04?rim:timber;v.setXYZ(i,c.r,c.g,c.b)}}
      v.needsUpdate=true;
    }
    if (st === 'wind' && t > 0.46) {
      float.x = tip.x;
      float.y = tip.y;
      float.z = tip.z;
      shade.x0 = tip.x; // borrowed as the start of the throw
      shade.z0 = tip.z;
      shade.k = tip.y;
      set('fly');
    } else if (st === 'fly') {
      const u = Math.min(1, t / 0.62);
      float.x = lerp(shade.x0, on.X, u);
      float.z = lerp(shade.z0, on.Z, u);
      float.y = lerp(shade.k, Y, u) + Math.sin(u * Math.PI) * 1.25;
      if (u >= 1) {
        float.vy = -1.7;
        splash(9, 0.55);
        ripple(on.X, on.Z, Y, 1.9);
        ripple(on.X, on.Z, Y, 1.1, 1);
        api.play('plop');
        api.buzz(8);
        nap = (4 + Math.random() * 5) * (1 - 0.15 * (lv - 1));
        if (casts < 2) nap = 1.2;
        shade.gone = 1;
        fish = null;
        set('wait');
      }
    } else if (['wait', 'nibble', 'bite', 'tug'].includes(st)) {
      // the float bobs on a soft spring
      float.vy += ((Y + 0.02 + (api.calm ? 0 : Math.sin(clock * 2) * 0.018) - (st === 'bite' ? 0.3 : 0)) - float.y) * 60 * dt;
      float.vy *= Math.exp(-5 * dt);
      float.y += float.vy * dt;
    }
    if (st === 'wait') {
      if (!fish) {
        if ((nap -= dt) < 0) choose();
      } else {
        // a wandering way in, pausing as if it were thinking about it
        const len = (6.4 - lv * 0.4) * (1 - 0.13 * api.bait()) * (casts < 2 ? 0.7 : 1),
          raw = Math.min(1, t2(dt) / len),
          u = raw < 0.5 ? smooth(0, 0.5, raw) * 0.62 : 0.62 + smooth(0.58, 1, raw) * 0.38,
          ox = shade.x,
          oz = shade.z,
          bx = Math.sin(u * Math.PI) * shade.bend,
          nx = Math.cos(on.ry),
          nz = -Math.sin(on.ry),
          gap = shadow.scale.x * 0.5 + 0.12,
          D = Math.hypot(shade.x0 - on.X, shade.z0 - on.Z),
          w = 1 - u * (1 - gap / D);
        shade.x = on.X + (shade.x0 - on.X) * w + nx * bx;
        shade.z = on.Z + (shade.z0 - on.Z) * w + nz * bx;
        const mx = shade.x - ox,
          mz = shade.z - oz,
          want = Math.hypot(mx, mz) > 0.004 && u < 0.9 ? Math.atan2(mx, mz) : Math.atan2(on.X - shade.x, on.Z - shade.z);
        turn(want, dt * 5);
        shade.a = Math.min(1, shade.a + dt * 0.8);
        if (raw >= 1) {
          nap = 0.5;
          set('nibble');
        }
      }
    } else if (st === 'nibble') {
      turn(Math.atan2(on.X - shade.x, on.Z - shade.z), dt * 5);
      if ((nap -= dt) < 0) {
        if (dips-- > 0) {
          nap = 0.75 + Math.random() * 0.75;
          dip(false);
          api.play('nibble');
          api.buzz(6);
        } else {
          dip(true);
          splash(14, 0.8);
          api.play('bite');
          api.buzz([26, 30, 26]);
          held = false;
          set('bite');
        }
      }
    } else if (st === 'bite') {
      if (((tick2 += dt) > 0.3)) {
        tick2 = 0;
        ripple(float.x, float.z, Y, 1.3, 0.9);
        splash(3, 0.5);
      }
      if (t > 2.1) {
        // gone; the next one is never far
        api.play('away');
        away(1.4 + Math.random() * 1.6);
      }
    } else if (st === 'tug') {
      // 1.5 s calm, 0.8 s of splashing. Reel in the calm; in the splash the fish wins a little back, nothing is ever lost
      beat += dt;
      const b = beat % 2.3,
        big = b > 1.5 ? Math.sin(((b - 1.5) / 0.8) * Math.PI) : 0,
        was = wild > 0.25;
      wild = big;
      bar = clamp(bar + dt * (held ? (big > 0.25 ? -0.09 : 0.34 + 0.045 * lv) : big > 0.25 ? 0 : -0.02), 0.04, 1);
      if (big > 0.25 !== was && big > 0.25) api.buzz(12), api.play('splash');
      const side = Math.sin(beat * 2.1) * 0.5 * Math.min(1, on.wide);
      const k = 1 - bar * 0.42;
      float.x = lerp(on.x, on.X, k) + Math.cos(on.ry) * side;
      float.z = lerp(on.z, on.Z, k) - Math.sin(on.ry) * side;
      if (World.shoreD(float.x, float.z) > -0.3 && on.sea && !on.own) {
        float.x = on.X + Math.cos(on.ry) * side;
        float.z = on.Z - Math.sin(on.ry) * side;
      }
      const fx = float.x + Math.sin(on.ry) * shadow.scale.x * 0.45,
        fz = float.z + Math.cos(on.ry) * shadow.scale.x * 0.45;
      shade.x += (fx - shade.x) * Math.min(1, dt * 9);
      shade.z += (fz - shade.z) * Math.min(1, dt * 9);
      turn(on.ry + Math.PI + Math.cos(beat * 2.1) * 0.9 + (big ? Math.sin(beat * 16) * 0.3 : 0), dt * 7);
      if ((tick2 += dt) > (big > 0.25 ? 0.13 : held ? 0.24 : 0.6)) {
        tick2 = 0;
        ripple(float.x, float.z, Y, big > 0.25 ? 1.6 : 0.9, 0.9);
        if (big > 0.25) splash(4, 0.8);
        else if (held) api.play('reel');
      }
      if (bar >= 1) land();
      else if (!held && beat > 14 && wild === 0) away(1.5); // nobody is holding on
    } else if (st === 'land') {
      if (t > 0.72) {
        const y = api.you();
        y.act = 'lift';
        y.actT = 0;
        y.ry = Math.atan2(World.cam.position.x - y.x, World.cam.position.z - y.z);
        set('show');
        api.caught(fish, cm, PAY[fish.size]);
      }
    } else if (st === 'show' && t > 4.2) ready();
    if (shade.gone && shade.a > 0) {
      shade.a = Math.max(0, shade.a - dt * 1.6);
      shade.x += Math.sin(shade.dir) * dt * 3.2;
      shade.z += Math.cos(shade.dir) * dt * 3.2;
    }
  }
  let swim = 0;
  const t2 = (dt) => (swim = shade.k === 0 && shade.a === 0 ? dt : swim + dt);
  function turn(a, k) {
    const d = Math.atan2(Math.sin(a - shade.dir), Math.cos(a - shade.dir));
    shade.dir += d * Math.min(1, k);
  }
  function away(wait) {
    shade.gone = 1;
    shade.dir += Math.PI * 0.85;
    float.x = on.X;
    float.z = on.Z;
    nap = wait;
    fish = null;
    // the leaving one is still fading; choose() starts a new one when nap runs out
    set('wait');
  }
  function ready() {
    const y = api.you();
    put();
    y.act = null;
    y.ry = on.ry;
    set('ready');
  }

  /* ---------- drawing, after the player has been posed ---------- */
  const kind = () => (fish?.junk ? 'silly' : !fish || fish.gem || fish.size === 2 ? 'fine' : fish.size > 2 ? 'big' : 'small'); // how it is held, see outdoors.js
  // the place of the catch: in two cupped hands, dangling from one, or overhead, where it goes along with every stagger
  function holding(y, R) {
    const w = kind(),
      s = prize.scale.x,
      a = R.g.rotation.y;
    if (w === 'small' || w === 'silly') {
      lap.set(0, -0.3, 0.02).applyMatrix4(R.hands[0].matrixWorld);
      if (w === 'silly') {
        lap.y += 0.04 - box.max.y * s;
        return;
      }
      v.set(0, -0.3, 0.02).applyMatrix4(R.hands[1].matrixWorld);
      lap.lerp(v, 0.5);
      lap.x += Math.sin(a) * 0.08;
      lap.z += Math.cos(a) * 0.08;
      lap.y -= box.min.y * s + 0.04;
      return;
    }
    const N = R.now,
      side = w === 'big' ? N.x - N.rz * R.tall : 0;
    lap.set(y.x + Math.cos(a) * side, y.y + R.tall * (0.97 + (w === 'big' ? N.sq : 0)) + 0.3 * s + 0.1 + (w === 'big' ? N.y : 0), y.z - Math.sin(a) * side);
  }
  let aside = 0;
  const setBend = (b) => {
    // the top gives way towards the water; the rod's own -z is where the line goes
    if (Math.abs(b - rod.bent) < 0.004) return;
    rod.bent = b;
    const p = rod.geometry.attributes.position,
      a = p.array,
      s = rod.straight;
    for (let i = 0; i < a.length; i += 3) {
      const h = Math.max(0, s[i + 1] - 0.3) / 1.65;
      a[i + 2] = s[i + 2] + b * h * h;
      a[i + 1] = s[i + 1] - Math.abs(b) * 0.4 * h * h;
    }
    p.needsUpdate = true;
  };
  function draw() {
    if (!built) return;
    let n = 0;
    for (const r of ring) {
      if (r.t > r.len) continue;
      const u = r.t / r.len,
        s = r.s * (0.2 + 0.8 * (1 - (1 - u) ** 2)),
        a = (1 - u) ** 1.5 * 0.7;
      O.position.set(r.x, r.y + 0.012, r.z);
      O.scale.set(s, 1, s);
      O.updateMatrix();
      rings.setMatrixAt(n, O.matrix);
      rings.setColorAt(n++, tint.setRGB(a, a, a));
    }
    rings.count = n;
    if ((rings.visible = n > 0)) rings.instanceMatrix.needsUpdate = rings.instanceColor.needsUpdate = true;
    n = 0;
    for (const d of drop) {
      if (d.t > 1.2) continue;
      O.position.set(d.x, d.y, d.z);
      O.scale.setScalar(d.s);
      O.updateMatrix();
      drops.setMatrixAt(n++, O.matrix);
    }
    drops.count = n;
    if ((drops.visible = n > 0)) drops.instanceMatrix.needsUpdate = true;
    if (!on) return;
    const y = api.you(),
      R = y.R,
      cam = World.cam.position;
    /* rod: held in the left hand, but its slant is ours: back over the shoulder, out over the water, or up while it pulls */
    const showing = st === 'show';
    rod.visible = !showing;
    R.g.updateWorldMatrix(true, true);
    R.hands[1].getWorldPosition(hand);
    R.hands[0].getWorldPosition(v);
    hand.lerp(v, 0.5);
    let lean = 0.95, // from upright, towards the water
      bend = 0.12;
    if (st === 'wind') lean = lerp(0.5, -0.75, smooth(0, 0.34, t));
    else if (st === 'fly') lean = lerp(-0.75, 1.15, smooth(0, 0.16, t)) - 0.2 * smooth(0.25, 0.6, t);
    else if (st === 'ready') (lean = 0.42), (bend = 0.05);
    else if (st === 'nibble') bend += 0.14 * Math.exp(-dipT * 5);
    else if (st === 'bite') (bend = 0.5 + Math.sin(clock * 22) * 0.05), (lean = 1);
    else if (st === 'tug') (lean = 0.55 - (held ? 0.12 : 0) + wild * 0.3), (bend = 0.5 + wild * 0.35 + (held ? 0.12 : 0) + Math.sin(clock * 24) * 0.04 * wild);
    else if (st === 'land') (lean = lerp(0.6, -0.1, smooth(0, 0.25, t))), (bend = 0.4 * (1 - t));
    if (st === 'wind' || st === 'fly') bend = st === 'wind' ? -0.25 * smooth(0, 0.4, t) : 0.3 * Math.exp(-t * 6);
    setBend(bend);
    const a = R.g.rotation.y,
      f = api.calm ? 1 : 0.35;
    rod.lean = rod.lean === undefined || st === 'wind' || st === 'fly' ? lean : rod.lean + (lean - rod.lean) * f;
    rod.position.copy(hand);
    // upright it goes past the ear, not through the face
    aside += ((st === 'land' ? 0.42 : st === 'tug' ? 0.26 : 0) - aside) * (api.calm ? 1 : 0.3);
    rod.position.x += Math.sin(a) * 0.12 + Math.cos(a) * aside;
    rod.position.z += Math.cos(a) * 0.12 - Math.sin(a) * aside;
    rod.rotation.set(rod.lean, a, 0, 'YXZ');
    rod.updateMatrixWorld();
    const h = 1;
    tip.set(0, 1.95 - Math.abs(bend) * 0.4 * h, bend * h).applyMatrix4(rod.matrixWorld);

    /* float */
    const inAir = st === 'ready' || st === 'wind';
    if (inAir) {
      const s = st === 'wind' ? 0.3 : 0.55;
      float.x = tip.x;
      float.z = tip.z;
      float.y = tip.y - s;
    }
    bob.visible = !showing && st !== 'land';
    bob.position.set(float.x, float.y, float.z);
    bob.rotation.set(0, 0, st === 'bite' || st === 'tug' ? 0.5 * Math.sin(clock * 9) : Math.sin(clock * 1.7) * 0.12 + 0.3 * Math.exp(-dipT * 4) * Math.sin(dipT * 20));

    /* the catch: out of the water in an arc, into the arms, then overhead */
    if (st === 'land' || showing) {
      prize.visible = t > 0.02;
      if (st === 'land') {
        const u = Math.min(1, t / 0.72);
        holding(y, R);
        prize.position.set(lerp(float.x, lap.x, u), lerp(on.Y - 0.2, lap.y, u) + Math.sin(u * Math.PI) * 1.3, lerp(float.z, lap.z, u));
        prize.rotation.set(0, a * 0 + u * 6.2, Math.sin(u * 14) * 0.5);
      } else {
        const w = kind(),
          slip = w === 'small' && !api.calm ? smooth(0.3, 0.5, t) * (1 - smooth(1.5, 1.8, t)) : 0, // it wriggles from hand to hand
          bounce = api.calm || w === 'silly' ? 0 : w === 'small' ? Math.abs(Math.sin(t * 9)) * 0.16 * slip : Math.abs(Math.sin(t * 4.2)) * 0.09 * (1 - smooth(1.2, 2.6, t));
        holding(y, R);
        prize.position.set(lap.x + Math.cos(a) * Math.sin(t * 9) * 0.09 * slip, lap.y + bounce, lap.z - Math.sin(a) * Math.sin(t * 9) * 0.09 * slip);
        prize.rotation.set(0, a + (w === 'small' ? 0.1 : Math.sin(t * 1.5) * 0.22), api.calm ? 0 : Math.sin(t * 13) * 0.13 * Math.exp(-t * 0.9) + (w === 'big' ? R.now.rz : 0.06) + Math.sin(t * 18) * 0.2 * slip);
      }
      float.x += (prize.position.x - float.x) * (st === 'land' ? 0 : 1);
    } else prize.visible = false;

    /* line, sagging while it waits, tight when something pulls */
    line.visible = !showing;
    const to = st === 'land' ? prize.position : bob.position,
      top = st === 'land' ? 0 : 0.3,
      sag = inAir ? 0 : st === 'fly' ? 0.1 : st === 'wait' || st === 'nibble' ? 0.5 : 0.02,
      P = line.geometry.attributes.position,
      dist = cam.distanceTo(tip),
      w = 0.0011 * dist;
    for (let i = 0; i < LINE; i++) {
      const u = i / (LINE - 1);
      v.set(lerp(tip.x, to.x, u), lerp(tip.y, to.y + top, u) - Math.sin(u * Math.PI) * sag, lerp(tip.z, to.z, u));
      const rx = World.cam.matrixWorld.elements[0],
        rz = World.cam.matrixWorld.elements[2];
      P.setXYZ(i * 2, v.x - rx * w, v.y - w * 0.6, v.z - rz * w);
      P.setXYZ(i * 2 + 1, v.x + rx * w, v.y + w * 0.6, v.z + rz * w);
    }
    P.needsUpdate = true;

    /* the shadow under the water */
    shadow.visible = shade.a > 0.01 && st !== 'land' && !showing;
    if (shadow.visible) {
      shadow.position.set(shade.x, on.Y + 0.008, shade.z);
      shadow.rotation.y = shade.dir - Math.PI / 2;
      shadow.material.opacity = 0.8 * shade.a;
      const p = shadow.geometry.attributes.position,
        fast = st === 'tug' ? 15 : st === 'nibble' ? 5 : 8,
        amp = api.calm ? 0.01 : 0.055;
      for (let j = 0; j < 2; j++)
        for (let i = 0; i < 11; i++) {
          const x = i / 10;
          p.setZ(j * 11 + i, (j ? 0.25 : -0.25) + Math.sin(clock * fast - (1 - x) * -4.5) * amp * (1.15 - x));
        }
      p.needsUpdate = true;
    }
  }

  /* ---------- the picture: player low on one side, float out in the open, water above ---------- */
  const eye = [0, 0, 0],
    aim = [0, 0, 0],
    foc = [0, 0, 0];
  function view(snap, dt, a) {
    const y = api.you(),
      show = st === 'show' || (st === 'land' && t > 0.35),
      k = snap ? 1 : 1 - Math.exp(-(show ? 4.4 : 2.7) * dt),
      wide = clamp(0.5 / a, 0.9, 1.25), // a narrow screen stands further back
      d = (show ? 6.6 : 8.9) * wide,
      e = show ? 0.24 : 0.46,
      s = show ? on.swing * 0.5 : on.swing,
      m = show ? 0 : 0.42;
    const X = lerp(y.x, on.X, m),
      Z = lerp(y.z, on.Z, m);
    foc[0] = y.x;
    foc[1] = y.y;
    foc[2] = y.z;
    eye[0] = X + Math.sin(s) * Math.cos(e) * d;
    eye[1] = y.y + 1 + Math.sin(e) * d;
    eye[2] = Z + Math.cos(s) * Math.cos(e) * d;
    eye[1] = Math.max(eye[1], World.y(eye[0], eye[2]) + 2.6); // the bank may rise behind you
    aim[0] = X;
    aim[1] = y.y + (show ? 1.35 : 0.55);
    aim[2] = Z;
    World.aim(eye, aim, foc, k);
  }

  return {
    get on() {
      return !!on;
    },
    get at() {
      return on;
    },
    get state() {
      return st;
    },
    get bar() {
      return bar;
    },
    get wild() {
      return wild > 0.25;
    },
    get what() {
      return fish;
    },
    get held() {
      return held;
    },
    // for the poses in outdoors.js
    get kind() {
      return kind();
    },
    get secs() {
      return t; // in this state
    },
    get near() {
      return fish ? swim : 0; // seconds since a shadow turned up
    },
    get dipped() {
      return dipT;
    },
    get beat() {
      return beat;
    },
    get pull() {
      return wild; // 0..1
    },
    get spots() {
      return spots || lay();
    },
    // walking away is always possible, except in the middle of the tug
    get free() {
      return st !== 'tug' && st !== 'land' && st !== 'bite' && !fresh();
    },
    init(o) {
      api = o;
    },
    // buckets and rods stand by the water once you have a rod of your own
    show(own) {
      if (gear) gear.visible = own;
    },
    begin,
    cast,
    press,
    release,
    leave,
    tick: step,
    draw,
    view,
    PAY,
  };
})();
