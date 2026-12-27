// Treasures: small precious things you find, win or are given, and show at home (nest.js).
// Each set is one shelf. `how` is the hint under an empty place; `s` the set; `rod`: the least rod that brings it up.
// MAKE paints a treasure about half a metre high, standing on y = 0 and facing us (+z).
const TREASURE_SETS = [
  { id: 'sea', name: 'From the deep', how: 'Go fishing', pic: 'icon:fish' },
  { id: 'dig', name: 'Buried', how: 'When a spade appears on the map, tap it', pic: 'icon:spade' },
  { id: 'pal', name: 'From friends', how: 'Be a good friend', pic: 'icon:emo-heart' },
  { id: 'day', name: 'Great days', how: 'Join every event', pic: 'icon:star' },
  { id: 'cafe', name: 'Cafe pride', how: 'Run your cafe', pic: 'icon:cup' },
];
const TREASURES = [
  { id: 't-pearl', s: 'sea', name: 'Moon pearl', rod: 1 },
  { id: 't-bottle', s: 'sea', name: 'Letter in a bottle', rod: 1 },
  { id: 't-compass', s: 'sea', name: 'Old compass', rod: 1 },
  { id: 't-bell', s: 'sea', name: 'Ship’s bell', rod: 2 },
  { id: 't-helmet', s: 'sea', name: 'Diver’s helmet', rod: 2 },
  { id: 't-coral', s: 'sea', name: 'Coral crown', rod: 3 },
  { id: 't-chest', s: 'sea', name: 'Tiny sea chest', rod: 4 },
  { id: 't-trident', s: 'sea', name: 'Sea king’s fork', rod: 5 },

  { id: 't-ammonite', s: 'dig', name: 'Curly fossil' },
  { id: 't-key', s: 'dig', name: 'Key to somewhere' },
  { id: 't-amber', s: 'dig', name: 'Bee in amber' },
  { id: 't-geode', s: 'dig', name: 'Purple geode' },
  { id: 't-vase', s: 'dig', name: 'Mended vase' },
  { id: 't-star', s: 'dig', name: 'Fallen star' },
  { id: 't-acorn', s: 'dig', name: 'Golden acorn' },
  { id: 't-egg', s: 'dig', name: 'Mystery egg' },
  // these are deeper down: only the metal detector finds them
  { id: 't-ring', s: 'dig', name: 'Lost ring', metal: 1, how: 'Use the metal detector' },
  { id: 't-horseshoe', s: 'dig', name: 'Lucky horseshoe', metal: 1, how: 'Use the metal detector' },
  { id: 't-soldier', s: 'dig', name: 'Tin soldier', metal: 1, how: 'Use the metal detector' },
  { id: 't-spoon', s: 'dig', name: 'Giant’s spoon', metal: 1, how: 'Use the metal detector' },
  { id: 't-robot', s: 'dig', name: 'Clockwork robot', metal: 1, how: 'Use the metal detector' },
  { id: 't-crown', s: 'dig', name: 'Tiny crown', metal: 1, how: 'Use the metal detector' },

  { id: 't-pell', s: 'pal', of: 'pell', name: 'First stamp' },
  { id: 't-bram', s: 'pal', of: 'bram', name: 'Captain’s boat' },
  { id: 't-thimble', s: 'pal', of: 'thimble', name: 'Little teapot' },
  { id: 't-nim', s: 'pal', of: 'nim', name: 'Jar of mist' },
  { id: 't-juniper', s: 'pal', of: 'juniper', name: 'Kite number 42' },
  { id: 't-marlo', s: 'pal', of: 'marlo', name: 'Tiny concertina' },
  { id: 't-quill', s: 'pal', of: 'quill', name: 'Heron feather' },
  { id: 't-hush', s: 'pal', of: 'hush', name: 'Seven-sided flake' },
  { id: 't-finlo', s: 'pal', of: 'finlo', name: 'The other boot' },
  { id: 't-poppy', s: 'pal', of: 'poppy', name: 'Singing sprout' },
  { id: 't-rory', s: 'pal', of: 'rory', name: 'Golden plectrum' },
  { id: 't-iris', s: 'pal', of: 'iris', name: 'Dented lens' },
  { id: 't-rusty', s: 'pal', of: 'rusty', name: 'Grandfather’s bell' },
  { id: 't-tumble', s: 'pal', of: 'tumble', name: 'Medal for effort' },
  { id: 't-basil', s: 'pal', of: 'basil', name: 'Tiny seascape' },
  { id: 't-olive', s: 'pal', of: 'olive', name: 'Pocket planet' },

  { id: 't-fest0', s: 'day', name: 'Harvest lantern', how: 'Autumn, day 28' },
  { id: 't-fest1', s: 'day', name: 'Snow globe', how: 'Winter, day 28' },
  { id: 't-fest2', s: 'day', name: 'Blossom tree', how: 'Spring, day 28' },
  { id: 't-fest3', s: 'day', name: 'Sun and waves', how: 'Summer, day 28' },
  { id: 't-cup', s: 'day', name: 'Golden fish cup', how: 'Win a contest' },
  { id: 't-medal', s: 'day', name: 'Good try medal', how: 'Join a contest' },
  { id: 't-week', s: 'day', name: 'Seven-day clock', how: 'Stay a week' },
  { id: 't-wish', s: 'day', name: 'Fallen wish', how: 'Catch a falling star' },
  { id: 't-noon', s: 'day', name: 'Midnight at noon', how: 'Watch an eclipse' },
  { id: 't-chart', s: 'day', name: 'Star chart', how: 'Find every star picture' },
  { id: 't-oom', s: 'day', name: 'Little Oom', how: 'Stay a year' },

  { id: 't-coin', s: 'cafe', name: 'First coin', how: 'Earn your first Cove Coin at the café', at: (S) => Number(S.best > 0 || S.till > 0) },
  { id: 't-pan', s: 'cafe', name: 'Golden pan', how: '50 perfect plates', at: (S) => S.perfect / 50 },
  { id: 't-tower', s: 'cafe', name: 'Cup tower', how: 'Serve 250 plates', at: (S) => S.served / 250 },
  { id: 't-cake', s: 'cafe', name: 'Glass cake', how: 'A dish with 5 stars', at: (S, G) => G.best / 5 },
  { id: 't-crew', s: 'cafe', name: 'Crew of three', how: 'Hire three helpers', at: (S) => Object.keys(S.staff).length / 3 },
  { id: 't-model', s: 'cafe', name: 'Tiny cafe', how: 'Build the big hall', at: (S) => ['room2', 'room3', 'room4'].filter((r) => S.own[r]).length / 3 },
  { id: 't-bean', s: 'cafe', name: 'Diamond bean', how: 'Cove level 25', at: (S, G) => G.level / 25 },
  { id: 't-kettle', s: 'cafe', name: 'Royal kettle', how: 'Serve 2,000 plates', at: (S) => S.served / 2000 },
];
const Treasure = (() => {
  const { low } = Houses.parts,
    { rod } = Wear,
    BY = Object.fromEntries(TREASURES.map((t) => [t.id, t])),
    FLAT = [Math.PI / 2, 0, 0],
    GOLD = '#f2bd45',
    DEEP = '#c98a2a',
    WOOD = '#a9714f',
    DARK = '#6f4738',
    CREAM = '#fff3dc',
    INK = '#3a2f42',
    ball = (k, c, p, s, b, r) => k.add(GEO.sph(14, 10), c, p, s, r || [0, 0, 0], b, 0.16),
    dot = (k, c, p, s, b, r) => k.add(GEO.sph(7, 5), c, p, s, r || [0, 0, 0], b, 0.1),
    ring = (k, c, p, r, t, rot = [0, 0, 0]) => k.add(GEO.tor(t, TAU, 24), c, p, r, rot, 'lit', 0),
    disc = (k, c, p, r, h, n = 24, b) => k.add(GEO.cyl(1, n), c, p, [r, h, r], FLAT, b, 0.05),
    around = (n, f) => Array.from({ length: n }, (_, i) => f((i / n) * TAU, i)),
    // a small stand: dark wood with a brass line
    stand = (k, r = 0.17, h = 0.07) => {
      low(k, DARK, [0, h / 2, 0], r, h, 0.9, 20);
      low(k, GOLD, [0, h * 0.9, 0], r * 0.92, 0.015, 1, 20);
      return h;
    },
    star = (r, q, n = 5) => around(n * 2, (a, i) => [Math.sin(a) * r * (i % 2 ? q : 1), Math.cos(a) * r * (i % 2 ? q : 1)]),
    face = (k, x, y, z, s = 1) => {
      for (const q of [-1, 1]) {
        dot(k, INK, [x + q * 0.05 * s, y, z], [0.014 * s, 0.02 * s, 0.01]);
        dot(k, '#ff9d98', [x + q * 0.085 * s, y - 0.03 * s, z - 0.005], [0.02 * s, 0.012 * s, 0.008]);
      }
      rod(k, INK, [[x - 0.02 * s, y - 0.02 * s, z], [x, y - 0.033 * s, z + 0.003], [x + 0.02 * s, y - 0.02 * s, z]], 0.006 * s, 4);
    };
  const MAKE = {
    't-pearl'(k) {
      // an open shell with the pearl in it
      for (const [tilt, y, z] of [[-0.25, 0.09, 0.02], [-1.75, 0.2, -0.13]]) {
        k.push(0, y, z, 0, 1, tilt);
        ball(k, '#f7a8b8', [0, 0, 0], [0.25, 0.06, 0.2]);
        for (let i = -3; i <= 3; i++) k.cap(i % 2 ? '#ffd0d8' : '#f08fa6', [i * 0.066, -0.035, 0.03], 0.03, 0.24 - Math.abs(i) * 0.03, [Math.PI / 2, 0, -i * 0.12]);
        ball(k, '#fff1e6', [0, 0.03, 0.01], [0.2, 0.045, 0.15]);
        k.pop();
      }
      ball(k, '#fdf6ff', [0, 0.21, 0.02], 0.1, 'glow');
      dot(k, '#ffffff', [-0.035, 0.25, 0.1], 0.02, 'glow');
    },
    't-bottle'(k) {
      for (const s of [-1, 1]) k.lo(WOOD, [s * 0.13, 0.05, 0], 0.05, 0.1, 0.2, 0.02);
      k.push(0, 0.19, 0, 0, 1, 0, Math.PI / 2 - 0.12);
      k.lathe('#8fd6c4', [[0, -0.24], [0.1, -0.24], [0.12, -0.2], [0.12, 0.06], [0.05, 0.15], [0.045, 0.25], [0.06, 0.26], [0, 0.26]], [0, 0, 0]);
      low(k, '#c98a5a', [0, 0.29, 0], 0.045, 0.08, 1.1, 10);
      k.lo(CREAM, [0, -0.08, 0.075], 0.13, 0.2, 0.1, 0.045);
      for (let i = 0; i < 3; i++) k.lo('#8a6a5a', [0.03 - i * 0.03, -0.08, 0.128], 0.008, 0.13, 0.006, 0.003);
      dot(k, '#e0505f', [0, -0.16, 0.13], [0.025, 0.025, 0.012]);
      k.pop();
    },
    't-compass'(k) {
      const h = stand(k);
      k.push(0, h + 0.2, 0, 0, 1, -0.16);
      disc(k, GOLD, [0, 0, 0], 0.2, 0.09);
      ring(k, DEEP, [0, 0, 0.045], 0.185, 0.1);
      disc(k, CREAM, [0, 0, 0.045], 0.165, 0.02);
      for (const a of [0, 1, 2, 3]) dot(k, '#3f8f98', [Math.sin(a * 1.571) * 0.135, Math.cos(a * 1.571) * 0.135, 0.06], 0.014);
      k.push(0, 0, 0.065, 0, 1, 0, -0.6);
      k.shape('#e0505f', [[-0.03, 0], [0, 0.12], [0.03, 0]], 0.012, undefined, undefined, 'lit', 0.004);
      k.shape('#41506a', [[-0.03, 0], [0, -0.12], [0.03, 0]], 0.012, undefined, undefined, 'lit', 0.004);
      k.pop();
      dot(k, GOLD, [0, 0, 0.08], 0.02);
      ring(k, GOLD, [0, 0.235, 0], 0.045, 0.25);
      k.pop();
    },
    't-bell'(k) {
      for (const s of [-1, 1]) rod(k, WOOD, [[s * 0.2, 0, 0], [s * 0.2, 0.46, 0]], 0.028, 7);
      k.lo(WOOD, [0, 0.03, 0], 0.5, 0.06, 0.24, 0.02);
      rod(k, WOOD, [[-0.24, 0.47, 0], [0.24, 0.47, 0]], 0.032, 7);
      k.lathe(GOLD, [[0.17, 0], [0.15, 0.03], [0.115, 0.12], [0.095, 0.22], [0.05, 0.28], [0, 0.29]], [0, 0.13, 0]);
      ring(k, DEEP, [0, 0.15, 0], 0.16, 0.1, FLAT);
      ring(k, DEEP, [0, 0.3, 0], 0.108, 0.08, FLAT);
      dot(k, DARK, [0, 0.12, 0], 0.04);
      rod(k, '#e0505f', [[0, 0.09, 0], [0.02, 0.04, 0.05]], 0.012, 4);
    },
    't-helmet'(k) {
      low(k, '#c9803f', [0, 0.06, 0], 0.24, 0.12, 0.8, 20);
      for (const [x, y, z] of around(8, (a) => [Math.sin(a) * 0.215, 0.09, Math.cos(a) * 0.215])) dot(k, GOLD, [x, y, z], 0.018);
      ball(k, '#dd9650', [0, 0.29, 0], [0.2, 0.2, 0.2]);
      for (const [a, r] of [[0, 0.11], [1.35, 0.08], [-1.35, 0.08]]) {
        k.push(0, 0.29, 0, a);
        disc(k, GOLD, [0, 0, 0.19], r, 0.05);
        disc(k, '#3f7f93', [0, 0, 0.21], r * 0.76, 0.03);
        dot(k, '#c9f2f2', [-r * 0.3, r * 0.3, 0.226], [r * 0.24, r * 0.16, 0.01]);
        k.pop();
      }
      for (const s of [-1, 0, 1]) k.lo(GOLD, [s * 0.05, 0.29, 0.225], 0.012, 0.17, 0.012, 0.005);
      low(k, GOLD, [0, 0.5, 0], 0.05, 0.05, 1, 12);
    },
    't-coral'(k) {
      const h = stand(k, 0.21);
      ring(k, '#ff7f6f', [0, h + 0.05, 0], 0.17, 0.2, FLAT);
      ring(k, '#ff9f8a', [0, h + 0.1, 0], 0.165, 0.14, FLAT);
      for (const [a, i] of around(7, (a, i) => [a, i])) {
        const x = Math.sin(a) * 0.165,
          z = Math.cos(a) * 0.165,
          H = i % 2 ? 0.24 : 0.34;
        rod(k, i % 2 ? '#ffa28e' : '#ff7466', [[x, h + 0.08, z], [x * 1.12, h + H * 0.6, z * 1.12], [x * 1.25, h + H, z * 1.25]], [0.028, 0.024, 0.014], 6);
        rod(k, '#ff8a7a', [[x * 1.1, h + H * 0.5, z * 1.1], [x * 1.1 + z * 0.35, h + H * 0.8, z * 1.1 - x * 0.35]], [0.018, 0.011], 5);
        dot(k, '#fff6fb', [x * 1.26, h + H + 0.012, z * 1.26], 0.024);
      }
      dot(k, '#7fe0dc', [0, h + 0.09, 0.2], [0.04, 0.045, 0.025], 'glow');
    },
    't-chest'(k) {
      k.lo('#9a6240', [0, 0.11, 0], 0.46, 0.22, 0.3, 0.03);
      k.push(0, 0.22, -0.14, 0, 1, -0.75);
      k.add(GEO.cyl(1, 16), '#a96d46', [0, 0.03, 0.15], [0.14, 0.46, 0.15], [0, 0, Math.PI / 2]);
      for (const x of [-0.17, 0.17]) k.add(GEO.cyl(1, 16), GOLD, [x, 0.03, 0.15], [0.148, 0.045, 0.158], [0, 0, Math.PI / 2]);
      k.pop();
      for (const x of [-0.17, 0.17]) k.lo(GOLD, [x, 0.11, 0], 0.045, 0.23, 0.315, 0.01);
      ball(k, '#ffd35c', [0, 0.22, 0.01], [0.19, 0.06, 0.12]);
      const r = rng(4);
      for (let i = 0; i < 15; i++) k.add(GEO.cyl(1, 10), i % 4 ? '#ffd35c' : '#ffe9a0', [(r() - 0.5) * 0.32, 0.27 + r() * 0.03, (r() - 0.4) * 0.18], [0.04, 0.012, 0.04], [r() - 0.5, 0, r() - 0.5]);
      dot(k, '#e8566f', [0.09, 0.3, 0.06], 0.036, 'glow');
      dot(k, '#6fd0e0', [-0.08, 0.3, 0.07], 0.032, 'glow');
      disc(k, GOLD, [0, 0.15, 0.155], 0.045, 0.02);
      dot(k, INK, [0, 0.15, 0.168], [0.012, 0.018, 0.008]);
    },
    't-trident'(k) {
      const h = stand(k, 0.16);
      ball(k, '#49b3bd', [0, h + 0.03, 0], [0.12, 0.06, 0.12]);
      rod(k, GOLD, [[0, h, 0], [0, 0.4, 0]], 0.022, 8);
      ring(k, '#49b3bd', [0, 0.2, 0], 0.03, 0.35, FLAT);
      rod(k, GOLD, [[-0.13, 0.52, 0], [-0.13, 0.42, 0], [-0.08, 0.36, 0], [0, 0.345, 0], [0.08, 0.36, 0], [0.13, 0.42, 0], [0.13, 0.52, 0]], 0.02, 7);
      rod(k, GOLD, [[0, 0.38, 0], [0, 0.56, 0]], 0.02, 7);
      for (const [x, y] of [[-0.13, 0.54], [0, 0.59], [0.13, 0.54]]) k.add(GEO.cone(8), '#ffe39a', [x, y, 0], [0.038, 0.09, 0.03]);
      dot(k, '#7ff0ea', [0, 0.355, 0.02], 0.038, 'glow');
    },
    't-ammonite'(k) {
      const h = stand(k);
      k.push(0, h + 0.19, 0);
      let a = 0.6,
        r = 0.02;
      for (let i = 0; i < 30; i++) {
        const s = 0.022 + i * 0.0021;
        ball(k, i % 2 ? '#d8b083' : '#b98a62', [Math.cos(a) * r, Math.sin(a) * r, 0], [s, s, s * 1.15]);
        a += 0.44 - i * 0.004;
        r += 0.0047;
      }
      dot(k, '#ffe2b0', [0, 0, 0.03], 0.024);
      k.pop();
    },
    't-key'(k) {
      const h = stand(k);
      rod(k, GOLD, [[0, h, -0.03], [0, h + 0.05, -0.03]], 0.03, 6);
      k.push(0, h + 0.2, 0, 0, 1, 0, 0.5);
      rod(k, '#cfa04a', [[0, 0.06, 0], [0, -0.2, 0]], 0.022, 8);
      for (const [x, y] of [[-0.045, 0.1], [0.045, 0.1], [0, 0.17]]) ring(k, '#cfa04a', [x, y, 0], 0.048, 0.3);
      dot(k, '#6fc8d8', [0, 0.118, 0.012], 0.024, 'glow');
      for (const [y, w] of [[-0.13, 0.08], [-0.185, 0.1]]) k.lo('#cfa04a', [w / 2, y, 0], w, 0.03, 0.03, 0.008);
      k.pop();
    },
    't-amber'(k) {
      const h = stand(k);
      ball(k, '#ffa632', [0, h + 0.17, 0], [0.17, 0.19, 0.12], 'glow');
      ball(k, '#ffc96a', [-0.03, h + 0.2, 0.05], [0.11, 0.12, 0.08], 'glow');
      k.push(0.01, h + 0.17, 0.125, 0, 1, 0, 0.3);
      ball(k, '#5a3424', [0, 0, 0], [0.055, 0.034, 0.02]);
      for (const x of [-0.015, 0.02]) k.lo('#ffd35c', [x, 0, 0.012], 0.014, 0.06, 0.016, 0.004);
      dot(k, '#5a3424', [0.058, 0.004, 0], 0.024);
      for (const s of [-1, 1]) dot(k, '#fff6df', [-0.005, 0.045 + s * 0.006, 0], [0.024, 0.036, 0.008], 'lit', [0, 0, s * 0.5]);
      k.pop();
    },
    't-geode'(k) {
      const h = stand(k, 0.2);
      k.push(0, h + 0.17, 0, 0.2);
      ball(k, '#8a8494', [0, 0, -0.04], [0.21, 0.2, 0.15]);
      disc(k, '#efe6f6', [0, 0, 0.062], 0.185, 0.03);
      disc(k, '#8f5fc0', [0, 0, 0.072], 0.155, 0.03);
      const r = rng(9);
      for (let i = 0; i < 26; i++) {
        const a = i * 2.4,
          q = 0.03 + (i / 26) * 0.12,
          L = 0.05 + r() * 0.06;
        k.add(GEO.cone(5), ['#b98aea', '#8f5fc0', '#dcbcff'][i % 3], [Math.cos(a) * q, Math.sin(a) * q, 0.08 + L * 0.3], [0.022 + r() * 0.012, L, 0.026], [Math.PI / 2 + Math.sin(a) * 0.5, 0, Math.cos(a) * 0.5], i % 4 ? 'lit' : 'glow', 0);
      }
      k.pop();
    },
    't-vase'(k) {
      k.lathe('#5f8fbf', [[0, 0], [0.09, 0], [0.1, 0.03], [0.19, 0.15], [0.18, 0.27], [0.08, 0.38], [0.075, 0.43], [0.12, 0.48], [0.1, 0.48], [0, 0.4]], [0, 0, 0]);
      ring(k, CREAM, [0, 0.3, 0], 0.16, 0.07, FLAT);
      for (const [a, i] of around(8, (a, i) => [a, i])) dot(k, i % 2 ? CREAM : '#ffb9a0', [Math.sin(a) * 0.192, 0.19, Math.cos(a) * 0.192], [0.028, 0.034, 0.028]);
      // mended with gold
      rod(k, GOLD, [[-0.05, 0.42, 0.075], [-0.02, 0.35, 0.13], [-0.07, 0.29, 0.165], [0.01, 0.22, 0.193], [-0.03, 0.13, 0.18], [0.03, 0.06, 0.13]], 0.011, 5);
      rod(k, GOLD, [[0.01, 0.22, 0.193], [0.09, 0.25, 0.165], [0.14, 0.22, 0.135]], 0.01, 5);
      for (const s of [-1, 1]) rod(k, '#5f8fbf', [[s * 0.08, 0.42, 0], [s * 0.19, 0.4, 0], [s * 0.17, 0.27, 0]], 0.02, 6);
    },
    't-star'(k) {
      const h = stand(k);
      k.push(0, h + 0.24, 0, 0, 1, 0, 0.16);
      k.shape('#ffdf6a', star(0.21, 0.52), 0.07, [0, 0, 0], undefined, 'glow', 0.03);
      k.shape('#fff0a8', star(0.13, 0.55), 0.09, [0, 0, 0], undefined, 'glow', 0.03);
      face(k, 0, 0.01, 0.085, 1.1);
      k.pop();
      for (const [x, y, s] of [[-0.24, 0.45, 0.018], [0.25, 0.2, 0.022], [0.22, 0.5, 0.014]]) dot(k, '#fff3b8', [x, y, 0], s, 'glow');
    },
    't-acorn'(k) {
      const h = stand(k);
      k.lathe('#ffd052', [[0, 0], [0.05, 0.02], [0.12, 0.1], [0.14, 0.2], [0.13, 0.25], [0, 0.25]], [0, h, 0]);
      ball(k, '#c07a2e', [0, h + 0.25, 0], [0.165, 0.09, 0.165]);
      for (let j = 0; j < 3; j++) for (const [a] of around(13 - j * 3, (a) => [a])) dot(k, j % 2 ? '#d98f3c' : '#b06c28', [Math.sin(a + j * 0.3) * (0.16 - j * 0.045), h + 0.25 + j * 0.035, Math.cos(a + j * 0.3) * (0.16 - j * 0.045)], 0.03);
      rod(k, '#8a5530', [[0, h + 0.33, 0], [0.03, h + 0.42, 0]], [0.018, 0.024], 6);
      dot(k, '#fff3c0', [-0.06, h + 0.16, 0.115], [0.02, 0.045, 0.012], 'glow', [0, 0, -0.2]);
    },
    't-egg'(k) {
      for (const [a, i] of around(11, (a, i) => [a, i])) rod(k, i % 2 ? '#c9995c' : '#a97a48', [[Math.sin(a) * 0.1, 0.02, Math.cos(a) * 0.1], [Math.sin(a + 0.6) * 0.22, 0.07, Math.cos(a + 0.6) * 0.22], [Math.sin(a + 1.3) * 0.2, 0.12, Math.cos(a + 1.3) * 0.2]], 0.024, 5);
      k.lathe('#a9e0d0', [[0, 0], [0.1, 0.03], [0.155, 0.14], [0.14, 0.25], [0.08, 0.35], [0, 0.39]], [0, 0.05, 0]);
      for (const [a, y, s] of [[0.2, 0.2, 0.036], [-0.7, 0.28, 0.03], [0.9, 0.3, 0.026], [-0.2, 0.36, 0.024], [2.4, 0.24, 0.04], [-1.7, 0.18, 0.034], [3.6, 0.32, 0.03]]) dot(k, '#5fae9c', [Math.sin(a) * (0.153 - Math.abs(y - 0.2) * 0.22), y, Math.cos(a) * (0.153 - Math.abs(y - 0.2) * 0.22)], [s, s, s * 0.6], 'lit', [0, a, 0]);
      rod(k, '#3f7f74', [[-0.02, 0.41, 0.055], [0.02, 0.38, 0.08], [0, 0.35, 0.105], [0.05, 0.33, 0.105]], 0.006, 4);
    },
    't-ring'(k) {
      const h = stand(k);
      ball(k, '#8a5aa8', [0, h + 0.03, 0], [0.13, 0.05, 0.11]);
      ring(k, GOLD, [0, h + 0.17, 0], 0.105, 0.16);
      ring(k, '#ffe9a0', [0, h + 0.17, 0.012], 0.105, 0.06);
      k.shape('#8fe0ff', star(0.075, 0.72, 4), 0.06, [0, h + 0.33, -0.03]);
      dot(k, '#ffffff', [-0.02, h + 0.35, 0.045], 0.018, 'glow');
      for (const q of [-1, 1]) rod(k, GOLD, [[q * 0.03, h + 0.26, 0], [q * 0.055, h + 0.31, 0]], 0.014, 5);
    },
    't-horseshoe'(k) {
      const h = stand(k),
        L = around(11, (a, i) => { const q = -2.45 + (i / 10) * 4.9; return [Math.sin(q) * 0.15, h + 0.2 - Math.cos(q) * 0.165, 0]; });
      rod(k, '#7f8fa0', L, 0.042, 7);
      for (const i of [1, 3, 5, 7, 9]) dot(k, '#4a5563', [L[i][0], L[i][1], 0.04], 0.013);
      for (const q of [-1, 1]) ball(k, '#e8566f', [q * 0.05, h + 0.045, 0.05], [0.055, 0.035, 0.025], 'lit', [0, 0, q * 0.4]);
      dot(k, '#c9405a', [0, h + 0.045, 0.07], 0.022);
    },
    't-soldier'(k) {
      const h = stand(k);
      for (const q of [-1, 1]) k.lo('#3f5486', [q * 0.035, h + 0.08, 0], 0.055, 0.16, 0.06, 0.015), k.lo(INK, [q * 0.035, h + 0.015, 0.012], 0.06, 0.03, 0.085, 0.012);
      k.lo('#d9604c', [0, h + 0.22, 0], 0.15, 0.15, 0.09, 0.03);
      for (const q of [-1, 1]) k.cap('#d9604c', [q * 0.095, h + 0.21, 0], 0.025, 0.1, [0, 0, q * 0.12]), k.lo('#fff3dc', [q * 0.03, h + 0.22, 0.047], 0.02, 0.15, 0.01, 0.004, [0, 0, q * 0.5]);
      ball(k, '#ffd9bf', [0, h + 0.36, 0], [0.065, 0.065, 0.06]);
      face(k, 0, h + 0.365, 0.058, 0.6);
      low(k, INK, [0, h + 0.455, 0], 0.062, 0.12, 1.08, 14);
      low(k, GOLD, [0, h + 0.405, 0], 0.068, 0.02, 1, 14);
      dot(k, '#e8566f', [0, h + 0.535, 0], [0.02, 0.035, 0.02]);
    },
    't-spoon'(k) {
      const h = stand(k);
      k.push(0, h, 0, 0, 1, 0, -0.16);
      rod(k, '#b9c8d2', [[0, 0, 0], [0.01, 0.16, 0], [0, 0.27, 0]], [0.034, 0.02, 0.026], 7);
      ball(k, '#cfdbe3', [0, 0.37, 0], [0.095, 0.125, 0.035]);
      ball(k, '#9fb0bd', [0, 0.375, 0.02], [0.072, 0.1, 0.025]);
      dot(k, '#ffffff', [-0.03, 0.42, 0.043], [0.012, 0.03, 0.006], 'glow', [0, 0, -0.3]);
      k.pop();
      for (const q of [-1, 1]) dot(k, GOLD, [q * 0.12, h + 0.02, 0.06], 0.022);
    },
    't-robot'(k) {
      for (const q of [-1, 1]) k.lo('#6f8794', [q * 0.06, 0.045, 0.01], 0.085, 0.09, 0.13, 0.025), rod(k, '#8fa3ad', [[q * 0.13, 0.24, 0], [q * 0.19, 0.18, 0.02], [q * 0.17, 0.12, 0.05]], 0.02, 6), dot(k, '#d9604c', [q * 0.17, 0.11, 0.05], 0.03);
      k.lo('#5fa39a', [0, 0.2, 0], 0.24, 0.22, 0.17, 0.035);
      k.lo('#fff3dc', [0, 0.21, 0.085], 0.13, 0.11, 0.012, 0.015);
      for (const [x, c] of [[-0.035, '#e8566f'], [0, '#ffd24d'], [0.035, '#7fb7d8']]) dot(k, c, [x, 0.225, 0.095], 0.013, 'glow');
      k.lo('#7fc0b6', [0, 0.39, 0], 0.2, 0.15, 0.15, 0.035);
      for (const q of [-1, 1]) disc(k, '#fff6c9', [q * 0.045, 0.4, 0.077], 0.028, 0.012, 14, 'glow'), dot(k, INK, [q * 0.045, 0.4, 0.086], 0.011);
      rod(k, INK, [[-0.03, 0.35, 0.077], [0, 0.342, 0.08], [0.03, 0.35, 0.077]], 0.006, 4);
      rod(k, '#8fa3ad', [[0, 0.46, 0], [0, 0.53, 0]], 0.01, 5);
      dot(k, '#e8566f', [0, 0.54, 0], 0.026, 'glow');
      rod(k, GOLD, [[0, 0.22, -0.08], [0, 0.22, -0.15]], 0.014, 5);
      for (const q of [-1, 1]) ball(k, GOLD, [q * 0.04, 0.22, -0.16], [0.04, 0.03, 0.012]);
    },
    't-crown'(k) {
      const h = stand(k);
      ball(k, '#c9405a', [0, h + 0.05, 0], [0.17, 0.06, 0.15]);
      for (const q of [-1, 1]) for (const z of [-1, 1]) dot(k, GOLD, [q * 0.14, h + 0.05, z * 0.1], 0.02);
      low(k, GOLD, [0, h + 0.14, 0], 0.115, 0.07, 1.04, 22);
      for (const [a, i] of around(6, (a, i) => [a, i])) {
        k.k(GOLD, [Math.sin(a) * 0.112, h + 0.21, Math.cos(a) * 0.112], 0.045, 0.13);
        dot(k, i % 2 ? '#8fe0ff' : '#ff8fa6', [Math.sin(a) * 0.115, h + 0.285, Math.cos(a) * 0.115], 0.02, 'glow');
      }
      ball(k, '#a83a52', [0, h + 0.17, 0], [0.095, 0.07, 0.095]);
    },
    't-rory'(k) {
      const h = stand(k),
        q = h + 0.2;
      const P = Array.from({ length: 22 }, (_, i) => { const a = (i / 22) * Math.PI * 2, s = Math.sin(a), r = 0.155 + 0.03 * Math.cos(3 * (a - Math.PI / 2)) * -1; return [Math.cos(a) * r, s * r * (s < 0 ? 1.12 : 0.92)]; });
      k.shape(GOLD, P, 0.045, [0, q, -0.02]);
      ball(k, '#fff3b0', [-0.05, q + 0.06, 0.028], [0.035, 0.022, 0.006], [0, 0, 0.5]);
      for (const [x, y] of [[0.03, -0.01], [-0.03, -0.03]]) dot(k, '#c9862e', [x, q + y, 0.03], [0.022, 0.018, 0.006]);
      k.lo('#c9862e', [0.048, q + 0.035, 0.03], 0.011, 0.09, 0.008, 0.003);
      k.lo('#c9862e', [-0.012, q + 0.015, 0.03], 0.011, 0.09, 0.008, 0.003);
      k.lo('#c9862e', [0.018, q + 0.07, 0.03], 0.07, 0.02, 0.008, 0.003, [0, 0, 0.3]);
    },
    't-iris'(k) {
      const h = stand(k),
        q = h + 0.17;
      low(k, '#454354', [0, q, 0], 0.17, 0.2, 1, 24, [Math.PI / 2, 0, 0]);
      for (const z of [-0.06, 0.05]) low(k, '#5f5d70', [0, q, z], 0.18, 0.035, 1, 24, [Math.PI / 2, 0, 0]);
      low(k, GOLD, [0, q, 0.1], 0.165, 0.03, 1, 24, [Math.PI / 2, 0, 0]);
      ball(k, '#6fc3d8', [0, q, 0.1], [0.125, 0.125, 0.05]);
      dot(k, '#ffffff', [-0.045, q + 0.05, 0.145], [0.03, 0.022, 0.01], 'glow', [0, 0, 0.6]);
    },
    't-rusty'(k) {
      const h = stand(k);
      ball(k, '#d5dee4', [0, h + 0.13, 0], [0.16, 0.13, 0.16]);
      low(k, '#8fa3ad', [0, h + 0.05, 0], 0.17, 0.05, 1, 22);
      low(k, GOLD, [0, h + 0.25, 0], 0.05, 0.03, 1, 14);
      dot(k, GOLD, [0, h + 0.28, 0], 0.025);
      rod(k, '#6f8794', [[0.13, h + 0.06, 0.06], [0.23, h + 0.07, 0.1], [0.27, h + 0.11, 0.11]], 0.018, 6);
      dot(k, '#ffffff', [-0.07, h + 0.2, 0.11], [0.035, 0.022, 0.012], 'glow', [0, 0, 0.6]);
    },
    't-poppy'(k) {
      low(k, '#d9805a', [0, 0.1, 0], 0.13, 0.2, 1.25, 14);
      low(k, '#c06a48', [0, 0.2, 0], 0.17, 0.045, 1, 16);
      ball(k, '#6b4a3a', [0, 0.215, 0], [0.145, 0.03, 0.145]);
      rod(k, '#6bab5c', [[0, 0.2, 0], [0.02, 0.32, 0], [0, 0.4, 0]], 0.018, 6);
      for (const s of [-1, 1]) ball(k, '#8fce6a', [s * 0.09, 0.42, 0], [0.095, 0.03, 0.05], 'lit', [0, 0, s * 0.5]);
      face(k, 0, 0.1, 0.15, 1);
    },
    't-tumble'(k) {
      const h = stand(k);
      for (const s of [-1, 1]) k.lo('#5b8fc4', [s * 0.045, h + 0.33, 0], 0.08, 0.2, 0.02, 0.008, [0, 0, -s * 0.3]);
      k.add(GEO.cyl(1, 22), GOLD, [0, h + 0.15, 0], [0.145, 0.045, 0.145], FLAT, 'lit', 0);
      k.add(GEO.cyl(1, 22), '#ffe08a', [0, h + 0.15, 0.018], [0.112, 0.02, 0.112], FLAT, 'lit', 0);
      ball(k, '#94b372', [0, h + 0.155, 0.035], [0.065, 0.045, 0.02]);
      dot(k, '#a9bf7a', [0.075, h + 0.145, 0.035], 0.024);
      for (const s of [-1, 1]) dot(k, '#a9bf7a', [s * 0.035, h + 0.105, 0.032], 0.017);
    },
    't-basil'(k) {
      const h = stand(k);
      k.push(0, h + 0.2, 0, 0, 1, -0.14);
      k.lo(GOLD, [0, 0, -0.01], 0.46, 0.36, 0.045, 0.02);
      k.lo('#bfe6f0', [0, 0.05, 0.015], 0.38, 0.17, 0.03, 0.008);
      k.lo('#4fa9bd', [0, -0.07, 0.016], 0.38, 0.13, 0.03, 0.008);
      ball(k, '#8fb85a', [0.06, -0.01, 0.03], [0.085, 0.045, 0.014]);
      dot(k, '#ff9f4a', [-0.1, 0.07, 0.032], 0.03);
      k.shape('#fffaf0', [[-0.13, -0.05], [-0.06, -0.05], [-0.095, 0.02]], 0.008, [0, 0, 0.034], undefined, 'lit', 0.002);
      k.pop();
    },
    't-olive'(k) {
      const h = stand(k);
      ball(k, '#e8a06a', [0, h + 0.18, 0], 0.115);
      for (const y of [-0.05, 0.02, 0.07]) ring(k, '#f5c79a', [0, h + 0.18 + y, 0], Math.sqrt(0.118 ** 2 - y * y), 0.1, FLAT);
      ring(k, '#c9b2f0', [0, h + 0.18, 0], 0.19, 0.09, [1.25, 0.3, 0]);
      for (const [x, y] of [[-0.17, 0.33], [0.18, 0.36], [0.13, 0.06]]) dot(k, '#ffe58f', [x, h + y, 0.03], 0.018, 'glow');
      face(k, 0, h + 0.17, 0.115, 0.9);
    },
    't-wish'(k) {
      low(k, '#3c4f8f', [0, 0.035, 0], 0.16, 0.07, 0.9, 18);
      const P = Array.from({ length: 10 }, (_, i) => [Math.sin((i / 10) * TAU) * 0.17 * (i % 2 ? 0.52 : 1), Math.cos((i / 10) * TAU) * 0.17 * (i % 2 ? 0.52 : 1)]);
      k.shape('#ffe27a', P, 0.06, [0, 0.25, 0], undefined, 'glow', 0.02);
      for (let i = 0; i < 3; i++) rod(k, ['#ffb3c6', '#fff3b0', '#a9d6ee'][i], [[-0.09, 0.3 - i * 0.05, -0.03], [-0.2, 0.36 - i * 0.05, -0.04], [-0.29, 0.37 - i * 0.06, -0.04]], [0.02, 0.014, 0.004], 5);
      face(k, 0, 0.24, 0.045, 1);
    },
    't-noon'(k) {
      const h = stand(k),
        q = h + 0.22;
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * TAU,
          r = i % 2 ? 0.2 : 0.235;
        k.add(GEO.cone(5), '#ffe27a', [Math.cos(a) * 0.175, q + Math.sin(a) * 0.175, 0], [0.028, (r - 0.15) * 1.6, 0.02], [0, 0, a - Math.PI / 2], 'glow', 0);
      }
      low(k, '#ffd24d', [0, q, 0], 0.165, 0.05, 1, 28, [Math.PI / 2, 0, 0]);
      ball(k, '#2b3350', [0, q, 0.01], [0.142, 0.142, 0.07]);
      for (const [x, y, s] of [[-0.05, 0.05, 0.011], [0.055, 0.01, 0.008], [-0.02, -0.06, 0.009], [0.04, 0.075, 0.007]]) dot(k, '#fff6d8', [x, q + y, 0.07], [s, s, 0.006], 'glow');
    },
    't-chart'(k) {
      const h = stand(k);
      k.push(0, h + 0.2, 0, 0, 1, -0.12);
      k.lo('#2f3f7a', [0, 0, 0], 0.46, 0.34, 0.03, 0.015);
      for (const s of [-1, 1]) low(k, WOOD, [s * 0.24, 0, 0], 0.024, 0.4, 1, 8), dot(k, GOLD, [s * 0.24, 0.21, 0], 0.028), dot(k, GOLD, [s * 0.24, -0.21, 0], 0.028);
      const P = [[-0.14, 0.05], [-0.05, 0.1], [0.04, 0.05], [0.06, -0.04], [-0.04, -0.08], [-0.14, -0.04], [0.15, 0.1]];
      for (const [a, b] of [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [2, 6]]) rod(k, '#ffe7a0', [[...P[a], 0.02], [...P[b], 0.02]], 0.005, 4);
      for (const [x, y] of P) dot(k, '#fff3b0', [x, y, 0.024], 0.014, 'glow');
      k.pop();
    },
    't-pell'(k) {
      const h = stand(k);
      k.push(0, h + 0.2, 0, 0, 1, -0.12);
      k.lo(GOLD, [0, 0, -0.01], 0.36, 0.4, 0.04, 0.02);
      for (let i = 0; i < 6; i++) for (const s of [-1, 1]) dot(k, CREAM, [-0.125 + i * 0.05, s * 0.155, 0.015], 0.024), dot(k, CREAM, [s * 0.135, -0.13 + i * 0.052, 0.015], 0.024);
      k.lo(CREAM, [0, 0, 0.015], 0.27, 0.31, 0.03, 0.01);
      k.lo('#7cc3e0', [0, 0.01, 0.03], 0.21, 0.24, 0.02, 0.008);
      ball(k, '#fff6e4', [0, 0.02, 0.045], [0.06, 0.045, 0.02]);
      dot(k, '#fff6e4', [0.055, 0.06, 0.045], [0.032, 0.03, 0.018]);
      dot(k, '#ff9f3c', [0.092, 0.058, 0.045], [0.018, 0.01, 0.012]);
      dot(k, INK, [0.062, 0.066, 0.063], 0.007);
      for (const s of [0, 1]) k.lo('#3f8f98', [0, -0.06 - s * 0.035, 0.044], 0.17, 0.014, 0.008, 0.004);
      k.pop();
    },
    't-bram'(k) {
      const h = stand(k, 0.2);
      k.push(0, h, 0, 0.35);
      loftBoat(k);
      rod(k, WOOD, [[0, 0.1, 0], [0, 0.5, 0]], 0.014, 6);
      k.shape(CREAM, [[0.02, 0.17], [0.2, 0.17], [0.02, 0.47]], 0.012, [0, 0, 0], undefined, 'lit', 0.006);
      k.shape('#e0705a', [[-0.02, 0.17], [-0.15, 0.17], [-0.02, 0.4]], 0.012, [0, 0, 0], undefined, 'lit', 0.006);
      k.shape(GOLD, [[0, 0.49], [0.08, 0.515], [0, 0.54]], 0.01, [0, 0, 0], undefined, 'lit', 0.004);
      k.pop();
    },
    't-thimble'(k) {
      ball(k, '#f6d7e0', [0, 0.17, 0], [0.18, 0.155, 0.16]);
      low(k, '#e88aa8', [0, 0.03, 0], 0.11, 0.05, 1, 18);
      ball(k, '#e88aa8', [0, 0.3, 0], [0.1, 0.04, 0.1]);
      dot(k, GOLD, [0, 0.36, 0], 0.03);
      rod(k, '#f6d7e0', [[0.15, 0.13, 0], [0.24, 0.19, 0], [0.28, 0.29, 0]], [0.045, 0.032, 0.022], 8);
      rod(k, '#e88aa8', [[-0.15, 0.24, 0], [-0.27, 0.25, 0], [-0.27, 0.12, 0], [-0.15, 0.1, 0]], 0.02, 6);
      for (const [x, y] of [[-0.08, 0.12], [0.09, 0.24], [0.1, 0.1]]) for (let i = 0; i < 5; i++) dot(k, '#8f6ac0', [x + Math.cos(i * 1.257) * 0.02, y + Math.sin(i * 1.257) * 0.02, Math.sqrt(Math.max(0, 1 - (x / 0.18) ** 2 - ((y - 0.17) / 0.155) ** 2)) * 0.16 + 0.004], [0.014, 0.014, 0.006]);
      face(k, 0, 0.19, 0.162, 1);
    },
    't-nim'(k) {
      k.lathe('#cfeef0', [[0, 0], [0.15, 0], [0.17, 0.03], [0.17, 0.28], [0.12, 0.34], [0.12, 0.38], [0, 0.38]], [0, 0, 0], 1, 'win');
      for (const [x, y, z, s, c] of [[-0.06, 0.1, 0.12, 0.08, '#ffffff'], [0.05, 0.16, 0.115, 0.09, '#dff2ff'], [-0.02, 0.24, 0.12, 0.07, '#ffffff'], [0.09, 0.08, 0.1, 0.06, '#c8e4ff']]) ball(k, c, [x, y, z], [s, s * 0.7, s * 0.8]);
      low(k, WOOD, [0, 0.41, 0], 0.13, 0.08, 0.92, 16);
      rod(k, '#7fae72', [[0.13, 0.35, 0.02], [0.05, 0.345, 0.125], [-0.06, 0.345, 0.12], [-0.13, 0.35, 0.02]], 0.014, 5);
      for (const s of [-1, 1]) ball(k, '#7fae72', [s * 0.045, 0.35, 0.14], [0.045, 0.03, 0.02], 'lit', [0, 0, s * 0.4]);
      face(k, 0.03, 0.18, 0.2, 0.9);
    },
    't-juniper'(k) {
      const h = stand(k);
      rod(k, WOOD, [[0, h, -0.02], [0, h + 0.14, -0.02]], 0.014, 5);
      k.push(0, h + 0.28, 0, 0, 1, 0, -0.18);
      const P = [[0, 0.21], [0.15, 0.05], [0, -0.21], [-0.15, 0.05]];
      ['#ff8a5c', '#ffd24d', '#4fb0b8', '#e8566f'].forEach((c, i) => k.shape(c, [[0, 0.05], P[i], P[(i + 1) % 4]], 0.02, [0, 0, 0], undefined, 'lit', 0.006));
      face(k, 0, 0.06, 0.03, 1);
      k.pop();
      rod(k, '#ff8a5c', [[0.03, h + 0.08, 0.02], [0.14, h + 0.1, 0.04], [0.17, h + 0.02, 0.06], [0.25, 0.04, 0.06]], 0.008, 4);
      for (const [x, y] of [[0.13, h + 0.1], [0.2, h + 0.0]]) for (const s of [-1, 1]) dot(k, '#ffd24d', [x + s * 0.025, y, 0.06], [0.026, 0.016, 0.01], 'lit', [0, 0, s * 0.4]);
    },
    't-marlo'(k) {
      for (const s of [-1, 1]) {
        k.push(s * 0.15, 0.19, 0, 0, 1, 0, s * 0.12);
        k.add(GEO.cyl(1, 6), '#c8404f', [0, 0, 0], [0.17, 0.05, 0.17], [0, Math.PI / 2, Math.PI / 2].map((v, i) => (i === 1 ? 0 : v)));
        k.add(GEO.cyl(1, 6), GOLD, [s * 0.03, 0, 0], [0.13, 0.02, 0.13], [0, 0, Math.PI / 2]);
        for (const [y, z] of [[0.05, 0.05], [-0.03, 0.07], [0.02, -0.05]]) dot(k, CREAM, [s * 0.045, y, z], 0.018);
        k.pop();
      }
      for (let i = 0; i < 7; i++) k.add(GEO.cyl(1, 6), i % 2 ? CREAM : '#4a5f9a', [-0.108 + i * 0.036, 0.19 + Math.sin((i / 6) * Math.PI) * 0.02, 0], [i % 2 ? 0.13 : 0.155, 0.03, i % 2 ? 0.13 : 0.155], [0, 0, Math.PI / 2 - (i - 3) * 0.04]);
      for (const [x, y] of [[-0.05, 0.42], [0.09, 0.47]]) dot(k, INK, [x, y, 0], [0.024, 0.018, 0.014]), rod(k, INK, [[x + 0.02, y, 0], [x + 0.02, y + 0.08, 0], [x + 0.045, y + 0.06, 0]], 0.007, 4);
    },
    't-quill'(k) {
      low(k, '#3f5a7a', [0, 0.06, 0], 0.13, 0.12, 0.8, 16);
      low(k, GOLD, [0, 0.125, 0], 0.07, 0.03, 1, 14);
      k.push(0, 0.12, 0, 0, 1, 0, -0.35);
      const L = 15;
      for (let i = 0; i < L; i++) {
        const t = i / (L - 1),
          w = 0.085 * Math.sin((0.12 + t * 0.88) * Math.PI) ** 0.7 + 0.008;
        for (const s of [-1, 1]) ball(k, mixc('#6d8fb8', '#e8f1fa', t > 0.8 ? 0 : 0.35 + 0.5 * t), [s * w * 0.55, 0.11 + t * 0.31, 0], [w * 0.7, 0.022, 0.012], 'lit', [0, 0, s * 0.7]);
      }
      rod(k, CREAM, [[0, -0.02, 0.012], [0.004, 0.2, 0.014], [0, 0.45, 0.01]], [0.011, 0.009, 0.004], 5);
      k.pop();
    },
    't-hush'(k) {
      const h = stand(k);
      k.push(0, h + 0.24, 0);
      for (const [a, i] of around(7, (a, i) => [a, i])) {
        k.push(0, 0, 0, 0, 1, 0, -a);
        k.lo('#d9f0ff', [0, 0.11, 0], 0.03, 0.2, 0.035, 0.012, undefined, 'glow');
        for (const [y, l] of [[0.1, 0.06], [0.155, 0.045]]) for (const s of [-1, 1]) k.lo('#bfe2fb', [s * l * 0.4, y + l * 0.3, 0], 0.02, l, 0.025, 0.008, [0, 0, -s * 0.9], 'glow');
        dot(k, i % 2 ? '#ffffff' : '#a9d3f5', [0, 0.22, 0], 0.022, 'glow');
        k.pop();
      }
      disc(k, '#a9d3f5', [0, 0, 0], 0.055, 0.05, 7, 'glow');
      dot(k, '#ffffff', [0, 0, 0.03], 0.026, 'glow');
      k.pop();
    },
    't-finlo'(k) {
      const c = '#d8a03c';
      k.lo('#7a5a3a', [0.03, 0.025, 0], 0.36, 0.05, 0.2, 0.02);
      ball(k, c, [0.1, 0.09, 0], [0.13, 0.075, 0.09]);
      low(k, c, [-0.05, 0.2, 0], 0.095, 0.3, 1.08, 14);
      ring(k, '#b9802a', [-0.05, 0.35, 0], 0.1, 0.16, FLAT);
      k.lo('#8fc7a0', [-0.01, 0.17, 0.095], 0.08, 0.08, 0.02, 0.01, [0, 0, 0.2]);
      // it holds flowers now
      for (const [x, y, q] of [[-0.12, 0.5, '#ff9fbd'], [-0.03, 0.55, '#ffffff'], [0.05, 0.48, '#ffd24d']]) {
        rod(k, '#6bab5c', [[-0.05, 0.34, 0], [x, y, 0.02]], 0.01, 4);
        for (let i = 0; i < 5; i++) dot(k, q, [x + Math.cos(i * 1.257) * 0.034, y + Math.sin(i * 1.257) * 0.034, 0.03], [0.026, 0.026, 0.012]);
        dot(k, q === '#ffd24d' ? '#e07a3c' : '#ffd24d', [x, y, 0.042], 0.017);
      }
    },
    't-fest0'(k) {
      ball(k, '#f08a3c', [0, 0.18, 0], [0.13, 0.155, 0.17]);
      for (const s of [-1, 1]) ball(k, '#f59a48', [s * 0.09, 0.18, 0], [0.12, 0.15, 0.155]);
      ball(k, '#ffd56a', [0, 0.18, 0.165], [0.075, 0.07, 0.02], 'glow');
      face(k, 0, 0.195, 0.19, 1.1);
      rod(k, '#5f8a45', [[0, 0.32, 0], [0.01, 0.4, 0], [0.06, 0.43, 0]], [0.03, 0.022, 0.018], 6);
      ball(k, '#e0505f', [-0.09, 0.35, 0.03], [0.08, 0.018, 0.05], 'lit', [0, 0.4, 0.3]);
      ball(k, '#ffc23d', [0.09, 0.34, 0.04], [0.07, 0.016, 0.045], 'lit', [0, -0.5, -0.3]);
    },
    't-fest1'(k) {
      low(k, '#c8404f', [0, 0.05, 0], 0.19, 0.1, 0.85, 20);
      low(k, GOLD, [0, 0.095, 0], 0.168, 0.02, 1, 20);
      ball(k, '#cfe9fb', [0, 0.27, -0.03], [0.185, 0.185, 0.16], 'win');
      ball(k, '#ffffff', [0, 0.15, 0.09], [0.13, 0.04, 0.07]);
      k.lo('#e8b27c', [0.02, 0.215, 0.11], 0.09, 0.09, 0.05, 0.01);
      k.shape('#c8404f', [[-0.065, 0], [0, 0.065], [0.065, 0]], 0.05, [0.02, 0.262, 0.115], undefined, 'lit', 0.008);
      k.lo('#ffe08a', [0.02, 0.215, 0.138], 0.025, 0.035, 0.01, 0.004, undefined, 'glow');
      for (const [x, y, s] of [[-0.085, 0.24, 0.045], [-0.085, 0.285, 0.035], [-0.085, 0.32, 0.024]]) k.add(GEO.cone(8), '#4f9a78', [x, y, 0.1], [s, 0.06, s]);
      const r = rng(3);
      for (let i = 0; i < 12; i++) dot(k, '#ffffff', [(r() - 0.5) * 0.26, 0.24 + r() * 0.17, 0.13 - r() * 0.03], 0.011, 'glow');
    },
    't-fest2'(k) {
      k.lo('#7fa8b8', [0, 0.05, 0], 0.34, 0.1, 0.2, 0.03);
      ball(k, '#7fbf5f', [0, 0.1, 0], [0.14, 0.03, 0.08]);
      rod(k, DARK, [[0.03, 0.1, 0], [-0.03, 0.2, 0], [0.04, 0.29, 0], [-0.04, 0.37, 0]], [0.034, 0.027, 0.02, 0.012], 7);
      rod(k, DARK, [[0.03, 0.27, 0], [0.15, 0.33, 0.02]], [0.018, 0.01], 5);
      for (const [x, y, s] of [[-0.07, 0.42, 0.11], [0.05, 0.45, 0.095], [0.16, 0.37, 0.08], [-0.15, 0.36, 0.07]]) {
        ball(k, '#ffb3cc', [x, y, 0], [s, s * 0.78, s * 0.85]);
        for (let i = 0; i < 5; i++) dot(k, i % 2 ? '#ffffff' : '#ff8fb3', [x + Math.cos(i * 1.3) * s * 0.7, y + Math.sin(i * 1.3) * s * 0.5, s * 0.66], 0.018);
      }
      for (const [x, z] of [[-0.11, 0.06], [0.1, 0.07]]) dot(k, '#ffb3cc', [x, 0.13, z], [0.02, 0.008, 0.014]);
    },
    't-fest3'(k) {
      k.lo('#e8c98f', [0, 0.03, 0], 0.44, 0.06, 0.22, 0.02);
      disc(k, '#ffc23d', [0, 0.3, -0.03], 0.15, 0.05, 26, 'glow');
      for (const [a, i] of around(12, (a, i) => [a, i])) k.add(GEO.cone(4), i % 2 ? '#ff9f3c' : '#ffd35c', [Math.sin(a) * 0.195, 0.3 + Math.cos(a) * 0.195, -0.03], [0.03, 0.07, 0.018], [0, 0, -a], 'glow', 0);
      face(k, 0, 0.32, 0.0, 1.25);
      for (const [z, y, c] of [[0.03, 0.09, '#3fa0b8'], [0.07, 0.06, '#7fd8d8']]) for (let i = 0; i < 5; i++) ball(k, c, [-0.16 + i * 0.08 + (z > 0.05 ? 0.04 : 0) * (i < 4 ? 1 : -4), y, z], [0.055, 0.055, 0.03]);
    },
    't-cup'(k) {
      const h = stand(k, 0.16, 0.09);
      k.lathe(GOLD, [[0, 0], [0.08, 0], [0.03, 0.04], [0.028, 0.1], [0.08, 0.14], [0.14, 0.22], [0.15, 0.32], [0.13, 0.32], [0, 0.28]], [0, h, 0]);
      for (const s of [-1, 1]) rod(k, GOLD, [[s * 0.14, h + 0.29, 0], [s * 0.22, h + 0.27, 0], [s * 0.2, h + 0.18, 0], [s * 0.1, h + 0.16, 0]], 0.014, 6);
      ball(k, '#5fb8d8', [-0.01, h + 0.38, 0], [0.09, 0.055, 0.04]);
      k.shape('#4a94c0', [[0, 0], [0.07, 0.05], [0.055, 0], [0.07, -0.05]], 0.02, [0.07, h + 0.38, 0], undefined, 'lit', 0.006);
      dot(k, INK, [-0.055, h + 0.39, 0.036], 0.01);
      dot(k, '#ffffff', [0, h + 0.24, 0.135], [0.03, 0.03, 0.01]);
    },
    't-medal'(k) {
      const h = stand(k);
      rod(k, WOOD, [[0, h, -0.04], [0, h + 0.4, -0.04]], 0.016, 6);
      rod(k, WOOD, [[-0.1, h + 0.4, -0.02], [0.1, h + 0.4, -0.02]], 0.016, 6);
      for (const s of [-1, 1]) k.lo(s > 0 ? '#4fa0b8' : '#fff6e4', [s * 0.035, h + 0.31, 0], 0.07, 0.2, 0.014, 0.005, [0, 0, s * 0.18]);
      disc(k, '#cfd8e2', [0, h + 0.15, 0.01], 0.12, 0.035);
      ring(k, '#a9b6c6', [0, h + 0.15, 0.028], 0.105, 0.09);
      k.shape('#f4f8fc', star(0.07, 0.5), 0.012, [0, h + 0.15, 0.034], undefined, 'lit', 0.006);
    },
    't-week'(k) {
      k.shape('#d98a5a', [[-0.17, 0], [0.17, 0], [0.17, 0.27], [0, 0.4], [-0.17, 0.27]], 0.14, [0, 0.02, 0], undefined, 'lit', 0.02);
      for (const s of [-1, 1]) k.lo('#a8503f', [s * 0.105, 0.375, 0], 0.29, 0.045, 0.22, 0.015, [0, 0, -s * 0.655]);
      disc(k, CREAM, [0, 0.2, 0.095], 0.115, 0.02);
      for (const [a, i] of around(7, (a, i) => [a, i])) dot(k, ['#e0505f', '#ff9f3c', '#ffd24d', '#7fae72', '#4fa0b8', '#6a7fc0', '#b98ad8'][i], [Math.sin(a) * 0.088, 0.2 + Math.cos(a) * 0.088, 0.108], 0.014);
      rod(k, INK, [[0, 0.2, 0.11], [0.045, 0.235, 0.11]], 0.007, 4);
      rod(k, INK, [[0, 0.2, 0.11], [-0.01, 0.265, 0.11]], 0.006, 4);
      disc(k, GOLD, [0, 0.055, 0.1], 0.03, 0.02);
    },
    't-oom'(k) {
      // the sleeping islet, small enough for a shelf
      ball(k, '#49b3bd', [0, 0.02, 0], [0.25, 0.035, 0.2]);
      ball(k, '#8fc06a', [0, 0.12, 0], [0.2, 0.16, 0.16]);
      ball(k, '#f2e2c0', [0, 0.1, 0.05], [0.15, 0.105, 0.125]);
      for (const s of [-1, 1]) rod(k, INK, [[s * 0.075 - 0.022, 0.135, 0.158], [s * 0.075, 0.122, 0.166], [s * 0.075 + 0.022, 0.135, 0.158]], 0.007, 4), dot(k, '#ff9d98', [s * 0.105, 0.1, 0.143], [0.02, 0.012, 0.01]);
      rod(k, INK, [[-0.02, 0.1, 0.172], [0, 0.09, 0.175], [0.02, 0.1, 0.172]], 0.006, 4);
      rod(k, DARK, [[0.02, 0.26, 0], [0.03, 0.36, 0]], 0.014, 5);
      for (const [x, y] of [[-0.02, 0.38], [0.07, 0.4], [0.03, 0.44]]) ball(k, '#5f9f4f', [x, y, 0], [0.06, 0.05, 0.05]);
      dot(k, '#ff9fbd', [-0.1, 0.25, 0.07], 0.022);
    },
    't-coin'(k) {
      const h = stand(k);
      k.push(0, h + 0.2, 0, 0, 1, -0.1);
      k.lo('#8a5a44', [0, 0, -0.02], 0.42, 0.42, 0.05, 0.03);
      k.lo('#fff6e4', [0, 0, 0.0], 0.33, 0.33, 0.04, 0.012);
      disc(k, GOLD, [0, 0, 0.03], 0.115, 0.035);
      ring(k, DEEP, [0, 0, 0.048], 0.095, 0.09);
      // a teacup, like on every coin
      k.shape(DEEP, [[-0.05, 0.035], [0.035, 0.035], [0.03, 0], [0.005, -0.03], [-0.02, -0.03], [-0.045, 0]], 0.008, [0, 0.003, 0.05], undefined, 'lit', 0.003);
      ring(k, DEEP, [0.042, 0.012, 0.052], 0.018, 0.011);
      k.pop();
    },
    't-pan'(k) {
      const h = stand(k);
      k.push(0, h + 0.17, 0, 0, 1, Math.PI / 2 - 0.12);
      k.lathe(GOLD, [[0, 0], [0.13, 0], [0.175, 0.06], [0.16, 0.065], [0.12, 0.018], [0, 0.018]], [0, 0, 0]);
      ball(k, '#ffffff', [0, 0.03, 0.01], [0.09, 0.018, 0.075]);
      ball(k, '#ffb52e', [0.01, 0.045, 0.01], [0.038, 0.026, 0.038]);
      k.cap(DEEP, [0, 0.035, -0.26], 0.024, 0.16, [Math.PI / 2, 0, 0]);
      k.pop();
    },
    't-tower'(k) {
      const C = ['#e0705a', '#ffd24d', '#7fc4a0', '#8fb3d9', '#ff9fbd'];
      let y = 0;
      for (let i = 0; i < 5; i++) {
        const s = 1 - i * 0.12,
          x = Math.sin(i * 2.1) * 0.022;
        low(k, CREAM, [x, y + 0.01, 0], 0.15 * s, 0.02, 1, 18);
        low(k, C[i], [x, y + 0.02 + 0.05 * s, 0], 0.085 * s, 0.1 * s, 1.3, 16);
        ring(k, C[i], [x + (i % 2 ? -1 : 1) * 0.115 * s, y + 0.02 + 0.055 * s, 0], 0.032 * s, 0.28);
        y += 0.02 + 0.1 * s;
      }
      k.shape('#ffffff', star(0.045, 0.5), 0.015, [Math.sin(8.4) * 0.022, y + 0.05, 0], undefined, 'glow', 0.005);
    },
    't-cake'(k) {
      low(k, '#dfeef4', [0, 0.02, 0], 0.09, 0.03, 0.8, 18);
      low(k, '#dfeef4', [0, 0.07, 0], 0.025, 0.1, 1, 12);
      low(k, '#f4fbff', [0, 0.125, 0], 0.21, 0.02, 1, 24);
      low(k, '#ffb9cf', [0, 0.185, 0], 0.16, 0.1, 0.98, 24);
      low(k, '#fff3f6', [0, 0.245, 0], 0.158, 0.03, 1, 24);
      low(k, '#a9e0ee', [0, 0.295, 0], 0.105, 0.08, 0.98, 22);
      for (const [a, i] of around(10, (a, i) => [a, i])) dot(k, i % 2 ? '#fff3f6' : '#ff8fb3', [Math.sin(a) * 0.15, 0.265, Math.cos(a) * 0.15], 0.024);
      for (const [a] of around(7, (a) => [a])) dot(k, '#ffffff', [Math.sin(a) * 0.095, 0.34, Math.cos(a) * 0.095], 0.02);
      dot(k, '#ff5f78', [0, 0.37, 0], 0.045, 'glow');
      rod(k, '#5f9f4f', [[0, 0.4, 0], [0.03, 0.45, 0]], 0.006, 4);
    },
    't-crew'(k) {
      k.lo(WOOD, [0, 0.03, 0], 0.5, 0.06, 0.2, 0.02);
      [['#ffffff', '#f2c9a0'], ['#e0705a', '#c98f66'], ['#7fc4a0', '#ffe0c0']].forEach(([c, s], i) => {
        const x = (i - 1) * 0.155,
          up = i === 1 ? 0.03 : 0;
        low(k, c, [x, 0.14 + up, 0], 0.072, 0.16 + up * 2, 0.72, 14);
        ball(k, s, [x, 0.29 + up * 2, 0], [0.066, 0.064, 0.06]);
        if (!i) low(k, '#ffffff', [x, 0.365, 0], 0.045, 0.06, 1.25, 12), ball(k, '#ffffff', [x, 0.4, 0], [0.066, 0.035, 0.06]);
        if (i === 1) ball(k, '#6a4a3a', [x, 0.385, -0.01], [0.07, 0.04, 0.06]);
        if (i === 2) ball(k, '#ffd24d', [x, 0.33, -0.012], [0.075, 0.045, 0.062]);
        for (const q of [-1, 1]) dot(k, INK, [x + q * 0.024, 0.292 + up * 2, 0.056], [0.007, 0.01, 0.005]);
      });
      low(k, GOLD, [0.0, 0.18, 0.075], 0.045, 0.012, 1, 14);
    },
    't-model'(k) {
      k.lo('#8fc06a', [0, 0.03, 0], 0.48, 0.06, 0.36, 0.03);
      low(k, '#fff3dc', [0, 0.14, -0.03], 0.16, 0.18, 0.95, 20);
      ball(k, '#d9604f', [0, 0.24, -0.03], [0.23, 0.13, 0.2]);
      for (const [a, y] of [[0.3, 0.32], [-0.6, 0.3], [1.3, 0.29], [-1.5, 0.31], [0, 0.35]]) dot(k, CREAM, [Math.sin(a) * 0.14, y, -0.03 + Math.cos(a) * 0.12], [0.03, 0.014, 0.03]);
      k.lo('#3f9aa0', [0.05, 0.115, 0.125], 0.07, 0.12, 0.02, 0.02);
      disc(k, '#ffe08a', [-0.065, 0.14, 0.12], 0.034, 0.02, 14, 'glow');
      for (let i = 0; i < 4; i++) k.lo(i % 2 ? CREAM : '#e0705a', [-0.1 + i * 0.03, 0.2, 0.145], 0.03, 0.014, 0.05, 0.004, [0.4, 0, 0]);
      for (const x of [-0.16, 0.16]) low(k, '#e8b27c', [x, 0.1, 0.12], 0.034, 0.02, 1, 12), low(k, WOOD, [x, 0.075, 0.12], 0.008, 0.05, 1, 6);
      rod(k, '#a06e5e', [[0.1, 0.3, -0.08], [0.11, 0.41, -0.08]], 0.024, 6);
      ball(k, '#ffffff', [0.14, 0.46, -0.08], [0.04, 0.03, 0.03]);
    },
    't-bean'(k) {
      const h = stand(k);
      k.push(0, h + 0.2, 0, 0, 1, 0, 0.5);
      k.add(G3('bean', () => new THREE.IcosahedronGeometry(1, 1)), '#d5f3ff', [0, 0, 0], [0.13, 0.19, 0.11], [0, 0.3, 0], 'win', 0);
      rod(k, '#5fa8d0', [[0.02, 0.17, 0.05], [-0.03, 0.08, 0.105], [0.03, -0.03, 0.115], [-0.02, -0.15, 0.065]], 0.012, 5);
      k.pop();
      for (const [x, y, s] of [[-0.2, h + 0.33, 0.03], [0.19, h + 0.1, 0.024], [0.17, h + 0.38, 0.018]]) k.shape('#ffffff', star(s * 1.7, 0.3, 4), 0.004, [x, y, 0.06], undefined, 'glow', 0.002);
    },
    't-kettle'(k) {
      const h = stand(k, 0.2);
      k.lathe(GOLD, [[0, 0], [0.15, 0], [0.19, 0.08], [0.17, 0.19], [0.1, 0.26], [0, 0.27]], [0, h, 0]);
      ring(k, '#c8404f', [0, h + 0.09, 0], 0.187, 0.09, FLAT);
      for (const [a, i] of around(8, (a, i) => [a, i])) dot(k, i % 2 ? '#7fe0dc' : '#ff8fa3', [Math.sin(a) * 0.2, h + 0.09, Math.cos(a) * 0.2], 0.02, 'glow');
      rod(k, GOLD, [[0.16, h + 0.1, 0], [0.25, h + 0.16, 0], [0.28, h + 0.26, 0]], [0.04, 0.028, 0.02], 8);
      rod(k, DARK, [[-0.13, h + 0.22, 0], [-0.13, h + 0.4, 0], [0.13, h + 0.4, 0], [0.13, h + 0.22, 0]], 0.016, 6);
      ring(k, '#ffd86a', [0, h + 0.275, 0], 0.06, 0.18, FLAT);
      for (const [a] of around(5, (a) => [a])) k.add(GEO.cone(6), '#ffd86a', [Math.sin(a) * 0.058, h + 0.315, Math.cos(a) * 0.058], [0.02, 0.06, 0.02]);
      face(k, 0, h + 0.17, 0.182, 1);
    },
  };
  // a round little hull
  function loftBoat(k) {
    ball(k, '#c8603f', [0, 0.07, 0], [0.24, 0.085, 0.1]);
    k.lo(CREAM, [0, 0.105, 0], 0.42, 0.03, 0.17, 0.014);
    k.lo('#a9714f', [0, 0.125, 0], 0.34, 0.02, 0.12, 0.008);
    for (const x of [-0.12, 0, 0.12]) disc(k, GOLD, [x, 0.075, 0.095], 0.018, 0.012, 10);
  }
  // one treasure by itself
  function model(id) {
    const k = new Kit();
    MAKE[id](k);
    return k.mesh('dry');
  }
  function pic(id) {
    const o = new THREE.Group(),
      m = model(id);
    m.rotation.y = -0.22;
    o.add(m);
    return { o, look: [0.27, 0.28, 1.62] };
  }
  return { MAKE, BY, model, pic };
})();
// The place in town that glitters today: a mound of earth with two crossed twigs. game.js says where, and digs.
const Dig = (() => {
  let g = null,
    bits = [];
  const api = {
    at: null, // [x, z] while there is something to dig up
    show(at) {
      if (g) World.scene.remove(g), g.traverse((q) => q.geometry?.dispose()); // yesterday's mound leaves the graphics card too
      g = null;
      api.at = at;
      if (!at) return;
      g = new THREE.Group();
      const k = new Kit();
      k.add(GEO.sph(14, 7), '#9a6b4a', [0, 0.02, 0], [0.55, 0.16, 0.45]);
      for (let i = 0; i < 9; i++) k.add(GEO.sph(6, 5), i % 2 ? '#b98560' : '#7d5540', [Math.cos(i * 0.7) * 0.5, 0.05, Math.sin(i * 0.7) * 0.42], 0.09);
      for (const s of [-1, 1]) k.lo('#fff0d2', [0, 0.2, 0], 0.62, 0.05, 0.13, 0.025, [0, s * 0.75, 0]);
      g.add(k.mesh('lit', false));
      bits = Array.from({ length: 5 }, () => {
        const q = new Kit();
        q.shape('#fff3b0', Array.from({ length: 8 }, (_, i) => [Math.sin((i / 8) * TAU) * (i % 2 ? 0.035 : 0.13), Math.cos((i / 8) * TAU) * (i % 2 ? 0.035 : 0.13)]), 0.01, [0, 0, 0], undefined, 'glow', 0.004);
        const m = q.mesh('lit', false);
        g.add(m);
        return m;
      });
      g.position.set(at[0], World.y(...at), at[1]);
      World.scene.add(g);
    },
    move(t) {
      if (!g || World.indoors) return;
      bits.forEach((m, i) => {
        const u = (t * 0.45 + i / 5) % 1;
        m.position.set(Math.sin(i * 2.6) * 0.45, 0.3 + u * 1.1, Math.cos(i * 2.6) * 0.3);
        m.scale.setScalar(Math.sin(u * Math.PI));
      });
    },
  };
  return api;
})();
