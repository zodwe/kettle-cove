// The staff: everybody carries, cooks, scrubs, rests and drinks tea in a way of their own. How they walk is in gaits.js, what they do and when in game.js.
// WAYS[look.walk]: carry, done (just put it down, or just wiped it clean), start and turn (cooks), clean and bag (cleaners), tea; idle: two habits.
// `grip` says where the first and the second plate lie: 'two' on both hands, 0 or 1 on that hand, 'head'. Crew.hold puts them there after every pose, so a plate never hangs in the air.
const Crew = (() => {
  const { ACTS, NOW: M, MORE, arm, env, hump } = Moves,
    { sin, cos, abs, max } = Math,
    live = matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 1, // with less motion the poses stay, but nothing in them shakes or hops
    beat = (u, f, p = 0) => sin(u * f + p) * live,
    both = (k, x, z, e) => (arm(0, k, x, z, e), arm(1, k, x, z, e)),
    ears = (a) => ((M.ear0 += a), (M.ear1 += a)),
    wide = (k) => (M.big = max(M.big, k)),
    // both hands round a cup, up to the mouth and down again
    cup = (up) => both(1, -0.72 - up * 0.4, -0.06, -0.62 - up * 0.2),
    LEN = { start: 0.8, turn: 0.6, done: 0.75 };

  const WAYS = {
    pip: {
      grip: ['two', 'two'],
      carry(u, R) {
        // stiff as a board, tongue out, and the plate shivers all the same
        both(1, -1.0 + beat(u, 9) * 0.03, 0.02, -0.3);
        M.hx += 0.12;
        M.sq -= 0.02;
        M.brow += 0.7;
        M.wide -= 0.3;
        R.tiltZ = beat(u, 7) * 0.07;
      },
      done(u) {
        // phew: the back of a paw over the brow
        const k = env(u, 0, 0.16, 0.5, 0.75);
        arm(0, k, -1.7, 0.75 + sin(u * 8) * 0.2, -1.1);
        M.shut += k;
        M.open += k * 0.6;
      },
      tea(u) {
        // much too hot: blow, blow, a tiny sip, ouch
        const f = u % 5.2,
          up = env(f, 2.4, 2.8, 3.1, 3.3),
          ow = env(f, 3.2, 3.3, 3.9, 4.2);
        cup(up);
        M.hx += 0.1 - ow * 0.25;
        M.open += (env(f, 0.4, 0.7, 1.1, 1.3) + env(f, 1.4, 1.7, 2, 2.2)) * 0.4 + ow * 0.8;
        M.wide -= env(f, 0.4, 0.7, 2, 2.2) * 0.4;
        M.shut += up;
        M.y += hump(f, 3.25, 3.55) * 0.09 * live;
        wide(ow);
        M.joy += env(f, 4.3, 4.4, 5, 5.2);
        return up;
      },
      idle: [
        [4.4, (u) => {
          // practises with a tray that is not there, turns with it, nearly loses it
          const k = env(u, 0.1, 0.5, 3.6, 4.1),
            oh = env(u, 2.2, 2.4, 2.9, 3.2);
          both(k, -1.15 + oh * sin(u * 16) * 0.25, 0.05 + oh * 0.2, -0.3);
          M.by += sin(u * 1.9) * 0.4 * k;
          M.rz += oh * sin(u * 13) * 0.07;
          M.brow += oh;
          wide(oh);
          M.joy += env(u, 3.4, 3.5, 4.1, 4.3);
        }],
        [3.6, (u) => {
          // smooths the apron, stands up straight, chin up
          const k = env(u, 0.1, 0.4, 1.5, 1.8),
            s = env(u, 1.7, 2.1, 3, 3.4);
          both(k, -0.55 + sin(u * 9) * 0.22, 0.02, -0.5);
          M.hx += k * 0.22 - s * 0.21;
          M.sq += s * 0.06;
          M.smile += s * 0.5;
        }],
      ],
    },
    otto: {
      grip: ['head', 'two'],
      carry(u, R) {
        // on the head, of course; the arms keep the balance, or carry the next one
        if (R.load > 1) both(1, -0.95, 0.02, -0.3);
        else {
          arm(0, 1, -0.1, 1.15 + beat(u, 3.1) * 0.16, -0.15);
          arm(1, 1, -0.1, 1.15 - beat(u, 3.1) * 0.16, -0.15);
        }
        M.joy = 0;
        M.smile += 0.5;
        M.still = 1; // no looking round now
        M.hz *= 0.25;
        M.hx *= 0.25;
        M.hy *= 0.25;
      },
      done(u) {
        // ta-da, to both sides
        const k = env(u, 0, 0.14, 0.5, 0.75);
        both(k, -0.35, 1.5, -0.2);
        M.joy += k;
        M.open += k * 0.7;
      },
      tea(u) {
        // all of it in one go, and a long happy breath
        const f = u % 6.4,
          up = env(f, 0.6, 1.1, 2.6, 2.9),
          ah = env(f, 2.9, 3.1, 4, 4.3);
        cup(up);
        M.bx -= up * 0.14;
        M.hx -= up * 0.18;
        M.shut += up + ah;
        M.open += ah * 0.8;
        M.tailx += sin(u * 3) * 0.5 * live;
        M.bz += sin(u * 1.6) * 0.05 * env(f, 4.3, 4.6, 6, 6.4) * live;
        return up;
      },
      idle: [
        [5, (u) => {
          // juggles cups that are not there, one very high
          const k = env(u, 0.1, 0.4, 4.2, 4.7),
            hi = env(u, 3.1, 3.3, 3.8, 4);
          arm(0, k, -0.95 - max(0, sin(u * 8)) * 0.45, 0.16, -0.5);
          arm(1, k, -0.95 - max(0, -sin(u * 8)) * 0.45, 0.16, -0.5);
          M.hx -= k * 0.12 + hi * 0.2;
          M.hy += sin(u * 8) * 0.1 * k;
          M.tailx += sin(u * 8) * 0.3 * k;
          M.open += hi * 0.6;
          M.joy += env(u, 4, 4.1, 4.7, 4.9);
        }],
        [3.8, (u) => {
          // hips one way, head the other: loosening up for the next round
          const k = env(u, 0.1, 0.5, 3.1, 3.6),
            s = sin(u * 4.2);
          both(k, 0.2, 0.75, -1.5);
          M.bz += s * 0.13 * k;
          M.hz -= s * 0.17 * k;
          M.tailx -= s * 0.6 * k;
          M.shut += k;
          M.smile += k * 0.4;
        }],
      ],
    },
    august: {
      grip: [0, 1],
      carry(u, R) {
        // flat on one paw at the shoulder, the other behind the back
        arm(0, 1, -0.55, 1.2, -0.25);
        if (R.load > 1) arm(1, 1, -0.55, 1.2, -0.25);
        else arm(1, 1, 0.7, 0.05, -0.9);
        M.bx -= 0.05;
        M.hx -= 0.07;
        M.sq += 0.015;
        M.shut += 1;
        M.smile += 0.3;
      },
      done(u) {
        // a small bow, one arm across
        const k = env(u, 0.02, 0.22, 0.45, 0.75);
        arm(1, k, -0.75, -0.2, -1.1);
        arm(0, k, 0.6, 0.1, -0.7);
        M.bx += k * 0.2;
        M.hx += k * 0.18;
        M.shut += k;
      },
      tea(u) {
        // looks out over the sea; one slow sip, one nod
        const f = u % 7,
          up = env(f, 2.6, 3.4, 4.2, 5);
        cup(up);
        M.bx -= 0.05;
        M.hy += (1 - up) * sin(f * 0.9) * 0.3;
        M.shut += up;
        M.hx += hump(f, 5.3, 5.9) * 0.2;
        M.smile += 0.3;
        return up;
      },
      idle: [
        [5, (u) => {
          // sets the bow tie straight, one side, the other side, and approves
          const k = env(u, 0.2, 0.8, 3.2, 3.8);
          both(k, -1.35, -0.12 + sin(u * 5) * 0.05, -1.15);
          M.hx -= k * 0.16;
          M.hz += sin(u * 2.5) * 0.1 * k;
          M.hx += hump(u, 4, 4.6) * 0.2;
          M.shut += env(u, 3.9, 4, 4.6, 4.8);
        }],
        [5.4, (u) => {
          // rocks from heel to toe, hands behind the back: forty years of it
          const k = env(u, 0.2, 0.9, 4.4, 5.2),
            s = sin(u * 2.3);
          both(k, 0.7, 0.08, -0.9);
          M.rx += s * 0.05 * k;
          M.hx -= s * 0.05 * k;
          M.hy += sin(u * 1.1) * 0.45 * k;
          M.smile += k * 0.3;
        }],
      ],
    },
    dot: {
      grip: ['two', 'two'],
      carry(u, R) {
        // nose right over it: does it smell like the packet said?
        const s = env(u % 1.6, 0.2, 0.5, 1, 1.3);
        both(1, -0.98, 0.04, -0.35);
        M.hx += 0.16 + s * 0.05;
        M.wide += beat(u, 22) * 0.18 * s;
        M.brow += 0.4;
      },
      done(u) {
        // claps the flour off
        const k = env(u, 0, 0.12, 0.55, 0.75);
        both(k, -1.2, 0.12 - max(0, sin(u * 22)) * 0.2, -0.5);
        M.joy += k;
      },
      start(u) {
        // up on the toes, a pinch, another pinch, exactly as written
        const k = env(u, 0, 0.12, 0.65, 0.8),
          q = max(0, sin(u * 16)) * live;
        M.sq += k * 0.06;
        arm(0, k, -1.6 + q * 0.3, 0.75, -0.5);
        arm(1, k, -0.9, 0.55, -1.2);
        M.hx += k * 0.14;
        M.hy += k * 0.18;
      },
      turn(u) {
        // quick little whisks with both arms, the tail goes round too
        const k = env(u, 0, 0.1, 0.45, 0.6);
        arm(0, k, -1.3 + sin(u * 26) * 0.25, 0.6 + cos(u * 26) * 0.2, -0.5);
        arm(1, k, -1.2, 0.7, -0.4);
        M.sq += k * 0.04 + beat(u, 26) * 0.01;
        M.tailx += sin(u * 26) * 0.4 * k;
      },
      tea(u) {
        // three sips, all the same size, and a look into the cup: how much is left?
        const f = u % 5.6,
          up = env(f, 0.3, 0.5, 0.8, 1) + env(f, 1.2, 1.4, 1.7, 1.9) + env(f, 2.1, 2.3, 2.6, 2.8),
          see = env(f, 3.1, 3.4, 4.6, 5);
        cup(up);
        M.shut += up;
        M.hx += see * 0.26;
        M.hz += see * 0.14;
        wide(see * 0.8);
        M.tailx += sin(u * 2.4) * 0.4 * live;
        return up;
      },
      idle: [
        [5, (u) => {
          // reads a packet very close, line by line, and nods
          const k = env(u, 0.1, 0.5, 4.1, 4.7);
          both(k, -1.3, -0.02, -0.75);
          M.hx += k * 0.12;
          M.hy += k * sin(u * 3.2) * 0.2;
          M.brow += k * 0.5;
          M.e0 -= k * 0.25;
          M.e1 -= k * 0.25;
          M.hx += (hump(u, 3.4, 3.7) + hump(u, 3.75, 4.05)) * 0.18;
        }],
        [4, (u) => {
          // counts on her fingers, loses count, starts again
          const k = env(u, 0.1, 0.4, 3.3, 3.8),
            n = max(0, sin(u * 7)),
            oh = env(u, 2, 2.2, 2.6, 2.8);
          arm(1, k, -1.15, 0.2, -0.85);
          arm(0, k, -1.05 - n * 0.2, 0.0, -0.9);
          M.hx += k * 0.14 + n * 0.05 * k;
          M.hy += oh * sin(u * 15) * 0.3;
          wide(oh);
        }],
      ],
    },
    saffron: {
      grip: [1, 0],
      carry(u, R) {
        // high on one hand, the other on her hip, and everybody may look
        arm(1, 1, -0.5, 1.35, -0.2);
        arm(0, 1, 0.15, 0.85, -1.7);
        M.bz += 0.05;
        M.hy += 0.2;
        M.hx -= 0.08;
        M.e0 -= 0.25;
        M.e1 -= 0.25;
        M.smile += 0.5;
        M.tailx += beat(u, 3) * 0.25;
      },
      done(u) {
        // kisses her fingertips
        const k = env(u, 0, 0.16, 0.5, 0.75),
          out = env(u, 0.3, 0.42, 0.55, 0.75);
        arm(0, k, -1.65 + out * 0.4, 0.15 + out * 0.9, -1.35 + out * 1.1);
        M.shut += k;
        M.smile += k * 0.6;
        M.hx -= out * 0.14;
      },
      start(u) {
        // salt from very high up, off the elbow
        const k = env(u, 0, 0.16, 0.62, 0.8);
        arm(0, k, -1.3, 1.5, -1.2 + beat(u, 24) * 0.12);
        arm(1, k, 0.15, 0.9, -1.7);
        M.bz -= k * 0.09;
        M.hz += k * 0.14;
        M.tailx += k * 0.5;
      },
      turn(u) {
        // one flick, up it goes, and she does not even look
        const dn = hump(u, 0, 0.2),
          up = env(u, 0.12, 0.24, 0.42, 0.6);
        arm(0, env(u, 0, 0.08, 0.5, 0.6), -0.95 - up * 0.9, 0.7, -0.4);
        arm(1, env(u, 0, 0.12, 0.45, 0.6), 0.15, 0.85, -1.7);
        M.sq += up * 0.05 - dn * 0.07;
        M.hy -= up * 0.45;
        M.tailx -= up * 0.6;
      },
      tea(u) {
        // smells it, rolls it round, judges: hm. Good.
        const f = u % 6.6,
          sm = env(f, 0.3, 0.8, 1.6, 1.9),
          up = env(f, 2.2, 2.6, 3.2, 3.6);
        cup(up + sm * 0.45);
        M.shut += sm + env(f, 2.4, 2.6, 4.4, 4.6);
        M.hz += env(f, 3.7, 4, 4.4, 4.8) * 0.16;
        M.hx += hump(f, 4.8, 5.3) * 0.18;
        M.joy += env(f, 4.9, 5, 6, 6.2);
        M.tailx += sin(u * 1.5) * 0.4 * live;
        return up;
      },
      idle: [
        [4.6, (u) => {
          // tastes from a spoon, thinks about it, one brow up; perfect
          const k = env(u, 0.1, 0.4, 1.4, 1.8),
            th = env(u, 1.5, 1.8, 2.8, 3.1),
            ok = env(u, 3, 3.2, 4, 4.4);
          arm(0, k, -1.55, 0.05, -1.25);
          arm(1, max(k, th), 0.15, 0.85, -1.7);
          M.shut += k;
          M.hz += th * 0.18;
          M.brow += th;
          arm(0, ok, -1.1, 0.7, -1);
          M.joy += ok;
        }],
        [4.2, (u) => {
          // the tail gets a careful combing
          const k = env(u, 0.1, 0.6, 3.3, 3.9);
          M.hy -= k * 0.75;
          M.by -= k * 0.25;
          M.tailx += k * 0.8 + sin(u * 5) * 0.12 * k;
          arm(0, k, 0.35 + sin(u * 5) * 0.25, 0.4, -0.4);
          M.hx += k * 0.12;
          M.shut += env(u, 2.4, 2.6, 3.4, 3.7);
        }],
      ],
    },
    barley: {
      grip: ['two', 'two'],
      carry(u, R) {
        // low against the belly, rocked like a baby
        both(1, -0.78, 0.02, -0.5);
        M.bx -= 0.06;
        M.bz += beat(u, 2.6) * 0.05;
        M.hx += 0.14;
        M.hz += beat(u, 2.6, 0.5) * 0.08;
        M.shut += env(u % 3, 1.2, 1.4, 2.2, 2.4);
        M.smile += 0.5;
      },
      done(u) {
        // bye-bye, soup
        const k = env(u, 0, 0.18, 0.5, 0.75);
        arm(0, k, -1.0, 0.95 + sin(u * 14) * 0.2, -0.9);
        M.hz += k * 0.16;
        M.smile += k * 0.4;
      },
      start(u) {
        // pours with the whole bear, slowly over to one side
        const k = env(u, 0, 0.2, 0.55, 0.8);
        arm(0, k, -1.35, 1.2, -0.2);
        arm(1, k, -0.9, 0.75, -0.5);
        M.rz += k * 0.08;
        M.bz += k * 0.1;
        M.hz -= k * 0.14;
      },
      turn(u) {
        // one big round with the ladle; hips and ears go along
        const k = env(u, 0, 0.12, 0.45, 0.6),
          a = (u / 0.6) * 6.28;
        both(k, -1.15 + sin(a) * 0.3, 0.55, -0.35);
        M.bz += k * cos(a) * 0.1 * live;
        M.by += k * sin(a) * 0.2 * live;
        M.sq -= k * 0.04;
      },
      tea(u) {
        // one long sip with closed eyes, then the paws stay warm and he hums
        const f = u % 7.4,
          up = env(f, 0.4, 1.1, 2.6, 3.2),
          hm = env(f, 3.4, 3.8, 6.8, 7.3);
        cup(up);
        M.shut += up + hm;
        M.bz += beat(u, 2.2) * 0.07 * hm;
        M.hz += beat(u, 2.2, 0.5) * 0.13 * hm;
        M.sq -= 0.02;
        M.smile += 0.3;
        return up;
      },
      idle: [
        [5.2, (u) => {
          // the belly says something; he looks down, pats it, and promises soup
          const l = env(u, 0.1, 0.5, 4, 4.6),
            pt = env(u, 1.5, 1.9, 3.8, 4.4);
          M.sq += hump(u, 0.6, 1.1) * 0.03 * sin(u * 30);
          M.hx += l * 0.24;
          wide(env(u, 0.7, 0.8, 1.4, 1.5));
          both(pt, -0.7 - max(0, sin(u * 8)) * 0.18, 0.02, -0.85);
          M.joy += env(u, 3, 3.1, 4.6, 4.8);
        }],
        [4.8, (u) => {
          // stirs a soup that is not there, and dreams away over it
          const k = env(u, 0.2, 0.7, 3.8, 4.5),
            a = u * 3;
          arm(0, k, -0.95 + sin(a) * 0.18, 0.12 + cos(a) * 0.2, -0.45);
          arm(1, k, -0.75, 0.1, -0.9);
          M.hz += k * 0.2;
          M.shut += env(u, 1.6, 1.9, 3.6, 3.9);
          M.bz += k * cos(a) * 0.04;
          M.smile += k * 0.4;
        }],
      ],
    },
    mop: {
      grip: ['two', 'two'],
      clean(u, R) {
        // fast little circles, then: is that one more crumb? Dab, dab, dab
        const k = smooth(0, 0.12, u),
          f = u % 2.2,
          see = env(f, 1.2, 1.35, 2, 2.2),
          a = u * 17 * live;
        both(k * (1 - see), -1.05 + sin(a) * 0.16, 0.08 + cos(a) * 0.12, -0.45);
        arm(0, see, -1.0 + max(0, beat(f, 24)) * 0.3, 0.0, -0.35);
        arm(1, see, 0.5, 0.5, -0.8);
        M.bx += k * (0.26 + see * 0.12);
        M.hx += see * 0.1;
        M.sq -= R.low ? 0.13 : 0.01;
        wide(see);
        ears(-see * 0.3 + sin(a) * 0.1);
      },
      done(u) {
        // a hop, ears up: clean!
        const k = env(u, 0, 0.12, 0.5, 0.75);
        M.y += hump(u, 0.05, 0.42) * 0.14 * live;
        ears(-k * 0.5);
        both(k, -0.9, 0.5, -1.2);
        M.joy += k;
      },
      bag(u) {
        // nearly as big as she is: heave, heave
        both(1, -0.85, -0.02, -0.2);
        M.bx += 0.12;
        M.bz += beat(u, 5) * 0.07;
        M.puff += 0.6;
        M.browz -= 0.3;
        ears(0.35);
      },
      tea(u) {
        // quick sips; in between she looks for crumbs on the path
        const f = u % 4.6,
          up = env(f, 0.3, 0.5, 0.9, 1.1) + env(f, 1.3, 1.5, 1.8, 2),
          see = env(f, 2.3, 2.6, 3.9, 4.3);
        cup(up);
        M.shut += up;
        M.hy += see * sin(f * 4) * 0.6;
        M.hx += see * 0.16;
        wide(see * 0.7);
        ears(-see * 0.25 + (1 - see) * 0.25);
        M.u0 += max(0, beat(u, 11)) * 0.035 * (1 - see); // one foot cannot wait
        return up;
      },
      idle: [
        [4, (u) => {
          // a finger along the counter, a look at it: dust? No. Good
          const k = env(u, 0.1, 0.5, 1.4, 1.7),
            see = env(u, 1.6, 1.9, 2.8, 3.1);
          arm(0, k, -0.85, 0.7 - sin(u * 2.2) * 0.5, -0.1);
          M.bx += k * 0.14;
          arm(0, see, -1.4, 0.1, -1);
          M.hx += see * 0.1;
          M.e0 -= see * 0.35;
          M.e1 -= see * 0.35;
          M.joy += env(u, 3, 3.1, 3.8, 3.9);
          ears(-env(u, 3, 3.1, 3.7, 3.9) * 0.4);
        }],
        [3.8, (u) => {
          // one ear up, other ear up, both: did something fall?
          const a = env(u, 0.2, 0.4, 1, 1.2),
            b = env(u, 1.1, 1.3, 1.9, 2.1),
            c = env(u, 2.1, 2.3, 3.1, 3.5);
          M.ear0 -= (a + c) * 0.55;
          M.ear1 -= (b + c) * 0.55;
          M.hy += (b - a) * 0.6;
          M.sq += c * 0.06;
          both(c, -1.2, 0.05, -1.2);
          wide(c);
        }],
      ],
    },
    suds: {
      grip: ['two', 'two'],
      clean(u, R) {
        // long lazy strokes from left to right, one paw behind the back
        const k = smooth(0, 0.2, u),
          s = beat(u, 5),
          c = cos(u * 5) * live;
        arm(0, k, -1.05 - abs(c) * 0.12, 0.1 - s * 0.5, -0.3);
        arm(1, k, 0.75, 0.1, -0.8);
        M.bx += k * 0.24;
        M.by += k * s * 0.24;
        M.rz -= k * s * 0.05;
        M.hz += k * s * 0.09;
        M.tailx -= k * s * 0.7;
        M.sq -= R.low ? 0.13 : 0;
        M.shut += k * (sin(u * 1.7) > 0.2 ? 1 : 0);
        M.smile += 0.4;
      },
      done(u) {
        // breathes in: lemons
        const k = env(u, 0, 0.25, 0.5, 0.75);
        both(k, 0.1, 0.75, -0.2);
        M.hx -= k * 0.24;
        M.sq += k * 0.04;
        M.shut += k;
        M.smile += k * 0.6;
      },
      bag(u) {
        // out at arm's length, nose in the air
        both(1, -1.05, 0.0, -0.05);
        M.bx -= 0.06;
        M.hx -= 0.16;
        M.hy += 0.35;
        M.shut += 1;
        M.smile -= 0.5;
      },
      tea(u) {
        // swirls it like dish water, watches the bubbles, sips
        const f = u % 6,
          sw = env(f, 0.2, 0.6, 2.4, 2.8),
          up = env(f, 3, 3.4, 4.1, 4.5);
        cup(up);
        M.a0z += beat(u, 6) * 0.1 * sw;
        M.a1z -= beat(u, 6) * 0.1 * sw;
        M.hx += sw * 0.2;
        M.hz += beat(u, 6, 0.6) * 0.06 * sw;
        M.shut += up;
        M.joy += env(f, 4.6, 4.7, 5.6, 5.8);
        M.tailx += beat(u, 3) * 0.4;
        return up;
      },
      idle: [
        [4.8, (u) => {
          // blows a bubble off his paw and follows it up, up; pop
          const k = env(u, 0.1, 0.4, 1.3, 1.6),
            up = env(u, 1.3, 2.4, 3.1, 3.4);
          arm(0, k, -1.45, 0.02, -0.7);
          M.open += env(u, 0.5, 0.7, 1.2, 1.4) * 0.45;
          M.wide -= env(u, 0.5, 0.7, 1.2, 1.4) * 0.4;
          M.hx -= up * 0.34;
          M.hy += up * sin(u * 2) * 0.3;
          M.big = max(M.big, env(u, 3.1, 3.15, 3.5, 3.7));
          M.sq -= hump(u, 3.1, 3.5) * 0.06;
          M.joy += env(u, 3.7, 3.8, 4.5, 4.7);
        }],
        [4.2, (u) => {
          // skates on the spot over a floor that shines
          const k = env(u, 0.1, 0.5, 3.5, 4),
            s = sin(u * 3.6);
          M.x += s * 0.07 * k;
          M.rz -= s * 0.06 * k;
          M.hz += s * 0.1 * k;
          arm(0, k, 0.15, 0.75 + s * 0.25, -0.3);
          arm(1, k, 0.15, 0.75 - s * 0.25, -0.3);
          M.tailx += s * 0.6 * k;
          M.shut += k;
          M.smile += k * 0.5;
        }],
      ],
    },
    tilly: {
      grip: [0, 1],
      carry(u, R) {
        // out on one paw as if it weighed nothing; the tail keeps the balance and the eyes are nearly shut
        arm(0, 1, -0.7, 1.0, -0.25);
        if (R.load > 1) arm(1, 1, -0.7, 1.0, -0.25);
        else arm(1, 1, 0.25, 0.35, -0.3);
        M.hy -= 0.18;
        M.hx -= 0.06;
        M.e0 -= 0.35;
        M.e1 -= 0.35;
        M.tail += 0.3;
        M.tailx += beat(u, 2.4) * 0.5;
      },
      done(u) {
        // one lick of the paw, over the ear: that was easy
        const k = env(u, 0, 0.16, 0.55, 0.75);
        arm(0, k, -1.7 + sin(u * 12) * 0.18, 0.28, -1.35);
        M.hz -= k * 0.2;
        M.shut += k;
      },
      tea(u) {
        // both paws round the warm cup, eyes closed, the end of the tail going to and fro
        const f = u % 6.8,
          up = env(f, 1.8, 2.3, 3.4, 3.9),
          pr = env(f, 3.9, 4.3, 6.2, 6.7);
        cup(up);
        M.shut += up + pr;
        M.hz += beat(u, 1.4) * 0.12 * pr;
        M.sq -= 0.03 * pr;
        M.smile += 0.3 + pr * 0.4;
        M.tailx += beat(u, 1.8) * 0.6;
        return up;
      },
      idle: [
        [5, (u) => {
          // a cup that is not there, right at the edge. One push. Another. She watches it fall, and was never here
          const k = env(u, 0.3, 0.7, 2.2, 2.5),
            p = hump(u, 0.9, 1.3) + hump(u, 1.6, 2),
            see = env(u, 2, 2.2, 2.9, 3.2),
            me = env(u, 3.2, 3.4, 4.5, 4.9);
          arm(0, k, -0.85 - p * 0.25, 0.25 + p * 0.35, -0.2);
          M.hx += (k + see) * 0.14;
          M.hy += k * 0.15 - me * 0.6;
          M.hx -= me * 0.2;
          wide(see);
          M.shut += me;
          M.tailx += sin(u * 6) * 0.5 * k;
        }],
        [4.4, (u) => {
          // stretches: arms far out in front, back hollow, tail up, and a big yawn
          const k = env(u, 0.2, 0.9, 2.4, 3.2),
            y = env(u, 1, 1.4, 2.3, 2.7);
          both(k, -1.5, 0.12, -0.05);
          M.bx += k * 0.32;
          M.hx -= k * 0.42;
          M.tail += k * 0.6;
          M.sq -= k * 0.05;
          M.open += y;
          M.shut += y + env(u, 3.2, 3.4, 4, 4.3);
        }],
      ],
    },
    bristle: {
      grip: ['two', 'two'],
      clean(u, R) {
        // two paws, all his weight, to and fro; now and then he turns round and does the rest with his prickles
        const k = smooth(0, 0.15, u),
          f = u % 5,
          b = env(f, 2.6, 3, 4.5, 4.9) * k,
          s = beat(u, 11);
        both(k * (1 - b), -1.15 + s * 0.22, 0.02, -0.12);
        both(b, -0.3, 0.9, -1.1);
        M.bx += k * (0.3 + s * 0.05) * (1 - b) - b * 0.2;
        M.by += b * 3.14;
        M.y += b * abs(s) * 0.03;
        M.bz += b * beat(u, 9) * 0.16;
        M.sq -= R.low ? 0.12 : 0.02;
        M.shut += b;
        M.smile += b;
      },
      done(u) {
        // one great shake, from the nose to the last prickle
        const k = env(u, 0, 0.1, 0.45, 0.75);
        M.by += k * sin(u * 34) * 0.28 * live;
        M.hy -= k * sin(u * 34) * 0.2 * live;
        both(k, -0.2, 0.7, -0.4);
        M.shut += k;
        M.joy += env(u, 0.5, 0.55, 0.72, 0.75);
      },
      bag(u) {
        // over the shoulder like a sailor
        arm(0, 1, -1.5, 0.35, -1.5);
        arm(1, 1, -0.9, 0.05, -0.4);
        M.bx += 0.16;
        M.bz -= 0.08;
        M.hx -= 0.08;
        M.bz += beat(u, 4) * 0.05;
        M.brow += 0.4;
      },
      tea(u) {
        // dunks a biscuit, too long; it is gone. He looks for it, and drinks it instead
        const f = u % 7,
          d = env(f, 0.4, 0.7, 1.8, 2.1),
          see = env(f, 2.1, 2.3, 3.4, 3.7),
          up = env(f, 4, 4.4, 5.4, 5.8);
        cup(up);
        arm(0, d, -1.05 + sin(f * 9) * 0.08, -0.12, -0.6);
        M.hx += see * 0.28 + d * 0.1;
        wide(see);
        M.shut += up;
        M.joy += env(f, 5.8, 5.9, 6.7, 6.9);
        return up;
      },
      idle: [
        [4.4, (u) => {
          // rolls up both sleeves, spits in the paws, ready for anything
          const a = env(u, 0.1, 0.4, 1.2, 1.4),
            b = env(u, 1.3, 1.6, 2.4, 2.6),
            r = env(u, 2.6, 2.8, 4, 4.3);
          arm(0, a, -0.95, 0.05, -0.1);
          arm(1, a, -0.9 + sin(u * 10) * 0.15, -0.2, -0.5);
          arm(1, b, -0.95, 0.05, -0.1);
          arm(0, b, -0.9 + sin(u * 10) * 0.15, -0.2, -0.5);
          both(r, -1.0, -0.08 + beat(u, 20) * 0.08, -0.6);
          M.hx += (a + b) * 0.14;
          M.hy += (b - a) * 0.2;
          M.sq += r * beat(u, 10) * 0.02;
          M.smile += r;
        }],
        [4.6, (u) => {
          // an itch exactly where no paw can reach
          const k = env(u, 0.1, 0.5, 3.4, 3.8);
          arm(0, k, -2.4, 0.4 + sin(u * 13) * 0.12, -1.7);
          arm(1, k, 0.9, 0.2 + sin(u * 13) * 0.1, -1.4);
          M.bz += sin(u * 6.5) * 0.12 * k;
          M.hz += k * 0.2;
          M.browz += k * 0.4;
          M.joy += env(u, 3.2, 3.3, 4.2, 4.5);
        }],
      ],
    },
    marjoram: {
      grip: ['two', 'two'],
      carry(u, R) {
        // level as the sea on a still day; only the ears sway
        both(1, -0.9, 0.0, -0.45);
        M.shut += 1;
        M.smile += 0.4;
        M.hx += 0.05;
        M.hz *= 0.3;
        ears(0.3 + beat(u, 2.2) * 0.1);
      },
      done(u) {
        // a pat on the slate: off you go, dear
        const k = env(u, 0, 0.2, 0.5, 0.75);
        arm(0, k, -0.85 - max(0, sin(u * 16)) * 0.2, 0.2, -0.3);
        M.hx += k * 0.12;
        M.smile += k * 0.5;
      },
      start(u) {
        // everything in at once, without looking, and it is right
        const k = env(u, 0, 0.14, 0.6, 0.8);
        arm(0, k, -1.25, 0.45, -0.3);
        arm(1, k, -1.25 - env(u, 0.3, 0.4, 0.6, 0.8) * 0.3, 0.45, -0.3);
        M.shut += k;
        M.hy -= k * 0.3;
        ears(-k * 0.35);
      },
      turn(u) {
        // listens to the pan, then one small tap with the spoon
        const k = env(u, 0, 0.12, 0.46, 0.6);
        arm(0, k, -1.0 - hump(u, 0.28, 0.46) * 0.4, 0.35, -0.4);
        M.hz += k * 0.24;
        M.bx += k * 0.1;
        M.ear0 -= k * 0.6;
        M.shut += k * 0.6;
      },
      tea(u) {
        // stirs three times one way, once the other, taps the spoon, sips
        const f = u % 7.6,
          st = env(f, 0.3, 0.6, 2.8, 3.1),
          up = env(f, 3.6, 4.2, 5.4, 6);
        cup(up);
        arm(0, st, -0.95 + sin(f * 6) * 0.06, -0.02 + cos(f * 6) * 0.07, -0.7);
        M.hx += st * 0.16;
        M.shut += up + env(f, 6, 6.2, 7.2, 7.5);
        M.smile += 0.35;
        ears(0.2 + up * 0.15);
        return up;
      },
      idle: [
        [5, (u) => {
          // lifts a lid that is not there, fans the smell closer, nods: another minute
          const l = env(u, 0.2, 0.6, 3.2, 3.6),
            w = env(u, 0.7, 1, 2.6, 2.9);
          arm(1, l, -1.15, 0.7, -0.4);
          arm(0, w, -1.1, 0.25 + sin(u * 7) * 0.2, -1.0);
          M.bx += l * 0.12;
          M.shut += w;
          M.hx += (hump(u, 3.2, 3.6) + hump(u, 3.7, 4.1)) * 0.16;
          ears(0.15 - w * 0.4);
          M.smile += env(u, 3.2, 3.4, 4.6, 4.9);
        }],
        [4.6, (u) => {
          // straightens the hat, then folds the paws again and waits, as she has always done
          const k = env(u, 0.2, 0.7, 1.7, 2.2),
            r = env(u, 2.2, 2.7, 4, 4.5);
          both(k, -2.3, 0.35, -0.9);
          M.sq += k * 0.03;
          both(r, -0.62, -0.02, -1.0);
          M.bx -= r * 0.03;
          M.hz += sin(u * 1.4) * 0.08 * r;
          M.shut += env(u, 2.9, 3.1, 4, 4.3);
          ears(0.25);
        }],
      ],
    },
  };
  const name = {}; // made once, so that nothing is put together while playing
  for (const w in WAYS) {
    const W = WAYS[w];
    name[w] = {};
    for (const k of ['carry', 'done', 'start', 'turn', 'clean', 'bag', 'tea'])
      if (W[k]) ACTS[(name[w][k] = 'crew-' + k + '-' + w)] = k === 'tea' ? (u, R) => void (R.sip = W.tea(u) || 0) : W[k];
    [HABITS[w], MORE[w]] = W.idle;
  }

  const O = { act: null, actT: 0, load: 0 };
  // What somebody is doing right now, for Town.pose. bag: they have the rubbish bag; low: what they wipe is on the floor.
  function look(b, dt, bag, low) {
    const R = b.R,
      N = name[R.walk],
      n = b.trays?.length || 0;
    O.act = b.act;
    O.actT = b.actT;
    O.load = R.load = n;
    R.low = low;
    if (!N) return O;
    const was = b.doing;
    let k = n ? (b.off ? 'tea' : 'carry') : bag || b.tug ? 'bag' : b.act === 'scrub' ? 'clean' : b.act === 'pick' ? 'start' : b.act === 'shake' ? 'turn' : null;
    if (!N[k]) k = null;
    if (!k && !b.act) {
      // the end of a gesture is played out, and something put down or wiped clean gets its little bow
      if (LEN[was] && b.did < LEN[was] && (was === 'done' || !b.mv)) k = was;
      else if (live && (was === 'carry' || was === 'clean') && N.done && b.did > 0.3) k = 'done';
    }
    b.did = k === was ? (b.did || 0) + dt : 0;
    b.doing = k;
    if (k) (O.act = N[k]), (O.actT = b.did);
    return O;
  }

  // Plates and cups lie in the hands, wherever these are now.
  const P = [new THREE.Vector3(), new THREE.Vector3()],
    HAND = 0.19; // from the elbow to the palm
  function hold(b) {
    const R = b.R,
      L = b.trays,
      n = L?.length;
    if (!n || !WAYS[R.walk]) return;
    const { body, head } = R.b,
      grip = WAYS[R.walk].grip,
      tea = b.doing === 'tea',
      z = tea ? 0.72 : n > 1 ? 0.92 : 1.05;
    body.updateMatrix();
    for (let i = 0; i < 2; i++) {
      const a = R.b['arm' + i],
        e = R.b['el' + i];
      a.updateMatrix();
      e.updateMatrix();
      P[i].set(0, -HAND, 0).applyMatrix4(e.matrix).applyMatrix4(a.matrix).applyMatrix4(body.matrix);
    }
    for (let i = 0; i < n; i++) {
      const f = L[i],
        // two plates on two hands: one each
        g = tea ? 'two' : n > 1 && grip[0] === 'two' ? i : grip[i];
      f.scale.setScalar(z);
      f.rotation.set(0, 0, 0);
      if (g === 'head') {
        head.updateMatrix();
        f.position.set(0, 0.385, 0).applyMatrix4(head.matrix).applyMatrix4(body.matrix);
        f.rotation.set(body.rotation.x + head.rotation.x, 0, body.rotation.z + head.rotation.z);
      } else if (g === 'two') {
        f.position.addVectors(P[0], P[1]).multiplyScalar(0.5);
        f.position.y += 0.05;
        f.position.z += tea ? 0.25 : 0.35;
        if (tea) f.rotation.x = -0.5 * (R.sip || 0);
        else f.rotation.z = R.tiltZ || 0;
      } else {
        const s = g ? 1 : -1;
        f.position.copy(P[g]);
        f.position.x += s * 0.21;
        f.position.y += 0.07;
        f.position.z += 0.1;
      }
    }
  }
  return { WAYS, look, hold };
})();
