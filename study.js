// Finding out how something new is made. It takes real time, one recipe after the other, and goes on while you are away.
// On the bench behind the counter lie a book and a bowl that stirs itself; when it is done, a covered dish waits there for as long as you like.
// When the cafe is quiet you can stand at the book and read: every page takes a little off, until you have read them all.
// What is going on is in the save: S.study = { id, at: when it began, ms: how long it takes, cut: what help has taken off, fed: how often it was helped, read: pages read }.
const Study = (() => {
  const MINS = [2, 8, 8, 45, 90, 150, 210, 300], // the first is ready before you have closed up, the later ones overnight; with fifty recipes longer ones pile up
    FED = 5, // something from the bag helps this often
    PAGES = 20, // so many pages in the book for each recipe
    PAGE = 4, // seconds to read one
    G = 'gloss',
    O = [0, 0, 0],
    FLAT = [Math.PI / 2, 0, 0],
    AT = [1.88, 1.0, 2.2]; // on the counter in the cafe, right of the slate
  const ms = (n) => MINS[Math.min(n, MINS.length - 1)] * 6e4,
    now = () => api.clock(),
    begin = (id, n) => ({ id, at: now(), ms: ms(n), cut: 0, fed: 0 }),
    // a clock that was put back never makes it longer
    left = (s) => (s ? clamp(s.ms - s.cut - Math.max(0, now() - s.at), 0, s.ms) : 0),
    done = (s) => !!s && left(s) <= 0,
    part = (s) => (s ? 1 - left(s) / s.ms : 0),
    // the right ingredient from your bag takes off a twentieth
    saving = (s) => s.ms * 0.05,
    feed = (s) => (s.fed++, (s.cut += saving(s))),
    readable = (s) => !!s && !done(s) && (s.read || 0) < PAGES,
    // a page takes off a hundredth, two seconds at least; says how much
    turn = (s) => {
      const k = Math.max(s.ms * 0.01, 2000);
      s.read = (s.read || 0) + 1;
      s.cut += k;
      return k;
    };
  const words = (t) => {
    const s = Math.ceil(t / 1000),
      m = Math.ceil(s / 60),
      h = Math.floor(m / 60);
    return s < 60 ? `${s} second${s === 1 ? '' : 's'}` : m < 60 ? `${m} minute${m > 1 ? 's' : ''}` : m % 60 && h < 5 ? `${h} h ${m % 60} min` : `${h} hour${h > 1 ? 's' : ''}`;
  };

  // On a running timer show the six seconds an early ingredient earns.
  // Long recipes keep the shorter hours-and-minutes format.
  const countdown = (t) => {
    const s = Math.ceil(t / 1000);
    return s >= 3600 ? words(t) : s >= 60 ? Math.floor(s / 60) + ' min' + (s % 60 ? ' ' + (s % 60) + ' s' : '') : s + ' s';
  };
  const boost = (s) => left(s) <= saving(s) ? 'Finish now' : 'Save ' + countdown(saving(s));

  /* ---------- on the bench ---------- */
  let g = null,
    book,
    page,
    bowl,
    whisk,
    plate,
    lid,
    food = null,
    was = '';
  const mesh = (draw) => {
    const k = new Kit();
    draw(k);
    const m = k.mesh('folk');
    g.add(m);
    return m;
  };
  function build() {
    g = new THREE.Group();
    book = mesh((k) => {
      k.x('#c9764e', [0, 0.012, 0], 0.42, 0.02, 0.28, 0.01, O, G);
      for (const s of [-1, 1]) k.x('#fffaf0', [s * 0.1, 0.034, 0], 0.19, 0.03, 0.25, 0.012, [0, 0, s * -0.09], 'lit');
      for (let i = 0; i < 4; i++) k.x('#b9a48c', [0.1, 0.052, -0.08 + i * 0.045], 0.12 - (i % 2) * 0.03, 0.006, 0.01, 0.002, [0, 0, -0.09], 'lit');
      k.s('#e8566f', [-0.1, 0.055, -0.02], [0.045, 0.008, 0.045], O, G, 0);
    });
    page = mesh((k) => k.x('#fffdf6', [0.09, 0, 0], 0.18, 0.006, 0.24, 0.002, O, 'lit'));
    bowl = mesh((k) => {
      k.lathe('#7fb9c9', [[0, 0], [0.09, 0], [0.16, 0.1], [0.175, 0.17], [0.16, 0.17], [0, 0.12]], O, 1, G);
      k.c('#ffe9b0', [0, 0.13, 0], 0.15, 0.02, 1, O, G);
    });
    whisk = mesh((k) => {
      k.cap('#b5714a', [0, 0.26, 0], 0.022, 0.12, O, G);
      for (let i = 0; i < 4; i++) k.t('#c9d6dc', [0, 0.1, 0], [0.05, 0.1, 0.05], 0.008, TAU, [0, i * 0.785, 0], G);
    });
    plate = mesh((k) => (k.c('#fffaf0', [0, 0.015, 0], 0.29, 0.03, 1, O, G), k.t('#e8b04a', [0, 0.03, 0], 0.285, 0.02, TAU, FLAT, G)));
    lid = mesh((k) => {
      k.lathe('#d5e2ea', [[0.255, 0], [0.265, 0.02], [0.25, 0.12], [0.19, 0.23], [0.09, 0.29], [0, 0.3]], O, 1, G);
      k.t('#f2cf7a', [0, 0.015, 0], 0.262, 0.022, TAU, FLAT, G);
      k.s('#f2cf7a', [0, 0.33, 0], [0.04, 0.036, 0.04], O, G);
      k.s('#ffffff', [-0.13, 0.17, 0.165], [0.025, 0.07, 0.02], [0.4, -0.5, 0.35], 'glow', 0);
    });
    World.scene.add(g);
  }
  // s: S.study or nothing. up: seconds since you took hold of the lid, or nothing. id: what was under it.
  function draw(s, t, up, id) {
    const on = s || up !== undefined;
    if (!g && !on) return;
    if (!g) build();
    g.visible = !!on;
    if (!on) return;
    const [x, y, z] = AT,
      ready = up !== undefined || done(s);
    g.position.set(Room.OX + x, y, z);
    g.scale.set(1.25, 1.25, 1.1);
    book.visible = page.visible = bowl.visible = whisk.visible = !ready;
    plate.visible = lid.visible = ready;
    if (!ready) {
      const a = t * 4.6,
        f = api.eye === null ? (t * 0.22) % 1 : Math.max(0, (api.eye - PAGE + 0.6) / 0.6) * 0.16; // now and then a page turns; while you read, when you have got to the end of it
      book.position.set(-0.2, 0, 0.04);
      page.position.set(-0.2, 0.05, 0.04);
      page.visible = f < 0.16 && f > 0;
      page.rotation.z = smooth(0, 0.16, f) * Math.PI;
      bowl.position.set(0.24, 0, 0);
      bowl.rotation.z = Math.sin(t * 9.2) * 0.02;
      whisk.position.set(0.24 + Math.cos(a) * 0.06, 0.1, Math.sin(a) * 0.05);
      whisk.rotation.set(Math.sin(a) * 0.25, 0, -Math.cos(a) * 0.25);
    } else {
      // it cannot quite sit still under there
      const hop = up === undefined ? Math.max(0, Math.sin(t * 2.1)) ** 12 : 0,
        o = up === undefined ? 0 : smooth(0, 0.55, up);
      lid.position.set(o * 0.34, 0.03 + hop * 0.05 + Math.sin(o * Math.PI * 0.62) * 0.46, 0.04 * o);
      lid.rotation.z = Math.sin(t * 34) * 0.05 * hop - o * 0.95;
    }
    const f = up !== undefined ? id : '';
    if (f !== was) {
      if (food) g.remove(food);
      food = f ? food3(f) : null;
      if (food) g.add(food);
      was = f;
    }
    if (food) {
      const q = smooth(0.1, 0.6, up);
      food.position.y = 0.03;
      food.scale.setScalar(0.62 * (0.7 + 0.3 * q + Math.sin(q * Math.PI) * 0.18));
      food.rotation.y = (1 - q) * -1.6;
    }
  }
  // eye: how many seconds you have been on this page, or null when nobody reads
  const api = { clock: () => Date.now(), eye: null, MINS, FED, PAGES, PAGE, AT, ms, begin, left, done, part, feed, readable, turn, words, countdown, boost, draw };
  return api;
})();
