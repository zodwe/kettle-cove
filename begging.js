/* Pets in the cafe do not only lie about: when somebody's plate is on its way, one of them gets up, sits down beside the chair and begs.
   Once the guest has eaten there is a look to the left, a look to the right, and a last bite goes under the table. Then back to its place.
   Only one pet begs at a time. It makes way for whoever walks by. pets.js asks go() what a pet does while the cafe is open. */
const Begging = (() => {
  const { ACTS, NOW: M, arm, env, hump } = Moves,
    { sin, cos, hypot, atan2 } = Math,
    calm = matchMedia('(prefers-reduced-motion:reduce)').matches,
    SNEAK = 2.4, // seconds
    TOSS = 1.25, // when the bite leaves the hand
    FLIES = 0.42,
    TREAT = 2.4, // and how long a pet chews, licks its nose and hopes for more
    GONE = 1.9, // how long before that it sees that the plate is empty
    hand = new THREE.Vector3(),
    mouth = new THREE.Vector3(),
    PACE = { turtle: 0.9, panda: 1.3, duck: 1.6, penguin: 1.5, jelly: 1.5 };
  let on = null, // { o, c, x, z, side, st: 'go' | 'beg' | 'eat' | 'back', t }
    rest = 6,
    bite = null;

  // nobody saw that, did they? R.sneaks: the side the pet sits on, 1 or -1
  ACTS.sneak = (u, R) => {
    const s = R.sneaks || 1,
      i = s > 0 ? 1 : 0,
      k = env(u, 0.75, 1, 1.5, 1.75);
    M.hy += (hump(u, 0, 0.42) - hump(u, 0.36, 0.8)) * 0.75 + s * 0.8 * k;
    M.bz -= s * 0.1 * k; // leans over to that side
    M.brow += 0.3 * env(u, 0, 0.15, 0.8, 1);
    arm(i, k, -0.35 - hump(u, TOSS - 0.3, TOSS + 0.1) * 0.35, 0.85, -0.25);
    M.hx += 0.14 * k;
    // and a face as if nothing had happened
    const q = env(u, 1.7, 1.85, 2.2, 2.4);
    M.hx -= 0.1 * q;
    M.hz += sin(u * 9) * 0.06 * q;
    M.smile += 0.5 * env(u, 0.9, 1.1, 2.2, 2.4);
  };

  const walkers = (e) => [e.you, ...e.pals, ...e.folk.map((c) => c.b)];
  const open = (x, z, r) => {
    const q = World.collide(x, z, r);
    return hypot(q[0] - x, q[1] - z) < 0.02;
  };
  // a place beside the chair, on the floor, away from the other chairs
  function place(c, o) {
    const s = Room.SEAT[c.tb],
      b = c.b;
    if (!s || b.z > Room.d - 0.6) return null; // not on the terrace
    let best = null;
    for (const side of [1, -1])
      for (const back of [0.15, -0.15, 0.4]) {
        const a = b.ry + (side * Math.PI) / 2,
          r = 0.98,
          x = b.x + sin(a) * r - sin(b.ry) * back,
          z = b.z + cos(a) * r - cos(b.ry) * back;
        if (z > Room.d - 0.4 || !open(x, z, 0.27) || Room.SEAT.some((q, i) => i !== c.tb && hypot(q.x - x, q.z - z) < 0.85)) continue;
        const d = hypot(o.x - x, o.z - z) + back * 0.5;
        if (!best || d < best.d) best = { x, z, side, d };
      }
    return best;
  }
  const wants = (c) => c.b.sit && !c.sad && !c.said && !c.lucky && (c.st === 'cook' || c.st === 'ready');
  function pick(e, pets) {
    for (const o of pets) {
      if (!o.inn || o.hail > 0 || o.nap > 0.9 || !o.home2) continue;
      let best = null;
      for (const c of e.folk) {
        const p = wants(c) && place(c, o);
        if (p && p.d < 7 && (!best || p.d < best.d)) best = { ...p, c, o, st: 'go', t: 0 };
      }
      if (best) return best;
    }
    return null;
  }
  function home() {
    const c = on.c;
    on.o.eatT = on.o.gone = undefined;
    c.b.gaze = 0;
    on.st = 'back';
    on.t = 0;
  }
  function crumb() {
    if (!bite) {
      // A toasted edge and a pale crumb keep the bite visible against warm wood.
      const k = new Kit(), ball = GEO.sph(9, 6);
      k.add(ball, '#b56832', [0, 0, 0], [0.093, 0.085, 0.065]);
      k.add(ball, '#ffda78', [0, 0.013, 0.009], [0.088, 0.079, 0.065]);
      k.add(ball, '#fff8cf', [-0.019, 0.041, 0.05], [0.035, 0.024, 0.018]);
      bite = k.mesh('folk', false);
      World.scene.add(bite);
    }
    return bite;
  }
  // out of the way of anybody who comes by, so that nobody walks through it
  function dodge(o, e, dt) {
    for (const w of walkers(e)) {
      if (!w || w.sit || w === on.c.b || !w.mv) continue;
      const dx = o.x - w.x,
        dz = o.z - w.z,
        d = hypot(dx, dz);
      const R = 0.85;
      if (d > R || d < 0.001) continue;
      const v = Math.min(R - d, dt * 7);
      [o.x, o.z] = World.collide(o.x + (dx / d) * v, o.z + (dz / d) * v, 0.24);
      return true;
    }
  }
  // Walkers can nudge the pet, and travel takes another step after that.
  // Leave space for seated feet at the end of the step, even at its own table.
  function clearFeet(o, e) {
    for (const c of e.folk) {
      const b = c.b;
      if (!b.sit) continue;
      const x = o.x - b.x, z = o.z - b.z, r = hypot(x, z);
      if (r >= 0.67) continue;
      const a = r > 0.001 ? atan2(x, z) : b.ry + Math.PI * 0.5;
      let best = r;
      for (const w of [0, 0.32, -0.32, 0.64, -0.64, 1, -1]) {
        const [u, v] = World.collide(b.x + sin(a + w) * 0.68, b.z + cos(a + w) * 0.68, 0.24);
        const d = hypot(u - b.x, v - b.z);
        if (d > best) (best = d), (o.x = u), (o.z = v);
        if (best >= 0.65) break;
      }
    }
  }
  // true while this pet is busy with it. T: how it walks and turns (pets.js)
  function go(o, e, dt, T) {
    if (!on || on.o !== o) return false;
    const { c, x, z } = on,
      v = PACE[o.id] || 1.9,
      there = e.folk.includes(c) && c.b.sit && !c.sad;
    on.t += dt;
    o.nap += (0 - o.nap) * Math.min(1, dt * 6);
    o.look += (0 - o.look) * Math.min(1, dt * 5);
    o.awake = 6;
    const moved = dodge(o, e, dt);
    if (on.st === 'go' || on.st === 'back') {
      o.sit += (0 - o.sit) * Math.min(1, dt * 6);
      o.beg = 0;
      if (on.st === 'go' && (!there || c.st === 'leave' || on.t > 12)) return home(), true;
      const to = on.st === 'go' ? [x, z] : o.home2;
      if (T.travel(o, to[0], to[1], v, dt) || (on.st === 'back' && on.t > 14)) {
        o.mv = 0;
        o.route = null;
        if (on.st === 'go') (on.st = 'beg'), (on.t = 0);
        else {
          o.front = o.home2[2];
          on = null;
          rest = 9 + Math.random() * 12;
        }
      }
      return true;
    }
    // beside the chair
    o.mv = 0;
    if ((!there && !on.had) || (on.st === 'beg' && on.t > 26)) return home(), true;
    if (moved || hypot(o.x - x, o.z - z) > 0.2) {
      if (!moved) T.travel(o, x, z, v, dt);
      o.beg = 0;
      return true;
    }
    // to the guest, but not with its back to whoever watches: the body a little to the south, the head to the plate
    const to = atan2(c.b.x - o.x, c.b.z - o.z);
    T.face3(o, to - sin(to) * 0.5, dt * 7);
    o.look += (sin(to) * 0.22 - o.look) * Math.min(1, dt * 10);
    o.sit += (1 - o.sit) * Math.min(1, dt * 6);
    if (on.st === 'beg') {
      const eats = c.st === 'eat';
      // the plate is empty: whoever can pull a face (o.ears) stops, and cannot believe it. gone: how long ago
      const gone = eats && o.ears ? c.t - (Service.STAY - 0.95 - GONE) : -1;
      o.gone = gone > 0 ? gone : undefined;
      const asks = (eats && gone < 0) || (!eats && on.t % 7 < 4) ? 1 : 0;
      o.begT = asks && o.beg ? o.begT + dt : 0; // each time from the start
      o.beg = asks;
      if (eats && c.t > Service.STAY - 0.95) {
        if (c.said) return home(), true;
        on.st = 'eat';
        on.t = 0;
        c.did = 'full'; // instead of patting their belly
        c.treat = SNEAK - 0.8 + (o.ears ? 1 : 0); // they stay that much longer
        c.b.R.sneaks = on.side;
        c.b.gaze = 0;
        gesture(c.b, 'sneak', SNEAK);
      }
      return true;
    }
    // sees it coming, snaps it up, chews (petways.js)
    o.eatT = on.t - TOSS - FLIES;
    if (o.gone !== undefined) o.gone = o.eatT < -0.95 ? o.gone + dt : undefined;
    o.begT += dt;
    if (o.ears || o.eatT > -1.1) o.beg = 0;
    const u = on.t - TOSS,
      m = u > -0.35 && u < FLIES ? crumb() : bite;
    if (u > -0.35 && u < FLIES) {
      m.visible = true;
      if (u < 0 || !on.from) on.from = palm(c, hand).toArray();
      const k = Math.max(0, u / FLIES),
        to = o.jaw ? o.jaw.getWorldPosition(mouth) : mouth.set(o.x, o.y + o.m.tall * 0.62, o.z); // into the mouth, for who has one that opens
      m.rotation.z = k * 3.8;
      m.position.set(lerp(on.from[0], to.x, k), lerp(on.from[1], to.y, k) + 1.55 * k * (1 - k), lerp(on.from[2], to.z, k));
      if (u > 0.1 && !on.up) (on.up = 1), (o.hop = 0.55);
    } else if (m) m.visible = false;
    if (u >= FLIES && !on.had) {
      on.had = 1;
      o.glad = 2.5;
      Service.pop(o.x, o.y + o.m.tall * 0.6, o.z + 0.1, ['#fff0cf', '#e0a765'], 4, 1, 0.34, 0.1);
      emote(o, 'heart');
      Sound.voice?.(o.id === 'kitten' ? 'cat' : o.id === 'turtle' ? 'thimble' : 'nim', 'happy');
    }
    if (on.t > TOSS + FLIES + (o.ears ? TREAT : 1.5)) home();
    return true;
  }
  // where the guest's hand is on that side: beside the chair, a bit in front
  function palm(c, v) {
    const b = c.b,
      s = on.side,
      a = b.ry + (s * Math.PI) / 2;
    return v.set(b.x + sin(a) * 0.5 + sin(b.ry) * 0.12, b.y + 0.92, b.z + cos(a) * 0.5 + cos(b.ry) * 0.12);
  }
  // before the pets move
  function tick(e, pets, dt) {
    if (on && (!e.still || !pets.includes(on.o))) {
      on.o.eatT = on.o.gone = undefined;
      on = null;
      if (bite) bite.visible = false;
    }
    if (calm || !e.still || on || !e.folk || (rest -= dt) > 0) return;
    rest = 1.5;
    on = pick(e, pets);
    if (on) on.o.front = on.o.home2[2];
  }
  return {
    tick,
    go(o, e, dt, T) {
      if (!go(o, e, dt, T)) return false;
      clearFeet(o, e);
      return true;
    },
    get on() {
      return on;
    },
  };
})();
