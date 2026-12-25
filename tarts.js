// The tomato tart and the cloud souffle: how they look (FOOD3), and what the oven does for them alone (Kitchen.OWN).
{
  const { group, shape, ball, wave, rod, low } = Cooking.bits,
    { plate, dab, leaf } = BITS,
    G = 'gloss',
    O = [0, 0, 0],
    FLAT = [Math.PI / 2, 0, 0],
    sin = Math.sin,
    cos = Math.cos,
    PLATE = [0.2, 0.012, 0.17], // where the oven's plate waits, and how small everything is there (kitchen.js)
    SMALL = 0.6,
    WINDOW = 0.23, // the middle of the oven's window
    many = (n, draw) => group(...Array.from({ length: n }, (_, i) => draw(i))),
    size = (m, s) => ((m.visible = s > 0.01), m.scale.setScalar(Math.max(0.01, s))),
    // seconds since your tap
    since = (o) => (o.u < 1 ? o.u * 0.95 : 0.95 + o.since);

  // a thing that browns: draw(k, 0) gives it raw and draw(k, 1) golden, in the same shape
  function baking(draw) {
    const m = shape((k) => draw(k, 0)),
      gold = shape((k) => draw(k, 1)),
      hue = m.children[0].geometry.attributes.color,
      a = hue.array.slice(),
      b = gold.children[0].geometry.attributes.color.array.slice();
    gold.children[0].geometry.dispose();
    let done = 0;
    m.userData.bake = (k) => {
      k = Math.round(k * 30) / 30;
      if (k === done) return;
      done = k;
      for (let i = 0; i < a.length; i++) hue.array[i] = lerp(a[i], b[i], k);
      hue.needsUpdate = true;
    };
    return m;
  }

  /* ---------- the tomato tart ---------- */
  const FLUTES = 18,
    fluted = (r, y, deep) => Array.from({ length: FLUTES * 3 }, (_, i) => {
      const a = (i / (FLUTES * 3)) * TAU,
        q = r + (i % 3 ? deep : -deep);
      return [cos(a) * q, y, sin(a) * q];
    }),
    crust = (k, q) => {
      Houses.parts.loft(k, q ? '#e2a052' : '#fbe6bc', [fluted(0.265, 0.05, 0.006), fluted(0.322, 0.142, 0.011), fluted(0.325, 0.162, 0.011), fluted(0.296, 0.164, 0.003), fluted(0.284, 0.12, 0)], G, 0.2);
      low(k, q ? '#ffd673' : '#fff4d2', [0, 0.118, 0], 0.287, 0.03, 1, 24, O, G, 0);
      // the cheese has bubbled up along the rim
      for (let i = 0; i < 9; i++) k.add(GEO.sph(7, 5), q ? (i % 3 ? '#ffe39a' : '#eeae50') : '#fff4d2', [cos(i * 0.7) * 0.268, 0.137, sin(i * 0.7) * 0.268], [0.03, 0.014, 0.03], O, G, 0);
    },
    SKIN = ['#e23a2c', '#f28a22', '#f4c02e'],
    MEAT = ['#ff7a5e', '#ffb850', '#ffe372'],
    JELLY = ['#c92a22', '#e0701a', '#efb428'],
    // one slice, lying flat: skin, flesh, and five pockets of seeds
    slice = (k, c, r) => {
      low(k, SKIN[c], O, r, 0.026, 0.96, 14, O, G, 0);
      low(k, MEAT[c], [0, 0.013, 0], r * 0.86, 0.008, 1, 14, O, G, 0);
      for (let i = 0; i < 5; i++) {
        const a = i * 1.2566 + 0.3;
        k.add(GEO.sph(6, 4), JELLY[c], [cos(a) * r * 0.5, 0.016, sin(a) * r * 0.5], [r * 0.25, 0.006, r * 0.17], [0, -a, 0], G, 0);
        k.add(GEO.sph(4, 3), '#fff3c0', [cos(a) * r * 0.53, 0.021, sin(a) * r * 0.53], [r * 0.09, 0.004, r * 0.05], [0, -a, 0], G, 0);
      }
    },
    // where every slice lies: first the red ones, the orange ones between them, the yellow ones in the middle. [angle, how far out, height, tilt, colour]
    LIE = Array.from({ length: 15 }, (_, i) => (i < 10 ? [((i % 5) * 2 + (i > 4 ? 1 : 0)) * (TAU / 10), 0.188, 0.158, 0.2, i > 4 ? 1 : 0] : [(i - 10) * (TAU / 5) + 0.2, 0.082, 0.186, 0.2, 2])),
    WIDE = [0.09, 0.09, 0.075],
    laid = (k) => {
      for (const [a, r, y, tilt, c] of LIE) {
        k.push(0, 0, 0, -a);
        k.push(r, y, 0, 0, 1, tilt);
        slice(k, c, WIDE[c]);
        k.pop();
        k.pop();
      }
    },
    cherry = (k) => {
      k.add(GEO.sph(12, 8), '#ee3a30', O, [0.048, 0.045, 0.048], O, G, 0.1);
      for (let i = 0; i < 5; i++) k.add(GEO.sph(5, 4), '#5fa94c', [cos(i * 1.257) * 0.018, 0.044, sin(i * 1.257) * 0.018], [0.02, 0.005, 0.008], [0, -i * 1.257, -0.25], G, 0);
      k.cap('#4f8f42', [0.004, 0.058, 0], 0.005, 0.022, [0, 0, -0.3], G);
      dab(k, -0.016, 0.026, 0.034, 0.01, 0.008);
    },
    CHERRIES = [[-0.045, 0.232, 0.03], [0.05, 0.232, 0.024], [0.002, 0.236, -0.05]],
    // basil: x, y, z, which way it points, how big
    BASIL = [[0.05, 0.205, 0.06, -1.1, 1.15], [-0.07, 0.205, 0.05, -2.5, 1.05], [0.07, 0.21, -0.03, 0.5, 1.05], [-0.06, 0.21, -0.04, 2.5, 1.1], [0.01, 0.212, -0.08, 1.5, 0.95]];

  /* ---------- the cloud souffle ---------- */
  const BASE = 0.235, // the cloud sits this high in its cup
    ramekin = (k) => {
      const ring = (r, y, deep) => Array.from({ length: 48 }, (_, i) => {
        const a = (i / 48) * TAU,
          q = r + (i % 2 ? deep : -deep);
        return [cos(a) * q, y, sin(a) * q];
      });
      Houses.parts.loft(k, '#79b8dc', [ring(0.165, 0.045, 0), ring(0.182, 0.06, 0.004), ring(0.2, 0.205, 0.005), ring(0.205, 0.215, 0), ring(0.21, 0.25, 0), ring(0.19, 0.25, 0), ring(0.175, 0.12, 0)], G, 0.2);
      k.t('#ffffff', [0, 0.237, 0], 0.207, 0.075, TAU, FLAT, G);
      k.t('#ffffff', [0, 0.06, 0], 0.182, 0.045, TAU, FLAT, G);
    },
    // its puffs: x, y, z and size. Low ones hang over the rim, high ones make a tower
    PUFFS = [
      [0, 0.02, 0, 0.19, 0.1, 0.19],
      [0, 0.13, 0.03, 0.225, 0.145, 0.19],
      [-0.215, 0.105, 0.02, 0.115, 0.1, 0.12], [0.225, 0.095, 0.01, 0.105, 0.09, 0.115],
      [-0.13, 0.06, 0.13, 0.11, 0.062, 0.085], [0.135, 0.058, 0.125, 0.105, 0.06, 0.085],
      [-0.12, 0.1, -0.12, 0.12, 0.1, 0.1], [0.11, 0.1, -0.12, 0.125, 0.1, 0.1],
      [-0.125, 0.215, -0.01, 0.125, 0.105, 0.12], [0.145, 0.19, -0.01, 0.105, 0.09, 0.11], [0.02, 0.27, -0.015, 0.145, 0.12, 0.13],
    ],
    // it lies on the saucer
    spoon = (b) => {
      rod(b, '#f0c050', [[0.2, 0.1, 0.3], [0.3, 0.105, 0.2], [0.37, 0.12, 0.08]], [0.013, 0.01, 0.014], 6);
      b.add(GEO.sph(10, 6), '#f0c050', [0.165, 0.098, 0.33], [0.05, 0.014, 0.034], [0, 0.75, 0], G, 0);
    },
    WHITE = col('#fffbee'),
    CREAM = col('#fff0cc'),
    TOAST = col('#eba94e'),
    // q 0 white, 1 baked: the tops are golden, the sides stay creamy
    cloud = (k, q) => {
      for (const [x, y, z, a, b, c] of PUFFS) k.add(GEO.sph(14, 9), '#ffffff', [x, y, z], [a, b, c], O, 'lit', 0);
      const { c, n } = k.b.lit;
      for (let i = 0; i < c.length; i += 3) {
        const up = smooth(0.1, 0.95, n[i + 1]) * 0.95 * q;
        for (const [d, w] of [[0, 'r'], [1, 'g'], [2, 'b']]) c[i + d] = lerp(lerp(WHITE[w], CREAM[w], q), TOAST[w], up) * (1 - 0.1 * smooth(0, -1, n[i + 1]));
      }
      // it is fast asleep: closed eyes on the skin of the big puff
      const [, my, mz, a, b, c1] = PUFFS[1],
        on = (x, y) => [x, y, mz + c1 * Math.sqrt(1 - (x / a) ** 2 - ((y - my) / b) ** 2) + 0.002];
      for (const s of [-1, 1]) {
        k.tube('#6b4a3a', Array.from({ length: 5 }, (_, i) => on(s * 0.066 + cos(Math.PI * (1 + i / 4)) * 0.027, 0.158 + sin(Math.PI * (1 + i / 4)) * 0.021)), 0.007, 'lit');
        k.add(GEO.sph(8, 6), '#ff9a94', on(s * 0.115, 0.12), [0.026, 0.016, 0.01], [0, s * 0.6, 0], 'lit', 0);
      }
      k.tube('#6b4a3a', [on(-0.017, 0.128), on(0, 0.118), on(0.017, 0.128)], 0.006, 'lit');
    },
    // icing sugar, only where snow would lie
    sugar = (k) => {
      for (const [x, y, z, a, b] of [[0.02, 0.377, -0.01, 0.105, 0.024], [-0.135, 0.306, 0, 0.078, 0.022], [0.155, 0.268, 0, 0.066, 0.02], [-0.23, 0.191, 0.03, 0.07, 0.02], [0.24, 0.172, 0.02, 0.062, 0.019]]) k.add(GEO.sph(10, 6), '#ffffff', [x, y, z], [a, b, a * 0.95], [0, 0, -x * 1.6], 'lit', 0);
      const r = rng(8);
      for (let i = 0; i < 18; i++) {
        const [x, y, z, a, b, c] = PUFFS[8 + (i % 3)],
          q = r() * TAU,
          e = 0.75 + r() * 0.5;
        k.add(GEO.sph(4, 3), '#ffffff', [x + cos(q) * sin(e) * a, y + cos(e) * b, z + sin(q) * sin(e) * c], 0.008, O, 'lit', 0);
      }
    };

  Object.assign(FOOD3, {
    tart(k, b) {
      // slices of red, orange and yellow lie round like the petals of a flower
      plate(b, '#fff8ea', '#6f9a5c', 0.41);
      crust(k, 1);
      laid(k);
      for (const [x, y, z] of CHERRIES) {
        k.push(x, y, z, x * 20);
        cherry(k);
        k.pop();
      }
      for (const [x, y, z, a, s] of BASIL) leaf(k, x, y, z, a, s, '#4fa350');
    },
    souffle(k, b) {
      // it has risen so high that it is nearly a cloud
      plate(b, '#fff8ea', '#f0b84a', 0.4);
      ramekin(b);
      spoon(b);
      k.push(0, BASE, 0);
      cloud(k, 1);
      sugar(k);
      k.pop();
    },
  });

  /* ---------- at the oven ---------- */
  const board = () => shape((k) => {
      k.lo('#c98f66', [0, 0.03, 0.2], 0.88, 0.045, 0.36, 0.02);
      k.lo('#dba67a', [0, 0.05, 0.2], 0.82, 0.014, 0.31, 0.007);
    }),
    // the board goes when the oven is shut; true while it is there
    clear = (b, k, turned) => {
      const away = turned ? 1 : smooth(0.4, 0.46, k);
      b.visible = away < 1;
      b.position.y = -0.1 * away;
      b.scale.setScalar(1 - 0.3 * away);
      return away;
    };

  // the tart on the board: where, how it leans, and how small it is
  const AT = [0.16, 0.05, 0.22],
    LEAN = 0.42,
    BIT = 0.6,
    SPOT = [-0.2, 0.135, 0.24], // where tomatoes are cut
    REST = [[-0.2, 0.24], [-0.35, 0.29], [-0.34, 0.13]],
    // the spot, seen from the leaning tart
    FROM = (() => {
      const [x, y, z] = SPOT.map((v, i) => (v - AT[i]) / BIT);
      return [x, y * cos(LEAN) + z * sin(LEAN), z * cos(LEAN) - y * sin(LEAN)];
    })(),
    CUT = 0.055, // the first cut, and from one to the next
    NEXT = 0.0145;

  Kitchen.OWN.tart = {
    make() {
      const one = [0, 1, 2].map((c) => shape((k) => slice(k, c, WIDE[c]))),
        slices = many(15, (i) => one[LIE[i][4]].clone()),
        red = shape(cherry),
        green = shape((k) => leaf(k, 0, 0, 0, 0, 1, '#4fa350')),
        shell = baking(crust),
        all = shape(laid),
        cherries = many(3, () => red.clone()),
        basil = many(5, () => green.clone()),
        tart = group(shell, all, slices, cherries, basil);
      tart.userData = { shell, all, slices, cherries, basil };
      for (const m of [...slices.children, ...basil.children]) m.rotation.order = 'YXZ';
      return {
        board: board(),
        tart,
        whole: many(3, (c) => shape((k) => {
          k.add(GEO.sph(14, 9), SKIN[c], O, [0.08, 0.07, 0.08], O, G, 0.12);
          for (let i = 0; i < 5; i++) k.add(GEO.sph(5, 4), '#5fa94c', [cos(i * 1.257) * 0.03, 0.066, sin(i * 1.257) * 0.03], [0.034, 0.007, 0.013], [0, -i * 1.257, -0.25], G, 0);
          dab(k, -0.03, 0.036, 0.058, 0.017, 0.012);
        })),
        knife: shape((k) => {
          // its blade points at the oven and cuts downwards
          k.lo('#dfe9ee', [0, 0.03, -0.05], 0.008, 0.06, 0.2, 0.004, O, G, 0);
          k.cap('#4a7fa8', [0, 0.045, 0.11], 0.018, 0.09, FLAT, G);
        }),
      };
    },
    move({ board, tart, whole, knife }, p, o) {
      const { k, t, turned, burnt, food } = o,
        { shell, all, slices, cherries, basil } = tart.userData,
        s = since(o),
        DONE = 1.95,
        away = clear(board, k, turned);
      o.f.visible = away > 0;
      if (!turned) o.f.scale.setScalar(SMALL * Math.max(0.01, away));
      food.visible = turned && s >= DONE;
      if (food.visible) {
        const w = Math.min(1, (s - DONE) / 0.4),
          q = wave(w) * 0.07;
        food.position.set(0, 0, 0);
        food.rotation.set(0, 0, 0);
        food.scale.set(1 + q, 1 - q * sin(w * 9), 1 + q);
      }
      tart.visible = !burnt && !food.visible;
      whole.visible = knife.visible = !turned && !burnt && k < 0.36;
      if (!tart.visible) return;
      shell.userData.bake(turned ? 1 : smooth(0.42, 0.62, k));
      cherries.visible = basil.visible = turned;
      const cutting = !turned && k < 0.32,
        // the slices stand up and turn over, one after the other, all the way round
        round = turned ? (s - 0.62) / 0.75 : -1,
        busy = round > 0 && round < 1;
      slices.visible = cutting || busy;
      all.visible = !slices.visible;
      if (!turned) {
        const c = smooth(0.32, 0.41, k),
          eager = smooth(0.42, 0.48, k),
          pop = smooth(0, 0.03, k);
        tart.position.set(lerp(AT[0], 0, c), lerp(AT[1], WINDOW + Math.abs(sin(t * 7)) * 0.01 * eager, c) + wave(c) * 0.2, lerp(AT[2], p.F + 0.016, c));
        tart.rotation.set(lerp(LEAN, Math.PI / 2, c), 0, 0);
        // behind the glass it stands on its edge and turns like a wheel
        const z = lerp(BIT * pop, 0.385 + sin(t * 5) * 0.008 * eager, c);
        tart.scale.set(Math.max(0.01, z), Math.max(0.01, lerp(z, 0.11, c)), Math.max(0.01, z));
        for (const m of [shell, all]) m.rotation.y = c * 0.6 + Math.max(0, k - 0.41) * 5;
        p.door.rotation.x = Math.max(p.door.rotation.x, smooth(0.29, 0.34, k) * (1 - smooth(0.4, 0.43, k)) * 1.45);
      } else {
        // out it slides and settles on its plate
        const out = smooth(0, 0.24, s),
          fly = smooth(0.18, 0.55, s),
          land = s > 0.55 ? Math.max(0, 1 - (s - 0.55) / 0.25) : 0,
          z = lerp(0.385, SMALL, out);
        tart.position.set(lerp(0, PLATE[0], fly), lerp(WINDOW, PLATE[1], fly) + wave(fly) * 0.3 + 0.12 * out * (1 - fly), lerp(p.F + 0.016, lerp(0.24, PLATE[2], fly), out));
        tart.rotation.set((Math.PI / 2) * (1 - fly), 0, 0);
        tart.scale.set(z, lerp(0.11, SMALL, out) * (1 - 0.2 * sin(land * 9) * land), z);
        for (const m of [shell, all]) m.rotation.y = 0;
        p.door.rotation.x *= 1 - smooth(0.12, 0.3, s); // shut behind it
      }
      if (slices.visible)
        for (let i = 0; i < 15; i++) {
          const m = slices.children[i],
            [a, r, y, tilt] = LIE[i];
          if (cutting) {
            // off the tomato, over in a bow, and down in its place
            const q = clamp((k - CUT - i * NEXT) / 0.05, 0, 1),
              e = 1 - (1 - q) ** 1.6;
            m.visible = q > 0;
            m.position.set(lerp(FROM[0], cos(a) * r, e), lerp(FROM[1], y, e) + wave(q) * 0.34, lerp(FROM[2], sin(a) * r, e));
            m.rotation.set(tilt + (1 - e) * TAU, -a * e, (1 - e) * 1.57);
          } else {
            const q = clamp((round * 1.45 - (a / TAU) * 0.9 - (i > 9 ? 0.12 : 0)) / 0.42, 0, 1),
              e = smooth(0, 1, q);
            m.visible = true;
            m.position.set(cos(a) * r * (1 + wave(q) * 0.12), y + wave(q) * 0.26, sin(a) * r * (1 + wave(q) * 0.12));
            m.rotation.set(tilt + e * TAU, -a, 0);
          }
        }
      if (turned) {
        // three little tomatoes hop on, and basil comes sailing down
        for (let i = 0; i < 3; i++) {
          const m = cherries.children[i],
            q = clamp((s - 1.18 - i * 0.1) / 0.32, 0, 1),
            [x, y, z] = CHERRIES[i];
          m.visible = q > 0;
          m.position.set(x, y + (1 - q * q) * 0.6 + (q === 1 ? wave(clamp((s - 1.5 - i * 0.1) / 0.18, 0, 1)) * 0.05 : 0), z);
          m.rotation.y = x * 20;
        }
        for (let i = 0; i < 5; i++) {
          const m = basil.children[i],
            q = clamp((s - 1.22 - i * 0.07) / 0.45, 0, 1),
            [x, y, z, a, z1] = BASIL[i],
            air = 1 - q;
          m.visible = q > 0;
          m.position.set(x + sin(q * 8 + i) * 0.13 * air, y + air * 0.75, z + cos(q * 7 + i) * 0.08 * air);
          m.rotation.set(sin(q * 9 + i) * 0.7 * air, a + air * 2.5, cos(q * 8 + i) * 0.6 * air);
          m.scale.setScalar(z1);
        }
        return;
      }
      if (!whole.visible) return;
      // three tomatoes drop in; each comes to the knife in turn and gets thinner with every cut
      const at = (k - CUT) / NEXT, // how many cuts so far
        now = Math.min(2, Math.max(0, Math.floor(at / 5)));
      for (let c = 0; c < 3; c++) {
        const m = whole.children[c],
          roll = smooth(-0.01 + c * 0.008, 0.045 + c * 0.008, k),
          mine = c ? smooth(c * 5 - 1.6, c * 5, at) : 1,
          left = 1 - clamp((at - c * 5) / 5, 0, 1),
          cut = left < 1;
        m.visible = left > 0.02;
        m.position.set(lerp(REST[c][0], SPOT[0] - 0.08 * (1 - left), mine), 0.125 + wave(mine) * 0.06 * (c ? 1 : 0) + (1 - roll ** 2) * 0.35 + wave(smooth(0.045 + c * 0.008, 0.075 + c * 0.008, k)) * 0.05 * (c ? 1 : 0), lerp(REST[c][1], SPOT[2], mine));
        m.rotation.z = cut ? 0 : (1 - roll) * 1.5;
        m.scale.set(Math.max(0.05, left) * Math.max(0.05, roll), Math.max(0.05, roll), Math.max(0.05, roll));
      }
      const chop = at > 0 && at < 15 ? Math.abs(sin(at * Math.PI)) : 1,
        gone = smooth(15, 17.5, at);
      size(knife, smooth(0.015, 0.04, k) * (1 - gone));
      knife.position.set(SPOT[0] + 0.07 - 0.13 * clamp((at - now * 5) / 5, 0, 1), 0.065 + chop * 0.1 + gone * 0.2, SPOT[2] + 0.04);
      knife.rotation.x = -0.22 * chop;
    },
  };

  const CUP = [0.2, 0.2], // where the souffle's cup stands on the board, and the bowl
    BOWL = [-0.2, 0.2];
  Kitchen.OWN.souffle = {
    make() {
      const top = baking(cloud),
        snow = shape(sugar),
        lid = group(top, snow),
        dish = group(shape(ramekin), lid);
      dish.userData = { top, snow, lid };
      const dot = shape((k) => k.add(GEO.sph(5, 4), '#ffffff', O, 0.012, O, G, 0)),
        blob = shape((k) => (k.add(GEO.sph(10, 7), '#fffbee', O, [0.07, 0.055, 0.065], O, G, 0), k.add(GEO.sph(8, 6), '#fffbee', [0.03, 0.045, 0], [0.04, 0.04, 0.04], O, G, 0)));
      return {
        board: board(),
        dish,
        saucer: shape((k) => (plate(k, '#fff8ea', '#f0b84a', 0.4), spoon(k))),
        bowl: shape((k) => {
          k.lathe('#e0935c', [[0, 0], [0.07, 0], [0.12, 0.04], [0.155, 0.13], [0.165, 0.135], [0.145, 0.135], [0.11, 0.05], [0, 0.02]], O, 1, G);
          k.t('#f6c08c', [0, 0.136, 0], 0.157, 0.06, TAU, FLAT, G);
        }),
        foam: shape((k) => {
          low(k, '#fffbee', [0, 0, 0], 0.142, 0.02, 1, 18, O, G, 0);
          for (let i = 0; i < 6; i++) k.add(GEO.sph(8, 6), '#fffbee', [cos(i * 1.047) * 0.08, 0.02, sin(i * 1.047) * 0.08], [0.058, 0.045, 0.058], O, G, 0);
          k.add(GEO.sph(8, 6), '#fffbee', [0, 0.05, 0], [0.07, 0.06, 0.07], O, G, 0);
          k.k('#fffbee', [0.012, 0.12, 0], 0.035, 0.06, [0, 0, -0.35], G);
        }),
        whisk: shape((k) => {
          k.cap('#4a7fa8', [0, 0.31, 0], 0.018, 0.13, O, G);
          for (let i = 0; i < 3; i++) k.add(GEO.tor(0.07, TAU, 14), '#c3ced4', [0, 0.115, 0], [0.05, 0.115, 0.05], [0, i * 1.047, 0], G, 0);
        }),
        blobs: many(3, () => blob.clone()),
        steam: many(3, () => blob.clone()),
        // a small cloud of its own, that snows sugar
        cloudlet: shape((k) => {
          for (const [x, y, r] of [[0, 0, 0.085], [-0.09, -0.015, 0.06], [0.09, -0.015, 0.062], [0.035, 0.05, 0.06], [-0.04, 0.045, 0.055]]) k.add(GEO.sph(10, 7), '#eef6fc', [x, y, 0], [r, r * 0.8, r * 0.8], O, G, 0.12);
        }),
        flakes: many(10, () => dot.clone()),
      };
    },
    move({ board, dish, saucer, bowl, foam, whisk, blobs, steam, cloudlet, flakes }, p, o) {
      const { k, t, turned, burnt, food } = o,
        { top, snow, lid } = dish.userData,
        s = since(o),
        DONE = 1.9,
        away = clear(board, k, turned),
        there = turned && s >= DONE;
      o.f.visible = there || burnt;
      food.visible = there;
      if (there) {
        const w = Math.min(1, (s - DONE) / 0.5),
          q = wave(w) * 0.05;
        food.position.set(0, 0, 0);
        food.rotation.set(0, 0, 0);
        food.scale.set(1 + q * sin(w * 9), 1 - q * sin(w * 9), 1 + q * sin(w * 9));
      }
      dish.visible = !burnt && !there;
      size(saucer, burnt || there ? 0 : SMALL * away);
      saucer.position.set(PLATE[0], PLATE[1], PLATE[2]);
      const mix = !turned && !burnt && k < 0.36;
      bowl.visible = foam.visible = whisk.visible = blobs.visible = mix;
      const hot = !turned && !burnt ? smooth(0.44, 0.5, k) : 0;
      steam.visible = hot > 0;
      cloudlet.visible = flakes.visible = turned && !burnt && s > 1.02 && !there;
      if (!dish.visible) return;
      top.userData.bake(turned ? 1 : smooth(0.42, 0.72, k));
      size(snow, turned ? smooth(1.25, 1.75, s) : 0);
      if (!turned) {
        const c = smooth(0.32, 0.41, k),
          pop = smooth(0, 0.03, k),
          fill = 0.34 * smooth(0.19, 0.3, k),
          // it breathes in and out, and with every breath it is taller
          rise = fill + smooth(0.42, 0.52, k) * (0.6 + sin(t * 3.4) * 0.05),
          z = lerp(SMALL * pop, 0.5, c);
        dish.position.set(lerp(CUP[0], 0, c), lerp(0.03, 0.062, c) + wave(c) * 0.24, lerp(CUP[1], p.F + 0.024, c));
        dish.rotation.set(0, 0, sin(c * 9) * 0.1 * (1 - c));
        dish.scale.set(Math.max(0.01, z), Math.max(0.01, z), Math.max(0.01, lerp(z, 0.13, c)));
        lid.visible = fill > 0.01;
        lid.position.y = BASE - 0.05 * (1 - rise);
        lid.scale.set(0.72 + 0.28 * Math.min(1, rise), Math.max(0.05, rise), 0.72 + 0.28 * Math.min(1, rise));
        p.door.rotation.x = Math.max(p.door.rotation.x, smooth(0.29, 0.34, k) * (1 - smooth(0.4, 0.43, k)) * 1.45);
      } else {
        // it is so light that it floats: out, up, and slowly down again
        const out = smooth(0, 0.25, s),
          up = smooth(0.15, 0.6, s),
          down = smooth(0.68, 1.08, s),
          air = up * (1 - down),
          land = s > 1.08 ? Math.max(0, 1 - (s - 1.08) / 0.4) : 0,
          puff = 1 + 0.42 * air,
          z = lerp(0.5, SMALL, out);
        dish.position.set(lerp(0, PLATE[0], smooth(0.2, 0.75, s)) + sin(s * 6) * 0.05 * air, lerp(lerp(0.062, 0.1, out), PLATE[1], down) + 0.44 * air, lerp(p.F + 0.024, lerp(0.27, PLATE[2], up), out));
        dish.rotation.set(0, sin(s * 4) * 0.3 * air, sin(s * 7) * 0.14 * air);
        dish.scale.set(z, z, lerp(0.13, SMALL, out));
        lid.visible = true;
        lid.position.y = BASE;
        const w = land * sin(land * 11) * 0.16;
        lid.scale.set(puff + w, puff - w * 1.4, puff + w);
        p.door.rotation.x *= 1 - smooth(0.12, 0.3, s);
      }
      if (hot) {
        // little clouds get out over the top of the oven
        for (let i = 0; i < 3; i++) {
          const m = steam.children[i],
            q = (t * 0.45 + i / 3) % 1;
          m.position.set((i - 1) * 0.17 + sin(t * 2 + i * 2) * 0.03, 0.56 + q * 0.3, p.F - 0.05);
          size(m, hot * wave(q) * 0.85);
        }
      }
      if (mix) {
        const beat = smooth(0.02, 0.05, k) * (1 - smooth(0.16, 0.19, k)),
          bye = 1 - smooth(0.3, 0.35, k),
          stiff = smooth(0.03, 0.16, k),
          less = 1 - 0.85 * smooth(0.18, 0.29, k),
          in1 = smooth(0, 0.025, k);
        size(bowl, in1 * bye);
        bowl.position.set(BOWL[0] + sin(t * 31) * 0.006 * beat, 0.055, BOWL[1]);
        bowl.rotation.z = sin(t * 23) * 0.04 * beat;
        size(foam, in1 * bye);
        foam.position.set(bowl.position.x, 0.055 + 0.05 + 0.08 * stiff * less, BOWL[1]);
        foam.scale.y = Math.max(0.05, (0.2 + 1.1 * stiff) * less * bye * in1);
        foam.scale.x = foam.scale.z = Math.max(0.01, (0.78 + 0.2 * stiff * less) * bye * in1);
        foam.rotation.y = t * 5 * beat;
        // the whisk whirls round, and then flies off
        const off = smooth(0.17, 0.23, k);
        size(whisk, in1 * (1 - off));
        whisk.position.set(BOWL[0] + cos(t * 17) * 0.05 * beat, 0.09 + off * 0.35, BOWL[1] + sin(t * 17) * 0.045 * beat);
        whisk.rotation.set(sin(t * 17) * 0.25 * beat, t * 9, -cos(t * 17) * 0.25 * beat);
        for (let i = 0; i < 3; i++) {
          const m = blobs.children[i],
            q = clamp((k - 0.185 - i * 0.03) / 0.055, 0, 1);
          m.visible = q > 0 && q < 1;
          m.position.set(lerp(BOWL[0], CUP[0], q), lerp(0.2, 0.19, q) + wave(q) * 0.26, 0.2);
          m.rotation.z = -q * 5;
          m.scale.setScalar(1 + 0.25 * wave(q));
        }
      }
      if (cloudlet.visible) {
        const on = smooth(1.02, 1.18, s) * (1 - smooth(1.75, 1.88, s));
        size(cloudlet, on);
        cloudlet.position.set(PLATE[0] + sin(s * 8) * 0.05, 0.62 + sin(s * 11) * 0.012, PLATE[2]);
        for (let i = 0; i < 10; i++) {
          const m = flakes.children[i],
            q = (s * 1.9 + i * 0.37) % 1;
          m.position.set(cloudlet.position.x + sin(i * 2.4) * 0.11 + sin(q * 7 + i) * 0.012, lerp(0.58, 0.3, q), PLATE[2] + cos(i * 2.4) * 0.06);
          m.visible = on > 0.7 && s > 1.15;
        }
      }
    },
  };
}
