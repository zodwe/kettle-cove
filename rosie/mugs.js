// Two more drinks from the coffee machine, as in brews.js: how they look (FOOD3) and what each does by itself while the machine works (Kitchen.OWN).
{
  const { group, shape, ball, rod } = Cooking.bits,
    { plate, dab } = BITS,
    G = 'gloss',
    O = [0, 0, 0],
    FLAT = [Math.PI / 2, 0, 0],
    sin = Math.sin,
    cos = Math.cos,
    SMALL = 0.6, // how small a dish is on the machine, and where it stands (MOVE.coffee in kitchen.js)
    HOME = [0, 0.045, 0.14],
    many = (n, draw) => group(...Array.from({ length: n }, (_, i) => shape((k) => draw(k, i)))),
    // a part of the drink at its place in the dish f, s: how big
    inDish = (m, f, x, y, z, s = 1) => (m.position.set(f.position.x + x * SMALL, f.position.y + y * SMALL, f.position.z + z * SMALL), m.scale.setScalar(SMALL * s)),
    pop = (q) => (q <= 0 ? 0 : q >= 1 ? 1 : 1 + 2.2 * (q - 1) ** 3 + 1.2 * (q - 1) ** 2), // it springs a little past its size
    part = (e, from, len) => clamp((e - from) / len, 0, 1);

  /* ---------- marshmallow mocha: a toasted marshmallow bear takes a hot bath ---------- */
  const GREEN = '#3f8a74',
    BREW = 0.375, // how high the mocha stands
    HEAD = [0, 0.505, 0.02],
    smile = new THREE.TorusGeometry(1, 0.26, 4, 7, Math.PI),
    // a fat marshmallow with two small ones for ears; its middle is on 0
    bear = (k) => {
      k.lathe('#fffaf2', [[0, -0.115], [0.1, -0.115], [0.138, -0.085], [0.147, -0.01], [0.138, 0.07], [0.1, 0.1], [0, 0.1]], O, 1, 'lit');
      for (const s of [-1, 1]) {
        k.e('#fffaf2', [s * 0.094, 0.112, 0], [0.05, 0.052, 0.034], [0, 0, -s * 0.5], 'lit');
        k.e('#f4b9a6', [s * 0.095, 0.112, 0.026], [0.026, 0.028, 0.014], [0, 0, -s * 0.5], G, 0);
        k.add(smile, '#5a3626', [s * 0.058, 0.004, 0.134], [0.02, 0.02, 0.014], [0, s * 0.38, 0], G, 0);
        k.e('#f8a9a4', [s * 0.092, -0.028, 0.113], [0.022, 0.014, 0.008], [0, s * 0.7, 0], G, 0);
      }
      k.e('#ffffff', [0, -0.026, 0.138], [0.042, 0.031, 0.026], O, 'lit', 0);
      k.e('#5a3626', [0, -0.011, 0.163], [0.016, 0.012, 0.009], O, G, 0);
    },
    // where the fire has kissed it; a little smaller it hides inside the bear
    toasted = (k) => {
      k.lathe('#e3a45e', [[0.1475, 0.052], [0.143, 0.074], [0.102, 0.106], [0, 0.107]], O, 1, 'lit');
      k.lathe('#c47f3e', [[0.128, 0.0865], [0.103, 0.1085], [0.05, 0.111], [0, 0.111]], O, 1, 'lit');
      for (let i = 0; i < 7; i++) k.e('#e3a45e', [sin(i * 0.9 + 0.45) * 0.14, 0.056, cos(i * 0.9 + 0.45) * 0.14], [0.034, 0.013 + (i % 3) * 0.006, 0.01], [0, i * 0.9 + 0.45, 0], 'lit', 0);
      for (const s of [-1, 1]) k.e('#d08c48', [s * 0.102, 0.134, -0.002], [0.044, 0.036, 0.035], [0, 0, -s * 0.5], 'lit', 0);
    },
    paw = (k) => (k.e('#fffaf2', O, [0.043, 0.036, 0.052], O, 'lit'), k.e('#e3a45e', [0, 0.012, 0.026], [0.032, 0.022, 0.026], O, 'lit', 0)),
    PAW = (s) => [s * 0.115, 0.408, 0.2],
    // a square of chocolate lies on its head, as a towel does in a bath
    square = (k) => {
      k.x('#6b3a24', O, 0.115, 0.034, 0.095, 0.01, O, G);
      for (const s of [-1, 1]) k.x('#8a5034', [s * 0.027, 0.017, 0], 0.044, 0.014, 0.074, 0.005, O, G, 0);
    },
    HAT = [0.012, 0.632, 0.015],
    FOAMS = 11,
    foam = (k, i) => k.e(i % 3 ? '#fff4e0' : '#f3d9b4', O, [0.062, 0.036 + (i % 2) * 0.01, 0.058], [0, i, 0], 'lit', 0.08),
    FOAM = (i) => {
      const a = 0.72 + i * 0.485; // open in front, where the bear leans out
      return [sin(a) * 0.168, BREW + 0.02, cos(a) * 0.168];
    },
    brew = (k) => (k.c('#8a5638', O, 0.217, 0.02, 1, O, G, 0), k.t('#d9ae80', [0, 0.008, 0], 0.19, 0.09, TAU, FLAT, G));

  /* ---------- iceberg affogato: an iceberg of ice cream in a sea of coffee ---------- */
  const SEA = 0.3, // how high the coffee stands
    // a crag with flat sides: rings of [radius, height], no two corners alike
    crag = (k, c, rings, p, n = 7, seed = 1, top = 0.04, hem = 0) => {
      const r = rng(seed),
        R = rings.map(([q, y], j) => Array.from({ length: n }, (_, i) => {
          const a = ((i + (j % 2) * 0.35 + (r() - 0.5) * 0.35) / n) * TAU,
            w = q * (0.86 + r() * 0.28);
          return [sin(a) * w, y + (j ? (r() - 0.5) * top : (i % 2) * hem), cos(a) * w];
        })),
        last = R[R.length - 1],
        tip = [0, 1, 2].map((d) => last.reduce((s, v) => s + v[d], 0) / n + (d === 1 ? 0.012 : 0)),
        P = [];
      for (let j = 0; j + 1 < R.length; j++)
        for (let i = 0; i < n; i++) {
          const e = (i + 1) % n;
          P.push(...R[j][i], ...R[j][e], ...R[j + 1][i], ...R[j][e], ...R[j + 1][e], ...R[j + 1][i]);
        }
      for (let i = 0; i < n; i++) P.push(...last[i], ...last[(i + 1) % n], ...tip);
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
      g.computeVertexNormals();
      k.add(g, c, p, 1, O, G, 0.16);
    },
    // three pieces; 0 is the water line
    BERG = [
      (k) => {
        crag(k, '#a9dcf0', [[0.13, -0.09], [0.172, 0], [0.162, 0.075], [0.12, 0.105]], O, 8, 4);
        crag(k, '#ffffff', [[0.172, 0.05], [0.158, 0.095], [0.12, 0.115]], O, 10, 9, 0.012, 0.035);
      },
      (k) => {
        crag(k, '#cdedf8', [[0.13, 0.08], [0.12, 0.17], [0.09, 0.235]], [-0.045, 0, -0.03], 7, 12);
        crag(k, '#e8f8fe', [[0.065, 0.09], [0.06, 0.15], [0.035, 0.2]], [0.075, 0, -0.07], 6, 21);
      },
      (k) => {
        // the top is the sweetest: vanilla, running down in points
        crag(k, '#fffaf0', [[0.122, 0.165], [0.102, 0.235], [0.075, 0.3], [0.034, 0.37]], [-0.045, 0, -0.03], 10, 31, 0.02, 0.055);
        crag(k, '#fffaf0', [[0.07, 0.125], [0.056, 0.17], [0.03, 0.212]], [0.075, 0, -0.07], 8, 21, 0.015, 0.035);
      },
    ],
    penguin = (k) => {
      // of dark and white chocolate, its feet on 0
      k.e('#4a2d22', [0, 0.056, 0], [0.041, 0.056, 0.038], O, G, 0);
      k.e('#4a2d22', [0, 0.118, 0], [0.034, 0.032, 0.032], O, G, 0);
      k.e('#fffaf0', [0, 0.05, 0.012], [0.032, 0.044, 0.031], O, G, 0);
      for (const s of [-1, 1]) {
        k.e('#fffaf0', [s * 0.013, 0.116, 0.017], [0.015, 0.018, 0.017], O, G, 0);
        k.e('#2c1a16', [s * 0.013, 0.121, 0.032], [0.0055, 0.0065, 0.004], O, G, 0);
        k.e('#4a2d22', [s * 0.043, 0.06, 0.002], [0.011, 0.034, 0.02], [0, 0, s * 0.45], G, 0);
        k.e('#ffab3e', [s * 0.018, 0.005, 0.022], [0.016, 0.007, 0.02], O, G, 0);
      }
      k.k('#ffab3e', [0, 0.108, 0.039], 0.009, 0.024, FLAT, G);
    },
    LEDGE = [0.075, 0.108, 0.075],
    boat = (k) => {
      // a wafer that has gone to sea, its keel on 0; bow towards +x
      k.lathe('#e0a35a', [[0, -0.012], [0.03, -0.008], [0.05, 0.022], [0.043, 0.022], [0.028, 0.004], [0, 0.002]], O, [1.35, 1, 0.62], G);
      k.cap('#a0623a', [0, 0.075, 0], 0.005, 0.15, O, G);
      k.shape('#ff8a72', [[0.008, 0.04], [0.068, 0.046], [0.008, 0.148]], 0.006, O, O, 'lit', 0);
      k.shape('#fff3dc', [[-0.008, 0.046], [-0.046, 0.05], [-0.008, 0.125]], 0.006, O, O, 'lit', 0);
    },
    BOAT = -0.5, // where on its way round the berg it lies in the end
    sail = (a, r = 0.236) => [sin(a) * r, cos(a) * r],
    coffeeSea = (k) => k.c('#5b3423', O, 0.275, 0.01, 1, O, G, 0),
    waves = (k) => {
      k.t('#d9a871', [0, 0.002, 0], 0.279, 0.03, TAU, FLAT, G);
      for (const [r, a, l] of [[0.215, 0.2, 1.7], [0.24, 2.5, 1.3], [0.225, 4.2, 1.5]]) k.t('#f3dcb8', [0, 0.002, 0], r, 0.022, l, [Math.PI / 2, 0, a], G);
      for (let i = 0; i < 6; i++) k.e('#fff4e0', [sin(i * 1.05 + 0.3) * 0.2, 0.002, cos(i * 1.05 + 0.3) * 0.2], [0.03, 0.01, 0.016], [0, i * 1.05 + 0.3, 0], G, 0);
    };

  Object.assign(FOOD3, {
    mocha(k, b) {
      // a green mug in a knitted jumper on a slice of wood
      b.c('#8a5a3c', [0, 0.025, 0], 0.32, 0.05, 1, O, 'lit');
      b.c('#eccb95', [0, 0.052, 0], 0.296, 0.008, 1, O, G, 0);
      for (const r of [0.275, 0.245]) b.t('#c98f5a', [0, 0.055, 0], r, 0.016, TAU, FLAT, G);
      b.push(0, 0.05, 0);
      b.lathe(GREEN, [[0, 0], [0.19, 0], [0.218, 0.025], [0.232, 0.18], [0.24, 0.345], [0.217, 0.345], [0.2, 0.1], [0, 0.07]], O, 1, G);
      b.t('#fff3dc', [0, 0.343, 0], 0.229, 0.058, TAU, FLAT, G);
      b.t(GREEN, [0.275, 0.2, -0.02], 0.1, 0.25, TAU, O, G);
      b.lathe('#f2b64c', [[0.225, 0.075], [0.245, 0.08], [0.254, 0.17], [0.252, 0.255], [0.232, 0.262]], O, 1, 'lit');
      for (const y of [0.082, 0.254]) b.t('#fff3dc', [0, y, 0], 0.247, 0.05, TAU, FLAT, 'lit');
      for (let i = 0; i < 13; i++) for (const s of [-1, 1]) {
        const a = (i / 13) * TAU + s * 0.075;
        b.e(i % 2 ? '#e8604f' : '#fff3dc', [sin(a) * 0.253, 0.168, cos(a) * 0.253], [0.014, 0.042, 0.009], [0, a, -s * 0.5, 'YXZ'], 'lit', 0);
      }
      b.pop();
      k.push(0, BREW, 0);
      brew(k);
      k.pop();
      for (let i = 0; i < FOAMS; i++) k.push(...FOAM(i)), foam(k, i), k.pop();
      k.push(...HEAD);
      bear(k);
      toasted(k);
      k.pop();
      for (const s of [-1, 1]) k.push(...PAW(s), s * 0.25), paw(k), k.pop();
      k.push(...HAT, 0.3, 1, 0.05, -0.06);
      square(k);
      k.pop();
      // two left over
      for (const [x, z, a] of [[-0.215, 0.19, 0.4], [-0.13, 0.262, 1.3]]) k.c('#fffaf2', [x, 0.08, z], 0.036, 0.05, 1, O, 'lit'), k.c('#e3a45e', [x, 0.107, z], 0.03, 0.006, 1, [0, a, 0], 'lit', 0);
    },
    iceberg(k, b) {
      plate(b, '#e3f3f8', '#5fa9cc', 0.32);
      // a bowl like a scallop, pale as the inside of a shell
      b.lathe('#bfe3ea', [[0, 0.036], [0.13, 0.036], [0.135, 0.052], [0.06, 0.075], [0.055, 0.1], [0.17, 0.14], [0.255, 0.21], [0.297, 0.318], [0.277, 0.318], [0.24, 0.23], [0.14, 0.165], [0, 0.15]], O, 1, G);
      for (let i = 0; i < 15; i++) {
        const a = (i / 15) * TAU;
        b.push(0, 0, 0, a);
        b.e('#e4f6f6', [0, 0.23, 0.252], [0.038, 0.105, 0.026], [0.52, 0, 0], G, 0.1);
        b.e('#fff6ee', [0, 0.322, 0.294], [0.052, 0.018, 0.02], O, G, 0);
        b.pop();
      }
      b.t('#ffb9a6', [0, 0.082, 0], 0.06, 0.2, TAU, FLAT, G);
      k.push(0, SEA - 0.005, 0);
      coffeeSea(k);
      k.pop();
      k.push(0, SEA, 0);
      waves(k);
      for (const draw of BERG) draw(k);
      k.push(...LEDGE, 0.3);
      penguin(k);
      k.pop();
      const [x, z] = sail(BOAT);
      k.push(x, 0.004, z, BOAT, 1.05, 0, 0.05);
      boat(k);
      k.pop();
      k.pop();
      dab(k, 0.12, SEA + 0.004, 0.235, 0.024, 0.004, [0, 0.4, 0]);
      // a shell of white chocolate on the plate
      k.push(-0.235, 0.075, 0.175, -0.5, 1.15, 0.25);
      for (let i = -2; i < 3; i++) k.e(i % 2 ? '#ffd9c8' : '#fff3e4', [sin(i * 0.38) * 0.036, 0.012, 0.012 - cos(i * 0.38) * 0.036], [0.018, 0.018, 0.044], [0, -i * 0.38, 0], G);
      k.e('#ffd9c8', [0, 0.01, 0.022], [0.03, 0.014, 0.014], O, G, 0);
      k.pop();
    },
  });

  /* ---------- how they are made ---------- */
  const FIRE = [-0.275, 0.055, 0.27], // a clay dish with a small fire, beside the mug
    SPIT = 0.16,
    JUG = [0, 0.045, 0.035], // under the two spouts
    AWAY = [0.29, 0.1, 0.16],
    LEFT = [-0.19, 0.045, 0.21]; // where the glass waits
  Object.assign(Kitchen.OWN, {
    // chocolate hops into the mug and coffee runs over it, while a marshmallow bear turns golden on a spit.
    // The big moment: it leaps off, turns over in the air and lands in its hot bath, and the foam goes over the rim
    mocha: {
      make: () => ({
        fire: shape((k) => {
          k.lathe('#c9764e', [[0, -0.055], [0.09, -0.055], [0.108, 0], [0.095, 0], [0.08, -0.018], [0, -0.018]], O, 1, G);
          for (const a of [0.5, 2.1]) k.cap('#7a4a30', [0, 0, 0], 0.013, 0.09, [Math.PI / 2, 0, a], 'lit');
          for (const s of [-1, 1]) {
            rod(k, '#8a5a3c', [[s * 0.098, -0.03, 0], [s * 0.1, SPIT - 0.02, 0]], 0.008, 5);
            for (const q of [-1, 1]) rod(k, '#8a5a3c', [[s * 0.1, SPIT - 0.022, 0], [s * 0.1, SPIT + 0.016, q * 0.018]], 0.006, 5);
          }
        }),
        spit: shape((k) => k.cap('#a87048', O, 0.0065, 0.25, [0, 0, Math.PI / 2], 'lit')),
        flames: many(3, (k, i) => k.lathe(['#ff9a3c', '#ffc94a', '#ff7a3c'][i], [[0, 0], [0.024, 0.012], [0.026, 0.03], [0.012, 0.06], [0, 0.085]], O, 1, 'glow')),
        bits: many(3, square),
        coffee: shape(brew),
        bather: group(shape(bear), shape(toasted)),
        paws: many(2, paw),
        froth: many(FOAMS, foam),
        hat: shape(square),
        drops: many(8, (k, i) => ball(k, i % 2 ? '#fff4e0' : '#8a5638', O, 0.02)),
      }),
      move({ fire, spit, flames, bits, coffee, bather, paws, froth, hat, drops }, p, { k, u, t, turned, burnt, since, f, food, bad }) {
        const e = turned ? (u < 1 ? u * 0.95 : 0.95 + since) : 0, // seconds since the tap
          LAND = 0.42,
          READY = 1.36,
          show = turned && !burnt && e < READY; // until the chocolate lies on its head all of it is ours; then the real one takes over
        f.rotation.y = 0;
        f.position.x = 0.05 * (turned ? 1 - smooth(0.5, 0.95, e) : 1); // room for the fire
        p.foam.visible = false;
        bad.position.y = 0.23;
        bad.scale.setScalar(0.95);
        // the fire goes out when nobody needs it any more
        const warm = pop(part(k, 0, 0.05)) * (turned ? 1 - smooth(0.45, 0.75, e) : 1);
        fire.visible = spit.visible = warm > 0.02;
        fire.position.set(...FIRE);
        fire.scale.setScalar(Math.max(0.01, warm));
        spit.position.set(FIRE[0], FIRE[1] + SPIT * warm, FIRE[2]);
        spit.scale.setScalar(Math.max(0.01, warm));
        flames.children.forEach((m, i) => {
          m.visible = warm > 0.02;
          m.position.set(FIRE[0] + (i - 1) * 0.03, FIRE[1], FIRE[2] + (i % 2 ? 0.018 : -0.008));
          m.scale.set(warm, warm * (0.72 + 0.22 * sin(t * (9 + i * 2) + i * 2)), warm);
          m.rotation.z = sin(t * 7 + i * 2) * 0.12;
        });
        // the chocolate goes first
        bits.children.forEach((m, i) => {
          const q = part(k, 0.02 + i * 0.035, 0.075);
          m.visible = !turned && q > 0 && q < 1;
          m.position.set(lerp(0.34, 0.05, q), lerp(0.1, 0.13, q) + 4 * q * (1 - q) * 0.34, lerp(0.3, HOME[2], q));
          m.rotation.set(q * 5, i, q * 7);
          m.scale.setScalar(0.62);
        });
        const full = turned ? 1 : smooth(0.1, 0.42, k),
          slosh = turned ? Math.exp(-Math.max(0, e - LAND) * 5) * (e > LAND ? 1 : 0) : 0;
        coffee.visible = !burnt && (show || (!turned && full > 0));
        inDish(coffee, f, 0, lerp(0.13, BREW, full), 0, lerp(0.88, 1, full));
        coffee.rotation.set(sin(e * 26) * 0.07 * slosh, 0, cos(e * 21) * 0.07 * slosh);
        // the bear: round and round on its spit, up and over, under, and there it is again
        const fly = turned ? part(e, 0, LAND) : 0,
          dip = turned ? part(e, LAND, 0.34) : 0,
          s = 0.46,
          [hx, hy, hz] = [f.position.x + HEAD[0] * SMALL, f.position.y + HEAD[1] * SMALL, f.position.z + HEAD[2] * SMALL],
          bob = dip > 0 ? -0.075 * sin(Math.PI * Math.min(1, dip * 1.5)) + 0.02 * sin(part(dip, 0.6, 0.4) * Math.PI) : 0;
        bather.visible = !burnt && (show || !turned) && warm + fly > 0.02;
        bather.position.set(lerp(FIRE[0], hx, fly), lerp(FIRE[1] + SPIT, hy, fly) + 4 * fly * (1 - fly) * 0.3 + bob, lerp(FIRE[2], hz, fly));
        bather.rotation.set(turned ? (1 - fly) * (TAU - 0.1) : smooth(0.04, 0.42, k) * TAU * 2 - 0.1 + sin(t * 3) * 0.12, 0, turned ? sin(fly * Math.PI) * 0.4 : 0);
        const sq = dip > 0 ? sin(dip * Math.PI * 2) * (1 - dip) * 0.16 : 0,
          big = lerp(s, SMALL, fly) * (turned ? 1 : pop(part(k, 0, 0.06)) || 0.01);
        bather.scale.set(big * (1 + sq), big * (1 - sq), big * (1 + sq));
        bather.children[1].visible = turned || k > 0.13;
        bather.children[1].scale.setScalar(turned ? 1 : lerp(0.93, 1, smooth(0.13, 0.4, k)));
        // one paw after the other on the rim
        paws.children.forEach((m, i) => {
          const q = part(e, 0.72 + i * 0.12, 0.16),
            [x, y, z] = PAW(i * 2 - 1);
          m.visible = show && q > 0;
          inDish(m, f, x, y + sin(q * Math.PI) * 0.07, z - (1 - q) * 0.09, Math.max(0.01, pop(q)));
          m.rotation.y = (i * 2 - 1) * 0.25;
        });
        // the foam stands up all round it
        froth.children.forEach((m, i) => {
          const q = part(e, LAND + 0.02 + (i % 4) * 0.03, 0.26),
            [x, y, z] = FOAM(i),
            rim = 1 + sin(q * Math.PI) * 0.22,
            soon = turned ? 0 : smooth(0.24 + (i % 4) * 0.04, 0.46, k) * 0.55; // the first bubbles are the machine's
          m.visible = (show && (q > 0 || e < LAND)) || (!turned && soon > 0.03);
          const w = show ? Math.max(0.55 * (1 - part(e, LAND, 0.02)), pop(q)) : soon;
          inDish(m, f, x * (show ? rim : 0.9), y + (show ? sin(q * Math.PI) * 0.12 : (full - 1) * 0.24), z * (show ? rim : 0.9), Math.max(0.01, w * (1 + sin(t * 8 + i) * 0.05)));
        });
        // and its towel, of chocolate
        const drop = part(e, 1.02, READY - 1.02);
        hat.visible = show && drop > 0;
        inDish(hat, f, HAT[0], HAT[1] + 0.6 * (1 - drop * drop), HAT[2], Math.min(1, drop * 4));
        hat.rotation.set(0.05 + (1 - drop) * 4, 0.3 - (1 - drop) * 2, -0.06);
        food.visible = turned && !burnt && !show;
        const hit = part(e, READY, 0.34),
          nod = turned ? sin(hit * Math.PI * 2) * (1 - hit) : 0;
        food.scale.set(1 + nod * 0.025, 1 - nod * 0.04, 1 + nod * 0.025);
        food.position.set(0, 0, 0);
        drops.children.forEach((m, i) => {
          const q = part(e, LAND, 0.42),
            a = i * 0.785 + 0.3;
          m.visible = turned && !burnt && q > 0 && q < 1;
          m.position.set(f.position.x + cos(a) * (0.08 + q * 0.17), f.position.y + 0.24 + 4 * q * (0.85 - q) * 0.17, f.position.z + sin(a) * (0.08 + q * 0.17));
          m.scale.setScalar(1 - q * 0.6);
        });
      },
    },
    // an iceberg falls into its glass piece by piece while a small jug fills under the machine.
    // The big moment: the hot coffee is poured over the top, the sea rises, the berg floats, and a boat sails once around it
    iceberg: {
      make: () => ({
        jug: shape((k) => {
          k.lathe('#fff3dc', [[0, 0], [0.058, 0], [0.074, 0.02], [0.078, 0.07], [0.064, 0.115], [0.07, 0.14], [0.062, 0.14], [0.056, 0.112], [0.066, 0.06], [0, 0.02]], O, 1, G);
          k.t('#5fa9cc', [0, 0.05, 0], 0.079, 0.07, TAU, FLAT, G);
          k.e('#fff3dc', [-0.07, 0.132, 0], [0.028, 0.012, 0.02], [0, 0, -0.5], G, 0);
          k.t('#fff3dc', [0.088, 0.072, 0], 0.036, 0.24, TAU, O, G);
        }),
        inside: shape((k) => k.c('#5b3423', O, 0.059, 0.008, 1, O, G, 0)),
        run: shape((k) => k.c('#5b3423', [0, -0.5, 0], 0.013, 1, 1, O, G, 0)),
        berg: group(...BERG.map((draw) => shape(draw))),
        sea: shape(coffeeSea),
        wave: shape(waves),
        bird: shape(penguin),
        ship: shape(boat),
        flakes: many(7, (k) => { for (let i = 0; i < 3; i++) k.lo('#ffffff', O, 0.036, 0.007, 0.007, 0.003, [0, 0, (i * Math.PI) / 3], 'glow', 0); }),
        drops: many(7, (k, i) => ball(k, i % 2 ? '#fff4e0' : '#6b4228', O, 0.017)),
        thaw: shape((k) => {
          // too late: only a warm milky puddle is left, and one who swims in it
          k.c('#d2a981', [0, 0.22, 0], 0.232, 0.01, 1, O, G, 0);
          k.e('#fffaf0', [-0.06, 0.228, -0.05], [0.12, 0.014, 0.08], O, G, 0);
          k.push(0.03, 0.225, 0.07, 0.2, 1.1, -1.35);
          penguin(k);
          k.pop();
          k.push(-0.15, 0.24, 0.07, 0.6, 1, 0, 1.25);
          boat(k);
          k.pop();
        }),
      }),
      move({ jug, inside, run, berg, sea, wave, bird, ship, flakes, drops, thaw }, p, { k, u, t, turned, burnt, since, f, food, bad }) {
        const e = turned ? (u < 1 ? u * 0.95 : 0.95 + since) : 0,
          READY = 1.62,
          show = !burnt && (!turned || e < READY),
          mid = turned ? smooth(0.98, 1.4, e) : 0; // when the jug is gone the glass moves to the middle
        f.position.set(lerp(LEFT[0], HOME[0], mid), HOME[1], lerp(LEFT[2], HOME[2], mid));
        f.rotation.y = 0;
        p.foam.visible = false;
        bad.scale.setScalar(0.001); // it does not burn, it melts
        thaw.visible = burnt;
        inDish(thaw, f, 0, 0, 0);
        food.visible = turned && !burnt && !show;
        food.scale.set(1, 1, 1);
        food.position.set(0, 0, 0);
        // the jug: under the spouts, up, over the top of the berg, and away to the side
        const up = turned ? smooth(0, 0.26, e) : 0,
          back = turned ? smooth(0.78, 1.05, e) : 0,
          tilt = turned ? smooth(0.2, 0.34, e) * (1 - smooth(0.72, 0.86, e)) : 0,
          eager = turned ? 0 : smooth(0.36, 0.42, k),
          got = turned ? 1 - smooth(0.32, 0.74, e) : smooth(0.07, 0.42, k),
          over = [LEFT[0] + 0.131, 0.53, LEFT[2] - 0.02];
        if (back > 0) jug.position.set(lerp(over[0], AWAY[0], back), lerp(over[1], AWAY[1], back) + sin(back * Math.PI) * 0.06, lerp(over[2], AWAY[2], back));
        else jug.position.set(lerp(JUG[0], over[0], up), lerp(JUG[1], over[1], up) + Math.abs(sin(t * 14)) * 0.008 * eager, lerp(JUG[2], over[2], Math.min(1, up * 1.6)));
        jug.rotation.set(0, 0, tilt * 1.25 + sin(t * 23) * 0.035 * eager);
        jug.visible = back < 1;
        jug.scale.setScalar(Math.max(0.01, 1 - smooth(0.6, 1, back)));
        if (p.drip.visible) p.drip.scale.y = 0.24, (p.drip.position.y = 0.13);
        inside.visible = got > 0.03 && !back;
        const h = 0.03 + 0.085 * got,
          sn = sin(jug.rotation.z),
          cs = cos(jug.rotation.z);
        inside.position.set(jug.position.x - sn * h, jug.position.y + cs * h, jug.position.z);
        inside.rotation.z = jug.rotation.z;
        const pours = turned && e > 0.32 && e < 0.76,
          level = turned ? smooth(0.36, 0.84, e) : 0,
          tide = lerp(0.175, SEA, level),
          round = 0.6 + 0.4 * Math.sqrt(level); // the bowl is narrower lower down
        // from the lip onto the top of the berg
        const lip = [jug.position.x - sn * 0.135 - cs * 0.092, jug.position.y + cs * 0.135 - sn * 0.092],
          rise = lerp(0.24, SEA, level) + (e > 0.4 && e < READY ? sin(e * 9) * 0.012 * (1 - smooth(1, READY, e)) : 0),
          peak = f.position.y + (rise + 0.3) * SMALL;
        run.visible = pours;
        run.position.set(lip[0], lip[1], jug.position.z);
        run.scale.set(1 + sin(t * 31) * 0.12, Math.max(0.02, lip[1] - peak), 1);
        // three pieces, each with a thud
        const roll = turned ? smooth(0.4, 0.6, e) * (1 - smooth(1.1, READY, e)) : 0,
          THUD = [0.09, 0.17, 0.25];
        let shock = 0;
        for (const at of THUD) if (!turned && k > at) shock += Math.exp(-(k - at) * 60);
        berg.children.forEach((m, i) => {
          const q = turned ? 1 : part(k, THUD[i] - 0.075, 0.075);
          m.visible = show && q > 0;
          inDish(m, f, 0, rise + (1 - q * q) * 0.75 - shock * 0.012, 0);
          m.rotation.set(sin(e * 7.5) * 0.09 * roll, (1 - q) * 1.4, cos(e * 6.3) * 0.1 * roll);
          const y = SMALL * (1 - Math.min(0.12, shock * 0.09));
          m.scale.set(SMALL * (1 + shock * 0.03), y, SMALL * (1 + shock * 0.03));
        });
        sea.visible = show && turned && level > 0.01;
        inDish(sea, f, 0, tide - 0.005, 0, round);
        wave.visible = show && level > 0.3;
        inDish(wave, f, 0, tide, 0, round);
        wave.rotation.y = (1 - smooth(0.6, READY, e)) * -2.4;
        // down it splashes, sails around the back and comes to rest in front
        const fall = part(e, 0.78, 0.18),
          way = smooth(0.92, READY, e),
          a = BOAT - (1 - way) * TAU,
          [x, z] = sail(a);
        ship.visible = show && turned && fall > 0;
        inDish(ship, f, x, SEA + 0.004 + 0.5 * (1 - fall * fall) + sin(e * 13) * 0.007 * (1 - way), z, 1.05 * Math.min(1, fall * 3));
        ship.rotation.set(0, a, 0.05 + sin(e * 13 + 1) * 0.1 * (1 - way));
        // who lives here? It looks out when the boat has gone past
        const hop = part(e, 1.16, 0.3);
        bird.visible = show && turned && hop > 0;
        inDish(bird, f, lerp(-0.02, LEDGE[0], hop), rise + LEDGE[1] + sin(hop * Math.PI) * 0.2, lerp(-0.02, LEDGE[2], hop), Math.max(0.01, pop(hop)));
        bird.rotation.y = 0.3 + (1 - hop) * 3;
        // cold comes off it
        flakes.children.forEach((m, i) => {
          const q = (t * 0.45 + i * 0.143) % 1,
            c = i * 2.4 + t * 0.5,
            on = turned ? 1 - smooth(0.1, 0.4, e) : smooth(0.06, 0.16, k);
          m.visible = !burnt && on > 0.03;
          m.position.set(f.position.x + cos(c) * (0.13 + (i % 3) * 0.025), 0.5 - q * 0.33, f.position.z + sin(c) * 0.12);
          m.rotation.set(0, sin(t + i), t * 1.5 + i);
          m.scale.setScalar(Math.max(0.01, on * sin(q * Math.PI) * 1.1));
        });
        drops.children.forEach((m, i) => {
          const q = part(e, 0.94, 0.36),
            c = i * 0.898,
            [bx, bz] = sail(BOAT - TAU);
          m.visible = turned && !burnt && q > 0 && q < 1;
          m.position.set(f.position.x + (bx + cos(c) * q * 0.18) * SMALL, f.position.y + SEA * SMALL + 4 * q * (0.9 - q) * 0.1, f.position.z + (bz + sin(c) * q * 0.18) * SMALL);
          m.scale.setScalar(1 - q * 0.6);
        });
      },
    },
  });
}
