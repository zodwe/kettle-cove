/* The small joys of your own day: a movement for opening, closing, buying, putting something in its place, a finished recipe and a new level.
   Joys.play(you, 'open') plays one and gives its seconds. It gives 0 where movement is not wanted (calm); then nothing moves.
   None of them holds anything up: the next step, plate or gesture simply takes over (see Town.pose). */
const Joys = (() => {
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches,
    { ACTS, NOW: M, arm, env, hump } = Moves,
    both = (k, x, z, e) => (arm(0, k, x, z, e), arm(1, k, x, z, e));

  const ALL = {
    // hands together, a small breath, and the arms fly open: come in!
    open: [1.6, (u) => {
      const shy = env(u, 0, 0.16, 0.34, 0.5),
        wide = env(u, 0.38, 0.58, 1.25, 1.55);
      both(shy, -0.72, -0.12, -1.0);
      both(wide, -0.35, 1.5 + Math.sin(u * 9) * 0.07, -0.2);
      M.sq += wide * 0.05 - hump(u, 0.1, 0.44) * 0.09;
      M.y += hump(u, 0.42, 0.78) * 0.13;
      M.hx += shy * 0.14 - wide * 0.1;
      M.hz += Math.sin(u * 5) * 0.09 * wide;
      M.shut += shy;
      M.joy += wide;
      M.open += wide * 0.8;
    }],
    // shoulders back, a long breath in and out, and the hands dusted off: done for today
    close: [2.1, (u) => {
      const breath = env(u, 0, 0.35, 0.6, 0.95),
        pat = env(u, 0.95, 1.12, 1.75, 2.05),
        f = Math.abs(Math.sin((u - 1) * 8));
      both(breath, 0.3, 0.75, -0.25);
      both(pat, -0.85, -0.12 + f * 0.4, -0.65);
      M.bx -= breath * 0.08;
      M.hx += pat * 0.1 - breath * 0.16 + hump(u, 0.7, 1.15) * 0.12;
      M.hz += Math.sin(u * 8) * 0.05 * pat;
      M.shut += breath;
      M.open += env(u, 0.6, 0.72, 0.9, 1) * 0.35;
      M.sq += breath * 0.06 - hump(u, 0.7, 1.15) * 0.07;
      M.joy += pat;
      M.smile += pat * 0.3;
    }],
    // held tight, rocking from side to side: mine!
    bought: [1.4, (u) => {
      const k = env(u, 0, 0.15, 1.1, 1.38),
        s = Math.sin(u * 9);
      both(k, -0.55, -0.2, -1.2);
      M.by += s * 0.24 * k;
      M.rz += s * 0.06 * k;
      M.hz -= s * 0.1 * k;
      M.y += Math.abs(s) * 0.05 * k;
      M.hx += k * 0.08;
      M.joy += k;
      M.smile += k * 0.4;
    }],
    // head to one side, is it straight? Yes: a nod
    placed: [1, (u) => {
      const look = env(u, 0, 0.12, 0.42, 0.56),
        yes = env(u, 0.46, 0.56, 0.85, 1);
      arm(1, look, -0.8, 0.05, -1.3);
      arm(0, look, -0.45, -0.2, -1.2);
      both(yes, -0.7, 0.15, -1.15);
      M.hz += look * 0.22;
      M.by += look * 0.12;
      M.hx += (hump(u, 0.48, 0.66) + hump(u, 0.7, 0.88)) * 0.2;
      M.y += hump(u, 0.46, 0.68) * 0.06;
      M.joy += yes;
    }],
    // the lid goes up high, the nose goes in, and a little dance on the spot
    found: [1.9, (u) => {
      const lift = env(u, 0.05, 0.3, 1.5, 1.85),
        smell = env(u, 0.35, 0.55, 0.85, 1),
        glad = env(u, 0.95, 1.1, 1.6, 1.88),
        s = Math.sin(u * 13);
      arm(1, lift, -0.25, 1.65, -0.1);
      arm(0, lift, -0.7 + glad * 0.2, 0.15 + glad * 0.5, -0.8);
      M.bx += smell * 0.14;
      M.hx += smell * 0.18 - glad * 0.1;
      M.shut += smell;
      M.rz += s * 0.07 * glad;
      M.y += Math.abs(s) * 0.07 * glad;
      M.joy += glad;
      M.open += glad * 0.8;
    }],
    // down, up and once all the way round
    level: [1.5, (u) => {
      const air = hump(u, 0.24, 0.92),
        k = env(u, 0.16, 0.32, 1.2, 1.48);
      both(k, -0.1, 1.75 + Math.sin(u * 16) * 0.08, -0.1);
      M.ry += smooth(0.24, 0.9, u) * TAU;
      M.y += air * 0.42;
      M.sq += air * 0.08 - hump(u, 0, 0.28) * 0.14 - hump(u, 0.88, 1.12) * 0.1;
      M.k0 += air * 0.5;
      M.k1 += air * 0.5;
      M.joy += 1;
      M.open += k;
    }],
  };
  for (const k in ALL) ACTS['joy-' + k] = ALL[k][1];
  const NAMES = new Set(Object.keys(ALL).map((k) => 'joy-' + k)),
    is = (act) => NAMES.has(act);
  function play(b, k) {
    if (calm || !b || b.sit) return 0;
    gesture(b, 'joy-' + k, ALL[k][0]);
    return ALL[k][0];
  }
  return { ALL, play, is };
})();
