// Rosie's Christmas card: ten seconds over the snowy cove at night, before anything else. Nothing skips it.
const Xmas = (() => {
  const LEN = 10,
    TREE = [-4.7, 1.9],
    // who came, where they stand, which way they look, and when they cheer
    WHO = [['hush', -6.7, 2.7, 0.45, 2.2], ['pell', -5.8, 4, 0.25, 1.4], ['gran', -3.2, 3.8, -0.1, 0.9], ['bram', -1.9, 2.6, -0.25, 1.8], ['nim', -1.8, 4.3, -0.3, 2.6]], // gran: Uncle Zak
    curve = (L) => new THREE.CatmullRomCurve3(L.map((p) => new THREE.Vector3(...p)), false, 'centripetal');
  let G = null,
    on = null;

  /* ---------- the tune: We Wish You a Merry Christmas (traditional), on a music box ---------- */
  function tune() {
    const B = 0.355,
      out = [],
      add = (who, m, b, len, vol) => out.push({ who, m, at: b * B, len: len * B, vol });
    let b = 0;
    for (const [m, len] of [[67, 1], [72, 1], [72, 0.5], [74, 0.5], [72, 0.5], [71, 0.5], [69, 1], [69, 1], [69, 1], [74, 1], [74, 0.5], [76, 0.5], [74, 0.5], [72, 0.5], [71, 1], [67, 1], [67, 1],
      [76, 1], [76, 0.5], [77, 0.5], [76, 0.5], [74, 0.5], [72, 1], [69, 1], [67, 0.5], [67, 0.5], [69, 1], [74, 1], [71, 1], [72, 4]]) {
      add('box', m + 12, b, len * 1.4, 0.17);
      add('pno', m, b, len, 0.11);
      b += len;
    }
    for (const [i, [low, ...T]] of [[48, 64, 67], [53, 60, 69], [50, 66, 69], [55, 62, 67], [52, 64, 68], [57, 60, 64], [53, 60, 65], [48, 64, 67]].entries()) {
      add('pno', low, 1 + i * 3, 2.6, 0.13);
      for (const q of i < 7 ? [1, 2] : [1]) for (const m of i === 6 && q === 2 ? [59, 65] : T) add('uke', m, 1 + i * 3 + q, 0.9, 0.06);
    }
    for (const [j, m] of [60, 64, 67, 72, 84].entries()) add('box', m + 12, 23.5 + j * 0.3, 3, 0.09);
    return out.sort((a, c) => a.at - c.at);
  }

  /* ---------- the tree, its lights and the presents ---------- */
  function tree() {
    const g = new THREE.Group(),
      k = new Kit(),
      lights = [new Kit(), new Kit()];
    k.c('#7a4c3a', [0, 0.25, 0], 0.17, 0.6);
    for (const [y, r, h] of [[0.95, 1.2, 1.35], [1.65, 0.98, 1.25], [2.3, 0.74, 1.1], [2.9, 0.48, 0.95]]) k.k('#2f7a55', [0, y, 0], r, h);
    const C = ['#ffd95c', '#ff6f6f', '#8fe0ff', '#ffb3d9'];
    for (let i = 0; i < 46; i++) {
      const u = i / 46,
        a = u * TAU * 5.5,
        r = lerp(1.08, 0.16, u);
      lights[i % 2].e(C[i % 4], [Math.cos(a) * r, 0.52 + u * 2.65, Math.sin(a) * r], 0.062, [0, 0, 0], 'glow', 0);
    }
    const star = new Kit(),
      P = Array.from({ length: 10 }, (_, i) => [Math.sin((i * TAU) / 10) * (i % 2 ? 0.14 : 0.32), Math.cos((i * TAU) / 10) * (i % 2 ? 0.14 : 0.32)]);
    star.shape('#ffe27a', P, 0.07, [0, 3.6, 0], [0, 0, 0], 'glow');
    for (const [x, z, s, c, r] of [[-0.95, 0.85, 0.56, '#e8566f', '#fff3cf'], [-0.25, 1.25, 0.42, '#5aa9c9', '#ffd24d'], [0.5, 1.15, 0.52, '#ffd24d', '#e8566f'], [1.1, 0.7, 0.4, '#fff6e6', '#cf3150']]) {
      k.x(c, [x, s / 2, z], s, s, s, 0.04);
      k.x(r, [x, s / 2, z], s * 1.03, s * 1.03, s * 0.2, 0.02);
      k.x(r, [x, s / 2, z], s * 0.2, s * 1.03, s * 1.03, 0.02);
      for (const q of [-1, 1]) k.t(r, [x + q * s * 0.16, s * 1.12, z], s * 0.14, 0.32, TAU, [0, 0, 0]);
    }
    g.add(k.mesh('folk'));
    const blink = lights.map((l) => l.mesh('glow', false));
    g.add(...blink, star.mesh('glow', false));
    g.position.set(TREE[0], World.y(...TREE), TREE[1]);
    return { g, blink };
  }
  function hat(b) {
    const k = new Kit();
    k.t('#fffaf0', [0, 0, 0], 0.26, 0.28, TAU, [Math.PI / 2, 0, 0]);
    k.k('#d8344a', [0, 0.24, 0], 0.27, 0.52);
    k.s('#fffaf0', [0, 0.52, 0], 0.095);
    const m = k.mesh('folk');
    m.position.set(0, b.R.tall + (b.look === 'gran' ? -0.13 : -0.06), 0);
    m.rotation.z = -0.14;
    b.R.inner.add(m);
    b.hat = m;
  }

  function start(then) {
    const t = tree();
    World.scene.add(t.g);
    on = { t: 0, then, tree: t, folk: [], fly: null };
    for (const [who, x, z, ry, at] of WHO) {
      const b = G.body(who, x, z, ry);
      b.ry = b.R.g.rotation.y = ry;
      if (who === 'gran') b.R.g.scale.setScalar(1.1);
      hat(b);
      on.folk.push(Object.assign(b, { at }));
    }
    const zak = on.folk.find((b) => b.look === 'gran');
    on.dog = Benji.come(zak, zak.x - 0.95, zak.z + 0.75, 0.3);
    Benji.antlers(on.dog);
    const y = World.y(...TREE);
    on.fly = [curve([[-25, 19, 30], [-13, 12, 25], [-6.5, 7.5, 18.5], [-4.2, y + 4.4, 15.6]]), curve([[-6, 0, -16], [-3, 1.5, -10], [-3.4, 2.5, -4], [-4.1, y + 3.1, 0]])];
    const e = document.getElementById('gift');
    e.className = '';
    e.hidden = false;
  }
  function tick(dt) {
    if (!on || on.over) return;
    const e = document.getElementById('gift'),
      was = on.t,
      now = performance.now();
    // ten real seconds on a slow tablet too: the game's own clock runs behind there. A page that was hidden goes on where it was
    if (location.hash !== '#test') dt = Math.min(1, (now - (on.ms || now)) / 1000);
    on.ms = now;
    on.t += dt;
    const at = (s) => was < s && on.t >= s;
    // sound wakes up a moment after the tap
    if (!on.sung && on.t < 3 && Sound.ctx?.state === 'running') (on.sung = 1), Sound.perform(tune(), LEN - on.t);
    if (at(0.8)) e.classList.add('one');
    if (at(4.6)) e.classList.add('two');
    if (at(9.3)) e.classList.add('out');
    const zak = on.folk.find((b) => b.look === 'gran');
    for (const b of on.folk) if (at(b.at) || (b !== zak && at(b.at + 3.6))) gesture(b, b.at < 2 ? 'wave' : 'cheer', 1.8);
    if (at(1.6)) Benji.then(on.dog, 'woof');
    if (at(3)) gesture(zak, 'twirl', 2), Benji.then(on.dog, 'spin', 'hop');
    if (at(5.4)) gesture(zak, 'treat', 2), Benji.then(on.dog, 'beg');
    Benji.tick(on.dog, dt);
    if (at(7.4)) for (const b of on.folk) gesture(b, 'cheer', 2);
    on.tree.blink.forEach((m, i) => (m.visible = G.calm || Math.floor(on.t * 1.7) % 2 === i || on.t % 3.5 > 2.4));
    if (on.t < LEN) return;
    on.over = 1;
    G.veil(() => {
      const o = on;
      o.tree.g.removeFromParent();
      o.tree.g.traverse((m) => m.geometry?.dispose());
      Benji.go(o.dog);
      for (const b of o.folk) {
        b.hat.removeFromParent();
        G.kill(b);
      }
      e.hidden = true;
      on = null;
      o.then();
    });
  }
  function view() {
    const u = G.calm ? 1 : Math.min(1, on.t / 6.5),
      q = 1 - (1 - u) ** 2.4,
      drift = G.calm ? 0 : Math.max(0, on.t - 3) * 0.05,
      e = on.fly[0].getPoint(q),
      l = on.fly[1].getPoint(q);
    return [[e.x + drift, e.y, e.z - drift], [l.x, l.y, l.z], [l.x, 0, l.z]];
  }
  return { LEN, init: (g) => (G = g), start, tick, view, folk: () => on?.folk || [], get on() { return on; } };
})();
