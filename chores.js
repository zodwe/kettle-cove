// You at the long bench: every appliance is used in a way of its own. For each there is a move to begin ('on-oven'),
// one for as long as it works ('by-oven'), one for its big moment ('go-oven') and one for taking the dish ('off-oven').
// Seen from behind, so arms go wide and the whole body helps. The screen's left is arm 1, its right arm 0. When they are played: work() in game.js.
{
  const { ACTS, NOW: M, env, hump } = Moves,
    // a big head hides whatever is right in front of you: every arm goes wider than it would have to,
    // but no higher than the shoulder, or the hand ends up in the hair
    arm = (i, k, x, z, e) => Moves.arm(i, k, x, Math.min(z + 0.4, 1.65), e),
    sin = Math.sin,
    // with less motion the poses stay, but nothing in them shakes, hops or spins
    live = matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 1,
    beat = (u, f, p = 0) => sin(u * f + p) * live,
    up = (u, f) => Math.abs(sin(u * f)) * live,
    // both arms the same way
    both = (k, x, z, e) => (arm(0, k, x, z, e), arm(1, k, x, z, e)),
    // knees bend, or up on the toes
    dip = (k) => (M.sq -= k),
    lean = (k, z = 0.1) => ((M.bx += k), (M.z += z));

  const ON = {
      // the lid off with one hand, a scoop in with the other, and the lid on again
      kettle(u, k) {
        const q = env(u, 0.12, 0.26, 0.5, 0.62);
        arm(1, k, -1.7 + q * 1.1, 0.4 + q * 1.4, -0.3);
        arm(0, k, -2 + hump(u, 0.25, 0.55) * 0.4, 0.35, -0.5);
        M.bz -= q * 0.08;
        M.hz += q * 0.16;
      },
      // two knocks on the jar: anybody in?
      jar(u, k) {
        arm(1, k, -1.75 - up(u, 13) * 0.45, 0.15, -0.6);
        arm(0, k, -0.4, 0.95, -1.7);
        M.hz -= k * 0.22;
        M.bz -= k * 0.06;
      },
      // slices in from high up, and the lever right down with the whole body
      toaster(u, k) {
        const d = env(u, 0.32, 0.46, 0.55, 0.7);
        both(k, -0.7 - d * 1, 1.75 - d * 1.35, -0.2);
        dip(d * 0.17);
        M.sq += hump(u, 0.05, 0.36) * 0.09;
      },
      // sleeves up, a turn of the knob, and a look at the flame
      stove(u, k) {
        arm(0, k, -1.75, 0.45 + beat(u, 16) * 0.25, -0.35);
        arm(1, k, -0.5, 1, -1.8);
        dip(k * 0.07);
        M.hz += k * 0.14;
      },
      // the tin goes in with two hands, and the hip shuts the door
      oven(u, k) {
        const d = env(u, 0, 0.18, 0.3, 0.46),
          b = hump(u, 0.4, 0.7);
        both(k * (1 - b * 0.6), -1.7, 0.3, -0.15);
        lean(d * 0.2, d * 0.12);
        dip(d * 0.08);
        M.x -= b * 0.09 * live;
        M.bz += b * 0.18;
        M.rz -= b * 0.07;
      },
      // fruit from both sides, one, two, three
      blender(u, k) {
        const s = sin(u * 17);
        arm(0, k, -1.2, 0.7 + Math.max(0, s) * 1.1 * live, -0.4);
        arm(1, k, -1.2, 0.7 + Math.max(0, -s) * 1.1 * live, -0.4);
        M.bz += s * 0.06 * k * live;
        M.y += up(u, 17) * 0.03 * k;
      },
      // a big swing at the crank to wake it
      icer(u, k) {
        const d = env(u, 0.22, 0.42, 0.55, 0.7);
        arm(0, k, -0.7 - d * 0.6, 1.8 - d * 1.5, -0.15);
        arm(1, k, -1.6, 0.6, -0.5);
        dip(d * 0.17);
        M.sq += (k - d) * 0.05;
        M.by -= (k - d * 2) * 0.14;
      },
      // the cup is polished on the sleeve, then set down just so
      coffee(u, k) {
        const d = env(u, 0.36, 0.5, 0.62, 0.72);
        arm(1, k, -1.2 - d * 0.6, 0.5, -1.2 + d * 0.8);
        arm(0, k, -1.2 + beat(u, 26) * 0.2 * (1 - d) - d * 0.6, 0.5, -1.3 + d * 0.9);
        lean(d * 0.12, d * 0.08);
        M.hz += beat(u, 13) * 0.05 * k;
      },
    },
    BY = {
      // humming along, hands behind the back, heels up and down
      kettle(u, k) {
        both(k, 0.55, 0.12, -0.7);
        M.sq += up(u, 2.4) * 0.05 * k;
        M.hz += beat(u, 2.4) * 0.14 * k;
        M.rz += beat(u, 2.4) * 0.03 * k;
      },
      // an ear to the jar, and still, very still
      jar(u, k) {
        const l = k * (0.6 + 0.4 * sin(u * 1.5) * live);
        arm(1, k, -1.2, 1.3, -1.7);
        arm(0, k, -0.3, 0.6, -1.3);
        M.bz -= l * 0.14;
        M.hz -= l * 0.3;
        M.hy -= l * 0.2;
        M.shut += k;
      },
      // tick tick tick: the head keeps the time, and one foot
      toaster(u, k) {
        both(k, -0.45, 0.95, -1.75);
        M.hz += beat(u, 5) * 0.13 * k;
        M.g0 -= up(u, 5) * 0.28 * k;
        M.bz += beat(u, 2.5) * 0.03 * k;
      },
      // stirring, wide and slow
      stove(u, k) {
        arm(0, k, -1.3 + beat(u, 4) * 0.3, 0.55 + beat(u, 4, 1.57) * 0.45, -0.3);
        arm(1, k, -0.45, 0.95, -1.8);
        M.bz += beat(u, 4, 1.57) * 0.05 * k;
        M.hz -= beat(u, 4, 1.57) * 0.05 * k;
      },
      // hands on the knees, down for a peek in the window, then a little dance because it is slow
      oven(u, k) {
        const c = u % 4,
          p = live ? env(c, 0.2, 0.6, 2.2, 2.6) : 0.7;
        both(k, -0.75, 0.55, -0.35 - (1 - p) * 0.5);
        dip(p * k * 0.16);
        M.bx += p * k * 0.12;
        M.g0 -= p * k * 0.3;
        M.g1 -= p * k * 0.3;
        M.k0 += p * k * 0.5;
        M.k1 += p * k * 0.5;
        M.hy += beat(c, 3) * 0.3 * p * k;
        M.x += beat(u, 6) * 0.025 * (1 - p) * k;
        M.rz += beat(u, 6) * 0.05 * (1 - p) * k;
      },
      // both hands on the lid, and all of you shakes with it
      blender(u, k) {
        both(k, -1.35, 0.85, -0.5);
        M.x += beat(u, 43) * 0.012 * k;
        M.hz += beat(u, 37) * 0.03 * k;
        M.ear0 += beat(u, 40) * 0.1 * k;
        M.ear1 += beat(u, 40, 1) * 0.1 * k;
        dip(k * (0.03 + beat(u, 31) * 0.012));
      },
      // the crank goes round, and you with it
      icer(u, k) {
        const a = u * 6 * live;
        arm(0, k, -1.1 + Math.cos(a) * 0.4, 0.95 + sin(a) * 0.5, -0.25);
        arm(1, k, -1.55, 0.7, -0.6);
        M.bz += Math.cos(a) * 0.06 * k;
        M.by += sin(a) * 0.09 * k;
        dip(k * (0.03 + sin(a) * 0.03));
      },
      // steam up the nose, a long breath in, and out again
      coffee(u, k) {
        const b = 0.5 + 0.5 * sin(u * 2.2) * live;
        both(k, -0.9, 0.6 + b * 0.15, -1.5);
        M.sq += b * 0.05 * k;
        M.hx -= b * 0.22 * k;
        M.shut += k;
      },
    },
    GO = {
      // pour: the pot comes up on one side, and you tip with it
      kettle(u, k) {
        const q = env(u, 0.05, 0.3, 0.72, 0.95);
        arm(1, k, -1.6 + q * 1, 0.45 + q * 1.35, -0.2);
        arm(0, k, -1.7, 0.45, -0.3);
        M.bz += q * 0.26;
        M.hz -= q * 0.24;
        M.sq += q * 0.05;
      },
      // pop! the lid flies up in one hand, and you jump a little
      jar(u, k) {
        const q = env(u, 0.05, 0.16, 0.6, 0.85);
        arm(1, k, -1.6 + q * 1.4, 0.35 + q * 1.7, -0.2);
        arm(0, k, -1.7, 0.5, -0.4);
        M.y += hump(u, 0.05, 0.36) * 0.2 * live;
        M.hx -= q * 0.12;
        M.big = Math.max(M.big, q);
        M.open += q;
      },
      // lever up, and two hands in the air to catch what comes
      toaster(u, k) {
        const q = env(u, 0.12, 0.28, 0.55, 0.8);
        both(k, -1.6 + q * 0.9, 0.3 + q * 1.5, -0.2);
        dip(hump(u, 0, 0.16) * 0.1 + hump(u, 0.6, 0.85) * 0.08);
        M.sq += q * 0.07;
        M.x += beat(u, 15) * 0.07 * q;
        M.y += hump(u, 0.16, 0.5) * 0.14 * live;
        M.hx -= q * 0.24;
      },
      // a flick of the pan from the knees
      stove(u, k) {
        const d = hump(u, 0, 0.26),
          f = env(u, 0.2, 0.34, 0.45, 0.65);
        both(k, -1.4 + f * 0.6, 0.2 + f * 1.4, -0.15 - d * 0.5);
        dip(d * 0.15 + hump(u, 0.66, 0.9) * 0.08);
        M.sq += f * 0.09;
        M.y += hump(u, 0.2, 0.5) * 0.09 * live;
        M.bx -= f * 0.14;
        M.hx -= f * 0.2;
      },
      // the door comes down: whoo, hot! Back, and wave the steam away
      oven(u, k) {
        const o = env(u, 0, 0.12, 0.2, 0.34),
          b = env(u, 0.2, 0.36, 0.72, 0.95);
        arm(0, k, -1.6 + o * 0.5 + b * 0.8, 0.35 + b * (1.15 + beat(u, 30) * 0.4), -0.2 - b * 0.2);
        arm(1, k, -1.4 - b * 0.4, 0.45 + b * 0.5, -0.3 - b * 1.1);
        lean(o * 0.18 - b * 0.16, o * 0.1 - b * 0.17);
        dip(o * 0.1);
        M.hz += b * 0.12;
        M.shut += b;
      },
      // a proper shake over the shoulder, left, right, left
      blender(u, k) {
        const q = env(u, 0.04, 0.16, 0.66, 0.85),
          s = beat(u, 26);
        arm(0, k, -1.3 + q * 0.6, 0.4 + (1.2 + s * 0.35) * q, -0.4);
        arm(1, k, -1.3 + q * 0.6, 0.4 + (1.2 - s * 0.35) * q, -0.4);
        M.bz += s * 0.17 * q;
        M.hz -= s * 0.2 * q;
        M.x += s * 0.07 * q;
        M.y += up(u, 26) * 0.05 * q;
      },
      // it leans: arms out, this way, that way, got it
      icer(u, k) {
        const q = k * (1 - 0.5 * u),
          s = beat(u, 11);
        both(k, -0.7, 1.15, -0.15);
        M.x += s * 0.13 * q;
        M.bz -= s * 0.2 * q;
        M.hz -= s * 0.16 * q;
        M.a0z += s * 0.45 * q;
        M.a1z -= s * 0.45 * q;
      },
      // an artist at work: little finger out, a curl in the foam, and a step back to look
      coffee(u, k) {
        const w = u < 0.62 ? 1 : 0,
          b = env(u, 0.6, 0.74, 0.85, 1);
        arm(0, k, -1.1 + beat(u, 19) * 0.25 * w, 1 + beat(u, 19, 1.57) * 0.35 * w, -0.3);
        arm(1, k, -0.4, 0.95, -1.8);
        M.hz += k * (0.12 - b * 0.34);
        M.z -= b * 0.12;
        M.bx += (0.08 - b * 0.12) * k;
      },
    },
    // The arms carry now, so the body does it. All of them end half a step back, clear of the bench.
    OFF = {
      kettle: (u) => (M.bz += hump(u, 0, 0.5) * 0.12),
      jar: (u) => ((M.y += up(u, 12.6) * 0.07 * (u < 0.5)), (M.hz += hump(u, 0, 0.5) * 0.18)),
      toaster(u) {
        // hot, hot, hot
        M.rz += beat(u, 25) * 0.07 * (u < 0.5);
        M.y += up(u, 25) * 0.045 * (u < 0.5);
      },
      stove: (u) => dip(hump(u, 0, 0.24) * 0.1 - hump(u, 0.2, 0.5) * 0.08),
      oven: (u) => ((M.bx -= hump(u, 0.05, 0.55) * 0.17), dip(hump(u, 0, 0.3) * 0.12)),
      blender: (u) => (M.ry += beat(u, 12.6) * 0.16 * (u < 0.5)),
      icer: (u) => ((M.rz += beat(u, 12.6) * 0.09 * (u < 0.5)), (M.hz -= beat(u, 12.6) * 0.16 * (u < 0.5))),
      coffee: (u) => ((M.sq += hump(u, 0, 0.55) * 0.07), (M.hx += hump(u, 0, 0.55) * 0.12)),
    };

  // perfect! Once round on the toes with the plate, or a hop to each side
  const spin = (u) => {
      const f = clamp((u - 0.35) / 0.62, 0, 1);
      M.ry += TAU * f * f * (3 - 2 * f) * live;
      M.y += hump(f, 0, 1) * 0.1 * live;
    },
    skip = (u) => {
      const s = u > 0.3 && u < 1.2 ? sin((u - 0.3) * 13.96) : 0;
      M.x += s * 0.09 * live;
      M.rz -= s * 0.1 * live;
      M.hz += s * 0.14 * live;
      M.y += Math.abs(s) * 0.09 * live;
    },
    STAR = { kettle: skip, jar: spin, toaster: skip, stove: spin, oven: skip, blender: spin, icer: skip, coffee: spin };

  // You stand a little to one side and half turned, so that hands, face and food are seen: 1 to the right of it with the left arm in front, -1 the other way.
  const SIDE = { kettle: 1, jar: 1, toaster: -1, stove: -1, oven: -1, blender: 1, icer: -1, coffee: -1 },
    aside = (k, q) => {
      M.x -= SIDE[k] * 0.26 * q;
      M.ry += SIDE[k] * 0.85 * q;
      M.hy -= SIDE[k] * 0.15 * q;
    };
  for (const k in ON) {
    ACTS['on-' + k] = (u) => (aside(k, smooth(0, 0.15, u)), ON[k](u, env(u, 0, 0.12, 0.62, 0.78)));
    ACTS['by-' + k] = (u) => (aside(k, 1), BY[k](u, smooth(0, 0.3, u)));
    ACTS['go-' + k] = (u) => (aside(k, 1), GO[k](u, env(u, 0, 0.1, 0.82, 1)));
    const off = (ACTS['off-' + k] = (u) => {
      M.z -= env(u, 0.1, 0.3, 0.5, 0.75) * 0.3;
      OFF[k](u);
    });
    ACTS['star-' + k] = (u) => {
      M.z -= env(u, 0.1, 0.3, 1.1, 1.4) * 0.3;
      if (u < 0.5) OFF[k](u);
      STAR[k](u);
      M.joy += 1;
      M.open += 0.6;
    };
  }
  // hands full: a nudge with the hip will do
  ACTS.hip = (u) => {
    const b = hump(u, 0.05, 0.4);
    M.x -= b * 0.1;
    M.bz += b * 0.16;
    M.rz -= b * 0.08;
    dip(b * 0.05);
  };
}
