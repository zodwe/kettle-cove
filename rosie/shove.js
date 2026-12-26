/* Bellies and tables. Everybody sits down clear of the table: with a round belly a little further back, and tucked in (fit). Only the
   really big ones (BIG) do not fit however they sit, and for them the table gives way. They have no idea how big they are: they sit down as anybody would, thinking of something else, and the belly
   meets the table on its way. It is always the belly that does it, never the hands. Then something has moved, and nobody can say who did it.
   Up again they stop before the table for some innocent reason, and what is behind them knocks it back to where it was. The slim ones slide
   it back by hand. The table is part of the one big mesh of the room: only its own corners are moved (Room.tops).
     sit(c)          somebody sat down        leave(c, way)  the way out, by way of the front of the table
     back(c)         they stand there: secs it takes, or 0      tick   every frame, before anybody is posed */
const Shove = (() => {
  const { ACTS, NOW: M, arm, env, hump } = Moves,
    { sin, cos, abs, max, min, hypot, PI } = Math,
    calm = matchMedia('(prefers-reduced-motion:reduce)').matches,
    // how far everybody reaches forward at the height of a table, measured from the middle of the chair (tools/belly.js)
    BELLY = { pell: 0.39, bram: 0.5, finlo: 0.39, thimble: 0.55, nim: 0.32, juniper: 0.32, marlo: 0.66, quill: 0.25, hush: 0.3, poppy: 0.33, tumble: 0.34, rusty: 0.39, iris: 0.53, rory: 0.47, basil: 0.36, olive: 0.43, burl: 0.52, mabel: 0.44, nutmeg: 0.36, swatch: 0.41, curtis: 0.44, truffle: 0.45, penny: 0.46,
      groom: 0.4, twitch: 0.36, rub: 0.4, belly: 0.46, swish: 0.39, croak: 0.37, sniff: 0.33, sneeze: 0.4 },
    // the big ones, and how each of them sits down without noticing (SITS); then what they are doing when they knock it back (BUMPS)
    SHOW = { burl: 'plonk', bram: 'lower', marlo: 'waddle', thimble: 'clatter', rory: 'blind', penny: 'bounce', truffle: 'yawn', mabel: 'smooth', tumble: 'flop', curtis: 'flourish', iris: 'dither', olive: 'stargaze', belly: 'sigh', croak: 'puff', sneeze: 'sneeze' },
    BYE = { burl: 'bend', bram: 'stretch', marlo: 'sway', thimble: 'turn', rory: 'bend', penny: 'sway', truffle: 'stretch', mabel: 'bend', tumble: 'sway', curtis: 'turn', iris: 'stretch', olive: 'turn', belly: 'bend', croak: 'stretch', sneeze: 'bend' },
    BIG = ['burl', 'marlo'],
    MORE = 0.14, // these may need a little more room than that while they settle
    ALL = ['marlo', 'thimble'], // an accordion and a pair of claws belong to the belly
    TAILS = { truffle: 0.3, iris: 0.22, thimble: 0.14 }, // these need more room behind them
    REAR = { burl: 0.66, marlo: 0.34 }, // how far they reach behind them when they stand: they stop this far from the table, and a bit
    CLEAR = 0.3, // that bit: you must see that nothing touches it yet
    SKID = 0.45, // how fast a table can fly off a belly
    // len: seconds until they sit for good. down: when they come down on the seat. s: how far they have come forward on it, 0 to 1. The table is only
    // moved by what touches it (touch): the belly on the way down, whatever is behind them on the way out (p: how far they have backed into it).
    SHOWS = {
      plonk: { len: 2.9, down: 0.62, s: (u) => smooth(0.5, 0.64, u) },
      lower: { len: 3.0, down: 1.25, s: (u) => 0.35 * smooth(0.45, 0.6, u) + 0.3 * smooth(0.78, 0.92, u) + 0.35 * smooth(1.08, 1.24, u) },
      waddle: { len: 2.9, down: 0.5, s: (u) => 0.25 * (smooth(0.62, 0.76, u) + smooth(0.92, 1.06, u) + smooth(1.22, 1.36, u) + smooth(1.52, 1.66, u)) },
      clatter: { len: 2.7, down: 0.55, s: (u) => smooth(0.44, 0.56, u) },
      blind: { len: 3.0, down: 0.6, s: (u) => 0.45 * smooth(0.48, 0.6, u) + 0.55 * smooth(1.08, 1.2, u) },
      bounce: { len: 2.8, down: 0.5, s: (u) => 0.4 * smooth(0.42, 0.52, u) + 0.33 * smooth(0.88, 0.96, u) + 0.27 * smooth(1.24, 1.32, u) },
      yawn: { len: 3.0, down: 0.55, s: (u) => 0.25 * smooth(0.45, 0.56, u) + 0.75 * smooth(0.95, 1.55, u) },
      smooth: { len: 2.8, down: 1.0, s: (u) => smooth(0.72, 1.02, u) },
      flop: { len: 2.7, down: 0.72, s: (u) => smooth(0.64, 0.74, u) },
      flourish: { len: 2.9, down: 0.95, s: (u) => smooth(0.74, 0.98, u) },
      dither: { len: 3.0, down: 1.15, s: (u) => 0.5 * smooth(0.55, 0.7, u) + 0.5 * smooth(1.02, 1.16, u) },
      stargaze: { len: 2.9, down: 0.9, s: (u) => smooth(0.64, 0.92, u) },
      sigh: { len: 3.0, down: 0.55, s: (u) => 0.4 * smooth(0.44, 0.56, u) + 0.6 * smooth(0.95, 1.4, u) },
      puff: { len: 2.7, down: 0.5, s: (u) => 0.3 * smooth(0.4, 0.5, u) + 0.7 * smooth(1.02, 1.12, u) },
      sneeze: { len: 2.8, down: 0.5, s: (u) => 0.35 * smooth(0.4, 0.5, u) + 0.65 * smooth(1.2, 1.28, u) },
      plain: { len: 0.8, down: 0.45, s: (u) => smooth(0.3, 0.5, u), hits: [0.36] },
      // up again: they rock to get out of the chair
      rise: { len: 0.95, s: () => 1 },
      // and back again
      hands: { len: 1.25, p: (u) => 0.5 * smooth(0.16, 0.42, u) + 0.5 * smooth(0.6, 0.88, u), hits: [0.18, 0.62] },
      bend: { len: 2.3, p: (u) => smooth(0.5, 0.66, u) },
      stretch: { len: 2.3, p: (u) => smooth(0.72, 0.9, u) },
      sway: { len: 2.3, p: (u) => 0.35 * smooth(0.3, 0.42, u) + 0.35 * smooth(0.64, 0.76, u) + 0.3 * smooth(0.98, 1.1, u) },
      turn: { len: 2.2, p: (u) => smooth(0.4, 0.56, u) },
      quiet: { len: 0.5, p: (u) => smooth(0, 0.5, u), hits: [] },
    },
    S = []; // by table: { at: how far it stands off, from, to, u, how, c, parts, v: how fast it slides, rocks: [[since, how hard, which way]] }
  const big = (c) => BIG.includes(key(c)),
    key = (c) => [c.reg?.id, c.who].find((k) => BELLY[k]) || (BELLY[c.b.R.habit] ? c.b.R.habit : 'rub'),
    seat = (c) => Room.SEAT[c.tb];

  /* ---------- the table's own corners ---------- */
  function parts(t) {
    const L = (Room.tops?.[t] || []).map(({ mesh, n, end }) => ({ at: mesh.geometry.attributes.position, n: n * 3, end: end * 3 }));
    const s = Room.SEAT.find((s) => s.t === t),
      x = s.tx - Room.OX,
      z = s.tz;
    // its shade on the floor, and the shine of its candle
    Room.group.traverse((o) => {
      if (!o.isMesh && !o.isPoints) return;
      const a = o.geometry.attributes,
        P = a.position?.array;
      if (o.isPoints && a.s) {
        for (let i = 0; i < P.length; i += 3) if (abs(P[i + 1] - 0.92) < 0.01 && abs(P[i + 2] - z + 0.28) < 0.01 && abs(P[i] - x) < 0.45) L.push({ at: a.position, n: i, end: i + 3 });
      } else if (o.isMesh && a.q && a.a && o.renderOrder === 1)
        for (let i = 0; i + 11 < P.length; i += 12) if (abs((P[i] + P[i + 6]) / 2 - x) < 0.02 && abs((P[i + 2] + P[i + 8]) / 2 - z) < 0.02) L.push({ at: a.position, n: i, end: i + 12, flat: 1 });
    });
    for (const q of L) q.was = q.at.array.slice(q.n, q.end);
    return { L, x, z };
  }
  // dz: how far off, tilt and roll: how it wobbles, up: a hop
  function put(q, dz, tilt, roll, up) {
    for (const { at, n, end, was, flat } of q.parts.L) {
      const P = at.array,
        { x, z } = q.parts;
      for (let i = 0; i < was.length; i += 3) {
        const X = was[i] - x,
          Y = was[i + 1],
          Z = was[i + 2] - z;
        P[n + i] = x + X + (flat ? 0 : Y * roll);
        P[n + i + 1] = Y + (flat ? 0 : up - Z * tilt - X * roll);
        P[n + i + 2] = z + Z + dz + (flat ? 0 : Y * tilt);
      }
      at.addUpdateRange?.(n, end - n);
      at.needsUpdate = true;
    }
  }
  // everything that stands on it goes along
  function along(t, d, folk, soil) {
    Room.SEAT.forEach((s, i) => {
      if (s.t !== t) return;
      s.tz += d;
      Room.TB[i][1] += d;
      for (const c of folk) if (c.tb === i && c.at) c.at[2] += d;
      for (const o of soil) if (o.tb === i) o.z += d;
    });
  }

  /* ---------- how much, and where it can go ---------- */
  const of = (t) => (S[t] ||= { t, at: 0, from: 0, to: 0, u: 9, how: 'quiet', v: 0, rocks: [], need: new Map() });
  function wants(c) {
    const s = seat(c);
    if (s.end) return 0; // at the ends of a long table there is room enough
    const P = Furnish.PLAN(s.n),
      k = key(c),
      gap = (s.r ? Math.hypot(s.x - Room.TB[c.tb][0], s.z - Room.TB[c.tb][1]) : s.home - s.z) - P.d;
    return max(0, BELLY[k] - gap + 0.03) + (big(c) ? MORE : 0);
  }
  // Where the table has to be for this body as it is now: only what is between the lower and the upper side of the top counts.
  // side 1: what is before them, -1: what is behind them
  const at0 = new THREE.Vector3();
  function touch(c, side) {
    const R = c.b.R,
      m = R.mesh,
      s = seat(c),
      { w, d } = Furnish.PLAN(s.n),
      A = m.geometry.attributes;
    const all = ALL.includes(key(c)) || (side < 0 && TAILS[key(c)]);
    if (!R.trunk || R.trunk.all !== all) {
      const N = m.skeleton.bones,
        own = [R.b.in, R.b.body].map((o) => N.indexOf(o));
      R.trunk = Object.assign([], { all });
      for (let i = 0; i < A.position.count; i++) {
        let k = 0;
        for (let j = 0; j < 4; j++) if (own.includes(A.skinIndex.getComponent(i, j))) k += A.skinWeight.getComponent(i, j);
        if (k > 0.5 || all) R.trunk.push(i);
      }
    }
    R.g.updateMatrixWorld(true);
    let z = -side * 99;
    for (const i of R.trunk) {
      at0.fromBufferAttribute(A.position, i);
      m.applyBoneTransform(i, at0);
      at0.applyMatrix4(m.matrixWorld);
      if (at0.y < 0.69 || at0.y > (all ? 1.05 : 0.85)) continue;
      const x = abs(at0.x - s.tx),
        r = s.n > 1 ? (x < w ? d : 0) : x < w ? Math.sqrt(w * w - x * x) : 0;
      if (r) z = side > 0 ? max(z, at0.z + r) : min(z, at0.z - r);
    }
    return z - s.home;
  }
  // as far as the next table, the wall or somebody's chair allows
  function room(t, d) {
    const L = [...Room.now.T, ...Room.now.decor],
      p = Room.now.T[t];
    for (; d > 0.03; d -= 0.04) if (Room.fits({ ...p, z: p.z + d }, L.filter((q) => q !== p))) return d;
    return 0;
  }
  // w: how much of the belly would be over the table. The chair has room for some of it, and they hold in the rest
  function fit(c, w) {
    const R = c.b.R;
    R.scoot = min(0.24, w);
    R.tuck = max(0, w - 0.24) / BELLY[key(c)];
    return 0;
  }
  function sit(c) {
    const s = seat(c);
    for (const q of Room.SEAT) q.home ??= q.tz;
    // For a turned table, lean back in the chair. The forward shove is along the room’s z axis.
    if (!big(c) || s.r) return fit(c, wants(c));
    const q = of(s.t),
      w = wants(c),
      d = room(s.t, w);
    q.need.set(c, d);
    c.b.R.lean = 0;
    c.short = min(0.2, max(0, w - d)); // no room: they sit back as far as they can
    const free = !calm && !s.ry;
    if (!free && d > q.to + 0.02) go(q, d, calm ? 'quiet' : 'plain', c);
    q.max = max(q.at, d);
    c.fuss = calm ? null : { how: SHOW[key(c)] || 'plain', u: 0, from: q.at, big: free };
    if (free) q.need.set(c, q.at);
    c.b.R.scoot = calm ? c.short : free ? 0.2 : min(0.2, c.short + max(0, d - q.at));
    if (calm || !SHOW[key(c)]) return 0;
    // instead of what others do when they sit down (visits.js)
    c.b.act = null;
    return (c.fid = SHOWS[SHOW[key(c)]].len + 0.3);
  }
  function go(q, to, how, c) {
    Object.assign(q, { from: q.at, to, u: 0, how, c, hit: 0 });
  }
  // what is left when this one is gone
  const rest = (q, c) => [...q.need].reduce((m, [o, d]) => (o === c ? m : max(m, d)), 0);
  function leave(c, way) {
    c.b.R.scoot = c.b.R.tuck = 0;
    c.fuss = c.b.R.heave = null;
    const q = S[seat(c)?.t];
    if (!q || !q.need.has(c)) return way;
    q.to = max(q.to, q.at);
    if (calm || q.to - rest(q, c) < 0.04) return q.need.delete(c), way;
    const s = seat(c),
      P = Furnish.PLAN(s.n),
      x = s.n > 1 ? Room.TB[c.tb][0] : s.tx,
      at = [x, s.tz + P.d + (REAR[key(c)] || 0.34) + CLEAR + (TAILS[key(c)] || 0)];
    if (way.length < 2 || Room.shut(...at, 0.18)) return q.need.delete(c), way;
    const on = way.length > 2 || c.P ? way.at(c.P ? -1 : -2) : way.at(-1),
      more = [...Room.path(...at, ...on), ...(c.P ? [] : [way.at(-1)])];
    c.back = more.length;
    if (SHOW[key(c)]) {
      // first out of the chair: that takes two goes
      c.fuss = { how: 'rise', u: 0, big: 1 };
      c.b.sit = 1;
      c.pause = SHOWS.rise.len;
    }
    return [way[0], ...Room.path(...way[0], ...at), ...more];
  }
  function back(c) {
    c.back = 0;
    const q = S[seat(c)?.t];
    if (!q || !q.need.has(c)) return 0;
    const to = rest(q, c),
      b = c.b,
      how = BYE[key(c)];
    q.need.delete(c);
    if (q.at - to < 0.03) return 0;
    go(q, to, how || 'hands', c);
    q.z0 = b.z;
    q.hit = 0;
    b.ry = how ? 0 : PI;
    gesture(b, 'shove-' + q.how, SHOWS[q.how].len);
    return SHOWS[q.how].len;
  }

  /* ---------- the bodies ---------- */
  ACTS['shove-hands'] = (u) => {
    const p = env(u, 0.1, 0.2, 0.42, 0.5) + env(u, 0.52, 0.62, 0.88, 0.98),
      k = env(u, 0, 0.12, 0.9, 1.05);
    arm(0, k, -1.35, 0.02, -0.12);
    arm(1, k, -1.35, 0.02, -0.12);
    M.bx += 0.14 * k + 0.2 * p;
    M.hx -= 0.16 * p;
    M.sq -= 0.05 * p;
    M.g0 += p * 0.35;
    M.g1 -= p * 0.45;
    M.shut += p > 0.5 ? 1 : 0;
    // there. Hands clean
    const c = env(u, 1, 1.06, 1.2, 1.25);
    M.joy += c;
    M.y += c * 0.04;
  };
  // Something behind them went bump. a: first over this shoulder, then over the other; and there is nobody
  const whoWasThat = (u, a, side = 1) => {
    const jump = hump(u, a, a + 0.24),
      l = env(u, a + 0.16, a + 0.3, a + 0.52, a + 0.64),
      r = env(u, a + 0.62, a + 0.76, a + 0.96, a + 1.08);
    M.y += jump * 0.06;
    M.big = max(M.big, env(u, a, a + 0.05, a + 0.9, a + 1.05));
    M.hy += (l * 0.95 - r * 0.95) * side;
    M.ry += (l * 0.18 - r * 0.18) * side;
    M.hz += (l - r) * 0.08 * side;
  };
  // looks for something on the floor, and sticks out behind
  ACTS['shove-bend'] = (u) => {
    const h = env(u, 0.12, 0.5, 0.78, 1.02);
    M.bx += h * 0.72;
    M.hx += h * 0.15;
    M.z -= h * 0.16;
    M.sq -= h * 0.04;
    M.hy += sin(u * 9) * 0.22 * env(u, 0.3, 0.42, 0.5, 0.56);
    arm(0, h, -0.75, 0.12, -0.2);
    arm(1, h, -0.75, 0.12, -0.2);
    whoWasThat(u, 1.0);
    M.joy += u > 2.1 ? 1 : 0;
  };
  // a good long stretch after a meal, a little too far back
  ACTS['shove-stretch'] = (u) => {
    const h = env(u, 0.08, 0.6, 0.92, 1.08);
    arm(0, h, -2.75, 0.25, -0.2);
    arm(1, h, -2.75, 0.25, -0.2);
    M.bx -= h * 0.2;
    M.hx -= h * 0.28;
    M.z -= smooth(0.55, 0.85, u) * env(u, 0, 0.1, 1.2, 1.5) * 0.14;
    M.sq += h * 0.09;
    M.shut += h > 0.4 ? 1 : 0;
    M.open += h * 0.8;
    whoWasThat(u, 1.02, -1);
  };
  // a few steps of a dance, all in the hips. This one never notices
  ACTS['shove-sway'] = (u) => {
    const k = env(u, 0.05, 0.25, 1.75, 2.1),
      v = sin((u - 0.02) * 9.2) * k;
    M.x += v * 0.07;
    M.rz += v * 0.17;
    M.hz -= v * 0.2;
    M.z -= k * 0.1;
    M.y += abs(v) * 0.035;
    M.sq -= abs(v) * 0.03;
    M.g0 += max(0, v) * 0.4;
    M.g1 += max(0, -v) * 0.4;
    M.shut += k > 0.4 ? 1 : 0;
    M.joy += 1;
    arm(0, k, -0.7 - v * 0.4, 0.35, -1);
    arm(1, k, -0.7 + v * 0.4, 0.35, -1);
    M.tail += k * 0.6;
  };
  // forgot something? Swings round to look, and what is behind swings too
  ACTS['shove-turn'] = (u) => {
    const h = env(u, 0.2, 0.52, 0.78, 1.02);
    M.ry += h * 0.95;
    M.hy += h * 0.5;
    M.z -= h * 0.12;
    M.sq -= hump(u, 0.4, 0.62) * 0.04;
    arm(0, env(u, 0.05, 0.2, 0.7, 0.95), -0.6, 0.1, -1.5); // pats the pockets
    arm(1, env(u, 0.05, 0.2, 0.7, 0.95), -0.6 + sin(u * 22) * 0.12, 0.1, -1.5);
    whoWasThat(u, 1.0, -1);
  };

  /* ---------- on the chair, for models.js ---------- */
  // everybody comes down onto the seat from a little hop, thinking of something nice
  const come = (u, down, high = 0.2, dream = 1) => {
    const up = u < down ? smooth(0, 0.18, u) * (1 - smooth(down - 0.24, down, u)) : 0,
      land = hump(u, down - 0.02, down + 0.26);
    M.y += up * high;
    M.g0 += up * 0.55;
    M.g1 += up * 0.55;
    M.sq += up * 0.04 - land * 0.1;
    M.bx -= env(u, 0.05, 0.2, down, down + 0.3) * 0.13; // the belly first
    M.hx -= env(u, 0.05, 0.2, down, down + 0.35) * 0.2 * dream; // the nose in the air
    return up;
  };
  // They see that the table is not where it was. at: when; side: where they look first
  const puzzled = (u, at, side = 1) => {
    const look = env(u, at, at + 0.14, at + 0.42, at + 0.54),
      l = env(u, at + 0.5, at + 0.62, at + 0.84, at + 0.94),
      r = env(u, at + 0.92, at + 1.04, at + 1.24, at + 1.36);
    M.hx += look * 0.3;
    M.hz += look * 0.2 * side;
    M.big = max(M.big, env(u, at + 0.05, at + 0.15, at + 1.2, at + 1.32));
    M.hy += (l - r) * 0.8 * side;
  };
  const SITS = {
    // Burl: hums, comes down like a sack of cement, and wonders who is moving furniture
    plonk(u) {
      come(u, 0.62, 0.3);
      M.shut += u > 0.08 && u < 0.7 ? 1 : 0;
      M.joy += u < 0.7 ? 1 : 0;
      M.hz += sin(u * 13) * 0.1 * env(u, 0.05, 0.15, 0.45, 0.55);
      M.y += hump(u, 0.64, 0.9) * 0.07;
      puzzled(u, 0.85);
      // no idea. A pat on the belly
      const k = env(u, 2.2, 2.35, 2.75, 2.9);
      arm(0, k, -0.75, -0.3, -1.25);
      arm(1, k, -0.75, -0.3, -1.25);
      M.sq += abs(sin(u * 14)) * 0.05 * k;
      M.joy += k > 0.3 ? 1 : 0;
    },
    // Bram: slowly and with dignity, chest out, eyes front; the table gives way inch by inch
    lower(u) {
      come(u, 1.25, 0.24, 0.6);
      M.bx -= env(u, 0.2, 0.4, 1.5, 1.8) * 0.1;
      M.rz += sin(u * 7) * 0.035 * env(u, 0.3, 0.5, 1.1, 1.25);
      M.shut += u > 0.4 && u < 1.15 ? 1 : 0;
      arm(0, env(u, 0.2, 0.4, 1.1, 1.3), -0.1, 0.35, -0.3);
      arm(1, env(u, 0.2, 0.4, 1.1, 1.3), -0.1, 0.35, -0.3);
      // looks along the table, first with one eye. Shipshape
      const k = env(u, 1.6, 1.8, 2.3, 2.45);
      M.bx += k * 0.16;
      M.hz += k * 0.32;
      M.hx += k * 0.12 + hump(u, 2.5, 2.7) * 0.25 + hump(u, 2.7, 2.9) * 0.2;
    },
    // Marlo: gets comfortable, one side and then the other, and the table walks away in step
    waddle(u) {
      come(u, 0.5, 0.2);
      const k = env(u, 0.55, 0.68, 1.6, 1.85),
        v = sin((u - 0.55) * 10.4) * k;
      M.rz += v * 0.2;
      M.hz -= v * 0.22;
      M.x += v * 0.04;
      M.sq -= abs(v) * 0.05;
      M.shut += u > 0.55 && u < 1.9 ? 1 : 0;
      M.joy += 1;
      arm(0, k, -0.25, 0.6 + v * 0.35, -0.5);
      arm(1, k, -0.25, 0.6 - v * 0.35, -0.5);
      M.hy += env(u, 2.0, 2.2, 2.6, 2.8) * 0.5;
    },
    // Thimble: china against wood. The table tips, and Thimble is quite sure the table began it
    clatter(u) {
      come(u, 0.55, 0.22);
      M.rz += sin(max(0, u - 0.5) * 22) * 0.16 * Math.exp(-max(0, u - 0.5) * 4);
      M.big = max(M.big, env(u, 0.5, 0.55, 1.3, 1.5));
      M.y += hump(u, 0.56, 0.8) * 0.1;
      const k = env(u, 1.1, 1.3, 2.2, 2.45);
      M.bx += k * 0.14;
      M.hx += k * 0.16;
      M.hz += sin(u * 5) * 0.14 * k;
      arm(1, k, -1.3, 0.05 + sin(u * 17) * 0.12, -0.35); // shakes a claw at it
    },
    // Rory: sees nothing for hair. Is there a table? Leans forward to find it, and finds it with the belly
    blind(u) {
      come(u, 0.6, 0.22, 0.3);
      const feel = env(u, 0.7, 0.84, 1.24, 1.42);
      arm(0, feel, -1.3 + sin(u * 11) * 0.18, 0.3, -0.15);
      arm(1, feel, -1.3 - sin(u * 11) * 0.18, 0.3, -0.15);
      M.z += feel * 0.03;
      M.hy += sin(u * 7) * 0.3 * feel;
      // blows the fringe out of the eyes
      const b = env(u, 1.65, 1.8, 2.0, 2.12);
      M.hx -= b * 0.3;
      M.open += b * 0.6;
      M.sq += env(u, 1.5, 1.68, 1.78, 1.95) * 0.07;
      M.big = max(M.big, env(u, 2.12, 2.2, 2.7, 2.9));
      M.hy += env(u, 2.2, 2.3, 2.45, 2.55) * 0.5 - env(u, 2.5, 2.6, 2.75, 2.9) * 0.5;
    },
    // Penny: how soft is this chair? Very. Again! Every landing costs the table an inch
    bounce(u) {
      come(u, 0.5, 0.24);
      const a = u > 0.56 && u < 0.96 ? sin(((u - 0.56) / 0.4) * PI) : 0,
        b = u > 0.98 && u < 1.32 ? sin(((u - 0.98) / 0.34) * PI) : 0;
      M.y += a * 0.17 + b * 0.12;
      M.g0 += (a + b) * 0.4;
      M.g1 += (a + b) * 0.4;
      M.sq -= (hump(u, 0.9, 1.1) + hump(u, 1.28, 1.5)) * 0.1;
      M.joy += u < 1.7 ? 1 : 0;
      M.open += (a + b) * 0.8;
      arm(0, max(a, b), -0.6, 1.1, -0.3);
      arm(1, max(a, b), -0.6, 1.1, -0.3);
      // now, where is the table
      const k = env(u, 1.75, 1.95, 2.35, 2.55);
      arm(0, k, -1.45, 0.05, -0.05);
      arm(1, k, -1.45, 0.05, -0.05);
      M.bx += k * 0.22;
      M.big = max(M.big, k);
    },
    // Truffle: a yawn so big that the belly needs a table's worth of room
    yawn(u) {
      come(u, 0.55, 0.2, 0.5);
      const k = env(u, 0.8, 1.45, 1.65, 1.95);
      arm(0, k, -2.6, 0.45, -0.35);
      arm(1, k, -2.6, 0.45, -0.35);
      M.bx -= k * 0.24;
      M.hx -= k * 0.24;
      M.open += k * 1.1;
      M.shut += k > 0.25 ? 1 : 0;
      M.sq += k * 0.09 - hump(u, 1.8, 2.05) * 0.06;
      M.big = max(M.big, hump(u, 2.1, 2.6)); // blinks: was the table not closer just now?
      M.hz += env(u, 2.15, 2.3, 2.6, 2.85) * 0.24;
      M.hx += env(u, 2.15, 2.3, 2.6, 2.85) * 0.18;
    },
    // Mabel: smooths her apron, sits down very neatly, and the table is gone
    smooth(u) {
      const s = env(u, 0.12, 0.25, 0.7, 0.9);
      come(u, 1.0, 0.18, 0.2);
      arm(0, s, -0.45 + sin(u * 12) * 0.22, 0.14, -0.5);
      arm(1, s, -0.45 + sin(u * 12) * 0.22, 0.14, -0.5);
      M.hx += s * 0.2;
      M.joy += u < 1.3 ? 1 : 0;
      // folds her hands on it, but there is only air
      const k = env(u, 1.3, 1.5, 1.8, 1.9);
      arm(0, k, -1.15, -0.2, -0.35);
      arm(1, k, -1.15, -0.2, -0.35);
      M.bx += hump(u, 1.72, 2.1) * 0.26;
      M.big = max(M.big, env(u, 1.74, 1.82, 2.2, 2.35));
      M.joy += u > 2.35 ? 1 : 0;
      arm(1, env(u, 2.3, 2.42, 2.65, 2.8), -1.5, -0.35, -1.6); // giggles into a hoof
    },
    // Tumble: takes a run-up. Hop, flop
    flop(u) {
      come(u, 0.72, 0.4);
      const f = env(u, 0.1, 0.25, 0.6, 0.72);
      arm(0, f, -0.5, 1.5, -0.1);
      arm(1, f, -0.5, 1.5, -0.1);
      M.open += f * 0.9;
      M.joy += u < 1.2 ? 1 : 0;
      M.sq -= hump(u, 0.7, 0.98) * 0.12;
      M.y += hump(u, 0.8, 1.05) * 0.06;
      puzzled(u, 1.15, -1);
    },
    // Curtis: one hand in the air, a turn of the wrist, voila. The table obeys? Of course it does
    flourish(u) {
      come(u, 0.95, 0.24);
      const k = env(u, 0.15, 0.4, 0.95, 1.2);
      arm(1, k, -2.2 + sin(u * 9) * 0.3, 0.5, -0.4);
      M.rz += k * 0.08;
      M.shut += u > 0.2 && u < 1.1 ? 1 : 0;
      M.big = max(M.big, env(u, 1.2, 1.28, 1.6, 1.75));
      M.hx += env(u, 1.2, 1.3, 1.6, 1.75) * 0.22;
      // tries it again, with one finger
      const t = env(u, 1.75, 1.95, 2.35, 2.5);
      arm(1, t, -1.5 + sin(u * 12) * 0.12, 0.05, -0.1);
      M.joy += u > 2.35 ? 1 : 0;
    },
    // Iris: forward, back, forward, back, like a leaf in the wind; one of the forwards has a table in it
    dither(u) {
      come(u, 1.15, 0.22, 0.4);
      const k = env(u, 0.2, 0.35, 1.1, 1.3);
      M.bx += sin(u * 13) * 0.11 * k;
      M.z += sin(u * 13) * 0.02 * k;
      M.hy += sin(u * 4.4) * 0.45 * env(u, 0.2, 0.4, 2.5, 2.9);
      M.big = max(M.big, env(u, 1.4, 1.5, 1.8, 1.95));
    },
    // Olive: looks at the ceiling for stars, all the way down
    stargaze(u) {
      const k = env(u, 0.05, 0.25, 1.5, 1.85);
      come(u, 0.9, 0.2, 0);
      M.hx -= k * 0.42;
      M.hy += sin(u * 3) * 0.2 * k;
      arm(1, env(u, 0.4, 0.6, 1.2, 1.45), -2.35, 0.1, -0.1);
      M.joy += u < 1.3 ? 1 : 0;
      puzzled(u, 1.75);
    },
    // a visiting bear: aaah, at last a chair. The sigh needs room
    sigh(u) {
      come(u, 0.55, 0.22, 0.4);
      const k = env(u, 0.75, 1.4, 1.5, 2.0);
      M.sq += k * 0.12;
      M.bx -= k * 0.16;
      M.hx -= k * 0.2;
      M.shut += u > 0.5 && u < 2.1 ? 1 : 0;
      M.open += env(u, 1.45, 1.6, 1.85, 2.1) * 0.7;
      M.joy += u > 1.95 ? 1 : 0;
      arm(0, env(u, 1.95, 2.1, 2.6, 2.85), -0.75, -0.3, -1.25);
      M.sq += abs(sin(u * 14)) * 0.04 * env(u, 1.95, 2.1, 2.6, 2.85);
    },
    // a frog fills up with air to say hello
    puff(u) {
      come(u, 0.5, 0.34);
      const k = env(u, 0.7, 1.08, 1.2, 1.5);
      M.sq -= k * 0.1;
      M.bx -= k * 0.14;
      M.big = max(M.big, k, env(u, 1.6, 1.68, 2.2, 2.35));
      M.open += env(u, 1.12, 1.18, 1.35, 1.5);
      M.hy += env(u, 1.65, 1.78, 1.98, 2.08) * 0.8 - env(u, 2.06, 2.18, 2.36, 2.48) * 0.8;
    },
    // a hedgehog: ah, ah... tchoo
    sneeze(u) {
      come(u, 0.5, 0.2, 0.3);
      const a = env(u, 0.65, 1.12, 1.18, 1.24),
        b = env(u, 1.18, 1.24, 1.36, 1.6);
      M.hx -= a * 0.4 - b * 0.4;
      M.bx -= a * 0.18 - b * 0.12;
      M.open += a * 0.9 + b * 0.5;
      M.shut += a > 0.3 || b > 0.3 ? 1 : 0;
      M.y += b * 0.06;
      arm(1, b, -1.5, -0.35, -1.6);
      puzzled(u, 1.65, -1);
    },
    plain(u) { come(u, 0.45, 0.12, 0.4); },
    // out of the chair: once is not enough
    rise(u) {
      const a = env(u, 0.06, 0.2, 0.26, 0.4),
        b = env(u, 0.4, 0.55, 0.62, 0.78),
        up = smooth(0.62, 0.92, u);
      M.bx += a * 0.2 + b * 0.28 - up * 0.1;
      M.y += a * 0.05 + b * 0.09 + up * 0.14;
      M.sq -= a * 0.05 + b * 0.06;
      M.g0 += up * 0.6;
      M.g1 += up * 0.6;
      M.shut += a > 0.3 || b > 0.3 ? 1 : 0;
      arm(0, max(a, b), -0.2, 0.6, -0.25);
      arm(1, max(a, b), -0.2, 0.6, -0.25);
    },
  };

  /* ---------- every frame ---------- */
  // a belly and a table: whichever way the body goes, the table gives way, and slides a little further than it was pushed
  function bump(c, f, u, dt) {
    const q = S[seat(c)?.t];
    if (!q || !q.need.has(c)) return;
    if (f.how !== 'rise') c.b.R.scoot = min(0.2, c.short + 0.2 * (1 - SHOWS[f.how].s(u)));
    const z = u > 0.05 ? touch(c, 1) + 0.008 : -9;
    q.push = max(q.push ?? -9, min(z, q.max));
    // nowhere to go: then they sit back
    if (z > q.max + 0.005) c.short = min(0.2, c.short + (z - q.max) * 0.5);
  }
  /* ---------- the chair ---------- */
  // It goes back with whoever sits on it, and spreads until its back is behind them and its arms beside them, or it would stick right through them.
  const C = new Map(), // by seat: { s, k: how far it has spread, 0 to 1, v, L: its own corners, fit }
    // by guest: [half as wide as they are, how far they reach behind their middle, how often that was looked at], on the chair. A teapot is no body, and some only spread when they are comfortable
    FIT = { thimble: [0.5, 0.55, 9], burl: [0.68, 1.16, 9] };
  function corners(s) {
    const L = [],
      x = s.x - Room.OX,
      c = cos(s.ry || 0),
      e = sin(s.ry || 0);
    for (const { mesh, n, end } of Room.legs?.[s.t] || []) {
      const at = mesh.geometry.attributes.position,
        own = [];
      for (let i = n; i < end; i++) {
        const a = at.getX(i) - x,
          b = at.getZ(i) - s.z;
        if (s.n === 1 || hypot(a, b) < 0.48) own.push(i, a * c - b * e, a * e + b * c); // as if it looked towards +z
      }
      if (own.length) L.push({ at, own });
    }
    return L;
  }
  function measure(c) {
    const { R } = c.b,
      m = R.mesh,
      s = seat(c),
      A = m.geometry.attributes,
      N = m.skeleton.bones,
      own = [R.b.in, R.b.body].map((o) => N.indexOf(o)),
      cs = cos(s.ry || 0),
      sn = sin(s.ry || 0);
    let wide = 0,
      deep = 0;
    R.g.updateMatrixWorld(true);
    for (let i = 0; i < A.position.count; i++) {
      let k = 0;
      for (let j = 0; j < 4; j++) if (own.includes(A.skinIndex.getComponent(i, j))) k += A.skinWeight.getComponent(i, j);
      if (k < 0.5) continue;
      at0.fromBufferAttribute(A.position, i);
      m.applyBoneTransform(i, at0);
      at0.applyMatrix4(m.matrixWorld);
      if (at0.y < 0.45 || at0.y > 1.05) continue;
      const a = at0.x - c.b.x,
        b = at0.z - c.b.z;
      wide = max(wide, abs(a * cs - b * sn));
      deep = max(deep, -(a * sn + b * cs));
    }
    return [min(0.68, wide), max(0, deep - (R.scoot || 0))];
  }
  function spread(dt, folk) {
    // Joining two tables replaces every seat record, even across the room. Within
    // one mesh the seat index stays put. Never take a stretched chair as its own rest pose.
    for (const [i, q] of C) if (q.legs !== Room.legs) C.delete(i);
    for (const c of folk) {
      const s = c.b.sit && seat(c);
      if (s && Room.legs?.[s.t] && !C.has(c.tb) && !Together.MOVED[s.t]) C.set(c.tb, { s, k: 0, v: 0, L: corners(s), legs: Room.legs });
    }
    for (const [i, q] of C) {
      const { s } = q;
      if (Together.MOVED[s.t]) continue; // pushed aside, chair and all
      const c = folk.find((c) => c.b.sit && c.tb === i),
        f = c?.fuss;
      q.t = c ? (q.t || 0) + dt : 0;
      const on = c && (!f || (f.how === 'rise' ? f.u < 0.66 : f.u > SHOWS[f.how].down)) && (f || calm || q.t > 0.4);
      if (on) {
        const F = (FIT[key(c)] ||= [0, 0, 0]);
        // looked at a few times while they settle: some lean back
        if (F[2] < 6 && !((q.n = (q.n ?? -1) + 1) % 12)) {
          const m = measure(c);
          F[0] = max(F[0], m[0]);
          F[1] = max(F[1], m[1]);
          F[2]++;
        }
        const [w, d] = F,
          kx = max(1, min(s.n > 1 ? 1.35 : 2.2, w / 0.29)),
          kz = (1 + kx) / 2,
          z = c.b.R.scoot || 0;
        q.fit = [kx, kz, z + max(0, d + 0.05 - 0.26 * kz)];
      }
      if (!q.fit) continue;
      const to = on ? 1 : 0;
      // a spring: it gives a little more than it has to, and comes back
      if (calm) q.k = to;
      else for (let n = max(1, Math.ceil(min(dt, 0.1) / 0.012)), i = 0, h = min(dt, 0.1) / n; i < n; i++) (q.v += ((to - q.k) * 900 - q.v * 40) * h), (q.k += q.v * h);
      if (abs(to - q.k) < 0.002 && abs(q.v) < 0.05) (q.k = to), (q.v = 0);
      const [kx, kz, back] = q.fit,
        now = q.k + back * q.k * 10;
      if (now === q.shown) {
        if (!to && !q.k) C.delete(i);
        continue;
      }
      q.shown = now;
      const x = s.x - Room.OX,
        cs = cos(s.ry || 0),
        sn = sin(s.ry || 0),
        X = 1 + (kx - 1) * q.k,
        Z = 1 + (kz - 1) * q.k;
      for (const { at, own } of q.L) {
        const P = at.array;
        for (let i = 0; i < own.length; i += 3) {
          const j = own[i] * 3,
            a = own[i + 1] * X,
            b = own[i + 2] * Z - back * q.k;
          P[j] = x + a * cs + b * sn;
          P[j + 2] = s.z - a * sn + b * cs;
        }
        at.addUpdateRange?.(own[0] * 3, (own.at(-3) - own[0] + 1) * 3);
        at.needsUpdate = true;
      }
    }
  }
  let T = 0;
  const BUMPS = ['bend', 'stretch', 'sway', 'turn'];
  const rock = (q, k, way) => {
    q.rocks = [...q.rocks.slice(-3), [0, k, way]];
    Sound.play('shove', q.rocks.length % 3, k);
  };
  function tick(dt, folk, soil) {
    // what each of them does on the chair
    for (const c of folk) {
      const f = c.fuss;
      if (!f) continue;
      const u = (f.u += dt),
        R = c.b.R;
      if (u < SHOWS[f.how].len && c.b.sit) {
        R.heave = () => SITS[f.how](u);
        if (f.big) bump(c, f, u, dt);
      } else {
        c.fuss = R.heave = null;
        if (f.how === 'rise') c.b.sit = 0;
      }
    }
    spread(dt, folk);
    T += dt;
    for (const q of S) {
      if (!q) continue;
      const first = Room.SEAT.find((s) => s.t === q.t);
      if (!first) {
        S[q.t] = undefined;
        continue;
      }
      for (const c of q.need.keys()) if (!folk.includes(c)) q.need.delete(c);
      const left = rest(q);
      const busy = [...q.need.keys()].some((c) => c.back || c.fuss);
      if (q.u > SHOWS[q.how].len && q.to > left + 0.04 && !busy) go(q, left, 'quiet');
      const idle = q.u > SHOWS[q.how].len + 0.5 && !busy && !q.v && !q.rocks.length;
      if (first !== q.first) {
        // the room was built anew: the table stands where it always stood
        for (const s of Room.SEAT) s.home ??= s.tz;
        if (!q.at && idle) continue;
        const was = q.at;
        q.first = first;
        q.parts = null;
        q.shown = undefined;
        if (first.tz === first.home && was) for (const [i, s] of Room.SEAT.entries()) if (s.t === q.t) (s.tz += was), (Room.TB[i][1] += was);
      }
      if (idle && q.shown === q.at) continue;
      q.u += dt;
      const W = SHOWS[q.how],
        by = BUMPS.includes(q.how) && q.u < W.len;
      let at = q.at;
      if (by) {
        // they back into it without looking, until it is where it was
        const b = q.c.b,
          z = touch(q.c, -1) - 0.008;
        if (at > q.to + 0.002) b.z = q.z0 - W.p(q.u) * (q.from - q.to + CLEAR + (TAILS[key(q.c)] || 0));
        else if (z < q.to) b.z += q.to - z; // and there it stops, whoever leans on it
        if (z < at - 0.002 && at > q.to) {
          if (q.u - q.hit > 0.2 || !q.hit) rock(q, 1, -1);
          q.hit = q.u;
          at = max(q.to, z);
        }
      } else if (q.to !== q.at || q.u < W.len) at = q.u >= W.len ? q.to : q.from + (q.to - q.from) * (calm ? smooth(0, 0.4, q.u) : W.p ? W.p(q.u) : W.s(q.u));
      if (q.push !== undefined) {
        if (q.push > at) {
          const v = (q.push - at) / max(dt, 0.001);
          if (T - (q.met ?? -9) > 0.16) rock(q, min(1, 0.45 + v * 0.5), 1);
          q.met = T;
          at = min(q.push, at + 3 * dt);
          q.v = max(q.v, min(SKID, v));
        }
        q.push = undefined;
      }
      if (q.v) {
        at = min(q.max, at + q.v * dt);
        q.v *= Math.exp(-13 * dt);
        if (q.v < 0.02 || at >= q.max) q.v = 0;
      }
      if (busy && at > q.at) {
        // it has to stay as far off as it was pushed, for whoever did it
        for (const c of q.need.keys()) if (c.fuss?.big) q.need.set(c, at);
        q.to = q.from = at;
      }
      const d = at - q.at;
      q.at = at;
      if (d) along(q.t, d, folk, soil);
      // each push makes it rock, and rattles what stands on it
      let tilt = 0,
        roll = 0,
        up = 0;
      const b = q.c?.b;
      (W.hits || []).forEach((t, i) => {
        if (!calm && q.u >= t && q.hit <= i && q.u < W.len) (q.hit = i + 1), rock(q, q.how === 'hands' ? 0.45 : 0.6, q.how === 'hands' ? -1 : 1);
      });
      q.rocks = q.rocks.filter((o, i) => {
        const v = (o[0] += dt),
          k = Math.exp(-v * 7) * o[1];
        tilt += sin(v * 25) * 0.085 * k * o[2];
        roll += sin(v * 19 + i * 2) * 0.05 * k * (i % 2 ? -1 : 1);
        up += abs(sin(v * 25)) * 0.035 * k;
        return v < 0.9;
      });
      if (b && q.how === 'hands' && q.u <= W.len + 0.1) b.z = q.z0 - (q.from - at); // they follow it
      else if (b && b.sit && q.how === 'plain' && !calm) b.R.scoot = min(0.2, (q.c.short || 0) + max(0, q.to - at));
      if (!Room.tops) continue;
      if (!q.parts) {
        // as it stands in the mesh, which knows nothing of the shove
        const s = first,
          tz = s.tz;
        s.tz = s.home;
        q.parts = parts(q.t);
        s.tz = tz;
      }
      put(q, at, tilt, roll, up);
      q.shown = at;
    }
  }
  return { parts, sit, leave, back, tick, BELLY, SHOW, BYE, SHOWS, S, BIG };
})();
