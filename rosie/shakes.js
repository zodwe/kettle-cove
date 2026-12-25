// Two more drinks from the blender, as in brews.js: how they look (FOOD3) and what each does by itself while the blender works (Kitchen.OWN).
{
  const { group, shape, ball } = Cooking.bits,
    { plate, dab, leaf, berry } = BITS,
    G = 'gloss',
    O = [0, 0, 0],
    FLAT = [Math.PI / 2, 0, 0],
    sin = Math.sin,
    cos = Math.cos,
    CUP = [0.2, 0.012, 0.17], // where the glass waits (PLATE in kitchen.js), and how small it is there
    SMALL = 0.6,
    Z = new THREE.Vector3(0, 0, 1),
    many = (n, draw) => group(...Array.from({ length: n }, (_, i) => shape((k) => draw(k, i)))),
    // a part of the drink at its place in the glass, s: how big, h: as wide as high, or not
    inCup = (m, x, y, z, s = 1, h = 1) => (m.position.set(CUP[0] + x * SMALL, CUP[1] + y * SMALL, CUP[2] + z * SMALL), m.scale.set(SMALL * s, SMALL * s * h, SMALL * s)),
    // something inside the jug goes where the jug goes
    inJug = (m, cup, x, y, z) => (m.position.set(x, y, z).applyAxisAngle(Z, cup.rotation.z).add(cup.position), (m.rotation.z = cup.rotation.z)),
    pop = (q) => (q <= 0 ? 0 : q >= 1 ? 1 : 1 + 2.2 * (q - 1) ** 3 + 1.2 * (q - 1) ** 2), // it springs a little past its size
    openLid = (p, q) => (p.lid.position.set(p.lid.position.x - q * 0.15, p.lid.position.y + q * 0.19, p.lid.position.z - q * 0.08), (p.lid.rotation.z += q * 0.9));

  /* ---------- strawberry shake: a tall fluted glass, syrup down the inside, cream and a berry ---------- */
  const FOOT = 0.15, // where the shake begins in its glass, and where it ends
    FULL = 0.46,
    PINK = '#f8a2b8',
    wide = (y) => 0.098 + 0.082 * ((y - FOOT) / (FULL - FOOT)) ** 0.8,
    shakeBody = (k) => {
      k.lathe(PINK, [[0, 0], [0.098, 0], [wide(0.22), 0.07], [wide(0.32), 0.17], [wide(FULL), FULL - FOOT], [0, FULL - FOOT]], O, 1, G);
      for (let i = 0; i < 9; i++) {
        // syrup, no two runs alike
        const a = i * 0.698 + 0.35,
          l = 0.065 + ((i * 5) % 4) * 0.026,
          y = FULL - FOOT - l,
          r = wide(FULL - l);
        k.e('#e2405c', [sin(a) * r, y, cos(a) * r], [0.03, l, 0.012], [0.24, a, 0, 'YXZ'], G, 0);
      }
    },
    CREAM = [[0, 0.175, 0.05], [0.06, 0.135, 0.046], [0.115, 0.095, 0.042], [0.163, 0.055, 0.036]],
    creamRing = (k, i) => {
      const [, r, h] = CREAM[i];
      k.add(GEO.sph(14, 7), '#fffaf0', O, [r, h, r], [0.13, 0, 0.1], G, 0.12);
      for (let n = 0; n < 5 - i; n++) k.e('#ffe9ea', [cos(n * 1.4 + i) * r * 0.86, 0.004, sin(n * 1.4 + i) * r * 0.86], [0.026, 0.014, 0.02], [0, -n * 1.4 - i, 0.3], G, 0);
    },
    TOP = 0.72, // the berry on top
    shakeTrim = (k) => {
      for (let i = 0; i < 5; i++) k.c(i % 2 ? '#fffaf0' : '#e8485f', [0.09 + i * 0.022, 0.5 + i * 0.066, -0.08], 0.022, 0.07, 1, [0, 0, -0.32], G, 0);
      // a rolled wafer
      k.push(-0.115, 0.6, -0.04, 0, 1, 0, 0.36);
      k.c('#e6b06a', O, 0.032, 0.28, 1, O, G);
      for (let i = 0; i < 4; i++) k.t('#c98a4c', [0, -0.09 + i * 0.066, 0], [0.03, 0.036, 0.03], 0.14, TAU, [Math.PI / 2 + 0.5, 0, 0], G);
      k.c('#8a4f2c', [0, 0.141, 0], 0.017, 0.004, 1, O, G, 0);
      k.pop();
    };

  /* ---------- coconut cooler: the sea in half a coconut, under a paper umbrella ---------- */
  const NUT = '#9a6240',
    RIM = 0.37,
    husk = (k, up) => {
      // up: the lid of the nut, open side down; else the half you drink from
      const y = (h) => (up ? RIM - h : h);
      const P = up ? [[0.275, 0], [0.262, 0.07], [0.2, 0.15], [0.1, 0.195], [0, 0.205]] : [[0, 0.025], [0.12, 0.035], [0.22, 0.085], [0.285, 0.18], [0.298, 0.26], [0.275, RIM]];
      k.lathe(NUT, P, O, 1, 'lit');
      for (let i = 0; i < 22; i++) {
        const a = i * 2.4,
          h = up ? 0.03 + ((i * 7) % 10) * 0.013 : 0.09 + ((i * 7) % 10) * 0.02,
          r = up ? 0.273 - (h / 0.205) ** 2 * 0.15 : 0.297 - ((0.27 - h) / 0.27) ** 2 * 0.16;
        if (!up && cos(a) > 0.8 && h > 0.12) continue; // not across its face
        k.e(i % 3 ? '#b98358' : '#7d4c30', [sin(a) * r, h, cos(a) * r], [0.008, 0.042, 0.01], [up ? -0.7 : (0.27 - h) * 2.2, a, 0.25 - (i % 3) * 0.2], 'lit', 0);
      }
      k.t('#fffaf0', [0, y(RIM), 0], 0.262, 0.09, TAU, FLAT, G);
      if (up) k.c('#fff6e6', [0, 0.008, 0], 0.25, 0.012, 1, O, G, 0);
      else k.c('#fff6e6', [0, RIM - 0.045, 0], 0.25, 0.012, 1, O, G, 0);
    },
    SEA = 0.362,
    sea = (k) => {
      k.c('#7fd8d2', O, 0.244, 0.02, 1, O, G, 0);
      k.t('#d8f6f0', [0, 0.008, 0], 0.2, 0.09, 4.9, [Math.PI / 2, 0, 0.6], G);
      k.t('#ffffff', [0, 0.01, 0], 0.115, 0.11, 4.6, [Math.PI / 2, 0, 2.4], G);
      k.e('#ffffff', [0.02, 0.01, 0.01], [0.04, 0.012, 0.034], O, G, 0);
    },
    canopy = (k) => {
      // a paper umbrella, its stick stands on 0
      k.cap('#e6c48c', [0, 0.15, 0], 0.01, 0.3, O, G);
      for (let i = 0; i < 8; i++) {
        k.add(new THREE.ConeGeometry(0.2, 0.1, 3, 1, false, (i / 8) * TAU, TAU / 8), i % 2 ? '#fff3dc' : '#f2708c', [0, 0.29, 0], 1, O, G, 0.05);
        const a = ((i + 0.5) / 8) * TAU;
        k.e(i % 2 ? '#f2708c' : '#fff3dc', [sin(a) * 0.176, 0.246, cos(a) * 0.176], [0.03, 0.012, 0.016], [0, a, 0], G, 0);
      }
      k.s('#f2c25a', [0, 0.35, 0], 0.02, O, G, 0);
    },
    SHADE = [0.1, 0.36, -0.07], // where the umbrella stands
    LEAN = [-0.12, 0, -0.3],
    coolTrim = (k) => {
      // ice, a slice of lime on the rim, a flower, a green straw
      for (const [x, z, a] of [[-0.03, 0.12, 0.4], [0.09, 0.07, 1.1]]) k.x('#eefcff', [x, 0.385, z], 0.085, 0.08, 0.085, 0.018, [0.3, a, 0.25], G);
      k.push(-0.235, 0.4, 0.1, -0.55, 1, 0, 0.12);
      k.c('#6fbf4e', O, 0.09, 0.024, 1, FLAT, G, 0);
      k.c('#f1fbd0', O, 0.077, 0.029, 1, FLAT, G, 0);
      for (let i = 0; i < 6; i++) for (const s of [-1, 1]) k.e('#b5e070', [cos(i * 1.047) * 0.044, sin(i * 1.047) * 0.044, s * 0.014], [0.028, 0.016, 0.004], [0, 0, i * 1.047], G, 0);
      k.pop();
      for (let i = 0; i < 5; i++) k.c(i % 2 ? '#a6d77e' : '#7fc05e', [-0.1 - i * 0.018, 0.37 + i * 0.066, -0.08], 0.02, 0.07, 1, [0, 0, 0.27], G, 0);
      k.push(0.215, 0.39, 0.16, 0.7, 1.1, 0.75);
      for (let i = 0; i < 5; i++) k.push(0, 0, 0, i * 1.257, 1, 0, 0.32), k.e('#ffd45e', [0.052, 0, 0], [0.055, 0.012, 0.04], O, G, 0), k.e('#ff9a5c', [0.022, 0.009, 0], [0.026, 0.008, 0.014], O, G, 0), k.pop();
      k.s('#fff6c8', [0, 0.03, 0], [0.014, 0.026, 0.014], O, G, 0);
      k.pop();
    },
    // a small scallop
    scallop = (k) => {
      for (let i = -3; i < 4; i++) k.e(i % 2 ? '#ffd9c8' : '#ffb79e', [sin(i * 0.3) * 0.042, 0.012, 0.012 - cos(i * 0.3) * 0.042], [0.0175, 0.02, 0.05], [0, -i * 0.3, 0], G);
      k.e('#ffb79e', [0, 0.01, 0.022], [0.034, 0.014, 0.014], O, G, 0);
    };

  Object.assign(FOOD3, {
    shake(k, b) {
      plate(b, '#fff8ee', '#f08aa2', 0.29);
      b.lathe('#e6f6fa', [[0, 0.03], [0.135, 0.03], [0.14, 0.05], [0.05, 0.075], [0.045, 0.105], [0.1, 0.14], [0.102, FOOT]], O, 1, G);
      for (let i = 0; i < 9; i++) {
        // the flutes of the glass
        const a = i * 0.698;
        for (const [y0, y1] of [[FOOT - 0.005, 0.3], [0.3, FULL + 0.01]]) {
          const r0 = wide(Math.max(FOOT, y0)) + 0.002,
            r1 = wide(Math.min(FULL, y1)) + 0.002,
            q = Math.atan2(r1 - r0, y1 - y0);
          b.push(0, 0, 0, a);
          b.cap('#e9f8fb', [0, (y0 + y1) / 2, (r0 + r1) / 2], 0.0085, y1 - y0, [q, 0, 0], G);
          b.pop();
        }
      }
      b.t('#f3fcfd', [0, FULL + 0.012, 0], 0.187, 0.06, TAU, FLAT, G);
      k.push(0, FOOT, 0);
      shakeBody(k);
      k.pop();
      CREAM.forEach(([y], i) => (k.push(0, FULL + 0.035 + y, 0, i * 1.3), creamRing(k, i), k.pop()));
      shakeTrim(k);
      berry(k, 0.012, TOP, 0.01, 0.078);
      berry(k, 0.2, 0.1, 0.13, 0.062);
      leaf(k, 0.13, 0.07, 0.19, 2.2, 0.8);
      dab(k, -0.07, 0.56, 0.13, 0.03, 0.012, [0, -0.4, 0.2]);
    },
    coconut(k, b) {
      // it stands in a ring of plaited straw; the three marks every coconut has are its face
      b.t('#e6c98a', [0, 0.035, 0], 0.2, 0.17, TAU, FLAT, 'lit');
      for (let i = 0; i < 14; i++) b.e(i % 2 ? '#f4dfa8' : '#cfa962', [sin(i * 0.449) * 0.205, 0.048, cos(i * 0.449) * 0.205], [0.04, 0.026, 0.026], [0, i * 0.449 + 0.5, 0], 'lit', 0);
      husk(b, false);
      for (const s of [-1, 1]) b.s('#4a2c20', [s * 0.062, 0.235, 0.287], [0.021, 0.026, 0.012], O, G, 0), b.s('#ffffff', [s * 0.062 + 0.007, 0.245, 0.299], 0.0065, O, 'glow', 0), b.s('#e88f7c', [s * 0.108, 0.2, 0.27], [0.024, 0.014, 0.01], [0, s * 0.4, 0], G, 0);
      b.s('#4a2c20', [0, 0.196, 0.285], [0.014, 0.017, 0.012], O, G, 0);
      k.push(0, SEA, 0);
      sea(k);
      k.pop();
      coolTrim(k);
      k.push(...SHADE, 0, 1, LEAN[0], LEAN[2]);
      canopy(k);
      k.pop();
      k.push(-0.235, 0.035, 0.22, 0.4, 1.35, 0.5);
      scallop(k);
      k.pop();
    },
  });

  /* ---------- how they are made ---------- */
  Object.assign(Kitchen.OWN, {
    // a bottle of milk pours itself in and three berries dive after it; from below the white turns pink.
    // The big moment: cream winds itself up on the full glass, and one last berry drops onto it
    shake: {
      make: () => ({
        bottle: shape((k) => {
          k.lathe('#fffdf6', [[0, 0], [0.075, 0], [0.085, 0.015], [0.085, 0.13], [0.045, 0.19], [0.04, 0.23], [0.05, 0.235], [0.05, 0.255], [0, 0.25]], O, 1, G);
          k.lathe('#8fcbe0', [[0.0865, 0.045], [0.0875, 0.05], [0.0875, 0.1], [0.0865, 0.105]], O, 1, G);
          for (const a of [0, 1.6, 3.2, 4.8]) k.e('#fffdf6', [sin(a) * 0.088, 0.075, cos(a) * 0.088], [0.02, 0.016, 0.004], [0, a, 0], G, 0);
        }),
        milk: shape((k) => k.c('#fffdf6', [0, -0.5, 0], 0.016, 1, 1, O, G, 0)),
        white: shape((k) => k.c('#fffaf4', [0, 0.5, 0], 0.147, 1, 1.12, O, G, 0)),
        dive: many(3, (k) => berry(k, 0, 0, 0, 0.056)),
        drink: shape(shakeBody),
        cream: many(CREAM.length, creamRing),
        trim: shape(shakeTrim),
        last: shape((k) => berry(k, 0, 0, 0, 0.078)),
        drops: many(7, (k, i) => ball(k, i % 2 ? '#fffaf0' : PINK, O, 0.02)),
      }),
      move({ bottle, milk, white, dive, drink, cream, trim, last, drops }, p, { k, u, t, turned, burnt, since, f, food, bad }) {
        const e = turned ? (u < 1 ? u * 0.95 : 0.95 + since) : 0, // seconds since the tap
          cup = p.cup,
          pour = turned ? 0 : smooth(0, 0.045, k) * (1 - smooth(0.12, 0.17, k)),
          open = turned ? 0 : smooth(0, 0.03, k) * (1 - smooth(0.2, 0.25, k)),
          level = 0.3 * smooth(0.03, 0.2, k), // as MOVE fills the jug
          pink = turned ? 1 : smooth(0.17, 0.36, k);
        openLid(p, open);
        // it comes from the right, over the rim
        bottle.visible = pour > 0.01;
        bottle.position.set(p.X + 0.34 - pour * 0.05, 0.4 + pour * 0.24, p.Z);
        bottle.rotation.z = pour * 1.95;
        bottle.scale.setScalar(Math.min(1, pour * 3));
        milk.visible = !turned && pour > 0.75;
        milk.position.set(p.X + 0.05, 0.55, p.Z);
        milk.scale.set(1 + sin(t * 31) * 0.15, Math.max(0.03, 0.36 - level), 1);
        // the white that is left stands on the pink
        white.visible = !turned && level > 0.01 && pink < 0.97;
        inJug(white, cup, 0, 0.02 + level * pink, 0);
        white.scale.set(1 + 0.06 * pink, Math.max(0.01, level * (1 - pink)), 1 + 0.06 * pink);
        if (!turned) (p.mix.visible = pink > 0.02), (p.mix.scale.y = Math.max(0.02, level * pink));
        p.swirl.visible = p.swirl.visible && pink > 0.1;
        if (pink < 0.97) inJug(p.swirl, cup, 0, 0.03 + level, 0), (p.swirl.rotation.y = -t * 19);
        dive.children.forEach((m, i) => {
          const q = clamp((k - 0.07 - i * 0.035) / 0.065, 0, 1),
            a = i * 2.1 + t * 11 * smooth(0.18, 0.24, k),
            s = 1 - smooth(0.24, 0.4, k);
          m.visible = !turned && q > 0 && s > 0.03;
          if (q < 1) m.position.set(p.X - 0.42 * (1 - q), lerp(0.62, 0.17 + level, q) + 4 * q * (1 - q) * 0.24, p.Z + 0.1 * (1 - q)), m.rotation.set(q * 6, i, q * 5);
          else inJug(m, cup, cos(a) * 0.118, 0.06 + level * (0.35 + 0.28 * i) + sin(t * 9 + i * 2) * 0.02, sin(a) * 0.118), m.rotation.set(a, a, i);
          m.scale.setScalar(Math.max(0.01, s));
        });
        // the glass
        const got = turned ? smooth(0.3, 0.76, e) : 0,
          land = 1.36,
          show = turned && !burnt && e < land; // until the last berry lands it is ours; then the real one takes over
        bad.position.y = 0.13;
        bad.scale.setScalar(0.62);
        if (burnt) f.visible = true, f.scale.setScalar(SMALL);
        food.visible = turned && !burnt && !show;
        const hit = clamp((e - land) / 0.4, 0, 1),
          sq = sin(hit * Math.PI * 2) * (1 - hit);
        food.scale.set(1 + sq * 0.09, 1 - sq * 0.12, 1 + sq * 0.09);
        drink.visible = show && got > 0;
        inCup(drink, 0, FOOT, 0, 1);
        drink.scale.x = drink.scale.z = SMALL * (0.62 + 0.38 * got);
        drink.scale.y = SMALL * Math.max(0.03, got);
        cream.children.forEach((m, i) => {
          const q = clamp((e - 0.72 - i * 0.1) / 0.18, 0, 1);
          m.visible = show && q > 0;
          inCup(m, cos(e * 16) * 0.03 * (1 - q), FULL + 0.035 + CREAM[i][0] + (1 - q) * 0.1, sin(e * 16) * 0.03 * (1 - q), pop(q));
          m.rotation.y = i * 1.3 - (1 - q) * 4;
        });
        const tq = clamp((e - 0.9) / 0.22, 0, 1);
        trim.visible = show && tq > 0;
        inCup(trim, 0, (1 - tq) * 0.25, 0, 1);
        trim.scale.setScalar(SMALL * Math.max(0.01, tq));
        const fall = clamp((e - 0.98) / (land - 0.98), 0, 1);
        last.visible = show && fall > 0;
        inCup(last, 0.012, TOP + 0.75 * (1 - fall * fall), 0.01, Math.min(1, fall * 4));
        last.rotation.set((1 - fall) * 3, 0, (1 - fall) * -4);
        drops.children.forEach((m, i) => {
          const q = clamp((e - land) / 0.42, 0, 1),
            a = i * 0.898;
          m.visible = turned && !burnt && q > 0 && q < 1;
          m.position.set(CUP[0] + cos(a) * (0.05 + q * 0.17), CUP[1] + (TOP - 0.1) * SMALL + 4 * q * (0.8 - q) * 0.16, CUP[2] + sin(a) * (0.05 + q * 0.17));
          m.scale.setScalar(1 - q * 0.6);
        });
      },
    },
    // a whole coconut hops until it cracks: its lid flies off, and its milk leaps into the jug.
    // The big moment: the nut spins like a top while the sea runs into it, then the umbrella comes down and opens
    coconut: {
      make: () => ({
        lid: shape((k) => husk(k, true)),
        leap: many(8, (k, i) => ball(k, i % 3 ? '#ffffff' : '#d8f6f0', O, [0.03, 0.026, 0.026])),
        ice: many(4, (k) => k.lo('#eefcff', O, 0.075, 0.07, 0.075, 0.016, [0.3, 0.4, 0.2], G)),
        water: shape(sea),
        trim: shape(coolTrim),
        shade: group(shape(canopy)),
        drops: many(8, (k, i) => ball(k, i % 2 ? '#ffffff' : '#7fd8d2', O, 0.018)),
      }),
      move({ lid, leap, ice, water, trim, shade, drops }, p, { k, u, t, turned, burnt, since, f, food, bad }) {
        const e = turned ? (u < 1 ? u * 0.95 : 0.95 + since) : 0,
          CRACK = 0.13,
          hop = !turned && k < CRACK ? Math.abs(sin((k / CRACK) * Math.PI * 3)) : 0, // three knocks
          beat = !turned && k < CRACK ? (k / CRACK) * 3 : 0,
          off = turned ? 1 : clamp((k - CRACK) / 0.12, 0, 1),
          whirl = turned ? 0 : smooth(0.22, 0.28, k),
          open = turned ? 0 : smooth(CRACK - 0.05, CRACK, k) * (1 - smooth(0.24, 0.28, k));
        openLid(p, open);
        // the half you drink from is there from the start
        const grow = turned ? 1 : pop(clamp(k / 0.03, 0, 1));
        f.visible = true;
        f.scale.setScalar(SMALL * Math.max(0.01, grow));
        const spin = turned ? smooth(0.05, 0.95, e) * TAU * 2 : 0,
          dizzy = turned ? smooth(0.1, 0.35, e) * (1 - smooth(0.75, 1.05, e)) : 0;
        f.position.set(CUP[0], CUP[1] + hop * 0.12, CUP[2]);
        f.rotation.set(sin(t * 11) * 0.07 * dizzy, spin, Math.sin(beat * Math.PI) * 0.16 * (hop > 0 ? 1 : 0) + cos(t * 11) * 0.07 * dizzy);
        // its lid: on it, then over in an arc, and it rocks on the counter until the drink is ready
        const away = turned ? smooth(0, 0.22, e) : 0,
          H = RIM * SMALL;
        lid.visible = away < 1 && !(burnt && turned);
        if (off <= 0) lid.position.set(0, H, 0).applyEuler(f.rotation).add(f.position), lid.rotation.set(f.rotation.x, 0, f.rotation.z), lid.scale.setScalar(SMALL * Math.max(0.01, grow));
        else {
          const q = 1 - (1 - off) ** 1.5;
          lid.position.set(lerp(CUP[0], -0.17, q), lerp(CUP[1] + H, 0.115, q) + sin(off * Math.PI) * 0.34, lerp(CUP[2], 0.27, q));
          lid.rotation.set(sin(t * 13) * 0.05 * whirl, t * whirl * 0.8, -Math.PI * q + (off >= 1 ? sin(t * 17) * 0.09 * (0.3 + whirl) : 0));
          lid.scale.setScalar(SMALL * lerp(1, 0.8, q) * Math.max(0.01, 1 - away));
        }
        // the milk, drop after drop, from the nut into the jug
        leap.children.forEach((m, i) => {
          const q = clamp((k - CRACK - i * 0.009) / 0.06, 0, 1);
          m.visible = !turned && q > 0 && q < 1;
          m.position.set(lerp(CUP[0], p.X, q), lerp(0.24, 0.48, q) + 4 * q * (1 - q) * 0.3, lerp(CUP[2], p.Z, q) + sin(i * 2.4) * 0.03);
          m.scale.setScalar(1.25 - 0.4 * q);
        });
        // MOVE fills the jug from the start; here there is nothing in it before the crack
        const full = turned ? -1 : smooth(CRACK + 0.03, 0.25, k);
        if (full >= 0) {
          p.mix.visible = full > 0.02;
          p.mix.scale.y = Math.max(0.02, 0.3 * full);
          inJug(p.swirl, p.cup, 0, 0.05 + 0.24 * full, 0);
          p.swirl.rotation.y = -t * 19;
          p.swirl.visible = whirl > 0.1;
        }
        // ice knocks against the glass
        ice.children.forEach((m, i) => {
          const a = i * 1.571 + t * 7,
            s = whirl * (1 - 0.35 * smooth(0.3, 0.46, k));
          m.visible = !turned && s > 0.03;
          inJug(m, p.cup, cos(a) * 0.125, 0.08 + (i % 2) * 0.12 + sin(t * 8 + i * 1.9) * 0.05, sin(a) * 0.125);
          m.rotation.set(a * 1.4, a, i);
          m.scale.setScalar(Math.max(0.01, s));
        });
        // full to the rim, then everything that belongs on it
        const got = turned ? smooth(0.3, 0.76, e) : 0,
          READY = 1.45,
          show = turned && !burnt && e < READY;
        bad.position.y = 0.11;
        bad.scale.setScalar(0.95);
        food.visible = turned && !burnt && !show;
        food.scale.set(1, 1, 1);
        water.visible = show && got > 0;
        inCup(water, 0, lerp(RIM - 0.03, SEA, got), 0, 0.35 + 0.65 * got);
        water.rotation.set(f.rotation.x, spin * 1.5 * (1 - got) + spin, f.rotation.z);
        const tq = clamp((e - 0.88) / 0.24, 0, 1);
        trim.visible = show && tq > 0;
        inCup(trim, 0, (1 - tq) * 0.3, 0, 1);
        trim.scale.setScalar(SMALL * pop(tq));
        // down it comes, closed; it stands; it opens with a twirl
        const down = clamp((e - 0.8) / 0.26, 0, 1),
          wide = pop(clamp((e - 1.06) / 0.28, 0, 1));
        shade.visible = show && down > 0;
        inCup(shade, SHADE[0], SHADE[1] + 0.6 * (1 - down * down), SHADE[2]);
        shade.rotation.set(LEAN[0], 0, LEAN[2]);
        shade.children[0].scale.set(0.2 + 0.8 * wide, 1.12 - 0.12 * wide, 0.2 + 0.8 * wide);
        shade.children[0].rotation.y = (1 - smooth(1, READY, e)) * -5;
        drops.children.forEach((m, i) => {
          const q = clamp((e - 1.08) / 0.45, 0, 1),
            a = i * 0.785;
          m.visible = turned && !burnt && q > 0 && q < 1;
          m.position.set(CUP[0] + 0.06 + cos(a) * (0.08 + q * 0.2), CUP[1] + 0.36 + 4 * q * (0.75 - q) * 0.12, CUP[2] - 0.04 + sin(a) * (0.08 + q * 0.2));
          m.scale.setScalar(1 - q * 0.7);
        });
      },
    },
  });
}
