// Uncle Zak's story (Gran May's in Kettle Cove, so names in the code still say gran). The cafe was his; he sailed off to see the world and hid four recipes round the cove, one for every season.
// A postcard says where to look, an old biscuit tin waits there, and inside is a recipe with a memory: a small golden scene of him and you, years ago.
// game.js decides when (S.gran), draws the camera with Gran.view() and hands out the recipe. Texts are here, dishes in data.js (GRANS), food in food.js.
const Gran = (() => {
  // at: where the tin waits. gran, kid: where they stand, from there. see: which way the camera looks and how far.
  const PAGES = [
    {
      dish: 'crumble',
      at: [21.6, -3.6],
      where: 'Behind your house',
      card: ['Remember picking apples together when you were five?', 'I hid a recipe by the old tree behind your house!'],
      lines: ['You were five, and we picked apples right here.', 'I filled the basket, and you emptied it again.', 'Six apples were left, so I made a crumble.', 'Benji did every trick he knew for a bite.'],
      note: 'Eat it warm, with somebody you like.',
    },
    {
      dish: 'buns',
      at: [-6.8, -6],
      where: 'Beside the cafe',
      card: ['It is snowing here too! Remember when snow blocked every door?', 'I hid a recipe to the left of the cafe, by the spout!'],
      lines: ['One winter, snow blocked every single door in the cove.', 'So everybody came to us, and I baked all night.', 'You carried the buns round, one by one.', 'Then Benji did a stinky one. Peeeyoooo!'],
      note: 'Always bake two more than you need.',
    },
    {
      dish: 'trifle',
      at: [32, -7.4],
      where: 'Below the lighthouse',
      card: ['Remember your first day as a waiter, and the flying cake?', 'I hid a recipe on the lawn below the lighthouse. Mind your feet!'],
      lines: ['It was your very first day of carrying cakes.', 'You tripped, and the best one flew right over my head.', 'I scooped it into bowls and called it Oops trifle.', 'Benji licked the lawn until it was clean.'],
      note: 'Mistakes taste lovely with enough cream.',
    },
    {
      dish: 'float',
      at: [-6.4, -16],
      where: 'Behind the cafe',
      card: ['The nights are warm here, and I can hear the sea.', 'I hid a recipe behind the cafe, where we used to watch the waves!'],
      lines: ['On hot nights we sat here and watched the sea.', 'You asked me why the little island was snoring.', 'Even islands need their sleep, I said, and made us floats.', 'And Benji chased his ball until the stars came out.'],
      note: 'Serve it under the stars if you can.',
    },
  ];
  const HELLO = ['Merry Christmas! The cafe is yours now.', 'Benji and I are off to see the world in my boat.', 'I have hidden my four best recipes around the cove.', 'Watch the post, and I will tell you where. Ha ha!'],
    HOME = ['I saw the lights of our cafe from my boat!', 'It is even lovelier than it was in my day.', 'And everybody says your crumble tastes like mine.', 'Benji missed you too. He even brought his ball!', 'I am so proud of you. Big hug!'];
  // teeth chattering, arms round yourself
  Moves.ACTS.shiver = (u) => {
    const s = Math.sin(u * 42) * 0.03;
    Moves.arm(0, 1, -0.95, -0.35, -1.5);
    Moves.arm(1, 1, -0.95, -0.35, -1.5);
    Moves.NOW.x += s;
    Moves.NOW.hz += s * 1.6;
    Moves.NOW.shut += 1;
    Moves.NOW.sq -= 0.05;
  };
  const BEAT = 5.6; // seconds a line stands: time to read it twice, and to watch; a tap goes on
  let G = null,
    on = null, // the scene that plays: { i, at, t, beat, g: Gran, k: you when small, props, then }
    tin = null,
    stars = [];

  /* ---------- the tin ---------- */
  function tinModel() {
    const g = new THREE.Group(),
      k = new Kit();
    k.c('#e8566f', [0, 0.17, 0], 0.3, 0.3, 1);
    k.c('#fff3d6', [0, 0.17, 0], 0.306, 0.12, 1);
    k.c('#c9405a', [0, 0.345, 0], 0.32, 0.08, 1);
    k.t('#ffd24d', [0, 0.31, 0], 0.318, 0.03, TAU, [Math.PI / 2, 0, 0]);
    k.e('#ffd24d', [0, 0.41, 0], [0.06, 0.05, 0.06]);
    for (let i = 0; i < 8; i++) k.e(i % 2 ? '#e8566f' : '#4aa3a8', [Math.sin(i * 0.785) * 0.306, 0.17, Math.cos(i * 0.785) * 0.306], [0.035, 0.035, 0.015], [0, i * 0.785, 0]);
    g.add(k.mesh('lit'));
    return g;
  }
  function star() {
    const q = new Kit();
    q.shape('#fff3b0', Array.from({ length: 8 }, (_, i) => [Math.sin((i / 8) * TAU) * (i % 2 ? 0.035 : 0.13), Math.cos((i / 8) * TAU) * (i % 2 ? 0.035 : 0.13)]), 0.01, [0, 0, 0]);
    return q.mesh('lit', false);
  }
  function show(i) {
    if (tin) World.scene.remove(tin), tin.traverse((q) => q.geometry?.dispose());
    tin = null;
    stars = [];
    api.at = null;
    if (i === null) return;
    const [x, z] = (api.at = Walk.near(...PAGES[i].at));
    tin = tinModel();
    tin.position.set(x, World.y(x, z), z);
    stars = Array.from({ length: 5 }, star);
    tin.add(...stars);
    World.scene.add(tin);
  }
  function move(t) {
    if (!tin || World.indoors) return;
    tin.rotation.z = G.calm ? 0 : Math.max(0, Math.sin(t * 1.3) - 0.8) * Math.sin(t * 26) * 0.35; // it rattles now and then: here I am
    stars.forEach((m, i) => {
      const u = (t * 0.42 + i / 5) % 1;
      m.position.set(Math.sin(i * 2.6) * 0.5, 0.4 + u * 1.2, Math.cos(i * 2.6) * 0.35);
      m.scale.setScalar(Math.sin(u * Math.PI) * 1.2);
    });
  }

  /* ---------- a memory ---------- */
  const spot = (a, b) => {
      const [x, z] = on.at;
      return [x + a, z + b];
    },
    put = (b, a, c, ry) => {
      [b.x, b.z] = spot(a, c);
      b.y = World.y(b.x, b.z);
      b.ry = b.R.g.rotation.y = ry;
    };
  function thing(o, a, h, c, s = 1) {
    const [x, z] = spot(a, c);
    o.position.set(x, World.y(x, z) + h, z);
    o.scale.setScalar(s);
    World.scene.add(o);
    on.props.push(o);
    return o;
  }
  // in front of the tummy, in both hands
  function carry(b, o, s = 1) {
    o.position.set(0, b.look === 'gran' ? 0.86 : 0.8, b.look === 'gran' ? 0.56 : 0.52);
    o.scale.setScalar(s);
    b.R.inner.add(o);
    on.props.push(o);
    return o;
  }
  function basket() {
    const k = new Kit(),
      g = new THREE.Group(),
      a = new Kit();
    k.lathe('#c98a4b', [[0, 0], [0.26, 0], [0.33, 0.24], [0.35, 0.27], [0.3, 0.26], [0, 0.2]], [0, 0, 0], 1);
    for (const y of [0.08, 0.17]) k.t('#a86c36', [0, y, 0], 0.285 + y * 0.18, 0.035, TAU, [Math.PI / 2, 0, 0]);
    k.t('#a86c36', [0, 0.26, 0], 0.32, 0.035, Math.PI, [0, 0, 0]);
    for (const [x, z] of [[0, 0], [0.15, 0.06], [-0.15, 0.05], [0.04, 0.17], [-0.05, -0.16], [0.02, 0.05]]) a.s(x ? '#e0453f' : '#f2a13c', [x, 0.29 + (x === 0.02 ? 0.09 : 0), z], 0.095);
    g.add(k.mesh('lit'), (g.apples = a.mesh('lit')));
    return g;
  }
  // [seconds, what happens]
  const SCENES = [
    // apples
    () => {
      const { g, k } = on,
        b = thing(basket(), 0.15, 0, 0.55, 1.15);
      put(g, -0.85, 0, 0.7);
      put(k, 1.1, 0.35, -0.7);
      return [
        [0.2, () => (gesture(g, 'shake', 1.3), Sound.play('shake'))],
        [1.4, () => (gesture(k, 'cheer', 1.5), Life.puff('puff', b.position.x, b.position.y + 0.7, b.position.z, 0, 0.5, 0, 0.2, 0.7, '#ffe27a'))],
        [3.4, () => gesture(g, 'laugh', 2)],
        [BEAT, () => (gesture(k, 'eat-rabbit', 3), G.emote(k, 'food:crumble', 0.01))],
        [BEAT + 0.6, () => b.apples.scale.setScalar(0.8)],
        [BEAT + 1.2, () => gesture(g, 'laugh', 3)],
        [BEAT + 1.8, () => b.apples.scale.setScalar(0.001)],
        [BEAT * 2, () => (carry(g, food3('crumble'), .92), (g.ry = 0.35), (k.ry = -0.5), gesture(k, 'cheer', 2.2), G.emote(k, 'heart', 2))],
        [BEAT * 3, () => ((g.ry = 0.5), (k.ry = -0.2), g.R.inner.remove(on.props[1]), gesture(g, 'treat', 2.4), Benji.then(on.dog, { to: spot(0.3, 1.45), v: 3 }, { face: 0.2 }, 'beg', 'spin', 'paw'))],
        [BEAT * 2 + 3, () => gesture(g, 'laugh', 2.2)],
        [BEAT * 3 + 2.8, () => gesture(g, 'twirl', 2)],
        [BEAT * 3 + 4.6, () => gesture(k, 'cheer', 1.5)],
        [BEAT * 3 + 0.8, () => gesture(k, 'cheer', 1.5)],
        [BEAT * 3 + 2, () => gesture(k, 'clap', 2)],
      ];
    },
    // buns in the snow
    () => {
      const { g, k } = on;
      put(g, -1.3, -0.3, 0.6);
      put(k, 0, 0.5, 0.2);
      on.more = [['pell', 1.5, -0.5, -0.6], ['bram', 2.7, 0.1, -0.9], ['hush', -2.6, 0.4, 0.9]].map(([who, a, c, ry]) => {
        const b = G.body(who, ...spot(a, c));
        put(b, a, c, ry);
        return b;
      });
      return [
        [0.1, () => on.more.forEach((b) => gesture(b, 'shiver', 3))],
        [3.2, () => on.more.forEach((b) => gesture(b, 'shiver', 2.2))],
        [BEAT + 2.6, () => gesture(k, 'cheer', 1.6)],
        [BEAT * 2 + 2.6, () => gesture(g, 'laugh', 2.4)],
        [BEAT, () => (carry(g, food3('buns'), 1.3), on.more.forEach((b) => gesture(b, 'gasp', 1.5)))],
        [BEAT * 2, () => (g.R.inner.remove(on.props[0]), carry(k, on.props[0], 1.2), (k.ry = 0.9), on.more.forEach((b) => (gesture(b, 'cheer', 2.6), G.emote(b, 'heart', 2))))],
        [BEAT * 2 + 1.3, () => (k.ry = -0.8)],
        [BEAT * 3 - 1.9, () => Benji.then(on.dog, { to: spot(1.15, 1.3), v: 3.4 }, { face: 1.1 }, 'toot')],
        [BEAT * 3 + 1.1, () => ((g.ry = 0.4), gesture(g, 'pew', 3.4), say(g, 'Peeeyoooo, Benji!', 4))],
        [BEAT * 3 + 1.4, () => ((k.ry = 0.5), k.R.inner.remove(on.props[0]), gesture(k, 'pew', 2.6), on.more.forEach((b) => gesture(b, 'gasp', 2)))],
      ];
    },
    // oops
    () => {
      const { g, k } = on;
      put(g, -1.3, 0.1, 0.9);
      put(k, 1.9, 0.5, -1.3);
      const cake = carry(k, food3('trifle'), 1.2);
      return [
        [0.1, () => (gesture(g, 'wave', 1.6), (k.to = spot(0.75, 0.4)))],
        [BEAT, () => {
          k.R.inner.remove(cake);
          gesture(k, 'gasp', 2.6);
          on.fly = { o: cake, t: 0, a: [...spot(0.4, 0.4)], b: [...spot(-2.4, 0.5)] };
          World.scene.add(cake);
          Sound.play('no');
        }],
        [BEAT + 0.3, () => gesture(g, 'gasp', 1.4)],
        [BEAT + 1.8, () => gesture(g, 'laugh', 3.2)],
        [BEAT * 2, () => {
          on.fly = null;
          cake.removeFromParent();
          carry(g, food3('trifle'), 1.1);
          carry(k, food3('trifle'), 1.1);
          g.ry = 0.5;
          k.ry = -0.4;
          gesture(k, 'cheer', 1.4);
          G.emote(g, 'heart', 2.2);
          Benji.then(on.dog, { to: spot(-0.35, 1.25), v: 3 }, { face: 0.9 }, 'lick', 'lick', 'hop');
        }],
        [BEAT * 2 + 3, () => gesture(k, 'cheer', 1.6)],
        [BEAT * 3 + 0.6, () => ((g.ry = -0.5), gesture(g, 'laugh', 2.6))],
        [BEAT * 3 + 3.6, () => gesture(k, 'cheer', 1.6)],
      ];
    },
    // the island that snores; they look out to sea, so we see their backs
    () => {
      const { g, k } = on;
      put(g, -0.6, 0, Math.PI - 0.25);
      put(k, 0.45, 0.05, Math.PI + 0.25);
      return [
        [2.4, () => gesture(g, 'look', 2)],
        [BEAT + 3.2, () => gesture(g, 'laugh', 2.2)],
        [BEAT * 2 + 2.6, () => G.emote(g, 'heart', 2.2)],
        [BEAT * 3 + 3.4, () => gesture(g, 'laugh', 2.2)],
        [BEAT, () => (gesture(k, 'wave', 1.8), G.emote(k, 'question', 2.2), (k.ry = Math.PI + 0.9))],
        [BEAT + 1.2, () => Sound.play('oom')],
        [BEAT * 2, () => {
          g.ry = 0.5;
          k.ry = -0.4;
          carry(g, food3('float'), 1.1);
          carry(k, food3('float'), 1.1);
          G.emote(k, 'heart', 2.2);
          Sound.play('heart');
        }],
        [BEAT * 3 - 0.2, () => (on.props.forEach((p) => p.removeFromParent()), Benji.then(on.dog, { fetch: spot(1.9, 1.5), back: spot(0.1, 0.95) }))],
        [BEAT * 3 + 1, () => ((k.ry = 0.6), gesture(k, 'cheer', 1.6))],
      ];
    },
    // and at last he is home. This one is now
    () => {
      const { g, k } = on;
      put(g, -2.4, 1.6, 0.6);
      put(k, 0.55, 0.1, -0.9);
      g.to = spot(-0.7, 0.1);
      return [
        [0.4, () => gesture(k, 'gasp', 1.6)],
        [1.8, () => ((g.ry = 0.9), gesture(g, 'wave', 1.6), Sound.play('bell'))],
        [3.8, () => gesture(k, 'wave', 1.6)],
        [BEAT, () => ((g.ry = Math.PI - 0.5), gesture(g, 'look', 2))],
        [BEAT + 3, () => gesture(k, 'cheer', 1.6)],
        [BEAT * 2 + 3.2, () => gesture(k, 'clap', 1.8)],
        [BEAT * 4 + 3, () => gesture(k, 'cheer', 1.6)],
        [BEAT * 2, () => ((g.ry = 0.9), gesture(g, 'laugh', 3), G.emote(k, 'food:crumble', 2.2))],
        [2.6, () => Benji.then(on.dog, { to: spot(1.3, 1.2), v: 3.6 }, { to: spot(0.2, 1.5), v: 3 }, 'spin', 'hop')],
        [BEAT * 3 - 0.3, () => Benji.then(on.dog, { fetch: spot(1.7, 1.7), back: spot(0.35, 1.25) })],
        [BEAT * 3 + 1, () => ((k.ry = 0.3), gesture(k, 'clap', 1.8))],
        [BEAT * 4, () => ((g.to = spot(-0.35, 0.1)), (k.ry = -1.2), gesture(k, 'cheer', 1.6), G.emote(g, 'heart', 3), G.emote(k, 'heart', 3), Sound.play('star'))],
      ];
    },
  ];
  const el = () => document.getElementById('memory');
  function line() {
    const e = el(),
      L = on.lines;
    e.querySelector('p').textContent = L[Math.min(on.beat, L.length - 1)];
    e.querySelector('div').className = '';
    void e.offsetWidth;
    e.querySelector('div').className = 'in';
    e.querySelector('i').innerHTML = L.map((_, i) => `<b class="${i <= on.beat ? 'on' : ''}"></b>`).join('');
  }
  // i: which page, or 4 for the day he comes home
  function start(i, then, replay = false) {
    const now = i > 3;
    on = { i, now, at: now ? [0.2, 1.3] : (!replay && api.at) || Walk.near(...PAGES[i].at), t: 0, beat: 0, props: [], more: [], then, lines: now ? HOME : PAGES[i].lines };
    on.g = G.body('gran', ...on.at);
    on.g.R.g.scale.setScalar(1.08);
    on.k = G.body('you', ...on.at);
    if (!now) on.k.R.g.scale.setScalar(0.7);
    on.todo = SCENES[i]().sort((a, b) => a[0] - b[0]);
    on.dog = Benji.come(on.g, on.g.x + (now ? -0.9 : 0.5), on.g.z + (now ? 0.7 : 1), now ? 1 : 0.7);
    if (tin) tin.visible = false;
    Gather.hush(true);
    document.getElementById('catch').hidden = true;
    document.body.classList.toggle('golden', !now);
    const e = el();
    e.hidden = false;
    e.onclick = next;
    e.className = now ? 'now' : '';
    line();
  }
  const end = () => BEAT * on.lines.length + 1.4;
  // a tap: the next line, with everything that belongs before it
  function next() {
    if (!on || on.t < 0.5) return;
    on.t = Math.max(on.t, BEAT * (on.beat + 1));
  }
  function tick(dt) {
    if (!on) return;
    // Let the action play, then hold just before the next caption.
    const edge = BEAT * (on.beat + 1);
    on.t = on.visit || on.t >= edge ? on.t + dt : Math.min(edge - 0.0001, on.t + dt);
    while (on.todo.length && on.todo[0][0] <= on.t) on.todo.shift()[1]();
    const n = Math.floor(on.t / BEAT);
    if (n > on.beat && n < on.lines.length) {
      on.beat = n;
      line();
      Sound.play('open');
    }
    Benji.tick(on.dog, dt);
    for (const b of [on.g, on.k]) {
      if (!b.to) continue;
      const dx = b.to[0] - b.x,
        dz = b.to[1] - b.z,
        d = Math.hypot(dx, dz),
        m = dt * 1.5;
      b.mv = d > m ? 1 : 0;
      if (d <= m) b.to = null;
      else (b.x += (dx / d) * m), (b.z += (dz / d) * m), (b.ry = Math.atan2(dx, dz));
    }
    if (on.fly) {
      const f = on.fly,
        u = Math.min(1, (f.t += dt / 1.25));
      f.o.position.set(lerp(f.a[0], f.b[0], u), World.y(f.b[0], f.b[1]) + lerp(0.8, 0.06, u) + 4 * u * (1 - u) * 1.5, lerp(f.a[1], f.b[1], u));
      f.o.rotation.set(0, 0, u * TAU);
      if (u === 1 && !f.hit) {
        f.hit = 1;
        f.o.rotation.z = Math.PI;
        f.o.position.y += 0.3;
        Sound.play('splash');
        for (let i = 0; i < 16; i++) Life.puff('puff', f.b[0], World.y(...f.b) + 0.2, f.b[1], Math.cos(i * 2.4) * 1.3, 1.2 + (i % 3) * 0.5, Math.sin(i * 2.4) * 1.3, 0.1, 0.9, ['#ffffff', '#ff9fb8', '#ee3a50'][i % 3]);
      }
    }
    if (on.t > end()) finish();
  }
  function finish() {
    const o = on;
    if (!o || o.over) return;
    o.over = 1;
    G.veil(() => {
      for (const p of o.props) p.removeFromParent();
      for (const b of [o.g, o.k, ...o.more]) G.kill(b);
      Benji.go(o.dog);
      document.body.classList.remove('golden');
      el().hidden = true;
      if (tin) tin.visible = true;
      Gather.hush(false);
      on = null;
      o.then();
    });
  }
  // everybody in the scene, posed by game.js
  const folk = () => (on ? [on.g, on.k, ...on.more] : []);
  function view(a) {
    const [x, z] = on.at,
      y = World.y(x, z),
      u = G.calm ? 0.5 : Math.min(1, on.t / end()),
      D = [6.2, 7.4, 6.2, 6.2, 5.6][on.i] * (a < 1 ? 1.5 : 1) - u * 0.9,
      s = (u - 0.5) * 1.1;
    // the homecoming is seen from beside the fountain, not through its steam
    const [side, far] = on.now ? [0.62, 0.66] : on.i === 0 ? [.32,.83] : [0, 0.9];
    return [[x + s + D * side, y + 1.3 + D * 0.4, z + D * far], [x, y + (a < 1 ? 0.55 : 0.75), z], [x, y, z]];
  }
  const api = { PAGES, HELLO, HOME, by: 'Uncle Zak', init: (g) => (G = g), show, move, start, tick, view, folk, at: null, get on() { return on; } };
  return api;
})();
