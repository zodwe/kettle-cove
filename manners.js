// Table manners: everybody in the cove has a way of eating that is all their own, and so has every kind of visitor.
// Each is { pose(u), dish(u, D) }: what the body does (Moves, models.js) and what the food does, u seconds after the first glad wiggle, over LEN seconds.
// D says where the food is: k from the plate (0) to the mouth (1), up: an arc over the way, x y z: beside that, s: how much is left, rx ry rz: turned.
const Manners = (() => {
  const { ACTS, NOW: M, arm, env, hump } = Moves,
    LEN = 3.5,
    sin = Math.sin,
    // how much is left after each bite: left(u, [when, what], ...)
    left = (u, ...B) => B.reduce((s, [t, q]) => (u >= t ? q : s), 1),
    both = (k, x, z, e) => (arm(0, k, x, z, e), arm(1, k, x, z, e)),
    chew = (u, k = 1, f = 17) => {
      M.open += (0.16 + 0.16 * sin(u * f)) * k;
      M.wide += sin(u * f) * 0.16 * k;
      M.hx += sin(u * f) * 0.02 * k;
    },
    // hands at the plate, hands at the mouth
    rest = (k = 1) => both(k, -0.95, 0.02, -0.72),
    feed = (k, i) => (i === undefined ? both(k, -1.6, -0.1, -1.5) : arm(i, k, -1.68, 0.02, -1.6)),
    // food that goes from the plate to the mouth between a and b, shrinks on the way, and is swallowed
    fly = (D, u, a, b, h = 0.5) => {
      const k = clamp((u - a) / (b - a), 0, 1);
      D.k = k;
      D.up = h;
      D.s *= 1 - 0.5 * k;
      if (u >= b) D.s = 0;
    };

  const WAY = {
    /* ---------- friends ---------- */
    // Pell stamps the food like a pile of letters, checks the time, and posts the last bit into the beak
    pell: {
      pose(u) {
        const w = u < 1.7 ? u : 9,
          f = (w * 3.2) % 1,
          hit = w < 1.7 ? env(f, 0, 0.3, 0.45, 0.8) : 0,
          i = Math.floor(w * 3.2) % 2;
        rest(0.6);
        if (w < 1.7) arm(i, 1, -1.9 + hit * 1.05, 0.05, -0.5);
        M.bx += hit * 0.1;
        M.hx += hit * 0.3;
        M.open += (1 - hit) * 0.5 * (w < 1.7 ? 1 : 0);
        const t = env(u, 1.75, 1.95, 2.3, 2.45); // is it that late?
        arm(0, t, -1.3, -0.35, -1.45);
        M.hy -= t * 0.35;
        M.hx += t * 0.3;
        M.big = Math.max(M.big, env(u, 2.1, 2.2, 2.4, 2.5));
        const p = env(u, 2.45, 2.65, 2.95, 3.1);
        M.hx -= p * 0.5;
        M.open += p;
        M.joy += u > 3.05 ? 1 : 0;
        M.sq -= hump(u, 3.0, 3.3) * 0.08;
      },
      dish(u, D) {
        const f = (u * 3.2) % 1;
        if (u < 1.7) D.y = Math.max(0, sin(f * TAU - 1.6)) * 0.1;
        D.s = left(u, [0.4, 0.86], [0.75, 0.74], [1.05, 0.62], [1.4, 0.5]);
        if (u > 2.4) fly(D, u, 2.45, 3, 0.9);
      },
    },
    // Bram eats as if at sea: the plate slides one way, then the other, and the moustache gets its share
    bram: {
      pose(u) {
        const k = env(u, 0.1, 0.4, 2.3, 2.6),
          w = sin(u * 3.4);
        rest();
        M.rz += w * 0.15 * k;
        M.bz += w * 0.06 * k;
        M.hy += w * 0.4 * k;
        for (const t of [0.75, 1.65, 2.35]) {
          const b = env(u, t - 0.25, t - 0.05, t + 0.05, t + 0.25);
          M.bx += b * 0.3;
          M.hx += b * 0.25;
          M.open += b;
        }
        const p = env(u, 2.5, 2.6, 3.3, 3.4);
        M.p1 += p * Math.abs(sin(u * 13)) * 1.6; // puff, puff: crumbs out of the moustache
        M.hx -= p * 0.15;
        M.joy += p;
        chew(u, u > 0.9 && u < 1.4 ? 1 : 0);
      },
      dish(u, D) {
        D.x = sin(u * 3.4) * 0.26 * env(u, 0.1, 0.4, 2.1, 2.3);
        D.rz = -sin(u * 3.4) * 0.12;
        D.s = left(u, [0.75, 0.7], [1.65, 0.4], [2.35, 0]);
      },
    },
    // Finlo leans back, puts it on his tummy and taps it open like a shell
    finlo: {
      pose(u) {
        const k = env(u, 0, 0.35, 2.4, 2.7),
          tap = u > 0.5 && u < 1.7 ? Math.max(0, sin(u * 21)) : 0;
        M.bx -= k * 0.34;
        M.hx += k * 0.32;
        both(k, -0.95 - tap * 0.42, -0.28, -1.05);
        M.g0 -= k * 0.25 + sin(u * 6) * 0.12 * k;
        M.g1 -= k * 0.25 - sin(u * 6) * 0.12 * k;
        M.joy += u < 1.7 ? 1 : 0;
        const e = env(u, 1.75, 1.95, 2.35, 2.5);
        feed(e);
        M.hx -= e * 0.4;
        M.open += e;
        M.y += hump(u, 2.6, 3.0) * 0.1;
        chew(u, u > 2.6 ? 1 : 0, 14);
        M.joy += u > 2.6 ? 1 : 0;
      },
      dish(u, D) {
        const k = env(u, 0.05, 0.35, 9, 10);
        D.y = 0.1 * k;
        D.z = -0.42 * k;
        D.s = 1 - 0.35 * k;
        D.ry = u > 0.5 && u < 1.7 ? sin(u * 21) * 0.2 : 0;
        if (u > 1.8) (D.k = clamp((u - 1.8) / 0.4, 0, 1)), (D.s = u > 2.4 ? 0 : 0.65 - 0.3 * D.k);
      },
    },
    // Thimble takes dinner indoors: in goes the plateful, down comes the lid, what a clatter, and out comes a happy crab
    thimble: {
      pose(u) {
        const k = env(u, 0.55, 0.75, 2.5, 2.75);
        M.big = Math.max(M.big, env(u, 0, 0.1, 0.4, 0.55));
        both(env(u, 0.05, 0.25, 0.55, 0.7), -1.5, -0.2, -0.9);
        M.p3 += k;
        M.p1 += k * (u > 0.9 && u < 2.3 ? Math.abs(sin(u * 23)) * 0.16 : 0) + hump(u, 1.45, 1.8) * 0.5;
        M.p2 += u > 0.85 && u < 2.35 ? sin(u * 31) * 0.1 : 0;
        M.y += (u > 0.9 && u < 2.3 ? Math.abs(sin(u * 12)) * 0.07 : 0) + hump(u, 2.6, 3) * 0.12;
        M.p1 += env(u, 2.4, 2.55, 2.8, 3) * 0.7;
        M.joy += u > 2.6 ? 1 : 0;
      },
      dish(u, D) {
        fly(D, u, 0.3, 0.75, 0.35);
      },
    },
    // Nim breathes it in: round and round it goes, up into the cloud, who swells, and lets go of one small shower
    nim: {
      pose(u) {
        const k = env(u, 0.1, 0.5, 1.9, 2.1);
        M.open += k * 1.2;
        M.hx += k * 0.14;
        M.sq -= k * 0.05;
        M.shut += k;
        const b = env(u, 1.95, 2.15, 2.6, 2.75);
        M.sq += b * 0.2;
        M.y += b * 0.12;
        M.big = Math.max(M.big, b);
        M.wide += b * 0.4;
        M.p2 += env(u, 2.7, 2.75, 3.2, 3.3);
        M.ry += sin(u * 30) * 0.12 * env(u, 2.65, 2.7, 3, 3.1);
        M.joy += u > 2.75 ? 1 : 0;
        M.p1 += b * 0.4;
      },
      dish(u, D) {
        const k = smooth(0.35, 1.95, u);
        D.k = k ** 1.5;
        D.up = 0.1;
        D.x = sin(u * 15) * 0.34 * hump(k, 0, 1);
        D.z = Math.cos(u * 15) * 0.22 * hump(k, 0, 1);
        D.ry = u * 13 * Math.min(1, k * 4);
        D.s = k >= 1 ? 0 : 1 - 0.72 * k;
      },
    },
    // Juniper throws it up and catches it: off the nose the first time, then hap!
    juniper: {
      pose(u) {
        const up = env(u, 0.25, 0.4, 1.0, 1.15),
          up2 = env(u, 1.45, 1.6, 2.25, 2.4);
        both(1, -0.95 - (hump(u, 0.2, 0.5) + hump(u, 1.4, 1.7)) * 1.2, 0.1, -0.6);
        M.hx -= (up + up2) * 0.55;
        M.open += up + up2 * 1.2;
        M.hx += hump(u, 1.02, 1.3) * 0.35; // bonk
        M.shut += env(u, 1.02, 1.06, 1.3, 1.38);
        M.y += hump(u, 1.95, 2.5) * 0.2;
        const j = env(u, 2.45, 2.55, 3.4, 3.5);
        both(j, -2.5, 0.35 + sin(u * 18) * 0.15, -0.3);
        M.joy += j;
        M.y += Math.abs(sin(u * 11)) * 0.07 * j;
        chew(u, j);
      },
      dish(u, D) {
        D.s = 0.75;
        if (u < 0.35) return;
        if (u < 1.05) (D.k = (u - 0.35) / 0.7), (D.up = 1.5), (D.rx = u * 9); // up, and onto the nose
        else if (u < 1.5) (D.k = 1 - (u - 1.05) / 0.45), (D.up = 0.3), (D.rx = -u * 9);
        else fly(D, u, 1.6, 2.3, 1.9);
        if (D.k > 0 && u > 1.6) D.rx = u * 8;
      },
    },
    // Marlo conducts: the food sways to the music, holds the last note, and takes its bow into the mouth
    marlo: {
      pose(u) {
        const k = env(u, 0.05, 0.4, 2.3, 2.5),
          q = sin(u * 5.2);
        M.p1 += k * (0.45 + q * 0.45);
        M.hz += sin(u * 2.6) * 0.2 * k;
        M.rz += sin(u * 2.6) * 0.07 * k;
        M.shut += k;
        M.open += k * (0.5 + 0.45 * sin(u * 10.4)); // la, la, la
        const g = env(u, 2.3, 2.45, 2.75, 2.85);
        M.hx -= g * 0.4;
        M.open += g * 1.2;
        const b = env(u, 2.85, 3.05, 3.4, 3.5);
        M.bx += b * 0.3;
        M.hx += b * 0.25;
        M.joy += b;
      },
      dish(u, D) {
        const k = env(u, 0.1, 0.5, 2.3, 2.4);
        D.y = k * (0.3 + 0.12 * sin(u * 10.4));
        D.x = sin(u * 2.6) * 0.3 * k;
        D.rz = -sin(u * 2.6) * 0.3 * k;
        D.s = 1 - 0.35 * k;
        if (u > 2.3) (D.x = 0), (D.y = 0.3 * (1 - smooth(2.3, 2.75, u))), (D.s = 0.65), fly(D, u, 2.3, 2.8, 0.5);
      },
    },
    // Quill waits, very still. Then the beak is quicker than you can see. Then it goes down that whole long neck.
    quill: {
      pose(u) {
        const wait = env(u, 0.1, 0.5, 1.0, 1.06),
          dip = env(u, 1.02, 1.1, 1.2, 1.32),
          toss = env(u, 1.3, 1.5, 1.8, 2),
          gulp = u > 1.95 && u < 3 ? u - 1.95 : 0;
        M.hy += wait * 0.55;
        M.hz += wait * 0.25;
        M.big = Math.max(M.big, wait * 0.5);
        M.hf += dip * 0.25;
        M.hu -= dip * 0.12;
        M.hx += dip * 0.95 - toss * 0.7;
        M.hu += (toss + env(u, 1.95, 2.1, 2.9, 3.1)) * 0.34;
        M.open += dip * 0.6 + toss;
        M.sq += gulp ? sin(gulp * 9) * 0.07 : 0;
        M.hx += gulp ? sin(gulp * 9) * 0.1 : 0;
        M.shut += gulp ? 1 : 0;
        M.joy += u > 3 ? 1 : 0;
      },
      dish(u, D) {
        if (u < 1.1) return;
        D.s = 0.6;
        D.k = u < 1.35 ? smooth(1.1, 1.3, u) : 1;
        if (u > 1.35 && u < 1.9) D.y = hump(u, 1.35, 1.9) * 0.7;
        if (u >= 1.9) D.s = 0;
      },
    },
    // Hush eats where nobody can see: behind the wings, with one look over the edge to check
    hush: {
      pose(u) {
        const k = env(u, 0.35, 0.6, 2.7, 3),
          peep = env(u, 1.4, 1.55, 1.95, 2.1);
        both(env(u, 0, 0.2, 2.8, 3), -1.45, -0.15, -1.35);
        M.p1 += k * (1 - peep * 0.3);
        M.hx += k * 0.1 + (u > 0.6 && u < 2.6 ? sin(u * 28) * 0.03 * (1 - peep) : 0);
        M.sq += k * sin(u * 28) * 0.012;
        M.rz += peep * 0.12;
        M.hy -= peep * 0.25;
        M.big = Math.max(M.big, peep);
        M.joy += u > 2.9 ? 1 : 0;
        M.p2 += u > 2.9 ? 0.8 : 0;
        M.y += hump(u, 2.85, 3.3) * 0.1;
      },
      dish(u, D) {
        const k = smooth(0.1, 0.4, u);
        D.k = k * 0.9;
        D.y = -0.1 * k;
        D.s = (1 - 0.35 * k) * left(u, [0.8, 0.85], [1.2, 0.65], [2.2, 0.4], [2.6, 0]);
      },
    },
    // Poppy pats it down and waters it, turns round, and there it is: stuck on her own prickles
    poppy: {
      pose(u) {
        const pat = env(u, 0.05, 0.15, 0.7, 0.8);
        rest();
        arm(0, pat, -1.0 + Math.max(0, sin(u * 18)) * 0.3, 0, -0.6);
        arm(1, pat, -1.0 + Math.max(0, -sin(u * 18)) * 0.3, 0, -0.6);
        M.joy += pat;
        const n = hump(u, 0.8, 1.15);
        M.hx += n * 0.75; // nose in it
        M.bx += n * 0.2;
        const l = env(u, 1.2, 1.3, 2.2, 2.3);
        M.hy += sin((u - 1.2) * 6.4) * 0.7 * l; // where did it go?
        M.big = Math.max(M.big, l);
        both(l, -0.6, 0.75, -1.1);
        const e = env(u, 2.35, 2.5, 2.75, 2.85);
        M.hx -= e * 0.5;
        M.open += e * 1.2;
        const j = u > 2.85 ? 1 : 0;
        M.joy += j;
        chew(u, j);
      },
      dish(u, D) {
        if (u < 0.95) return void (D.y = Math.abs(sin(u * 18)) * -0.01);
        D.s = 0.62;
        D.k = 1;
        D.head = u < 2.45 ? smooth(0.95, 1.15, u) : 1 - smooth(2.45, 2.75, u); // on top of the head
        if (u > 2.78) D.s = 0;
      },
    },
    // Tumble takes for ever: slower, slower, a nap on the way up... and then the rest in one second flat
    tumble: {
      pose(u) {
        const k = smooth(0, 1.4, u) * (1 - smooth(2.05, 2.15, u)),
          nap = env(u, 1.1, 1.5, 1.95, 2.02);
        rest();
        arm(1, k, -0.95 - k * 0.5, 0.02, -0.72 - k * 0.55);
        M.open += k * 0.7 * (1 - nap);
        M.e0 *= 1 - k * 0.5;
        M.e1 *= 1 - k * 0.5;
        M.shut += nap;
        M.hx += nap * 0.3 + sin(u * 3) * 0.02;
        M.big = Math.max(M.big, env(u, 2, 2.06, 2.15, 2.25));
        const g = env(u, 2.15, 2.2, 2.95, 3.05),
          s = sin(u * 42);
        arm(0, g, -1.15 - s * 0.45, 0, -1.1 - s * 0.45);
        arm(1, g, -1.15 + s * 0.45, 0, -1.1 + s * 0.45);
        M.bx += g * 0.2;
        M.open += g * (0.6 + 0.5 * s);
        M.hz += g * s * 0.05;
        M.joy += u > 3.05 ? 1 : 0;
      },
      dish(u, D) {
        const k = smooth(0.1, 1.5, u) * (1 - smooth(1.95, 2.06, u));
        D.k = k * 0.5;
        D.s = left(u, [2.2, 0.8], [2.4, 0.6], [2.6, 0.4], [2.8, 0.2], [2.95, 0]) * (1 - k * 0.3);
        if (u > 2.15 && u < 2.95) D.x = sin(u * 42) * 0.04;
      },
    },
    // Rusty digs: crumbs fly past both ears, and look, he has struck gold
    rusty: {
      pose(u) {
        const d = env(u, 0.05, 0.2, 1.6, 1.75),
          s = sin(u * 20);
        arm(0, d, -1.05 - s * 0.5, -0.05, -0.55 - s * 0.3);
        arm(1, d, -1.05 + s * 0.5, -0.05, -0.55 + s * 0.3);
        M.bx += d * 0.34;
        M.hx += d * (0.35 + s * 0.05);
        M.tail += d * 0.6;
        const g = env(u, 1.75, 1.9, 2.45, 2.6);
        both(g, -2.55, -0.1, -0.35);
        M.hx -= g * 0.45;
        M.big = Math.max(M.big, g);
        M.open += g * 0.8;
        M.y += hump(u, 1.75, 2.1) * 0.14;
        const e = env(u, 2.55, 2.65, 2.85, 2.95);
        feed(e);
        M.open += e;
        M.joy += u > 2.95 ? 1 : 0;
        chew(u, u > 2.95 ? 1 : 0);
      },
      dish(u, D) {
        D.s = left(u, [0.5, 0.88], [0.9, 0.74], [1.3, 0.6], [1.6, 0.5]);
        if (u < 1.6) (D.x = sin(u * 20) * 0.03), (D.ry = u * 2);
        if (u > 1.7) (D.k = 1), (D.y = env(u, 1.7, 1.95, 2.45, 2.75) * 0.5 + (1 - smooth(1.7, 1.85, u)) * -0.4), (D.ry = u * 6);
        if (u > 2.8) D.s = 0;
      },
    },
    // Iris is not here. There is nobody here. Zip! What food?
    iris: {
      pose(u) {
        M.still = u < 1.05 ? 1 : 0;
        rest();
        M.hx -= 0.04;
        const l = env(u, 0.2, 0.35, 0.95, 1.05);
        M.e0 -= l * 0.5 * (sin(u * 7) > 0 ? 1 : 0);
        M.e1 -= l * 0.5 * (sin(u * 7) < 0 ? 1 : 0);
        for (const t of [1.1, 1.75, 2.4]) {
          const z = env(u, t - 0.06, t, t + 0.2, t + 0.28);
          M.open += z * 0.9;
          M.hf += z * 0.04;
          M.bx -= hump(u, t + 0.2, t + 0.45) * 0.08; // the tongue snaps back
        }
        const w = env(u, 1.4, 1.45, 1.7, 1.74) + env(u, 2.05, 2.1, 2.34, 2.38);
        M.hy += w * (u < 2 ? 0.7 : -0.7); // looks away, whistling
        M.smile -= w * 0.4;
        M.joy += u > 2.8 ? 1 : 0;
        chew(u, u > 2.7 ? 1 : 0);
      },
      dish(u, D) {
        D.s = left(u, [1.3, 0.66], [1.95, 0.36], [2.6, 0]);
        for (const t of [1.1, 1.75, 2.4]) if (u > t && u < t + 0.2) (D.tongue = hump(u, t - 0.06, t + 0.22)), (D.k = smooth(t + 0.08, t + 0.2, u) * 0.5);
      },
    },
    // Rory cannot see it. Is it here? Here? One puff at the fringe: oh! There it is
    rory: {
      pose(u) {
        const f = env(u, 0.1, 0.25, 1.45, 1.55),
          i = u < 0.75 ? 0 : 1,
          s = i ? 1 : -1;
        rest();
        arm(i, f, -1.05 + Math.max(0, sin(u * 12)) * 0.4, 0.5, -0.4);
        M.hy += f * s * 0.45;
        M.hx += f * 0.15;
        const p = hump(u, 1.5, 1.95);
        M.hx -= p * 0.55; // puff
        M.open += p * 0.5;
        M.wide -= p * 0.4;
        M.ear0 += p;
        M.ear1 += p;
        M.big = Math.max(M.big, env(u, 1.85, 1.95, 2.1, 2.2));
        const e = env(u, 2.1, 2.2, 2.4, 2.5);
        M.bx += e * 0.32;
        M.hx += e * 0.45;
        M.open += e * 1.2;
        const c = env(u, 2.55, 2.65, 3.45, 3.5);
        M.open += c * 0.3; // round and round, like the cows do
        M.hz += c * sin(u * 9) * 0.1;
        M.hy += c * Math.cos(u * 9) * 0.1;
        M.wide += c * sin(u * 9) * 0.35;
        M.shut += c;
      },
      dish(u, D) {
        D.x = u < 0.75 ? hump(u, 0.35, 1.2) * 0.1 : u < 1.5 ? -hump(u, 0.7, 1.55) * 0.1 : 0; // it is always on the other side
        D.y = (hump(u, 0.35, 0.6) + hump(u, 0.95, 1.2)) * 0.12;
        if (u > 2.15) fly(D, u, 2.15, 2.42, 0);
      },
    },
    // Basil shuts one eye and measures it with a thumb, dabs at it as at a painting, and kisses his fingers
    basil: {
      pose(u) {
        const m = env(u, 0.05, 0.25, 0.9, 1.05);
        rest();
        arm(1, m, -1.55 + sin(u * 6) * 0.05, 0.02, -0.12);
        M.e0 -= m * 0.92;
        M.hz -= m * 0.24;
        M.bx -= m * 0.14;
        const d = env(u, 1.1, 1.25, 2.2, 2.3),
          f = ((u - 1.1) * 3) % 1,
          up = env(f, 0.35, 0.6, 0.8, 1);
        arm(1, d, -1 - up * 0.68, 0.1 - sin(u * 5) * 0.15, -0.6 - up);
        M.hz += d * sin(u * 5) * 0.16;
        M.open += d * up * 0.8;
        M.joy += d && up < 0.3 ? 1 : 0;
        const k = env(u, 2.35, 2.5, 2.7, 2.8),
          out = env(u, 2.72, 2.9, 3.4, 3.5);
        arm(1, k, -1.72, 0, -1.7);
        M.shut += k;
        M.wide -= k * 0.5;
        arm(1, out, -1.75, 0.75, -0.2); // mwah
        M.joy += out;
        M.hz += out * 0.14;
        M.bx -= out * 0.08;
      },
      dish(u, D) {
        D.s = left(u, [1.4, 0.7], [1.75, 0.4], [2.1, 0]);
        D.ry = u > 1.1 ? u * 1.4 : 0;
      },
    },
    // Olive nods off over the plate, wakes up with dinner on her face, and thinks that is very handy
    olive: {
      pose(u) {
        const d = smooth(0.1, 0.95, u) * (1 - smooth(1.75, 1.85, u));
        rest();
        M.e0 *= 1 - d * 0.6;
        M.e1 *= 1 - d * 0.6;
        M.hx += d * 0.62 + (u < 0.7 ? Math.max(0, sin(u * 11)) * 0.14 : 0);
        M.bx += d * 0.2;
        M.shut += u > 0.6 && u < 1.8 ? 1 : 0;
        M.sq += env(u, 0.9, 1, 1.7, 1.8) * sin(u * 9) * 0.03;
        const w = env(u, 1.8, 1.88, 2.25, 2.35);
        M.big = Math.max(M.big, w);
        M.y += hump(u, 1.78, 2.1) * 0.1;
        M.hy += w * sin(u * 16) * 0.4;
        both(w, -0.7, 0.7, -0.9);
        const e = env(u, 2.35, 2.45, 3.05, 3.15);
        M.open += e * (0.6 + 0.5 * sin(u * 20));
        M.wide += e * 0.3;
        M.joy += u > 2.95 ? 1 : 0;
      },
      dish(u, D) {
        if (u < 1.78) return void (D.s = u > 1 ? 1 - hump(u, 1, 1.15) * 0.1 : 1);
        D.k = smooth(1.78, 1.84, u); // stuck
        D.z = 0.14;
        D.s = 0.66 * left(u, [2.5, 0.75], [2.75, 0.45], [3.02, 0]);
        D.rx = 0.9;
      },
    },

    /* ---------- the keepers of the shops ---------- */
    // Burl saws it, plank by plank, blows off the dust, and it is one, two, three
    burl: {
      pose(u) {
        const s = env(u, 0.05, 0.2, 1.35, 1.45);
        arm(0, 1, -0.95, -0.05, -0.7);
        arm(1, 1, -1.0 + s * sin(u * 16) * 0.32, 0, -0.65 + s * sin(u * 16) * 0.4);
        M.bx += s * (0.14 + sin(u * 16) * 0.04);
        M.hx += s * 0.2;
        M.browz -= s * 0.25;
        M.e0 -= s * 0.8;
        const b = hump(u, 1.4, 1.8);
        M.hx += b * 0.25;
        M.open += b * 0.45;
        M.wide -= b * 0.5;
        for (const t of [2.0, 2.4, 2.8]) {
          const f = env(u, t - 0.16, t - 0.04, t + 0.06, t + 0.2);
          arm(1, f, -1.72, 0, -1.65);
          M.open += f;
          M.hx += hump(u, t + 0.02, t + 0.24) * 0.12;
        }
        M.joy += u > 2.95 ? 1 : 0;
        chew(u, u > 2.95 ? 1 : 0, 13);
      },
      dish(u, D) {
        D.s = left(u, [2.0, 0.66], [2.4, 0.33], [2.8, 0]);
        if (u > 0.1 && u < 1.4) (D.x = sin(u * 16) * 0.015), (D.rz = sin(u * 32) * 0.02);
      },
    },
    // Mabel eats along the seam like a sewing machine: tikka-tikka-tikka, ding, next row
    mabel: {
      pose(u) {
        const r = u < 2.7 ? u / 0.9 : 0,
          f = r % 1,
          go = u < 2.7 ? 1 - env(f, 0.84, 0.88, 0.96, 1) : 0,
          x = f < 0.84 ? f / 0.84 : 1 - (f - 0.84) / 0.16;
        if (u < 2.7) {
          both(1, -1.5, -0.08, -1.42);
          M.hy += (0.5 - x) * 0.9;
          M.hx += 0.05 + sin(u * 44) * 0.03 * go;
          M.open += (0.2 + 0.2 * sin(u * 44)) * go;
          M.ear0 += hump(f, 0.84, 1) * 0.8; // ding
          M.y += hump(f, 0.84, 1) * 0.04;
        }
        const d = env(u, 2.75, 2.9, 3.3, 3.45); // a dab at each corner of the mouth
        arm(1, d, -1.62, -0.05 + sin(u * 15) * 0.12, -1.55);
        M.shut += d;
        M.hz += d * sin(u * 15) * 0.05;
      },
      dish(u, D) {
        const f = (u / 0.9) % 1,
          x = f < 0.84 ? f / 0.84 : 1 - (f - 0.84) / 0.16;
        D.k = 0.86 * smooth(0, 0.15, u);
        D.x = (x - 0.5) * 0.3;
        D.s = 0.75 * left(u, [0.8, 0.8], [1.7, 0.55], [2.65, 0]);
      },
    },
    // Nutmeg keeps some for later. All of it. In both cheeks
    nutmeg: {
      pose(u) {
        for (const [i, t] of [0.3, 0.65, 1.0, 1.35].entries()) feed(env(u, t - 0.16, t - 0.03, t + 0.03, t + 0.16), i % 2), (M.open += env(u, t - 0.12, t - 0.03, t + 0.04, t + 0.12));
        const k = clamp((u - 0.3) / 1.1, 0, 1) * (1 - smooth(2.55, 2.75, u));
        M.puff = k;
        M.big = Math.max(M.big, env(u, 1.5, 1.6, 2.4, 2.5));
        const s = env(u, 1.5, 1.6, 2.35, 2.45);
        both(s, -0.75, 0.55, -1.7); // holds them in
        M.hy += s * sin(u * 9) * 0.35;
        M.sq -= s * 0.04;
        const g = hump(u, 2.5, 2.9);
        M.hu -= g * 0.05;
        M.shut += g > 0.1 ? 1 : 0;
        M.sq += g * 0.1;
        M.joy += u > 2.9 ? 1 : 0;
        M.tail += u > 2.9 ? 0.6 : 0;
      },
      dish(u, D) {
        D.s = left(u, [0.3, 0.75], [0.65, 0.5], [1.0, 0.25], [1.35, 0]);
      },
    },
    // Swatch comes down from a great height for one bite, goes all the way up again, and it goes all the way down
    swatch: {
      pose(u) {
        rest();
        const dn = env(u, 0.1, 0.55, 0.8, 1.2) + env(u, 1.6, 1.85, 2.0, 2.35);
        M.bx += dn * 0.4;
        M.hx += dn * 0.5;
        M.hu -= dn * 0.22;
        M.hf += dn * 0.16;
        M.open += env(u, 0.45, 0.55, 0.7, 0.8) + env(u, 1.75, 1.85, 1.98, 2.05);
        const up = env(u, 1.0, 1.25, 1.45, 1.6) + env(u, 2.2, 2.45, 3.3, 3.5);
        M.hu += up * 0.26;
        M.hx -= up * 0.2;
        const g = u > 2.4 ? env(u, 2.4, 2.5, 3.2, 3.4) : 0;
        M.sq += g * sin(u * 13) * 0.06;
        M.shut += g > 0.3 ? 1 : 0;
        M.ear0 += up * sin(u * 14) * 0.5;
        M.ear1 += up * sin(u * 14 + 1) * 0.5;
        chew(u, up, 12);
      },
      dish(u, D) {
        if (u < 0.68) return;
        D.s = u < 1.92 ? 0.55 : 0;
      },
    },
    // Curtis: one bite, one toss of the mane. One bite, one toss of the mane. Did you see? He can do it again
    curtis: {
      pose(u) {
        const f = u % 1.12,
          on = u < 3.36 ? 1 : 0,
          b = env(f, 0.05, 0.2, 0.28, 0.42) * on,
          s = u % 2.24 < 1.12 ? 1 : -1;
        rest();
        arm(1, b, -1.68, 0.06, -1.6);
        M.open += b * 0.8;
        const t = hump(f, 0.42, 1.08) * on;
        M.hy += s * sin(clamp((f - 0.42) / 0.66, 0, 1) * TAU) * 0.75;
        M.hx -= t * 0.4;
        M.hz += s * t * 0.3;
        M.bx -= t * 0.12;
        M.shut += t > 0.15 ? 1 : 0;
        M.smile += t * 0.4;
        arm(0, t, -1.5, 0.75, -1.75); // a hand through the hair
      },
      dish(u, D) {
        D.s = left(u, [0.22, 0.66], [1.34, 0.33], [2.46, 0]);
      },
    },
    // Truffle shakes it beside one ear, guesses, peeps, and is just as surprised every single time
    truffle: {
      pose(u) {
        const k = env(u, 0.05, 0.25, 1.15, 1.3);
        both(k, -1.75, 0.02 + sin(u * 24) * 0.12, -1.25);
        M.hz += k * 0.35;
        M.hy += k * 0.2;
        M.shut += k * 0.6;
        const o = env(u, 1.3, 1.4, 1.9, 2);
        both(o, -0.7, 1.15, -1.25);
        M.big = Math.max(M.big, o);
        M.open += o * 0.8;
        M.y += hump(u, 1.3, 1.65) * 0.14;
        const n = env(u, 2, 2.1, 2.95, 3.05),
          s = sin(u * 26);
        both(n, -1.55, -0.1, -1.45);
        M.open += n * (0.25 + 0.25 * s);
        M.wide += n * s * 0.16;
        M.joy += n;
        M.joy += u > 3 ? 1 : 0;
        M.tail += sin(u * 10) * 0.3;
      },
      dish(u, D) {
        const k = env(u, 0.05, 0.25, 1.15, 1.3);
        D.k = Math.max(k, smooth(1.95, 2.1, u) * 0.85);
        D.x = k * (0.42 + sin(u * 24) * 0.05);
        D.y = k * 0.2;
        D.s = (1 - 0.35 * D.k) * left(u, [2.3, 0.75], [2.6, 0.45], [2.95, 0]);
      },
    },
    // Penny counts it first. One, two, three. Then it is withdrawn, all at once
    penny: {
      pose(u) {
        rest();
        for (const [i, t] of [0.3, 0.65, 1.0].entries()) {
          const f = hump(u, t - 0.16, t + 0.16);
          arm(1, f, -1.25, 0.12 - i * 0.12, -0.25);
          M.hx += f * 0.18;
          M.hy += f * (0.15 - i * 0.15);
          M.open += f * 0.35;
        }
        const nod = env(u, 1.2, 1.3, 1.5, 1.6);
        M.hx += nod * sin(u * 20) * 0.1;
        M.joy += nod;
        const g = env(u, 1.65, 1.75, 2.5, 2.65),
          s = sin(u * 24);
        M.bx += g * 0.42;
        M.hx += g * (0.45 + s * 0.08);
        M.hy += g * sin(u * 9) * 0.25;
        M.open += g * (0.6 + 0.4 * s);
        both(g, -0.9, 0.45, -0.5);
        M.tail += g * 0.8;
        const p = env(u, 2.75, 2.9, 3.35, 3.5); // straight again, as if nothing happened
        M.hx -= p * 0.14;
        M.shut += p;
        arm(1, p, -1.62, 0, -1.55);
      },
      dish(u, D) {
        D.y = (hump(u, 0.22, 0.46) + hump(u, 0.57, 0.81) + hump(u, 0.92, 1.16)) * 0.06;
        D.s = left(u, [1.85, 0.7], [2.15, 0.4], [2.45, 0]);
        if (u > 1.7) (D.x = sin(u * 9) * 0.1), (D.ry = sin(u * 9) * 0.4);
      },
    },

    /* ---------- visitors, by kind ---------- */
    // a cat plays with it first: left, right, left, pounce, and washes a paw
    cat: {
      pose(u) {
        const k = env(u, 0.05, 0.15, 1.35, 1.45),
          s = sin(u * 8.5);
        rest();
        arm(0, k, -1.05 - Math.max(0, s) * 0.45, 0.15 - Math.max(0, s) * 0.5, -0.45);
        arm(1, k, -1.05 - Math.max(0, -s) * 0.45, 0.15 - Math.max(0, -s) * 0.5, -0.45);
        M.hy += k * s * 0.35;
        M.big = Math.max(M.big, k * 0.8);
        M.sq -= hump(u, 1.4, 1.7) * 0.1;
        M.rz += env(u, 1.45, 1.5, 1.68, 1.72) * sin(u * 40) * 0.04; // wiggle...
        const p = env(u, 1.7, 1.8, 2.1, 2.25);
        M.bx += p * 0.36;
        M.hx += p * 0.4;
        M.open += p;
        const l = env(u, 2.35, 2.5, 3.4, 3.5);
        arm(1, l, -1.65 + sin(u * 12) * 0.12, 0, -1.6);
        M.shut += l;
        M.hz += l * 0.16;
      },
      dish(u, D) {
        const k = env(u, 0.1, 0.2, 1.3, 1.45);
        D.x = -sin(u * 8.5 - 0.5) * 0.24 * k;
        D.y = Math.abs(sin(u * 8.5)) * 0.03 * k;
        D.ry = sin(u * 8.5) * 0.6 * k;
        D.s = left(u, [1.8, 0.6], [2.1, 0]);
      },
    },
    // a rabbit starts at one end and stops when there is no more
    rabbit: {
      pose(u) {
        const k = env(u, 0.05, 0.2, 2.8, 2.95),
          s = sin(u * 40);
        both(k, -1.5, -0.1, -1.4);
        M.open += k * (0.15 + 0.15 * s);
        M.wide += k * s * 0.14;
        M.hx += k * (0.06 + s * 0.02);
        M.big = Math.max(M.big, k * 0.5);
        M.ear0 += k * Math.max(0, sin(u * 6)) * 0.5;
        M.ear1 += k * Math.max(0, -sin(u * 6)) * 0.5;
        const j = u > 2.95 ? 1 : 0;
        M.joy += j;
        M.y += hump(u, 2.95, 3.3) * 0.13;
      },
      dish(u, D) {
        D.k = 0.88 * smooth(0, 0.2, u);
        D.rx = 0.7 * D.k;
        D.s = 0.75 * Math.max(0, 1 - Math.floor(Math.max(0, u - 0.3) * 4) / 10);
        if (u > 2.8) D.s = 0;
      },
    },
    // an otter rolls it between the paws, over and over, and only then takes a bite
    otter: {
      pose(u) {
        const r = env(u, 0.05, 0.2, 1.2, 1.35);
        both(1, -1.2, -0.12, -1.0);
        arm(0, r, -1.35 + sin(u * 16) * 0.22, -0.2, -1.0);
        arm(1, r, -1.35 - sin(u * 16) * 0.22, -0.2, -1.0);
        M.joy += r;
        M.hz += r * sin(u * 8) * 0.12;
        for (const t of [1.6, 2.1, 2.6]) {
          const e = env(u, t - 0.18, t - 0.04, t + 0.04, t + 0.2);
          feed(e);
          M.open += e;
          M.hx -= e * 0.1;
          chew(u, env(u, t + 0.1, t + 0.15, t + 0.35, t + 0.4), 20);
        }
        M.joy += u > 2.85 ? 1 : 0;
      },
      dish(u, D) {
        D.k = 0.55 * smooth(0, 0.2, u) + 0.35 * smooth(1.35, 1.5, u);
        D.rx = u < 1.35 ? u * 14 : 0;
        D.s = 0.7 * left(u, [1.6, 0.7], [2.1, 0.4], [2.6, 0]);
      },
    },
    // a bear tips the whole plate up, and licks it
    bear: {
      pose(u) {
        const k = env(u, 0.1, 0.4, 1.1, 1.25),
          l = env(u, 1.3, 1.5, 2.8, 2.95);
        both(Math.max(k, l), -1.55, 0.12, -1.15);
        M.hx -= k * 0.4;
        M.bx -= k * 0.12;
        M.open += k * 1.2;
        M.hy += l * 0.05;
        M.hx += l * sin(u * 9) * 0.2;
        M.open += l * 0.5;
        M.joy += l;
        M.big = Math.max(M.big, env(u, 2.95, 3, 3.3, 3.4)); // oh. People are looking
        M.hy += env(u, 2.95, 3.05, 3.4, 3.5) * 0.5;
      },
      dish(u, D) {
        D.plate = env(u, 0.1, 0.4, 2.8, 3); // the plate comes along
        fly(D, u, 0.6, 1.0, 0.1);
      },
    },
    // a fox looks left, looks right. Nobody saw that
    fox: {
      pose(u) {
        rest();
        const l = env(u, 0.05, 0.2, 0.6, 0.7),
          r = env(u, 0.7, 0.85, 1.25, 1.35);
        M.hy += (l - r) * 0.85;
        M.e0 *= 1 - (l + r) * 0.4;
        M.e1 *= 1 - (l + r) * 0.4;
        M.bx += (l + r) * 0.12;
        const s = env(u, 1.4, 1.48, 1.58, 1.7);
        M.bx += s * 0.4;
        M.hx += s * 0.45;
        M.open += s * 1.2;
        const w = env(u, 1.75, 1.85, 2.8, 2.9); // full cheeks, and a face like butter would not melt
        M.puff = w;
        M.hx -= w * 0.16;
        M.brow += w * 0.8;
        M.wide -= w * 0.4;
        M.hy += w * sin(u * 3.4) * 0.3;
        M.tailx += w * sin(u * 12) * 0.4;
        M.sq += hump(u, 2.8, 3.1) * 0.08;
        M.joy += u > 2.95 ? 1 : 0;
      },
      dish(u, D) {
        fly(D, u, 1.42, 1.56, 0);
      },
    },
    // a frog swallows it whole, and needs both eyes to push it down
    frog: {
      pose(u) {
        rest();
        M.sq -= env(u, 0.1, 0.4, 0.75, 0.8) * 0.12;
        M.big = Math.max(M.big, env(u, 0.1, 0.3, 0.8, 0.9));
        const z = env(u, 0.78, 0.84, 1.05, 1.12);
        M.open += z * 1.25;
        M.hf += z * 0.05;
        const g = u > 1.15 && u < 2.4 ? 1 : 0;
        M.puff = g * (0.9 - (u - 1.15) * 0.6);
        M.shut += g && sin(u * 14) > -0.2 ? 1 : 0;
        M.hu -= g * Math.max(0, sin(u * 14)) * 0.06;
        M.sq -= g * Math.max(0, sin(u * 14)) * 0.07;
        const b = env(u, 2.6, 2.7, 2.95, 3.05); // croak
        M.open += b * 1.1;
        M.sq += b * 0.12;
        M.y += hump(u, 2.6, 3) * 0.12;
        M.big = Math.max(M.big, env(u, 2.7, 2.75, 3.1, 3.2));
        M.joy += u > 3.15 ? 1 : 0;
      },
      dish(u, D) {
        if (u > 0.78 && u < 1.06) D.tongue = hump(u, 0.76, 1.08);
        if (u > 0.88) fly(D, u, 0.88, 1.04, 0);
      },
    },
    // a mouse hugs it: it is bigger than a mouse. Then goes round it, bite by bite
    mouse: {
      pose(u) {
        const h = env(u, 0.05, 0.25, 0.9, 1.05);
        both(1, -1.3, -0.02 + h * 0.25, -1.0);
        M.joy += h;
        M.hz += h * (0.25 + sin(u * 8) * 0.08);
        M.bx += h * 0.14;
        const k = env(u, 1.05, 1.15, 2.85, 2.95),
          s = sin(u * 34);
        M.hy += k * sin((u - 1.05) * 3.6) * 0.5;
        M.hx += k * (0.16 + s * 0.03);
        M.open += k * (0.2 + 0.2 * s);
        M.ear0 += k * s * 0.12;
        M.ear1 += k * s * 0.12;
        M.joy += u > 2.95 ? 1 : 0;
      },
      dish(u, D) {
        D.k = 0.62 * smooth(0, 0.25, u);
        D.ry = u > 1.05 ? (u - 1.05) * 3.6 : 0;
        D.s = 0.85 * left(u, [1.35, 0.85], [1.65, 0.7], [1.95, 0.55], [2.25, 0.4], [2.55, 0.25], [2.85, 0]);
      },
    },
    // a hedgehog has a good sniff. A... aah... tchoo! Where is it? Ah
    hedgehog: {
      pose(u) {
        rest();
        const s = env(u, 0.05, 0.2, 0.6, 0.7);
        M.hx += s * (0.35 + sin(u * 30) * 0.05);
        M.bx += s * 0.12;
        const a = env(u, 0.7, 0.95, 1.15, 1.2);
        M.hx -= a * 0.5;
        M.open += a * 0.8;
        M.shut += u > 0.75 && u < 1.4 ? 1 : 0;
        const t = env(u, 1.17, 1.22, 1.35, 1.5);
        M.hx += t * 0.55;
        M.bx += t * 0.22;
        M.sq -= t * 0.12;
        M.big = Math.max(M.big, env(u, 1.42, 1.5, 1.9, 2));
        const c = env(u, 1.85, 1.95, 2.1, 2.2); // it comes down again
        M.hx -= env(u, 1.42, 1.5, 2.1, 2.2) * 0.45;
        M.open += c * 1.2;
        both(env(u, 1.45, 1.6, 2.1, 2.2), -1.7, 0.4, -0.5);
        const e = u > 2.2 ? 1 : 0;
        M.joy += e;
        M.hz += e * sin(u * 8) * 0.12;
        chew(u, e);
      },
      dish(u, D) {
        if (u > 0.7 && u < 1.2) D.x = sin(u * 40) * 0.01;
        if (u > 1.2) (D.s = 0.8), fly(D, u, 1.22, 2.06, 2.1), (D.rx = u * 12);
      },
    },
  };
  // what a cup asks for: up with both hands, tip, aah; twice, and then whatever they like doing best
  const CUP = {
    pose(u) {
      const f = u % 1.05,
        up = env(f, 0.05, 0.28, 0.6, 0.78),
        ah = env(f, 0.78, 0.84, 1.0, 1.05);
      both(1, -0.95 - up * 0.6, -0.12, -0.8 - up * 0.62);
      M.hx -= up * 0.2;
      M.shut += up > 0.5 ? 1 : 0;
      M.open += ah * 0.8;
      M.joy += ah > 0.4 ? 1 : 0;
      M.y += ah * 0.03;
    },
    dish(u, D) {
      const f = u % 1.05,
        up = u < 2.1 ? env(f, 0.05, 0.28, 0.6, 0.78) : 0;
      D.plate = up;
    },
  };
  for (const k in WAY) ACTS['eat-' + k] = WAY[k].pose;
  ACTS['eat-cup'] = CUP.pose;
  const KIND = { groom: 'cat', twitch: 'rabbit', rub: 'otter', belly: 'bear', swish: 'fox', croak: 'frog', sniff: 'mouse', sneeze: 'hedgehog' },
    // who eats how: friends and shopkeepers by name, everybody else by what they are
    of = (c) => [c.reg?.id, c.who].find((id) => WAY[id]) || KIND[c.b.R.habit] || 'rabbit';
  const D = {};
  // where the food is now
  function dish(way, u) {
    D.k = D.up = D.x = D.y = D.z = D.rx = D.ry = D.rz = D.plate = D.head = D.tongue = 0;
    D.s = 1;
    (way === 'cup' ? CUP : WAY[way]).dish(clamp(u, 0, LEN), D);
    return D;
  }
  return { LEN, WAY, of, dish };
})();
