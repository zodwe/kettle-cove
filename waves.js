/* The little ones copy your wave, and get it wrong: with both arms, with the head, the wrong way round, in front of their own nose. Every time you wave
   they try the next one, and at the fifth they have it, and are very proud. After that they know how.
     back(b, hints)   you waved at b: [seconds it takes, was it right], or 0 when b is no little one or knows how. hints: how far the friends are (in the save) */
const Waves = (() => {
  const { ACTS, NOW: M, arm, env, hump } = Moves,
    { sin, cos, max, abs, PI } = Math,
    LITTLE = ['juniper', 'nim'], // friends by name
    SMALL = ['mouse', 'hedgehog', 'frog']; // and some of the visitors
  const both = (k, x, z, e) => (arm(0, k, x, z, e), arm(1, k, x, z, e)),
    // was that right? A look at you, head on one side
    ask = (u, a, s = 1) => {
      const k = env(u, a, a + 0.15, a + 0.55, a + 0.7);
      M.hz += 0.24 * s * k;
      M.brow += 0.4 * k;
      M.big = max(M.big, k * 0.6);
    };
  const TRY = {
    // flaps like a duckling
    'wave-flap': [2, (u) => {
      const k = env(u, 0.05, 0.2, 1.15, 1.35),
        s = sin(u * 21);
      both(k, -0.1, 1.2 + s * 0.45, 0.05);
      M.y += max(0, s) * 0.05 * k;
      M.joy += k > 0.3 ? 1 : 0;
      ask(u, 1.3);
    }],
    // with the head instead of the hand
    'wave-head': [2.2, (u) => {
      const k = env(u, 0.05, 0.25, 1.25, 1.45);
      M.hz += sin(u * 11) * 0.42 * k;
      M.bz -= sin(u * 11 - 0.5) * 0.12 * k;
      M.x += sin(u * 11) * 0.03 * k;
      both(k, 0.1, 0.25, -0.1);
      M.joy += k > 0.3 ? 1 : 0;
      ask(u, 1.45, -1);
    }],
    // very well, only to the wrong side
    'wave-away': [2.5, (u) => {
      const t = env(u, 0.05, 0.3, 1.35, 1.6);
      M.ry += t * 2.3;
      M.hy += t * 0.3;
      const k = env(u, 0.3, 0.45, 1.2, 1.35);
      arm(0, k, -0.1, 1.5 + sin(u * 14) * 0.3, 0.1);
      M.hz -= 0.2 * k;
      M.joy += k > 0.4 ? 1 : 0;
      M.big = max(M.big, env(u, 1.5, 1.6, 2.1, 2.3)); // oh. Over there
      ask(u, 1.7);
    }],
    // close to the nose, and so fast that it makes you dizzy
    'wave-nose': [2.4, (u) => {
      const k = env(u, 0.05, 0.2, 1.1, 1.25);
      arm(1, k, -1.3, 0.12 + sin(u * 26) * 0.35, -0.95);
      M.hy += sin(u * 26 - 0.6) * 0.16 * k;
      const d = env(u, 1.1, 1.25, 1.75, 2.1);
      M.rz += sin(u * 7) * 0.13 * d;
      M.hz += cos(u * 7) * 0.2 * d;
      M.shut += d > 0.3 ? 1 : 0;
      M.smile += 0.4;
    }],
    // that is how it goes!
    'wave-right': [2.2, (u) => {
      const k = env(u, 0.05, 0.2, 1.05, 1.2),
        c = env(u, 1.2, 1.3, 1.95, 2.15);
      arm(0, k, -0.1, 1.5 + sin(u * 13) * 0.3, sin(u * 13 - 0.7) * 0.25);
      M.hz -= 0.22 * k;
      M.bz -= 0.08 * k;
      M.joy += u > 0.2 ? 1 : 0;
      both(c, -0.1, 1.65, 0);
      M.y += (hump(u, 1.22, 1.52) + hump(u, 1.56, 1.86)) * 0.16;
      M.open += c * 0.9;
    }],
  };
  for (const id in TRY) ACTS[id] = TRY[id][1];
  const L = Object.keys(TRY);
  return {
    TRY,
    little: (b) => LITTLE.includes(b.look) || SMALL.includes(b.look?.sp),
    back(b, hints) {
      if (!this.little(b)) return 0;
      const key = 'wave-' + b.look,
        n = (b.look.sp ? b.waves : hints[key]) || 0; // visitors come and go
      if (n >= L.length) return 0;
      const id = L[b.sit && n === 2 ? 3 : n]; // nobody turns round on a chair
      b.look.sp ? (b.waves = n + 1) : (hints[key] = n + 1);
      gesture(b, id, TRY[id][0]);
      return [TRY[id][0], n + 1 === L.length];
    },
  };
})();
