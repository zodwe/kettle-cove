/* How everybody walks: each friend, each kind of guest and each helper in the cafe has a walk of their own, slow and in a hurry, in rain and in snow.
   Feet do not slide. A foot on the ground goes back exactly as fast as the ground does, whatever the speed is; that alone decides how quick the steps are.
   A walk is described by
     a, A    how far the leg swings, strolling and in a hurry (radians)     d, D  the part of a step a foot is on the ground, strolling and in a hurry
     h, q    how high the body bobs, how much it gives at each landing      n     how far the knee bends    up  how high the foot is lifted
     hop     both feet together; K: how far the body itself surges          min   the slowest steps (radians a second)
     wet, cold  1: loves rain, loves snow                                   f     what the rest of the body does
   f(k, s, c, u, st, R): k how much, s and c of the step (leg 0 is in front at s = 1), u 0 strolling .. 1 in a hurry, st the step itself, always growing. */
{
  const { NOW: M, arm } = Moves,
    { sin, cos, abs, max, min, PI } = Math,
    still = matchMedia('(prefers-reduced-motion:reduce)').matches,
    swing = (k, s, a, e, out = 0) => {
      M.a0x += s * a * k;
      M.a1x -= s * a * k;
      M.a0e -= e * k * (0.6 + 0.4 * s);
      M.a1e -= e * k * (0.6 - 0.4 * s);
      M.a0z += out * k;
      M.a1z += out * k;
    },
    both = (k, x, z, e) => (arm(0, k, x, z, e), arm(1, k, x, z, e)),
    ears = (v) => ((M.ear0 += v), (M.ear1 += v)),
    tail = (up, side) => ((M.tail += up), (M.tailx += side));

  const WALK = {
    /* ---------- you, and Gran ---------- */
    you: { a: 0.72, A: 1.02, h: 0.07, q: 0.05, n: 0.7, f(k, s, c, u) {
      swing(k, s, 0.7 + 0.35 * u, 0.4 + 0.7 * u);
      M.bz += s * 0.05 * k;
      M.by += s * 0.1 * k;
      M.rx += (0.05 + 0.1 * u) * k;
      M.tailx += s * 0.25 * k;
    } },
    gran: { a: 0.45, A: 0.75, d: 0.66, h: 0.025, q: 0.03, n: 0.3, f(k, s, c, u) {
      // hands behind her back, a small nod for every step
      both(k * (1 - u), 0.85, 0.14, -0.05);
      if (u > 0) swing(k * u, s, 0.5, 1.1);
      M.rz += s * 0.06 * k;
      M.hz -= s * 0.05 * k;
      M.bx += 0.1 * k;
      M.hx += (abs(s) * 0.08 - 0.12) * k;
    } },

    laugh: { cold: 1, a: 0.6, A: 0.85, d: 0.62, h: 0.045, q: 0.045, n: 0.5, f(k, s, c, u) {
      // Uncle Zak: long easy steps, tummy first, swinging arms, a nod with every stride
      swing(k, s, 0.62 + 0.25 * u, 0.35 + 0.4 * u);
      M.rz += s * 0.055 * k;
      M.by += s * 0.13 * k;
      M.bx -= 0.05 * k;
      M.hy -= s * 0.08 * k;
      M.hx += abs(c) * 0.05 * k;
      M.hz -= s * 0.05 * k;
    } },

    /* ---------- the kinds of guests ---------- */
    groom: { a: 0.8, A: 1, h: 0.04, q: 0.04, n: 0.5, f(k, s, c, u) {
      // the cat: hips first, tail up, on an invisible line
      swing(k, s, 0.35 + 0.3 * u, 0.9);
      M.bz += s * 0.12 * k;
      M.hz -= s * 0.1 * k;
      M.by += s * 0.17 * k;
      M.hx -= 0.08 * k;
      tail((0.35 + s * 0.1 - 0.3 * u) * k, s * 0.4 * k);
    } },
    twitch: { hop: 1, a: 0.75, A: 0.95, K: 0.1, h: 0.17, q: 0.15, f(k, s, c, u) {
      // the rabbit: up, and the ears come after
      M.a0x += (0.5 - s * 1.2) * k;
      M.a1x += (0.5 - s * 1.2) * k;
      M.a0z += s * 0.3 * k;
      M.a1z += s * 0.3 * k;
      M.a0e -= 0.6 * k;
      M.a1e -= 0.6 * k;
      M.rx += (0.05 + c * 0.12) * k;
      ears((-c * 0.35 - s * 0.2 * u) * k);
    } },
    rub: { a: 0.55, A: 0.85, h: 0.03, q: 0.06, n: 0.25, up: 0.03, wet: 1, f(k, s, c, u) {
      // the otter: from side to side, and the tail steers
      M.rz += s * (0.15 - 0.05 * u) * k;
      M.hz -= s * 0.12 * k;
      M.by += c * 0.12 * k;
      swing(k, s, 0.25 + 0.4 * u, 0.3, 0.4 - 0.2 * u);
      tail(0, s * 0.4 * k);
    } },
    belly: { a: 0.6, A: 0.85, h: 0.05, q: 0.05, n: 0.45, up: 0.03, min: 5, f(k, s, c, u) {
      // the bear: the ground knows about every step
      swing(k, s, 0.6, 0.4, 0.12);
      M.sq -= max(0, 0.4 - abs(s)) * 0.2 * k;
      M.rz += s * 0.07 * k;
      M.by += s * 0.15 * k;
      M.hx += (1 - abs(s)) * 0.1 * k;
      M.rx += 0.08 * u * k;
    } },
    swish: { a: 0.7, A: 1.08, d: 0.5, h: 0.06, q: 0.03, n: 1, f(k, s, c, u) {
      // the fox: quick feet under a quiet head, the tail straight out behind
      swing(k, s, 0.45, 1.1);
      M.rx += (0.07 + 0.08 * u) * k;
      M.hx -= (0.07 + 0.06 * u) * k;
      M.by += s * 0.07 * k;
      M.hy -= s * 0.07 * k;
      tail(0.3 * u * k, sin(M.st - 0.8) * 0.25 * k);
    } },
    croak: { hop: 1, a: 0.95, A: 1.15, K: 0.13, d: 0.6, D: 0.32, h: 0.21, q: 0.19, wet: 1, f(k, s, c, u) {
      // the frog: a long think, a long leap, hands out for the landing
      M.a0x += (-0.2 - max(0, s) * 1.3) * k;
      M.a1x += (-0.2 - max(0, s) * 1.3) * k;
      M.a0z += (0.25 + max(0, s) * 0.35) * k;
      M.a1z += (0.25 + max(0, s) * 0.35) * k;
      M.rx += (0.08 + c * 0.17) * k;
      M.hx -= c * 0.14 * k;
      if (s > 0.55 && u < 0.5) M.big = max(M.big, k);
    } },
    sniff: { a: 0.6, A: 0.85, d: 0.52, D: 0.3, h: 0.02, q: 0.02, n: 0.6, f(k, s, c, u, st) {
      // the mouse: paws under the chin, the tail writing in the air
      both(k, -0.9 + s * 0.12, 0.1, -1.1);
      M.rx += (0.12 + 0.1 * u) * k;
      M.hx -= (0.1 + 0.06 * u) * k;
      tail(0, sin(st * 0.5) * 0.45 * k);
    } },
    sneeze: { a: 0.5, A: 0.8, h: 0.03, q: 0.05, n: 0.3, f(k, s, c, u, st) {
      // the hedgehog: trundles, nose down, following a smell
      M.rz += s * 0.1 * k;
      M.rx += 0.08 * k;
      M.hx += (0.08 - 0.12 * u) * k;
      M.hy += sin(st * 0.25) * 0.4 * k * (1 - u);
      swing(k, s, 0.3 + 0.35 * u, 0.7, 0.15);
    } },

    /* ---------- friends ---------- */
    pell: { a: 0.6, A: 0.9, h: 0.03, q: 0.06, up: 0.035, n: 0.2, cold: 1, f(k, s, c, u, st) {
      // wings out for balance, the bag always one step late
      M.rz += s * (0.17 - 0.04 * u) * k;
      M.hz -= s * 0.13 * k;
      M.by += c * 0.1 * k;
      M.a0z += (0.5 + s * 0.25 + 0.25 * u) * k;
      M.a1z += (0.5 - s * 0.25 + 0.25 * u) * k;
      M.a0x += 0.4 * u * k;
      M.a1x += 0.4 * u * k;
      M.p1 += sin(st - 0.9) * 0.28 * k;
    } },
    bram: { a: 0.7, A: 0.9, h: 0.04, q: 0.06, n: 0.3, up: 0.02, wet: 1, f(k, s) {
      // sea legs: the pier rolls, even when it does not
      swing(k, s, 0.45, 0.5, 0.25);
      M.rz += s * 0.11 * k;
      M.hz -= s * 0.1 * k;
      M.bx -= 0.1 * k;
    } },
    thimble: { a: 0, d: 0.5, D: 0.5, min: 9, wet: 1, side: 0.12, f(k, s, c, u, st) {
      // crabs go sideways, whatever anyone says; the lid chatters
      M.ry -= 1.05 * k;
      M.hy += 0.75 * k;
      M.y += abs(s) * 0.03 * k;
      M.rz += s * 0.045 * k;
      M.a0z -= (0.3 + sin(st * 0.5) * 0.2) * k;
      M.a1z += (0.3 + sin(st * 0.5) * 0.2) * k;
      M.p1 += (0.03 + abs(s) * 0.05) * k;
      M.p2 += sin(st + 1) * 0.06 * k;
    } },
    nim: { a: 0, air: 1, wet: 1, min: 5, f(k, s, c, u, st) {
      // a cloud does not walk: it drifts, and the boots come too
      M.rx += (0.14 + 0.1 * u) * k;
      M.y += (0.08 + s * 0.05) * k;
      M.rz += s * 0.07 * k;
      M.g0 += (0.5 + sin(st - 1) * 0.3) * k;
      M.g1 += (0.5 + sin(st - 1.7) * 0.3) * k;
      M.p1 += (sin(st - 0.6) * 0.1 - 0.12) * k;
    } },
    juniper: { a: 0.8, A: 1.15, d: 0.34, D: 0.2, h: 0.17, q: 0.08, n: 1.4, up: 0.03, cold: 1, wet: 1, f(k, s, c, u, st) {
      // skipping: high on one foot, high on the other, plaits flying
      swing(k, s, 1.1, 0.3, 0.35);
      M.bz += s * 0.1 * k;
      M.rx += 0.06 * k;
      ears((0.5 - abs(s)) * 0.8 * k);
      M.p1 += sin(st * 2) * 0.15 * k;
    } },
    marlo: { a: 0, hop: 1, K: 0.17, slug: 1, d: 0.6, D: 0.45, h: 0.07, wet: 1, cold: 1, f(k, s, c) {
      // belly down, tail up, and heave
      M.sq += s * 0.11 * k;
      M.rx += (0.1 + c * 0.11) * k;
      M.hx -= (0.08 + c * 0.14) * k;
      M.tail += sin(M.st + 2.2) * 0.4 * k;
      M.a0x += s * 0.25 * k;
      M.a1x += s * 0.25 * k;
      M.p1 += (0.12 + s * 0.2) * k;
    } },
    quill: { a: 0.45, A: 0.62, d: 0.64, h: 0.025, n: 1.35, wet: 1, min: 3.4, f(k, s, c, u, st) {
      // every knee comes right up; the head waits, then catches the body
      M.hf += (0.11 * sin(st * 2 + 0.6) + 0.05) * k;
      M.hu -= (0.05 + 0.04 * cos(st * 2)) * k;
      M.bx += 0.1 * k;
      M.p1 += sin(st * 2 - 1) * 0.25 * k;
      M.a0z += (0.08 + 0.3 * u) * k;
      M.a1z += (0.08 + 0.3 * u) * k;
    } },
    finlo: { a: 0.75, A: 0.95, h: 0.04, q: 0.05, up: 0.05, n: 0.15, wet: 1, f(k, s, c, u) {
      // stiff in the waders: each foot is swung out in front like a paddle
      M.rz += s * 0.11 * k;
      M.hz -= s * 0.09 * k;
      M.bx -= 0.07 * k;
      swing(k, s, 0.55, 0.25, 0.3);
      M.by -= s * 0.1 * k;
      tail(0.1 * k, s * 0.45 * k);
    } },
    poppy: { a: 0.6, A: 0.9, d: 0.5, h: 0.05, q: 0.05, n: 0.5, wet: 1, f(k, s, c, u, st) {
      // busy little steps, seeds held safe in both paws; a look left, a look right
      both(k * (1 - u * 0.9), -0.72, -0.18, -1.05);
      if (u > 0) swing(k * u, s, 0.6, 0.8);
      M.rx += 0.07 * k;
      M.hy += sin(st * 0.2) * 0.3 * k * (1 - u);
      M.hz += c * 0.05 * k;
    } },
    tumble: { a: 0.62, A: 0.8, d: 0.68, D: 0.36, h: 0.015, q: 0.03, n: 0.6, up: 0.02, min: 4, wet: 1, f(k, s, c, u, st) {
      // no hurry at all: the neck goes first, the shell follows
      swing(k, s, 0.4, 0.2, 0.08);
      M.rz += s * 0.07 * k;
      M.by += s * 0.12 * k;
      M.hf += (0.03 + 0.03 * cos(st * 2)) * k;
      M.hx -= 0.06 * k;
      M.hz -= s * 0.06 * k;
    } },
    basil: { a: 0.62, A: 0.95, d: 0.46, h: 0.09, q: 0.04, n: 1.05, up: 0.02, f(k, s, c, u, st) {
      // light and springy, one paw painting the air
      swing(k, s, 0.35 + 0.3 * u, 0.7);
      arm(1, k * (1 - u) * 0.75, -1.05 + sin(st * 0.5) * 0.2, 0.55 + cos(st * 0.5) * 0.15, -0.4);
      M.by += s * 0.13 * k;
      M.hz -= s * 0.09 * k;
      M.hx -= 0.12 * k;
      tail(0.15 * k, s * 0.35 * k);
    } },
    olive: { a: 0.75, A: 1, d: 0.52, h: 0.02, q: 0.05, n: 0.3, up: 0.03, f(k, s, c, u, st) {
      // an owl on foot: wings folded, the head level and turning far round. In a hurry the wings help
      M.rz += s * 0.12 * k;
      M.hz -= s * 0.12 * k;
      M.hy += sin(st * 0.16) * 0.55 * k * (1 - u);
      M.a0z += u * (0.7 + sin(st * 2) * 0.35) * k;
      M.a1z += u * (0.7 + sin(st * 2) * 0.35) * k;
      M.rx += 0.12 * u * k;
    } },
    hush: { a: 0.5, A: 0.8, d: 0.5, h: 0.05, n: 0.4, f(k, s, c, u, st) {
      // on the tips of the toes, half carried by the wings
      M.y += 0.03 * k;
      M.rx += 0.12 * k;
      both(k, -0.7, 0.15, -0.9);
      M.p2 += (0.5 + 0.5 * u) * k;
      M.hz += sin(st * 0.5) * 0.09 * k;
      ears(-0.25 * k);
    } },
    burl: { a: 0.62, A: 0.85, d: 0.6, h: 0.035, q: 0.05, n: 0.4, up: 0.03, min: 4.4, cold: 1, wet: 1, f(k, s) {
      // shoulders like a door that swings both ways
      swing(k, s, 0.5, 0.35, 0.1);
      M.by += s * 0.2 * k;
      M.hy -= s * 0.17 * k;
      M.rz += s * 0.05 * k;
      M.sq -= max(0, 0.35 - abs(s)) * 0.16 * k;
      M.bx += 0.05 * k;
    } },

    /* ---------- who keep the shops ---------- */
    mabel: { a: 0.5, A: 0.7, d: 0.6, h: 0.02, n: 0.3, f(k, s, c, u) {
      // glides: only the great skirt sways, and a hand on each side of it
      M.bz += s * 0.045 * k;
      M.hz -= s * 0.045 * k;
      M.by += c * 0.12 * k;
      M.a0z += (0.3 - s * 0.06) * k;
      M.a1z += (0.3 + s * 0.06) * k;
      M.a0e += 0.1 * k;
      M.a1e += 0.1 * k;
      M.hx -= 0.05 * k;
      ears(c * 0.12 * k);
    } },
    nutmeg: { hop: 1, a: 0.7, A: 0.95, K: 0.08, d: 0.44, h: 0.08, q: 0.08, off: 0.13, f(k, s, c) {
      // a squirrel's double step: tip-tap, one foot just before the other
      both(k, -0.62 - s * 0.25, 0.06, -1);
      M.rx += (0.09 + c * 0.07) * k;
      M.hx -= (0.08 + c * 0.06) * k;
      tail(c * 0.2 * k, 0);
    } },
    swatch: { a: 0.65, A: 0.95, d: 0.6, h: 0.03, n: 0.75, min: 3.8, f(k, s, c, u, st) {
      // long lazy steps, and a neck that nods to each of them
      swing(k, s, 0.4, 0.25);
      M.bx += (0.04 + sin(st * 2 + 0.5) * 0.045) * k;
      M.hx -= (0.02 + sin(st * 2) * 0.09) * k;
      M.bz += s * 0.05 * k;
      M.hz -= s * 0.04 * k;
      tail(0, s * 0.3 * k);
    } },
    curtis: { a: 0.75, A: 1, d: 0.56, h: 0.035, q: 0.02, n: 0.6, f(k, s, c, u, st) {
      // a catwalk: chest out, chin up, a toss of the mane now and then
      swing(k, s, 0.5, 0.25, 0.12);
      M.bx -= 0.09 * k;
      M.hx -= 0.07 * k;
      M.bz += s * 0.09 * k;
      M.by += s * 0.2 * k;
      M.hy -= s * 0.12 * k;
      M.hz += (max(0, sin(st * 0.25) - 0.8) * 0.9 - s * 0.05) * k;
      tail(0.2 * k, s * 0.35 * k);
    } },
    rory: { a: 0.7, A: 0.95, h: 0.04, q: 0.05, n: 0.45, wet: 1, cold: 1, f(k, s, c, u, st) {
      // walks to a song: the fringe nods on every second step
      swing(k, s, 0.4, 0.75, 0.06);
      M.hx += max(0, c) * 0.2 * k;
      M.bz += s * 0.08 * k;
      M.hz += sin(st * 0.5) * 0.08 * k;
      M.by += s * 0.08 * k;
    } },
    penny: { a: 0.5, A: 0.82, d: 0.56, h: 0.03, n: 0.45, f(k, s, c, u) {
      // neat steps, all of the same length; the hat has never fallen off
      both(k * (1 - u), 0.8, 0.12, -0.05);
      if (u > 0) swing(k * u, s, 0.5, 1.2);
      M.hx -= 0.07 * k;
      M.bx -= 0.04 * k;
      M.bz += s * 0.05 * k;
      M.hz -= s * 0.05 * k;
      M.tailx += s * 0.4 * k;
    } },
    truffle: { a: 0.65, A: 0.95, d: 0.48, h: 0.06, q: 0.06, n: 0.6, cold: 1, f(k, s, c, u, st) {
      // too pleased to walk straight: a bounce, a wiggle, paws up in front
      both(k * (1 - u * 0.7), -0.55 - abs(s) * 0.12, 0.42, -1.1);
      M.rz += s * 0.05 * k;
      M.by += c * 0.14 * k;
      M.hz += s * 0.1 * k;
      tail(0.2 * k, sin(st - 1) * 0.5 * k);
    } },
    iris: { a: 0.65, A: 0.9, d: 0.64, h: 0.015, n: 0.8, up: 0.03, min: 3.4, wet: 1, f(k, s, c, u, st) {
      // forward, and a bit back, and forward: a chameleon thinks about each step
      const r = sin(st * 2) * (1 - u);
      M.bx += (0.09 + r * 0.06) * k;
      M.hx -= (0.06 + r * 0.06) * k;
      arm(0, k * (1 - u * 0.6), -0.75 + s * 0.35, 0.2, -0.7);
      arm(1, k * (1 - u * 0.6), -0.75 - s * 0.35, 0.2, -0.7);
      M.tailx += s * 0.2 * k;
    } },
    rusty: { a: 0.68, A: 0.95, d: 0.52, h: 0.045, q: 0.06, n: 0.5, wet: 1, f(k, s, c, u, st) {
      // eyes on the ground, hands in the pockets, and a little dance for what is in the headphones
      both(k * (1 - u), -0.12, 0.12, -0.5);
      if (u > 0) swing(k * u, s, 0.6, 0.6);
      M.hx += (0.13 + max(0, -c) * 0.08) * (1 - 0.6 * u) * k;
      M.by += s * 0.13 * k;
      M.hy += s * 0.09 * k;
      M.bz += c * 0.05 * k;
    } },

    /* ---------- who work in the cafe: data.js, look.walk ---------- */
    pip: { a: 0.42, A: 0.72, D: 0.34, h: 0.012, q: 0.03, n: 0.4, f(k, s, c, u, st) {
      // new here: tiny steps, and never a look away from the tray
      M.rx += 0.03 * k;
      M.hx += 0.1 * k;
      M.rz += s * 0.05 * k;
      swing(k, s, 0.2, 0.9, 0.1);
    } },
    dot: { a: 0.55, A: 0.8, D: 0.28, h: 0.03, q: 0.03, n: 0.8, f(k, s, c, u, st) {
      // on tiptoe, counting spoons
      both(k, -0.8, -0.05, -1.25);
      M.y += 0.015 * k;
      M.hy += sin(st * 0.2) * 0.25 * k;
      M.hx -= 0.05 * k;
      tail(0.25 * k, sin(st * 0.5) * 0.3 * k);
    } },
    fern: { hop: 1, a: 0.8, A: 1, K: 0.08, d: 0.55, D: 0.36, h: 0.09, q: 0.1, off: 0.06, wet: 1, f(k, s, c) {
      // low sleepy hops that wake nobody
      both(k, -0.35 - max(0, s) * 0.3, 0.3, -0.5);
      M.hx += c * 0.08 * k;
      M.rx += (0.04 + c * 0.07) * k;
    } },
    otto: { a: 0.68, A: 1, d: 0.6, D: 0.32, h: 0.012, n: 0.5, wet: 1, f(k, s, c, u) {
      // nine cups and not a drop: the hips do all the work, the shoulders none
      M.by += s * 0.12 * k;
      M.hy -= s * 0.12 * k;
      M.bz += s * 0.05 * k;
      M.hz -= s * 0.05 * k;
      swing(k, s, 0.35, 0.8, 0.12);
      tail(0.1 * k, s * 0.5 * k);
    } },
    saffron: { a: 0.68, A: 1.05, d: 0.52, h: 0.03, n: 0.85, f(k, s, c, u) {
      // city steps: straight, brisk, elbows in
      swing(k, s, 0.6, 1.25, -0.08);
      M.rx += 0.09 * k;
      M.hx -= 0.09 * k;
      tail(0.35 * k, s * 0.15 * k);
    } },
    august: { a: 0.58, A: 0.82, d: 0.62, D: 0.34, h: 0.01, n: 0.35, min: 4.4, f(k, s, c, u) {
      // forty years of practice: tall, slow, level
      arm(0, k * (1 - u * 0.5), 0.75, 0.1, -0.05);
      arm(1, k * (1 - u * 0.5), -0.55, 0.05, -1);
      M.bx -= 0.05 * k;
      M.hx -= 0.04 * k;
      M.sq += 0.015 * k;
      M.bz += s * 0.025 * k;
    } },
    mop: { hop: 1, a: 0.6, A: 0.9, K: 0.07, d: 0.46, h: 0.09, q: 0.09, off: 0.2, f(k, s, c) {
      // one foot, other foot: a game of not stepping on the clean tiles
      M.a0z += (0.35 + s * 0.2) * k;
      M.a1z += (0.35 + s * 0.2) * k;
      M.a0e -= 0.3 * k;
      M.a1e -= 0.3 * k;
      M.hx += 0.12 * k;
      M.rz += c * 0.05 * k;
      ears(-c * 0.4 * k);
    } },
    suds: { a: 0.8, A: 1.08, d: 0.64, D: 0.42, h: 0.008, n: 0.15, wet: 1, f(k, s, c, u) {
      // skates over the wet floor, leaning into every stroke
      M.rz += c * 0.09 * k;
      M.hz -= c * 0.09 * k;
      M.by += s * 0.2 * k;
      M.rx += 0.1 * k;
      M.hx -= 0.07 * k;
      swing(k, s, 0.75, 0.2, 0.25);
      tail(0, c * 0.5 * k);
    } },
    tilly: { a: 0.68, A: 0.95, d: 0.56, D: 0.38, h: 0.014, q: 0.02, n: 0.3, wet: 1, f(k, s, c, u, st) {
      // along a wall that only she can see: one foot right before the other, the tail straight up
      M.rz += s * 0.05 * k;
      M.bz -= s * 0.09 * k;
      M.hx -= 0.08 * k;
      swing(k, s, 0.3, 0.15);
      tail(0.35 * k, sin(st * 0.5) * 0.3 * k);
    } },
    bristle: { a: 0.5, A: 0.8, D: 0.36, h: 0.02, q: 0.05, n: 0.6, f(k, s, c, u) {
      // trots with the elbows out, all elbows and good will
      swing(k, s, 0.55, 0.9, 0.35);
      M.bz += s * 0.08 * k;
      M.hx += (0.06 + c * 0.05) * k;
      M.by += s * 0.1 * k;
    } },
    marjoram: { a: 0.55, A: 0.82, d: 0.5, h: 0.018, q: 0.03, n: 0.25, up: 0.02, min: 5, f(k, s, c, u, st) {
      // small unhurried steps, paws folded; only the ears say how fast it really goes
      both(k * (1 - u * 0.5), -0.62, -0.02, -1.0);
      M.hx += 0.08 * k;
      M.hz += sin(st * 0.5) * 0.05 * k;
      ears((0.35 + 0.35 * u + c * 0.12) * k);
    } },
    barley: { a: 0.62, A: 0.88, d: 0.58, h: 0.03, q: 0.05, n: 0.35, up: 0.02, min: 4.6, f(k, s, c, u, st) {
      // ambles, paws on a round belly, thinking of soup
      both(k * (1 - u * 0.8), -0.5, 0.06, -0.95);
      M.rz += s * 0.09 * k;
      M.hz += sin(st * 0.5) * 0.09 * k;
      M.bx -= 0.06 * k;
    } },
  };

  // Rain and snow, on top of the walk. o: is an arm needed for something?
  function weather(sky, g, k, s, st, u, free) {
    if (sky === 1) {
      if (g.wet) {
        // lovely weather: chin up, mouth open for a drop
        M.hx -= 0.13 * k;
        M.hz += sin(st * 0.25) * 0.08 * k;
        M.wide += 0.25 * k;
        M.tail += 0.1 * k;
      } else {
        M.rx += 0.05 * k;
        M.hx += 0.13 * k;
        M.hu -= 0.015 * k;
        M.sq -= 0.02 * k;
        if (free) both(k * 0.85, -0.95, -0.2, -1.3 + s * 0.05);
        ears(0.3 * k);
      }
    } else if (sky === 2) {
      if (g.cold) {
        M.hx -= 0.09 * k;
        M.rz += s * 0.03 * k;
        M.wide += 0.25 * k;
      } else {
        // arms a little out: it may be slippery
        M.rx += 0.03 * k;
        M.hx += 0.09 * k;
        M.rz += sin(st * 0.5) * 0.045 * k;
        if (free) {
          M.a0z += (0.32 + sin(st * 0.5) * 0.18) * k;
          M.a1z += (0.32 - sin(st * 0.5) * 0.18) * k;
        }
      }
    }
  }

  // Where a foot is, 1 in front .. -1 behind. q: -.5 .. .5, 0 in the middle of its time on the ground; d: how much of the step that time is.
  let lift = 0; // 0 on the ground, 1 at the top of its way forward
  function plant(q, d) {
    if (abs(q) <= d / 2) return (lift = 0), (-2 * q) / d;
    const f = ((q > 0 ? q : q + 1) - d / 2) / (1 - d);
    lift = sin(PI * f);
    return -cos(PI * f);
  }

  /* R.gone: metres since the last picture, R.pace: metres a second, both from Town.pose; without them a quiet walk on the spot.
     w: how much of a walk it is, 0..1. free: nothing in the hands. */
  Moves.walk = (R, dt, w, o) => {
    const g = WALK[R.walk] || WALK[R.habit] || WALK.you,
      pace = R.pace ?? o.v ?? 1.4,
      gone = R.pace === undefined ? pace * dt : R.gone,
      v = max(pace, 0.02) / R.size,
      u = smooth(2, 4.8, pace),
      free = !o.carry && !o.load && !o.hold && !o.sweep,
      snow = R.sky === 2 && !g.cold,
      rain = R.sky === 1 && !g.wet,
      k = w * (o.carry || o.load ? 0.55 : 1) * (still ? 0.35 : 1),
      foot = R.foot,
      hip = foot ? R.hip - foot[1] * 0.85 : 0, // from the hip down to the middle of the shoe
      leg = foot ? hip * sin(min(1.2, lerp(g.a, g.A || g.a, u) * (R.skirt ? 0.7 : 1) * (snow ? 0.8 : rain ? 0.85 : 1))) : g.side || 0,
      K = (g.K || 0) * (still ? 0.6 : 1),
      d = lerp(g.d || 0.56, g.D || 0.25, u);
    let reach = leg + K,
      rate = reach ? (PI * d * v) / reach : (g.min || 4.8) + u * 4;
    const slow = g.min || 4.8;
    if (reach && rate < slow) (reach *= rate / slow), (rate = slow);
    const st = (R.st = (R.st || 0) + min(rate * (pace > 0.3 ? min(gone / pace, 0.2) : dt), 1.6)),
      p = st / TAU - Math.floor(st / TAU);
    M.st = st;
    R.gone = 0;
    let s = sin(st),
      c = cos(st);
    if (g.hop) {
      // both together: gather, fly, land
      const z = plant(p - 0.5, d);
      s = lift ? lift : -cos((PI * (p - 0.5)) / d);
      c = lift ? -z : 0;
      if (!g.slug) M.y += lift * g.h * w * (still ? 0.5 : 1) * (o.carry || o.load ? 0.6 : 1);
      else M.y += lift * g.h * k;
      M.sq += (lift ? lift * 0.5 : s) * (g.q || 0) * k;
      M.z += (z * reach * K * R.size * w) / (leg + K);
    } else if (g.h) {
      // strolling: up on every straight leg; in a hurry: through the air from one foot to the other
      const a = abs(s),
        e = sin(PI * min(0.45, d)),
        y = lerp(a, max(0, (a - e) / (1 - e)), u);
      M.y += y * g.h * k;
      M.sq += (y - 0.5) * (g.q || 0) * k;
    }
    g.f(k, s, c, u, st, R);
    if (R.sky) weather(R.sky, g, k, s, st, u, free);
    if (!leg) return;
    /* the feet, last: they have to know where the body is */
    const part = leg / (leg + K);
    for (let i = 0; i < 2; i++) {
      let q = p + (g.hop ? (i ? 1 : -1) * (g.off || 0.04) * 0.5 : i * 0.5);
      q -= Math.floor(q);
      const z = plant(q - 0.5, d) * reach * part;
      if (!foot) {
        // the crab: its legs go along with the ground, sideways
        if (i) (M.c1 += z * w), (M.u1 += lift * 0.07 * w);
        else (M.c0 += z * w), (M.u0 += lift * 0.07 * w);
        continue;
      }
      const f = foot[2] * 0.33,
        a = Math.atan2(f, hip) - Math.asin(clamp((f + z) / Math.hypot(hip, f), -0.97, 0.97)), // the leg that puts the shoe there
        x = i ? R.hipX : -R.hipX,
        n = lift * ((g.n ?? 0.6) + 0.5 * u + (snow ? 0.4 : 0)),
        g0 = a - n * 0.35, // the thigh, and the shin with the shoe
        g1 = g0 + n,
        shin = hip - R.knee,
        // how far the hip has to come up for the tilted shoe to stand just on the ground
        low = R.knee * cos(g0) + shin * cos(g1) + f * sin(g1) + Math.hypot(foot[1] * cos(g1), foot[2] * sin(g1)) - hip - foot[1],
        most = min(0.14, R.hip * 0.5),
        y = clamp(low - (max(0, M.y) * (1 - lift)) / (R.size * (1 + M.sq)) - x * M.rz + z * M.rx + lift * (0.045 + 0.03 * u + (g.up || 0) + (snow ? 0.04 : 0)), -most, most);
      if (i) (M.g1 += g0 * w), (M.k1 += n * w), (M.u1 += y * w);
      else (M.g0 += g0 * w), (M.k0 += n * w), (M.u0 += y * w);
    }
  };
  Moves.WALK = WALK;
}
