/* Finding the way on foot, and the soft rings on the ground. Uses only World.collide and World.y, so the town can change freely. */
const Walk = (() => {
  const X0 = -37.5,
    Z0 = -40.5,
    C = 0.5, // size of a square
    W = 229,
    H = 127,
    N = W * H,
    R = 0.4, // a little wider than the player, so corners are not scraped
    open = new Int8Array(N), // 0 not looked at yet, 1 free, 2 blocked
    high = new Float32Array(N),
    wade = new Uint8Array(N),
    cost = new Float32Array(N),
    crowd = new Uint8Array(N),
    from = new Int32Array(N),
    seen = new Uint32Array(N),
    shut = new Uint32Array(N),
    heap = [],
    rank = new Float32Array(N);
  let sig = null,
    warmed = 0,
    run = 0;
  const px = (i) => X0 + (i % W) * C,
    pz = (i) => Z0 + ((i / W) | 0) * C,
    free = (x, z, r = R) => {
      const q = World.collide(x, z, r);
      return Math.abs(q[0] - x) + Math.abs(q[1] - z) < 0.012;
    },
    cell = (x, z) => clamp(Math.round((z - Z0) / C), 0, H - 1) * W + clamp(Math.round((x - X0) / C), 0, W - 1);
  // squares are looked at only when a path needs them, and forgotten when the town changes
  function fresh() {
    let s = (World.own?.jetty ? 1 : 0) + (World.towned || 0) * 2; // projects.js counts what it builds
    for (const b of World.blocks) s = (s * 31 + b[0] * 7 + b[1] * 13 + b[2] * 17 + (b[4] || 0)) % 1e9;
    if (s !== sig) {
      sig = s;
      open.fill(0);
      warmed = 0;
    }
  }
  function ok(i) {
    if (!open[i]) {
      const x = px(i),
        z = pz(i);
      open[i] = free(x, z) ? 1 : 2;
      high[i] = World.y(x, z);
      wade[i] = World.wet(x, z) ? 1 : 0;
    }
    return open[i] === 1;
  }
  // look at a few squares each frame, so that the first long walk is planned at once
  function warm(n) {
    if (warmed >= N) return false;
    if (!warmed) fresh();
    for (const e = Math.min(N, warmed + n); warmed < e; warmed++) ok(warmed);
    return warmed < N;
  }
  // the free square closest to a point
  function near(x, z, leaving = false) {
    const c = cell(x, z),
      cx = c % W,
      cz = (c / W) | 0;
    let best = -1,
      bd = 1e9;
    for (let r = 0; r < (leaving ? 4 : 40) && (best < 0 || r * C < bd + C); r++)
      for (let j = -r; j <= r; j++)
        for (let i = -r; i <= r; i += Math.abs(j) === r ? 1 : 2 * r || 1) {
          const a = cx + i,
            b = cz + j;
          if (a < 0 || b < 0 || a >= W || b >= H || !ok(b * W + a)) continue;
          const d = Math.hypot(px(b * W + a) - x, pz(b * W + a) - z);
          // The nearest grid point may be inside your neighbour even though
          // you're already standing clear. Start on the open side of them.
          if (leaving && (crowd[b * W + a] || !line(x, z, px(b * W + a), pz(b * W + a)))) continue;
          if (d < bd) {
            bd = d;
            best = b * W + a;
          }
        }
    return best;
  }
  const push = (i, f) => {
      rank[i] = f;
      let k = heap.length;
      heap.push(i);
      while (k && rank[heap[(k - 1) >> 1]] > f) {
        heap[k] = heap[(k - 1) >> 1];
        k = (k - 1) >> 1;
      }
      heap[k] = i;
    },
    pop = () => {
      const top = heap[0],
        e = heap.pop(),
        n = heap.length;
      if (n) {
        let k = 0;
        for (;;) {
          let c = 2 * k + 1;
          if (c >= n) break;
          if (c + 1 < n && rank[heap[c + 1]] < rank[heap[c]]) c++;
          if (rank[heap[c]] >= rank[e]) break;
          heap[k] = heap[c];
          k = c;
        }
        heap[k] = e;
      }
      return top;
    };
  // can we walk straight from a to b, with no wall and no high step on the way?
  function line(ax, az, bx, bz) {
    const n = Math.ceil(Math.hypot(bx - ax, bz - az) / 0.22);
    let y = World.y(ax, az);
    for (let i = 1; i <= n; i++) {
      const x = ax + ((bx - ax) * i) / n,
        z = az + ((bz - az) * i) / n,
        h = World.y(x, z);
      if (Math.abs(h - y) > 0.4 || !free(x, z, 0.36)) return false;
      y = h;
    }
    return true;
  }
  // the same question asked roughly, from squares already looked at: cheap, so ask it first
  function rough(ax, az, bx, bz) {
    const n = Math.ceil(Math.hypot(bx - ax, bz - az) / 0.3);
    for (let i = 1; i < n; i++) if (!ok(cell(ax + ((bx - ax) * i) / n, az + ((bz - az) * i) / n))) return false;
    return true;
  }
  // A tap past a neighbour gets a little breathing room. Keep this separate
  // from walls: someone can leave while you're approaching a narrow path.
  function around(people) {
    crowd.fill(0);
    for (const b of people) {
      const c = cell(b.x, b.z), x = c % W, z = (c / W) | 0;
      for (let j = Math.max(0, z - 2); j <= Math.min(H - 1, z + 2); j++)
        for (let i = Math.max(0, x - 2); i <= Math.min(W - 1, x + 2); i++) {
          const q = j * W + i;
          if ((px(q) - b.x) ** 2 + (pz(q) - b.z) ** 2 < 1.08 ** 2) crowd[q] = 4;
        }
    }
  }
  function clear(people, ax, az, bx, bz) {
    const dx = bx - ax, dz = bz - az, sq = dx * dx + dz * dz;
    for (const b of people) {
      const x = b.x - ax, z = b.z - az, dot = x * dx + z * dz;
      if (dot <= 0) continue; // already moving away
      const k = Math.min(1, dot / sq);
      if ((x - k * dx) ** 2 + (z - k * dz) ** 2 < 1.035 ** 2) return false;
    }
    return true;
  }
  // corner points of the way from a to b, or as close to b as feet can get
  function path(ax, az, bx, bz, people) {
    if (Shops.here(ax)) return Shops.path(ax, az, bx, bz);
    if (Nest.here(ax)) return Nest.path(ax, az, bx, bz); // one open floor
    fresh();
    const pass = people?.length > 0;
    if (free(bx, bz, 0.36) && (!pass || clear(people, ax, az, bx, bz)) && line(ax, az, bx, bz)) return [[bx, bz]];
    if (pass) around(people);
    let s = near(ax, az);
    const g = near(bx, bz);
    if (pass && crowd[s]) {
      const first = near(ax, az, true);
      if (first >= 0) s = first;
    }
    if (s < 0 || g < 0) return [];
    run++;
    heap.length = 0;
    const gx = px(g),
      gz = pz(g),
      guess = (i) => Math.hypot(px(i) - gx, pz(i) - gz);
    let best = s,
      bd = guess(s);
    cost[s] = 0;
    from[s] = -1;
    seen[s] = run;
    push(s, bd);
    while (heap.length) {
      const i = pop();
      if (shut[i] === run) continue;
      shut[i] = run;
      const d = guess(i);
      if (d < bd) {
        bd = d;
        best = i;
      }
      if (i === g) break;
      const x = i % W,
        z = (i / W) | 0;
      for (let b = -1; b <= 1; b++)
        for (let a = -1; a <= 1; a++) {
          if ((!a && !b) || x + a < 0 || z + b < 0 || x + a >= W || z + b >= H) continue;
          const j = i + a + b * W;
          if (shut[j] === run || !ok(j) || (a && b && !(ok(i + a) && ok(i + b * W)))) continue;
          const c = cost[i] + (a && b ? 1.4142 : 1) * C + (Math.abs(high[j] - high[i]) > 0.45 ? 2.5 : 0) + wade[j] + (pass ? crowd[j] : 0); // rather steps and bridges, unless they are far
          if (seen[j] === run && c >= cost[j]) continue;
          seen[j] = run;
          cost[j] = c;
          from[j] = i;
          push(j, c + guess(j));
        }
    }
    const raw = [];
    for (let i = best; i >= 0; i = from[i]) raw.unshift([px(i), pz(i)]);
    if (best === g && free(bx, bz, 0.36)) raw.push([bx, bz]);
    // pull the string tight
    const out = [];
    let x = ax,
      z = az;
    for (let i = 0; i < raw.length; ) {
      let k = Math.min(raw.length - 1, i + 40);
      while (k > i && !(rough(x, z, raw[k][0], raw[k][1]) && (!pass || clear(people, x, z, raw[k][0], raw[k][1])) && line(x, z, raw[k][0], raw[k][1]))) k--;
      out.push(raw[k]);
      [x, z] = raw[k];
      i = k + 1;
    }
    return out;
  }

  /* rings: one where a tap sends you, one around the thing the big button will use */
  const rings = {};
  const nrm = new THREE.Vector3(),
    up = new THREE.Vector3(0, 0, 1);
  function ring(key, x, z, r, a, col) {
    let m = rings[key];
    if (!m) {
      if (a <= 0) return;
      const g = new THREE.Group();
      g.add(
        new THREE.Mesh(new THREE.RingGeometry(0.78, 1, 40, 1), 0),
        new THREE.Mesh(new THREE.CircleGeometry(0.78, 32), 0),
      );
      for (const c of g.children) {
        c.material = patch(new THREE.MeshBasicMaterial({ color: col, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 }), { rim: 0 });
        c.frustumCulled = false;
        c.renderOrder = 3;
      }
      World.scene.add(g);
      m = rings[key] = g;
    }
    m.visible = a > 0.01;
    if (!m.visible) return;
    const h = World.y(x, z),
      e = 0.35;
    nrm.set(World.y(x - e, z) - World.y(x + e, z), 2 * e, World.y(x, z - e) - World.y(x, z + e));
    if (nrm.y < Math.hypot(nrm.x, nrm.z)) nrm.set(0, 1, 0); // the edge of a step: lie flat
    m.quaternion.setFromUnitVectors(up, nrm.normalize());
    m.position.set(x, h + 0.05, z);
    m.scale.setScalar(r);
    m.children[0].material.opacity = a;
    m.children[1].material.opacity = a * 0.22;
  }
  return { path, warm, near: (x, z) => (fresh(), [px((x = near(x, z))), pz(x)]), free, ring };
})();
