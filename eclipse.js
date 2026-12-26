// The day the moon crosses the sun: twice a year the whole cove stops at noon and goes down to the beach to look up.
// World.ecl tells the sky what to do: { k: how dark 0..1, x, y: the moon beside the sun, in sun widths, on: draw the pair large, tot: the corona }.
const Eclipse = (() => {
  const DAY = 17, // the same day in autumn and in spring
    COVER = 9.5, // the moon is there
    OPEN = 17, // and here it moves on
    END = 25.5,
    LINES = [
      [0.6, 'The moon is catching up with the sun.'],
      [4.6, 'Paper glasses for everybody!'],
      [COVER + 0.4, 'And then it’s night, at noon.'],
      [COVER + 4.2, 'Nobody says a word. Not even the gulls.'],
      [OPEN + 0.7, 'There it is! Good morning again, sun.'],
    ],
    SPOTS = [[-1.3, 0.1], [1.3, 0], [-2.5, -0.35], [2.5, -0.3], [-0.7, 1.35], [0.75, 1.4], [-3.75, 0.1], [3.7, 0.2], [-2, 1.2], [2.1, 1.25]],
    MID = [-7.7, -16.9],
    RIMS = ['#ff9fbd', '#ffd24d', '#8fd6cf', '#ff9a5a', '#c9b4f0'];
  let G = null,
    on = null;
  const el = () => document.getElementById('gig');
  // cardboard glasses: two dark rounds in a bright frame, set before whatever eyes there are
  function glasses(b, i) {
    const B = b.R.b,
      [p, q] = [B.eye0?.rest, B.eye1?.rest];
    if (!p || !q) return;
    const k = new Kit(),
      c = RIMS[i % RIMS.length];
    for (const e of [p, q]) {
      const a = Math.atan2(e[0], Math.abs(e[2]) + 0.1) * 0.8;
      k.push(e[0] * 1.04, e[1], e[2] + 0.055, a);
      k.add(GEO.cyl(1, 16), c, [0, 0, 0], [0.145, 0.03, 0.145], [Math.PI / 2, 0, 0]);
      k.add(GEO.cyl(1, 16), '#2b2438', [0, 0, 0.012], [0.11, 0.03, 0.11], [Math.PI / 2, 0, 0]);
      k.add(GEO.sph(6, 4), '#ffd98a', [-0.035, 0.04, 0.03], [0.03, 0.018, 0.006], [0, 0, 0.6], 'glow', 0);
      k.pop();
    }
    const w = q[0] - p[0];
    k.lo(c, [0, (p[1] + q[1]) / 2 + 0.02, Math.max(p[2], q[2]) + 0.075], Math.max(0.06, w - 0.16), 0.05, 0.03, 0.01);
    const m = k.mesh();
    B.head.add(m);
    b.specs = m;
  }
  function score() {
    // long held chords, a few bells; at the ring of light the whole choir
    const L = [],
      add = (who, m, at, len, vol) => L.push({ who, m, at, len, vol });
    [[0, [50, 57, 65]], [4.6, [48, 55, 64]], [COVER, [53, 60, 69, 72]], [COVER + 3.8, [55, 62, 71, 74]], [OPEN, [48, 60, 67, 76]], [OPEN + 3.6, [53, 60, 69]]].forEach(([at, C]) => C.forEach((m) => add('pad', m, at, 4.4, 0.085)));
    [79, 84, 88, 91, 96].forEach((m, i) => add('box', m, COVER + 0.2 + i * 0.55, 2, 0.07));
    [72, 76, 79, 84, 88, 91].forEach((m, i) => add('box', m, OPEN + i * 0.09, 1.8, 0.09));
    [60, 64, 67, 72].forEach((m, i) => add('uke', m, OPEN + 0.02 * i, 2.4, 0.14));
    return L.sort((a, b) => a.at - b.at);
  }
  // o: { crowd: who comes, then() }
  function start(o) {
    const [x, z] = MID,
      put = (look, a, b) => {
        const [u, v] = World.collide(x + a, z + b),
          q = G.body(look, u, v);
        q.ry = q.R.g.rotation.y = Math.PI + a * 0.05;
        return q;
      };
    on = { ...o, t: 0, line: 0, sky: null };
    on.people = o.crowd.slice(0, SPOTS.length).map((w, i) => put(w, ...SPOTS[i]));
    const y = G.you();
    [y.x, y.z] = World.collide(x, z + 0.1);
    y.y = World.y(y.x, y.z);
    y.path = [];
    y.sit = 0;
    y.act = null;
    y.ry = y.R.g.rotation.y = Math.PI;
    const e = el();
    e.innerHTML = '<div><p></p><button type="button" class="moreLine">Tap to continue ›</button></div>';
    e.className = '';
    e.hidden = false;
    e.onclick = () => {
      if (!on?.waiting) return;
      on.waiting = false;
      e.className = '';
    };
    document.getElementById('catch').hidden = true;
    sky();
    Sound.perform(score(), END - 2);
  }
  // where the moon is, in widths of the sun, and what that does to the day
  function sky() {
    const t = on.t,
      d = t < COVER ? 1.9 * (1 - t / COVER) ** 1.25 : t < OPEN ? 0 : -1.9 * ((t - OPEN) / (END - OPEN)),
      tot = smooth(COVER - 0.25, COVER + 0.35, t) * (1 - smooth(OPEN - 0.2, OPEN + 0.25, t)),
      part = Math.max(0, 1 - Math.abs(d) / 1.9);
    World.ecl = {
      k: Math.max(0.62 * part ** 1.6, tot),
      x: d,
      y: d * 0.35,
      on: 1,
      tot,
      // the diamond on the ring, at the first and the last moment
      gem: Math.max(1 - Math.abs(t - COVER) / 0.5, 1 - Math.abs(t - OPEN) / 0.7, 0),
    };
  }
  function tick(dt, t) {
    const o = on,
      was = o.t,
      past = (s) => was < s && o.t >= s;
    o.t = Math.max(o.t + dt, Sound.played()); // a slow phone keeps up with the music
    sky();
    for (const b of o.people) G.pose(b, t, dt, { face: o.t > COVER && o.t < COVER + 3 ? 'surprised' : '' });
    const all = [G.you(), ...o.people];
    if (!o.waiting && LINES[o.line] && o.t >= LINES[o.line][0]) {
      o.waiting = true;
      el().className = 'in';
      const p = el().querySelector('p');
      p.textContent = LINES[o.line++][1];
      p.className = '';
      void p.offsetWidth;
      p.className = 'in';
    }
    if (o.t >= 3.9 && !o.specs) (o.specs = 1), all.forEach(glasses); // also when a tap jumped over this moment
    for (const b of all) if (!b.act && o.t < OPEN) gesture(b, 'gaze', 30);
    if (past(4.9)) {
      const b = o.people[o.crowd.indexOf('olive')];
      if (b) G.say(b, 'No peeking without your glasses, please!', 2.6);
    }
    if (past(COVER)) {
      Sound.play('oom');
      for (const b of all) gesture(b, 'gaze', 30), b.specs && (b.specs.visible = false); // now you may look
    }
    if (o.t > COVER && o.t < OPEN && !G.calm && Math.random() < dt * 9)
      Life.puff('glow', MID[0] + (Math.random() - 0.5) * 13, 0.6 + Math.random() * 1.6, MID[1] + (Math.random() - 0.7) * 5, (Math.random() - 0.5) * 0.4, 0.25, 0, 0.13, 2.8, Math.random() < 0.5 ? '#ffe08a' : '#bfeeff', 0, 1);
    if (past(OPEN)) {
      Sound.play('clap', 6);
      for (const [i, b] of all.entries()) gesture(b, ['cheer', 'clap', 'wave'][i % 3], 2.6), G.emote(b, ['heart', 'spark', 'star'][i % 3], 2.4);
    }
    if (o.t > END && !o.waiting && o.line === LINES.length && !o.done) {
      o.done = 1;
      G.veil(() => {
        for (const b of all) if (b.specs) b.R.b.head.remove(b.specs), b.specs.traverse((m) => m.geometry?.dispose()), (b.specs = null);
        o.people.forEach(G.kill);
        el().hidden = true;
        G.you().act = null;
        World.ecl = null;
        on = null;
        Sound.perform(null);
        o.then();
      });
    }
  }
  // over their shoulders to the sky; round to their faces; and back
  function view(a) {
    const [x, z] = MID,
      t = on.t,
      tall = a < 1;
    if (!G.calm && t > 4.5 && t < COVER - 1.2) return [[x + 1.2 - (t - 4.5) * 0.35, 1.75, z - (tall ? 5.4 : 4.7)], [x, 1.35, z], [x, 0, z]];
    const q = G.calm ? 0.5 : clamp(t / END, 0, 1),
      D = tall ? 8.8 : 6.6;
    return [[x - 0.4 - q * 1.2, 2.9 - q * 0.3, z + D], [x + (tall ? 3.3 : 2.6), tall ? 5.6 : 5.2, z - 10], [x, 0, z]];
  }
  return {
    DAY, start, tick, view,
    init: (g) => (G = g),
    // is this the day? (season 0 autumn, 2 spring)
    day: (season, i) => i === DAY && season % 2 === 0,
    get on() {
      return on;
    },
  };
})();
