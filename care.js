// Looking after pets: what they eat, sleep in, play with and wear, and the catching game. game.js keeps S.care and the money.
// lv and cost like everything else. days: how long a meal keeps them full. Food comes five meals to a bag.
const PET_FOOD = [
  { id: 'kib', name: 'Kibble', days: 1, lv: 1, cost: { coins: 60 } },
  { id: 'bis', name: 'Fish biscuits', days: 2, lv: 9, cost: { coins: 480 } },
  { id: 'stew', name: 'Veggie stew', days: 4, lv: 18, cost: { coins: 3600 } },
  { id: 'feast', name: 'Royal feast', days: 7, lv: 28, cost: { coins: 19000 } },
];
const PET_TOYS = [
  { id: 'ball', name: 'Bouncy ball', lv: 3, cost: { coins: 90 } },
  { id: 'boat', name: 'Bath boat', lv: 5, cost: { coins: 380 } },
  { id: 'stick', name: 'Good stick', lv: 8, cost: { coins: 900 } },
  { id: 'yarn', name: 'Yarn ball', lv: 13, cost: { coins: 3400 } },
  { id: 'leaf', name: 'Bamboo rattle', lv: 18, cost: { coins: 9000 } },
  { id: 'plush', name: 'Plush fish', lv: 24, cost: { coins: 24000 } },
  { id: 'shell', name: 'Singing shell', lv: 30, cost: { coins: 56000 } },
  { id: 'star', name: 'Glow star', lv: 37, cost: { coins: 120000 } },
];
const PET_BEDS = [
  { id: 'basket', name: 'Wicker basket', lv: 4, cost: { coins: 420 } },
  { id: 'cushion', name: 'Big cushion', lv: 11, cost: { coins: 2900 } },
  { id: 'dinghy', name: 'Little dinghy', lv: 19, cost: { coins: 14000 } },
  { id: 'shroom', name: 'Mushroom den', lv: 27, cost: { coins: 48000 } },
  { id: 'cloud', name: 'Cloud bed', lv: 35, cost: { coins: 130000 } },
];
const PET_WEAR = [
  { id: 'pbow', name: 'Ribbon bow', on: 'hat', lv: 3, cost: { coins: 150 } },
  { id: 'pbell', name: 'Bell collar', on: 'neck', lv: 4, cost: { coins: 260 } },
  { id: 'pstraw', name: 'Tiny straw hat', on: 'hat', lv: 6, cost: { coins: 620 } },
  { id: 'pscarf', name: 'Stripy scarf', on: 'neck', lv: 9, cost: { coins: 1500 } },
  { id: 'pwool', name: 'Bobble hat', on: 'hat', lv: 12, cost: { coins: 2600 } },
  { id: 'ptie', name: 'Bow tie', on: 'neck', lv: 14, cost: { coins: 4200 } },
  { id: 'pflower', name: 'Flower crown', on: 'hat', lv: 17, cost: { coins: 7800 } },
  { id: 'psou', name: 'Tiny sou’wester', on: 'hat', lv: 20, cost: { coins: 13000 } },
  { id: 'pcape', name: 'Hero cape', on: 'neck', lv: 23, cost: { coins: 21000 } },
  { id: 'pchef', name: 'Chef’s hat', on: 'hat', lv: 26, cost: { coins: 34000 } },
  { id: 'plei', name: 'Shell necklace', on: 'neck', lv: 30, cost: { coins: 52000 } },
  { id: 'pcrown', name: 'Little crown', on: 'hat', lv: 36, cost: { coins: 110000 } },
];
// every pet has one toy it adores
const PET_LOVES = { duck: 'boat', pup: 'stick', kitten: 'yarn', panda: 'leaf', penguin: 'plush', turtle: 'shell', jelly: 'star' };
const Care = (() => {
  const { low } = Houses.parts,
    { rod } = Wear,
    GOLD = '#f2bd45',
    WOOD = '#a9714f',
    CREAM = '#fff3dc',
    FLAT = [Math.PI / 2, 0, 0],
    ball = (k, c, p, s, b, r) => k.add(GEO.sph(13, 9), c, p, s, r || [0, 0, 0], b, 0.14),
    dot = (k, c, p, s, b, r) => k.add(GEO.sph(7, 5), c, p, s, r || [0, 0, 0], b, 0.08),
    ring = (k, c, p, r, t, rot = FLAT) => k.add(GEO.tor(t, TAU, 22), c, p, r, rot, 'lit', 0),
    star = (r, q) => Array.from({ length: 10 }, (_, i) => [Math.sin((i / 10) * TAU) * r * (i % 2 ? q : 1), Math.cos((i / 10) * TAU) * r * (i % 2 ? q : 1)]),
    dish = (k, c) => {
      k.lathe(c, [[0, 0], [0.2, 0], [0.17, 0.09], [0.145, 0.1], [0.13, 0.04], [0, 0.04]], [0, 0, 0]);
      for (const s of [-1, 0, 1]) dot(k, CREAM, [s * 0.05, 0.045, 0.185], [0.017, 0.02, 0.01]);
    };
  // hats sit round (0, 0, 0) at the top of the head, neck things round the throat with the front at +z. Sizes are for a head 0.2 wide.
  const MAKE = {
    /* ---------- bowls ---------- */
    water(k) {
      dish(k, '#5b9fc4');
      low(k, '#9fe0f0', [0, 0.075, 0], 0.14, 0.02, 1, 18);
      dot(k, '#ffffff', [-0.05, 0.088, 0.03], [0.03, 0.005, 0.015], 'glow');
    },
    kib(k) {
      dish(k, '#e0705a');
      for (let i = 0; i < 15; i++) dot(k, i % 2 ? '#b97a44' : '#d39a5c', [Math.cos(i * 2.4) * 0.028 * Math.sqrt(i), 0.085 + (15 - i) * 0.0035, Math.sin(i * 2.4) * 0.028 * Math.sqrt(i)], [0.03, 0.022, 0.03]);
    },
    bis(k) {
      dish(k, '#4aa3a8');
      for (let i = 0; i < 6; i++) k.push(Math.cos(i * 1.05) * 0.07, 0.1 + (i % 3) * 0.02, Math.sin(i * 1.05) * 0.06, i, 1, 0.3).s('#f0c27c', [0, 0, 0], [0.055, 0.016, 0.032]).k('#e0a85c', [-0.06, 0, 0], 0.03, 0.04, [0, 0, -Math.PI / 2]).pop();
    },
    stew(k) {
      dish(k, '#7fae72');
      low(k, '#d9894a', [0, 0.08, 0], 0.142, 0.03, 1, 18);
      for (const [x, z, c] of [[0.05, 0.03, '#ff9f3c'], [-0.06, 0.02, '#8fce6a'], [0, -0.07, '#ffd24d'], [-0.02, 0.08, '#ff9f3c'], [0.08, -0.04, '#8fce6a']]) dot(k, c, [x, 0.1, z], [0.032, 0.02, 0.032]);
    },
    feast(k) {
      dish(k, GOLD);
      ball(k, '#e8a05a', [0, 0.12, 0], [0.11, 0.07, 0.085]);
      for (const s of [-1, 1]) ball(k, '#d98a44', [s * 0.09, 0.12, 0.04], [0.035, 0.045, 0.05]);
      dot(k, '#e0505f', [0, 0.2, 0], 0.028);
      for (let i = 0; i < 6; i++) dot(k, '#8fce6a', [Math.cos(i * 1.05) * 0.125, 0.09, Math.sin(i * 1.05) * 0.125], [0.035, 0.014, 0.03]);
    },
    /* ---------- toys, about a quarter of a metre, round (0, 0, 0) ---------- */
    ball(k) {
      ball(k, '#e8566f', [0, 0, 0], 0.13);
      ring(k, '#fff6e4', [0, 0, 0], 0.122, 0.17, [0, 0.5, 0]);
      dot(k, '#ffd24d', [0.05, 0.02, 0.12], 0.036);
    },
    boat(k) {
      ball(k, '#e8566f', [0, -0.05, 0], [0.17, 0.075, 0.09]);
      k.lo(CREAM, [0, -0.01, 0], 0.3, 0.03, 0.15, 0.014);
      k.lo('#5b9fc4', [-0.02, 0.05, 0], 0.13, 0.09, 0.09, 0.02);
      low(k, '#ffd24d', [0.0, 0.13, 0], 0.032, 0.09, 1, 10);
      for (const s of [-1, 1]) dot(k, CREAM, [0.0, 0.055, s * 0.048], [0.02, 0.02, 0.008]);
    },
    stick(k) {
      rod(k, WOOD, [[-0.24, -0.02, 0], [-0.08, 0.02, 0.01], [0.08, -0.01, 0], [0.25, 0.03, 0]], [0.028, 0.034, 0.03, 0.022], 7);
      rod(k, WOOD, [[0.06, 0, 0], [0.13, 0.1, 0.02]], [0.02, 0.013], 6);
      ball(k, '#8fce6a', [0.15, 0.12, 0.02], [0.045, 0.014, 0.026], 'lit', [0, 0, 0.6]);
      for (const x of [-0.245, 0.255]) dot(k, '#e8c79a', [x, x > 0 ? 0.03 : -0.02, 0], 0.025);
    },
    yarn(k) {
      ball(k, '#8f7fd0', [0, 0, 0], 0.135);
      for (const [a, b] of [[0, 0], [0.7, 0.4], [1.4, -0.5], [2.2, 0.8]]) ring(k, a > 1 ? '#a99ae6' : '#7a69c0', [0, 0, 0], 0.13, 0.12, [a, b, 0]);
      rod(k, '#a99ae6', [[0.1, -0.08, 0.05], [0.18, -0.12, 0.09], [0.24, -0.1, 0.05], [0.3, -0.13, 0.1]], 0.012, 5);
    },
    leaf(k) {
      rod(k, '#8fb85a', [[0, -0.2, 0], [0, 0.04, 0]], 0.022, 8);
      for (const y of [-0.12, -0.04]) ring(k, '#6f9a44', [0, y, 0], 0.024, 0.3);
      for (const [a, l] of [[-0.9, 0.16], [-0.3, 0.2], [0.3, 0.2], [0.9, 0.16]]) ball(k, a > 0 ? '#a9d470' : '#8fc458', [Math.sin(a) * l * 0.7, 0.05 + Math.cos(a) * l * 0.7, 0], [0.034, l * 0.55, 0.012], 'lit', [0, 0, -a]);
      dot(k, GOLD, [0, 0.03, 0.03], 0.03);
    },
    plush(k) {
      ball(k, '#6fc0d8', [0.02, 0, 0], [0.16, 0.1, 0.07]);
      ball(k, '#ffe9c4', [0.05, -0.03, 0.012], [0.11, 0.06, 0.064]);
      k.shape('#ff9f8a', [[0, 0], [-0.12, 0.09], [-0.09, 0], [-0.12, -0.09]], 0.04, [-0.11, 0, 0], undefined, 'lit', 0.014);
      for (const s of [-1, 1]) dot(k, '#33303f', [0.11, 0.03, s * 0.055], [0.016, 0.02, 0.01]);
      rod(k, '#33303f', [[0.04, 0.08, 0.04], [0.04, 0.1, 0]], 0.006, 4);
      k.lo('#ffd24d', [0.0, 0.05, 0.058], 0.05, 0.05, 0.02, 0.006, [0, 0, 0.3]);
    },
    shell(k) {
      let a = 0;
      for (let i = 0; i < 16; i++) {
        const s = 0.028 + i * 0.0045,
          r = 0.012 + i * 0.0048;
        ball(k, i % 2 ? '#ffb9c6' : '#ffd9c0', [Math.cos(a) * r, 0.14 - i * 0.016, Math.sin(a) * r], [s, s * 0.8, s]);
        a += 0.9;
      }
      ball(k, '#fff1e6', [0.04, -0.12, 0.05], [0.07, 0.05, 0.05]);
      dot(k, '#c9f2f2', [0.05, -0.12, 0.095], 0.02, 'glow');
    },
    star(k) {
      k.shape('#ffe27a', star(0.17, 0.52), 0.06, [0, 0, 0], undefined, 'glow', 0.025);
      k.shape('#fff6c8', star(0.1, 0.55), 0.08, [0, 0, 0], undefined, 'glow', 0.025);
      for (const s of [-1, 1]) dot(k, '#7a5a2a', [s * 0.035, 0.01, 0.075], [0.011, 0.016, 0.006]);
    },
    /* ---------- beds, about a metre ---------- */
    basket(k) {
      low(k, '#c9975c', [0, 0.1, 0], 0.46, 0.2, 1.1, 22);
      for (let i = 0; i < 3; i++) ring(k, i % 2 ? '#b9834a' : '#dcae72', [0, 0.06 + i * 0.07, 0], 0.47 + i * 0.02, 0.07);
      ball(k, '#ff9f8a', [0, 0.18, 0], [0.42, 0.08, 0.42]);
      for (let i = 0; i < 6; i++) dot(k, CREAM, [Math.cos(i * 1.05) * 0.24, 0.245, Math.sin(i * 1.05) * 0.24], [0.045, 0.012, 0.045]);
    },
    cushion(k) {
      k.lo('#4aa3a8', [0, 0.12, 0], 1.0, 0.24, 0.86, 0.12);
      k.lo('#ffe2a0', [0, 0.23, 0], 0.74, 0.1, 0.6, 0.05);
      for (const s of [-1, 1]) for (const q of [-1, 1]) dot(k, '#ffd24d', [s * 0.49, 0.12, q * 0.42], 0.06);
      dot(k, '#e0705a', [0, 0.285, 0], [0.04, 0.02, 0.04]);
    },
    dinghy(k) {
      ball(k, '#e8566f', [0, 0.16, 0], [0.62, 0.17, 0.4]);
      ring(k, CREAM, [0, 0.24, 0], [0.56, 0.36, 0.5], 0.12);
      k.lo('#5b9fc4', [0, 0.24, 0], 0.86, 0.08, 0.5, 0.05);
      ball(k, '#cfe8ee', [0, 0.28, 0], [0.38, 0.05, 0.23]);
      rod(k, WOOD, [[0.42, 0.2, 0], [0.42, 0.95, 0]], 0.022, 7);
      k.shape(CREAM, [[0, 0.35], [-0.36, 0.4], [0, 0.93]], 0.015, [0.41, 0, 0], undefined, 'lit', 0.006);
      k.shape('#ffd24d', [[0, 0.93], [0.13, 0.97], [0, 1.02]], 0.012, [0.42, 0, 0], undefined, 'lit', 0.004);
    },
    shroom(k) {
      low(k, '#fff0d2', [0, 0.24, -0.05], 0.42, 0.48, 0.92, 20);
      k.add(GEO.cyl(1, 18), '#5a3f44', [0, 0.23, 0.36], [0.24, 0.04, 0.24], FLAT, 'lit', 0);
      ball(k, '#ffd9a0', [0, 0.09, 0.4], [0.26, 0.07, 0.16]);
      k.add(G3('domeb', () => new THREE.SphereGeometry(1, 20, 9, 0, TAU, 0, 1.75)), '#e0564a', [0, 0.46, -0.05], [0.64, 0.42, 0.6]);
      for (const [a, y, r] of [[0.2, 0.68, 0.09], [-0.7, 0.62, 0.075], [1.1, 0.64, 0.08], [2.4, 0.7, 0.08], [-2, 0.66, 0.09], [0.3, 0.84, 0.06]]) {
        const q = Math.sqrt(Math.max(0, 1 - ((y - 0.46) / 0.42) ** 2));
        dot(k, CREAM, [Math.sin(a) * 0.63 * q, y, -0.05 + Math.cos(a) * 0.59 * q], [r, r * 0.6, r]);
      }
    },
    cloud(k) {
      for (const [x, y, z, r, c] of [[0, 0.14, 0, 0.36, '#ffffff'], [-0.38, 0.14, 0.02, 0.24, '#eef4ff'], [0.38, 0.14, 0, 0.25, '#ffffff'], [-0.2, 0.2, -0.24, 0.26, '#ffffff'], [0.2, 0.22, -0.26, 0.28, '#eef4ff'], [-0.2, 0.1, 0.24, 0.2, '#ffffff'], [0.22, 0.1, 0.24, 0.21, '#f6f9ff']]) ball(k, c, [x, y, z], [r, r * 0.62, r * 0.85]);
      for (const [x, y, z] of [[-0.46, 0.4, -0.1], [0.5, 0.34, 0.1], [0.1, 0.5, -0.36]]) k.shape('#ffe27a', star(0.07, 0.5), 0.015, [x, y, z], undefined, 'glow', 0.005);
    },
    /* ---------- hats ---------- */
    pbow(k) {
      k.push(0.09, 0, 0.03, 0.2, 1, 0, -0.35);
      for (const s of [-1, 1]) ball(k, '#ff7f9f', [s * 0.07, 0.02, 0], [0.066, 0.05, 0.03], 'lit', [0, 0, s * 0.35]), rod(k, '#ff7f9f', [[0, 0, 0], [s * 0.05, -0.08, 0.015]], [0.014, 0.022], 5);
      dot(k, '#ffb3c6', [0, 0.02, 0.015], 0.027);
      k.pop();
    },
    pstraw(k) {
      low(k, '#ecc98a', [0, -0.02, 0], 0.235, 0.018, 1, 22);
      ball(k, '#ecc98a', [0, 0.0, 0], [0.13, 0.11, 0.13]);
      low(k, '#4aa3a8', [0, 0.015, 0], 0.134, 0.035, 1, 20);
      dot(k, '#ff9fbd', [0.1, 0.03, 0.095], 0.03), dot(k, '#ffd24d', [0.1, 0.03, 0.12], 0.013);
    },
    pwool(k) {
      ball(k, '#5b8fc4', [0, -0.03, 0], [0.175, 0.13, 0.165]);
      ring(k, CREAM, [0, -0.05, 0], 0.168, 0.2);
      for (let i = 0; i < 8; i++) dot(k, CREAM, [Math.cos(i * 0.785) * 0.135, 0.045, Math.sin(i * 0.785) * 0.13], 0.017);
      ball(k, '#ffffff', [0, 0.13, 0], 0.055);
    },
    pflower(k) {
      ring(k, '#7fae72', [0, -0.03, 0], 0.16, 0.12);
      ['#ff9fbd', '#ffffff', '#ffd24d', '#c9a0f0', '#ff9f8a', '#ffffff', '#ff9fbd', '#ffd24d'].forEach((c, i) => {
        const a = i * 0.785;
        for (let j = 0; j < 5; j++) dot(k, c, [Math.sin(a) * 0.165 + Math.cos(j * 1.257) * 0.026 * Math.cos(a), -0.015 + Math.sin(j * 1.257) * 0.026, Math.cos(a) * 0.165 - Math.cos(j * 1.257) * 0.026 * Math.sin(a)], 0.02);
        dot(k, c === '#ffd24d' ? '#e07a3c' : '#ffcf4a', [Math.sin(a) * 0.183, -0.015, Math.cos(a) * 0.183], 0.014);
      });
    },
    psou(k) {
      ball(k, '#ffcf3f', [0, -0.01, -0.01], [0.16, 0.11, 0.16]);
      k.push(0, -0.03, -0.03, 0, 1, 0.14);
      low(k, '#ffcf3f', [0, 0, 0], 0.235, 0.022, 0.9, 22);
      k.pop();
      dot(k, '#fff0b0', [0, 0.1, 0], [0.03, 0.012, 0.03]);
    },
    pchef(k) {
      low(k, '#ffffff', [0, 0.02, 0], 0.125, 0.1, 1.08, 18);
      for (const [x, z] of [[0, 0], [0.08, 0.03], [-0.08, 0.03], [0.03, -0.08], [-0.03, 0.08]]) ball(k, '#ffffff', [x, 0.11, z], [0.085, 0.07, 0.085]);
      ring(k, '#e8eef2', [0, -0.02, 0], 0.125, 0.1);
    },
    pcrown(k) {
      low(k, GOLD, [0, 0, 0], 0.115, 0.055, 1.05, 18);
      for (let i = 0; i < 6; i++) k.add(GEO.cone(6), GOLD, [Math.sin(i * 1.05) * 0.115, 0.06, Math.cos(i * 1.05) * 0.115], [0.034, 0.08, 0.02], [0, i * 1.05, 0]), dot(k, i % 2 ? '#e8566f' : '#6fd0e0', [Math.sin(i * 1.05) * 0.125, 0.105, Math.cos(i * 1.05) * 0.125], 0.016, 'glow');
      ball(k, '#c8404f', [0, 0.02, 0], [0.1, 0.06, 0.1]);
    },
    /* ---------- round the neck: a ring of radius 1 in the plane y = 0 is the throat ---------- */
    pbell(k) {
      ring(k, '#e0505f', [0, 0, 0], 1.05, 0.17);
      k.push(0, -0.3, 1.12);
      ball(k, GOLD, [0, 0, 0], 0.32);
      dot(k, '#7a5a2a', [0, -0.12, 0.27], [0.07, 0.07, 0.05]);
      k.pop();
    },
    pscarf(k) {
      ring(k, '#4aa3a8', [0, 0.05, 0], 1.05, 0.3);
      ring(k, CREAM, [0, 0.12, 0], 1.12, 0.1);
      k.lo('#4aa3a8', [0.45, -0.55, 1.12], 0.55, 1.1, 0.2, 0.08, [-0.1, 0.3, 0.12]);
      for (const y of [-0.45, -0.85]) k.lo(CREAM, [0.48, y, 1.14], 0.57, 0.16, 0.22, 0.05, [-0.1, 0.3, 0.12]);
    },
    ptie(k) {
      ring(k, '#33405a', [0, 0, 0], 1.03, 0.11);
      for (const s of [-1, 1]) ball(k, '#c8404f', [s * 0.4, -0.05, 1.15], [0.4, 0.3, 0.17], 'lit', [0, 0, s * 0.12]), dot(k, CREAM, [s * 0.45, 0.02, 1.31], [0.07, 0.07, 0.03]);
      dot(k, '#a92e3f', [0, -0.05, 1.25], 0.15);
    },
    pcape(k) {
      ring(k, '#c8404f', [0, 0.05, 0], 1.05, 0.2);
      dot(k, GOLD, [0, -0.05, 1.2], 0.2);
      k.push(0, 0.1, -0.9, 0, 1, 1.05);
      k.shape('#d9485a', [[-0.75, 0], [0.75, 0], [1.25, -2.3], [0.5, -2.1], [0, -2.4], [-0.5, -2.1], [-1.25, -2.3]], 0.1, [0, 0, 0], undefined, 'lit', 0.05);
      k.shape(GOLD, star(0.42, 0.5), 0.05, [0, -1.2, -0.12], undefined, 'lit', 0.03);
      k.shape(GOLD, star(0.42, 0.5), 0.05, [0, -1.2, 0.12], undefined, 'lit', 0.03);
      k.pop();
    },
    plei(k) {
      for (let i = 0; i < 11; i++) {
        const a = (i / 11) * TAU;
        ball(k, ['#ffb9c6', '#fff6e4', '#8fd6d2'][i % 3], [Math.sin(a) * 1.1, -0.12 * Math.cos(a), Math.cos(a) * 1.1], [0.24, 0.19, 0.2], 'lit', [0, a, 0]);
      }
      ball(k, '#ff8fa6', [0, -0.42, 1.2], [0.36, 0.32, 0.14]);
    },
  };
  // where hats and collars go on each pet: [x, y, z, size, lean] on the head; [y, z, throat, lean] on the body
  const HAT = { duck: [0, 0.335, 0.0, 0.85], pup: [0, 0.32, 0.02, 0.88], kitten: [0, 0.31, 0.02, 0.85], panda: [0, 0.315, 0.02, 0.95], penguin: [0, 0.33, 0, 0.95], turtle: [0, 0.235, 0.05, 0.66], jelly: [0, 0.24, -0.03, 1.05] },
    NECK = { duck: [0.39, 0.075, 0.13, 0.12], pup: [0.405, 0.195, 0.14, 0.55], kitten: [0.395, 0.175, 0.115, 0.5], panda: [0.405, 0.175, 0.13, 0.55], penguin: [0.42, 0.01, 0.16, 0.0], turtle: [0.215, 0.27, 0.08, 1.0], jelly: [0.55, 0, 0.27, 0] };
  const BY = Object.fromEntries([...PET_FOOD, ...PET_TOYS, ...PET_BEDS, ...PET_WEAR].map((x) => [x.id, x]));
  const made = {};
  const mesh = (id, mat = 'folk') => (made[id] ||= (() => {
    const k = new Kit();
    MAKE[id](k);
    return k.mesh(mat);
  })()).clone();
  // dress one pet: w = { hat, neck }
  function dress(o, w = {}) {
    for (const m of o.worn || []) m.parent?.remove(m);
    o.worn = [];
    if (w.hat) {
      const m = mesh(w.hat),
        [x, y, z, s] = HAT[o.id];
      m.position.set(x, y, z);
      m.scale.setScalar(s);
      o.head.add(m);
      o.worn.push(m);
    }
    if (w.neck) {
      const m = mesh(w.neck),
        [y, z, r, a] = NECK[o.id];
      m.position.set(0, y, z);
      m.rotation.x = a;
      m.scale.setScalar(r);
      o.body.add(m);
      o.worn.push(m);
    }
  }
  function pic(id) {
    const o = new THREE.Group(),
      m = mesh(id),
      x = BY[id] || { on: 'food' };
    o.add(m);
    if (x.on === 'neck') {
      m.scale.setScalar(0.2);
      m.rotation.set(0.35, id === 'pcape' ? 2.7 : -0.3, 0);
      return { o, look: [id === 'pcape' ? -0.05 : -0.02, 0.25, id === 'pcape' ? 2.3 : 1.55] };
    }
    m.rotation.y = -0.3;
    if (x.on === 'hat') return { o, look: [0.03, 0.22, 1.35] };
    if (PET_TOYS.includes(x)) return { o, look: [0, 0.18, 1.4] };
    if (PET_BEDS.includes(x)) return { o, look: [id === 'dinghy' ? 0.48 : id === 'shroom' ? 0.42 : 0.2, 1.1, id === 'dinghy' ? 3.4 : 3.1] };
    return { o, look: [0.07, 0.45, 1.25] };
  }

  /* ---------- a bowl on the ground for a moment ---------- */
  let bowls = [];
  function serve(id, x, z) {
    const m = mesh(id);
    m.position.set(x, World.y(x, z) + 0.01, z);
    World.scene.add(m);
    // A quick second tap on Water replaces the food instead of stacking two bowls.
    for (const b of bowls) World.scene.remove(b.m);
    m.scale.setScalar(.01);
    bowls = [{ m, t: 0 }];
  }

  /* ---------- the catching game ---------- */
  // You throw, a ring closes round your pet, and a tap at the right moment makes it jump. Five throws, each a little quicker.
  const game = { on: null, pet: null },
    THROWS = 5;
  let G = null; // { o: pet, y: you, toy, m: its mesh, a: [x, z], b: [x, z], n, st, t, d, hits, best, api }
  const lenOf = (n) => [1.5, 1.35, 1.2, 1.08, 0.96][n];
  // nothing between the camera and this place
  const open = (x, z) => World.trees.every((t) => Math.abs(t.x - x) > 1.7 || t.z < z - 0.6 || t.z > z + 6.5);
  // a free strip of ground beside you, about four metres long: gives where the pet stands
  function strip(x, z, seen) {
    for (const L of [4, 3.4])
      for (const a of [0, Math.PI, 0.35, -0.35, Math.PI - 0.35, Math.PI + 0.35]) {
        let ok = true;
        for (let r = 0.4; r <= L + 0.6 && ok; r += 0.3) {
          const p = x + Math.cos(a) * r,
            q = z - Math.sin(a) * r;
          ok = World.stands(p, q, 0.02) && (!seen || (open(p, q) && World.free(p, q))) && !World.wet(p, q) && Math.abs(World.y(p, q) - World.y(x, z)) < 0.5;
        }
        if(ok){
          const px=x+Math.cos(a)*L,pz=z-Math.sin(a)*L;
          // A shorter game may use the path, never a building or its sign.
          if(!World.stands(px,pz) || Object.values(World.PLACES).some(([u,v])=>Math.hypot(px-u,pz-v)<2.6))continue;
          const eye={x:(x+px)*.5,y:World.y(x,z)+4,z:(z+pz)*.5+6};
          if(Peek.blocked(px,World.y(px,pz)+.48,pz,eye))continue;
          return [px,pz];
        }
      }
    return null;
  }
  // the nearest good place for a game: [x, z], or null
  function room(x, z) {
    if (strip(x, z, true) && open(x, z)) return [x, z];
    // best with nothing in front of it; before you walk too far, one with a bush or a tree beside it does as well
    for (const [R, clear] of [[1.5, 1], [3, 1], [4.5, 1], [0, 0], [1.5, 0], [3, 0], [4.5, 0], [6.5, 1], [6.5, 0], [9, 1], [9, 0], [12, 1], [15, 1]])
      for (let i = 0; i < (R ? 10 : 1); i++) {
        const p = x + Math.cos(i * 0.628) * R,
          q = z + Math.sin(i * 0.628) * R;
        if (!World.stands(p, q, 0.02) || (clear && !open(p, q)) || !strip(p, q, !!clear)) continue;
        const end = R ? Walk.path(x, z, p, q).pop() : [p, q];
        if (end && Math.hypot(end[0] - p, end[1] - q) < 0.3) return [p, q];
      }
    return null;
  }
  function start(o, y, toy, api) {
    const b = strip(y.x, y.z, true) || strip(y.x, y.z);
    if (!b) return false;
    G = { o, y, toy, api, m: mesh(toy), a: [y.x, y.z], b, way: null, n: 0, st: 'go', t: 0, hits: 0, best: 0, got: 0 };
    World.scene.add(G.m);
    y.ry = Math.atan2(b[0] - y.x, b[1] - y.z);
    game.on = toy;
    game.pet = o;
    o.nap = 0;
    return true;
  }
  function stop() {
    if (!G) return;
    World.scene.remove(G.m);
    Walk.ring('catch', 0, 0, 1, 0);
    Walk.ring('goal2', 0, 0, 1, 0);
    game.on = game.pet = G = null;
  }
  const enter = (st) => ((G.st = st), (G.t = 0));
  function press() {
    if (!G || G.st !== 'fly' || G.got) return;
    const late = Math.abs(G.t - G.d);
    G.got = late < 0.1 ? 2 : late < 0.25 ? 1 : -1;
    G.o.hop = 0.55;
    if (G.got > 0) {
      G.hits++;
      if (G.got > 1) G.best++;
      G.o.glad = 2.4;
      G.api.caught(G.got, G.o);
      enter('back');
    } else G.api.missed(G.o,G.t<G.d?'A little early':'A little late');
  }
  const step = (o, tx, tz, v, dt) => {
    const dx = tx - o.x,
      dz = tz - o.z,
      L = Math.hypot(dx, dz);
    if (L < 0.06) return ((o.mv = 0), true);
    const a = Math.atan2(dx, dz),
      d = Math.atan2(Math.sin(a - o.ry), Math.cos(a - o.ry));
    o.ry += d * Math.min(1, dt * 14);
    o.x += (dx / L) * Math.min(L, v * dt);
    o.z += (dz / L) * Math.min(L, v * dt);
    o.mv = v;
    return false;
  };
  const face = (o, x, z, dt) => {
    const d = Math.atan2(x - o.x, z - o.z) - o.ry;
    o.ry += Math.atan2(Math.sin(d), Math.cos(d)) * Math.min(1, dt * 9);
  };
  // moves the pet too, instead of pets.js
  function tick(dt) {
    for (const b of bowls) {
      b.t += dt;
      b.m.scale.setScalar(b.t < 0.25 ? smooth(0, 0.25, b.t) : b.t > 2.8 ? 1 - smooth(2.8, 3.1, b.t) : 1);
      if (b.t > 3.1) World.scene.remove(b.m);
    }
    bowls = bowls.filter((b) => b.t <= 3.1);
    if (!G) return;
    if (Math.hypot(G.y.x - G.a[0], G.y.z - G.a[1]) > 1) {
      // you went through a door or somewhere else
      const { left } = G.api;
      stop();
      return left?.();
    }
    const { o, y, a, b, m } = G,
      gy = World.y(o.x, o.z),
      top = gy + o.m.tall * 0.95;
    G.t += dt;
    o.sit += (0 - o.sit) * Math.min(1, dt * 8);
    o.mv = 0;
    if (G.st === 'go') {
      // it runs to its place
      m.position.set(y.x + Math.sin(y.ry) * 0.35, y.y + 0.95, y.z + Math.cos(y.ry) * 0.35);
      G.way ||= Walk.path(o.x, o.z, b[0], b[1]); // the first time it comes from anywhere: round the houses, not through them
      const v = o.m.slow ? 3.4 : 4.6;
      if (G.way.length) step(o, ...G.way[0], v, dt) && G.way.shift();
      if (!G.way.length && step(o, b[0], b[1], v, dt)) {
        face(o, a[0], a[1], dt);
        if (G.t > 0.9) {
          enter('fly');
          G.d = lenOf(G.n);
          G.got = 0;
          G.api.thrown();
        }
      } else G.t = Math.min(G.t, 0.5);
    } else if (G.st === 'fly') {
      const u = G.t / G.d,
        h0 = y.y + 1.1;
      m.position.set(lerp(a[0], b[0], u), lerp(h0, top, u) + 4 * u * (1 - u) * 1.7, lerp(a[1], b[1], u));
      m.rotation.set(G.t * 5, 0, G.t * 7);
      face(o, a[0], a[1], dt);
      if (u > 1 && m.position.y < gy + 0.14) {
        if (!G.got) G.api.missed(o,'A little late');
        enter('miss');
      }
    } else if (G.st === 'miss') {
      // off it rolls, and somebody trots after it
      m.position.y = gy + 0.13 + Math.abs(Math.sin(G.t * 7)) * 0.2 * Math.max(0, 1 - G.t * 1.6);
      if (G.t > 0.35 && step(o, m.position.x, m.position.z, 3.6, dt)) enter('back');
    } else if (G.st === 'back') {
      m.position.set(o.x + Math.sin(o.ry) * 0.3, o.all.position.y + gy + o.m.neck[1] + 0.08, o.z + Math.cos(o.ry) * 0.3);
      m.rotation.set(0, o.ry, 0);
      const dx = b[0] - a[0],
        dz = b[1] - a[1],
        L = Math.hypot(dx, dz);
      if (G.t > 0.45 && step(o, a[0] + (dx / L) * 0.8, a[1] + (dz / L) * 0.8, o.m.slow ? 4 : 5.4, dt)) {
        if (++G.n >= THROWS) {
          const r = { hits: G.hits, best: G.best, toy: G.toy, o },
            api = G.api;
          stop();
          return api.over(r);
        }
        enter('go');
      }
    }
    if (!G) return;
    const u = G.st === 'fly' ? G.t / G.d : 0,
      near = G.st === 'fly' && !G.got;
    Walk.ring('goal2', b[0], b[1], 0.62, G.st === 'go' || near ? 0.7 : 0, '#ffffff');
    Walk.ring('catch', b[0], b[1], 0.62 + Math.max(0, 1 - u) * 1.9, near ? 0.95 : 0, '#ffe27a');
  }
  // you and your pet from the side
  function view(a) {
    const mx = (G.a[0] + G.b[0]) / 2,
      mz = (G.a[1] + G.b[1]) / 2,
      my = World.y(mx, mz) + 1.2,
      D = Math.max(8, 7 / (0.933 * a));
    // Beyond the shop is the edge of the set. Look down to keep the
    // ball in front of the shelves even on a tall tablet.
    const indoors = Shops.here(mx) || Nest.here(mx);
    return [[mx, my + D * (indoors ? .52 : .42), mz + D * (indoors ? .85 : .9)], [mx, my, mz], [mx, my - 1.2, mz]];
  }
  return { MAKE, BY, mesh, dress, pic, serve, game, room, start, stop, press, tick, view, get at() { return G; } };
})();
