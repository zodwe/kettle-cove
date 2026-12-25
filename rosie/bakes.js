// The twisted pretzel and the cinnamon swirl: how they look, and what the oven does for them alone (Kitchen.OWN).
// Both are one long rope of dough that ties or rolls itself up before it is baked.
{
  const { group, shape, ball, wave } = Cooking.bits,
    { plate, dab } = BITS,
    G = 'gloss',
    O = [0, 0, 0],
    sin = Math.sin,
    cos = Math.cos;

  /* ---------- a rope of dough that can change its shape ---------- */
  // m places along it, n corners round it. at: x, y, z of every place; half: how wide it is in the plane and across it. Everything is made once.
  function rope(m, n, square, tone) {
    const g = new THREE.BufferGeometry(),
      pos = new Float32Array(m * n * 3),
      nor = new Float32Array(m * n * 3),
      hue = new Float32Array(m * n * 3),
      at = new Float32Array(m * 3),
      half = new Float32Array(m * 2),
      I = [],
      C = Array.from({ length: n }, (_, i) => {
        const a = (i / n) * TAU,
          p = square ? 0.45 : 1;
        return [Math.sign(cos(a)) * Math.abs(cos(a)) ** p, Math.sign(sin(a)) * Math.abs(sin(a)) ** p, cos(a), sin(a)];
      });
    for (let j = 0; j < m - 1; j++)
      for (let i = 0; i < n; i++) {
        const a = j * n + i,
          b = j * n + ((i + 1) % n);
        I.push(a, b, a + n, b, b + n, a + n);
      }
    for (let i = 1; i < n - 1; i++) I.push(0, i + 1, i, (m - 1) * n, (m - 1) * n + i, (m - 1) * n + i + 1);
    g.setIndex(I);
    for (const [k, v] of [['position', pos], ['normal', nor], ['color', hue]]) g.setAttribute(k, new THREE.BufferAttribute(v, 3));
    const mesh = new THREE.Mesh(g, MAT[G]);
    mesh.frustumCulled = false; // its size changes all the time
    let done = -1;
    return {
      mesh, at, half,
      // skin over the places as they are now
      skin() {
        for (let j = 0; j < m; j++) {
          const a = Math.max(0, j - 1) * 3,
            b = Math.min(m - 1, j + 1) * 3;
          let x = at[b] - at[a],
            y = at[b + 1] - at[a + 1];
          const l = Math.hypot(x, y) || 1;
          x /= l;
          y /= l;
          for (let i = 0; i < n; i++) {
            const c = C[i],
              q = (j * n + i) * 3,
              w = half[j * 2],
              h = half[j * 2 + 1],
              u = c[2] / w,
              v = c[3] / h,
              s = 1 / Math.hypot(u, v);
            pos[q] = at[j * 3] - y * c[0] * w;
            pos[q + 1] = at[j * 3 + 1] + x * c[0] * w;
            pos[q + 2] = at[j * 3 + 2] + c[1] * h;
            nor[q] = -y * u * s;
            nor[q + 1] = x * u * s;
            nor[q + 2] = v * s;
          }
        }
        g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true;
      },
      // tone(j, side, front, into): the colour at one corner when it is baked this far
      bake(k) {
        k = Math.round(k * 40) / 40;
        if (k === done) return;
        done = k;
        for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) tone(hue, (j * n + i) * 3, j / (m - 1), C[i][2], C[i][3], k);
        g.attributes.color.needsUpdate = true;
      },
    };
  }
  const mix3 = (out, q, a, b, t) => { out[q] = lerp(a.r, b.r, t); out[q + 1] = lerp(a.g, b.g, t); out[q + 2] = lerp(a.b, b.b, t); };

  /* ---------- the pretzel's knot ---------- */
  const M = 49,
    // one half of it, from the middle of the belly to the tip; the other half is its mirror picture
    line = (P) => {
      const c = new THREE.CatmullRomCurve3(P.map((p) => new THREE.Vector3(...p))),
        out = new Float32Array(M * 3),
        h = (M - 1) / 2;
      for (let i = 0; i <= h; i++) {
        const v = c.getPoint(i / h);
        out.set([v.x, v.y, v.z], (h + i) * 3);
        out.set([-v.x, v.y, P.over ? -v.z + 2 * P.over(i / h) : v.z], (h - i) * 3);
      }
      return out;
    },
    // on both sides the ends rest on the belly, but where they cross one goes over and the other under
    onTop = (s) => 0.055 * smooth(0.8, 1, s),
    knot = [[0, -0.2, 0], [0.15, -0.185, 0], [0.275, -0.09, 0], [0.31, 0.05, 0], [0.24, 0.185, 0], [0.12, 0.185, 0.005], [0.02, 0.1, 0.036], [-0.034, 0.045, 0], [0.004, -0.02, -0.032], [0.075, -0.1, 0.02], [0.135, -0.18, 0.055]],
    arms = [[0, -0.2, 0], [0.15, -0.175, 0], [0.25, -0.07, 0], [0.25, 0.06, 0], [0.16, 0.18, 0.01], [0.03, 0.26, 0.036], [-0.034, 0.32, 0], [0.004, 0.38, -0.032], [0.08, 0.45, 0], [0.13, 0.53, 0], [0.15, 0.6, 0]];
  knot.over = onTop;
  arms.over = () => 0;
  const KNOT = line(knot),
    ARMS = line(arms),
    STRAIGHT = Float32Array.from({ length: M * 3 }, (_, i) => (i % 3 ? 0 : ((i / 3) / (M - 1) - 0.5) * 0.78)),
    thick = (s) => 0.034 + 0.03 * smooth(0.36, 0, Math.abs(s - 0.5)) - 0.006 * smooth(0.42, 0.5, Math.abs(s - 0.5)); // a fat belly, thin arms

  /* ---------- the swirl ---------- */
  const N = 72,
    TURN = 0.05, // from one round to the next
    CORE = 0.012,
    WIDE = 0.172,
    LONG = (Math.PI * (WIDE * WIDE - CORE * CORE)) / TURN;
  // where place s (metres along the strip) is, when so many metres are rolled up; the rest still lies flat on the board, waiting
  const spiral = (out, j, s, rolled, x0) => {
    const r1 = Math.sqrt((TURN * rolled) / Math.PI + CORE * CORE);
    if (s <= rolled) {
      const r = Math.sqrt((TURN * s) / Math.PI + CORE * CORE),
        a = -Math.PI / 2 + ((r1 - r) / TURN) * TAU;
      out[j] = x0 + cos(a) * r;
      out[j + 1] = r1 + sin(a) * r;
    } else {
      out[j] = x0 - (s - rolled) * 0.36;
      out[j + 1] = 0;
    }
    out[j + 2] = 0;
  };

  /* ---------- the food ---------- */
  const ring = (n, w, h, square) => Array.from({ length: n }, (_, i) => {
    const a = (i / n) * TAU,
      p = square ? 0.5 : 1;
    return [Math.sign(cos(a)) * Math.abs(cos(a)) ** p * w, Math.sign(sin(a)) * Math.abs(sin(a)) ** p * h];
  });
  Object.assign(FOOD3, {
    pretzel(k, b) {
      // one big knot with coarse salt, leaning on its pot of mustard
      plate(b, '#fff8ea', '#5f9fb8', 0.4);
      b.lathe('#5f9fb8', [[0, 0], [0.09, 0], [0.125, 0.05], [0.13, 0.2], [0.115, 0.2], [0.11, 0.17], [0, 0.17]], [0.2, 0.04, -0.17], 1, G);
      b.t('#fffaf0', [0.2, 0.17, -0.17], 0.131, 0.02 / 0.131, TAU, [Math.PI / 2, 0, 0], G);
      b.c('#f2b632', [0.2, 0.225, -0.17], 0.114, 0.03, 0.9, O, G, 0);
      dab(b, 0.17, 0.243, -0.13, 0.03, 0.006);
      k.push(-0.03, 0.215, 0.045, 0, 0.97, -0.82, 0.05);
      const up = (j) => [KNOT[j * 3], KNOT[j * 3 + 1], KNOT[j * 3 + 2]],
        side = (j) => {
          const [a, c] = [up(Math.max(0, j - 1)), up(Math.min(M - 1, j + 1))],
            l = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1;
          return [-(c[1] - a[1]) / l, (c[0] - a[0]) / l];
        },
        skin = (from, to, c, grow, lift, w = 1) =>
          Houses.parts.loft(k, c, Array.from({ length: to - from + 1 }, (_, i) => {
            const j = from + i,
              [x, y, z] = up(j),
              [u, v] = side(j),
              e = Math.min(1, 0.45 + Math.min(i, to - from - i) * 0.35),
              r = thick(j / (M - 1)) * grow * e;
            return ring(9, r * w, r).map(([p, q]) => [x + u * p, y + v * p, z + q + lift]);
          }), G, 0);
      skin(0, M - 1, '#b8622a', 1, 0);
      skin(1, M - 2, '#d98a3c', 0.9, 0.0095, 0.8); // the light side, where the oven has kissed it
      skin(19, 29, '#ffe3ab', 0.6, 0.0305, 0.62); // it has burst open over the belly
      const r = rng(11);
      for (let i = 0; i < 30; i++) {
        const j = 1 + ((i * 13) % (M - 2));
        if (j > 18 && j < 30 && i % 3) continue;
        const [x, y, z] = up(j),
          [u, v] = side(j),
          h = thick(j / (M - 1)),
          q = (r() - 0.5) * 1.1;
        k.lo('#ffffff', [x + u * q * h, y + v * q * h, z + h * Math.sqrt(1 - q * q * 0.8) + 0.004], 0.021, 0.017, 0.017, 0.004, [r() * 3, r() * 3, r()], G, 0);
      }
      k.pop();
    },
    swirl(k, b) {
      // one tall roll, wound like a snail, icing running over it, two cinnamon sticks beside it
      plate(b, '#fff6e8', '#4a9d95', 0.4);
      const R = 0.285,
        turn = 0.082,
        n = 58,
        spot = (i, grow = 0) => {
          // out along the spiral; the middle has risen highest
          const s = i / (n - 1),
            r = 0.02 + (R - 0.035) * Math.sqrt(s) + grow,
            a = ((0.02 + (R - 0.035) * Math.sqrt(s)) / turn) * TAU;
          return [cos(a) * r, sin(a) * r, 0.17 + 0.085 * (1 - (r / R) ** 2), a];
        },
        band = (c, w, low, lift, end = 0) =>
          Houses.parts.loft(k, c, Array.from({ length: n - end }, (_, i) => {
            const [x, z, h, a] = spot(i),
              e = Math.min(1, 0.4 + Math.min(i, n - 1 - end - i) * 0.3),
              half = (h - low) / 2;
            return ring(8, w * e, half, 1).map(([p, q]) => [x + cos(a) * p, 0.055 + low + half + q * e + lift, z + sin(a) * p]);
          }), G, 0.12);
      k.c('#8a4522', [0, 0.115, 0], 0.19, 0.16, 0.97, O, 'lit', 0); // cinnamon between the rounds
      band('#d98d42', 0.034, 0, 0);
      band('#f2bd72', 0.021, 0.1, 0.008, 1);
      // icing lies on the ridge from the middle outwards, so the swirl stays clear; it runs down the side here and there
      const last = ((R - 0.015) / turn) * TAU,
        edge = (a) => ((last - ((((last - a) % TAU) + TAU) % TAU)) / TAU) * turn + 0.026,
        ice = 55;
      Houses.parts.loft(k, '#fffdf6', Array.from({ length: ice }, (_, i) => {
        const [x, z, h, a] = spot(i),
          e = Math.min(1, 0.4 + Math.min(i, ice - 1 - i) * 0.25) * (1 + 0.22 * sin(i * 1.7));
        return ring(8, 0.0255 * e, 0.02).map(([p, q]) => [x + cos(a) * p, 0.066 + h + q, z + sin(a) * p]);
      }), G, 0);
      for (const [a, l] of [[1.15, 0.1], [2.1, 0.07], [3.4, 0.09], [0.2, 0.06]]) {
        const e = edge(a);
        k.cap('#fffdf6', [cos(a) * e, 0.238 - l / 2, sin(a) * e], 0.022, l, O, G);
        k.s('#fffdf6', [cos(a) * (e - 0.035), 0.248, sin(a) * (e - 0.035)], [0.05, 0.016, 0.034], [0, -a, -0.2], G, 0);
      }
      for (const [x, y, z, a] of [[0.27, 0.085, 0.2, 0.75], [0.31, 0.09, 0.12, 0.95]]) {
        b.cap('#8a4a28', [x, y, z], 0.026, 0.2, [Math.PI / 2, 0, a], G);
        b.cap('#b06a3c', [x + 0.012, y + 0.014, z + 0.008], 0.014, 0.2, [Math.PI / 2, 0, a], G);
      }
    },
  });

  /* ---------- at the oven ---------- */
  const plank = () => shape((k) => {
      k.lo('#c98f66', [0, 0.03, 0.2], 0.86, 0.045, 0.34, 0.02);
      k.lo('#dba67a', [0, 0.05, 0.2], 0.8, 0.014, 0.29, 0.007);
      for (let i = 0; i < 9; i++) k.e('#fff6e6', [cos(i * 2.4) * 0.1 * Math.sqrt(i), 0.058, 0.2 + sin(i * 2.4) * 0.035 * Math.sqrt(i)], [0.05, 0.004, 0.025], [0, i, 0], 'lit', 0); // flour
    }),
    WINDOW = 0.23, // the middle of the oven's window
    // first there is a board with dough on it, then the plate for what comes out
    table = (board, o, k) => {
      const away = o.turned ? 1 : smooth(0.4, 0.46, k);
      board.visible = away < 1;
      board.position.y = -0.1 * away;
      board.scale.setScalar(1 - 0.3 * away);
      o.f.visible = away > 0;
      if (!o.turned) o.f.scale.setScalar(0.6 * Math.max(0.01, away));
    },
    // seconds since your tap
    since = (o) => (o.u < 1 ? o.u * 0.95 : 0.95 + o.since),
    CREAM = col('#ffe9bd'),
    GOLD = col('#d98a3c'),
    BROWN = col('#bd682c'),
    SPICE = col('#a55a2c'),
    DARK = col('#8a4522'),
    CRUST = col('#e0a050');

  Kitchen.OWN.pretzel = {
    make() {
      const dough = rope(M, 9, 0, (out, q, s, side, front, k) => mix3(out, q, CREAM, front > 0.2 ? GOLD : BROWN, k));
      dough.bake(0);
      const salt = shape((k) => {
        // upside down already: a little glass shaker with a tin hat
        k.lathe('#c3ced4', [[0, 0], [0.05, 0], [0.066, 0.02], [0.066, 0.055], [0, 0.055]], O, 1, G);
        k.lathe('#e8f6fa', [[0.056, 0.055], [0.078, 0.17], [0.078, 0.2], [0, 0.21]], O, 1, G);
        k.c('#ffffff', [0, 0.09, 0], 0.072, 0.06, 1, O, G, 0);
      });
      const grains = group(...Array.from({ length: 9 }, () => shape((k) => k.lo('#ffffff', O, 0.026, 0.022, 0.022, 0.005, O, G, 0))));
      const extra = { board: plank(), dough: dough.mesh, salt, grains };
      dough.mesh.userData.rope = dough;
      return extra;
    },
    move({ board, dough, salt, grains }, p, o) {
      const { k, u, t, turned, burnt, food } = o,
        R = dough.userData.rope,
        s = since(o);
      table(board, o, k);
      food.rotation.y = 0;
      food.rotation.z = 0;
      dough.visible = !turned && !burnt;
      salt.visible = grains.visible = turned && !burnt && s > 0.55 && s < 1.75;
      if (dough.visible) {
        // a rope of dough lifts both arms, crosses them twice, folds them down, and hops into the oven
        const a = smooth(0.04, 0.16, k),
          b = smooth(0.18, 0.29, k),
          c = smooth(0.32, 0.42, k),
          hop = wave(b) * 0.12,
          eager = smooth(0.42, 0.48, k),
          open = smooth(0.29, 0.34, k) * (1 - smooth(0.4, 0.43, k)),
          puff = 1 + 0.14 * smooth(0.42, 0.7, k);
        food.visible = false;
        if (k < 0.32 || !R.set) {
          for (let i = 0; i < M; i++) {
            const q = i * 3,
              w = i / (M - 1),
              h = thick(w) * lerp(0.82, 1, a);
            for (let e = 0; e < 3; e++) R.at[q + e] = lerp(lerp(STRAIGHT[q + e], ARMS[q + e], a), KNOT[q + e], b);
            // the ends come over in a bow
            R.at[q + 2] += wave(b) * 0.2 * smooth(0.2, 0.5, Math.abs(w - 0.5));
            R.at[q + 1] += sin(t * 9 + i * 0.5) * 0.008 * (1 - b) * smooth(0.02, 0.06, k);
            R.half[i * 2] = R.half[i * 2 + 1] = h;
          }
          R.skin();
          R.set = k >= 0.32;
        }
        R.bake(smooth(0.42, 0.85, k));
        dough.position.set(0, lerp(0.13 + hop, WINDOW + 0.005 + Math.abs(sin(t * 7)) * 0.012 * eager, c) + wave(c) * 0.24, lerp(0.24 - 0.06 * a, p.F + 0.034, c));
        dough.rotation.set(lerp(-1.0, 0, c), 0, sin(t * 7) * 0.05 * eager);
        dough.scale.set(lerp(0.86, 0.5, c) * puff, lerp(0.86, 0.5, c) * puff, lerp(0.86, 0.3, c));
        p.door.rotation.x = Math.max(p.door.rotation.x, open * 1.45);
      } else if (u < 1) {
        p.door.rotation.x *= 1 - smooth(0.3, 0.5, u); // out of the way of the plate
        // the big move: it whirls up high like a hoop
        const q = smooth(0.12, 0.85, u);
        food.rotation.y = TAU * 2 * q;
        food.position.y += wave(q) * 0.55;
        food.scale.multiplyScalar(1 + wave(q) * 0.35);
      }
      if (!salt.visible) return;
      // three shakes of salt
      const on = smooth(0.55, 0.7, s) * (1 - smooth(1.6, 1.75, s)),
        jerk = Math.abs(sin((s - 0.6) * 10.5));
      salt.position.set(0.2 + 0.03 * sin(s * 7), 0.5 + 0.07 * jerk + (1 - on) * 0.2, 0.17);
      salt.rotation.z = 0.35 + sin((s - 0.6) * 21) * 0.16;
      salt.scale.setScalar(Math.max(0.01, on));
      for (let i = 0; i < 9; i++) {
        const g = grains.children[i],
          e = (s * 2.1 + i * 0.37) % 1,
          x = cos(i * 2.4) * 0.11,
          z = sin(i * 2.4) * 0.08;
        g.visible = on > 0.6 && s > 0.8;
        g.position.set(0.2 + x * (0.4 + e * 0.8), e < 0.72 ? 0.49 - 0.33 * (e / 0.72) ** 2 : 0.16 + wave((e - 0.72) / 0.28) * 0.06, 0.18 + z * (0.4 + e * 0.8));
        g.rotation.set(e * 9, i, e * 5);
      }
    },
  };

  Kitchen.OWN.swirl = {
    make() {
      // the strip is spread with cinnamon on the side that ends up inside
      const dough = rope(N, 8, 1, (out, q, s, side, front, k) => {
        const spread = clamp(k * 4, 0, 1),
          brown = clamp((k - 0.25) / 0.75, 0, 1);
        if (side < -0.3) mix3(out, q, CREAM, brown > 0 ? DARK : SPICE, brown > 0 ? 1 : spread);
        else mix3(out, q, CREAM, front > 0.5 ? CRUST : GOLD, brown);
      });
      dough.bake(0);
      dough.mesh.userData.rope = dough;
      return {
        board: plank(),
        dough: dough.mesh,
        jar: shape((k) => {
          // tipped over already: cinnamon in a clay pot
          k.lathe('#4a9d95', [[0.05, 0], [0.075, 0.02], [0.085, 0.12], [0.06, 0.16], [0, 0.165]], O, 1, G);
          k.c('#a55a2c', [0, 0.01, 0], 0.05, 0.016, 1, O, 'lit', 0);
        }),
        dust: group(...Array.from({ length: 10 }, (_, i) => shape((k) => ball(k, i % 2 ? '#a55a2c' : '#c47a42', O, 0.013)))),
        spoon: shape((k) => {
          k.cap('#b5714a', [0.13, 0.15, 0], 0.014, 0.28, [0, 0, -0.75], G);
          k.s('#b5714a', [0, 0.02, 0], [0.062, 0.03, 0.05], O, G);
          k.s('#fffdf6', [0, 0.035, 0], [0.054, 0.028, 0.044], O, G, 0);
        }),
        icing: shape((k) => k.c('#fffdf6', [0, -0.5, 0], 0.012, 1, 1, O, G, 0)),
      };
    },
    move({ board, dough, jar, dust, spoon, icing }, p, o) {
      const { k, t, turned, burnt, food } = o,
        R = dough.userData.rope,
        s = since(o),
        SWAP = 1.2;
      table(board, o, k);
      dough.visible = !burnt && (!turned || s < SWAP);
      const strew = turned ? 0 : smooth(0.01, 0.03, k) * (1 - smooth(0.13, 0.16, k));
      jar.visible = dust.visible = strew > 0 && !burnt;
      spoon.visible = icing.visible = turned && !burnt && s > 0.72 && s < 1.6;
      food.visible = turned && s >= SWAP;
      if (food.visible) {
        const w = Math.min(1, (s - SWAP) / 0.45),
          q = wave(w) * 0.12;
        food.position.set(0, 0, 0);
        food.rotation.set(0, 0, 0);
        food.scale.set(1 + q, 1 - q * sin(w * 9), 1 + q);
      }
      if (jar.visible) {
        // cinnamon falls along the strip, from one end to the other
        const x = lerp(-0.3, 0.32, smooth(0.02, 0.14, k));
        jar.position.set(x, 0.42 + Math.abs(sin(t * 14)) * 0.03, 0.2);
        jar.rotation.z = 0.5 + sin(t * 14) * 0.2;
        jar.scale.setScalar(strew);
        for (let i = 0; i < 10; i++) {
          const e = (t * 2.4 + i * 0.1) % 1;
          dust.children[i].position.set(x - 0.02 + cos(i * 2.4) * 0.07 * e, 0.42 - 0.31 * e * e, 0.2 + sin(i * 2.4) * 0.07);
          dust.children[i].scale.setScalar(strew);
        }
      }
      if (!dough.visible) return;
      const roll = turned ? 1 : smooth(0.15, 0.31, k),
        rise = turned ? 1 : smooth(0.43, 0.75, k);
      if (!R.set || roll < 1 || (rise > 0 && R.fat !== rise)) {
        for (let j = 0; j < N; j++) {
          spiral(R.at, j * 3, ((j / (N - 1)) ** 1.25) * LONG, roll * LONG, lerp(LONG * 0.18, 0, roll));
          R.half[j * 2] = 0.0165 + 0.0065 * rise;
          R.half[j * 2 + 1] = lerp(0.1, 0.075 + 0.02 * rise, roll);
        }
        R.skin();
        R.set = roll === 1;
        R.fat = rise;
      }
      R.bake(turned ? 1 : k < 0.4 ? 0.25 * smooth(0.02, 0.14, k) : 0.25 + 0.75 * smooth(0.43, 0.85, k));
      if (!turned) {
        // it lies on the board, rolls itself up, and hops into the oven, where it turns and rises
        const c = smooth(0.33, 0.42, k),
          eager = smooth(0.42, 0.48, k),
          z = lerp(1, 0.68 + 0.06 * rise, c),
          a = -TAU * c - Math.max(0, k - 0.42) * 6;
        // turn it about its own middle, WIDE above the place where it lies
        dough.rotation.set(-0.35 * (1 - c) * roll, 0, a);
        const y = lerp(0.085 + WIDE, WINDOW + 0.004 + Math.abs(sin(t * 7)) * 0.01 * eager, c) + wave(c) * 0.2;
        dough.position.set(sin(a) * WIDE * z, y - cos(a) * WIDE * z, lerp(0.2, p.F + 0.03, c));
        dough.scale.set(z, z, lerp(1, 0.25, c));
        p.door.rotation.x = Math.max(p.door.rotation.x, smooth(0.3, 0.35, k) * (1 - smooth(0.4, 0.43, k)) * 1.45);
        return;
      }
      // the big move: out it jumps, runs along the bench like a wheel, and falls flat on its plate; then the icing
      const out = smooth(0, 0.24, s),
        run = smooth(0.18, 0.62, s),
        lie = smooth(0.6, 0.76, s),
        z = lerp(0.74, 0.92, out),
        x = lerp(lerp(0, -0.3, out), 0.2, run),
        a = 1.2 * out - ((run * 0.5) / (WIDE * z)) * 1.6,
        flat = lie * (Math.PI / 2),
        r = WIDE * z,
        y = lerp(lerp(WINDOW, r + 0.02, out) + wave(out) * 0.22 + Math.abs(sin(run * 9)) * 0.03 * (1 - lie), 0.12, lie);
      dough.rotation.set(-flat, 0, a, 'XYZ');
      // its middle is r above its foot, in its own turned space
      dough.position.set(x + sin(a) * r, y - cos(a) * r * cos(flat), lerp(lerp(p.F + 0.03, 0.27, out), 0.17, lie) + cos(a) * r * sin(flat));
      dough.scale.set(z, z, z * lerp(0.3, 1, out));
      p.door.rotation.x *= 1 - smooth(0.12, 0.24, s); // shut behind it
      if (spoon.visible) {
        const q = smooth(0.72, 0.84, s) * (1 - smooth(1.48, 1.6, s)),
          e = clamp((s - 0.8) / 0.65, 0, 1);
        spoon.position.set(0.2 + sin(e * 26) * 0.1, 0.44 + (1 - q) * 0.15, 0.08 + e * 0.18);
        spoon.scale.setScalar(Math.max(0.01, q));
        spoon.rotation.z = -0.25;
        icing.visible = q > 0.7;
        icing.position.set(spoon.position.x - 0.03, 0.45, spoon.position.z);
        icing.scale.set(1, 0.27, 1);
      }
    },
  };
}
