// Benji, Uncle Zak's ginger labrador. He trots after Zak through the story (gran.js) and the Christmas card (xmas.js),
// fetches his ball, does his tricks, and now and then he lets one go. Model and way of moving: pets.js.
const Benji = (() => {
  // Zak: "Peeeyoooo!" One hand on the nose, the other fans, and the head turns away
  Moves.ACTS.pew = (u) => {
    const k = Moves.env(u, 0, 0.25, 2.6, 3);
    Moves.arm(0, k, -2.15, 0.42, -1.15);
    Moves.arm(1, k, -1.7 + Math.sin(u * 19) * 0.45, -0.5, -0.5);
    Moves.NOW.hx -= k * 0.12;
    Moves.NOW.hz += Math.sin(u * 7) * 0.1 * k;
    Moves.NOW.shut += k;
  };
  Moves.ACTS.throw = (u) => {
    const back = Moves.env(u, 0, 0.3, 0.32, 0.5),
      on = Moves.env(u, 0.34, 0.46, 0.7, 1.1);
    Moves.arm(1, Math.max(back, on), back > on ? 1.1 : -2.3, -0.2, -0.3);
    Moves.NOW.rx += on * 0.14 - back * 0.1;
  };
  const TRICKS = {
    // round and round after his own tail
    spin: [1.5, (d, u) => ((d.spin = smooth(0.05, 1.35, u) * TAU * 2), (d.lift = Math.abs(Math.sin(u * 9)) * 0.05))],
    // up on his hind legs
    beg: [2, (d, u) => ((d.tilt = -0.85 * Moves.env(u, 0, 0.35, 1.6, 2)), (d.shake = u > 0.5 && u < 1.5 ? 0.08 : 0))],
    // over on his back and round again
    roll: [1.6, (d, u) => ((d.over = smooth(0.1, 1.4, u) * TAU), (d.lift = Math.sin(Math.min(1, u / 1.5) * Math.PI) * 0.12))],
    hop: [0.6, (d, u) => u < 0.05 && !d.hop && (d.hop = 0.55)],
    sit: [1.2, (d) => (d.down = 1)],
    // nose down, busy
    lick: [2.4, (d, u) => ((d.tilt = 0.2 * Moves.env(u, 0, 0.3, 2.1, 2.4)), (d.lift = 0.02 * Math.sin(u * 14)))],
    // up goes the tail, a small pause... and a green cloud
    toot(d, u, was) {
      d.shake = u < 0.7 ? 0.06 : 0;
      d.tilt = 0.16 * Moves.env(u, 0, 0.3, 1, 1.4);
      if (was < 0.7 && u >= 0.7) Sound.play('toot');
      if (u > 0.7 && u < 1.9 && Math.floor(u * 7) !== Math.floor(was * 7)) {
        const a = d.ry + Math.PI + (Math.random() - 0.5) * 0.9,
          s = Math.sin(a),
          c = Math.cos(a);
        Life.puff('puff', d.x + s * 0.55, d.y + 0.45, d.z + c * 0.55, s * 0.5, 0.35 + Math.random() * 0.3, c * 0.5, 0.17 + Math.random() * 0.1, 1.8, ['#5f8a1f', '#7fa62c', '#4c7a24'][Math.floor(u * 7) % 3]);
      }
      if (u > 0.9) d.look = Math.sin((u - 0.9) * 2.2) * 0.9; // who, me?
    },
  };
  TRICKS.toot = [2.6, TRICKS.toot];
  function ballOf() {
    const k = new Kit();
    k.s('#d9ee4a', [0, 0, 0], 0.1);
    k.t('#fffdf0', [0, 0, 0], 0.092, 0.12, TAU, [0.6, 0.5, 0]);
    return k.mesh('lit');
  }
  // u: whom he belongs to
  function come(u, x, z, ry = u.ry) {
    const d = Pets.make('benji');
    Object.assign(d, { x, z, y: World.y(x, z), ry, mv: 0, ph: 0, sit: 0, nap: 0, hop: 0, glad: 1, look: 0, n: 2, u, todo: [], t: 0, big: 1.25 });
    World.scene.add(d.g);
    Pets.pose(d, 0);
    return d;
  }
  function go(d) {
    d.g.removeFromParent();
    d.ball?.removeFromParent();
  }
  // what he does next: 'spin', ..., or { to: [x, z] }, { face: angle }, { fetch: [x, z] }
  const then = (d, ...L) => void d.todo.push(...L);
  function walk(d, x, z, v, dt) {
    const dx = x - d.x,
      dz = z - d.z,
      q = Math.hypot(dx, dz);
    if (q < 0.1) return ((d.mv = 0), true);
    const a = Math.atan2(dx, dz),
      off = Math.atan2(Math.sin(a - d.ry), Math.cos(a - d.ry)),
      m = Math.min(q, v * dt * clamp(1.4 - Math.abs(off), 0.25, 1));
    d.ry += off * Math.min(1, dt * 10);
    d.x += (dx / q) * m;
    d.z += (dz / q) * m;
    d.mv = v;
    return false;
  }
  // the ball: thrown, chased, brought back
  function fetch(d, job, dt) {
    const f = (job.f ||= { st: 0, t: 0 }),
      [x, z] = job.fetch,
      u = d.u;
    f.t += dt;
    if (!f.st) {
      f.st = 1;
      d.ball ||= ballOf();
      World.scene.add(d.ball);
      u.ry = Math.atan2(x - u.x, z - u.z);
      gesture(u, 'throw', 1.1);
      f.a = [u.x + Math.sin(u.ry) * 0.4, u.y + 1.2, u.z + Math.cos(u.ry) * 0.4];
      d.ball.position.set(...f.a);
      Sound.play('woof');
    }
    if (f.st === 1) {
      const k = clamp((f.t - 0.4) / 0.8, 0, 1),
        y = World.y(x, z) + 0.1;
      d.ball.position.set(lerp(f.a[0], x, k), lerp(f.a[1], y, k) + 4 * k * (1 - k) * 0.9, lerp(f.a[2], z, k));
      d.ball.rotation.x += dt * 12;
      if (f.t > 0.55 && walk(d, x, z, 4.2, dt) && k === 1) {
        f.st = 2;
        d.head.add(d.ball);
        d.ball.position.set(0, 0.04, 0.33);
        d.ball.scale.setScalar(0.8);
      }
      return false;
    }
    const s = job.back || [u.x + 0.5, u.z + 0.75];
    if (!walk(d, s[0], s[1], 3.4, dt)) return false;
    d.ball.removeFromParent();
    d.ball = null;
    d.glad = 3;
    d.hop = 0.55;
    Sound.play('woof');
    gesture(u, 'laugh', 2);
    return true;
  }
  function tick(d, dt, T) {
    d.t += dt;
    d.mv = 0;
    d.tilt = d.lift = d.spin = d.shake = d.down = 0;
    d.over = 0;
    d.look += (Math.sin(d.t * 0.8) * 0.3 - d.look) * Math.min(1, dt * 4);
    const job = d.todo[0];
    if (job) {
      let done;
      if (typeof job === 'string') {
        const [len, fn] = TRICKS[job],
          was = d.at || 0;
        d.at = was + dt;
        fn(d, d.at, was);
        done = d.at >= len;
        if (done && job !== 'lick') d.glad = 1.6;
      } else if (job.to) done = walk(d, ...job.to, job.v || 2.4, dt);
      else if (job.fetch) done = fetch(d, job, dt);
      else {
        const o = Math.atan2(Math.sin(job.face - d.ry), Math.cos(job.face - d.ry));
        d.ry += o * Math.min(1, dt * 9);
        done = Math.abs(o) < 0.08;
      }
      if (done) (d.at = 0), d.todo.shift(), Object.assign(d, { tilt: 0, lift: 0, spin: 0, shake: 0, over: 0 });
    } else if (d.u.to || Math.hypot(d.u.x - d.x, d.u.z - d.z) > 2.1) {
      // at Zak's heels
      const a = d.u.ry + 0.9;
      walk(d, d.u.x + Math.sin(a) * 1.05, d.u.z + Math.cos(a) * 1.05, 2.2, dt);
    }
    d.sit += ((d.down || (!job && !d.mv) ? 1 : 0) - d.sit) * Math.min(1, dt * 6);
    d.hop = Math.max(0, d.hop - dt);
    d.glad = Math.max(0, d.glad - dt);
    d.ph += d.mv * dt * 5.2;
    d.y = World.y(d.x, d.z);
    Pets.pose(d, T ?? d.t);
    d.all.rotation.z += d.over;
    if (d.over) d.all.position.y += 0.3 * (1 - Math.cos(d.over));
  }
  return { come, go, then, tick, TRICKS };
})();
