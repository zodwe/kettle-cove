/* Home life. Waking: a way for each kind of morning and one for each bed (wake). And what you do when you stand still for a while beside something in
   your own house: warm your hands, try the bath water, read, listen, look into the glass; and a turn in new clothes (tick, from game.js). */
const Homeways = (() => {
  const { ACTS, NOW: M, arm, env, hump } = Moves,
    { sin, abs, max } = Math,
    both = (k, x, z, e) => (arm(0, k, x, z, e), arm(1, k, x, z, e));

  /* ---------- sitting up in bed: about 2.4 seconds, all of it above the blanket ---------- */
  Object.assign(ACTS, {
    /* One last yawn. One hand covers the mouth, one reaches up, or both get a stretch. */
    'last-yawn'(u, R) {
      const k = env(u, 0, 0.34, 0.7, 1.07),
        n = R.sleepSide || 0,
        s = n === 2 ? 1 : -1;
      if (n === 0) both(k, -0.22, 2.02, -0.08);
      else {
        arm(n - 1, k, -1.69, -0.38, -0.49);
        arm(2 - n, k, -0.15, n === 1 ? 1.94 : 0.81, -0.14);
      }
      M.shut += k;
      M.hz += s * k * (n === 2 ? 0.28 : 0.12);
      M.bz += s * k * 0.07;
      M.hx -= k * (n === 2 ? -0.1 : 0.23);
      M.bx -= k * 0.09;
      M.open += k * (n === 2 ? 0.62 : 0.92);
      M.wide -= k * 0.22;
      M.sq += k * 0.045;
      M.still = 1;
    },
    // Pull the turned-down edge close. One cheek finds the pillow. A tiny start, then quiet.
    'snuggle'(u, R) {
      const n = R.sleepSide || 0,
        s = n === 0 ? 0 : n === 1 ? -1 : 1,
        settle = smooth(0.24, 1.23, u),
        tug = env(u, 0.08, 0.79, 1.17, 1.65),
        dream = env(u % 7.3, 2.35, 2.47, 2.56, 2.86),
        breath = sin(u * 1.7) * settle;
      M.shut += smooth(0.24, 0.53, u);
      M.hx += 0.12 * settle + 0.025 * breath;
      M.hy += s * (0.62 * settle - dream * 0.09);
      M.hz += (s || 1) * (0.08 * settle + 0.025 * breath);
      M.by += 0.15 * s * settle;
      M.sq += 0.012 * breath;
      M.open += (n ? 0.12 : 0.23) * settle + 0.06 * breath;
      M.wide -= 0.58 * settle;
      for (let i = 0; i < 2; i++) {
        const near = (i ? 1 : -1) === s, cuddle = near ? settle : tug;
        arm(i, Math.max(settle, tug), -0.73 - cuddle * 0.57 - (near ? 0.11 * dream : 0), -0.12 + (near ? 0.19 : 0), -0.52 - cuddle * 0.16);
      }
      M.still = 1;
    },
    'wake-sun'(u) {
      // so bright! A hand before the eyes, then arms wide to the morning
      const a = env(u, 0.05, 0.3, 0.85, 1.1),
        b = env(u, 1, 1.35, 1.95, 2.35);
      arm(0, a, -2.1, 0.02, -0.08);
      M.shut += a;
      M.hz -= a * 0.12;
      both(b, -0.3, 1.5, -0.1);
      M.hx -= b * 0.2;
      M.bx -= b * 0.08;
      M.joy += b;
      M.open += b * 0.5;
    },
    'wake-hot'(u) {
      // far too warm: a hand for a fan
      const k = env(u, 0.1, 0.4, 1.9, 2.3);
      arm(0, k, -1.35, 0.45 + sin(u * 15) * 0.22, -1.0);
      arm(1, k, 0.25, 0.75, -0.1); // leaning back on the other one
      M.bx -= k * 0.12;
      M.hx -= k * 0.12;
      M.hz += k * (0.1 + sin(u * 3) * 0.05);
      M.e0 -= k * 0.4;
      M.e1 -= k * 0.4;
      M.open += k * 0.45;
    },
    'wake-rain'(u) {
      // five more minutes: nods off again, starts, rubs an eye
      const a = env(u, 0, 0.45, 1, 1.12),
        b = env(u, 1.3, 1.5, 2.05, 2.35);
      M.hx += a * 0.36;
      M.hz += a * 0.2;
      M.bx += a * 0.08;
      M.shut += a + b;
      M.big = max(M.big, hump(u, 1.05, 1.35));
      M.sq += hump(u, 1.05, 1.35) * 0.06;
      arm(1, b, -2.08, 0.02 + sin(u * 17) * 0.08, -0.05);
      M.hz -= b * 0.14;
      M.open += b * 0.35;
    },
    'wake-snow'(u) {
      // brr! Arms round yourself, a shiver, warm breath on the paws
      const a = env(u, 0.05, 0.3, 1.05, 1.3),
        b = env(u, 1.2, 1.45, 2, 2.35),
        s = sin(u * 42);
      both(a, -0.95, -0.3, -1.3);
      M.x += a * s * 0.008;
      M.hz += a * s * 0.02;
      M.sq -= a * 0.05;
      M.shut += a;
      both(b, -1.25, -0.12 + sin(u * 14) * 0.05, -1.05);
      M.hx += b * 0.14;
      M.open += b * 0.3;
      M.wide -= b * 0.4;
    },
    'wake-wind'(u) {
      // what was that? One ear to the left, one to the right
      const l = env(u, 0.1, 0.35, 0.95, 1.15),
        r = env(u, 1.15, 1.4, 1.95, 2.3);
      arm(1, l, -1.0, 1.15, -1.5);
      arm(0, r, -1.0, 1.15, -1.5);
      M.hy += (l - r) * 0.45;
      M.hz += (r - l) * 0.14;
      M.big = max(M.big, max(l, r) * 0.7);
      M.brow += max(l, r) * 0.5;
      M.ear0 += (l - r) * 0.25;
      M.ear1 += (r - l) * 0.25;
    },
    'wake-leaf'(u) {
      // one long arm up, then the other, with a yawn that goes on and on
      const l = env(u, 0.05, 0.4, 0.9, 1.25),
        r = env(u, 1.05, 1.4, 1.9, 2.35);
      arm(0, l, -0.3, 1.72, 0);
      arm(1, r, -0.3, 1.72, 0);
      M.bz += (r - l) * 0.14;
      M.hz += (r - l) * 0.12;
      M.shut += env(u, 0.15, 0.35, 1.8, 2);
      M.open += env(u, 0.3, 0.6, 1.4, 1.8) * 0.9;
    },
    /* one for each bed, on every other day */
    'wake-hbed'(u) {
      // pats the good old blanket flat on both sides
      const k = env(u, 0.1, 0.35, 1.9, 2.3),
        s = sin(u * 9);
      arm(0, k, -0.75 - max(0, s) * 0.3, 0.42, -0.25);
      arm(1, k, -0.75 - max(0, -s) * 0.3, 0.42, -0.25);
      M.hx += k * 0.12;
      M.hz += k * s * 0.07;
      M.joy += env(u, 0.9, 1, 2, 2.1);
    },
    'wake-hboat'(u) {
      // two strokes with oars that are not there
      const k = env(u, 0.05, 0.25, 2.05, 2.35),
        s = sin((u - 0.2) * 5.9);
      both(k, -1.12 - s * 0.22, 0.12, -0.45 + s * 0.4);
      M.bx += k * s * 0.17;
      M.hx -= k * s * 0.08;
      M.joy += env(u, 1.2, 1.3, 2.1, 2.2);
    },
    'wake-hwood'(u) {
      // a young tree in the wind, and a deep breath of forest
      const k = env(u, 0.1, 0.5, 1.8, 2.3),
        s = sin(u * 3.4);
      arm(0, k, -0.15, 1.55 + s * 0.3, -0.15);
      arm(1, k, -0.15, 1.55 - s * 0.3, -0.15);
      M.bz += k * s * 0.1;
      M.hz += k * s * 0.08;
      M.hx -= k * 0.2;
      M.shut += k;
      M.sq += hump(u, 0.4, 1.6) * 0.05;
    },
    'wake-hcanopy'(u) {
      // good morning, dear subjects: a very small wave to either side
      const k = env(u, 0.1, 0.4, 1.95, 2.3),
        side = sin(u * 2.7 - 0.3);
      arm(0, k, -0.5, 1.35, -0.75 + sin(u * 10) * 0.16);
      arm(1, k, -0.75, -0.1, -0.95);
      M.hy += k * side * 0.35;
      M.hx -= k * 0.1;
      M.joy += k;
    },
    'wake-hshell'(u) {
      // is that the sea in there? A hand behind the ear, and then a smile
      const k = env(u, 0.1, 0.4, 1.5, 1.8),
        j = env(u, 1.6, 1.7, 2.2, 2.35);
      arm(1, k, -0.6, 1.3, -1.5);
      M.hz -= k * 0.22;
      M.hy += k * 0.2;
      M.shut += k;
      M.joy += j;
      M.sq += hump(u, 1.6, 2) * 0.05;
      both(j, -0.8, 0.1, -0.8);
    },
    'wake-hmoon'(u) {
      // still half flying: slow wings
      const k = env(u, 0.1, 0.4, 1.9, 2.3),
        s = sin(u * 5.2);
      both(k, -0.1, 1.2 + s * 0.38, -0.12);
      M.sq += k * s * 0.03;
      M.hx -= k * 0.12;
      M.shut += u < 1.3 ? k : 0;
      M.joy += env(u, 1.3, 1.4, 2.1, 2.2);
    },

    /* ---------- up and about ---------- */
    'home-warm'(u) {
      // both palms to the fire, rubbed together now and then
      const k = env(u, 0, 0.4, 5.4, 5.9),
        rub = env(u % 2.9, 1.7, 1.9, 2.6, 2.8);
      both(k, lerp(-1.2, -1.0, rub), lerp(0.18, -0.14, rub) + sin(u * 16) * 0.05 * rub, lerp(-0.12, -0.8, rub));
      M.bx += k * 0.1;
      M.hz += k * sin(u * 1.1) * 0.07;
      M.joy += rub * k;
      M.shut += u > 3.2 && u < 4.4 ? 1 : 0;
    },
    'home-bath'(u) {
      // a finger in the water: just right! A little splash
      const k = env(u, 0, 0.4, 3, 3.4),
        s = env(u, 1.5, 1.7, 2.7, 2.9);
      arm(1, k, -0.95 + sin(u * 11) * 0.16 * s, 0.1 + sin(u * 5.5) * 0.12 * s, -0.12);
      arm(0, k, 0.2, 0.5, -0.2);
      M.bx += k * 0.26;
      M.hx += k * 0.06;
      M.big = max(M.big, hump(u, 0.5, 1.3) * 0.7);
      M.joy += s;
    },
    'home-read'(u) {
      // a book in both hands, a page turned every so often; the last one is the funny one
      const k = env(u, 0, 0.35, 8.2, 8.7),
        p = u % 2.6,
        turn = u < 7.6 ? env(p, 2, 2.2, 2.35, 2.6) : 0;
      arm(0, k, -0.95, -0.02, -0.62);
      arm(1, k, -0.95 - turn * 0.14, -0.02 - turn * 0.3, -0.62 - turn * 0.2);
      M.hx += k * 0.2;
      M.hy += k * (p / 2.6 - 0.5) * 0.26 * (1 - turn);
      M.joy += env(u, 6.4, 6.5, 7.9, 8);
      M.sq += u > 6.4 && u < 7.4 ? abs(sin(u * 12)) * 0.02 : 0;
    },
    'home-hear'(u) {
      // eyes shut, from one foot to the other
      const k = env(u, 0, 0.5, 5.2, 5.8),
        s = sin(u * 2.6);
      both(k, -0.7, -0.05, -1.05);
      M.rz += k * s * 0.05;
      M.hz += k * s * 0.14;
      M.shut += k;
      M.smile += k * 0.4;
    },
    'home-glass'(u) {
      // this side, that side, a lock put right
      const k = env(u, 0, 0.3, 3.6, 4),
        a = env(u, 2, 2.3, 3.2, 3.5);
      M.hy += k * (1 - a) * sin(u * 2.9) * 0.45;
      M.hx -= k * 0.05;
      arm(0, a, -0.9, 1.2 + sin(u * 13) * 0.07, -1.5);
      M.hz += a * 0.1;
      M.joy += a;
    },
    'home-turn'(u) {
      // new clothes: a look down at them, and once round
      const a = env(u, 0, 0.25, 0.75, 1),
        q = smooth(1, 1.9, u),
        b = env(u, 0.95, 1.2, 2.2, 2.6);
      M.hx += a * 0.3;
      M.hy += a * sin(u * 7) * 0.2;
      both(a, -0.2, 0.55, -0.2);
      M.ry += u < 1.9 ? q * TAU : 0;
      M.y += hump(u, 1, 1.9) * 0.05;
      both(b, -0.05, 0.85, -0.1);
      M.joy += b;
      M.open += b * 0.4;
    },
  });
  const BED = Object.keys(Homeware.BEDS);
  // which way to wake on day n
  const wake = ({ bed, weather, season, n }) => 'wake-' + (n % 2 && BED.includes(bed) ? bed : weather === 'sun' ? ['sun', 'snow', 'leaf', 'hot'][season] : weather === 'wind' && season === 1 ? 'snow' : weather);

  /* ---------- standing about at home ---------- */
  // piece: what is done there, for how long, the feeling that goes with it, and whether you face it
  const read = ['home-read', 8.7, 'spark'],
    bath = ['home-bath', 3.4, 'heart', 1],
    hear = ['home-hear', 5.8, 'note'],
    AT = { hfire: ['home-warm', 5.9, 'heart', 1], hchair: read, hstudy: read, hdesk: read, hwindow: read, hrock: read, htub: bath, hbarrel: bath, hrecord: hear, hmusic: hear, hdress: ['home-glass', 4, 'spark', 1] };
  let t = 0, // how long you have stood still
    x = 0,
    z = 0,
    last = '',
    worn = '',
    book = null,
    on = null; // what you are doing
  function pages() {
    // open towards the reader: origin in the middle of the back
    const k = new Kit();
    for (const s of [-1, 1]) {
      k.lo('#e8604f', [s * 0.105, 0, 0], 0.22, 0.27, 0.022, 0.008, [0, s * 0.3, 0]);
      k.lo('#fff8ea', [s * 0.1, 0.004, -0.022], 0.195, 0.24, 0.03, 0.01, [0, s * 0.3, 0]);
    }
    k.lo('#c94a40', [0, 0, 0.026], 0.045, 0.27, 0.022, 0.008);
    const m = k.mesh('lit');
    m.position.set(0, 0.47, 0.45);
    m.scale.setScalar(0.9);
    m.rotation.x = -0.75;
    return m;
  }
  function stop(you) {
    if (you.act === on) you.act = null;
    book?.parent?.remove(book);
    on = null;
    t = 0;
  }
  function begin(you, act, secs) {
    on = act;
    gesture(you, act, secs);
    if (act !== 'home-read') return;
    book ||= pages();
    you.R.b.body.add(book);
  }
  const near = (you) => {
    let best = null,
      bd = 0.85;
    for (const p of Nest.now.decor) {
      if (!AT[p.id] || p.id === last) continue;
      const [a, b, w, d] = Nest.foot(p),
        far = Math.hypot(max(0, abs(you.x - Nest.OX - a) - w), max(0, abs(you.z - b) - d));
      if (far < bd) (bd = far), (best = p);
    }
    return best;
  };
  // free: nothing else is going on. clothes: what you wear, as one word
  function tick(dt, you, free, clothes) {
    const home = Nest.here(you.x),
      still = you.x === x && you.z === z && !you.mv && !you.path.length;
    x = you.x;
    z = you.z;
    if (on && (!home || !free || !still || you.act !== on)) stop(you);
    if (!home) return void ((worn = clothes), (last = ''), (t = 0));
    if (!free || on) return;
    if (worn !== clothes) {
      worn = clothes;
      if (!you.act && still) (you.ry = 0), begin(you, 'home-turn', 2.6);
      return;
    }
    if (!still || you.act) return void (t = 0);
    if ((t += dt) < 5) return;
    t = 0;
    const p = near(you);
    last = p ? p.id : '';
    if (!p) return;
    const [act, secs, feel, to] = AT[p.id];
    you.ry = to ? Math.atan2(p.x + Nest.OX - you.x, p.z - you.z) : 0;
    begin(you, act, secs);
    emote(you, feel, 1.8);
  }
  return { wake, tick, AT, pages, get on() { return on; }, get book() { return book; } };
})();
