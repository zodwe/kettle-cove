/* The ways of each pet: how it walks and runs, how it sleeps, what it does when it is hungry, when it has a moment to itself, when a guest comes in,
   when it leaps, and how it says good morning. No two share a movement. pets.js works out the common pose and adds what stands in N to it.
   Each way is given how much of it to do (0..1), so everything comes and goes softly. No objects are made here: this runs for every picture. */
const PetWays = (() => {
  const { sin, cos, abs, max, min, PI } = Math,
    still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  // tx, tz, ty: the whole body tips forward, rolls, turns, about a point h high; up: it is raised. sq: taller or flatter
  // hx, hy, hz: the head nods, turns, tips; hu, hb, side: it goes up, forward, sideways. ax, ay: the tail; au: its root, along: its length
  // l0, l1: fore legs, l2, l3: hind legs, minus is forward; out: paws apart. stand: does not sit, seat: sits. rise: on its hind legs, pretty: upright on its bottom
  // hide: head in the shell. flat: does not sink down to sleep (it lies some other way)
  // for a face of many pieces (the puppy): ear: laid back, perk: pricked, big: wide eyes, lid: shut, brow: raised and worried, pant: tongue out, jaw: open
  const N = {};
  const zero = () => {
    N.tx = N.tz = N.ty = N.up = N.side = N.sq = N.hx = N.hy = N.hz = N.hu = N.hb = N.ax = N.ay = N.au = N.along = N.l0 = N.l1 = N.l2 = N.l3 = N.out = N.stand = N.seat = N.rise = N.pretty = N.hide = N.flat = N.h = N.ear = N.perk = N.big = N.lid = N.brow = N.pant = N.jaw = 0;
  };
  zero();
  const bump = (a, b, c, d, x) => smooth(a, b, x) * (1 - smooth(c, d, x)),
    paws = (a, b) => ((N.l0 += a), (N.l1 += b)),
    feet = (a, b) => ((N.l2 += a), (N.l3 += b));

  /* walk(w, s, c, run, ph)  w how much, s and c of the step
     nap(k, t, e): e 1 or -1, the side it turns to  own(k, t, u): u goes 0..1 while it lasts  beg(k, t)  meet(k, t, T): T seconds since the guest came in  leap(k, t)  hello(k, t, T) */
  const WAYS = {
    // quick short steps, the head goes back and forth, the tail wriggles
    duck: {
      leap: (k, t) => ((N.tz += sin(t * 34) * 0.14 * k), (N.hx -= 0.3 * k), feet(0.7 * k, 0.7 * k)),
      walk(w, s, c, run, ph) {
        N.ty += s * 0.16 * w;
        N.hb += sin(ph * 2) * 0.035 * w;
        N.hz -= s * 0.13 * w;
        N.ay += sin(ph * 2) * 0.4 * w;
        N.tx += run * 0.24;
        N.hx -= run * 0.2;
      },
      // the bill goes into the feathers of its back
      nap(k, t, e = 1) {
        N.hy += 2.55 * k * e;
        N.hb -= 0.13 * k;
        N.hu -= 0.03 * k;
        N.hx += 0.3 * k;
        N.ay += bump(0, 0.02, 0.05, 0.08, (t * 0.13) % 1) * sin(t * 26) * 0.5 * k;
      },
      // preens a wing, then shakes its tail
      own(k, t, u) {
        const a = k * bump(0, 0.15, 0.6, 0.72, u),
          b = k * bump(0.7, 0.78, 0.92, 1, u);
        N.hy += 1.75 * a;
        N.hx += (0.42 + sin(t * 17) * 0.13) * a;
        N.tz -= 0.09 * a;
        N.ay += sin(t * 30) * 0.8 * b;
        N.ty += sin(t * 30) * 0.07 * b;
      },
      // from one foot to the other, bill in the air
      beg(k, t) {
        const s = sin(t * 9);
        N.tz += s * 0.17 * k;
        N.up += abs(s) * 0.05 * k;
        N.hx -= (0.42 + abs(s) * 0.15) * k;
        N.hz -= s * 0.17 * k;
        feet(max(0, s) * -0.6 * k, max(0, -s) * -0.6 * k);
      },
      // nods and nods and nods
      meet(k, t, T) {
        N.hx += (abs(sin(T * 6)) * 0.62 - 0.22) * k;
        N.hu += abs(cos(T * 6)) * 0.03 * k;
        N.ay += sin(t * 22) * 0.6 * k;
      },
      // neck low, round and round (pets.js runs it), flapping little hops
      hello(k, t) {
        N.up += abs(sin(t * 10)) * 0.09 * k;
        N.tx += 0.16 * k;
        N.hx -= 0.2 * k;
        N.ay += sin(t * 24) * 0.7 * k;
      },
    },
    // trots; in a hurry it gallops, all four in the air
    pup: {
      leap: (k) => ((N.tz += 0.42 * k), (N.ty += 0.3 * k), paws(-1 * k, -1 * k), feet(0.9 * k, 0.9 * k)),
      walk(w, s, c, run) {
        N.hx -= 0.12 * w;
        N.hu += (abs(c) * 0.02 - 0.01) * w;
        N.ax += 0.25 * w;
        N.tx += run * c * 0.13;
        N.hx -= run * c * 0.16;
      },
      // on its side, and now and then it runs in its dream
      nap(k, t, e) {
        const run = bump(0, 0.05, 0.24, 0.32, (t * 0.11) % 1) * k;
        N.flat = k;
        N.h = 0.31;
        N.tz += 1.42 * k * e;
        N.up -= 0.105 * k;
        N.hz -= 0.12 * k * e;
        N.hx += (0.14 + sin(t * 9) * 0.05 * run) * k;
        paws((-0.5 + sin(t * 13) * 0.42 * run) * k, (-0.2 - sin(t * 13) * 0.42 * run) * k);
        feet((0.35 - sin(t * 13) * 0.42 * run) * k, (0.1 + sin(t * 13) * 0.42 * run) * k);
        N.ay += sin(t * 16) * 0.35 * run;
      },
      // what was that? one ear down, then the other, and the tail beats the ground
      own(k, t, u) {
        N.seat = max(N.seat, k);
        N.hz += (bump(0.04, 0.12, 0.42, 0.5, u) - bump(0.5, 0.58, 0.88, 0.96, u)) * 0.46 * k;
        N.hy += (bump(0.04, 0.12, 0.42, 0.5, u) - bump(0.5, 0.58, 0.88, 0.96, u)) * 0.2 * k;
        N.ay += sin(t * 12) * 0.5 * k;
      },
      // Please? Upright, both paws pressed together and pumping; then it only looks, with its head on one side and its eyes as big as they go;
      // then a paw is laid on whoever it is, tap, tap; and then it nearly falls over
      beg(k, t, o) {
        const u = (o.begT ?? t) % 5.6,
          ask = bump(0.1, 0.3, 1.5, 1.7, u) * k,
          look = bump(1.6, 1.85, 2.9, 3.05, u) * k,
          tap = bump(3, 3.2, 4.1, 4.3, u) * k,
          sway = bump(4.2, 4.4, 5.3, 5.6, u) * k,
          pump = sin(u * 15),
          T = sin(max(0, u - 3.2) * 14) * (u < 4 ? 1 : 0);
        N.pretty = max(N.pretty, k);
        paws(-1.05 * k, -1.05 * k);
        paws((-0.2 - pump * 0.3) * ask, (-0.2 - pump * 0.3) * ask);
        N.out -= 0.24 * ask;
        N.up += abs(pump) * 0.014 * ask;
        N.sq += pump * 0.018 * ask;
        N.hx += pump * 0.05 * ask - 0.2 * k;
        N.hz += 0.42 * look - 0.24 * tap;
        N.hb += 0.03 * look;
        paws(0.35 * look, 0.35 * look);
        paws((-0.7 + T * 0.3) * tap, 0.3 * tap);
        N.tx += (0.1 + T * 0.015) * tap;
        const w = sin((u - 4.3) * 7.5);
        N.tz += w * 0.17 * sway;
        N.hz -= w * 0.2 * sway;
        N.out += 0.75 * sway;
        paws(sin(u * 22) * 0.5 * sway, -sin(u * 22) * 0.5 * sway);
        N.ay += sin(t * 14) * (0.5 * k - 0.25 * look);
        N.ear += (0.75 * ask + look) * 0.9 + 0.3 * tap;
        N.perk += 0.9 * tap + sway;
        N.brow += k * (0.55 + 0.45 * look);
        N.big += k * (0.5 + 0.7 * look);
        N.lid = max(N.lid, bump(2.3, 2.36, 2.42, 2.48, u) * k);
        N.jaw += 0.24 * (tap + ask * 0.4 * max(0, pump));
      },
      // waiting on its bottom: from one paw to the other, a look up, a look at the door, and it cannot help panting a little
      wait(k, t, o) {
        if (o.sit < 0.6) return;
        const u = t % 7;
        const s = sin(t * 1.7);
        N.tz += s * 0.022 * k;
        N.hz += (bump(1, 1.2, 2.3, 2.5, u) - bump(4, 4.2, 5, 5.2, u)) * 0.26 * k;
        N.perk += (bump(0.9, 1.05, 2.3, 2.6, u) + bump(3.9, 4.05, 5, 5.3, u)) * 0.9 * k;
        N.brow += bump(1, 1.2, 2.3, 2.5, u) * 0.6 * k;
        N.pant = max(N.pant, bump(2.8, 3, 6.4, 6.8, u) * k);
        const p = bump(5.2, 5.35, 5.5, 5.7, u) * k; // one paw up and down again
        paws(-0.5 * p, 0);
        N.ay += sin(t * 7) * 0.35 * k;
      },
      // the plate is empty. A moment of not moving at all; then the ears sink, the head sinks, all of it sinks; and slowly it looks up again, with those eyes
      gone(T) {
        const stop = bump(0, 0.08, 0.4, 0.6, T),
          sink = bump(0.4, 0.95, 1.3, 1.75, T),
          up = bump(1.3, 1.8, 2.5, 2.8, T);
        N.perk += stop;
        N.big += stop * 0.9 + up * 1.3;
        N.pant = 0;
        N.ear += sink * 1.5 + up * 1.1;
        N.brow += sink * 0.8 + up;
        N.hx += 0.42 * sink - 0.3 * up;
        N.hu -= 0.05 * sink;
        N.sq -= 0.1 * sink + 0.03 * up;
        N.lid = max(N.lid, 0.45 * sink);
        N.hz += 0.22 * up;
        N.ax -= 0.5 * sink;
      },
      /* a bite is coming. T: seconds until (minus) and since it was caught
         It sees it: ears up, bottom wiggling, low before the jump. Snap. Then it chews with its whole head, swallows, licks its nose, and looks up: is there more? */
      eat(T, t) {
        const see = bump(-1.15, -0.95, -0.42, -0.3, T),
          low = bump(-0.62, -0.46, -0.4, -0.3, T),
          fly = bump(-0.34, -0.2, 0.02, 0.2, T),
          land = bump(0.14, 0.22, 0.26, 0.5, T),
          chew = bump(0.32, 0.42, 1.12, 1.25, T),
          gulp = bump(1.2, 1.32, 1.42, 1.6, T),
          lick = bump(1.55, 1.7, 2.1, 2.3, T),
          c = sin(T * 21);
        N.perk += see + fly + lick * 0.4;
        N.big += see * 1.2 + fly + lick * 0.6;
        N.brow += see * 0.5 + lick * 0.8;
        N.ty += sin(T * 34) * 0.09 * see;
        N.hx -= 0.3 * see + 0.35 * fly;
        N.sq -= 0.13 * low + 0.15 * land;
        N.sq += 0.12 * fly;
        N.rise = max(N.rise, 0.55 * fly);
        paws(-1.25 * fly, -0.95 * fly);
        N.jaw += 0.95 * bump(-0.26, -0.12, -0.03, 0.02, T);
        N.hb += 0.05 * bump(-0.14, -0.04, 0.02, 0.12, T);
        N.jaw += max(0, c) * 0.34 * chew;
        N.hx += (0.12 + c * 0.07) * chew;
        N.hz += sin(T * 10.5) * 0.15 * chew;
        N.lid = max(N.lid, chew, gulp);
        N.hu += -0.018 * c * chew + 0.035 * gulp;
        N.hx -= 0.32 * gulp;
        N.sq += 0.05 * gulp;
        N.jaw += (0.22 + sin(T * 13) * 0.12) * lick;
        N.hz -= 0.36 * lick;
        N.hx -= 0.12 * lick;
        N.ay += sin(t * 24) * 0.8 * (chew + gulp + lick);
      },
      // cannot keep its front paws on the floor
      meet(k, t, T) {
        const s = abs(sin(T * 5.5));
        N.stand = max(N.stand, k);
        N.tx -= s * 0.3 * k;
        N.up += s * 0.02 * k;
        paws(-0.5 * s * k, -0.8 * s * k);
        feet(0.3 * s * k, 0.3 * s * k);
        N.ty += sin(t * 15) * 0.12 * k;
        N.ay += sin(t * 15) * 0.8 * k;
      },
      // elbows on the ground, tail in the air: play with me! Then a jump
      hello(k, t, T) {
        const a = k * bump(0, 0.25, 1.7, 1.9, T);
        N.stand = max(N.stand, k);
        N.tx += 0.4 * a;
        N.up -= 0.055 * a;
        paws((-1.75 + sin(t * 9) * 0.06) * a, (-1.75 - sin(t * 9) * 0.06) * a);
        feet(-0.4 * a, -0.4 * a);
        N.hx -= 0.62 * a;
        N.ay += sin(t * 18) * 0.9 * k;
        N.ty += sin(t * 18) * 0.05 * a;
      },
    },
    // one soft paw after the other, the back quite level, the tail a slow flag
    kitten: {
      leap: (k) => ((N.tx -= 0.75 * k), paws(-1.9 * k, -1.9 * k), feet(0.6 * k, 0.6 * k), (N.hx += 0.35 * k)),
      walk(w, s, c, run) {
        N.tz += s * 0.045 * w;
        N.ty += c * 0.05 * w;
        N.hy -= c * 0.05 * w;
        N.ax += (0.2 - run * 0.9) * w;
        N.ay += s * 0.16 * w;
        N.tx += run * c * 0.17;
        N.hx -= run * c * 0.17;
      },
      // rolled up in a ring, the tail round its feet
      nap(k, t, e) {
        N.tz -= 0.12 * k * e;
        N.hy += 1.25 * k * e;
        N.hz += 0.2 * k * e;
        N.hu -= 0.1 * k;
        N.hb -= 0.1 * k;
        N.side += 0.09 * k * e;
        paws(-1.45 * k, -1.45 * k);
        feet(-1.45 * k, -1.45 * k);
        N.ax -= 1.12 * k;
        N.ay -= (1.95 + bump(0, 0.03, 0.05, 0.09, (t * 0.12) % 1) * 0.3) * k * e;
        N.along += 0.35 * k;
      },
      // washes a paw
      own(k, t, u) {
        const a = k * bump(0.05, 0.16, 0.86, 0.96, u);
        N.seat = max(N.seat, k);
        N.l0 -= (1.72 + sin(t * 7) * 0.12) * a;
        N.hx += (0.3 + sin(t * 7) * 0.13) * a;
        N.hy += 0.3 * a;
        N.hz -= 0.16 * a;
      },
      // one paw up, like the lucky cat in a shop window
      beg(k, t) {
        N.seat = max(N.seat, k);
        N.l1 -= (2.25 + sin(t * 5) * 0.42) * k;
        N.hz += 0.2 * k;
        N.hx -= 0.14 * k;
        N.ay += sin(t * 2.4) * 0.35 * k;
      },
      // one look, and then quite somewhere else, chin up. The tip of the tail gives it away
      meet(k, t, T) {
        const a = k * smooth(0.8, 1.15, T);
        N.seat = max(N.seat, k);
        N.hy += 1.05 * a;
        N.hx -= 0.3 * a;
        N.ay += sin(T * 11) * 0.42 * k;
      },
      // round your legs, leaning on them (pets.js leads it), the tail straight up
      hello(k, t) {
        N.tz += 0.2 * k;
        N.ax += 0.3 * k;
        N.hz += 0.26 * k;
        N.ay += sin(t * 5) * 0.12 * k;
      },
    },
    // rolls along like a small bear, toes in; the big tail swings the other way
    panda: {
      leap: (k) => ((N.out += 1.1 * k), paws(-1.2 * k, -1.2 * k), (N.ax += 0.7 * k)),
      walk(w, s, c, run) {
        N.tz += s * 0.12 * w;
        N.ty += s * 0.13 * w;
        N.hy -= s * 0.13 * w;
        N.hu -= 0.045 * w * (1 - run);
        N.hx += 0.1 * w * (1 - run);
        N.ay -= s * 0.42 * w;
        N.ax -= 0.12 * w;
      },
      // on its back, the tail for a blanket, paws in the air
      nap(k, t) {
        const s = sin(t * 0.7);
        N.flat = k;
        N.h = 0.31;
        N.tz += PI * k;
        N.up -= 0.13 * k;
        N.hu -= 0.17 * k;
        N.hx += (1.2 + s * 0.05) * k;
        N.hz += sin(t * 0.33) * 0.2 * k;
        paws((-0.45 + s * 0.16) * k, (-0.3 - s * 0.16) * k);
        feet((0.35 - s * 0.1) * k, (0.45 + s * 0.1) * k);
        N.out += 0.34 * k;
        N.au -= 0.27 * k;
        N.ax += (2.72 + sin(t * 1.5) * 0.03) * k;
      },
      // sits up and rubs its paws
      own(k, t, u) {
        const a = k * bump(0, 0.14, 0.84, 1, u);
        N.pretty = max(N.pretty, a);
        paws((-1.0 + sin(t * 13) * 0.16) * a, (-1.0 - sin(t * 13) * 0.16) * a);
        N.out -= 0.28 * a;
        N.hx += 0.2 * a;
      },
      // stands up, both arms high, to be as big as it can
      beg(k, t) {
        const s = sin(t * 2.6);
        N.rise = max(N.rise, k);
        paws((-2.75 + s * 0.1) * k, (-2.75 - s * 0.1) * k);
        N.out += 0.38 * k;
        N.tz += s * 0.06 * k;
        N.hz -= s * 0.1 * k;
        N.ay += s * 0.3 * k;
      },
      // shy: both paws before its face, and a peek
      meet(k, t, T) {
        const open = bump(1, 1.2, 1.55, 1.75, T) + smooth(2.3, 2.6, T);
        N.pretty = max(N.pretty, k);
        paws(-lerp(2.32, 1.25, min(1, open)) * k, -lerp(2.32, 1.5, min(1, open)) * k);
        N.out -= 0.12 * k;
        N.hx += lerp(0.3, 0, min(1, open)) * k;
        N.hz += 0.14 * open * k;
      },
      // up on its hind legs, wobbles, sits down with a bump, claps
      hello(k, t, T) {
        const a = k * (1 - smooth(1.5, 1.75, T)),
          b = k * smooth(1.5, 1.75, T),
          clap = sin(t * 14);
        N.rise = max(N.rise, a);
        N.pretty = max(N.pretty, b);
        paws((-2.4 + sin(t * 7) * 0.3) * a, (-2.4 - sin(t * 7) * 0.3) * a);
        paws(-1.45 * b, -1.45 * b);
        N.out += 0.55 * a + clap * 0.24 * b;
        N.tz += sin(T * 6) * 0.13 * a;
        N.sq -= bump(1.6, 1.75, 1.8, 2, T) * 0.12 * k;
      },
    },
    // rocks from side to side; in a hurry it drops on its tummy and slides (o.slip)
    penguin: {
      leap: (k) => ((N.tx -= 0.32 * k), (N.sq += 0.06 * k), (N.hx -= 0.35 * k), feet(0.9 * k, 0.9 * k)),
      walk(w, s) {
        N.hz -= s * 0.16 * w;
        N.up += abs(s) * 0.015 * w;
        N.ty += s * 0.1 * w;
      },
      slide(k, t) {
        N.tx += 1.34 * k;
        N.up -= 0.15 * k;
        N.hx -= 1.1 * k;
        N.tz += sin(t * 5) * 0.07 * k;
        feet(sin(t * 15) * 0.5 * k, -sin(t * 15) * 0.5 * k);
      },
      // asleep on its feet: the head sinks, and up again with a start
      nap(k, t) {
        const u = (t * 0.14) % 1,
          a = smooth(0, 0.72, u) * (1 - smooth(0.8, 0.84, u));
        N.hx += 0.36 * a * k;
        N.hb += 0.03 * a * k;
        N.tx += 0.07 * a * k;
        N.tz += (sin(t * 0.8) * 0.05 + bump(0.8, 0.82, 0.86, 0.92, u) * sin(t * 24) * 0.05) * k;
      },
      // stretches, bill to the sky, and shakes itself down
      own(k, t, u) {
        const a = k * bump(0.04, 0.28, 0.5, 0.66, u),
          b = k * bump(0.62, 0.7, 0.86, 0.96, u);
        N.sq += 0.07 * a;
        N.hx -= 0.75 * a;
        N.tz += sin(t * 27) * 0.09 * b;
        N.hz -= sin(t * 27) * 0.16 * b;
      },
      // throws itself down and kicks its feet
      beg(k, t) {
        N.tx += 1.34 * k;
        N.up -= 0.15 * k;
        N.hx -= (1.05 + sin(t * 3) * 0.12) * k;
        N.hz += sin(t * 3) * 0.16 * k;
        feet((0.2 + sin(t * 13) * 0.75) * k, (0.2 - sin(t * 13) * 0.75) * k);
      },
      // one deep bow, like a waiter
      meet(k, t, T) {
        const a = k * bump(0.15, 0.6, 1.35, 1.9, T);
        N.tx += 0.62 * a;
        N.up -= 0.03 * a;
        N.hx += 0.25 * a;
        N.sq += 0.04 * k * (1 - a);
      },
      // tall, bill up, swaying: the song of all penguins
      hello(k, t) {
        N.sq += (0.06 + sin(t * 9) * 0.015) * k;
        N.hx -= 0.6 * k;
        N.tz += sin(t * 4.5) * 0.15 * k;
        N.hz += sin(t * 4.5) * 0.2 * k;
        N.ty += sin(t * 2.2) * 0.25 * k;
      },
    },
    // leg by leg, and the neck pulls the house along
    turtle: {
      leap: (k) => ((N.hb += 0.05 * k), (N.hu += 0.05 * k), (N.tx -= 0.2 * k), (N.sq += 0.03 * k)),
      walk(w, s, c) {
        N.tz += s * 0.07 * w;
        N.ty += c * 0.07 * w;
        N.hb += (s * s * 0.07 - 0.015) * w;
        N.hx -= s * s * 0.1 * w;
        N.ay += s * 0.5 * w;
      },
      // nobody in. Once in a while a nose
      nap(k, t) {
        N.hide = (1 - bump(0, 0.06, 0.13, 0.2, (t * 0.07) % 1) * 0.5) * k;
        N.up -= 0.02 * k;
      },
      // the neck grows long, and it looks at the world, left and right
      own(k, t, u) {
        const a = k * bump(0.02, 0.25, 0.8, 0.98, u);
        N.hu += 0.055 * a;
        N.hx -= 0.18 * a;
        N.hy += sin((u - 0.2) * 9) * 0.75 * a;
      },
      // pushes up in front and opens wide
      beg(k, t) {
        const s = sin(t * 3.2);
        N.tx -= (0.2 + s * 0.05) * k;
        N.up += 0.03 * k;
        N.hx -= (0.25 + s * 0.12) * k;
        N.hu += 0.04 * k;
        N.hb += (0.03 + s * 0.03) * k;
        N.ay += sin(t * 9) * 0.6 * k;
      },
      // in with the head! ... oh, it is only you
      meet(k, t, T) {
        N.hide = max(N.hide, k * bump(0, 0.16, 0.8, 1.7, T));
        N.hx += bump(1.75, 1.9, 2.05, 2.3, T) * 0.35 * k;
      },
      // looks out of the door, and dances: left feet, right feet
      hello(k, t, T) {
        const a = smooth(0.5, 0.9, T) * k;
        N.hide = max(N.hide, k * (1 - smooth(0.35, 0.75, T)));
        N.tz += sin(t * 6.5) * 0.13 * a;
        N.up += abs(sin(t * 6.5)) * 0.025 * a;
        N.hz -= sin(t * 6.5) * 0.3 * a;
        N.hu += 0.045 * a;
        N.ay += sin(t * 13) * 0.6 * a;
      },
    },
    // swims through the air, push and glide
    jelly: {
      leap: (k) => ((N.sq += 0.12 * k), (N.out += 0.7 * k)),
      walk(w, s, c, run, ph) {
        const p = sin(ph * 0.8);
        N.sq += p * 0.11 * w;
        N.up += cos(ph * 0.8) * -0.05 * w;
        N.out += max(0, -p) * 0.32 * w;
        N.ax += (0.45 + p * 0.2) * w;
      },
      // sinks, spreads out like a cushion, rocks as if there were waves
      nap(k, t) {
        N.sq -= (0.17 + sin(t * 0.9) * 0.035) * k;
        N.tz += sin(t * 0.55) * 0.17 * k;
        N.ty += t * 0.12 * k;
        N.out += 0.85 * k;
        N.up += 0.07 * k;
      },
      // plays with its own ribbons
      own(k, t, u) {
        const a = k * bump(0, 0.2, 0.8, 1, u);
        N.ty += smooth(0.1, 0.9, u) * TAU * k;
        N.out += (0.5 + sin(t * 4) * 0.4) * a;
        N.hx += 0.1 * a;
      },
      // turns over: an empty bowl
      beg(k, t) {
        N.h = 0.6;
        N.tx += PI * k;
        N.tz += sin(t * 2.2) * 0.13 * k;
        N.up += 0.08 * k;
        N.out += (0.3 + sin(t * 3) * 0.2) * k;
      },
      // up like a balloon, in quick little pulses
      meet(k, t, T) {
        N.up += (smooth(0, 0.6, T) * 0.22 + sin(T * 9) * 0.025) * k;
        N.sq += sin(T * 9) * 0.1 * k;
        N.out += (0.35 + cos(T * 9) * 0.3) * k;
      },
      // a loop round you (pets.js leads it), up and down like a merry-go-round
      hello(k, t) {
        N.up += (0.24 + sin(t * 5) * 0.16) * k;
        N.tz -= 0.24 * k;
        N.sq += cos(t * 5) * 0.08 * k;
        N.out += 0.4 * k;
      },
    },
  };

  // how the legs take turns: i 0, 1 fore, 2, 3 hind (each right, left)
  const STEP = {
    pup: (i, s, c, ph, run) => lerp(i === 0 || i === 3 ? s : -s, i > 1 ? -c : c, run),
    kitten: (i, s, c, ph, run) => lerp(i === 0 ? s : i === 1 ? -s : i === 2 ? c : -c, i > 1 ? -s : s, run),
    panda: (i, s, c, ph, run) => (i % 2 ? -s : s) * (i > 1 ? 1 : 0.85) + (run && i > 1 ? c * 0.3 * run * (i % 2 ? -1 : 1) : 0),
  };
  const BOB = { duck: 1, pup: 1, kitten: 0.35, panda: 0.6, penguin: 0.6, turtle: 0.4, jelly: 0 }, // how much it bounces at each step
    LEAP = { duck: 0.95, pup: 1, kitten: 1.4, panda: 0.8, penguin: 0.75, turtle: 0.45, jelly: 1.1 }, // how high it jumps
    WAG = { duck: 1.15, pup: 1, kitten: 0.4, panda: 0.55, penguin: 1.3, turtle: 0.8, jelly: 0.5 }, // how quick the tail is
    OWN = { duck: [13, 3.2], pup: [11, 3.4], kitten: [14, 4.4], panda: [17, 3.6], penguin: [15, 3.4], turtle: [19, 6], jelly: [16, 3] }; // every so many seconds something of its own, and how long that takes

  // softly towards what is wanted
  const ease = (a, b, k) => (abs(b - a) < 0.002 ? b : a + (b - a) * k);
  /* fills N for this pet and moment. What pets.js says about it:
     o.beg, o.hail, o.hi  1 while it begs, greets a guest, says good morning; o.begT, o.hailT, o.hiT: since when, in seconds */
  // Room for individual rituals on the way into and out of each sleeping pose.
  function dream(o, t) {
    const { yawn: y, stretch: a, n, side: s, beat } = o.doze,
      nap = o.nap, k = y + a, pulse = bump(0.04, 0.16, 0.27, 0.49, (beat + n * 1.67 + 10) % 5.3) * nap,
      twitch = pulse * sin(t * 18);
    N.lid = max(N.lid, y, a * 0.84);
    N.hz += s * (y * 0.19 + a * 0.11 + twitch * 0.035);
    N.sq += a * 0.08 - y * 0.025;
    if (o.id === 'pup') {
      N.jaw += y * 0.58;
      N.ear += 0.69 * y - twitch * 0.23;
      N.perk += a * 0.52;
      N.hx += -y * 0.42 + a * 0.28;
      N.tx += a * 0.23;
      paws(-0.85 * a, -0.94 * a);
      N.ay += a * sin(t * 16) * 0.54;
    } else if (o.id === 'kitten') {
      // Knead the floor first. Back high, both paws out on waking.
      const paw = sin(t * 15) * y * 0.43;
      paws(-a - 0.4 * y - paw, -a - 0.4 * y + paw);
      N.tx += 0.32 * a;
      N.hx += -0.18 * k;
      N.ax -= 0.68 * a;
      N.ay += 0.26 * twitch;
    } else if (o.id === 'panda') {
      paws(-k * 1.02, -k * 1.25);
      N.hx += y * 0.34 - a * 0.27;
      N.tz += s * 0.24 * k;
      N.l2 += twitch * 0.27;
      N.ay += y * s * 0.7;
    } else if (o.id === 'duck') {
      N.hy += s * 0.63 * y;
      N.hx += -0.55 * a + 0.17 * y;
      N.tx -= a * 0.17;
      N.ay += sin(t * 27) * (a + pulse) * 0.28;
    } else if (o.id === 'penguin') {
      N.hx += y * 0.51 - a * 0.42;
      N.tz += s * (y * 0.13 + a * sin(t * 13) * 0.21);
      N.tx += y * 0.13;
    } else if (o.id === 'turtle') {
      N.hu += 0.087 * a;
      N.hy += s * 0.49 * a;
      N.hx += 0.19 * y - 0.18 * a;
      N.hide = max(0, N.hide - 0.14 * pulse);
    } else {
      N.tz += 0.22 * s * k;
      N.sq -= 0.15 * y;
      N.out += sin(t * 9) * k * 0.48;
      N.up += 0.21 * a + pulse * 0.028;
    }
  }
  // A small bow for every animal, with the weight over the paws (or feet).
  // The cheer that follows depends on the same marks the player will see.
  function bow(o, t) {
    const { bow: b, after: u, count, sign: s, joy, day, i } = o.bowing,
      lift = still ? 0 : joy,
      tilt = o.id === 'pup' || o.id === 'kitten' ? 0.33 : o.id === 'turtle' ? 0.29 : 0.47,
      soft = count === 0 ? 0.72 : count === 1 ? 0.84 : 1,
      wag = sin(u * (count === 0 ? 9 : 18) + i);
    N.tx += b * tilt * soft;
    N.hx += b * 0.34;
    N.lid = max(N.lid, b);
    N.sq -= 0.065 * b;
    if (o.m.four) {
      paws(-0.41 * b, -0.41 * b);
      feet(0.16 * b, 0.16 * b);
      N.ax -= 0.38 * b;
    }
    const nod = sin(u * 8) * lift;
    // A difficult day ends with a head tilt and a small reassuring nod.
    if (count === 0) {
      N.hz += s * 0.31 * lift;
      N.hx += 0.18 * nod;
      N.lid = max(N.lid, max(0, nod));
      N.seat += 0.8 * joy;
    } else if (count === 1) {
      N.hz += s * 0.13 * lift;
      N.l0 -= 1.04 * lift;
      N.out += 0.19 * lift;
      N.tz += 0.15 * s * nod;
    } else {
      N.hx -= 0.23 * lift;
      N.l0 -= 0.67 * lift;
      N.l1 -= 0.38 * lift;
      N.tz += nod * 0.16 * s;
      if (count === 3 && !still) {
        if (o.id !== 'turtle' && (o.id !== 'pup' || (i + day) % 2)) N.ty += s * PI * 2 * smooth(0.02, 0.8, u);
        else N.hy += 0.56 * nod;
      }
    }
    if (o.id === 'pup') {
      N.perk += lift * 0.55;
      N.ear += b * 0.48;
      N.pant += lift * 0.86;
      N.ay += wag * lift * 0.63;
    } else if (o.id === 'kitten') {
      N.ax -= 0.73 * lift;
      N.ay += 0.38 * nod;
      N.l0 -= lift * 0.42;
    } else if (o.id === 'duck') {
      N.ay += 0.53 * wag * lift;
      N.tz += 0.12 * wag * lift;
    } else if (o.id === 'panda') {
      N.ay += 0.53 * nod;
      N.seat += lift * 0.7;
      N.l1 -= 0.82 * lift;
    } else if (o.id === 'turtle') {
      N.hide += b * 0.34;
      N.hu += lift * 0.11;
      N.hy += 0.43 * nod;
    } else if (o.id === 'penguin') N.tz += 0.28 * nod;
    else {
      N.up += 0.12 * nod;
      N.out += (0.86 + 0.14 * wag) * lift;
    }
  }
  function now(o, t, w, run, up, idle) {
    zero();
    const W = WAYS[o.id],
      dt = o.seenT === undefined ? 9 : clamp(t - o.seenT, 0, 0.1),
      k = min(1, dt * 7),
      q = still ? 0.6 : t + o.n; // who wants calm gets the poses without the wriggling
    o.seenT = t;
    o.kb = ease(o.kb || 0, o.beg ? 1 : 0, k);
    o.km = ease(o.km || 0, o.hail > 0 ? 1 : 0, k);
    o.kh = ease(o.kh || 0, o.hi && !still ? 1 : 0, k);
    if (W.slide) {
      o.ks = ease(o.ks || 0, o.slip || (run > 0.55 && sin(t * 0.8 + o.n) > 0) ? 1 : 0, min(1, dt * 6));
      if (o.ks) W.slide(o.ks, t);
      w *= 1 - o.ks;
    }
    if (w) W.walk(w, sin(o.ph), cos(o.ph), run, o.ph);
    if (up) W.leap(up, t);
    // it lies down with its face to whoever looks: the camera stands to the south
    if (!o.doze && !(o.nap > 0.08)) o.curl = sin(o.ry) > 0 ? -1 : 1;
    if (o.nap > 0) {
      // Sometimes the puppy sleeps with chin on paws, the kitten in a loaf.
      // The jelly's slow spin starts over with each night, even after hours of play.
      if (o.doze?.n % 3 === 2 && (o.id === 'pup' || o.id === 'kitten')) {
        const b = o.nap, cat = o.id === 'kitten', side = o.doze.side;
        N.up += b * 0.025;
        N.hx += b * (cat ? 0.14 : 0.27);
        N.hu -= b * (cat ? 0.062 : 0.13);
        N.hy += b * side * (cat ? 0.42 : 0.18);
        N.hz += b * 0.13 * side;
        N.ax -= (cat ? 1.24 : 0.56) * b;
        N.ay -= (cat ? 1.77 : 0.69) * side * b;
        N.along += b * (cat ? 0.4 : 0.12);
        paws(-1.21 * b, -1.32 * b);
        feet(1.29 * b, 1.31 * b);
      } else W.nap(o.nap, o.doze && o.id === 'jelly' ? o.doze.phase : q, o.curl || -1);
    }
    if (o.doze && !still) dream(o, t);
    if (o.bowing) bow(o, t);
    if (o.kb) W.beg(o.kb, q, o);
    if (W.gone && o.gone !== undefined && !still) W.gone(o.gone, q);
    if (W.eat && o.eatT !== undefined && !still) W.eat(o.eatT, q);
    if (W.wait && idle && !o.beg && o.gone === undefined) W.wait(1 - o.kb, q, o);
    if (o.km) W.meet(o.km, q, still ? 1.3 : o.hailT || 0);
    if (o.kh) W.hello(o.kh, q, o.hiT || 0);
    const [every, long] = OWN[o.id],
      u = ((t + o.n * 4.3 + 4) % every) / long; // + 4: never in the first moment, that is its portrait
    o.ko = ease(o.ko || 0, idle && u < 1 && !still && !o.beg && !(o.hail > 0) && o.nap < 0.1 ? 1 : 0, min(1, dt * 5));
    if (o.ko && u < 1) W.own(o.ko * (1 - smooth(0.94, 1, u)), q, u);
    return w;
  }
  return { N, now, STEP, BOB, LEAP, WAG, still };
})();
