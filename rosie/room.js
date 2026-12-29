// The inside of the cafe, seen like a doll's house: a kitchen along the back wall, tables in front, no roof and a low front wall.
// It stands far away from the cove (OX), so both can live in one scene. game.js runs the day; this file only builds, draws and finds the way.
const Room = (() => {
  const { rod, low, vary, door } = Houses.parts,
    OX = 300,
    FLAT = [Math.PI / 2, 0, 0],
    WOOD = '#a9714f',
    DARK = '#7d5040',
    PALE = '#e0b588',
    CREAM = '#fff3dc',
    TEAL = '#3f9aa0',
    // every bigger room: width, depth, and how many tables fit
    SIZES = [
      [8.4, 8.6, 6],
      [9.8, 10.4, 10],
      [11.8, 10.8, 14],
      [13.8, 13, 20],
    ],
    // where tables stand in each of them until you move them; the counter takes the first three metres, and the kitchen lies behind that.
    // The first is in the middle of the open floor. Nobody sits right before the stove until there is no room left elsewhere: you must see what is cooking.
    SPOTS = [
      [[0, 5.7], [2.75, 5], [-3.2, 5.5], [1.8, 7], [-3.2, 7.5], [-1.7, 4.75]],
      [[0, 5.7], [2.75, 5], [-2.75, 5.6], [1.85, 7.5], [-2.15, 7.75], [4.1, 7], [-0.65, 7.75], [-3.65, 8.25], [4.1, 9.5], [1.85, 9.5]],
      [[0, 5.7], [2.6, 5.8], [-2.6, 5.8], [4.9, 5.8], [-4.9, 5.8], [2.6, 7.85], [-2.6, 7.85], [4.9, 7.85], [-4.9, 7.85], [0, 7.85], [4.9, 9.9], [-5.05, 9.9], [2.6, 9.9], [-2.78, 9.9]],
      [[0, 5.7], [2.6, 5.8], [-2.6, 5.8], [5.2, 5.85], [-5.2, 5.85], [0, 7.9], [2.6, 7.9], [-2.6, 7.9], [5.2, 7.95], [-5.2, 7.95], [-3.6, 10], [3.6, 10], [-1.3, 10], [1.3, 10], [-5.9, 10], [5.9, 10], [2.95, 12.05], [-2.95, 12.05], [5.5, 12.05], [-5.5, 12.05]],
    ],
    // and where they stood in cafes from before that
    FIRST = [[-2.4, 5], [2.4, 5], [0, 6.9]],
    WERE = [
      [...FIRST, [-2.9, 7.2], [2.9, 7.2], [0, 4.7]],
      [[-1.4, 7.1], [1.4, 7.1], [-4, 5.2], [4, 5.2], [-4, 7.3], [4, 7.3], [-1.4, 4.9], [1.4, 4.9], [-3.6, 9.3], [3.6, 9.3]],
      [...FIRST, [-2.6, 7.4], [2.6, 7.4], [0, 4.7], [-4.8, 6.2], [4.8, 6.2], [-3.2, 9.7], [3.2, 9.7], [-4.9, 8.4], [4.9, 8.4], [-4.7, 4], [4.7, 4]],
      [...FIRST, [-2.6, 7.4], [2.6, 7.4], [0, 4.7], [-5, 6.2], [5, 6.2], [-5.2, 8.6], [5.2, 8.6], [0, 9.4], [-2.6, 9.8], [2.6, 9.8], [-5.2, 11], [5.2, 11], [-4.7, 4], [4.7, 4], [-3.3, 11.8], [3.3, 11.8], [0, 11.4]],
    ],
    // The kitchen is deeper than the room was once: its back wall stands at z = -BACK, so that everything in front of the counter kept its place.
    BIN_BAY = .88, // space at the right end even with every cooking slot filled
    BACK = 1.35, // a whole number of cells in feet.js
    SLOTS = [6, 7, 9, 11], // how many things stand on the long bench along the back wall; it grows with the room
    BENCH = { z: 0.46 - BACK, d: 0.42, top: 1.0, n: 6, from: 0, to: 0 },
    RING = (i) => [BENCH.from + ((i + 0.5) * (BENCH.to - BENCH.from)) / BENCH.n, BENCH.z], // the middle of each place on it
    STOVE = 0.35, // where whoever cooks stands, facing the wall
    // the counter between kitchen and guests: plates wait on it, and there is room to work
    COUNTER = { w: 3.15, z: 2.2, d: 0.44, top: 1.0 },
    owns = (own) => UPGRADES.filter((u) => u.kit && own[u.id]).length, // how many things you have that cook
    grown = (own) => owns(own) > 2 || !!own.room2, // with the third the counter gets its full length, and a sink
    WIDE = (big) => [3.15, 3.66, 4.68, 5.19][big], // half as long as this
    PASS = (i) => [-1.45 + i * 0.8, COUNTER.z + 0.05], // the plates on the slate in its middle, clear of each other however wide they are
    CHEF = 1.25, // where whoever brings them stands
    BLOOMS = [['#ffb52e', '#e0705a', '#ffe08a'], ['#e23d4b', '#ffffff', '#e23d4b'], ['#ff9fbd', '#ffffff', '#ffd24d'], ['#ffd24d', '#ff8b5a', '#ffffff']],
    GREENS = [['#8a9a4a', '#b0ac58'], ['#4a7a5a', '#6b9670'], ['#6fb85c', '#a2d676'], ['#58a04f', '#86c062']],
    LAWN = ['#b7ad62', '#e9f1f8', '#a4d683', '#8fcb6c'];
  // the terrace in front of the door, once you have laid it: half its width, where it begins and ends counted from the wall
  const YARD = { w: 4.15, from: 0.3, to: 4.4 },
    YARDS = [[-2.6, 1.65], [2.6, 1.65], [-2.6, 3.65], [2.6, 3.65]]; // where garden tables stand at first
  let W = 8.4,
    D = 8.6,
    K = BACK, // how far the room goes back behind z = 0 (nothing in other houses)
    size = 0,
    n = 2, // tables that stand here
    season = 0,
    all = null,
    lamps = [],
    units = [], // what stands on the counter, place by place: { g, id, tint, start, stop, move } (kitchen.js)
    solid = [], // [x, z, radius] that feet go round
    boxes = [], // the same for furniture with corners: [x, z, half width, half depth]
    live = [], // moving bits of the furniture: [mesh, tick]
    parts = [], // while decorating, everything that can be moved is a piece of its own: { table: i } or { id }, with g
    mat = null, // while decorating: the rug that lies here until you have one of your own
    base = null; // what always stands here: own, fixed boxes, feet
  const TB = [], // where every guest's plate goes, in the world: one for each chair
    SEAT = []; // and the chair to it: { x, z, ry, t: which table, tx, tz: its middle, n: how many it seats }

  /* ---------- feet ---------- */
  const here = (x) => x > OX - 60 && x < OX + 60;
  const shut = (x, z, r = 0.27) => {
    x -= OX;
    if (z > D + 5 || Math.abs(x) > W / 2 + 3) return true;
    if (z > D - 0.2 - r && z < D + 0.2 + r) return Math.abs(x) > 1.02 - r;
    if (z <= D) {
      if (Math.abs(x) > W / 2 - 0.12 - r || z < 0.3 - K + r || (z < BENCH.z + BENCH.d + r && x > BENCH.from - 0.05 - r && x < BENCH.to + 0.05 + r)) return true;
      if (Math.abs(x) < COUNTER.w + r && Math.abs(z - COUNTER.z) < COUNTER.d + r) return true;
    } // out on the terrace only what stands there is in the way
    for (const [a, b, q] of solid) if ((x - a) ** 2 + (z - b) ** 2 < (q + r) ** 2) return true;
    for (const [a, b, w, d] of boxes) if (Math.max(0, Math.abs(x - a) - w) ** 2 + Math.max(0, Math.abs(z - b) - d) ** 2 < r * r) return true;
    return false;
  };
  let coarse = false, way = null; // what can be reached from the door, asked anew whenever something was moved
  const { lay, path, collide, flood } = Feet(OX, shut, () => [W, D, -BACK]);
  /* where people stand: a guest sits behind the table and faces us */
  const seat = (i) => [SEAT[i].x, SEAT[i].z],
    face = (i) => SEAT[i].ry,
    // All approaches are in the furniture's local space. A place on the
    // other side of a chair or just behind it often saves a small corner.
    turn = (x, z, r) => {
      if (!r) return [x, z];
      if (r === 1) return [z, -x];
      if (r === 2) return [-x, -z];
      if (r === 3) return [-z, x];
      const a = r * Math.PI / 2, c = Math.cos(a), s = Math.sin(a);
      return [x * c + z * s, z * c - x * s];
    },
    offset = (x, z, u, v, r) => {
      const [dx, dz] = turn(u, v, r);
      return [x + dx, z + dz];
    },
    aside = (i) => {
      const { x, z, r, end, side: s, n } = SEAT[i],
        at = (u, v) => offset(x, z, u, v, r);
      if (end) return [at(s * 0.72, 0), at(0, 0.8), at(0, -0.8), at(s * 0.55, 0.5), at(s * 0.55, -0.5)];
      const a = n > 1 ? [at(s * 1.12, 0.04), at(s * 0.2, -0.66), at(0, -0.7)] : [at(1.12, 0.07), at(-1.12, 0.07)];
      for (const k of n > 1 ? [s] : [1, -1]) a.push(at(k * 0.73, 0), at(k * 0.68, -0.36), at(k * 0.42, -0.56));
      if (n === 1) a.push(at(0, -0.73));
      return a;
    },
    // A free place must also be connected to the door.
    got = (p) => !shut(...p, 0.2) && (way ||= flood(...gate()))(...p),
    // In a tight corner, fan out behind the chair. Only use a diagonal if
    // the whole final step up to the cushion clears the other furniture.
    approach = (i) => {
      const s = SEAT[i], usual = aside(i).find(got);
      if (usual || s.end) return usual;
      for (const length of [0.86, 1, 1.15]) {
        for (let deg = 10; deg < 90; deg += 10) for (const side of [-1, 1]) {
          const a = deg * Math.PI / 180,
            [dx, dz] = turn(side * length * Math.sin(a), -length * Math.cos(a), s.r),
            at = [s.x + dx, s.z + dz];
          if (!got(at)) continue;
          let clear = true;
          for (let f = 0.49 / length; f < 1; f += 0.075) if (shut(s.x + dx * f, s.z + dz * f, 0.18)) { clear = false; break; }
          if (clear) return at;
        }
      }
    },
    beside = (i) => approach(i) || aside(i).find((p) => !shut(...p, 0.2)) || collide(...aside(i)[0]),
    // Where to set a plate down, wipe a spill or tuck someone in.
    round = (i) => {
      const [a, b] = TB[i],
        { tz, tx, n, r, end, side } = SEAT[i],
        P = Furnish.PLAN(n),
        at = (x, z) => offset(a, b, x, z, r);
      if (n < 2) return [at(1.08, 0.1), at(-1.08, 0.1), at(0, 1.05), at(-0.76, 0.76), at(0.76, 0.76), at(1, -0.27), at(-1, -0.27), at(1, 0.25), at(-1, 0.25), at(0.96, 0), at(-0.96, 0)];
      const to = (x, z) => offset(tx, tz, x, z, r), u = end ? 1.22 : 0.62;
      return [to(side * u, P.d + 0.42), to(side * u * 0.5, P.d + 0.42), ...(end ? [] : [to(side * (P.w + (n > 2 ? 0.9 : 0.42)), 0.1)])];
    },
    over = (i) => {
      const { x, z, tx, tz, n, r, end, side } = SEAT[i],
        P = Furnish.PLAN(n);
      // A wall and the next table can close off every usual serving spot.
      // Approach beside the chair from the back aisle, within normal reach.
      // Keep full walking clearance here. sides() also checks the door route.
      if (n === 1) return [-1, 1].map(k => offset(tx, tz, k * 0.74, -0.78, r)).filter(p => !shut(...p));
      return [...(end ? [] : [offset(tx, tz, -side * (P.w + 0.42), 0.1, r)]), offset(x, z, 0, -0.72, r), offset(x, z, 0.72, -0.3, r), offset(x, z, -0.72, -0.3, r)];
    },
    sides = (i) => {
      const L = round(i).filter(got);
      return L.length ? L : over(i).filter(got);
    },
    toTable = (i, x, z) =>
      sides(i)
        .sort((p, q) => Math.hypot(p[0] - x, p[1] - z) - Math.hypot(q[0] - x, q[1] - z))[0] || collide(TB[i][0], SEAT[i].tz + 1.1),
    toRing = (i) => [OX + RING(i)[0], STOVE],
    toPass = (i, x, z) => (z > COUNTER.z ? [OX + PASS(i)[0], COUNTER.z + 0.95] : [OX + PASS(i)[0], CHEF]),
    gate = () => [OX, D + (base?.yard ? YARD.to + 0.3 : 0.9)],
    comeIn = (i) => [gate(), ...path(...gate(), ...beside(i)), seat(i)],
    // the piano, if there is one with room before it: where to stand and which way to look
    piano = () => {
      const p = now.decor.find((q) => q.id === 'piano');
      if (!p) return null;
      const ry = ((p.r || 0) * Math.PI) / 2,
        at = [OX + p.x + Math.sin(ry) * 0.78, p.z + Math.cos(ry) * 0.78];
      return shut(...at, 0.12) || !(way ||= flood(...gate()))(...at) ? null : { at, ry: ry + Math.PI };
    },
    toPiano = (i, P) => [beside(i), ...path(...beside(i), ...P.at).slice(0, -1), P.at],
    offPiano = (P, side) => [...path(...P.at, ...gate()), leave(side)],
    goOut = (i) => [beside(i), ...path(...beside(i), ...gate()), leave(i % 2)],
    // where staff drink their tea: outside, but at nobody's table
    rest = () => {
      for (const [x, z] of [[1.45, 1], [-1.45, 1], [1.2, 2.6], [-1.2, 2.6], [1.3, 4], [-1.3, 4]]) if (!SEAT.some((s) => Math.hypot(s.x - OX - x, s.z - D - z) < 0.95) && got([OX + x, D + z])) return [OX + x, D + z];
      return collide(OX + 1.45, D + (base?.yard ? YARD.to + 0.5 : 1));
    },
    // where people come from and go to: round the corner, or up the garden path when there is a terrace
    leave = (side) => [OX + (side ? 1 : -1) * (base?.yard ? 1.5 : W / 2 + 1), D + (base?.yard ? YARD.to + 3 : 4.4)],
    HOME = {
      get you() { return [OX - 1, 0.6]; },
      get cook() { return [OX + 0.6, 0.6]; },
      get run() { return collide(OX + 1.9, COUNTER.z + 1.05); },
      get clean() { return collide(OX - W / 2 + 0.75, COUNTER.z + 1.2); }, // beside the gramophone, not in it,
      get out() { return [OX, D + 4.6]; },
    };

  /* ---------- where furniture may stand ---------- */
  // A table is { x, z } and takes its chair along; a piece from decor.js is { id, x, z, r } with r quarter turns.
  // On the wall r says which one: 0 at the back (x counts), 1 left and 3 right (z counts).
  const STEP = 0.25,
    snap = (v) => Math.round(v / STEP) * STEP,
    foot = (p) => {
      if (!p.id) {
        if (p.r % 1) {
          // The bounds of a round top and a chair set on a diagonal.
          const [a, b] = shapes(p), x = Math.min(a[0] - a[2], b[0] - b[2]), X = Math.max(a[0] + a[2], b[0] + b[2]),
            z = Math.min(a[1] - a[3], b[1] - b[3]), Z = Math.max(a[1] + a[3], b[1] + b[3]);
          return [(x + X) / 2, (z + Z) / 2, (X - x) / 2, (Z - z) / 2];
        }
        const [w, z, d] = Furnish.PLAN(p.n).foot;
        const [x0, z0] = offset(p.x, p.z, 0, z, p.r);
        return p.r % 2 ? [x0, z0, d, w] : [x0, z0, w, d];
      }
      const { w, d } = Decor.BY[p.id];
      return p.r % 2 ? [p.x, p.z, d / 2, w / 2] : [p.x, p.z, w / 2, d / 2];
    },
    // Allow exact contact at the existing 4 cm tolerance, including round-off
    // after snapping or loading decimal coordinates in a different order.
    edge = 0.04 + 1e-8,
    meet = (a, b) => Math.abs(a[0] - b[0]) < a[2] + b[2] - edge && Math.abs(a[1] - b[1]) < a[3] + b[3] - edge,
    onWall = (p) => p.id && Decor.BY[p.id].on === 'wall',
    onRug = (p) => p.id && Decor.BY[p.id].on === 'rug',
    // it stands on the floor and is in the way of feet
    bigRug = (p) => onRug(p) && !Decor.BY[p.id].mat, // it lies where the first rug lay
    solidOn = (p) => !p.id || Decor.BY[p.id].on === 'floor';
  // the room as it is built, before anything of yours is put in
  function plan(own) {
    const big = [1, 2, 3].filter((i) => own['room' + (i + 1)]).length,
      [w, d] = SIZES[big];
    return {
      own, size: big, w, d, step: 1, yard: !!own.terrace, far: own.terrace ? d + YARD.to : d,
      solid: [...(own.hearth ? [[-w / 2 + 0.98, 0.72 - BACK, 0.62]] : []), ...(own.gram ? [[-w / 2 + 0.62, 3.6, 0.35]] : []), ...(own.tower ? [5.3, 4.3, 3.5].map((z) => [w / 2 - 0.62, z, 0.55]) : [])],
      keep: [
        [0, 1.32, (grown(own) ? WIDE(big) : 2.45) + 0.03, 1.34], // actual kitchen. The path check keeps its sides open.
        [0, (0.6 - BACK) / 2, w / 2, (0.6 + BACK) / 2], // the bench along the wall
        [0, d - 0.4, 1.05, 0.5], // the door
        [0, d + 2.4, 0.75, 2.4], // the way in over the terrace
        ...(own.gram ? [[-w / 2 + 0.62, 3.6, 0.36, 0.36]] : []),
        ...(own.tower ? [[w / 2 - 0.62, 4.6, 0.56, 1.35]] : []),
      ],
      // what hangs already: [from, to] along each wall
      hung: {
        0: [[-1.27, 1.27], [-w / 2, -w / 2 + 1.4], [w / 2 - 1.66, w / 2]], // the shelf with the pans, the stove pipe, the menu
        1: [],
        3: own.tower ? [[3.25, 6]] : [],
      },
    };
  }
  const RAIL = 1.14, // just above the rail on the walls
    OUT = 0.095; // how far it stands out
  const slope = (z, d) => lerp(3.25, 0.62, smooth(0.12, 0.8, z / d)),
    // how high the middle of a wall piece hangs; 0: it does not fit there
    hang = (p, B = base) => {
      const { w, d, low, top, window } = Decor.BY[p.id],
        edge = p.r ? slope(p.z + w / 2, B.d) - top : 9;
      if (window) {
        // a window never reaches down to the rail: it would run across the glass
        const y = Math.min(p.r ? 1.82 : 1.88, edge + 0.12);
        return y - low < RAIL + 0.02 ? 0 : y;
      }
      if (!p.r && B === base && d > 0.3) return Math.min(3.15 - top, Math.max(1.95, 2.12 + low)); // a shelf hangs clear of what stands on the bench
      let y = Math.min(1.95, edge - 0.2);
      if (y - low < RAIL) y = Math.max(y, Math.min(RAIL + low, edge - 0.06)); // a little closer to the edge, if that lifts it off the rail
      return y - low < 0.72 ? 0 : y;
    },
    // Where the walls sink, a piece hangs in front of the rail, which stands out from the wall: a long one leans, its top on the wall and its foot on the rail; a short one hangs on the rail.
    lean = (g, p, y) => {
      const { low, top, window } = Decor.BY[p.id],
        up = y + top - RAIL,
        over = p.r && !window && y - low < RAIL,
        s = over && up > 0.3 ? OUT / up : 0;
      g.rotation.order = 'YXZ';
      g.rotation.x = -Math.asin(s);
      if (over) g.position.x += (p.r === 1 ? 1 : -1) * (s ? top * s : OUT);
    };
  // may p be here, next to these others?
  // A doormat may also lie outside before the step.
  const STEP_Z = 0.62,
    onStep = (p, B = base) => p.id && Decor.BY[p.id].mat && p.x === 0 && Math.abs(p.z - B.d - STEP_Z) < 0.02;
  // [centre x, centre z, half width, half depth, corner radius]. A round
  // tabletop and its chair are separate discs, not the rectangle around them.
  const roundPieces = new Set(['fern', 'lamp', 'monstera', 'tree', 'palm', 'cactus', 'globe', 'moonlamp', 'fountain', 'olivetree', 'carousel', 'lanterntree', 'rugdaisy', 'rugmoon', 'tiderug']);
  function shapes(p) {
    if (p.id) {
      const f = foot(p);
      return [[...f, roundPieces.has(Decor.BY[p.id]?.copyOf || p.id) ? Math.min(f[2], f[3]) : 0]];
    }
    const { x, z, r, n = 1 } = p, a = Furnish.PLAN(n),
      top = r % 2 ? [x, z, a.d, a.w] : [x, z, a.w, a.d];
    return [[...top, n === 1 ? a.w : 0.09], ...a.seats.map(({ chair }) => [...offset(x, z, ...chair, r), 0.345, 0.345, 0.345])];
  }
  function crosses(a, b) {
    const dx = Math.abs(a[0] - b[0]) - (a[2] + b[2]), dz = Math.abs(a[1] - b[1]) - (a[3] + b[3]);
    if (dx >= -0.001 || dz >= -0.001) return false;
    const r = (a[4] || 0) + (b[4] || 0);
    // Keep the tolerance on older square-edged pieces and rugs.
    if (!r) return dx < -edge && dz < -edge;
    return Math.max(0, dx + r) ** 2 + Math.max(0, dz + r) ** 2 < (r - 0.001) ** 2;
  }
  const label = (p) => p.id ? Decor.BY[p.id].name : p.n > 1 ? 'table for ' + p.n : 'round table';
  function issue(p, L, B = base) {
    const why = (reason, other, a, b) => ({ p, reason, other, a, b });
    if (Fittings.on(p)) return Fittings.free(p, L) ? null : why('Choose a free spot on a table or shelf');
    if (onWall(p)) {
      const h = Decor.BY[p.id].w / 2,
        c = p.r ? p.z : p.x;
      if (![0, 1, 3].includes(p.r) || (p.r ? c - h < 0 : Math.abs(c) + h > B.w / 2) || !hang(p, B)) return why('Try a taller stretch of wall');
      if (B.hung[p.r].some(([a, b]) => c + h > a + 0.02 && c - h < b - 0.02)) return why('There’s a fitting on this wall');
      const other = L.find((o) => o !== p && onWall(o) && o.r === p.r && Math.abs((o.r ? o.z : o.x) - c) < h + Decor.BY[o.id].w / 2 + 0.05);
      return other ? why('Overlaps ' + label(other), other) : null;
    }
    if (p.id === 'wastebin' && p.z > B.d) return why('Keep the bin inside the cafe');
    const f = foot(p), rug = onRug(p);
    const bay = p.id === 'wastebin' && B.step && p.x - f[2] >= B.w / 2 - BIN_BAY;
    if (onStep(p, B) && B.step) {
      const other = L.find((o) => o !== p && onRug(o) && meet(f, foot(o)));
      return other ? why('Overlaps ' + label(other), other) : null;
    }
    const parts = shapes(p);
    for (const a of parts) {
      if (B.yard && f[1] > B.d) {
        if (Math.abs(a[0]) + a[2] > YARD.w + 0.001 || a[1] - a[3] < B.d + YARD.from - 0.001 || a[1] + a[3] > B.far + 0.001) return why('Keep it on the terrace boards', null, a);
      } else if (Math.abs(a[0]) + a[2] > B.w / 2 - 0.049 || a[1] - a[3] < .049 - (bay ? BACK : 0) || a[1] + a[3] > B.d - 0.119) return why(a === parts[0] ? 'Keep it inside the room' : 'The chair is outside the room', null, a);
    }
    if (rug && f[1] - f[3] <= (B.rugs ?? 2.64)) return why('Move the rug clear of the counter');
    if (!rug) for (let i = 0; i < B.keep.length; i++) {
      if (bay && i === 1) continue; // clear of the worktop
      const k = B.keep[i];
      for (const a of parts) if (crosses(a, k)) return why(B.step ? ['Keep the kitchen clear', 'Keep the worktop clear', 'Leave the doorway open', 'Leave a path to the door'][i] || 'This spot is already in use' : 'Leave a path to the door or shelf', null, a, k);
    }
    for (const o of L) {
      if (o === p || !(rug ? onRug(o) : solidOn(o))) continue;
      const g = foot(o);
      if (Math.abs(f[0] - g[0]) >= f[2] + g[2] || Math.abs(f[1] - g[1]) >= f[3] + g[3]) continue;
      const other = shapes(o);
      for (const a of parts) for (const b of other) if (crosses(a, b)) return why((a === parts[0] ? 'Overlaps ' : 'Chair overlaps ') + (b === other[0] ? label(o) : 'another chair'), o, a, b);
    }
    return null;
  }
  const fits = (p, L, B = base) => !issue(p, L, B);
  // the closest place where it fits; good: a second opinion
  function nearest(p, L, B = base, good = () => true) {
    if (Fittings.on(p)) return Fittings.nearest(p, L);
    const C = [];
    if (p.id === 'wastebin' && B.step) {
      const x = B.w / 2 - BIN_BAY / 2;
      for (let z = .45 - BACK; z < 1; z += STEP) C.push([Math.hypot(x-p.x,z-p.z), x,z,p.r || 0]);
    }
    if (p.id && B.step && Decor.BY[p.id].mat) C.push([Math.hypot(p.x, B.d + STEP_Z - p.z), 0, B.d + STEP_Z, 0]);
    for (const r of onWall(p) ? [p.r, 0, 1, 3] : [p.r || 0])
      for (let z = onWall(p) && !r ? 0 : STEP; z < (onWall(p) ? (r ? B.d : STEP) : B.far || B.d); z += STEP)
        for (let x = onWall(p) && r ? 0 : -snap(B.w / 2); x <= (onWall(p) && r ? 0 : B.w / 2); x += STEP) C.push([Math.hypot(x - p.x, z - p.z) + (r === p.r ? 0 : 9), x, z, r]);
    C.sort((a, b) => a[0] - b[0]);
    let asked = 0;
    for (const [, x, z, r] of C) {
      const q = p.id ? { ...p, x, z, r } : { ...p, x, z };
      if (!fits(q, L, B)) continue;
      if (good(q)) return q;
      if (++asked > 60) break;
    }
    return null;
  }
  // feet learn where everything stands
  let fixture, binStep;
  function stand(T, L, spacing) {
    fixture = L.find(p => p.id === 'wastebin');
    binStep = null;
    TB.length = 0;
    solid = [...base.solid];
    boxes = [];
    SEAT.length = 0;
    T.forEach(({ x, z, n = 1, r = 0 }, t) => {
      const P = Furnish.PLAN(n);
      if (n > 1) boxes.push(r % 2 ? [x, z, P.d, P.w] : [x, z, P.w, P.d]);
      else solid.push([x, z, 0.7]);
      for (const { at, chair, ry } of P.seats) {
        const [a, b] = offset(x, z, ...chair, r);
        TB.push(offset(OX + x, z, ...at, r));
        SEAT.push({ x: OX + a, z: b, ry: ry + r * Math.PI / 2, t, tx: OX + x, tz: z, n, r, end: !!ry, side: Math.sign(chair[0]) || 1 });
        solid.push([a, b, 0.3]);
      }
    });
    for (const p of L) if (solidOn(p)) {
      const f = foot(p);
      if (roundPieces.has(Decor.BY[p.id]?.copyOf || p.id) && f[2] === f[3]) solid.push(f);
      else boxes.push(f);
    }
    coarse = !spacing;
    lay(spacing);
    way = null;
  }
  // Friends have pushed their tables together (together.js): feet, plates and chairs follow, what you arranged stays as it is.
  // off: table number: [dx, dz]
  // Final layouts must use the same path grid that passed validation.
  // Rebuilding just the coarse grid can close a narrow aisle after a reload.
  function ready(T, L) {
    stand(T, L);
    open();
  }
  const nudge = (off) => ready(now.T.map((p, i) => (off[i] ? { ...p, x: p.x + off[i][0], z: p.z + off[i][1] } : p)), [...now.decor, now.bin]);
  // What can be reached from the door: the hob, the plates, where staff wait, every chair, every table.
  function reached() {
    const can = (way ||= flood(...gate()));
    return [Array.from({ length: BENCH.n }, (_, i) => i).every((i) => can(...toRing(i))), can(...toPass(0, 0, 9)), can(...HOME.run, 0.8), can(...HOME.clean, 0.8), ...TB.map((_, i) => SEAT[i].z > D /* the terrace is open all round: nobody's garden is ever cleared for this */ || !!approach(i) && sides(i).length > 0)];
  }
  // nothing may be cut off that can be reached in the bare room (with a stair in the smallest room, not everything can)
  // for tests: which of them cannot be reached now
  const cut = () => (open(), reached()).map((v, i) => (v ? -1 : i)).filter((i) => i >= 0);
  // When an aisle is narrower than a grid cell, a perfectly usable passage
  // can disappear between samples. Only retry those rooms at finer spacing.
  function open() {
    const ok = () => reached().every((v, i) => v || base.bare[i] === false) && (!fixture || !!(binStep = approachBin(fixture)));
    if (ok()) return true;
    if (!coarse) return false;
    coarse = false;
    lay(0.135);
    way = null;
    return ok();
  }

  // A place for a table that has none, because garden tables took numbers of their own: one inside that is free, or else the terrace
  function spare(places) {
    const free = ([x, z]) => !Object.values(places).some((p) => p && Math.hypot(p[0] - x, p[1] - z) < 1);
    return SPOTS[base.size].find((q, i) => places[i] && free(q)) /* a place whose own table stands elsewhere */ || YARDS.map(([x, z]) => [x, D + z]).find(free) || [0, D + YARDS[0][1]];
  }
  // The bench is as long as what stands on it: every new thing brings its own piece along. It begins in the middle of the wall and ends up
  // filling it from the iron stove to the corner. bar: what stands there; without it as long as it was.
  let used = 2;
  function stretch(big, bar) {
    if (bar) used = Math.max(2, bar.findLastIndex(Boolean) + 1);
    const from = -W / 2 + 1.62, // next to the iron stove
      step = Math.min((W / 2 - .12 - from) / SLOTS[big], (W / 2 - BIN_BAY - from) / Math.min(used, SLOTS[big]));
    BENCH.n = Math.min(used, SLOTS[big]);
    BENCH.from = Math.max(from, (-step * BENCH.n) / 2);
    BENCH.to = BENCH.from + step * BENCH.n;
  }
  // Puts a saved room right: a bigger room, a new table or a stair may stand where something of yours was. Gives { T, places, decor }.
  function approachBin(p) {
    const can = way ||= flood(...gate());
    for (const [a,b] of [[0,.74],[.74,0],[-.74,0],[0,-.74],[.53,.53],[-.53,.53],[.53,-.53],[-.53,-.53]]) {
      const x = OX + p.x + a, z = p.z + b;
      if (z < D && !shut(x,z) && can(x,z,.25)) return [x,z];
    }
    return null;
  }
  function settle(own, count, places = {}, decor = [], seats = {}) {
    const result = furniture(own, count, places, decor, seats);
    const { T, decor: L } = result, rest = [...T,...L], old = places.bin;
    const start = { id:'wastebin', x: W/2 - BIN_BAY/2, z: .45 - BACK, r:0 };
    // The editor also saved untouched defaults. Recognise them after room upgrades.
    const legacy = old?.[1] === 1.1 && !old[2] && SIZES.some(([w]) => Math.abs(old[0] + w/2 - .55) < .001);
    const anchored = old?.[1] < 0 && SIZES.some(([w]) => w < W && Math.abs(old[0] - w/2 + BIN_BAY/2) < .13);
    const saved = !legacy && Array.isArray(old) && old.length >= 2 && old.slice(0,2).every(Number.isFinite) ? { ...start, x:anchored ? start.x : old[0], z:old[1], r:old[2] || 0 } : start;
    const accessible = p => { stand(T,[...L,p]); return open(); };
    const q = fits(saved,rest) && accessible(saved) ? saved : nearest(saved,rest,base,accessible);
    result.bin = q || start;
    if (!q) ready(T,L);
    if (old) result.places.bin = [result.bin.x,result.bin.z,result.bin.r];
    return result;
  }
  function furniture(own, count, places, decor, seats) {
    base = plan(own);
    [W, D] = [base.w, base.d];
    COUNTER.w = grown(own) ? WIDE(base.size) : 2.45;
    Fittings.fit(base.size);
    stretch(base.size);
    const PLACES = SPOTS[base.size];
    stand(PLACES.slice(0, count).map(([x, z]) => ({ x, z, n: 1 })).filter((p) => fits(p, [])), []); // a table that shuts off the kitchen is no excuse
    base.bare = reached();
    base.bare = [...base.bare.slice(0, 4), ...Array(40).fill(true)]; // whatever the tables seat, every chair must be reached
    let L = decor.filter((p, i) => Decor.BY[p.id] && decor.findIndex((q) => q.id === p.id) === i).map((p) => ({ ...p })).sort((a, b) => !!Fittings.on(a) - !!Fittings.on(b)); // shelves before what stands on them
    const T = [],
      mine = { ...places };
    for (const early of [true, false])
      for (let i = 0; i < count; i++) {
        if (!!places[i] !== early) continue;
        const [x, z] = places[i] || PLACES[i] || (seats[i] > 1 ? [0, D - 2.5] : spare(places)),
          rest = [...T.filter(Boolean), ...L];
        const r = places[i]?.[2];
        let p = { x, z, n: seats[i] || 1, ...(r > 0 && r < 4 && Number.isInteger(r * (seats[i] > 1 ? 1 : 2)) ? { r } : {}) };
        if (!fits(p, rest)) {
          p = nearest(p, rest) || nearest(p, T.filter(Boolean)) || p;
          mine[i] = p.r ? [p.x, p.z, p.r] : [p.x, p.z];
        }
        T[i] = p;
        if (!mine[i] && !PLACES[i]) mine[i] = [p.x, p.z];
      }
    const done = [...T],
      kept = [];
    for (const p of L) {
      const q = fits(p, done) ? p : nearest(p, done);
      if (q) done.push(q), kept.push(q);
    }
    L = kept;
    stand(T, L);
    const off = [];
    while (L.some(solidOn) && !open()) {
      off.unshift(...L.splice(L.findLastIndex(solidOn), 1));
      stand(T, L);
    }
    if (!open()) {
      // a table stands in a corner nobody can reach: the tables first (all of them set out afresh if need be), then the furniture round them
      const key = JSON.stringify([own, count, places, seats]),
        P = off.length ? places : stuck !== key && setOut(own, count, seats);
      if (P) {
        const bare = furniture(own, count, P, [], seats);
        if (open()) return { ...bare, decor: Fittings.sync(fill(bare.T, decor), api, bare.T) };
      }
      if (!off.length) stuck = key; // looked for in vain: not again at every repaint
      stand(T, L);
    }
    // only what is in the way goes back into its box; all the rest stays
    L = Fittings.sync(fill(T, off, L), api, T);
    return { T, places: mine, decor: L };
  }
  let stuck = '';
  // puts back what fits and leaves the way open, piece by piece
  function fill(T, more, L = []) {
    if (!more.length) { open(); return L; }
    let asks = 40; // looking whether the way is open takes long: in a very full room the last pieces go into their box
    for (const p of more) {
      if (!Decor.BY[p.id] || L.some((q) => q.id === p.id)) continue;
      const way = (q) => !solidOn(q) || (stand(T, [...L, q]), open()),
        // where it was, or else the closest place where nobody is shut out
        q = fits(p, [...T, ...L]) && way(p) ? p : asks > 0 && nearest(p, [...T, ...L], base, (q) => asks-- > 0 && way(q));
      if (q) L.push({ ...q });
    }
    ready(T, L);
    return L;
  }
  // Would all the tables find room if these seated that many? (What else stands about can go back into its box.)
  // Gives where they would stand: as they are now, or else all of them set out afresh. null: no room.
  function holds(own, count, places, seats) {
    const { T, places: P } = settle(own, count, places, [], seats),
      ok = T.every((p) => fits(p, T)) && open(),
      L = ok ? P : setOut(own, count, seats);
    if (base) settle(...was);
    return L;
  }
  // a place for one more table, that seats n, where nothing else has to move: [x, z] or null
  function spot(own, count, places, decor, seats, n = 1) {
    const { T, decor: L } = settle(own, count, places, decor, seats),
      q = L.length === decor.length && nearest({ x: 0, z: n > 1 ? D - 2.5 : 6, n }, [...T, ...L], base, (q) => q.z < D && (stand([...T, q], L), open()));
    if (base) settle(...was);
    return q ? [q.x, q.z] : null;
  }
  // the same when one small table may move over for it: where all of them stand then, or null
  function squeeze(own, count, places, decor, seats, n) {
    const { T, decor: L } = settle(own, count, places, decor, seats);
    let P = null;
    for (let j = count; j-- > 0 && !P && L.length === decor.length; ) {
      if ((seats[j] || 1) > 1 || T[j].z > D) continue;
      const rest = T.filter((_, i) => i !== j),
        q = nearest({ x: T[j].x, z: T[j].z, n }, [...rest, ...L], base, (q) => q.z < D && (stand([...rest, q], L), open())),
        o = q && nearest(T[j], [...rest, q, ...L], base, (o) => o.z < D && (stand([...rest, q, o], L), open()));
      if (o) P = { ...places, [j]: o.r ? [o.x, o.z, o.r] : [o.x, o.z], [count]: [q.x, q.z] };
    }
    if (base) settle(...was);
    return P;
  }
  // the big tables first, each as snug as it can stand while everybody still finds the way
  function setOut(own, count, seats) {
    settle(own, 0);
    const order = Array.from({ length: count }, (_, i) => i).sort((a, b) => (seats[b] || 1) - (seats[a] || 1) || a - b),
      TRY = [(x, z, near) => z * 3 - Math.abs(x) + near * 0.2, (x, z, near) => near + z * 0.25, (x, z) => z * 4 + x, (x, z) => Math.abs(Math.abs(x) - W / 2) * 3 + z];
    for (const score of TRY) {
      const T = [],
        P = {};
      for (const i of order) {
        const n = seats[i] || 1,
          C = [];
        for (let z = 3.5; z < base.far; z += STEP)
          for (let x = -snap(W / 2); x <= W / 2; x += STEP) {
            const c = { x, z, n };
            if (fits(c, T)) C.push([score(x, z, T.reduce((m, q) => Math.min(m, Math.hypot(q.x - x, q.z - z)), 9)), c]);
          }
        C.sort((a, b) => a[0] - b[0]);
        const hit = C.slice(0, 50).find(([, c]) => (stand([...T, c], []), open()));
        if (!hit) break;
        T.push(hit[1]);
        P[i] = [hit[1].x, hit[1].z];
      }
      if (T.length === count) return P;
    }
    return null;
  }
  let was = [{}, 1];

  // a new piece finds itself a place: along the walls, a rug in the middle. null: it stays in its box
  let now = { T: [], places: {}, decor: [] };
  function auto(id, seed = 0) {
    const s = seed % 2 ? 1 : -1,
      p = { id, r: 0, x: 0, z: 0 };
    if (Decor.BY[id].mat) p.z = D + STEP_Z;
    else if (onRug(p)) p.z = 6;
    else if (onWall(p)) p.x = s * 2;
    const rest = [...now.T, ...now.decor, now.bin],
      good = (c) => !solidOn(c) || (stand(now.T, [...now.decor, now.bin, c]), open());
    let q = null;
    if (!solidOn(p)) q = nearest(p, rest, base, good);
    else {
      // furniture likes a wall at its side, the tall things further back, so nothing hides behind it
      let best = 1e9;
      const [, , hw] = foot({ ...p, x: 0, z: 0 });
      for (const e of [s, -s])
        for (let z = 3.5; z < D - 0.5; z += 1) {
          const c = nearest({ ...p, x: e * (W / 2 - hw - 0.1), z }, rest, base, good);
          if (!c) continue;
          const v = (W / 2 - hw - Math.abs(c.x)) * 2 + c.z * 0.3 + (e === s ? 0 : 0.4) + now.decor.reduce((m, o) => m + (solidOn(o) && Math.abs(o.x - c.x) < hw + foot(o)[2] - 0.1 && Math.abs(o.z - c.z) < 2 ? 1.6 : 0), 0);
          if (v < best) (best = v), (q = c);
        }
    }
    if (q) now.decor.push(q), Fittings.sync(now.decor, api, now.T);
    ready(now.T, [...now.decor, now.bin]);
    return q;
  }

  /* ---------- small things ---------- */
  const dot = (k, c, p, s, b) => k.add(GEO.sph(6, 4), c, p, s, [0, 0, 0], b, 0.12);
  function clump(k, x, y, z, w = 0.5, m = 3, d = 0.15) {
    const G = GREENS[season],
      F = BLOOMS[season];
    for (let i = 0; i < m; i++) {
      const u = m > 1 ? i / (m - 1) - 0.5 : 0,
        s = 0.15 + (i % 2) * 0.035;
      k.add(GEO.sph(7, 5), G[i % 2], [x + u * w, y + s * 0.5, z + (i % 2 ? -0.03 : 0.04)], [s * 1.15, s, d]);
      dot(k, F[i % 3], [x + u * w + 0.05, y + s * 1.35, z + d * 0.55], 0.066);
      if (i < m - 1) dot(k, F[(i + 1) % 3], [x + (u + 0.5 / m) * w, y + s * 0.8, z + d + 0.02], 0.055);
    }
  }
  function pot(k, x, z, s = 1, c = '#c9764e', tall = 0) {
    k.push(x, 0, z, x, s);
    low(k, c, [0, 0.2, 0], 0.2, 0.4, 1.35, 10);
    low(k, mixc(c, '#ffffff', 0.2), [0, 0.4, 0], 0.29, 0.08, 1, 10);
    if (!tall) clump(k, 0, 0.46, 0, 0.3, 3, 0.22);
    else {
      // a little tree; lemons when the glasshouse is built
      const G = GREENS[season === 1 ? 2 : season];
      rod(k, WOOD, [[0, 0.4, 0], [0.03, 0.9, 0], [0, 1.25, 0]], 0.045, 5);
      for (let i = 0; i < 7; i++) k.add(GEO.sph(8, 6), G[i % 2], [Math.cos(i * 0.9) * 0.24, 1.35 + (i % 3) * 0.17, Math.sin(i * 0.9) * 0.22], [0.27, 0.24, 0.25]);
      for (let i = 0; i < 6; i++) dot(k, tall > 1 ? '#ffd83a' : BLOOMS[season][i % 3], [Math.cos(i * 1.1) * 0.42, 1.28 + (i % 3) * 0.2, Math.sin(i * 1.1) * 0.4], tall > 1 ? 0.085 : 0.07);
    }
    k.pop();
  }
  const cushion = (k, c, x, y, z, r = 0.3, h = 0.09) => k.add(GEO.sph(10, 6), c, [x, y, z], [r, h, r]);
  // a woven oval: scalloped edge, a band of leaves and a big flower in the middle. cols: edge, field, accent
  function rug(k, x, z, rx, rz, [edge, field, accent = edge]) {
    const flat = (c, a, b, p, w, d, y, ry = 0) => k.add(GEO.cyl(1, w > 0.5 ? 36 : w > 0.1 ? 14 : 9), c, [x + a, y, z + b], [w, 0.014, d], [0, ry, 0], 'lit', 0),
      m = Math.round((rx + rz) * 9),
      at = (q, f) => [Math.cos(f * TAU) * rx * q, Math.sin(f * TAU) * rz * q];
    for (let i = 0; i < m; i++) flat(i % 2 ? edge : mixc(edge, '#ffffff', 0.22), ...at(0.955, i / m), 0, 0.17, 0.17, 0.008);
    flat(edge, 0, 0, 0, rx * 0.96, rz * 0.96, 0.013);
    flat(field, 0, 0, 0, rx * 0.88, rz * 0.88, 0.018);
    flat(mixc(accent, field, 0.35), 0, 0, 0, rx * 0.82, rz * 0.82, 0.022);
    flat(field, 0, 0, 0, rx * 0.785, rz * 0.785, 0.026);
    const n = Math.round((rx + rz) * 4.4);
    for (let i = 0; i < n; i++) {
      const [a, b] = at(0.62, i / n),
        way = -Math.atan2(Math.cos((i / n) * TAU) * rz, -Math.sin((i / n) * TAU) * rx);
      if (i % 3 === 2) {
        for (let j = 0; j < 5; j++) flat(accent, a + Math.cos(j * 1.257) * 0.07, b + Math.sin(j * 1.257) * 0.07, 0, 0.055, 0.055, 0.032);
        flat('#ffe6a8', a, b, 0, 0.04, 0.04, 0.036);
      } else for (const s of [-1, 1]) flat(s > 0 ? '#8fae84' : '#a5bf94', a + Math.sin(way) * 0.0 + s * 0.045, b + s * 0.03, 0, 0.12, 0.045, 0.03, way + s * 0.6);
    }
    const q = Math.min(rx, rz) * 0.34;
    for (let i = 0; i < 8; i++) flat(i % 2 ? accent : mixc(accent, '#ffffff', 0.3), Math.cos(i * 0.785) * q * 0.62, Math.sin(i * 0.785) * q * 0.62, 0, q * 0.42, q * 0.24, 0.032 + (i % 2) * 0.003, -i * 0.785);
    flat('#ffe6a8', 0, 0, 0, q * 0.3, q * 0.3, 0.04);
  }
  function jar(k, x, y, z, c, s = 1) {
    low(k, c, [x, y + 0.13 * s, z], 0.1 * s, 0.24 * s, 1, 9);
    low(k, DARK, [x, y + 0.27 * s, z], 0.085 * s, 0.05 * s, 1, 9);
  }
  function cup(k, x, y, z, c) {
    low(k, c, [x, y + 0.08, z], 0.075, 0.15, 1.25, 9);
    k.lo(c, [x + 0.11, y + 0.08, z], 0.05, 0.08, 0.025, 0.012);
  }

  /* ---------- walls and floor ---------- */
  function floor(k, f) {
    Floors.lay(k, f, [-W / 2, -K, W / 2, D]);
    k.lo('#8a5a45', [0, -0.16, (D - K) / 2], W + 0.3, 0.16, D + K + 0.3, 0.04);
  }
  const H = 3.25,
    // the side walls sink towards us, so that nothing hides behind them
    fall = (z) => lerp(H, 0.62, smooth(0.12, 0.8, z / D));
  function motif(k, m, c, x, y, z, ry) {
    k.push(x, y, z, ry);
    if (m === 'dot') k.add(GEO.cyl(1, 10), c, [0, 0, 0.0], [0.055, 0.02, 0.055], FLAT, 'lit', 0);
    else if (m === 'leaf') for (const s of [-1, 1]) k.add(GEO.sph(6, 4), c, [s * 0.05, s * 0.03, 0], [0.085, 0.04, 0.012], [0, 0, s * 0.7], 'lit', 0);
    else if (m === 'bloom') {
      for (let i = 0; i < 5; i++) k.add(GEO.sph(6, 4), c, [Math.cos(i * 1.257) * 0.055, Math.sin(i * 1.257) * 0.055, 0], [0.042, 0.042, 0.014], [0, 0, 0], 'lit', 0);
      k.add(GEO.sph(6, 4), '#ffd24d', [0, 0, 0.01], [0.03, 0.03, 0.014], [0, 0, 0], 'lit', 0);
    } else if (m === 'fish') {
      k.add(GEO.sph(7, 5), c, [0, 0, 0], [0.09, 0.05, 0.014], [0, 0, 0], 'lit', 0);
      k.add(GEO.cone(3), c, [0.11, 0, 0], [0.05, 0.07, 0.014], [0, 0, Math.PI / 2], 'lit', 0);
    }
    k.pop();
  }
  // a block one metre wide and deep, a high at the back and e high at the front
  const sloped = (a, e) => {
    const g = new THREE.BoxGeometry(1, 1, 1),
      q = g.attributes.position;
    for (let i = 0; i < q.count; i++) q.setY(i, q.getY(i) < 0 ? 0 : q.getZ(i) < 0 ? a : e);
    return g;
  };
  function walls(k, p, doormat = true, bloom = true) {
    const T = 0.16,
      strip = 0.42,
      N = Math.round(W / strip),
      w = W / N,
      high = Papers.high(p), // the top of the panels, and the rail there
      rail = Papers.rail(p),
      foot = high + 0.06;
    // back
    k.push(0, 0, -K);
    k.lo(mixc(p.a, '#5a4048', 0.35), [0, H / 2, -T], W + 0.3, H, T, 0.03);
    for (let i = 0; i < N; i++) {
      const x = -W / 2 + w * (i + 0.5);
      k.x(i % 2 ? p.a : p.b, [x, foot + (H - foot) / 2, -0.045], w + 0.004, H - foot, 0.07, 0.004, [0, 0, 0], 'lit', 0.06);
      if (p.m) for (let j = 0; j < 4; j++) if ((i + j) % 2) motif(k, p.m, p.c, x, 1.42 + j * 0.46, 0.0, 0);
      k.push(x, 0, 0.04);
      Papers.panel(k, p, i, w, high, true);
      k.pop();
    }
    k.push(0, 0, -0.008);
    Papers.hang(k, p, Array.from({ length: N }, (_, i) => [-W / 2 + w * (i + 0.5), i, H, H]), w, high);
    k.pop();
    k.lo(mixc(p.wood, '#ffffff', 0.25), [0, rail, 0.02], W, 0.09, 0.2, 0.03);
    k.lo(mixc(p.wood, '#3a2430', 0.18), [0, 0.07, 0.05], W, 0.14, 0.08, 0.03);
    k.lo(WOOD, [0, H + 0.03, -0.06], W + 0.5, 0.17, 0.32, 0.06);
    k.pop();
    // sides, in strips that step down in one soft curve
    const M = Math.round((D + K) / strip),
      d = (D + K) / M;
    for (const s of [-1, 1]) {
      const X = s * (W / 2 + 0.05),
        ry = -s * Math.PI * 0.5,
        cap = [],
        S = [];
      for (let i = 0; i < M; i++) {
        const z = d * (i + 0.5) - K,
          h = fall(z),
          a = fall(z - d / 2), // the top of a strip slopes with the rail, so that no corner looks out of it
          e = fall(z + d / 2),
          b = Math.min(high, e + 0.05),
          y = Math.min(high, e - 0.05); // where the paper begins: behind the panels, and never above the rail
        if (a > foot) k.add(sloped(a - y, e - y), i % 2 ? p.a : p.b, [X, y, z], [0.1, 1, d + 0.004], [0, 0, 0], 'lit', 0.06);
        if (p.m) for (let j = 0; j < 4; j++) if ((i + j) % 2 && 1.42 + j * 0.46 < h - 0.16) motif(k, p.m, p.c, X - s * 0.055, 1.42 + j * 0.46, z, ry);
        if (a > foot) S.push(s > 0 ? [z, i, a, e] : [-z, M + (M % 2) - i, e, a]); // counted from left to right, so that a picture can go on in the next strip
        k.push(X - s * 0.09, 0, z, ry);
        Papers.panel(k, p, i, d, b, e > Papers.peak(p)); // shaped only where the wall is high enough
        k.pop();
        k.add(sloped(a, e), mixc(p.a, '#5a4048', 0.35), [X + s * 0.11, 0, z], [0.12, 1, d + 0.004]);
      }
      k.push(X - s * 0.052, 0, 0, ry);
      Papers.hang(k, p, S, d, high);
      k.pop();
      if (K) cap.push([X + s * 0.05, H + 0.03, -K]);
      for (let i = 0; i <= 16; i++) cap.push([X + s * 0.05, fall((D * i) / 16) + 0.03, (D * i) / 16]);
      rod(k, WOOD, cap, 0.13, 7);
      let end = K; // the rail ends just under the sinking one
      while (end < D + K && fall(end - K) > rail + 0.15) end += 0.05;
      k.lo(mixc(p.wood, '#ffffff', 0.25), [X - s * 0.04, rail, end / 2 - K], 0.2, 0.09, end, 0.03);
    }
    // low front wall with a gate, and two lantern posts
    for (const s of [-1, 1]) {
      const L = W / 2 - 1.05;
      k.lo(mixc(p.wood, '#ffffff', 0.08), [s * (1.05 + L / 2), 0.27, D + 0.02], L + 0.15, 0.54, 0.17, 0.05);
      k.lo(WOOD, [s * (1.05 + L / 2), 0.57, D + 0.02], L + 0.25, 0.1, 0.27, 0.04);
      low(k, WOOD, [s * 1.05, 0.5, D + 0.02], 0.11, 1, 0.9, 8);
      low(k, '#ffd27a', [s * 1.05, 1.13, D + 0.02], 0.12, 0.26, 1.1, 8, [0, 0, 0], 'glow', 0.1);
      low(k, '#4a5568', [s * 1.05, 1.31, D + 0.02], 0.17, 0.1, 0.3, 8);
      lamps.push([s * 1.05, 1.13, D]);
      // flowers along the top of it
      if (bloom) for (let i = 0; i < Math.round(L / 1.5); i++) clump(k, s * (1.7 + i * 1.5), 0.64, D + 0.02, 0.55, 3, 0.13);
    }
    if (doormat) k.lo('#c97a5c', [0, 0.0, D + 0.62], 1.7, 0.06, 0.85, 0.03), k.lo('#f3dcae', [0, 0.02, D + 0.62], 1.4, 0.05, 0.6, 0.03);
  }
  /* ---------- the kitchen ---------- */
  // the stoves, from the dented one you start with to the one lit by fireflies (UPGRADES in data.js)
  function kitchen(k, own, told, { bench: style, known = 2, pans = 0 }) {
    const { w, z, d, top } = COUNTER;
    Counters.piece(k, style, { from: -w, to: w, z, d, top, n: Math.round(w * 1.9), role: 'pass' });
    // the pass: a slate in the middle where plates wait
    k.lo('#7a8794', [-0.25, top + 0.03, z], 3.24, 0.05, d * 2 - 0.14, 0.03);
    // to the left the sink, to the right flour and whatever is being found out (study.js), the tip jar at the very end
    if (grown(own)) {
      const sx = -w + (size ? 0.55 : 0.36); // the smallest counter has everything a little closer together
      low(k, '#e8f2f2', [sx, top, z], 0.32, 0.05, 1, 18);
      low(k, '#a9c6cc', [sx, top + 0.012, z], 0.26, 0.05, 1, 18);
      rod(k, '#e8b04a', [[sx, top, z - 0.36], [sx, top + 0.32, z - 0.36], [sx, top + 0.32, z - 0.14]], 0.03, 6);
      low(k, CREAM, [w - 0.62, top + 0.15, z - 0.12], 0.15, 0.3, 0.9, 10);
    }
    // everything on the wall is counted from the wall
    k.push(0, 0, -K);
    Counters.shelf(k, known, pans, { cup, jar });
    if (own.hearth) iron(k);
    // the menu; what is written on it changes with yours (menu)
    k.push(...BOARD());
    Counters.board(k);
    k.pop();
    k.pop();
    if (told.bram >= 4) {
      k.push(W / 2 - 0.5, 0, 3.2);
      rod(k, WOOD, [[0, 0, 0], [0, 1.7, 0], [-0.4, 1.75, 0]], 0.06, 6);
      k.lathe('#ffd24d', [[0.22, 0], [0.18, 0.06], [0.13, 0.26], [0.04, 0.33], [0, 0.34]], [-0.36, 1.32, 0]);
      k.pop();
    }
  }
  const BOARD = () => [W / 2 - 0.98, 2.03, 0.1];
  // an old iron stove that keeps the room warm, and a basket of logs
  function iron(k) {
    k.push(-W / 2 + 0.98, 0, 0.72);
    low(k, '#4b5160', [0, 0.5, 0], 0.46, 0.92, 0.9, 14);
    low(k, '#2f3442', [0, 0.98, 0], 0.5, 0.08, 1, 14);
    low(k, '#2f3442', [0, 0.05, 0], 0.5, 0.08, 1, 14);
    k.lo('#2f3442', [0, 0.52, 0.41], 0.44, 0.42, 0.08, 0.04);
    k.lo('#ff9a4c', [0, 0.52, 0.45], 0.34, 0.3, 0.06, 0.03, [0, 0, 0], 'glow', 0);
    for (const x of [-0.08, 0.08]) k.lo('#2f3442', [x, 0.52, 0.485], 0.025, 0.32, 0.02, 0.01);
    for (const [x, y, r] of [[-0.12, 1.06, 0.4], [0.1, 1.06, 0.1], [0, 1.18, 0.25]]) low(k, WOOD, [x, y, 0.08], 0.075, 0.42, 1, 8, [Math.PI / 2, 0, r]);
    rod(k, '#4b5160', [[-0.2, 0.9, -0.36], [-0.2, H + 0.6, -0.42]], 0.12, 8);
    k.pop();
  }
  // pendant lamps on long cords; only their shades are low enough to see
  function lampsUp(k) {
    const row = size > 2 ? [4.9, 8.8] : size ? [5.6] : [5];
    for (const z of row)
      for (const x of size > 1 ? [-3.4, 0, 3.4] : [-1.9, 1.9]) lamps.push([x, 2.6, z]);
  }
  function decor(k, own) {
    if (own.lanterns) {
      const C = ['#ff8b7a', '#ffd24d', '#7fd8c8', '#ff9fbd'];
      for (const s of [-1, 1]) {
        const P = [],
          m = 7;
        for (let i = 0; i <= m; i++) {
          const z = 0.2 - K + (i / m) * (D * 0.52 + K),
            x = s * (W / 2 - 0.16);
          P.push([x, Math.min(fall(z) + 0.05, H) - 0.12 - Math.sin((i / m) * Math.PI) * 0.22, z]);
          if (i && i < m) {
            const p = P[i];
            k.add(GEO.sph(8, 6), C[i % 4], [p[0], p[1] - 0.16, p[2]], [0.13, 0.16, 0.13], [0, 0, 0], 'glow', 0.12);
            low(k, '#7a4c50', [p[0], p[1] - 0.01, p[2]], 0.065, 0.05, 1, 6);
            lamps.push([p[0], p[1] - 0.16, p[2]]);
          }
        }
        rod(k, '#5c4450', P, 0.016, 4);
      }
    }
    if (own.gram) {
      k.push(-W / 2 + 0.62, 0, 3.6, 0.75);
      low(k, WOOD, [0, 0.36, 0], 0.32, 0.72, 0.8, 9);
      k.lo('#8c5a44', [0, 0.82, 0], 0.54, 0.22, 0.48, 0.04);
      low(k, '#3a3440', [0, 0.95, 0], 0.2, 0.03, 1, 14);
      rod(k, '#e8b04a', [[0.16, 0.92, -0.16], [0.16, 1.32, -0.24], [0.02, 1.48, -0.06], [-0.1, 1.54, 0.2], [-0.2, 1.6, 0.46]], [0.03, 0.04, 0.06, 0.15, 0.36], 12);
      low(k, '#8a5a34', [-0.2, 1.602, 0.47], 0.28, 0.02, 1, 12, [1.42, -0.3, 0]);
      k.pop();
    }
    if (own.roof) {
      // baskets of green hang from the beam
      k.push(0, 0, -K);
      for (const x of [-W * 0.42, -W * 0.2, W * 0.2, W * 0.42]) {
        rod(k, '#8c5a44', [[x, H, 0.35], [x, H - 0.3, 0.35]], 0.015, 4);
        low(k, WOOD, [x, H - 0.42, 0.35], 0.16, 0.2, 1.4, 9);
        clump(k, x, H - 0.34, 0.35, 0.36, 4, 0.2);
        for (const q of [-0.18, 0.02, 0.2]) rod(k, GREENS[season][0], [[x + q, H - 0.36, 0.5], [x + q * 1.3, H - 0.72 - Math.abs(q), 0.54]], [0.05, 0.02], 5);
      }
      k.pop();
    }
    if (own.jetty) {
      // a ship in full sail on a shelf over the menu
      k.push(W / 2 - 0.98, 2.88, 0.24 - K, 0.1);
      k.lo(WOOD, [0, -0.06, 0], 1, 0.06, 0.34, 0.02);
      k.add(GEO.sph(9, 6), '#b5674f', [0, 0.09, 0], [0.32, 0.1, 0.1]);
      rod(k, DARK, [[0, 0.1, 0], [0, 0.42, 0]], 0.014, 4);
      k.shape(CREAM, [[0.02, 0], [0.24, 0.02], [0.02, 0.28]], 0.02, [0, 0.12, 0]);
      k.shape('#ee6c58', [[-0.02, 0], [-0.2, 0.02], [-0.02, 0.22]], 0.02, [0, 0.12, 0]);
      k.pop();
    }
    if (own.tower) {
      // the first steps of a stair to the tearoom above
      const x = W / 2 - 0.62;
      for (let i = 0; i < 6; i++) k.lo(vary('#c98f66', (i * 0.4) % 1, 0.4), [x, 0.13 + i * 0.25, 5.6 - i * 0.42], 1.05, 0.26 + i * 0.02, 0.5, 0.04);
      rod(k, WOOD, [[x - 0.52, 0, 5.8], [x - 0.52, 1, 5.75], [x - 0.52, 2.4, 3.4]], 0.05, 6);
    }
  }
  const light = (W3, list = Fittings.panes(all)) => Outlook.light(W3.ku, W3.night || 0, list);

  // Along the back wall stands the bench: a window there is flat, or its flowers and curtains would reach over what you cook with.
  // So is any window with furniture against the wall below it. L: what else is there, w: how wide that room is.
  const under = (p, L, w) => {
    const h = Decor.BY[p.id].w / 2;
    return L.some((o) => {
      if (o === p || !solidOn(o)) return false;
      const [x, z, a, b] = foot(o);
      return p.r ? Math.abs(z - p.z) < h + b && w / 2 - a - (p.r === 1 ? -x : x) < 0.42 : Math.abs(x - p.x) < h + a && z - b < 0.42;
    });
  };
  const thin = (p, L = parts.length ? parts : now.decor) => (onWall(p) && Decor.BY[p.id].window && (!p.r || under(p, L, W)) ? 0.3 : 1);
  // puts the mesh of a table or a piece where it belongs
  function place(g, p) {
    if (Fittings.on(p)) return Fittings.put(g, p, parts.length ? parts : now.decor, api);
    const wall = onWall(p);
    g.position.set(wall && p.r ? (p.r === 1 ? -W / 2 : W / 2) : p.x, wall ? hang(p) || 1.7 : onRug(p) ? 0.004 : 0, wall && !p.r ? -K : p.z);
    g.rotation.y = ((p.r || 0) * Math.PI) / 2;
    if (wall) lean(g, p, g.position.y);
    g.scale.z = thin(p);
  }

  // the terrace: boards, and a rope along both sides
  function boards(k) {
    const r = rng(11),
      n = 11,
      d = (YARD.to - 0.2) / n;
    for (let j = 0; j < n; j++)
      for (let x = -YARD.w - 0.1; x < YARD.w; ) {
        const L = Math.min(YARD.w + 0.1 - x, 1.8 + r() * 1.8);
        k.lo(mixc('#dcae7e', '#c08a62', r()), [x + L / 2, -0.05, D + 0.2 + (j + 0.5) * d], L - 0.02, 0.1, d - 0.02, 0.025, [0, 0, 0], 'lit', 0);
        x += L;
      }
    k.lo('#8a5a45', [0, -0.15, D + 0.2 + (YARD.to - 0.2) / 2], YARD.w * 2 + 0.1, 0.12, YARD.to - 0.25, 0.04);
    for (const s of [-1, 1]) {
      const P = [],
        x = s * (YARD.w + 0.16);
      for (const z of [0.45, 1.75, 3.05, 4.35]) {
        low(k, '#8c5a44', [x, 0.3, D + z], 0.075, 0.72, 0.9, 7);
        dot(k, CREAM, [x, 0.7, D + z], 0.1);
        if (P.length) P.push([x, 0.36, D + z - 0.65]);
        P.push([x, 0.58, D + z]);
      }
      rod(k, '#f3e2c4', P, 0.03, 5);
    }
  }

  /* ---------- light and shade: roomlight.js ---------- */
  function shine(g, own, loose) {
    // under every table and chair, and under whatever else stands on the floor
    const under = (n) => [n > 1 ? [0, 0, Furnish.PLAN(n).w - 0.12, 0.42, 0.42, 0.42] : [0, 0, 0.55, 0.55, 0.34, 0.44, 1], ...Furnish.PLAN(n).seats.map(({ chair: [x, z] }) => [x, z, 0.21, 0.21, 0.17, 0.42])],
      thing = (p) => (!solidOn(p) ? [] : [RoomLight.foot(Decor.BY[p.id])]),
      L = [];
    if (loose) for (const p of parts) (L.length = 0), L.push(...(p.id ? thing(p) : under(p.n))), L.length && p.g.add(RoomLight.shade(L));
    L.length = 0;
    if (!loose) {
      for (const { x, z, n = 1, r } of now.T) for (const [a, b, w, d, ...q] of under(n)) L.push([...offset(x, z, a, b, r), ...(r % 2 ? [d, w] : [w, d]), ...q]);
      for (const p of now.decor)
        for (const [, , a, b, ...q] of thing(p)) L.push([p.x, p.z, ...(p.r % 2 ? [b, a] : [a, b]), ...q]);
    }
    const { w, z, d } = COUNTER,
      far = (D - K) / 2;
    L.push(
      [0, z + 0.04, w - 0.02, d - 0.06, 0.34, 0.5],
      ...(own.hearth ? [[-W / 2 + 0.98, 0.72 - K, 0.42, 0.42, 0.3, 0.55, 1]] : []),
      ...(now.bin && !parts.length ? [[now.bin.x, now.bin.z, 0.22, 0.22, 0.18, 0.45, 1]] : []),
      // where floor and walls meet
      ...[-1, 1].map((s) => [s * (W / 2 + 0.1), far, 0.08, (D + K) / 2, 0.55, 0.42]),
      ...[-1, 1].map((s) => [(s * (W / 2 + 1.1)) / 2, D + 0.05, (W / 2 - 1.1) / 2, 0.1, 0.34, 0.34]),
      [-W / 2 + 0.4, -K, 0.9, 0.1, 0.5, 0.35],
    );
    if (own.gram) L.push([-W / 2 + 0.62, 3.6, 0.27, 0.27, 0.2, 0.42, 1]);
    if (own.tower) L.push([W / 2 - 0.62, 4.5, 0.46, 1.25, 0.26, 0.45]);
    g.add(RoomLight.shade(L));
    // windows in the side walls, and more of them where the walls sink away before us
    const R = [];
    for (const s of [-1, 1]) {
      for (const p of now.decor) if (p.r === (s < 0 ? 1 : 3) && Decor.BY[p.id].window) R.push([s * (W / 2 - 0.05), 1.95, p.z, 1, 0.5, 0.62, s, 1]);
      for (const z of size > 1 ? [0.44, 0.63, 0.82] : [0.5, 0.78]) R.push([s * (W / 2 - 0.05), 1.95, D * z, 1, 0.72, 0.85, s]);
      R.push([s * W * 0.27, 1.95, D, 0, 0.72, 0.85, 1]);
    }
    g.add(RoomLight.rays(R));
    // what burns: candles, lanterns, the lamps over the tables and the bench, the iron stove
    const hot = -W / 2 + 0.98;
    // a round of warm light about every table, and before the stove
    const warm = (loose ? [] : now.T).map((p) => [...offset(p.x, p.z, 0, 0.15, p.r), ...(p.r % 2 ? [1.5, 1.75] : [1.75, 1.5]), 0.16, 0.62, 0.02]);
    if (own.hearth) warm.push([hot + 0.05, 1.75 - K, 1.25, 1.1, 0.22, 0.85, 0.12]);
    if (warm.length) g.add(RoomLight.pools(warm));
    g.add(RoomLight.halos([...(own.hearth ? [[hot, 0.52, 1.24 - K, 1.3, 0.35]] : []), ...lamps.filter((p) => p[1] < 2.6).map(([x, y, z]) => [x, y, z, y < 1 ? 0.62 : 0.8])]));
    const over = [];
    for (let i = 0, m = size + 2; i < m; i++) over.push([BENCH.from + ((i + 0.5) * (BENCH.to - BENCH.from)) / m, 2.2, 0.75 - K, 2.6, 1.1]);
    RoomLight.lamps([...(own.hearth ? [[hot, 0.8, 1.2 - K, 2.2, 0.9]] : []), ...over, ...lamps.map(([x, y, z]) => (y < 1 ? [x, y + 0.1, z, 1.8, 0.75] : y < 2.6 ? [x, y, z, 1.5, 0.35] : [x, y, z, 3.8, 0.8]))], OX, -K - 2);
  }

  /* ---------- everything together ---------- */
  function* build(W3, scene, o) {
    [W, D] = SIZES[[1, 2, 3].filter((i) => o.own['room' + (i + 1)]).length];
    stretch([1, 2, 3].filter((i) => o.own['room' + (i + 1)]).length, o.bar || []);
    style = o.bench;
    const { own, told = {}, cloth, wall, floor: fl } = o,
      { T, decor: mine } = (now = settle(...(was = [own, o.tables, o.places, o.decor, o.seats])));
    season = o.season || 0;
    size = [1, 2, 3].filter((i) => own['room' + (i + 1)]).length;
    [W, D] = SIZES[size];
    n = o.tables;
    lamps = [];
    live = [];
    parts = [];
    const tops = [], ornaments = [],
      legs = []; // the chairs of each table
    const g = new THREE.Group(),
      k = new Kit();
    floor(k, fl);
    walls(k, wall, false, own.boxes || own.rug0); // the mat is a piece of its own here
    kitchen(k, own, told, o);
    decor(k, own);
    lampsUp(k);
    yield;
    mat = null;
    if (own.rug0 && (o.loose || !mine.some(bigRug))) { // yours instead
      const r = o.loose ? new Kit() : k;
      if (size > 0) rug(r, 0, 5.9, size > 1 ? 2.9 : 2.3, size > 1 ? 1.9 : 1.6, ['#5f9f9b', '#fbeed3', '#e58f7b']);
      else rug(r, 0, 5.7, 1.9, 1.35, ['#5f9f9b', '#fbeed3', '#e58f7b']);
      if (o.loose) {
        g.add((mat = r.mesh('dry')));
        mat.visible = !mine.some(bigRug);
      }
    }
    // while decorating everything gets a mesh of its own, otherwise it all melts into the room
    for (let i = 0; i < n; i++) {
      const { x, z, n: many, r = 0 } = T[i],
        own = o.loose ? new Kit() : k;
      own.push(o.loose ? 0 : x, 0, o.loose ? 0 : z, o.loose ? 0 : r * Math.PI / 2);
      const count = () => Object.fromEntries(Object.entries(own.b).map(([q, B]) => [q, B.p.length / 3])),
        from = count();
      let to;
      const ornament = !o.loose && mine.find((p) => p.s === '@' + i && Fittings.on(p));
      Furnish.table(own, { set: o.set, chair: o.chair, n: many, season, mark() {
        // Include the centrepiece in the very same vertex range as the tabletop.
        // It moves with friends or a nudge, without another draw call.
        if (ornament) {
          const at = Fittings.slots(T[i])[0], start = own.b.lit.p.length / 3;
          own.push(...at);
          Decor.MAKE[ornament.id](own, season);
          own.pop();
          if (Decor.LIVE[ornament.id]) ornaments.push({ ornament, start });
        }
        to = count();
      } });
      if (!o.loose) tops.push(Object.keys(to).filter((q) => to[q] > (from[q] || 0)).map((q) => ({ mesh: q, n: from[q] || 0, end: to[q] })));
      const all = count();
      if (!o.loose) legs.push(Object.keys(all).filter((q) => all[q] > (to[q] || 0)).map((q) => ({ mesh: q, n: to[q] || 0, end: all[q] })));
      own.pop();
      if(!o.loose&&o.tint?.['table'+i])for(const [name,B] of Object.entries(own.b))Decor.stain(B.c,(from[name]||0)*3,o.tint['table'+i]);
      if (o.loose) {
        const m = new THREE.Group();
        m.add(own.mesh('dry'));
        parts.push({ table: i, x, z, r, n: many, g: m });
        Decor.finish(parts.at(-1),o.tint||{});
      }
      const [lx, lz] = offset(x, z, many > 1 ? 0 : -0.4, -0.28, r);
      lamps.push([lx, 0.92, lz]);
    }
    for (const p of mine) {
      if (!o.loose && Fittings.tableTop(p)) continue;
      const m = new THREE.Group();
      if (o.loose) {
        m.add(Decor.model(p.id, season, live));
        parts.push({ ...p, g: m });
        Decor.finish(parts.at(-1),o.tint||{});
      } else if(Decor.finishKey(p)&&o.tint?.[p.id]){
        place(m,p);m.add(Decor.model(p.id,season,live));Decor.finish({...p,g:m},o.tint);g.add(m);
      } else {
        place(m, p);
        const dry = o.dry?.(p.id);
        if (dry) m.add(Decor.wilt(Decor.model(p.id, season, []), dry)); // a mesh of its own, drooping
        else {
          k.push(m.position.x, m.position.y, m.position.z, m.rotation.y).push(0, 0, 0, 0, 1, m.rotation.x);
          k.m.scale(new THREE.Vector3(1, 1, thin(p, mine)));
          Decor.MAKE[p.id](k, season);
          k.pop().pop();
        }
        Decor.alive(p.id, m, live);
        if (m.children.length) g.add(m);
      }
    }
    if (o.loose) {
      const m = new THREE.Group(), can = binMesh();
      can.heap.visible = false;
      m.add(can);
      parts.push({ ...now.bin, g: m });
    }
    for (const p of parts) place(p.g, p), g.add(p.g);
    yield;
    shine(g, own, o.loose);
    if (own.terrace) boards(k);
    const around = { W, D: D + K, season, yard: own.terrace ? YARD.to : 0 };
    yield* Outlook.grow('cafe', around);
    const green = Outlook.around('cafe', around, live);
    green.position.z = -K; // it begins at the back wall
    yield;
    const whole = k.mesh('dry'),
      names = Object.keys(k.b);
    for (const L of [...tops, ...legs]) for (const q of L) q.mesh = whole.children[names.indexOf(q.mesh)];
    // A moving detail (a tiny paw, the fish in a bowl) follows a vertex
    // on its own base, even while the joined tables slide.
    for (const { ornament, start } of ornaments) {
      const attr = whole.children[names.indexOf('lit')].geometry.attributes.position;
      const m = new THREE.Group(), at = Fittings.spotOf(ornament, T, api);
      m.position.set(at[0], at[1], at[2]);
      m.rotation.y = at[3];
      const delta = m.position.clone().sub(new THREE.Vector3().fromBufferAttribute(attr, start));
      live.push([m, (node) => node.position.fromBufferAttribute(attr, start).add(delta)]);
      Decor.alive(ornament.id, m, live);
      g.add(m);
    }
    g.add(green, whole);
    g.position.x = OX;
    scene.add(g);
    all = g;
    api.tops = o.loose ? null : tops; // which corners of the room are whose table (shove.js)
    api.legs = o.loose ? null : legs; // and whose chairs (together.js)
    units = []; // the old ones went with the old room
    row = null;
    const text = Counters.writing();
    text.position.set(BOARD()[0], BOARD()[1], BOARD()[2] - K + 0.042);
    g.add(text);
    kits(o.bar || [], o.tint);
    api.w = W;
    api.d = D;
    api.far = base.far;
    light(W3);
    return g;
  }

  // floor, walls and hedges of another room, for nest.js
  function shell(k, who, o) {
    const mine = [W, D, season, lamps];
    [W, D, season, lamps] = [o.w, o.d, o.season, []];
    K = 0;
    floor(k, o.floor);
    walls(k, o.wall);
    const g = Outlook.around(who, { W, D, season }, o.live || []);
    [W, D, season, lamps] = mine;
    K = BACK;
    return g;
  }

  /* ---------- what stands on the counter ---------- */
  // bar: an id for each place, or nothing there; tint: the colours you chose. Only what has changed is made anew.
  let row = null, // the bench itself, as long as what stands on it
    style = 'crates';
  function furnish() {
    if (row?.n === BENCH.n && row.g.parent === all) return;
    if (row) row.g.removeFromParent(), row.g.traverse((q) => q.isMesh && q.geometry.dispose());
    const k = new Kit(),
      { from, to, n, z, d, top } = BENCH,
      bw = to - from;
    Counters.piece(k, style, { from, to, z, d, top, n, role: 'bench' });
    // tiles behind it
    if (style !== 'crates') for (let i = 0, m = Math.round(bw / 0.3); i < m; i++) k.lo(i % 2 ? '#d9efe9' : '#bfe0da', [from + ((i + 0.5) * bw) / m, 1.2, 0.03 - K], bw / m - 0.015, 0.26, 0.05, 0.015);
    row = { n, g: k.mesh('dry') };
    row.g.add(RoomLight.shade([[(from + to) / 2, z, bw / 2, d - 0.06, 0.34, 0.5]]));
    all.add(row.g);
    way = null;
  }
  function kits(bar, tint = {}) {
    if (!all) return;
    stretch(size, bar);
    furnish();
    for (let i = 0; i < Math.max(units.length, BENCH.n); i++) {
      let u = units[i];
      const id = i < BENCH.n ? bar[i] || '' : null,
        c = (id && tint[id]) || '';
      if (u && u.id === id && u.tint === c && u.g.parent === all) continue;
      // it may only have moved along
      const at = u && id ? units.findIndex((q, j) => j > i && q && q.id === id && q.tint === c && q.g.parent === all) : -1;
      if (at > 0) {
        [units[i], units[at]] = [units[at], u];
        continue;
      }
      u?.gone();
      if (id === null) {
        units.length = i;
        break;
      }
      units[i] = u = id ? Kitchen.unit(id, c) : bare(); // an empty place stays bare until you buy something for it
      u.id = id;
      u.tint = c;
      u.g.position.set(RING(i)[0], BENCH.top, BENCH.z);
      sized(u);
      all.add(u.g);
    }
    // when the bench grew, everything on it moved along; while you decorate it glides there by itself
    units.forEach((u, i) => ((u.home = RING(i)[0]), parts.length || (u.g.position.x = u.home)));
  }
  // As big as it is right now, with its back clear of the wall: small things stand in the middle of the bench, deep ones are a little less deep.
  const DEEP = { icer: 0.86, coffee: 0.86 };
  function sized(u, by = 1) {
    if (!(u.size > 1)) return;
    const big = (u.big || 1) * by,
      deep = DEEP[u.id.replace(/\d+$/, '')];
    u.g.scale.set(u.size * big, u.size * big, u.size * big * (deep || 1));
    u.g.position.z = BENCH.z + (deep ? 0.04 + 0.3 * (big - 1) : 0.19 + 0.42 * (big - 1));
  }
  const bare = () => {
    const g = new THREE.Group();
    return { g, gone: () => g.removeFromParent() };
  };
  // P: what each of them is making, [{ dish, k: 0..1 raw to golden, flip: seconds since it was turned, burnt }] or null. How that looks: kitchen.js, cooking.js
  function hob(P, t, dt) {
    units.forEach((u, i) => {
      const p = P[i] || null;
      if (!u.start) return;
      if (u.size > 1 && dt > 0) {
        // what is at work swells a little, and more at its big moment, so that you see it well
        const to = !p ? 1 : p.flip !== undefined ? (p.flip < 1.1 ? 1.32 : 1.12) : p.k > 0.42 && p.k < 0.86 ? 1.24 : 1.12;
        u.big = lerp(u.big || 1, to, 1 - Math.exp(-dt * 9));
        sized(u);
      }
      if (u.dish && (!p || u.dish !== p.dish)) u.stop();
      if (!p) return;
      if (!u.dish) u.start(p.dish);
      u.move({ ...p, t: t + i }, dt);
    });
  }
  /* plates that wait on the slate */
  const plates = [];
  function pass(L) {
    for (let i = 0; i < 4; i++) {
      const c = L[i];
      if (plates[i]?.of !== c) {
        if (plates[i]) World.scene.remove(plates[i].f);
        plates[i] = null;
        if (c) {
          const f = food3(c.dish),
            [x, z] = PASS(i);
          f.position.set(OX + x, COUNTER.top + 0.07, z);
          f.scale.setScalar(0.92); // as in your hands
          World.scene.add(f);
          plates[i] = { of: c, f };
        }
      }
    }
  }

  /* ---------- dirt ---------- */
  // on a table: an empty plate, crumbs and a ring of tea; on the floor: a splash or muddy feet
  const soil = new Map();
  const KINDS = ['#b98a5a', '#c96a7a', '#8a6a4a', '#7fae72'];
  function dirt(L) {
    for (const [d, g] of soil)
      if (!L.includes(d)) {
        World.scene.remove(g);
        g.traverse((o) => o.isMesh && o.geometry.dispose());
        soil.delete(d);
      }
    for (const d of L) {
      let g = soil.get(d);
      if (!g) {
        const k = new Kit(),
          r = rng(d.id * 31 + 7),
          c = KINDS[d.id % 4];
        if (d.tb !== undefined) {
          low(k, CREAM, [0.1, 0.03, 0.12], 0.25, 0.04, 1.15, 16);
          low(k, '#e8d3a8', [0.1, 0.055, 0.12], 0.17, 0.02, 1, 14);
          k.lo('#cfd9de', [0.42, 0.03, 0.16], 0.05, 0.03, 0.32, 0.015, [0, 0.5, 0]);
          for (let i = 0; i < 9; i++) dot(k, i % 3 ? '#c98f56' : c, [(r() - 0.5) * 1.0, 0.03, (r() - 0.4) * 0.9], 0.03 + r() * 0.035);
          k.add(GEO.cyl(1, 14), c, [-0.26, 0.01, 0.24], [0.2, 0.012, 0.15], [0, 0, 0], 'lit', 0);
        } else {
          const flat = (c, x, z, w, d, y = 0.012, ry = 0) => k.add(GEO.cyl(1, 14), c, [x, y, z], [w, 0.01, d], [0, ry, 0], 'lit', 0),
            what = d.kind ?? d.id % 4;
          if (what === 0) {
            // spilled tea and the cup it was in
            for (let i = 0; i < 5; i++) flat('#c98a4e', (r() - 0.5) * 0.5, (r() - 0.5) * 0.34, 0.14 + r() * 0.16, 0.1 + r() * 0.1, 0.012 + i * 0.002);
            flat('#e0aa6c', -0.04, 0.02, 0.14, 0.09, 0.026);
            low(k, CREAM, [0.3, 0.1, -0.1], 0.09, 0.17, 1.25, 12, [0, 0.4, Math.PI / 2 - 0.15]);
          } else if (what === 1) {
            // little muddy feet
            for (let i = 0; i < 5; i++) {
              const x = -0.44 + i * 0.22,
                z = i % 2 ? 0.1 : -0.1;
              flat('#8a6a4a', x, z, 0.085, 0.065);
              for (let j = -1; j < 2; j++) flat('#8a6a4a', x + 0.105, z + j * 0.055, 0.03, 0.024);
            }
          } else if (what === 2) {
            // crumbs and a crumpled napkin
            for (let i = 0; i < 16; i++) dot(k, ['#d9a866', '#b98a5a', '#ecc88e'][i % 3], [(r() - 0.5) * 0.95, 0.025, (r() - 0.5) * 0.7], 0.022 + r() * 0.035);
            for (let i = 0; i < 4; i++) k.add(GEO.sph(5, 4), i % 2 ? '#ffffff' : '#ffe3e0', [0.16 + r() * 0.1, 0.07, -0.05 + r() * 0.1], [0.1, 0.075, 0.09], [r(), r(), 0]);
          } else {
            // jam, and the toast face down
            for (let i = 0; i < 6; i++) flat('#d2506a', (r() - 0.5) * 0.55, (r() - 0.5) * 0.4, 0.07 + r() * 0.13, 0.06 + r() * 0.1, 0.012 + i * 0.002);
            k.lo('#e0a45e', [0.05, 0.05, 0.02], 0.28, 0.06, 0.26, 0.04, [0.05, 0.5, 0.08]);
          }
        }
        g = k.mesh('folk', false);
        g.position.set(d.x, d.tb !== undefined ? 0.82 : 0.05, d.z);
        World.scene.add(g);
        soil.set(d, g);
      }
      const s = 1 - 0.65 * d.k;
      g.scale.set(s, 1, s);
      g.position.z = d.z; // on a table that is being pushed about
    }
  }
  /* ---------- the movable cafe bin ---------- */
  let bin = null,
    bag = null,
    binPop = 0;
  const BIN = () => [OX + now.bin.x, now.bin.z];
  const binApproach = () => binStep || approachBin(now.bin) || collide(...BIN());
  function binMesh() {
    const g = new THREE.Group(),
      k = new Kit(),
      lid = new THREE.Group(),
      q = new Kit(),
      h = new Kit();
    k.lathe('#7fb9b3', [[0, 0], [0.22, 0], [0.235, 0.04], [0.265, 0.62], [0.275, 0.66], [0.25, 0.66], [0.23, 0.3], [0, 0.28]], [0, 0, 0]);
    for (const y of [0.12, 0.52]) low(k, '#e8b04a', [0, y, 0], 0.262 - (y < 0.3 ? 0.022 : 0), 0.035, 1.02, 20);
    k.lo('#e8b04a', [0, 0.05, 0.27], 0.13, 0.03, 0.12, 0.012);
    for (const s of [-1, 1]) dot(k, '#35505a', [s * 0.07, 0.36, 0.255], [0.022, 0.03, 0.015]);
    rod(k, '#35505a', [[-0.035, 0.3, 0.262], [0, 0.285, 0.265], [0.035, 0.3, 0.262]], 0.009, 5);
    const r = rng(12),
      C = ['#ffffff', '#f2c46b', '#e58f7b', '#d9a866', '#9fc58a', '#cfd9de'];
    for (let i = 0; i < 15; i++) {
      const a = r() * TAU,
        u = Math.sqrt(r()) * 0.17;
      i % 3 ? h.add(GEO.sph(6, 5), C[i % 6], [Math.cos(a) * u, (0.17 - u) * 0.7, Math.sin(a) * u], [0.075, 0.06, 0.07], [r(), r(), 0]) : h.lo(C[i % 6], [Math.cos(a) * u, (0.2 - u) * 0.7, Math.sin(a) * u], 0.12, 0.03, 0.09, 0.01, [r(), r() * 3, r()]);
    }
    q.add(GEO.sph(18, 8), '#6aa8a2', [0, 0, 0.27], [0.285, 0.11, 0.285]);
    dot(q, '#e8b04a', [0, 0.12, 0.27], 0.04);
    lid.add(q.mesh('dry'));
    lid.position.set(0, 0.67, -0.27);
    g.add(k.mesh('dry'), (g.heap = h.mesh('folk', false)), lid);
    g.lid = lid;
    return g;
  }
  // full: 0 empty to 1; at: where the bag is while somebody carries it, or null
  function rubbish(full, at, dt, t) {
    if (!bin) bin = binMesh();
    if (bin.parent !== all) all.add(bin);
    const [x, z] = BIN();
    bin.position.set(x - OX, 0, z);
    bin.rotation.y = (now.bin.r || 0) * Math.PI / 2;
    binPop = Math.max(0, binPop - dt * 2.2);
    bin.heap.visible = full > 0.05;
    bin.heap.position.y = 0.3 + full * 0.42;
    const open = Math.max(full >= 1 ? 0.55 : 0, Math.sin(Math.min(1, binPop) * Math.PI) * 1.3);
    bin.lid.rotation.x = -open;
    bin.scale.set(1 + binPop * 0.06, 1 - binPop * 0.05 + (full >= 1 ? Math.sin(t * 5) * 0.012 : 0), 1 + binPop * 0.06);
    if (at && !bag) {
      const k = new Kit();
      k.lathe('#5c6b86', [[0, 0], [0.2, 0.02], [0.27, 0.16], [0.24, 0.32], [0.09, 0.42], [0.05, 0.45], [0.11, 0.52], [0, 0.5]], [0, 0, 0]);
      low(k, '#ffcf4a', [0, 0.45, 0], 0.062, 0.035, 1, 10);
      bag = k.mesh('folk');
      bag.userData.keep = 1;
      World.scene.add(bag);
    }
    if (bag) {
      bag.visible = !!at;
      if (at) bag.position.set(...at), (bag.rotation.y = t);
    }
  }
  function clear() {
    if (bag) bag.visible = false;
    hob([], 0, 0);
    pass([]);
    dirt([]);
  }
  function move(t) {
    if (World.indoors && all?.visible) for (const [m, tick] of live) tick(m, t);
  }
  const api = {
    OX, SIZES, get boardAt(){return [OX+BOARD()[0],BOARD()[1],BOARD()[2]-BACK]}, get PLACES() { return SPOTS[base.size]; }, WERE, COUNTER, BENCH, BACK, SLOTS, menu: Counters.menu, RING, PASS, CHEF, TB, HOME, H,
    here, shut, path, YARDS, leave, outside: (z) => z > D, collide, seat, face, SEAT, holds, spot, squeeze, beside, toTable, toRing, toPass, comeIn, goOut, rest, piano, toPiano, offPiano, build, shell, light,
    servesAt(x, z, margin = 0) {
      const dx = Math.abs(x - OX);
      if (z <= D - margin) return dx <= W / 2 - margin;
      return !!base?.yard && z >= D + YARD.from + margin && z <= base.far - margin &&
        dx <= YARD.w - margin && TB.some(([, tz]) => tz > D);
    },
    bits: { rug, pot },
    hob, kits, pass, dirt, clear, move, rubbish, BIN, binApproach,
    binned: () => (binPop = 1),
    nudge,
    get lamps() { return lamps; },
    sized,
    under,
    get units() { return units; },
    get size() { return size; },
    get group() { return all; },
    w: W, d: D, far: D,
    fits, issue, shapes, crosses, label, turn, offset, got, nearest, stand, open, cut, settle, auto, place, hang, lean, slope, snap, onWall, onRug, bigRug, solidOn, onStep, foot, meet, STEP: STEP_Z,
    get parts() { return parts; },
    get base() { return base; },
    get now() { return now; },
    get live() { return live; },
    get mat() { return mat; },
  };
  return api;
})();
