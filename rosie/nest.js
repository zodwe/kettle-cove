// Your own house, seen from inside like the cafe (room.js) and just as far away from the cove, on the other side (OX).
// One wall is the treasure shelf: one small board to begin with, a bigger piece of furniture every time it is full. What is still out there stays a surprise.
// What else stands here is yours to move about: homeware.js and decor.js make the pieces, room.js says what fits, decorate.js is the hand.
const Nest = (() => {
  const { low, rod } = Houses.parts,
    OX = -300,
    WOOD = '#a9714f',
    PALE = '#e0b588',
    // [places in a row, rows]: there is always room for one more
    GROW = [[3, 1], [4, 2], [5, 3], [7, 4], [9, 5], [12, 5]],
    SHELF = { step: 0.45, y: 0.12, h: 0.615, z: 0.24 },
    SIZE = 0.86,
    BY = Decor.BY,
    still = matchMedia('(prefers-reduced-motion:reduce)').matches,
    // where everything stands on the first day: the shelf in the middle of the back wall, the bed to its right
    FIRST = [
      { id: 'hbed', x: 3.85, z: 1.27, r: 0 },
      { id: 'hward', x: 4.48, z: 4.05, r: 3 },
      { id: 'hfire', x: -4.45, z: 2.55, r: 1 },
      { id: 'hchair', x: -3.75, z: 5.25, r: 1 },
      { id: 'hlamp', x: -4.5, z: 4.1, r: 0 },
      { id: 'hrug', x: 0, z: 4.25, r: 0 },
    ],
    SPOTS = [
      { id: 'bed', y: 0.6, r: 62 },
      { id: 'wear', y: 1.3, r: 70 },
      { id: 'pet', y: 0.3, r: 50 },
      { id: 'gems', y: 0.05, r: 0 },
      { id: 'out', y: 0.3, r: 60 },
    ];
  let W = 9.8,
    D = 7.4,
    all = null,
    view = [],
    live = [], // what moves
    parts = [], // while decorating, every piece by itself
    boxes = [], // [x, z, half width, half depth] that feet go round
    now = { T: [], places: {}, decor: [] },
    base = null, // the empty room, as room.js wants to know it
    items = [], // your treasures, in the order you found them: { id, x, y, z, g: the mesh }
    big = 0, // how far the shelf has grown
    key = '',
    bunks = null, // where pets sleep in evenings.js's two beds, the lower one first: [x, z, how high, which way is front]
    cover = null, // the blanket on your bed
    hop = null; // the one that was tapped: { g, t }
  const here = (x) => x > OX - 60 && x < OX + 60,
    onWall = Room.onWall,
    onRug = Room.onRug;
  const shut = (x, z, r = 0.27) => {
    x -= OX;
    if (z > D + 1 || Math.abs(x) > W / 2 + 1) return true;
    if (z > D - 0.2 - r) return Math.abs(x) > 0.9 - r * 0.4;
    if (Math.abs(x) > W / 2 - 0.12 - r || z < 0.5 + r) return true;
    for (const [a, b, w, d] of boxes) if (Math.max(0, Math.abs(x - a) - w) ** 2 + Math.max(0, Math.abs(z - b) - d) ** 2 < r * r) return true;
    return false;
  };
  const { lay, path, collide, flood } = Feet(OX, shut, () => [W, D]);

  /* ---------- where things may stand ---------- */
  function plan(size) {
    [W, D] = NESTS[size].size;
    const s = wide() / 2 + 0.1,
      x = shelfX();
    return {
      w: W, d: D, rugs: 1.2, solid: [], bare: [],
      keep: [[x, 0.55, Math.max(0.7, s), 0.55], [0, D - 0.4, 1.05, 0.5]], // in front of the shelf, and the door
      hung: { 0: [[x - s, x + s], [win() - 1.0, win() + 1.0]], 1: [], 3: [] },
    };
  }
  const stage = (n) => { const i = GROW.findIndex(([a, b]) => a * b > n); return i < 0 ? GROW.length - 1 : i; },
    wide = () => GROW[big][0] * SHELF.step + 0.5,
    shelfX = () => -W / 2 + 4.15,
    win = () => W / 2 - 1.05, // the window over the bed
    front = (p) => [Math.sin(((p.r || 0) * Math.PI) / 2), Math.cos(((p.r || 0) * Math.PI) / 2)];
  // places to stand beside a piece, the best first
  function around(p, sides) {
    const [fx, fz] = front(p),
      [x, z, w, d] = Room.foot(p),
      at = (a, b, far = 0.36) => [x + a * (w + far), z + b * (d + far)],
      out = at(fx, fz),
      l = at(fz, -fx),
      r = at(-fz, fx);
    if (BY[p.id]?.kind === 'ward') return [[out[0] + fz * 0.38, out[1] - fx * 0.38], out, l, r]; // clear of the door that stands ajar
    if (!sides) return [out, l, r];
    // a bed: beside the middle of it, rather to the side of the door
    const near = [l, r].sort((a, b) => Math.hypot(a[0], a[1] - D) - Math.hypot(b[0], b[1] - D));
    return [...near.map(([a, b]) => [a + fx * 0.3, b + fz * 0.3]), out];
  }
  const kind = (k, L = now.decor) => L.find((p) => BY[p.id]?.kind === k);
  // feet learn where everything is, and where you stand to use it. Can it all be reached?
  let ok = true;
  function stand(T, L) {
    boxes = L.filter((p) => !onWall(p) && !onRug(p)).map(Room.foot);
    lay();
    const can = flood(OX, D - 0.7),
      go = (s, C, x, z) => {
        const at = C.find(([a, b]) => !shut(OX + a, b, 0.2) && can(OX + a, b, 0.4));
        s.on = !!at;
        s.at = at || C[0];
        s.x = x;
        s.z = z;
        return s.on;
      },
      bed = kind('bed', L),
      ward = kind('ward', L),
      pet = L.find((p) => p.id === 'hpet');
    ok = true;
    for (const s of SPOTS) {
      s.spot = null;
      if (s.id === 'gems') (s.at = [shelfX(), 1.35]), (s.x = shelfX()), (s.z = 0.3), (s.on = true);
      else if (s.id === 'out') (s.at = [0, D - 0.5]), (s.x = 0), (s.z = D + 0.4), (s.on = true);
      else {
        const p = s.id === 'bed' ? bed : s.id === 'wear' ? ward : pet;
        if (!p) s.on = false;
        else if (!go(s, around(p, s.id === 'bed'), p.x, p.z)) ok = false;
      }
    }
    if (![-1, 0, 1].every((q) => can(OX + shelfX() + q * (wide() / 2 - 0.9), 1.35, 0.6))) ok = false;
  }
  const open = () => ok,
    fits = (p, L, B = base) => !(BY[p.id].kind === 'bed' && p.r === 2) && Room.fits(p, L, B), // your head never lies towards the camera
    nearest = (p, L, B = base, good = () => true) => Room.nearest(p, L, B, (q) => fits(q, L, B) && good(q));
  // a saved house put right: a new size, or a bed for your pet that needs a corner
  function settle(size, L) {
    base = plan(size);
    const out = [];
    for (const p of [...L].sort((a, b) => !!BY[b.id]?.kind - !!BY[a.id]?.kind)) {
      if (!BY[p.id] || out.some((q) => q.id === p.id)) continue;
      const q = fits(p, out) ? p : nearest(p, out);
      if (q) out.push({ id: q.id, x: q.x, z: q.z, r: q.r || 0 });
    }
    stand([], out);
    const off = [];
    for (let i = out.length; i-- && !ok; ) {
      if (BY[out[i].id].kind || out[i].id === 'hpet' || onWall(out[i]) || onRug(out[i])) continue;
      off.unshift(...out.splice(i, 1));
      stand([], out);
    }
    // only what is in the way goes into its box: the rest stands where it was, or close by
    let asks = 40;
    for (const p of off) {
      const way = (q) => (stand([], [...out, q]), ok),
        q = way(p) ? p : asks > 0 && nearest(p, out, base, (q) => asks-- > 0 && way(q));
      if (q) out.push({ id: q.id, x: q.x, z: q.z, r: q.r || 0 });
    }
    if (off.length) stand([], out);
    return out;
  }
  // a bigger house: what stood along the right and the front wall moves along with it
  function grow(from, to, L) {
    const [w, d] = NESTS[from].size,
      [W2, D2] = NESTS[to].size;
    return L.map((p) => ({ ...p, x: p.x > w / 4 ? p.x + (W2 - w) / 2 : p.x < -w / 4 ? p.x - (W2 - w) / 2 : p.x, z: p.z > d * 0.62 ? p.z + D2 - d : p.z }));
  }
  function put(g, p) {
    const wall = onWall(p);
    g.position.set(wall && p.r ? (p.r === 1 ? -W / 2 : W / 2) : p.x, wall ? Room.hang(p, base) || 1.7 : onRug(p) ? 0.004 : 0, wall && !p.r ? 0 : p.z);
    g.rotation.y = ((p.r || 0) * Math.PI) / 2;
    if (wall) Room.lean(g, p, g.position.y);
  }
  // the top row fills first, from the left
  const place = (i) => {
    const [n, rows] = GROW[big];
    return [shelfX() + ((i % n) - (n - 1) / 2) * SHELF.step, boardY(rows - 1 - Math.floor(i / n)) + 0.045, SHELF.z];
  };
  const boardY = (row) => (big ? SHELF.y + row * SHELF.h : 1.28);
  function shelf(k) {
    const { h } = SHELF,
      [, rows] = GROW[big],
      w = wide(),
      x = shelfX();
    if (!big) {
      // one board on two brackets, put up by yourself
      k.lo(PALE, [x, 1.28, 0.22], w, 0.08, 0.42, 0.03);
      for (const s of [-1, 1]) {
        k.lo(WOOD, [x + s * (w / 2 - 0.3), 1.12, 0.06], 0.09, 0.32, 0.07, 0.025);
        rod(k, WOOD, [[x + s * (w / 2 - 0.3), 1.0, 0.08], [x + s * (w / 2 - 0.3), 1.08, 0.24], [x + s * (w / 2 - 0.3), 1.23, 0.34]], 0.032, 5);
      }
      return;
    }
    const top = boardY(rows);
    k.lo('#94644c', [x, top / 2, 0.05], w, top, 0.08, 0.03);
    for (const s of [-1, 1]) {
      k.lo(WOOD, [x + s * (w / 2), top / 2 + 0.05, 0.22], 0.13, top + 0.1, 0.44, 0.04);
      k.e('#c98d62', [x + s * (w / 2), top + 0.17, 0.22], [0.09, 0.09, 0.09]);
    }
    for (let i = 0; i <= rows; i++) k.lo(i === rows ? WOOD : PALE, [x, boardY(i), 0.22], w + (i === rows ? 0.35 : 0), i === rows ? 0.13 : 0.075, i === rows ? 0.56 : 0.42, 0.03);
    // the grandest ones have a carved crest: a shell between two waves
    if (big > 2) {
      k.e('#c98d62', [x, top + 0.14, 0.16], [0.34, 0.2, 0.06]);
      for (let i = -2; i < 3; i++) rod(k, PALE, [[x, top + 0.07, 0.225], [x + i * 0.11, top + 0.27 - Math.abs(i) * 0.035, 0.215]], 0.018, 4);
      for (const s of [-1, 1]) k.e(WOOD, [x + s * 0.44, top + 0.09, 0.16], [0.2, 0.09, 0.05], [0, 0, -s * 0.25]);
    }
  }
  const bunksOf = (p) => p && [Evenings.BUNK.low, Evenings.BUNK.high].map((y) => [OX + p.x, p.z, y, (p.r * Math.PI) / 2]);
  // the corner for your pet: its bed and two bowls
  function petCorner(bed) {
    const g = new THREE.Group();
    if (bed) {
      const m = Care.mesh(bed);
      m.position.set(0.2, 0, 0);
      g.add(m);
    } else {
      const k = new Kit();
      Room.bits.rug(k, 0.2, 0, 0.6, 0.5, ['#d9a88a', '#f0d9b8']);
      g.add(k.mesh('dry'));
    }
    ['water', 'kib'].forEach((id, i) => {
      const m = Care.mesh(id);
      m.position.set(-0.72, 0, -0.22 + i * 0.46);
      g.add(m);
    });
    return g;
  }
  const want = (o) => [o.season, o.wall.id, o.floor.id, o.pets, o.bed, o.size, o.loose, LOOK.cafe?.wall.id, LOOK.cafe?.floor.id, LOOK.cafe?.stage, Object.keys(o.gems).join(), JSON.stringify(o.put)].join('|');
  function build(o) {
    if (all && want(o) === key) return;
    key = want(o);
    if (all) {
      World.scene.remove(all);
      all.traverse((q) => q.geometry && !q.userData.keep && q.geometry.dispose()); // shared shapes are simply sent again
    }
    big = stage(Object.keys(o.gems).length);
    const mine = settle(o.size, o.pets ? (o.put.some((p) => p.id === 'hpet') ? o.put : [...o.put, { id: 'hpet', x: W / 2 - 1, z: 5.6, r: 0 }]) : o.put.filter((p) => p.id !== 'hpet')),
      g = new THREE.Group(),
      k = new Kit();
    now = { T: [], places: {}, decor: mine };
    bunks = bunksOf(mine.find((p) => p.id === 'hbunk'));
    all = g;
    view = [];
    items = [];
    live = [];
    parts = [];
    cover = null;
    g.add(Room.shell(k, 'home', { w: W, d: D, season: o.season, wall: o.wall, floor: o.floor, live }));
    shelf(k);
    Object.keys(o.gems).filter((id) => Treasure.BY[id]).forEach((id, i) => {
      const [x, y, z] = place(i),
        m = Treasure.model(id);
      m.position.set(x, y, z);
      m.scale.setScalar(SIZE);
      m.rotation.y = -(x - shelfX()) * 0.05;
      g.add(m);
      items.push({ id, x, y, z, g: m });
    });
    for (const p of mine) {
      const m = new THREE.Group();
      put(m, p);
      if (p.id === 'hpet') m.add(petCorner(o.bed));
      else if (o.loose) m.add(Decor.model(p.id, o.season, live), ...(onWall(p) || onRug(p) ? [] : [RoomLight.shade([RoomLight.foot(BY[p.id])])]));
      else {
        k.push(m.position.x, m.position.y, m.position.z, m.rotation.y).push(0, 0, 0, 0, 1, m.rotation.x);
        Decor.MAKE[p.id](k, o.season);
        k.pop().pop();
        Decor.alive(p.id, m, live);
      }
      const q = m.getObjectByName('quilt');
      if (q) cover = q.quilt;
      if (o.loose) parts.push({ ...p, g: m });
      if (m.children.length) g.add(m);
    }
    Room.bits.rug(k, 0, D - 0.62, 0.72, 0.36, ['#8a9a4a', '#d9c98a', '#8a9a4a']); // the doormat
    // a window over the bed
    k.push(win(), 2.0, 0.02);
    Outlook.frame(k, 1.05, 0.8, { season: o.season, curtain: '#fdf0dc', trim: '#9fc6c2' });
    k.pop();
    const pane = Outlook.pane(1.05, 0.8, view, o.season);
    pane.position.set(win(), 2.0, 0.08);
    g.add(pane);
    RoomLight.corners(k, W, D);
    const plain = k.mesh('dry');
    g.add(plain);
    // while you decorate, each piece carries its own shade about; otherwise the room finds it for all of them
    const glow = RoomLight.shining(mine.map((p) => (onWall(p) ? { ...p, x: p.r ? (p.r === 1 ? -W / 2 : W / 2) : p.x, z: p.r ? p.z : 0, y: Room.hang(p, base) || 1.7 } : p)));
    glow.push([shelfX(), 1.5, 0.7, 2.8, 0.55, 0, 0]); // your treasures never stand in the dark
    if (o.loose) for (const q of parts) g.remove(q.g);
    RoomLight.room(g, 'home', OX, W, D, glow);
    if (o.loose) for (const q of parts) g.add(q.g);
    g.position.x = OX;
    g.userData.near = true; // World.inside leaves it alone
    g.userData.room = true;
    g.visible = !!World.indoors;
    World.scene.add(g);
    light();
  }
  function light() {
    if (!World.ku || !view.length) return;
    Room.light(World, view);
    const own = all.getObjectByName('pane'); // the window seat brings a window of its own
    if (own) Room.light(World, own.looks);
  }
  function move(t) {
    if (!World.indoors || !all?.visible) return;
    for (const [m, tick] of live) tick(m, t);
    if (hop) {
      hop.t += 0.03;
      const u = Math.min(1, hop.t);
      hop.g.position.y = hop.y + Math.sin(u * Math.PI) * 0.16;
      hop.g.rotation.y = hop.r + (still ? 0 : u * TAU);
      if (u >= 1) hop = null;
    }
  }
  // what is under the finger: a treasure, a thing to use, or a bit of floor
  function at(px, py) {
    let best = null,
      bd = 1;
    const see = (x, y, z, r, o) => {
      const q = World.project(OX + x, y, z),
        d = Math.hypot(q[0] - px, q[1] - py) / r;
      if (d < bd) (bd = d), (best = o);
    };
    const step = Math.abs(World.project(OX + 0.32, 1.5, 0.3)[0] - World.project(OX, 1.5, 0.3)[0]);
    for (const q of items) see(q.x, q.y + 0.24, q.z, Math.max(20, step), { gem: q });
    for (const s of SPOTS) if (s.on && s.r) see(s.x, s.y, s.z, s.r, { spot: s });
    return best;
  }
  function show(q) {
    if (hop) return;
    hop = { g: q.g, t: 0, y: q.y, r: q.g.rotation.y };
  }
  // your bed, for night.js: where its middle is, how it is turned, where you stand beside it
  function bed() {
    const p = kind('bed'),
      s = SPOTS[0];
    return { x: OX + p.x, z: p.z, yaw: ((p.r || 0) * Math.PI) / 2, side: [OX + s.at[0], s.at[1]] };
  }
  return {
    OX, SPOTS, FIRST, stage, here, shut, collide, path, build, light, move, at, show, grow,
    // the same as room.js offers decorate.js
    fits, nearest, stand, open, place: put, snap: Room.snap, onWall, onRug, foot: Room.foot, PLACES: [], mat: null, home: true,
    // under: what happens under your blanket (homeware.js)
    quilt: (o, t) => cover?.set(o, t),
    get bed() { return bed(); },
    get PET() { const p = now.decor.find((p) => p.id === 'hpet'); return p ? [OX + p.x + (p.r % 2 ? 0 : p.r ? -0.2 : 0.2), p.z] : [OX + 2, D - 2]; },
    get bunks() { return bunks; },
    get W() { return W; }, get D() { return D; }, get w() { return W; }, get d() { return D; },
    get items() { return items; }, get group() { return all; }, get parts() { return parts; }, get base() { return base; }, get now() { return now; }, get live() { return live; },
  };
})();
