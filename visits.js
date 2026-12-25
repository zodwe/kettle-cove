/* A visit to the cafe, from the doorstep to the way home: everybody comes in, sits down, peeps at the kitchen, says thank you
   and walks off in a way of their own, and so does every kind of visitor (their name here is their habit, models.js).
     door  on the doorstep, looking in          sit   just landed on the chair       wait  nothing on the table yet (the friends have their habits for that)
     peek  over the shoulder: is that mine?     bye   up again, next to the chair    go    already walking: this comes on top of the walk (gaits.js)
   Each is f(u, R), u the seconds since it began, over LEN[which] seconds. animate() eases into it and out of it again.
   At the table hands stay above the table top and the body in its chair. */
const Visits = (() => {
  const { ACTS, NOW: M, arm, env, hump } = Moves,
    { sin, cos, abs, max } = Math,
    LEN = { door: 0.95, sit: 1.35, wait: 2.6, peek: 2, bye: 1, go: 1.7 },
    calm = matchMedia('(prefers-reduced-motion:reduce)').matches,
    both = (k, x, z, e) => (arm(0, k, x, z, e), arm(1, k, x, z, e)),
    wide = (k) => (M.big = max(M.big, k)),
    ears = (v) => ((M.ear0 += v), (M.ear1 += v)),
    // up between a and b, and a soft landing
    jump = (u, a, b, h) => {
      M.y += hump(u, a, b) * h;
      M.sq += hump(u, a, b) * 0.05 - hump(u, b - 0.04, b + 0.2) * 0.09;
    },
    spin = (u, a, b, n = 1) => (M.ry += smooth(a, b, u) * TAU * n),
    nod = (u, a, b, d = 0.2) => (M.hx += hump(u, a, b) * d),
    // bottom left, bottom right: making oneself comfortable
    shuffle = (u, a, b, f = 16, w = 0.09) => {
      const k = env(u, a, a + 0.1, b - 0.1, b);
      M.rz += sin(u * f) * w * k;
      M.y += abs(sin(u * f)) * 0.03 * k;
      M.hz -= sin(u * f) * w * k;
    },
    // paws on the table
    table = (k = 1) => both(k, -0.95, 0.06, -0.66),
    // over the shoulder towards the kitchen, which is behind most chairs; Service says on which side
    back = (R, k, head = 1, body = 0.42) => {
      const s = R.peek || 1;
      M.still = 1;
      M.by += s * body * k;
      M.hy += s * head * k;
      return s;
    };

  const WAY = {
    /* ---------- the kinds of visitors ---------- */
    // the cat: has decided to come in, and lets everybody see it
    groom: {
      door(u) {
        const k = env(u, 0, 0.2, 0.75, 0.95);
        M.tail += k * 0.7;
        M.tailx += sin(u * 12) * 0.5 * k;
        M.bz += k * 0.12;
        M.hx -= k * 0.16;
        M.hy += sin(u * 6.6) * 0.5 * k;
        arm(0, k, 0.3, 0.75, -1.2);
        M.shut += u > 0.6 ? 1 : 0;
      },
      sit(u) {
        // kneads the table top like a cushion
        const k = env(u, 0.15, 0.35, 1.1, 1.35),
          s = sin(u * 15);
        arm(0, k, -1.02 - max(0, s) * 0.24, 0.04, -0.6);
        arm(1, k, -1.02 - max(0, -s) * 0.24, 0.04, -0.6);
        M.rz += s * 0.04 * k;
        M.shut += k;
        M.smile += k * 0.4;
        M.tailx += s * 0.2;
      },
      wait(u) {
        // one paw pushes something invisible, slowly, to the edge of the table; it falls; who, me?
        const p = smooth(0.2, 1.4, u);
        arm(1, env(u, 0, 0.25, 1.6, 1.9), -1.02, 0.04 + p * 0.5, -0.45);
        M.hy -= env(u, 0.2, 0.7, 1.5, 1.7) * 0.4;
        M.hx += env(u, 0.2, 0.7, 1.9, 2.1) * 0.2;
        M.hx -= env(u, 1.95, 2.1, 2.5, 2.6) * 0.16;
        M.shut += u > 1.95 ? 1 : 0;
      },
      peek(u, R) {
        // only the eyes and one ear admit it
        const k = env(u, 0.1, 0.6, 1.5, 1.9),
          s = back(R, k, 0.95, 0.25);
        M.e0 -= k * 0.4;
        M.e1 -= k * 0.4;
        M[s > 0 ? 'ear1' : 'ear0'] += hump(u, 0.7, 0.95) * 0.5 + hump(u, 1.1, 1.35) * 0.5;
        M.tailx += sin(u * 5) * 0.5 * k;
      },
      bye(u) {
        // a slow blink: the nicest thing a cat can say
        const k = env(u, 0.05, 0.25, 0.8, 1);
        arm(0, k, -0.9, -0.2, -1.3);
        M.hz += k * 0.2;
        M.bx += k * 0.12;
        M.shut += env(u, 0.2, 0.3, 0.75, 0.85);
        M.tail += k * 0.6;
      },
      go(u) {
        // licks the last of it off one paw
        const k = env(u, 0.1, 0.3, 1.2, 1.5);
        arm(1, k, -1.95 + sin(u * 14) * 0.12, 0, -1.4);
        M.hx += k * (0.1 + sin(u * 14) * 0.06);
        M.shut += k;
        M.tail += k * 0.5;
      },
    },
    // the rabbit: every feeling goes through the feet first
    twitch: {
      door(u) {
        jump(u, 0.05, 0.38, 0.16);
        jump(u, 0.46, 0.84, 0.26);
        ears(-hump(u, 0.05, 0.4) * 0.5 - hump(u, 0.46, 0.84) * 0.8);
        both(env(u, 0.4, 0.55, 0.8, 0.95), -1.6, 0.3, -1);
        M.joy += u > 0.4 ? 1 : 0;
      },
      sit(u) {
        // bounces twice to try the seat, and the ears need longer to sit down
        jump(u, 0, 0.35, 0.22);
        jump(u, 0.36, 0.6, 0.1);
        table(env(u, 0.4, 0.55, 1.2, 1.35));
        ears(hump(u, 0.25, 0.6) * 0.7 - hump(u, 0.6, 0.95) * 0.35 + hump(u, 0.95, 1.25) * 0.15);
        M.joy += u > 0.55 ? 1 : 0;
      },
      wait(u) {
        // thump thump goes the foot under the table, and the whole rabbit with it
        const f = abs(sin(u * 13)),
          k = env(u, 0, 0.2, 2.2, 2.5);
        table(k);
        M.y += f * 0.022 * k;
        M.k0 += f * 0.5 * k;
        M.ear0 += f * 0.16 * k;
        M.ear1 += abs(sin(u * 13 - 0.5)) * 0.16 * k;
        M.hy += sin(u * 2.4) * 0.35 * k;
        M.wide += sin(u * 26) * 0.15 * k;
      },
      peek(u, R) {
        // first one ear turns round, then the other, then the rest of the rabbit
        const k = env(u, 0.6, 0.8, 1.6, 1.85),
          s = back(R, k, 1.05, 0.5);
        M[s > 0 ? 'ear1' : 'ear0'] += env(u, 0.05, 0.2, 1.6, 1.9) * 0.55;
        M[s > 0 ? 'ear0' : 'ear1'] -= env(u, 0.35, 0.5, 1.6, 1.9) * 0.4;
        M.sq += k * 0.04;
        M.wide += sin(u * 28) * 0.2 * k;
        wide(k);
      },
      bye(u) {
        // bows so fast that the ears arrive late
        const k = env(u, 0, 0.18, 0.4, 0.55),
          e = env(u, 0.15, 0.32, 0.6, 0.85);
        M.bx += k * 0.6;
        M.hx += k * 0.2;
        both(k, -0.4, 0.15, -0.6);
        M.ear0 -= e * 0.8;
        M.ear1 -= e * 0.8;
        jump(u, 0.6, 0.95, 0.12);
        M.joy += u > 0.5 ? 1 : 0;
      },
      go(u) {
        // heels together in the air
        jump(u, 0.3, 0.85, 0.34);
        const k = env(u, 0.35, 0.5, 0.7, 0.85);
        M.rz += k * 0.24;
        M.g0 -= k * 0.3;
        M.g1 -= k * 0.5;
        M.a0z += k * 1.3;
        M.a1z += k * 1.3;
        ears(-k * 0.6);
        M.joy += env(u, 0.3, 0.4, 1.3, 1.5);
      },
    },
    // the otter: comes in as if out of the water
    rub: {
      door(u) {
        // shakes the wet out, from the nose to the tail
        const h = env(u, 0.05, 0.15, 0.4, 0.55),
          b = env(u, 0.2, 0.3, 0.55, 0.7),
          t = env(u, 0.4, 0.5, 0.75, 0.9);
        M.hz += sin(u * 40) * 0.24 * h;
        M.rz += sin(u * 40 - 1) * 0.1 * b;
        M.by += sin(u * 40 - 1) * 0.14 * b;
        M.a0z += b * 0.6;
        M.a1z += b * 0.6;
        M.tailx += sin(u * 40 - 2) * 0.6 * t;
        M.shut += h;
        M.joy += u > 0.7 ? 1 : 0;
      },
      sit(u) {
        // slides onto the chair from the side, and pats the table: mine
        const s = 1 - smooth(0, 0.45, u);
        M.x += s * 0.22;
        M.rz -= s * 0.24;
        const p = env(u, 0.45, 0.6, 1.1, 1.3),
          f = abs(sin(u * 14));
        both(p, -0.98 - f * 0.22, 0.14, -0.5);
        M.joy += u > 0.45 ? 1 : 0;
      },
      wait(u) {
        // juggles a pebble that is not there
        const k = env(u, 0, 0.2, 2.2, 2.5),
          s = sin(u * 9);
        arm(0, k, -1.25 - max(0, s) * 0.45, 0.14, -0.7);
        arm(1, k, -1.25 - max(0, -s) * 0.45, 0.14, -0.7);
        M.hx -= k * 0.16;
        M.hy += cos(u * 9) * 0.18 * k;
        M.hz += cos(u * 9) * 0.05 * k;
        M.open += k * 0.25;
      },
      peek(u, R) {
        // leans out sideways, further, a bit too far; whoops
        const k = env(u, 0.1, 1.05, 1.3, 1.45),
          s = back(R, k, 0.95, 0.4),
          w = env(u, 1.2, 1.3, 1.55, 1.7);
        M.rz -= s * k * 0.16;
        M.a0z += w * (0.9 + sin(u * 30) * 0.3);
        M.a1z += w * (0.9 - sin(u * 30) * 0.3);
        wide(w);
        M.joy += u > 1.65 ? 1 : 0;
        M.tailx -= s * k * 0.5;
      },
      bye(u) {
        // both paws on the heart, then thrown wide
        const h = env(u, 0, 0.15, 0.42, 0.55),
          o = env(u, 0.45, 0.62, 0.9, 1);
        both(h, -1.05, -0.28, -1.25);
        both(o, -0.7, 1.45, -0.1);
        M.bx -= o * 0.08;
        M.hz += h * 0.15;
        M.joy += 1;
        M.open += o * 0.7;
        M.tailx += sin(u * 10) * 0.4;
      },
      go(u) {
        // backstroke through the air
        const k = env(u, 0.1, 0.35, 1.3, 1.6),
          a = u * 8;
        arm(0, k, -1.6 + cos(a) * 1.1, 0.5 + max(0, sin(a)) * 0.5, -0.2);
        arm(1, k, -1.6 - cos(a) * 1.1, 0.5 + max(0, -sin(a)) * 0.5, -0.2);
        M.rx -= k * 0.1;
        M.by += sin(a) * 0.14 * k;
        M.shut += k;
        M.smile += k * 0.4;
      },
    },
    // the bear: careful, because things break
    belly: {
      door(u) {
        // wipes his feet, very thoroughly
        const s = sin(u * 20),
          k = env(u, 0, 0.1, 0.75, 0.9);
        M.g0 += s * 0.42 * k;
        M.g1 -= s * 0.42 * k;
        M.hx += k * 0.34;
        M.a0z += k * 0.35;
        M.a1z += k * 0.35;
        M.rz += s * 0.03 * k;
      },
      sit(u) {
        // lets himself down slowly, holds his breath: the chair holds. Phew
        const d = 1 - smooth(0, 0.6, u),
          h = env(u, 0.05, 0.2, 0.7, 0.8),
          f = env(u, 0.8, 0.95, 1.2, 1.35);
        M.y += d * 0.14;
        both(h, -0.85, 0.75, -0.2);
        M.puff += h;
        wide(h * 0.6);
        both(f, -0.98, 0.1, -0.55);
        M.sq -= f * 0.05;
        M.open += f * 0.4;
        M.shut += f;
      },
      wait(u) {
        // the tummy rumbles. Everybody heard that
        const r = env(u, 0.15, 0.25, 0.9, 1.05);
        M.sq += sin(u * 38) * 0.014 * r;
        M.rz += sin(u * 38) * 0.012 * r;
        wide(env(u, 0.3, 0.4, 1.3, 1.45));
        const k = env(u, 1, 1.25, 2.2, 2.5);
        both(k, -0.92, -0.18, -1.05);
        M.hx += k * 0.2;
        M.hy += k * sin(u * 5) * 0.35;
        M.smile += k * 0.5;
        M.brow += k * 0.6;
      },
      peek(u, R) {
        // the nose finds out more than the eyes
        const k = env(u, 0.1, 0.5, 1.5, 1.85),
          f = hump(u, 0.55, 0.8) + hump(u, 0.9, 1.1) + hump(u, 1.18, 1.36);
        back(R, k, 0.85, 0.35);
        M.hx -= k * 0.18 + f * 0.1;
        M.sq += f * 0.025;
        M.shut += k > 0.6 ? 1 : 0;
        M.smile += k * 0.4;
      },
      bye(u) {
        // a hug for whoever wants it; if nobody does, one for himself
        const o = env(u, 0, 0.2, 0.42, 0.6),
          h = env(u, 0.5, 0.68, 0.92, 1);
        both(o, -1.1, 0.95, -0.1);
        both(h, -1.15, -0.32, -1.2);
        M.rz += h * sin(u * 14) * 0.06;
        M.joy += 1;
        M.hz += h * 0.16;
      },
      go(u) {
        // a paw on the full tummy, and a sigh for every other step
        const k = env(u, 0.1, 0.35, 1.3, 1.6);
        arm(0, k, -0.82, -0.2 + sin(u * 9) * 0.14, -1.05);
        M.bx -= k * 0.13;
        M.hx -= k * 0.1;
        M.shut += k;
        M.open += hump(u, 0.5, 1.2) * 0.6;
      },
    },
    // the fox: has seen everything before you have seen the fox
    swish: {
      door(u) {
        // a look to the left, a look to the right, and a bow with the tail
        M.still = 1;
        M.hy += (hump(u, 0, 0.36) - hump(u, 0.3, 0.66)) * 1.1;
        const k = env(u, 0.55, 0.7, 0.85, 0.95);
        arm(1, k, -0.6, -0.3, -1.2);
        M.bx += k * 0.4;
        M.g0 -= k * 0.4;
        M.tail += k * 0.6;
        M.tailx += sin(u * 9) * 0.6;
      },
      sit(u) {
        // brings the tail round to one side, crosses the arms on the table, chin up
        M.tailx += env(u, 0, 0.3, 1.2, 1.35) * 0.9;
        const k = env(u, 0.3, 0.55, 1.15, 1.35);
        both(k, -1.05, -0.2, -1);
        M.hx -= k * 0.12;
        M.hz += k * 0.12;
        M.e0 -= k * 0.35;
        M.e1 -= k * 0.35;
        M.smile += k * 0.5;
        M.browz -= k * 0.15;
      },
      wait(u) {
        // one finger along the table edge, one eyebrow at the clock
        const k = env(u, 0, 0.3, 2.1, 2.5);
        arm(0, k, -0.98, 0.05 + sin(u * 3.2) * 0.32, -0.45);
        arm(1, k, -1.72, 0.18, -1.45); // chin in the other paw
        M.hz += k * 0.2;
        M.hx += k * 0.08;
        M.e0 -= k * 0.3;
        M.e1 -= k * 0.3;
        M.brow += hump(u, 1.1, 1.9);
        M.tailx += sin(u * 4) * 0.7 * k;
      },
      peek(u, R) {
        // out of the corner of the eye; away; and once more, quicker
        const k = env(u, 0.1, 0.35, 0.7, 0.85) + env(u, 1.15, 1.25, 1.5, 1.65);
        const s = back(R, k, 0.9, 0.15);
        M.hy -= s * env(u, 0.85, 0.95, 1.05, 1.15) * 0.4;
        M.hx -= env(u, 0.85, 0.95, 1.05, 1.15) * 0.2; // only admiring the ceiling
        M.e0 -= k * 0.45;
        M.e1 -= k * 0.45;
        M.tailx += s * sin(u * 8) * 0.5;
      },
      bye(u) {
        // a kiss off the fingertips
        const a = env(u, 0, 0.18, 0.36, 0.48),
          b = env(u, 0.4, 0.55, 0.85, 1);
        arm(1, a, -1.75, -0.05, -1.45);
        arm(1, b, -1.6, 0.85, -0.1);
        M.shut += a > 0.5 ? 1 : 0;
        M.bz -= b * 0.1;
        M.hz += b * 0.14;
        M.joy += b > 0.4 ? 1 : 0;
        M.tailx += sin(u * 8) * 0.6;
      },
      go(u) {
        // once round on the heel, tail last
        spin(u, 0.25, 0.9);
        const k = env(u, 0.2, 0.4, 0.8, 1);
        M.a0z += k * 0.8;
        M.a1z += k * 0.8;
        M.tail += k * 0.5;
        M.tailx -= k * 0.8;
        M.smile += 0.4;
      },
    },
    // the frog: long nothing, then suddenly something
    croak: {
      door(u) {
        // stares; and then one enormous jump
        wide(env(u, 0, 0.05, 0.4, 0.5));
        M.sq -= env(u, 0.1, 0.4, 0.42, 0.5) * 0.17;
        jump(u, 0.45, 0.88, 0.42);
        const k = env(u, 0.45, 0.55, 0.75, 0.9);
        both(k, -1.2, 1, -0.1);
        M.g0 += k * 0.35;
        M.g1 += k * 0.35;
        M.open += k * 0.7;
      },
      sit(u) {
        // plop. Flat as a puddle, and back in shape
        jump(u, 0, 0.36, 0.3);
        M.sq -= hump(u, 0.34, 0.62) * 0.17 - hump(u, 0.6, 0.85) * 0.09 + hump(u, 0.83, 1.05) * 0.04;
        both(env(u, 0.3, 0.42, 1.1, 1.35), -1, 0.4, -0.35);
        M.shut += env(u, 0.36, 0.42, 0.62, 0.7);
        M.wide += hump(u, 0.34, 0.7) * 0.4;
      },
      wait(u) {
        // follows a fly with the eyes. Snap. Mm
        const k = env(u, 0.05, 0.2, 1.3, 1.4);
        M.still = 1;
        M.hy += sin(u * 5) * 0.55 * k;
        M.hx -= k * (0.14 + sin(u * 7) * 0.12);
        wide(k);
        const s = hump(u, 1.38, 1.62);
        M.open += s * 1.2;
        M.hf += s * 0.08;
        M.puff += env(u, 1.65, 1.75, 2.1, 2.3);
        M.joy += u > 1.75 ? 1 : 0;
        table(env(u, 0, 0.2, 2.3, 2.6));
      },
      peek(u, R) {
        // sinks low, and only the eyes come round
        const k = env(u, 0.1, 0.45, 1.5, 1.8);
        back(R, k, 0.95, 0.5);
        M.sq -= k * 0.1;
        M.hx += k * 0.08;
        both(k, -1, 0.25, -0.5);
        wide(k * 0.8);
        M.puff += hump(u, 0.7, 1) + hump(u, 1.15, 1.45);
      },
      bye(u) {
        // one deep croak, from the heart
        const p = env(u, 0, 0.25, 0.35, 0.45),
          c = env(u, 0.38, 0.48, 0.8, 0.95);
        M.puff += p;
        M.sq -= p * 0.08;
        M.sq += c * 0.07;
        M.open += c * 1.2;
        M.wide += c * 0.3;
        both(c, -0.5, 1.1, -0.2);
        M.hx -= c * 0.2;
        M.shut += c;
      },
      go(u) {
        // leapfrog over nobody
        jump(u, 0.3, 0.8, 0.4);
        const k = env(u, 0.32, 0.45, 0.65, 0.8);
        both(k, -0.9, 0.3, -0.1);
        M.a0z += k * 0.2;
        M.g0 -= k * 1;
        M.g1 -= k * 1;
        M.k0 += k * 0.4;
        M.k1 += k * 0.4;
        M.joy += env(u, 0.7, 0.8, 1.4, 1.6);
      },
    },
    // the mouse: hopes that nobody minds
    sniff: {
      door(u) {
        // one step back, one step forward; is it really open?
        M.z += (hump(u, 0, 0.4) * -0.12 + env(u, 0.45, 0.6, 0.85, 0.95) * 0.1);
        both(1, -1, 0, -1.3);
        M.hy += sin(u * 13) * 0.35;
        M.hx -= env(u, 0.45, 0.6, 0.8, 0.95) * 0.22;
        M.sq += env(u, 0.45, 0.6, 0.8, 0.95) * 0.05;
        wide(1 - smooth(0.6, 0.7, u));
        M.joy += u > 0.72 ? 1 : 0;
      },
      sit(u) {
        // climbs up in little pulls, and can only just see over the table
        const n = smooth(0, 0.15, u) + smooth(0.25, 0.4, u) + smooth(0.5, 0.65, u);
        M.y -= (3 - n) * 0.07;
        both(env(u, 0, 0.1, 1.1, 1.3), -1.25, 0.1, -0.5);
        M.rz += (hump(u, 0, 0.25) - hump(u, 0.25, 0.5) + hump(u, 0.5, 0.75)) * 0.1;
        M.hx -= env(u, 0.6, 0.75, 1.1, 1.3) * 0.12;
        M.joy += u > 0.75 ? 1 : 0;
      },
      wait(u) {
        // folds a napkin smaller, and smaller, and smaller
        const n = Math.min(3, Math.floor(u / 0.6)),
          f = (u / 0.6) % 1,
          w = 0.34 - n * 0.09,
          k = env(u, 0, 0.15, 2.3, 2.55);
        arm(0, k, -1.02 - hump(f, 0, 0.6) * 0.2, lerp(w, w - 0.2, hump(f, 0.1, 0.9)), -0.62);
        arm(1, k, -1.02, 0.02, -0.75);
        M.hx += k * 0.24;
        M.hz += (n % 2 ? 1 : -1) * 0.07 * k;
        M.wide += sin(u * 24) * 0.1;
      },
      peek(u, R) {
        // whiskers first, and hides behind her paws when somebody looks back
        const k = env(u, 0.1, 0.35, 1.05, 1.15),
          h = env(u, 1.1, 1.22, 1.7, 1.9);
        back(R, k, 1, 0.45);
        M.wide += sin(u * 26) * 0.2 * k;
        M.sq += k * 0.05;
        both(k, -1, 0.02, -1);
        both(h, -1.75, 0.02, -1.4);
        M.shut += h > 0.5 ? 1 : 0;
        M.sq -= h * 0.06;
        M.hx += h * 0.12;
      },
      bye(u) {
        // three tiny bows
        both(1, -0.95, -0.2, -1.2);
        const n = hump(u, 0.02, 0.32) + hump(u, 0.34, 0.62) + hump(u, 0.64, 0.95);
        M.bx += n * 0.32;
        M.hx += n * 0.2;
        M.joy += 1;
        M.tailx += sin(u * 14) * 0.4;
      },
      go(u) {
        // a paw to the mouth: it was so good, she giggles
        const k = env(u, 0.1, 0.25, 1.2, 1.5);
        both(k, -1.6, 0, -1.35);
        M.sq += sin(u * 26) * 0.025 * k;
        M.hz += sin(u * 6) * 0.14 * k;
        M.joy += k;
        M.tailx += sin(u * 11) * 0.5 * k;
      },
    },
    // the hedgehog: needs a moment, always
    sneeze: {
      door(u) {
        // the prickles go flat: it is warm in here
        const k = env(u, 0.1, 0.3, 0.8, 0.95);
        M.sq += hump(u, 0, 0.3) * 0.06 - k * 0.05;
        M.hx -= hump(u, 0.05, 0.5) * 0.24;
        M.rz += sin(u * 18) * 0.05 * k;
        both(k, -0.95, -0.1 + sin(u * 18) * 0.08, -1.15); // rubs the cold out of his paws
        M.shut += u > 0.35 ? 1 : 0;
        M.smile += k * 0.4;
      },
      sit(u) {
        // turns the prickles away from the chair, this way, that way; good
        const k = env(u, 0.05, 0.2, 0.9, 1.05);
        M.by += sin(u * 9) * 0.26 * k;
        M.hy -= sin(u * 9) * 0.2 * k;
        M.z += k * 0.05;
        shuffle(u, 0.1, 1, 9, 0.05);
        table(env(u, 0.3, 0.5, 1.2, 1.35));
        const n = env(u, 1, 1.08, 1.25, 1.35);
        M.hx += n * 0.12;
        M.joy += n;
      },
      wait(u) {
        // nods off, chin on the table edge, and is wide awake at once
        const k = smooth(0.1, 1.5, u) * (1 - smooth(1.6, 1.68, u)),
          w = env(u, 1.62, 1.7, 2.2, 2.4);
        M.hx += k * 0.34;
        M.hz += k * 0.14;
        M.e0 -= k * 0.6;
        M.e1 -= k * 0.6;
        M.shut += k > 0.7 ? 1 : 0;
        table(1);
        wide(w);
        M.y += hump(u, 1.62, 1.9) * 0.07;
        M.hy += w * sin(u * 11) * 0.35;
      },
      peek(u, R) {
        // rolls round on the seat rather than turn the neck there is not
        const k = env(u, 0.1, 0.6, 1.4, 1.8),
          s = back(R, k, 0.55, 0.8);
        M.rz -= s * k * 0.05;
        M.hx -= k * 0.14 + hump(u, 0.7, 0.9) * 0.08 + hump(u, 1, 1.2) * 0.08;
        M.open += hump(u, 0.9, 1.5) * 0.35;
      },
      bye(u) {
        // starts to bow, meets his own tummy, waves instead
        const b = env(u, 0, 0.18, 0.26, 0.4),
          w = env(u, 0.42, 0.56, 0.9, 1);
        M.bx += b * 0.26;
        M.hx += b * 0.2;
        wide(b);
        arm(0, w, -0.7, 1.5 + sin(u * 22) * 0.2, -0.7);
        M.rz += w * 0.06;
        M.joy += w > 0.3 ? 1 : 0;
      },
      go(u) {
        // atchoo, and the walk skips a beat
        const a = env(u, 0.1, 0.5, 0.58, 0.64),
          b = hump(u, 0.6, 1.05);
        M.hx += b * 0.4 - a * 0.32;
        M.open += a * 0.7;
        M.shut += u > 0.3 && u < 1 ? 1 : 0;
        M.y += hump(u, 0.6, 0.85) * 0.12;
        M.sq -= b * 0.1;
        both(b, -0.6, 0.6, -0.6);
        M.joy += u > 1.05 ? 1 : 0;
      },
    },

    /* ---------- friends ---------- */
    pell: {
      door(u) {
        // post! A wing goes up, the bag swings on without her
        const k = env(u, 0, 0.12, 0.75, 0.9);
        arm(0, k, -0.2, 2.2, 0);
        M.p1 += hump(u, 0.05, 0.5) * 0.5 - hump(u, 0.45, 0.85) * 0.25;
        M.sq += k * 0.05;
        M.open += k * 0.8;
        M.u1 += hump(u, 0.1, 0.4) * 0.07;
      },
      sit(u) {
        // the bag has to sit down as well
        jump(u, 0, 0.35, 0.16);
        M.a0z += env(u, 0, 0.1, 0.4, 0.55) * 1.1;
        M.a1z += env(u, 0, 0.1, 0.4, 0.55) * 1.1;
        M.p1 += hump(u, 0.3, 0.7) * 0.4;
        M.hy -= env(u, 0.45, 0.6, 1, 1.2) * 0.6;
        M.hx += env(u, 0.45, 0.6, 1, 1.2) * 0.2 + hump(u, 0.7, 1) * 0.12;
        M.joy += u > 1 ? 1 : 0;
      },
      peek(u, R) {
        // up on the seat, looking for the right address
        const k = env(u, 0.1, 0.3, 1.5, 1.8),
          s = back(R, k, 0.9, 0.45);
        M.y += k * 0.07;
        arm(s > 0 ? 1 : 0, k, -1.7, 0.7, -0.9);
        M.hy += s * sin(u * 7) * 0.16 * k;
      },
      bye(u) {
        // stamps an invisible card: delicious. Delivered
        arm(0, env(u, 0, 0.1, 0.7, 0.85), -1.5 + hump(u, 0.15, 0.42) * 0.8 + hump(u, 0.42, 0.7) * 0.8, 0.05, -0.3);
        M.sq -= (hump(u, 0.25, 0.42) + hump(u, 0.52, 0.7)) * 0.07;
        M.hx += env(u, 0.05, 0.15, 0.6, 0.75) * 0.2;
        M.joy += u > 0.65 ? 1 : 0;
      },
      go(u) {
        // late, late: wings back, belly first
        const k = env(u, 0.1, 0.25, 1.3, 1.6);
        both(k, 0.9, 0.7, 0);
        M.rx += k * 0.16;
        M.hx -= k * 0.14;
        M.p1 += sin(u * 13) * 0.3 * k;
        wide(env(u, 0.05, 0.12, 0.5, 0.7));
      },
    },
    bram: {
      door(u) {
        // permission to come aboard?
        const k = env(u, 0.05, 0.25, 0.7, 0.95);
        arm(1, k, -2.1, 0.6, -1.3);
        arm(0, k, 0.2, 0.2, -0.1);
        M.bx -= k * 0.08;
        M.g0 += k * 0.1;
        M.g1 -= k * 0.1;
        M.p1 += hump(u, 0.45, 0.85);
      },
      sit(u) {
        // lands heavily, blows the voyage out through the moustache
        M.y += (1 - smooth(0, 0.25, u)) * 0.12;
        M.sq -= hump(u, 0.22, 0.5) * 0.1;
        both(env(u, 0.2, 0.35, 1.1, 1.35), -0.98, 0.3, -0.35);
        M.p1 += hump(u, 0.5, 0.75) + hump(u, 0.75, 1.1) * 1.4;
        M.shut += env(u, 0.45, 0.5, 1.1, 1.2);
        M.puff += env(u, 0.4, 0.5, 0.75, 0.9);
      },
      peek(u, R) {
        // a spyglass made of two paws
        const k = env(u, 0.1, 0.4, 1.5, 1.8),
          s = back(R, k, 0.8, 0.55);
        arm(0, k, -1.6, 0.02, -0.75);
        arm(1, k, -1.6, 0.02, -0.75);
        M[s > 0 ? 'e1' : 'e0'] -= k * 0.9;
        M.hx -= k * 0.05;
        M.p1 += hump(u, 1.1, 1.5) * 0.7;
      },
      bye(u) {
        // slaps his belly twice: a full hold
        const f = abs(sin(u * 9));
        both(env(u, 0, 0.15, 0.7, 0.85), -0.7, 0.1 + f * 0.35, -1);
        M.sq += sin(u * 18) * 0.03 * env(u, 0.1, 0.2, 0.7, 0.8);
        M.bx -= 0.1;
        M.p1 += hump(u, 0.55, 0.95);
        M.joy += 1;
      },
      go(u) {
        // hauls in the anchor, one arm after the other
        const k = env(u, 0.1, 0.25, 1.3, 1.55),
          s = sin(u * 8);
        arm(0, k, -1.2 + s * 0.45, 0.1, -0.7 - s * 0.35);
        arm(1, k, -1.2 - s * 0.45, 0.1, -0.7 + s * 0.35);
        M.rx -= k * 0.06;
        M.p1 += max(0, s) * 0.5 * k;
        M.shut += k;
      },
    },
    thimble: {
      door(u) {
        // knocks on her own shell before she comes in, and lifts the lid
        const k = hump(u, 0.05, 0.22) + hump(u, 0.26, 0.43);
        M.a0z += k * 0.5;
        M.p2 += k * 0.05;
        M.p1 += k * 0.1 + env(u, 0.5, 0.62, 0.8, 0.95) * 0.7;
        M.hx += env(u, 0.5, 0.62, 0.8, 0.95) * 0.14;
        M.joy += u > 0.5 ? 1 : 0;
      },
      sit(u) {
        // the pot rocks until it stands
        const k = 1 - smooth(0.2, 1.15, u);
        M.y += (1 - smooth(0, 0.2, u)) * 0.14;
        M.p2 += sin(u * 17) * 0.1 * k;
        M.rz += sin(u * 17 - 0.6) * 0.06 * k;
        M.p1 += abs(sin(u * 17)) * 0.1 * k;
        M.a0z += k * 0.5;
        M.a1z += k * 0.5;
        wide(k > 0.5 ? 1 : 0);
        M.joy += k < 0.12 ? 1 : 0;
      },
      peek(u, R) {
        // only the eyes, on tiptoe, from under the lid
        const k = env(u, 0.25, 0.5, 1.4, 1.7);
        M.p3 += env(u, 0.05, 0.2, 1.55, 1.8) * 0.75;
        M.p1 += k * 0.55;
        M.hu += k * 0.5;
        back(R, k, 1, 0);
        wide(k);
      },
      bye(u) {
        // clack clack clack with both claws over her head
        const c = abs(sin(u * 12));
        both(env(u, 0, 0.12, 0.85, 1), -0.5, 0.9 + c * 0.4, -0.5);
        M.p1 += c * 0.2;
        M.y += c * 0.04;
        M.joy += 1;
      },
      go(u) {
        // steam: she is warm to the lid
        const k = env(u, 0.1, 0.3, 1.3, 1.6);
        M.p1 += k * (0.2 + abs(sin(u * 16)) * 0.22);
        M.p2 += sin(u * 8) * 0.05 * k;
        M.shut += k;
        M.smile += k * 0.5;
      },
    },
    nim: {
      door(u) {
        // wrings himself out on the mat first
        const k = env(u, 0, 0.12, 0.6, 0.75);
        M.p2 += k;
        M.by += sin(u * 15) * 0.4 * k;
        M.sq += k * 0.09;
        M.shut += k;
        M.y += hump(u, 0.62, 0.95) * 0.16;
        M.joy += u > 0.7 ? 1 : 0;
      },
      sit(u) {
        // too light for a chair: sinks, bobs up, sinks
        M.y += 0.2 * Math.exp(-u * 2.6) * (0.6 + cos(u * 9) * 0.6);
        M.sq += cos(u * 9) * 0.05 * Math.exp(-u * 2);
        M.a0z += (1 - smooth(0.4, 1.2, u)) * 0.9;
        M.a1z += (1 - smooth(0.4, 1.2, u)) * 0.9;
        M.joy += u > 0.8 ? 1 : 0;
      },
      peek(u, R) {
        // rises to see better, and remembers his manners
        const k = env(u, 0.15, 0.8, 1.3, 1.8),
          s = back(R, k, 0.85, 0.5);
        M.y += k * 0.12;
        M.rz -= s * k * 0.05;
        wide(k * 0.8);
        M.p1 += k * 0.2;
      },
      bye(u) {
        // so happy that it comes out as a drop or two
        const k = env(u, 0.1, 0.25, 0.6, 0.75);
        M.p2 += k;
        M.joy += 1;
        M.puff += k * 0.8;
        M.sq -= hump(u, 0, 0.35) * 0.09 - hump(u, 0.35, 0.8) * 0.08;
        M.y += hump(u, 0.4, 0.95) * 0.18;
        M.a0z += hump(u, 0.35, 1) * 1.1;
        M.a1z += hump(u, 0.35, 1) * 1.1;
      },
      go(u) {
        // drifts off, turning like a leaf
        spin(u, 0.2, 1.5, -1);
        const k = env(u, 0.1, 0.4, 1.2, 1.6);
        M.y += k * 0.16;
        M.rz += sin(u * 5) * 0.08 * k;
        M.shut += k;
        M.smile += k * 0.6;
      },
    },
    juniper: {
      door(u) {
        // skids to a stop, arms going round
        const k = env(u, 0, 0.08, 0.35, 0.6);
        M.rx -= k * 0.2;
        M.a0z += k * (1.4 + sin(u * 26) * 0.4);
        M.a1z += k * (1.4 - sin(u * 26) * 0.4);
        M.g0 -= k * 0.4;
        ears(-k * 0.4);
        wide(k);
        const t = env(u, 0.55, 0.68, 0.9, 0.95);
        both(t, -0.2, 2, 0);
        M.y += hump(u, 0.55, 0.9) * 0.14;
        M.open += t;
        M.joy += t;
      },
      sit(u) {
        // onto the chair with both feet swinging
        jump(u, 0, 0.32, 0.26);
        const s = sin(u * 13) * env(u, 0.3, 0.4, 1.2, 1.35);
        M.k0 += s * 0.5;
        M.k1 -= s * 0.5;
        M.rz += s * 0.04;
        table(env(u, 0.35, 0.5, 1.2, 1.35));
        M.hz += s * 0.1;
        M.joy += 1;
        M.p1 += s * 0.1;
      },
      peek(u, R) {
        // are we there yet? Up, down, up
        const k = env(u, 0.05, 0.2, 1.6, 1.8);
        back(R, k, 0.95, 0.6);
        M.y += (hump(u, 0.2, 0.6) + hump(u, 0.7, 1.1) + hump(u, 1.2, 1.6)) * 0.12;
        ears(-(hump(u, 0.3, 0.7) + hump(u, 0.8, 1.2) + hump(u, 1.3, 1.7)) * 0.4);
        M.open += k * 0.6;
      },
      bye(u) {
        // an aeroplane says thank you
        const k = env(u, 0, 0.15, 0.85, 1);
        both(k, 0, 1.5, 0);
        M.rz += sin(u * 9) * 0.2 * k;
        M.hz -= sin(u * 9) * 0.1 * k;
        M.joy += 1;
        M.open += k * 0.8;
      },
      go(u) {
        // and takes off
        const k = env(u, 0, 0.15, 1.4, 1.65);
        both(k, 0.35, 1.45, 0);
        M.rx += k * 0.2;
        M.hx -= k * 0.2;
        M.rz += sin(u * 5) * 0.17 * k;
        jump(u, 0.7, 1.1, 0.2);
        ears(-k * 0.4);
        M.joy += k;
      },
    },
    marlo: {
      door(u) {
        // a chord, a pause for the applause
        M.p1 += hump(u, 0, 0.6) * 1.1;
        M.hx -= env(u, 0.1, 0.3, 0.8, 0.95) * 0.3;
        M.open += env(u, 0.1, 0.2, 0.55, 0.65);
        M.shut += u < 0.6 ? 1 : 0;
        M.tail += hump(u, 0.1, 0.7) * 0.5;
        M.brow += u > 0.6 ? 1 : 0;
      },
      sit(u) {
        // the concertina gets squeezed: a small sound, not on the programme
        M.y += (1 - smooth(0, 0.28, u)) * 0.13;
        M.p1 += env(u, 0, 0.12, 0.2, 0.45) * 0.9;
        M.sq -= hump(u, 0.25, 0.55) * 0.1;
        wide(env(u, 0.35, 0.42, 0.85, 0.95));
        M.hx += env(u, 0.45, 0.6, 0.85, 1) * 0.3; // down at it
        M.joy += u > 1 ? 1 : 0;
      },
      peek(u, R) {
        // conducts the cook with his nose
        const k = env(u, 0.1, 0.35, 1.6, 1.85);
        back(R, k, 0.9, 0.4);
        M.hx -= k * (0.12 + sin(u * 8) * 0.14);
        M.hz += sin(u * 4) * 0.12 * k;
        M.p1 += k * (0.2 + sin(u * 8) * 0.16);
        M.shut += k > 0.5 ? 1 : 0;
      },
      bye(u) {
        // the great bow, right down to the floor
        const k = env(u, 0.05, 0.35, 0.65, 0.95);
        M.rx += k * 0.16;
        M.bx += k * 0.2;
        M.hx += k * 0.1;
        M.p1 += k;
        M.tail += k * 0.6;
        M.shut += k > 0.4 ? 1 : 0;
      },
      go(u) {
        // the encore, over his shoulder
        const k = env(u, 0.1, 0.3, 1.3, 1.6);
        M.p1 += k * (0.45 + sin(u * 11) * 0.45);
        M.hx -= k * 0.25;
        M.hz += sin(u * 5.5) * 0.2 * k;
        M.open += k * (0.5 + sin(u * 11) * 0.3);
        M.joy += k;
      },
    },
    quill: {
      door(u) {
        // ducks under a door that is quite high enough
        const k = env(u, 0.05, 0.35, 0.65, 0.9);
        M.hu -= k * 0.45;
        M.hx += k * 0.2;
        M.bx += k * 0.2;
        M.p1 += sin(u * 9) * 0.3 * (1 - k * 0.5);
        wide(k * 0.5);
      },
      sit(u) {
        // folds up, one joint after another
        const k = 1 - smooth(0, 1.1, u);
        M.hu += k * 0.5;
        M.a0z += hump(u, 0.1, 0.8) * 0.7;
        M.a1z += hump(u, 0.25, 0.95) * 0.7;
        M.p1 += hump(u, 0.2, 0.8) * 0.25;
        M.hz += hump(u, 0.9, 1.3) * 0.14;
        M.shut += u > 0.95 ? 1 : 0;
      },
      peek(u, R) {
        // the neck goes up like a lighthouse, and the light comes round
        const k = env(u, 0.1, 0.65, 1.4, 1.85);
        M.hu += k * 0.55;
        back(R, env(u, 0.5, 0.95, 1.3, 1.65), 1.15, 0.1);
        M.p1 += sin(u * 5) * 0.12 * k;
        wide(k * 0.6);
      },
      bye(u) {
        // raises the lantern, just a little, and looks at his feet
        const k = env(u, 0.05, 0.35, 0.75, 1);
        arm(1, k, -0.7, 0.35, -0.5);
        arm(0, k, -0.35, -0.05, -0.5);
        M.p1 += sin(u * 8) * 0.16 * k;
        M.hx += k * 0.3;
        M.hz += k * 0.1;
        M.shut += env(u, 0.4, 0.45, 0.8, 0.9);
        M.smile += k * 0.6;
      },
      go(u) {
        // checks the lamp, then the sky
        const l = env(u, 0.1, 0.35, 0.7, 0.85),
          s = env(u, 0.75, 1, 1.4, 1.65);
        M.hx += l * 0.34 - s * 0.42;
        M.hy -= l * 0.4;
        M.p1 += l * 0.15;
        M.hu += s * 0.06;
      },
    },
    hush: {
      door(u) {
        // the lamps! Has to fly up to them for a second
        const k = env(u, 0.1, 0.35, 0.6, 0.95);
        M.y += k * 0.26;
        M.p2 += k;
        M.hx -= k * 0.35;
        wide(k);
        M.g0 += k * 0.35;
        M.g1 += k * 0.5;
      },
      sit(u) {
        // comes down without a sound and tucks the wings in
        M.y += (1 - smooth(0, 0.8, u)) * 0.22;
        M.p2 += 1 - smooth(0.4, 0.9, u);
        M.a0z += (1 - smooth(0.3, 0.9, u)) * 0.6;
        M.a1z += (1 - smooth(0.3, 0.9, u)) * 0.6;
        both(env(u, 0.85, 1, 1.25, 1.35), -1.05, 0, -1.3);
        M.shut += u > 0.85 ? 1 : 0;
      },
      peek(u, R) {
        // one feeler at a time
        const k = env(u, 0.6, 0.95, 1.4, 1.8),
          s = back(R, k, 0.9, 0.3);
        M.ear0 += (s < 0 ? 1 : 0.4) * env(u, 0.1, 0.3, 1.5, 1.8) * (0.3 + sin(u * 12) * 0.12);
        M.ear1 += (s > 0 ? 1 : 0.4) * env(u, 0.25, 0.45, 1.5, 1.8) * (0.3 + cos(u * 12) * 0.12);
        both(k, -1.15, 0.02, -1.35);
        M.p2 += hump(u, 1, 1.4) * 0.5;
      },
      bye(u) {
        // whispers it
        const k = env(u, 0.05, 0.25, 0.75, 0.95);
        arm(1, k, -1.75, 0.3, -1.25);
        M.bx += k * 0.14;
        M.hz -= k * 0.12;
        M.open += k * (0.2 + abs(sin(u * 10)) * 0.2);
        M.shut += k > 0.5 ? 1 : 0;
        M.p2 += hump(u, 0.6, 1) * 0.5;
      },
      go(u) {
        // three wingbeats, then glides
        const k = env(u, 0.15, 0.5, 1, 1.6);
        M.y += k * 0.3 + sin(u * 6) * 0.02 * k;
        M.p2 += env(u, 0.1, 0.2, 0.7, 1);
        both(k, 0.35, 0.8, 0);
        M.g0 += k * 0.4;
        M.g1 += k * 0.6;
        M.rx += k * 0.12;
        M.joy += k;
      },
    },
    finlo: {
      door(u) {
        // this big! No, this big!
        const a = env(u, 0, 0.12, 0.34, 0.42),
          b = env(u, 0.42, 0.55, 0.85, 0.95);
        both(a, -1.3, 0.25, -0.2);
        both(b, -1.15, 1.15, 0);
        M.open += b;
        M.joy += b;
        M.tailx += sin(u * 16) * 0.5;
        M.sq += b * 0.05;
      },
      sit(u) {
        // casts a line that is not there across the table; got one
        jump(u, 0, 0.3, 0.12);
        arm(1, env(u, 0.3, 0.45, 1.1, 1.3), -1.9 + env(u, 0.5, 0.65, 0.85, 1) * 0.85, 0.15, -0.35);
        M.hx += env(u, 0.55, 0.65, 0.85, 0.95) * 0.1;
        M.bx -= hump(u, 0.85, 1.2) * 0.1;
        M.joy += u > 0.9 ? 1 : 0;
        M.tailx += sin(u * 9) * 0.3;
      },
      peek(u, R) {
        // both paws round the eyes, like diving goggles
        const k = env(u, 0.1, 0.3, 1.5, 1.75);
        back(R, k, 0.85, 0.55);
        both(k, -2, 0.42, -1.25);
        M.hy += sin(u * 8) * 0.14 * k;
        M.open += k * 0.35;
        M.tailx += sin(u * 14) * 0.4 * k;
      },
      bye(u) {
        // hooked, and reeled towards the kitchen by the tummy
        const k = env(u, 0.05, 0.2, 0.7, 0.85);
        arm(0, k, -1.1 + cos(u * 18) * 0.25, -0.05 + sin(u * 18) * 0.2, -0.9);
        arm(1, k, -1.25, 0.12, -0.45);
        M.bx -= k * 0.14;
        M.joy += 1;
        M.y += hump(u, 0.7, 0.98) * 0.12;
      },
      go(u) {
        // hands in the air, as if on a wave
        const k = env(u, 0.1, 0.3, 1.3, 1.6),
          s = sin(u * 6);
        both(k, 0, 1.25, -0.1);
        M.a0z += s * 0.3 * k;
        M.a1z -= s * 0.3 * k;
        M.rz += s * 0.12 * k;
        M.tailx += s * 0.5 * k;
        M.joy += k;
      },
    },
    poppy: {
      door(u) {
        // smells what has been baked; the spikes stand up with joy
        const k = env(u, 0.05, 0.35, 0.5, 0.6);
        M.hx -= k * 0.3;
        M.sq += k * 0.07 - hump(u, 0.55, 0.75) * 0.1;
        M.shut += k > 0.3 ? 1 : 0;
        both(env(u, 0.58, 0.7, 0.9, 0.95), -1.7, 0.15, -1.3);
        M.joy += u > 0.6 ? 1 : 0;
      },
      sit(u) {
        // plants herself, and pats the soil firm on both sides
        shuffle(u, 0.05, 0.5, 20, 0.08);
        const f = abs(sin(u * 11));
        both(env(u, 0.45, 0.6, 1.1, 1.3), -0.96 - f * 0.24, 0.42, -0.4);
        M.hx += env(u, 0.45, 0.6, 1, 1.1) * 0.16;
        M.joy += u > 1.05 ? 1 : 0;
      },
      peek(u, R) {
        // talks kindly to whatever is growing in that oven
        const k = env(u, 0.1, 0.4, 1.5, 1.8),
          s = back(R, k, 0.9, 0.45);
        arm(s > 0 ? 1 : 0, k, -1.7, 0.45, -1.1);
        M.open += k * (0.2 + abs(sin(u * 9)) * 0.25);
        M.hz -= s * k * 0.12;
        M.smile += k * 0.5;
      },
      bye(u) {
        // pulls a flower out of nowhere, and holds it out to the kitchen
        const k = env(u, 0.1, 0.25, 0.85, 1);
        M.q1 += k;
        arm(1, k, -1.4, -0.1, -0.1);
        arm(0, k, 0.4, 0.2, -0.8);
        M.hz += k * 0.18;
        M.bx += k * 0.08;
        M.joy += 1;
      },
      go(u) {
        // sows a handful to the left and a handful to the right
        const k = env(u, 0.1, 0.25, 1.3, 1.5),
          s = sin(u * 7);
        arm(1, k, -0.9, 0.35 + max(0, s) * 0.8, -0.5);
        arm(0, k, -0.9, 0.35 + max(0, -s) * 0.8, -0.5);
        M.by -= s * 0.16 * k;
        M.hy -= s * 0.2 * k;
        M.shut += k;
        M.smile += k * 0.4;
      },
    },
    tumble: {
      door(u) {
        // arrived. One slow nod for the achievement
        M.hu += env(u, 0, 0.4, 0.8, 0.95) * 0.07;
        M.hx += hump(u, 0.3, 0.95) * 0.3;
        both(1, -0.2, 0.12, -0.2);
        M.shut += env(u, 0.45, 0.5, 0.85, 0.95);
        M.sq -= hump(u, 0.1, 0.9) * 0.04;
      },
      sit(u) {
        // half way down there is time for a thought
        const n = 1 - smooth(0, 0.45, u) * 0.5 - smooth(0.75, 1.25, u) * 0.5;
        M.y += n * 0.2;
        both(1, -1, 0.3, -0.35);
        M.hx -= env(u, 0.4, 0.5, 0.7, 0.85) * 0.18;
        M.brow += env(u, 0.4, 0.5, 0.7, 0.85);
        M.shut += u > 1.05 ? 1 : 0;
        M.smile += 0.4;
      },
      peek(u, R) {
        // the neck comes a long way out; the shell stays
        const k = env(u, 0.1, 0.95, 1.3, 1.9);
        back(R, k, 0.95, 0.05);
        M.hu += k * 0.09;
        M.hf += k * 0.05;
        M.e0 -= k * 0.25;
        M.e1 -= k * 0.25;
      },
      bye(u) {
        // lifts one paw; it gets there in the end
        arm(0, 1, -0.2, 0.3 + smooth(0, 0.7, u) * 1.5, -0.35);
        M.hz -= smooth(0, 0.7, u) * 0.16;
        M.joy += u > 0.55 ? 1 : 0;
      },
      go(u) {
        // draws his head in for the wind, has a look, comes out again
        const k = env(u, 0.1, 0.5, 0.9, 1.5);
        M.hu -= k * 0.12;
        M.shut += k > 0.6 ? 1 : 0;
        both(k, 0.55, 0.25, -0.3);
        M.bx += k * 0.1;
      },
    },
    basil: {
      door(u) {
        // holds the room between two paws: what a picture
        const k = env(u, 0.05, 0.25, 0.75, 0.95);
        arm(0, k, -1.5, 0.25, -0.35);
        arm(1, k, -1.2, 0.25, -0.75);
        M.bx -= k * 0.12;
        M.hz += k * (0.18 - smooth(0.4, 0.6, u) * 0.36);
        M.e1 -= k * 0.92;
        M.tailx += sin(u * 8) * 0.4;
      },
      sit(u) {
        // flings the scarf that he forgot at home over one shoulder
        const f = env(u, 0.2, 0.35, 0.5, 0.75);
        arm(1, f, -1.6 - smooth(0.25, 0.5, u) * 0.9, -0.1 + smooth(0.25, 0.5, u) * 0.8, -1.1);
        M.hy -= f * 0.35;
        M.hx -= env(u, 0.35, 0.5, 1.1, 1.35) * 0.16;
        M.shut += env(u, 0.4, 0.5, 1, 1.1);
        arm(0, env(u, 0.6, 0.8, 1.2, 1.35), -1, 0.2, -0.5);
        M.tailx += f * 0.8;
      },
      peek(u, R) {
        // measures the cook against his thumb
        const k = env(u, 0.1, 0.4, 1.5, 1.8),
          s = back(R, k, 0.7, 0.6);
        arm(s > 0 ? 1 : 0, k, -1.55 + sin(u * 6) * 0.1, 0.3, 0);
        M[s > 0 ? 'e0' : 'e1'] -= k * 0.92;
        M.hz += s * k * 0.12;
        M.tailx -= s * k * 0.5;
      },
      bye(u) {
        // signs the air, with a flourish under it
        const k = env(u, 0, 0.12, 0.85, 1),
          p = clamp(u / 0.75, 0, 1);
        M.q1 += k;
        arm(1, k, -1.45 - sin(p * 15) * 0.2 * (1 - p), 0.6 - p * 0.75 + smooth(0.75, 1, p) * 0.9, -0.15);
        M.by -= (0.5 - p) * 0.2 * k;
        M.joy += u > 0.7 ? 1 : 0;
      },
      go(u) {
        // walks backwards in his thoughts: turns round once for a last look
        const k = env(u, 0.2, 0.45, 1, 1.25);
        M.still = 1;
        M.hy += k * 1.2;
        M.by += k * 0.45;
        arm(0, k, -0.4, 1.2, -0.3);
        M.shut += k * (u > 0.7 ? 1 : 0);
        M.tailx -= k * 0.7;
      },
    },
    olive: {
      door(u) {
        // so much light. Blinks, one eye, then the other
        const k = env(u, 0, 0.12, 0.35, 0.5);
        arm(0, k, -2, 0.55, -0.6);
        M.shut += k > 0.4 ? 1 : 0;
        M.e0 -= env(u, 0.4, 0.45, 0.6, 0.65) * 0.9;
        M.e1 -= env(u, 0.65, 0.7, 0.8, 0.85) * 0.9;
        M.hz += (hump(u, 0.4, 0.65) - hump(u, 0.62, 0.88)) * 0.2;
        M.y += hump(u, 0.05, 0.3) * 0.05;
      },
      sit(u) {
        // fluffs up to twice the size, and settles
        const k = env(u, 0.1, 0.35, 0.65, 1.05);
        M.sq += k * 0.06;
        M.a0z += k * (0.6 + sin(u * 36) * 0.1);
        M.a1z += k * (0.6 + cos(u * 36) * 0.1);
        M.hu -= k * 0.05;
        M.hz += sin(u * 36) * 0.05 * k;
        M.shut += env(u, 0.15, 0.25, 1.15, 1.25);
        M.sq -= env(u, 0.95, 1.1, 1.25, 1.35) * 0.05;
      },
      peek(u, R) {
        // the body faces the table, the head does not
        const k = env(u, 0.15, 0.6, 1.4, 1.85),
          s = back(R, k, 2.3, 0);
        M.hz += s * hump(u, 0.8, 1.3) * 0.22;
        wide(k);
      },
      bye(u) {
        // a deep nod that nearly turns into a nap
        const k = env(u, 0.05, 0.35, 0.7, 0.76);
        M.hx += k * 0.36;
        M.bx += k * 0.18;
        M.shut += k > 0.4 ? 1 : 0;
        both(k, -0.7, -0.1, -0.9);
        wide(env(u, 0.74, 0.78, 0.92, 1));
        M.y += hump(u, 0.72, 0.98) * 0.1;
      },
      go(u) {
        // counts something overhead
        const k = env(u, 0.1, 0.35, 1.3, 1.6);
        M.hx -= k * 0.34;
        arm(1, k, -2.2 + sin(u * 11) * 0.1, 0.25, 0);
        M.hy += sin(u * 5.5) * 0.2 * k;
        M.open += k * 0.25;
      },
    },
    burl: {
      door(u) {
        // raps on the door frame: solid work, that
        const k = env(u, 0, 0.12, 0.6, 0.75);
        arm(1, k, -1.5 + abs(sin(u * 13)) * 0.2, 0.75, -0.6);
        M.hz -= k * 0.2;
        M.hy -= k * 0.4;
        nod(u, 0.55, 0.75);
        nod(u, 0.75, 0.95, 0.14);
        M.joy += u > 0.62 ? 1 : 0;
      },
      sit(u) {
        // tries the chair for wobbles, left leg, right leg
        const k = env(u, 0.05, 0.15, 0.9, 1);
        M.rz += sin(u * 14) * 0.075 * k;
        M.hy += k * 0.45;
        M.hx += k * 0.24;
        both(k, -0.75, 0.62, -0.1);
        nod(u, 0.95, 1.25, 0.22);
        M.joy += u > 1 ? 1 : 0;
      },
      peek(u, R) {
        // sticks out his chin, rubs it: he would have put that shelf higher
        const k = env(u, 0.1, 0.45, 1.5, 1.85),
          s = back(R, k, 0.85, 0.4);
        arm(s > 0 ? 0 : 1, k, -1.6 + sin(u * 10) * 0.07, 0, -1.3);
        M.hx -= k * 0.08;
        M.browz -= k * 0.2;
        M.e0 -= k * 0.2;
        M.e1 -= k * 0.2;
      },
      bye(u) {
        // two thumbs, as big as biscuits
        const k = env(u, 0.05, 0.22, 0.8, 1);
        both(k, -1.25, 0.12, -0.75 - hump(u, 0.2, 0.6) * 0.25);
        M.bx -= k * 0.06;
        nod(u, 0.3, 0.6, 0.16);
        M.joy += 1;
      },
      go(u) {
        // carries home a plank that only he can see
        const k = env(u, 0.1, 0.35, 1.3, 1.6);
        arm(1, k, -2.3, 0.6, -0.9);
        arm(0, k, -0.5, 0.35, -0.2);
        M.rz -= k * 0.06;
        M.hz += k * 0.14;
        M.wide -= k * 0.3;
        M.hx += sin(u * 6) * 0.05 * k;
      },
    },
    mabel: {
      door(u) {
        // eyes the curtains; picks a thread off herself
        M.hx -= env(u, 0, 0.12, 0.35, 0.45) * 0.22;
        M.hy += env(u, 0, 0.12, 0.35, 0.45) * 0.4;
        const k = env(u, 0.4, 0.52, 0.65, 0.72),
          f = env(u, 0.66, 0.74, 0.88, 0.95);
        arm(0, k, -1.2, -0.25, -1);
        arm(0, f, -1, 0.95, -0.1);
        M.hx += k * 0.2;
        M.joy += u > 0.7 ? 1 : 0;
      },
      sit(u) {
        // smooths her skirt under her first, then the cloth
        const a = env(u, 0, 0.12, 0.35, 0.5),
          b = env(u, 0.45, 0.6, 1.15, 1.35);
        both(a, 0.45, 0.2, -0.1);
        M.y += a * 0.09;
        both(b, -0.98, lerp(-0.1, 0.55, smooth(0.55, 1.05, u)), -0.4);
        M.hx += b * 0.14;
        M.ear1 += hump(u, 0.35, 0.8) * 0.4;
        M.smile += b * 0.4;
      },
      peek(u, R) {
        // one ear goes up with a paw behind it: what are they saying in there?
        const k = env(u, 0.1, 0.4, 1.5, 1.8),
          s = back(R, k, 0.65, 0.45);
        arm(1, k, -2, 0.75, -0.95);
        M.q1 += k * 0.8;
        M.hz -= s * k * 0.12;
        M.brow += k;
        M.open += hump(u, 0.9, 1.5) * 0.4;
      },
      bye(u) {
        // a curtsy, skirt held out
        const k = env(u, 0.05, 0.3, 0.6, 0.9);
        both(k, 0.1, 0.8, -0.35);
        M.sq -= k * 0.13;
        M.bx += k * 0.16;
        M.hx += k * 0.16;
        M.g1 += k * 0.3;
        M.shut += k > 0.4 ? 1 : 0;
      },
      go(u) {
        // sews the air shut behind her: in, out, in, out
        const k = env(u, 0.1, 0.25, 1.3, 1.5),
          s = sin(u * 9);
        arm(0, k, -1.15, -0.1, -0.7);
        arm(1, k, -1.3 - max(0, s) * 0.5, 0.1 + max(0, s) * 0.5, -0.55);
        M.hz += s * 0.06 * k;
        M.ear1 += max(0, s) * 0.2 * k;
      },
    },
    nutmeg: {
      door(u) {
        // freezes. Tail up. All clear
        const k = env(u, 0, 0.05, 0.45, 0.52);
        both(k, -1, -0.1, -1.2);
        wide(k);
        M.tail += k * 0.5;
        M.sq += k * 0.06;
        ears(-k * 0.3);
        M.hy += (hump(u, 0.12, 0.28) - hump(u, 0.28, 0.44)) * 0.8;
        jump(u, 0.5, 0.88, 0.18);
        M.joy += u > 0.5 ? 1 : 0;
        M.tailx += (u > 0.5 ? 1 : 0) * sin(u * 24) * 0.3;
      },
      sit(u) {
        // digs a small hole in the tablecloth, to be on the safe side
        const k = env(u, 0.15, 0.3, 0.85, 1),
          s = sin(u * 26);
        jump(u, 0, 0.24, 0.12);
        arm(0, k, -1.05 - max(0, s) * 0.2, 0.02, -0.55);
        arm(1, k, -1.05 - max(0, -s) * 0.2, 0.02, -0.55);
        M.hx += k * 0.24;
        M.tailx += s * 0.12 * k;
        both(env(u, 0.95, 1.05, 1.25, 1.35), -0.98, 0.1, -0.5);
        M.joy += u > 0.95 ? 1 : 0;
      },
      peek(u, R) {
        // quick, quick, quick, like a film with half the pictures missing
        const n = Math.floor(u / 0.3) % 6,
          s = back(R, env(u, 0.05, 0.12, 1.6, 1.75), [0.5, 0.95, 0.75, 1.1, 0.6, 0.9][n], 0.45);
        M.hz += s * [0, 0.2, -0.12, 0, 0.18, 0][n];
        M.tailx += [0, 0.4, -0.3, 0.2, -0.4, 0][n];
        both(1, -1.05, -0.08, -1.1);
        wide(1 - smooth(1.6, 1.7, u));
      },
      bye(u) {
        // the acorn she was saving. For you! ...No, she cannot
        const o = env(u, 0.1, 0.25, 0.5, 0.65);
        M.q1 += env(u, 0.02, 0.15, 0.85, 0.98);
        both(1, -1.15 - o * 0.25, -0.24, -0.95 + o * 0.45);
        M.bx += o * 0.1 - env(u, 0.6, 0.7, 0.9, 1) * 0.1;
        M.hy += env(u, 0.62, 0.7, 0.85, 1) * 0.4;
        M.joy += 1;
        M.tailx += sin(u * 18) * 0.25;
      },
      go(u) {
        // zigzag, tail steering
        const k = env(u, 0.05, 0.2, 1.3, 1.6),
          s = sin(u * 9);
        M.x += s * 0.13 * k;
        M.rz -= cos(u * 9) * 0.13 * k;
        M.tailx -= s * 0.6 * k;
        both(k, -0.9, 0, -1);
        M.rx += k * 0.08;
        M.joy += k;
      },
    },
    swatch: {
      door(u) {
        // the head comes in first and has a look at the colours
        const k = env(u, 0.05, 0.3, 0.7, 0.95);
        M.bx += k * 0.24;
        M.hx -= k * 0.05;
        M.hy += sin(u * 9) * 0.55 * k;
        both(k, 0.45, 0.25, -0.5);
        M.ear0 += hump(u, 0.3, 0.5) * 0.5;
        M.ear1 += hump(u, 0.5, 0.7) * 0.5;
        M.open += k * 0.4;
      },
      sit(u) {
        // legs first, neck later
        const n = env(u, 0.1, 0.4, 0.5, 0.95);
        M.bz += sin(u * 7) * 0.09 * n;
        M.hz -= sin(u * 7 - 0.8) * 0.18 * n;
        M.bx -= hump(u, 0, 0.5) * 0.06;
        table(env(u, 0.5, 0.75, 1.2, 1.35));
        M.joy += u > 0.95 ? 1 : 0;
        ears(hump(u, 0.8, 1.1) * 0.35);
      },
      peek(u, R) {
        // no need to stand up when you are a giraffe; only a small swing
        const k = env(u, 0.1, 0.55, 1.4, 1.85),
          s = back(R, k, 0.95, 0.35);
        M.bz -= s * k * 0.09;
        M.hx += k * 0.12;
        M.ear0 += k * 0.2;
        M.ear1 += hump(u, 0.8, 1.1) * 0.5;
        M.wide += sin(u * 7) * 0.1 * k;
      },
      bye(u) {
        // a brushstroke of a wave, from the hip to the ceiling
        const p = smooth(0.05, 0.6, u);
        arm(1, env(u, 0, 0.1, 0.85, 1), 0.1 - p * 0.4, 0.3 + p * 2, 0);
        M.bz += (p - 0.3) * 0.14;
        M.hz -= p * 0.14;
        M.joy += 1;
        M.open += p * 0.5;
      },
      go(u) {
        // looks back over the longest shoulder in town
        const k = env(u, 0.2, 0.5, 1, 1.4);
        M.still = 1;
        M.hy -= k * 1.25;
        M.by -= k * 0.35;
        M.ear0 += hump(u, 0.6, 0.85) * 0.5;
        M.joy += k > 0.6 ? 1 : 0;
        arm(0, k, -0.2, 1.1, -0.2);
      },
    },
    truffle: {
      door(u) {
        // surprise! Though it is no surprise to anybody
        const h = env(u, 0, 0.1, 0.35, 0.42),
          o = env(u, 0.4, 0.5, 0.85, 0.95);
        both(h, -1.85, 0.05, -1.4);
        M.sq -= h * 0.06;
        both(o, -0.9, 1.25, -0.1);
        M.y += hump(u, 0.4, 0.75) * 0.12;
        M.open += o;
        M.joy += o;
        M.tailx += sin(u * 20) * 0.3;
      },
      sit(u) {
        // ties a bow in the napkin round her neck
        const k = env(u, 0.2, 0.35, 1, 1.2),
          p = hump(u, 0.4, 0.7) + hump(u, 0.72, 1.05);
        both(k, -1.35, -0.1 + p * 0.35, -1.1 + p * 0.3);
        M.hx -= k * 0.16;
        M.hz += p * 0.06;
        M.y += (1 - smooth(0, 0.2, u)) * 0.08;
        M.joy += u > 0.95 ? 1 : 0;
      },
      peek(u, R) {
        // peeps between two trotters: no, no, she wants it to be a surprise
        const h = env(u, 0.05, 0.25, 1.6, 1.85),
          k = env(u, 0.7, 0.85, 1.25, 1.35);
        back(R, h, 0.75 + k * 0.2, 0.45);
        both(h, -1.85, 0.03 + k * 0.2, -1.4);
        M.shut += k > 0.4 ? 0 : 1;
        wide(k);
        M.tailx += sin(u * 14) * 0.3 * k;
      },
      bye(u) {
        // puts a small parcel into the air in front of her: there you go
        const k = env(u, 0.02, 0.18, 0.8, 0.95);
        M.p1 += k;
        both(k, -1.1 - hump(u, 0.3, 0.8) * 0.25, 0.12, -0.55 + hump(u, 0.3, 0.8) * 0.25);
        M.bx += hump(u, 0.3, 0.8) * 0.12;
        M.hz += k * 0.16;
        M.joy += 1;
      },
      go(u) {
        // skips, because that is what trotters are for
        const s = sin(u * 12),
          k = env(u, 0.1, 0.25, 1.35, 1.6);
        M.y += abs(s) * 0.1 * k;
        M.a0x += s * 0.5 * k;
        M.a1x -= s * 0.5 * k;
        M.a0z += 0.6 * k;
        M.a1z += 0.6 * k;
        M.hz += s * 0.12 * k;
        M.joy += k;
        M.tailx += s * 0.4 * k;
      },
    },
    curtis: {
      door(u) {
        // an entrance. He gives you a moment to take it in
        const k = env(u, 0.05, 0.25, 0.8, 0.95);
        arm(0, k, 0.25, 0.7, -1.15);
        arm(1, k, -0.3, 1.9, -0.25);
        M.bz += k * 0.1;
        M.hx -= k * 0.18;
        M.hz -= k * 0.14;
        M.hy += smooth(0.3, 0.6, u) * k * 0.5;
        M.shut += u < 0.55 ? 1 : 0;
      },
      sit(u) {
        // throws back the mane, crosses his paws
        const f = hump(u, 0.15, 0.75);
        M.hx -= f * 0.34;
        M.hz += sin(clamp((u - 0.15) / 0.6, 0, 1) * TAU) * 0.2;
        both(env(u, 0.7, 0.9, 1.2, 1.35), -1.02, -0.22, -0.75);
        M.shut += env(u, 0.2, 0.3, 0.7, 0.8);
        M.smile += 0.4;
        M.brow += u > 0.85 ? 1 : 0;
      },
      peek(u, R) {
        // the mirror sees round corners, darling
        const k = env(u, 0.1, 0.35, 1.5, 1.8),
          s = R.peek || 1;
        M.still = 1;
        M.q1 += k;
        arm(1, k, -1.45, 0.45, -0.35);
        M.hy -= k * 0.38;
        M.hz += s * sin(u * 5) * 0.09 * k;
        M.e0 -= k * 0.3;
        M.e1 -= k * 0.3;
        M.brow += hump(u, 0.8, 1.5);
      },
      bye(u) {
        // a kiss to the left, a kiss to the right
        const a = hump(u, 0, 0.5),
          b = hump(u, 0.45, 0.98);
        M.hy += (a - b) * 0.5;
        M.hz += (a - b) * 0.16;
        M.bx += (a + b) * 0.1;
        both(1, -0.9, 0.55, -0.55);
        M.shut += max(a, b) > 0.4 ? 1 : 0;
        M.wide -= max(a, b) * 0.4;
      },
      go(u) {
        // waves a handkerchief he does not have, without turning round
        const k = env(u, 0.1, 0.3, 1.3, 1.6);
        arm(0, k, -0.1, 1.95, -0.35 + sin(u * 10) * 0.3);
        M.hx -= k * 0.14;
        M.hz += k * 0.1;
        M.bz += sin(u * 7) * 0.06 * k;
        M.shut += k;
      },
    },
    rory: {
      door(u) {
        // taps four on the doorstep and comes in on the one
        const b = abs(sin(u * 10));
        M.hx += b * 0.13;
        M.u0 += b * 0.05;
        arm(1, env(u, 0, 0.15, 0.8, 0.95), -0.75 + b * 0.18, 0.2, -0.8);
        arm(0, env(u, 0, 0.15, 0.8, 0.95), -0.4, 0.5, -0.9 - b * 0.15);
        M.shut += u < 0.7 ? 1 : 0;
        M.smile += 0.5;
      },
      sit(u) {
        // a drum roll on the table, and the cymbal
        const k = env(u, 0.15, 0.25, 0.8, 0.88),
          s = sin(u * 34);
        arm(0, k, -1 - max(0, s) * 0.2, 0.1, -0.55);
        arm(1, k, -1 - max(0, -s) * 0.2, 0.1, -0.55);
        const c = env(u, 0.85, 0.93, 1.15, 1.35);
        arm(1, c, -1.5, 1.05, -0.2);
        M.hx += k * 0.12 - c * 0.12;
        M.open += c * 0.8;
        M.joy += c;
      },
      peek(u, R) {
        // hums with the pans: the kettle is in tune
        const k = env(u, 0.1, 0.4, 1.6, 1.85),
          s = back(R, k, 0.8, 0.35);
        arm(s > 0 ? 1 : 0, k, -2.2, 0.62, -1);
        M.hz += sin(u * 7) * 0.12 * k;
        M.shut += k > 0.5 ? 1 : 0;
        M.open += k * (0.12 + max(0, sin(u * 7)) * 0.2);
      },
      bye(u) {
        // one great strum on the air, arm all the way round
        const k = env(u, 0, 0.1, 0.85, 1),
          p = smooth(0.1, 0.45, u);
        arm(0, k, -2.6 + p * 2.3, 0.4 + p * 0.5, -0.2);
        arm(1, k, -1.05, 0.5, -0.8);
        M.hx += hump(u, 0.15, 0.5) * 0.3;
        M.y += hump(u, 0.4, 0.75) * 0.08;
        M.joy += u > 0.35 ? 1 : 0;
        M.open += u > 0.35 ? 0.7 : 0;
      },
      go(u) {
        // snaps his fingers on two and four
        const k = env(u, 0.1, 0.25, 1.3, 1.55),
          s = sin(u * 11);
        both(k, -1.15, 0.5, -0.95);
        M.a0z += max(0, s) * 0.3 * k;
        M.a1z += max(0, -s) * 0.3 * k;
        M.hz += s * 0.12 * k;
        M.rz += s * 0.05 * k;
        M.shut += k;
        M.smile += k * 0.5;
      },
    },
    iris: {
      door(u) {
        // slow motion: one foot hangs in the air, rocking, as chameleons do
        const k = env(u, 0, 0.2, 0.75, 0.95),
          s = sin(u * 11);
        M.g0 -= k * 0.6;
        M.k0 += k * 0.8;
        M.rx += s * 0.06 * k;
        M.hf += s * 0.02 * k;
        arm(1, k, -1.2 + s * 0.12, 0.2, -0.6);
        M.tailx += k * 0.5;
        wide(k * 0.6);
      },
      sit(u) {
        // moves a little to the left, for the light; a little more; there
        M.x += (hump(u, 0.05, 0.4) - hump(u, 0.4, 0.75)) * 0.05;
        const k = env(u, 0.1, 0.25, 0.85, 1);
        M.bz += (hump(u, 0.05, 0.45) - hump(u, 0.4, 0.85)) * 0.14;
        M.hz -= (hump(u, 0.05, 0.45) - hump(u, 0.4, 0.85)) * 0.2;
        arm(0, k, -1.65, 0.5, -0.1); // the flat of the hand up to the lamp
        M.e1 -= k * 0.6;
        M.joy += u > 0.95 ? 1 : 0;
      },
      peek(u, R) {
        // one eye goes there on its own; the picture is taken from the hip
        const k = env(u, 0.1, 0.5, 1.5, 1.85),
          s = back(R, k, 0.8, 0.2);
        arm(0, k, -1.2, -0.12, -0.85);
        arm(1, k, -1.2, -0.12, -0.85);
        M.bz -= s * k * 0.08;
        M.sq -= hump(u, 0.95, 1.15) * 0.06;
        M[s > 0 ? 'e1' : 'e0'] -= hump(u, 0.9, 1.2) * 0.9;
        M.joy += u > 1.45 ? 1 : 0;
      },
      bye(u) {
        // hold still, all of you: click. Got you
        const k = env(u, 0.02, 0.16, 0.55, 0.66);
        both(k, -1.5, -0.08, -0.55);
        M.bx += k * 0.12;
        M.e0 -= k * 0.8;
        M.sq -= hump(u, 0.38, 0.58) * 0.09;
        arm(1, env(u, 0.62, 0.72, 0.9, 1), -0.9, 1.35, -0.7);
        M.joy += u > 0.62 ? 1 : 0;
      },
      go(u) {
        // looks at the picture all the way out
        const k = env(u, 0.1, 0.3, 1.3, 1.6);
        both(k, -1.05, -0.05, -0.85);
        M.hx += k * 0.3;
        M.hz += k * sin(u * 4) * 0.1;
        M.joy += env(u, 0.6, 0.7, 1.4, 1.6);
        M.tailx += sin(u * 6) * 0.4 * k;
      },
    },
    rusty: {
      door(u) {
        // sweeps the doorstep for treasure with one foot
        const s = sin(u * 9);
        M.g0 -= 0.32;
        M.ry += s * 0.16 * env(u, 0, 0.1, 0.8, 0.95);
        M.hx += env(u, 0, 0.1, 0.55, 0.65) * 0.34;
        M.a0z += 0.5;
        M.a1z += 0.5;
        M.brow += u > 0.6 ? 1 : 0;
        M.joy += u > 0.72 ? 1 : 0;
      },
      sit(u) {
        // something under him. A look under one side. A spoon? No
        const l = env(u, 0.2, 0.35, 0.8, 1);
        M.y += (1 - smooth(0, 0.2, u)) * 0.1;
        M.rz += l * 0.12;
        M.hz += l * 0.1;
        M.hy -= l * 0.55;
        M.hx += l * 0.36;
        arm(0, l, -0.95, 0.15, -0.4);
        wide(env(u, 0.12, 0.2, 0.45, 0.6));
        M.smile += u > 1 ? 0.5 : 0;
        nod(u, 1, 1.3, 0.12);
      },
      peek(u, R) {
        // listens for metal: pots, a pan, a ladle!
        const k = env(u, 0.1, 0.35, 1.5, 1.8),
          s = back(R, k, 0.6, 0.45);
        both(k, -2.3, 0.5, -1.25);
        M.shut += u > 0.4 && u < 1.05 ? 1 : 0;
        wide(env(u, 1.05, 1.12, 1.5, 1.7));
        M.hz += s * hump(u, 0.5, 1.05) * 0.16;
        M.hx -= hump(u, 1.05, 1.4) * 0.1;
      },
      bye(u) {
        // tips the find he is wearing on his head: ta, mate
        const k = env(u, 0.05, 0.2, 0.5, 0.65);
        arm(1, k, -2.35, 0.55, -0.95);
        M.hx += k * 0.22;
        M.hz -= k * 0.1;
        arm(0, env(u, 0.55, 0.68, 0.88, 1), -1.45, 0.1, -0.35);
        M.joy += 1;
      },
      go(u) {
        // shovels his way out
        const k = env(u, 0.1, 0.25, 1.3, 1.5),
          s = sin(u * 8);
        arm(0, k, -0.85 - max(0, s) * 0.7, 0.15, -0.6);
        arm(1, k, -0.6 - max(0, s) * 0.7, 0.05, -0.4);
        M.by += max(0, s) * 0.3 * k;
        M.rx += k * (0.08 - s * 0.06);
        M.smile += k * 0.5;
      },
    },
    penny: {
      door(u) {
        // counts the steps, the lamps and the exits
        const n = Math.min(2, Math.floor(u / 0.27)),
          f = hump((u / 0.27) % 1, 0, 0.8) * (u < 0.81 ? 1 : 0);
        arm(1, env(u, 0, 0.08, 0.78, 0.9), -1.35 - f * 0.22, [-0.1, 0.25, 0.6][n], -0.35);
        M.hy -= [-0.25, 0.1, 0.45][n] * env(u, 0, 0.08, 0.78, 0.9);
        M.hx += f * 0.08;
        nod(u, 0.76, 0.95, 0.24);
      },
      sit(u) {
        // lays out coins in a row: one, two, three, for later
        const n = Math.min(2, Math.max(0, Math.floor((u - 0.25) / 0.28))),
          f = ((u - 0.25) / 0.28) % 1,
          k = env(u, 0.12, 0.25, 1.05, 1.2);
        M.y += (1 - smooth(0, 0.2, u)) * 0.08;
        arm(1, k, -1 - hump(f, 0, 0.7) * 0.2, -0.05 + n * 0.18, -0.5);
        arm(0, k, -1, 0.05, -0.65);
        M.hx += k * 0.22;
        M.hy -= n * 0.1 * k;
        M.joy += u > 1.08 ? 1 : 0;
      },
      peek(u, R) {
        // checks the bill in advance, over the rim of glasses she does not wear
        const k = env(u, 0.1, 0.4, 1.5, 1.8);
        back(R, k, 0.85, 0.35);
        M.hx += k * 0.16;
        M.brow += k;
        both(k, -1.02, -0.18, -0.95);
        nod(u, 0.7, 0.95, 0.14);
        nod(u, 1, 1.25, 0.14);
      },
      bye(u) {
        // worth every coin: tosses one, catches it, a pat for the pocket
        const up = hump(u, 0.1, 0.62);
        M.p2 += env(u, 0, 0.05, 0.62, 0.7);
        M.p1 += up * 0.65;
        arm(1, env(u, 0, 0.1, 0.7, 0.85), -1.2 - hump(u, 0.05, 0.25) * 0.4, 0.05, -0.5);
        M.hx -= up * 0.25;
        arm(0, env(u, 0.6, 0.72, 0.9, 1), -0.75, -0.05, -0.9);
        M.joy += u > 0.62 ? 1 : 0;
      },
      go(u) {
        // clinks at every step, and enjoys it
        const k = env(u, 0.1, 0.25, 1.3, 1.6),
          f = abs(sin(u * 9));
        both(k, -0.75, 0.05, -0.95);
        M.y += f * 0.05 * k;
        M.hz += sin(u * 9) * 0.1 * k;
        ears(f * 0.15 * k);
        M.shut += k;
        M.smile += k * 0.6;
      },
    },
  };
  // at the table paws rest on it from the start, so that none has to come up through it
  const SITS = { sit: 1, wait: 1, peek: 1 };
  for (const w in WAY)
    for (const k in WAY[w]) {
      const f = WAY[w][k];
      ACTS[k + '-' + w] = SITS[k] ? (u, R) => (table(k === 'sit' ? smooth(0, 0.3, u) : 1), f(u, R)) : f;
    }
  // what somebody does then, or nothing: whoever wants less movement gets the plain wave
  const has = (b, k) => !calm && !!WAY[b.R.habit]?.[k];
  function play(b, k) {
    if (!has(b, k)) return 0;
    gesture(b, k + '-' + b.R.habit, LEN[k]);
    return LEN[k];
  }
  return { LEN, WAY, has, play };
})();
