// Where feet may go in one room: a grid of small squares, laid anew whenever something in there is moved.
// OX: the middle of the room in the world, shut(x, z, r): is there something in the way, size(): [width, depth, where it begins at the back].
const Feet = (OX, shut, size) => {
  let CELL = 0.27;
  let W = 0,
    D = 0,
    Z = 0; // where the room begins at the back
  let grid = null,
    GW = 0,
    GH = 0;
  const cellX = (x) => Math.round((x - OX + W / 2) / CELL),
    cellZ = (z) => Math.round((z - Z) / CELL),
    atX = (i) => OX - W / 2 + i * CELL,
    atZ = (j) => Z + j * CELL;
  function lay(cell = 0.27) {
    CELL = cell;
    [W, D, Z = 0] = size();
    GW = Math.ceil(W / CELL) + 1;
    GH = Math.ceil((D + 5 - Z) / CELL) + 1;
    grid = new Uint8Array(GW * GH);
    for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) grid[j * GW + i] = shut(atX(i), atZ(j)) ? 1 : 0;
  }
  // the closest free cell to a spot
  function freeCell(x, z) {
    const a = clamp(cellX(x), 0, GW - 1),
      b = clamp(cellZ(z), 0, GH - 1);
    let best = -1,
      bd = 1e9;
    for (let r = 0; r < 14 && best < 0; r++)
      for (let j = Math.max(0, b - r); j <= Math.min(GH - 1, b + r); j++)
        for (let i = Math.max(0, a - r); i <= Math.min(GW - 1, a + r); i++) {
          if (Math.max(Math.abs(i - a), Math.abs(j - b)) !== r || grid[j * GW + i]) continue;
          const d = (atX(i) - x) ** 2 + (atZ(j) - z) ** 2;
          if (d < bd) (bd = d), (best = j * GW + i);
        }
    return best;
  }
  const seen = (ax, az, bx, bz) => {
    const L = Math.hypot(bx - ax, bz - az),
      m = Math.ceil(L / 0.13);
    for (let i = 1; i < m; i++) if (shut(ax + ((bx - ax) * i) / m, az + ((bz - az) * i) / m, 0.24)) return false;
    return true;
  };
  const from = [],
    line = [];
  function path(ax, az, bx, bz) {
    if (seen(ax, az, bx, bz) && !shut(bx, bz, 0.2)) return [[bx, bz]];
    const s = freeCell(ax, az),
      e = freeCell(bx, bz);
    if (s < 0 || e < 0) return [[bx, bz]];
    // a wave from the goal; every cell remembers the next step
    from.length = 0;
    line.length = 0;
    line.push(e);
    from[e] = e;
    for (let h = 0; h < line.length && from[s] === undefined; h++) {
      const c = line[h],
        x = c % GW,
        y = (c / GW) | 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) {
        const i = x + dx,
          j = y + dy;
        if (i < 0 || j < 0 || i >= GW || j >= GH) continue;
        const q = j * GW + i;
        if (grid[q] || from[q] !== undefined) continue;
        if (dx && dy && (grid[y * GW + i] || grid[j * GW + x])) continue;
        from[q] = c;
        line.push(q);
      }
    }
    if (from[s] === undefined) {
      // No way there: as near as feet can get, not straight through the furniture. (Somebody who is shut in themselves still gets out.)
      const n = line.length,
        been = wave(s);
      if (line.length <= n) return [[bx, bz]];
      let q = s,
        qd = 1e9;
      for (const c of line) {
        const d = (atX(c % GW) - bx) ** 2 + (atZ((c / GW) | 0) - bz) ** 2;
        if (been[c] && d < qd) (qd = d), (q = c);
      }
      return path(ax, az, atX(q % GW), atZ((q / GW) | 0));
    }
    const P = [[ax, az]];
    for (let c = s; ; c = from[c]) {
      P.push([atX(c % GW), atZ((c / GW) | 0)]);
      if (c === e) break;
    }
    if (!shut(bx, bz, 0.2)) P.push([bx, bz]);
    // pull it straight
    const out = [];
    let i = 0;
    while (i < P.length - 1) {
      let j = P.length - 1;
      while (j > i + 1 && !seen(...P[i], ...P[j])) j--;
      out.push(P[j]);
      i = j;
    }
    return out;
  }
  const collide = (x, z) => {
    if (!shut(x, z, 0.2)) return [x, z];
    const c = freeCell(x, z);
    return c < 0 ? [x, z] : [atX(c % GW), atZ((c / GW) | 0)];
  };
  // everything that can be walked to from (x, z); gives can(x, z, far): does somebody get this close?
  function flood(sx, sz) {
    const been = wave(freeCell(sx, sz));
    return (x, z, far = 0.45) => {
      const c = freeCell(x, z);
      return c >= 0 && !!been[c] && Math.hypot(atX(c % GW) - x, atZ((c / GW) | 0) - z) < far;
    };
  }
  // every cell that hangs together with this one; they are left in `line`
  function wave(c) {
    const been = new Uint8Array(grid.length);
    line.length = 0;
    line.push(c);
    been[c] = 1;
    for (let h = 0; h < line.length; h++) {
      const x = line[h] % GW,
        y = (line[h] / GW) | 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const i = x + dx,
          j = y + dy,
          q = j * GW + i;
        if (i < 0 || j < 0 || i >= GW || j >= GH || grid[q] || been[q]) continue;
        been[q] = 1;
        line.push(q);
      }
    }
    return been;
  }
  return { lay, path, collide, flood };
};
