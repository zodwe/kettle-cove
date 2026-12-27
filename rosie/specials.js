// The seasonal specials: dishes made from what you gathered (SPECIALS in data.js). How they look (FOOD3, as in food.js) and which
// of the usual ways each is cooked (Cooking.HOW); then the decorations made of shells.
{
  const G = 'gloss',
    O = [0, 0, 0],
    FLAT = [Math.PI / 2, 0, 0],
    { plate, dab, leaf, cream, berry } = BITS,
    cos = Math.cos,
    sin = Math.sin,
    TAN = '#f0c27a',
    CRUST = '#dc9a4c';
  // a slice of apple, its skin outwards
  const slice = (k, x, y, z, a, tip = 0.4, skin = '#e8453c') => {
    k.push(x, y, z, a, 1, tip);
    k.e('#fff0c4', O, [0.1, 0.05, 0.026], O, G, 0);
    k.t(skin, [0, -0.005, 0], 0.085, 0.16, Math.PI, [0, 0, 0], G);
    k.pop();
  };
  const cherry = (k, x, y, z, r = 0.05) => {
    k.e('#d9304f', [x, y, z], [r, r * 0.95, r], O, G);
    dab(k, x - r * 0.35, y + r * 0.5, z + r * 0.65, r * 0.3, r * 0.2);
    k.cap('#5a7d3a', [x + r * 0.35, y + r * 1.5, z], r * 0.12, r * 1.4, [0, 0, -0.45], G);
  };
  // blackberries: a heap of little round drops
  const bramble = (k, x, y, z, r = 0.055) => {
    for (let i = 0; i < 12; i++) {
      const h = i / 6 - 0.92,
        q = Math.sqrt(Math.max(0, 1 - h * h)) * r * 0.72;
      k.add(GEO.sph(6, 4), i % 3 ? '#5b3a9a' : '#7d52bd', [x + cos(i * 2.4) * q, y + h * r * 0.8, z + sin(i * 2.4) * q], r * 0.42, O, G, 0);
    }
  };
  Object.assign(FOOD3, {
    caramelpie(k, b) {
      // a whole small pie with a lattice, and caramel that could not wait
      plate(b, '#fff8ea', '#c96b4a', 0.4);
      k.lathe(CRUST, [[0, 0.045], [0.24, 0.045], [0.31, 0.15], [0.33, 0.165], [0.28, 0.18], [0, 0.17]], O, 1, G);
      k.c('#f3a53c', [0, 0.17, 0], 0.275, 0.03, 1, O, G, 0);
      for (let i = 0; i < 9; i++) slice(k, cos(i * 0.698) * 0.19, 0.195, sin(i * 0.698) * 0.19, -i * 0.698 + Math.PI / 2, -1.25);
      for (let i = -1; i < 2; i++) {
        k.x(TAN, [i * 0.125, 0.222, 0], 0.05, 0.022, 0.5 - Math.abs(i) * 0.05, 0.01, O, G);
        k.x('#f6cf8c', [0, 0.236, i * 0.125], 0.5 - Math.abs(i) * 0.05, 0.022, 0.05, 0.01, O, G);
      }
      for (let i = 0; i < 16; i++) k.e(i % 2 ? TAN : '#e8b160', [cos(i * 0.3927) * 0.3, 0.182, sin(i * 0.3927) * 0.3], [0.058, 0.032, 0.036], [0, -i * 0.3927 + Math.PI / 2, 0], G, 0);
      for (const [a, l] of [[1.1, 0.05], [1.75, 0.08], [2.3, 0.05]]) k.s('#b5601c', [cos(a) * 0.335, 0.17 - l / 2, sin(a) * 0.335], [0.026, l * 0.6, 0.024], O, G, 0);
      k.s('#c9702a', [0.02, 0.255, 0.02], [0.11, 0.018, 0.09], O, G, 0);
      cream(k, 0, 0.26, 0, 0.62);
    },
    woodsoup(k, b) {
      // mushroom soup in a deep brown bowl, one whole mushroom looking out
      b.lathe('#8a5a3c', [[0, 0], [0.17, 0], [0.2, 0.03], [0.33, 0.13], [0.36, 0.23], [0.33, 0.235], [0.28, 0.13], [0, 0.07]], O, 1, G);
      b.t('#c98f5e', [0, 0.232, 0], 0.345, 0.05, TAU, FLAT, G);
      for (let i = 0; i < 9; i++) leaf(b, cos(i * 0.698) * 0.3, 0.13, sin(i * 0.698) * 0.3, -i * 0.698 + 1.2, 0.55, '#a9c97a');
      k.c('#ecd2a0', [0, 0.2, 0], 0.325, 0.02, 1, O, G, 0);
      k.t('#fff6dc', [0.03, 0.212, 0.03], 0.16, 0.07, 4.4, FLAT, G);
      const shroom = (x, z, s, a) => {
        k.push(x, 0.2, z, 0, s, a);
        k.cap('#fff3dc', [0, 0.06, 0], 0.048, 0.1, O, G);
        k.add(new THREE.SphereGeometry(1, 16, 8, 0, TAU, 0, Math.PI / 2), '#d5593f', [0, 0.105, 0], [0.13, 0.1, 0.13], O, G, 0.1);
        for (const [q, w, h] of [[0.4, 0.024, 0.07], [2.3, 0.02, 0.075], [4.4, 0.022, 0.06], [1.4, 0.016, 0.03]]) k.e('#fff8ea', [cos(q) * 0.088, 0.105 + h, sin(q) * 0.088], [w, w * 0.6, w], O, G, 0);
        k.pop();
      };
      shroom(-0.07, -0.07, 1.15, 0.1);
      shroom(0.13, -0.03, 0.72, -0.2);
      for (const [x, z, a] of [[0.12, 0.17, 0.4], [-0.16, 0.14, 2.1], [0.0, 0.22, 1.2]]) {
        k.push(x, 0.214, z, a);
        k.e('#c98a5c', O, [0.062, 0.012, 0.04], O, G, 0);
        k.e('#f7e4c6', [0, 0.006, 0.006], [0.045, 0.01, 0.026], O, G, 0);
        k.pop();
      }
      for (let i = 0; i < 7; i++) k.e('#5f9a4a', [cos(i * 2.4) * 0.2, 0.216, sin(i * 2.4) * 0.17 + 0.05], [0.016, 0.005, 0.009], [0, i, 0], G, 0);
    },
    pinenut(k, b) {
      // three thick cookies, one leaning, studded with toasted pine nuts
      plate(b, '#e6f1f4', '#5f8f86', 0.38);
      const one = (x, y, z, s, r, n) => {
        k.push(x, y, z, n, s);
        k.push(0, 0, 0, 0, 1, r);
        k.s('#e9b566', O, [0.17, 0.045, 0.17], O, G, 0.12);
        for (let i = 0; i < 9; i++) k.e(i % 2 ? '#fff0c9' : '#ffe3a4', [cos(i * 2.4) * 0.045 * Math.sqrt(i), 0.043, sin(i * 2.4) * 0.045 * Math.sqrt(i)], [0.03, 0.018, 0.016], [0, i * 1.3, 0], G, 0);
        k.pop();
        k.pop();
      };
      one(-0.12, 0.09, -0.05, 1, 0, 0.4);
      one(0.13, 0.085, 0.02, 0.95, 0, 2);
      one(-0.02, 0.18, 0.05, 1, 0.42, 1);
      b.e('#a9744f', [0.05, 0.08, 0.27], [0.05, 0.05, 0.05], O, G);
      for (let i = 0; i < 9; i++) b.e(i % 2 ? '#c98d5e' : '#8c5a3a', [0.05 + cos(i * 1.4) * 0.04, 0.055 + i * 0.008, 0.27 + sin(i * 1.4) * 0.04], [0.022, 0.012, 0.022], O, G, 0);
      for (const a of [2.3, 2.8]) b.cap('#4f8f6a', [-0.04, 0.07, 0.28], 0.008, 0.16, [0, a, 1.45], G);
    },
    shortcake(k, b) {
      // two layers of cake with cream and strawberries in between, and one proud strawberry on top
      plate(b, '#fff8ea', '#f08a9c', 0.38);
      const layer = (y) => {
        k.c('#f3cf8c', [0, y, 0], 0.235, 0.075, 1, O, G);
        k.t('#e0a65a', [0, y + 0.03, 0], 0.225, 0.07, TAU, FLAT, G);
      };
      layer(0.09);
      k.c('#fffaf0', [0, 0.145, 0], 0.235, 0.045, 1, O, G, 0);
      for (let i = 0; i < 9; i++) k.e('#f04a5f', [cos(i * 0.698) * 0.222, 0.147, sin(i * 0.698) * 0.222], [0.045, 0.034, 0.028], [0, -i * 0.698 + Math.PI / 2, 0], G, 0);
      layer(0.205);
      for (let i = 0; i < 8; i++) k.s('#fffaf0', [cos(i * 0.785) * 0.165, 0.26, sin(i * 0.785) * 0.165], [0.062, 0.05, 0.062], O, G, 0);
      k.s('#fffaf0', [0, 0.262, 0], [0.17, 0.05, 0.17], O, G, 0);
      for (const [x, z, r] of [[-0.09, 0.05, 0.06], [0.09, 0.06, 0.058], [0.02, -0.08, 0.06]]) berry(k, x, 0.33, z, r);
      berry(k, 0, 0.4, 0.02, 0.075);
      leaf(b, 0.24, 0.07, 0.17, 0.6, 1);
      berry(b, 0.21, 0.1, 0.2, 0.05);
    },
    cherrycakes(k, b) {
      // a stack of small pancakes, cherries and their juice
      plate(b, '#eaf4ec', '#d9607c', 0.4);
      for (let i = 0; i < 4; i++) {
        k.s(i % 2 ? '#f0b862' : '#e9a94e', [i % 2 ? 0.012 : -0.01, 0.085 + i * 0.055, 0], [0.25 - i * 0.008, 0.036, 0.25 - i * 0.008], O, G, 0.1);
        k.t('#fbe0a6', [i % 2 ? 0.012 : -0.01, 0.08 + i * 0.055, 0], 0.238 - i * 0.008, 0.05, TAU, FLAT, G);
      }
      k.s('#c9284a', [0, 0.283, 0.01], [0.17, 0.018, 0.16], O, G, 0);
      for (const [a, l] of [[0.5, 0.12], [1.5, 0.17], [2.5, 0.1]]) k.s('#c9284a', [cos(a) * 0.215, 0.27 - l / 2, sin(a) * 0.215], [0.028, l * 0.62, 0.026], O, G, 0);
      for (const [x, y, z] of [[-0.08, 0.325, 0.03], [0.07, 0.325, 0.06], [0.01, 0.325, -0.07], [0, 0.39, 0.02]]) cherry(k, x, y, z, 0.052);
      cream(k, -0.1, 0.285, -0.1, 0.5);
      cherry(b, 0.27, 0.1, 0.16, 0.045);
    },
    berryfizz(k, b) {
      // a tall glass, purple at the bottom and pale at the top, bubbles all the way
      b.lathe('#dff3f4', [[0, 0], [0.13, 0], [0.14, 0.02], [0.1, 0.03]], O, 1, G);
      const C = ['#5b3a9a', '#7d4fb4', '#a56cc8', '#cb92dc', '#eec2ee'];
      C.forEach((c, i) => k.c(c, [0, 0.075 + i * 0.09, 0], 0.13 + i * 0.012, 0.092, 1.08, O, G, 0));
      b.t('#ffffff', [0, 0.53, 0], 0.195, 0.05, TAU, FLAT, G);
      for (const a of [-0.7, 2.3]) b.cap('#ffffff', [cos(a) * 0.168, 0.28, sin(a) * 0.168], 0.008, 0.34, O, G);
      for (let i = 0; i < 14; i++) k.e('#fff6ff', [cos(i * 2.4) * 0.172, 0.1 + ((i * 7) % 14) * 0.028, sin(i * 2.4) * 0.172], [0.012, 0.012, 0.008], O, G, 0);
      for (const [x, z, r] of [[-0.07, 0.05, 0.075], [0.07, -0.01, 0.07], [0, 0.09, 0.06]]) k.x('#f4fbff', [x, 0.525, z], r * 1.3, r, r * 1.3, 0.015, [0.3, x * 9, 0.2], G, 0);
      for (const [x, y, z] of [[0.03, 0.58, 0.03], [-0.06, 0.57, -0.05], [0.1, 0.565, 0.06]]) bramble(k, x, y, z);
      leaf(k, -0.04, 0.6, 0.06, 2.2, 1.2);
      b.cap('#ff8fa8', [0.09, 0.56, -0.06], 0.017, 0.34, [0.12, 0, -0.32], G);
    },
    cobbler(k, b) {
      // warm peaches under golden lumps of dough, in a small pan
      b.lathe('#4a9aa8', [[0, 0], [0.26, 0], [0.31, 0.04], [0.33, 0.16], [0.345, 0.175], [0.31, 0.175], [0.28, 0.06], [0, 0.05]], O, 1, G);
      b.cap('#4a9aa8', [0.43, 0.14, 0], 0.032, 0.16, [0, 0, Math.PI / 2], G);
      b.t('#fff3dc', [0, 0.172, 0], 0.328, 0.035, TAU, FLAT, G);
      k.c('#ffab4e', [0, 0.14, 0], 0.305, 0.03, 1, O, G, 0);
      for (let i = 0; i < 8; i++) {
        const a = i * 0.785 + 0.3;
        k.push(cos(a) * 0.21, 0.165, sin(a) * 0.21, -a, 1, 0, 0.35);
        k.e('#ff9a5e', O, [0.085, 0.032, 0.045], O, G, 0);
        k.e('#ffd08a', [0, 0.012, 0], [0.066, 0.026, 0.03], O, G, 0);
        k.pop();
      }
      for (const [x, z, s] of [[0, 0, 0.11], [0.13, 0.1, 0.085], [-0.14, 0.08, 0.09], [0.02, -0.16, 0.09], [-0.03, 0.2, 0.075]]) {
        k.s('#eebb6a', [x, 0.185, z], [s, s * 0.55, s * 0.9], [0, x * 9, 0], G, 0.12);
        k.s('#fbdd9c', [x - 0.01, 0.185 + s * 0.4, z + 0.01], [s * 0.6, s * 0.2, s * 0.55], O, G, 0);
      }
      k.s('#fffaf0', [0.01, 0.285, 0.01], [0.09, 0.075, 0.088], O, G, 0.08);
      dab(k, -0.025, 0.335, 0.05, 0.022, 0.014);
      leaf(k, 0.07, 0.3, 0.03, 0.4, 0.9);
    },
    honeylatte(k, b) {
      // a wide cup, a bee drawn in the foam, honeycomb on the saucer
      plate(b, '#fff6df', '#f2b440', 0.36);
      b.lathe('#ffd36a', [[0, 0.05], [0.12, 0.05], [0.2, 0.12], [0.225, 0.27], [0.235, 0.285], [0.2, 0.285], [0.17, 0.13], [0, 0.09]], O, 1, G);
      b.t('#ffd36a', [0.26, 0.19, 0], 0.07, 0.24, TAU, O, G);
      for (const y of [0.15, 0.215]) b.t('#fff3dc', [0, y, 0], y > 0.2 ? 0.213 : 0.2, 0.05, TAU, FLAT, G);
      k.c('#c98a4a', [0, 0.262, 0], 0.2, 0.02, 1, O, G, 0);
      k.e('#fff6e2', [0, 0.272, 0], [0.165, 0.008, 0.15], O, G, 0);
      k.e('#f2ae30', [0, 0.281, 0.01], [0.085, 0.008, 0.06], O, G, 0);
      for (const x of [-0.035, 0.012, 0.055]) k.e('#6b4228', [x, 0.2855, 0.01], [0.011, 0.007, 0.055 - Math.abs(x) * 0.35], O, G, 0);
      for (const s of [-0.5, 0.35]) k.e('#ffffff', [s * 0.05, 0.283, -0.07], [0.034, 0.006, 0.052], [0, s, 0], G, 0);
      k.push(-0.06, 0.085, 0.27, 0.3, 1, -0.25);
      for (const [x, z] of [[0, 0], [0.062, 0.02], [0.03, -0.045], [-0.03, 0.045]]) {
        k.add(GEO.cyl(1, 6), '#f0a324', [x, 0, z], [0.037, 0.045, 0.037], O, G, 0);
        k.add(GEO.cyl(1, 6), '#ffd45e', [x, 0.02, z], [0.026, 0.012, 0.026], O, G, 0);
      }
      k.pop();
      k.s('#f7b52e', [-0.02, 0.06, 0.31], [0.07, 0.01, 0.035], O, G, 0);
    },
    catch(k, b) {
      // Two little fishcakes in a bed of leaves. The plate stays when eaten.
      plate(b, '#fff9eb', '#218d85', 0.375);
      b.t('#78d9b0', [0, 0.072, 0], 0.313, 0.021, TAU, FLAT, G);
      k.e('#78ae3b', [0, 0.081, -0.038], [0.239, 0.07, 0.197], O, G, 0);
      for (let j = 0; j < 10; j++) {
        const a = j * TAU / 10;
        leaf(k, cos(a) * 0.147, 0.073, sin(a) * 0.147, -a, 1.77, j % 2 ? '#69ad45' : '#a7cb4d');
      }
      const outline = [[-0.202, 0], [-0.184, 0.055], [-0.128, 0.097], [-0.04, 0.108],
        [0.047, 0.089], [0.13, 0.034], [0.193, 0.082], [0.224, 0.081], [0.201, 0], [0.224, -0.079],
        [0.191, -0.076], [0.128, -0.034], [0.047, -0.09], [-0.04, -0.111], [-0.126, -0.094], [-0.185, -0.052]];
      const cake = (x, y, z, yaw, tilt, wink) => {
        k.push(x, y, z, yaw, 1, tilt);
        k.shape('#bd6126', outline, 0.049, O, [-Math.PI / 2, 0, 0], G, 0.024);
        k.shape('#ed952f', outline, 0.012, [0, 0.032, 0], [-Math.PI / 2, 0, 0], G, 0.022);
        // A mark from the mould, a pea for the eye and a few toasted crumbs.
        for (let i = 0; i < 2; i++) {
          k.e('#e18528', [0.033 + i * 0.05, 0.059, -0.001], [0.011, 0.008, 0.069 - i * 0.013], [0, -0.34, 0], G, 0);
        }
        if (wink) {
          for (const s of [-1, 1]) k.e('#693b22', [-0.126 + s * 0.011, 0.062, -0.01], [0.019, 0.007, 0.007], [0, -s * 0.54, 0], G, 0);
        } else {
          k.e('#542f20', [-0.128, 0.061, -0.013], [0.021, 0.01, 0.024], O, G, 0);
          k.e('#fff3c6', [-0.133, 0.071, -0.02], 0.006, O, G, 0);
        }
        k.e('#e3563d', [-0.102, 0.061, 0.029], [0.023, 0.007, 0.014], O, G, 0);
        for (const [u, v, r] of [[-0.07,-0.073,0.014],[-0.033,-0.046,0.009],[-0.138,0.061,0.01],[0.16,-0.028,0.009],[-0.02,0.064,0.015]])
          k.e('#ffdb78', [u, 0.06, v], [r, 0.009, r * 0.78], O, G, 0);
        k.pop();
      };
      cake(0.067, 0.238, -0.11, -0.04, 0.87, true);
      cake(-0.001, 0.154, 0.119, -0.29, 0.60, false);
      // A lemon wheel tucked into the leaves.
      k.push(-0.227, 0.182, -0.08, -0.42, 0.97, 1.12);
      k.c('#ffb915', O, 0.12, 0.06, 1, O, G, 0);
      k.c('#fff8c4', [0, 0.031, 0], 0.108, 0.004, 1, O, G, 0);
      k.c('#ffe339', [0, 0.035, 0], 0.097, 0.004, 1, O, G, 0);
      for (let i=0; i<4; i++) k.x('#fff8da', [0,0.038,0],0.194,0.004,0.009,0.001,[0,i*Math.PI/4,0],G);
      k.pop();
    },
  });
  Object.assign(Cooking.HOW, {
    caramelpie: ['oven', ['#e8453c', '#f5d9a0', '#c9702a']],
    woodsoup: ['pot', ['#d5593f', '#fff3dc', '#8fbf5f'], '#ecd2a0'],
    pinenut: ['oven', ['#fff0c9', '#e9b566', '#c98d5e']],
    shortcake: ['oven', ['#f04a5f', '#f3cf8c', '#fffaf0']],
    cherrycakes: ['pan', ['#d9304f', '#f9d593', '#fff3dc']],
    berryfizz: ['blender', ['#5b3a9a', '#a56cc8', '#f4fbff']],
    cobbler: ['oven', ['#ff9a5e', '#ffd08a', '#eebb6a']],
    honeylatte: ['kettle', ['#f0a324', '#ffd45e', '#8a5638']],
    catch: ['fryer', ['#f3a443', '#ffe339', '#8fc050']],
  });

  /* ---------- made of shells ---------- */
  const PINK = ['#ffb3c0', '#ffe0d2', '#ffd08a', '#c9e6e4', '#f7c6e0'];
  // a scallop with its ribs, upright, its face to +z
  const fan = (k, x, y, z, s, a = 0, c = PINK[0]) => {
    k.push(x, y, z, 0, s, 0, a);
    for (let i = -3; i <= 3; i++) k.e(i % 2 ? c : mixc(c, '#ffffff', 0.45), [sin(i * 0.3) * 0.19, cos(i * 0.3) * 0.19 - 0.12, 0], [0.062, 0.2, 0.045], [0, 0, -i * 0.3], G, 0);
    k.e(mixc(c, '#c05a6a', 0.3), [0, -0.12, 0.01], [0.12, 0.05, 0.05], O, G, 0);
    k.pop();
  };
  const whorl = (k, x, y, z, s, a, c = '#ffe6c8') => {
    k.push(x, y, z, 0, s, 0, a);
    for (let i = 0; i < 5; i++) k.e(i % 2 ? c : '#f2b88c', [0, i * 0.052, 0], [0.075 - i * 0.014, 0.036, 0.06 - i * 0.011], O, G, 0);
    k.pop();
  };
  Object.assign(Decor.MAKE, {
    shellwreath(k) {
      k.t('#d9b98a', [0, 0, 0.06], 0.36, 0.13, TAU, O);
      for (let i = 0; i < 11; i++) {
        const a = (i / 11) * TAU;
        i % 3 === 2 ? whorl(k, cos(a) * 0.36, sin(a) * 0.36, 0.12, 1.25, a - 1) : fan(k, cos(a) * 0.36, sin(a) * 0.36, 0.12, 0.52 + (i % 2) * 0.1, a - Math.PI / 2, PINK[i % 5]);
      }
      k.e('#6fb9c4', [-0.09, -0.4, 0.17], [0.11, 0.06, 0.03], [0, 0, 0.4], G, 0);
      k.e('#6fb9c4', [0.09, -0.4, 0.17], [0.11, 0.06, 0.03], [0, 0, -0.4], G, 0);
      k.e('#4f9aa8', [0, -0.4, 0.19], [0.04, 0.04, 0.03], O, G, 0);
    },
    shellchime(k) {
      k.cap('#b98f69', [0, 0.34, 0.12], 0.035, 0.72, [0, 0, Math.PI / 2 + 0.05]);
      k.t('#d9b98a', [0, 0.42, 0.12], 0.09, 0.09, Math.PI, O);
      for (let i = 0; i < 5; i++) {
        const x = (i - 2) * 0.16,
          n = 2 + ((i * 2) % 3);
        k.cap('#efe2c4', [x, 0.32 - n * 0.105, 0.12], 0.006, n * 0.21, O);
        for (let j = 0; j < n; j++) j === n - 1 ? whorl(k, x, 0.2 - j * 0.21, 0.13, 1.1, Math.PI, PINK[(i + j) % 5]) : fan(k, x, 0.2 - j * 0.21, 0.13, 0.4, 0, PINK[(i + j) % 5]);
      }
    },
    shelllamp(k) {
      k.c('#e8cf9e', [0, 0.03, 0], 0.12, 0.06, 0.8, O, G);
      k.c('#b98f69', [0, 0.1, 0], 0.028, 0.1, 1, O, G);
      k.e('#fff0b8', [0, 0.24, 0], [0.09, 0.1, 0.07], O, 'lit', 0);
      fan(k, 0, 0.25, 0.06, 0.75, 0, '#ffc9a8');
      fan(k, 0, 0.25, -0.06, 0.75, 0, '#ffb3c0');
      for (const x of [-0.08, 0.08]) k.e('#fffaf0', [x, 0.07, 0.07], [0.022, 0.022, 0.022], O, G, 0);
    },
  });
}
