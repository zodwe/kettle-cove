/* Two friends at tables next to each other push them together, chairs and all, and move back again before they leave. Two who cannot stand each other
   (RIVALS) turn their chairs round and sit back to back until the food comes. Only the picture and the way round it change: where you have put your
   tables is never touched, and a room that is built anew has everything in its place again (Room.nudge).
     part(c)   somebody wants to get up: true while their table is still on its way home */
const Together = (() => {
  const { ACTS, NOW: M, arm, env, hump } = Moves,
    { sin, cos, abs, max, min, hypot, PI } = Math,
    calm = matchMedia('(prefers-reduced-motion:reduce)').matches,
    // two musicians, a camera and a paintbrush, the quick post and the slow
    RIVALS = [['rory', 'marlo'], ['iris', 'basil'], ['pell', 'tumble']],
    REACH = 3.3, // from the middle of one table to the middle of the next
    GO = 1.75, // seconds for three heaves
    HOPS = [0.35, 0.8, 1.25], // when they begin
    HOP = 0.4,
    MOVED = []; // by table: { t, i: its chair, c, dx, dz, k: how far, 0 to 1, to, u, turn, spin, L, x, z, ry0 }
  let rest = 4,
    built = null; // the room this belongs to
  const did = {}; // who with whom, on which day

  /* ---------- poses, on the chair ---------- */
  // both paws round the edge of the table, and heave. R.pulls: which way
  ACTS.heave = (u, R) => {
    const s = R.pulls || 1,
      k = env(u, 0.1, 0.3, GO - 0.1, GO);
    let h = 0;
    for (const t of HOPS) h += hump(u, t, t + HOP);
    arm(0, k, -1.12, 0.3, -0.5);
    arm(1, k, -1.12, 0.3, -0.5);
    M.bz -= s * (0.06 * k + 0.13 * h);
    M.hz += s * 0.08 * h;
    M.hy += s * 0.35 * k * (1 - h);
    M.sq += 0.05 * h - 0.05 * (hump(u, HOPS[0] + HOP, HOPS[1]) + hump(u, HOPS[1] + HOP, HOPS[2]));
    M.shut += h > 0.35 ? 1 : 0;
    M.joy += u > GO - 0.25 ? 1 : 0;
  };
  // arms folded, nose in the air. R.pulls: the side the other one sits on
  ACTS.hmph = (u, R) => {
    const s = R.pulls || 1,
      T = R.crossed || 60,
      k = env(u, 0, 0.3, T - 0.3, T),
      v = u % 5.2,
      p = env(v, 2.5, 2.8, 3.5, 3.62); // a look over the shoulder, and quickly away again
    arm(0, k, -0.95, -0.42, -1.35);
    arm(1, k, -0.85, -0.42, -1.45);
    M.hx -= 0.2 * k * (1 - p);
    M.shut += k > 0.5 && !p && v < 2.4 ? 1 : 0;
    M.hy += s * p * 1.05;
    M.hx -= hump(v, 3.6, 3.95) * 0.16;
    M.sq += hump(v, 1.1, 1.5) * 0.05 * k; // a deep breath through the nose
    M.puff = max(M.puff || 0, hump(v, 1.1, 1.6) * 0.5);
    M.brow -= 0.5 * k;
    M.g0 += hump(v % 0.6, 0, 0.3) * 0.25 * k * (v > 4 ? 1 : 0); // a foot that taps
  };

  /* ---------- the tables ---------- */
  // the corners of one table and its chair, and where the chair stands
  function take(t, chair) {
    const q = Shove.parts(t),
      s = Room.SEAT.find((s) => s.t === t),
      chairs = (Room.legs?.[t] || []).map(({ mesh, n, end }) => {
        const at = mesh.geometry.attributes.position;
        return { at, n: n * 3, end: end * 3, was: at.array.slice(n * 3, end * 3), leg: 1 };
      });
    return { L: chair ? chairs : [...q.L, ...chairs], x: q.x, z: q.z, cx: s.x - Room.OX, cz: s.z };
  }
  // hop: how high the chair is off the floor, tilt: how the table rocks, turn: how the chair is turned
  function put(q, hop, tilt) {
    const { L, x, cx, cz } = q.parts,
      X = q.dx * q.k,
      Z = q.dz * q.k,
      c = cos(q.turn),
      s = sin(q.turn);
    for (const { at, n, end, was, flat, leg } of L) {
      const P = at.array;
      for (let i = 0; i < was.length; i += 3) {
        const a = was[i] - (leg ? cx : x),
          b = was[i + 1];
        if (leg) {
          const d = was[i + 2] - cz;
          P[n + i] = cx + a * c + d * s + X;
          P[n + i + 1] = b + hop;
          P[n + i + 2] = cz - a * s + d * c + Z;
        } else {
          P[n + i] = was[i] + X + (flat ? 0 : b * tilt);
          P[n + i + 1] = b - (flat ? 0 : a * tilt);
          P[n + i + 2] = was[i + 2] + Z;
        }
      }
      at.addUpdateRange?.(n, end - n);
      at.needsUpdate = true;
    }
  }
  const layout = () => {
    const off = {};
    for (const q of MOVED) if (q && q.to) off[q.t] = [q.dx, q.dz];
    Room.nudge(off);
  };

  /* ---------- who, and is there room? ---------- */
  const rivals = (a, b) => RIVALS.some((p) => p.includes(a) && p.includes(b)),
    waiting = (c) => c.who && c.b.sit && !c.sad && !c.nap && !c.banter && !c.fuss && ['order', 'cook'].includes(c.st) && c.t > 0.5 && !c.b.act?.startsWith('g-') && !MOVED[Room.SEAT[c.tb]?.t],
    single = (c) => !Room.SEAT[c.tb].r && Room.SEAT[c.tb].n === 1 && Room.SEAT[c.tb].z < Room.d && !Shove.S[Room.SEAT[c.tb].t]?.v,
    // no belly has moved this table
    lone = (c) => {
      const S = Shove.S[Room.SEAT[c.tb].t];
      return !S?.need.size && !(S?.at > 0.01);
    };
  // nobody stands in this part of the room, or is about to walk through it: [from x, to x, from z, to z]
  function clear(box, all, but) {
    const r = 0.45,
      hit = (x, z) => x > box[0] - r && x < box[1] + r && z > box[2] - r && z < box[3] + r;
    for (const b of all) {
      if (!b || but.includes(b) || b.sit) continue;
      if (hit(b.x, b.z)) return false;
      let [x, z] = [b.x, b.z];
      for (const p of b.path || []) {
        const n = Math.ceil(hypot(p[0] - x, p[1] - z) / 0.3);
        for (let i = 1; i <= n; i++) if (hit(x + ((p[0] - x) * i) / n, z + ((p[1] - z) * i) / n)) return false;
        [x, z] = p;
      }
    }
    return true;
  }
  // the free seats at a single table right beside this one
  const beside = (tb, free) => {
    const s = Room.SEAT[tb];
    return s.n > 1 || s.r || s.z >= Room.d ? [] : free.filter((i) => ((o) => !o.r && o.n === 1 && o.z < Room.d && abs(o.tx - s.tx) > 1.6 && abs(o.tx - s.tx) <= REACH && abs(o.tz - s.tz) <= 0.6)(Room.SEAT[i]));
  };
  const around = (s, dx, dz) => [min(s.tx, s.tx + dx) - 0.75, max(s.tx, s.tx + dx) + 0.75, min(s.tz, s.tz + dz) - 1.25, max(s.tz, s.tz + dz) + 0.75];
  function push(a, b, all) {
    if (a.b.x > b.b.x) [a, b] = [b, a];
    const s = Room.SEAT[a.tb],
      o = Room.SEAT[b.tb],
      gap = o.tx - s.tx,
      wide = Furnish.PLAN(1).w * 2 + 0.05,
      T = Room.now.T,
      L = [...T, ...Room.now.decor];
    if (gap < wide + 0.2 || gap > REACH || abs(o.tz - s.tz) > 0.6) return false;
    const mid = (s.tx + o.tx) / 2,
      z = Math.round(((s.tz + o.tz) / 2) * 100) / 100,
      way = [[s, a, mid - wide / 2 - s.tx, z - s.tz], [o, b, mid + wide / 2 - o.tx, z - o.tz]];
    for (const [q, , dx, dz] of way) {
      if (!clear(around(q, dx, dz), all, [a.b, b.b])) return false;
      const p = T[q.t],
        rest = L.filter((r) => r !== p && r !== T[(q === s ? o : s).t]);
      for (const k of [0.5, 1]) if (!Room.fits({ ...p, x: p.x + dx * k, z: p.z + dz * k }, rest)) return false;
    }
    const was = Room.cut().length;
    for (const [q, c, dx, dz] of way) MOVED[q.t] = { t: q.t, c, dx, dz, k: 0, from: 0, to: 1, u: 0, turn: 0, spin: 0, parts: take(q.t), x0: c.b.x, z0: c.b.z, ry0: c.b.ry };
    layout();
    if (Room.cut().length > was) {
      // somebody would be shut in
      for (const [q] of way) MOVED[q.t] = undefined;
      layout();
      return false;
    }
    for (const [q, c, dx] of way) {
      c.banter = MOVED[q.t]; // nothing else until this is done
      c.b.gaze = 0;
      c.b.R.pulls = Math.sign(dx);
      gesture(c.b, 'heave', GO);
    }
    way[0][1].mate = b;
    b.mate = null;
    return true;
  }
  // back to back
  function cross(a, b) {
    if (a.b.x > b.b.x) [a, b] = [b, a];
    if (abs(a.b.z - b.b.z) > 1.2 || b.b.x - a.b.x > 4.2) return false;
    for (const [c, s] of [[a, -1], [b, 1]]) {
      const t = Room.SEAT[c.tb].t,
        q = (MOVED[t] = { t, c, dx: 0, dz: 0, k: 0, from: 0, to: 0, u: 9, turn: 0, spin: s * 1.35, parts: take(t, 1), x0: c.b.x, z0: c.b.z, ry0: c.b.ry, cross: 0 });
      c.banter = q;
      c.b.gaze = 0;
      c.b.R.pulls = -s;
      c.b.R.crossed = 60;
      gesture(c.b, 'hmph', 60);
    }
    a.mate = b;
    return true;
  }

  // Give friends time to join their tables. Measure service seconds, never
  // the number of times a caption or an animation checks their status.
  const FOOD = ['ready', 'eat', 'leave'], soon = c => !!c.pal;
  function waitForPairs(dt, folk) {
    for (const c of folk) {
      const o = c.pal;
      if (!o) continue;
      c.held = (c.held || 0) + dt;
      const seated = c.b.sit && o.b.sit;
      // They cannot push while waiting for a favourite to be guessed.
      // Let them chat instead. Chairs can still move later, after the line.
      const limit = !seated ? 14 : c.st === 'talk' || o.st === 'talk' ? 2.5 : 5;
      if (!calm && o.pal === c && !FOOD.includes(c.st) && !FOOD.includes(o.st) && c.held < limit && folk.includes(o)) continue;
      c.pal = null;
      if (o.pal === c) o.pal = null;
    }
  }

  // somebody gets up
  function part(c, all, dt) {
    const q = MOVED[Room.SEAT[c.tb]?.t];
    if (!q || q.c !== c) return false;
    if (q.spin || q.turn) q.spin = 0;
    if (q.to) {
      // home again, as soon as nobody is in the way
      const s = Room.SEAT[c.tb];
      // Measure the wait in active service time, including on a slower phone.
      q.wait = (q.wait || 0) + dt;
      if (q.wait < 3 - 1e-6 && !clear(around(s, -q.dx, -q.dz), all, [c.b])) return true;
      Object.assign(q, { from: q.k, to: 0, u: 0 });
      layout();
      c.b.gaze = 0;
      c.b.R.pulls = -Math.sign(q.dx);
      gesture(c.b, 'heave', GO);
    }
    return true;
  }
  const bump = (n, k) => Sound.play('shove', n % 3, k);
  // all: everybody who walks about in here
  function tick(dt, folk, all, day, soil) {
    if (calm) return;
    if (Room.legs !== built) {
      // built anew: what was pushed is pushed again
      const L = MOVED.filter(Boolean);
      built = Room.legs;
      if (L.length && built) {
        MOVED.length = 0;
        for (const q of L) if (Room.SEAT.some((s) => s.t === q.t)) (MOVED[q.t] = q), (q.parts = take(q.t, q.cross !== undefined)), (q.shown = undefined);
        layout();
      }
    }
    if (!built) return;
    for (const q of MOVED) {
      if (!q) continue;
      const { c } = q,
        b = c.b,
        here = folk.includes(c) && b.sit;
      if (!here && (q.to || q.spin)) {
        // gone all of a sudden: it slides home by itself
        Object.assign(q, { from: q.k, to: 0, u: 0, spin: 0, quick: 1 });
        layout();
      }
      const was = q.u,
        on = q.k !== q.to || q.u < GO;
      q.u += dt;
      let k = 0,
        hop = 0,
        tilt = 0;
      HOPS.forEach((t, i) => {
        k += smooth(t, t + HOP * 0.9, q.u) / 3;
        hop += hump(q.u, t, t + HOP) * 0.11;
        if (on && was < t + HOP * 0.85 && q.u >= t + HOP * 0.85) bump(i + q.t, q.c.b.R.pulls > 0 ? 0.6 : 0.45);
        const v = q.u - t - HOP * 0.85;
        if (v > 0) tilt += sin(v * 24) * Math.exp(-v * 8) * 0.045;
      });
      if (q.quick) (k = smooth(0, 0.5, q.u)), (hop = tilt = 0);
      const at = q.from + (q.to - q.from) * k,
        X = q.dx * (at - q.k),
        Z = q.dz * (at - q.k);
      q.k = at;
      if (c.at && here) (c.at[0] += X), (c.at[2] += Z);
      // the chair turns in two little hops
      const food = q.cross !== undefined && (!['order', 'cook'].includes(c.st) || !here || c.sad || (q.cross += dt) > 24);
      if (food && q.spin) (q.spin = 0), b.act === 'hmph' && (b.act = null);
      const d = q.spin - q.turn;
      if (d) {
        q.turn = abs(d) < 0.01 ? q.spin : q.turn + d * min(1, dt * 7);
        hop += abs(d) > 0.25 ? 0.05 * abs(sin(q.u * 18)) : 0;
      }
      if (here) {
        b.x = q.x0 + q.dx * q.k;
        b.z = q.z0 + q.dz * q.k;
        b.ry = q.ry0 + q.turn;
        b.lift = hop;
      } else b.lift = 0;
      const still = q.k === q.to && q.u > GO && !d;
      if (!still || !q.shown) put(q, hop, tilt), (q.shown = still);
      if (still && c.banter === q && !q.spin) {
        c.banter = null;
        c.did = null; // whatever they were about to do on the chair, now
        c.fid = 1;
        if (c.mate && q.to && folk.includes(c.mate) && c.mate.b.sit) (c.met = c.mate), (c.mate = null);
      }
      if (c.met && !c.met.banter && !c.banter) {
        if (['order', 'cook'].includes(c.st) && ['order', 'cook'].includes(c.met.st)) Banter.start(c, c.met, Banter.SCENES[(Math.random() * Banter.SCENES.length) | 0]);
        c.met = null;
      }
      if (still && !q.to && !q.turn && !q.spin) MOVED[q.t] = undefined;
    }
    if ((rest -= dt) > 0) return;
    rest = 1;
    const L = folk.filter((c) => waiting(c) && single(c) && !soil.some((d) => d.tb === c.tb));
    for (const a of L)
      for (const b of L) {
        if (a.id >= b.id || hypot(a.b.x - b.b.x, a.b.z - b.b.z) > 4.3) continue;
        const key = [a.who, b.who].sort().join();
        if (did[key] === day) continue;
        const foes = rivals(a.who, b.who);
        if (!(foes ? cross(a, b) : lone(a) && lone(b) && push(a, b, all))) continue;
        did[key] = day;
        a.pal = b.pal = null;
        rest = foes ? 8 : 12;
        return;
      }
  }
  return {
    RIVALS,
    part,
    beside,
    soon,
    waitForPairs,
    done: (day) => Object.values(did).includes(day),
    tick,
    rivals,
    MOVED,
    busy: (c) => !!c.banter && MOVED.includes(c.banter),
    // for the tests
    again: () => Object.keys(did).forEach((k) => delete did[k]),
    hurry: () => (rest = 0),
  };
})();
