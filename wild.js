/* Small wild things with habits of their own: what a gull does on the sand, the grey cat on the sea wall, three sparrows, butterflies that trust you, rings where a fish leapt.
   Their shapes are pieces in the one mesh of life.js (`Life.frame`, `Life.limb`, `Life.link`), which calls all of this. Nothing here is saved. */
const Wild = (() => {
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches,
    BIRDS = 3,
    ease = (a, b, dt, k) => a + (b - a) * Math.min(1, dt * k),
    turnTo = (a, b, dt, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * Math.min(1, dt * k),
    bell = (u) => Math.sin(clamp(u, 0, 1) * Math.PI),
    rnd = (a, b) => a + Math.random() * (b - a);
  let E = null,
    t = 0,
    dt = 0;

  /* ---------- shapes ---------- */
  function pieces(piece) {
    const FUR = '#8f94a8',
      DARK = '#6d7188',
      WHITE = '#fff8ee',
      ball = (k, c, p, s, r) => k.add(GEO.sph(8, 6), c, p, s, r);
    piece('puss', 1, (k) => {
      // hangs from the hips and looks along +z, so that it can sit up
      ball(k, FUR, [0, 0.02, 0.17], [0.105, 0.105, 0.23]);
      ball(k, FUR, [0, 0.01, 0], [0.12, 0.115, 0.13]);
      ball(k, WHITE, [0, -0.015, 0.31], [0.085, 0.095, 0.09]);
      for (const z of [0.04, 0.14, 0.24]) k.b8(DARK, [0, 0.085, z], [0.075, 0.045, 0.025]);
    });
    piece('pusshead', 1, (k) => {
      ball(k, FUR, [0, 0.06, 0.04], [0.135, 0.12, 0.115]);
      k.b8(WHITE, [0, 0.02, 0.125], [0.07, 0.05, 0.045]);
      k.b8('#ff9fa8', [0, 0.045, 0.168], [0.017, 0.012, 0.012]);
      k.b8(DARK, [0, 0.165, 0.04], [0.03, 0.02, 0.07]);
      for (const s of [-1, 1]) {
        k.add(GEO.cone(4), FUR, [s * 0.08, 0.18, 0.02], [0.05, 0.1, 0.035], [0, 0, s * -0.25]);
        k.b8('#ffc6c0', [s * 0.078, 0.17, 0.042], [0.022, 0.04, 0.014], [0, 0, s * -0.25]);
        k.eye(s * 0.058, 0.075, 0.143, 0.022);
      }
    });
    piece('pussleg', 4, (k, j) => {
      // 0 1 the front ones, 2 3 the back ones; they hang from the shoulder
      k.rod(FUR, [0, -0.09, 0], 0.034, 0.18, 0, 1.15);
      k.b8(j === 3 ? FUR : WHITE, [0, -0.178, 0.018], [0.042, 0.026, 0.055]);
    });
    piece('pusstail', 4, (k, j) => k.b8(j === 3 ? WHITE : j % 2 ? DARK : FUR, [0, 0, -0.05], [0.036, 0.036, 0.075]));
    piece('sparrow', BIRDS, (k, j) => {
      const c = ['#b98a62', '#a87c5a', '#c79a6e'][j];
      k.b8(c, [0, 0.12, -0.005], [0.085, 0.082, 0.11], [-0.25, 0, 0]);
      k.b8('#fbeedd', [0, 0.105, 0.035], [0.066, 0.066, 0.075]);
      k.b8('#6f5140', [0, 0.11, -0.15], [0.032, 0.014, 0.075], [0.25, 0, 0]);
      for (const s of [-1, 1]) k.rod('#e09a58', [s * 0.03, 0.02, 0.01], 0.007, 0.05);
    });
    piece('sparrowhead', BIRDS, (k, j) => {
      k.b8(['#b98a62', '#a87c5a', '#c79a6e'][j], [0, 0.03, 0.02], [0.068, 0.066, 0.066]);
      k.b8('#8a5b41', [0, 0.066, 0.008], [0.052, 0.036, 0.056]);
      k.b8('#fbeedd', [0, 0.012, 0.045], [0.05, 0.036, 0.042]);
      k.add(GEO.cone(4), '#5f5560', [0, 0.024, 0.098], [0.017, 0.045, 0.017], [Math.PI / 2, 0, 0]);
      for (const s of [-1, 1]) k.eye(s * 0.05, 0.04, 0.062, 0.013);
    });
    piece('sparrowwing', BIRDS * 2, (k, j) => {
      const s = j % 2 ? 1 : -1;
      k.b8('#8a6248', [s * 0.07, 0, 0], [0.085, 0.014, 0.055]);
      k.b8('#6f5140', [s * 0.14, 0, -0.025], [0.07, 0.01, 0.036], [0, s * 0.3, 0]);
    });
  }

  /* ---------- a gull on the sand ---------- */
  const GULL = { peck: 2.4, preen: 3.6, call: 2.2, stretch: 3.2, hop: 1.5, doze: 9, look: 3.4 };
  function gull(g, i, y, d) {
    g.u = (g.u || 0) + d;
    if (!GULL[g.is] || g.u > GULL[g.is]) {
      const L = Object.keys(GULL);
      do g.next = L[(Math.random() * L.length) | 0];
      while (g.next === g.is);
      g.is = g.next;
      g.u = 0;
      if (g.is === 'hop' || g.is === 'look') g.turn = g.ry + rnd(-1.1, 1.1);
    }
    const u = g.u,
      k = u / GULL[g.is],
      on = smooth(0, 0.16, k) * (1 - smooth(0.84, 1, k)), // into it and out of it again
      s = i % 2 ? 1 : -1; // its favourite side
    let hx = 0, // the head: down, sideways, tilted
      hy = 0,
      hz = 0,
      rx = 0,
      up = 0,
      out = 0, // how far the favourite wing is spread
      both = 0,
      sink = 0;
    if (g.is === 'peck') {
      const p = Math.max(0, Math.sin(u * 7.5)) * on;
      rx = p * 0.62;
      hx = p * 0.75;
    } else if (g.is === 'preen') {
      // beak into the shoulder, a quick nibble, a shake
      hy = s * 2 * on;
      hx = (0.55 + Math.sin(u * 17) * 0.09) * on;
      out = 0.16 * on;
      hz = Math.sin(u * 40) * 0.12 * smooth(0.86, 0.9, k) * (1 - smooth(0.96, 1, k));
    } else if (g.is === 'call') {
      // the long call: chest out, head thrown back, wings a hand's breadth open
      rx = -0.22 * on;
      hx = (-0.75 + Math.abs(Math.sin(u * 8)) * 0.3) * on;
      both = 0.2 * on;
    } else if (g.is === 'stretch') {
      out = on;
      rx = 0.12 * on;
      hy = s * -0.5 * on;
    } else if (g.is === 'hop') {
      const n = Math.min(2.999, k * 3),
        f = n % 1;
      up = bell(f) * 0.13;
      both = bell(f) * 0.3;
      g.ry = turnTo(g.ry, g.turn, d, 5);
    } else if (g.is === 'doze') {
      // a white cushion on the sand
      sink = 0.13 * on;
      hx = 0.5 * on;
      hy = s * 0.5 * on;
    } else {
      g.ry = turnTo(g.ry, g.turn, d, 3);
      hy = Math.sin(u * 2.1) * 0.7 * on;
      hz = Math.sin(u * 1.3) * 0.25 * on;
    }
    Life.frame(g.x, y + up - sink * 1.15, g.z, g.ry, 1.15, rx);
    Life.limb('gull', i, 0, 0, 0);
    Life.limb('gullhead', i, 0, 0.36, 0.12, hx, hy, hz);
    for (const q of [0, 1]) {
      const m = q ? 1 : -1,
        o = Math.max(both, m === s ? out : 0),
        f = 1 - o;
      Life.limb('wing', i * 2 + q, m * 0.115, 0.31, 0.02, 0.2 * f, m * 1.2 * f, m * (-1.35 * f + 0.15 * o), 0.87 + o * 0.3);
    }
  }

  /* ---------- the grey cat: the sea wall is hers, from the gate to the boulder ---------- */
  const CAT = { wash: 6, gaze: 7, loaf: 15, stretch: 3.4, hunt: 4.2 };
  let wall = null,
    cat = null;
  const heart = { x: 0, y: 0, z: 0, look: 'cat', R: { tall: 0 } }; // to hang a feeling over
  // z of the middle of the wall's top
  function along(x) {
    const f = clamp((x - wall[0][0]) / 0.8, 0, wall.length - 1.001),
      i = f | 0;
    return lerp(wall[i][1], wall[i + 1][1], f - i);
  }
  function puss() {
    if (!wall) {
      wall = World.wallStones.filter((w) => w[2] === 'the sea wall' && w[0] > -5.5 && w[0] < 2.8); // a boulder lies on the wall further on
      cat = { x: 1.6, to: 1.6, ry: 0, is: 'gaze', u: 0, n: 0, sit: 1, low: 0, bow: 0, paw: 0, tail: 0, step: 0, v: 0, hy: 0, hop: 0, met: 0 };
    }
    const c = cat,
      z = along(c.x);
    if (E.rain || !Life.near(c.x, z)) return; // she knows a dry place
    const y = E.you,
      d = Math.hypot(y.x - c.x, y.z - z);
    c.u += dt;
    // you come by: up she gets, tail like a question mark, and leans towards your hand
    const you = d < 2.3 && (!y.mv || c.met > 0);
    c.met = d < 2.6 ? c.met + dt : 0;
    if (you && !c.friend) {
      c.friend = 1;
      c.is = 'greet';
      c.u = 0;
      heart.x = c.x;
      heart.y = 0.5;
      heart.z = z;
      Sound.voice?.('cat', 'purr');
      emote(heart, 'heart', 2);
    }
    if (d > 6) c.friend = 0;
    if (c.is === 'greet' && (d > 2.8 || c.u > 9)) (c.is = 'gaze'), (c.u = 0);
    let v = 0;
    if (c.is === 'walk') {
      const s = Math.sign(c.to - c.x) || 1;
      v = Math.min(0.62, 0.16 + Math.abs(c.to - c.x) * 0.9);
      c.x += s * v * dt;
      if (Math.abs(c.to - c.x) < 0.04 || (d < 0.9 && Math.sign(y.x - c.x) === s)) {
        const L = E.night > 0.6 ? ['loaf', 'wash', 'gaze'] : ['wash', 'gaze', 'stretch', 'hunt', 'loaf'];
        c.is = L[c.n++ % L.length];
        c.u = 0;
        c.side = Math.random() < 0.6 ? 0.35 : Math.PI - 0.4; // to the town, or out to sea
      }
    } else if (CAT[c.is] && c.u > CAT[c.is]) {
      c.is = 'walk';
      c.u = 0;
      do c.to = rnd(wall[0][0] + 0.2, wall.at(-1)[0] - 0.2);
      while (Math.abs(c.to - c.x) < 1.8);
    }
    c.v = ease(c.v, v, dt, 6);
    c.step += c.v * dt * 15;
    const is = c.is,
      dir = c.is === 'walk' ? Math.atan2(c.to - c.x, along(c.x + Math.sign(c.to - c.x) * 0.3) - along(c.x)) : is === 'greet' ? Math.atan2(y.x - c.x, y.z - z) : is === 'hunt' || is === 'stretch' ? (Math.sin(c.ry) < 0 ? -1 : 1) * Math.PI * 0.5 : c.side ?? 0.35;
    c.ry = turnTo(c.ry, dir, dt, is === 'walk' ? 5 : 3);
    c.sit = ease(c.sit, is === 'wash' || is === 'gaze' ? 1 : 0, dt, 4);
    c.low = ease(c.low, is === 'loaf' ? 1 : is === 'hunt' && c.u < 2.7 ? 0.62 : 0, dt, 4);
    c.bow = ease(c.bow, is === 'stretch' ? bell((c.u - 0.2) / 2.8) : 0, dt, 7);
    c.paw = ease(c.paw, is === 'wash' && c.u > 0.9 && c.u < 5.2 ? 1 : 0, dt, 7);
    c.tail = ease(c.tail, is === 'greet' ? 1 : is === 'walk' ? 0.8 : is === 'hunt' ? 0.12 : 0, dt, 4);
    // hunting: low, the hind end wiggles... and a leap at nothing at all
    const wiggle = is === 'hunt' && c.u > 1.3 && c.u < 2.7 ? Math.sin(t * 19) * 0.09 : 0,
      jump = is === 'hunt' ? clamp((c.u - 2.7) / 0.5, 0, 1) : 0,
      air = calm ? 0 : bell(jump);
    if (air > 0 && jump < 1) {
      const nx = c.x + Math.sin(c.ry) * 1.5 * dt;
      if (nx > wall[0][0] && nx < wall.at(-1)[0]) c.x = nx;
    }
    const pit = c.sit * 0.98 - c.bow * 0.42 + air * 0.35, // how far the chest is lifted
      hip = 0.2 - c.sit * 0.1 - c.low * 0.1,
      breath = 1 + Math.sin(t * 1.9) * 0.018,
      cp = Math.cos(pit),
      sp = Math.sin(pit),
      nod = Math.sin(c.step * 2) * 0.012 * Math.min(1, c.v * 3);
    Life.frame(c.x, 1.275 + air * 0.34, along(c.x), c.ry + wiggle, 1.3, 0, wiggle * 0.5);
    Life.limb('puss', 0, 0, hip + nod, -0.15, -pit, 0, 0, breath);
    // the head sits at the end of the chest and keeps level whatever the chest does
    const look = is === 'greet' ? 0 : is === 'gaze' ? Math.sin(t * 0.55) * 0.7 : 0,
      lick = Math.sin(t * 6.5);
    c.hy = ease(c.hy, look, dt, 4);
    Life.limb('pusshead', 0, wiggle * -0.3, hip + nod + 0.36 * sp + 0.1 * cp, -0.15 + 0.36 * cp - 0.07 * sp, c.paw * (0.34 + lick * 0.13) + (is === 'loaf' ? c.low * 0.22 : 0) - c.bow * 0.15 - (is === 'greet' ? 0.3 : 0), c.hy - c.paw * 0.3, c.paw * 0.22 + (is === 'greet' ? Math.sin(t * 1.6) * 0.16 : 0));
    // legs: 0.2 long, as long as the way down from the shoulder
    for (let i = 0; i < 4; i++) {
      const m = i % 2 ? 1 : -1,
        front = i < 2,
        sw = Math.sin(c.step + (i === 0 || i === 3 ? 0 : Math.PI)) * 0.5 * Math.min(1, c.v * 2.4);
      if (front) {
        const top = hip + 0.3 * sp - 0.02,
          fz = -0.15 + 0.3 * cp;
        if (i === 1 && c.paw > 0.05) {
          // the washing paw goes up to the cheek and round the ear
          Life.limb('pussleg', i, m * 0.07, top, fz + 0.03, -c.paw * (2.05 + lick * 0.22), 0, c.paw * -0.3, 1, lerp(top / 0.2, 1.05, c.paw), 1);
        } else Life.limb('pussleg', i, m * 0.062, Math.max(0.05, top), fz, sw - c.bow * 0.75 - air * 1, 0, 0, 1, Math.max(0.28, top / 0.2) * (1 + c.bow * 0.25), 1);
      } else Life.limb('pussleg', i, m * (0.066 + c.sit * 0.035), hip, -0.15 + c.sit * 0.1, sw + air * 0.9, c.sit * m * 0.3, 0, 1 + c.sit * 0.25, hip / 0.2, 1 + c.sit * 0.8);
    }
    // the tail: straight up with a hook when she is glad, else down behind the wall, its tip never quite still
    const T = c.tail,
      flick = Math.sin(t * 2.3) * 0.16 + (is === 'gaze' || is === 'hunt' ? Math.max(0, Math.sin(t * 0.9)) * Math.sin(t * 7) * 0.3 : 0);
    for (let i = 0; i < 4; i++)
      if (!i) Life.link('pusstail', 0, 0, hip + 0.05 - c.sit * 0.06, -0.25, lerp(0.12 - (c.sit + c.low) * 0.1, 1.2, T), lerp(c.sit * 0.9 + c.low * 0.6, 0, T));
      else Life.link('pusstail', i, 0, 0, -0.105, lerp(-0.06 - (c.sit + (is === 'loaf' ? c.low : 0)) * 0.26, i === 3 ? -0.75 : 0.14, T), (c.sit * 0.45 + c.low * 0.45) * (1 - T) + flick * i * 0.33);
  }

  /* ---------- three sparrows: always together, always busy ---------- */
  let flock = null;
  // where they like to be: crumbs on the lanes where the ground is open, the pond's edge (a bath), the tailor's washing line once there is one
  const SITES = [
    { x: 3.2, z: 5.2 },
    { x: -5, z: 5 },
    { x: -1, z: 12 },
    { x: -7, z: -4 },
    { x: 11, z: -12 },
    { x: 20, z: 4 },
    { bath: 1 },
    { line: 1 },
  ];
  const at = [0, 0, 0];
  function spot(s, i) {
    const S = SITES[s];
    if (S.line) {
      const H = World.homes.tailor,
        a = [-2.05, -1.62, -1.02][i],
        c = Math.cos(H.ry),
        n = Math.sin(H.ry);
      at[0] = H.x + a * c - 0.1 * n;
      at[1] = H.y + 2.5 - 0.18 * (1 - ((a + 1.57) / 0.85) ** 2) + 0.015;
      at[2] = H.z - a * n - 0.1 * c;
      return at;
    }
    const b = i * 2.1 + s;
    at[0] = S.x + Math.cos(b) * (S.bath ? 0.32 : 0.75);
    at[2] = S.z + Math.sin(b) * (S.bath ? 0.3 : 0.6);
    at[1] = World.y(at[0], at[2]);
    return at;
  }
  function birds() {
    if (!flock) {
      const P = World.POND,
        a = -0.5;
      let r = 0.5;
      while (World.pondD(P[0] + Math.cos(a) * r, P[1] + Math.sin(a) * r) < -0.3 && r < 9) r += 0.05;
      SITES[6].x = P[0] + Math.cos(a) * r;
      SITES[6].z = P[1] + Math.sin(a) * r;
      flock = { at: 0, wait: 14, L: Array.from({ length: BIRDS }, (_, i) => { const p = spot(0, i); return { x: p[0], y: p[1], z: p[2], ry: i * 2, f: -1, hold: 0, from: [0, 0, 0], u: i, hop: 1, hx: 0, hy: 0, fluff: 0 }; }) };
    }
    if (E.night > 0.75 || E.rain) return; // in the ivy, asleep
    const F = flock,
      y = E.you,
      S = SITES[F.at];
    F.wait -= dt;
    // somebody comes too near, or it is simply time for another place
    const d = Math.hypot(y.x - F.L[0].x, y.z - F.L[0].z),
      up = F.L[0].f < 0 && F.L[1].f < 0 && F.L[2].f < 0;
    let go = up && ((S.line ? 0 : d < 2.5 && (y.mv || d < 1.2)) || (F.wait < 0 && (!calm || d > 24)));
    if (up && !go && !S.line) for (const p of E.pals) if (p.mv && Math.abs(p.x - F.L[0].x) < 1.2 && Math.abs(p.z - F.L[0].z) < 1.2) go = true;
    if (go) {
      // the nearest other place that is not under your feet
      let best = 1e9;
      const old = F.at;
      for (let s = 0; s < SITES.length; s++) {
        const Q = SITES[s];
        if (s === old || s === F.was || (Q.line && !World.homes.tailor.on) || (Q.bath && E.snow)) continue;
        const p = spot(s, 0),
          e = Math.hypot(p[0] - y.x, p[2] - y.z),
          w = e < 4 ? 60 - e : e;
        if (w < best) (best = w), (F.at = s);
      }
      F.was = old;
      F.wait = rnd(16, 30);
      F.L.forEach((b, i) => {
        b.f = 0;
        b.hold = i * 0.16;
        b.from[0] = b.x;
        b.from[1] = b.y;
        b.from[2] = b.z;
        const p = spot(F.at, i);
        b.len = Math.max(1.1, Math.hypot(p[0] - b.x, p[2] - b.z) / 6.5);
      });
      if (d < 7) Sound.play('bird' + ((Math.random() * 4) | 0));
    }
    for (let i = 0; i < BIRDS; i++) sparrow(F.L[i], i, SITES[F.at]);
  }
  function sparrow(b, i, S) {
    let rx = 0,
      wing = 0, // 0 folded, 1 spread
      beat = 0,
      up = 0,
      hz = 0;
    b.u += dt;
    if (b.f >= 0) {
      if ((b.hold -= dt) < 0) b.f += dt / b.len;
      const k = clamp(b.f, 0, 1),
        p = spot(flock.at, i),
        e = k * k * (3 - 2 * k),
        ox = b.x,
        oz = b.z;
      b.x = lerp(b.from[0], p[0], e) + Math.sin(k * Math.PI) * (i - 1) * 0.7;
      b.z = lerp(b.from[2], p[2], e);
      // sparrows fly in waves: a burst of beats, then a moment with the wings shut
      const w = Math.sin(k * b.len * 7 + i);
      b.y = lerp(b.from[1], p[1], e) + bell(k) * (1.5 + b.len * 0.45) + w * 0.13 * bell(k);
      if (k > 0.001 && dt) b.ry = turnTo(b.ry, Math.atan2(b.x - ox, b.z - oz), dt, 12);
      const land = smooth(0.86, 0.97, k);
      if (k > 0) (wing = w > -0.45 || land ? 1 : 0.25), (beat = Math.sin(b.u * 46)), (rx = k < 0.2 ? -0.4 : 0.1 - land * 0.7);
      b.hx = b.hy = 0;
      if (k >= 1) (b.f = -1), (b.u = 0), (b.is = 0);
    } else if (S.line) {
      // on the line: balance, look about, and squeeze up when it swings
      const p = spot(flock.at, i),
        settle = Math.exp(-b.u * 1.6);
      b.x = p[0];
      b.z = p[2];
      b.y = p[1];
      b.ry = turnTo(b.ry, World.homes.tailor.ry + (i - 1) * -0.25, dt, 6);
      rx = Math.sin(b.u * 9) * 0.5 * settle + Math.sin(t * 1.4 + i * 0.3) * 0.05;
      wing = settle > 0.25 ? settle : 0;
      beat = Math.sin(b.u * 30) * 0.4;
      b.hy = ease(b.hy, Math.sin(Math.floor(t * 0.8 + i * 1.7) * 2.4) * 0.9, dt, 12);
      hz = Math.sin(Math.floor(t * 0.6 + i) * 3.1) * 0.25;
    } else {
      // something every second or so: a hop, three quick pecks, a look round, or a splash
      if (b.u > (b.is === 'bath' ? 1.7 : 0.85) * (b.is ? 1 : 0.6)) {
        const r = Math.random();
        b.is = S.bath && r < 0.5 ? 'bath' : r < 0.35 ? 'hop' : r < 0.75 ? 'peck' : 'look';
        b.u = 0;
        if (b.is === 'hop') {
          // round its own place, never away from the others
          const p = spot(flock.at, i),
            a = Math.random() * TAU,
            r2 = S.bath ? 0.1 : 0.4;
          b.from[0] = b.x;
          b.from[2] = b.z;
          b.tx = p[0] + Math.cos(a) * r2;
          b.tz = p[2] + Math.sin(a) * r2;
          b.turn = Math.atan2(b.tx - b.x, b.tz - b.z);
        }
        b.look = rnd(-0.9, 0.9);
      }
      b.hx = b.hy = 0;
      if (b.is === 'hop') {
        const q = clamp(b.u / 0.62, 0, 1),
          e = (Math.floor(q * 2.999) + smooth(0, 1, (q * 2.999) % 1)) / 3;
        b.ry = turnTo(b.ry, b.turn, dt, 16);
        b.x = lerp(b.from[0], b.tx, e);
        b.z = lerp(b.from[2], b.tz, e);
        up = q < 1 ? Math.abs(Math.sin(q * 3 * Math.PI)) * 0.07 : 0;
      } else if (b.is === 'peck') {
        const q = Math.max(0, Math.sin(b.u * 22)) * (b.u < 0.72 ? 1 : 0);
        rx = q * 0.75;
        b.hx = q * 0.5;
      } else if (b.is === 'look') {
        b.hy = b.look;
        hz = b.look * 0.35;
      } else if (b.is === 'bath') {
        // down on the belly, wings whirring, drops everywhere
        const k = bell(b.u / 1.6);
        rx = 0.25 * k;
        wing = 0.55 * k;
        beat = Math.sin(b.u * 60) * k;
        up = -0.035 * k;
        if (k > 0.4 && Math.random() < dt * 14) Life.puff('drop', b.x + rnd(-0.12, 0.12), b.y + 0.12, b.z, rnd(-0.6, 0.6), rnd(0.7, 1.3), rnd(-0.4, 0.4), 0.04, 0.45, '#e4f8ff', 5);
      }
      b.y = World.y(b.x, b.z);
    }
    if (!Life.near(b.x, b.z)) return;
    const cold = E.snow ? 1.13 : 1; // a ball of feathers in winter
    Life.frame(b.x, b.y + up, b.z, b.ry, 1.3, rx);
    Life.limb('sparrow', i, 0, 0, 0, 0, 0, 0, cold, 1, 1);
    Life.limb('sparrowhead', i, 0, 0.175, 0.055, b.hx, b.hy, hz);
    for (const q of [0, 1]) {
      const m = q ? 1 : -1,
        f = 1 - wing;
      Life.limb('sparrowwing', i * 2 + q, m * (0.066 + 0.012 * f) * (f ? cold : 1), 0.14, 0.02 + 0.035 * f, 1.3 * f, m * 1.42 * f, m * (0.2 + beat * 0.85) * wing, 1); // folded: along the flank, edge down
    }
  }

  /* ---------- butterflies ---------- */
  const guest = { f: -1, k: 0, still: 0, on: 0, x: 0, y: 0, z: 0 }, // the one that sits on your head
    top = new THREE.Vector3(),
    ray = new THREE.Raycaster();
  let crown = null; // which body `top` was measured on
  // the highest place of your head, hat and all, measured once for every outfit
  function measure(R) {
    R.g.updateMatrixWorld(true);
    top.setFromMatrixPosition(R.head.matrixWorld);
    ray.set(new THREE.Vector3(top.x, top.y + 3, top.z), new THREE.Vector3(0, -1, 0));
    const hit = ray.intersectObject(R.g, true).find((h) => h.object.visible);
    if (hit) top.copy(hit.point);
    else top.y += 0.5;
    R.head.worldToLocal(top);
    crown = R;
  }
  function trust() {
    const y = E.you,
      g = guest;
    g.still = y.mv || !E.free || y.act || E.night > 0.3 ? 0 : g.still + dt;
    if (g.f < 0) return;
    g.k = clamp(g.k + (g.on ? dt / 2.6 : -dt / 1.6), 0, 1);
    if (g.on && (!g.still || g.still > 40)) (g.on = 0), g.still && (g.still = -30);
    if (!g.on && g.k <= 0) g.f = -1;
    if (crown !== y.R) return void (g.on = 0);
    const h = v3.copy(top).applyMatrix4(y.R.head.matrixWorld);
    g.x = h.x;
    g.y = h.y + 0.015;
    g.z = h.z;
  }
  const v3 = new THREE.Vector3();
  // butterfly f would now be at x, y, z
  function fly(f, x, y, z, ry) {
    const g = guest;
    let flap = 0.25 + Math.abs(Math.sin(t * 13 + f.i)) * 1.05,
      tip = 0.1;
    // the first two are neighbours: every half minute they whirl up round each other
    if (f.i < 2 && !calm) {
      const u = t % 27,
        k = smooth(8, 10, u) * (1 - smooth(15, 17.5, u)),
        a = t * 5.2 + f.i * Math.PI,
        up = clamp((u - 9) / 6, 0, 1);
      if (k > 0) {
        x = lerp(x, 10.5 + Math.cos(a) * 0.3, k);
        z = lerp(z, 11.8 + Math.sin(a) * 0.3, k);
        y = lerp(y, World.y(10.5, 11.8) + 0.9 + up * 1.7, k);
        ry = turnTo(ry, -a, 1, k);
      }
    }
    if (g.f < 0 && g.still > 5 && E.free && Math.hypot(x - E.you.x, z - E.you.z) < 13) {
      if (crown !== E.you.R) measure(E.you.R);
      g.f = f.i;
      g.on = 1;
      g.k = 0;
    }
    if (g.f === f.i && g.k > 0) {
      const e = g.k * g.k * (3 - 2 * g.k),
        sit = smooth(0.94, 1, g.k);
      x = lerp(x, g.x, e);
      z = lerp(z, g.z, e);
      y = lerp(y, g.y + 0.03, e) + bell(g.k) * 0.5 + Math.sin(t * 7) * 0.09 * (1 - sit) * bell(g.k);
      ry = turnTo(ry, E.you.ry + 0.7, 1, e);
      flap = lerp(flap, 0.75 + Math.sin(t * 1.7) * 0.55, sit); // wings open, wings shut, no hurry
      tip = lerp(tip, 0, sit);
    }
    Life.put('fly', f.i * 2, x, y, z, ry, 1.35, tip, -flap);
    Life.put('fly', f.i * 2 + 1, x, y, z, ry, 1.35, tip, flap);
  }

  /* ---------- rings where a fish went out and in (sea.js draws the fish itself) ---------- */
  const was = Sea.LEAPS.map(() => 9);
  function leaps() {
    if (calm) return;
    for (let i = 0; i < was.length; i++) {
      const [x, z, h, way] = Sea.LEAPS[i],
        T = way === 2 ? 3 : 1,
        u = ((U.uTime.value / 11 + h) % 1) * 13,
        n = u < T ? Math.floor(u) : 9,
        old = was[i];
      if (n === old) continue;
      was[i] = n;
      if (!Life.near(x, z, 28)) continue;
      const f = (n === 9 ? T : n) - 0.5 * T;
      Life.splash(x + Math.cos(h * 9) * f * 1.5, 0.05, z + Math.sin(h * 9) * f * 1.5, n === 9 ? 0.9 : 0.6);
    }
  }

  function tick(e, time, d) {
    E = e;
    t = time;
    dt = d;
    // The beach mirror puts the lens right on the cat’s wall.
    if (!e.portrait) puss();
    birds();
    trust();
    leaps();
  }
  return { pieces, gull, fly, tick, get state() { return { cat, flock, guest, SITES }; } };
})();
