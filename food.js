// The dishes: plump, glossy miniatures, a little too big for their plates. About .6 wide, front towards +z.
// Each is drawn into two kits, the food and the dish it sits on, so that a guest can eat one and leave the other.
MAT.gloss = patch(new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 70, specular: '#8f8a7c' }), { rim: 0.4 });
const { FOOD3, food3, BITS } = (() => {
  const G = 'gloss',
    O = [0, 0, 0],
    FLAT = [Math.PI / 2, 0, 0];
  const plate = (b, c, rim, r = 0.36) => {
    b.lathe(c, [[0, 0], [r * 0.6, 0], [r * 0.7, 0.02], [r, 0.075], [r, 0.095], [r * 0.7, 0.045], [0, 0.035]], O, 1, G);
    b.t(rim, [0, 0.087, 0], r, 0.035, TAU, FLAT, G);
  };
  // a dab of white where the light catches
  const dab = (k, x, y, z, w = 0.03, h = 0.012, r = O) => k.e('#ffffff', [x, y, z], [w, h, h], r, G, 0);
  const leaf = (k, x, y, z, a, s = 1, c = '#5fb457') => {
    k.push(x, y, z, a, s, 0, 0.25);
    k.e(c, [0.05, 0, 0], [0.065, 0.014, 0.034], O, G, 0);
    k.e(mixc(c, '#ffffff', 0.3), [0.05, 0.011, 0], [0.05, 0.006, 0.006], O, G, 0);
    k.pop();
  };
  // a swirl of whipped cream
  const cream = (k, x, y, z, s = 1, c = '#fffaf0') => {
    k.push(x, y, z, 0, s);
    for (const [h, r] of [[0, 0.12], [0.055, 0.095], [0.105, 0.066], [0.15, 0.036]]) k.add(GEO.sph(12, 7), c, [h * 0.1, h + 0.02, 0], [r, 0.045, r], [0.16, 0, 0.1], G, 0.12);
    k.k(c, [0.02, 0.2, 0], 0.024, 0.06, [0, 0, -0.35], G);
    k.pop();
  };
  const berry = (k, x, y, z, r = 0.06) => {
    k.lathe('#ee3a50', [[0, -r], [r * 0.5, -r * 0.7], [r * 0.95, r * 0.25], [r * 0.8, r * 0.8], [0, r * 0.9]], [x, y, z], 1, G);
    for (let i = 0; i < 4; i++) k.e('#5fb457', [x + Math.cos(i * 1.6) * r * 0.5, y + r * 0.95, z + Math.sin(i * 1.6) * r * 0.5], [r * 0.5, r * 0.16, r * 0.3], [0, -i * 1.6, 0], G, 0);
    for (let i = 0; i < 5; i++) k.add(GEO.sph(4, 3), '#ffe08a', [x + Math.cos(i * 1.1 + 0.2) * r * 0.86, y + (i % 2 ? 0.25 : -0.1) * r, z + Math.sin(i * 1.1 + 0.2) * r * 0.86], r * 0.1, O, G, 0);
  };
  // a skin over nu by nv points: fn(u, v), each 0 to 1, gives [x, y, z, shade]; it always faces away from its own middle
  const skin = (nu, nv, fn) => {
    const P = [],
      C = [],
      I = [],
      mid = [0, 0, 0];
    for (let i = 0; i <= nu; i++)
      for (let j = 0; j <= nv; j++) {
        const [x, y, z, s = 1] = fn(i / nu, j / nv);
        P.push(x, y, z);
        C.push(s, s, s);
        (mid[0] += x), (mid[1] += y), (mid[2] += z);
        if (i && j) {
          const d = i * (nv + 1) + j,
            a = d - nv - 2;
          I.push(a, d - 1, a + 1, a + 1, d - 1, d);
        }
      }
    const g = new THREE.BufferGeometry(),
      n = P.length / 3;
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
    g.setIndex(I);
    g.computeVertexNormals();
    const N = g.attributes.normal.array;
    let out = 0;
    for (let i = 0; i < P.length; i++) out += N[i] * (P[i] - mid[i % 3] / n);
    if (out < 0) {
      for (let i = 0; i < N.length; i++) N[i] *= -1;
      for (let i = 0; i < I.length; i += 3) [I[i], I[i + 1]] = [I[i + 1], I[i]];
      g.setIndex(I);
    }
    return g;
  };
  // a closed eye
  const arcGeo3 = () => (arcGeo3.g ||= new THREE.TorusGeometry(1, 0.22, 5, 10, Math.PI).rotateZ(Math.PI));
  const FOOD3 = {
    /* Gran May's four */
    crumble(k, b) {
      // a little baking dish, apples bubbling up at the rim, ice cream on top
      b.lathe('#e9735f', [[0, 0], [0.27, 0], [0.33, 0.05], [0.37, 0.22], [0.385, 0.24], [0.345, 0.24], [0.3, 0.08], [0, 0.05]], O, 1, G);
      for (const s of [-1, 1]) b.x('#e9735f', [s * 0.4, 0.2, 0], 0.12, 0.045, 0.17, 0.02, O, G);
      b.t('#fff3e0', [0, 0.238, 0], 0.366, 0.035, TAU, FLAT, G);
      k.c('#f0b04a', [0, 0.215, 0], 0.342, 0.03, 1, O, G, 0);
      const r = rng(5);
      for (let i = 0; i < 9; i++) k.e('#ffd98a', [Math.cos(i * 0.7) * 0.29, 0.235, Math.sin(i * 0.7) * 0.29], [0.06, 0.022, 0.035], [0, -i * 0.7 + 1, 0], G, 0);
      for (let i = 0; i < 34; i++) {
        const a = i * 2.4,
          q = 0.045 * Math.sqrt(i);
        k.x(['#d99a52', '#c9823c', '#ecb970'][i % 3], [Math.cos(a) * q, 0.262 + 0.05 * (1 - q * 3) + r() * 0.012, Math.sin(a) * q], 0.075, 0.06, 0.07, 0.022, [r() * 3, r() * 3, r() * 3], 'lit');
      }
      k.s('#fffaf0', [0.02, 0.4, 0], [0.135, 0.12, 0.135], O, G);
      for (let i = 0; i < 6; i++) k.e('#fffaf0', [0.02 + Math.cos(i) * 0.12, 0.335, Math.sin(i) * 0.12], [0.045, 0.035, 0.045], O, G);
      dab(k, -0.03, 0.48, 0.08, 0.034, 0.014);
      leaf(k, 0.05, 0.51, 0, 0.5, 0.95);
      k.cap('#a0623a', [-0.1, 0.45, 0.02], 0.022, 0.24, [0.2, 0, 0.6]);
    },
    buns(k, b) {
      // three swirls under icing
      plate(b, '#d9ecf5', '#6f9fc8', 0.4);
      const bun = (x, y, z, s, a) => {
        k.push(x, y, z, a, s);
        k.c('#d98f45', [0, 0.06, 0], 0.17, 0.13, 1.06);
        k.t('#f0b868', [0, 0.115, 0], 0.125, 0.085, TAU, FLAT, G);
        k.s('#fffdf6', [0, 0.125, 0], [0.165, 0.05, 0.165], O, G); // icing, and the swirl shows through
        const S = [];
        for (let i = 0; i < 15; i++) S.push([Math.cos(i * 0.72) * (0.012 + i * 0.0085), 0.176 - (i / 14) ** 2 * 0.026, Math.sin(i * 0.72) * (0.012 + i * 0.0085)]);
        k.tube('#b0622f', S, 0.0125);
        for (let i = 0; i < 5; i++) {
          const q = i * 1.26 + a;
          k.e('#fffdf6', [Math.cos(q) * 0.163, 0.085, Math.sin(q) * 0.163], [0.034, 0.05 + (i % 2) * 0.018, 0.034], O, G, 0); // it runs down the side
        }
        k.pop();
      };
      bun(-0.15, 0.07, 0.08, 0.98, 0.3);
      bun(0.17, 0.07, 0.05, 0.98, 1.2);
      bun(0.01, 0.22, -0.05, 1, 2.2);
      berry(k, 0.0, 0.13, 0.25, 0.055);
      leaf(k, 0.05, 0.1, 0.27, 0.6, 0.85);
    },
    trifle(k, b) {
      // a glass bowl of whatever landed: sponge, custard, berries, a great deal of cream
      b.lathe('#e3f3f6', [[0, 0], [0.17, 0], [0.17, 0.03], [0.06, 0.055], [0.06, 0.1], [0.2, 0.13]], O, 1, G);
      k.lathe('#f2c879', [[0, 0.12], [0.2, 0.13], [0.265, 0.2], [0, 0.2]], O, 1, G);
      k.lathe('#ee4a5f', [[0, 0.2], [0.265, 0.2], [0.295, 0.27], [0, 0.27]], O, 1, G);
      k.lathe('#ffdf7e', [[0, 0.27], [0.295, 0.27], [0.315, 0.35], [0, 0.35]], O, 1, G);
      for (let i = 0; i < 7; i++) k.e('#f6a0ac', [Math.cos(i * 0.9) * 0.275, 0.235, Math.sin(i * 0.9) * 0.275], [0.035, 0.03, 0.02], [0, -i * 0.9 + 1.57, 0], G, 0);
      for (let i = 0; i < 9; i++) k.add(GEO.sph(10, 7), '#fffaf0', [Math.cos(i * 0.7) * 0.235, 0.375, Math.sin(i * 0.7) * 0.235], [0.09, 0.075, 0.09], O, G, 0.1);
      cream(k, 0, 0.38, 0, 1.35);
      berry(k, 0.14, 0.46, 0.12, 0.075);
      berry(k, -0.16, 0.45, 0.08, 0.065);
      k.push(-0.06, 0.52, -0.13, 0.4, 1, -0.2, 0.35); // a corner of the cake, upside down
      k.x('#e8b566', O, 0.17, 0.12, 0.12, 0.03);
      k.x('#ff9fb8', [0, -0.07, 0], 0.175, 0.04, 0.125, 0.015, O, G);
      k.pop();
      for (const [x, z, c] of [[0.05, 0.2, '#6fb6c9'], [-0.1, 0.2, '#ffcf4a'], [0.2, -0.04, '#8fd08a'], [-0.22, -0.05, '#ff8fa3']]) k.cap(c, [x, 0.455, z], 0.012, 0.04, [1.4, x * 9, 0], G);
    },
    float(k, b) {
      // a sea of blue lemonade, and in it a sleeping island of ice cream
      b.lathe('#d3eef5', [[0, 0], [0.15, 0], [0.16, 0.03], [0.07, 0.06], [0.07, 0.1], [0.17, 0.14]], O, 1, G);
      k.lathe('#3fa9c9', [[0, 0.13], [0.17, 0.14], [0.235, 0.26], [0, 0.26]], O, 1, G);
      k.lathe('#7fd3df', [[0, 0.26], [0.235, 0.26], [0.27, 0.41], [0, 0.41]], O, 1, G);
      k.t('#ffffff', [0, 0.412, 0], 0.24, 0.13, TAU, FLAT, G);
      for (let i = 0; i < 10; i++) k.s('#ffffff', [Math.cos(i * 0.63) * 0.225, 0.425, Math.sin(i * 0.63) * 0.225], 0.035 + (i % 3) * 0.008, O, G);
      k.s('#9fd6a0', [0, 0.46, 0], [0.19, 0.15, 0.175], O, G); // the island
      for (const s of [-1, 1]) k.add(arcGeo3(), '#3f6a54', [s * 0.065, 0.485, 0.162], [0.034, 0.034, 0.034], [-0.25, s * 0.35, 0], 'lit', 0);
      k.e('#ff9fb0', [-0.115, 0.44, 0.135], [0.028, 0.017, 0.01], [0, -0.6, 0], G, 0);
      k.e('#ff9fb0', [0.115, 0.44, 0.135], [0.028, 0.017, 0.01], [0, 0.6, 0], G, 0);
      k.c('#8a5a3a', [0, 0.64, 0], 0.014, 0.1, 1); // its one tree
      for (const [x, y, z] of [[0, 0.71, 0], [0.05, 0.69, 0.02], [-0.05, 0.69, 0.01]]) k.s('#ff9fc0', [x, y, z], 0.05, O, G);
      k.cap('#fff3b0', [0.2, 0.56, -0.08], 0.018, 0.42, [-0.15, 0, -0.35], G);
      k.c('#ffe27a', [-0.215, 0.5, 0.02], 0.085, 0.022, 1, [1.35, 0.5, 0.3], G, 0); // lemon on the rim
    },
    tea(k, b) {
      plate(b, '#fff8ea', '#3fa3a8', 0.37);
      b.lathe('#fffdf6', [[0, 0], [0.12, 0], [0.15, 0.04], [0.235, 0.12], [0.265, 0.27], [0.27, 0.29], [0.245, 0.29], [0.21, 0.14], [0, 0.06]], [0, 0.04, 0], 1, G);
      b.lathe('#ef7564', [[0.247, 0.145], [0.265, 0.2], [0.27, 0.235], [0.262, 0.235]], [0, 0.04, 0], 1, G);
      b.t('#fffdf6', [0.3, 0.2, 0.02], 0.085, 0.24, TAU, O, G);
      k.c('#c8692a', [0, 0.285, 0], 0.243, 0.02, 1, O, G, 0);
      k.t('#e79a4a', [0, 0.294, 0], 0.222, 0.05, TAU, FLAT, G);
      k.c('#ffe27a', [-0.06, 0.302, 0.03], 0.115, 0.022, 1, O, G, 0); // a slice of lemon
      k.c('#fff6c4', [-0.06, 0.308, 0.03], 0.094, 0.02, 1, O, G, 0);
      for (let i = 0; i < 6; i++) k.e('#ffd84a', [-0.06 + Math.cos(i * 1.05) * 0.055, 0.319, 0.03 + Math.sin(i * 1.05) * 0.055], [0.034, 0.005, 0.019], [0, -i * 1.05, 0], G, 0);
      dab(k, 0.12, 0.3, 0.09, 0.035, 0.007);
      k.add(GEO.sph(10, 6), '#e7a44c', [-0.25, 0.115, 0.2], [0.09, 0.04, 0.085], [0.3, 0.4, 0.1], 'lit'); // biscuit
      for (const [x, z] of [[-0.28, 0.2], [-0.23, 0.17], [-0.23, 0.235]]) k.e('#7a4630', [x, 0.153, z], 0.015, O, G, 0);
    },
    shell(k, b) {
      plate(b, '#bfe3e6', '#3f8fb0', 0.38);
      // baked in a shell: eight ribs that run together at the foot, browner towards the rim
      const ribs = skin(40, 7, (u, v) => {
        const a = (u - 0.5) * 2.1,
          rib = 0.5 - 0.5 * Math.cos(u * 16 * Math.PI),
          r = (0.03 + 0.97 * v) * (0.27 + 0.016 * rib) * (1 - 0.1 * (2 * u - 1) ** 2),
          h = Math.sqrt(Math.max(0, 1 - (2 * u - 1) ** 6)) * Math.sin(Math.PI * Math.min(1, 0.2 + 0.8 * v) ** 1.5) ** 0.6;
        return [Math.sin(a) * r, 0.03 + (0.085 + 0.024 * rib * v) * h, 0.12 - Math.cos(a) * r, (0.68 + 0.32 * rib) * (v > 0.95 ? 0.66 : v > 0.8 ? 0.84 : 1)];
      });
      const one = (x, y, z, ry, rx, s) => {
        k.push(x, y, z, ry, s, rx);
        k.add(GEO.sph(14, 8), '#c9782f', [0, 0.015, -0.03], [0.2, 0.04, 0.15], O, 'lit');
        k.add(ribs, '#ffd07a', O, 1, O, G, 0.05);
        k.add(GEO.sph(10, 7), '#f0ad50', [0, 0.045, 0.11], [0.065, 0.045, 0.05], O, G);
        k.pop();
      };
      one(0.0, 0.25, -0.1, 0.0, 0.85, 1.05);
      one(-0.145, 0.13, 0.08, 0.3, 0.5, 1.05);
      one(0.145, 0.13, 0.1, -0.3, 0.5, 1.05);
      berry(k, 0.0, 0.13, 0.27, 0.055);
      leaf(k, 0.05, 0.1, 0.28, 0.6, 0.85);
    },
    pie(k, b) {
      plate(b, '#dcebcf', '#7fae72', 0.38);
      k.push(-0.02, 0, 0.03, -0.62);
      k.shape('#e9b56a', [[-0.27, 0], [0.19, 0.21], [0.19, -0.21]], 0.035, [0, 0.07, 0], FLAT, 'lit');
      k.shape('#ee7f2c', [[-0.25, 0], [0.19, 0.195], [0.19, -0.195]], 0.1, [0, 0.165, 0], FLAT, G, 0.02);
      k.shape('#ff9c45', [[-0.21, 0], [0.17, 0.165], [0.17, -0.165]], 0.012, [0, 0.236, 0], FLAT, G, 0.008);
      // the crust: a wall, and a rim pinched with finger and thumb
      k.x('#dc9c50', [0.215, 0.135, 0], 0.06, 0.17, 0.43, 0.025);
      k.add(skin(72, 9, (u, v) => {
        const w = 0.5 - 0.5 * Math.cos(u * 18 * Math.PI),
          r = (0.042 + 0.01 * w) * Math.min(1, 9 * Math.min(u, 1 - u) + 0.02) ** 0.5,
          a = v * TAU + 2;
        return [0.215 + Math.cos(a) * r * 1.25 + (w - 0.5) * 0.022, 0.235 + Math.sin(a) * r, (u - 0.5) * 0.5, 0.84 + 0.16 * w];
      }), '#f0b868', O, 1, O, G, 0.1);
      dab(k, -0.05, 0.252, -0.03, 0.05, 0.007, [0, 0.4, 0]);
      k.pop();
      cream(k, 0.02, 0.265, 0.0, 1);
      k.push(-0.03, 0.262, 0.17, 0.45, 1, 0, 0.12); // a leaf of pastry
      k.e('#e2a04e', [0, 0.004, 0], [0.075, 0.014, 0.04], O, G);
      k.e('#b87030', [0, 0.017, 0], [0.06, 0.004, 0.005], O, G, 0);
      for (const s of [-1, 1]) for (const x of [-0.02, 0.02]) k.e('#b87030', [x, 0.015, s * 0.015], [0.018, 0.004, 0.004], [0, -s * 0.7, 0], G, 0);
      k.pop();
    },
    toast(k, b) {
      // two slices of a round-topped loaf, one leaning on the other; on it a ribbon of seaweed and a fried egg
      plate(b, '#fff8ea', '#4f7fb0', 0.4);
      const loaf = (w, h) => Array.from({ length: 21 }, (_, i) => {
        const a = (i / 20) * Math.PI, // the crown bulges over the sides
          c = Math.cos(a);
        return [Math.sign(c) * Math.abs(c) ** 0.6 * w * 1.08, h * 0.35 + Math.sin(a) ** 0.6 * h * 0.62];
      }).concat([[-w * 0.94, h * 0.12], [-w * 0.94, -h], [w * 0.94, -h], [w * 0.94, h * 0.12]]);
      const slice = (y, z, ry, rx) => {
        k.push(0, y, z, ry, 1, rx);
        k.shape('#c27a36', loaf(0.25, 0.24), 0.05, O, O, 'lit', 0.022);
        k.shape('#ffe2a4', loaf(0.215, 0.205), 0.02, [0, 0, 0.042], O, 'lit', 0.01);
      };
      slice(0.135, -0.06, -0.2, -1.4);
      k.pop();
      slice(0.27, 0.0, 0.1, -1.02);
      for (const x of [-0.1, 0.115]) k.x('#2c6048', [x, -0.03, 0.016], 0.12, 0.515, 0.1, 0.012, [0, 0, x * 0.5], G);
      const w = [[0, 0.02, 0.155, 0.135], [0.12, -0.03, 0.085, 0.08], [-0.13, 0.05, 0.08, 0.075], [-0.07, -0.08, 0.09, 0.07], [0.08, 0.1, 0.09, 0.07]];
      for (const [x, y, p, q] of w) k.add(GEO.sph(14, 7), '#fffef8', [x, y, 0.075], [p, q, 0.027], O, G, 0.05);
      k.add(GEO.sph(16, 10), '#ffa91a', [0.0, 0.02, 0.095], [0.085, 0.085, 0.06], O, G, 0.15);
      dab(k, -0.03, 0.055, 0.147, 0.02, 0.012, [0, 0, 0.5]);
      for (let i = 0; i < 7; i++) k.x('#58a548', [Math.cos(i * 0.9 + 0.3) * 0.125, 0.02 + Math.sin(i * 0.9 + 0.3) * 0.11, 0.1], 0.032, 0.013, 0.012, 0.004, [0, 0, i * 2], G);
      k.pop();
    },
    cocoa(k, b) {
      b.lathe('#d9475c', [[0, 0], [0.2, 0], [0.235, 0.04], [0.245, 0.2], [0.24, 0.4], [0.215, 0.4], [0.2, 0.1], [0, 0.08]], O, 1, G);
      b.t('#d9475c', [0.285, 0.21, 0.03], 0.11, 0.26, TAU, O, G);
      for (let i = 0; i < 9; i++) b.e('#fff3e0', [Math.sin(i * 0.7 - 0.3) * 0.243, 0.12 + (i % 2) * 0.14, Math.cos(i * 0.7 - 0.3) * 0.243], [0.028, 0.028, 0.01], [0, i * 0.7 - 0.3, 0], G, 0);
      k.c('#6a3a28', [0, 0.38, 0], 0.216, 0.03, 1, O, G, 0);
      k.t('#a9714d', [0, 0.395, 0], 0.2, 0.09, TAU, FLAT, G);
      const m = (x, y, z, s, r, c) => {
        k.push(x, y, z, r, s, 0.25, 0.2);
        k.x('#fffaf2', O, 0.16, 0.12, 0.16, 0.045, O, 'lit', 0.12);
        k.x(c, [0, 0.045, 0], 0.13, 0.045, 0.13, 0.03, O, G, 0); // toasted top
        k.pop();
      };
      m(-0.075, 0.44, 0.06, 0.95, 0.3, '#e9b578');
      m(0.085, 0.435, 0.02, 0.9, 1, '#d99a58');
      m(-0.01, 0.5, -0.06, 0.85, 0.7, '#f1c890');
      k.cap('#a0623a', [0.13, 0.5, -0.1], 0.026, 0.34, [0.3, 0, -0.5]);
    },
    chowder(k, b) {
      b.lathe('#4f86c2', [[0, 0], [0.17, 0], [0.18, 0.03], [0.32, 0.12], [0.375, 0.25], [0.375, 0.27], [0.345, 0.27], [0.28, 0.14], [0, 0.08]], O, 1, G);
      b.t('#fff3da', [0, 0.268, 0], 0.36, 0.05, TAU, FLAT, G);
      k.c('#ffd766', [0, 0.235, 0], 0.342, 0.02, 1, O, G, 0);
      k.t('#ffe9a4', [0.02, 0.244, 0.01], 0.16, 0.1, 4.4, FLAT, G);
      const r = rng(11);
      for (let i = 0; i < 13; i++) {
        const a = i * 2.4,
          q = 0.09 + 0.19 * r();
        k.add(GEO.sph(6, 5), i % 3 ? '#ffb21f' : '#ffcf4a', [Math.cos(a) * q, 0.252, Math.sin(a) * q], [0.034, 0.03, 0.028], [0, a, 0], G, 0.1);
      }
      // a pink prawn curls in the middle
      for (let i = 0; i < 7; i++) {
        const a = 0.4 + i * 0.52,
          s = 0.066 - i * 0.0055;
        k.add(GEO.sph(8, 6), i % 2 ? '#ff8f6e' : '#ffb79c', [Math.cos(a) * 0.1 - 0.02, 0.285, Math.sin(a) * 0.1], [s, s, s], O, G);
      }
      k.k('#f0664a', [0.085, 0.3, -0.115], 0.05, 0.1, [-1.2, 0, -0.5], G);
      for (let i = 0; i < 3; i++) leaf(k, 0.15 - i * 0.03, 0.27, 0.13 + i * 0.03, i * 1.5, 0.75);
      k.x('#d9994f', [-0.25, 0.32, -0.12], 0.2, 0.09, 0.17, 0.04, [0.1, 0.6, 0.55]); // a corner of bread
      k.x('#fbe3b4', [-0.235, 0.345, -0.108], 0.165, 0.07, 0.14, 0.03, [0.1, 0.6, 0.55]);
    },
    pancake(k, b) {
      plate(b, '#ffe3df', '#ee8a86', 0.4);
      for (let i = 0; i < 4; i++) {
        const x = [0.012, -0.018, 0.02, 0][i],
          y = 0.1 + i * 0.076;
        k.add(GEO.sph(20, 7), '#f9d593', [x, y, 0], [0.272, 0.05, 0.272]);
        k.add(GEO.sph(20, 7), '#cf8234', [x, y + 0.018, 0], [0.262, 0.044, 0.262], O, G);
      }
      k.c('#f6a51e', [0, 0.392, 0], 0.185, 0.012, 1, O, G, 0);
      for (const [a, q, l] of [[0.5, 0.262, 0.24], [1.25, 0.268, 0.14], [2.1, 0.265, 0.2], [3.4, 0.262, 0.16], [5.6, 0.262, 0.18]]) {
        const x = Math.cos(a),
          z = Math.sin(a);
        k.add(GEO.sph(8, 5), '#f6a51e', [x * 0.2, 0.388, z * 0.2], [0.075, 0.012, 0.05], [0, -a, 0], G, 0);
        k.cap('#f6a51e', [x * (q + 0.004), 0.375 - l / 2, z * (q + 0.004)], 0.026, l, O, G);
        k.s('#f6a51e', [x * (q + 0.008), 0.375 - l, z * (q + 0.008)], 0.035, O, G, 0);
      }
      k.x('#fff0a0', [-0.01, 0.43, 0.01], 0.13, 0.065, 0.13, 0.025, [0.05, 0.5, 0.06], G);
      dab(k, 0.12, 0.401, 0.06, 0.045, 0.006, [0, -0.6, 0]);
      for (const [x, z] of [[0.29, 0.18], [0.21, 0.27]]) k.s('#4a5fb4', [x, 0.125, z], 0.045, O, G);
      berry(k, -0.27, 0.13, 0.2, 0.062);
    },
    blossom(k, b) {
      b.c('#d6f0f2', [0, 0.012, 0], 0.17, 0.024, 1, O, G);
      // the soda itself is the glass: rose at the foot, nearly clear at the top
      ['#f0668f', '#f884a6', '#fda5be', '#ffc8d6'].forEach((c, i) => k.c(c, [0, 0.085 + i * 0.105, 0], 0.13 + i * 0.013, 0.107, 1.09, O, G, 0));
      b.lathe('#eefafa', [[0.182, 0.44], [0.195, 0.52], [0.185, 0.52], [0.172, 0.44]], O, 1, G);
      for (let i = 0; i < 9; i++) k.add(GEO.sph(6, 4), '#fff2f6', [Math.sin(i * 1.3 - 1.2) * (0.135 + (i % 4) * 0.012), 0.1 + (i % 4) * 0.095, Math.abs(Math.cos(i * 1.3 - 1.2)) * (0.14 + (i % 4) * 0.012)], 0.016, O, G, 0);
      k.s('#fff6ea', [-0.035, 0.515, 0], [0.13, 0.115, 0.13], O, G, 0.1); // a scoop floats
      dab(b, -0.095, 0.27, 0.135, 0.011, 0.012);
      k.add(GEO.cap(0.012, 0.2), '#ffffff', [-0.1, 0.25, 0.115], 1, [0.06, 0, 0.08], G, 0);
      for (let i = 0; i < 5; i++) b.c(i % 2 ? '#ffffff' : '#3fa3a8', [0.095 + i * 0.021, 0.5 + i * 0.062, -0.03], 0.022, 0.066, 1, [0, 0, -0.33], G, 0);
      for (let i = 0; i < 5; i++) k.add(GEO.sph(8, 5), '#ffb2cb', [0.045 + Math.cos(i * 1.257) * 0.056, 0.6 + Math.sin(i * 1.257) * 0.03, 0.085 + Math.sin(i * 1.257) * 0.045], [0.046, 0.016, 0.034], [0.7, -i * 1.257, 0], G, 0);
      k.s('#ffd24d', [0.045, 0.615, 0.095], 0.022, O, G, 0);
    },
    peach(k, b) {
      b.lathe('#5fb3d4', [[0, 0], [0.17, 0], [0.18, 0.02], [0.06, 0.05], [0.06, 0.09], [0.24, 0.16], [0.3, 0.26], [0.275, 0.26], [0.2, 0.18], [0, 0.15]], O, 1, G);
      k.s('#f6fdff', [0, 0.31, 0], [0.255, 0.2, 0.255], O, 'lit', 0.12);
      k.add(new THREE.SphereGeometry(1, 20, 9, 0, TAU, 0, 1.05), '#ff8f62', [0, 0.32, 0], [0.24, 0.205, 0.24], O, G, 0);
      for (let i = 0; i < 6; i++) k.add(GEO.sph(8, 5), '#ff8f62', [Math.cos(i * 1.05 + 0.3) * 0.2, 0.4 - (i % 2) * 0.03, Math.sin(i * 1.05 + 0.3) * 0.2], [0.05, 0.075, 0.05], O, G, 0); // syrup runs down
      const r = rng(5);
      for (let i = 0; i < 16; i++) k.add(GEO.sph(5, 4), '#ffffff', [Math.cos(i * 2.4) * (0.22 + r() * 0.03), 0.24 + r() * 0.12, Math.sin(i * 2.4) * (0.22 + r() * 0.03)], 0.026, O, G, 0);
      for (let i = 0; i < 3; i++) {
        k.push(-0.09 + i * 0.09, 0.5 - Math.abs(i - 1) * 0.025, 0.09, 0, 1, -0.5, (1 - i) * 0.4);
        k.add(GEO.sph(10, 7), '#ffbe72', O, [0.045, 0.1, 0.055], O, G);
        k.add(GEO.sph(8, 5), '#f2665c', [0, 0.012, -0.022], [0.043, 0.1, 0.045], O, G);
        k.pop();
      }
      leaf(k, 0.04, 0.57, 0.0, -0.4, 1.1);
      leaf(k, 0.02, 0.57, 0.0, 2.4, 0.9);
    },
    parfait(k, b) {
      b.lathe('#dff1f6', [[0, 0], [0.16, 0], [0.16, 0.025], [0.05, 0.05], [0.05, 0.09], [0.12, 0.12]], O, 1, G);
      ['#ee4a5f', '#fff8ee', '#ee4a5f', '#fff8ee'].forEach((c, i) => k.c(c, [0, 0.165 + i * 0.093, 0], 0.13 + i * 0.018, 0.095, 1.13, O, G, 0));
      k.add(GEO.cap(0.012, 0.22), '#ffffff', [-0.115, 0.32, 0.11], 1, [0.08, 0, 0.17], G, 0);
      k.t('#fff8ee', [0, 0.52, 0], 0.175, 0.2, TAU, FLAT, G);
      cream(k, 0, 0.56, 0, 1.15);
      // the lamp of the lighthouse, and its wafer
      k.s('#ffcf3e', [0.02, 0.775, 0], [0.056, 0.06, 0.056], O, 'glow', 0.2);
      k.k('#ee4a5f', [0.02, 0.845, 0], 0.06, 0.06, O, G);
      k.push(0.12, 0.68, -0.05, 0.1, 1, 0, -0.4);
      k.x('#e2a45c', O, 0.075, 0.3, 0.035, 0.012);
      for (let i = 0; i < 4; i++) k.x('#b87436', [0, -0.1 + i * 0.07, 0.017], 0.07, 0.012, 0.008, 0.003);
      k.pop();
      berry(k, -0.13, 0.59, 0.09, 0.07);
    },
    fishchips(k, b) {
      // battered fish on a heap of fat chips, in a blue basket lined with paper
      b.lathe('#5b9cc9', [[0, 0], [0.24, 0], [0.27, 0.03], [0.35, 0.15], [0.36, 0.17], [0.325, 0.17], [0.24, 0.05], [0, 0.04]], O, 1, G);
      b.t('#fff3da', [0, 0.168, 0], 0.342, 0.036, TAU, FLAT, G);
      for (let i = 0; i < 9; i++) b.x(i % 2 ? '#fffaf0' : '#f4ead8', [Math.cos(i * 0.7) * 0.27, 0.18, Math.sin(i * 0.7) * 0.27], 0.19, 0.09, 0.02, 0.008, [0.35, Math.PI / 2 - i * 0.7, 0], 'lit');
      const r = rng(4);
      for (let i = 0; i < 20; i++) {
        const a = i * 2.4,
          q = 0.05 + 0.042 * Math.sqrt(i);
        k.x(['#ffd35c', '#f9bf45', '#ffe08a'][i % 3], [Math.cos(a) * q, 0.17 + r() * 0.07, Math.sin(a) * q], 0.05, 0.05, 0.22, 0.012, [r() * 0.5 - 0.5, r() * 6, 0], G);
      }
      k.push(-0.04, 0.33, -0.03, 0.42, 1, 0.1, 0);
      k.s('#e9a03c', O, [0.27, 0.085, 0.115], O, G, 0.12);
      k.add(GEO.cone(4), '#d98c30', [0.3, 0.0, 0], [0.12, 0.17, 0.035], [0, 0, Math.PI / 2], G, 0);
      for (let i = 0; i < 16; i++) k.e(i % 2 ? '#f6bb5a' : '#d98c30', [-0.2 + (i % 6) * 0.075, 0.062 - Math.abs((i % 6) - 2) * 0.006, ((i * 7) % 5) * 0.036 - 0.07], [0.034, 0.02, 0.028], O, G, 0);
      k.pop();
      // a slice of lemon and a pot of green peas
      k.push(-0.16, 0.36, 0.17, 0.3, 1, -0.7, 0);
      k.c('#ffd23e', O, 0.09, 0.028, 1, O, G);
      k.c('#fff3b0', [0, 0.004, 0], 0.074, 0.028, 1, O, G, 0);
      for (let i = 0; i < 3; i++) k.x('#ffd95e', [0, 0.019, 0], 0.14, 0.004, 0.009, 0.002, [0, i * 1.047, 0], G);
      k.pop();
      k.c('#fffaf0', [0.18, 0.27, 0.15], 0.08, 0.1, 1.15, O, G);
      for (let i = 0; i < 9; i++) k.e(i % 2 ? '#7cc25c' : '#5fae48', [0.18 + Math.cos(i * 2.4) * 0.018 * Math.sqrt(i) * 1.1, 0.325, 0.15 + Math.sin(i * 2.4) * 0.018 * Math.sqrt(i) * 1.1], 0.027, O, G, 0);
    },
    crab(k, b) {
      // a soft roll, split and full to the brim, and a small crab who seems pleased about it
      plate(b, '#fff6e6', '#ef7d5c', 0.4);
      k.push(0, 0, 0.02, 0.12);
      for (const s of [-1, 1]) {
        k.s('#dd9a4c', [0, 0.14, s * 0.095], [0.31, 0.095, 0.085], [s * 0.25, 0, 0], G, 0.12);
        k.s('#fbe6bd', [0, 0.165, s * 0.06], [0.285, 0.075, 0.05], O, 'lit', 0);
      }
      for (let i = 0; i < 6; i++) k.e('#9ccf6a', [-0.24 + i * 0.096, 0.215, (i % 2 ? 1 : -1) * 0.065], [0.07, 0.016, 0.055], [0, i, i % 2 ? 0.4 : -0.3], G, 0);
      for (let i = 0; i < 15; i++) k.s(['#fff4ea', '#ff9a7c', '#ffd9c8'][i % 3], [-0.23 + (i % 8) * 0.066, 0.225 + (i % 2) * 0.02, (((i * 5) % 7) - 3) * 0.014], [0.05, 0.034, 0.036], [0, i, 0.2], G, 0);
      k.pop();
      k.push(0.0, 0.29, 0.0, 0.1);
      k.s('#f2684c', [0, 0.05, 0], [0.12, 0.07, 0.085], O, G, 0.1);
      for (const s of [-1, 1]) {
        k.s('#5a4048', [s * 0.04, 0.125, 0.045], 0.02, O, G, 0);
        k.cap('#f2684c', [s * 0.04, 0.1, 0.04], 0.012, 0.03, O, G);
        k.cap('#f2684c', [s * 0.135, 0.075, 0.03], 0.02, 0.07, [0, 0, -s * 0.9], G);
        k.s('#ff8464', [s * 0.18, 0.125, 0.04], [0.046, 0.055, 0.035], [0, 0, -s * 0.3], G);
        k.k('#ff8464', [s * 0.165, 0.18, 0.04], 0.018, 0.05, [0, 0, s * 0.35], G);
        k.k('#ff8464', [s * 0.203, 0.175, 0.04], 0.018, 0.05, [0, 0, -s * 0.35], G);
        for (let i = 0; i < 2; i++) k.cap('#d9543c', [s * 0.12, 0.012, -0.02 - i * 0.04], 0.013, 0.06, [0, 0, s * 1.0], G);
        k.e('#ffa9a0', [s * 0.07, 0.055, 0.074], [0.018, 0.011, 0.008], O, 'lit', 0);
      }
      k.t('#5a4048', [0, 0.06, 0.082], 0.018, 0.24, Math.PI, [0, 0, Math.PI]);
      k.pop();
    },
    lobster(k, b) {
      // the grandest plate in town: a whole lobster, claws up, on a heap of salad
      plate(b, '#fff6e6', '#4f86c2', 0.43);
      k.e('#5fae48', [0, 0.14, -0.11], [0.27, 0.12, 0.19], O, G);
      for (let i = 0; i < 13; i++) leaf(k, Math.cos(i * 0.483) * 0.2, 0.09, Math.sin(i * 0.483) * 0.16 - 0.04, -i * 0.483, 1.6, i % 2 ? '#8fd068' : '#6fbf56');
      const R = '#e2473a',
        L = '#f8765e';
      k.push(0, 0.29, -0.04, 0.1, 1, -1.13); // from here on y runs up along its back and z away from it
      k.s(R, [0, 0.05, 0], [0.1, 0.145, 0.085], O, G, 0.1);
      for (let i = 0; i < 4; i++) k.add(GEO.sph(14, 8), i % 2 ? R : L, [0, -0.085 - i * 0.062, 0.004 + i * 0.002], [0.092 - i * 0.009, 0.05, 0.07 - i * 0.006], O, G, 0.1);
      for (let i = -2; i < 3; i++) k.e(i % 2 ? R : L, [i * 0.05, -0.35 + Math.abs(i) * 0.022, 0.012], [0.032, 0.066, 0.016], [0, 0, i * 0.42], G);
      for (const s of [-1, 1]) {
        k.tube(R, [[s * 0.07, 0.1, 0], [s * 0.17, 0.09, 0], [s * 0.225, 0.17, 0.01]], 0.024, G);
        k.add(GEO.sph(14, 9), L, [s * 0.235, 0.245, 0.015], [0.078, 0.095, 0.052], [0, 0, s * -0.1], G, 0.1);
        k.add(GEO.sph(10, 8), L, [s * 0.262, 0.345, 0.015], [0.042, 0.085, 0.036], [0, 0, s * 0.2], G, 0);
        k.add(GEO.sph(10, 8), R, [s * 0.185, 0.325, 0.015], [0.026, 0.066, 0.028], [0, 0, s * -0.28], G, 0);
        for (let i = 0; i < 3; i++) k.cap(R, [s * 0.13, 0.03 - i * 0.055, -0.03], 0.013, 0.09, [0, 0, s * (1.35 + i * 0.25)], G);
        k.s('#4a3038', [s * 0.046, 0.135, 0.075], 0.021, O, G, 0);
        k.s('#ffffff', [s * 0.046 - 0.006, 0.143, 0.093], 0.006, O, G, 0);
        k.tube('#c93c33', [[s * 0.03, 0.18, 0.02], [s * 0.06, 0.28, 0.06], [s * 0.12, 0.35, 0.05]], 0.007, G);
        k.e('#ffa9a0', [s * 0.07, 0.095, 0.066], [0.02, 0.013, 0.01], [0, s * 0.6, 0], 'lit', 0);
      }
      k.t('#4a3038', [0, 0.1, 0.084], 0.016, 0.24, Math.PI, [0, 0, Math.PI]);
      dab(k, -0.03, 0.0, 0.082, 0.02, 0.01, [0, 0, 0.6]);
      k.pop();
      for (const [x, z, a] of [[0.27, 0.16, 0.4], [-0.31, 0.03, -0.3]]) {
        k.push(x, 0.12, z, a, 1, -0.6);
        k.s('#ffd23e', O, [0.075, 0.045, 0.04], O, G);
        k.e('#fff3b0', [0, 0.02, 0.016], [0.062, 0.028, 0.024], O, G, 0);
        k.pop();
      }
      b.c('#fffaf0', [-0.22, 0.09, 0.22], 0.065, 0.07, 1.15, O, G);
      k.c('#ffd24d', [-0.22, 0.128, 0.22], 0.06, 0.012, 1, O, G, 0);
    },
    dumpling(k, b) {
      for (const y of [0.04, 0.12]) b.c(y < 0.1 ? '#c98e4c' : '#dfa963', [0, y, 0], 0.36, 0.075);
      b.t('#f3cf92', [0, 0.16, 0], 0.342, 0.07, TAU, FLAT);
      b.c('#a86f3a', [0, 0.158, 0], 0.32, 0.01, 1, O, 'lit', 0);
      for (let i = 0; i < 5; i++) b.x('#efcf98', [-0.22 + i * 0.11, 0.165, 0], 0.05, 0.012, 0.55 - Math.abs(i - 2) * 0.1, 0.005);
      [[-0.145, 0.03, 0.2], [0.15, 0.04, -0.25], [0.0, -0.15, 0.05]].forEach(([x, z, a], n) => {
        k.push(x, 0.17, z + 0.03, a);
        k.add(GEO.sph(14, 9), n === 2 ? '#fff0c4' : '#fffaf0', [0, 0.075, 0], [0.15, 0.105, 0.14], O, G);
        for (let i = 0; i < 7; i++) k.add(GEO.sph(6, 5), '#fffdf8', [Math.cos(i * 0.9) * 0.05, 0.168, Math.sin(i * 0.9) * 0.05], [0.05, 0.022, 0.02], [0, -i * 0.9, 0.55], G, 0.15);
        k.s('#fffdf8', [0, 0.195, 0], [0.03, 0.028, 0.03], O, G, 0);
        if (n < 2) {
          // asleep, and rosy
          for (const s of [-1, 1]) {
            k.t('#5a4048', [s * 0.043, 0.088, 0.128], 0.02, 0.24, Math.PI, [-0.1, s * 0.3, Math.PI]);
            k.e('#ffa9a0', [s * 0.083, 0.063, 0.112], [0.024, 0.015, 0.01], [0, s * 0.6, 0], 'lit', 0);
          }
        }
        k.pop();
      });
    },
    star(k, b) {
      plate(b, '#fff3da', '#f2b63c', 0.38);
      const r = rng(9),
        star = (c, x, y, z, s, rot, bk) => {
          const P = [];
          for (let i = 0; i < 10; i++) P.push([Math.sin((i * Math.PI) / 5) * (i % 2 ? 0.5 : 1) * s, Math.cos((i * Math.PI) / 5) * (i % 2 ? 0.5 : 1) * s]);
          k.shape(c, P, s * 0.22, [x, y, z], rot, bk, s * 0.14);
        };
      k.lathe('#2f3f9c', [[0, 0], [0.27, 0], [0.285, 0.05], [0.265, 0.13]], [0, 0.055, 0], 1, G);
      k.lathe('#4a5cc8', [[0.265, 0.13], [0.25, 0.2], [0.225, 0.26]], [0, 0.055, 0], 1, G);
      k.lathe('#8f8df0', [[0.225, 0.26], [0.18, 0.325], [0.09, 0.36], [0, 0.365]], [0, 0.055, 0], 1, G);
      for (let i = 0; i < 15; i++) {
        const a = r() * TAU,
          y = r() * 0.24;
        k.add(GEO.sph(5, 4), i % 3 ? '#fff3a8' : '#ffffff', [Math.cos(a) * (0.283 - y * 0.13), 0.09 + y, Math.sin(a) * (0.283 - y * 0.13)], 0.011 + r() * 0.012, O, 'glow', 0);
      }
      star('#ffd84a', 0.0, 0.2, 0.275, 0.075, [-0.2, 0, 0.2], G);
      star('#ffd84a', 0.0, 0.49, 0.02, 0.105, [-0.45, 0.2, -0.12], G);
      k.add(GEO.cap(0.014, 0.1), '#dfe2ff', [-0.17, 0.3, 0.17], 1, [-0.3, 0, -0.25], G, 0);
      cream(k, 0.26, 0.1, 0.17, 0.5);
      cream(k, -0.26, 0.1, 0.17, 0.5);
    },
  };
  // built once each; copies share their shapes, so serving costs nothing. userData.food is the part that gets eaten.
  const made = {};
  const food3 = (id) => {
    if (!made[id]) {
      const k = new Kit(),
        b = new Kit(),
        g = (made[id] = new THREE.Group());
      FOOD3[id](k, b);
      g.add(b.mesh('folk'), k.mesh('folk'));
    }
    const o = made[id].clone();
    o.userData.food = o.children[1];
    return o;
  };
  return { FOOD3, food3, BITS: { plate, dab, leaf, cream, berry, skin } };
})();
