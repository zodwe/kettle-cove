// Star shortbread and seashell macarons: how they look, and what the biscuit jar does for them alone (Kitchen.OWN).
// Every piece knows its place on the plate (STARS, CLAMS), so that what flies out of the jar lands exactly where the food lies.
{
  const { group, shape, ball, wave } = Cooking.bits,
    { plate } = BITS,
    G = 'gloss',
    O = [0, 0, 0],
    FLAT = [Math.PI / 2, 0, 0],
    sin = Math.sin,
    cos = Math.cos,
    PLATE = [0.2, 0.012, 0.17], // where the jar's plate waits (PLATE in kitchen.js), and how small it is there
    SMALL = 0.6,
    JAR = [-0.16, -0.15], // x and z of the jar's mouth; how high it is differs (p.top)
    SOAP = patch(new THREE.MeshPhongMaterial({ color: '#c4ecff', transparent: true, opacity: 0.32, depthWrite: false, shininess: 90, specular: '#ffffff' }), { rim: 1.6, bubble: 1 }),
    many = (n, draw) => group(...Array.from({ length: n }, (_, i) => shape((k) => draw(k, i)))),
    // seconds since your tap
    since = (o) => (o.u < 1 ? o.u * 0.95 : 0.95 + o.since),
    // first there is a board to work on, then the plate
    table = (board, o, k) => {
      const away = o.turned || o.burnt ? 1 : smooth(0.42, 0.48, k);
      board.visible = away < 1;
      board.position.y = -0.1 * away;
      board.scale.setScalar(1 - 0.3 * away);
      o.f.visible = away > 0;
      o.f.scale.setScalar(SMALL * Math.max(0.01, away));
    },
    // the lid sits still until something wants in; open 0..1
    lidUp = (p, open) => {
      p.lid.position.set(JAR[0] - open * 0.2, p.top + sin(open * 1.8) * 0.2, JAR[1] - open * 0.05);
      p.lid.rotation.z = open * 0.8;
    },
    // from its place on the plate to the jar's own space
    onPlate = (m, [x, y, z]) => m.position.set(PLATE[0] + x * SMALL, PLATE[1] + y * SMALL, PLATE[2] + z * SMALL);

  /* ---------- the star ---------- */
  const outline = (R) => Array.from({ length: 40 }, (_, i) => {
      const a = (i / 40) * TAU,
        r = R * (0.56 + 0.44 * (0.5 + 0.5 * cos(a * 5)) ** 1.15);
      return [sin(a) * r, cos(a) * r];
    }),
    // it faces +z, its middle in the origin
    star = (k, [edge, top, hole, sugar], R = 0.2) => {
      const layer = (c, P, b) => Houses.parts.loft(k, c, P.map(([z, r]) => outline(R * r).map(([x, y]) => [x, y, z])), b, 0);
      layer(edge, [[-0.036, 0.5], [-0.035, 0.86], [-0.024, 0.96], [0, 1], [0.022, 0.97], [0.034, 0.88], [0.037, 0.5]], G);
      layer(top, [[0.03, 0.84], [0.041, 0.81], [0.044, 0.72], [0.044, 0.3]], 'lit');
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * TAU;
        for (const r of [0.38, 0.62]) k.add(GEO.cyl(1, 7), hole, [sin(a) * R * r, cos(a) * R * r, 0.046], [0.0095, 0.006, 0.0095], FLAT, 'lit', 0);
      }
      k.c(hole, [0, 0, 0.046], 0.0095, 0.006, 1, FLAT, 'lit', 0);
      if (!sugar) return;
      const e = outline(R * 0.92);
      for (let i = 0; i < 20; i++) k.add(GEO.sph(4, 3), sugar, [e[i * 2][0], e[i * 2][1], 0.03 + (i % 3) * 0.004], 0.0095, [i, i * 2, i], G, 0);
    },
    BAKED = ['#dd9a44', '#ffd994', '#a86a2c', '#ffffff'],
    DOUGH = ['#f6dfae', '#fff0cc', '#d9b880'],
    COAL = ['#4a3a3c', '#5e4a48', '#2f262c'],
    // place on the plate and how it is turned
    STARS = [
      [[-0.13, 0.095, -0.03], [-Math.PI / 2, 0, 0.3]],
      [[0.115, 0.14, -0.04], [-Math.PI / 2 + 0.05, 0.13, -0.3]],
      [[0.0, 0.275, 0.03], [-0.7, 0, 0.08]],
    ];

  /* ---------- the macaron: two scallop shells with cream between them ---------- */
  const R = 0.15,
    HINGE = 0.8 * R,
    THICK = 0.095, // where the lower shell ends and the cream begins
    CREAM = 0.042,
    // one shell, flat side down on y = 0, hinge towards -z
    scallop = (k, c) => {
      const n = 29, // four steps for each of the seven ribs
        A = 1.42,
        rings = [];
      for (let j = 0; j <= 6; j++) {
        const t = 0.05 + 0.95 * sin((j / 6) * Math.PI * 0.5),
          up = [],
          down = [];
        for (let i = 0; i < n; i++) {
          const a = lerp(-A, A, i / (n - 1)),
            rib = cos((i / (n - 1)) * TAU * 7),
            l = (HINGE * cos(a) + Math.sqrt(R * R - (HINGE * sin(a)) ** 2)) * t,
            x = sin(a) * l,
            z = cos(a) * l - HINGE,
            d = Math.min(1, Math.hypot(x, z) / R),
            grow = 1 - 0.045 * rib * t;
          up.push([x * grow, 0.018 + 0.07 * Math.sqrt(1 - d ** 2.8) * (1 - 0.17 * rib * smooth(0, 0.5, t)), (z + HINGE) * grow - HINGE]);
          down.push([x * grow, 0.004, (z + HINGE) * grow - HINGE]);
        }
        rings.push([...up, ...down.reverse()]);
      }
      Houses.parts.loft(k, c, rings, G, 0.1, true);
      for (const s of [-1, 1]) k.add(GEO.sph(7, 5), c, [s * 0.036, 0.024, -HINGE - 0.002], [0.036, 0.02, 0.024], [0, s * 0.35, 0], G, 0); // the two ears at the hinge
      // the ruffled foot every good macaron has
      const foot = mixc(c, '#ffffff', 0.22);
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * TAU;
        k.add(GEO.sph(6, 4), foot, [sin(a) * R * 0.95, 0.008, cos(a) * R * 0.95], [0.029, 0.014 + (i % 3) * 0.002, 0.029], O, 'lit', 0);
      }
    },
    filling = (k, pearl) => {
      k.c('#fff6e4', [0, 0, 0], R * 0.88, CREAM, 0.97, O, 'lit', 0.05);
      for (let i = 0; i < 11; i++) k.add(GEO.sph(7, 5), '#fffaf0', [sin(i * 0.571) * R * 0.8, 0, cos(i * 0.571) * R * 0.8], [0.042, CREAM * 0.5, 0.042], O, G, 0);
      if (pearl) k.s('#fff4fa', [0, 0.042, 0.055], 0.04, O, G, 0), k.s('#ffffff', [-0.012, 0.062, 0.08], 0.011, O, 'glow', 0);
    },
    // the colours, places on the plate, turns, and how far each is open
    CLAMS = [
      ['#8fd4c0', [-0.165, 0.05, 0.02], [0, 0.35, 0], 0],
      ['#b9a2e6', [0.165, 0.05, 0.02], [0, -0.35, 0], 0],
      ['#ff97a4', [0, 0.25, -0.035], [0.3, 0, 0], 0.62],
    ],
    // open: how far the upper shell is lifted
    clam = (k, c, open) => {
      k.push(0, THICK, 0, 0, 1, 0, Math.PI);
      scallop(k, c);
      k.pop();
      k.push(0, THICK + CREAM / 2, 0);
      filling(k, open);
      k.pop();
      k.push(0, THICK + CREAM, -HINGE, 0, 1, -open);
      k.push(0, 0, HINGE);
      scallop(k, c);
      k.pop();
      k.pop();
    };

  Object.assign(FOOD3, {
    shortbread(k, b) {
      // a pile of sugared stars, the best one leaning in front
      plate(b, '#fff8ea', '#d9604f', 0.38);
      for (const [p, r] of STARS) {
        k.push(...p, r[1], 1, r[0], r[2]);
        star(k, BAKED);
        k.pop();
      }
      for (const [x, z] of [[0.22, 0.2], [-0.24, 0.18], [-0.17, 0.25], [0.29, 0.09]]) k.e('#f3c67c', [x, 0.06, z], [0.017, 0.012, 0.014], O, 'lit', 0);
    },
    macaron(k, b) {
      // two little shells and one that shows its pearl
      plate(b, '#eaf6f8', '#4a9db5', 0.38);
      for (const [c, p, r, open] of CLAMS) {
        k.push(...p, r[1], 1, r[0], r[2]);
        clam(k, c, open);
        k.pop();
      }
      for (const [x, z, r] of [[0.02, 0.27, 0.026], [0.075, 0.25, 0.018], [-0.05, 0.265, 0.016]]) k.s('#fff4fa', [x, 0.055 + r, z], r, O, G, 0);
    },
  });

  Object.assign(Kitchen.OWN, {
    // dough is rolled flat, three stars are cut and hop into the jar; at your tap they shoot out one by one like shooting stars
    shortbread: {
      make: () => ({
        board: shape((k) => {
          k.lo('#c98f66', [0.02, 0.022, 0.23], 0.7, 0.04, 0.32, 0.02);
          k.lo('#dba67a', [0.02, 0.041, 0.23], 0.65, 0.01, 0.275, 0.005);
          for (let i = 0; i < 9; i++) k.e('#fff6e6', [0.02 + cos(i * 2.4) * 0.1 * Math.sqrt(i), 0.047, 0.23 + sin(i * 2.4) * 0.036 * Math.sqrt(i)], [0.05, 0.003, 0.025], [0, i, 0], 'lit', 0); // flour
        }),
        sheet: shape((k) => k.lo('#f6dfae', O, 0.56, 0.026, 0.21, 0.013, O, G, 0)),
        pin: shape((k) => {
          k.cap('#d9a066', O, 0.042, 0.24, FLAT, 'lit');
          k.cap('#b5714a', O, 0.018, 0.4, FLAT, G);
        }),
        cutter: shape((k) => {
          const e = outline(0.108).map(([x, z]) => [x, z]);
          for (const [y, r] of [[0, 0.007], [0.055, 0.01]]) k.tube('#9fb4c0', [...e.filter((_, i) => i % 2 === 0), e[0]].map(([x, z]) => [x, y, z]), r, G);
          for (let i = 0; i < 20; i++) k.cap('#c6d5dc', [e[i * 2][0], 0.028, e[i * 2][1]], 0.0085, 0.045, O, G);
          k.cap('#d9604f', [0, 0.085, 0], 0.017, 0.15, [0, 0, Math.PI / 2], G);
        }),
        raw: many(3, (k) => star(k, DOUGH)),
        stars: many(3, (k) => star(k, BAKED)),
        dust: many(15, (k, i) => (i % 3 ? k.lo('#ffffff', O, 0.022, 0.02, 0.02, 0.004, O, G, 0) : k.shape('#ffe27a', outline(0.026), 0.006, O, O, 'glow', 0))),
        coal: shape((k) => {
          for (const [p, r] of STARS) {
            k.push(p[0] * SMALL, p[1] * SMALL, p[2] * SMALL, r[1], SMALL, r[0], r[2]);
            star(k, COAL);
            k.pop();
          }
        }),
      }),
      move({ board, sheet, pin, cutter, raw, stars, dust, coal }, p, o) {
        const { k, t, turned, burnt, food, bad } = o,
          s = since(o),
          CUT = 0.155, // when the first star is cut, and the next ones
          NEXT = 0.04,
          HOP = 0.3;
        table(board, o, k);
        bad.scale.setScalar(0.001); // they stay stars, black ones
        coal.visible = burnt;
        coal.position.set(...PLATE);
        const flat = smooth(0.02, 0.14, k);
        sheet.visible = !turned && !burnt && k < 0.36;
        pin.visible = sheet.visible && k < 0.17;
        cutter.visible = sheet.visible && k > 0.13 && k < 0.31;
        raw.visible = !turned && !burnt && k > CUT;
        stars.visible = !burnt && (turned ? s < 0.97 : k > 0.44);
        dust.visible = turned && !burnt && s < 1.5;
        food.visible = turned && s >= 0.97;
        if (!turned && !burnt) {
          if (k < 0.44) lidUp(p, smooth(HOP - 0.02, HOP + 0.03, k) * (1 - smooth(0.4, 0.43, k)));
          // a lump becomes a sheet, and what is left over crumples up when the stars have gone
          const left = 1 - smooth(0.31, 0.36, k);
          sheet.position.set(0.02, 0.047 + 0.026 * lerp(2, 0.5, flat), 0.23);
          sheet.scale.set(lerp(0.3, 1.1, flat) * Math.max(0.01, left), lerp(4, 1, flat), lerp(0.55, 1.1, flat) * Math.max(0.01, left));
          const roll = sin(smooth(0.01, 0.15, k) * TAU * 2);
          pin.position.set(0.02 + roll * 0.2 * (0.4 + 0.6 * flat), lerp(0.2, 0.122, smooth(0, 0.03, k)) + smooth(0.145, 0.17, k) * 0.35, 0.23);
          pin.rotation.y = 0;
          pin.rotation.z = -roll * 4;
          pin.scale.setScalar(1 - smooth(0.155, 0.17, k) * 0.9);
          const at = clamp((k - CUT + 0.02) / NEXT, 0, 2.999),
            i = at | 0,
            e = at - i,
            on = smooth(0.13, 0.15, k) * (1 - smooth(0.275, 0.3, k));
          cutter.position.set(-0.17 + 0.19 * (i + (i < 2 ? smooth(0.72, 1, e) : 0)), 0.075 + 0.16 * (1 - Math.min(1, wave(clamp(e / 0.9, 0, 1)) * 1.3)) + smooth(0.27, 0.3, k) * 0.3, 0.23);
          cutter.scale.setScalar(Math.max(0.01, on));
          raw.children.forEach((m, j) => {
            const q = clamp((k - HOP - j * 0.03) / 0.065, 0, 1),
              e2 = smooth(0, 1, q),
              x = -0.17 + 0.19 * j;
            m.visible = k > CUT + j * NEXT && q < 1;
            // up on its feet first, then head over heels into the jar
            m.position.set(lerp(x, JAR[0], e2), lerp(0.09, p.top - 0.08, e2) + wave(q) * 0.4 + 0.012 * wave(smooth(CUT + j * NEXT, CUT + j * NEXT + 0.03, k)), lerp(0.23, JAR[1], e2));
            m.rotation.set(-Math.PI / 2 * (1 - smooth(0, 0.25, q)), 0, q * TAU);
            m.scale.setScalar(0.54 - 0.12 * e2);
          });
        }
        // golden: one of them looks out over the rim, and turns a little to be seen
        if (!turned && k > 0.44) {
          const peek = smooth(0.44, 0.48, k) * (0.5 + 0.5 * sin(t * 5));
          stars.children.forEach((m, j) => {
            m.visible = j === 2;
            m.position.set(JAR[0] + 0.03, p.top - 0.1 + peek * 0.13, JAR[1] + 0.03);
            m.rotation.set(-0.15, 0, sin(t * 3.1) * 0.5);
            m.scale.setScalar(0.5);
          });
          return;
        }
        if (!turned || burnt) return;
        stars.children.forEach((m, j) => {
          const q = clamp((s - 0.1 - j * 0.15) / 0.52, 0, 1),
            [at, r] = STARS[j],
            lay = smooth(0.55, 1, q);
          m.visible = q > 0;
          onPlate(m, at);
          const e = 1 - (1 - q) ** 1.6;
          m.position.set(lerp(JAR[0], m.position.x, e), lerp(p.top - 0.05, m.position.y, q) + wave(q) * 0.42, lerp(JAR[1], m.position.z, e));
          m.rotation.set(r[0] * lay, r[1] * lay, r[2] - (1 - e) * TAU * 2);
          m.scale.setScalar(SMALL * lerp(0.75, 1, e) * (1 + wave(q) * 0.25));
        });
        // each star draws a tail of sugar behind it
        dust.children.forEach((m, i) => {
          const j = i % 3,
            late = 0.05 + ((i / 3) | 0) * 0.05,
            q = clamp((s - 0.1 - j * 0.15 - late) / 0.52, 0, 1),
            fall = clamp((s - 0.1 - j * 0.15 - late * 2) / 0.95, 0, 1),
            at = STARS[j][0],
            e = 1 - (1 - q) ** 1.6;
          m.visible = q > 0 && fall < 1;
          m.position.set(
            lerp(JAR[0], PLATE[0] + at[0] * SMALL, e) + cos(i * 2.4) * (0.03 + 0.1 * fall),
            Math.max(0.03, lerp(p.top, 0.12, q) + wave(q) * 0.42 + sin(i * 2.4) * 0.03 - fall * fall * 0.1),
            lerp(JAR[1], PLATE[2] + at[2] * SMALL, e) + sin(i * 2.4) * (0.03 + 0.12 * fall),
          );
          m.rotation.set(i, 0, t * 6 + i);
          m.scale.setScalar(1.25 * (1 - fall) + 0.01);
        });
      },
    },

    // shells are piped, puff up, close over their cream and clap their way into the jar; at your tap each floats out in a bubble
    macaron: {
      make: () => ({
        board: shape((k) => {
          k.lo('#9fb0bc', [0.02, 0.02, 0.22], 0.7, 0.035, 0.36, 0.017, O, G);
          k.lo('#f6ead2', [0.02, 0.037, 0.22], 0.65, 0.01, 0.31, 0.005); // baking paper
        }),
        bag: shape((k) => {
          k.lathe('#c3ced4', [[0, 0], [0.012, 0], [0.026, 0.06], [0.026, 0.07]], O, 1, G);
          k.lathe('#fff6ea', [[0.024, 0.062], [0.075, 0.2], [0.08, 0.27], [0.03, 0.31], [0, 0.31]], O, 1, 'lit');
          k.t('#ff97a4', [0, 0.302, 0], 0.034, 0.3, TAU, FLAT, G);
          k.s('#fff6ea', [0, 0.34, 0], [0.05, 0.03, 0.04], O, 'lit', 0);
        }),
        clams: group(...CLAMS.map(([c, , , open]) => group(shape((k) => scallop(k, c)), shape((k) => filling(k, open)), shape((k) => {
          k.push(0, 0, HINGE);
          scallop(k, c);
          k.pop();
        })))),
        bubbles: group(...CLAMS.map(() => {
          const m = new THREE.Mesh(GEO.sph(16, 12).clone(), SOAP),
            g = group(m, shape((k) => (k.e('#ffffff', [-0.45, 0.62, 0.55], [0.17, 0.1, 0.06], [-0.5, -0.5, 0.6], 'glow', 0), k.e('#ffffff', [0.5, -0.55, 0.6], [0.07, 0.05, 0.04], O, 'glow', 0))));
          m.renderOrder = 2;
          return g;
        })),
        drops: many(18, (k, i) => ball(k, i % 2 ? '#e2f7ff' : '#ffffff', O, 0.017)),
        coal: shape((k) => {
          for (const [, p, r] of CLAMS) {
            k.push(p[0] * SMALL, p[1] * SMALL, p[2] * SMALL, r[1], SMALL, r[0], r[2]);
            clam(k, '#54454a', 0);
            k.pop();
          }
        }),
      }),
      move({ board, bag, clams, bubbles, drops, coal }, p, o) {
        const { k, t, turned, burnt, food, bad } = o,
          s = since(o),
          PIPE = 0.17, // all six are piped by then
          CLOSE = 0.25,
          HOP = 0.335,
          END = 1.44;
        table(board, o, k);
        bad.scale.setScalar(0.001); // they stay shells, black ones
        coal.visible = burnt;
        coal.position.set(...PLATE);
        food.visible = turned && s >= END;
        clams.visible = !burnt && !food.visible;
        bag.visible = !turned && !burnt && k < 0.2;
        bubbles.visible = drops.visible = turned && !burnt && s < END;
        if (!clams.visible) return;
        if (!turned && k < 0.44) lidUp(p, smooth(HOP - 0.02, HOP + 0.02, k) * (1 - smooth(0.41, 0.44, k)));
        if (turned) lidUp(p, smooth(0, 0.12, s) * (1 - smooth(0.75, 0.95, s)));
        if (bag.visible) {
          const q = clamp(k / PIPE, 0, 0.999) * 6,
            i = q | 0,
            go = i < 5 ? smooth(0.75, 1, q - i) : 0,
            x = (n) => -0.18 + 0.2 * (n % 3),
            z = (n) => (n < 3 ? 0.14 : 0.3);
          bag.position.set(lerp(x(i), x(i + 1), go), 0.1 + wave(go) * 0.05 + smooth(PIPE, 0.2, k) * 0.4, lerp(z(i), z(i + 1), go));
          bag.rotation.set(0.25, 0, -0.3 + sin(t * 9) * 0.04);
          const press = 1 - 0.14 * wave(clamp((q - i) / 0.75, 0, 1));
          bag.scale.set(1.05 / press, 1.05 * press, 1.05 / press);
        }
        clams.children.forEach((g, j) => {
          const [low, mid, top] = g.children,
            [, at, r, ajar] = CLAMS[j];
          let shut = 1, // 0: two halves side by side, 1: one on the other
            open = 0;
          g.visible = true;
          low.scale.setScalar(1);
          top.scale.setScalar(1);
          if (!turned && k < 0.44) {
            const puff = smooth(PIPE, CLOSE, k - j * 0.008),
              hop = clamp((k - HOP - j * 0.025) / 0.06, 0, 1),
              e = smooth(0, 1, hop);
            shut = smooth(0, 1, clamp((k - CLOSE - j * 0.012) / 0.055, 0, 1));
            for (const [m, n] of [[low, j], [top, j + 3]]) {
              const got = smooth(n * PIPE / 6, (n + 0.75) * PIPE / 6, k);
              m.visible = got > 0;
              m.scale.set(0.05 + 0.95 * got, 0.05 + got * lerp(0.4, 1, puff) * (1 + wave(puff) * 0.35), 0.05 + 0.95 * got);
            }
            open = hop > 0 ? 0.5 * Math.abs(sin(hop * 9)) : 0.45 * wave(clamp((k - CLOSE - 0.055 - j * 0.012) / 0.03, 0, 1)); // clap
            g.visible = hop < 1;
            g.position.set(lerp(-0.18 + 0.2 * j, JAR[0], e), lerp(0.043, p.top - 0.12, e) + wave(hop) * 0.42, lerp(0.14, JAR[1], e));
            g.rotation.set(0, 0, 0);
            g.scale.setScalar(0.52 - 0.08 * e);
          } else if (!turned) {
            // one looks out over the rim and shows its pearl
            const peek = smooth(0.44, 0.48, k) * (0.5 + 0.5 * sin(t * 4.4));
            g.visible = j === 2;
            g.position.set(JAR[0] + 0.01, p.top - 0.13 + peek * 0.13, JAR[1] + 0.02);
            g.rotation.set(0.15, 0, sin(t * 2.6) * 0.12);
            g.scale.setScalar(0.5);
            open = 0.75 * peek;
          } else {
            const B = bubbles.children[j],
              s0 = 0.04 + j * 0.17,
              q = clamp((s - s0) / 0.72, 0, 1), // up and over, in its bubble
              fall = clamp((s - s0 - 0.72) / 0.17, 0, 1),
              e = smooth(0.15, 0.95, q),
              big = 0.055 + 0.075 * smooth(0, 0.45, q);
            g.visible = q > 0;
            onPlate(g, at);
            const X = g.position.x,
              Y = g.position.y,
              Z = g.position.z,
              cx = lerp(JAR[0], X, e) + sin(q * 9 + j) * 0.03 * wave(q),
              cy = lerp(p.top - 0.04, 0.6 + j * 0.03, smooth(0, 0.75, q)) + sin(q * 11 + j * 2) * 0.012,
              cz = lerp(JAR[1], Z, e);
            B.visible = q > 0 && q < 1;
            const w = sin(t * 17 + j) * 0.05;
            B.position.set(cx, cy, cz);
            B.scale.set(big * (1 + w), big * (1 - w), big);
            const z = lerp(lerp(0.3, 0.42, q), SMALL, smooth(0, 0.8, fall)),
              after = s - s0 - 0.89,
              sq = after > 0 ? sin(after * 24) * 0.16 * Math.max(0, 1 - after / 0.3) : 0;
            g.position.set(lerp(cx, X, fall), lerp(cy - 0.115 * z, Y, fall * fall), lerp(cz, Z, fall));
            g.rotation.set(r[0] * fall + sin(q * 7) * 0.2 * (1 - fall), r[1] * fall, sin(q * 8 + j) * 0.25 * (1 - fall));
            g.scale.set(z * (1 + sq), z * (1 - sq), z * (1 + sq));
            open = ajar * smooth(0.02, 0.14, after);
            // it pops
            for (let i = 0; i < 6; i++) {
              const d = drops.children[j * 6 + i],
                v = clamp((s - s0 - 0.72) / 0.26, 0, 1),
                a = i * 1.047 + j;
              d.visible = v > 0 && v < 1;
              d.position.set(cx + cos(a) * (0.12 + 0.12 * v), cy + sin(a) * (0.12 + 0.1 * v) - v * v * 0.12, cz + 0.05);
              d.scale.setScalar(1.2 - v);
            }
          }
          // the lower half rolls onto its back, gets its cream, and the other one jumps on top
          low.position.set(0, THICK * shut + wave(shut) * 0.1, 0);
          low.rotation.z = Math.PI * shut;
          mid.visible = shut > 0.45;
          mid.position.set(0, THICK + CREAM / 2, 0);
          mid.scale.setScalar(smooth(0.45, 0.8, shut) || 0.01);
          top.position.set(0, (THICK + CREAM) * shut + wave(shut) * 0.35, lerp(0.16 / 0.52, 0, shut) - HINGE);
          top.rotation.x = -open;
        });
      },
    },
  });
}
