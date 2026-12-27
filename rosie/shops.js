// The shops in town, seen from inside like your own house (nest.js) and far away from the cove (OX). One room at a time: it is built when you walk in.
// Everything for sale stands along the walls on "stands"; the owner waits behind the counter. The floor in the middle is one free rectangle, so feet need no map.
// THEMES[id] paints a room and lists its stands: { id, word, at: where you stand, x, y, z: where to tap, r: how wide }. game.js knows what each stand sells (SHELF).
const Shops = (() => {
  const { low, rod } = Houses.parts,
    OX = -600,
    W = 9.6,
    D = 7.4,
    FREE = [-2.95, 2.95, 2.45, D - 0.45],
    WOOD = '#a9714f',
    DARK = '#7d5040',
    PALE = '#e0b588',
    CREAM = '#fff3dc',
    GOLD = '#f0bd4e',
    HALF = Math.PI / 2,
    FLAT = [HALF, 0, 0],
    still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let all = null,
    now = null, // the shop that is built
    view = [],
    live = [],
    stands = [],
    pets = [],
    hop = null,
    turn = 0, // how far round the big chair stands
    fed = 9, // seconds since the big pig last had a coin
    key = '';
  const here = (x) => x > OX - 60 && x < OX + 60,
    collide = (x, z) => [OX + clamp(x - OX, FREE[0], FREE[1]), Math.abs(x - OX) < 0.8 ? clamp(z, FREE[2], D + 0.5) : clamp(z, FREE[2], FREE[3])],
    path = (ax, az, bx, bz) => [collide(bx, bz)];

  /* ---------- shop furniture that more than one shop uses ---------- */
  // P: the painter of the room that is being built: k (kit), g (group), season
  const board = (k, x, y, z, w, d = 0.36, c = PALE) => {
    k.lo(c, [x, y, z], w, 0.075, d, 0.03);
    for (const s of [-1, 1]) k.lo(WOOD, [x + s * (w / 2 - 0.16), y - 0.12, z - d / 4], 0.06, 0.2, d / 2, 0.02);
  };
  // a round step to show things on
  const podium = (k, x, z, r, c, top = CREAM, h = 0.16) => {
    low(k, c, [x, h / 2, z], r, h, 0.97, 30);
    low(k, top, [x, h + 0.012, z], r * 0.92, 0.03, 1, 30);
  };
  // the counter; returns the height of its top
  function counter(k, x, z, w, { front, panel, top, d = 0.62, h = 0.92 }) {
    k.lo(front, [x, h / 2, z], w, h, d, 0.06);
    const n = Math.round(w / 0.62);
    for (let i = 0; i < n; i++) k.lo(panel, [x - w / 2 + (w / n) * (i + 0.5), h * 0.52, z + d / 2 + 0.012], w / n - 0.12, h * 0.62, 0.05, 0.05);
    k.lo(mixc(front, '#3a2430', 0.25), [x, 0.06, z + 0.02], w + 0.04, 0.12, d + 0.06, 0.03);
    k.lo(top, [x, h + 0.04, z], w + 0.2, 0.1, d + 0.2, 0.04);
    return h + 0.09;
  }
  // a brass till with a bell
  function till(k, x, y, z, c = '#d9604c') {
    k.lo(c, [x, y + 0.13, z], 0.42, 0.26, 0.34, 0.06);
    k.lo(mixc(c, '#ffffff', 0.25), [x, y + 0.33, z - 0.05], 0.34, 0.18, 0.12, 0.04);
    k.lo('#fff8e6', [x, y + 0.34, z + 0.015], 0.24, 0.09, 0.02, 0.01);
    for (let i = 0; i < 6; i++) k.add(GEO.sph(6, 4), i % 2 ? GOLD : CREAM, [x - 0.12 + (i % 3) * 0.12, y + 0.2 + ((i / 3) | 0) * 0.055, z + 0.17], 0.026);
  }
  function bell(k, x, y, z) {
    low(k, DARK, [x, y + 0.015, z], 0.08, 0.03, 1, 12);
    k.add(GEO.sph(12, 7), GOLD, [x, y + 0.04, z], [0.065, 0.06, 0.065], undefined, 'gloss');
    k.add(GEO.sph(6, 4), GOLD, [x, y + 0.11, z], 0.016);
  }
  const jar = (k, x, y, z, c, s = 1, glow) => {
    low(k, c, [x, y + 0.11 * s, z], 0.085 * s, 0.2 * s, 1, 12, undefined, glow ? 'glow' : 'gloss');
    low(k, '#e9f4f2', [x, y + 0.235 * s, z], 0.07 * s, 0.05 * s, 1, 12);
    low(k, WOOD, [x, y + 0.275 * s, z], 0.075 * s, 0.045 * s, 1, 12);
  };
  // hanging lamps over the counter
  let lit = []; // where they hang, for roomlight.js
  function lamp(k, x, y, z, c, r = 0.24) {
    lit.push([x, y, z, 3.2, 0.8, 1.1, 0]);
    rod(k, DARK, [[x, 3.4, z], [x, y + 0.2, z]], 0.012, 4);
    low(k, c, [x, y + 0.1, z], r, 0.22, 0.35, 16);
    k.add(GEO.sph(10, 7), '#ffe9b0', [x, y - 0.02, z], r * 0.42, undefined, 'glow', 0);
  }
  function crate(k, x, z, w = 0.7, h = 0.4, d = 0.5, c = '#c99463', y = 0) {
    for (let i = 0; i < 3; i++) for (const s of [-1, 1]) k.lo(mixc(c, i % 2 ? '#7d5040' : '#ffe0b0', 0.16), [x, y + 0.08 + (i * h) / 3, z + (s * d) / 2], w, h / 3 - 0.02, 0.05, 0.015);
    for (const s of [-1, 1]) k.lo(c, [x + (s * w) / 2, y + h / 2, z], 0.05, h, d, 0.02);
    k.lo('#8a5f49', [x, y + 0.03, z], w - 0.05, 0.05, d - 0.05, 0.02);
  }
  // a chalkboard on two legs with a little picture: draw(k) paints at the origin, one metre is the board
  function easel(k, x, z, ry, c, draw, w = 0.95, h = 0.95) {
    k.push(x, 0, z, ry);
    for (const s of [-1, 1]) rod(k, WOOD, [[s * 0.4, 0, 0.16], [s * 0.18, 1.62, -0.06]], 0.028, 5);
    rod(k, DARK, [[0, 0, -0.4], [0, 1.5, -0.08]], 0.026, 5);
    k.push(0, 1.0, 0.07, 0, 1, -0.13);
    k.lo(WOOD, [0, 0, -0.02], w + 0.1, h + 0.1, 0.05, 0.03);
    k.lo(c, [0, 0, 0.012], w, h, 0.03, 0.02);
    k.push(0, 0, 0.034);
    draw(k);
    k.pop();
    k.lo(WOOD, [0, -h / 2 - 0.06, 0.06], w + 0.14, 0.05, 0.14, 0.02);
    k.pop();
    k.pop();
  }
  // a piggy bank of any size, standing at the origin: 0 clay, 1 china, 2 silver, 3 golden
  const PIG = [['#d98f6b', '#b56a4c'], ['#fbf6ee', '#f3a9a0'], ['#cfd8e0', '#9fb0bf'], ['#ffcf4a', '#e0a030']];
  function piglet(k, n) {
    const [c, d] = PIG[n],
      gl = n ? 'gloss' : 'lit';
    k.add(GEO.sph(22, 14), c, [0, 0.62, 0], [0.5, 0.44, 0.58], undefined, gl);
    for (const s of [-1, 1]) {
      for (const z of [-0.26, 0.28]) low(k, c, [s * 0.24, 0.13, z], 0.12, 0.28, 0.9, 12, undefined, gl), low(k, d, [s * 0.24, 0.03, z], 0.125, 0.06, 1, 12);
      k.push(s * 0.25, 0.98, 0.28, s * 0.4, 1, 0.6, -s * 0.5);
      k.add(GEO.sph(10, 7), c, [0, 0.06, 0], [0.12, 0.16, 0.045], undefined, gl);
      k.add(GEO.sph(8, 6), d, [0, 0.055, 0.03], [0.075, 0.11, 0.03]);
      k.pop();
      k.add(GEO.sph(9, 6), '#4a3440', [s * 0.19, 0.76, 0.5], [0.042, 0.058, 0.03]);
      k.add(GEO.sph(6, 4), '#ffffff', [s * 0.19 + 0.014, 0.785, 0.524], 0.015, undefined, 'glow', 0);
      k.add(GEO.sph(6, 4), '#8a4a48', [s * 0.048, 0.65, 0.692], [0.02, 0.034, 0.012]);
    }
    k.add(GEO.cyl(0.95, 18), d, [0, 0.64, 0.61], [0.13, 0.16, 0.11], [HALF, 0, 0]);
    k.lo('#5a4148', [0, 1.05, -0.04], 0.07, 0.03, 0.3, 0.01);
    rod(k, d, Array.from({ length: 12 }, (_, i) => [Math.sin(i * 0.8) * 0.055, 0.68 + Math.cos(i * 0.8) * 0.055, -0.55 - i * 0.015]), 0.022, 5);
    if (n === 1) for (const [a, y] of [[1.3, 0.62], [2.1, 0.72], [-1.3, 0.62], [-2.1, 0.72]]) for (let i = 0; i < 6; i++) k.add(GEO.sph(7, 5), i ? '#5b86c4' : GOLD, [Math.sin(a) * 0.5 + (i && Math.cos(a) * Math.sin(i * 1.257) * 0.07), y + (i && Math.cos(i * 1.257) * 0.07), Math.cos(a) * 0.57 - (i && Math.sin(a) * Math.sin(i * 1.257) * 0.07)], [0.036, 0.036, 0.036]);
    if (n > 1) for (const s of [-1, 1]) k.t(n > 2 ? '#fff0b0' : '#ffffff', [0, 0.62, s * 0.22], 0.46, 0.03, TAU, undefined, 'gloss');
  }
  const pile = (k, x, z, y, n, r = 0.075) => {
    for (let i = 0; i < n; i++) low(k, i % 2 ? '#ffd76a' : GOLD, [x + Math.sin(i * 2.3) * 0.008, y + 0.014 + i * 0.028, z + Math.cos(i * 1.7) * 0.008], r, 0.025, 1, 14, undefined, 'gloss');
  };
  const line = (k, c, L, r = 0.012) => rod(k, c, L.map((q) => [q[0], q[1], 0]), r, 4);

  class Room3 {
    constructor(season) {
      this.k = new Kit();
      this.g = new THREE.Group();
      this.season = season;
    }
    put(m, x, y, z, ry = 0, s = 1) {
      m.position.set(x, y, z);
      m.rotation.y = ry;
      m.scale.setScalar(s);
      this.g.add(m);
      return m;
    }
    // a window with the cove behind it
    window(x, y, w, h, curtain, trim) {
      this.k.push(x, y, 0.02);
      Outlook.frame(this.k, w, h, { season: this.season, curtain, trim });
      this.k.pop();
      const p = Outlook.pane(w, h, view, this.season);
      p.position.set(x, y, 0.08);
      this.g.add(p);
    }
    // a wooden doll that wears something: w = { top, back, hat }
    doll(w, x, y, z, ry, s = 0.8) {
      const r = FOLK3.you({ hat: null, face: null, back: null, feet: null, me: '2.tuft.3.0.none..round', ...w });
      animate(r, 1, {});
      r.head.scale.setScalar(0.001);
      const k = new Kit();
      k.add(GEO.sph(12, 9), PALE, [0, 1.0, 0], [0.13, 0.17, 0.13]);
      low(k, WOOD, [0, 0.84, 0], 0.045, 0.14, 1, 8);
      r.g.add(k.mesh('folk'));
      live.push([r.g, () => {}]);
      return this.put(r.g, x, y, z, ry, s);
    }
  }

  /* ---------- the five shops ---------- */
  const THEMES = {
    // Burl's workshop: honey walls, blue panels, sawdust, and the bench where everything is made
    work: {
      who: 'burl',
      wall: { a: '#fbe0a6', b: '#f7d592', wood: '#7fa9c0' },
      floor: { kind: 'plank', a: '#dfb282', b: '#c99762' },
      owner: [0.35, 0.95],
      lampAt: [0.4, 3, 3.4],
      stands: [
        { id: 'tables', word: 'Tables', pic: 'tset:cream', at: [-2.5, 2.6], x: -3.1, y: 0.7, z: 1.5, r: 84, up: 0.75 },
        { id: 'chairs', word: 'Chairs', pic: 'cset:ladder', at: [2.6, 2.6], x: 3.2, y: 0.9, z: 1.05, r: 78, up: 0.95 },
        { id: 'tools', word: 'Tools', pic: 'icon:t-axe', at: [2.9, 4.1], x: 4.2, y: 1.0, z: 3.95, r: 62, up: 0.7 },
        { id: 'build', word: 'Building work', short: 'Build', pic: 'icon:p-bridge', at: [-2.9, 4.7], x: -3.95, y: 0.9, z: 4.7, r: 70, up: 1.05 },
        { id: 'stoves', word: 'For the counter', short: 'Kitchen', pic: 'kit:kettle1', at: [-2.6, 6.2], x: -3.95, y: 0.9, z: 6.35, r: 66, up: 0.55 },
        { id: 'house', word: 'For your house', short: 'Home', pic: 'decor:hbed', at: [2.7, 5.9], x: 3.85, y: 0.6, z: 5.95, r: 74, up: 0.95 },
      ],
      build(P) {
        const { k } = P;
        // for your house: a bed on a low step
        k.lo('#7fa9c0', [3.8, 0.07, 6.0], 1.9, 0.14, 1.6, 0.05);
        k.lo('#f3d9a8', [3.8, 0.15, 6.0], 1.8, 0.04, 1.5, 0.02);
        k.push(3.75, 0.16, 6.0, -HALF, 0.62);
        Decor.MAKE.hbed(k);
        k.lo('#e88aa8', [0, 0.58, 0.2], 1.52, 0.16, 1.55, 0.07);
        k.lo('#fff3dc', [0, 0.6, -0.5], 1.53, 0.16, 0.24, 0.07);
        k.pop();
        k.push(4.45, 0.16, 6.55, -HALF, 0.62);
        Decor.MAKE.hnight(k);
        k.pop();
        // the bench: thick top, a vice, a plane and curls of wood
        k.lo('#c98f5c', [0.35, 0.86, 1.62], 2.7, 0.16, 0.8, 0.05);
        for (const s of [-1, 1]) for (const z of [1.34, 1.9]) k.lo(WOOD, [0.35 + s * 1.18, 0.4, z], 0.17, 0.8, 0.17, 0.04);
        k.lo(DARK, [0.35, 0.28, 1.62], 2.3, 0.07, 0.56, 0.03);
        k.lo('#8fa3ad', [-0.75, 0.8, 2.06], 0.26, 0.2, 0.12, 0.03);
        rod(k, '#c9d4d8', [[-0.95, 0.8, 2.16], [-0.55, 0.8, 2.16]], 0.02, 5);
        k.lo('#d9604c', [-0.35, 1.0, 1.6], 0.42, 0.1, 0.14, 0.04, [0, 0.3, 0]);
        k.lo(WOOD, [-0.42, 1.09, 1.62], 0.09, 0.11, 0.07, 0.03);
        for (let i = 0; i < 7; i++) k.t('#f3d3a0', [-0.05 + (i % 4) * 0.13, 0.96, 1.42 + ((i * 7) % 5) * 0.09], 0.04, 0.35, 5, [HALF, 0, i]);
        till(k, 1.3, 0.94, 1.6, '#5f8fae');
        bell(k, 0.85, 0.94, 1.8);
        for (let i = 0; i < 3; i++) k.lo(['#d9a876', '#e6bd88', '#c98f5c'][i], [0.35, 0.36 + i * 0.07, 1.62], 1.7 - i * 0.2, 0.06, 0.4, 0.02);
        // The fourth leg is still in the clamp.
        k.push(-1.52,0,.77,.48);
        for(const x of [-.3,.3]){
          k.lo(WOOD,[x,.71,-.28],.082,1.4,.085,.018);
          if(x<0)k.lo(WOOD,[x,.29,.28],.08,.58,.08,.015);
        }
        k.lo('#dea86d',[0,.6,0],.78,.12,.76,.05);
        k.lo('#eca965',[0,1.27,-.28],.7,.18,.08,.034);
        k.lo('#67ab9f',[-.2,1.27,-.284],.27,.19,.086,.025);
        k.lo(WOOD,[0,.68,.1],.59,.085,.085,.017,[0,.28,0]);
        for(let i=0;i<5;i++)k.t('#f9cf8a',[i*.12-.18,.045,.44+(i%2)*.09],.047,.3,4.5,[HALF,0,i]);
        k.pop();
        // tools on a peg board behind him, each in its painted shadow
        k.lo('#e8c08c', [0.35, 2.05, 0.06], 2.5, 1.15, 0.07, 0.04);
        k.lo(WOOD, [0.35, 2.66, 0.07], 2.66, 0.1, 0.12, 0.03);
        k.lo(WOOD, [0.35, 1.45, 0.07], 2.66, 0.1, 0.12, 0.03);
        k.push(-0.55, 2.1, 0.12).lo(WOOD, [0, -0.2, 0], 0.07, 0.5, 0.05, 0.02).lo('#8fa3ad', [0, 0.13, 0.01], 0.34, 0.14, 0.1, 0.04).pop();
        k.push(-0.05, 2.08, 0.12, 0, 1, 0, 0.5).lo('#cfdbe0', [0, -0.1, 0], 0.16, 0.66, 0.02, 0.01).lo('#d9604c', [0, 0.3, 0], 0.22, 0.18, 0.06, 0.04).pop();
        k.push(0.5, 2.06, 0.12).lo('#cfdbe0', [0, 0.16, 0], 0.07, 0.36, 0.03, 0.01).lo('#ffcf4a', [0, -0.14, 0], 0.1, 0.28, 0.07, 0.04).pop();
        k.t('#cfdbe0', [0.86, 2.16, 0.12], 0.1, 0.22, TAU * 0.8, [0, 0, -0.9]);
        rod(k, '#d9604c', [[0.86, 2.06, 0.12], [0.86, 1.74, 0.12]], 0.035, 6);
        k.push(1.25, 2.05, 0.12).lo(PALE, [0, 0, 0], 0.09, 0.7, 0.03, 0.01).lo(PALE, [0.12, -0.31, 0], 0.33, 0.09, 0.03, 0.01).pop();
        P.window(-3.05, 1.95, 1.3, 0.95, '#ffe9bf', '#7fa9c0');
        // Show the same single place setting as the first table on the shelf.
        podium(k, -3.1, 1.35, 1.12, '#5f8fae', '#f3d9a8');
        k.push(-3.1, 0.17, 1.35, 0, P.sample ? 0.92 : 0.7);
        Furnish.table(k, { set: P.sample?.[0] || 'cream', chair: P.sample?.[1] || 'ladder', n: P.sample ? 1 : 2, season: P.season });
        k.pop();
        // chairs climb three steps
        [['stool', 2.35, 0.95], ['wicker', 3.2, 0.78], ['velvet', 4.05, 0.95]].forEach(([c, x, z], i) => {
          const h = [0.22, 0.52, 0.22][i];
          k.lo(['#7fa9c0', '#5f8fae', '#7fa9c0'][i], [x, h / 2, z], 0.86, h, 0.9, 0.05);
          k.lo('#f3d9a8', [x, h + 0.015, z], 0.8, 0.04, 0.84, 0.02);
          k.push(x, h + 0.03, z, [0.25, 0, -0.25][i]);
          Furnish.CHAIR[c](k);
          k.pop();
        });
        // a pair of chairs hangs over them, as they do in every workshop
        k.lo(WOOD, [3.2, 2.5, 0.1], 2.3, 0.1, 0.16, 0.03);
        for (const [x, c] of [[2.6, 'pine'], [3.75, 'shell']]) {
          k.push(x, 1.98, 0.32, 0, 0.62);
          Furnish.CHAIR[c](k);
          k.pop();
        }
        // tools you can buy: a rack on the right wall
        k.push(4.55, 0, 3.95, -HALF);
        k.lo(WOOD, [0, 0.72, 0.02], 1.7, 1.24, 0.1, 0.04);
        k.lo(PALE, [0, 0.3, 0.26], 1.7, 0.07, 0.5, 0.03);
        for (const s of [-1, 1]) k.lo(WOOD, [s * 0.83, 0.34, 0.26], 0.09, 0.68, 0.5, 0.03);
        for (const [x, a, c] of [[-0.5, 0.12, '#cfdde4'], [-0.18, -0.08, '#ffcf4a']]) {
          k.push(x, 0.36, 0.2, 0, 1.15, -0.16, a);
          rod(k, '#c98a55', [[0, 0, 0], [0, 0.78, 0]], 0.032, 6);
          k.lo(c, [0.1, 0.7, 0], 0.3, 0.2, 0.06, 0.05).lo('#8fa3ad', [-0.05, 0.7, 0], 0.1, 0.13, 0.09, 0.02);
          k.pop();
        }
        low(k, '#d9a05b', [0.42, 0.46, 0.28], 0.17, 0.24, 1.3, 14);
        k.t('#a9714f', [0.42, 0.58, 0.28], 0.2, 0.12, Math.PI, [0, 0, 0]);
        for (const [x, c] of [[0.36, '#e8453c'], [0.5, '#ffb52e']]) k.add(GEO.sph(8, 6), c, [x, 0.6, 0.3], 0.075);
        low(k, '#e2ab6c', [0.32, 1.1, 0.12], 0.28, 0.05, 1, 20, [HALF - 0.2, 0, 0]);
        low(k, '#f7d29a', [0.32, 1.1, 0.15], 0.23, 0.03, 1, 20, [HALF - 0.2, 0, 0]);
        k.pop();
        // building work: a plan on the easel, and the cafe as a model
        k.push(-4.0, 0, 4.7, HALF);
        easel(k, -0.55, 0.12, 0.1, '#3f78a8', (k) => {
          line(k, '#eaf6ff', [[-0.32, -0.28], [0.32, -0.28], [0.32, 0.08], [-0.32, 0.08], [-0.32, -0.28]]);
          line(k, '#eaf6ff', [[-0.38, 0.08], [0, 0.34], [0.38, 0.08]]);
          line(k, '#ffd35c', [[-0.07, -0.28], [-0.07, -0.08], [0.09, -0.08], [0.09, -0.28]]);
          line(k, '#eaf6ff', [[-0.32, -0.37], [0.32, -0.37]], 0.007);
        });
        k.lo('#c98f5c', [0.6, 0.55, 0.1], 0.98, 0.09, 0.78, 0.03);
        for (const [x, z] of [[0.2, -0.2], [1, -0.2], [0.2, 0.4], [1, 0.4]]) k.lo(WOOD, [x, 0.27, z], 0.08, 0.54, 0.08, 0.02);
        low(k, '#8fc06a', [0.6, 0.61, 0.1], 0.38, 0.05, 0.95, 18);
        k.lo(CREAM, [0.6, 0.77, 0.08], 0.36, 0.28, 0.28, 0.05);
        k.add(GEO.cone(4), '#d9604c', [0.6, 1.02, 0.08], [0.34, 0.24, 0.29], [0, Math.PI / 4, 0]);
        k.lo('#7d5040', [0.6, 0.71, 0.22], 0.09, 0.16, 0.02, 0.01);
        k.pop();
        // sawdust, a saw horse
        const r = rng(5);
        for (let i = 0; i < 26; i++) low(k, i % 2 ? '#f6dcae' : '#ecc893', [-1.2 + r() * 3.3, 0.006, 2.25 + r() * 0.6], 0.04 + r() * 0.13, 0.008, 1, 9);
        // things for the counter, on a bench with a cloth
        k.push(-4.05, 0, 6.35, HALF);
        k.lo('#c98f5c', [0, 0.62, 0], 1.75, 0.1, 0.84, 0.04);
        for (const x of [-0.78, 0.78]) for (const z of [-0.32, 0.32]) k.lo(WOOD, [x, 0.3, z], 0.1, 0.6, 0.1, 0.03);
        k.lo('#7fa9c0', [0, 0.68, 0], 1.3, 0.03, 0.88, 0.012);
        k.lo('#fff3dc', [0, 0.6, 0.445], 1.3, 0.16, 0.02, 0.008);
        k.lo('#d9a05b', [0.1, 0.2, 0], 1.2, 0.3, 0.55, 0.04);
        k.pop();
        for (const [id, z] of [['toaster1', 6.85], ['kettle1', 6.3], ['jar2', 5.85]]) {
          const u = Kitchen.unit(id).g;
          u.position.set(-4.05, 0.69, z);
          u.rotation.y = HALF;
          u.scale.setScalar(0.72);
          P.g.add(u);
        }
        low(k, '#c99463', [-1.45, 0.24, 0.62], 0.27, 0.48, 1.12, 14);
        for (let i = 0; i < 5; i++) rod(k, ['#e6bd88', '#c98f5c', '#d9a876'][i % 3], [[-1.45 + (i - 2) * 0.06, 0.3, 0.62], [-1.45 + (i - 2) * 0.13, 1.0 + (i % 3) * 0.12, 0.57 + (i % 2) * 0.1]], 0.036, 6);
        for (const x of [-0.45, 1.15]) lamp(k, x, 2.45, 1.7, '#5f8fae');
      },
    },
    // Mabel's: lilac stripes, gold and velvet
    tailor: {
      who: 'mabel',
      wall: { a: '#f1e2f7', b: '#e6d0f0', wood: '#fff6ea' },
      floor: { kind: 'plank', a: '#f2dcc2', b: '#e4c6a4' },
      owner: [0, 0.85],
      lampAt: [0, 3, 3.6],
      stands: [
        { id: 'hat', word: 'Hats', pic: 'wear:beret', at: [-2.8, 2.6], x: -3.2, y: 1.6, z: 0.4, r: 86, up: 1.2 },
        { id: 'top', word: 'Outfits', pic: 'wear:coat', at: [2.8, 2.6], x: 3.2, y: 1.1, z: 1.2, r: 86, up: 1.05 },
        { id: 'feet', word: 'Shoes', pic: 'wear:wellies', at: [-2.9, 3.6], x: -4.2, y: 0.6, z: 3.55, r: 62, up: 0.55 },
        { id: 'face', word: 'Accessories', pic: 'wear:specs', at: [-2.9, 5.4], x: -4.0, y: 0.8, z: 5.5, r: 56, up: 0.65 },
        { id: 'back', word: 'Bags', pic: 'wear:satchel', at: [2.9, 5.5], x: 4.1, y: 0.9, z: 5.5, r: 62, up: 0.75 },
      ],
      build(P) {
        const { k } = P,
          V = '#9a6ab8';
        const top = counter(k, 0, 1.6, 2.5, { front: '#fff6ea', panel: '#e2c8ee', top: '#b98a5e' });
        // the sewing machine and the cloth in it
        k.lo('#33405e', [-0.5, top + 0.05, 1.55], 0.62, 0.09, 0.3, 0.03);
        k.lo('#33405e', [-0.26, top + 0.24, 1.52], 0.14, 0.34, 0.16, 0.05);
        k.lo('#33405e', [-0.5, top + 0.4, 1.52], 0.6, 0.13, 0.16, 0.06);
        k.lo('#33405e', [-0.74, top + 0.29, 1.52], 0.1, 0.18, 0.12, 0.03);
        low(k, GOLD, [-0.16, top + 0.37, 1.52], 0.11, 0.04, 1, 16, [0, 0, HALF]);
        k.lo('#ff9fb4', [-0.86, top + 0.02, 1.72], 0.5, 0.05, 0.5, 0.02);
        k.lo('#ff9fb4', [-0.86, 0.8, 2.03], 0.48, 0.34, 0.04, 0.02);
        till(k, 0.82, top, 1.55, V);
        bell(k, 0.38, top, 1.78);
        // a wall of thread in every colour
        const C = ['#e8566f', '#ff9a6b', '#ffcf4a', '#8fc06a', '#4aa3a8', '#4f86cf', '#9a6ab8', '#f59ab5', '#ffffff', '#7d5040'];
        k.lo('#c99a6c', [0, 2.1, 0.05], 2.3, 1.12, 0.08, 0.04);
        for (let j = 0; j < 4; j++) {
          k.lo(PALE, [0, 1.68 + j * 0.26, 0.14], 2.2, 0.035, 0.14, 0.01);
          for (let i = 0; i < 12; i++) {
            low(k, C[(i + j * 3) % 10], [-0.98 + i * 0.178, 1.775 + j * 0.26, 0.15], 0.058, 0.14, 1, 9);
            low(k, PALE, [-0.98 + i * 0.178, 1.855 + j * 0.26, 0.15], 0.066, 0.02, 1, 9);
          }
        }
        // hats on wooden heads
        for (const [y, L] of [[1.3, ['captain', 'bakerhat', 'beret']], [2.12, ['crown', 'straw', 'bobble']]]) {
          board(k, -3.2, y, 0.24, 2.3, 0.42, '#d9b27f');
          L.forEach((id, i) => {
            const x = -3.95 + i * 0.75;
            low(k, WOOD, [x, y + 0.07, 0.24], 0.1, 0.05, 1, 12);
            low(k, WOOD, [x, y + 0.14, 0.24], 0.03, 0.14, 1, 7);
            k.push(x, y + 0.33, 0.24, 0.12 * (1 - i), 0.42);
            k.add(GEO.sph(14, 10), PALE, [0, 0, 0], [0.43, 0.45, 0.42]);
            HEAD.hatKit(k, id, { beret: '#b8436a', straw: V }[id] || '#ff7d6b', 0.3);
            Wear.hat[id]?.(k);
            k.pop();
          });
        }
        k.lo('#fff6ea', [-3.2, 0.42, 0.42], 2.3, 0.84, 0.6, 0.05);
        for (let i = 0; i < 3; i++) {
          k.lo('#e2c8ee', [-3.95 + i * 0.75, 0.44, 0.73], 0.66, 0.62, 0.04, 0.04);
          k.add(GEO.sph(7, 5), GOLD, [-3.95 + i * 0.75, 0.5, 0.77], 0.032);
        }
        for (const [x, c, w] of [[-3.95, '#ff9fb4', 0.23], [-3.25, '#a9dcd6', 0.28], [-2.5, '#ffd98a', 0.21]]) {
          low(k, c, [x, 0.98, 0.42], w, 0.25, 1, 20);
          low(k, mixc(c, '#ffffff', 0.4), [x, 1.12, 0.42], w + 0.02, 0.07, 1, 20);
          k.lo('#ffffff', [x, 0.98, 0.42], 0.06, 0.26, w * 2 + 0.02, 0.01);
        }
        // the rail, and two dolls in this season's best
        for (const s of [-1, 1]) rod(k, GOLD, [[3.2 + s * 1.2, 0, 0.45], [3.2 + s * 1.2, 1.85, 0.45]], 0.032, 7);
        rod(k, GOLD, [[2.0, 1.85, 0.45], [4.4, 1.85, 0.45]], 0.032, 7);
        ['#d94f5f', '#ffc4d3', '#46569f', '#e8913f', '#8fc06a', '#4aa3a8', '#f3d692', '#b8436a'].forEach((c, i) => {
          const x = 2.2 + i * 0.285;
          k.t('#8a8f98', [x, 1.8, 0.45], 0.05, 0.2, 4, [0, HALF, 0.8]);
          k.push(x, 1.25, 0.45, HALF + 0.12);
          k.lathe(c, [[0, 0.48], [0.13, 0.44], [0.25, 0.36], [0.21, 0.1], [0.27, -0.24 - (i % 3) * 0.14], [0, -0.22 - (i % 3) * 0.14]], [0, 0, 0], [1, 1, 0.34]);
          k.pop();
        });
        podium(k, 3.2, 1.45, 0.98, V, '#f6e6c8', 0.2);
        P.doll({ top: 'coat' }, 2.75, 0.22, 1.5, 0.15);
        P.doll({ top: 'moon' }, 3.65, 0.22, 1.42, -0.2);
        // shoes on steps along the left wall
        k.push(-4.5, 0, 3.55, HALF);
        [['wellies', 'snowboots', 'clogs'], ['brogues', 'bunnies', 'sandals']].forEach((L, j) => {
          const y = 0.62 - j * 0.3,
            z = 0.22 + j * 0.42;
          k.lo('#fff6ea', [0, y / 2, z], 1.7, y, 0.44, 0.04);
          k.lo('#e2c8ee', [0, y + 0.01, z], 1.7, 0.035, 0.44, 0.015);
          L.forEach((id, i) => {
            const F = Wear.feet[id],
              c = id === 'sandals' ? '#c98a55' : F?.c || '#5f9a5a',
              tall = /wel|snow/.test(id) || (!F && id !== 'sandals');
            for (const s of [-1, 1]) {
              const x = -0.54 + i * 0.54 + s * 0.1;
              k.add(GEO.sph(10, 7), c, [x, y + 0.09, z + 0.05], [0.082, 0.075, 0.145]);
              if (tall) low(k, c, [x, y + 0.2, z - 0.03], 0.075, 0.22, 1.05, 10), low(k, '#ffffff', [x, y + 0.31, z - 0.03], 0.082, 0.04, 1, 10);
              if (id === 'bunnies') for (const e of [-1, 1]) k.add(GEO.sph(6, 5), '#ffffff', [x + e * 0.03, y + 0.2, z + 0.02], [0.02, 0.075, 0.018]);
            }
          });
        });
        k.pop();
        // glasses on a round table, with a hand mirror
        low(k, V, [-3.95, 0.03, 5.5], 0.34, 0.06, 1, 18);
        low(k, WOOD, [-3.95, 0.38, 5.5], 0.05, 0.7, 1, 8);
        low(k, '#ffe0ea', [-3.95, 0.74, 5.5], 0.58, 0.06, 1, 28);
        low(k, '#ffffff', [-3.95, 0.775, 5.5], 0.5, 0.02, 1, 28);
        [['specs', -0.24, 0.12], ['heartspecs', 0.24, 0.1], ['starspecs', 0, -0.22]].forEach(([id, x, z]) => {
          low(k, WOOD, [-3.95 + x, 0.83, 5.5 + z], 0.022, 0.12, 1, 6);
          k.push(-3.95 + x, 0.98, 5.5 + z, 0.6 + x, 0.42);
          k.add(GEO.sph(12, 8), PALE, [0, 0, 0], [0.42, 0.42, 0.4]);
          Wear.face[id](k);
          k.pop();
        });
        // the gold mirror by the fitting curtain
        k.push(4.5, 0, 3.55, -HALF);
        k.add(GEO.cyl(1, 28), GOLD, [0.12, 1.12, 0.14], [0.52, 0.07, 1.0], FLAT, 'gloss');
        k.add(GEO.cyl(1, 28), '#d8f0f4', [0.12, 1.12, 0.185], [0.44, 0.02, 0.91], FLAT, 'gloss', 0);
        rod(k, '#ffffff', [[-0.12, 1.2, 0.2], [0.12, 1.62, 0.2]], 0.02, 5);
        for (const s of [-1, 1]) rod(k, GOLD, [[0.12 + s * 0.3, 0.3, 0.14], [0.12 + s * 0.45, 0, 0.36]], 0.035, 6);
        for (let i = 0; i < 5; i++) k.add(GEO.sph(8, 6), GOLD, [0.12 + (i - 2) * 0.12, 2.1 - Math.abs(i - 2) * 0.06, 0.16], [0.08, 0.1, 0.05]);
        rod(k, GOLD, [[-1.5, 2.1, 0.5], [-0.62, 2.1, 0.5]], 0.028, 6);
        for (let i = 0; i < 7; i++) k.add(GEO.cyl(0.8, 8), i % 2 ? '#c85a86' : '#b8436a', [-1.44 + i * 0.13, 1.1, 0.5 + (i % 2) * 0.05], [0.085, 1.94, 0.085]);
        k.pop();
        // bags on pegs
        k.push(4.5, 0, 5.5, -HALF);
        k.lo('#fff6ea', [0, 0.56, 0.02], 1.5, 0.3, 0.1, 0.04);
        k.lo('#e2c8ee', [0, 0.2, 0.3], 1.4, 0.4, 0.6, 0.06);
        k.pop();
        P.doll({ top: 'sailor', back: 'satchel' }, 4.1, 0.4, 5.2, 2.5, 0.72);
        P.doll({ top: 'jumper', back: 'beewings' }, 4.1, 0.4, 5.85, 2.9, 0.72);
        Room.bits.rug(k, 0, 4.4, 1.9, 1.35, ['#c08ad0', '#fff3f7', '#ffb8c8']);
        for (const x of [-1.4, 1.4]) lamp(k, x, 2.75, 1.7, '#ffb8c8');
      },
    },
    // Nutmeg's: mint, paws and biscuits. The pets who still look for a home play in the pen
    cot1: {
      who: 'nutmeg',
      wall: { a: '#dcf3e4', b: '#cdebd8', wood: '#ffb98a' },
      floor: { kind: 'check', a: '#fffaf0', b: '#cfe9d8' },
      owner: [0.35, 0.85],
      lift: 0.34, // on a biscuit box, to see over the counter
      lampAt: [0, 3, 3.6],
      stands: [
        { id: 'pets', word: 'Pets', pic: 'pet:pup', at: [-2.7, 2.7], x: -3.0, y: 0.5, z: 1.35, r: 96, up: 1.98 },
        { id: 'food', word: 'Pet food', pic: 'care:kib', at: [2.7, 2.6], x: 3.2, y: 1.0, z: 0.8, r: 84, up: 1.25 },
        { id: 'toys', word: 'Toys', pic: 'care:ball', at: [2.9, 3.8], x: 4.1, y: 0.7, z: 3.6, r: 62, up: 0.85 },
        { id: 'hats', word: 'Pet clothes', pic: 'care:pbow', at: [-2.9, 4.1], x: -4.2, y: 1.0, z: 4.1, r: 62, up: -0.8 },
        { id: 'beds', word: 'Pet beds', pic: 'care:cushion', at: [2.9, 5.6], x: 4.0, y: 0.5, z: 5.6, r: 72, up: 0.5 },
      ],
      build(P) {
        const { k } = P;
        const top = counter(k, 0.35, 1.6, 2.3, { front: '#ff9f7a', panel: '#ffd2b8', top: CREAM });
        for (const x of [-0.42, 0.35, 1.12]) {
          // a paw on each panel
          low(k, '#ffffff', [x, 0.45, 1.965], 0.1, 0.02, 1, 14, FLAT);
          for (let i = 0; i < 4; i++) low(k, '#ffffff', [x - 0.12 + i * 0.08, 0.6 + (i % 3 ? 0.035 : 0), 1.965], 0.036, 0.02, 1, 9, FLAT);
        }
        jar(k, -0.45, top, 1.6, '#e0a45c', 1.6);
        k.lo('#d9604c', [-0.12, top + 0.03, 1.78], 0.3, 0.05, 0.2, 0.02);
        for (let i = 0; i < 4; i++) k.cap('#f0d9a8', [-0.2 + i * 0.055, top + 0.075, 1.78], 0.022, 0.09, [HALF, 0, i]);
        till(k, 1.1, top, 1.55, '#4aa3a8');
        bell(k, 0.7, top, 1.78);
        P.window(0.35, 1.95, 1.5, 0.95, '#fff3dc', '#ffb98a');
        // the pen: a round fence with a soft floor
        low(k, '#bfe08a', [-3.0, 0.03, 1.4], 1.42, 0.06, 1, 34);
        for (let i = 0; i < 25; i++) {
          const a = (i / 25) * TAU,
            x = -3.0 + Math.cos(a) * 1.45,
            z = 1.4 + Math.sin(a) * 1.05;
          k.lo(i % 2 ? '#ffffff' : '#ffe0a8', [x, 0.24, z], 0.15, 0.48 + (i % 2) * 0.06, 0.06, 0.03, [0, HALF - a, 0]);
        }
        k.t('#ffb98a', [-3.0, 0.38, 1.4], 1, 0.028, TAU, [HALF, 0, 0]);
        const wall = [];
        for (let i = 0; i <= 30; i++) wall.push([-3.0 + Math.cos((i / 30) * TAU) * 1.42, 0.36, 1.4 + Math.sin((i / 30) * TAU) * 1.02]);
        rod(k, '#ffb98a', wall, 0.03, 5);
        // a family tree of paw prints over the pen
        for (let i = 0; i < 3; i++) {
          const x = -3.95 + i * 0.95;
          k.lo([GOLD, '#ff9f7a', '#7fc4c0'][i], [x, 2.2 + (i % 2) * 0.16, 0.05], 0.66, 0.66, 0.07, 0.06);
          k.lo('#fffaf0', [x, 2.2 + (i % 2) * 0.16, 0.09], 0.52, 0.52, 0.03, 0.03);
          low(k, '#a9714f', [x, 2.14 + (i % 2) * 0.16, 0.112], 0.1, 0.012, 1, 14, FLAT);
          for (let j = 0; j < 4; j++) low(k, '#a9714f', [x - 0.115 + j * 0.077, 2.28 + (i % 2) * 0.16 + (j % 3 ? 0.035 : 0), 0.112], 0.036, 0.012, 1, 9, FLAT);
        }
        // food: sacks below, tins and jars above
        board(k, 3.2, 1.25, 0.26, 2.3, 0.44, CREAM);
        board(k, 3.2, 1.95, 0.26, 2.3, 0.44, CREAM);
        const T = ['#ff9f7a', '#7fc4c0', '#ffcf4a', '#e88aa8', '#8fc06a'];
        for (let i = 0; i < 8; i++) {
          const x = 2.24 + i * 0.274;
          low(k, T[i % 5], [x, 1.41, 0.28], 0.105, 0.22, 1, 14);
          low(k, '#ffffff', [x, 1.41, 0.28], 0.108, 0.1, 1, 14);
          low(k, '#dfe7ea', [x, 1.53, 0.28], 0.1, 0.02, 1, 14);
          if (i % 3 === 0) low(k, T[(i + 2) % 5], [x + 0.13, 1.65, 0.28], 0.105, 0.22, 1, 14), low(k, '#ffffff', [x + 0.13, 1.65, 0.28], 0.108, 0.1, 1, 14);
          if (i % 2) jar(k, x - 0.1, 1.99, 0.28, T[(i * 2) % 5], 1.3);
        }
        [['#e8b878', 2.5], ['#7fc4c0', 3.2], ['#ff9f7a', 3.9]].forEach(([c, x], i) => {
          k.lo(c, [x, 0.42, 0.72 + (i % 2) * 0.12], 0.6, 0.82, 0.42, 0.16, [0, (i - 1) * -0.12, 0]);
          k.lo(mixc(c, '#ffffff', 0.45), [x, 0.85, 0.72 + (i % 2) * 0.12], 0.5, 0.1, 0.3, 0.05);
          low(k, '#fffaf0', [x, 0.44, 0.94 + (i % 2) * 0.12], 0.17, 0.03, 1, 18, FLAT);
          k.cap('#a9714f', [x, 0.44, 0.965 + (i % 2) * 0.12], 0.035, 0.13, [0, 0, HALF + 0.4]);
        });
        for (const [id, x, z] of [['kib', 2.75, 1.42], ['feast', 3.62, 1.42]]) P.put(Care.mesh(id, 'dry'), x, 0, z, 0, 1.1);
        // toys: a basket that is too full, and a shelf
        k.push(4.5, 0, 3.6, -HALF);
        k.lo('#ffb98a', [0, 0.5, 0.2], 1.6, 0.07, 0.5, 0.03);
        k.lo('#ffb98a', [0, 1.05, 0.14], 1.6, 0.07, 0.38, 0.03);
        for (const s of [-1, 1]) k.lo('#fffaf0', [s * 0.8, 0.62, 0.18], 0.08, 1.24, 0.5, 0.03);
        k.lo('#e9f7ee', [0, 0.6, 0], 1.6, 1.2, 0.05, 0.02);
        k.pop();
        [['ball', 0.54, 4.0], ['boat', 0.54, 3.55], ['yarn', 0.54, 3.1], ['plush', 1.09, 3.95], ['shell', 1.09, 3.55], ['star', 1.09, 3.15]].forEach(([id, y, z]) => P.put(Care.mesh(id, 'dry'), y > 1 ? 4.34 : 4.22, y, z, -HALF, 1.05));
        low(k, '#d9a05b', [3.95, 0.18, 2.75], 0.3, 0.36, 1.2, 16);
        k.t(WOOD, [3.95, 0.36, 2.75], 0.35, 0.1, TAU, [HALF, 0, 0]);
        P.put(Care.mesh('ball', 'dry'), 3.85, 0.34, 2.8, 0.4, 1);
        P.put(Care.mesh('stick', 'dry'), 4.0, 0.4, 2.65, 1, 1);
        // pet clothes on little cushions
        k.push(-4.5, 0, 4.1, HALF);
        for (const [y, L] of [[0.55, ['pbow', 'pstraw', 'pwool']], [1.15, ['pflower', 'psou', 'pscarf']]]) {
          k.lo('#ffb98a', [0, y, 0.2], 1.7, 0.07, 0.5, 0.03);
          L.forEach((id, i) => {
            const x = -0.54 + i * 0.54;
            k.lo(['#ffe0ea', '#d6eef2', '#fff0c4'][i], [x, y + 0.08, 0.22], 0.36, 0.1, 0.34, 0.05);
          });
        }
        for (const s of [-1, 1]) k.lo('#fffaf0', [s * 0.86, 0.68, 0.18], 0.08, 1.36, 0.5, 0.03);
        k.lo('#e9f7ee', [0, 0.66, 0], 1.7, 1.3, 0.05, 0.02);
        k.pop();
        [['pbow', 0.68, 4.64], ['pstraw', 0.68, 4.1], ['pwool', 0.68, 3.56], ['pflower', 1.28, 4.64], ['psou', 1.28, 4.1], ['pscarf', 1.32, 3.56]].forEach(([id, y, z]) => P.put(Care.mesh(id, 'dry'), -4.28, y, z, HALF, id === 'pscarf' ? 0.17 : 0.95));
        // beds, tried and approved
        k.lo('#cfe9d8', [4.05, 0.1, 5.55], 1.3, 0.2, 2.1, 0.08);
        P.put(Care.mesh('cushion', 'dry'), 3.95, 0.2, 5.05, -0.5, 0.95);
        P.put(Care.mesh('basket', 'dry'), 4.0, 0.2, 6.05, -0.5, 0.95);
        // the climbing tree in the front corner
        low(k, '#cfe9d8', [-4.05, 0.05, 6.1], 0.52, 0.1, 1, 22);
        low(k, '#d9b27f', [-4.05, 0.55, 6.1], 0.1, 0.95, 1, 10);
        for (let i = 0; i < 6; i++) k.t('#b98a5e', [-4.05, 0.2 + i * 0.13, 6.1], 0.105, 0.14, TAU, [HALF, 0, 0]);
        low(k, '#ff9f7a', [-4.05, 1.06, 6.1], 0.38, 0.09, 1, 20);
        low(k, '#ffd2b8', [-4.05, 1.12, 6.1], 0.32, 0.04, 1, 20);
        // a paw for a rug
        k.add(GEO.cyl(1, 30), '#ffb98a', [0, 0.012, 4.75], [1.05, 0.022, 0.85]);
        k.add(GEO.cyl(1, 30), '#ffd2b8', [0, 0.02, 4.75], [0.9, 0.022, 0.7]);
        for (const [x, z] of [[-1.05, 3.85], [-0.4, 3.45], [0.4, 3.45], [1.05, 3.85]]) k.add(GEO.cyl(1, 22), '#ffb98a', [x, 0.012, z], [0.33, 0.022, 0.42]), k.add(GEO.cyl(1, 22), '#ffd2b8', [x, 0.02, z], [0.24, 0.022, 0.32]);
        for (const x of [-0.6, 1.3]) lamp(k, x, 2.75, 1.75, '#ffcf4a');
      },
    },
    // Swatch's: a white room that has not stayed white
    cot2: {
      who: 'swatch',
      wall: { a: '#fffdf8', b: '#fbf4ea', wood: '#f4ead9' },
      floor: { kind: 'plank', a: '#ecd9bf', b: '#dcc3a0' },
      owner: [0.2, 0.95],
      lampAt: [0, 3, 3.6],
      stands: [
        { id: 'paper', word: 'Wallpaper', pic: 'wall:rose', at: [-2.7, 2.6], x: -3.3, y: 1.1, z: 0.45, r: 84, up: 1.7 },
        { id: 'sofa', word: 'Furniture', pic: 'decor:armchair', at: [2.7, 2.7], x: 3.3, y: 0.8, z: 1.1, r: 88, up: 1.0 },
        { id: 'boards', word: 'Floors', pic: 'floor:tea', at: [-2.9, 3.9], x: -4.2, y: 0.8, z: 3.85, r: 62, up: 0.75 },
        { id: 'pics', word: 'Wall decor', pic: 'decor:seapic', at: [2.9, 4.0], x: 4.3, y: 1.1, z: 3.9, r: 62, up: 1.05 },
        { id: 'rugs', word: 'Rugs', pic: 'decor:rugcat', at: [2.9, 5.7], x: 4.0, y: 0.6, z: 5.75, r: 60, up: 0.45 },
        { id: 'cloth', word: 'Tablecloths', pic: 'cloth:gingham', at: [-2.9, 5.6], x: -4.0, y: 0.7, z: 5.6, r: 60, up: 0.35 },
      ],
      build(P) {
        const { k } = P,
          C = ['#ff7d6b', '#ffb52e', '#ffe066', '#8fd07a', '#4cc0b8', '#4f9fe0', '#9a7ae0', '#ff8fc0'],
          r = rng(9);
        const top = counter(k, 0.2, 1.62, 2.4, { front: '#fffaf0', panel: '#ffffff', top: '#e8c79c' });
        // the drips on the counter come from every colour
        for (let i = 0; i < 11; i++) {
          const x = -0.92 + i * 0.224,
            h = 0.12 + r() * 0.42;
          k.lo(C[i % 8], [x, 0.9 - h / 2, 1.97], 0.17, h, 0.05, 0.05);
          k.add(GEO.sph(8, 6), C[i % 8], [x, 0.9 - h, 1.97], [0.085, 0.1, 0.03]);
        }
        for (let i = 0; i < 4; i++) {
          low(k, '#e3e9ee', [-0.7 + i * 0.27, top + 0.09, 1.55 + (i % 2) * 0.12], 0.1, 0.18, 1, 14);
          low(k, C[(i * 2 + 1) % 8], [-0.7 + i * 0.27, top + 0.185, 1.55 + (i % 2) * 0.12], 0.09, 0.015, 1, 14);
          k.push(-0.68 + i * 0.27, top + 0.2, 1.55 + (i % 2) * 0.12, i, 1, 0.2, 0.3 - i * 0.2);
          rod(k, WOOD, [[0, 0, 0], [0, 0.26, 0]], 0.014, 5);
          k.pop();
        }
        till(k, 1.05, top, 1.58, '#4f9fe0');
        bell(k, 0.62, top, 1.8);
        // splashes on the wall behind
        for (let i = 0; i < 8; i++) {
          const x = -1.05 + (i % 4) * 0.82 + r() * 0.2,
            y = 1.75 + ((i / 4) | 0) * 0.68 + r() * 0.12;
          k.add(GEO.cyl(1, 18), C[i], [x, y, -0.005], [0.24, 0.03, 0.22], FLAT, 'lit', 0);
          for (let j = 0; j < 7; j++) {
            const a = j * 0.9 + i,
              d = 0.27 + r() * 0.13;
            k.add(GEO.cyl(1, 10), C[i], [x + Math.cos(a) * d, y + Math.sin(a) * d, -0.005], [0.03 + r() * 0.045, 0.03, 0.03 + r() * 0.045], FLAT, 'lit', 0);
          }
          k.lo(C[i], [x + 0.06, y - 0.3, -0.004], 0.05, 0.3 + r() * 0.2, 0.03, 0.02, [0, 0, 0], 'lit', 0);
        }
        // rolls of paper in a rack, one of them pulled down
        for (const s of [-1, 1]) k.lo('#e8c79c', [-3.3 + s * 1.15, 1.25, 0.24], 0.1, 2.5, 0.42, 0.04);
        for (let j = 0; j < 4; j++) {
          const y = 0.5 + j * 0.62,
            w = WALLS[(j * 2 + 1) % WALLS.length];
          rod(k, WOOD, [[-4.45, y, 0.28], [-2.15, y, 0.28]], 0.03, 6);
          for (let i = 0; i < 2; i++) {
            const q = WALLS[(j * 2 + 1 + i) % WALLS.length],
              x = -3.86 + i * 1.12;
            k.add(GEO.cyl(1, 18), q.a, [x, y, 0.28], [0.17, 0.98, 0.17], [0, 0, HALF]);
            for (const s of [-0.3, 0, 0.3]) k.add(GEO.cyl(1, 18), q.c || q.wood, [x + s, y, 0.28], [0.173, 0.09, 0.173], [0, 0, HALF], 'lit', 0);
          }
          if (j === 3) {
            const q = WALLS.find((w) => w.id === 'rose');
            for (let i = 0; i < 6; i++) k.x(i % 2 ? q.a : q.b, [-3.86 - 0.4 + i * 0.16, y - 0.72, 0.46], 0.16, 1.44, 0.02, 0.004);
            for (let i = 0; i < 12; i++) k.add(GEO.sph(7, 5), q.c, [-4.2 + (i % 3) * 0.33 + ((i / 3) & 1) * 0.1, y - 0.2 - ((i / 3) | 0) * 0.34, 0.475], [0.055, 0.055, 0.015]);
            rod(k, WOOD, [[-4.36, y - 1.46, 0.46], [-3.36, y - 1.46, 0.46]], 0.035, 6);
          }
        }
        // the furnished corner
        k.lo('#cfe3d2', [3.3, 1.62, 0.0], 2.4, 3.1, 0.06, 0.01, [0, 0, 0], 'lit', 0.05);
        k.lo('#ffffff', [3.3, 1.08, 0.05], 2.4, 0.07, 0.05, 0.02);
        P.put(Decor.model('armchair', P.season, live), 2.75, 0.02, 1.2, 0.3, 1);
        P.put(Decor.model('lamp', P.season, live), 4.15, 0.02, 0.7, 0, 1);
        P.put(Decor.model('monstera', P.season, live), 3.55, 0.02, 0.55, 0, 0.8);
        P.put(Decor.model('mirror', P.season, live), 3.2, 2.15, 0.05, 0, 0.9);
        // floors to walk your fingers over
        k.push(-4.5, 0, 3.85, HALF);
        k.lo('#e8c79c', [0, 0.36, 0.16], 1.75, 0.09, 0.42, 0.03);
        for (const s of [-1, 1]) k.lo('#e8c79c', [s * 0.8, 0.18, 0.2], 0.09, 0.36, 0.4, 0.03);
        for (let i = 0; i < 3; i++) {
          const f = FLOORS[i + 1];
          k.push(-0.56 + i * 0.56, 0.78, 0.2, 0, 1, -0.22);
          k.lo(WOOD, [0, 0, -0.03], 0.54, 0.78, 0.05, 0.02);
          k.push(0, 0, 0.022, 0, 0.5, Math.PI / 2), Floors.lay(k, f, [-0.48, -0.7, 0.48, 0.7]), k.pop();
          k.pop();
        }
        k.pop();
        // pictures and clocks on the right wall
        k.push(4.68, 0, 3.9, -HALF);
        k.lo('#cfe0ee', [0, 0.95, -0.02], 1.9, 1.5, 0.06, 0.03);
        k.pop();
        for (const [id, y, z, s] of [['seapic', 1.32, 4.35, 0.75], ['cuckoo', 1.15, 3.6, 0.85], ['lifering', 0.72, 4.3, 0.6]]) P.put(Decor.model(id, P.season, live), 4.62, y, z, -HALF, s);
        // rugs, rolled up like cakes
        [['#c97f78', '#fff0d2', 5.4, 0.2], ['#4aa3a8', '#ffe2a0', 5.85, 0.2], ['#9a7ae0', '#ffe9f4', 5.62, 0.55]].forEach(([a, b, z, y]) => {
          k.add(GEO.cyl(1, 20), a, [4.0, y, z], [0.21, 1.05, 0.21], [0, 0, HALF]);
          for (const q of [-0.34, 0.34]) k.add(GEO.cyl(1, 20), b, [4.0 + q, y, z], [0.213, 0.1, 0.213], [0, 0, HALF], 'lit', 0);
          for (let i = 0; i < 3; i++) k.add(GEO.cyl(1, 18), i % 2 ? a : b, [3.47 - i * 0.004, y, z], [0.17 - i * 0.055, 0.015, 0.17 - i * 0.055], [0, 0, HALF], 'lit', 0);
        });
        P.put(Decor.model('rugcat', P.season, live), 2.55, 0.012, 5.35, 0, 0.55);
        // tablecloths, folded
        k.lo('#e8c79c', [-4.0, 0.52, 5.6], 0.8, 0.08, 1.3, 0.03);
        for (const [x, z] of [[-4.3, 5.05], [-3.7, 5.05], [-4.3, 6.15], [-3.7, 6.15]]) k.lo(WOOD, [x, 0.25, z], 0.07, 0.5, 0.07, 0.02);
        for (let i = 0; i < 6; i++) k.lo(['#ffffff', '#e2574c', '#7fb7d8', '#ffd98a', '#ffb8c8', '#a9dcc6'][i], [-4.0, 0.6 + (i % 3) * 0.095, 5.3 + ((i / 3) | 0) * 0.6], 0.6, 0.085, 0.46, 0.035);
        for (let i = 0; i < 4; i++) k.lo('#e2574c', [-3.85 - i * 0.1, 0.75, 5.9], 0.03, 0.09, 0.46, 0.01);
        // the paint-can pyramid, the ladder and a rug that was once white
        [[-1.75, 0], [-1.35, 0], [-1.55, 1]].forEach(([x, j], i) => {
          low(k, '#e3e9ee', [x, 0.17 + j * 0.34, 1.0], 0.18, 0.32, 1, 16);
          low(k, C[(i * 3) % 8], [x, 0.18 + j * 0.34, 1.0], 0.185, 0.16, 1, 16);
          low(k, C[(i * 3) % 8], [x, 0.335 + j * 0.34, 1.0], 0.15, 0.015, 1, 16);
        });
        for (const s of [-1, 1]) rod(k, '#e8b46a', [[1.72 + s * 0.22, 0, 0.75], [1.72 + s * 0.15, 2.3, 0.12]], 0.035, 6);
        for (let i = 0; i < 6; i++) rod(k, '#d99a4e', [[1.52, 0.35 + i * 0.33, 0.66 - i * 0.09], [1.92, 0.35 + i * 0.33, 0.66 - i * 0.09]], 0.026, 5);
        for (let i = 0; i < 8; i++) k.add(GEO.cyl(1, 12, 1), C[i], [Math.cos((i / 8) * TAU) * 0.92, 0.014 + (i % 2) * 0.004, 4.5 + Math.sin((i / 8) * TAU) * 0.72], [0.42, 0.02, 0.36]);
        k.add(GEO.cyl(1, 30), '#fffaf0', [0, 0.02, 4.5], [0.88, 0.024, 0.68]);
        for (let i = 0; i < 14; i++) low(k, C[(i * 3) % 8], [-2.4 + r() * 4.9, 0.005, 2.35 + r() * 3.9], 0.03 + r() * 0.05, 0.008, 1, 9);
        for (const [x, c] of [[-1.15, C[0]], [1.55, C[4]]]) lamp(k, x, 2.75, 1.75, c, 0.2);
      },
    },
    // Curtis's: pink and mint, lights round the mirror, and one big chair
    salon: {
      who: 'curtis',
      wall: { a: '#ffeef0', b: '#ffdfe5', wood: '#fffaf2' },
      floor: { kind: 'check', a: '#fffaf2', b: '#cfeae4' },
      owner: [1.0, 0.95],
      lampAt: [-0.6, 3, 3.6],
      seat: [-2.3, 1.95], // where you sit for a haircut
      side: [-1.25, 1.75, -0.95], // where he stands meanwhile
      stands: [
        { id: 'cut', word: 'Haircut', pic: 'icon:cut', at: [-2.3, 2.85], x: -2.3, y: 0.9, z: 1.9, r: 92, up: 1.0 },
        { id: 'dye', word: 'Hair colour', pic: 'icon:dye', at: [2.9, 2.7], x: 3.4, y: 1.4, z: 0.5, r: 84, up: 1.15 },
      ],
      build(P) {
        const { k } = P,
          PINK = '#f59ab5',
          MINT = '#8fd6cf',
          TEAL = '#4aa3a8';
        const top = counter(k, 1.0, 1.62, 1.9, { front: '#fffaf2', panel: '#ffc4d3', top: '#e8c79c' });
        till(k, 1.6, top, 1.58, TEAL);
        bell(k, 1.18, top, 1.8);
        low(k, '#c9e9e4', [0.45, top + 0.12, 1.6], 0.1, 0.24, 0.9, 14);
        for (const [x, c, a] of [[0.4, '#e8566f', 0.2], [0.46, '#ffd24d', -0.1], [0.51, TEAL, -0.25]]) rod(k, c, [[x, top + 0.15, 1.6], [x - a * 0.6, top + 0.44, 1.6]], 0.018, 5);
        // the mirror with its lights
        k.push(-2.3, 1.95, 0.06);
        k.lo(PINK, [0, 0, 0], 1.85, 1.75, 0.1, 0.3);
        k.lo('#fffaf2', [0, 0, 0.04], 1.66, 1.56, 0.08, 0.24);
        k.lo('#cfeaf0', [0, 0, 0.08], 1.36, 1.26, 0.04, 0.18, [0, 0, 0], 'gloss');
        for (const [x, w] of [[-0.3, 0.2], [0.02, 0.08]]) k.lo('#def3f6', [x, 0.05, 0.105], w, 1.0, 0.01, 0.004, [0, 0, -0.5], 'lit', 0);
        for (let i = 0; i < 14; i++) {
          const a = (i / 14) * TAU,
            q = (v) => Math.sign(v) * Math.abs(v) ** 0.55;
          k.add(GEO.sph(8, 6), '#fff0b8', [q(Math.cos(a)) * 0.76, q(Math.sin(a)) * 0.71, 0.1], 0.055, undefined, 'glow', 0);
        }
        k.pop();
        k.lo('#e8c79c', [-2.3, 0.94, 0.3], 1.9, 0.08, 0.5, 0.03);
        for (const s of [-1, 1]) k.lo('#fffaf2', [-2.3 + s * 0.78, 0.46, 0.3], 0.26, 0.9, 0.42, 0.05);
        [['#ffc4d3', -3.05, 1.5], [MINT, -2.85, 1.15], ['#ffd98a', -1.75, 1.3], ['#c9b4f0', -1.55, 1.6]].forEach(([c, x, s]) => jar(k, x, 0.98, 0.32, c, s));
        // the chair: a steel foot, a round step, red leather
        low(k, '#8fa3ad', [-2.3, 0.04, 1.8], 0.5, 0.08, 0.94, 24, undefined, 'gloss');
        low(k, '#c9d4d8', [-2.3, 0.24, 1.8], 0.1, 0.36, 1, 12, undefined, 'gloss');
        const seat = new Kit();
        seat.lo('#d9566f', [0, 0.5, 0], 0.86, 0.18, 0.78, 0.08);
        seat.lo('#d9566f', [0, 0.9, -0.42], 0.84, 0.74, 0.16, 0.08, [-0.1, 0, 0]);
        seat.lo('#e87a90', [0, 0.9, -0.33], 0.62, 0.5, 0.06, 0.04, [-0.1, 0, 0]);
        for (const s of [-1, 1]) {
          seat.lo('#c9d4d8', [s * 0.47, 0.66, -0.06], 0.05, 0.24, 0.1, 0.02);
          seat.lo('#d9566f', [s * 0.47, 0.8, 0], 0.14, 0.08, 0.58, 0.04);
        }
        live.push([P.put(seat.mesh('dry'), -2.3, 0, 1.84), (m) => (m.rotation.y = turn)]); // it turns with you
        // colours on their shelves, every shade of them
        const C = Me.COLOUR;
        for (const [j, y] of [0.92, 1.5, 2.08].entries()) {
          board(k, 3.35, y, 0.26, 2.2, 0.42, '#fffaf2');
          for (let i = 0; i < 6; i++) {
            const x = 2.45 + i * 0.36,
              c = C[(i + j * 6) % C.length];
            k.lo(c, [x, y + 0.2, 0.28], 0.2, 0.3, 0.16, 0.05);
            low(k, '#fffaf2', [x, y + 0.39, 0.28], 0.05, 0.08, 1, 10);
            k.lo('#fffaf2', [x, y + 0.18, 0.365], 0.13, 0.12, 0.012, 0.01);
          }
        }
        k.lo('#ffc4d3', [3.35, 0.38, 0.4], 2.2, 0.76, 0.56, 0.05);
        for (let i = 0; i < 4; i++) k.lo('#fffaf2', [2.55 + i * 0.53, 0.38, 0.69], 0.44, 0.56, 0.04, 0.04), k.add(GEO.sph(7, 5), GOLD, [2.55 + i * 0.53, 0.46, 0.72], 0.03);
        // between them: scissors as big as a cat, on the wall
        k.push(1.0, 2.3, 0.08);
        for (const s of [-1, 1]) {
          k.t(PINK, [s * 0.2, -0.32, 0], 0.15, 0.05);
          k.lo('#a9bac4', [-s * 0.09, 0.2, 0.01 + s * 0.01], 0.1, 0.82, 0.04, 0.02, [0, 0, s * 0.42], 'gloss');
        }
        k.add(GEO.sph(8, 6), GOLD, [0, -0.04, 0.05], 0.045);
        k.pop();
        // two dryers with their chairs along the right wall
        for (const z of [3.35, 4.95]) {
          k.push(4.15, 0, z, -HALF);
          k.lo(MINT, [0, 0.42, 0.02], 0.84, 0.2, 0.74, 0.08);
          k.lo(MINT, [0, 0.8, -0.3], 0.84, 0.7, 0.18, 0.08);
          for (const s of [-1, 1]) for (const q of [-0.24, 0.28]) rod(k, '#c9d4d8', [[s * 0.34, 0, q], [s * 0.32, 0.36, q]], 0.03, 6);
          rod(k, '#c9d4d8', [[0.5, 0, -0.36], [0.5, 1.75, -0.36], [0.3, 1.95, -0.25], [0, 1.92, -0.1]], 0.035, 7);
          k.lathe(PINK, [[0.36, 0], [0.38, 0.12], [0.33, 0.34], [0.2, 0.48], [0, 0.52]], [0, 1.45, -0.04]);
          k.t('#fffaf2', [0, 1.47, -0.04], 0.36, 0.05, TAU, [HALF, 0, 0]);
          k.pop();
        }
        k.lo('#e8c79c', [4.2, 0.42, 4.15], 0.5, 0.06, 0.5, 0.03);
        low(k, WOOD, [4.2, 0.2, 4.15], 0.05, 0.4, 1, 8);
        for (let i = 0; i < 3; i++) k.lo(['#e8566f', '#ffd98a', TEAL][i], [4.2 + i * 0.02, 0.47 + i * 0.035, 4.15], 0.34, 0.03, 0.26, 0.005, [0, i * 0.4, 0]);
        // the basin, with a bow of water pipe
        k.push(-4.3, 0, 3.7, HALF);
        k.lo('#fffaf2', [0, 0.42, 0.1], 0.9, 0.84, 0.62, 0.1);
        low(k, '#ffffff', [0, 0.88, 0.14], 0.42, 0.14, 1.12, 22, undefined, 'gloss');
        low(k, '#bfe6ef', [0, 0.955, 0.14], 0.36, 0.02, 1, 22, undefined, 'gloss');
        rod(k, GOLD, [[0, 0.9, -0.26], [0, 1.32, -0.26], [0, 1.4, -0.1], [0, 1.26, 0.04]], 0.032, 7);
        for (const s of [-1, 1]) k.add(GEO.sph(8, 6), s < 0 ? '#e8566f' : '#4f86cf', [s * 0.18, 0.98, -0.24], 0.05);
        for (const [x, y, r] of [[-0.12, 0.99, 0.09], [0.02, 1.02, 0.11], [0.15, 0.99, 0.08], [0.04, 1.0, 0.07]]) k.add(GEO.sph(9, 6), '#ffffff', [x, y, 0.2], r);
        k.pop();
        // towels rolled up in a rack
        k.lo('#e8c79c', [-4.45, 0.62, 5.2], 0.46, 1.24, 1.1, 0.04);
        for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) k.add(GEO.cyl(1, 14), [PINK, '#fffaf2', MINT][(i + j) % 3], [-4.26, 0.26 + j * 0.37, 4.86 + i * 0.34], [0.145, 0.34, 0.145], [0, 0, HALF]), k.add(GEO.cyl(1, 12), mixc([PINK, '#fffaf2', MINT][(i + j) % 3], '#7d5040', 0.18), [-4.085, 0.26 + j * 0.37, 4.86 + i * 0.34], [0.06, 0.012, 0.06], [0, 0, HALF], 'lit', 0);
        P.put(Decor.model('monstera', P.season, live), -4.2, 0.02, 6.4, 0, 0.85);
        P.put(Decor.model('mirror', P.season, live), 4.62, 2.0, 6.2, -HALF, 0.8);
        // a rug like a flower, and snippets the broom has missed
        for (let i = 0; i < 9; i++) k.add(GEO.cyl(1, 16, 1), i % 2 ? '#ffc4d3' : PINK, [0.2 + Math.cos((i / 9) * TAU) * 0.9, 0.013 + (i % 3) * 0.002, 4.6 + Math.sin((i / 9) * TAU) * 0.7], [0.42, 0.02, 0.36]);
        k.add(GEO.cyl(1, 30), '#fffaf2', [0.2, 0.02, 4.6], [0.86, 0.024, 0.66]);
        const r = rng(4);
        for (let i = 0; i < 16; i++) k.t(C[(i * 3) % C.length], [-3.2 + r() * 1.9, 0.012, 2.15 + r() * 0.75], 0.03 + r() * 0.035, 0.16, 3.6, [HALF, 0, i * 1.7]);
        for (const [x, c] of [[0.25, PINK], [1.75, MINT]]) lamp(k, x, 2.75, 1.75, c, 0.2);
      },
    },
    // Penny's: panels and brass, a vault with its door open, and your own pig on a stage
    // Truffle's: every shelf is somebody's birthday
    gift: {
      who: 'truffle',
      wall: { a: '#ffe9ec', b: '#ffdbe1', wood: '#8fd0bd' },
      floor: { kind: 'plank', a: '#f4dfc0', b: '#e8cba2' },
      owner: [0, 0.9],
      lampAt: [0, 3, 3.4],
      stands: [
        { id: 'flowers', word: 'Flowers', pic: 'gift:tulips', at: [-2.6, 2.6], x: -3.2, y: 0.85, z: 1.0, r: 92, up: 1.15 },
        { id: 'treats', word: 'Chocolates and sweets', pic: 'gift:cmilk', at: [2.7, 2.6], x: 3.3, y: 1.2, z: 0.5, r: 92, up: 1.35 },
        { id: 'cosy', word: 'Tea and cosy things', pic: 'gift:mug', at: [-2.9, 4.5], x: -4.3, y: 1.0, z: 4.15, r: 74, up: 0.95 },
        { id: 'playful', word: 'Toys and books', pic: 'gift:windup', at: [2.9, 4.5], x: 4.3, y: 1.0, z: 4.15, r: 74, up: 0.95 },
        { id: 'craft', word: 'Make a present', pic: 'gift:flowercrown', at: [-2.7, 6.3], x: -3.9, y: 0.95, z: 6.35, r: 66, up: 0.75 },
      ],
      build(P) {
        const { k } = P,
          MINT = '#8fd0bd',
          PINK = '#f0708c',
          G = Presents.MAKE,
          show = (id, x, y, z, ry = 0, s = 1.25) => {
            k.push(x, y, z, ry, s);
            G[id](k);
            k.pop();
          };
        Presents.far = true;
        // a rug tied like a bow
        const loop = (s, r) => Array.from({ length: 26 }, (_, i) => { const a = (i / 26) * TAU, q = (1 - Math.cos(a)) / 2; return [s * (0.1 + q * 1.35) * r + (1 - r) * s * 0.42, Math.sin(a) * (0.3 + 0.5 * q) * r]; });
        const flat = (c, pts, y, z = 4.3) => k.shape(c, pts, 0.012, [0, y, z], [-Math.PI / 2, 0, 0]);
        for (const s of [-1, 1]) {
          flat('#ffb3c4', [[s * 0.05, 0], [s * 0.42, -0.1], [s * 1.0, -0.98], [s * 0.72, -0.92], [s * 0.5, -1.12]], 0.014);
          flat(PINK, loop(s, 1), 0.02);
          flat('#ffd9e0', loop(s, 0.8), 0.028);
          flat('#ffb3c4', loop(s, 0.42), 0.036);
        }
        flat('#d9506e', Array.from({ length: 20 }, (_, i) => [Math.cos((i / 20) * TAU) * 0.25, Math.sin((i / 20) * TAU) * 0.29]), 0.042);
        const top = counter(k, 0, 1.62, 2.4, { front: '#fff6ea', panel: '#ffc9d3', top: '#d9a878' });
        till(k, 0.86, top, 1.56, '#4aa3a8');
        bell(k, 0.42, top, 1.84);
        // on the counter: paper on its roll, a box half wrapped
        low(k, '#ffd98a', [-0.72, top + 0.09, 1.5], 0.085, 0.72, 1, 14, [0, 0, HALF]);
        low(k, WOOD, [-0.72, top + 0.09, 1.5], 0.03, 0.86, 1, 8, [0, 0, HALF]);
        k.lo('#ffd98a', [-0.72, top + 0.012, 1.68], 0.62, 0.015, 0.34, 0.006);
        k.lo('#8fb8e0', [-0.72, top + 0.11, 1.7], 0.26, 0.2, 0.2, 0.02);
        // behind her: ribbon on pegs in every colour, and a bow as wide as the wall allows
        const C = ['#f0708c', '#ffb04a', '#ffd24d', '#8fc87a', '#4aa3a8', '#5b8fd0', '#9a82d6', '#ff9fbd'];
        k.lo('#e8c79c', [0, 2.02, 0.05], 2.5, 1.0, 0.07, 0.04);
        for (let i = 0; i < 16; i++) {
          const x = -1.02 + (i % 8) * 0.291,
            y = i < 8 ? 2.27 : 1.83,
            c = C[(i * 3) % 8];
          low(k, c, [x, y, 0.16], 0.118, 0.09, 1, 18, FLAT);
          low(k, CREAM, [x, y, 0.165], 0.05, 0.1, 1, 12, FLAT);
          rod(k, c, [[x + 0.11, y - 0.02, 0.17], [x + 0.115, y - 0.16, 0.19], [x + 0.09, y - 0.25 - (i % 3) * 0.04, 0.17]], 0.018, 4);
        }
        for (const s of [-1, 1]) {
          k.e(PINK, [s * 0.36, 2.78, 0.16], [0.36, 0.2, 0.1], [0, 0, s * 0.3]);
          k.e('#d9506e', [s * 0.32, 2.78, 0.22], [0.2, 0.09, 0.06], [0, 0, s * 0.3]);
        }
        k.e('#ff8fa6', [0, 2.76, 0.22], [0.13, 0.13, 0.08]);
        // flowers: a stepped stand with tin buckets, the best ones in front
        for (const [y, z, d] of [[0.24, 1.35, 0.6], [0.56, 0.82, 0.55], [0.9, 0.36, 0.48]]) k.lo('#fff6ea', [-3.2, y / 2, z], 2.3, y, d, 0.04), k.lo(MINT, [-3.2, y + 0.01, z], 2.36, 0.05, d + 0.04, 0.02);
        [['sunflowers', -3.95, 0.93, 0.36], ['lavender', -3.2, 0.93, 0.36], ['roses', -2.45, 0.93, 0.36], ['tulips', -3.75, 0.59, 0.85], ['daisies', -2.75, 0.59, 0.85]].forEach(([id, x, y, z], i) => {
          low(k, i % 2 ? '#a9c6d0' : '#c9d6c0', [x, y + 0.12, z], 0.16, 0.24, 1.12, 14);
          for (const a of [-0.13, 0.13]) show(id, x + a, y + 0.02, z, a * 3, 1.3);
        });
        for (const [x, s] of [[-3.85, 1.15], [-3.2, 0.95], [-2.55, 1.1]]) show('cactus', x, 0.27, 1.36, 0.2, s);
        P.window(-3.2, 2.05, 1.25, 0.85, '#fff3dc', MINT);
        // chocolates and sweets: a dresser with a glass-bright top
        k.lo(MINT, [3.3, 0.42, 0.42], 2.4, 0.84, 0.66, 0.05);
        for (let i = 0; i < 3; i++) k.lo('#b9e2d4', [2.54 + i * 0.76, 0.42, 0.755], 0.66, 0.62, 0.04, 0.04), k.e(GOLD, [2.54 + i * 0.76, 0.52, 0.79], 0.035);
        k.lo('#fff6ea', [3.3, 0.87, 0.42], 2.5, 0.07, 0.74, 0.03);
        ['cmilk', 'corange', 'csalt', 'ccherry'].forEach((id, i) => show(id, 2.42 + i * 0.585, 0.91, 0.4, 0, 1.28));
        for (const y of [1.55, 2.12]) board(k, 3.3, y, 0.22, 2.4, 0.4, '#e8c79c');
        ['lemondrops', 'mints', 'chews', 'bubblegum', 'liquorice'].forEach((id, i) => show(id, 2.38 + i * 0.46, 1.6, 0.24, 0, 1.12));
        [['cdark', 2.6], ['cwhite', 3.3], ['toffee', 4.0]].forEach(([id, x]) => show(id, x, 2.16, 0.2, 0, 1.12));
        // left wall: tea, jam and everything warm
        const shelves = (x, turn, rows) => {
          k.push(x, 0, 4.15, turn);
          k.lo('#fff6ea', [0, 1.02, 0.02], 2.3, 2.04, 0.1, 0.04);
          for (const s of [-1, 1]) k.lo(MINT, [s * 1.12, 1.02, 0.2], 0.09, 2.1, 0.42, 0.03);
          k.lo(MINT, [0, 2.09, 0.2], 2.42, 0.1, 0.5, 0.03);
          rows.forEach((L, j) => {
            k.lo('#e8c79c', [0, 0.32 + j * 0.62, 0.22], 2.2, 0.06, 0.42, 0.02);
            L.forEach((id, i) => {
              k.push(-0.82 + i * (1.64 / (L.length - 1)), 0.35 + j * 0.62, 0.24, 0, 1.16);
              G[id](k);
              k.pop();
            });
          });
          k.pop();
        };
        shelves(-4.58, HALF, [['socks', 'bottle', 'mug'], ['vanilla', 'pine', 'breeze'], ['chamomile', 'plum', 'honey', 'smoky']]);
        shelves(4.58, -HALF, [['windup', 'puzzle', 'musicbox'], ['globe', 'skykite', 'bubbles'], ['seabook', 'paints', 'ghostbook']]);
        // the table where you make something yourself
        low(k, '#d9a878', [-3.9, 0.72, 6.35], 0.68, 0.08, 1, 26);
        low(k, WOOD, [-3.9, 0.36, 6.35], 0.09, 0.7, 1.2, 12);
        low(k, WOOD, [-3.9, 0.04, 6.35], 0.36, 0.08, 0.8, 16);
        show('flowercrown', -4.05, 0.76, 6.15, 0.2, 1.1);
        show('necklace', -3.6, 0.76, 6.3, 0.3, 0.95);
        for (let i = 0; i < 7; i++) k.e(['#ffc4ce', '#ffe0b8', '#ffffff', '#ff9fbd'][i % 4], [-4.1 + (i % 4) * 0.12, 0.79, 6.62 + (i % 3) * 0.07], [0.04, 0.025, 0.035]);
        Presents.far = false;
        // a tower of parcels by the door, and one on the floor that got away
        for (const [x, y, z, w, c, r, a] of [[4.05, 0, 6.4, 0.72, '#8fb8e0', CREAM, 0.2], [4.08, 0.68, 6.38, 0.54, '#ffd98a', PINK, -0.25], [4.02, 1.19, 6.42, 0.38, '#c9b4f0', GOLD, 0.35], [3.38, 0, 6.75, 0.34, MINT, '#e8566f', 0.6]]) {
          k.push(x, y, z, a);
          k.lo(c, [0, w * 0.475, 0], w, w * 0.95, w, 0.03);
          k.lo(r, [0, w * 0.475, 0], w * 0.17, w * 0.965, w * 1.02, 0.01);
          k.lo(r, [0, w * 0.475, 0], w * 1.02, w * 0.965, w * 0.17, 0.01);
          for (const s of [-1, 1]) k.e(r, [s * w * 0.17, w * 1.0, 0], [w * 0.19, w * 0.09, w * 0.11], [0, 0, s * 0.4]);
          k.pop();
        }
        // bunting made of gift tags, and lamps
        for (let i = 0; i < 13; i++) {
          const u = i / 12,
            x = -4.3 + u * 8.6,
            y = 3.08 - Math.sin(u * Math.PI) * 0.0 - Math.abs(Math.sin(u * Math.PI * 3)) * 0.16;
          k.lo(C[i % 8], [x, y - 0.12, 0.12], 0.15, 0.2, 0.02, 0.02, [0, 0, Math.sin(i * 2) * 0.12]);
        }
        rod(k, CREAM, Array.from({ length: 37 }, (_, i) => [-4.4 + (i / 36) * 8.8, 3.08 - Math.abs(Math.sin((i / 36) * Math.PI * 3)) * 0.16, 0.11]), 0.012, 4);
        lamp(k, -1.4, 2.6, 1.75, PINK);
        lamp(k, 1.4, 2.6, 1.75, MINT);
      },
    },
    bank: {
      who: 'penny',
      wall: { a: '#f5efdf', b: '#ece3cc', wood: '#3f6f6a' },
      floor: { kind: 'check', a: '#fffaf0', b: '#b9cfc4' },
      owner: [0.15, 0.9],
      lampAt: [0, 3, 3.4],
      stands: [
        { id: 'save', word: 'Your piggy bank', pic: 'icon:pig0', at: [-1.7, 3.5], x: -3.15, y: 0.95, z: 2.7, r: 96, up: 1.25 },
        { id: 'pigs', word: 'Bigger pigs', pic: 'icon:coin', at: [2.75, 2.7], x: 3.35, y: 1.3, z: 0.5, r: 92, up: 1.25 },
      ],
      build(P) {
        const { k } = P,
          GREEN = '#3f6f6a',
          LEAF = '#5f9488';
        const top = counter(k, 0.15, 1.62, 2.3, { front: GREEN, panel: LEAF, top: '#e8c79c' });
        till(k, 0.98, top, 1.58, '#3f5486');
        bell(k, 0.15, top, 1.82);
        for (const [x, z, n] of [[-0.62, 1.5, 7], [-0.44, 1.55, 4], [-0.78, 1.56, 3], [0.5, 1.6, 5]]) pile(k, x, z, top, n);
        // a low brass grille on either side, so that Penny can see who is there
        for (const x of [-0.5, 0.8]) {
          rod(k, GOLD, [[x - 0.4, top, 1.78], [x - 0.4, top + 0.34, 1.78], [x + 0.4, top + 0.34, 1.78], [x + 0.4, top, 1.78]], 0.02, 6);
          for (let i = 1; i < 5; i++) rod(k, GOLD, [[x - 0.4 + i * 0.16, top, 1.78], [x - 0.4 + i * 0.16, top + 0.34, 1.78]], 0.01, 5);
        }
        // the vault behind: a round door standing open, gold in the dark
        k.push(-3.1, 1.6, 0.06);
        k.add(GEO.cyl(1, 36), '#8fa3ad', [0, 0, 0], [1.22, 0.16, 1.22], [HALF, 0, 0], 'gloss');
        k.add(GEO.cyl(1, 36), '#3b4a58', [0, 0, 0.05], [1.0, 0.1, 1.0], [HALF, 0, 0]);
        for (let i = 0; i < 12; i++) k.add(GEO.sph(8, 6), '#dfe7ec', [Math.cos((i / 12) * TAU) * 1.11, Math.sin((i / 12) * TAU) * 1.11, 0.09], 0.045);
        for (const y of [-0.45, 0.12]) k.lo('#6f8794', [0, y - 0.05, 0.14], 1.62, 0.05, 0.12, 0.01);
        for (let i = 0; i < 6; i++) for (let j = 0; j < 2 + (i % 3); j++) k.lo('#ffcf4a', [-0.62 + i * 0.25, -0.38 + j * 0.09, 0.15], 0.2, 0.08, 0.1, 0.02, [0, 0, 0], 'gloss');
        for (let i = 0; i < 5; i++) k.add(GEO.sph(10, 7), ['#c98a55', '#a9714f', '#b87c4a'][i % 3], [-0.5 + i * 0.25, 0.27 + (i % 2) * 0.03, 0.15], [0.13, 0.18, 0.08]);
        k.pop();
        const door = new Kit();
        door.push(0.98, 0, 0);
        door.add(GEO.cyl(1, 36), '#a9bac4', [0, 0, 0], [1.0, 0.2, 1.0], [HALF, 0, 0], 'gloss');
        door.add(GEO.cyl(1, 36), '#cfdae0', [0, 0, 0.09], [0.78, 0.08, 0.78], [HALF, 0, 0], 'gloss');
        for (let i = 0; i < 8; i++) door.add(GEO.sph(8, 6), GOLD, [Math.cos((i / 8) * TAU) * 0.88, Math.sin((i / 8) * TAU) * 0.88, 0.1], 0.05);
        door.pop();
        P.put(door.mesh('dry'), -4.2, 1.6, 0.28, -1.15);
        const wheel = new Kit();
        wheel.t(GOLD, [0, 0, 0], 0.32, 0.12, TAU, undefined, 'gloss');
        for (let i = 0; i < 3; i++) rod(wheel, GOLD, [[Math.cos((i * TAU) / 6) * 0.44, Math.sin((i * TAU) / 6) * 0.44, 0], [-Math.cos((i * TAU) / 6) * 0.44, -Math.sin((i * TAU) / 6) * 0.44, 0]], 0.03, 6);
        const w = P.put(wheel.mesh('dry'), -4.2 + Math.cos(1.15) * 0.98 - Math.sin(1.15) * 0.17, 1.6, 0.28 + Math.sin(1.15) * 0.98 + Math.cos(1.15) * 0.17, -1.15);
        live.push([w, (m, t) => (m.rotation.z = still ? 0 : Math.sin(t * 0.5) * 1.2)]);
        // your pig, on its own stage; it wobbles when it is fed
        podium(k, -3.15, 2.75, 0.82, '#c9405a', '#fff3dc', 0.2);
        for (let i = 0; i < 16; i++) k.add(GEO.sph(6, 4), GOLD, [-3.15 + Math.cos((i / 16) * TAU) * 0.8, 0.11, 2.75 + Math.sin((i / 16) * TAU) * 0.8], 0.036);
        const pig = new Kit();
        piglet(pig, P.pig || 0);
        const m = P.put(pig.mesh('dry'), -3.15, 0.23, 2.75, 0.62, 1.12);
        live.push([m, (q) => {
          const u = fed > 0 && fed < 1.2 && !still ? Math.sin(fed * 17) * Math.exp(-fed * 3.4) : 0;
          q.scale.set(1.12 * (1 + u * 0.09), 1.12 * (1 - u * 0.13), 1.12 * (1 + u * 0.09));
        }]);
        const coin = new Kit();
        coin.add(GEO.cyl(1, 22), '#ffd24d', [0, 0, 0], [0.17, 0.04, 0.17], [HALF, 0, 0], 'gloss');
        coin.add(GEO.cyl(1, 22), '#ffe9a0', [0, 0, 0], [0.12, 0.05, 0.12], [HALF, 0, 0]);
        live.push([P.put(coin.mesh('dry'), -3.15, 3, 2.72, 0.62), (q) => {
          const f = fed + 0.5; // it falls for half a second, then the pig wobbles
          q.visible = f < 0.55 && !still;
          q.position.y = 2.6 - f * f * 4.6;
          q.rotation.y = 0.62 + HALF;
        }]);
        for (const [a, n] of [[2.5, 5], [3.0, 3], [0.15, 4], [5.9, 6]]) pile(k, -3.15 + Math.cos(a) * 0.62, 2.75 + Math.sin(a) * 0.62, 0.21, n, 0.07);
        // bigger pigs on their shelves
        k.lo('#e8c79c', [3.35, 0.4, 0.42], 2.3, 0.8, 0.62, 0.05);
        for (let i = 0; i < 3; i++) k.lo(GREEN, [2.62 + i * 0.73, 0.4, 0.735], 0.62, 0.6, 0.04, 0.04), k.add(GEO.sph(7, 5), GOLD, [2.62 + i * 0.73, 0.5, 0.77], 0.035);
        board(k, 3.35, 1.68, 0.3, 2.3, 0.5, '#e8c79c');
        for (const [n, x, y, s, a] of [[1, 2.75, 0.8, 0.62, -0.25], [2, 3.85, 0.8, 0.72, -0.4], [3, 3.35, 1.72, 0.82, -0.3]]) {
          k.push(x, y, 0.42, a, s);
          piglet(k, n);
          k.pop();
        }
        // a tall clock, a pair of scales on a table and a bench to wait on
        k.lo('#8a5f49', [4.5, 1.05, 2.9], 0.42, 2.1, 0.62, 0.08);
        k.lo('#6f4c3c', [4.5, 2.2, 2.9], 0.5, 0.26, 0.72, 0.08);
        k.add(GEO.cyl(1, 24), '#fffaf0', [4.27, 1.72, 2.9], [0.23, 0.05, 0.23], [0, 0, HALF]);
        k.t(GOLD, [4.245, 1.72, 2.9], 0.23, 0.1, TAU, [0, HALF, 0]);
        rod(k, DARK, [[4.23, 1.72, 2.9], [4.23, 1.88, 2.9]], 0.012, 4);
        rod(k, DARK, [[4.23, 1.72, 2.9], [4.23, 1.76, 2.8]], 0.014, 4);
        k.lo('#3b2f38', [4.28, 0.95, 2.9], 0.04, 0.86, 0.36, 0.03);
        const bob = new Kit();
        rod(bob, GOLD, [[0, 0, 0], [0, -0.55, 0]], 0.012, 5);
        bob.add(GEO.cyl(1, 16), GOLD, [0, -0.6, 0], [0.09, 0.03, 0.09], [0, 0, HALF], 'gloss');
        live.push([P.put(bob.mesh('dry'), 4.24, 1.34, 2.9), (q, t) => (q.rotation.x = still ? 0 : Math.sin(t * 3.1) * 0.16)]);
        k.lo('#8a5f49', [4.28, 0.32, 4.75], 0.66, 0.1, 1.7, 0.04);
        k.lo('#c9405a', [4.24, 0.42, 4.75], 0.6, 0.14, 1.62, 0.06);
        k.lo('#c9405a', [4.54, 0.78, 4.75], 0.14, 0.62, 1.62, 0.06);
        for (const z of [4.05, 5.45]) for (const x of [4.05, 4.5]) k.lo('#6f4c3c', [x, 0.14, z], 0.08, 0.28, 0.08, 0.02);
        for (let i = 0; i < 3; i++) k.add(GEO.sph(6, 4), GOLD, [4.465, 0.82, 4.25 + i * 0.5], 0.03);
        k.lo('#e8c79c', [-4.35, 0.72, 5.1], 0.62, 0.08, 1.1, 0.03);
        for (const z of [4.7, 5.5]) low(k, WOOD, [-4.35, 0.35, z], 0.05, 0.7, 1, 8);
        rod(k, GOLD, [[-4.35, 0.76, 5.1], [-4.35, 1.42, 5.1]], 0.026, 7);
        rod(k, GOLD, [[-4.35, 1.36, 4.72], [-4.35, 1.4, 5.1], [-4.35, 1.36, 5.48]], 0.018, 6);
        for (const s of [-1, 1]) {
          rod(k, GOLD, [[-4.35, 1.36, 5.1 + s * 0.38], [-4.35, 1.02, 5.1 + s * 0.38]], 0.008, 4);
          low(k, GOLD, [-4.35, 1.0, 5.1 + s * 0.38], 0.15, 0.035, 1.15, 16, undefined, 'gloss');
        }
        pile(k, -4.35, 4.72, 1.01, 3, 0.06);
        k.add(GEO.sph(8, 6), '#e8566f', [-4.35, 1.08, 5.48], 0.07);
        P.put(Decor.model('monstera', P.season, live), -4.2, 0.02, 6.4, 0, 0.8);
        // a rug with a clover on it
        k.add(GEO.cyl(1, 34), GREEN, [0.3, 0.012, 4.6], [1.5, 0.02, 1.0]);
        k.add(GEO.cyl(1, 34), '#f5efdf', [0.3, 0.018, 4.6], [1.36, 0.02, 0.88]);
        for (let i = 0; i < 4; i++) k.add(GEO.cyl(1, 18), LEAF, [0.3 + Math.cos(i * HALF + 0.785) * 0.3, 0.024, 4.6 + Math.sin(i * HALF + 0.785) * 0.22], [0.27, 0.02, 0.2]);
        for (const x of [-0.45, 0.75]) lamp(k, x, 2.75, 1.75, GREEN, 0.2);
      },
    },
    // Finlo's: his dad's old hut, tarred planks, ropes, and jars that glow
    bait: {
      who: 'finlo',
      wall: { a: '#6fa3a8', b: '#639aa0', wood: '#3f6f7a' },
      floor: { kind: 'plank', a: '#b99a7c', b: '#9f8066' },
      owner: [0.1, 0.9],
      lampAt: [0, 2.8, 3.2],
      glow: 1,
      stands: [
        { id: 'rods', word: 'Rods', pic: 'icon:t-rod', at: [-2.7, 2.6], x: -3.3, y: 1.3, z: 0.4, r: 86, up: 1.7 },
        { id: 'worms', word: 'Bait', pic: 'icon:b-1', at: [2.7, 2.6], x: 3.2, y: 1.2, z: 0.6, r: 84, up: 1.1 },
        { id: 'sell', word: 'Sell fish', pic: 'icon:coin', at: [2.9, 4.4], x: 4.0, y: 0.8, z: 4.4, r: 72, up: 0.65 },
        { id: 'board', word: 'Contest', pic: 'icon:star', at: [-2.9, 4.6], x: -4.1, y: 1.0, z: 4.7, r: 66, up: 0.95 },
      ],
      build(P) {
        const { k } = P;
        // the counter is the front of a boat
        const hull = (c, y, h, out) => {
          for (let i = 0; i < 9; i++) {
            const a = (i / 8 - 0.5) * 2,
              x = 0.1 + a * 1.35,
              z = 1.42 + (1 - a * a) * (0.6 + out);
            k.lo(c, [x, y, z], 0.42, h, 0.12, 0.04, [0, a * 0.62, 0]);
          }
        };
        hull('#e2574c', 0.2, 0.36, -0.08);
        hull('#fff6e2', 0.52, 0.3, 0);
        hull('#3f78a8', 0.78, 0.24, 0.07);
        for (let i = 0; i < 9; i++) {
          const a = (i / 8 - 0.5) * 2;
          k.lo('#c98f5c', [0.1 + a * 1.38, 0.95, 1.4 + (1 - a * a) * 0.42], 0.44, 0.09, 0.62, 0.03, [0, a * 0.3, 0]);
        }
        low(k, GOLD, [-0.75, 0.56, 1.86], 0.1, 0.05, 1, 16, [HALF, 0, -0.35], 'gloss');
        till(k, 0.75, 0.99, 1.62, '#3f78a8');
        bell(k, 0.35, 0.99, 1.86);
        k.lo('#d9e8ea', [-0.45, 1.0, 1.7], 0.5, 0.03, 0.34, 0.01);
        P.put(fish3('sardine'), -0.45, 1.05, 1.7, 0.3, 0.32).rotation.x = 0;
        // a round window like on a ship, and a net with floats
        P.window(0.1, 2, 1.15, 0.9, '#f3dfb8', '#3f6f7a');
        for (let i = 0; i < 7; i++) rod(k, '#e8d8b4', [[1.2 + i * 0.12, 3.0, 0.05], [1.05 + i * 0.12, 2.2 - Math.sin(i / 2) * 0.1, 0.09]], 0.008, 3), rod(k, '#e8d8b4', [[1.0 + i * 0.12, 3.0, 0.05], [1.2 + i * 0.12, 2.25, 0.09]], 0.008, 3);
        for (const [x, y, c] of [[1.2, 2.2, '#e2574c'], [1.5, 2.12, '#ffcf4a'], [1.82, 2.2, '#4aa3a8']]) k.add(GEO.sph(12, 8), c, [x, y, 0.16], 0.115, undefined, 'gloss');
        // rods in their rack, plain hazel to moonsilver
        k.lo('#8a6148', [-3.3, 0.32, 0.36], 2.3, 0.1, 0.42, 0.03);
        k.lo('#8a6148', [-3.3, 1.36, 0.16], 2.3, 0.1, 0.24, 0.03);
        for (const s of [-1, 1]) k.lo('#6f4c3c', [-3.3 + s * 1.12, 0.72, 0.26], 0.09, 1.44, 0.36, 0.03);
        [['#a9714f', '#d9604c'], ['#d9c070', '#4aa3a8'], ['#4f86cf', '#ffcf4a'], ['#3b4670', '#ff8a4a'], ['#dfe9f7', '#bfa8f0']].forEach(([c, w], i) => {
          const x = -4.16 + i * 0.43;
          rod(k, c, [[x, 0.36, 0.42], [x, 1.5, 0.3], [x + 0.02, 2.72, 0.2]], [0.034, 0.022, 0.01], 6);
          rod(k, DARK, [[x, 0.36, 0.42], [x, 0.78, 0.375]], 0.045, 7);
          k.add(GEO.cyl(1, 12), w, [x, 0.92, 0.44], [0.07, 0.08, 0.07], [0, 0, HALF], 'gloss');
          for (let j = 0; j < 3; j++) k.t(w, [x + 0.01, 1.3 + j * 0.45, 0.36 - j * 0.055], 0.026, 0.25, TAU);
          k.add(GEO.sph(8, 6), '#e2574c', [x + 0.05, 2.35, 0.27], 0.036);
          k.add(GEO.sph(8, 6), '#ffffff', [x + 0.05, 2.32, 0.27], 0.03);
        });
        // bait in jars; the last two glow by themselves
        for (const y of [0.92, 1.62]) board(k, 3.2, y, 0.3, 2.3, 0.5, '#a87c5c');
        [['#b5654a', 2.5], ['#ff9f8a', 3.2], ['#c98f5c', 3.9]].forEach(([c, x], i) => jar(k, x, 0.96, 0.32, c, 1.7));
        jar(k, 2.62, 1.66, 0.32, '#e8f07a', 2, 1);
        jar(k, 3.2, 1.66, 0.32, '#d9ccff', 2, 1);
        jar(k, 3.78, 1.66, 0.32, '#8ff0e0', 1.7, 1);
        crate(k, 2.75, 0.62, 0.8, 0.46, 0.6, '#b98a66');
        crate(k, 3.7, 0.62, 0.8, 0.46, 0.6, '#a87c5c');
        for (let i = 0; i < 9; i++) k.add(GEO.sph(7, 5), ['#ff9f8a', '#ffb8a0', '#f58a74'][i % 3], [2.5 + (i % 5) * 0.13, 0.42, 0.5 + ((i / 5) | 0) * 0.2], [0.09, 0.06, 0.07]);
        for (let i = 0; i < 6; i++) rod(k, ['#e07a6a', '#c9604f'][i % 2], [[3.45 + i * 0.1, 0.42, 0.45], [3.5 + i * 0.1, 0.5, 0.55], [3.44 + i * 0.1, 0.42, 0.66], [3.5 + i * 0.1, 0.44, 0.78]], 0.022, 5);
        // where he weighs your fish: a scale on a barrel table, and ice
        for (const z of [3.85, 4.95]) {
          low(k, '#a87c5c', [4.05, 0.32, z], 0.36, 0.64, 0.94, 16);
          for (const y of [0.14, 0.5]) k.t('#5f6e78', [4.05, y, z], 0.365, 0.06, TAU, [HALF, 0, 0]);
        }
        k.lo('#c98f5c', [4.05, 0.7, 4.4], 0.86, 0.09, 1.95, 0.03);
        low(k, '#d9604c', [4.05, 0.82, 3.85], 0.17, 0.16, 0.7, 14);
        low(k, '#fff8e6', [3.95, 1.0, 3.85], 0.15, 0.06, 1, 20, [0, 0, HALF]);
        rod(k, '#d9604c', [[3.915, 1.0, 3.85], [3.915, 1.08, 3.9]], 0.01, 4);
        low(k, '#dfe7ea', [4.05, 1.17, 3.85], 0.27, 0.04, 1.15, 20);
        k.lo('#e9f7fb', [4.05, 0.8, 4.72], 0.72, 0.12, 0.98, 0.04);
        for (let i = 0; i < 12; i++) k.lo('#ffffff', [3.82 + (i % 4) * 0.15, 0.87, 4.38 + ((i / 4) | 0) * 0.3], 0.1, 0.07, 0.1, 0.02, [0.3, i, 0.2]);
        P.put(fish3('mackerel'), 4.05, 0.95, 4.5, 0.5, 0.5);
        P.put(fish3('perch'), 4.05, 0.95, 4.95, 0.3, 0.5);
        // the board with the best catch
        k.push(-4.15, 0, 4.7, HALF);
        easel(k, 0, 0, 0, '#33525a', (k) => {
          line(k, '#eaf6ff', [[-0.3, 0.12], [-0.05, 0.27], [0.18, 0.14], [0.34, 0.27], [0.34, -0.03], [0.18, 0.1], [-0.05, -0.03], [-0.3, 0.12]]);
          k.add(GEO.sph(6, 4), '#eaf6ff', [-0.16, 0.14, 0], [0.02, 0.02, 0.01]);
          for (let i = 0; i < 3; i++) line(k, ['#ffd35c', '#dfe7ea', '#d99a6a'][i], [[-0.3, -0.16 - i * 0.12], [0.3 - i * 0.12, -0.16 - i * 0.12]], 0.016);
        }, 1.05, 0.95);
        k.pop();
        P.put(Decor.model('tank', P.season, live), -4.25, 0, 2.95, HALF, 0.85);
        // ropes, a barrel of rain and an anchor that belongs to somebody
        for (let i = 0; i < 4; i++) k.t(i % 2 ? '#e0c79a' : '#cfb384', [-4.05, 0.07 + i * 0.1, 6.2], 0.34 - i * 0.015, 0.17, TAU, [HALF, 0, 0]);
        k.push(4.2, 0.5, 6.35, -0.7, 0.9, -0.2);
        rod(k, '#5f6e78', [[0, -0.35, 0], [0, 0.42, 0]], 0.045, 7);
        rod(k, '#5f6e78', [[-0.32, -0.1, 0], [-0.24, -0.34, 0], [0, -0.44, 0], [0.24, -0.34, 0], [0.32, -0.1, 0]], 0.045, 7);
        rod(k, '#5f6e78', [[-0.2, 0.3, 0], [0.2, 0.3, 0]], 0.036, 6);
        k.t('#5f6e78', [0, 0.52, 0], 0.09, 0.3);
        k.pop();
        k.add(GEO.cyl(1, 34), '#cfb384', [0, 0.012, 4.4], [1.5, 0.022, 1.1]);
        for (let i = 1; i < 6; i++) k.t(i % 2 ? '#b99a6a' : '#e0c79a', [0, 0.02, 4.4], 1.5 - i * 0.24, 0.03, TAU, [HALF, 0, 0]);
        // two lanterns
        for (const x of [-0.75, 0.95]) {
          rod(k, DARK, [[x, 3.4, 1.7], [x, 2.75, 1.7]], 0.012, 4);
          lit.push([x, 2.58, 1.7, 3.2, 0.8, 1.1, 0]);
          low(k, '#4a5560', [x, 2.72, 1.7], 0.12, 0.07, 0.5, 12);
          low(k, '#ffdf8a', [x, 2.58, 1.7], 0.09, 0.2, 1, 12, undefined, 'glow', 0);
          low(k, '#4a5560', [x, 2.46, 1.7], 0.12, 0.05, 1, 12);
        }
      },
    },
  };

  /* ---------- building the room you walk into ---------- */
  // o: { season, pets: ids of those who wait for a home }
  function build(id, o) {
    const w = [id, o.season, o.pets, o.pig, o.sample].join('|');
    if (all && w === key) return;
    clear();
    key = w;
    now = id;
    view = [];
    live = [];
    const T = THEMES[id],
      P = new Room3(o.season);
    stands = T.stands;
    P.pig = o.pig;
    P.sample = o.sample;
    P.g.add(Room.shell(P.k, 'shop', { w: W, d: D, season: o.season, wall: T.wall, floor: T.floor, live }));
    lit = [...(T.lit || [])];
    T.build(P);
    RoomLight.corners(P.k, W, D);
    P.g.add(P.k.mesh('dry'));
    RoomLight.room(P.g, 'shop', OX, W, D, lit);
    pets = [];
    if (id === 'cot1')
      o.pets.slice(0, 4).forEach((pet, i) => {
        const p = Pets.make(pet);
        Object.assign(p, { pen: true, glad: 0, x: -3.7 + (i % 2) * 1.35, z: 0.95 + ((i / 2) | 0) * 0.85, y: 0.05, ry: 0.3 + i, mv: 0, sit: i % 2, nap: i === 3 ? 1 : 0, hop: 0, look: 0, n: i * 2.1, ph: 0, wait: 1 + i, to: null });
        P.g.add(p.g);
        pets.push(p);
      });
    all = P.g;
    all.position.x = OX;
    all.userData.near = true; // World.inside leaves it alone
    all.userData.room = true;
    all.visible = !!World.indoors;
    World.scene.add(all);
    light();
  }
  function adopted(id) {
    const p = pets.find(o => o.id === id);
    if (!p) return;
    Bubbles.drop(p);
    p.g.removeFromParent();
    p.g.traverse(q => q.skeleton?.dispose());
    pets = pets.filter(o => o !== p);
    key = ''; // refill the pen on the next visit, without moving the other animals now
  }
  function clear() {
    if (!all) return;
    for (const p of pets) Bubbles.drop(p);
    pets = [];
    World.scene.remove(all);
    all.traverse((q) => q.geometry && !q.isSkinnedMesh && !q.userData.keep && q.geometry.dispose()); // shared shapes are simply sent again
    all.traverse((q) => q.skeleton?.dispose()); // the pets of the pen
    all = null;
    key = '';
  }
  const light = () => World.ku && view.length && Room.light(World, view);
  function move(t, dt) {
    if (!World.indoors || !all?.visible) return;
    fed += dt;
    for (const [m, tick] of live) tick(m, t);
    for (const p of pets) {
      if (p.glad > 0) {
        p.glad -= dt;
        if (!still && !p.nap) {
          const a = p.face - p.ry;
          p.ry += Math.atan2(Math.sin(a), Math.cos(a)) * Math.min(1, dt * 7);
        }
      }
      // little walks in the pen
      p.wait -= dt;
      if (p.wait < 0 && !p.nap) {
        if (p.to) (p.to = null), (p.wait = 2 + Math.random() * 5), (p.sit = Math.random() < 0.6 ? 1 : 0);
        else (p.to = [-3.0 + (Math.random() - 0.5) * 1.9, 1.35 + (Math.random() - 0.5) * 1.1]), (p.wait = 2.4), (p.sit = 0);
      }
      const dx = p.to ? p.to[0] - p.x : 0,
        dz = p.to ? p.to[1] - p.z : 0,
        l = Math.hypot(dx, dz),
        free = !pets.some((q) => q !== p && Math.hypot(q.x - p.x - dx * 0.3, q.z - p.z - dz * 0.3) < 0.5);
      p.mv = l > 0.08 && free && !still ? 0.75 : 0;
      if (p.mv) {
        p.x += (dx / l) * p.mv * dt;
        p.z += (dz / l) * p.mv * dt;
        p.ry += Math.atan2(Math.sin(Math.atan2(dx, dz) - p.ry), Math.cos(Math.atan2(dx, dz) - p.ry)) * Math.min(1, dt * 7);
      }
      p.ph += dt * p.mv * 9;
      if (p.hop > 0) p.hop -= dt;
      Pets.pose(p, t);
    }
  }
  // The pen itself is a shop stand. The little animals inside just say hello.
  function petAt(px, py, you) {
    if (!all?.visible || !pets.length) return false;
    let best = null, gap = Infinity;
    for (const p of pets) {
      const x = OX + p.x, y = p.y + p.all.position.y;
      const [u,v,seen] = World.project(x, y + p.m.tall * (p.nap ? .34 : .49), p.z);
      if (!seen) continue;
      const radius = clamp(Math.abs(World.project(x, y, p.z)[1] - v) + 5, 20, 40);
      const d = Math.hypot(px - u, py - v);
      if (d < gap && d < radius) { best = p; gap = d; }
    }
    if (!best) return false;
    if (best.glad > 1) return true;
    best.to = null;
    best.wait = 2.5;
    best.glad = 2;
    best.face = Math.atan2(you.x - OX - best.x, you.z - best.z);
    if (!still && !best.nap) best.hop = .55;
    emote(best, 'heart', 1.3);
    return true;
  }
  // what is under the finger: a stand, or the owner at the counter
  function at(px, py) {
    let best = null,
      bd = 1;
    const see = (x, y, z, r, o) => {
      const q = World.project(OX + x, y, z),
        d = Math.hypot(q[0] - px, q[1] - py) / (r * clamp(World.h / 760, 0.75, 1.2));
      if (d < bd) (bd = d), (best = o);
    };
    if (!all) return null;
    const [ox, oz] = THEMES[now].owner;
    see(ox, 1.0, oz, 58, { owner: 1 });
    for (const s of stands) see(s.x, s.y, s.z, s.r, { stand: s });
    see(0, 0.3, D + 0.4, 60, { out: 1 });
    return best;
  }
  return {
    feed() { fed = -0.5; },
    OX, W, D, THEMES, here, collide, path, build, clear, light, move, at, petAt, adopted,
    get id() { return now; },
    set turn(v) { turn = v; },
    get theme() { return THEMES[now]; },
    get stands() { return stands; },
    get group() { return all; },
    get pets() { return pets; },
  };
})();
