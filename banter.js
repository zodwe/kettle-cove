/* Guests who sit together talk to each other: one leans over and tells, the other listens, nods, cannot believe it, and in the end somebody laughs.
   No words are needed for that; what friends say to each other in words (Gossip in guests.js) is played the same way.
   Friends nod and laugh as they do with you (greetings.js). Every kind of visitor has a laugh of its own here.
   All of it happens on the chair, with hands above the table. */
const Banter = (() => {
  const { ACTS, NOW: M, arm, env, hump } = Moves,
    ease = smooth,
    { sin, cos, abs, max } = Math,
    calm = matchMedia('(prefers-reduced-motion:reduce)').matches,
    both = (k, x, z, e) => (arm(0, k, x, z, e), arm(1, k, x, z, e)),
    ears = (v) => ((M.ear0 += v), (M.ear1 += v)),
    // the mouth of somebody who talks: open and shut, never half open for long
    chatter = (u, k) => (M.open += k * (sin(u * 13) + sin(u * 7.3) * 0.7 > 0.1 ? 0.75 : 0)),
    lean = (k) => ((M.bx += 0.08 * k), (M.hx += 0.04 * k));

  /* ---------- telling, three ways ---------- */
  const TELL = [
    (u, k) => {
      // one hand paints it in the air
      arm(0, k, -1.25 + sin(u * 4.2) * 0.22, 0.3 + cos(u * 4.2) * 0.3, -0.7);
      arm(1, k, -0.95, 0.05, -0.68);
      M.hz += sin(u * 2.1) * 0.09 * k;
    },
    (u, k) => {
      // this big! And bigger still
      const w = 0.25 + 0.55 * abs(sin(u * 1.5));
      both(k, -1.15, w, -0.35);
      M.brow += 0.4 * k;
      M.hx += sin(u * 5.6) * 0.05 * k;
    },
    (u, k) => {
      // counts it off on the table top: first this, then that
      arm(0, k, -1.02 + max(0, sin(u * 6)) * 0.22, 0.1 + sin(u * 1.4) * 0.2, -0.62);
      arm(1, k, -0.95, 0.02, -0.72);
      M.hx += max(0, -sin(u * 6)) * 0.07 * k;
    },
  ];
  TELL.forEach((f, i) => {
    ACTS['tell-' + i] = (u, R) => {
      const k = env(u, 0, 0.25, R.tells - 0.3 || 2, R.tells || 2.3);
      f(u, k);
      lean(k);
      chatter(u, k);
      M.smile += 0.3 * k;
    };
  });
  /* ---------- listening ---------- */
  ACTS.hark = (u) => {
    // chin on a paw, and a nod now and then
    const k = ease(0, 0.35, u);
    arm(0, k, -1.42, -0.12, -1.55);
    arm(1, k, -0.95, 0.05, -0.7);
    M.hz += 0.1 * k;
    M.hx += (hump(u % 1.7, 0.7, 1) + hump(u % 1.7, 1, 1.3)) * 0.13;
    M.smile += 0.25 * k;
    ears(0.12 * k);
  };
  ACTS.whisper = (u) => {
    // a paw beside the mouth, far over the table; a look round first
    const k = env(u, 0.35, 0.6, 1.9, 2.1);
    M.hy += (hump(u, 0, 0.22) - hump(u, 0.18, 0.42)) * 0.7;
    arm(0, k, -1.5, 0.42, -1.45);
    arm(1, k, -0.95, 0.05, -0.7);
    M.bx += 0.13 * k;
    M.hx += 0.05 * k;
    chatter(u * 1.3, k);
    M.brow += 0.3 * k;
  };
  ACTS.agree = (u) => {
    // yes, yes, exactly!
    const k = env(u, 0, 0.15, 1.1, 1.3);
    M.hx += max(0, sin(u * 11)) * 0.2 * k;
    both(k, -0.95, 0.05, -0.68);
    M.smile += 0.5 * k;
    M.joy += env(u, 0.6, 0.75, 1.15, 1.3);
  };
  ACTS.nono = (u) => {
    // no! You are pulling my leg
    const k = env(u, 0, 0.15, 1.2, 1.4);
    M.hy += sin(u * 10) * 0.3 * k;
    arm(0, k, -1.2, 0.45 + sin(u * 10) * 0.16, -0.5);
    arm(1, k, -0.95, 0.05, -0.7);
    M.big = max(M.big, k * 0.7);
    M.brow += 0.4 * k;
  };

  /* ---------- a laugh for every kind of visitor ---------- */
  const LAUGH = {
    // into a paw, whiskers up, the tail goes like a pendulum
    cat: [1.7, (u, k) => {
      arm(0, k, -1.62, -0.1, -1.6);
      arm(1, k, -0.95, 0.05, -0.7);
      M.hx += 0.1 * k + sin(u * 20) * 0.025 * k;
      M.hz -= 0.12 * k;
      M.tailx += sin(u * 11) * 0.5 * k;
    }],
    // so quick that the ears flap
    rabbit: [1.5, (u, k) => {
      const s = abs(sin(u * 16));
      both(k, -1.35, -0.15, -1.3);
      M.y += s * 0.045 * k;
      M.ear0 += sin(u * 32) * 0.3 * k;
      M.ear1 -= sin(u * 32) * 0.3 * k;
      M.hx -= 0.05 * k;
    }],
    // pats the table: stop it, stop it!
    otter: [1.9, (u, k) => {
      arm(0, k, -0.98 - max(0, sin(u * 12)) * 0.4, 0.1, -0.62);
      arm(1, k, -0.7, -0.3, -1.2);
      M.hx += (0.12 + max(0, -sin(u * 12)) * 0.08) * k;
      M.rz += sin(u * 6) * 0.05 * k;
    }],
    // from deep down, slowly, and the whole belly goes along
    bear: [2.2, (u, k) => {
      const s = abs(sin(u * 7));
      both(k, -0.72, -0.28, -1.2);
      M.sq += (0.03 + s * 0.045) * k;
      M.hx -= (0.1 + s * 0.06) * k;
      M.bx -= 0.06 * k;
      M.y += s * 0.025 * k;
    }],
    // head thrown back, one bark, and a smug look afterwards
    fox: [1.8, (u, k) => {
      const a = env(u, 0.05, 0.18, 0.75, 1);
      M.hx -= 0.3 * a;
      M.bx -= 0.07 * a;
      both(k, -0.95, 0.12, -0.66);
      M.hz += 0.12 * env(u, 1, 1.15, 1.6, 1.8);
      M.tailx += sin(u * 8) * 0.35 * k;
      M.rz += sin(u * 18) * 0.025 * a;
    }],
    // blows up, holds it in, and out it comes
    frog: [2, (u, k) => {
      const hold = env(u, 0, 0.35, 0.6, 0.7),
        out = env(u, 0.65, 0.75, 1.7, 2);
      M.sq -= hold * 0.06 - abs(sin(u * 13)) * 0.05 * out;
      M.puff += hold * 0.8;
      M.wide += hold * 0.3;
      both(k, -0.98, 0.25 * out + 0.05, -0.65);
      M.y += abs(sin(u * 13)) * 0.04 * out;
    }],
    // so small that only the shoulders tell
    mouse: [1.6, (u, k) => {
      both(k, -1.55, -0.12, -1.55);
      M.u0 += abs(sin(u * 19)) * 0.03 * k;
      M.u1 += abs(cos(u * 19)) * 0.03 * k;
      M.hx += 0.14 * k;
      M.bx += 0.05 * k;
      ears(sin(u * 19) * 0.12 * k);
    }],
    // rocks to and fro like a little ball
    hedgehog: [1.9, (u, k) => {
      M.bx += sin(u * 9) * 0.09 * k;
      M.rx += sin(u * 9) * 0.05 * k;
      both(k, -0.9, 0.5, -0.8);
      M.hx -= 0.06 * k;
      M.y += abs(sin(u * 9)) * 0.02 * k;
    }],
  };
  for (const sp in LAUGH) {
    const [len, f] = LAUGH[sp];
    ACTS['laugh-' + sp] = (u) => {
      const k = env(u, 0, 0.16, len - 0.25, len);
      f(u, k);
      M.joy += k;
      M.open += 0.8 * k * (sp === 'cat' || sp === 'mouse' ? 0 : 1); // these two hide it
    };
  }

  /* ---------- who does what, and when ---------- */
  const named = (b) => typeof b.look === 'string' && Greet.WAYS[b.look];
  function tell(b, secs) {
    b.R.tells = secs;
    b.telling = ((b.telling ?? (Math.random() * 3) | 0) + 1) % 3;
    gesture(b, 'tell-' + b.telling, secs);
  }
  const DO = {
    tell,
    hark: (b, secs) => (named(b) ? gesture(b, 'g-ear-' + b.look, secs) : gesture(b, 'hark', secs)),
    whisper: (b) => gesture(b, 'whisper', 2.1),
    gasp: (b) => gesture(b, 'gasp', 1.15),
    agree: (b) => gesture(b, 'agree', 1.3),
    nono: (b) => gesture(b, 'nono', 1.4),
    laugh(b) {
      if (named(b)) return Greet.play(b, 'ha');
      const sp = LAUGH[b.look?.sp] ? b.look.sp : 'bear';
      gesture(b, 'laugh-' + sp, LAUGH[sp][0]);
    },
  };
  // [when, who (0 the one who starts), what, seconds]
  const SCENES = [
    // a joke: a moment until it is understood, then both
    [[0, 0, 'tell', 2.6], [0.1, 1, 'hark', 3], [3.1, 1, 'laugh'], [3.5, 0, 'laugh'], 5.6],
    // news
    [[0, 0, 'tell', 2.2], [0.1, 1, 'hark', 2.2], [2.3, 1, 'gasp'], [2.7, 0, 'agree'], [3.7, 1, 'tell', 1.8], [4.1, 0, 'hark', 1.6], 5.7],
    // a secret
    [[0, 0, 'whisper'], [0.3, 1, 'hark', 1.8], [2.1, 1, 'gasp'], [3.2, 0, 'laugh'], [3.4, 1, 'laugh'], 5.4],
    // a tall story
    [[0, 0, 'tell', 2.4], [0.1, 1, 'hark', 2.3], [2.4, 1, 'nono'], [2.6, 0, 'agree'], [3.9, 0, 'tell', 1.5], [4.1, 1, 'hark', 1.2], [5.3, 1, 'laugh'], 7],
    // of one mind
    [[0, 0, 'tell', 1.8], [0.1, 1, 'hark', 1.7], [1.9, 1, 'agree'], [3.1, 1, 'tell', 1.8], [3.2, 0, 'hark', 1.7], [4.9, 0, 'agree'], [5.2, 1, 'agree'], 6.5],
  ];
  // words in bubbles: the first line, then the answer after `wait` seconds
  const WORDS = (wait) => [[0, 0, 'tell', 2.8], [0.1, 1, 'hark', wait - 1.2], [wait - 1.1, 1, 'gasp'], [wait, 1, 'tell', 2.4], [wait + 0.1, 0, 'hark', 2.3], [wait + 2.6, 0, 'laugh'], [wait + 2.9, 1, 'laugh'], wait + 5];

  const on = []; // { a, b, t, i, L, end }
  let rest = 3, // until the next two put their heads together
    last = -1;
  const turned = (b, o) => {
    const d = Math.atan2(o.x - b.x, o.z - b.z) - b.ry;
    return Math.atan2(sin(d), cos(d));
  };
  // nobody talks who is being served, eats, sulks or is on the way out
  const free = (c) => c.b.sit && !c.sad && !c.nap && !c.banter && !Together.soon(c) && ['order', 'cook'].includes(c.st) && c.b.R.g.visible;
  function start(a, b, L) {
    for (const c of [a, b]) c.b.ry0 = c.b.ry;
    const s = { a, b, t: 0, i: 0, L: L.slice(0, -1).sort((x, y) => x[0] - y[0]), end: L.at(-1) };
    a.banter = b.banter = s;
    on.push(s);
    return s;
  }
  function stop(s) {
    for (const c of [s.a, s.b]) {
      if (c.banter === s) c.banter = null;
      if (c.b.sit && c.b.ry0 !== undefined) c.b.ry = c.b.ry0; // straight in front of the plate again
      c.b.ry0 = undefined;
      c.b.gaze = 0;
      c.fid = 0.5 + Math.random();
    }
    on.splice(on.indexOf(s), 1);
    rest = Math.min(rest, 6);
  }
  // from one table to the next, but not behind each other's back
  const far = (a, b) => Math.hypot(a.b.x - b.b.x, a.b.z - b.b.z);
  const near = (a, b) => far(a, b) < 4 && abs(turned(a.b, b.b)) < 2.1 && abs(turned(b.b, a.b)) < 2.1;
  function tick(dt, folk) {
    if (calm) return;
    for (const s of [...on]) {
      s.t += dt;
      const here = [s.a, s.b].every((c) => folk.includes(c) && c.b.sit && !c.sad && !['eat', 'ready', 'leave'].includes(c.st));
      if (!here || s.t > s.end) {
        stop(s);
        continue;
      }
      // face to face
      for (const [p, q] of [[s.a.b, s.b.b], [s.b.b, s.a.b]]) {
        p.ry = p.ry0;
        const d = turned(p, q);
        p.ry += clamp(d * 0.35, -0.5, 0.5); // the whole body turns a little on the chair, the head does the rest
        p.gaze = clamp(turned(p, q), -1.25, 1.25);
      }
      while (s.i < s.L.length && s.t >= s.L[s.i][0]) {
        const [, who, what, secs] = s.L[s.i++],
          b = (who ? s.b : s.a).b;
        DO[what](b, secs);
        if (what === 'laugh' && !s.loud) (s.loud = 1), Sound.voice?.(b.look, 'happy');
      }
    }
    if ((rest -= dt) > 0 || on.length > 1) return;
    rest = 1.2;
    const L = folk.filter(free);
    for (let i = L.length * 2; i-- > 0; ) {
      const a = L[(Math.random() * L.length) | 0],
        b = L.find((o) => o !== a && near(a, o));
      if (!b || !quiet(a) || !quiet(b)) continue;
      let k = (Math.random() * SCENES.length) | 0;
      if (k === last) k = (k + 1) % SCENES.length;
      last = k;
      if (k === 2 && far(a, b) > 2.6) k = 1; // no secrets across the room
      start(a, b, SCENES[k]);
      rest = 3 + Math.random() * 5;
      return;
    }
  }
  const quiet = (c) => !Bubbles.list.some((q) => q.body === c.b && q.kind === 'say');
  return {
    SCENES,
    LAUGH,
    tick,
    start,
    get on() {
      return on;
    },
    // two who have something to say to each other in words; the answer comes after `wait` seconds
    words(a, b, wait) {
      for (const c of [a, b]) if (on.includes(c.banter)) stop(c.banter);
      if (calm) return;
      start(a, b, WORDS(wait));
    },
  };
})();
