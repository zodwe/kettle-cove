// Presents for friends: flowers, chocolates, sweets, tea and jam, cosy things, things to play with, things for clever paws, and three you make yourself.
// All of them stand on (0, 0, 0) and are about a third of a metre tall. friends.js shows them, shops.js puts them on the shelves, game.js sells them.
// kind: what sort of thing it is (a friend may like a whole kind). A cost in shells or mushrooms means you make it at Clem’s table.
const PRESENTS = [
  ['daisies', 'flower', 'Daisies', 3, 30],
  ['tulips', 'flower', 'Tulips', 3, 45],
  ['roses', 'flower', 'Red roses', 3, 70],
  ['sunflowers', 'flower', 'Sunflowers', 4, 60],
  ['lavender', 'flower', 'Lavender', 5, 80],
  ['cactus', 'flower', 'Potted cactus', 6, 95],
  ['lemondrops', 'sweet', 'Lemon drops', 3, 35],
  ['mints', 'sweet', 'Mint humbugs', 3, 35],
  ['chews', 'sweet', 'Strawberry chews', 3, 40],
  ['toffee', 'sweet', 'Treacle toffee', 4, 50],
  ['liquorice', 'sweet', 'Liquorice', 5, 45],
  ['bubblegum', 'sweet', 'Bubblegum', 5, 40],
  ['cmilk', 'choc', 'Milk chocolates', 3, 90],
  ['corange', 'choc', 'Orange chocolates', 3, 110],
  ['cdark', 'choc', 'Dark chocolates', 4, 110],
  ['cwhite', 'choc', 'White chocolates', 5, 110],
  ['ccherry', 'choc', 'Cherry chocolates', 6, 130],
  ['csalt', 'choc', 'Sea salt chocolates', 7, 140],
  ['chamomile', 'tea', 'Chamomile tea', 4, 120],
  ['smoky', 'tea', 'Smoky tea', 4, 130],
  ['plum', 'jam', 'Plum jam', 5, 100],
  ['marmalade', 'jam', 'Marmalade', 5, 100],
  ['honey', 'jam', 'Honey', 6, 140],
  ['socks', 'cosy', 'Knitted socks', 5, 180],
  ['vanilla', 'cosy', 'Vanilla candle', 5, 160],
  ['pine', 'cosy', 'Pine candle', 6, 160],
  ['breeze', 'cosy', 'Sea breeze candle', 7, 160],
  ['bottle', 'cosy', 'Hot water bottle', 7, 220],
  ['mug', 'cosy', 'Mug with their face', 8, 260],
  ['bubbles', 'fun', 'Bubble pot', 4, 60],
  ['windup', 'fun', 'Wind-up duck', 6, 280],
  ['puzzle', 'fun', 'Jigsaw puzzle', 7, 240],
  ['skykite', 'fun', 'Little kite', 8, 320],
  ['globe', 'fun', 'Snow globe', 9, 380],
  ['musicbox', 'fun', 'Music box', 10, 480],
  ['postcards', 'clever', 'Old postcards', 4, 90],
  ['seeds', 'clever', 'Flower seeds', 5, 70],
  ['seabook', 'clever', 'Sea stories', 6, 210],
  ['poembook', 'clever', 'Book of poems', 7, 210],
  ['ghostbook', 'clever', 'Ghost stories', 8, 210],
  ['paints', 'clever', 'Paint set', 9, 340],
  ['necklace', 'made', 'Shell necklace', 3, { shell: 6 }],
  ['flowercrown', 'made', 'Flower crown', 3, { ground: 6 }],
  ['bouquet', 'made', 'Wild bouquet', 5, { ground: 5, fruit: 3 }],
].map(([id, kind, name, lv, c]) => ({ id, kind, name, lv, cost: typeof c === 'number' ? { coins: c } : c }));
const PRESENT = Object.fromEntries(PRESENTS.map((p) => [p.id, p]));

