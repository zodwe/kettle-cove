/* Bellies and tables. Whoever sits down needs room for what they have in front: the table gives way, and a big belly makes a show of it.
   Up again, they put it back where it was. The table is part of the one big mesh of the room: only its own corners are moved (Room.tops).
     sit(c)          somebody sat down        leave(c, way)  the way out, by way of the front of the table
     back(c)         they stand there: secs it takes, or 0      tick   every frame, before anybody is posed */
const Shove = (() => {
  const { ACTS, NOW: M, arm, env, hump } = Moves,
    { sin, cos, abs, max, min, PI } = Math,
    calm = matchMedia('(prefers-reduced-motion:reduce)').matches,
    // how far everybody reaches forward at the height of a table, measured from the middle of the chair (tools/belly.js)
    BELLY = { pell: 0.39, bram: 0.5, finlo: 0.39, thimble: 0.55, nim: 0.32, juniper: 0.32, marlo: 0.66, quill: 0.25, hush: 0.3, poppy: 0.33, tumble: 0.34, rusty: 0.39, iris: 0.53, rory: 0.47, basil: 0.36, olive: 0.43, burl: 0.52, mabel: 0.44, nutmeg: 0.36, swatch: 0.41, curtis: 0.44, truffle: 0.45, penny: 0.46,
      groom: 0.4, twitch: 0.36, rub: 0.4, belly: 0.46, swish: 0.39, croak: 0.37, sniff: 0.33, sneeze: 0.4 },
    // the ones who make a show of it, and how: bump, bump, shove; a deep breath and pop; wriggling in; one long scrape
    SHOW = { bram: 'bump', burl: 'pop', marlo: 'wriggle', thimble: 'scrape', rory: 'bump', penny: 'wriggle', truffle: 'pop', mabel: 'wriggle', tumble: 'scrape', curtis: 'pop', belly: 'bump', croak: 'pop', sneeze: 'wriggle' },
    MORE = 0.07, // these make a little more room than they need
    SHOWS = {
      // p: how far the table has gone; the belly's own part is in heave
      bump: { len: 1.5, p: (u) => 0.3 * smooth(0.28, 0.36, u) + 0.3 * smooth(0.62, 0.7, u) + 0.4 * smooth(0.98, 1.2, u), hits: [0.3, 0.64, 1.02] },
      pop: { len: 1.3, p: (u) => smooth(0.72, 0.82, u) * 1.14 - 0.14 * smooth(0.86, 1.1, u), hits: [0.74] },
      wriggle: { len: 1.5, p: (u) => smooth(0.15, 1.25, u), hits: [0.3, 0.72, 1.14] },
      scrape: { len: 1.4, p: (u) => smooth(0.3, 1.2, u), hits: [0.34] },
      plain: { len: 0.7, p: (u) => smooth(0.12, 0.6, u), hits: [] },
      // and back again
      hands: { len: 1.25, p: (u) => 0.5 * smooth(0.16, 0.42, u) + 0.5 * smooth(0.6, 0.88, u), hits: [0.18, 0.62] },
      rear: { len: 1.35, p: (u) => 0.4 * smooth(0.22, 0.32, u) + 0.6 * smooth(0.68, 0.82, u), hits: [0.24, 0.7] },
      quiet: { len: 0.5, p: (u) => smooth(0, 0.5, u), hits: [] },
    },
    S = []; // by table: { at: how far it stands off, from, to, u, how, c, parts, seat }
  const key = (c) => [c.reg?.id, c.who].find((k) => BELLY[k]) || (BELLY[c.b.R.habit] ? c.b.R.habit : 'rub'),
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
  const of = (t) => (S[t] ||= { t, at: 0, from: 0, to: 0, u: 9, how: 'quiet', need: new Map() });
  function wants(c) {
    const s = seat(c);
    if (s.ry) return 0; // at the ends of a long table there is room enough
    const P = Furnish.PLAN(s.n),
      k = key(c),
      gap = Room.SEAT[c.tb].home - s.z - P.d;
    return max(0, BELLY[k] - gap + 0.03) + (SHOW[k] ? MORE : 0);
  }
  // as far as the next table, the wall or somebody's chair allows
  function room(t, d) {
    const L = [...Room.now.T, ...Room.now.decor],
      p = Room.now.T[t];
    for (; d > 0.03; d -= 0.04) if (Room.fits({ ...p, z: p.z + d }, L.filter((q) => q !== p))) return d;
    return 0;
  }
  function sit(c) {
    const s = seat(c);
    for (const q of Room.SEAT) q.home ??= q.tz;
    const q = of(s.t),
      w = wants(c),
      d = room(s.t, w);
    q.need.set(c, d);
    c.b.R.lean = 0;
    c.short = min(0.2, max(0, w - d)); // no room: they sit back as far as they can
    if (d > q.to + 0.02) go(q, d, calm ? 'quiet' : SHOW[key(c)] || 'plain', c);
    c.b.R.scoot = calm ? c.short : min(0.2, c.short + max(0, d - q.at));
  }
  function go(q, to, how, c) {
    Object.assign(q, { from: q.at, to, u: 0, how, c, hit: 0 });
  }
  // what is left when this one is gone
  const rest = (q, c) => [...q.need].reduce((m, [o, d]) => (o === c ? m : max(m, d)), 0);
  function leave(c, way) {
    c.b.R.scoot = 0;
    c.b.R.heave = null;
    const q = S[seat(c)?.t];
    if (!q || !q.need.has(c)) return way;
    if (calm || q.to - rest(q, c) < 0.04) return q.need.delete(c), way;
    const s = seat(c),
      P = Furnish.PLAN(s.n),
      x = s.n > 1 ? Room.TB[c.tb][0] : s.tx,
      at = [x, s.tz + P.d + 0.34];
    if (way.length < 2 || Room.shut(...at, 0.18)) return q.need.delete(c), way;
    const on = way.length > 2 || c.P ? way.at(c.P ? -1 : -2) : way.at(-1),
      more = [...Room.path(...at, ...on), ...(c.P ? [] : [way.at(-1)])];
    c.back = more.length;
    return [way[0], ...Room.path(...way[0], ...at), ...more];
  }
  function back(c) {
    c.back = 0;
    const q = S[seat(c)?.t];
    if (!q || !q.need.has(c)) return 0;
    const to = rest(q, c),
      b = c.b,
      rear = !!SHOW[key(c)];
    q.need.delete(c);
    if (q.at - to < 0.03) return 0;
    go(q, to, rear ? 'rear' : 'hands', c);
    q.z0 = b.z;
    b.ry = rear ? 0 : PI;
    gesture(b, rear ? 'shove-rear' : 'shove-hands', SHOWS[q.how].len);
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
  ACTS['shove-rear'] = (u) => {
    // over the shoulder, and then with what one sat on
    const h = env(u, 0.18, 0.25, 0.34, 0.46) + env(u, 0.62, 0.7, 0.84, 0.98) * 1.25,
      look = env(u, 0, 0.1, 0.16, 0.24) + env(u, 0.42, 0.5, 0.58, 0.64);
    M.hy += look * 0.9;
    M.z -= h * 0.12;
    M.bx += h * 0.36 + look * 0.1;
    M.hx -= h * 0.3;
    M.y += h * 0.03;
    M.sq += h * 0.07;
    M.open += h * 0.5;
    M.big = max(M.big, h * 0.7);
    M.tail += h * 0.5;
    arm(0, max(h, look), -0.4, 0.75, -0.7);
    arm(1, max(h, look), -0.4, 0.75, -0.7);
    M.joy += u > 1.02 ? 1 : 0;
    M.y += hump(u, 1.02, 1.3) * 0.08;
  };
  // on the chair, for models.js: what the belly does while the table goes
  function heave(H, how, u) {
    H.z = H.sq = H.rz = H.bx = H.open = H.big = H.joy = 0;
    if (how === 'bump')
      for (const [t, k] of [[0.3, 0.8], [0.64, 1], [1.05, 1.3]]) {
        const h = env(u, t - 0.14, t - 0.02, t + 0.06, t + 0.22);
        H.z += h * 0.06 * k;
        H.sq += h * 0.06 * k;
        H.bx -= h * 0.1 * k;
        H.big = max(H.big, h * k);
      }
    if (how === 'pop') {
      const breath = env(u, 0.1, 0.68, 0.72, 0.8);
      H.sq += breath * 0.1 + hump(u, 0.72, 0.95) * 0.16;
      H.bx -= breath * 0.12;
      H.open += hump(u, 0.74, 1.15);
      H.big = max(breath, hump(u, 0.7, 1.2));
    }
    if (how === 'wriggle') {
      const k = env(u, 0.1, 0.25, 1.15, 1.35);
      H.rz += sin(u * 15) * 0.13 * k;
      H.sq += abs(sin(u * 15)) * 0.05 * k;
    }
    if (how === 'scrape') {
      const k = env(u, 0.25, 0.4, 1.1, 1.3);
      H.bx -= k * 0.14;
      H.sq += k * 0.07 + sin(u * 50) * 0.008 * k;
      H.open += k * 0.25;
    }
    const L = SHOWS[how].len;
    H.joy = how !== 'plain' && u > L - 0.32 ? 1 : 0; // comfortable now
  }

  /* ---------- every frame ---------- */
  function tick(dt, folk, soil) {
    for (const q of S) {
      if (!q) continue;
      const first = Room.SEAT.find((s) => s.t === q.t);
      if (!first) {
        S[q.t] = undefined;
        continue;
      }
      for (const c of q.need.keys()) if (!folk.includes(c)) q.need.delete(c);
      const left = rest(q);
      if (q.u > SHOWS[q.how].len && q.to > left + 0.04 && ![...q.need.keys()].some((c) => c.back)) go(q, left, 'quiet');
      const idle = q.u > SHOWS[q.how].len + 0.5;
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
        p = calm ? smooth(0, 0.4, q.u) : W.p(q.u),
        at = q.u >= W.len ? q.to : q.from + (q.to - q.from) * p,
        d = at - q.at;
      q.at = at;
      if (d) along(q.t, d, folk, soil);
      // each push makes it rock, and rattles what stands on it
      let tilt = 0,
        roll = 0,
        up = 0;
      const b = q.c?.b,
        back = q.how === 'rear' || q.how === 'hands';
      if (!calm)
        W.hits.forEach((t, i) => {
          const v = q.u - t;
          if (v < 0) return;
          if (q.hit <= i) (q.hit = i + 1), Sound.play('shove', i, q.how === 'hands' ? 0.6 : 1);
          const k = Math.exp(-v * 7) * (q.how === 'hands' ? 0.4 : 1);
          tilt += sin(v * 25) * 0.085 * k * (back ? -1 : 1);
          roll += sin(v * 19 + i * 2) * 0.05 * k * (i % 2 ? -1 : 1);
          up += abs(sin(v * 25)) * 0.035 * k;
        });
      if (q.how === 'wriggle' && !calm) roll += sin(q.u * 15) * 0.03 * env(q.u, 0.1, 0.3, 1.1, 1.3);
      if (b && back && q.u <= W.len + 0.1) b.z = q.z0 - (q.from - at); // they follow it
      else if (b && b.sit && !calm) {
        b.R.scoot = min(0.2, (q.c.short || 0) + max(0, q.to - at));
        if (q.u < W.len) heave((b.R.heave ||= {}), q.how, q.u);
        else b.R.heave = null;
      }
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
  return { sit, leave, back, tick, BELLY, SHOW, SHOWS, S };
})();
