// Moving the furniture: the cafe is closed (or you are at home), and everything in the room can be picked up.
// R, the room, knows what fits where (fits, stand, open): room.js or nest.js. This file is the hand that moves things, and the tray at the bottom.
// game.js opens and closes it and saves what comes out.
const Decorate = (() => {
  const $ = (id) => document.getElementById(id),
    UP = 0.8, // how steeply we look down
    cos = Math.cos(UP),
    sin = Math.sin(UP),
    TAN = 0.4663,
    NEAR = 0.5; // the closest look
  let on = false,
    R = Room,
    plan = null,
    library = null, // both rooms use the same drawer, only the café needs a service plan
    G = null, // what game.js gives: { S, sheet, toast, icons, keep, done, cheer, calm }
    slide = null, // something on the counter under the finger: { u: which, i: its place, x, sx, far, out }
    pick = -1, // the place on the counter that is chosen
    held = null, // the piece under the finger: { p, dx, dz, h, at: last good spot, ok, fresh, sx, sy, far }
    press = null, // a finger on the tray or on the floor
    sel = null, // the piece with the two buttons
    wallMix = 0, wallX = 0, wallZ = 0, wallSide = 0, wallY = 1.62, detail = 0,
    pan = 0,
    want = 0,
    deep = 0, // how far back you look, once you are closer than the whole room
    wantDeep = 0,
    zoom = 1, // 1 is where it starts, less is closer
    wantZoom = 1,
    lim = { side: 0, back: 0, out: 1 },
    touch = new Map(), // fingers on the room
    pinch = null, // two of them: { d, x, y, zoom, pan, deep }
    grid = null,
    ring = null,
    smallRing = null,
    lastHeld = null,
    sig = '';
  const ray = new THREE.Raycaster(),
    v2 = new THREE.Vector2(),
    v3 = new THREE.Vector3();

  /* ---------- the camera ---------- */
  // steeper than on a working day, with the room above the tray
  function view(a) {
    // choosing a wallpaper at home: a low paper lies over the tray, or stands beside the room in a wide window
    const paper = R.home && $('sheet').classList.contains('low') && !$('sheet').hidden && $('sheet').firstChild,
      aside = paper && innerWidth > 899,
      low = (paper && !aside ? paper.offsetHeight : $('tray').offsetHeight) || 110,
      H = World.h || 800,
      top = plan ? Math.min(72, H * 0.15) : 14,
      free = (H - low - top) / H, // how much of the height is left
      wide = plan ? R.w + 1.35 : Math.min(R.w + 1.2, a < 1 ? 10.2 : 99),
      long = R.far || R.d,
      tall = long * sin + 3.4 * cos + 0.8,
      all = (R.w + 1.2) / (2 * TAN * a) + (plan ? Math.max(1, long * 0.16) : 0.6), // so far off that all of it is in the picture
      near = Math.max(tall / (2 * TAN * free) + 2.5, wide / (2 * TAN * a) + (a < 1 ? 0.6 : 2)),
      base = all < near * 1.2 ? Math.max(near, all) : near, // nearly all of it? then all of it
      out = Math.max(1, all / base);
    wantZoom = clamp(wantZoom, NEAR, out);
    zoom = clamp(zoom, NEAR, out);
    const D = base * zoom,
      side = Math.max(0, (R.w + 1.2) / 2 - TAN * a * D),
      back = Math.max(0, (tall - Math.max(0, D - 2.5) * 2 * TAN * free) / 2 / sin),
      off = ((low - top) / H) * TAN * D; // the middle of what is left lies above the middle of the screen
    lim = { side, back, out };
    want = clamp(want, -side, side);
    pan = clamp(pan, -side, side);
    wantDeep = clamp(wantDeep, -back, back);
    deep = clamp(deep, -back, back);
    // On a short phone the toolbar sits over the shore. Leave room for the
    // fingertip below a table at the front edge of the floor.
    const z = long * 0.5 - 1.1 + deep + (plan && a > 1.35 && H < 540 ? 1.45 * zoom : 0);
    const x = R.OX + pan - (aside ? ((paper.offsetWidth + 28) / World.w) * TAN * a * D : 0),
      y = 0.4 - off * cos,
      Z = z + off * sin;
    // Turn towards a wall piece so even a small print can be seen and
    // touched. Interpolate the orbit, keeping the tray below the subject.
    if (wallMix > 0) {
      const t = wallMix, yaw = 0.77 * wallSide * t, slope = UP - 0.24 * t,
        close = Math.max(7.6, 5.8 / (2 * TAN * a)),
        lens = close + (Math.max(4.25, 2.7 / (2 * TAN * a)) - close) * detail,
        distance = D + (Math.min(base, lens) * zoom - D) * t,
        margin = (low - top) / H * TAN * distance,
        dx = -Math.sin(yaw), dz = Math.cos(yaw),
        tx = x + (R.OX + wallX - x) * t + dx * margin * Math.sin(slope),
        ty = 0.4 + (wallY - 0.4) * t - margin * Math.cos(slope),
        tz = z + (wallZ - z) * t + dz * margin * Math.sin(slope),
        reach = distance * Math.cos(slope);
      return [[tx + dx * reach, ty + distance * Math.sin(slope), tz + dz * reach], [tx, ty, tz], [R.OX, 0, R.d / 2]];
    }
    return [[x, y + D * sin, Z + D * cos], [x, y, Z], [R.OX, 0, R.d / 2]];
  }

  /* ---------- where the finger is ---------- */
  const aim = (px, py) => {
      World.cam.updateMatrixWorld();
      ray.setFromCamera(v2.set((px / World.w) * 2 - 1, 1 - (py / World.h) * 2), World.cam);
      return ray.ray;
    },
    // where that line meets a level plane, in the room
    level = (px, py, h) => {
      const { origin: o, direction: d } = aim(px, py),
        t = (h - o.y) / d.y;
      return [o.x + d.x * t - R.OX, o.z + d.z * t];
    };
  // the wall behind the finger, and where on it
  function onto(px, py) {
    const { origin: o, direction: d } = aim(px, py),
      w = R.w / 2,
      ox = o.x - R.OX,
      t = -o.z / d.z,
      x = ox + d.x * t,
      y = o.y + d.y * t;
    if (d.z < 0 && y > 0.6 && Math.abs(x) <= w) return { r: 0, x, z: 0 };
    const s = (y > 0.6 ? x : level(px, py, 0)[0]) < 0 ? -1 : 1,
      f = level(px, py, 0),
      q = (s * w - ox) / d.x,
      z = o.z + d.z * q,
      h = o.y + d.y * q;
    if (q > 0 && h > 0 && z > 0) return { r: s < 0 ? 1 : 3, x: 0, z };
    // over the floor: whichever wall is closest
    if (f[1] < w - Math.abs(f[0])) return { r: 0, x: f[0], z: 0 };
    return { r: s < 0 ? 1 : 3, x: 0, z: f[1] };
  }
  const part = (o) => {
    for (; o; o = o.parent) {
      const p = R.parts.find((p) => p.g === o);
      if (p) return p;
    }
    return null;
  };
  /* ---------- what stands on the counter: it slides from place to place and never leaves it ---------- */
  const kits = () => (G?.bar ? R.units : []),
    TOP = 1.3;
  // which place is under this finger: the thing itself, or close beside it
  function place(px, py) {
    if (!kits().length) return -1;
    aim(px, py);
    const hit = ray.intersectObjects(kits().filter((u) => u.id).map((u) => u.g), true)[0];
    if (hit) for (let o = hit.object; o; o = o.parent) { const i = kits().findIndex((u) => u.g === o); if (i >= 0) return i; }
    // just missed: some of them are low or thin
    const at = kits().map((u, i) => World.project(R.OX + R.RING(i)[0], TOP - 0.1, R.BENCH.z)),
      near = Math.min(26, (at[1][0] - at[0][0]) * 0.55);
    return at.findIndex((q, i) => kits()[i].id && Math.abs(q[0] - px) <= near && Math.abs(q[1] - py) <= near);
  }
  const nearestPlace = (x) => clamp(Math.round((x - R.RING(0)[0]) / (R.RING(1)[0] - R.RING(0)[0])), 0, kits().length - 1);
  function swap(i, j) {
    const B = G.bar.list;
    [B[i], B[j]] = [B[j], B[i]];
    // the things themselves change places too, so that they can glide
    [R.units[i], R.units[j]] = [R.units[j], R.units[i]];
  }
  // A tap can move a tiny appliance by exactly one visible place.
  // Use the same swap and history as dragging along the worktop.
  function shiftKit(by) {
    const next = pick + by;
    if (pick < 0 || !G.bar.list[pick] || next < 0 || next >= R.BENCH.n) return;
    swap(pick, next);
    pick = next;
    want = R.RING(next)[0];
    Sound.play('tap');
    G.bar.save();
    plan?.record();
  }
  function slideTo(px, py) {
    const s = slide;
    s.px = px;
    if (!s.far && Math.hypot(px - s.sx, py - s.sy) < 7) return;
    s.far = true;
    pick = -1;
    s.x = clamp(level(px, py, TOP)[0] + s.dx, R.RING(0)[0], R.RING(kits().length - 1)[0]);
    s.out = overTray(py);
    const j = nearestPlace(s.x);
    if (j !== s.i && !s.out) swap(s.i, j), (s.i = j), Sound.play('tap');
  }
  function slideEnd(cancel) {
    const { i, far, out, before } = slide;
    slide = null;
    if (cancel && before) {
      G.bar.list.splice(0, G.bar.list.length, ...before);
      R.kits(G.bar.list, G.bar.tint);
      return;
    }
    if (!far) return (pick = i), Sound.play('tap');
    if (out && !cancel) return (pick = i), stow();
    pick = i;
    Sound.play('thud');
    navigator.vibrate?.(10);
    G.cheer();
    G.bar.save();
    plan?.record();
  }
  // back into the cupboard, unless a dish on the menu needs it
  function stow() {
    const id = G.bar.list[pick];
    if (!id) return;
    if (G.bar.needed(id)) return Sound.play('no'), G.toast(`Your menu needs the ${G.bar.word(id)}`, 'kit:' + id, 1);
    G.bar.list[pick] = '';
    pick = -1;
    Sound.play('close');
    G.bar.save();
    plan?.record();
    R.kits(G.bar.list, G.bar.tint);
    tray();
  }
  // out of the cupboard: onto an empty place, or instead of something the menu can do without
  function unstow(id) {
    const B = G.bar.list,
      kind = (q) => Kitchen.BY[q]?.kit;
    let i = B.indexOf('');
    if (i < 0 && pick >= 0 && (kind(B[pick]) === kind(id) || !G.bar.needed(B[pick]))) i = pick;
    if (i < 0) i = B.findIndex((q) => kind(q) === kind(id));
    if (i < 0) i = B.findIndex((q) => !G.bar.needed(q));
    if (i < 0) return Sound.play('no'), G.toast('The counter is full', 'kit:' + id, 1);
    B[i] = id;
    R.kits(B, G.bar.tint);
    R.units[i].pop = 0;
    pick = i;
    sel = null;
    want = R.RING(i)[0];
    Sound.play('thud');
    G.cheer();
    G.bar.save();
    plan?.record();
    tray();
  }
  // the next colour
  function paint(colour) {
    const id = G.bar.list[pick],
      L = Object.keys(Kitchen.COLOURS),
      was = G.bar.tint[id] || Kitchen.FIRST[Kitchen.BY[id].kit];
    G.bar.tint[id] = L.includes(colour) ? colour : L[(L.indexOf(was) + 1) % L.length];
    R.kits(G.bar.list, G.bar.tint);
    R.units[pick].pop = 0.4;
    Sound.play('plop');
    G.bar.save();
    plan?.record();
  }

  function under(px, py) {
    aim(px, py);
    const hit = ray.intersectObjects(R.parts.map((p) => p.g), true)[0];
    if (hit) return { p: part(hit.object), h: hit.point.y };
    // small things may be missed by a finger
    let best = null,
      bd = 30;
    for (const p of R.parts) {
      if (R.onRug(p)) continue;
      const { x, y, z } = p.g.position,
        q = World.project(x + R.OX, y + (R.onWall(p) ? 0 : 0.5), z),
        d = Math.hypot(q[0] - px, q[1] - py);
      if (d < bd) (bd = d), (best = { p, h: 0.4 });
    }
    return best;
  }

  /* ---------- the rules ---------- */
  const tables = () => R.parts.filter((p) => !p.id).sort((a, b) => a.table - b.table),
    things = () => R.parts.filter((p) => p.id),
    others = (p) => R.parts.filter((q) => q !== p),
    flat = (p) => p.id && !R.solidOn(p) && kindOf(p.id) !== 'gems'; // nobody walks round it
  // everybody must still find the way
  function clearWay(q, p) {
    if (flat(q)) return true;
    const L = R.parts.map((o) => (o === p ? q : o));
    if (!L.includes(q)) L.push(q);
    R.stand(L.filter((o) => !o.id), L.filter((o) => o.id));
    return R.open();
  }
  const good = (q, p) => R.fits(q, others(p)) && clearWay(q, p),
    spot = Fittings.spot;
  // game.js saves it, and feet learn it
  function keep() {
    const T = tables(),
      L = Fittings.sync(things(), R, T).map((p) => ({ id: p.id, ...spot(p) })),
      P = { ...R.now.places };
    if (plan) L.sort((a, b) => !!Fittings.on(a) - !!Fittings.on(b)); // same order on reload
    if (plan && !plan.accept(sel)) {
      // The working layout can be blocked. Paths for every other system stay on the last good save.
      R.stand(R.now.T, R.now.bin ? [...R.now.decor, R.now.bin] : R.now.decor);
      R.open();
      if (R.mat) R.mat.visible = !L.some(R.bigRug);
      return tray();
    }
    for (const { table: i, x, z, r } of T) if (r || P[i] || x !== R.PLACES[i]?.[0] || z !== R.PLACES[i]?.[1]) P[i] = r ? [x, z, r] : [x, z];
    const binIndex = L.findIndex(p => p.id === 'wastebin');
    if (binIndex >= 0) {
      const [bin] = L.splice(binIndex,1);
      R.now.bin = bin;
      P.bin = [bin.x,bin.z,bin.r || 0];
    }
    Object.assign(R.now, { T: T.map(({ x, z, n, r }) => ({ x, z, n, ...(r ? { r } : {}) })), places: P, decor: L });
    if (!plan) R.stand(R.now.T, L); // the plan already checked paths, including fine aisles
    if (R.mat) R.mat.visible = !L.some(R.bigRug);
    G.keep(P, L);
    tray();
  }
  function add(id, at) {
    const p = { id, x: 0, z: 5, r: 0, ...at, g: new THREE.Group() };
    p.g.add(Decor.model(id, LOOK.season || 0, R.live));
    Decor.finish(p,G.book().tint);
    if (R.solidOn(p)) p.g.add(RoomLight.shade([RoomLight.foot(Decor.BY[id])]));
    G.met(id);
    R.group.add(p.g);
    R.parts.push(p);
    R.place(p.g, p);
    R.dress?.(p);
    if (Decor.BY[id].window) R.light(World); // it is night in this one too
    return p;
  }
  function remove(p, swap = false) {
    // what stands on it goes into the box too, unless another shelf takes its place
    if (!swap && p.id && Fittings.isShelf(p.id)) for (const q of R.parts.filter((q) => Fittings.on(q) && q.s === Fittings.key(p))) remove(q);
    const L = R.live,
      mine = new Set();
    p.g.traverse((o) => {
      mine.add(o);
      if (o.geometry && !o.userData.keep) o.geometry.dispose();
    });
    for (let i = L.length; i--; ) if (mine.has(L[i][0])) L.splice(i, 1);
    R.group.remove(p.g);
    R.parts.splice(R.parts.indexOf(p), 1);
    if (sel === p) sel = null;
  }
  // what is still in its box: furniture, then for the walls, then rugs; what you have just bought in front
  const KINDS = [['floor', 'Furniture', 'decor:armchair'], ['wall', 'Walls', 'decor:seapic'], ['shelf', 'Trinkets', 'decor:ojar'], ['rug', 'Rugs', 'decor:rugcat']],
    boxed = () => {
      const L = G.mine().filter((d) => !R.parts.some((p) => p.id === d.id) && held?.p.id !== d.id);
      return KINDS.flatMap(([on]) => L.filter((d) => d.on === on).sort((a, b) => G.fresh(b.id) - G.fresh(a.id)));
    };

  // close to a wall means right against it: the last bit that the grid leaves open
  function hug(q) {
    if (!q || R.onWall(q) || q.s) return q;
    // a doormat before the door lies straight before it
    if (R.STEP && Decor.BY[q.id]?.mat && q.z > R.d + 0.2 && q.z < R.d + 1.1 && Math.abs(q.x) < 1.1) return { ...q, x: 0, z: R.d + R.STEP, r: 0 };
    const [x, z, w, d] = R.foot(q),
      out = z > R.d,
      side = (out ? 4.15 : R.w / 2 - 0.055) - w,
      c = { ...q };
    const margin = plan?.precise ? 0.035 : 0.22;
    if (Math.abs(x) > side - margin) c.x += Math.sign(x) * side - x;
    if (z - d < margin + 0.055 && z - d > 0) c.z += d + 0.055 - z;
    else if (!out && z + d > R.d - 0.125 - margin) c.z += R.d - 0.125 - d - z;
    return c;
  }

  /* ---------- the tray ---------- */
  function tray() {
    const L = boxed(),
      K = G.bar?.spare() || [],
      key = [...K, ...L].map((d) => d.id + (G.bar?.tint[d.id] || '')).join() + LOOK.season;
    if (key === sig) return;
    sig = key;
    const e = $('tray'),
      was = e.querySelector('div')?.scrollLeft || 0;
    const some = KINDS.filter(([on]) => L.some((d) => d.on === on));
    e.innerHTML = `${L.length > 6 && some.length > 1 ? `<nav>${some.map(([on, word, pic]) => `<button data-jump="${on}"><i data-i="${pic}:32"></i>${word}</button>`).join('')}</nav>` : ''}${R.home ? '<button data-more aria-label="Shop and owned furniture"><i data-i="icon:sofa:31"></i>Shop</button><button data-walls aria-label="Wallpaper and floor"><i data-i="icon:paint:30"></i>Paint</button>' : ''}<div>${K.map((u) => `<button data-kit="${u.id}" aria-label="${u.name}"><i data-i="kit:${u.id}${G.bar.tint[u.id] ? '.' + G.bar.tint[u.id] : ''}:62"></i></button>`).join('')}${L.map((d) => `<button data-get="${d.id}" data-on="${d.on}"${G.fresh(d.id) ? ' class="dot"' : ''} aria-label="${d.name}"><i data-i="decor:${d.id}:66"></i></button>`).join('')}</div><button class="go" data-done>Done</button>`;
    G.icons(e);
    e.querySelector('div').scrollLeft = was;
  }
  const kindOf = (id) => Decor.BY[id]?.kind;
  // furniture at home likes a wall behind it, close to where you look
  function byWall(id, seen) {
    let best = 1e9,
      q = null;
    const w = R.w / 2,
      way = (q) => clearWay(q),
      look = (r, x, z) => {
        const c = R.nearest({ id, r, x: R.snap(x), z: R.snap(z) }, R.parts, R.base, way);
        if (!c || c.r !== r) return;
        const [fx, fz, fw, fd] = R.foot(c),
          gap = r ? w - Math.abs(fx) - fw : fz - fd,
          v = gap * 3 + Math.abs(fx - seen) * 0.35 + (r ? 1 : 0) + Math.max(0, fz - 4) * 0.4;
        if (gap < 0.8 && v < best) (best = v), (q = c);
      };
    for (let x = -w + 1; x <= w - 1; x += 1) look(0, x, 1);
    for (let z = 2.5; z < R.d - 1.5; z += 1) look(1, 1 - w, z), look(3, w - 1, z);
    if (q) return q;
    // no wall left: free in the room, but not on the way in from the door
    for (const x of [-w / 2, w / 2, 0])
      for (const z of [3, 4.5]) {
        const c = R.nearest({ id, r: 0, x: R.snap(x), z }, R.parts, R.base, way),
          v = c && Math.abs(c.x - seen) + (Math.abs(c.x) < 1.8 && c.z > 4 ? 9 : 0);
        if (c && v < best) (best = v), (q = c);
      }
    return q;
  }
  const replaces = id => kindOf(id) && R.parts.find(p => kindOf(p.id) === kindOf(id));
  function firstFit(id, twin) {
    if (twin) {
      const at = { ...spot(twin), id };
      return [hug(at),at].find(q => good(q,twin)) || R.nearest(at, others(twin), R.base, q => clearWay(q,twin));
    }
    const layer = Decor.BY[id].on;
    return (R.home && layer === 'floor' && byWall(id, pan)) ||
      R.nearest({ id, x: R.snap(pan), z: layer === 'wall' ? 0 : 6, r: 0 }, R.parts, R.base, q => clearWay(q));
  }
  // Look before charging. A route check temporarily lays a new walking grid.
  function fitsHome(id) {
    if (!R.home || held) return false;
    if (Decor.BY[id].on === 'shelf') return !!Fittings.places(R.parts, R, {id}).length;
    try { return !!firstFit(id, replaces(id)); }
    finally { R.stand(R.now.T, R.now.decor); }
  }
  // tapped in the tray: it goes to the first free place near the middle
  function take(id) {
    if (!on || held || !boxed().some((d) => d.id === id)) return;
    if (Decor.BY[id].on === 'shelf') return shelve(id);
    const twin = replaces(id), q = firstFit(id,twin);
    if (twin) {
      // one bed, one wardrobe: the new one takes the place of the old one
      if (!q) return Sound.play('no'), G.toast('No room for it!', 'decor:' + id), keep();
      sel = add(id, spot(q)); // first the new one: what stands on the old shelf moves over
      remove(twin, true);
      sel.pop = 0;
      return settled(sel);
    }
    const wall = Decor.BY[id].on === 'wall';
    if (!q) {
      Sound.play('no');
      G.toast(R.home ? 'In your box. Make room to place it.' : wall ? 'No free wall! Move something first' : 'No room for it!', 'decor:' + id);
      return keep();
    }
    {
      const h = hug(q);
      if (good(h)) Object.assign(q, spot(h));
    }
    sel = add(id, spot(q));
    sel.pop = 0;
    if (!wall || !q.r) want = q.x;
    else want = q.r === 1 ? -9 : 9;
    settled(sel);
  }
  // the free place on a shelf closest to where you look
  function shelve(id) {
    const q = Fittings.places(R.parts, R, { id }).sort((a, b) =>
      (Number(Fittings.tableTop(a))-Number(Fittings.tableTop(b))) ||
      (Number(a.s==='kitchenRail')-Number(b.s==='kitchenRail')) ||
      (R.home && (+(a.s === 'gems') - +(b.s === 'gems'))) ||
      Math.abs(a.at[0] - pan) - Math.abs(b.at[0] - pan) || b.at[1] - a.at[1])[0];
    if (!q) {
      Sound.play('no');
      G.toast(plan ? 'Every spot is taken. Clear a table or add a shelf.' : R.parts.some((p) => p.id && Fittings.isShelf(p.id)) ? 'In your box. Clear a spot or add a shelf.' : G.mine().some((d) => d.board) ? 'Put up your wall shelf, then set this on it.' : 'Add a wall shelf first. Look in the décor shop.', 'decor:' + id);
      return keep();
    }
    sel = add(id, { s: q.s, i: q.i });
    sel.pop = 0;
    want = q.at[0];
    settled(sel);
  }
  // down it comes: it drops the last bit, squashes, and dust flies out from under it
  const DROP = 0.17, // seconds until it touches
    WOBBLE = 0.75, // and until it stands still
    LIFT = 0.3; // how high a piece hangs in your hand
  function settled(p) {
    if (G.calm) {
      Sound.play('thud');
      navigator.vibrate?.(10);
    } else {
      p.land = { t: 0, h: R.onWall(p) ? 0 : p.pop === 0 ? (Fittings.on(p) ? 0.2 : 0.62) : Fittings.on(p) ? 0.1 : undefined, grow: p.pop === 0 };
      delete p.pop;
    }
    if (p.id) G.cheer();
    keep();
  }

  function touchdown(p) {
    Sound.play('thud');
    navigator.vibrate?.(10);
    const o = p.g.position,
      wall = R.onWall(p),
      small = Fittings.on(p),
      f = wall || small ? null : R.foot(p),
      flat = !wall && !small && p.id && Decor.BY[p.id]?.on === 'rug'; // a rug only breathes out
    if (wall) {
      const { w, low } = Decor.BY[p.id];
      for (let i = 0; i < 4; i++) {
        const s = (i / 3 - 0.5) * w;
        Service.puff(o.x + R.OX + (p.r ? 0 : s), o.y - low, o.z + (p.r ? s : 0.06), s * 0.5, -0.12, 0.12, 0.2, 0.8, '#f3e6cc', 0.7);
      }
      return;
    }
    const n = small ? 5 : clamp(Math.round((f[2] + f[3]) * 7), 7, 14),
      hw = small ? 0.12 : f[2],
      hd = small ? 0.1 : f[3],
      [x, z] = small ? [o.x, o.z] : f;
    for (let i = 0; i < n; i++) {
      const a = ((i + Math.random() * 0.5) / n) * TAU,
        c = Math.cos(a),
        s = Math.sin(a);
      Service.puff(x + R.OX + c * hw, (small ? o.y : 0) + 0.07, z + s * hd, c * (small ? 0.25 : 0.75), 0.16 + Math.random() * 0.14, s * (small ? 0.2 : 0.6), small ? 0.14 : flat ? 0.24 : 0.44 + Math.random() * 0.14, 0.7 + Math.random() * 0.25, '#fff4de', 0.8);
    }
  }
  // how high it is and how squashed, so many seconds after you let go. y: where it stands, was0: where it was
  function landing(p, y, was0, dt) {
    const L = p.land,
      o = p.g,
      was = L.t,
      thin = o.scale.z; // some windows are flat (room.js)
    L.t += dt;
    const u = Math.min(1, L.t / DROP),
      w = L.t - DROP;
    L.h ??= Math.max(0, was0 - y);
    o.position.y = y + L.h * (1 - u * u);
    if (was < DROP && w >= 0) touchdown(p);
    const wall = R.onWall(p),
      flat = p.id && Decor.BY[p.id].on === 'rug',
      big = wall ? 0.06 : flat ? 0.05 : Fittings.on(p) ? 0.2 : 0.17,
      q = w < 0 ? -0.06 * u : big * Math.exp(-w * 7) * Math.cos(w * 24), // stretched while it falls
      s = L.grow ? 0.7 + 0.3 * u : 1;
    wall ? o.scale.set(s * (1 + q), s * (1 + q), thin) : o.scale.set(s * (1 + q * 0.6), s * (1 - q), s * (1 + q * 0.6));
    if (w < WOBBLE) return;
    o.scale.set(1, 1, wall ? thin : 1);
    delete p.land;
  }
  /* ---------- the hand ---------- */
  function grab(p, px, py, h, fresh) {
    const w = R.onWall(p) || Fittings.on(p),
      f = w ? null : level(px, py, h);
    held = { p, h, fresh, ok: !fresh, at: fresh ? null : spot(p), sx: px, sy: py, px, py, far: !!fresh, dx: w || fresh ? 0 : p.x - f[0], dz: w || fresh ? 0 : p.z - f[1], last: '' };
    if (w && !fresh) {
      const q = onto(px, py);
      if (q.r === p.r) (held.dx = p.x - q.x), (held.dz = p.z - q.z);
    }
    sel = null;
  }
  const overTray = (py) => py > World.h - $('tray').offsetHeight;
  function drag(px, py) {
    const { p } = held;
    const small = Fittings.on(p);
    held.px = px;
    held.py = py;
    if (!held.far && Math.hypot(px - held.sx, py - held.sy) < 7) return;
    held.far = true;
    held.out = overTray(py) && !(plan && !p.id);
    const snap = plan ? plan.snap : R.snap;
    // Bring the base into view above the fingertip. Ramp in the offset,
    // so the first few pixels of a careful move don't jump a whole square.
    held.lift = plan && held.touch && !small ? Math.min(38, Math.hypot(px - held.sx, py - held.sy) * 0.48) : 0;
    py -= held.lift;
    let q;
    if (small) {
      // it jumps to the closest free place on any shelf; anywhere else it hangs in the air
      let best = null,
        bd = Infinity;
      for (const c of Fittings.places(R.parts, R, p)) {
        const [x, y] = World.project(c.at[0] + R.OX, c.at[1] + 0.12, c.at[2]),
          d = Math.hypot(x - px, y - py + (held.touch ? 26 : 0));
        if (d < bd) (bd = d), (best = c);
      }
      const o = onto(px, py),
        { origin: from, direction: to } = aim(px, py),
        t = 0.82 * Math.max(4, (0.4 - from.z) / (to.z || -1)),
        key = best ? best.s + best.i : 'air';
      p.hover = best ? null : [from.x + to.x * t - R.OX, Math.max(0.1, from.y + to.y * t - 0.12), from.z + to.z * t, 0];
      if (best) (p.s = best.s), (p.i = best.i), (p.r = o.r);
      held.ok = !!best;
      if (plan) held.issue = best ? null : { p, reason: 'Move closer to a free shelf or table' };
      if (best && key !== held.last && held.last) Sound.play('tap');
      held.last = key;
      return;
    }
    if (R.onWall(p)) {
      q = onto(px, py);
      const w = Decor.BY[p.id].w / 2;
      if (q.r === (held.at?.r ?? q.r)) (q.x += held.dx), (q.z += held.dz);
      if (q.r) q.z = clamp(snap(q.z), w, R.d);
      else q.x = clamp(snap(q.x), w - R.w / 2, R.w / 2 - w);
    } else {
      const f = level(px, py, held.h);
      q = { r: p.r, x: snap(clamp(f[0] + held.dx, -R.w / 2, R.w / 2)), z: snap(clamp(f[1] + held.dz, p.id === 'wastebin' ? .4 - R.BACK : 0, Math.max(R.far || R.d, R.STEP && Decor.BY[p.id]?.mat ? R.d + 0.75 : 0))) };
    }
    const grid = { ...q, id: p.id, n: p.n };
    q = hug(grid);
    // Prefer a matching row to a tiny pull towards the wall.
    if (plan && !plan.precise && !p.id && p.n === 1) {
      const mate = R.parts.find(o => o !== p && !o.id && o.n === 1 &&
        Math.abs(o.z - grid.z) < .03 && Math.abs(Math.abs(o.x - grid.x) - 1.5) < .2);
      if (mate) {
        const aligned = { ...grid, x: mate.x + Math.sign(grid.x - mate.x) * 1.5, z: mate.z };
        if (R.fits(aligned, others(p))) q = aligned;
      }
    }
    const key = [q.x, q.z, q.r].join();
    if (key === held.last) return;
    held.last = key;
    if (p.id) Object.assign(p, spot(q));
    else (p.x = q.x), (p.z = q.z);
    if (plan) held.issue = planIssue(p), held.ok = !held.issue;
    else held.ok = good(p, p);
  }
  const planIssue = (p) => R.issue(p, R.parts);
  function drop(cancel) {
    const { p, at, ok, far, out, fresh } = held;
    // Returning to the same inventory reuses the tray, including its
    // original button. Clear the temporary drag style in every exit path.
    held.source?.classList.remove('gone');
    held = null;
    p.hover = null;
    if (cancel) {
      if (fresh) remove(p);
      else Object.assign(p, at);
      sel = fresh ? null : p;
      sig = '';
      return tray();
    }
    if (!far) return (sel = p), Sound.play('tap');
    if (R.home && !out && !ok && !Fittings.on(p)) {
      // Find the closest usable spot, including a clear route to bed.
      const q = R.nearest(p, others(p), R.base, candidate => clearWay(candidate, p));
      if (q) {
        Object.assign(p, spot(q));
        sel = p;
        return settled(p);
      }
    }
    if (plan && !out && !Fittings.on(p)) {
      sel = p;
      if (ok && clearWay(p, p)) return settled(p);
      const target = plan.landing(p);
      if (target) {
        Object.assign(p, target);
        return settled(p);
      }
      // No usable landing. Restore the previous piece or inventory, including
      // the path grid touched by the last candidate. Do not record a bad drop.
      if (fresh) { remove(p); sel = null; }
      else Object.assign(p, at);
      keep();
      Sound.play('no');
      return G.toast('No room here. Try moving another piece first.', 'icon:sofa');
    }
    if (out && stays(p)) (Object.assign(p, at), (sel = p), Sound.play('no'), keep());
    else if (p.id && (out || (fresh && (cancel || !ok)))) {
      // back in its box
      if (!out) {
        const q = !cancel && !Fittings.on(p) && R.nearest(p, others(p), R.base, (q) => clearWay(q, p));
        if (q && Math.hypot(q.x - p.x, q.z - p.z) < 1.6 && q.r === p.r) {
          Object.assign(p, spot(q));
          sel = p;
          return settled(p);
        }
        Sound.play('no');
        if (!cancel) G.toast(Fittings.on(p)?'Find an empty shelf or table.':'Leave room for this and a path to bed.', 'decor:' + p.id, 1);
      } else Sound.play('close');
      remove(p);
      return keep();
    }
    if (ok && !cancel && !out) {
      sel = p;
      return settled(p);
    }
    Object.assign(p, p.id ? at : { x: at.x, z: at.z }); // slides home
    Sound.play('no');
    if (!cancel) G.toast(Fittings.on(p)?'Try a free shelf or table.':'Leave a path to the bed and the door.', p.id ? 'decor:' + p.id : 'icon:sofa', 1);
    sel = p;
    keep();
  }
  // what a home cannot do without
  const stays = (p) => !!kindOf(p.id) || p.id === 'hpet' || p.id === 'wastebin';
  function turn(by = 1) {
    const p = sel;
    if ((plan || (R.home && p?.id && R.onWall(p))) && p && !Fittings.on(p)) {
      if (R.onWall(p)) {
        // The fitted shelves can fill the entire back wall. Skip it and
        // try the other side instead of bouncing back onto this wall.
        const cycle = [0, 3, 1], at = cycle.indexOf(p.r);
        let target;
        for (let j = 1; j < cycle.length && !target; j++) {
          const r = cycle[(at + j) % cycle.length];
          target = R.nearest({ id: p.id, r, x: 0, z: r ? p.z || 2 : 0 }, others(p), R.base, q => q.r === r && (!R.home || clearWay(q, p)));
        }
        if (!target) return G.toast('No space on the other walls.', 'decor:' + p.id, 1);
        Object.assign(p, spot(target));
      } else {
        const t = hug({ id: p.id, n: p.n, r: ((p.r || 0) + (!p.id && p.n === 1 && by === 0.5 ? 0.5 : 1)) % 4, x: p.x, z: p.z });
        Object.assign(p, spot(t));
      }
      Sound.play('tap');
      return keep();
    }
    if (!p?.id || R.onWall(p) || Fittings.on(p)) return;
    for (let i = 1; i < 4; i++) {
      const q = { id: p.id, x: p.x, z: p.z, r: ((p.r || 0) + i) % 4 },
        n = [hug(q), q].find((c) => good(c, p)) || (i < 2 && R.nearest(q, others(p), R.base, (c) => Math.hypot(c.x - p.x, c.z - p.z) < 1.3 && clearWay(c, p)));
      if (!n) continue;
      Object.assign(p, spot(n));
      Sound.play('tap');
      return keep();
    }
    Sound.play('no');
    G.toast('No room to turn it here', 'decor:' + p.id, 1);
    keep();
  }
  function box() {
    const p = sel;
    if (!p?.id || stays(p)) return;
    Sound.play('close');
    remove(p);
    keep();
  }

  /* ---------- fingers and mouse ---------- */
  // how much room lies under one pixel
  const perPx = () => (2 * TAN * World.cam.position.distanceTo(v3.set(R.OX + pan, 0, R.d / 2 + deep))) / World.h;
  const two = () => {
    const [a, b] = [...touch.values()];
    return { d: Math.max(30, Math.hypot(a[0] - b[0], a[1] - b[1])), x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2 };
  };
  // Another window, a call, or a finger that never said it was lifted: what was in hand is put down.
  function letGo() {
    touch.clear();
    pinch = press = null;
    if (slide) slideEnd(true);
    if (held) drop(true);
  }
  function down(e) {
    if (library?.browsing) return library.close();
    if (e.isPrimary && e.pointerType !== 'mouse') letGo(); // the first finger: no other can be on the glass
    touch.set(e.pointerId, [e.clientX, e.clientY]);
    if (touch.size === 2 && !press?.row) {
      if (held) drop(true);
      if (slide) slideEnd(true);
      // a second finger: closer, further off, or along
      held = press = slide = null;
      pinch = { ...two(), zoom, pan, deep };
      return;
    }
    if (held || press || pinch || slide) return;
    const i = place(e.clientX, e.clientY);
    if (i >= 0) {
      slide = { id: e.pointerId, before: [...G.bar.list], i, sx: e.clientX, sy: e.clientY, x: R.RING(i)[0], dx: R.RING(i)[0] - level(e.clientX, e.clientY, TOP)[0] };
      sel = null;
      return;
    }
    pick = -1;
    const u = under(e.clientX, e.clientY);
    if (plan?.swapWith(u?.p)) return;
    // a rug fills half the floor: it only comes along once you have chosen it
    if (u && R.onRug(u.p) && sel !== u.p) press = { id: e.pointerId, x: e.clientX, y: e.clientY, pan: want, deep: wantDeep, rug: u.p };
    else if (u) {
      grab(u.p, e.clientX, e.clientY, Math.min(u.h, 1.2));
      held.id = e.pointerId;
      held.touch = e.pointerType === 'touch';
    } else {
      press = { id: e.pointerId, x: e.clientX, y: e.clientY, pan: want, deep: wantDeep };
      sel = null;
    }
  }
  function move(e) {
    if (!on) return;
    if (touch.has(e.pointerId)) touch.set(e.pointerId, [e.clientX, e.clientY]);
    if (pinch) {
      if (touch.size < 2) return;
      const n = two(),
        k = perPx();
      zoom = wantZoom = (pinch.zoom * pinch.d) / n.d;
      pan = want = pinch.pan - (n.x - pinch.x) * k;
      deep = wantDeep = pinch.deep - ((n.y - pinch.y) * k) / sin;
      return;
    }
    if (slide?.id === e.pointerId) return slideTo(e.clientX, e.clientY);
    if (held?.id === e.pointerId) return drag(e.clientX, e.clientY);
    if (press?.id !== e.pointerId) {
      if (e.pointerType === 'mouse' && e.target.tagName === 'CANVAS') e.target.style.cursor = place(e.clientX, e.clientY) >= 0 || under(e.clientX, e.clientY) ? 'grab' : '';
      return;
    }
    if (!press.get && !press.row) {
      // the floor: the room slides along
      const k = perPx();
      if (Math.hypot(e.clientX - press.x, e.clientY - press.y) > 6) press.slid = true;
      if (!press.slid) return;
      pan = want = press.pan - (e.clientX - press.x) * k;
      deep = wantDeep = press.deep - ((e.clientY - press.y) * k) / sin;
      return;
    }
    const dx = e.clientX - press.x,
      dy = e.clientY - press.y;
    if (press.get && !(kindOf(press.get) && R.home) && (!overTray(e.clientY) || (!press.slid && dy < -12 && -dy > Math.abs(dx) * 0.8))) {
      const id = press.get,
        d = Decor.BY[id];
      press.el.classList.add('gone');
      const p = add(id, d.on === 'wall' ? { z: 0 } : {});
      grab(p, e.clientX, e.clientY, d.on === 'floor' ? 0.4 : 0, true);
      held.source = press.el;
      held.touch = e.pointerType === 'touch';
      held.id = e.pointerId;
      press = null;
      drag(e.clientX, e.clientY);
    } else if (e.pointerType === 'mouse' && Math.abs(dx) > 6) {
      press.slid = true;
      press.row.scrollLeft = press.at - dx;
    }
  }
  function up(e) {
    touch.delete(e.pointerId);
    if (!on) return;
    if (pinch) return void (touch.size || (pinch = null));
    if (slide?.id === e.pointerId) return slideEnd(e.type !== 'pointerup');
    if (held?.id === e.pointerId) return drop(e.type !== 'pointerup');
    if (press?.id !== e.pointerId) return;
    const q = press;
    press = null;
    if(plan && !q.rug && !q.get && !q.kit && !q.slid && e.type==='pointerup'){
      const [x,z]=level(q.x,q.y,.9);
      if(G.book().own.hearth&&Math.hypot(x+R.w/2-.98,z+R.BACK-.72)<.73)return G.toast('The iron stove stays by the chimney.', 'icon:sofa');
      if(Math.abs(x)<R.w/2 && z>-R.BACK-.35 && z<.48)return G.toast('The counter stays here. Tap a machine to move or paint it.', 'icon:sofa');
      if(G.book().own.gram&&Math.hypot(x+R.w/2-.62,z-3.6)<.75)return G.toast('The gramophone stays in this corner.', 'icon:sofa');
    }
    if (q.rug && !q.slid && e.type === 'pointerup' && R.parts.includes(q.rug)) return (sel = q.rug), Sound.play('tap');
    if (q.kit && e.type === 'pointerup' && (!q.slid || !overTray(e.clientY))) return unstow(q.kit);
    if (q.get && e.type === 'pointerup' && !q.slid && Math.hypot(e.clientX - q.x, e.clientY - q.y) < 12) take(q.get);
  }
  function nearer(k) {
    // towards the piece you have chosen
    if (k < 1 && sel) (want = sel.g.position.x), (wantDeep = sel.g.position.z - (R.far || R.d) / 2);
    wantZoom = clamp(wantZoom * k, NEAR, lim.out);
  }
  function wire() {
    const e = $('tray');
    addEventListener('pointermove', move);
    addEventListener('pointerup', up);
    addEventListener('pointercancel', up);
    e.addEventListener('pointerdown', (v) => {
      const b = v.target.closest('[data-get], [data-kit]'),
        row = e.querySelector('div');
      if (v.isPrimary && v.pointerType !== 'mouse') letGo();
      if (held || press || !row.contains(v.target)) return;
      press = { id: v.pointerId, x: v.clientX, y: v.clientY, get: b?.dataset.get, kit: b?.dataset.kit, el: b, row, at: row.scrollLeft };
    });
    e.addEventListener('wheel', (v) => {
      e.querySelector('div').scrollLeft += v.deltaY || v.deltaX;
    }, { passive: true });
    e.addEventListener('click', (v) => {
      const b = v.target.closest('button');
      if (!b) return;
      if (b.dataset.get && !v.detail) take(b.dataset.get); // from the keyboard
      if (b.dataset.kit && !v.detail) unstow(b.dataset.kit);
      if (b.dataset.jump) {
        const row = e.querySelector('div');
        Sound.play('tap');
        row.scrollTo({ left: row.querySelector(`[data-on=${b.dataset.jump}]`).offsetLeft - row.offsetLeft, behavior: G.calm ? 'auto' : 'smooth' });
      }
      if ('more' in b.dataset && !held && !slide) library.browse('shop');
      if ('walls' in b.dataset && !held && !slide) G.more();
      if ('done' in b.dataset && !held && !slide && (!plan || plan.focus())) Sound.play('tap'), G.done();
    });
    $('look').innerHTML = [['left', 'Look left'], ['right', 'Look right'], ['out', 'Further away', 'minus'], ['in', 'Closer', 'plus']].map(([k, word, pic = k]) => `<button data-${k} aria-label="${word}"><i data-i="icon:${pic}:30"></i></button>`).join('');
    G.icons($('look'));
    $('look').onclick = (v) => {
      const d = v.target.closest('button')?.dataset;
      if (!d) return;
      Sound.play('tap');
      if ('left' in d) want -= Math.max(2, lim.side);
      if ('right' in d) want += Math.max(2, lim.side);
      if ('in' in d) nearer(0.75);
      if ('out' in d) nearer(1 / 0.75);
    };
    // a pinch on a touchpad is a wheel with Ctrl: it is for the room, not for the page
    document.querySelector('canvas').addEventListener('wheel', (v) => on && v.deltaY && (v.preventDefault(), nearer(v.deltaY > 0 ? 1.12 : 1 / 1.12)), { passive: false });
    $('hold').innerHTML = '<button data-paint aria-label="Another colour"><i data-i="icon:paint:36"></i></button><button data-turn aria-label="Turn"><i data-i="icon:turn:32"></i></button><button data-box aria-label="Put away"><i data-i="icon:crate:36"></i></button><button data-next aria-label="Next spot" hidden><i data-i="icon:right:23"></i>Next</button>';
    G.icons($('hold'));
    $('hold').onclick = (v) => {
      const d = v.target.closest('button')?.dataset;
      if (!d) return;
      if ('next' in d && sel && Fittings.on(sel)) {
        const spots = Fittings.places(R.parts, R, sel), at = spots.findIndex(q => sel.s === q.s && sel.i === q.i);
        if (spots.length < 2) return G.toast('Add a shelf or clear another spot.', 'decor:' + sel.id);
        const next = spots[(at + 1) % spots.length];
        sel.s = next.s;
        sel.i = next.i;
        want = next.at[0];
        return settled(sel);
      }
      if ('paint' in d) return sel?fabric(sel):paint();
      if (pick >= 0) return stow();
      'turn' in d ? turn() : box();
    };
  }
  function fabric(p){
    const key=Decor.finishKey(p), tint=G.book().tint;
    if(!key)return;
    const card=document.createElement('dialog');
    card.className='fabricBox';
    const label=text=>{const el=document.createElement('b');el.textContent=text;card.append(el)};
    function choice(row,id,value,name,colour,src){
      const b=document.createElement('button');row.append(b);b.setAttribute('aria-label',name);
      if(src){const img=new Image();img.src=src;b.append(img)}
      else if(colour)b.style.backgroundColor=colour;
      else b.textContent=name;
      b.setAttribute('aria-pressed',String((tint[id]||'')===value));
      b.onclick=()=>{
        if(value)tint[id]=value;else delete tint[id];
        for(const el of row.children)el.setAttribute('aria-pressed',String(el===b));
        Decor.finish(p,tint);plan?.record();keep();Sound.play('tap');
      };
    }
    if((Decor.BY[key]?.copyOf||key)==='seapic'){
      const prints=Photo.album().filter(x=>x.at&&x.i?.startsWith('data:image/'));
      label(prints.length?'Choose a photo from this device':'Take a photo first with your camera');
      const row=document.createElement('div');card.append(row);
      choice(row,key,'','Original');
      prints.forEach(x=>choice(row,key,x.at,x.t||'Photo',null,x.i));
    }else{
      for(const id of Homeware.BEDS[key]?[key,'quilt'+key]:[key]){
        label(id===key?'Paint':'Quilt');
        const row=document.createElement('div');card.append(row);
        for(const [name,c] of Object.entries(Decor.swatches))choice(row,id,c?name:'',c?name:'Reset',c);
      }
    }
    const done=document.createElement('button');done.textContent='Done';done.onclick=()=>{card.close();card.remove()};card.append(done);
    card.onclose=()=>card.remove();document.body.append(card);card.showModal();
  }
  function key(e) {
    if(document.querySelector('.fabricBox[open]'))return;
    if (library?.key(e)) return;
    if (e.key === 'Escape') return held ? drop(true) : !plan || plan.focus() ? G.done() : undefined;
    if (e.key === 'ArrowLeft') want -= 1.5;
    if (e.key === 'ArrowRight') want += 1.5;
    if (e.key === 'ArrowUp') wantDeep -= 1.5;
    if (e.key === 'ArrowDown') wantDeep += 1.5;
    if (e.key === '+' || e.key === '=') nearer(0.75);
    if (e.key === '-') nearer(1 / 0.75);
    if (e.key === 'r' || e.key === 'R') turn();
    if (e.key === 'c' || e.key === 'C') pick >= 0 && paint();
    if (e.key === 'Delete' || e.key === 'Backspace') pick >= 0 ? stow() : box();
  }

  /* ---------- every picture ---------- */
  // The n buttons over the chosen piece stay on the screen and step aside for those that look round the room.
  function putHold(h, x, y, n) {
    const half = n * 31 - 4;
    x = clamp(x, half + 12, World.w - half - 12);
    y = clamp(y, 66, World.h - $('tray').offsetHeight - 18);
    for (const b of $('look').children) {
      if (b.hidden) continue;
      const l = b.offsetLeft - 8,
        t = b.offsetTop - 8,
        r = l + 68;
      if (x + half <= l || x - half >= r || y <= t || y - 54 >= t + 68) continue;
      if (b.dataset.left !== undefined) x = r + half;
      else if (b.dataset.right !== undefined || x + half - l < y - t) x = l - half;
      else y = t;
    }
    h.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
  }
  function helpers() {
    const P = [],
      w = R.w / 2,
      d = R.far || R.d;
    for (let x = -Math.floor(w * 2) / 2; x <= w; x += 0.5) P.push(x, 0, 2.7, x, 0, d);
    for (let z = 3; z <= d; z += 0.5) P.push(-w, 0, z, w, 0, z);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    grid = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: '#fff6dc', transparent: true, opacity: 0, depthWrite: false, fog: false }));
    grid.position.y = 0.055;
    ring = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: '#7fd87a', transparent: true, opacity: 0.6, depthWrite: false, fog: false }));
    ring.rotation.x = -Math.PI / 2;
    ring.renderOrder = 3;
    R.group.add(grid, ring);
    if (R.home) {
      smallRing = new THREE.Mesh(new THREE.RingGeometry(0.41, 0.5, 30), ring.material);
      smallRing.rotation.x = -Math.PI / 2;
      smallRing.visible = false;
      smallRing.renderOrder = 3;
      R.group.add(smallRing);
    }
  }
  function tick(dt) {
    if (!on) return;
    if (grid?.parent !== R.group) helpers(); // the room was built anew
    if (sel && !R.parts.includes(sel)) sel = null;
    if (sel || held) pick = -1;
    if (G.kit) {
      // and so is what you have just bought for the counter
      const i = G.bar?.list.indexOf(G.kit) ?? -1;
      if (i >= 0) (pick = i), (R.units[i].pop = 0), (want = pan = R.RING(i)[0]);
      if (i >= 0) {
        // A small appliance should be the focus on arrival, even when a
        // terrace is built. The room can still be panned and pinched.
        wantZoom = zoom = World.w > World.h ? 0.57 : 0.73;
        wantDeep = deep = -0.5 * (R.far || R.d);
      }
      G.kit = null;
    }
    if (G.table !== undefined) {
      // the table that has just been bought is the one you have in hand
      const p = R.parts.find((p) => !p.id && p.table === G.table);
      if (p) (sel = p), (p.pop = 0), (want = pan = p.x), (G.table = undefined);
    }
    const k = G.calm ? 1 : 1 - Math.exp(-dt * 16);
    if (held?.far && (lim.side > 0 || lim.back > 0)) {
      // at the edge of the screen the room comes along
      const m = lim.side > 0 ? (held.px < 44 ? -1 : held.px > World.w - 44 ? 1 : 0) : 0,
        low = World.h - $('tray').offsetHeight - 14,
        n = lim.back > 0 ? (held.py < 60 ? -1 : held.py > low - 50 && held.py < low ? 1 : 0) : 0;
      if (m || n) (want += m * dt * 4), (pan = want), (wantDeep += n * dt * 4), (deep = wantDeep), (held.last = ''), drag(held.px, held.py);
    }
    // Never change the viewpoint underneath a finger during a drag.
    if (!held && !slide && !pinch && !press) {
      const small = R.home && sel && Fittings.on(sel),
        wall = sel && (R.onWall(sel) || small), ease = G.calm ? 1 : 1 - Math.exp(-dt * 8.5);
      if (wall) {
        const where = sel.g.position,
          side = sel.r === 1 ? -1 : sel.r === 3 ? 1 : 0,
          amount = wallMix > 0 ? ease : 1;
        wallSide += (side - wallSide) * amount;
        wallX += ((small ? where.x : side ? side * (R.w / 2 - 0.92) : sel.x * 0.9) - wallX) * amount;
        wallZ += ((small ? where.z : side ? sel.z + 0.45 : 0.3) - wallZ) * amount;
        wallY += ((small ? where.y + 0.22 : 1.62) - wallY) * amount;
        detail += ((small ? 1 : 0) - detail) * amount;
      }
      wallMix += ((wall ? 1 : 0) - wallMix) * ease;
      if (wallMix < 0.001) wallMix = 0;
      if (wallMix > 0.999) wallMix = 1;
    }
    const ease = G.calm ? 1 : 1 - Math.exp(-dt * 6);
    pan += (want - pan) * ease;
    deep += (wantDeep - deep) * ease;
    zoom += (wantZoom - zoom) * ease;
    {
      const [l, r, o, i] = $('look').children;
      l.hidden = wallMix > 0 || !!held?.far || want <= 0.05 - lim.side;
      r.hidden = wallMix > 0 || !!held?.far || want >= lim.side - 0.05;
      o.disabled = wantZoom >= lim.out - 0.01;
      i.disabled = wantZoom <= NEAR + 0.01;
    }
    for (const p of R.parts) {
      const o = p.g,
        { x, y, z } = o.position,
        r = o.rotation.y,
        mine = held?.p === p && held.far;
      R.place(o, p);
      const small = Fittings.on(p);
      if (mine && p.land) delete p.land, o.scale.set(1, 1, R.onWall(p) ? o.scale.z : 1);
      const floor = o.position.y,
        spotOf = o.position.toArray();
      if (mine) o.position.y += R.onWall(p) || small ? 0 : LIFT;
      const q = o.position,
        turnBy = Math.atan2(Math.sin(o.rotation.y - r), Math.cos(o.rotation.y - r));
      if (Math.abs(q.x - x) + Math.abs(q.y - y) + Math.abs(q.z - z) > 0.002 && !(R.onWall(p) && Math.abs(turnBy) > 0.01) && !(small && !mine) /* it goes with its shelf */) q.set(x + (q.x - x) * k, y + (q.y - y) * k, z + (q.z - z) * k);
      if (!R.onWall(p)) o.rotation.y = r + turnBy * k;
      if (p.land) {
        if (p.land.grow && !p.land.t) o.position.set(...spotOf); // new: it comes down where it belongs, it does not fly in
        landing(p, floor, y, dt);
      }
      if (p.pop !== undefined) {
        p.pop = Math.min(1, p.pop + dt * 4);
        const z = p.id && Decor.BY[p.id].window ? o.scale.z : 1; // some windows are flat (room.js)
        o.scale.setScalar(G.calm ? 1 : 0.6 + 0.4 * p.pop + Math.sin(p.pop * Math.PI) * 0.12);
        o.scale.z *= z;
        if (p.pop === 1) delete p.pop;
      }
    }
    // the counter: everything glides to its place, the one in your hand follows the finger
    kits().forEach((u, i) => {
      const o = u.g,
        mine = slide?.far && slide.i === i;
      o.position.x += ((mine ? slide.x : R.RING(i)[0]) - o.position.x) * (mine ? 1 : k);
      o.position.y += (R.BENCH.top + (mine ? 0.16 : 0) - o.position.y) * k;
      if (u.pop !== undefined) {
        u.pop = Math.min(1, u.pop + dt * 4);
        const by = G.calm ? 1 : 0.6 + 0.4 * u.pop + Math.sin(u.pop * Math.PI) * 0.12;
        u.size > 1 ? R.sized(u, by) : o.scale.setScalar(by);
        if (u.pop === 1) delete u.pop;
      }
    });
    if (slide?.far && lim.side > 0 && (slide.px < 44 || slide.px > World.w - 44)) pan = want += Math.sign(slide.px - 50) * dt * 4;
    // the patch below: green where it may stand
    const p = held?.far ? held.p : sel;
    grid.material.opacity += ((held?.far && !R.onWall(held.p) && !Fittings.on(held.p) ? 0.34 : plan?.grid ? 0.26 : 0) - grid.material.opacity) * k;
    plan?.update(p, held, slide);
    if (R.home) smallRing.visible = false;
    ring.visible = !!p || pick >= 0 || !!slide?.far;
    if (ring.visible && !p) {
      ring.material.color.set(slide?.far ? (slide.out ? '#8fb3c4' : '#7fdc78') : '#ffe08a');
      ring.rotation.set(-Math.PI / 2, 0, 0);
      ring.position.set(R.RING(slide?.far ? slide.i : pick)[0], R.BENCH.top + 0.025, R.BENCH.z);
      ring.scale.set(1.0, 0.98, 1);
    }
    if (p) {
      const wall = R.onWall(p);
      ring.material.color.set(held ? (held.out ? '#8fb3c4' : held.ok ? '#7fdc78' : '#ff6a5a') : '#ffe08a');
      if (wall) {
        const { w, low, top } = Decor.BY[p.id],
          o = p.g.position;
        ring.position.set(o.x + (p.r === 1 ? 0.03 : p.r === 3 ? -0.03 : 0), o.y + (top - low) / 2, o.z + (p.r ? 0 : 0.03));
        ring.rotation.set(0, ((p.r || 0) * Math.PI) / 2, 0);
        ring.scale.set(w + 0.16, low + top + 0.16, 1);
      } else if (Fittings.on(p)) {
        const o = p.g.position,
          { w, d } = Decor.BY[p.id];
        ring.rotation.set(-Math.PI / 2, 0, p.g.rotation.y);
        ring.position.set(o.x, o.y + 0.012, o.z);
        ring.scale.set(w + 0.06, d + 0.06, 1);
        if (R.home) {
          ring.visible = false;
          smallRing.visible = true;
          smallRing.position.copy(ring.position);
          smallRing.scale.set(w + 0.04, d + 0.04, 1);
        }
      } else if (plan) ring.visible = false;
      else {
        const f = R.foot(p),
          pad = p.id ? 0.14 : 0;
        ring.rotation.set(-Math.PI / 2, 0, 0);
        ring.position.set(f[0], 0.06, f[1]);
        ring.scale.set(f[2] * 2 + pad, f[3] * 2 + pad, 1);
      }
    }
    // two buttons over the chosen piece
    const h = $('hold');
    h.hidden = !!plan || !sel?.id || !!held;
    const [brush, spin, crate, next] = h.children;
    brush.hidden = !Decor.finishKey(sel);
    if (h.hidden) lastHeld = null;
    else {
      const o = sel.g.position,
        wall = R.onWall(sel) || Fittings.on(sel),
        [x, y] = World.project(o.x + R.OX, o.y + (Fittings.on(sel) ? 0.5 : wall ? Decor.BY[sel.id].top + 0.2 : R.onRug(sel) ? 0.5 : kindOf(sel.id) === 'bed' ? 1.2 : 1.9), o.z);
      if (lastHeld !== sel) {
        lastHeld = sel;
        spin.hidden = Fittings.on(sel);
        spin.setAttribute('aria-label', R.onWall(sel) ? 'Next wall' : 'Turn');
        next.hidden = !Fittings.on(sel) || Fittings.places(R.parts, R, sel).length < 2;
        crate.hidden = stays(sel);
      }
      putHold(h, x, y, +!spin.hidden + !crate.hidden + !next.hidden);
    }
  }

  function open(o) {
    G = o;
    R = o.room;
    library?.destroy();
    library = Arrange.create(G, {
      things, tables, add, remove, boxed, take, keep, turn, box, fitsHome, clear: clearWay, settle: settled,
      busy: () => !!(held || slide), selected: () => sel,
      slot: () => pick, paint, stow, shiftKit, fabric,
      reselectKit(id) { pick = G.bar.list.indexOf(id); },
      select(p, focus = false) {
        sel = p;
        pick = -1;
        if (p && focus) {
          want = R.onWall(p) && p.r ? p.r === 1 ? -9 : 9 : p.x;
          wantDeep = p.z - (R.far || R.d) / 2;
        }
      },
    });
    plan = R.home ? null : library;
    if (!on && !wire.done) wire(), (wire.done = 1);
    on = true;
    held = press = sel = slide = grid = null;
    pick = -1;
    wallMix = 0;
    pan = want = deep = wantDeep = 0;
    zoom = wantZoom = 1;
    pinch = null;
    touch.clear();
    sig = '';
    $('tray').hidden = $('look').hidden = false;
    tray();
  }
  function close() {
    if (!on) return;
    if (held) drop(true);
    if (slide) slideEnd(true);
    pick = -1;
    on = false;
    library?.destroy();
    library = plan = null;
    held = press = sel = grid = smallRing = lastHeld = null;
    $('tray').hidden = $('hold').hidden = $('look').hidden = true;
    R = Room;
  }
  // the room was built again, with something new in it
  function fresh() {
    if (held?.far && R.parts.includes(held.p)) drop(true); // the same room after all: what is in hand goes back, or it is saved where it cannot stand
    held = sel = slide = null;
    if (on) tray(), plan?.fresh();
  }
  return { open, close, letGo, fresh, refreshBox: tray, get at() { return { pan, deep, zoom, ...lim }; }, view, down, key, tick, take, turn, box, get on() { return on; }, get home() { return R === Nest; }, get sel() { return sel; }, get pick() { return pick; }, paint, stow, unstow, get held() { return held; }, get issue() { return plan?.warning; } };
})();