const Presents = (() => {
  let far = false; // on the shelves of the shop: small round things have fewer corners
  const { low } = Houses.parts,
    { rod } = Wear,
    HALF = Math.PI / 2,
    mix = (a, b, t) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString(),
    small = (s) => far && (s[0] ? Math.max(s[0], s[1], s[2]) : s) < 0.045, // three steps away, a few dots wide
    ball = (k, c, p, s, b, r) => k.add(small(s) ? GEO.sph(9, 7) : GEO.sph(13, 9), c, p, s, r || [0, 0, 0], b, 0.14),
    dot = (k, c, p, s, b, r) => k.add(small(s) ? GEO.sph(6, 4) : GEO.sph(7, 5), c, p, s, r || [0, 0, 0], b, 0.08),
    bow = (k, c, x, y, z = 0, s = 1) => {
      for (const d of [-1, 1]) ball(k, c, [x + d * 0.055 * s, y, z], [0.052 * s, 0.036 * s, 0.026 * s], 'lit', [0, 0, d * 0.35]), k.lo(c, [x + d * 0.035 * s, y - 0.06 * s, z], 0.026 * s, 0.09 * s, 0.012, 0.005, [0, 0, d * 0.35]);
      dot(k, mix(c, '#3a2030', 0.12), [x, y, z + 0.012], 0.024 * s);
    };
  // a cone of paper full of stems. head(k, x, y, z, i, tilt) draws one flower
  function bunch(k, paper, ribbon, at, stem, head) {
    k.add(GEO.cone(14), paper, [0, 0.13, 0], [0.12, 0.27, 0.105], [Math.PI, 0, 0], 'lit', 0.08);
    k.add(GEO.cone(14), mix(paper, '#ffffff', 0.4), [0, 0.165, -0.012], [0.135, 0.24, 0.1], [Math.PI, 0, 0], 'lit', 0.08);
    at.forEach(([x, y, z], i) => {
      rod(k, stem, [[x * 0.25, 0.18, z * 0.25], [x * 0.8, y - 0.06, z * 0.8], [x, y, z]], 0.009, 4);
      head(k, x, y, z, i);
    });
    for (const [x, z, a] of [[0.09, 0.05, 0.7], [-0.1, 0.03, -0.7], [0.02, 0.1, 0.1]]) ball(k, '#8fbf72', [x, 0.29, z], [0.022, 0.06, 0.014], 'lit', [0.3, 0, -a]);
    bow(k, ribbon, 0, 0.15, 0.085);
  }
  const SEVEN = [[0, 0.4, -0.02], [0.095, 0.37, 0], [-0.095, 0.375, -0.01], [0.05, 0.34, 0.07], [-0.05, 0.345, 0.075], [0.05, 0.42, -0.07], [-0.055, 0.41, -0.07]],
    FIVE = [[0, 0.41, 0], [0.1, 0.36, 0.03], [-0.1, 0.37, 0.02], [0.02, 0.33, 0.09], [-0.01, 0.4, -0.08]];
  // a flat box with its lid behind it, nine chocolates in paper cups
  function chocolates(k, box, ribbon, c, top, mark) {
    k.push(0, 0.02, 0, 0, 1, 0.5);
    k.lo(box, [0, 0.03, 0.03], 0.4, 0.075, 0.3, 0.03);
    k.lo('#fff6e6', [0, 0.066, 0.03], 0.36, 0.02, 0.26, 0.015);
    for (let i = 0; i < 6; i++) {
      const x = -0.115 + (i % 3) * 0.115,
        z = -0.03 + ((i / 3) | 0) * 0.12;
      low(k, mix(box, '#ffffff', 0.55), [x, 0.08, z], 0.05, 0.035, 1.25, 12);
      if (i % 2) k.lo(c, [x, 0.108, z], 0.07, 0.05, 0.07, 0.02);
      else ball(k, c, [x, 0.103, z], [0.042, 0.036, 0.042]);
      mark(k, x, 0.137, z, i, top);
    }
    k.pop();
    k.push(0, 0.21, -0.125, 0, 1, -0.22);
    k.lo(box, [0, 0, 0], 0.42, 0.32, 0.045, 0.04);
    k.lo(ribbon, [0.09, 0, 0.004], 0.045, 0.325, 0.045, 0.008);
    k.lo(ribbon, [0, 0.05, 0.004], 0.425, 0.045, 0.045, 0.008);
    bow(k, ribbon, 0.09, 0.055, 0.035, 1.15);
    k.pop();
  }
  const swirl = (k, x, y, z, i, c) => rod(k, c, [[x - 0.028, y, z - 0.012], [x - 0.008, y + 0.004, z + 0.014], [x + 0.008, y + 0.004, z - 0.014], [x + 0.028, y, z + 0.012]], 0.006, 4);
  // a round jar of sweets with a cloth cap
  function sweetjar(k, cap, label, each) {
    low(k, '#dff0ef', [0, 0.115, 0], 0.115, 0.21, 0.98, 20, undefined, 'gloss');
    for (let i = 0; i < 32; i++) {
      const j = (i / 8) | 0,
        a = (i % 8) * 0.785 + j * 0.39;
      if (Math.cos(a) > 0.6 && Math.abs(j - 1.5) < 1) continue; // the label is there
      each(k, Math.sin(a) * 0.101, 0.035 + j * 0.055, Math.cos(a) * 0.101, i, a);
    }
    low(k, cap, [0, 0.285, 0], 0.128, 0.05, 0.8, 20);
    low(k, mix(cap, '#ffffff', 0.35), [0, 0.262, 0], 0.142, 0.018, 1, 20);
    dot(k, mix(cap, '#ffffff', 0.5), [0, 0.32, 0], 0.03);
    k.lo('#fffaf0', [0, 0.11, 0.112], 0.12, 0.075, 0.018, 0.012);
    ball(k, label, [0, 0.11, 0.123], [0.03, 0.024, 0.008]);
  }
  const wrapped = (k, x, y, z, c, s = 1, r = 0) => {
    ball(k, c, [x, y, z], [0.034 * s, 0.026 * s, 0.026 * s], 'lit', [0, r, 0]);
    for (const d of [-1, 1]) k.add(GEO.cone(7), mix(c, '#ffffff', 0.35), [x + Math.cos(r) * d * 0.045 * s, y, z - Math.sin(r) * d * 0.045 * s], [0.018 * s, 0.026 * s, 0.018 * s], [0, r, d * HALF], 'lit', 0);
  };
  function tin(k, c, lid, draw) {
    k.lo(c, [0, 0.14, 0], 0.23, 0.28, 0.19, 0.035);
    k.lo(lid, [0, 0.285, 0], 0.24, 0.045, 0.2, 0.02);
    k.lo(lid, [0, 0.318, 0], 0.15, 0.03, 0.12, 0.015);
    k.lo('#fff6e2', [0, 0.14, 0.092], 0.16, 0.17, 0.014, 0.03);
    draw(k);
  }
  function jam(k, c, cloth, draw) {
    low(k, c, [0, 0.105, 0], 0.105, 0.2, 0.98, 18, undefined, 'gloss');
    low(k, mix(c, '#ffffff', 0.3), [0, 0.213, 0], 0.095, 0.025, 1, 18, undefined, 'gloss');
    low(k, cloth, [0, 0.24, 0], 0.125, 0.045, 0.72, 18);
    for (let i = 0; i < 10; i++) dot(k, cloth, [Math.sin(i * 0.628) * 0.118, 0.216, Math.cos(i * 0.628) * 0.118], [0.03, 0.02, 0.03]);
    for (let i = 0; i < 6; i++) dot(k, '#ffffff', [Math.sin(i * 1.05) * 0.075, 0.262, Math.cos(i * 1.05) * 0.075], [0.011, 0.006, 0.011]);
    rod(k, '#c98a55', Array.from({ length: 13 }, (_, i) => [Math.sin(i * 0.524) * 0.102, 0.205, Math.cos(i * 0.524) * 0.102]), 0.008, 4);
    k.lo('#fffaf0', [0, 0.105, 0.098], 0.13, 0.1, 0.02, 0.02);
    draw(k);
  }
  function candle(k, c, pot, draw) {
    low(k, pot, [0, 0.085, 0], 0.115, 0.17, 1.06, 20);
    low(k, mix(pot, '#ffffff', 0.35), [0, 0.165, 0], 0.125, 0.02, 1, 20);
    low(k, c, [0, 0.172, 0], 0.105, 0.02, 1, 20);
    rod(k, '#5a4a44', [[0, 0.18, 0], [0.004, 0.225, 0]], 0.008, 4);
    ball(k, '#ffb347', [0.004, 0.262, 0], [0.026, 0.05, 0.026], 'glow');
    ball(k, '#fff3b0', [0.004, 0.252, 0.012], [0.014, 0.027, 0.018], 'glow');
    draw(k);
  }
  function book(k, c, spine, draw) {
    k.push(0, 0.165, 0, -0.25, 1, -0.16);
    k.lo('#fff6e2', [0.008, 0, 0], 0.225, 0.29, 0.06, 0.01);
    for (const z of [-0.036, 0.036]) k.lo(c, [0.006, 0, z], 0.25, 0.32, 0.016, 0.008);
    k.lo(spine, [-0.118, 0, 0], 0.024, 0.32, 0.086, 0.012);
    k.lo(mix(c, '#ffffff', 0.22), [0.018, 0, 0.044], 0.175, 0.25, 0.006, 0.004);
    k.lo('#e8566f', [0.05, -0.18, 0], 0.022, 0.07, 0.006, 0.002);
    k.push(0.018, 0, 0.05);
    draw(k);
    k.pop();
    k.pop();
  }
  const MAKE = {
    daisies: (k) => bunch(k, '#f3d7a6', '#ff8fa6', SEVEN, '#7fae72', (k, x, y, z, i) => {
      for (let j = 0; j < 8; j++) dot(k, i % 3 ? '#ffffff' : '#ffd3de', [x + Math.cos(j * 0.785) * 0.034, y + 0.012, z + Math.sin(j * 0.785) * 0.034], [0.021, 0.009, 0.014], 'lit', [0, -j * 0.785, 0]);
      dot(k, '#ffcf4a', [x, y + 0.02, z], 0.019);
    }),
    tulips: (k) => bunch(k, '#cfe6df', '#ffcf4a', SEVEN, '#6fae62', (k, x, y, z, i) => {
      const c = ['#ff8f6b', '#ffd05a', '#f277a0'][i % 3];
      for (let j = 0; j < 4; j++) ball(k, j % 2 ? c : mix(c, '#ffffff', 0.18), [x + Math.cos(j * HALF) * 0.016, y + 0.035, z + Math.sin(j * HALF) * 0.016], [0.026, 0.05, 0.026], 'lit', [Math.sin(j * HALF) * 0.16, 0, -Math.cos(j * HALF) * 0.16]);
    }),
    roses: (k) => bunch(k, '#fff3e2', '#c9304a', SEVEN, '#4f8a4a', (k, x, y, z, i) => {
      ball(k, '#c9304a', [x, y + 0.02, z], [0.044, 0.038, 0.044]);
      ball(k, '#e04a62', [x, y + 0.038, z], [0.031, 0.028, 0.031]);
      k.add(GEO.tor(0.3, TAU * 0.8, 9), '#a82038', [x, y + 0.055, z], 0.018, [HALF, 0, i], 'lit', 0);
      dot(k, '#ff8296', [x, y + 0.062, z], [0.011, 0.009, 0.011]);
    }),
    sunflowers: (k) => bunch(k, '#8fc4d8', '#e8705a', FIVE, '#6fae62', (k, x, y, z, i) => {
      k.push(x, y + 0.02, z, x * 5, 1, 0.75);
      for (let j = 0; j < 12; j++) ball(k, j % 2 ? '#ffc42e' : '#ffd75c', [Math.cos(j * 0.524) * 0.062, 0, Math.sin(j * 0.524) * 0.062], [0.032, 0.009, 0.015], 'lit', [0, -j * 0.524, 0]);
      low(k, '#7a4c30', [0, 0.008, 0], 0.041, 0.022, 0.85, 14);
      low(k, '#96603c', [0, 0.018, 0], 0.024, 0.014, 0.85, 10);
      k.pop();
    }),
    lavender: (k) => bunch(k, '#f6e7d2', '#8a6fc0', [...SEVEN, [0.12, 0.42, -0.04], [-0.12, 0.42, -0.04]], '#8fae7a', (k, x, y, z, i) => {
      for (let j = 0; j < 5; j++) for (const s of [-1, 1]) dot(k, ['#9a82d6', '#b59be8', '#8568c4'][(i + j) % 3], [x * (1 + j * 0.04) + s * 0.012, y - 0.03 + j * 0.026, z + (j % 2 ? s : -s) * 0.008], [0.016, 0.017, 0.016]);
      dot(k, '#c9b4f4', [x * 1.2, y + 0.1, z], 0.012);
    }),
    cactus(k) {
      low(k, '#e07a5a', [0, 0.075, 0], 0.105, 0.15, 1.18, 18);
      low(k, '#f09a78', [0, 0.145, 0], 0.135, 0.035, 1, 18);
      low(k, '#7a5238', [0, 0.16, 0], 0.112, 0.012, 1, 16);
      ball(k, '#6fb07a', [0, 0.265, 0], [0.085, 0.125, 0.08]);
      ball(k, '#6fb07a', [0.095, 0.27, 0], [0.04, 0.034, 0.034]);
      ball(k, '#6fb07a', [0.118, 0.305, 0], [0.032, 0.055, 0.032]);
      for (let i = 0; i < 18; i++) dot(k, '#fff6d6', [Math.sin(i * 1.05) * 0.083, 0.2 + ((i / 6) | 0) * 0.06, Math.cos(i * 1.05) * 0.078], 0.007);
      for (let j = 0; j < 6; j++) dot(k, '#ff8fb4', [Math.cos(j * 1.05) * 0.026, 0.392, Math.sin(j * 1.05) * 0.026], [0.024, 0.012, 0.015], 'lit', [0, -j * 1.05, 0]);
      dot(k, '#ffd24d', [0, 0.4, 0], 0.014);
      for (const s of [-1, 1]) dot(k, '#3a3040', [s * 0.03, 0.27, 0.078], [0.009, 0.012, 0.006]), dot(k, '#ff9fae', [s * 0.05, 0.248, 0.07], [0.014, 0.009, 0.007]);
    },
    lemondrops: (k) => sweetjar(k, '#f2c43a', '#ffd93d', (k, x, y, z) => ball(k, '#ffe04a', [x, y, z], [0.034, 0.026, 0.026], 'gloss')),
    mints: (k) => sweetjar(k, '#4f9a80', '#6fc09a', (k, x, y, z, i, a) => {
      ball(k, '#fffaf4', [x, y, z], [0.034, 0.028, 0.03]);
      k.add(GEO.tor(0.25, TAU, 10), '#4f9a80', [x, y, z], 0.029, [0, a, 0], 'lit', 0);
    }),
    chews: (k) => sweetjar(k, '#e8607c', '#ff8fa3', (k, x, y, z, i, a) => wrapped(k, x, y, z, i % 3 ? '#ff7f9a' : '#ffb3c4', 0.9, a)),
    toffee(k) {
      // a paper twist, and a slab with its little hammer
      k.lo('#d9e6e2', [0, 0.015, 0], 0.42, 0.03, 0.3, 0.015);
      for (const [x, z, r, s] of [[-0.09, 0.02, 0.2, 1], [0.05, -0.04, -0.3, 1.1], [0.0, 0.08, 0.7, 0.8], [-0.02, -0.02, 0.1, 0.9]]) k.lo('#b5682c', [x, 0.05 + (s < 1 ? 0.045 : 0), z], 0.13 * s, 0.05, 0.1 * s, 0.014, [0, r, 0], 'gloss');
      for (const [x, y, z, r] of [[0.14, 0.055, 0.07, 0.4], [-0.15, 0.055, -0.08, 1.2], [0.13, 0.06, -0.1, 2]]) wrapped(k, x, y, z, '#ffcf6a', 1.25, r);
      rod(k, '#a9714f', [[-0.06, 0.13, 0.06], [0.13, 0.2, -0.02]], 0.014, 6);
      k.lo('#aebcc6', [-0.07, 0.125, 0.065], 0.05, 0.075, 0.05, 0.012, [0, 0.4, 0.35]);
    },
    liquorice(k) {
      k.lo('#e8566f', [0, 0.09, 0], 0.3, 0.17, 0.16, 0.03);
      k.lo('#fff3dc', [0, 0.09, 0.075], 0.22, 0.1, 0.02, 0.02);
      for (const [x, z, c, h] of [[-0.09, 0, '#3a3040', 0.34], [-0.03, 0.03, '#3a3040', 0.38], [0.03, -0.02, '#4a3a50', 0.35], [0.09, 0.01, '#3a3040', 0.31]]) rod(k, c, Array.from({ length: 9 }, (_, i) => [x + Math.sin(i * 1.3) * 0.011, 0.12 + (i / 8) * (h - 0.12), z + Math.cos(i * 1.3) * 0.011]), 0.019, 6);
      k.add(GEO.tor(0.4, TAU, 14), '#3a3040', [0, 0.09, 0.088], 0.034, [0, 0, 0], 'lit', 0);
      dot(k, '#ff8fa3', [0, 0.09, 0.09], [0.014, 0.014, 0.012]);
      for (const [x, c] of [[-0.2, '#ff9fc0'], [0.2, '#ffd24d']]) low(k, '#3a3040', [x, 0.03, 0.06], 0.04, 0.056, 1, 12), low(k, c, [x, 0.03, 0.06], 0.043, 0.022, 1, 12);
    },
    bubblegum: (k) => {
      // a little gum machine
      low(k, '#e0505f', [0, 0.06, 0], 0.115, 0.12, 0.82, 18);
      k.lo('#fff3dc', [0, 0.055, 0.1], 0.07, 0.05, 0.03, 0.012);
      dot(k, '#ffd24d', [0, 0.1, 0.105], [0.02, 0.02, 0.012]);
      low(k, '#ffd24d', [0, 0.125, 0], 0.1, 0.02, 1, 18);
      ball(k, '#e8f6fa', [0, 0.232, 0], [0.108, 0.108, 0.108], 'gloss');
      for (let i = 0; i < 26; i++) {
        const u = -0.75 + (i / 25) * 1.35,
          r = Math.sqrt(1 - u * u) * 0.103;
        dot(k, ['#ff7fa0', '#6fd0d8', '#ffd24d', '#a98be0', '#8fd07a'][i % 5], [Math.sin(i * 2.4) * r, 0.232 + u * 0.1, Math.cos(i * 2.4) * r], 0.024, 'gloss');
      }
      low(k, '#e0505f', [0, 0.342, 0], 0.062, 0.035, 0.7, 14);
      dot(k, '#ffd24d', [0, 0.37, 0], 0.02);
    },
    cmilk: (k) => chocolates(k, '#d9604c', '#ffe0a0', '#9c623c', '#c98a5c', swirl),
    corange: (k) => chocolates(k, '#f08a3c', '#fff3dc', '#7a4630', '#ff9d3e', (k, x, y, z) => ball(k, '#ff9d3e', [x, y, z], [0.022, 0.012, 0.014])),
    cdark: (k) => chocolates(k, '#4a3a5c', '#ffcf6a', '#4a2c22', '#ffcf6a', (k, x, y, z, i) => (i % 2 ? dot(k, '#ffcf6a', [x, y, z], [0.013, 0.007, 0.013]) : swirl(k, x, y, z, i, '#7a4c38'))),
    cwhite: (k) => chocolates(k, '#a9d3e6', '#ffffff', '#fff3d6', '#f0cf9a', swirl),
    ccherry: (k) => chocolates(k, '#a82848', '#ffc0cc', '#5c3226', '#e0304a', (k, x, y, z) => {
      ball(k, '#e0304a', [x, y + 0.006, z], [0.02, 0.018, 0.02], 'gloss');
      rod(k, '#5f8a4a', [[x, y + 0.02, z], [x + 0.012, y + 0.05, z]], 0.004, 4);
    }),
    csalt: (k) => chocolates(k, '#4aa3a8', '#fff6e2', '#6a3e2a', '#ffffff', (k, x, y, z) => { for (let j = 0; j < 5; j++) k.lo('#ffffff', [x + Math.cos(j * 1.26) * 0.018, y, z + Math.sin(j * 1.26) * 0.018], 0.01, 0.01, 0.01, 0.002, [j, j, 0]); }),
    chamomile: (k) => tin(k, '#f2c95a', '#7fae72', (k) => {
      for (let j = 0; j < 9; j++) ball(k, '#ffffff', [Math.cos(j * 0.698) * 0.036, 0.15 + Math.sin(j * 0.698) * 0.036, 0.102], [0.022, 0.011, 0.006], 'lit', [0, 0, j * 0.698]);
      ball(k, '#ffc02e', [0, 0.15, 0.105], [0.02, 0.02, 0.01]);
      rod(k, '#7fae72', [[0, 0.12, 0.101], [0.012, 0.07, 0.101]], 0.006, 4);
    }),
    smoky: (k) => tin(k, '#3f4a5c', '#c9704a', (k) => {
      k.lo('#5a4636', [0, 0.1, 0.101], 0.085, 0.014, 0.008, 0.004, [0, 0, 0.3]);
      k.lo('#7a5a42', [0, 0.1, 0.102], 0.085, 0.014, 0.008, 0.004, [0, 0, -0.3]);
      ball(k, '#ff8a3c', [0, 0.13, 0.102], [0.024, 0.034, 0.008]);
      for (const [x, y] of [[-0.02, 0.18], [0.014, 0.2]]) ball(k, '#c3cbd6', [x, y, 0.102], [0.02, 0.016, 0.006]);
    }),
    plum: (k) => jam(k, '#7a3a78', '#f2a0b4', (k) => (ball(k, '#8a4a94', [0, 0.1, 0.11], [0.03, 0.032, 0.012]), ball(k, '#7fae72', [0.022, 0.135, 0.11], [0.017, 0.009, 0.006], 'lit', [0, 0, 0.5]))),
    marmalade: (k) => jam(k, '#ff9a2e', '#5b9fc4', (k) => (ball(k, '#ff9a2e', [0, 0.105, 0.11], [0.034, 0.034, 0.008]), ball(k, '#ffe0a8', [0, 0.105, 0.116], [0.026, 0.026, 0.006]), [0, 1, 2].forEach((j) => k.lo('#ff9a2e', [0, 0.105, 0.121], 0.05, 0.005, 0.006, 0.002, [0, 0, j * 1.047])))),
    honey: (k) => {
      jam(k, '#f5b52e', '#ffe08a', (k) => {
        ball(k, '#ffc42e', [0, 0.1, 0.112], [0.034, 0.024, 0.01]);
        for (const x of [-0.012, 0.012]) k.lo('#5a4030', [x, 0.1, 0.12], 0.008, 0.042, 0.006, 0.002);
        for (const s of [-1, 1]) ball(k, '#e8f6ff', [s * 0.012, 0.13, 0.114], [0.014, 0.018, 0.005], 'lit', [0, 0, -s * 0.5]);
      });
      rod(k, '#c98a55', [[0.1, 0.29, -0.02], [0.16, 0.1, 0.09], [0.17, 0.06, 0.1]], 0.012, 5);
      for (let i = 0; i < 4; i++) low(k, '#b97a45', [0.168 + i * 0.002, 0.075 - i * 0.018, 0.098 + i * 0.002], 0.026, 0.01, 1, 10);
    },
    socks(k) {
      for (const [x, y, z, r, c] of [[-0.06, 0, -0.02, 0.16, '#e8705a'], [0.06, 0, 0.03, -0.1, '#e8705a']]) {
        k.push(x, y, z, r);
        k.lo(c, [0, 0.2, 0], 0.11, 0.24, 0.085, 0.035);
        k.lo(c, [0.035, 0.06, 0.01], 0.18, 0.1, 0.09, 0.04);
        k.lo('#fff3dc', [0, 0.32, 0], 0.125, 0.05, 0.1, 0.02);
        for (const h of [0.14, 0.22]) k.lo('#fff3dc', [0, h, 0], 0.114, 0.022, 0.089, 0.008);
        k.lo('#4aa3a8', [0, 0.18, 0], 0.114, 0.022, 0.089, 0.008);
        ball(k, '#fff3dc', [0.105, 0.055, 0.01], [0.035, 0.045, 0.047]);
        k.pop();
      }
      dot(k, '#fff3dc', [-0.02, 0.35, 0.02], 0.026);
    },
    vanilla: (k) => candle(k, '#fff0c4', '#f3e0c4', (k) => {
      for (let j = 0; j < 5; j++) ball(k, '#fffaf0', [Math.cos(j * 1.257 + 0.3) * 0.028, 0.09 + Math.sin(j * 1.257 + 0.3) * 0.028, 0.115], [0.024, 0.015, 0.007], 'lit', [0, 0, j * 1.257 + 0.3]);
      dot(k, '#e8b04a', [0, 0.09, 0.121], 0.011);
    }),
    pine: (k) => candle(k, '#bfe0b0', '#4f8262', (k) => { for (let j = 0; j < 3; j++) k.add(GEO.cone(4), '#e6f3da', [0, 0.065 + j * 0.03, 0.115], [0.044 - j * 0.01, 0.04, 0.006], [0, 0, 0], 'lit', 0); }),
    breeze: (k) => candle(k, '#c9ecf4', '#5b9fc4', (k) => { for (const y of [0.065, 0.095]) rod(k, '#ffffff', Array.from({ length: 9 }, (_, i) => [-0.05 + i * 0.0125, y + Math.sin(i * 1.5) * 0.008, 0.117 - Math.abs(i - 4) * 0.0024]), 0.006, 4); }),
    bottle(k) {
      k.push(0, 0.16, 0, 0, 1, -0.12);
      k.lo('#e8607c', [0, -0.015, 0], 0.25, 0.29, 0.085, 0.055);
      k.lo('#ffb3c4', [0, -0.015, 0.03], 0.19, 0.22, 0.05, 0.04);
      ball(k, '#e8607c', [-0.022, 0.005, 0.054], [0.034, 0.034, 0.01]);
      ball(k, '#e8607c', [0.022, 0.005, 0.054], [0.034, 0.034, 0.01]);
      k.add(GEO.cone(12), '#e8607c', [0, -0.035, 0.053], [0.05, 0.062, 0.01], [Math.PI, 0, 0], 'lit', 0);
      k.lo('#fff3dc', [0, 0.14, 0], 0.13, 0.05, 0.08, 0.02);
      low(k, '#5a4a5c', [0, 0.185, 0], 0.036, 0.05, 1, 12);
      k.pop();
    },
    mug(k) {
      low(k, '#fffaf0', [0, 0.12, 0], 0.115, 0.23, 1, 22);
      low(k, '#ff9f6b', [0, 0.03, 0], 0.118, 0.045, 1, 22);
      low(k, '#8a5a3c', [0, 0.232, 0], 0.1, 0.012, 1, 20);
      k.add(GEO.tor(0.24, TAU, 14), '#ff9f6b', [0.135, 0.125, 0], 0.062, [0, 0, 0], 'lit', 0);
      for (const s of [-1, 1]) dot(k, '#3a3040', [s * 0.036, 0.145, 0.11], [0.011, 0.016, 0.007]), ball(k, '#ffb0b8', [s * 0.062, 0.115, 0.1], [0.02, 0.013, 0.008]);
      rod(k, '#3a3040', [[-0.02, 0.115, 0.115], [0, 0.103, 0.117], [0.02, 0.115, 0.115]], 0.005, 4);
      for (const s of [-1, 1]) ball(k, '#ff9f6b', [s * 0.06, 0.2, 0.095], [0.026, 0.026, 0.014]);
    },
    bubbles(k) {
      low(k, '#6fc0d8', [-0.03, 0.11, 0], 0.075, 0.22, 0.96, 16);
      low(k, '#ff8fa6', [-0.03, 0.24, 0], 0.055, 0.05, 1, 14);
      k.lo('#fffaf0', [-0.03, 0.11, 0.07], 0.09, 0.09, 0.02, 0.02);
      dot(k, '#a9e0f0', [-0.03, 0.11, 0.085], [0.026, 0.026, 0.008]);
      rod(k, '#ff8fa6', [[0.13, 0.02, 0.03], [0.1, 0.26, 0]], 0.011, 5);
      k.add(GEO.tor(0.2, TAU, 16), '#ff8fa6', [0.094, 0.31, 0], 0.046, [0, 0, 0], 'lit', 0);
      for (const [x, y, z, r] of [[0.02, 0.36, 0.04, 0.036], [0.17, 0.39, 0, 0.027], [-0.08, 0.35, 0.02, 0.021]]) ball(k, '#dff4fb', [x, y, z], r, 'gloss'), dot(k, '#ffffff', [x - r * 0.35, y + r * 0.4, z + r * 0.75], r * 0.24, 'glow');
    },
    windup(k) {
      ball(k, '#ffd24d', [0, 0.13, 0], [0.12, 0.095, 0.145]);
      ball(k, '#ffd24d', [0, 0.255, 0.08], [0.078, 0.078, 0.078]);
      ball(k, '#ff9a3d', [0, 0.245, 0.165], [0.042, 0.018, 0.04]);
      for (const s of [-1, 1]) dot(k, '#3a3040', [s * 0.036, 0.28, 0.145], 0.012), ball(k, '#f2b52e', [s * 0.115, 0.14, -0.01], [0.022, 0.05, 0.08]), ball(k, '#ff9a3d', [s * 0.055, 0.018, 0.04], [0.042, 0.018, 0.06]);
      ball(k, '#ffd24d', [0, 0.185, -0.14], [0.035, 0.03, 0.055], 'lit', [0.6, 0, 0]);
      rod(k, '#aebcc6', [[0, 0.21, -0.02], [0, 0.3, -0.05]], 0.011, 5);
      for (const s of [-1, 1]) k.add(GEO.tor(0.35, TAU, 12), '#aebcc6', [s * 0.032, 0.325, -0.056], 0.026, [0, 0, 0], 'gloss', 0);
    },
    puzzle(k) {
      k.push(0, 0.155, -0.03, 0, 1, -0.22);
      k.lo('#5f8fc0', [0, 0, 0], 0.4, 0.3, 0.06, 0.02);
      k.lo('#a9dcf0', [0, 0.02, 0.032], 0.35, 0.2, 0.008, 0.004);
      k.lo('#8fc87a', [0, -0.055, 0.035], 0.35, 0.05, 0.008, 0.004);
      k.lo('#fff3dc', [0.05, 0.005, 0.038], 0.09, 0.08, 0.008, 0.004);
      k.add(GEO.cone(4), '#e0705a', [0.05, 0.065, 0.038], [0.07, 0.05, 0.008], [0, 0, 0], 'lit', 0);
      ball(k, '#ffd24d', [-0.1, 0.07, 0.037], [0.024, 0.024, 0.006]);
      for (const x of [-0.058, 0.058]) k.lo('#7fb6d0', [x, 0, 0.041], 0.004, 0.23, 0.002, 0.001);
      k.lo('#7fb6d0', [0, 0.02, 0.041], 0.35, 0.004, 0.002, 0.001);
      k.pop();
      for (const [x, z, r, c] of [[-0.13, 0.1, 0.3, '#ff8f8f'], [0.0, 0.13, 1, '#ffd24d'], [0.13, 0.1, 2, '#8fc87a']]) {
        k.push(x, 0.015, z, r);
        k.lo(c, [0, 0, 0], 0.07, 0.022, 0.07, 0.008);
        low(k, c, [0.045, 0, 0], 0.018, 0.022, 1, 10);
        low(k, c, [0, 0, 0.045], 0.018, 0.022, 1, 10);
        k.pop();
      }
    },
    skykite(k) {
      k.push(0, 0.235, 0, -0.2, 1, -0.12, 0.22);
      for (const [x, y, c] of [[-0.15, 0.17, '#ff8f6b'], [0.15, 0.17, '#ffd24d'], [-0.15, -0.23, '#4aa3a8'], [0.15, -0.23, '#f277a0']]) k.shape(c, x * y > 0 ? [[0, 0], [x, 0], [0, y]] : [[0, 0], [0, y], [x, 0]], 0.012, [0, 0, 0], undefined, 'lit', 0.003);
      rod(k, '#a9714f', [[0, 0.17, -0.012], [0, -0.23, -0.012]], 0.007, 4);
      for (const s of [-1, 1]) dot(k, '#3a3040', [s * 0.035, 0.03, 0.012], [0.011, 0.015, 0.006]);
      rod(k, '#3a3040', [[-0.022, -0.015, 0.012], [0, -0.028, 0.012], [0.022, -0.015, 0.012]], 0.005, 4);
      rod(k, '#a9714f', [[-0.15, 0, -0.012], [0.15, 0, -0.012]], 0.007, 4);
      k.pop();
      rod(k, '#fff3dc', [[0.045, 0.02, 0.0], [0.1, 0.02, 0.07], [0.16, 0.05, 0.06], [0.22, 0.02, 0.08]], 0.007, 4);
      for (const [x, y, z, c] of [[0.1, 0.03, 0.07, '#ff8f6b'], [0.16, 0.055, 0.06, '#4aa3a8'], [0.21, 0.03, 0.08, '#ffd24d']]) for (const s of [-1, 1]) ball(k, c, [x + s * 0.017, y, z], [0.017, 0.011, 0.009]);
    },
    globe(k) {
      low(k, '#8a5a78', [0, 0.04, 0], 0.13, 0.08, 0.86, 20);
      low(k, '#ffcf6a', [0, 0.085, 0], 0.112, 0.016, 1, 20);
      ball(k, '#cfeaf6', [0, 0.215, 0], [0.135, 0.135, 0.135], 'gloss');
      // painted on the glass, since you cannot look through it: a snowy cottage and a tree
      k.push(0, 0.215, 0);
      ball(k, '#ffffff', [0, -0.075, 0.06], [0.1, 0.05, 0.08]);
      k.lo('#e8a06a', [-0.03, -0.012, 0.125], 0.062, 0.05, 0.02, 0.006);
      k.add(GEO.cone(4), '#ffffff', [-0.03, 0.03, 0.126], [0.056, 0.045, 0.014], [0, 0, 0], 'lit', 0);
      dot(k, '#ffd24d', [-0.03, -0.01, 0.137], [0.01, 0.012, 0.004], 'glow');
      for (let j = 0; j < 2; j++) k.add(GEO.cone(8), '#5f9a72', [0.045, -0.015 + j * 0.034, 0.12], [0.032 - j * 0.008, 0.05, 0.014], [0, 0, 0], 'lit', 0);
      for (const [a, b] of [[0.02, 0.08], [-0.07, 0.06], [0.075, 0.05], [-0.09, 0.0], [0.09, -0.01], [0.0, 0.055]]) dot(k, '#ffffff', [a, b, Math.sqrt(Math.max(0, 0.0188 - a * a - b * b))], 0.0075, 'glow');
      k.pop();
    },
    musicbox(k) {
      k.lo('#c96a8a', [0, 0.075, 0], 0.32, 0.14, 0.24, 0.025);
      k.lo('#ffe0a0', [0, 0.075, 0], 0.326, 0.02, 0.246, 0.008);
      k.lo('#fff3dc', [0, 0.146, 0], 0.28, 0.012, 0.2, 0.006);
      k.push(0, 0.15, -0.12, 0, 1, -0.35);
      k.lo('#c96a8a', [0, 0.1, 0], 0.32, 0.21, 0.035, 0.02);
      k.lo('#ffd9e2', [0, 0.1, 0.02], 0.26, 0.15, 0.008, 0.01);
      k.pop();
      low(k, '#ffcf6a', [0, 0.158, 0.02], 0.045, 0.014, 1, 16);
      k.add(GEO.cone(12), '#ffffff', [0, 0.205, 0.02], [0.05, 0.05, 0.05], [0, 0, 0], 'lit', 0);
      ball(k, '#ffd9c0', [0, 0.235, 0.02], [0.016, 0.026, 0.014]);
      dot(k, '#ffd9c0', [0, 0.272, 0.02], 0.02);
      dot(k, '#7a4c30', [0, 0.288, 0.012], [0.02, 0.014, 0.02]);
      for (const s of [-1, 1]) rod(k, '#ffd9c0', [[s * 0.012, 0.248, 0.02], [s * 0.045, 0.285, 0.02], [s * 0.012, 0.315, 0.02]], 0.006, 4);
      rod(k, '#ffcf6a', [[0.16, 0.08, 0.02], [0.205, 0.08, 0.02], [0.205, 0.12, 0.02]], 0.01, 5);
      dot(k, '#ffcf6a', [0.205, 0.13, 0.02], 0.016);
    },
    postcards(k) {
      [['#a9dcf0', '#5b9fc4', 0.22, -0.05], ['#ffd9b0', '#e0705a', -0.02, -0.02], ['#cfe8b8', '#5f9a62', -0.26, 0.01]].forEach(([c, d, r, z], i) => {
        k.push(-r * 0.32, 0.17, z, 0, 1, -0.14, r);
        k.lo('#fffdf6', [0, 0, 0], 0.22, 0.3, 0.012, 0.006);
        k.lo(c, [0, 0.01, 0.008], 0.18, 0.23, 0.006, 0.004);
        if (i === 0) ball(k, '#ffffff', [0, 0.05, 0.012], [0.04, 0.02, 0.004]), k.lo(d, [0, -0.06, 0.012], 0.18, 0.07, 0.005, 0.003);
        if (i === 1) ball(k, '#ffcf4a', [0, 0.03, 0.012], [0.04, 0.04, 0.005]), k.lo(d, [0, -0.055, 0.012], 0.18, 0.09, 0.005, 0.003);
        if (i === 2) k.add(GEO.cone(4), d, [0.02, 0, 0.012], [0.09, 0.13, 0.005], [0, 0, 0], 'lit', 0), k.add(GEO.cone(4), '#ffffff', [0.02, 0.044, 0.015], [0.032, 0.045, 0.005], [0, 0, 0], 'lit', 0);
        k.pop();
      });
      k.lo('#e0705a', [0, 0.065, 0.045], 0.3, 0.028, 0.018, 0.006, [-0.1, 0, 0]);
      bow(k, '#e0705a', 0.02, 0.07, 0.06, 0.8);
    },
    seeds(k) {
      [['#ffd24d', '#ff8f6b', 0.2, -0.03], ['#f6a0bc', '#ffffff', -0.16, 0.02]].forEach(([c, d, r, z], i) => {
        k.push(-r * 0.42, 0.17, z, 0, 1, -0.14, r);
        k.lo('#fffaf0', [0, 0, 0], 0.2, 0.29, 0.03, 0.01);
        k.lo(c, [0, -0.015, 0.012], 0.17, 0.2, 0.014, 0.008);
        k.lo('#7fae72', [0, 0.118, 0.012], 0.2, 0.04, 0.014, 0.006);
        for (let j = 0; j < 7; j++) ball(k, d, [Math.cos(j * 0.898) * 0.036, 0.015 + Math.sin(j * 0.898) * 0.036, 0.022], [0.024, 0.014, 0.006], 'lit', [0, 0, j * 0.898]);
        dot(k, i ? '#ffcf4a' : '#8a4a34', [0, 0.015, 0.027], [0.018, 0.018, 0.007]);
        rod(k, '#5f9a52', [[0, -0.02, 0.021], [0.008, -0.095, 0.021]], 0.007, 4);
        k.pop();
      });
      for (const [x, z] of [[-0.05, 0.1], [0.02, 0.13], [0.08, 0.1], [0.0, 0.09]]) dot(k, '#7a5238', [x, 0.008, z], [0.013, 0.007, 0.009]);
    },
    seabook: (k) => book(k, '#2f7f94', '#24606f', (k) => {
      k.lo('#c98a55', [0, -0.03, 0], 0.1, 0.028, 0.008, 0.01);
      k.lo('#7a4c30', [0, 0.025, 0], 0.007, 0.09, 0.006, 0.002);
      k.add(GEO.cone(4), '#fffaf0', [0.022, 0.032, 0], [0.04, 0.07, 0.006], [0, 0, 0], 'lit', 0);
      rod(k, '#a9e0ea', Array.from({ length: 9 }, (_, i) => [-0.07 + i * 0.0175, -0.065 + Math.sin(i * 1.6) * 0.007, 0]), 0.006, 4);
    }),
    poembook: (k) => book(k, '#c96a8a', '#a04a6c', (k) => {
      for (const s of [-1, 1]) ball(k, '#fff3dc', [s * 0.024, 0.032, 0], [0.034, 0.034, 0.006]);
      k.add(GEO.cone(12), '#fff3dc', [0, -0.012, 0], [0.052, 0.07, 0.006], [Math.PI, 0, 0], 'lit', 0);
      rod(k, '#ffcf6a', [[-0.045, -0.085, 0], [0, -0.075, 0], [0.045, -0.085, 0]], 0.005, 4);
    }),
    ghostbook: (k) => book(k, '#4c4a7a', '#37355c', (k) => {
      ball(k, '#f4f2ff', [0, 0.02, 0], [0.05, 0.058, 0.007]);
      k.lo('#f4f2ff', [0, -0.025, 0], 0.1, 0.06, 0.008, 0.004);
      for (let i = -1; i < 2; i++) dot(k, '#f4f2ff', [i * 0.033, -0.056, 0], [0.018, 0.018, 0.005]);
      for (const s of [-1, 1]) dot(k, '#37355c', [s * 0.018, 0.022, 0.006], [0.008, 0.012, 0.004]), dot(k, '#ffb0c0', [s * 0.031, 0.004, 0.005], [0.009, 0.006, 0.003]);
      ball(k, '#ffd97a', [0.06, 0.09, -0.002], [0.02, 0.02, 0.005]);
    }),
    paints(k) {
      k.push(0, 0.0, 0, 0, 1, 0.35);
      k.lo('#fff6e6', [0, 0.05, 0.05], 0.4, 0.04, 0.22, 0.03);
      ['#e8566f', '#ff9a3d', '#ffd24d', '#6fb872', '#4f9ad0', '#8a6fc0', '#ffffff', '#5a4a52'].forEach((c, i) => low(k, c, [-0.14 + (i % 4) * 0.093, 0.075, 0.0 + ((i / 4) | 0) * 0.093], 0.036, 0.018, 1, 14, undefined, 'gloss'));
      k.pop();
      k.push(0, 0.2, -0.11, 0, 1, -0.2);
      k.lo('#4aa3a8', [0, 0, 0], 0.41, 0.24, 0.03, 0.03);
      k.lo('#fff6e6', [0, 0, 0.012], 0.35, 0.18, 0.014, 0.02);
      for (const [x, y, c] of [[-0.09, 0.01, '#ff8fa3'], [0, 0.03, '#ffd24d'], [0.09, 0, '#8fcfe0']]) ball(k, c, [x, y, 0.02], [0.055, 0.04, 0.005]);
      k.pop();
      rod(k, '#c98a55', [[-0.17, 0.09, 0.2], [0.1, 0.14, 0.15]], 0.011, 5);
      ball(k, '#e8566f', [0.13, 0.146, 0.144], [0.036, 0.016, 0.016]);
    },
    necklace(k) {
      k.lo('#5b6fa8', [0, 0.03, 0], 0.34, 0.05, 0.28, 0.03);
      k.push(0, 0.2, -0.05, 0, 1, -0.3);
      k.lo('#5b6fa8', [0, 0, 0], 0.32, 0.32, 0.05, 0.06);
      for (let i = 0; i < 15; i++) {
        const a = -HALF - 2.35 + (i / 14) * 4.7,
          x = Math.cos(a) * 0.1,
          y = 0.02 + Math.sin(a) * 0.115;
        if (i % 2) dot(k, '#fffaf0', [x, y, 0.036], 0.0125, 'gloss');
        else k.add(GEO.cone(9), ['#ffc4ce', '#ffe0b8', '#d8c4f4'][(i / 2) % 3 | 0], [x, y, 0.038], [0.025, 0.036, 0.011], [0, 0, a + HALF], 'lit', 0);
      }
      ball(k, '#ffb0c0', [0, -0.12, 0.042], [0.036, 0.034, 0.014]);
      for (const s of [-1, 0, 1]) rod(k, '#fff3f0', [[0, -0.145, 0.056], [s * 0.022, -0.1, 0.054]], 0.0035, 3);
      k.pop();
    },
    flowercrown(k) {
      k.push(0, 0.13, 0, 0, 1, 0.55);
      rod(k, '#7fae62', Array.from({ length: 25 }, (_, i) => [Math.cos(i * 0.2618) * 0.155, Math.sin(i * 1.3) * 0.008, Math.sin(i * 0.2618) * 0.155]), 0.016, 5);
      for (let i = 0; i < 12; i++) {
        const a = i * 0.5236,
          x = Math.cos(a) * 0.16,
          z = Math.sin(a) * 0.16,
          c = ['#ffffff', '#ff9fbd', '#ffd24d', '#a9c8f4'][i % 4];
        if (i % 2) { ball(k, '#8fc072', [x * 1.08, 0.016, z * 1.08], [0.036, 0.011, 0.018], 'lit', [0, -a, 0.3]); dot(k, c, [x, 0.026, z], 0.017); }
        else {
          for (let j = 0; j < 6; j++) dot(k, c, [x + Math.cos(j * 1.047) * 0.024, 0.026, z + Math.sin(j * 1.047) * 0.024], [0.0185, 0.012, 0.0185]);
          dot(k, i % 4 ? '#fff3c0' : '#ffcf4a', [x, 0.036, z], 0.0135);
        }
      }
      k.pop();
    },
    bouquet: (k) => {
      bunch(k, '#d9b98a', '#7fae72', [...SEVEN, [0.13, 0.41, -0.03], [-0.13, 0.42, -0.02]], '#7a9a5a', (k, x, y, z, i) => {
        if (i % 3 === 0) { for (let j = 0; j < 6; j++) dot(k, '#ffffff', [x + Math.cos(j * 1.047) * 0.028, y + 0.01, z + Math.sin(j * 1.047) * 0.028], [0.019, 0.009, 0.019]); dot(k, '#ffcf4a', [x, y + 0.018, z], 0.016); }
        else if (i % 3 === 1) for (let j = 0; j < 4; j++) dot(k, '#e0483c', [x + Math.sin(j * 2.3) * 0.02, y + j * 0.017, z + Math.cos(j * 2.3) * 0.02], 0.0155, 'gloss');
        else for (let j = 0; j < 4; j++) dot(k, j % 2 ? '#8fb4ec' : '#6f98dc', [x + Math.sin(j * 1.9) * 0.013, y - 0.01 + j * 0.022, z + Math.cos(j * 1.9) * 0.013], [0.019, 0.016, 0.019]);
      });
      rod(k, '#c9a05c', [[0.05, 0.3, -0.05], [0.09, 0.47, -0.07]], 0.006, 4);
      ball(k, '#e0b86a', [0.093, 0.49, -0.071], [0.013, 0.04, 0.013], 'lit', [0, 0, -0.2]);
    },
  };
  return { MAKE, set far(v) { far = v; } };
})();
