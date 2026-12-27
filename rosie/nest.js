// Your own house, seen from inside like the cafe (room.js) and just as far away from the cove, on the other side (OX).
// The treasure shelf (gshelf...) is one small board to begin with, a bigger piece of furniture every time it is full; it stands along any wall. What is still out there stays a surprise.
// What else stands here is yours to move about: homeware.js and decor.js make the pieces, room.js says what fits, decorate.js is the hand.
const Nest = (() => {
  const { low, rod } = Houses.parts,
    OX = -300,
    // the treasure shelf in every colour: boards, sides, back, knobs
    WOODS = {
      gshelf: ['#e0b588', '#a9714f', '#94644c', '#c98d62'],
      gshelfwhite: ['#fffaf0', '#efe2cf', '#dfcdb6', '#f0bd4e'],
      gshelfsea: ['#bfe0e8', '#5b9db5', '#417f98', '#fff3dc'],
      gshelfrose: ['#ffdce0', '#e790a0', '#c97286', '#fff3dc'],
      gshelfsage: ['#dfe9cc', '#8fae78', '#718f5e', '#f0bd4e'],
      gshelfplum: ['#e7dcf2', '#a78ac4', '#8a6ea8', '#ffd98a'],
    },
    // [places in a row, rows]: there is always room for one more
    GROW = [[3, 1], [4, 2], [5, 3], [7, 4], [9, 5], [12, 5]],
    SHELF = { step: 0.45, y: 0.12, h: 0.615, z: 0.24 },
    SIZE = 0.86,
    BY = Decor.BY,
    still = matchMedia('(prefers-reduced-motion:reduce)').matches,
    // where everything stands on the first day: the shelf in the middle of the back wall, the bed to its right
    FIRST = [
      { id: 'gshelf', x: -0.75, z: 0, r: 0 },
      { id: 'hwin', x: 3.85, z: 0, r: 0 },
      { id: 'hbed', x: 3.85, z: 1.27, r: 0 },
      { id: 'hward', x: 4.48, z: 4.05, r: 3 },
      { id: 'hfire', x: -4.45, z: 2.55, r: 1 },
      { id: 'hchair', x: -3.75, z: 5.25, r: 1 },
      { id: 'hlamp', x: -4.5, z: 4.1, r: 0 },
      { id: 'hrug', x: 0, z: 4.25, r: 0 },
      { id: 'hmat', x: 0, z: 6.78, r: 0 },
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
    live = [], // what moves
    parts = [], // while decorating, every piece by itself
    boxes = [], // [x, z, half width, half depth] that feet go round
    now = { T: [], places: {}, decor: [] },
    base = null, // the empty room, as room.js wants to know it
    items = [], // your treasures, in the order you found them: { id, x, y, z, g: the mesh }
    big = 0, // how far the shelf has grown
    found = 0, // how many treasures stand on it
    key = '',
    bunks = null, // where pets sleep in evenings.js's two beds, the lower one first: [x, z, how high, which way is front]
    cover = null, // the blanket on your bed
    hop = null; // the one that was tapped: { g, t }
  const here = (x) => x > OX - 60 && x < OX + 60,
    { onWall, onRug, solidOn } = Room,
    isGems = (p) => BY[p.id]?.kind === 'gems';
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
    return { w: W, d: D, rugs: 0, solid: [], bare: [], keep: [[0, D - 0.4, 1.05, 0.5]] /* the door */, hung: { 0: [], 1: [], 3: [] } };
  }
  const stage = (n) => { const i = GROW.findIndex(([a, b]) => a * b > n); return i < 0 ? GROW.length - 1 : i; },
    wide = () => GROW[big][0] * SHELF.step + 0.5,
    // it grows by itself: what everybody else has to know about it
    sized = () => HOMEWARE.filter(isGems).forEach((x) => Object.assign(x, big ? { w: wide() + 0.1, low: 0, top: boardY(GROW[big][1]) + 0.3 } : { w: wide() + 0.1, low: -0.85, top: 1.95 })),
    first = (size) => ({ id: 'gshelf', x: -NESTS[size].size[0] / 2 + 4.15, z: 0, r: 0 }),
    // the floor in front of it, where you stand to look
    before = (p) => (p.r ? [(p.r === 1 ? -1 : 1) * (W / 2 - 0.55), p.z, 0.55, Math.max(0.7, wide() / 2 + 0.1)] : [p.x, 0.55, Math.max(0.7, wide() / 2 + 0.1), 0.55]),
    // from the shelf into the room: a along the wall, b away from it
    off = (p, a, b) => (p.r === 1 ? [-W / 2 + b, p.z - a] : p.r === 3 ? [W / 2 - b, p.z + a] : [p.x + a, b]),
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
    boxes = L.filter(solidOn).map(Room.foot);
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
      pet = L.find((p) => p.id === 'hpet'),
      gems = L.find(isGems);
    ok = true;
    for (const s of SPOTS) {
      s.spot = null;
      if (s.id === 'gems') (s.on = !!gems) && ((s.at = off(gems, 0, 1.35)), ([s.x, s.z] = off(gems, 0, 0.3)));
      else if (s.id === 'out') (s.at = [0, D - 0.5]), (s.x = 0), (s.z = D + 0.4), (s.on = true);
      else {
        const p = s.id === 'bed' ? bed : s.id === 'wear' ? ward : pet;
        if (!p) s.on = false;
        else if (!go(s, around(p, s.id === 'bed'), p.x, p.z)) ok = false;
      }
    }
    if (gems && ![-1, 0, 1].every((q) => { const [x, z] = off(gems, q * Math.max(0, wide() / 2 - 0.9), 1.35); return can(OX + x, z, 0.6); })) ok = false;
  }
  const open = () => ok,
    fits = (p, L, B = base) => {
      const gems = L.find((o) => o !== p && isGems(o));
      if (!isGems(p)) return !(BY[p.id].kind === 'bed' && p.r === 2) /* your head never lies towards the camera */ && Room.fits(p, L, gems ? { ...B, keep: [...B.keep, before(gems)] } : B);
      const h = BY[p.id].w / 2,
        c = p.r ? p.z : p.x;
      if (gems || ![0, 1, 3].includes(p.r) || (p.r ? c - h < 0.05 || c + h > D - 0.3 : Math.abs(c) + h > W / 2)) return false;
      if (!big && p.r && Room.slope(c + h, D) < 1.95) return false; // a board needs a wall behind it
      const f = before(p);
      return ![...B.keep, ...L.filter((o) => o !== p && solidOn(o)).map(Room.foot)].some((k) => Room.meet(f, k)) && !L.some((o) => o !== p && onWall(o) && o.r === p.r && Math.abs((o.r ? o.z : o.x) - c) < h + BY[o.id].w / 2 + 0.05);
    },
    nearest = (p, L, B = base, good = () => true) => {
      if (!isGems(p)) {
        const gems = L.find((o) => o !== p && isGems(o));
        return Room.nearest(p, L, gems ? { ...B, keep: [...B.keep, before(gems)] } : B, (q) => fits(q, L, B) && good(q));
      }
      const C = [];
      for (const r of [0, 1, 3])
        for (let c = r ? 0.5 : -W / 2; c < (r ? D : W / 2); c += 0.25) {
          const q = { ...p, x: r ? 0 : c, z: r ? c : 0, r };
          if (fits(q, L, B)) C.push([(r === (p.r || 0) ? 0 : 9) + Math.abs(c - (p.r ? p.z : p.x)), q]);
        }
      return C.sort((a, b) => a[0] - b[0]).find(([, q]) => good(q))?.[1] || null;
    };
  // a saved house put right: a new size, or a bed for your pet that needs a corner
  function settle(size, L) {
    base = plan(size);
    const out = [],
      rank = (p) => (isGems(p) ? 0 : BY[p.id].kind ? 1 : Fittings.on(p) ? 3 : 2), // the shelf first, then bed and wardrobe, last what stands on shelves
      entry = (q) => ({ id: q.id, ...Fittings.spot(q) });
    L = L.filter((p) => BY[p.id]);
    for (const p of (L.some(isGems) ? [...L] : [first(size), ...L]).sort((a, b) => rank(a) - rank(b))) {
      if (out.some((q) => q.id === p.id || (isGems(p) && isGems(q)))) continue;
      const q = fits(p, out) ? p : nearest(p, out) || (isGems(p) && p); // your treasures always have a shelf
      if (q) out.push(entry(q));
    }
    stand([], out);
    const away = [];
    for (let i = out.length; i-- && !ok; ) {
      if (BY[out[i].id].kind || out[i].id === 'hpet' || !solidOn(out[i])) continue;
      away.unshift(...out.splice(i, 1));
      stand([], out);
    }
    // only what is in the way goes into its box: the rest stands where it was, or close by
    let asks = 40;
    for (const p of away) {
      const way = (q) => (stand([], [...out, q]), ok),
        q = way(p) ? p : asks > 0 && nearest(p, out, base, (q) => asks-- > 0 && way(q));
      if (q) out.push(entry(q));
    }
    if (away.length) stand([], out);
    // A bed upgrade may have packed up a table or desk to reopen a path.
    // If its ornament lost its host it returns to the box with the furniture.
    return Fittings.sync(out.filter(p => !Fittings.on(p) || Fittings.free(p, out)), api);
  }
  // a bigger house: what stood along the right and the front wall moves along with it
  function grow(from, to, L) {
    const [w, d] = NESTS[from].size,
      [W2, D2] = NESTS[to].size;
    return L.map((p) => ({ ...p, x: p.x > w / 4 ? p.x + (W2 - w) / 2 : p.x < -w / 4 ? p.x - (W2 - w) / 2 : p.x, z: p.z > d * 0.62 ? p.z + D2 - d : p.z })); // what stands on a shelf finds it again by itself (Fittings.sync)
  }
  function put(g, p) {
    if (Fittings.on(p)) return Fittings.put(g, p, parts.length ? parts : now.decor, api);
    if (isGems(p)) {
      const [x, z] = off(p, 0, 0);
      return g.position.set(x, 0, z), g.rotation.set(0, ((p.r || 0) * Math.PI) / 2, 0);
    }
    const wall = onWall(p);
    g.position.set(wall && p.r ? (p.r === 1 ? -W / 2 : W / 2) : p.x, wall ? Room.hang(p, base) || 1.7 : onRug(p) ? 0.004 : 0, wall && !p.r ? 0 : p.z);
    g.rotation.y = ((p.r || 0) * Math.PI) / 2;
    if (wall) Room.lean(g, p, g.position.y);
    g.scale.z = wall && BY[p.id].window && Room.under(p, parts.length ? parts : now.decor, W) ? 0.3 : 1; // flat, with furniture below it (room.js)
  }
  // the top row fills first, from the left; counted from the middle of the shelf
  const place = (i) => {
    const [n, rows] = GROW[big];
    return [((i % n) - (n - 1) / 2) * SHELF.step, boardY(rows - 1 - Math.floor(i / n)) + 0.045, SHELF.z];
  };
  const boardY = (row) => (big ? SHELF.y + row * SHELF.h : 1.28);
  // Places for other things, the last one first: treasures come from the other end. Once they meet, the shelf grows, and at its longest treasures go first.
  const slots = () => { const all = GROW[big][0] * GROW[big][1]; return Array.from({ length: Math.max(0, all - found) }, (_, i) => place(all - 1 - i)); };
  function shelf(k, id = 'gshelf') {
    const [PALE, WOOD, BACK, KNOB] = WOODS[id],
      [, rows] = GROW[big],
      w = wide(),
      x = 0;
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
    k.lo(BACK, [x, top / 2, 0.05], w, top, 0.08, 0.03);
    for (const s of [-1, 1]) {
      k.lo(WOOD, [x + s * (w / 2), top / 2 + 0.05, 0.22], 0.13, top + 0.1, 0.44, 0.04);
      k.e(KNOB, [x + s * (w / 2), top + 0.17, 0.22], [0.09, 0.09, 0.09]);
    }
    for (let i = 0; i <= rows; i++) k.lo(i === rows ? WOOD : PALE, [x, boardY(i), 0.22], w + (i === rows ? 0.35 : 0), i === rows ? 0.13 : 0.075, i === rows ? 0.56 : 0.42, 0.03);
    // the grandest ones have a carved crest: a shell between two waves
    if (big > 2) {
      k.e(KNOB, [x, top + 0.14, 0.16], [0.34, 0.2, 0.06]);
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
    found = Object.keys(o.gems).filter((id) => Treasure.BY[id]).length;
    big = Math.max(stage(found), GROW.findIndex(([a, b], i) => i === GROW.length - 1 || a * b >= found + o.put.filter((p) => p.s === 'gems').length));
    sized();
    const mine = settle(o.size, o.pets ? (o.put.some((p) => p.id === 'hpet') ? o.put : [...o.put, { id: 'hpet', x: W / 2 - 1, z: 5.6, r: 0 }]) : o.put.filter((p) => p.id !== 'hpet')),
      g = new THREE.Group(),
      k = new Kit();
    now = { T: [], places: {}, decor: mine };
    bunks = bunksOf(mine.find((p) => p.id === 'hbunk'));
    all = g;
    items = [];
    live = [];
    parts = [];
    cover = null;
    g.add(Room.shell(k, 'home', { w: W, d: D, season: o.season, wall: o.wall, floor: o.floor, live }));
    for (const p of mine) {
      const m = new THREE.Group();
      put(m, p);
      if (isGems(p)) {
        m.updateMatrix();
        Object.keys(o.gems).filter((id) => Treasure.BY[id]).forEach((id, i) => {
          const at = place(i),
            q = Treasure.model(id),
            [x, y, z] = new THREE.Vector3(...at).applyMatrix4(m.matrix).toArray();
          q.position.set(...at);
          q.scale.setScalar(SIZE);
          q.rotation.y = -at[0] * 0.05;
          m.add(q);
          items.push({ id, x, y, z, g: q, at: off(p, at[0], 1.35) });
        });
      }
      if (p.id === 'hpet') m.add(petCorner(o.bed));
      else if (o.loose||Decor.finishKey(p)&&o.tint?.[p.id]) m.add(Decor.model(p.id, o.season, live), ...(!o.loose||!solidOn(p) ? [] : [RoomLight.shade([RoomLight.foot(BY[p.id])])]));
      else {
        k.push(m.position.x, m.position.y, m.position.z, m.rotation.y).push(0, 0, 0, 0, 1, m.rotation.x);
        k.m.scale(m.scale);
        Decor.MAKE[p.id](k, o.season);
        k.pop().pop();
        Decor.alive(p.id, m, live);
      }
      Decor.finish({...p,g:m},o.tint||{});
      const q = m.getObjectByName('quilt');
      if (q) cover = q.quilt;
      if (o.loose) parts.push({ ...p, g: m });
      if (m.children.length) g.add(m);
    }
    RoomLight.corners(k, W, D);
    const plain = k.mesh('dry');
    g.add(plain);
    // while you decorate, each piece carries its own shade about; otherwise the room finds it for all of them
    const glow = RoomLight.shining(mine.map((p) => (onWall(p) ? { ...p, x: p.r ? (p.r === 1 ? -W / 2 : W / 2) : p.x, z: p.r ? p.z : 0, y: Room.hang(p, base) || 1.7 } : p)));
    const chest = mine.find(isGems);
    if (chest) { const [x, z] = off(chest, 0, 0.7); glow.push([x, 1.5, z, 2.8, 0.55, 0, 0]); } // your treasures never stand in the dark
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
    if (World.ku) Room.light(World, Fittings.panes(all)); // every window, and the one over the window seat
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
  // the shelf itself, empty or not: anywhere between its ends and its boards
  function onShelf(px, py) {
    const p = kind('gems');
    if (!p) return false;
    const w = wide() / 2 + 0.1,
      C = [];
    for (const u of [-w, w]) for (const v of [0, 0.44]) for (const y of big ? [0, boardY(GROW[big][1]) + 0.2] : [0.95, 1.95]) {
      const [x, z] = off(p, u, v);
      C.push(World.project(OX + x, y, z));
    }
    const X = C.map((c) => c[0]),
      Y = C.map((c) => c[1]);
    return px > Math.min(...X) && px < Math.max(...X) && py > Math.min(...Y) && py < Math.max(...Y);
  }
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
    if (!best && onShelf(px, py)) return { spot: SPOTS.find((s) => s.id === 'gems') };
    // Keep the generous circle at a distance. Up close, a drawer can be
    // several finger widths below it. Use the actual turned footprint.
    if (!best) {
      const p = kind('ward'), spot = SPOTS.find(s => s.id === 'wear' && s.on);
      if (p && spot) {
        const [x, z, w, d] = Room.foot(p), c = World.cam;
        const dir = new THREE.Vector3(px * 2 / World.w - 1, 1 - py * 2 / World.h, .5).unproject(c).sub(c.position).normalize();
        const box = new THREE.Box3(new THREE.Vector3(OX+x-w, .05, z-d), new THREE.Vector3(OX+x+w, 2.2, z+d));
        if (new THREE.Ray(c.position, dir).intersectsBox(box)) return { spot };
      }
    }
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
  // the shelf changes its colour: the treasures move from one to the other
  function dress(p) {
    if (isGems(p)) for (const q of items) p.g.add(q.g);
  }
  const api = {
    OX, SPOTS, FIRST, slots, shelf, dress, first, stage, here, shut, collide, path, build, move, at, show, grow,
    // the same as room.js offers decorate.js
    fits, nearest, stand, open, place: put, snap: Room.snap, onWall, onRug, bigRug: Room.bigRug, solidOn, STEP: null, light, foot: Room.foot, PLACES: [], mat: null, home: true,
    // under: what happens under your blanket (homeware.js)
    quilt: (o, t) => cover?.set(o, t),
    get bed() { return bed(); },
    get PET() { const p = now.decor.find((p) => p.id === 'hpet'); return p ? [OX + p.x + (p.r % 2 ? 0 : p.r ? -0.2 : 0.2), p.z] : [OX + 2, D - 2]; },
    get bunks() { return bunks; },
    get W() { return W; }, get D() { return D; }, get w() { return W; }, get d() { return D; },
    get items() { return items; }, get group() { return all; }, get parts() { return parts; }, get base() { return base; }, get now() { return now; }, get live() { return live; },
  };
  for (const x of HOMEWARE.filter(isGems)) Decor.MAKE[x.id] = (k) => shelf(k, x.id);
  return api;
})();
