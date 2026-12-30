/* Fewer triangles for the same picture. Every mesh keeps its own corners; only the list of triangles is written anew, a slice a frame, once a mesh has been seen:
   - big things that never move (the ground, the lanes, fences) are sorted into strips and squares, and only the squares in view are drawn;
   - behind the full list stands a coarse one, corners closer than COARSE melted together: shadows use it, whose dots are no finer, and people so far off that it is less than a dot or two;
   - a shadow that falls outside the picture is not made. */
const Slim = (() => {
  const COARSE = 0.07, // metres; a dot of the shadow picture is 0.045 to 0.05, and corners stay on the shape, so half of this is the most that is lost
    ROUND = 0.12, // the same for people and animals, who are round all over
    FAR = 36, // from here on people are drawn from the coarse list
    SLICE = 1500, // triangles worked on at a stretch
    SQUARE = 2, // metres
    GAP = 1550, // triangles rather drawn along than left out with one more call
    SLACK = 1.4; // shadows are made every second to fourth picture: how far the camera may get meanwhile
  const plane = new Float64Array(20), // left, right, top, bottom and near side of the view
    fr = new THREE.Frustum(),
    pm = new THREE.Matrix4(),
    eye = new THREE.Vector3(),
    foot = new THREE.Vector3(),
    down = new THREE.Vector3(),
    was = new THREE.Vector3(1e6, 0, 0),
    wasDir = new THREE.Vector3(),
    dir = new THREE.Vector3(),
    queue = [],
    known = new WeakMap(); // geometry: what is known of it, or null while it waits
  let bend = 0,
    camera = null,
    light = null, // sides of the shadow box
    job = null;
  const S = { on: true };

  /* ---------- what is in view ---------- */
  // the ground sinks away from you, so a thing far off stands lower than its place says
  const inView = (x, y, z, r) => {
    const dx = x - foot.x,
      dz = z - foot.z,
      d = Math.sqrt(dx * dx + dz * dz),
      lo = Math.max(0, d - r),
      yl = y - (d + r) * (d + r) * bend,
      yh = y - lo * lo * bend;
    for (let j = 0; j < 20; j += 4) {
      const b = plane[j + 1];
      if (plane[j] * x + b * (b > 0 ? yh : yl) + plane[j + 2] * z + plane[j + 3] < -r) return false;
    }
    return true;
  };
  // The shore stretches hundreds of metres towards the horizon. A sphere
  // round one long, thin strip touches the view even when the strip cannot.
  // Use its actual half-widths, allowing for the bend at both extremes.
  function boxInView(x, y, z, size, i) {
    const w = size[i], h = size[i + 1], d = size[i + 2];
    let low = y - h, high = y + h;
    if (bend) {
      const dx = Math.abs(x - foot.x), dz = Math.abs(z - foot.z);
      low -= ((dx + w) ** 2 + (dz + d) ** 2) * bend;
      high -= (Math.max(0, dx - w) ** 2 + Math.max(0, dz - d) ** 2) * bend;
    }
    for (let k = 0; k < 20; k += 4) {
      const a = plane[k], b = plane[k + 1], c = plane[k + 2];
      if (a * (a > 0 ? x + w : x - w) + b * (b > 0 ? high : low) +
          c * (c > 0 ? z + d : z - d) + plane[k + 3] < 0) return false;
    }
    return true;
  }
  // Can the shadow of this ball be seen? It runs from the ball down the light to the lowest ground there is.
  S.casts = (x, y, z, r) => {
    if (!S.on) return true;
    const t = Math.max(0, y + r + 2) / Math.max(0.15, -down.y),
      ex = x + down.x * t,
      ey = y + down.y * t,
      ez = z + down.z * t,
      R = r + SLACK,
      d = Math.max(Math.hypot(x - foot.x, z - foot.z), Math.hypot(ex - foot.x, ez - foot.z)) + R,
      sink = d * d * bend;
    for (let j = 0; j < 20; j += 4) {
      const a = plane[j],
        b = plane[j + 1],
        c = plane[j + 2];
      if (Math.max(a * x + b * y + c * z, a * ex + b * ey + c * ez) + plane[j + 3] + (b < 0 ? -b * sink : 0) < -R) return false;
    }
    return true;
  };
  const inLight = (x, y, z, r) => {
    for (let i = 0; i < 6; i++) {
      const p = light[i],
        n = p.normal;
      if (n.x * x + n.y * y + n.z * z + p.constant < -r) return false;
    }
    return S.casts(x, y, z, r);
  };

  /* ---------- the lists ---------- */
  let slot = new Int32Array(1 << 15),
    keys = new Float64Array(1 << 15),
    grown = 0;
  // Is it a box whose corners are rounded so little that nobody misses it in a shadow? w dots along each edge.
  const boxy = (P, v, w) => {
    for (let f = 0; f < 6; f += 2, v += 2 * w * w) {
      const a = v * 3,
        b = (v + w - 1) * 3,
        c = (v + w * (w - 1)) * 3,
        m = (v + (w * w - 1) / 2) * 3,
        ux = P[b] - P[a],
        uy = P[b + 1] - P[a + 1],
        uz = P[b + 2] - P[a + 2],
        vx = P[c] - P[a],
        vy = P[c + 1] - P[a + 1],
        vz = P[c + 2] - P[a + 2],
        x = uy * vz - uz * vy,
        y = uz * vx - ux * vz,
        z = ux * vy - uy * vx;
      if (Math.abs((P[m] - P[a]) * x + (P[m + 1] - P[a + 1]) * y + (P[m + 2] - P[a + 2]) * z) > 0.035 * Math.hypot(x, y, z)) return false;
    }
    return true;
  };
  // Which corner stands for which: within one piece, all corners in one small cube become the one nearest to their middle.
  function* melt(P, I, from, to, out, n, most) {
    // from, to: triangles; out takes the coarse list; gives back its new length
    const rep = S.rep,
      sum = S.sum;
    let t = from,
      work = 0;
    while (t < to) {
      let top = Math.max(I[t * 3], I[t * 3 + 1], I[t * 3 + 2]),
        low = Math.min(I[t * 3], I[t * 3 + 1], I[t * 3 + 2]),
        e = t + 1;
      for (; e < to; e++) {
        const a = I[e * 3],
          b = I[e * 3 + 1],
          c = I[e * 3 + 2],
          m = Math.min(a, b, c);
        if (m > top || m < low) break; // corners of its own: the next piece
        top = Math.max(top, a, b, c);
      }
      const side = e - t === 48 && top - low === 53 ? 3 : e - t === 192 && top - low === 149 ? 5 : 0;
      if (side && boxy(P, low, side)) {
        // GEO.box: six squares of dots in a row. Two triangles a side do
        for (let f = 0, q = low; f < 6; f++, q += side * side) {
          const b = q + side - 1,
            c = q + side * (side - 1),
            d = c + side - 1;
          out[n++] = q;
          out[n++] = c;
          out[n++] = b;
          out[n++] = c;
          out[n++] = d;
          out[n++] = b;
        }
        work += e - t;
        t = e;
        continue;
      }
      // how thick is the piece? Thin poles keep their roundness, and never melt to a line
      let V = 0,
        A = 0,
        x0 = 1e9,
        y0 = 1e9,
        z0 = 1e9,
        x1 = -1e9,
        y1 = -1e9,
        z1 = -1e9;
      const o = low * 3,
        ox = P[o],
        oy = P[o + 1],
        oz = P[o + 2];
      for (let k = t * 3; k < e * 3; k += 3) {
        const a = I[k] * 3,
          b = I[k + 1] * 3,
          c = I[k + 2] * 3,
          ax = P[a] - ox,
          ay = P[a + 1] - oy,
          az = P[a + 2] - oz,
          bx = P[b] - ox,
          by = P[b + 1] - oy,
          bz = P[b + 2] - oz,
          cx = P[c] - ox,
          cy = P[c + 1] - oy,
          cz = P[c + 2] - oz;
        V += ax * (by * cz - bz * cy) + ay * (bz * cx - bx * cz) + az * (bx * cy - by * cx);
        const ux = bx - ax,
          uy = by - ay,
          uz = bz - az,
          vx = cx - ax,
          vy = cy - ay,
          vz = cz - az;
        A += Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx);
      }
      for (let v = low; v <= top; v++) {
        const x = P[v * 3],
          y = P[v * 3 + 1],
          z = P[v * 3 + 2];
        if (x < x0) x0 = x;
        if (y < y0) y0 = y;
        if (z < z0) z0 = z;
        if (x > x1) x1 = x;
        if (y > y1) y1 = y;
        if (z > z1) z1 = z;
      }
      const cell = clamp(A ? (2 * Math.abs(V)) / 3 / A : 0, 0.012, most),
        nx = Math.floor((x1 - x0) / cell) + 1,
        ny = Math.floor((y1 - y0) / cell) + 1;
      if (e - t > 11) {
        // open hashing over the cubes
        const need = (top - low + 1) * 2;
        if (slot.length < need) {
          let l = slot.length;
          while (l < need) l *= 2;
          slot = new Int32Array(l);
          keys = new Float64Array(l);
        }
        let size = 64;
        while (size < need) size *= 2;
        slot.fill(0, 0, size);
        grown = 0;
        for (let v = low; v <= top; v++) {
          const x = P[v * 3],
            y = P[v * 3 + 1],
            z = P[v * 3 + 2],
            key = Math.floor((x - x0) / cell) + nx * (Math.floor((y - y0) / cell) + ny * Math.floor((z - z0) / cell));
          let h = Math.imul(key | 0, 0x9e3779b1) >>> 7 & (size - 1);
          while (slot[h] && keys[h] !== key) h = (h + 1) & (size - 1);
          if (!slot[h]) {
            slot[h] = ++grown;
            keys[h] = key;
            sum.fill(0, grown * 6, grown * 6 + 6);
            sum[grown * 6 + 4] = 1e9;
          }
          const g = slot[h] * 6;
          rep[v] = slot[h];
          sum[g] += x;
          sum[g + 1] += y;
          sum[g + 2] += z;
          sum[g + 3]++;
        }
        for (let v = low; v <= top; v++) {
          const g = rep[v] * 6,
            q = sum[g + 3],
            d = (P[v * 3] - sum[g] / q) ** 2 + (P[v * 3 + 1] - sum[g + 1] / q) ** 2 + (P[v * 3 + 2] - sum[g + 2] / q) ** 2;
          if (d < sum[g + 4]) (sum[g + 4] = d), (sum[g + 5] = v);
        }
        for (let k = t * 3; k < e * 3; k += 3) {
          const a = rep[I[k]],
            b = rep[I[k + 1]],
            c = rep[I[k + 2]];
          if (a === b || b === c || a === c) continue;
          out[n++] = sum[a * 6 + 5];
          out[n++] = sum[b * 6 + 5];
          out[n++] = sum[c * 6 + 5];
        }
      } else for (let k = t * 3; k < e * 3; k++) out[n++] = I[k];
      work += e - t;
      t = e;
      if (work > SLICE) (work = 0), yield;
    }
    return n;
  }
  // Sort a list of triangles by strip (near to far) and square; tells where every square begins.
  function* sort(P, I, from, to, out, G) {
    const { strips, nx, x0, cut } = G,
      N = strips * nx,
      start = new Uint32Array(N + 1),
      T = (to - from) / 3,
      at = new Uint16Array(T);
    for (let t = 0; t < T; t++) {
      const a = I[from + t * 3] * 3,
        b = I[from + t * 3 + 1] * 3,
        c = I[from + t * 3 + 2] * 3,
        z = (P[a + 2] + P[b + 2] + P[c + 2]) / 3,
        x = (P[a] + P[b] + P[c]) / 3;
      let s = 0;
      while (s < strips - 1 && z < cut[s]) s++;
      const q = (at[t] = s * nx + clamp(Math.floor((x - x0) / G.cell), 0, nx - 1)),
        B = G.box;
      start[q + 1]++;
      for (let k = 0; k < 3; k++) {
        const l = q * 6 + k,
          u = P[a + k],
          v = P[b + k],
          w = P[c + k];
        B[l] = Math.min(B[l], u, v, w);
        B[l + 3] = Math.max(B[l + 3], u, v, w);
      }
      if (t % SLICE === SLICE - 1) yield;
    }
    for (let i = 0; i < N; i++) start[i + 1] += start[i];
    const put = start.slice();
    yield;
    for (let t = 0; t < T; t++) {
      if (t % (SLICE * 4) === SLICE * 4 - 1) yield;
      const w = from + put[at[t]]++ * 3;
      for (let k = 0; k < 3; k++) out[w + k] = I[from + t * 3 + k];
    }
    for (let i = 0; i <= N; i++) start[i] = from + start[i] * 3;
    return start;
  }
  function* make(g, casts, wide, herd, lawn) {
    const P = g.attributes.position.array,
      count = g.attributes.position.count,
      I = g.index.array,
      full = g.userData.bodyIndices || I.length,
      G = { full, all: full, coarse: false, strips: 0, herd: null };
    let L = I,
      n = full;
    if (casts) {
      if (!g.userData.bodyIndices && !(FIRE_LITE && herd)) {
        L = new Uint32Array(full * 2);
        L.set(I);
      }
      if (!(S.rep?.length >= count)) (S.rep = new Int32Array(count)), (S.sum = new Float64Array((count + 2) * 6));
      yield;
      if (herd) {
        // many small things in one mesh, one bone each: where each begins in both lists, and how big it is
        const s = g.attributes.skinIndex.array,
          N = herd.length / 16;
        G.start = new Uint32Array(N + 1);
        G.cstart = new Uint32Array(N + 1);
        G.size = new Float32Array(N);
        let k = 0;
        for (let i = 0; i < N; i++) {
          G.start[i] = k;
          G.cstart[i] = n;
          for (; k < full && s[I[k] * 4] === i; k++) G.size[i] = Math.max(G.size[i], Math.hypot(P[I[k] * 3], P[I[k] * 3 + 1], P[I[k] * 3 + 2]));
          if (!FIRE_LITE) n = yield* melt(P, I, G.start[i] / 3, k / 3, L, n, ROUND);
        }
        G.start[N] = k;
        G.cstart[N] = n;
        if (k < full) throw Error('slim: bones out of order');
        G.herd = herd;
      } else n = yield* melt(P, I, 0, full / 3, L, full, g.attributes.skinIndex ? ROUND : COARSE);
      // hardly any gain is not worth a second list
      if (!herd && n - full > full * 0.85) n = full;
    }
    G.all = n;
    G.coarse = n > full;
    if (wide) {
      // strips with about as many triangles each
      const T = full / 3,
        zs = new Float32Array(Math.ceil(T / 16));
      let x0 = 1e9,
        x1 = -1e9;
      for (let i = 0; i < zs.length; i++) zs[i] = P[I[i * 48] * 3 + 2];
      zs.sort();
      yield;
      for (let i = 0; i < count * 3; i += 3) {
        const x = P[i];
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
      }
      // A shop's lawn runs far past either edge of the view. Its long outermost
      // squares can be kept together. Other scenery benefits from tighter strips.
      G.strips = lawn ? 12 : clamp(Math.round(T / 6400), 1, 11);
      G.cell = lawn ? 7 : SQUARE;
      G.x0 = x0;
      G.nx = Math.ceil((x1 - x0) / G.cell) || 1;
      G.cut = Array.from({ length: G.strips - 1 }, (_, i) => zs[Math.floor((zs.length * (G.strips - 1 - i)) / G.strips)]);
      const N = G.strips * G.nx;
      G.box = new Float32Array(N * 6).map((_, i) => (i % 6 < 3 ? 1e9 : -1e9));
      yield;
      const out = new Uint32Array(n);
      G.start = yield* sort(P, L, 0, full, out, G);
      if (G.coarse) G.cstart = yield* sort(P, L, full, n, out, G);
      L = out;
      G.ball = new Float32Array(N * 4);
      if (FIRE_LITE) G.size3 = new Float32Array(N * 3);
      for (let i = 0; i < N; i++) {
        const b = i * 6,
          B = G.box;
        if (B[b] > B[b + 3]) G.ball[i * 4 + 3] = -1; // nothing here
        else {
          for (let k = 0; k < 3; k++) G.ball[i * 4 + k] = (B[b + k] + B[b + 3 + k]) / 2;
          if (G.size3) for (let k = 0; k < 3; k++) G.size3[i * 3 + k] = (B[b + 3 + k] - B[b + k]) / 2 + .025;
          G.ball[i * 4 + 3] = Math.hypot(B[b + 3] - B[b], B[b + 4] - B[b + 1], B[b + 5] - B[b + 2]) / 2;
        }
      }
      G.box = null;
    }
    if (n === full && !wide) return G;
    yield;
    const small = count < 65536;
    if (!g.boundingSphere) g.computeBoundingSphere();
    if (g.userData.bodyIndices) {
      g.index.clearUpdateRanges();
      g.index.addUpdateRange(full, n - full);
      g.index.needsUpdate = true;
    } else if (n === full) {
      // Spatial sorting only changes order. Reuse the existing GPU buffer.
      I.set(L);
      g.index.needsUpdate = true;
    } else g.setIndex(new THREE.BufferAttribute(small ? new Uint16Array(n === L.length ? L : L.subarray(0, n)) : n === L.length ? L : L.slice(0, n), 1));
    g.setDrawRange(0, full);
    return G;
  }
  const ask = (g, o) => {
    // Fire has no shadow pass. Don't build a second copy of every guest
    // for a distant view until someone actually sees them from that far.
    if (FIRE_LITE && o.isSkinnedMesh && !o.userData.herd && o.castShadow) {
      const e = o.matrixWorld.elements;
      if ((e[12] - eye.x) ** 2 + (e[13] - eye.y) ** 2 + (e[14] - eye.z) ** 2 <= FAR * FAR) return;
    }
    known.set(g, null);
    if (!g.index || o.isInstancedMesh || g.isInstancedBufferGeometry || g.index.count < 1500 || (g.drawRange.count !== Infinity && g.drawRange.count !== g.userData.bodyIndices) || g.groups.length || g.morphAttributes.position) return;
    const r = (g.boundingSphere || (g.computeBoundingSphere(), g.boundingSphere)).radius,
      m = o.material,
      wide = o.userData.lawn || (!o.isSkinnedMesh && r > 15 && r < 200 && o.frustumCulled && !m.transparent && (m === MAT.lit || m === MAT.dry || o === S.ground)); // dry: the garden round a room
    // Fire does not draw a shadow pass. Retain distant character detail levels and visibility strips.
    const reduced = o.castShadow && (!FIRE_LITE || o.isSkinnedMesh);
    if (reduced || wide) queue.push({ g, it: make(g, reduced, wide, o.userData.herd, o.userData.lawn) });
  };

  /* ---------- drawing ---------- */
  // Stretches of the list to draw: pieces that lie near each other go in one call.
  let from = -1,
    till = -1,
    pen = null,
    a0, a1, a2, a3, a4, a5;
  const flush = () => {
    if (from < 0) return;
    a2.drawRange.start = from;
    a2.drawRange.count = till - from;
    pen(a0, a1, a2, a3, a4, a5);
    from = -1;
  };
  const stretch = (f, l) => {
    if (l <= f) return;
    if (from >= 0 && f - till > GAP * 3) flush();
    if (from < 0) from = f;
    till = l;
  };
  const e4 = (o) => o.matrixWorld.elements;
  // everything goes through here, in the picture and in its shadows
  S.hook = (R, sun, ground) => {
    S.ground = ground;
    const real = (pen = R.renderBufferDirect),
      box = sun.shadow.getFrustum(),
      hits = box.intersectsObject;
    light = box.planes;
    box.intersectsObject = function (o) {
      if (!hits.call(this, o)) return false;
      if (!S.on || o.isInstancedMesh) return true;
      const b = o.boundingSphere || o.geometry.boundingSphere,
        e = e4(o),
        c = b.center;
      return S.casts(
        e[0] * c.x + e[4] * c.y + e[8] * c.z + e[12],
        e[1] * c.x + e[5] * c.y + e[9] * c.z + e[13],
        e[2] * c.x + e[6] * c.y + e[10] * c.z + e[14],
        b.radius * Math.sqrt(Math.max(e[0] * e[0] + e[1] * e[1] + e[2] * e[2], e[4] * e[4] + e[5] * e[5] + e[6] * e[6], e[8] * e[8] + e[9] * e[9] + e[10] * e[10])),
      );
    };
    R.renderBufferDirect = (cam, scene, g, m, o, group) => {
      const G = known.get(g),
        shade = scene === null;
      if (!G || !S.on || (!shade && cam !== camera)) {
        if (G === undefined && S.on && (shade || cam === camera)) ask(g, o);
        return real.call(R, cam, scene, g, m, o, group);
      }
      const D = g.drawRange,
        e = e4(o);
      a0 = cam;
      a1 = scene;
      a2 = g;
      a3 = m;
      a4 = o;
      a5 = group;
      if (G.herd) {
        const { herd, size } = G,
          at = shade ? G.cstart : G.start;
        for (let i = 0, k = 0; i < size.length; i++, k += 16) {
          if (!herd[k + 15]) continue;
          const r = size[i] * Math.sqrt(Math.max(herd[k] ** 2 + herd[k + 1] ** 2 + herd[k + 2] ** 2, herd[k + 4] ** 2 + herd[k + 5] ** 2 + herd[k + 6] ** 2)),
            x = herd[k + 12],
            y = herd[k + 13],
            z = herd[k + 14];
          if (shade ? inLight(x, y, z, r) : inView(x, y, z, r)) stretch(at[i], at[i + 1]);
        }
        flush();
      } else if (!G.strips) {
        const coarse = G.coarse && (shade || (o.isSkinnedMesh && Math.hypot(e[12] - eye.x, e[13] - eye.y, e[14] - eye.z) > FAR));
        if (coarse) (D.start = G.full), (D.count = G.all - G.full);
        pen(cam, scene, g, m, o, group);
      } else {
        const { ball, nx } = G,
          aligned = G.size3 && !shade && e[0] === 1 && e[5] === 1 && e[10] === 1 &&
            !e[1] && !e[2] && !e[4] && !e[6] && !e[8] && !e[9],
          at = shade && G.coarse ? G.cstart : G.start;
        for (let s = 0; s < G.strips; s++) {
          let first = -1,
            last = -1;
          for (let i = s * nx, end = i + nx; i < end; i++) {
            const r = ball[i * 4 + 3];
            if (r < 0) continue;
            const x = ball[i * 4],
              y = ball[i * 4 + 1],
              z = ball[i * 4 + 2],
              X = e[0] * x + e[4] * y + e[8] * z + e[12],
              Y = e[1] * x + e[5] * y + e[9] * z + e[13],
              Z = e[2] * x + e[6] * y + e[10] * z + e[14];
            if (aligned ? boxInView(X, Y, Z, G.size3, i * 3) : shade ? inLight(X, Y, Z, r) : inView(X, Y, Z, r)) {
              if (first < 0) first = i;
              last = i;
            }
          }
          if (first >= 0) stretch(at[first], at[last + 1]);
        }
        flush();
      }
      D.start = 0;
      D.count = G.full; // as others know it
    };
  };
  // Before every picture. True when the camera jumped, and the shadows must be made anew at once.
  S.look = (cam, focus, sunDir, b) => {
    camera = cam;
    bend = b;
    cam.updateMatrixWorld();
    fr.setFromProjectionMatrix(pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    for (let i = 0, j = 0; i < 6; i++) {
      if (i === 4) continue; // the far side is beyond the mist
      const p = fr.planes[i];
      plane[j++] = p.normal.x;
      plane[j++] = p.normal.y;
      plane[j++] = p.normal.z;
      plane[j++] = p.constant;
    }
    eye.copy(cam.position);
    foot.copy(focus);
    down.copy(sunDir).normalize().negate();
    if (!job && queue.length) job = queue.shift();
    if (job) {
      const t = performance.now(); // two thousandths of a second a picture, no more
      do {
        const r = job.it.next();
        if (r.done) known.set(job.g, r.value), (job = queue.shift() || null);
      } while (job && performance.now() - t < 2);
    }
    cam.getWorldDirection(dir);
    return eye.distanceToSquared(was) > 0.6 || dir.dot(wasDir) < 0.9995;
  };
  S.made = () => (was.copy(eye), wasDir.copy(dir)); // the shadows are fresh
  S.busy = () => !!job || queue.length > 0;
  return S;
})();
