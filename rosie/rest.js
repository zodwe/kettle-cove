/* Sitting down. Every bench in town: you sit at one end and leave the other free. While you rest, small things happen, one at a time: MOMENTS.
   game.js moves you there and up again; tick runs while you sit. */
const Rest = (() => {
  // [x, z, which way it faces], of world.js, and the long one in front of Tumble's house
  const LIST = World.SPOTS.sit.map(([x, z, ry, kind, eye]) => {
    const side = [Math.cos(ry), -Math.sin(ry)],
      y = () => World.y(x, z),
      put = (k) => [x + side[0] * k, z + side[1] * k];
    // looking the way you look, from behind your shoulder; or at your face where the bench faces south
    const south = Math.cos(ry) > 0;
    return {
      at: put(-0.36),
      mid: [x, z],
      log: kind === 'log',
      free: put(0.4),
      ry,
      get cam() {
        if (eye) return [x + eye[0], y() + eye[1], z + eye[2]];
        return south ? [x + 2.6, y() + 3, z + 7.2] : [x + 3.1, y() + 3.5, z + 6.4];
      },
      get look() {
        if (kind === 'log') return [x + .88 * Math.sin(ry), y() + 1.12, z + .88 * Math.cos(ry)];
        if (eye) return [x, y() + 1, z];
        return south ? [x, y() + 1, z - 0.6] : [x - 0.5, y() + 1.1, z - 1.6];
      },
    };
  });
  let api = null,
    on = null, // the bench
    t = 0,
    next = 0,
    now = null, // { id, t }
    last = [],
    bird = null,
    friend = null;
  function robin() {
    const k = new Kit(),
      wing = new Kit(),
      g = new THREE.Group(),
      ball = (q, c, p, s, r) => q.add(GEO.sph(10, 7), c, p, s, r || [0, 0, 0], 'lit', 0.1);
    ball(k, '#a9805f', [0, 0.1, 0], [0.085, 0.08, 0.11]);
    ball(k, '#ff8a5c', [0, 0.095, 0.04], [0.068, 0.066, 0.075]);
    ball(k, '#a9805f', [0, 0.195, 0.05], [0.062, 0.058, 0.06]);
    ball(k, '#ff8a5c', [0, 0.18, 0.08], [0.045, 0.04, 0.04]);
    k.add(GEO.cone(6), '#5c4450', [0, 0.19, 0.125], [0.014, 0.035, 0.014], [Math.PI / 2, 0, 0], 'lit', 0);
    for (const s of [-1, 1]) ball(k, '#33303f', [s * 0.036, 0.205, 0.093], 0.011);
    ball(k, '#8c664a', [0, 0.115, -0.14], [0.03, 0.014, 0.07], [0.35, 0, 0]);
    for (const s of [-1, 1]) k.add(GEO.cyl(1, 5), '#c9804a', [s * 0.03, 0.02, 0.01], [0.007, 0.05, 0.007], [0, 0, 0], 'lit', 0);
    ball(wing, '#8c664a', [0.05, 0, -0.02], [0.065, 0.016, 0.07]);
    g.add(k.mesh('lit', true));
    g.w = [1, -1].map((s) => {
      const m = wing.mesh('lit');
      m.scale.x = s;
      m.position.set(s * 0.06, 0.125, 0);
      g.add(m);
      return m;
    });
    g.scale.setScalar(1.25);
    return g;
  }
  const you = () => api.you;
  // ok: can it happen now; go(u, dt): u seconds since it began, true when it is over
  const MOMENTS = {
    hum: { start: () => (gesture(you(), 'hum', 4.4), emote(you(), 'note', 2)), go: (u) => (u > 2 && !now.two && ((now.two = 1), emote(you(), 'note', 2)), u > 4.4) },
    kick: { start: () => gesture(you(), 'kick', 3.6), go: (u) => u > 3.6 },
    stretch: { start: () => gesture(you(), 'stretch', 2.8), go: (u) => u > 2.8 },
    sip: { start: () => (gesture(you(), 'eat-cup', 4), emote(you(), 'icon:cup', 1.6)), go: (u) => (u > 3 && !now.two && ((now.two = 1), emote(you(), 'heart', 1.4)), u > 4.2) },
    nod: { ok: () => t > 30 && Math.random() < 0.4, start: () => (gesture(you(), 'sleep', 6), emote(you(), 'sleep', 3)), go: (u) => (u > 6 && !now.two && ((now.two = 1), emote(you(), 'bang', 0.9)), u > 6.8) },
    look: { ok: () => api.night > 0.5, start: () => (gesture(you(), 'look', 3), emote(you(), 'star', 2.4)), go: (u) => u > 3 },
    snow: {
      ok: () => api.season === 1,
      start: () => {
        for (let i = 0; i < 5; i++) Life.puff('flake', you().x + (i - 2) * 0.15, you().y + 2.6 + i * 0.1, you().z + 0.2, 0, -0.7, 0, 0.13, 1.6, '#ffffff');
      },
      go: (u) => (u > 1.4 && !now.two && ((now.two = 1), gesture(you(), 'habit', 2.4), emote(you(), 'sweat', 1)), u > 4),
    },
    // a robin on the free end
    robin: {
      ok: () => !friend && !on.pet && api.night < 0.5,
      start() {
        if (!bird) World.scene.add((bird = robin()));
        now.out = [on.free[0] + 5, World.y(...on.mid) + 5, on.free[1] - 4];
      },
      go(u) {
        const [x, z] = on.free,
          y = World.y(...on.mid) + 0.5,
          a = now.out,
          fly = u < 1.6 ? smooth(0, 1.6, u) : u > 7.4 ? 1 - smooth(7.4, 9, u) : 1,
          hop = u > 1.6 && u < 7.4 ? Math.max(0, Math.sin(u * 5)) * (Math.sin(u * 1.1) > 0.35 ? 0.07 : 0) : 0;
        bird.visible = true;
        bird.position.set(lerp(a[0], x, fly), lerp(a[1], y, fly) + hop + Math.sin(fly * Math.PI) * 0.4, lerp(a[2], z, fly));
        bird.rotation.y = u < 1.6 ? Math.atan2(x - a[0], z - a[2]) : u > 7.4 ? Math.atan2(a[0] - x, a[2] - z) : on.ry - 1.1 + Math.round(Math.sin(u * 1.7) * 1.5) * 0.5;
        bird.rotation.x = u > 3 && u < 4 ? Math.max(0, Math.sin(u * 16)) * 0.7 : 0;
        for (const [i, w] of bird.w.entries()) w.rotation.z = (i ? -1 : 1) * (fly < 1 ? 0.3 + Math.sin(u * 34) * 0.9 : -0.5);
        if (u > 1.7 && !now.two) (now.two = 1), Sound.play('bird' + ((Math.random() * 4) | 0));
        if (u > 2.6 && now.two === 1) (now.two = 2), gesture(you(), 'look', 1.6);
        if (u > 4.4 && now.two === 2) (now.two = 3), emote(you(), 'heart', 1.5);
        if (u > 9) return (bird.visible = false), true;
      },
    },
    // one of your pets hops up beside you, and stays
    lap: {
      ok: () => !friend && !on.pet && Pets.all.some((o) => o.along && o.g.visible && !o.act && !o.tied && Math.hypot(o.x - on.mid[0], o.z - on.mid[1]) < 9),
      start() {
        const o = Pets.all.filter((o) => o.along && o.g.visible && !o.act && !o.tied).sort((a, b) => Math.hypot(a.x - on.mid[0], a.z - on.mid[1]) - Math.hypot(b.x - on.mid[0], b.z - on.mid[1]))[0];
        on.pet = o;
        Pets.settle(o, { x: on.free[0], z: on.free[1], y: World.y(...on.mid) + 0.49, ry: on.ry, front: [on.free[0] + Math.sin(on.ry) * 1.15, on.free[1] + Math.cos(on.ry) * 1.15] });
      },
      go: (u) => (on.pet?.seated && !now.two && ((now.two = u), gesture(you(), 'pat', 2), emote(on.pet, 'heart', 1.6)), (now.two && u > now.two + 2.4) || u > 9),
    },
    // a neighbour comes over and sits with you
    friend: {
      ok: () => !friend && !on.pet && api.night < 0.6 && near().length,
      start() {
        friend = near()[0];
        Life.join(friend, on.free[0], on.free[1], on.ry, 20);
      },
      go(u) {
        if (!friend || friend.wait > 0) return (friend = null), true;
        if (friend.sit && !now.two) {
          now.two = u;
          gesture(friend, 'wave', 1.4);
          gesture(you(), 'wave', 1.4);
          emote(friend, 'heart', 1.8);
          now.say = api.words(friend);
        }
        // a little talk: they say something, you nod, they say the rest
        const s = now.two ? u - now.two : 0;
        if (s > 1.3 && !now.a) (now.a = 1), api.say(friend, now.say[0]);
        if (s > 5 && !now.b) (now.b = 1), gesture(you(), 'wave', 0.9), emote(you(), 'note', 1.3);
        if (s > 6.6 && !now.c) (now.c = 1), api.say(friend, now.say[1]);
        if (s > 11.4 && !now.d) (now.d = 1), emote(friend, 'heart', 1.8), emote(you(), 'heart', 1.8), api.together(friend);
        return now.two ? s > 13.4 : u > 16;
      },
    },
  };
  const near = () => api.pals.filter((b) => b.r && !b.wait && !b.sit && !b.act?.startsWith?.('tuck') && b.R.g.visible && Math.hypot(b.x - on.mid[0], b.z - on.mid[1]) < 15 && Life.joins(b)).sort((a, b) => Math.hypot(a.x - on.mid[0], a.z - on.mid[1]) - Math.hypot(b.x - on.mid[0], b.z - on.mid[1]));
  function start(b, o) {
    api = o;
    on = b;
    b.pet = null;
    t = 0;
    next = 2;
    now = friend = null;
  }
  function begin(id) {
    now = { id, t: 0 };
    last.push(id);
    if (last.length > 3) last.shift();
    MOMENTS[id].start();
  }
  function tick(dt) {
    if (!on) return;
    t += dt;
    if (friend && (!friend.sit && now?.id !== 'friend')) friend = null; // off again
    if (now) {
      now.t += dt;
      if (MOMENTS[now.id].go(now.t, dt)) {
        now = null;
        next = 2.5 + Math.random() * 4;
      }
      return;
    }
    if(t<5&&t>.45&&MOMENTS.lap.ok())return begin('lap');
    if ((next -= dt) > 0) return;
    const L = Object.keys(MOMENTS).filter((k) => !last.includes(k) && (!MOMENTS[k].ok || MOMENTS[k].ok())),
      dear = L.filter((k) => ['robin', 'lap', 'friend', 'snow', 'look'].includes(k)); // somebody else in the picture is nicer
    begin(rndOf(dear.length && Math.random() < 0.6 ? dear : L));
  }
  const rndOf = (L) => L[(Math.random() * L.length) | 0];
  function stop() {
    if (!on) return;
    if (bird) bird.visible = false;
    if (on.pet) Pets.settle(on.pet, null);
    if (friend) Life.join(friend, null);
    on = now = friend = null;
  }
  return { LIST, MOMENTS, start, tick, stop, begin, near, get on() { return on; }, get now() { return now; } };
})();
