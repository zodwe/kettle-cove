/* What you feel shows: shivers when it is cold, a yawn when it is late, a nose that follows the smell of something fresh from the oven.
   Only while you stand about with empty hands; the first step or job ends it (Town.pose lets go of anything in LIST as soon as you walk). */
const Moods = (() => {
  const { ACTS, NOW: M, arm, env, hump } = Moves,
    { sin, cos, abs, max, random } = Math,
    calm = matchMedia('(prefers-reduced-motion:reduce)').matches,
    both = (k, x, z, e) => (arm(0, k, x, z, e), arm(1, k, x, z, e));

  const LIST = {
    // arms round yourself, from one foot to the other, then warm breath into cold hands
    brr: [3.1, (u) => {
      const a = env(u, 0, 0.25, 1.55, 1.8),
        b = env(u, 1.75, 2, 2.7, 3.05),
        s = sin(u * 44) * a;
      both(a, -0.95, -0.34, -1.42);
      M.x += s * 0.008;
      M.hz += s * 0.03;
      M.u0 += max(0, sin(u * 11)) * 0.07 * a;
      M.u1 += max(0, -sin(u * 11)) * 0.07 * a;
      M.sq -= a * 0.05;
      M.shut += a;
      both(b, -1.3, -0.12 + sin(u * 16) * 0.06, -1.15);
      M.hx += b * 0.16;
      M.open += b * (0.75 * (sin(u * 8) > 0));
    }],
    // it begins small and takes the whole body along; a paw comes up a little too late
    yawn: [3.2, (u) => {
      const a = env(u, 0.1, 0.9, 1.7, 2.1),
        st = env(u, 0.7, 1.2, 1.9, 2.3),
        rub = env(u, 2.2, 2.4, 2.85, 3.15);
      M.hx -= a * 0.24;
      M.bx -= st * 0.08;
      M.open += a;
      M.shut += max(a, rub);
      M.sq += st * 0.06;
      arm(1, st, -0.3, 2.05, -0.5);
      arm(0, env(u, 1, 1.35, 1.9, 2.15), -1.18, 0, -1.02);
      arm(0, rub, -1.2, 0.02 + sin(u * 22) * 0.08, -1.05 + sin(u * 22) * 0.06); // rubs a cheek
      M.hz += rub * 0.14 + st * 0.06;
    }],
    // up goes the nose, and after it, on tiptoe
    mmm: [2.6, (u) => {
      const a = env(u, 0, 0.3, 1.5, 1.8),
        joy = env(u, 1.6, 1.85, 2.35, 2.6);
      M.hx -= a * 0.18 - joy * 0.03;
      M.hx += sin(u * 26) * 0.02 * env(u, 0.3, 0.4, 1, 1.1);
      M.hy += sin(u * 2.6) * 0.35 * a;
      M.sq += a * 0.05;
      M.shut += a;
      M.smile += (a + joy) * 0.6;
      both(a, 0.18, 0.5, -0.4);
      both(joy, -0.75, 0.2, -1.4);
      M.joy += joy;
      M.hz += sin(u * 9) * 0.1 * joy;
    }],
  };
  for (const k in LIST) ACTS[k] = LIST[k][1];

  let still = 0, // seconds you have been standing about
    wait = { brr: 0, yawn: 6, mmm: 0 },
    breath = 0,
    last = null;
  const mouth = (y, f, up = 0) => [y.x + sin(y.ry) * f, y.y + (y.lift || 0) + y.R.tall * 0.72 + up, y.z + cos(y.ry) * f];
  // o: cold 0..1 (1: snow is falling on you), late, smell: [x, z] of something fresh from the oven or null, free: hands empty and nothing on the screen
  function tick(y, dt, o) {
    if (calm || !y) return;
    for (const k in wait) wait[k] -= dt;
    // the breath shows in the cold, also while you walk
    if (o.cold && o.free && (breath -= dt) < 0) {
      breath = y.mv ? 1.5 : 2.6;
      const s = sin(y.ry),
        c = cos(y.ry);
      // a wisp that sinks away to the side: a white ball would stand before the eyes
      const [mx, my, mz] = mouth(y, 0.5);
      Life.puff('puff', mx, my - 0.3, mz, s * 0.3 + c * 0.3, -0.04, c * 0.3 - s * 0.3, 0.07, 1, '#b4bfcc', 0);
    }
    still = y.mv || y.act || !o.free ? 0 : still + dt;
    if (still < 0.9) return;
    const k = o.smell && wait.mmm < 0 ? 'mmm' : o.cold === 1 && still > 1.6 && wait.brr < 0 ? 'brr' : o.late && still > 2.2 && wait.yawn < 0 ? 'yawn' : null;
    if (!k || k === last) {
      // never the same one twice at a stretch without a longer pause
      if (k && wait[k] < -8) last = null;
      return;
    }
    last = k;
    wait[k] = k === 'mmm' ? 26 : k === 'yawn' ? 24 : 15;
    gesture(y, k, LIST[k][0]);
    if (k === 'yawn') Sound.voice?.('you', 'hm');
    if (k === 'mmm') {
      y.ry = Math.atan2(o.smell[0] - y.x, o.smell[1] - y.z);
      // the smell itself, drawing a line to the nose
      const [X, Y, Z] = mouth(y, 0.3, 0.1);
      for (let i = 0; i < 6; i++) {
        const t = i / 6,
          x = lerp(o.smell[0], X, t),
          z = lerp(o.smell[1], Z, t);
        Life.puff('puff', x, lerp(1.35, Y, t) + sin(i * 1.7) * 0.09, z, (X - x) * 0.5, 0.05 * cos(i * 1.7), (Z - z) * 0.5, 0.11, 1.5, '#ffe9c4', 0);
      }
    }
  }
  return { LIST, tick, is: (a) => a in LIST };
})();
