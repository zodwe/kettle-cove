/* Is something between the camera and you? Only then does it open up (`cut` in kit.js); otherwise the whole town stays solid.
   A map of the land seen from above holds how high things reach in every quarter of a metre. It is made in small pieces while you play,
   and once more when something is built. A walk along the line from you to the camera then costs next to nothing. */
const Peek = (() => {
  const X0 = -50,
    Z0 = -62,
    M = 4, // squares a metre
    W = 564,
    D = 400,
    HIGH = 14; // nothing in town reaches further up
  let map = null,
    job = null,
    made = -1, // how many things stood in the way when the map was made
    open = 0,
    hid = false;
  const v = new THREE.Vector3();

  function* build() {
    const A = new Float32Array(W * D).fill(-9),
      put = (i, j, y) => {
        if (i >= 0 && j >= 0 && i < W && j < D && A[j * W + i] < y) A[j * W + i] = y;
      };
    for (const [x, y, z, r] of World.green.crowns()) {
      const R = r * 0.9;
      for (let j = Math.floor((z - R - Z0) * M); j <= (z + R - Z0) * M; j++)
        for (let i = Math.floor((x - R - X0) * M); i <= (x + R - X0) * M; i++) {
          const d = Math.hypot((i + 0.5) / M + X0 - x, (j + 0.5) / M + Z0 - z);
          if (d < R) put(i, j, y + Math.sqrt(R * R - d * d) * 0.9);
        }
    }
    yield;
    const L = [];
    World.scene.traverseVisible((o) => o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && o.material.userData?.whole && L.push(o));
    let n = 0;
    for (const o of L) {
      const P = o.geometry.attributes.position,
        I = o.geometry.index?.array,
        N = Math.min(I ? I.length : P.count, o.geometry.drawRange.count),
        Q = new Float32Array(P.count * 3);
      if (Math.abs(o.matrixWorld.elements[12] - 20) > 90) continue; // a room, far away from the town
      for (let i = 0; i < P.count; i++) {
        v.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld);
        Q[i * 3] = (v.x - X0) * M;
        Q[i * 3 + 1] = v.y;
        Q[i * 3 + 2] = (v.z - Z0) * M;
        if (++n % 4000 === 0) yield;
      }
      for (let i = 0; i < N; i += 3) {
        if (++n % 2000 === 0) yield;
        const a = (I ? I[i] : i) * 3,
          b = (I ? I[i + 1] : i + 1) * 3,
          c = (I ? I[i + 2] : i + 2) * 3,
          ax = Q[a], ay = Q[a + 1], az = Q[a + 2], bx = Q[b], by = Q[b + 1], bz = Q[b + 2], cx = Q[c], cy = Q[c + 1], cz = Q[c + 2],
          l = Math.floor(Math.min(ax, bx, cx)),
          r = Math.floor(Math.max(ax, bx, cx)),
          t = Math.floor(Math.min(az, bz, cz)),
          e = Math.floor(Math.max(az, bz, cz)),
          top = Math.max(ay, by, cy),
          area = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz);
        if (!(r - l < 300 && e - t < 300)) continue;
        for (let j = t; j <= e; j++)
          for (let q = l; q <= r; q++) {
            // a small piece fills its squares; of a large one, a roof or a wall, every square gets its own height
            if ((r - l < 2 && e - t < 2) || Math.abs(area) < 0.01) { put(q, j, top); continue; }
            const s = ((bz - cz) * (q + 0.5 - cx) + (cx - bx) * (j + 0.5 - cz)) / area,
              u = ((cz - az) * (q + 0.5 - cx) + (ax - cx) * (j + 0.5 - cz)) / area;
            if (s > -0.1 && u > -0.1 && s + u < 1.1) put(q, j, Math.min(top, s * ay + u * by + (1 - s - u) * cy));
          }
      }
    }
    return A;
  }
  // does the line from here to the camera run through anything?
  function blocked(x, y, z, c) {
    const dx = c.x - x,
      dy = c.y - y,
      dz = c.z - z,
      len = Math.hypot(dx, dy, dz);
    for (let t = 0.7; t < len - 1; t += 0.2) {
      const h = y + (dy / len) * t;
      if (h > HIGH) return false;
      const i = Math.floor((x + (dx / len) * t - X0) * M),
        j = Math.floor((z + (dz / len) * t - Z0) * M);
      if (i >= 0 && j >= 0 && i < W && j < D && map[j * W + i] > h) return true;
    }
    return false;
  }
  // a little of the map at a time, never more than a millisecond or two of a picture
  function work(ms) {
    const n = World.blocks.length;
    if (!job && n !== made) (job = build()), (made = n);
    if (!job) return;
    const end = performance.now() + ms;
    do {
      const r = job.next();
      if (r.done) (map = r.value), (job = null);
    } while (job && performance.now() < end);
  }
  /* A house right before the camera would be cut open and show its hollow inside. It goes as a whole instead, softly, and comes back when you have passed. */
  const mists = [], // sets of materials with a fading of their own, for as many houses at a time: { of: group or null, by: Map(material -> its twin) }
    BOX = new THREE.Box3(),
    IN = 4.6, // metres from the camera
    OUT = 5.4;
  function dress(g, set) {
    for (const top of [g.userData.facade || g, ...(g.userData.parts || [])])
      top.traverse((o) => {
        if (!o.isMesh || !o.material.userData?.mist) return;
        const m = (o.userData.solid = o.material);
        let w = set.by.get(m);
        if (!w) {
          set.by.set(m, (w = m.userData.mist()));
          for (const k of ['color', 'emissive']) if (w[k]) w[k] = m[k];
        }
        o.material = w;
      });
  }
  function undress(g) {
    for (const top of [g.userData.facade || g, ...(g.userData.parts || [])]) top.traverse((o) => o.userData.solid && ((o.material = o.userData.solid), (o.userData.solid = null)));
  }
  const all = [], samples = [[0, 0.5], [0, 1.1], [0, 1.6], [-0.35, 1.1], [0.35, 1.1]];
  function houses(c, dt, on, player) {
    if (!on && !mists.length) return;
    let n = 1;
    all[0] = World.cafeHouse;
    for (const id in World.houses) all[n++] = World.houses[id];
    all.length = n;
    for (const q of mists) if (q.of && !all.includes(q.of)) q.of = null; // the cafe has been built anew meanwhile
    for (const g of all) {
      if (!g || !g.visible) continue;
      const u = g.userData;
      if (!on && !u.gone) continue;
      if (!u.box) {
        g.updateMatrixWorld(true);
        u.bounds = new THREE.Box3();
        u.box = [];
        (u.facade || g).traverse((o) => {
          if (!o.isMesh) return;
          o.geometry.boundingBox || o.geometry.computeBoundingBox();
          u.box.push(BOX.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld).clone());
          u.bounds.union(BOX);
        });
      }
      // A distant house needs one check. Near a chimney or an eave test the individual shapes.
      const limit = u.mist ? OUT : IN;
      let near = false;
      if (on && (!hid || u.mist) && u.bounds.distanceToPoint(c) < limit) {
        for (const b of u.box) if (b.distanceToPoint(c) < limit) { near = true; break; }
      }
      // The tall tower can block the whole path even when its roof is far from the camera.
      const [lx, lz] = World.PLACES.light;
      const behind = g === World.houses.light && player && player.z < lz && c.z > lz &&
        Math.abs(player.x + (c.x - player.x) * (lz - player.z) / (c.z - player.z) - lx) < (u.mist ? 2.9 : 2.5);
      const deck = World.cafeBlocks?.[0];
      const behindCafe = g === World.cafeHouse && deck && player && player.z < deck[1] && c.z > deck[1] &&
        Math.abs(player.x + (c.x-player.x)*(deck[1]-player.z)/(c.z-player.z)-deck[0]) < deck[2]+(u.mist?.of ? .65 : .35);
      // A terrace railing near the lens is not a reason to fade the café.
      const want = on && (g === World.cafeHouse ? behindCafe && (hid || near || !map) : behind || near);
      if (!want && !u.gone) continue;
      if (!u.mist) {
        let set = mists.find((q) => !q.of);
        if (!set) {
          if (mists.length > 3) continue;
          mists.push((set = { of: null, by: new Map() }));
        }
        set.of = g;
        u.mist = set;
        dress(g, set);
      }
      u.gone = clamp((u.gone || 0) + (want ? dt : -dt) * 4.5, 0, 1);
      for (const w of u.mist.by.values()) w.userData.gone.value = smooth(0, 1, u.gone);
      // Text, glass and smoke can use their own materials. Hide the entire
      // render group at full fade without changing any child's animation.
      if (g === World.cafeHouse) {
        if (!u.masked && u.gone >= .99) {
          u.masked = [];
          (u.facade || g).traverse(o=>{if(o.isMesh||o.isSprite||o.isPoints){u.masked.push([o,o.layers.mask]);o.layers.mask=0}});
        } else if (u.masked && u.gone < .99) {
          for (const [o,mask] of u.masked) o.layers.mask=mask;
          u.masked=null;
        }
      }
      if (!u.gone) undress(g), (u.mist.of = null), (u.mist = null);
    }
    if (World.hu) World.hu.cafeGlow.value = 1 - smooth(0,1,World.cafeHouse?.userData.gone || 0);
  }
  return {
    houses,
    // 0: nothing hides you, 1: you stand behind something, and it is open; in between while it opens or closes
    look(x, y, z, c, dt) {
      work(1.5);
      if (map) {
        let n = 0;
        for (const q of samples) if (blocked(x + q[0], y + q[1], z, c)) n++;
        hid = n > (hid ? 0 : 1);
      }
      open = clamp(open + (hid ? dt : -dt) * 4.5, 0, 1);
      return smooth(0, 1, open);
    },
    blocked: (x, y, z, camera) => !!map && blocked(x, y, z, camera),
    get ready() { return !!map; },
    finish: () => work(1e9), // for tests
    get hidden() { return hid; },
    top: (x, z) => map?.[Math.floor((z - Z0) * M) * W + Math.floor((x - X0) * M)],
  };
})();
