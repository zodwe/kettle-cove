/* What each friend and shopkeeper does when nobody asks for anything: two small habits each, and no two people share one.
   HABITS (models.js) has the first; those of the people who had none of their own are here, and everybody's second one (Moves.MORE).
   Each is [seconds, f(u)]. animate() plays them in turn. M.q1, q2 and q3 belong to habits alone: q1 is how much of a small thing is out of its pocket. */
(() => {
  const { NOW: M, OWN, MORE, arm, env, hump } = Moves,
    { sin, cos, abs, max, min, floor } = Math,
    both = (k, x, z, e) => (arm(0, k, x, z, e), arm(1, k, x, z, e)),
    wide = (k) => (M.big = max(M.big, k)),
    out = (o, k) => o.scale.setScalar(k < 0.06 ? 0.001 : k);

  /* ---------- the first habit of those who had borrowed one ---------- */
  Object.assign(HABITS, {
    finlo: [5.2, (u) => {
      // tosses his favourite pebble from paw to paw, once very high, and hugs it
      const k = env(u, 0.1, 0.4, 4.6, 5),
        n = min(5, floor(max(0, u - 0.5) / 0.55)),
        f = clamp((u - 0.5 - n * 0.55) / (n > 4 ? 0.9 : 0.55), 0, 1),
        s = n % 2 ? 1 : -1,
        hug = env(u, 4.15, 4.35, 4.7, 5);
      M.q1 += k;
      M.q2 += lerp(s, -s, smooth(0.08, 0.92, f)) * (1 - hug);
      M.q3 += sin(f * Math.PI) * (n > 4 ? 0.5 : 0.17) + hug * 0.02;
      for (const i of [0, 1]) arm(i, k, -0.78 - ((s > 0) === (i > 0) ? hump(f, 0, 0.3) : hump(f, 0.8, 1)) * 0.25, lerp(0.12, -0.2, hug), -0.72 - hug * 0.4);
      M.hx += k * (0.1 - (n > 4 ? hump(f, 0, 1) * 0.4 : 0));
      M.hy += k * lerp(s, -s, f) * 0.14 * (1 - hug);
      M.tailx += sin(u * 8) * 0.3 * k;
      M.big = max(M.big, n > 4 ? hump(f, 0, 1) : 0);
      M.joy += hug;
    }],
    poppy: [5, (u) => {
      // a flower for her nose: a long sniff, and another; it tickles; atchoo
      const k = env(u, 0.1, 0.45, 4.3, 4.8),
        s = env(u, 0.5, 0.9, 2.5, 2.8);
      M.q1 += k;
      arm(1, k, -1.46 + hump(u, 3.15, 3.9) * 0.6, -0.42, -0.2);
      arm(0, k, -0.7, -0.2, -1);
      M.hx += s * 0.12 - (hump(u, 0.8, 1.6) + hump(u, 1.7, 2.5)) * 0.2;
      M.sq += (hump(u, 0.8, 1.6) + hump(u, 1.7, 2.5)) * 0.045;
      M.shut += env(u, 0.7, 0.8, 2.5, 2.6);
      const t = env(u, 2.6, 3.1, 3.2, 3.3);
      M.hx -= t * 0.34;
      M.open += t * 0.8;
      M.brow += t;
      const a = hump(u, 3.22, 3.8);
      M.hx += a * 0.5;
      M.bx += a * 0.22;
      M.sq -= a * 0.12;
      M.shut += a > 0 ? 1 : 0;
      M.q2 += smooth(3.2, 3.4, u); // there go the petals
      wide(env(u, 3.75, 3.85, 4.2, 4.4));
      M.joy += env(u, 4.3, 4.4, 4.9, 5);
    }],
    tumble: [6.4, (u) => {
      // his watch: held far away, held to the ear, given a little shake; plenty of time
      const k = env(u, 0.1, 0.8, 5.3, 6),
        ear = env(u, 2.2, 2.8, 4, 4.5);
      M.q1 += k;
      arm(1, k, lerp(-1.42, -2.2, ear) + sin(u * 26) * 0.05 * env(u, 3.1, 3.2, 3.6, 3.7), lerp(0.02, 0.62, ear), lerp(-0.12, -1.25, ear));
      arm(0, env(u, 0.5, 1.2, 5, 5.8), 0.5, 0.35, -0.7);
      M.hx += k * (1 - ear) * 0.16;
      M.hu += env(u, 0.8, 1.4, 2, 2.4) * 0.05;
      M.hf += env(u, 0.8, 1.4, 2, 2.4) * 0.05;
      M.e0 -= env(u, 0.8, 1, 2, 2.2) * 0.4;
      M.e1 -= env(u, 0.8, 1, 2, 2.2) * 0.4;
      M.hz += ear * 0.18;
      M.shut += ear > 0.7 ? 1 : 0;
      const n = env(u, 4.6, 4.8, 6, 6.3);
      M.joy += n;
      M.hx += (hump(u, 4.7, 5.2) + hump(u, 5.3, 5.8)) * 0.16;
    }],
    basil: [5.4, (u) => {
      // paints the air: a long line, a loop, dab dab; leans back to look; yes
      const k = env(u, 0.1, 0.4, 3.6, 3.9),
        p = clamp((u - 0.4) / 2.1, 0, 1),
        a = p * TAU * 1.5,
        dab = u > 2.6 && u < 3.5 ? abs(sin((u - 2.6) * 10.5)) : 0,
        see = env(u, 3.6, 3.9, 5, 5.3);
      M.q1 += env(u, 0.05, 0.3, 5, 5.3);
      arm(1, k, -1.5 - sin(a) * 0.42 - dab * 0.12, 0.22 + cos(a) * 0.36, -0.12 - dab * 0.3);
      arm(1, see, -0.85, 0.75, -0.7);
      arm(0, max(k, see), 0.45, 0.45, -0.9);
      M.by += k * cos(a) * 0.12;
      M.bx += k * 0.08 - see * 0.14;
      M.hz += see * sin((u - 3.6) * 3.4) * 0.24;
      M.hx -= k * sin(a) * 0.1;
      M.e0 -= env(u, 3.8, 3.9, 4.5, 4.6) * 0.92;
      M.tail += dab * 0.2;
      M.tailx += k * sin(a) * 0.4;
      M.joy += env(u, 4.6, 4.7, 5.2, 5.4);
    }],
    olive: [5, (u) => {
      // looks behind her, the whole way, without moving her feet; then the other way
      const a = env(u, 0.2, 0.9, 1.7, 2.4),
        b = env(u, 2.3, 3, 3.6, 4.3);
      M.still = 1; // no turning towards you just now
      M.hy += a * 2.5 - b * 2.5;
      M.hu += (a + b) * 0.03;
      wide(max(a, b) * 0.7);
      M.a0z += (hump(u, 0.8, 1.2) + hump(u, 2.9, 3.3)) * 0.35;
      M.a1z += (hump(u, 0.8, 1.2) + hump(u, 2.9, 3.3)) * 0.35;
      M.sq += hump(u, 4.2, 4.7) * 0.07;
      M.shut += env(u, 4.3, 4.4, 4.9, 5);
    }],
    nutmeg: [5.2, (u) => {
      // nibbles an acorn round and round; looks left, looks right; behind the back with it
      const k = env(u, 0.1, 0.35, 3.3, 3.6),
        nib = env(u, 0.4, 0.5, 1.5, 1.6) + env(u, 1.9, 2, 2.5, 2.6),
        spy = env(u, 2.6, 2.7, 4.6, 4.9);
      M.q1 += env(u, 0.1, 0.35, 3.25, 3.5);
      M.q2 += u * 3;
      both(k, -1.18 + sin(u * 31) * 0.04 * nib, -0.28, -0.92);
      M.hx += k * (0.12 + sin(u * 31) * 0.03 * nib) * (1 - spy);
      M.puff += nib;
      M.open += nib * (0.16 + sin(u * 31) * 0.14);
      M.hy += (env(u, 2.7, 2.8, 3.1, 3.2) - env(u, 3.7, 3.8, 4.2, 4.3)) * 0.8;
      both(env(u, 3.4, 3.7, 4.7, 5), 0.6, 0.12, -0.35);
      wide(env(u, 2.65, 2.75, 4.2, 4.3));
      M.ear0 -= spy * 0.3;
      M.ear1 -= spy * 0.3;
      M.tailx += sin(u * 22) * 0.1 * spy;
      M.joy += env(u, 4.35, 4.4, 5, 5.2);
    }],
    swatch: [5.6, (u) => {
      // two cards of colour: this one? or that one? that one!
      const k = env(u, 0.1, 0.5, 4.8, 5.3),
        l = env(u, 0.7, 1, 1.7, 2) + env(u, 2.9, 3.05, 3.25, 3.4),
        r = env(u, 1.8, 2.1, 2.7, 3) + env(u, 3.35, 3.6, 4.8, 5.2);
      M.q1 += k;
      arm(0, k, -1.3 - l * 0.45, 0.2, -0.35);
      arm(1, k, -1.3 - r * 0.45, 0.2, -0.35);
      M.hx += k * 0.34;
      M.hy += (r - l) * 0.34;
      M.hz += (l - r) * 0.12;
      M.brow += l;
      M.browz += l * 0.12;
      M.ear0 += l * 0.25;
      M.ear1 += r * 0.25;
      M.joy += env(u, 3.7, 3.8, 5, 5.3);
      M.y += hump(u, 3.7, 4.15) * 0.1;
    }],
    gran: [5, (u) => {
      // smooths her apron, folds her hands, and is quite content
      const k = env(u, 0.1, 0.4, 1.9, 2.2),
        q = env(u, 1.9, 2.4, 4.3, 4.8),
        s = sin(u * 7);
      both(k, -0.62 - s * 0.12, -0.02, -0.35 + s * 0.15);
      M.hx += k * 0.24;
      M.bx += k * 0.1;
      both(q, -0.68, -0.32, -0.88);
      M.rz += q * sin(u * 2.6) * 0.035;
      M.hz += q * (0.1 + sin(u * 2.6) * 0.05);
      M.joy += env(u, 2.3, 2.4, 4.4, 4.6);
      M.sq += q * hump(u, 2.4, 3.4) * 0.03;
    }],
  });

  /* ---------- and a second one for everybody ---------- */
  Object.assign(MORE, {
    pell: [4, (u) => {
      // heels together, a salute for the post; holds it a little too long, and tips
      const k = env(u, 0.35, 0.55, 2.7, 2.9);
      M.y += hump(u, 0.1, 0.42) * 0.09;
      M.sq += k * 0.05 - hump(u, 0.4, 0.65) * 0.08;
      arm(0, k, -1.1, 1.7, -1.7);
      M.hx -= k * 0.14;
      M.bx -= k * 0.06;
      const w = smooth(1.3, 2.7, u) * (1 - smooth(2.7, 2.95, u));
      M.rz += w * 0.2;
      M.a1z += w * (0.7 + sin(u * 22) * 0.25);
      wide(w > 0.5 ? 1 : 0);
      M.u1 += hump(u, 2.6, 3) * 0.08;
      M.p1 += hump(u, 2.75, 3.4) * 0.3;
      M.joy += env(u, 3, 3.1, 3.9, 4);
    }],
    bram: [5.2, (u) => {
      // still on deck: legs wide, riding a swell nobody else can feel, one paw over the eyes
      const k = env(u, 0.1, 0.7, 4.4, 5),
        s = sin(u * 2.3);
      M.rz += s * 0.085 * k;
      M.bz -= s * 0.1 * k;
      M.hz -= s * 0.05 * k;
      M.u0 += max(0, s) * 0.05 * k;
      M.u1 += max(0, -s) * 0.05 * k;
      arm(1, k, -2.15, 0.5, -1.2);
      arm(0, k, 0.4, 0.42, -0.8);
      M.hy += k * sin(u * 1.2) * 0.5;
      M.e0 -= k * 0.3;
      M.e1 -= k * 0.3;
      M.p1 += hump(u, 4.4, 5);
    }],
    thimble: [4.4, (u) => {
      // sideways three steps, clack clack; sideways back, clack clack
      const go = smooth(0.2, 1.1, u) - smooth(2.2, 3.1, u) * 2 + smooth(3.7, 4.3, u),
        run = hump(u, 0.2, 1.1) + hump(u, 2.2, 3.1) + hump(u, 3.7, 4.3),
        clack = (c) => hump(u, c, c + 0.18) + hump(u, c + 0.26, c + 0.44),
        c = clack(1.3) + clack(3.2);
      M.x += go * 0.2;
      M.g0 += sin(u * 30) * 0.2 * run;
      M.g1 -= sin(u * 30) * 0.2 * run;
      M.rz -= (hump(u, 0.2, 1.1) - hump(u, 2.2, 3.1)) * 0.08;
      M.a0z += c * 0.42;
      M.a1z += c * 0.42;
      M.y += c * 0.04;
      M.p1 += c * 0.16; // the lid hops along
      M.p2 += (hump(u, 0.2, 1.1) - hump(u, 2.2, 3.1)) * 0.07;
      M.joy += env(u, 1.25, 1.3, 1.95, 2.05) + env(u, 3.15, 3.2, 4.2, 4.3);
    }],
    nim: [5, (u) => {
      // hiccups; each one goes up a bit and stays there; cheeks full, breath held... gone
      const h = (a) => smooth(a, a + 0.1, u),
        hic = hump(u, 0.4, 0.7) + hump(u, 1.2, 1.5) + hump(u, 1.8, 2.1),
        held = env(u, 2.3, 2.6, 3.7, 3.85);
      M.y += (h(0.4) + h(1.2) + h(1.8)) * 0.1 * (1 - smooth(3.8, 4.6, u));
      M.sq += hic * 0.1 + held * 0.03;
      M.open += hic;
      wide(max(hic, held * 0.6));
      M.brow += hic;
      M.puff += held;
      M.hx -= held * 0.1;
      M.rz += held * sin(u * 24) * 0.012;
      M.open += env(u, 3.8, 3.9, 4.3, 4.5) * 0.7;
      M.joy += env(u, 4.4, 4.5, 5, 5.1);
    }],
    juniper: [4.2, (u) => {
      // hopscotch where she stands: left, right, both; arms out, ta-dah
      const n = floor(u / 0.5),
        f = (u / 0.5) % 1,
        on = u < 3 ? 1 : 0,
        air = hump(f, 0.1, 0.85) * on,
        two = n % 3 === 2 ? 1 : 0,
        s = n % 3 ? 1 : -1;
      M.y += air * 0.2;
      M.sq += (air * 0.6 - hump(f, 0.8, 1.05)) * 0.1 * on;
      M.a0z += on * (0.7 + air * 0.4);
      M.a1z += on * (0.7 + air * 0.4);
      if (on && !two) {
        M.x += s * 0.07;
        M.rz -= s * 0.06;
        if (s < 0) (M.g1 += 0.35), (M.k1 += 1.5), (M.u1 += 0.05);
        else (M.g0 += 0.35), (M.k0 += 1.5), (M.u0 += 0.05);
      }
      M.ear0 -= air * 0.45;
      M.ear1 -= air * 0.45;
      const t = env(u, 3.05, 3.2, 3.9, 4.1);
      both(t, -0.2, 1.7, -0.1);
      M.hx += on * 0.14 - t * 0.15;
      M.open += t;
      M.joy += t;
    }],
    marlo: [6, (u) => {
      // a ball on the end of his nose, and he does not stop playing
      const k = env(u, 0.2, 0.6, 5.1, 5.5),
        w = sin(u * 4.1) + sin(u * 2.7) * 0.6;
      M.still = 1;
      M.p1 += 0.4 + sin(u * 3.6) * 0.3;
      M.hx -= k * 0.62;
      M.hz += w * 0.07 * k;
      M.rz += w * 0.035 * k;
      M.x += w * 0.03 * k;
      M.q1 += env(u, 0.3, 0.6, 5.2, 5.4);
      M.q2 += w * 0.5 * k;
      M.q3 += hump(u, 2.4, 3.1) * 0.55 + hump(u, 0.3, 0.8) * 0.2; // up, and caught again
      wide(env(u, 2.4, 2.5, 3, 3.1));
      M.tail += abs(sin(u * 4.1)) * 0.3 * k;
      M.shut += u > 3.6 && u < 5 ? 1 : 0;
    }],
    quill: [6, (u) => {
      // opens both wings to the wind, slowly; shakes them out; folds them just so
      const k = env(u, 0.2, 1.6, 3.6, 4.6),
        s = env(u, 2.4, 2.6, 3.2, 3.5);
      M.a0z += k * 1.15 + s * sin(u * 34) * 0.1;
      M.a1z += k * 1.15 + s * cos(u * 34) * 0.1;
      M.a0x += k * 0.25;
      M.a1x += k * 0.25;
      M.bx += k * 0.12;
      M.hx -= k * 0.16;
      M.hu += k * 0.05;
      M.ry += s * sin(u * 30) * 0.05;
      M.shut += env(u, 0.9, 1.1, 3.4, 3.6);
      M.p1 += k * sin(u * 2.6) * 0.14 + s * sin(u * 17) * 0.12;
      M.sq -= hump(u, 4.5, 5) * 0.03;
      M.hz += hump(u, 4.6, 5.8) * 0.12;
    }],
    hush: [5, (u) => {
      // floats up after a light only a moth can see; comes down like a feather
      const k = env(u, 0.3, 1.5, 2.8, 4.2);
      M.sq -= hump(u, 0, 0.35) * 0.07;
      M.y += k * (0.34 + sin(u * 5) * 0.03);
      M.p2 += env(u, 0.2, 0.4, 3.4, 4.1);
      M.rz += sin(u * 2.4) * 0.09 * k;
      M.hx -= k * 0.26;
      both(k, -1.7, 0.35, -0.35);
      M.g0 += k * 0.3;
      M.g1 += k * 0.5;
      wide(k);
      M.open += k * 0.3;
      M.ear0 += k * sin(u * 9) * 0.12;
      M.ear1 += k * cos(u * 9) * 0.12;
      M.sq -= hump(u, 4.1, 4.5) * 0.06;
      M.joy += env(u, 4.2, 4.3, 4.9, 5);
    }],
    burl: [5, (u) => {
      // a little tune on a big round belly: left, right, left, right, faster, and one last pat with both paws
      const k = env(u, 0.15, 0.5, 4, 4.4),
        q = u < 2.2 ? u * 7 : 15.4 + (u - 2.2) * 11,
        on = 1 - smooth(3.3, 3.4, u),
        l = max(0, sin(q)) * on,
        r = max(0, -sin(q)) * on,
        last = hump(u, 3.4, 3.75);
      arm(0, k, -0.45 - (l + last) * 0.42, -0.2, -1.05);
      arm(1, k, -0.45 - (r + last) * 0.42, -0.2, -1.05);
      M.sq += (sin(q * 2) * 0.012 * on - hump(u, 3.72, 3.95) * 0.05) * k;
      M.rz += (l - r) * 0.035 * k;
      M.hz += sin(q / 2) * 0.09 * on * k;
      M.hx += hump(u, 0.3, 1.1) * 0.14; // where is it? there it is
      M.smile += k * 0.3;
      M.joy += env(u, 3.7, 3.8, 4.7, 4.9);
    }],
    curtis: [5, (u) => {
      // the hand mirror: this side, that side, a pat for the curlers; gorgeous
      const k = env(u, 0.1, 0.5, 4.2, 4.7),
        l = env(u, 0.7, 1, 1.6, 1.9),
        r = env(u, 1.7, 2, 2.5, 2.8),
        pat = env(u, 2.6, 2.9, 3.6, 3.9);
      M.still = 1;
      M.q1 += k;
      arm(1, k, -1.4, 0.34, -0.42);
      M.hy += (l - r) * 0.55 - k * 0.1;
      M.hz += (r - l) * 0.12;
      M.hx -= pat * 0.06;
      arm(0, pat, -2.45 + sin(u * 15) * 0.08, 0.75, -0.75);
      M.brow += l + r;
      M.joy += env(u, 3.7, 3.8, 4.8, 5);
      M.bz += env(u, 3.7, 3.9, 4.3, 4.6) * 0.08;
    }],
    rory: [5.6, (u) => {
      // hums a line, loses the words, scratches his head... there they are
      const a = env(u, 0.1, 0.3, 1.5, 1.7),
        b = env(u, 1.6, 1.9, 3.6, 3.8),
        c = env(u, 3.75, 3.85, 5.2, 5.5);
      M.hz += a * sin(u * 6) * 0.13;
      M.rz += a * sin(u * 3) * 0.04;
      M.open += a * (0.3 + sin(u * 12) * 0.25);
      M.shut += a > 0.5 ? 1 : 0;
      arm(0, a, -0.8 + sin(u * 6) * 0.2, 0.5, -0.7);
      arm(1, b, -2.25 + sin(u * 17) * 0.09, 0.72, -0.95);
      M.hx -= b * 0.12;
      M.hz -= b * 0.15;
      M.browz += b * 0.25;
      M.smile -= b * 0.6;
      wide(env(u, 3.75, 3.8, 4.1, 4.3));
      arm(1, c, -2.2, 0.5, -0.2);
      M.y += hump(u, 3.8, 4.25) * 0.13;
      M.open += c * 0.7;
      M.joy += env(u, 4.2, 4.3, 5.4, 5.6);
      M.u0 += c * max(0, sin(u * 12)) * 0.04;
    }],
    iris: [4.8, (u) => {
      // so still for so long... a fly! the head darts after it, up, over and round; it got away
      const at = [[0.3, 0.5, -0.1], [0.9, -0.45, -0.3], [1.35, 0.15, -0.4], [1.9, 0.65, 0.05], [2.5, -0.55, 0.12]];
      M.still = 1;
      let y = 0,
        x = 0;
      for (const [s, a, b] of at) if (u > s) (y = a), (x = b);
      const k = env(u, 0.25, 0.35, 3, 3.2);
      M.hy += y * k;
      M.hx += x * k;
      M.by += y * k * 0.25;
      wide(k);
      M.tailx -= y * k * 0.5;
      const j = hump(u, 2.95, 3.4);
      both(env(u, 2.8, 2.95, 3.4, 3.7), -1.5, -0.12, -0.5); // clap!
      M.y += j * 0.16;
      M.hx += env(u, 3.4, 3.6, 4.3, 4.6) * 0.25;
      M.e0 -= env(u, 3.6, 3.7, 4.2, 4.3) * 0.5;
      M.a0z += env(u, 3.8, 4, 4.4, 4.7) * 0.5;
      M.a1z += env(u, 3.8, 4, 4.4, 4.7) * 0.5;
      M.hz += env(u, 3.8, 4, 4.4, 4.7) * 0.18;
    }],
    rusty: [5, (u) => {
      // a find from his pocket: a puff of breath, a rub on the sleeve, held up to the light
      const k = env(u, 0.1, 0.45, 4.3, 4.7),
        rub = env(u, 1.3, 1.5, 2.7, 2.9),
        up = env(u, 2.9, 3.2, 4.3, 4.7);
      M.q1 += k;
      arm(1, k, -1.12 - up * 0.95, 0.06 + up * 0.22, -0.8 + up * 0.6);
      arm(0, env(u, 1.1, 1.4, 2.8, 3), -1.0 + sin(u * 19) * 0.12, -0.28, -0.85);
      M.puff += env(u, 0.6, 0.7, 1.1, 1.2);
      M.hx += k * 0.16 + hump(u, 0.75, 1.2) * 0.1 - up * 0.46;
      M.sq += sin(u * 19) * 0.01 * rub;
      M.e0 -= up * 0.92;
      M.hz += up * 0.12;
      M.q2 += u * 2 * up;
      M.joy += env(u, 4.35, 4.4, 4.9, 5);
      M.open += up * 0.4;
    }],
    penny: [4.4, (u) => {
      // a little jump: clink. One more: clink clink. An ear for what is inside, and a pat
      const f = hump(u, 0.35, 0.7) + hump(u, 0.95, 1.3) + hump(u, 1.4, 1.75),
        j = u > 0.35 && u < 2 ? 1 : 0,
        l = env(u, 2, 2.3, 3, 3.3),
        pat = env(u, 3, 3.2, 4, 4.3);
      M.y += f * 0.13;
      M.sq += f * 0.06 - (hump(u, 0.65, 0.9) + hump(u, 1.72, 2)) * 0.1;
      M.a0z += f * 0.5;
      M.a1z += f * 0.5;
      M.ear0 += f * 0.3;
      M.ear1 += f * 0.3;
      M.rz += j * sin(u * 26) * 0.02;
      M.hx += l * 0.22;
      M.hz += l * 0.3;
      M.shut += l > 0.6 ? 1 : 0;
      both(pat, -0.72 + sin(u * 14) * 0.1, 0.0, -0.82);
      M.joy += pat;
      M.tailx += sin(u * 20) * 0.3 * pat;
    }],
    truffle: [5, (u) => {
      // what could be in it? up to the ear, shake shake... ooh
      const k = env(u, 0.1, 0.5, 4.2, 4.7),
        e = env(u, 0.7, 1.1, 2.9, 3.2),
        s = (env(u, 1.3, 1.35, 1.75, 1.85) + env(u, 2.1, 2.15, 2.6, 2.7)) * sin(u * 34);
      M.p1 += k;
      M.q2 += e; // see the parcel below
      M.q3 += s;
      arm(0, k, -1.05 - e * 0.55, 0.12 - e * 0.32, -0.55 - e * 0.15);
      arm(1, k, -1.05 - e * 0.85 + s * 0.06, 0.12 + e * 0.3, -0.55 - e * 0.2);
      M.hz -= e * 0.2;
      M.hy -= e * 0.35;
      M.shut += e > 0.8 ? 1 : 0;
      wide(env(u, 3.1, 3.2, 3.7, 3.8));
      M.open += env(u, 3.1, 3.2, 3.7, 3.8) * 0.8;
      M.joy += env(u, 3.75, 3.85, 4.8, 5);
      M.tailx += k * sin(u * 6) * 0.25;
    }],
    mabel: [4.6, (u) => {
      // props the lazy ear up with a paw. Stay! ... it does not
      const k = env(u, 0.1, 0.5, 1.9, 2.1),
        off = env(u, 1.9, 2.1, 2.9, 3);
      arm(1, k, -1.9, 1.35, -0.6);
      arm(0, env(u, 0.3, 0.6, 2.6, 2.9), 0.4, 0.45, -0.95);
      M.q1 += k + off * (1 - smooth(2.45, 2.75, u)); // the ear, see below
      M.ear1 += hump(u, 2.7, 3.2) * 0.35;
      M.hz -= k * 0.14;
      M.e1 -= k * 0.3;
      M.brow += off;
      wide(env(u, 2, 2.1, 2.6, 2.7));
      M.smile -= env(u, 2.8, 2.9, 3.5, 3.6) * 1.2;
      M.hx += env(u, 2.9, 3.1, 3.6, 3.9) * 0.16;
      M.a0z += env(u, 3, 3.2, 3.8, 4.1) * 0.45;
      M.a1z += env(u, 3, 3.2, 3.8, 4.1) * 0.45;
      M.joy += env(u, 3.7, 3.8, 4.5, 4.6);
    }],
    finlo: [4.2, (u) => {
      // combs his whiskers, one side, then the other, and sets his hat straight
      const l = env(u, 0.1, 0.4, 1.4, 1.6),
        r = env(u, 1.5, 1.8, 2.7, 2.9),
        h = env(u, 2.9, 3.15, 3.7, 4);
      arm(0, l, -1.6 + sin(u * 11) * 0.09, 0.42 + sin(u * 11) * 0.14, -1.05);
      arm(1, r, -1.6 + sin(u * 11) * 0.09, 0.42 + sin(u * 11) * 0.14, -1.05);
      M.hz += (l - r) * 0.12;
      M.hy += (l - r) * 0.22;
      M.wide += sin(u * 22) * 0.2 * max(l, r);
      M.shut += max(l, r) > 0.7 ? 1 : 0;
      both(h, -1.9, 0.78, -0.75);
      M.hx += h * 0.1 + hump(u, 3.2, 3.6) * 0.08;
      M.joy += env(u, 3.3, 3.4, 4, 4.2);
      M.tailx += sin(u * 6) * 0.35;
    }],
    poppy: [4.6, (u) => {
      // rolls up into a ball, all prickles; rocks a bit; pop
      const k = env(u, 0.2, 0.7, 2.9, 3.1);
      M.still = 1;
      M.sq -= k * 0.24;
      M.bx += k * 0.42;
      M.hx += k * 0.5;
      M.hu -= k * 0.1;
      both(k, -1.35, -0.1, -1.2);
      M.shut += k > 0.4 ? 1 : 0;
      M.rz += k * sin(u * 5.5) * 0.13;
      M.ry += k * sin(u * 2.75) * 0.25;
      const p = hump(u, 3, 3.45);
      M.y += p * 0.2;
      M.sq += p * 0.08;
      M.a0z += env(u, 3, 3.15, 3.8, 4.2) * 1.3;
      M.a1z += env(u, 3, 3.15, 3.8, 4.2) * 1.3;
      M.open += env(u, 3.05, 3.1, 3.8, 4) * 0.8;
      M.joy += env(u, 3.1, 3.2, 4.4, 4.5);
    }],
    tumble: [6.6, (u) => {
      // the slowest stretch in the cove: the neck goes up, and up; a yawn; and down it goes, nearly into the collar
      const k = env(u, 0.3, 2.2, 3.4, 4.4),
        d = env(u, 4.2, 4.8, 5.7, 6.4);
      M.hu += k * 0.1 - d * 0.1;
      M.hx -= k * 0.24;
      both(k, 0.1, 0.95, -0.1);
      M.open += env(u, 1.8, 2.3, 3.2, 3.6) * 1.1;
      M.shut += env(u, 1.4, 1.6, 6, 6.3);
      M.hx += d * 0.16;
      M.smile += d * 0.4;
      M.sq += k * 0.03 - d * 0.03;
    }],
    basil: [5.6, (u) => {
      // his own model: a paw behind the head, chin up, hold it... peeps: is anybody looking?... other side
      const a = env(u, 0.1, 0.45, 2.3, 2.6),
        b = env(u, 2.5, 2.85, 4.7, 5.1),
        s = a - b;
      M.still = 1;
      arm(0, a, -2.5, 0.95, -1.15);
      arm(1, a, 0.35, 0.6, -1);
      arm(1, b, -2.5, 0.95, -1.15);
      arm(0, b, 0.35, 0.6, -1);
      M.bz -= s * 0.12;
      M.hz += s * 0.16;
      M.by += s * 0.2;
      M.hy += s * 0.3;
      M.hx -= (a + b) * 0.16;
      M.g0 -= a * 0.22;
      M.g1 -= b * 0.22;
      const p = env(u, 1.3, 1.4, 1.9, 2) + env(u, 3.7, 3.8, 4.3, 4.4);
      if (p > 0.5) M.e0 = 0.05;
      else M.shut += a + b;
      M.tailx += s * 0.5;
      M.joy += env(u, 5, 5.1, 5.5, 5.6);
    }],
    olive: [5.4, (u) => {
      // wide awake. Quite awa... whoo! wide awake
      const k = env(u, 0.5, 2.6, 2.8, 2.9);
      M.hz += k * 0.42;
      M.rz += k * 0.11;
      M.hx += k * 0.14;
      M.e0 -= min(0.6, k);
      M.e1 -= min(0.6, k);
      M.shut += k > 0.62 ? 1 : 0;
      const w = env(u, 2.85, 2.95, 3.6, 4);
      wide(w);
      M.y += hump(u, 2.85, 3.3) * 0.17;
      M.a0z += w * (1.2 + sin(u * 30) * 0.25);
      M.a1z += w * (1.2 + cos(u * 30) * 0.25);
      M.sq += w * 0.05 - hump(u, 3.3, 3.6) * 0.08;
      M.hy += (hump(u, 3.7, 4.3) - hump(u, 4.3, 4.9)) * 0.6; // nobody saw that
      M.ear0 -= w * 0.4;
      M.ear1 -= w * 0.4;
    }],
    nutmeg: [3.8, (u) => {
      // an itch behind the ear; the foot joins in
      const k = env(u, 0.1, 0.35, 2.4, 2.6),
        q = sin(u * 34);
      arm(1, k, -2.35 + q * 0.12, 0.85 + q * 0.06, -0.85);
      M.hz -= k * 0.24;
      M.ear1 += k * (0.35 + q * 0.12);
      M.shut += k > 0.5 ? 1 : 0;
      M.u1 += k * (0.03 + q * 0.03);
      M.g1 -= k * 0.2;
      M.smile += k * 0.5;
      M.tail += k * 0.1;
      M.tailx += k * sin(u * 17) * 0.12;
      const s = env(u, 2.6, 2.7, 3.1, 3.3);
      M.hy += s * sin(u * 30) * 0.28;
      M.joy += env(u, 3.1, 3.2, 3.7, 3.8);
    }],
    swatch: [5.4, (u) => {
      // a leaf, chewed slowly round and round; one ear at a time; gulp, all the way down
      const k = env(u, 0.1, 0.5, 3.6, 3.8),
        c = u > 0.5 && u < 3.5 ? 1 : 0;
      M.q2 += 1 - smooth(0.8, 3.4, u);
      M.q3 += env(u, 0.05, 0.25, 3.2, 3.5);
      M.open += c * (0.1 + max(0, sin(u * 7)) * 0.2);
      M.wide += c * cos(u * 7) * 0.18;
      M.hz += c * sin(u * 3.5) * 0.045;
      M.puff += c * 0.5;
      M.hx -= k * 0.06;
      M.shut += env(u, 1.6, 1.7, 2.8, 2.9);
      M.ear0 += (hump(u, 0.9, 1.2) + hump(u, 2.5, 2.8)) * 0.5;
      M.ear1 += hump(u, 1.8, 2.1) * 0.5;
      M.hu += hump(u, 3.6, 4) * 0.05 - hump(u, 3.95, 4.4) * 0.05;
      M.hx -= hump(u, 3.6, 4.3) * 0.16;
      M.joy += env(u, 4.2, 4.3, 5.2, 5.4);
      arm(0, env(u, 4.2, 4.4, 5, 5.3), -0.75 + sin(u * 12) * 0.08, -0.15, -0.95);
    }],
    gran: [5, (u) => {
      // glasses down her nose, a good look at you over them, up again
      const k = env(u, 0.1, 0.45, 1, 1.3),
        l = env(u, 1, 1.3, 2.7, 3),
        q = env(u, 2.9, 3.2, 3.7, 4);
      arm(1, k + q, -1.9, 0.8, -0.8);
      M.hx += l * 0.28;
      M.bx += l * 0.12;
      M.brow += l * 1.4;
      wide(l * 0.6);
      both(l, 0.4, 0.4, -0.85);
      M.hx -= q * 0.1;
      M.joy += env(u, 3.1, 3.2, 4.8, 5);
      M.hx += (hump(u, 3.9, 4.25) + hump(u, 4.35, 4.7)) * 0.13;
    }],
  });

  Moves.ACTS.snip = HABITS.curtis[1]; // at work in his salon

  /* ---------- the small things they take out ---------- */
  OWN.finlo = (b, S) => {
    const o = b.toy;
    out(o, S.q1);
    o.position.set(S.q2 * 0.25, o.rest[1] + S.q3, o.rest[2] + S.q3 * 0.12);
    o.rotation.set(S.q2 * 2, 0, S.q2 * 3);
  };
  OWN.poppy = (b, S) => {
    out(b.toy, S.q1);
    out(b.petals, S.q1 * (1 - S.q2 * 0.55));
  };
  OWN.tumble = OWN.basil = OWN.curtis = (b, S) => out(b.toy, S.q1);
  OWN.rusty = (b, S) => {
    out(b.toy, S.q1);
    b.toy.rotation.y = S.q2;
  };
  OWN.nutmeg = (b, S) => {
    out(b.toy, S.q1);
    b.toy.rotation.y = S.q2;
  };
  OWN.swatch = (b, S) => {
    out(b.toy, S.q1);
    out(b.toy1, S.q1);
    b.leaf.scale.set(max(0.001, S.q3), max(0.001, S.q3), max(0.001, S.q3 * (0.25 + S.q2 * 0.75)));
  };
  const marlo = OWN.marlo;
  OWN.marlo = (b, S, t, u, R) => {
    marlo(b, S, t, u, R);
    const o = b.toy;
    out(o, S.q1);
    o.position.set(-S.q2 * 0.05, o.rest[1] + S.q3 * 0.78, o.rest[2] + S.q3 * 0.62); // the head is tipped back, so up is up and forward
    o.rotation.set(t * 3, 0, S.q2);
  };
  const mabel = OWN.mabel;
  OWN.mabel = (b, S, t, u, R) => {
    mabel(b, S, t, u, R);
    b.ear1.rotation.z += S.q1 * 0.85; // up it goes
  };
  const truffle = OWN.truffle;
  OWN.truffle = (b, S, t, u, R) => {
    truffle(b, S, t, u, R);
    const o = b.prop,
      e = S.q2;
    o.position.set(o.rest[0] + e * 0.4 + S.q3 * 0.02, o.rest[1] + e * 0.34 + S.q3 * 0.02, o.rest[2] - e * 0.1);
    o.rotation.z = -e * 0.35 + S.q3 * 0.12;
  };
})();
