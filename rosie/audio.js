/* All sound is made here in code: no files. Short samples of a few instruments are worked out once (plain maths, a piece at a time
   after the first tap) and then simply played back, which costs a phone far less than building every note from oscillators.
   Everything is written in C and moved to the key of the season, effects and voices too, so whatever happens fits the music. */
const Sound = (() => {
  let SR = 22050; // samples a second; dull sounds are made at half of it (see buf), for half the work and memory
  const TAU = Math.PI * 2,
    hz = (m) => 440 * 2 ** ((m - 69) / 12),
    lim = (v, a, b) => Math.max(a, Math.min(b, v)),
    mix = (a, b, k) => a + (b - a) * k,
    seeded = (a) => () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  let rnd = Math.random;
  const pick = (l) => l[(rnd() * l.length) | 0];

  /* ---------- small tools for making samples ---------- */
  const blank = (secs) => new Float32Array(Math.ceil(secs * SR));
  // add a sine that dies away over `dec` seconds (0: steady). Two multiplications a sample, no Math.sin in the loop.
  function ring(x, f, a, dec = 0, ph = 0) {
    if (f > SR * 0.44) return;
    const w = (TAU * f) / SR,
      r = dec ? Math.exp(-1 / (dec * SR)) : 1,
      c = 2 * r * Math.cos(w),
      rr = r * r;
    let y1 = (a * Math.sin(ph - w)) / r,
      y2 = (a * Math.sin(ph - 2 * w)) / rr;
    for (let i = 0; i < x.length; i++) {
      const y = c * y1 - rr * y2;
      x[i] += y;
      y2 = y1;
      y1 = y;
    }
  }
  const hiss = (secs, q) => blank(secs).map(() => q() * 2 - 1);
  // a filter that may move: f in Hz, or a function of the time in seconds. kind: low, band, high
  function filt(x, f, q = 0.8, kind = 'band') {
    let lo = 0,
      ba = 0,
      g = 0;
    const move = typeof f === 'function',
      k = 1 / q;
    for (let i = 0; i < x.length; i++) {
      if (!i || (move && i % 16 === 0)) g = Math.tan((Math.PI * Math.min(move ? f(i / SR) : f, SR * 0.45)) / SR);
      const hi = (x[i] - lo - (k + g) * ba) / (1 + k * g + g * g),
        b = g * hi + ba,
        l = g * b + lo;
      ba = g * hi + b;
      lo = g * b + l;
      x[i] = kind === 'band' ? b * k : kind === 'low' ? l : hi;
    }
    return x;
  }
  const env = (x, fn) => {
    for (let i = 0; i < x.length; i++) x[i] *= fn(i / SR);
    return x;
  };
  const add = (x, y, k = 1, at = 0) => {
    for (let i = 0, o = Math.round(at * SR); i < y.length && o + i < x.length; i++) x[o + i] += y[i] * k;
    return x;
  };
  // the same height for all, and soft at both ends so that nothing ever clicks
  function done(x, a = 0.003, r = 0.03) {
    let p = 1e-9,
      dc = 0;
    for (const v of x) dc += v;
    dc /= x.length;
    for (let i = 0; i < x.length; i++) p = Math.max(p, Math.abs((x[i] -= dc)));
    const A = Math.max(1, a * SR),
      L = r * SR;
    for (let i = 0; i < x.length; i++) x[i] *= (Math.min(1, i / A) * Math.min(1, (x.length - 1 - i) / L)) / p;
    return x;
  }
  // a loop without a seam: the tail is folded over the start
  function loop(x, secs) {
    const n = Math.round(secs * SR),
      o = x.subarray(0, x.length - n).slice(),
      m = x.length - n;
    let p = 1e-9;
    for (let i = 0; i < n; i++) {
      const k = i / n;
      o[i] = x[i] * Math.sqrt(k) + x[m + i] * Math.sqrt(1 - k);
    }
    for (const v of o) p = Math.max(p, Math.abs(v));
    return o.map((v) => v / p);
  }

  /* ---------- instruments: at: the notes that are made, the ones between are played a little faster or slower ---------- */
  const TONES = {
    // felt piano: two strings a hair apart, a soft hammer
    pno: {
      at: [46, 53, 60, 67, 74, 81, 88],
      make(m, q) {
        const f = hz(m),
          x = blank(lim(3.2 - (m - 46) * 0.04, 1.5, 3.2)),
          d = 1.15 * 2 ** ((60 - m) / 20),
          dark = m < 56 ? 1.15 : 1.75;
        for (let n = 1; n < 10; n++)
          for (const s of [-0.0004, 0.0004]) ring(x, f * n * Math.sqrt(1 + 0.0004 * n * n) * (1 + s), n ** -dark, d / (1 + 0.4 * (n - 1)), q() * 0.6);
        return done(add(x, env(filt(hiss(0.09, q), 420, 0.7, 'low'), (t) => Math.exp(-t * 55)), 0.35), 0.006, 0.3);
      },
    },
    // ukulele: a plucked string (noise going round and round a short line, losing its edge)
    uke: {
      at: [55, 62, 69, 76],
      make(m, q) {
        const x = blank(1.5),
          D = SR / hz(m) - 0.3,
          e = hiss(D / SR + 0.001, q);
        filt(e, 3000, 0.6, 'low');
        const bite = Math.round(D * 0.22);
        for (let i = 0; i < x.length; i++) {
          let v = i < D ? e[i] - (i >= bite ? e[i - bite] : 0) : 0;
          if (i > D + 1) {
            const p = i - D,
              j = p | 0,
              k = p - j;
            v += 0.996 * (0.7 * (x[j] * (1 - k) + x[j + 1] * k) + 0.3 * (x[j - 1] * (1 - k) + x[j] * k));
          }
          x[i] = v;
        }
        ring(x, 236, 0.05, 0.05);
        return done(x, 0.005, 0.3); // the pad of a thumb, not a nail
      },
    },
    // concertina: two reeds, one slightly sharp, so the tone shimmers
    reed: {
      at: [60, 67, 74, 81],
      make(m, q) {
        const f = hz(m),
          x = blank(3);
        for (let n = 1; n < 13; n++) {
          const a = n ** -1.25 * (1 + 0.7 * Math.exp(-(((f * n - 1250) / 500) ** 2))) * (f * n > 3200 ? 0.35 : 1);
          ring(x, f * n * 0.9988, a, 0, q() * TAU);
          ring(x, f * n * 1.0022, a * 0.7, 0, q() * TAU);
        }
        return done(x, 0.03, 0.2);
      },
    },
    // clarinet: odd overtones, a breath, a vibrato that comes in late
    clar: {
      at: [60, 67, 74, 81],
      make(m, q) {
        const f = hz(m),
          x = blank(3),
          H = [1, 0.05, 0.34, 0.04, 0.14, 0.02, 0.05].filter((a, i) => f * (i + 1) < 7000);
        let p = 0;
        for (let i = 0; i < x.length; i++) {
          const t = i / SR;
          p += (TAU * f * (1 + 0.0032 * Math.sin(TAU * 4.9 * t) * lim((t - 0.35) * 2, 0, 1))) / SR;
          let v = 0;
          for (let n = 0; n < H.length; n++) v += H[n] * Math.sin(p * (n + 1));
          x[i] = v;
        }
        return done(add(x, filt(hiss(3, q), f * 2, 0.8), 0.025), 0.03, 0.2);
      },
    },
    // music box: small steel teeth
    box: {
      at: [72, 79, 86, 93],
      make(m, q) {
        const f = hz(m),
          x = blank(2.2);
        for (const [n, a, d] of [[1, 1, 0.75], [2.002, 0.16, 0.45], [3.01, 0.17, 0.25], [5.42, 0.07, 0.09], [8.9, 0.03, 0.03]]) ring(x, f * n, a, d);
        return done(x, 0.0025, 0.3);
      },
    },
    // plucked bass: strong overtones, because a phone can not play the bottom of it
    bass: {
      at: [36, 43, 50],
      make(m, q) {
        const x = blank(1.9);
        [1, 0.85, 0.6, 0.36, 0.18, 0.09, 0.04].forEach((a, n) => ring(x, hz(m) * (n + 1) * (1 + 0.0002 * n * n), a, 0.62 / (1 + 0.28 * n), q()));
        return done(x, 0.009, 0.4);
      },
    },
    // Rory, singing with his mouth half shut: a buzz shaped by a throat, sliding into the note
    hum: {
      at: [55, 62, 69],
      make(m, q) {
        const f = hz(m),
          x = blank(2.6),
          peak = (h) => Math.exp(-(((h - 430) / 210) ** 2)) + 0.42 * Math.exp(-(((h - 860) / 260) ** 2)) + 0.1 * Math.exp(-(((h - 2500) / 500) ** 2)) + 0.03,
          H = Array.from({ length: 14 }, (_, n) => (f * (n + 1) < 5200 ? peak(f * (n + 1)) * (n + 1) ** -0.35 : 0));
        let p = 0;
        for (let i = 0; i < x.length; i++) {
          const t = i / SR;
          p += (TAU * f * (1 - 0.03 * Math.exp(-t * 26) + 0.0055 * Math.sin(TAU * 5.1 * t) * lim((t - 0.25) * 3, 0, 1))) / SR;
          let v = 0;
          for (let n = 0; n < H.length; n++) if (H[n]) v += H[n] * Math.sin(p * (n + 1));
          x[i] = v;
        }
        return done(add(x, filt(hiss(2.6, q), 900, 0.7), 0.012), 0.05, 0.25);
      },
    },
    // far strings
    pad: {
      at: [50, 57, 64, 71],
      make(m, q) {
        const x = blank(5.6);
        for (const c of [0.9975, 1, 1.0027]) for (let n = 1; n < 7; n++) ring(x, hz(m) * n * c, n ** -1.7, 0, q() * TAU);
        return done(x, 0.05, 0.4);
      },
    },
  };

  /* ---------- noises: q is a random source, so each is the same on every visit ---------- */
  const BIRDS = [
    [[96, 100, 0.09], [96, 100, 0.09], [103, 100, 0.14]],
    [[100, 98, 0.16], [96, 96, 0.22]],
    [[91, 103, 0.05], [91, 103, 0.05], [91, 103, 0.05], [96, 98, 0.12]],
    [[103, 101, 0.07], [100, 98, 0.07], [96, 95, 0.07], [91, 91, 0.2], [96, 96, 0.12]],
  ];
  // whistles gliding from one note to another
  function whistle(L, gap, second = 0.06) {
    const x = blank(L.reduce((a, n) => a + n[2] + gap, 0.05));
    let at = 0;
    for (const [a, b, d] of L) {
      const n = Math.round(d * SR),
        o = Math.round(at * SR);
      let p = 0;
      for (let i = 0; i < n; i++) {
        const k = i / n;
        p += (TAU * hz(mix(a, b, k * k))) / SR;
        x[o + i] += (Math.sin(p) + second * Math.sin(p * 2)) * Math.sin(Math.PI * k) ** 0.8;
      }
      at += d + gap;
    }
    return x;
  }
  // a soft step: a dull thump and some grit
  const step = (q, f, grit, gf, len, k) => {
    const x = blank(len + 0.05);
    ring(x, f * (0.92 + q() * 0.16), 1, 0.022);
    ring(x, f * 2.1, 0.4, 0.014);
    const g = env(filt(hiss(len, q), gf, 0.7), (t) => Math.exp(-t / (len * 0.28)) * (k ? 0.25 + 0.75 * (Math.sin(t * k + 1) > 0.2) : 1));
    return done(add(x, g, grit), 0.004, 0.03);
  };
  const NOISES = {
    grass: (q) => step(q, 150, 1.5, 1500 + q() * 500, 0.1),
    stone: (q) => step(q, 330, 0.8, 2100, 0.05),
    // a plate on a wooden table: two rims of china, one just after the other
    clink(q) {
      const x = blank(0.7);
      ring(x, 190, 0.5, 0.016);
      for (const [f, a, d] of [[2093, 0.5, 0.13], [3390, 0.3, 0.09], [5230, 0.16, 0.05], [7010, 0.07, 0.03]]) ring(x, f, a, d, q() * 0.3);
      const y = blank(0.6);
      for (const [f, a, d] of [[2637, 0.4, 0.16], [4310, 0.2, 0.09], [6700, 0.08, 0.04]]) ring(y, f, a, d, q() * 0.3);
      return done(add(x, y, 0.8, 0.055), 0.002, 0.12);
    },
    wood: (q) => step(q, 205 + q() * 30, 0.35, 900, 0.07),
    sand: (q) => step(q, 120, 2.6, 2300 + q() * 500, 0.15),
    snow: (q) => step(q, 140, 3, 1250 + q() * 200, 0.17, 210),
    // leaves
    rustle(q) {
      const x = blank(0.55);
      for (let i = 0; i < 16; i++) add(x, env(filt(hiss(0.09, q), 1700 + q() * 2200, 1.4), (t) => Math.sin(Math.PI * Math.min(1, t / 0.085)) ** 2), 0.3 + q(), q() * 0.42);
      return done(x, 0.02, 0.1);
    },
    /* mouths: what food says when it is bitten, and drinks when they go down */
    // hard and dry: a handful of small cracks, the big ones first
    crunch(q) {
      const x = blank(0.24);
      for (let i = 0; i < 13; i++) add(x, env(filt(hiss(0.03, q), 900 + q() * 1900, 1.6), (t) => Math.exp(-t * 150)), (1 - i / 16) * (0.5 + q()), q() * q() * 0.17);
      ring(x, 260, 0.25, 0.018);
      return done(x, 0.002, 0.05);
    },
    // thin and light, like the first bite of a wafer
    crisp(q) {
      const x = blank(0.2);
      for (let i = 0; i < 9; i++) add(x, env(filt(hiss(0.018, q), 2600 + q() * 2600, 2), (t) => Math.exp(-t * 230)), 0.4 + q() * 0.8, i * 0.013 + q() * 0.012);
      return done(x, 0.002, 0.04);
    },
    // one clean crack: sugar, a pod, chocolate
    snap(q) {
      const x = blank(0.14);
      ring(x, 880, 0.7, 0.012);
      ring(x, 1510, 0.4, 0.008);
      return done(add(x, env(filt(hiss(0.05, q), 3000, 1.1), (t) => Math.exp(-t * 120)), 1.2), 0.001, 0.04);
    },
    // soft: lips close over it
    munch(q) {
      const x = env(filt(hiss(0.17, q), (t) => 420 + 900 * Math.sin(Math.min(1, t / 0.15) * Math.PI), 2.4), (t) => Math.sin(Math.PI * Math.min(1, t / 0.16)) ** 1.4);
      const y = blank(0.17);
      ring(y, 175, 0.4, 0.03);
      return done(add(x, y, 1), 0.01, 0.04);
    },
    // wet and round: jelly, cream, rice
    squish(q) {
      const x = blank(0.2);
      let p = 0;
      const n = hiss(0.2, q);
      for (let i = 0; i < x.length; i++) {
        const t = i / SR,
          k = Math.min(1, t / 0.15);
        p += (TAU * (300 + 330 * Math.sin(k * Math.PI) + 45 * n[i])) / SR;
        x[i] = Math.sin(p) * Math.sin(Math.PI * k) * (0.7 + 0.3 * Math.sin(t * 240));
      }
      return done(x, 0.01, 0.04);
    },
    // air and noodles: it climbs until it is in
    slurp(q) {
      const x = env(filt(hiss(0.42, q), (t) => 750 + 2300 * Math.min(1, t / 0.36) ** 1.6, 3.2), (t) => Math.sin(Math.PI * Math.min(1, t / 0.41)) ** 0.7 * (0.65 + 0.35 * Math.sin(t * 170 + 5 * Math.sin(t * 23))));
      return done(x, 0.03, 0.04);
    },
    // hardly anything: a little air over hot tea
    sip(q) {
      const x = env(filt(hiss(0.2, q), (t) => 1700 + 1500 * Math.min(1, t / 0.18), 4), (t) => Math.sin(Math.PI * Math.min(1, t / 0.19)) ** 1.2);
      return done(x, 0.02, 0.04);
    },
    // down it goes: a drop that falls in a bottle
    gulp() {
      const x = blank(0.2);
      let p = 0;
      for (let i = 0; i < x.length; i++) {
        const t = i / SR,
          k = Math.min(1, t / 0.075);
        p += (TAU * (430 - 220 * k + (t > 0.075 ? 380 * Math.min(1, (t - 0.075) / 0.07) : 0))) / SR;
        x[i] = Math.sin(p) * Math.min(1, t / 0.01) * (t < 0.075 ? 1 : 0.55) * Math.exp(-t * 9);
      }
      return done(x, 0.006, 0.05);
    },
    // a tongue
    lick(q) {
      const x = env(filt(hiss(0.1, q), (t) => 1100 + 1400 * t * 10, 3), (t) => Math.sin(Math.PI * Math.min(1, t / 0.095)));
      ring(x, 640, 0.3, 0.012);
      return done(x, 0.006, 0.03);
    },
    // the end of a straw: bubbles that find no more to drink
    rattle(q) {
      const x = blank(0.62);
      for (let i = 0; i < 17; i++) {
        const y = blank(0.05),
          f = 260 + q() * 420;
        let p = 0;
        for (let j = 0; j < y.length; j++) {
          const t = j / SR;
          p += (TAU * (f + 5200 * t)) / SR;
          y[j] = Math.sin(p) * Math.sin(Math.PI * Math.min(1, t / 0.045));
        }
        add(x, y, 0.5 + q() * 0.6, i * 0.032 + q() * 0.02);
      }
      return done(add(x, env(filt(hiss(0.6, q), 1500, 1.6), (t) => Math.sin(Math.PI * Math.min(1, t / 0.58))), 0.35), 0.01, 0.06);
    },
    // blowing into it
    blub(q) {
      const x = blank(0.5);
      for (let i = 0; i < 7; i++) add(x, NOISES.plop(), 0.6 + q() * 0.4, i * 0.055 + q() * 0.015);
      return done(x, 0.004, 0.06);
    },
    // oh, pardon
    burp() {
      const x = blank(0.3);
      let p = 0;
      for (let i = 0; i < x.length; i++) {
        const t = i / SR,
          f = 118 + 46 * Math.sin(Math.min(1, t / 0.26) * Math.PI);
        p += (TAU * f) / SR;
        const pulse = 0.5 + 0.5 * Math.sin(p * 0.25);
        x[i] = (Math.sin(p) + 0.8 * Math.sin(2 * p) + 0.7 * Math.sin(3 * p) + 0.45 * Math.sin(4 * p) + 0.25 * Math.sin(5 * p)) * Math.sin(Math.PI * Math.min(1, t / 0.28)) ** 0.6 * (0.6 + 0.4 * pulse);
      }
      return done(filt(x, 900, 0.8, 'low'), 0.015, 0.05);
    },
    puff: (q) => done(env(filt(hiss(0.4, q), 900, 0.8), (t) => Math.sin(Math.PI * Math.min(1, t / 0.38)) ** 1.5), 0.03, 0.08),
    // axe on a log: low knock and a crack
    // a pair of scissors: two blades, a breath apart
    snip(q) {
      const x = blank(0.2);
      for (const [at, v] of [[0, 0.7], [0.07, 1]]) add(x, env(filt(hiss(0.05, q), 5200, 2.2), (t) => Math.exp(-t * 90)), v, at);
      ring(x, 4186, 0.05, 0.03);
      return done(x, 0.001, 0.05);
    },
    chop(q) {
      const x = blank(0.32);
      ring(x, 196, 1, 0.05);
      ring(x, 294, 0.8, 0.035);
      ring(x, 523, 0.4, 0.02);
      return done(add(x, env(filt(hiss(0.08, q), 1500, 0.8), (t) => Math.exp(-t * 60)), 1), 0.002, 0.08);
    },
    knock(q) {
      const x = blank(0.25);
      ring(x, 392, 1, 0.03);
      ring(x, 622, 0.5, 0.018);
      ring(x, 1046, 0.2, 0.01);
      return done(add(x, env(filt(hiss(0.04, q), 2300, 0.7), (t) => Math.exp(-t * 130)), 0.6), 0.002, 0.06);
    },
    tick(q) {
      const x = blank(0.09);
      ring(x, 1046, 1, 0.012);
      ring(x, 1568, 0.4, 0.007);
      return done(x, 0.002, 0.03);
    },
    // water: a bubble closing
    plop() {
      const x = blank(0.3);
      let p = 0;
      for (let i = 0; i < x.length; i++) {
        const t = i / SR;
        p += (TAU * (330 + 620 * Math.min(1, t / 0.09) ** 2)) / SR;
        x[i] = Math.sin(p) * Math.min(1, t / 0.012) * Math.exp(-t * 21);
      }
      return done(x, 0.004, 0.05);
    },
    splash(q) {
      const x = env(filt(hiss(0.7, q), (t) => 2600 - 2200 * Math.min(1, t * 1.8), 0.6), (t) => Math.min(1, t / 0.02) * Math.exp(-t * 7));
      for (let i = 0; i < 6; i++) add(x, NOISES.plop(), 0.12 + q() * 0.1, 0.06 + q() * 0.3);
      return done(x, 0.01, 0.2);
    },
    // a line flying out
    whoosh: (q) => done(env(filt(hiss(0.5, q), (t) => 700 + 2300 * Math.sin(Math.PI * Math.min(1, t * 2)), 1.6), (t) => Math.sin(Math.PI * Math.min(1, t * 2)) ** 2), 0.03, 0.1),
    ratchet(q) {
      const x = blank(0.34),
        k = NOISES.tick(q);
      for (let i = 0; i < 6; i++) add(x, k, 0.6 + 0.4 * (i % 2), i * 0.046);
      return done(x);
    },
    paper: (q) => done(env(filt(hiss(0.26, q), (t) => 1500 + 5200 * t, 0.9), (t) => Math.sin(Math.PI * Math.min(1, t * 3.9)) ** 1.5 * (0.6 + 0.4 * Math.sin(t * 160))), 0.02, 0.06),
    sizzle: (q) => done(env(filt(hiss(0.8, q), 3400, 0.7), (t) => Math.min(1, t / 0.05) * Math.exp(-t * 4) * (0.7 + 0.3 * Math.sin(t * 90 + 3 * Math.sin(t * 37)))), 0.02, 0.2),
    brush: (q) => done(env(filt(hiss(0.3, q), 3300, 0.6), (t) => Math.sin(Math.PI * Math.min(1, t / 0.28)) ** 1.3), 0.02, 0.08),
    // something very large turning over in its sleep, two notes a fifth apart
    oom() {
      const x = blank(5);
      let p = 0;
      for (let i = 0; i < x.length; i++) {
        const t = i / SR,
          s = lim((t - 0.9) / 1.1, 0, 1),
          b = lim((t - 3) / 1.6, 0, 1);
        p += (TAU * hz(36 + 7 * s * s * (3 - 2 * s) - 3 * b * b + 0.12 * Math.sin(t * 11))) / SR;
        const o = 0.4 + 0.6 * s * (1 - b);
        x[i] = (0.8 * Math.sin(p) + Math.sin(2 * p) + (0.4 + 0.4 * o) * Math.sin(3 * p) + 0.5 * o * Math.sin(4 * p) + 0.2 * o * Math.sin(5 * p) + 0.1 * o * Math.sin(6 * p)) * Math.sin(Math.PI * Math.min(1, t / 5)) ** 0.9;
      }
      return done(x, 0.2, 0.5);
    },
    purr(q) {
      const x = filt(filt(hiss(1.5, q), 330, 0.7, 'low'), 420, 0.7, 'low');
      return done(env(x, (t) => Math.max(0, Math.sin(TAU * 24 * t)) ** 2 * Math.sin((Math.PI * t) / 1.5) ** 0.6), 0.05, 0.2);
    },
    // Benji, being rude: a loose flutter that slides down and gives up
    toot(q) {
      const x = blank(0.85);
      let p = 0;
      for (let i = 0; i < x.length; i++) {
        const t = i / SR,
          k = t / 0.85;
        p += (TAU * (112 - 46 * k + 14 * Math.sin(t * 31) + 9 * Math.sin(t * 83))) / SR;
        const v = Math.sin(p);
        x[i] = (Math.sign(v) * Math.abs(v) ** 0.45 + 0.25 * (q() * 2 - 1)) * (0.65 + 0.35 * Math.sin(TAU * (27 - 12 * k) * t)) * Math.min(1, t * 30) * (1 - k) ** 0.45;
      }
      return done(filt(x, 780, 0.9, 'low'), 0.005, 0.06);
    },
    woof(q) {
      const x = blank(0.5);
      let p = 0;
      for (let i = 0; i < x.length; i++) {
        const t = i / SR,
          u = t < 0.24 ? t : t - 0.24,
          e = u < 0.17 ? Math.sin((Math.PI * u) / 0.17) ** 0.7 : 0;
        p += (TAU * (300 - 780 * u)) / SR;
        x[i] = (Math.sin(p) + 0.6 * Math.sin(2 * p) + 0.35 * Math.sin(3 * p) + 0.3 * (q() * 2 - 1)) * e;
      }
      return done(filt(x, 1300, 0.8, 'low'), 0.004, 0.05);
    },
    meow() {
      const x = blank(0.62);
      let p = 0;
      for (let i = 0; i < x.length; i++) {
        const k = i / x.length,
          f = 523 * (1 + 0.3 * Math.sin(Math.PI * k ** 0.7)),
          open = 700 + 900 * Math.sin(Math.PI * k);
        p += (TAU * f) / SR;
        for (let n = 1; n < 7; n++) x[i] += Math.sin(p * n) * n ** -0.7 * Math.exp(-(((f * n - open) / 650) ** 2));
        x[i] *= Math.sin(Math.PI * k) ** 0.7;
      }
      return done(x, 0.03, 0.08);
    },
    gull() {
      const x = blank(1.5);
      for (const [at, d, top] of [[0, 0.5, 86], [0.56, 0.34, 84], [0.96, 0.3, 83]]) {
        let p = 0;
        for (let i = 0, n = d * SR; i < n; i++) {
          const k = i / n;
          p += (TAU * hz(top - 5 * Math.abs(k - 0.25) - 3 * k)) / SR;
          x[((at * SR) | 0) + i] += (Math.sin(p) + 0.45 * Math.sin(2 * p) + 0.2 * Math.sin(3 * p)) * Math.sin(Math.PI * k) ** 0.8;
        }
      }
      return done(x, 0.02, 0.1);
    },
    // a round, wooden throat: low for a big frog, played faster for a small one
    croak() {
      const x = blank(0.42);
      let p = 0;
      for (let i = 0; i < x.length; i++) {
        const k = i / x.length;
        p += (TAU * (hz(55) * (1 + 0.12 * k))) / SR;
        const beat = 0.55 + 0.45 * Math.sin(TAU * 34 * (i / SR));
        x[i] = (Math.sin(p) + 0.5 * Math.sin(2 * p) + 0.28 * Math.sin(3 * p)) * beat * Math.sin(Math.PI * k ** 0.6) ** 0.8;
      }
      return done(x, 0.02, 0.06);
    },
    // a glass jar that has had too much: down it goes, wobbling, and out of an open mouth
    burp() {
      const x = blank(0.46);
      let p = 0;
      for (let i = 0; i < x.length; i++) {
        const t = i / SR,
          k = i / x.length,
          f = 178 - 74 * k + 16 * Math.sin(TAU * (19 - 6 * k) * t),
          open = 380 + 520 * Math.sin(Math.PI * k ** 0.7);
        p += (TAU * f) / SR;
        for (let n = 1; n < 10; n++) x[i] += Math.sin(p * n) * n ** -0.3 * Math.exp(-(((f * n - open) / 300) ** 2));
        x[i] *= Math.sin(Math.PI * Math.min(1, k * 1.02)) ** 0.5 * (0.7 + 0.3 * Math.sin(TAU * (19 - 6 * k) * t));
      }
      return done(x, 0.02, 0.05);
    },
    // a soft reed that opens and closes: a duck, and slower a goose
    quack() {
      const x = blank(0.2);
      let p = 0;
      for (let i = 0; i < x.length; i++) {
        const k = i / x.length,
          f = 262 * (1.08 - 0.2 * k),
          open = 900 + 500 * Math.sin(Math.PI * k);
        p += (TAU * f) / SR;
        for (let n = 1; n < 9; n++) x[i] += Math.sin(p * n) * n ** -0.35 * Math.exp(-(((f * n - open) / 520) ** 2));
        x[i] *= Math.sin(Math.PI * Math.min(1, k * 1.05)) ** 0.6;
      }
      return done(filt(x, 1900, 0.6, 'low'), 0.012, 0.05);
    },
    owl: () => done(whistle([[60, 60, 0.3], [62, 62, 0.13], [62, 60, 0.75]], 0.16, 0.22), 0.03, 0.1),
    cuckoo: () => done(whistle([[76, 76, 0.2], [72, 72, 0.36]], 0.17, 0.1), 0.02, 0.1),
    ...Object.fromEntries(BIRDS.map((b, i) => ['bird' + i, () => done(whistle(b, 0.045), 0.01, 0.05)])),
  };
  // the places: long loops, again made once
  const PLACE = {
    // two waves of different length: they come in, break, and draw back over the sand
    sea(q) {
      const x = blank(15);
      for (const [at, d, k] of [[0, 7.4, 1], [6.1, 8.6, 0.8]]) {
        const w = filt(hiss(d, q), (t) => 320 + 1500 * Math.sin(Math.PI * Math.min(1, (t / d) * 1.05)) ** 3, 0.5, 'low');
        env(w, (t) => (t < d * 0.42 ? (t / (d * 0.42)) ** 2.4 : (1 - (t - d * 0.42) / (d * 0.58)) ** 1.8));
        add(x, w, k, at);
      }
      return loop(add(x, filt(hiss(15, q), 420, 0.6, 'low'), 0.16), 2);
    },
    stream(q) {
      const x = filt(hiss(7, q), 900, 0.5);
      for (let i = 0; i < x.length; i++) x[i] *= 0.4;
      for (let i = 0; i < 190; i++) {
        const b = blank(0.05 + q() * 0.05),
          f = 420 * 2 ** (q() * 2);
        ring(b, f, 1, 0.014);
        add(x, env(b, (t) => Math.min(1, t / 0.006)), 0.05 + 0.2 * q() ** 2, q() * 6.9);
      }
      return loop(x, 0.6);
    },
    wind(q) {
      const x = filt(hiss(13, q), (t) => 430 + 190 * Math.sin(t * 0.9) + 120 * Math.sin(t * 2.3 + 1), 1.1);
      env(x, (t) => 0.55 + 0.3 * Math.sin(t * 0.75 + 2) + 0.15 * Math.sin(t * 1.9));
      return loop(add(x, env(filt(hiss(13, q), 2600, 0.6), (t) => Math.max(0, Math.sin(t * 0.75 + 1.6)) ** 2), 0.3), 2);
    },
    rain(q) {
      const x = filt(filt(hiss(5, q), 3000, 0.5), 5200, 0.6, 'low');
      for (let i = 0; i < 220; i++) add(x, env(filt(hiss(0.02, q), 1600 + 2600 * q(), 2), (t) => Math.exp(-t * 260)), 0.5 + q(), q() * 4.9);
      return loop(x, 0.5);
    },
    // drops on a tin and shingle roof, heard from under it
    roof(q) {
      const x = filt(hiss(6, q), 520, 0.6);
      env(x, () => 0.3);
      for (let i = 0; i < 150; i++) {
        const b = blank(0.09);
        ring(b, 380 * 2 ** (q() * 1.3), 1, 0.012);
        add(x, env(b, (t) => Math.min(1, t / 0.002)), 0.1 + 0.28 * q() ** 2, q() * 5.8);
      }
      return loop(x, 0.5);
    },
    // the kettle on a low simmer, and people talking two tables away
    murmur(q) {
      const x = filt(hiss(9.5, q), 640, 0.9);
      env(x, (t) => 0.1 + 0.03 * Math.sin(t * 3));
      for (let v = 0; v < 6; v++) {
        const f = 105 * 2 ** (v * 0.27);
        let t = q() * 0.8;
        while (t < 9) {
          for (let s = 2 + ((q() * 5) | 0); s-- && t < 9.2; t += 0.14 + q() * 0.08) {
            const b = blank(0.2),
              g = f * (0.9 + q() * 0.3),
              o = 380 + q() * 420;
            for (let n = 1; n < 9; n++) ring(b, g * n, Math.exp(-(((g * n - o) / 260) ** 2)) + 0.05, 0);
            add(x, env(b, (u) => Math.sin((Math.PI * u) / 0.2) ** 2), 0.05 + 0.05 * q(), t);
          }
          t += 0.5 + q() * 2;
        }
      }
      return loop(filt(x, 1500, 0.7, 'low'), 0.8);
    },
    cricket(q) {
      const x = blank(5.4);
      for (const [f, at, gap, k] of [[3136, 0.1, 0.86, 1], [3520, 0.5, 1.27, 0.55]])
        for (let t = at; t < 4.8; t += gap)
          for (let j = 0; j < 4; j++) {
            const b = blank(0.034);
            ring(b, f, 1);
            add(x, env(b, (u) => Math.sin((Math.PI * u) / 0.034) ** 2), k, t + j * 0.047);
          }
      return loop(x, 0.4);
    },
  };

  /* ---------- the voices ----------
     Nobody speaks: everybody has an instrument and a little tune of their own, and a line is a few notes of it.
     [note, instrument, seconds a note, loudness, their tune in steps of the five-note scale, its rhythm] */
  const VOICES = {
      bram: [48, 'horn', 0.34, 0.95, [0, 2, 0, -1, 0], [1.4, 1, 1.6]],
      gran: [50, 'uke', 0.15, 0.95, [0, 2, 4, 2, 3, 0], [1, 0.6, 1.3]], // Uncle Zak
      pell: [79, 'whistle', 0.13, 0.5, [0, 2, 3, 2, 4, 3], [1, 0.6, 1.4]],
      thimble: [76, 'china', 0.17, 0.55, [4, 2, 3, 0, 1], [1, 1, 2]],
      nim: [74, 'drops', 0.2, 0.6, [3, 2, 0, 1, -1], [1.3, 0.7, 1]],
      juniper: [67, 'uke', 0.12, 0.75, [0, 1, 2, 4, 2, 5], [1, 1, 0.5, 0.5]],
      marlo: [60, 'squeeze', 0.3, 0.62, [0, 2, 1, 2, 0], [1.5, 0.5, 1]],
      quill: [55, 'pan', 0.36, 0.7, [2, 0, 1, -2], [1, 1.6]],
      finlo: [60, 'marimba', 0.15, 0.85, [0, 0, 2, 3, 2, 0], [1, 0.5, 1.5]],
      poppy: [72, 'musicbox', 0.16, 0.6, [2, 3, 4, 2, 5], [0.7, 0.7, 1.6]],
      tumble: [43, 'bass', 0.36, 0.95, [0, -1, 2, 0], [1.5, 1]],
      basil: [65, 'reedpipe', 0.18, 0.6, [0, 3, 2, 4, 1], [0.6, 1.4, 1]],
      olive: [62, 'pan', 0.26, 0.55, [4, 3, 1, 2], [1.6, 0.8]],
      hush: [79, 'glass', 0.4, 0.42, [2, 4, 3, 1], [1.4, 1]],
      burl: [48, 'log', 0.2, 1, [0, 0, 1, -1, 0], [1, 1, 0.6, 1.4]],
      mabel: [64, 'harp', 0.17, 0.75, [0, 2, 3, 5, 3], [0.8, 0.8, 1.4]],
      nutmeg: [74, 'acorn', 0.11, 0.7, [0, 3, 1, 4, 2, 5], [1, 0.5, 0.5, 1]],
      swatch: [62, 'thumb', 0.19, 0.75, [3, 0, 2, 4, 1], [1, 1.4, 0.6]],
      truffle: [76, 'glass', 0.14, 0.6, [0, 2, 4, 3, 5, 4], [0.6, 0.6, 1, 0.8]],
      curtis: [70, 'reedpipe', 0.16, 0.6, [4, 5, 3, 4, 2, 0], [1.4, 0.6, 1]],
      rory: [57, 'thumb', 0.21, 0.85, [0, 2, 4, 2, 1], [1, 1, 0.5, 1.5]],
      iris: [70, 'pan', 0.15, 0.55, [0, 4, 2, 3, 1], [0.6, 0.6, 1.8]],
      rusty: [55, 'marimba', 0.16, 0.8, [0, 1, 0, 3, 4], [1, 0.5, 0.5, 1.6]],
      penny: [72, 'china', 0.13, 0.5, [0, 4, 2, 5, 4], [0.7, 0.7, 1.2, 1]],
      you: [69, 'shell', 0.18, 0.55, [0, 1, 2, 1], [1, 1.2]],
    },
    // visitors: three instruments, so that a stranger needs no new samples
    GUESTS = [[64, 'thumb', 0.17, 0.55, [0, 2, 1, 3], [1, 1.3]], [72, 'shell', 0.17, 0.45, [2, 1, 3, 0], [1.2, 0.8]], [57, 'marimba', 0.19, 0.6, [1, 0, 2, 0], [1, 1.5]]];
  // seconds; overtones [ratio, strength, how long it rings, 0 = held]; the knock at the start [pitch, strength, how short]; breath; tremble; rings on after the note
  const PLAY = {
    horn: [0.9, [[1, 1, 0], [2, 0.55, 0], [3, 0.3, 0], [4, 0.12, 0]], [300, 0.1, 40], 0.05, 0],
    whistle: [0.5, [[1, 1, 0], [2, 0.16, 0], [3, 0.05, 0]], [2600, 0.12, 60], 0.09, 0.012],
    pan: [0.95, [[1, 1, 0], [2, 0.1, 0], [3, 0.14, 0]], [900, 0.3, 35], 0.3, 0.006],
    shell: [0.6, [[1, 1, 0], [2, 0.22, 0], [3, 0.04, 0]], [800, 0.12, 50], 0.12, 0.008],
    reedpipe: [0.6, [[1, 1, 0], [2, 0.12, 0], [3, 0.5, 0], [5, 0.2, 0], [7, 0.06, 0]], [700, 0.06, 50], 0.05, 0.006],
    squeeze: [0.9, [[0.998, 1, 0], [1.004, 0.8, 0], [2, 0.5, 0], [3, 0.35, 0], [4, 0.15, 0], [5, 0.1, 0]], [500, 0.04, 40], 0.03, 0],
    china: [0.9, [[1, 1, 0.3], [2.76, 0.5, 0.16], [5.4, 0.22, 0.07]], [4200, 0.2, 140], 0, 0, 1],
    glass: [1.3, [[1, 1, 0], [1.003, 0.7, 0], [2.02, 0.12, 0]], [2000, 0.02, 20], 0.05, 0.004, 1],
    drops: [0.7, [[1, 1, 0.16], [2, 0.18, 0.07]], [1500, 0.12, 120], 0, 0, 1],
    musicbox: [0.9, [[1, 1, 0.32], [3, 0.24, 0.14], [6.2, 0.12, 0.05]], [3600, 0.14, 160], 0, 0, 1],
    thumb: [0.8, [[1, 1, 0.26], [2, 0.12, 0.1], [5.8, 0.2, 0.04]], [1100, 0.22, 110], 0, 0, 1],
    marimba: [0.6, [[1, 1, 0.17], [4, 0.28, 0.05], [9.2, 0.08, 0.02]], [700, 0.25, 120], 0, 0, 1],
    log: [0.5, [[1, 1, 0.12], [2.3, 0.4, 0.05], [3.9, 0.16, 0.025]], [420, 0.5, 90], 0, 0, 1],
    acorn: [0.35, [[1, 1, 0.06], [2.6, 0.35, 0.025]], [1900, 0.4, 170], 0, 0, 1],
    harp: [1.1, [[1, 1, 0.36], [2, 0.5, 0.24], [3, 0.24, 0.15], [4, 0.12, 0.1], [5, 0.06, 0.06]], [900, 0.12, 120], 0, 0, 1],
    uke: [0.7, [[1, 1, 0.2], [2, 0.6, 0.14], [3, 0.4, 0.09], [4, 0.2, 0.06], [5, 0.12, 0.05]], [1700, 0.25, 130], 0, 0, 1],
    bass: [1.1, [[1, 1, 0.42], [2, 0.6, 0.25], [3, 0.3, 0.12], [4, 0.14, 0.07]], [380, 0.3, 70], 0, 0, 1],
  };
  function played([m, kind], q) {
    const f = hz(m),
      [secs, parts, [knock, hit, short], breath, shake] = PLAY[kind],
      x = blank(secs);
    for (const [r, a, d] of parts) for (const c of shake && r === 1 ? [1 - shake * 0.12, 1 + shake * 0.12] : [1]) ring(x, f * r * c, shake && r === 1 ? a / 2 : a, d, q() * 0.4);
    add(x, env(filt(hiss(0.12, q), knock, 1.2), (t) => Math.exp(-t * short)), hit * 2);
    if (breath) add(x, filt(hiss(secs, q), f * 2, 2.5), breath);
    return done(x, breath ? 0.02 : 0.002, 0.08);
  }

  /* ---------- the tune, in C, three beats to the bar: [note or 0 for a rest, beats] ---------- */
  // It climbs a sixth like a small wave, falls back, then climbs an octave.
  const TUNE = {
    A: [
      [[67, 1], [76, 1.5], [74, 0.5]],
      [[72, 2], [69, 1]],
      [[69, 1], [72, 1], [77, 1]],
      [[76, 1], [74, 2]],
      [[67, 1], [79, 1.5], [76, 0.5]],
      [[76, 1.5], [74, 0.5], [72, 1]],
      [[69, 1], [72, 1], [71, 1]],
      [[72, 2.5], [0, 0.5]],
    ],
    B: [
      [[72, 1], [81, 2]],
      [[79, 1.5], [76, 0.5], [72, 1]],
      [[74, 1], [77, 1], [69, 1]],
      [[67, 2], [0, 1]],
      [[69, 1], [72, 1], [77, 1]],
      [[76, 1.5], [74, 0.5], [71, 1]],
      [[72, 1], [74, 1], [77, 1]],
      [[74, 2.5], [0, 0.5]],
    ],
    // breathing space: two short calls, each answered from further away
    C: [
      [[69, 1], [72, 2]],
      [[67, 3]],
      [[0, 1], [81, 1], [84, 1]],
      [[79, 3]],
      [[72, 1], [76, 2]],
      [[74, 3]],
      [[0, 1], [84, 1], [81, 1]],
      [[79, 2], [0, 1]],
    ],
  };
  // bass note and the hand above it
  const CHORD = {
    C: [48, 52, 55, 60],
    'C/E': [40, 55, 60, 64],
    Am: [45, 52, 57, 60],
    Am7: [45, 55, 60, 64],
    F: [41, 57, 60, 65],
    F9: [41, 55, 57, 60],
    Fm: [41, 56, 60, 62],
    G: [43, 55, 59, 62],
    G7: [43, 53, 59, 62],
    Em: [40, 55, 59, 64],
    Em7: [40, 55, 59, 62],
    Dm7: [38, 53, 57, 60],
  };
  const HARM = {
    warm: { A: 'C Am7 F G Em Am Dm7+G7 C', B: 'F C/E Dm7 C F Em7 Dm7 G7', C: 'F9 C/E F9 C/E Am7 G F9 G' },
    wistful: { A: 'Am7 F9 Dm7 G C F9 Dm7+G Am', B: 'F C/E Dm7 Am7 F Em7 Dm7 G7', C: 'F9 Em7 F9 Em7 Am7 G F9 G' },
    light: { A: 'C F Dm7 G C/E Am Dm7+G7 C', B: 'F C/E Dm7 C F Em7 Dm7 G7', C: 'F9 C/E F9 C/E Am7 G F9 G' },
    mellow: { A: 'C Am7 F G C/E F9 Dm7+G7 C', B: 'F C/E Dm7 Am7 F Em7 Dm7 G7', C: 'F9 C/E F9 C/E Am7 G F9 G' },
  };
  // key: semitones from C. Two lead players take turns.
  const YEAR = [
    { key: 2, beat: 0.6, harm: 'warm', lead: ['reed', 'clar'] },
    { key: -2, beat: 0.68, harm: 'wistful', lead: ['clar', 'box'] },
    { key: 5, beat: 0.56, harm: 'light', lead: ['clar', 'uke'], high: 1 },
    { key: 0, beat: 0.53, harm: 'mellow', lead: ['uke', 'reed'] },
  ];
  // how loud each player is in each scene; `lead` is whoever has the tune, `song` the order of the parts (R: rest)
  const SCENE = {
    dawn: { pace: 1.1, song: ['IAR', 'ICAR', 'IBR'], pno: 1, uke: 0.25, lead: 0.55, bass: 0.35, pad: 0.45, brush: 0, box: 0.25, tune: 'pno' },
    day: { pace: 1, song: ['AaR', 'CBaR', 'IABR'], pno: 0.7, uke: 0.75, lead: 0.8, bass: 0.7, pad: 0.35, brush: 0, box: 0.2 },
    cafe: { pace: 0.9, song: ['AaBa', 'CAB', 'aBCa'], pno: 0.75, uke: 1, lead: 0.85, bass: 1, pad: 0.25, brush: 0.8, box: 0.2, two: 0.4 },
    fest: { pace: 0.86, song: ['AaBa', 'BaCa'], pno: 0.9, uke: 1, lead: 1, bass: 1.05, pad: 0.6, brush: 1, box: 0.6, two: 1 },
    night: { pace: 1.3, song: ['IAR', 'CR', 'IBR'], pno: 0.5, uke: 0, lead: 0.12, bass: 0.35, pad: 0.8, brush: 0, box: 1, tune: 'box' },
  };
  const PLAYERS = { pno: [0.2, -0.2, 0.35], uke: [0.15, 0.3, 0.25], reed: [0.105, 0.1, 0.35], clar: [0.1, -0.08, 0.4], bass: [0.23, 0, 0.08], pad: [0.05, 0, 0.6], brush: [0.05, 0.22, 0.15], box: [0.09, 0.12, 0.6] }; // loudness, left or right, reverb
  const SCALE = [0, 2, 4, 5, 7, 9, 11],
    FIVE = [0, 2, 4, 7, 9];
  const inScale = (m, by) => {
      const s = by > 0 ? 1 : -1;
      for (let n = Math.abs(by); n; ) if (SCALE.includes((((m += s) % 12) + 12) % 12)) n--;
      return m;
    },
    five = (i) => 72 + 12 * Math.floor(i / 5) + FIVE[((i % 5) + 5) % 5]; // i steps up the five-note scale from C

  const DULL = { pad: 1, bass: 1, sea: 1, wind: 1, murmur: 1, oom: 1, purr: 1 };

  /* ---------- the desk ---------- */
  const O = { on: true, music: 1, fx: 1, ctx: null, season: 0, night: 0 };
  let c, // the audio context
    out,
    songs, // music, faded between seasons
    duck,
    hall,
    fxOut,
    placeOut,
    seat = {}, // one gain for each player
    here = {}, // place loops that are sounding: { g, s, v }
    bufs = new Map(),
    todo = [],
    live = 0,
    timer = 0;
  const HEAR = 'rosies-cafe-sound';
  try {
    const x = JSON.parse(localStorage.getItem(HEAR));
    if (x) [O.music, O.fx] = [x.music, x.fx].map((v) => (typeof v === 'number' ? Math.max(0, Math.min(1, v)) : v === false ? 0 : 1)); // it used to be on or off. No clamp here: kit.js comes later
  } catch {}
  O.on = !!(O.music || O.fx);

  // the samples of a sound; needs no permission to play, so many are ready before the first tap
  const baked = new Map();
  function bake(key) {
    let r = baked.get(key);
    if (r) return r;
    const [n, a] = key.split(':');
    SR = DULL[n] ? 11025 : 22050;
    const q = seeded(key.length * 977 + key.charCodeAt(key.length - 1) * 31 + key.charCodeAt(0)),
      x = TONES[n] ? TONES[n].make(+a, q) : PLACE[n] ? PLACE[n](q) : n === 'say' ? played(voiceOf(a), q) : NOISES[n](q);
    baked.set(key, (r = { x, rate: SR }));
    return r;
  }
  function buf(key) {
    let b = bufs.get(key);
    if (b) return b;
    const { x, rate } = bake(key);
    b = c.createBuffer(1, x.length, rate);
    b.getChannelData(0).set(x);
    bufs.set(key, b);
    baked.delete(key);
    return b;
  }
  const first = () => {
    const L = ['tick'];
    for (const k of ['pno', 'pad', 'box', 'bass', 'uke', ...year().lead]) if (TONES[k]) for (const m of TONES[k].at) L.push(`${k}:${m}`);
    return [...new Set(L), 'clink', 'grass', 'stone', 'sand', 'wood', 'paper', 'sea', 'wind', 'stream', 'murmur', 'brush', 'rustle', 'chop', 'gull', 'splash', 'plop', 'bird0', 'bird1', 'bird2', 'bird3'];
  };
  // make the samples in small bites between frames; one that is needed sooner is made on the spot
  let making = 0;
  const more = () => making || (making = setTimeout(prepare, 24)); // something new on the list
  function prepare() {
    making = 0;
    const k = todo.shift();
    if (!k || !c) return;
    try {
      if (c.state === 'running') buf(k);
      else todo.unshift(k);
    } catch {}
    making = setTimeout(prepare, c.state === 'running' ? 24 : 400);
  }

  // every sound ends up here: one buffer, one gain, both let go when it is over
  function shot(key, t, vol, to, { rate = 1, len = 0, rise = 0, fall = 0.12, bend = 0, over = 0, pan = 0 } = {}) {
    if (live > (to === fxOut ? 64 : 52)) return;
    const s = c.createBufferSource(),
      g = c.createGain();
    t = Math.max(t, c.currentTime);
    s.buffer = buf(key);
    s.playbackRate.setValueAtTime(rate, t);
    const full = s.buffer.duration / rate;
    if (bend) s.playbackRate.linearRampToValueAtTime(rate * 2 ** (bend / 12), t + (len || full));
    if (rise) {
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(vol, t + rise);
    } else g.gain.setValueAtTime(vol, t);
    if (over) g.gain.linearRampToValueAtTime(vol * over, t + Math.max(rise + 0.02, (len || full) * 0.55));
    s.connect(g);
    let p = null;
    if (pan && c.createStereoPanner) {
      p = c.createStereoPanner();
      p.pan.value = pan;
      g.connect(p);
      p.connect(to);
    } else g.connect(to);
    s.start(t);
    if (len && len < full) {
      g.gain.setTargetAtTime(0, t + Math.max(len, rise + 0.03), fall / 4);
      s.stop(t + Math.max(len, rise + 0.03) + fall * 1.9);
    }
    live++;
    s.onended = () => {
      if (s.context === c) live--; // not one of a context that was given up
      s.disconnect();
      g.disconnect();
      p?.disconnect();
    };
  }
  function tone(who, m, t, len, vol, to, o = {}) {
    const at = TONES[who].at;
    let b = at[0];
    for (const a of at) if (Math.abs(a - m) < Math.abs(b - m)) b = a;
    shot(`${who}:${b}`, t, vol, to, { rate: 2 ** ((m - b) / 12), len, ...o });
    O.log?.push({ who, m, t, len, vol, to: to === fxOut ? 'fx' : 'music' });
  }

  function desk(ctx) {
    c = O.ctx = ctx;
    const G = (v, to) => {
      const g = c.createGain();
      g.gain.value = v;
      if (to) g.connect(to);
      return g;
    };
    // the last word: a limiter, then a curve that is straight until near the top and can never clip
    const soft = c.createWaveShaper(),
      n = 1025,
      curve = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const x = (i / (n - 1)) * 2 - 1,
        a = Math.abs(x);
      curve[i] = Math.sign(x) * (a < 0.7 ? a : 0.7 + 0.22 * Math.tanh((a - 0.7) / 0.22));
    }
    soft.curve = curve;
    soft.connect(c.destination);
    const press = c.createDynamicsCompressor();
    press.threshold.value = -12;
    press.knee.value = 8;
    press.ratio.value = 10;
    press.attack.value = 0.004;
    press.release.value = 0.22;
    press.connect(soft);
    const low = c.createBiquadFilter(); // what a phone can not play only eats room
    low.type = 'highpass';
    low.frequency.value = 75;
    low.connect(press);
    out = G(1, low);
    // a small wooden room, made once
    const L = Math.round(c.sampleRate * 1.7),
      ir = c.createBuffer(2, L, c.sampleRate);
    for (let h = 0; h < 2; h++) {
      const x = ir.getChannelData(h),
        q = seeded(71 + h);
      let l = 0;
      for (let i = 0; i < L; i++) {
        const t = i / c.sampleRate;
        l += ((q() * 2 - 1) * Math.min(1, t / 0.012) * Math.exp(-t * 3.4) * (1 - i / L) - l) * mix(0.42, 0.1, Math.min(1, t));
        x[i] = l;
      }
    }
    const room = c.createConvolver();
    room.buffer = ir;
    room.connect(out);
    hall = G(1, room);
    songs = G(O.music ** 2, out);
    duck = G(1, songs);
    const far = G(O.music ** 2, hall);
    songs.far = far;
    seat = {};
    for (const k in PLAYERS) {
      const g = (seat[k] = G(0));
      let to = g;
      if (c.createStereoPanner) {
        to = c.createStereoPanner();
        to.pan.value = PLAYERS[k][1];
        g.connect(to);
      }
      to.connect(duck);
      const w = G(PLAYERS[k][2], far);
      to.connect(w);
    }
    fxOut = G(0.82 * O.fx ** 2, out);
    fxOut.connect(G(0.22, hall));
    placeOut = G(O.fx ** 2, out);
    here = {};
  }

  /* ---------- playing the tune ---------- */
  let next = 0, // when the next bar starts
    parts = [], // what is left of this song: { p, i, n }
    bar = null,
    mood = 'dawn',
    songN = 0,
    turn = -1, // which lead player
    hand = 'arp',
    pluck = 'pick',
    past = [], // chords already written, so effects can agree with them
    moving = 0, // changing key: quiet until then
    voiceAt = 64;
  const year = () => YEAR[O.season] || YEAR[0];

  const weights = {};
  function blend() {
    // after dark the cafe plays more quietly
    const a = SCENE[mood],
      k = mood === 'cafe' ? O.night * 0.45 : 0,
      n = SCENE.night,
      [one, two] = year().lead,
      who = turn % 2 === 1 ? two : one;
    for (const p in PLAYERS) weights[p] = 0;
    for (const p of ['pno', 'uke', 'bass', 'pad', 'brush', 'box']) weights[p] = mix(a[p], n[p], k);
    weights.tune = a.tune || who;
    weights.second = a.two && who !== 'box' ? (who === 'reed' ? 'clar' : 'reed') : a.tune ? (who === 'uke' ? 'clar' : who) : '';
    if (a.tune || weights.tune === 'uke') weights[weights.tune] = Math.max(weights[weights.tune], 1);
    else weights[weights.tune] = Math.max(weights[weights.tune], mix(a.lead, 0.4, k));
    if (weights.second) weights[weights.second] = Math.max(weights[weights.second], (a.two || 0.7) * a.lead * 0.62);
    weights.pace = mix(a.pace, 1.12, k);
    return weights;
  }
  function chords(p, i) {
    return HARM[year().harm][p === 'a' ? 'A' : TUNE[p] ? p : 'A'].split(' ')[i % 8].split('+');
  }
  // the tune again, but not the same: steps between far notes, a turn on long ones
  function dress(line) {
    const o = [];
    line.forEach(([m, d], i) => {
      const to = line[i + 1]?.[0];
      if (m && to && d === 1 && Math.abs(to - m) > 2 && Math.abs(to - m) < 6 && rnd() < 0.55) o.push([m, 0.5], [inScale(m, to > m ? 1 : -1), 0.5]);
      else if (m && d >= 2 && rnd() < 0.6) o.push([m, d - 1], [inScale(m, 1), 0.5], [m, 0.5]);
      else o.push([m, d]);
    });
    return o;
  }

  function writeBar(t) {
    if (!bar || ++bar.i >= bar.n) {
      if (!parts.length) {
        if (songN && mood === 'dawn') mood = 'day'; // the morning warms up
        parts = [...SCENE[mood].song[songN++ % SCENE[mood].song.length]].map((p) => ({ p, i: 0, n: p === 'I' ? 2 : p === 'R' ? (mood === 'night' ? 5 : 4) : 8 }));
      }
      bar = parts.shift();
      if ('ABC'.includes(bar.p)) turn++;
    }
    const w = blend(),
      Y = year(),
      { p, i, n } = bar,
      key = Y.key,
      last = i === n - 1,
      beat = Y.beat * w.pace * (last && (!parts.length || parts[0].p === 'R') ? 1.09 : 1),
      ch = chords(p, p === 'I' || p === 'R' ? (i % 2 ? 2 : 0) : i),
      name = ch.map((x) => CHORD[x]),
      rest = p === 'R',
      still = rest && i > 0, // a rest is a rest: only the far strings, then only the sea
      arc = 0.86 + 0.14 * Math.sin((Math.PI * (i + 1)) / n),
      late = () => (rnd() + rnd() - 1) * 0.013,
      at = (b) => t + (b === 1 ? b - 0.035 : b) * beat + late() + 0.015, // the second beat leans in, as in a real waltz
      say = (who, m, b, d, v = 1, o) => {
        if (weights[who] > 0.02) tone(who, m + key, at(b), d * beat, PLAYERS[who][0] * v * arc * (0.88 + rnd() * 0.2), seat[who], o);
      },
      // the players behind the tune let go when the chord changes
      back = (who, m, b, d, v, o) => say(who, m, b, Math.min(d, (name[1] && b < 2 ? 2 : 3) - b), v, o);
    for (const k in PLAYERS) seat[k].gain.setTargetAtTime(weights[k], t, 0.7);
    ch.forEach((x, j) => past.push({ t: t + j * 2 * beat, pcs: [...new Set(CHORD[x].map((m) => m % 12))] }));
    while (past.length > 9) past.shift();
    if (i % 4 === 0) {
      hand = mood === 'night' || (mood === 'dawn' && rnd() < 0.4) ? 'roll' : pick(mood === 'dawn' ? ['arp'] : ['waltz', 'waltz', 'arp', 'roll']);
      pluck = pick(['pick', 'strum', mood === 'day' ? 'pick' : 'strum']);
    }
    const [bass, ...H] = name[0],
      H2 = (name[1] || name[0]).slice(1);

    // pad: whole chords, very soft
    if (!last || !rest) {
      const soft = { rise: 0.5 * beat, fall: 0.7 };
      for (const m of H) back('pad', m, 0, 2.9, rest ? 0.8 : 1, soft);
      if (name[1]) for (const m of H2) back('pad', m, 2, 1, 1, soft);
    }
    if (!still) {
      say('bass', bass, 0, name[1] ? 1.8 : 2.4, 1);
      if (name[1]) say('bass', name[1][0], 2, 0.9, 0.8);
      else if ((mood === 'cafe' || mood === 'fest') && rnd() < 0.4) {
        let m = H[(rnd() * H.length) | 0] - 12; // another note of the chord, in the bass
        say('bass', m > 50 ? m - 12 : m < 38 ? m + 12 : m, 2, 0.8, 0.6);
      }
      // piano
      if (hand === 'waltz') {
        for (const b of [1, 2]) for (const m of (b === 2 ? H2 : H).slice(b === 2 ? 1 : 0)) back('pno', m, b, 0.8, b === 1 ? 0.5 : 0.42);
        if (weights.bass < 0.5) back('pno', bass + (bass < 46 ? 12 : 0), 0, 2.6, 0.5);
      } else if (hand === 'roll' || last) {
        const q = Math.min(0.05, beat * 0.08);
        [bass + (bass < 46 ? 12 : 0), ...H].forEach((m, j) => j && m === bass + 12 ? 0 : back('pno', m, (j * q) / beat, 2.8, 0.46));
      } else
        [bass + (bass < 46 ? 12 : 0), H[0], H[1], H[2], H2[1], H2[0]].forEach((m, j) => {
          if (j < 1 || rnd() < 0.88) back('pno', m, j / 2, j ? 1.4 : 2.6, j ? 0.42 : 0.52);
        });
      // ukulele
      if (w.tune !== 'uke' || mood !== 'day') {
        if (pluck === 'strum')
          for (const b of rnd() < 0.35 ? [1, 1.5, 2] : [1, 2]) (b === 2 ? H2 : H).forEach((m, j) => back('uke', m + (m < 55 ? 12 : 0), b + (b === 1.5 ? 2 - j : j) * 0.022, 0.7, b === 1.5 ? 0.3 : 0.46));
        else [0, 1, 2, 1, 0].forEach((j, k) => rnd() < 0.8 && back('uke', (k > 2 ? H2 : H)[j] + ((k > 2 ? H2 : H)[j] < 55 ? 12 : 0), 0.5 + k / 2, 1.1, 0.42));
      }
      // brushes
      if (weights.brush > 0.02) {
        const B = (b, v, r) => shot('brush', at(b), PLAYERS.brush[0] * v * (0.8 + rnd() * 0.3), seat.brush, { rate: r });
        B(1, 1, 1);
        B(2, 0.75, 1.12);
        if (rnd() < 0.3) B(2.5, 0.4, 1.3);
        if (rnd() < 0.6) shot('wood', at(0), PLAYERS.brush[0] * 1.3, seat.brush, { rate: 0.8 });
      }
    }
    // the tune
    let line = p === 'a' ? dress(TUNE.A[i]) : TUNE[p]?.[i];
    if (!line) return beat * 3;
    let b = 0;
    const who = w.tune,
      far = p === 'C' && i % 4 > 1, // the answer comes from the music box
      up = who === 'box' ? 12 : who === 'pno' && rnd() < 0.3 && i > 3 ? 12 : 0,
      held = { rise: 0.045, fall: 0.16, over: 1.12 };
    line.forEach(([m, d], j) => {
      if (m) {
        const v = 0.92 + (b === 0 ? 0.1 : 0),
          tail = Math.abs((line[j + 1]?.[0] || TUNE[p === 'a' ? 'A' : p]?.[i + 1]?.[0][0] || 0) - m) === 1 ? 0 : 0.7; // a string rings on, but not into the note beside it
        if (far) {
          if (weights.box > 0.02) say('box', m, b, d + tail, 0.9 / Math.max(0.5, weights.box) ** 0.5);
        } else {
          const wind = who === 'reed' || who === 'clar';
          if (Y.high && who === 'clar' && d >= 1.5 && rnd() < 0.4) say(who, inScale(m, 1), b - 0.1, 0.1, 0.5, { rise: 0.015, fall: 0.05 });
          say(who, m + up, b, wind ? d * 0.94 : d + tail, v * (who === 'pno' ? 1.15 : who === 'uke' ? 1.8 : 1), wind ? held : undefined);
          if (who === 'pno' && up) say('pno', m, b, d + 0.4, 0.5);
          // sparkle over the festival, and now and then elsewhere
          if (who !== 'box' && b === 0 && (mood === 'fest' || (p === 'a' && i % 2 === 0))) say('box', m + 12, b, Math.min(d + tail, 1.6), 0.6);
        }
      }
      b += d;
    });
    // a second voice holds one note of the chord under the tune, moving as little as it can
    if (w.second && !far && (p !== 'A' || a2())) {
      const tune = line.filter((x) => x[0]).map((x) => x[0]),
        hold = (H3, b, d) => {
          let best = 0,
            bd = 99;
          for (const q of H3)
            for (const m of [q, q + 12]) {
              if (m < 58 || m > 72 || tune.some((x) => x - m < 3 || (x - m) % 12 === 1 || (x - m) % 12 === 11)) continue;
              const e = Math.abs(m - voiceAt) + (m === voiceAt ? 1.5 : 0);
              if (e < bd) (bd = e), (best = m);
            }
          if (best) say(w.second, (voiceAt = best), b, d, 0.8, { rise: 0.12, fall: 0.25, over: 1.15 });
        };
      if (name[1]) hold(H, 0, 1.85), hold(H2, 2, 0.9);
      else hold(H, 0, 2.7);
    }
    return beat * 3;
  }
  const a2 = () => mood === 'fest' || mood === 'cafe';

  function music(ahead = 0.7) {
    const now = c.currentTime;
    if (moving && now < moving) return;
    if (moving) {
      // the new season: its own key, from the start
      moving = 0;
      O.season = O.to;
      parts = [];
      bar = null;
      past = [];
      for (const g of [songs.gain, songs.far.gain]) g.setTargetAtTime(O.music ** 2, now, 0.3); // as loud as the player likes it
      next = now + 0.3;
    }
    if (!O.music) return; // but the season has come all the same: snow is under the feet
    if (next < now + 0.02) next = now + 0.12;
    while (next < now + ahead) next += writeBar(next);
  }

  /* ---------- effects ---------- */
  // move a note (written in C) to the key, and off any note that would rub against the chord of the moment
  function fit(m, t) {
    let pcs = null;
    for (const h of past) if (h.t <= t + 0.03) pcs = h.pcs;
    const k = ((Math.round(m) % 12) + 12) % 12;
    if (pcs && O.music && !pcs.includes(k)) for (const d of [-1, 1]) if (pcs.includes((k + d + 12) % 12)) return m + d + year().key;
    return m + year().key;
  }
  let solo = 0, // somebody is playing: until then the music of the cove keeps quiet
    began = null, // when they started
    score = []; // their notes still to come
  // a few notes ahead at a time, so that they can stop at any moment
  function pump() {
    while (score.length && score[0].at < c.currentTime + 0.6) {
      const n = score.shift();
      if (n.at > c.currentTime - 0.1) tone(n.who, n.m + year().key, Math.max(n.at, c.currentTime), n.len, n.vol, fxOut, n.who === 'hum' ? { rise: 0.05, fall: 0.2 } : n.who === 'pad' ? { rise: 0.4, fall: 0.6 } : {});
    }
  }
  const dip = (to, len) => {
    const g = duck.gain,
      t = c.currentTime;
    if (t < solo) return;
    g.cancelScheduledValues(t);
    g.setTargetAtTime(to, t, 0.04);
    g.setTargetAtTime(1, t + len, 0.35);
  };
  const N = (who, m, t, len, vol, o) => tone(who, fit(m, t), t, len, who === 'box' ? vol * 0.62 : vol, fxOut, o),
    X = (key, t, vol, o) => shot(key, t, vol, fxOut, o),
    run = (who, L, t, gap, len, vol) => L.forEach((m, i) => N(who, m, t + i * gap * (0.94 + rnd() * 0.12), len, vol)),
    vary = (k = 0.06) => 1 + (rnd() - 0.5) * 2 * k;
  let combo = 0,
    comboT = -99;
  const FX = {
    tap: (t) => {
      X('tick', t, 0.1, { rate: 2 ** (year().key / 12) });
      N('uke', 72, t, 0.25, 0.09);
    },
    // hands: one pair, or a crowd of n
    clap(t, n = 1) {
      for (let i = 0; i < (n > 1 ? n * 9 : 1); i++) X('tick', t + (n > 1 ? 0.05 + rnd() * 2.6 : 0), n > 1 ? 0.05 + rnd() * 0.05 : 0.12, { rate: 0.55 + rnd() * 0.3 });
    },
    open: (t) => X('paper', t, 0.13, { rate: vary() }),
    close: (t) => X('paper', t, 0.1, { rate: 0.8 * vary() }),
    no: (t) => run('uke', [64, 60], t, 0.11, 0.3, 0.17),
    cook: (t) => {
      X('sizzle', t, 0.1);
      N('uke', 67, t, 0.4, 0.15);
    },
    // off your hands and over to the table
    serve: (t) => run('uke', [67, 72], t, 0.07, 0.4, 0.14),
    // down it goes: clink, and a warm little chord
    clink: (t, gold) => {
      X('clink', t, gold ? 0.2 : 0.16, { rate: vary(0.05) });
      if (gold !== undefined) run('uke', gold ? [72, 76, 79] : [72, 76], t + 0.05, 0.05, 0.7, 0.17);
    },
    // the last bite: a fork laid down
    fork: (t) => X('clink', t, 0.06, { rate: 1.34 * vary(0.06) }),
    // a coin leaps up from the table
    flick: (t, n = 0) => X('clink', t, 0.045, { rate: 1.9 + (n % 5) * 0.09 }),
    // each one in a row starts a step higher
    perfect: (t, n) => {
      if (!(n > 0)) n = t - comboT < 9 ? combo + 1 : 1;
      combo = n;
      comboT = t;
      const i = Math.min(n - 1, 11);
      [five(i - 2), five(i), five(i + 2)].forEach((m, j) => {
        N('box', m, t + j * 0.065, 1.2, 0.17);
        N('uke', m - 12, t + j * 0.065, 0.7, 0.14);
      });
      if (n % 5 === 0) run('box', [1, 2, 3, 5].map((k) => five(i + k)), t + 0.2, 0.075, 1.3, 0.12);
      dip(0.75, 0.4);
    },
    // the shutter: click, clack
    snap: (t) => {
      N('box', 88, t, 0.05, 0.12);
      N('box', 71, t + 0.09, 0.06, 0.1);
    },
    // the metal detector: higher the closer you are
    beep: (t, n = 0) => N('box', 76 + Math.round(n * 14), t, 0.12, 0.05 + n * 0.05),
    // coins falling into the jar
    tink: (t, n = 0) => N('box', five(9 + (n % 4)), t, 0.4, 0.09),
    coin: (t) => run('box', [88, 91], t + 0.24, 0.06, 0.5, 0.1), // once the cup is down
    buy: (t) => {
      run('uke', [67, 72, 76, 79], t, 0.06, 0.8, 0.2);
      run('box', [88, 91], t + 0.2, 0.07, 0.6, 0.09);
      dip(0.8, 0.4);
    },
    heart: (t) => {
      N('box', 79, t, 1, 0.13);
      N('box', 84, t + 0.13, 1.4, 0.15);
      N('pno', 67, t + 0.13, 0.9, 0.12);
    },
    find: (t) => {
      run('box', [79, 84, 91, 88], t, 0.085, 1.3, 0.14);
      dip(0.7, 0.5);
    },
    star: (t) => {
      run('box', [84, 88, 91, 96], t, 0.07, 1.4, 0.13);
      N('pno', 72, t, 1.2, 0.16);
      N('pno', 76, t, 1.2, 0.13);
      dip(0.65, 0.7);
    },
    // a door bell, and good mornings
    bell: (t) => {
      run('box', [84, 79, 88], t, 0.14, 1.8, 0.15);
      dip(0.7, 0.6);
    },
    level: (t) => {
      const L = [[67, 0, 0.14], [72, 0.15, 0.14], [76, 0.3, 0.14], [79, 0.45, 0.42], [76, 0.75, 0.13], [79, 0.9, 1.1]];
      for (const [m, at, d] of L) {
        N('reed', m, t + at, d, 0.1, { rise: 0.02 });
        N('box', m + 12, t + at, 1, 0.12);
      }
      for (const m of [60, 64, 67, 72]) N('uke', m, t + 0.9 + (m - 60) * 0.002, 1.3, 0.15);
      N('bass', 48, t + 0.9, 1.4, 0.22);
      run('box', [96, 91, 96], t + 1.05, 0.11, 1.2, 0.07);
      dip(0.35, 1.7);
    },
    build: (t) => {
      [0, 0.17, 0.34].forEach((d, i) => X('knock', t + d, 0.3 + i * 0.05, { rate: [1, 1.12, 1.26][i] * vary(0.02) }));
      run('uke', [67, 72, 76, 84], t + 0.55, 0.07, 1, 0.19);
      dip(0.6, 1);
    },
    // things from the ground and the trees: n of them in a row
    pick: (t, n = 1, big) => {
      const m = five(Math.min(9, n - 1));
      X('grass', t, 0.12, { rate: 1.3 * vary() });
      N('uke', m, t, 0.7, 0.24);
      N('box', m > 86 ? m : m + 12, t + 0.05, 0.6, 0.07);
      if (big) [4, 7, 12].forEach((d, i) => N('box', m + d, t + 0.1 + i * 0.05, 0.9, 0.09));
    },
    shake: (t, left = 1) => {
      X('rustle', t, 0.26, { rate: 1.1 - left * 0.06 });
      N('pno', 60 + [7, 4, 0][lim(left, 0, 2)], t, 0.3, 0.13);
    },
    snip: (t) => X('snip', t, 0.2, { rate: vary(0.08) }),
    chop: (t, left = 1) => {
      X('chop', t, 0.42, { rate: 2 ** (([7, 4, 0][lim(left, 0, 2)] + year().key) / 12) });
      dip(0.85, 0.15);
    },
    flip: (t) => {
      X('whoosh', t, 0.13, { rate: 1.7 });
      X('sizzle', t + 0.42, 0.13);
      N('uke', 76, t + 0.42, 0.3, 0.16);
    },
    scrub: (t) => X('rustle', t, 0.16, { rate: 1.7 * vary(0.12) }),
    // a belly meets a table: one low, round knock on wood, and the legs shuffle over the boards. Nothing on it rings
    shove: (t, i = 0, k = 1) => {
      X('wood', t, 0.28 * k, { rate: (0.62 + i * 0.05) * vary(0.04) });
      X('knock', t + 0.01, 0.12 * k, { rate: (0.42 + i * 0.03) * vary(0.04) });
      X('wood', t + 0.004, 0.12 * k, { rate: 1.15 * vary(0.05) }); // the part a small speaker can play
      X('wood', t + 0.11, 0.12 * k, { rate: 0.8 * vary(0.06) });
    },
    clean: (t) => run('pno', [79, 84, 88], t, 0.06, 0.4, 0.13),
    cloth: (t) => X('rustle', t, 0.14, { rate: 0.75 * vary(0.1) }),
    thud: (t) => X('grass', t, 0.24, { rate: 0.8 * vary() }),
    cast: (t) => X('whoosh', t, 0.22, { rate: vary(0.04) }),
    plop: (t) => {
      X('plop', t, 0.24, { rate: 2 ** (year().key / 12) });
      X('splash', t + 0.02, 0.07);
    },
    bite: (t) => {
      X('plop', t, 0.26, { rate: 0.75 });
      run('uke', [79, 84], t + 0.03, 0.09, 0.4, 0.24);
      dip(0.6, 0.6);
    },
    burp: (t) => X('burp', t, 0.2, { rate: vary(0.06) }),
    nibble: (t) => X('plop', t, 0.09, { rate: 1.7 * vary(0.05) }),
    // small moments around town (sights.js)
    quack: (t) => [0, 0.2].forEach((d) => X('quack', t + d, 0.075, { rate: 1.1 * vary(0.05) })),
    cheep: (t) => [0, 0.13].forEach((d, i) => N('box', 91 + i * 3, t + d, 0.07, 0.07)),
    honk: (t, i = 0) => [0, 0.26].forEach((d, j) => X('quack', t + d, 0.06, { rate: ([0.72, 0.64, 0.78][i] || 0.98) * (j ? 1.12 : 1) * vary(0.03) })),
    croak: (t, i = 0) => X('croak', t, i === 4 ? 0.13 : 0.15, { rate: 2 ** ((year().key + ([0, 4, 7][i] ?? 19)) / 12) }),
    count: (t, i = 0) => N('uke', five(4 + i * (i > 2 ? 2 : 1)), t, 0.3, 0.13),
    dolphin: (t, i = 0) => run('box', [84 + i * 3, 91 + i * 3, 88 + i * 3], t, 0.07, 0.2, 0.06),
    seeds: (t) => {
      X('whoosh', t, 0.12, { rate: 0.5 });
      run('box', [79, 84, 86, 91, 96], t + 0.3, 0.14, 1.4, 0.07);
    },
    away: (t) => X('splash', t, 0.08, { rate: 0.8 }),
    splash: (t) => X('splash', t, 0.14, { rate: vary(0.1) }),
    reel: (t) => X('ratchet', t, 0.11, { rate: vary(0.08) }),
    catch: (t) => {
      X('splash', t, 0.2);
      run('uke', [67, 72, 76, 79], t + 0.08, 0.07, 0.8, 0.2);
      run('box', [84, 91], t + 0.34, 0.09, 1.2, 0.12);
      dip(0.55, 0.8);
    },
    purr: (t) => X('purr', t, 0.2),
    toot: (t) => X('toot', t, 0.3),
    woof: (t) => X('woof', t, 0.16, { rate: vary(0.05) }),
    oom: (t) => {
      shot('oom', t, 0.2, fxOut, { rate: 2 ** (year().key / 12) });
      shot('oom', t + 0.05, 0.16, hall, { rate: 2 ** (year().key / 12) });
      dip(0.6, 3);
    },
  };

  /* ---------- voices ---------- */
  const crowd = new Map();
  let spoken = 0; // when the last one is through
  function voiceOf(who) {
    if (VOICES[who]) return VOICES[who];
    return GUESTS[+who.slice(1)] || VOICES.you;
  }
  function stranger(look) {
    const id = typeof look === 'string' ? look : `${look?.sp}${look?.col}${look?.acc}`;
    let v = crowd.get(id);
    if (!v) {
      let h = 7;
      for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
      crowd.set(id, (v = ['~' + (h % 3), ((h >> 3) % 7) - 3, 0.9 + ((h >> 7) % 5) * 0.05]));
    }
    return v;
  }
  // mood is a word (hello, happy, bye, oh, hm, eek...) or the line itself: its length, ? and ! shape the phrase
  const MOODS = { hello: 2, happy: 3, bye: 2, oh: 1, hm: 1, eek: 2, yes: 2, no: 1 };
  function voice(who, mood = 'hello') {
    if (!c || !O.fx || !O.on || c.state !== 'running') return;
    speak(who, String(mood), c.currentTime + 0.01);
  }
  function speak(who, mood, t) {
    if (who === 'cat') return mood === 'purr' ? FX.purr(t) : X('meow', t, 0.13, { rate: vary(0.05) * 2 ** (year().key / 12) });
    if (who === 'gull') return X('gull', t, 0.09, { rate: vary() });
    if (who === 'frog') return FX.plop(t);
    if (mood === 'knock') return [0, 0.21, 0.42].forEach((d) => X('knock', t + d, 0.13, { rate: 0.9 * vary(0.03) }));
    const own = VOICES[who],
      [id, up, slow] = own ? [who, 0, 1] : stranger(who),
      V = voiceOf(id),
      [base, kind, beat, vol, tune, beats] = V,
      rings = PLAY[kind][5],
      word = MOODS[mood],
      ask = mood.endsWith('?'),
      loud = /!|happy|eek|yes/.test(mood),
      soft = /\.\.\.|bye|hm/.test(mood),
      n = word || lim(Math.round(mood.split(' ').length * 0.6), 2, 6),
      len = beat * slow * (loud ? 0.88 : soft ? 1.3 : 1),
      from = word ? 0 : mood.length % 3; // another line starts elsewhere in the same tune
    if (t < spoken - 0.35 && live > 26) return; // never a babel
    let at = t;
    for (let k = 0; k < n; k++) {
      const end = k === n - 1,
        step = end ? (ask ? 5 : loud ? 4 : 0) : tune[(from + k) % tune.length] + (mood === 'eek' ? 3 : 0),
        st = [0, 2, 4, 7, 9][((step % 5) + 5) % 5] + 12 * Math.floor(step / 5), // steps of the five-note scale
        m = fit(base + up + st, at), // and moved into the harmony that plays just now
        d = len * beats[k % beats.length] * (end ? 1.3 : 1);
      shot(`say:${id}`, at, vol * 0.2 * (loud ? 1.12 : soft ? 0.75 : 1) * (end || !k ? 1 : 0.82) * (0.92 + rnd() * 0.16), fxOut, {
        rate: 2 ** ((m - base) / 12),
        len: rings ? 0 : d * 0.9,
        rise: rings ? 0 : 0.025,
        fall: rings ? 0.1 : 0.08,
      });
      at += d;
      if (end) spoken = at;
    }
    dip(0.8, at - t);
  }

  /* ---------- at the table ----------
     A bite is the noise of the food, chewed the way this one chews, with a small "nom" on their own instrument.
     MEAL: [noise, how high] and what comes with it. MOUTH: [how high, seconds between chews, steps of the noms, how loud those are] */
  const MEAL = {
      biscuit: ['crunch', 1.1], shell: ['munch', 1.2, 'crisp', 0.8], toast: ['crunch', 0.92, 'squish', 0.9], popcorn: ['crisp', 1.25, 'munch', 1.6], fishchips: ['crisp', 0.85, 'munch', 0.85], pie: ['munch', 0.8, 'crunch', 0.75], toastie: ['crunch', 0.8, 'slurp', 1.5],
      waffle: ['crisp', 0.72, 'squish', 1.1], icecream: ['lick', 1, 'squish', 1.5], corn: ['crunch', 1.45, 'squish', 1.7], pizza: ['munch', 0.7, 'slurp', 1.25], cupcake: ['squish', 1.25, 'munch', 1.35], chowder: ['slurp', 0.72], sushi: ['squish', 0.8, 'crisp', 1.05], shortbread: ['crunch', 0.7, 'munch', 1.05],
      noodles: ['slurp', 1.05, 'slurp', 1.3], pretzel: ['snap', 0.75, 'crunch', 0.95], pancake: ['munch', 0.92, 'squish', 0.75], smores: ['snap', 1.1, 'squish', 0.68], sundae: ['lick', 0.85, 'crisp', 1.4], crumpet: ['munch', 1.05, 'lick', 0.75], omelette: ['squish', 0.95, 'munch', 0.95], crab: ['munch', 1.12, 'crunch', 1.25],
      swirl: ['munch', 0.86, 'lick', 1.15], peach: ['crisp', 1.6, 'slurp', 1.7], taco: ['crunch', 1.25, 'crisp', 0.95], macaron: ['crisp', 1.12, 'squish', 1.35], dipped: ['snap', 1.35, 'squish', 1.2], curry: ['slurp', 0.85, 'munch', 0.75], parfait: ['squish', 1.4, 'crisp', 1.5], croissant: ['crisp', 0.95, 'munch', 1.25],
      iceberg: ['lick', 1.25, 'slurp', 1.15], skewers: ['snap', 0.6, 'munch', 1.0], tart: ['crunch', 1.0, 'squish', 1.05], dumpling: ['squish', 0.7, 'slurp', 1.4], lolly: ['lick', 1.45, 'snap', 1.6], paella: ['munch', 1.3, 'crunch', 1.6], lobster: ['snap', 0.5, 'squish', 0.85], souffle: ['squish', 1.55, 'puff', 1.4],
      star: ['squish', 1.75, 'squish', 2.1], cake: ['munch', 1.45, 'squish', 1.45], crumble: ['crunch', 0.85, 'munch', 0.9], buns: ['munch', 0.96, 'crisp', 1.75], trifle: ['squish', 1.15, 'lick', 0.95],
    },
    MOUTH = {
      pell: [1.3, [0.09, 0.09, 0.09], [0, 0, 4], 0.6], // tock tock tock
      bram: [0.68, [0.24, 0.28], [0, -1], 1],
      finlo: [1, [0.12, 0.2], [2, 0], 0.9],
      thimble: [1.35, [0.16], [4, 2], 0.7],
      nim: [1.15, [0.3], [3, 0], 0.7],
      juniper: [1.2, [0.1, 0.14, 0.1], [0, 2, 4], 0.9],
      marlo: [0.74, [0.2, 0.2, 0.2], [0, 1, 0], 0.7],
      quill: [0.88, [0.34], [2, -2], 0.8],
      hush: [1.5, [0.13, 0.13], [4, 5], 0.5],
      poppy: [1.25, [0.08, 0.16, 0.08], [2, 5, 2], 0.7],
      tumble: [0.62, [0.42], [0, 0], 1],
      basil: [1.05, [0.15, 0.15], [3, 1], 0.75],
      olive: [0.95, [0.26, 0.13], [4, 1], 0.7],
      burl: [0.56, [0.17, 0.17, 0.3], [0, 0, -2], 1.1],
      mabel: [1.08, [0.19, 0.11], [0, 3], 0.8],
      nutmeg: [1.55, [0.055, 0.055, 0.055, 0.055, 0.055], [5, 4, 5], 0.7],
      swatch: [0.84, [0.22, 0.34], [3, 0], 0.85],
      truffle: [1.4, [0.11, 0.07, 0.11], [2, 4, 5], 0.7],
      curtis: [0.9, [0.14, 0.24], [5, 0], 0.7],
      rory: [0.7, [0.27, 0.13], [0, 4], 0.9],
      iris: [1.12, [0.38], [5, -1], 0.7],
      rusty: [0.78, [0.12, 0.12, 0.26], [1, 0, 1], 0.9],
      penny: [1.02, [0.1, 0.1, 0.2, 0.1], [0, 4, 0], 0.65],
      gran: [0.98, [0.21, 0.21], [1, 2], 0.7],
      you: [1.1, [0.15, 0.18], [0, 2], 0.8],
      // the visitors: [..., which instrument]
      cat: [1.18, [0.18, 0.12], [2, 3], 0.7, '~1'],
      rabbit: [1.48, [0.065, 0.065, 0.065, 0.065], [4, 4], 0.6, '~0'],
      otter: [1.06, [0.11, 0.19, 0.11], [1, 3, 1], 0.7, '~2'],
      bear: [0.6, [0.25, 0.25], [-3, -3], 1, '~2'],
      fox: [0.94, [0.16, 0.3], [3, 2], 0.7, '~0'],
      frog: [0.8, [0.09, 0.32], [-2, 3], 0.9, '~2'],
      mouse: [1.7, [0.05, 0.05, 0.05, 0.09, 0.05], [6, 5], 0.55, '~1'],
      hedgehog: [1.28, [0.13, 0.07, 0.13], [2, -1], 0.7, '~0'],
    },
    mouthOf = (who) => MOUTH[who] || MOUTH.you,
    // one short note of their own, mouth shut
    nom = (who, step, t, len, vol, bend = 0) => {
      const id = VOICES[who] ? who : mouthOf(who)[4] || 'you',
        V = voiceOf(id),
        m = fit(V[0] + [0, 2, 4, 7, 9][((step % 5) + 5) % 5] + 12 * Math.floor(step / 5), t);
      shot(`say:${id}`, t, V[3] * vol, fxOut, { rate: 2 ** ((m - V[0]) / 12), len, rise: 0.012, fall: 0.07, bend });
    };
  let fed = []; // when the last bites were: a full cafe must not sound like a stable
  const crowded = (t) => ((fed = fed.filter((a) => a > t - 0.8)), fed.length > 3 || (fed.push(t), false));
  // who: a friend, or what a visitor is; i: which bite; last: the plate is empty; tune: a stranger's own shade, -1 to 1
  function bite(t, who, dish, i = 0, last = false, tune = 0) {
    if (crowded(t)) return;
    const [a, high, b, also] = MEAL[dish] || ['munch', 1],
      [size, gaps, steps, loud] = mouthOf(who),
      r = size ** 0.7 * (1 + tune * 0.06),
      v = 0.13;
    X(a, t, v, { rate: r * high * vary(0.04) });
    if (b) X(b, t + 0.05 + 0.03 / size, v * 0.55, { rate: r * also * vary(0.04) });
    let at = t + 0.1;
    gaps.forEach((g, n) => {
      at += g * (0.95 + rnd() * 0.1);
      X(n % 2 && b ? b : 'munch', at, v * (0.5 - n * 0.05), { rate: r * (n % 2 && b ? also : 1.05 + n * 0.04) * vary(0.05) });
    });
    // nom, nom. The last one is swallowed, and was good
    const s = steps[i % steps.length];
    nom(who, s, t + 0.1 + gaps[0], 0.09, 0.05 * loud);
    if (last) X('gulp', at + 0.16, 0.08, { rate: r }), nom(who, s + 2, at + 0.3, 0.16, 0.06 * loud, 1.5);
  }
  // a drink: what: sip, gulp, slurp, lap, suck, rattle, blub, puff, burp, hic, aah, ow, down
  function drink(t, who, what, dish, i = 0, tune = 0) {
    if (what !== 'aah' && what !== 'rattle' && crowded(t)) return;
    const [size, , steps, loud] = mouthOf(who),
      hash = [...dish].reduce((h, c) => (h * 7 + c.charCodeAt(0)) % 11, 3) / 11, // thick or thin
      r = size ** 0.6 * (0.86 + hash * 0.28) * (1 + tune * 0.06),
      w = [...who].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 997, 5), // every throat is built a little differently
      down = (t, v, q) => (X('gulp', t, v, { rate: q, bend: (w % 9) - 4 }), w % 3 && X('gulp', t + 0.09 + (w % 7) * 0.012, v * 0.5, { rate: q * (w % 2 ? 1.28 : 0.8) }));
    const D = {
      sip: () => (X('sip', t, 0.13, { rate: r }), down(t + 0.24, 0.1, r * 1.1 * 1.03 ** i), nom(who, steps[i % steps.length], t + 0.34, 0.1, 0.05 * loud)), // mm
      gulp: () => (down(t, 0.16, r * 0.9 * 1.04 ** i), i % 3 === 2 && nom(who, steps[1 % steps.length], t + 0.12, 0.08, 0.04 * loud)),
      slurp: () => (X('slurp', t, 0.12, { rate: r * 0.62 }), X('slurp', t + 0.5 / r, 0.12, { rate: r * 0.75 })),
      lap: () => (X('lick', t, 0.12, { rate: r * vary(0.06) }), X('plop', t + 0.05, 0.05, { rate: 1.6 * r }), i % 2 && nom(who, steps[0], t + 0.1, 0.06, 0.035 * loud)),
      suck: () => (X('slurp', t, 0.075, { rate: r * 1.25 * 1.02 ** i, len: 0.22 }), X('gulp', t + 0.1, 0.07, { rate: r * 1.25 * 1.03 ** i })),
      rattle: () => X('rattle', t, 0.14, { rate: r * vary(0.05) }),
      blub: () => X('blub', t, 0.14, { rate: r * 0.8 }),
      puff: () => X('puff', t, 0.1, { rate: r }),
      sniff: () => [0, 0.16].forEach((d) => X('sip', t + d, 0.05, { rate: r * 0.8 })),
      burp: () => X('burp', t, 0.15, { rate: r * 1.15 }),
      hic: () => nom(who, steps[0] + 3, t, 0.07, 0.11 * loud, 7),
      ow: () => nom(who, 4, t, 0.12, 0.1 * loud, -4),
      aah: () => nom(who, steps[0] + 4, t, 0.42, 0.075 * loud, -3),
      down: () => X('clink', t, 0.05, { rate: 1.15 * r ** 0.4 }),
    };
    D[what]?.();
  }

  /* ---------- where you are ---------- */
  function hear(k, v, rate = 1) {
    let h = here[k];
    if (!h) {
      if (v < 0.004) return;
      if (!bufs.has(k) && !baked.has(k)) {
        // a place may start to sound a moment later; making it now would hold up the picture
        if (!todo.includes(k)) todo.unshift(k), more();
        return;
      }
      const s = c.createBufferSource(),
        g = c.createGain();
      s.buffer = buf(k);
      s.loop = true;
      s.playbackRate.value = rate;
      g.gain.value = 0;
      s.connect(g);
      g.connect(placeOut);
      s.start(c.currentTime, rnd() * s.buffer.duration);
      h = here[k] = { s, g, v: 0, off: 0 };
    }
    if (Math.abs(h.v - v) > 0.003) h.g.gain.setTargetAtTime((h.v = v), c.currentTime, 0.7);
    // out of earshot for a while: let go of it
    if (v < 0.004) {
      h.off ||= c.currentTime + 5;
      if (c.currentTime > h.off) {
        h.s.stop();
        h.s.disconnect();
        h.g.disconnect();
        delete here[k];
      }
    } else h.off = 0;
  }
  let looked = 0,
    birdT = 3,
    gullT = 6,
    owlT = 9;
  // called every frame with what is going on; looks up four times a second
  function scene(E, phase) {
    if (!c || !O.on || c.state !== 'running') return;
    const t = c.currentTime;
    if (t < looked + 0.25 && t >= looked) return;
    looked = t;
    O.night = E.night || 0;
    if (E.season !== O.season && E.season !== O.to) {
      O.to = E.season;
      moving = t + 3.2;
      songs.gain.setTargetAtTime(0, t, 0.7);
      songs.far.gain.setTargetAtTime(0, t, 0.7);
    }
    const was = mood,
      want = phase === 'fest' ? 'fest' : phase === 'open' ? 'cafe' : phase === 'evening' ? 'night' : mood === 'day' ? 'day' : 'dawn';
    if (want !== was) {
      mood = want;
      songN = 0;
      parts = [];
      if (bar) bar.n = Math.min(bar.n, Math.ceil((bar.i + 1) / 2) * 2); // finish the breath, then change
    }
    if (!O.fx) return;
    const { x, z } = E.you,
      shore = World.shoreD(x, z),
      dark = O.night,
      high = lim((World.y(x, z) - 1) / 6, 0, 1),
      cafe = Math.hypot(x, z + 4),
      roof = Cafe.floor(x, z) != null;
    let water = 1e9;
    for (const p of World.STREAM) water = Math.min(water, (p[0] - x) ** 2 + (p[1] - z) ** 2);
    water = Math.sqrt(water);
    const cosy = phase === 'open' ? 1 : phase === 'fest' ? 0 : 0.4;
    hear('sea', 0.02 + 0.2 * Math.exp(-Math.max(0, shore) / 9));
    hear('stream', 0.1 * Math.exp(-Math.max(0, water - 1) / 3.6));
    hear('wind', 0.018 + 0.05 * high + (E.wind ? 0.07 : 0) + (E.season === 1 ? 0.015 : 0), 1);
    hear('rain', E.rain ? (roof ? 0.03 : 0.075) : 0);
    hear('roof', E.rain ? (roof ? 0.12 : 0.05 * Math.exp(-cafe / 8)) : 0);
    hear('murmur', cosy * 0.12 * Math.exp(-Math.max(0, cafe - 3) / 6));
    const bugs = E.season === 1 || E.rain ? 0 : lim((dark - 0.45) * 3, 0, 1);
    hear('cricket', bugs * 0.02 * lim(shore / 12, 0.15, 1));
    if (E.rain || phase === 'fest') return;
    const side = () => (rnd() - 0.5) * 1.4,
      far = (k, v, o) => shot(k, t, v, placeOut, { pan: side(), ...o }),
      tuned = 2 ** (year().key / 12);
    if (t > birdT) {
      birdT = t + 2.5 + rnd() * 8 * (E.season === 1 ? 3 : 1);
      if (dark < 0.35) E.season === 2 && rnd() < 0.22 ? far('cuckoo', 0.045, { rate: tuned }) : far('bird' + ((rnd() * 4) | 0), 0.012 + rnd() * 0.022, { rate: tuned * pick([1, 0.8909, 1.1225]) });
    }
    if (t > gullT) {
      gullT = t + 9 + rnd() * 18;
      if (dark < 0.5 && shore < 16) far('gull', 0.05 * Math.exp(-Math.max(0, shore) / 9), { rate: tuned * vary(0.04) });
    }
    if (t > owlT) {
      owlT = t + 14 + rnd() * 24;
      if (dark > 0.6 && shore > 7) far('owl', 0.05, { rate: tuned });
    }
  }
  // what is under the feet
  function ground(x, z) {
    if (Cafe.floor(x, z) != null) return 'wood';
    const h = World.y(x, z) - World.height(x, z),
      d = World.shoreD(x, z);
    if (h > 0.12) return x > 9 ? 'stone' : 'wood'; // the quay; bridges and the jetty
    if (d < 6.6 * Math.exp(-(((x + 2) / 17) ** 2)) + 1.2) return 'sand';
    if (O.season === 1) return 'snow';
    for (const L of World.PATHS)
      for (let i = 1; i < L.length; i++) {
        const [a, b] = [L[i - 1], L[i]],
          X = b[0] - a[0],
          Z = b[1] - a[1],
          k = lim(((x - a[0]) * X + (z - a[1]) * Z) / (X * X + Z * Z), 0, 1);
        if ((x - a[0] - X * k) ** 2 + (z - a[1] - Z * k) ** 2 < 1.1) return 'stone';
      }
    return 'grass';
  }

  const ready = () => c && O.on && c.state === 'running';
  // The switch on the side of an iPhone or iPad silences sound made in a page, but not a player that is playing.
  // So a player loops one second of nothing while the game is on, and the switch leaves the game alone.
  const APPLE = /iP(hone|ad|od)/.test(navigator.userAgent) || (/Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1);
  let hush = null,
    loudly = true; // the player's choice: also in silent mode
  function keepOpen(on) {
    if (!APPLE) return;
    if (!on || !loudly) return void hush?.pause();
    if (!hush) {
      const n = 8000, // one second, 8 bits, so 128 is silence
        b = new Uint8Array(44 + n).fill(128),
        v = new DataView(b.buffer),
        word = (at, s) => [...s].forEach((q, i) => (b[at + i] = q.charCodeAt(0)));
      word(0, 'RIFF');
      v.setUint32(4, 36 + n, true);
      word(8, 'WAVEfmt ');
      v.setUint32(16, 16, true);
      v.setUint16(20, 1, true);
      v.setUint16(22, 1, true);
      v.setUint32(24, n, true);
      v.setUint32(28, n, true);
      v.setUint16(32, 1, true);
      v.setUint16(34, 8, true);
      word(36, 'data');
      v.setUint32(40, n, true);
      hush = document.createElement('audio');
      hush.loop = true;
      hush.preload = 'auto';
      hush.setAttribute('playsinline', '');
      hush.setAttribute('x-webkit-airplay', 'deny');
      hush.src = URL.createObjectURL(new Blob([b], { type: 'audio/wav' }));
    }
    if (hush.paused) hush.play()?.catch(() => {});
  }
  // a new context counts from nought: whatever was noted by the old clock is put back, or it would stay silent for as long as you had played
  function rewind(was) {
    const left = solo - was;
    live = combo = looked = solo = spoken = 0;
    comboT = -99;
    [birdT, gullT, owlT] = [3, 6, 9];
    past = [];
    for (const k in lastFx) delete lastFx[k];
    if (moving) moving = 0.01;
    for (const n of score) n.at -= was;
    if (began != null) began -= was;
    if (left > 0) dip(0.02, left), (solo = left); // the song goes on where it broke off
  }
  let stuck = 0; // since when taps have not brought the sound back
  const lastFx = {};
  Object.assign(O, {
    apple: APPLE,
    // may the game be heard while an iPhone is in silent mode?
    silent(may) {
      loudly = may;
      try {
        if (navigator.audioSession) navigator.audioSession.type = may ? 'playback' : 'ambient';
      } catch {}
      if (c) keepOpen(may && O.on);
    },
    // after a tap: a browser only lets sound begin then
    start() {
      if (!O.on) return;
      if (document.hidden && c) return;
      try {
        if (navigator.audioSession) navigator.audioSession.type = loudly ? 'playback' : 'ambient'; // where a page may choose, this alone would do
      } catch {}
      try {
        keepOpen(true);
      } catch {}
      if (c) {
        if (c.state === 'running') return void (stuck = 0);
        const t = performance.now();
        if (c.state !== 'closed' && (!stuck || t - stuck < 1500)) {
          stuck ||= t;
          return void c.resume?.().catch(() => {});
        }
        // a phone call or another app can leave it dead for good: begin again with a fresh one
        const old = c;
        stuck = 0;
        try {
          desk(new (window.AudioContext || window.webkitAudioContext)());
          rewind(old.currentTime);
          c.resume?.().catch(() => {});
          next = c.currentTime + 0.5;
          old.close?.().catch(() => {});
        } catch {
          c = O.ctx = old;
        }
        return;
      }
      try {
        desk(new (window.AudioContext || window.webkitAudioContext)());
        c.resume?.().catch(() => {});
        next = c.currentTime + 0.5;
        looked = 0;
        todo.push(...first());
        for (const k of ['reed', 'clar']) for (const m of TONES[k].at) if (!todo.includes(`${k}:${m}`)) todo.push(`${k}:${m}`);
        for (const w of ['pell', 'bram', '~0', '~1', '~2']) todo.push(`say:${w}`);
        todo.push('cricket', 'roof', 'rain');
        more();
        timer ||= setInterval(() => ready() && (pump(), music()), 130);
      } catch {
        c = O.ctx = null;
      }
    },
    // one sound a step, while the title is on the screen
    *bake() {
      if (O.on)
        for (const k of first()) {
          if (c) return; // playing already: prepare() goes on from here
          bake(k);
          yield;
        }
    },
    // nothing plays, and nothing is worked out, while the page is hidden (game.js calls this)
    rest(on) {
      if (!c) return;
      clearInterval(timer);
      stuck = 0;
      if (on) c.suspend?.(), keepOpen(false);
      else {
        if (O.on) c.resume?.().catch(() => {}), keepOpen(true);
        timer = setInterval(() => ready() && (pump(), music()), 130);
      }
    },
    play(k, ...a) {
      if (!ready() || !O.fx || !FX[k]) return;
      const t = c.currentTime + 0.005;
      if (t - (lastFx[k] ?? -1) < 0.045) return; // two at once are one
      lastFx[k] = t;
      FX[k](t, ...a);
    },
    voice,
    // at the table: see bite and drink
    eat(...a) {
      if (ready() && O.fx) bite(c.currentTime + 0.005, ...a);
    },
    drink(...a) {
      if (ready() && O.fx) drink(c.currentTime + 0.005, ...a);
    },
    scene,
    // plays [{ who, m, at, len, vol }] (music.js) in the key of the season; nothing: stop at once
    perform(notes, secs = 0) {
      score = []; // also while the sound rests: it must not come back with an old song
      solo = 0;
      began = null;
      if (!c || (notes && !ready())) return;
      const t = c.currentTime;
      if (!notes || !O.fx) return duck.gain.cancelScheduledValues(t), void duck.gain.setTargetAtTime(1, t, 0.5);
      for (const a of new Set(notes.map((n) => n.who))) if (TONES[a]) todo.unshift(...TONES[a].at.map((m) => `${a}:${m}`).filter((k) => !bufs.has(k)));
      more();
      dip(0.02, secs);
      solo = t + secs;
      began = t;
      score = notes.map((n) => ({ ...n, at: t + 0.12 + n.at }));
      pump();
    },
    // seconds since they began, by the clock of the sound; 0 when nobody plays
    played: () => (began == null ? 0 : c.currentTime - began),
    // the scene jumps ahead, and its music with it
    skip(secs) {
      if (began == null) return;
      const left = solo - secs - c.currentTime;
      began -= secs;
      score = score.filter((n) => (n.at -= secs) > c.currentTime - 0.1);
      solo = 0;
      if (left > 0) dip(0.02, left), (solo = c.currentTime + left);
      else dip(1, 0);
    },
    // a step at x, z
    foot(x, z, fast) {
      if (!ready() || !O.fx) return;
      const k = x == null ? 'grass' : ground(x, z);
      X(k, c.currentTime, { grass: 0.05, stone: 0.05, wood: 0.085, sand: 0.05, snow: 0.06 }[k] * (fast ? 1.2 : 1) * (0.8 + rnd() * 0.4), { rate: vary(0.12) });
    },
    // one loose note, written in C
    note(m, t, len = 0.6, vol = 0.1, type) {
      if (ready() && O.fx) N(type === 'triangle' ? 'pno' : 'box', m, t || c.currentTime, len, vol);
    },
    // which: music, fx, or both when left out
    // which: 'music' or 'fx', v: how loud, 0..1
    volume(which, v, wake = true) {
      O[which] = clamp(v, 0, 1);
      O.on = !!(O.music || O.fx);
      try {
        localStorage.setItem(HEAR, JSON.stringify({ music: O.music, fx: O.fx }));
      } catch {}
      if (c) {
        const t = c.currentTime;
        if (!moving) for (const g of [songs.gain, songs.far.gain]) g.setTargetAtTime(O.music ** 2, t, 0.15);
        for (const g of [fxOut.gain, placeOut.gain]) g.setTargetAtTime(O.fx ** 2 * (g === fxOut.gain ? 0.82 : 1), t, 0.1);
        if (!O.on) setTimeout(() => !O.on && (c.suspend?.(), keepOpen(false)), 700);
      }
      if (wake) O.start();
      return O.on;
    },
    // for the tools: what is going on
    info: () => ({ live, mood, moving, song: bar && bar.p + bar.i, loud: songs && songs.gain.value, notes: score.length, made: bufs.size, todo: todo.length, places: Object.keys(here).map((k) => `${k} ${here[k].v.toFixed(3)}`) }),
    ground,
    // for tools/sound.js: write `secs` of music and any effects into a context that is not live
    test(ctx, { season = 0, scene: s = 'day', night = 0, secs = 60, seed = 5, music: m = true }) {
      rnd = seeded(seed);
      bufs = new Map();
      live = -1e6;
      desk(ctx);
      Object.assign(O, { season, night, log: [], bars: [] });
      [mood, songN, turn, parts, bar, past] = [s, 0, -1, [], null, []];
      if (m) for (let t = 0.1; t < secs; ) {
        const d = writeBar(t);
        O.bars.push({ t, d, p: bar.p, i: bar.i, chord: chords(bar.p, bar.p === 'I' || bar.p === 'R' ? (bar.i % 2 ? 2 : 0) : bar.i).join('+') });
        t += d;
      }
      return { FX, speak, hear, buf, bite, drink, MEAL, MOUTH, NOISES, PLACE, VOICES, TONES, live: () => live, note: (n) => tone(n.who, n.m, n.at, n.len, n.vol, fxOut) };
    },
  });
  return O;
})();
