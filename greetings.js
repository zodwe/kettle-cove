/* How each friend says hello, listens, laughs, is moved and says goodbye. Nobody borrows from anybody else.
   WAYS[id] = { hi, ear, ha, love, bye }, each [seconds, f(u)] with the poses of models.js (Moves); `ear` goes round for as long as you talk.
   `love` is the little scene of a gained heart; what floats up with it is in DRIFT. game.js and life.js ask for them with Greet.play(b, 'hi').
   Lifted arms go out to the side or stay before the chest: all these heads are big. */
const Greet = (() => {
  const { ACTS, NOW: M, arm, env, hump } = Moves,
    { sin, cos, abs, max, floor, PI } = Math,
    calm = matchMedia('(prefers-reduced-motion:reduce)').matches,
    L = (k, x, z, e) => arm(0, k, x, z, e),
    R = (k, x, z, e) => arm(1, k, x, z, e),
    both = (k, x, z, e) => (arm(0, k, x, z, e), arm(1, k, x, z, e)),
    wide = (k) => (M.big = max(M.big, k)),
    on = (u) => smooth(0, 0.35, u),
    // a nod now and then: how often, how deep
    nod = (u, every, deep) => (M.hx += hump(u % every, every * 0.55, every * 0.55 + 0.42) * deep),
    jump = (u, a, b, h) => ((M.y += hump(u, a, b) * h), (M.sq -= (hump(u, a - 0.16, a + 0.04) + hump(u, b - 0.03, b + 0.2)) * 0.09)),
    turnRound = (u, a, b, n = 1) => (M.ry += smooth(a, b, u) * TAU * n);

  const WAYS = {
    /* ---------- the postwoman of the cove: everything by the book, almost ---------- */
    pell: {
      hi: [1.6, (u) => {
        // heels together, a quick salute, and the bag swings on
        const k = env(u, 0.12, 0.26, 0.95, 1.15);
        jump(u, 0.05, 0.26, 0.07);
        L(k, -1.1, 1.7, -1.7);
        M.hx -= k * 0.1;
        M.p1 += sin(u * 9) * 0.22 * env(u, 0.2, 0.3, 0.9, 1.6);
        M.joy += env(u, 0.95, 1, 1.5, 1.6);
      }],
      ear: [6, (u) => {
        // from one foot to the other: there is still post to bring
        const k = on(u), s = sin(u * 4.2);
        M.rz += s * 0.06 * k;
        M.u0 += max(0, s) * 0.05 * k;
        M.u1 += max(0, -s) * 0.05 * k;
        M.p1 += sin(u * 4.2 - 0.6) * 0.14 * k;
        M.a0z += k * 0.25;
        M.a1z += k * 0.25;
        nod(u, 2, 0.2);
      }],
      ha: [1.5, (u) => {
        // the flippers drum on the sides
        const k = env(u, 0, 0.12, 1.2, 1.45), s = abs(sin(u * 17));
        M.a0z += k * (0.2 + s * 0.75);
        M.a1z += k * (0.2 + s * 0.75);
        M.y += s * 0.05 * k;
        M.hx -= k * 0.22;
        M.open += k * (0.5 + s * 0.5);
        M.joy += k;
        M.p1 += sin(u * 17) * 0.16 * k;
      }],
      love: [2.2, (u) => {
        // runs on the spot, arms out, and off the ground
        const run = env(u, 0.05, 0.2, 0.85, 1), s = sin(u * 26);
        M.u0 += max(0, s) * 0.11 * run;
        M.u1 += max(0, -s) * 0.11 * run;
        M.rz += s * 0.05 * run;
        jump(u, 0.98, 1.6, 0.34);
        const f = env(u, 0.9, 1.05, 1.6, 1.95);
        M.a0z += f * (1.35 + sin(u * 30) * 0.3);
        M.a1z += f * (1.35 + sin(u * 30) * 0.3);
        M.bx += run * 0.16;
        M.p1 += f * 0.5;
        M.joy += env(u, 0.1, 0.2, 2.1, 2.2);
        M.open += max(run, f) * 0.8;
      }],
      bye: [1.6, (u) => {
        // pats the bag, up goes one flipper: on we go
        R(env(u, 0.05, 0.2, 0.6, 0.8), -0.7 + sin(u * 20) * 0.12, 0.25, -0.5);
        M.p1 += hump(u, 0.15, 0.4) * 0.16 + hump(u, 0.4, 0.7) * 0.16;
        L(env(u, 0.65, 0.8, 1.4, 1.6), -0.1, 1.85 + sin(u * 15) * 0.22, 0);
        M.joy += env(u, 0.7, 0.8, 1.5, 1.6);
      }],
    },
    /* ---------- the old captain ---------- */
    bram: {
      hi: [1.9, (u) => {
        // two fingers to the peak of the cap, slowly, and the moustache says the rest
        const k = env(u, 0.1, 0.45, 1.15, 1.6);
        R(k, -1.35, 1.35, -1.5);
        M.hx += hump(u, 0.45, 1.2) * 0.16;
        M.p1 += hump(u, 0.8, 1.15) * 0.8 + hump(u, 1.2, 1.55) * 0.6;
        M.e0 -= env(u, 0.6, 0.7, 1, 1.1) * 0.92;
      }],
      ear: [7, (u) => {
        // hands behind the back; hm, says the moustache
        const k = on(u);
        both(k, 0.55, 0.3, -0.75);
        M.bx -= k * 0.05;
        M.rz += sin(u * 1.1) * 0.03 * k;
        M.hz += k * 0.1;
        M.p1 += hump(u % 2.6, 1.2, 1.6) * 0.8;
        nod(u, 2.6, 0.18);
      }],
      ha: [1.9, (u) => {
        // from deep down: the whole coat laughs
        const k = env(u, 0.05, 0.3, 1.5, 1.85), s = sin(u * 11);
        both(k, -0.8, -0.18, -1.05);
        M.sq += s * 0.035 * k;
        M.bx -= k * (0.1 + s * 0.03);
        M.hx -= k * 0.16;
        M.p1 += abs(s) * k;
        M.joy += k;
        M.open += k * (0.6 + s * 0.3);
      }],
      love: [2.6, (u) => {
        // paw on the heart, a bow of the head, and he has something in his eye
        const k = env(u, 0.1, 0.5, 2.1, 2.5), w = env(u, 1.15, 1.35, 1.85, 2.05);
        R(k, -0.95, -0.12, -1.35);
        L(w, -1.5 + sin(u * 15) * 0.07, 0.35, -1.45);
        M.hx += k * 0.2 - w * 0.1;
        M.hz += w * 0.14;
        M.shut += env(u, 0.4, 0.5, 1.9, 2);
        M.sq += hump(u, 0.3, 1.1) * 0.05;
        M.p1 += hump(u, 1.9, 2.4);
        M.joy += env(u, 2, 2.05, 2.5, 2.6);
      }],
      bye: [1.8, (u) => {
        // one slow, wide wave, as from a quay to a ship
        const k = env(u, 0.05, 0.4, 1.4, 1.75);
        R(k, -0.2, 1.85 + sin(u * 5.2) * 0.32, -0.1);
        L(k, 0.45, 0.35, -0.8);
        M.rz -= sin(u * 5.2) * 0.03 * k;
        M.hx -= k * 0.08;
        M.p1 += hump(u, 1.2, 1.6) * 0.7;
      }],
    },
    /* ---------- Thimble, who lives in a teapot ---------- */
    thimble: {
      hi: [1.6, (u) => {
        // the lid is lifted like a hat
        const k = env(u, 0.1, 0.3, 0.9, 1.1);
        M.p1 += k * 0.75;
        M.hu += k * 0.12;
        M.y += hump(u, 0.05, 0.4) * 0.08;
        M.p1 += hump(u, 1.1, 1.3) * 0.15;
        M.a1z += k * 0.4;
        M.joy += env(u, 0.4, 0.5, 1.4, 1.6);
      }],
      ear: [6, (u) => {
        // a bit lower, a bit closer, tapping one claw
        const k = on(u);
        M.y -= k * 0.02;
        M.p2 += sin(u * 1.4) * 0.06 * k;
        M.hu += k * 0.05;
        M.hz += sin(u * 1.4) * 0.16 * k;
        M.a0z += max(0, sin(u * 9)) * 0.22 * k * (u % 3 < 1.2 ? 1 : 0);
        nod(u, 1.7, 0.16);
      }],
      ha: [1.5, (u) => {
        // the lid rattles as on a boiling pot
        const k = env(u, 0, 0.12, 1.2, 1.4);
        M.p1 += k * (0.1 + abs(sin(u * 23)) * 0.17);
        M.p2 += sin(u * 31) * 0.05 * k;
        M.y += abs(sin(u * 11)) * 0.05 * k;
        M.a0z += k * 0.3 * abs(sin(u * 11));
        M.a1z += k * 0.3 * abs(cos(u * 11));
        M.open += k * 0.7;
        M.joy += k;
      }],
      love: [2.3, (u) => {
        // goes red, goes in... and comes out dancing sideways
        const k = env(u, 0.15, 0.32, 0.95, 1.12), d = env(u, 1.1, 1.2, 2, 2.25);
        wide(env(u, 0, 0.06, 0.15, 0.25));
        M.p3 += k;
        M.p1 += hump(u, 1.02, 1.4) * 0.8 + d * abs(sin(u * 12)) * 0.12;
        M.x += sin((u - 1.1) * 6.6) * 0.16 * d;
        M.rz += cos((u - 1.1) * 6.6) * 0.06 * d;
        M.a0z += d * (0.35 + sin(u * 13) * 0.3);
        M.a1z += d * (0.35 - sin(u * 13) * 0.3);
        M.y += abs(sin(u * 12)) * 0.06 * d;
        M.joy += env(u, 1.1, 1.15, 2.2, 2.3);
      }],
      bye: [1.5, (u) => {
        // clack clack, with both claws, backing off a step
        const c = hump(u, 0.15, 0.4) + hump(u, 0.45, 0.7) + hump(u, 0.75, 1);
        M.a0z += c * 0.45;
        M.a1z += c * 0.45;
        M.z -= env(u, 0.1, 0.6, 1.1, 1.5) * 0.07;
        M.p2 += c * 0.05;
        M.p1 += hump(u, 1, 1.25) * 0.2;
        M.joy += env(u, 0.2, 0.3, 1.3, 1.5);
      }],
    },
    /* ---------- a small cloud with an umbrella ---------- */
    nim: {
      hi: [1.8, (u) => {
        // tips the umbrella and bobs up from under it
        const k = env(u, 0.1, 0.4, 1, 1.4);
        M.p1 += k * 0.55;
        M.y += hump(u, 0.3, 1.2) * 0.16;
        M.sq -= hump(u, 0, 0.35) * 0.1;
        M.a0z += k * (0.9 + sin(u * 11) * 0.3);
        M.hz += k * 0.12;
        M.open += k * 0.4;
        M.joy += env(u, 0.7, 0.8, 1.6, 1.8);
      }],
      ear: [7, (u) => {
        // drifts up and down on your words
        const k = on(u);
        M.y += (0.05 + sin(u * 1.7) * 0.05) * k;
        M.rz += sin(u * 0.85) * 0.07 * k;
        M.hz += sin(u * 0.85 + 0.7) * 0.1 * k;
        M.brow += k * 0.4;
        M.p1 += sin(u * 1.7) * 0.06 * k;
        nod(u, 3.2, 0.14);
      }],
      ha: [1.7, (u) => {
        // laughs till it drizzles
        const k = env(u, 0, 0.15, 1.3, 1.6), s = sin(u * 14);
        M.sq += s * 0.06 * k;
        M.y += abs(s) * 0.04 * k;
        M.wide += k * 0.2;
        M.open += k * 0.8;
        M.joy += k;
        M.p2 += env(u, 0.5, 0.6, 1.3, 1.5);
        M.p1 += s * 0.08 * k;
      }],
      love: [2.4, (u) => {
        // swells up like fresh washing and sails round once
        const k = env(u, 0.1, 0.7, 1.7, 2.3);
        M.y += k * 0.24;
        M.sq += k * 0.06 + sin(u * 6) * 0.02 * k;
        M.puff += k * 0.5;
        turnRound(u, 0.45, 1.75);
        M.a0z += k * 1;
        M.p1 += k * 0.35;
        M.shut += env(u, 0.3, 0.4, 1.4, 1.5);
        M.joy += env(u, 1.4, 1.5, 2.3, 2.4);
      }],
      bye: [1.7, (u) => {
        // the umbrella nods: once, twice
        const k = env(u, 0.05, 0.25, 1.3, 1.6);
        M.p1 += (hump(u, 0.15, 0.65) + hump(u, 0.7, 1.2)) * 0.45;
        M.a0z += k * 0.55;
        M.y += k * 0.06;
        M.hz -= k * 0.14;
        M.brow += k * 0.5;
      }],
    },
    /* ---------- the fastest one in the cove ---------- */
    juniper: {
      hi: [1.5, (u) => {
        // both hands at once, up on her toes, bouncing
        const k = env(u, 0.05, 0.18, 1.1, 1.4), s = abs(sin(u * 9));
        M.a0z += k * (1.35 + sin(u * 22) * 0.35);
        M.a1z += k * (1.35 - sin(u * 22) * 0.35);
        M.y += s * 0.1 * k;
        M.ear0 -= s * 0.35 * k;
        M.ear1 -= s * 0.35 * k;
        M.open += k * 0.9;
        M.joy += env(u, 0.35, 0.4, 1.3, 1.5);
      }],
      ear: [5, (u) => {
        // she is listening! she is! only the feet are not
        const k = on(u), s = sin(u * 9.5);
        M.sq += abs(s) * 0.025 * k;
        M.g0 -= max(0, s) * 0.35 * k;
        M.g1 -= max(0, -s) * 0.35 * k;
        both(k, 0.35, 0.45, -0.7);
        M.by += sin(u * 2.4) * 0.16 * k;
        wide(k * 0.35);
        nod(u, 1.2, 0.2);
      }],
      ha: [1.5, (u) => {
        // slaps her knee
        const k = env(u, 0, 0.15, 1.2, 1.45), s = max(0, sin(u * 13));
        M.bx += k * 0.26;
        M.hx -= k * 0.1;
        R(k, -0.75 - s * 0.6, 0.12, -0.15);
        L(k, -0.75, -0.2, -1.1);
        M.g1 -= k * 0.45;
        M.k1 += k * 0.45;
        M.y += s * 0.03;
        M.joy += k;
        M.open += k;
      }],
      love: [2.1, (u) => {
        // three stars: arms and legs wide, turning a little in the air each time
        const f = clamp((u - 0.05) / 0.6, 0, 2.999), n = f % 1, a = u < 1.9 ? hump(n, 0.12, 0.88) : 0;
        M.y += a * 0.25;
        M.sq += (a * 0.7 - hump(n, 0.84, 1)) * 0.1;
        M.a0z += a * 1.7;
        M.a1z += a * 1.7;
        M.g0 -= a * 0.45;
        M.g1 += a * 0.45;
        M.ry += (floor(f) + smooth(0.12, 0.88, n)) * (TAU / 3);
        M.ear0 -= a * 0.5;
        M.ear1 -= a * 0.5;
        M.joy += env(u, 0, 0.05, 2, 2.1);
        M.open += 0.8 * env(u, 0, 0.1, 1.9, 2.1);
      }],
      bye: [1.3, (u) => {
        // ready, steady... looks back over the shoulder
        const k = env(u, 0.05, 0.2, 0.95, 1.25);
        M.bx += k * 0.2;
        L(k, -1.05, 0.2, -1.1);
        R(k, 0.75, 0.25, -1.1);
        M.g0 -= k * 0.5;
        M.g1 += k * 0.4;
        M.k1 += k * 0.5;
        M.hx -= k * 0.2;
        M.sq -= k * 0.05;
        M.e1 -= env(u, 0.45, 0.52, 0.85, 0.92) * 0.92;
      }],
    },
    /* ---------- the seal and his accordion: no free hands, so the box does the talking ---------- */
    marlo: {
      hi: [1.8, (u) => {
        // two chords: ta-daa
        M.p1 += hump(u, 0.05, 0.45) * 0.7 + env(u, 0.5, 0.8, 1.2, 1.6);
        M.bx += hump(u, 0.6, 1.5) * 0.18;
        M.tail += hump(u, 0.6, 1.4) * 0.4;
        M.hz += sin(u * 5) * 0.08;
        M.joy += env(u, 0.55, 0.65, 1.6, 1.8);
      }],
      ear: [7, (u) => {
        // breathes with the bellows, head on one side
        const k = on(u);
        M.p1 += k * (0.2 + sin(u * 1.5) * 0.16);
        M.hz += k * 0.2;
        M.sq += sin(u * 1.5) * 0.015 * k;
        M.shut += u % 5 > 3.6 ? k : 0;
        nod(u, 2.4, 0.13);
      }],
      ha: [1.8, (u) => {
        // ha-ha-ha, says the accordion too
        const k = env(u, 0, 0.12, 1.45, 1.75);
        M.p1 += k * (0.3 + abs(sin(u * 9)) * 0.55);
        M.y += abs(sin(u * 9)) * 0.04 * k;
        M.sq += sin(u * 18) * 0.03 * k;
        M.hx -= k * 0.28;
        M.tail += abs(sin(u * 9)) * 0.5 * k;
        M.open += k * (0.4 + abs(sin(u * 9)) * 0.6);
        M.joy += k;
      }],
      love: [2.6, (u) => {
        // one long, soft note with the nose in the air
        const k = env(u, 0.1, 1.2, 1.9, 2.5);
        M.p1 += k;
        M.hx -= k * 0.42;
        M.bx -= k * 0.08;
        M.hu += k * 0.03;
        M.rz += sin(u * 2.6) * 0.08 * k;
        M.shut += env(u, 0.3, 0.4, 2.1, 2.2);
        M.open += env(u, 0.7, 0.9, 1.8, 2) * 0.5;
        M.tail += k * 0.5;
        M.joy += env(u, 2.15, 2.2, 2.5, 2.6);
      }],
      bye: [1.7, (u) => {
        // the tail waves, the box sighs
        const k = env(u, 0.05, 0.3, 1.3, 1.65);
        M.tail += (0.5 + sin(u * 13) * 0.35) * k;
        M.p1 += env(u, 0.1, 0.5, 0.6, 1.5) * 0.6;
        M.rz += k * 0.06;
        M.hz -= k * 0.16;
        M.e0 -= env(u, 0.7, 0.78, 1.15, 1.25) * 0.92;
      }],
    },
    /* ---------- the heron who lights the lamps ---------- */
    quill: {
      hi: [2, (u) => {
        // one leg back, one wing out, a very deep bow; the lantern stays level
        const k = env(u, 0.1, 0.6, 1.2, 1.8);
        M.bx += k * 0.42;
        M.hx -= k * 0.1;
        M.hu -= k * 0.05;
        M.g1 += k * 0.3;
        M.a1z += k * 1.1;
        M.a1x += k * 0.3;
        M.shut += env(u, 0.6, 0.7, 1.2, 1.3);
        M.p1 += sin(u * 4) * 0.1 * k;
      }],
      ear: [7, (u) => {
        // the neck comes down to your height, first one ear, then the other
        const k = on(u), s = smooth(-0.3, 0.3, sin(u * 0.9)) * 2 - 1;
        M.hu -= k * 0.16;
        M.hf += k * 0.08;
        M.hz += s * 0.24 * k;
        M.hy += s * 0.12 * k;
        M.p1 += sin(u * 1.8) * 0.06 * k;
        nod(u, 3.4, 0.12);
      }],
      ha: [1.6, (u) => {
        // kek-kek-kek: only the beak, and the shoulders
        const k = env(u, 0, 0.1, 1.2, 1.5), s = abs(sin(u * 15));
        M.open += k * s;
        M.hu += k * 0.05;
        M.hx -= k * 0.2;
        M.a0z += k * (0.2 + s * 0.16);
        M.a1z += k * (0.2 + s * 0.16);
        M.sq += s * 0.02 * k;
        M.p1 += sin(u * 15) * 0.16 * k;
        M.joy += k;
      }],
      love: [2.6, (u) => {
        // a crane's dance: wings wide, two light leaps, one leg tucked
        const k = env(u, 0.05, 0.4, 2, 2.5), a = hump(u, 0.4, 0.95) + hump(u, 1.2, 1.8);
        M.a0z += k * (1.05 + a * 0.4);
        M.a1z += k * (1.05 + a * 0.4);
        M.y += a * 0.22;
        M.sq -= (hump(u, 0.22, 0.42) + hump(u, 0.95, 1.2) + hump(u, 1.8, 2)) * 0.06;
        M.g0 -= hump(u, 0.35, 1.05) * 0.7;
        M.k0 += hump(u, 0.35, 1.05) * 1.3;
        M.g1 -= hump(u, 1.15, 1.95) * 0.7;
        M.k1 += hump(u, 1.15, 1.95) * 1.3;
        M.hx -= a * 0.16;
        M.hu += a * 0.05;
        M.p1 += sin(u * 7) * 0.22 * k;
        M.joy += k;
      }],
      bye: [1.7, (u) => {
        // lifts the lantern for you: mind your step
        const k = env(u, 0.1, 0.5, 1.2, 1.6);
        M.hu += k * 0.09;
        M.hx -= k * 0.18;
        M.p1 += sin(u * 8) * 0.26 * k;
        M.a0z += k * (0.45 + sin(u * 8) * 0.12);
        M.shut += env(u, 1.05, 1.1, 1.35, 1.45);
      }],
    },
    /* ---------- the moth, who is shy ---------- */
    hush: {
      hi: [1.8, (u) => {
        // hides behind her wings, and opens them: you!
        const k = env(u, 0, 0.18, 0.6, 0.95);
        M.p1 += k * 0.9;
        M.sq -= k * 0.05;
        M.y += hump(u, 0.75, 1.3) * 0.12;
        M.p2 += env(u, 0.85, 0.95, 1.4, 1.7);
        L(env(u, 0.95, 1.1, 1.5, 1.7), -0.9, 0.75 + sin(u * 20) * 0.14, -1.3);
        M.joy += env(u, 0.95, 1.05, 1.7, 1.8);
      }],
      ear: [7, (u) => {
        // hands folded, feelers turned to you
        const k = on(u);
        both(k, -0.85, -0.12, -1.2);
        M.ear0 += sin(u * 3) * 0.1 * k;
        M.ear1 += cos(u * 3) * 0.1 * k;
        M.hz += sin(u * 0.8) * 0.13 * k;
        M.y += sin(u * 1.6) * 0.03 * k + k * 0.03;
        wide(k * 0.4);
        nod(u, 2.8, 0.1);
      }],
      ha: [1.6, (u) => {
        // without a sound, behind both hands
        const k = env(u, 0, 0.2, 1.2, 1.5);
        both(k, -1.3, 0.02, -1.55);
        M.hx += k * 0.16;
        M.sq += sin(u * 19) * 0.018 * k;
        M.hz += sin(u * 9.5) * 0.06 * k;
        M.p2 += k * 0.35;
        M.joy += k;
      }],
      love: [2.7, (u) => {
        // folds the wings round herself like a hug, and floats
        const k = env(u, 0.1, 0.7, 1.7, 2.1), a = env(u, 1.8, 2.1, 2.4, 2.7);
        M.p1 += k;
        both(k, -0.95, -0.2, -1.4);
        M.y += env(u, 0.4, 1.3, 1.8, 2.6) * 0.26;
        M.rz += sin(u * 3) * 0.08 * k;
        M.shut += env(u, 0.3, 0.45, 1.7, 1.8);
        M.p2 += a;
        M.joy += env(u, 1.8, 1.85, 2.6, 2.7);
      }],
      bye: [1.7, (u) => {
        // only the fingertips; and the wings, a little
        const k = env(u, 0.05, 0.3, 1.3, 1.6);
        R(k, -1.05, 0.55, -1.35 + sin(u * 17) * 0.16);
        M.hx += k * 0.1;
        M.hz -= k * 0.16;
        M.p2 += env(u, 0.8, 0.9, 1.3, 1.5) * 0.6;
        M.y += k * 0.04;
      }],
    },
    /* ---------- the fisher under the big yellow hat ---------- */
    finlo: {
      hi: [1.6, (u) => {
        // casts a line that is not there, and hauls you in
        const back = env(u, 0, 0.18, 0.24, 0.36), out = env(u, 0.3, 0.42, 0.6, 0.75), haul = env(u, 0.65, 0.8, 1.35, 1.55);
        R(back, -1.2, 1.2, -1.2);
        R(out, -1.45, 0.15, -0.05);
        both(haul, -0.95 + sin(u * 17) * 0.22, 0.1, -0.85);
        M.bx += out * 0.14 - haul * 0.12;
        M.tailx += sin(u * 10) * 0.35;
        M.joy += haul;
        M.open += haul * 0.8;
      }],
      ear: [6, (u) => {
        // rolls the pebble in his paws while you talk
        const k = on(u);
        M.q1 += k;
        M.q2 += sin(u * 2.1) * 0.35 * k;
        M.q3 += 0.03 * k;
        for (const i of [0, 1]) arm(i, k, -0.8, 0.06 + (i ? 1 : -1) * sin(u * 2.1) * 0.08, -0.85);
        M.hz += sin(u * 1.05) * 0.1 * k;
        M.tailx += sin(u * 2.6) * 0.3 * k;
        nod(u, 2.2, 0.15);
      }],
      ha: [1.5, (u) => {
        // squeaks, holds his whiskers
        const k = env(u, 0, 0.14, 1.2, 1.45);
        both(k, -1.25, 0.3, -1.45);
        M.rz += sin(u * 14) * 0.07 * k;
        M.y += abs(sin(u * 14)) * 0.05 * k;
        M.joy += k;
        M.open += k * 0.6;
        M.tailx += sin(u * 22) * 0.4 * k;
      }],
      love: [2.3, (u) => {
        // hugs the biggest fish he can think of
        const k = env(u, 0.05, 0.35, 1.9, 2.25), big = env(u, 0.4, 0.8, 1.05, 1.2), hug = env(u, 1.05, 1.25, 1.9, 2.2);
        both(k, -0.95, 0.35 + big * 0.8 - hug * 0.5, -0.4 - hug * 0.75);
        M.hx -= big * 0.14;
        wide(big);
        M.open += big;
        M.rz += sin(u * 9) * 0.09 * hug;
        M.joy += hug;
        M.tailx += sin(u * 13) * 0.45 * k;
        M.y += abs(sin(u * 9)) * 0.05 * hug;
      }],
      bye: [1.5, (u) => {
        // tightens the strap under his chin, and winks
        const k = env(u, 0.05, 0.25, 0.9, 1.2);
        L(k, -1.05, 1.45, -1.55);
        M.hx += hump(u, 0.3, 0.9) * 0.16;
        M.e1 -= env(u, 0.45, 0.52, 0.85, 0.95) * 0.92;
        M.tailx += sin(u * 7) * 0.4;
        M.joy += env(u, 1, 1.05, 1.4, 1.5);
      }],
    },
    /* ---------- the gardener ---------- */
    poppy: {
      hi: [1.7, (u) => {
        // a flower, held out to you
        const k = env(u, 0.1, 0.35, 1.2, 1.6);
        M.q1 += k;
        R(k, -1.35, -0.05, -0.1);
        L(k, 0.3, 0.4, -0.6);
        M.bx += k * 0.12;
        M.hz += k * 0.16;
        M.joy += env(u, 0.35, 0.45, 1.5, 1.7);
        M.sq += hump(u, 0.3, 0.8) * 0.04;
      }],
      ear: [6, (u) => {
        // dries her paws on the dungarees, and looks up at you
        const k = on(u), w = u % 6 < 2.4 ? 1 : 0;
        both(k, -0.55 + sin(u * 7) * 0.12 * w, 0.02, -0.75);
        M.hx -= k * 0.06;
        M.hz -= sin(u * 1.2) * 0.12 * k;
        M.rz += sin(u * 1.2) * 0.025 * k;
        nod(u, 2.1, 0.17);
      }],
      ha: [1.5, (u) => {
        // every prickle shakes
        const k = env(u, 0, 0.12, 1.1, 1.4);
        M.ry += sin(u * 27) * 0.09 * k;
        M.sq -= k * 0.05;
        M.bx += k * 0.1;
        L(k, -0.8, -0.2, -1.15);
        R(k, -0.8, -0.2, -1.15);
        M.joy += k;
        M.open += k * 0.6;
      }],
      love: [2.5, (u) => {
        // grows like a seedling: small, smaller... and up, with leaves
        const d = env(u, 0.05, 0.4, 0.7, 1.15), g = env(u, 0.8, 1.4, 1.95, 2.4);
        M.sq += -d * 0.2 + g * 0.09;
        M.bx += d * 0.3 - g * 0.06;
        M.hx += d * 0.35 - g * 0.2;
        both(d, -1.1, -0.1, -1.2);
        both(g, -0.15, 1.5 + sin(u * 7) * 0.12, -0.35);
        M.shut += d > 0.4 ? 1 : 0;
        M.y += hump(u, 1.1, 1.6) * 0.1;
        M.joy += env(u, 1.05, 1.15, 2.4, 2.5);
        M.hz += sin(u * 3.5) * 0.1 * g;
      }],
      bye: [1.5, (u) => {
        // sows a handful after you, for luck
        const k = env(u, 0.05, 0.2, 1.1, 1.4), s = sin(u * 8.5);
        L(k, -0.75, -0.05, -1.15);
        R(k, -0.95, 0.45 + s * 0.45, -0.35);
        M.by += s * 0.1 * k;
        M.joy += env(u, 0.3, 0.4, 1.4, 1.5);
      }],
    },
    /* ---------- the old courier: nothing in a hurry any more ---------- */
    tumble: {
      hi: [2.4, (u) => {
        // the head comes out first; then the hand
        const n = env(u, 0.05, 0.7, 1.7, 2.3), k = env(u, 0.7, 1.2, 1.7, 2.2);
        M.hu += n * 0.09;
        M.hf += n * 0.07;
        R(k, -0.7, 1.05, -1.2 + sin(u * 5) * 0.14);
        M.shut += env(u, 0.35, 0.45, 0.65, 0.75);
        M.joy += env(u, 1.2, 1.3, 2.2, 2.4);
      }],
      ear: [7, (u) => {
        // a hand behind the ear: say that again?
        const k = on(u), e = u % 7 < 4.4 ? env(u % 7, 0.2, 0.8, 3.6, 4.3) : 0;
        L(e, -1.15, 1.1, -1.6);
        R(k, 0.4, 0.3, -0.7);
        M.hz -= e * 0.16;
        M.hf += e * 0.04;
        M.hy += e * 0.18;
        nod(u, 3.5, 0.2);
      }],
      ha: [2, (u) => {
        // heh. heh. heh. Shoulders only
        const k = env(u, 0.05, 0.3, 1.6, 1.95), s = max(0, sin(u * 8));
        M.a0z += s * 0.2 * k;
        M.a1z += s * 0.2 * k;
        M.hu -= s * 0.045 * k;
        M.hx += k * 0.12;
        M.open += s * 0.5 * k;
        M.joy += k;
      }],
      love: [2.8, (u) => {
        // slowly, both hands: come here
        const k = env(u, 0.1, 0.9, 1.9, 2.6), h = env(u, 1.2, 1.6, 2, 2.6);
        both(k, -0.95, 0.85 - h * 0.85, -0.3 - h * 0.85);
        M.hu += k * 0.05 - h * 0.09;
        M.hz += h * 0.18;
        M.rz += sin((u - 1.2) * 4) * 0.05 * h;
        M.shut += h > 0.5 ? 1 : 0;
        M.smile += k * 0.4;
        M.joy += env(u, 2.3, 2.35, 2.7, 2.8);
      }],
      bye: [2, (u) => {
        // taps the cap, and draws his neck in
        const k = env(u, 0.1, 0.5, 1, 1.4);
        L(k, -1.15, 1.3, -1.6);
        M.hx += hump(u, 0.5, 1.1) * 0.12;
        M.hu -= env(u, 1, 1.4, 1.7, 2) * 0.09;
        M.shut += env(u, 1.1, 1.2, 1.6, 1.7);
      }],
    },
    /* ---------- the painter ---------- */
    basil: {
      hi: [1.9, (u) => {
        // a sweep of the arm, as if he were taking off a cape
        const k = env(u, 0.1, 0.4, 1.3, 1.75);
        R(k, -0.5, 1.5 - hump(u, 0.35, 1.3) * 0.9, -0.3);
        L(k, -0.9, -0.15, -1.25);
        M.bx += hump(u, 0.45, 1.4) * 0.34;
        M.by += (hump(u, 0.1, 0.6) - hump(u, 0.5, 1.3)) * 0.16;
        M.g1 += k * 0.35;
        M.tailx += sin(u * 5) * 0.4 * k;
        M.shut += env(u, 0.6, 0.7, 1.1, 1.2);
      }],
      ear: [7, (u) => {
        // measures you against his thumb while you speak
        const k = on(u), m = env(u % 7, 0.5, 1, 3, 3.5);
        R(m, -1.5, 0.05, -0.1);
        L(k, 0.45, 0.45, -0.85);
        M.e0 -= m * 0.92;
        M.hz += m * 0.18 + sin(u * 1.1) * 0.05 * k;
        M.bx -= m * 0.07;
        M.tailx += sin(u * 1.9) * 0.4 * k;
        nod(u, 3.5, 0.12);
      }],
      ha: [1.6, (u) => {
        // throws his head back, hand to the chest
        const k = env(u, 0, 0.16, 1.2, 1.5);
        R(k, -0.9, -0.1, -1.35);
        L(k, 0.3, 0.8, -0.3);
        M.hx -= k * 0.36;
        M.bx -= k * (0.1 + sin(u * 13) * 0.03);
        M.open += k * (0.7 + sin(u * 13) * 0.3);
        M.joy += k;
        M.tail += k * 0.25;
      }],
      love: [2.4, (u) => {
        // paints a big heart in the air, one half with each paw
        const k = env(u, 0.05, 0.3, 1.5, 1.8), p = clamp((u - 0.3) / 1.2, 0, 1) * PI, w = sin(p) * 0.62 + sin(p * 2) * 0.2, h = cos(p) * 0.35 - (p < 0.6 ? 0.12 * (1 - p / 0.6) : 0);
        both(k, -1.3 - h, 0.02 + w, -0.2);
        M.q1 += env(u, 0.05, 0.2, 2, 2.3);
        M.hx -= k * h * 0.4;
        const t = env(u, 1.6, 1.8, 2.2, 2.4);
        both(t, -0.3, 1.4, -0.5);
        M.y += hump(u, 1.65, 2.05) * 0.12;
        M.joy += env(u, 1.6, 1.65, 2.3, 2.4);
        M.tailx += sin(u * 6) * 0.45;
      }],
      bye: [1.6, (u) => {
        // strokes his cheek fur straight, tips the head, winks
        const k = env(u, 0.05, 0.3, 0.9, 1.15);
        R(k, -1.1, 1.4, -1.6);
        M.hz -= hump(u, 0.35, 1.2) * 0.2;
        M.brow += k;
        M.e1 -= env(u, 0.95, 1.02, 1.3, 1.4) * 0.92;
        M.tailx -= env(u, 0.9, 1.1, 1.4, 1.6) * 0.6;
      }],
    },
    /* ---------- the owl who reads the stars ---------- */
    olive: {
      hi: [1.8, (u) => {
        // turns the head on its side, almost upside down, and back
        const k = env(u, 0.1, 0.5, 0.95, 1.35);
        M.hz += k * 0.75;
        wide(k);
        M.a0z += k * 0.5;
        M.a1z += k * 0.5;
        M.ear0 += k * 0.2;
        M.sq += hump(u, 1.2, 1.6) * 0.06;
        M.joy += env(u, 1.3, 1.35, 1.7, 1.8);
      }],
      ear: [7, (u) => {
        // very still, very round eyes; one slow blink
        const k = on(u);
        wide(k);
        M.hz += (smooth(1.5, 2, u % 7) - smooth(4.5, 5, u % 7)) * 0.3 * k;
        M.shut += u % 3.5 > 2.9 && u % 3.5 < 3.2 ? 1 : 0;
        M.a0z -= k * 0.1;
        M.a1z -= k * 0.1;
      }],
      ha: [1.6, (u) => {
        // hoo-hoo: puffs up twice
        const h = hump(u, 0.05, 0.6) + hump(u, 0.65, 1.3), k = env(u, 0, 0.12, 1.2, 1.5);
        M.sq += h * 0.07;
        M.puff += h * 0.6;
        M.a0z += h * 0.55;
        M.a1z += h * 0.55;
        M.hx -= h * 0.12;
        M.open += h * 0.7;
        M.joy += k;
      }],
      love: [2.5, (u) => {
        // wings up, and the whole owl becomes a star; turns slowly
        const k = env(u, 0.1, 0.5, 1.8, 2.4);
        both(k, -0.1, 1.55 + sin(u * 11) * 0.1, 0);
        M.y += env(u, 0.3, 0.8, 1.6, 2.1) * 0.13;
        turnRound(u, 0.5, 1.9);
        M.hx -= k * 0.12;
        wide(env(u, 0.2, 0.35, 0.8, 0.95));
        M.joy += env(u, 0.9, 1, 2.4, 2.5);
      }],
      bye: [1.7, (u) => {
        // turns away; the face stays with you
        const k = env(u, 0.1, 0.5, 1.1, 1.6);
        M.still = 1;
        M.by += k * 0.65;
        M.hy -= k * 0.65;
        M.a1z += k * (0.6 + sin(u * 14) * 0.2);
        M.shut += env(u, 0.75, 0.8, 1, 1.1);
      }],
    },
    /* ---------- the carpenter ---------- */
    burl: {
      hi: [1.7, (u) => {
        // a great big paw, held up flat: here, slap it
        const k = env(u, 0.1, 0.35, 1.2, 1.6), s = hump(u, 0.7, 0.95);
        L(k, -1.2 - s * 0.2, 0.85, -0.55 - s * 0.2);
        M.bx += k * 0.06;
        M.sq -= s * 0.05;
        M.rz += k * 0.05;
        M.joy += env(u, 0.7, 0.75, 1.6, 1.7);
        M.open += env(u, 0.75, 0.8, 1.2, 1.4) * 0.6;
      }],
      ear: [7, (u) => {
        // thumbs in the apron, heavy slow nods
        const k = on(u);
        both(k, -0.35, 0.12, -1.05);
        M.sq += sin(u * 1.3) * 0.015 * k;
        M.rz += sin(u * 0.65) * 0.03 * k;
        nod(u, 2.3, 0.24);
      }],
      ha: [1.9, (u) => {
        // the ground shakes a bit
        const k = env(u, 0.05, 0.25, 1.5, 1.85), s = abs(sin(u * 9));
        both(k, 0.1, 0.62, -0.95);
        M.y += s * 0.045 * k;
        M.sq += (s - 0.5) * 0.09 * k;
        M.hx -= k * 0.24;
        M.open += k;
        M.joy += k;
      }],
      love: [2.4, (u) => {
        // a bear hug; there is only air in it, for now
        const o = env(u, 0.05, 0.45, 0.8, 1.05), h = env(u, 0.8, 1.1, 1.9, 2.3);
        both(o, -0.7, 1.25, -0.15);
        both(h, -1.0, -0.05, -1.2);
        M.bx -= o * 0.1;
        M.bz += sin((u - 0.9) * 6) * 0.1 * h;
        M.hz += h * 0.18;
        M.sq += h * 0.05;
        M.shut += env(u, 1, 1.05, 1.9, 2);
        M.joy += env(u, 0.1, 0.15, 0.95, 1) + env(u, 2, 2.05, 2.3, 2.4);
      }],
      bye: [1.6, (u) => {
        // knocks twice on his own chest: solid
        const k = env(u, 0.05, 0.3, 1, 1.3), s = hump(u, 0.35, 0.55) + hump(u, 0.65, 0.85);
        R(k, -0.95 - s * 0.25, 0.02, -1.35 + s * 0.35);
        M.sq += s * 0.03;
        M.hx += hump(u, 0.9, 1.4) * 0.2;
        M.joy += env(u, 0.95, 1, 1.5, 1.6);
      }],
    },
    /* ---------- the squirrel of the pet shop: thinks of three things at a time ---------- */
    nutmeg: {
      hi: [1.4, (u) => {
        // stop, look, hop closer
        wide(env(u, 0, 0.05, 0.35, 0.45));
        M.tail += env(u, 0, 0.08, 0.9, 1.3) * 0.35;
        jump(u, 0.42, 0.72, 0.14);
        M.z += env(u, 0.42, 0.72, 1, 1.35) * 0.07;
        both(env(u, 0.4, 0.55, 1.1, 1.35), -1.05, 0.1, -1.3 + sin(u * 26) * 0.12);
        M.joy += env(u, 0.6, 0.65, 1.3, 1.4);
      }],
      ear: [5, (u) => {
        // paws together, ears going like flags
        const k = on(u);
        both(k, -1, -0.12, -1.25);
        M.ear0 += sin(u * 11) * 0.16 * k * (u % 2 < 0.6 ? 1 : 0);
        M.ear1 += sin(u * 11) * 0.16 * k * (u % 2 > 1.3 ? 1 : 0);
        M.hz += (floor(u * 0.8) % 2 ? 0.2 : -0.2) * k;
        M.tailx += sin(u * 5) * 0.14 * k;
        nod(u, 1, 0.13);
      }],
      ha: [1.3, (u) => {
        // chatters, shaking from tail to teeth
        const k = env(u, 0, 0.08, 1, 1.25);
        both(k, -0.95, 0.02, -1.35);
        M.open += k * (0.4 + abs(sin(u * 25)) * 0.5);
        M.hx += sin(u * 25) * 0.05 * k;
        M.tailx += sin(u * 30) * 0.16 * k;
        M.y += abs(sin(u * 12.5)) * 0.04 * k;
        M.joy += k;
      }],
      love: [2.2, (u) => {
        // gives the acorn a kiss and holds it out: yours!
        const k = env(u, 0.05, 0.25, 1.8, 2.15), o = env(u, 0.95, 1.2, 1.8, 2.1);
        M.q1 += k;
        both(k, -1.2 + o * 0.05, -0.24 + o * 0.12, -1 + o * 0.7);
        M.hx += env(u, 0.35, 0.5, 0.75, 0.9) * 0.2;
        M.shut += env(u, 0.4, 0.45, 0.8, 0.85);
        M.bx += o * 0.12;
        jump(u, 1.15, 1.5, 0.09);
        M.joy += o;
        M.tailx += sin(u * 15) * 0.12 * o;
      }],
      bye: [1.3, (u) => {
        // turns round once after her own tail, and a flick of the paw
        turnRound(u, 0.05, 0.6, -1);
        M.y += hump(u, 0.05, 0.6) * 0.06;
        L(env(u, 0.6, 0.7, 1.1, 1.3), -0.9, 0.85 + sin(u * 26) * 0.2, -0.9);
        M.joy += env(u, 0.6, 0.65, 1.2, 1.3);
      }],
    },
    /* ---------- the giraffe with the paint pots ---------- */
    swatch: {
      hi: [2, (u) => {
        // the long neck swings down in a curve and up again on the other side
        const k = env(u, 0.05, 0.4, 1.4, 1.9), s = sin(clamp((u - 0.1) / 1.6, 0, 1) * TAU);
        M.bz += s * 0.1 * k;
        M.hz += s * 0.3 * k;
        M.hu -= abs(s) * 0.05;
        M.ear0 += hump(u, 0.3, 0.6) * 0.5;
        M.ear1 += hump(u, 1, 1.3) * 0.5;
        R(env(u, 0.5, 0.7, 1.4, 1.8), -0.95, 0.7, -0.7);
        M.joy += env(u, 0.9, 1, 1.9, 2);
      }],
      ear: [7, (u) => {
        // one ear at a time; the eyes see what colour your words are
        const k = on(u), h = u % 4;
        M.ear0 += env(h, 0.3, 0.6, 1.5, 1.8) * 0.35 * k;
        M.ear1 += env(h, 2.2, 2.5, 3.4, 3.7) * 0.35 * k;
        L(k, -0.7, -0.2, -1.15);
        M.hx -= env(h, 2.2, 2.6, 3.2, 3.6) * 0.14 * k;
        M.hz += (env(h, 0.3, 0.6, 1.5, 1.8) - env(h, 2.2, 2.5, 3.4, 3.7)) * 0.12 * k;
        M.brow += env(h, 2.2, 2.6, 3.2, 3.6) * k;
      }],
      ha: [1.7, (u) => {
        // it takes a while to get all the way up the neck
        const a = env(u, 0, 0.1, 0.5, 0.7), k = env(u, 0.45, 0.6, 1.4, 1.65);
        M.sq += sin(u * 18) * 0.03 * a;
        M.hu += k * abs(sin(u * 12)) * 0.05;
        M.hz += sin(u * 12) * 0.08 * k;
        M.hx -= k * 0.14;
        both(max(a, k), -0.7, -0.05, -0.95);
        M.open += k * 0.7;
        M.joy += k;
      }],
      love: [2.5, (u) => {
        // mixes two colours, claps, and looks what became of it
        const k = env(u, 0.05, 0.3, 0.9, 1.05), c = hump(u, 0.95, 1.2), o = env(u, 1.1, 1.4, 2, 2.45);
        for (const i of [0, 1]) arm(i, k, -1.05 + sin(u * 11 + i * PI) * 0.16, 0.12 + cos(u * 11 + i * PI) * 0.12, -0.7);
        both(c, -1.2, -0.12, -0.75);
        both(o, -0.75, 1, -0.3);
        M.hx += k * 0.24 - o * 0.2;
        M.ear0 += o * sin(u * 14) * 0.2;
        M.ear1 += o * cos(u * 14) * 0.2;
        M.y += hump(u, 1.15, 1.6) * 0.1;
        wide(env(u, 1.1, 1.15, 1.4, 1.5));
        M.joy += env(u, 1.45, 1.5, 2.4, 2.5);
      }],
      bye: [1.7, (u) => {
        // one brushstroke in the air, from low to high
        const k = env(u, 0.05, 0.25, 1.2, 1.6);
        R(k, -0.5 - smooth(0.3, 0.9, u) * 0.4, 0.3 + smooth(0.3, 0.9, u) * 1.1, -0.15);
        M.hz -= k * 0.14;
        M.hx += (hump(u, 0.9, 1.2) + hump(u, 1.2, 1.5)) * 0.1;
        M.joy += env(u, 0.95, 1, 1.6, 1.7);
      }],
    },
    /* ---------- the seamstress ---------- */
    mabel: {
      hi: [1.6, (u) => {
        // a curtsy: skirt out, one foot behind
        const k = env(u, 0.1, 0.35, 0.8, 1.2);
        both(k, 0.05, 0.72, -0.1);
        M.sq -= k * 0.12;
        M.g1 += k * 0.35;
        M.hx += k * 0.18;
        M.hz += k * 0.1;
        M.ear0 += k * 0.45;
        M.shut += env(u, 0.35, 0.42, 0.75, 0.85);
        M.joy += env(u, 0.95, 1, 1.5, 1.6);
      }],
      ear: [6, (u) => {
        // the good ear up, the needle going
        const k = on(u), s = sin(u * 5);
        M.ear0 -= k * 0.15;
        M.ear1 += k * 0.22;
        L(k, -1, -0.02, -1.05);
        R(k, -1.05 - max(0, s) * 0.3, 0.05 + max(0, s) * 0.3, -0.9);
        M.hz -= k * 0.12;
        M.hy += max(0, s) * 0.06 * k;
        nod(u, 2.5, 0.16);
      }],
      ha: [1.5, (u) => {
        // both ears flap; one paw before the mouth
        const k = env(u, 0, 0.14, 1.15, 1.45), s = abs(sin(u * 13));
        R(k, -1.35, 0.05, -1.55);
        L(k, -0.7, -0.15, -1);
        M.ear0 += s * 0.4 * k;
        M.ear1 += s * 0.5 * k;
        M.bz += sin(u * 6.5) * 0.06 * k;
        M.y += s * 0.03 * k;
        M.joy += k;
      }],
      love: [2.4, (u) => {
        // pins on a medal of nothing at all, smooths it, admires it
        const k = env(u, 0.05, 0.3, 0.95, 1.1), s = env(u, 1, 1.15, 1.5, 1.7), o = env(u, 1.55, 1.75, 2.1, 2.4);
        both(k, -1.25, 0, -0.55);
        M.p1 += env(u, 0.1, 0.4, 0.8, 1) * 0.45;
        R(s, -1.1 + sin(u * 16) * 0.14, 0, -0.4);
        M.hx += (k + s) * 0.14;
        both(o, -0.9, -0.1, -1.35);
        M.hz += o * 0.2;
        M.y += hump(u, 1.6, 2) * 0.12;
        M.ear0 += hump(u, 1.6, 2.2) * 0.5;
        M.ear1 += hump(u, 1.7, 2.3) * 0.6;
        M.joy += env(u, 1.5, 1.55, 2.3, 2.4);
      }],
      bye: [1.5, (u) => {
        // straightens a thread on your sleeve, from afar
        const k = env(u, 0.05, 0.25, 0.75, 0.95);
        L(k, -1.35, 0.1, -0.15 + sin(u * 18) * 0.1);
        M.e0 -= k * 0.4;
        M.e1 -= k * 0.4;
        M.bx += k * 0.08;
        M.ear1 += env(u, 0.85, 1, 1.25, 1.5) * 0.7;
        M.hx += hump(u, 0.9, 1.3) * 0.16;
        M.joy += env(u, 0.9, 0.95, 1.4, 1.5);
      }],
    },
    /* ---------- the hairdresser ---------- */
    curtis: {
      hi: [1.8, (u) => {
        // darling! arms wide, on one hip
        const k = env(u, 0.08, 0.3, 1.2, 1.65);
        both(k, -0.55, 1.2, -0.35);
        M.bz += k * 0.1;
        M.rz -= k * 0.04;
        M.hz -= k * 0.18;
        M.brow += k;
        M.open += env(u, 0.1, 0.2, 0.8, 1) * 0.9;
        M.joy += env(u, 0.6, 0.65, 1.7, 1.8);
      }],
      ear: [6, (u) => {
        // no! really? A paw to the cheek
        const k = on(u), o = env(u % 3, 1.5, 1.7, 2.4, 2.7);
        R(k, -0.95, 0.55, -1.7);
        L(k, -0.7, -0.22, -1.15);
        M.hz += k * 0.14;
        wide(o);
        M.open += o * 0.5;
        M.brow += o;
        nod(u, 3, 0.16);
      }],
      ha: [1.6, (u) => {
        // flaps a paw at you: stop it
        const k = env(u, 0, 0.12, 1.2, 1.5);
        R(k, -1.1, 0.35, -0.75 + sin(u * 17) * 0.35);
        L(k, -0.8, -0.2, -1.15);
        M.hy += k * 0.25;
        M.hz += k * 0.16;
        M.sq += sin(u * 17) * 0.018 * k;
        M.joy += k;
        M.open += k * 0.7;
      }],
      love: [2.4, (u) => {
        // a kiss with both paws: mwah
        const k = env(u, 0.1, 0.35, 0.7, 0.85), o = env(u, 0.75, 0.95, 1.8, 2.3);
        both(k, -1.35, 0.02, -1.5);
        both(o, -1, 0.95, -0.25);
        M.shut += env(u, 0.25, 0.3, 0.75, 0.8);
        M.hx += k * 0.1 - o * 0.16;
        M.smile -= k * 0.6;
        M.bx -= o * 0.08;
        M.y += hump(u, 0.8, 1.2) * 0.1;
        M.ry += sin(clamp((u - 0.9) / 1.2, 0, 1) * TAU) * 0.2;
        M.joy += env(u, 0.85, 0.9, 2.3, 2.4);
      }],
      bye: [1.6, (u) => {
        // toodle-oo, fingers over the shoulder
        const k = env(u, 0.05, 0.3, 1.2, 1.5);
        L(k, -0.75, 0.95, -1.35 + sin(u * 19) * 0.14);
        M.by -= k * 0.3;
        M.hy += k * 0.35;
        M.hz += k * 0.12;
        M.e0 -= env(u, 0.6, 0.67, 1, 1.1) * 0.92;
      }],
    },
    /* ---------- the pig of the bank ---------- */
    penny: {
      hi: [1.6, (u) => {
        // the very small top hat, a very correct nod; the coin winks
        const k = env(u, 0.08, 0.28, 0.85, 1.15);
        R(k, -1.1, 1.3, -1.5);
        L(k, -0.5, -0.1, -1.3);
        M.hx += hump(u, 0.35, 0.95) * 0.2;
        M.ear0 += hump(u, 0.8, 1.1) * 0.35;
        M.ear1 += hump(u, 0.9, 1.2) * 0.35;
        M.joy += env(u, 0.95, 1, 1.5, 1.6);
      }],
      ear: [7, (u) => {
        // adds it all up on the fingers
        const k = on(u), s = floor(u * 1.4) % 4;
        L(k, -1.1, 0, -1);
        R(k, -1.15 + hump((u * 1.4) % 1, 0, 0.5) * 0.25, 0.06 - s * 0.05, -0.95);
        M.hx += k * 0.1;
        M.hy += (s - 1.5) * 0.05 * k;
        nod(u, 2.86, 0.18);
      }],
      ha: [1.5, (u) => {
        // snorts; and is a little ashamed
        const k = env(u, 0, 0.1, 0.75, 0.9), a = env(u, 0.85, 1, 1.3, 1.5);
        M.hx -= k * (0.2 + sin(u * 21) * 0.08);
        M.y += abs(sin(u * 21)) * 0.04 * k;
        M.open += k * 0.9;
        M.joy += k;
        both(a, -1.3, 0.05, -1.55);
        wide(a);
        M.hx += a * 0.12;
        M.ear0 += a * 0.3;
        M.ear1 += a * 0.3;
      }],
      love: [2.3, (u) => {
        // the coin goes up, twice as high as ever, and lands on the heart
        const f = clamp((u - 0.25) / 1, 0, 1), k = env(u, 0.05, 0.2, 1.8, 2.2);
        R(k, -1.2 - hump(u, 0.15, 0.4) * 0.5, 0.05, -0.5);
        M.p2 += env(u, 0.05, 0.2, 1.25, 1.4);
        M.p1 += sin(f * PI) * 1.25;
        M.hx -= hump(u, 0.25, 1.25) * 0.36;
        wide(hump(u, 0.3, 1.2));
        both(env(u, 1.25, 1.45, 1.95, 2.25), -0.92, -0.12, -1.35);
        M.hz += sin(u * 7) * 0.12 * env(u, 1.3, 1.5, 1.95, 2.2);
        jump(u, 1.4, 1.75, 0.08);
        M.joy += env(u, 1.3, 1.35, 2.2, 2.3);
        M.tailx += sin(u * 20) * 0.3;
      }],
      bye: [1.5, (u) => {
        // a pat on the waistcoat, chin up: a pleasure doing business
        const k = env(u, 0.05, 0.25, 0.9, 1.2);
        R(k, -0.8 + sin(u * 13) * 0.1, -0.05, -1.05);
        M.hx -= k * 0.14;
        M.hx += hump(u, 0.75, 1.2) * 0.3;
        M.tailx += sin(u * 14) * 0.25;
        M.shut += env(u, 0.7, 0.75, 1.1, 1.2);
      }],
    },
    /* ---------- the red panda who wraps presents ---------- */
    truffle: {
      hi: [1.7, (u) => {
        // both arms straight up, the way red pandas do
        const k = env(u, 0.08, 0.28, 1, 1.35);
        both(k, -0.25, 2, -0.35);
        M.sq += k * 0.06;
        M.y += hump(u, 0.1, 0.4) * 0.06;
        M.hx -= k * 0.08;
        wide(env(u, 0.1, 0.2, 0.7, 0.8));
        M.tailx += sin(u * 9) * 0.25 * k;
        M.joy += env(u, 0.8, 0.85, 1.6, 1.7);
      }],
      ear: [6, (u) => {
        // twists a ribbon round one finger
        const k = on(u), a = u * 6;
        L(k, -1, -0.02, -1);
        R(k, -1.05 + sin(a) * 0.12, 0.08 + cos(a) * 0.1, -0.95);
        M.hz += sin(u * 0.9) * 0.2 * k;
        M.tailx += sin(u * 1.8) * 0.35 * k;
        nod(u, 1.9, 0.12);
      }],
      ha: [1.5, (u) => {
        // hides the giggle in both paws, and the tail tells on it
        const k = env(u, 0, 0.16, 1.15, 1.45);
        both(k, -1.4, 0.1, -1.5);
        M.hz += sin(u * 12) * 0.1 * k;
        M.sq += sin(u * 24) * 0.015 * k;
        M.tailx += sin(u * 18) * 0.45 * k;
        M.joy += k;
      }],
      love: [2.4, (u) => {
        // there is a parcel, it is hugged, and it hops along
        const k = env(u, 0.05, 0.3, 2, 2.3), h = env(u, 0.35, 0.55, 0.95, 1.1);
        M.p1 += k;
        both(k, -1.05, 0.12 - h * 0.12, -0.55 - h * 0.2);
        M.hz += h * 0.22;
        M.shut += env(u, 0.4, 0.45, 0.95, 1);
        jump(u, 1.15, 1.5, 0.12);
        jump(u, 1.6, 1.95, 0.12);
        M.hx -= env(u, 1.1, 1.2, 1.9, 2.1) * 0.12;
        M.tailx += sin(u * 12) * 0.35 * k;
        M.joy += env(u, 1.02, 1.08, 2.3, 2.4);
        M.open += env(u, 1.1, 1.2, 1.9, 2.1) * 0.6;
      }],
      bye: [1.5, (u) => {
        // ties a bow in the air: done
        const k = env(u, 0.05, 0.2, 0.6, 0.75), o = env(u, 0.6, 0.72, 1.05, 1.35);
        for (const i of [0, 1]) arm(i, k, -1.15 + sin(u * 20 + i * PI) * 0.14, 0, -0.75);
        both(o, -1, 0.55, -0.45);
        M.hz -= o * 0.18;
        M.joy += env(u, 0.65, 0.7, 1.4, 1.5);
        M.tailx += sin(u * 8) * 0.25;
      }],
    },
    /* ---------- the badger with the headphones ---------- */
    rusty: {
      hi: [1.6, (u) => {
        // one headphone off: hm? oh, you!
        const k = env(u, 0.05, 0.25, 0.75, 1);
        L(k, -0.95, 1.4, -1.6);
        M.hy += env(u, 0.1, 0.25, 0.6, 0.8) * 0.3;
        M.hz += k * 0.14;
        M.brow += k;
        R(env(u, 0.7, 0.85, 1.25, 1.5), -0.85, 0.8, -1.1 + sin(u * 16) * 0.15);
        M.joy += env(u, 0.7, 0.75, 1.5, 1.6);
      }],
      ear: [6, (u) => {
        // the paws look for something in the pockets, all by themselves
        const k = on(u), s = floor(u * 0.7) % 2;
        arm(s, k, -0.5 + sin(u * 14) * 0.08, 0.06, -0.85);
        arm(1 - s, k, -0.3, 0.22, -0.6);
        M.bz += (s ? -0.05 : 0.05) * k;
        M.hz += sin(u * 1.3) * 0.1 * k;
        nod(u, 2, 0.18);
      }],
      ha: [1.6, (u) => {
        // nods it out, a paw on the hat so that it stays
        const k = env(u, 0, 0.15, 1.2, 1.5), s = sin(u * 12);
        R(k, -0.95, 1.45, -1.5);
        M.hx += s * 0.09 * k;
        M.bx += k * 0.08;
        M.sq += s * 0.025 * k;
        M.a0z += abs(s) * 0.25 * k;
        M.open += k * 0.7;
        M.joy += k;
      }],
      love: [2.5, (u) => {
        // beep... beep. beep beep! There is treasure right here
        const n = u < 1.1 ? sin(u * (6 + u * 9)) : 0, k = env(u, 0, 0.15, 1, 1.15), o = env(u, 1.15, 1.35, 2.1, 2.45);
        arm(1, k, -0.95 + n * 0.14, 0.1, -0.35);
        arm(0, k, -0.95 + n * 0.14, 0.1, -0.35);
        M.hx += k * 0.22;
        M.bx += k * 0.12;
        M.q1 += o;
        R(o, -1.75, 0.5, -0.45);
        L(o, -0.9, -0.1, -1.35);
        M.q2 += u * 3 * o;
        jump(u, 1.2, 1.6, 0.16);
        wide(env(u, 1.05, 1.1, 1.4, 1.5));
        M.joy += env(u, 1.5, 1.55, 2.4, 2.5);
      }],
      bye: [1.4, (u) => {
        // two fingers from the brim: good hunting
        const k = env(u, 0.05, 0.22, 0.45, 0.6), o = env(u, 0.45, 0.6, 0.95, 1.3);
        R(k, -1, 1.35, -1.6);
        R(o, -0.95, 0.9, -0.35);
        M.hz -= max(k, o) * 0.12;
        M.e0 -= env(u, 0.5, 0.56, 0.9, 1) * 0.92;
        M.open += o * 0.4;
      }],
    },
    /* ---------- the chameleon with the camera ---------- */
    iris: {
      hi: [1.8, (u) => {
        // nobody here... oh, there she was all along
        const f = env(u, 0, 0.05, 0.55, 0.65);
        both(f, -0.3, 1.1, -0.9);
        M.rz += f * 0.08;
        M.still = f > 0.1 ? 1 : 0;
        jump(u, 0.62, 0.95, 0.08);
        L(env(u, 0.7, 0.85, 1.4, 1.7), -1.05, 0.6 + sin(u * 9) * 0.16, -0.75);
        M.tailx += sin(u * 7) * 0.3 * smooth(0.6, 0.8, u);
        M.joy += env(u, 0.8, 0.85, 1.7, 1.8);
      }],
      ear: [7, (u) => {
        // one eye on you, and one on everything else
        const k = on(u), e = u % 3.5;
        M.e1 -= env(e, 0.4, 0.5, 1.6, 1.7) * 0.45 * k;
        M.e0 -= env(e, 2.1, 2.2, 3.1, 3.2) * 0.45 * k;
        both(k, -0.75, 0.02, -0.95);
        M.hz += (env(e, 0.4, 0.8, 1.5, 1.9) - env(e, 2.1, 2.5, 3.1, 3.5)) * 0.16 * k;
        M.tailx += sin(u * 1.2) * 0.3 * k;
        M.bx += k * 0.05;
      }],
      ha: [1.5, (u) => {
        // the crest bobs, the elbows go like wings
        const k = env(u, 0, 0.14, 1.15, 1.45), s = sin(u * 14);
        both(k, 0.1, 0.65 + s * 0.22, -1.3);
        M.hx += (s * 0.07 - 0.12) * k;
        M.tailx += s * 0.35 * k;
        M.rz += sin(u * 7) * 0.05 * k;
        M.open += k * 0.7;
        M.joy += k;
      }],
      love: [2.4, (u) => {
        // click, from the left; click, from the right; this one stays for ever
        const k = env(u, 0.05, 0.22, 1.35, 1.5), s = u < 0.78 ? -1 : 1, c = hump(u, 0.5, 0.66) + hump(u, 1.15, 1.31);
        both(k, -1.4, -0.08, -0.8);
        M.bz += s * k * 0.14;
        M.x += s * k * 0.06;
        M.e0 -= k * 0.85;
        M.sq -= c * 0.09;
        both(env(u, 1.45, 1.65, 2, 2.35), -0.95, -0.14, -1.35);
        M.rz += sin(u * 6) * 0.07 * env(u, 1.5, 1.6, 2, 2.3);
        M.tailx += sin(u * 6) * 0.35;
        M.joy += env(u, 1.45, 1.5, 2.3, 2.4);
      }],
      bye: [1.5, (u) => {
        // a little step back, as if to fit you in, and a nod
        const k = env(u, 0.05, 0.3, 1, 1.4);
        M.z -= k * 0.08;
        M.hz += k * 0.2;
        R(k, -0.95, 0.4, -1.1 + (u > 0.4 && u < 0.7 ? 0.3 : 0));
        M.e1 -= env(u, 0.4, 0.46, 0.75, 0.85) * 0.92;
        M.tailx += k * 0.5;
        M.joy += env(u, 0.9, 0.95, 1.4, 1.5);
      }],
    },
    /* ---------- the singer ---------- */
    rory: {
      hi: [1.7, (u) => {
        // a nod that starts at the fringe, and one finger up
        const k = env(u, 0.1, 0.3, 1.1, 1.5);
        M.hx += (hump(u, 0.05, 0.4) * 0.3 - hump(u, 0.35, 0.8) * 0.28);
        R(k, -0.7, 1.05, -1.15);
        L(k, 0.35, 0.35, -0.6);
        M.rz += k * 0.04;
        M.smile += k * 0.4;
        M.joy += env(u, 0.6, 0.65, 1.6, 1.7);
      }],
      ear: [6.4, (u) => {
        // finds the beat in what you say
        const k = on(u), s = sin(u * 5.9);
        M.hx += s * 0.06 * k;
        M.u1 += max(0, s) * 0.045 * k;
        L(k, -0.55 + max(0, s) * 0.1, 0.02, -0.65);
        R(k, 0.3, 0.3, -0.7);
        M.hz += sin(u * 1.5) * 0.12 * k;
        M.shut += u % 6.4 > 4.6 && u % 6.4 < 5.8 ? 1 : 0;
      }],
      ha: [1.7, (u) => {
        // shakes the mane, bent double
        const k = env(u, 0.02, 0.25, 1.3, 1.6);
        M.bx += k * 0.28;
        M.hz += sin(u * 13) * 0.18 * k;
        both(k, -0.8, -0.1, -0.95);
        M.sq += sin(u * 13) * 0.02 * k;
        M.open += k;
        M.joy += k;
      }],
      love: [2.5, (u) => {
        // one chord, let it ring, a hand on the strings
        const k = env(u, 0.05, 0.3, 2, 2.4), s = hump(u, 0.35, 0.65);
        M.p1 += k;
        L(k, -0.92 + (u < 0.5 ? -s : s) * 0.3, 0.02, -1.02);
        R(k, -0.98, 0.42, -0.78);
        M.sq -= s * 0.05;
        M.hx -= env(u, 0.55, 0.8, 1.8, 2.2) * 0.26;
        M.rz += sin((u - 0.5) * 3) * 0.07 * env(u, 0.5, 0.8, 1.9, 2.3);
        M.shut += env(u, 0.5, 0.55, 1.9, 1.95);
        M.joy += env(u, 1.95, 2, 2.4, 2.5);
      }],
      bye: [1.5, (u) => {
        // a last strum on a guitar that is not there, and points at you
        const k = env(u, 0.05, 0.2, 0.55, 0.7), o = env(u, 0.6, 0.72, 1.1, 1.4);
        L(k, -0.7 + sin(u * 15) * 0.22, 0.02, -0.95);
        R(k, -0.95, 0.5, -0.8);
        L(o, -1.4, 0.05, -0.05);
        M.rz -= o * 0.05;
        M.e1 -= env(u, 0.65, 0.7, 1, 1.1) * 0.92;
        M.open += o * 0.5;
      }],
    },
  };

  // what rises with a gained heart, besides the heart itself: [what, two colours, how many]
  const DRIFT = {
    pell: ['puff', '#ffffff', '#cfe6f6', 7], bram: ['bubble', '#dff6ff', '#ffffff', 6], thimble: ['puff', '#ffffff', '#f6e6d2', 7], nim: ['drop', '#8fd6f2', '#ffd24d', 7],
    juniper: ['spark', '#ffd24d', '#ff8a5c', 9], marlo: ['note', '#ff8b9f', '#ffffff', 5], quill: ['glow', '#ffd98a', '#fff3b0', 6], hush: ['glow', '#d9c4ff', '#fff3b0', 7],
    finlo: ['bubble', '#bfeeff', '#ffffff', 7], poppy: ['puff', '#ff9fc2', '#ffe27a', 7], tumble: ['spark', '#c9f0a8', '#fff3b0', 5], basil: ['puff', '#ff8b5c', '#7fc0f0', 8],
    olive: ['spark', '#fff3b0', '#c9b4ff', 8], burl: ['puff', '#f0d09a', '#d9a86a', 7], nutmeg: ['spark', '#ffb46a', '#ffe27a', 6], swatch: ['bubble', '#ff9fc2', '#8fd6cf', 8],
    mabel: ['spark', '#e0b4ff', '#ffffff', 6], curtis: ['puff', '#ff9fbd', '#8fe0d8', 7], penny: ['spark', '#ffcf4a', '#fff3b0', 8], truffle: ['flake', '#8fd0bd', '#ff8fa8', 7],
    rusty: ['spark', '#ffcf4a', '#ffffff', 8], iris: ['glow', '#ffffff', '#c4ea9c', 4], rory: ['note', '#ffd24d', '#8fd6cf', 6],
  };

  // On a chair only what is above the table plays along, and nobody spins.
  const legs = ['g0', 'g1', 'k0', 'k1', 'u0', 'u1'],
    was = legs.map(() => 0);
  function seated(f, u) {
    const y = M.y;
    for (let i = 0; i < 6; i++) was[i] = M[legs[i]];
    f(u);
    for (let i = 0; i < 6; i++) M[legs[i]] = was[i];
    M.x = M.ry = 0;
    M.rz *= 0.4;
    M.y = y + clamp(M.y - y, 0, 0.06);
    M.bx = Math.min(M.bx, 0.14);
  }
  // with less motion wished for: the middle of it, held still
  const HELD = { hi: 0.45, ear: 0.2, ha: 0.4, love: 0.55, bye: 0.4 };
  for (const id in WAYS)
    for (const k in WAYS[id]) {
      const [len, f] = WAYS[id][k],
        still = len * HELD[k];
      ACTS['g-' + k + '-' + id] = (u, R) => {
        const v = calm ? still : k === 'ear' ? u : Math.min(u, len);
        R.sat ? seated(f, v) : f(v);
        if (M.open > 0.14 && M.open < 0.75) M.open = M.joy > 0.5 || M.big > 0.5 ? 0.75 : 0; // a mouth half open looks cross
      };
    }

  // hearts and small things around somebody who is happy, let go one after the other
  const RISING = [];
  function drift(b, id) {
    const D = DRIFT[id];
    for (let i = 0; i < D[3]; i++) RISING.push({ b, t: 0.35 + i * 0.13, k: D[0], c: D[1 + (i % 2)], a: i * 2.4 });
    for (let i = 0; i < 3; i++) RISING.push({ b, t: 0.6 + i * 0.32, k: 'heart', c: ['#ff6f86', '#ff9fb0', '#ff6f86'][i], a: i * 2.1 + 1 });
  }
  function tick(dt) {
    for (let i = RISING.length - 1; i >= 0; i--) {
      const r = RISING[i],
        b = r.b;
      if ((r.t -= dt) > 0) continue;
      RISING.splice(i, 1);
      if (!b.act?.startsWith('g-love-')) continue; // something else came up
      const s = b.R.size,
        big = r.k === 'heart',
        q = 0.62 * s;
      Life.puff(r.k, b.x + sin(r.a) * q, b.y + (big ? 1.35 : 0.75) * s + (b.lift || 0), b.z + cos(r.a) * q * 0.7 + 0.1, sin(r.a) * 0.25, big ? 0.55 : 0.42, cos(r.a) * 0.12, big ? 0.17 : r.k === 'note' || r.k === 'flake' ? 0.15 : 0.12, big ? 1.5 : 1.2, r.c, 0, r.k === 'glow' || r.k === 'spark' ? 1 : 0);
    }
  }

  const idOf = (b) => (typeof b?.look === 'string' && WAYS[b.look] ? b.look : null);
  return {
    WAYS,
    DRIFT,
    tick,
    // everybody in their own way; who has none (visitors, staff) does `other`
    play(b, k, other = 'wave', secs) {
      const id = idOf(b);
      if (!id) return other && gesture(b, other, secs), 1.4;
      gesture(b, 'g-' + k + '-' + id, WAYS[id][k][0]);
      if (k === 'love' && !calm) drift(b, id);
      return WAYS[id][k][0];
    },
    // while the two of you talk: whenever nothing else is going on they listen
    listen(b) {
      if (!calm && !b.act && !b.mv && idOf(b)) this.play(b, 'ear');
    },
  };
})();
