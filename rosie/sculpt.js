// Modelling in clay: egg and sausage shapes melt into one smooth skin that bends with the bones. For Uncle Zak (zak.js) and Benji (benji.js).
// A piece is a distance: below 0 inside it, above 0 outside. The skin runs where the melted distance is 0.
const Sculpt = (() => {
  // egg(bone, middle, half sizes, colour, turn): turn = [x, y, z]
  const egg = (b, p, r, c, turn) => {
    const q = { b, c, p, r, box: Math.max(...r) };
    if (turn) q.m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...turn)).transpose().elements;
    q.d = (x, y, z) => {
      x -= p[0];
      y -= p[1];
      z -= p[2];
      if (q.m) {
        const m = q.m,
          a = m[0] * x + m[4] * y + m[8] * z,
          e = m[1] * x + m[5] * y + m[9] * z;
        z = m[2] * x + m[6] * y + m[10] * z;
        x = a;
        y = e;
      }
      const k0 = Math.hypot(x / r[0], y / r[1], z / r[2]),
        k1 = Math.hypot(x / (r[0] * r[0]), y / (r[1] * r[1]), z / (r[2] * r[2]));
      return k1 < 1e-6 ? -Math.min(...r) : (k0 * (k0 - 1)) / k1;
    };
    return q;
  };
  // sausage(bone, from, to, thick there, thick here, colour)
  const sausage = (b, p, e, r0, r1, c) => {
    const vx = e[0] - p[0],
      vy = e[1] - p[1],
      vz = e[2] - p[2],
      L = vx * vx + vy * vy + vz * vz || 1e-9;
    return {
      b, c, p, box: Math.sqrt(L) + Math.max(r0, r1), ends: [p, e, Math.max(r0, r1)],
      d(x, y, z) {
        x -= p[0];
        y -= p[1];
        z -= p[2];
        const t = clamp((x * vx + y * vy + z * vz) / L, 0, 1);
        return Math.hypot(x - vx * t, y - vy * t, z - vz * t) - r0 - (r1 - r0) * t;
      },
    };
  };
  // the distance to everything melted together. k: how far it melts. cuts: pieces scooped out. bump(x, y, z): added at the end
  function field({ parts, k = 0.025, cuts = [], kc = 0.02, bump }) {
    const n = parts.length,
      D = new Float64Array(n);
    return (x, y, z) => {
      let m = 1e9;
      for (let i = 0; i < n; i++) m = Math.min(m, (D[i] = parts[i].d(x, y, z)));
      let s = 0;
      for (let i = 0; i < n; i++) if (D[i] - m < k * 7) s += Math.exp((m - D[i]) / k);
      let d = m - k * Math.log(s);
      for (const c of cuts) {
        const e = -c.d(x, y, z),
          h = clamp(0.5 + (0.5 * (d - e)) / kc, 0, 1);
        d = e + (d - e) * h + kc * h * (1 - h);
      }
      return bump ? d + bump(x, y, z) : d;
    };
  }
  // o: field's, and res (size of the net), tint(colour, x, y, z, nx, ny, nz), soft (how far bones share the skin), blend (how far colours do), shade (0..1, dark in the folds)
  function skin(o) {
    const { parts, res = 0.025, soft = 0.045, blend = 0.03, shade = 0.55, tint, made = 2 } = o,
      F = field(o),
      lo = [1e9, 1e9, 1e9],
      hi = [-1e9, -1e9, -1e9];
    for (const q of parts)
      for (let a = 0; a < 3; a++) {
        const [e0, e1] = q.ends ? [Math.min(q.ends[0][a], q.ends[1][a]) - q.ends[2], Math.max(q.ends[0][a], q.ends[1][a]) + q.ends[2]] : [q.p[a] - (q.m ? q.box : q.r[a]), q.p[a] + (q.m ? q.box : q.r[a])];
        lo[a] = Math.min(lo[a], e0 - res * 2.5);
        hi[a] = Math.max(hi[a], e1 + res * 2.5);
      }
    const N = lo.map((l, a) => Math.ceil((hi[a] - l) / res / 4) * 4 + 1),
      [nx, ny, nz] = N,
      V = new Float32Array(nx * ny * nz).fill(1),
      at = (i, j, k) => i + nx * (j + ny * k),
      far = res * 2 * 1.74 + res * 1.5;
    // blocks of 4 far from the skin need only one look
    for (let c = 0; c < nz; c += 4)
      for (let b = 0; b < ny; b += 4)
        for (let a = 0; a < nx; a += 4) {
          const d = F(lo[0] + (a + 2) * res, lo[1] + (b + 2) * res, lo[2] + (c + 2) * res);
          if (d > far * 1.5) continue;
          const deep = d < -far * 1.5;
          for (let k = c; k < Math.min(nz, c + 4); k++)
            for (let j = b; j < Math.min(ny, b + 4); j++) for (let i = a; i < Math.min(nx, a + 4); i++) V[at(i, j, k)] = deep ? -1 : F(lo[0] + i * res, lo[1] + j * res, lo[2] + k * res);
        }
    const id = new Int32Array(V.length).fill(-1),
      p = [],
      ix = [],
      E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]],
      v = new Float64Array(8),
      e = res * 0.35,
      slope = (x, y, z) => {
        const a = F(x + e, y, z) - F(x - e, y, z),
          b = F(x, y + e, z) - F(x, y - e, z),
          c = F(x, y, z + e) - F(x, y, z - e),
          l = Math.hypot(a, b, c) || 1;
        return [a / l, b / l, c / l, l / (2 * e)];
      };
    for (let k = 0; k < nz - 1; k++)
      for (let j = 0; j < ny - 1; j++)
        for (let i = 0; i < nx - 1; i++) {
          let m = 0;
          for (let q = 0; q < 8; q++) if ((v[q] = V[at(i + (q & 1), j + ((q >> 1) & 1), k + (q >> 2))]) < 0) m |= 1 << q;
          if (!m || m === 255) continue;
          let x = 0,
            y = 0,
            z = 0,
            n = 0;
          for (const [a, b] of E) {
            if (v[a] < 0 === v[b] < 0) continue;
            const t = v[a] / (v[a] - v[b]);
            x += (a & 1) + t * ((b & 1) - (a & 1));
            y += ((a >> 1) & 1) + t * (((b >> 1) & 1) - ((a >> 1) & 1));
            z += (a >> 2) + t * ((b >> 2) - (a >> 2));
            n++;
          }
          id[at(i, j, k)] = p.length / 3;
          p.push(lo[0] + (i + x / n) * res, lo[1] + (j + y / n) * res, lo[2] + (k + z / n) * res);
        }
    for (let k = 1; k < nz - 1; k++)
      for (let j = 1; j < ny - 1; j++)
        for (let i = 1; i < nx - 1; i++) {
          const s = V[at(i, j, k)] < 0;
          for (const [q, a, b, c, d] of [[at(i + 1, j, k), [0, 1, 1], [0, 0, 1], [0, 0, 0], [0, 1, 0]], [at(i, j + 1, k), [1, 0, 1], [1, 0, 0], [0, 0, 0], [0, 0, 1]], [at(i, j, k + 1), [1, 1, 0], [0, 1, 0], [0, 0, 0], [1, 0, 0]]]) {
            if (V[q] < 0 === s) continue;
            const w = [a, b, c, d].map(([x, y, z]) => id[at(i - x, j - y, k - z)]);
            if (w.some((x) => x < 0)) continue;
            if (s) ix.push(w[0], w[1], w[2], w[0], w[2], w[3]);
            else ix.push(w[2], w[1], w[0], w[3], w[2], w[0]);
          }
        }
    const out = { p, n: [], c: [], t: [], bones: [], w: [], ix },
      cs = parts.map((q) => col(q.c)),
      kc = new THREE.Color(),
      by = {};
    for (let i = 0; i < p.length; i += 3) {
      let [x, y, z] = [p[i], p[i + 1], p[i + 2]],
        g = slope(x, y, z);
      // onto the skin itself
      const d = clamp(F(x, y, z) / Math.max(0.4, g[3]), -res, res);
      p[i] = x -= g[0] * d;
      p[i + 1] = y -= g[1] * d;
      p[i + 2] = z -= g[2] * d;
      g = slope(x, y, z);
      out.n.push(g[0], g[1], g[2]);
      let m = 1e9;
      const D = parts.map((q) => {
        const f = q.d(x, y, z);
        m = Math.min(m, f);
        return f;
      });
      for (const b in by) by[b] = 0;
      let r = 0,
        G = 0,
        B = 0,
        W = 0;
      parts.forEach((q, j) => {
        const a = Math.exp((m - D[j]) / soft),
          f = Math.exp((m - D[j]) / blend);
        by[q.b] = (by[q.b] || 0) + a;
        r += cs[j].r * f;
        G += cs[j].g * f;
        B += cs[j].b * f;
        W += f;
      });
      kc.setRGB(r / W, G / W, B / W);
      tint?.(kc, x, y, z, g[0], g[1], g[2]);
      // folds and hollows lie in the shade
      const h = 0.055,
        ao = lerp(1, clamp(F(x + g[0] * h, y + g[1] * h, z + g[2] * h) / h, 0.2, 1), shade);
      out.c.push(kc.r * ao, kc.g * ao, kc.b * (ao * 0.85 + 0.15 * ao * ao));
      const top = Object.entries(by).sort((a, b) => b[1] - a[1]).slice(0, 4),
        sum = top.reduce((a, b) => a + b[1], 0);
      for (let q = 0; q < 4; q++) out.bones.push(top[q]?.[0]), out.w.push(top[q] ? top[q][1] / sum : 0);
      out.t.push(y * 256, x * 256, z * 256, made);
    }
    return { ...out, F };
  }
  // from a point outwards: where does the skin begin? { p, n }
  function hit(F, [x, y, z], dir, far = 1.2) {
    const l = Math.hypot(...dir),
      d = dir.map((v) => v / l);
    let t = far;
    for (let i = 0; i < 60; i++) {
      const f = F(x + d[0] * t, y + d[1] * t, z + d[2] * t);
      if (f < 0.0004) break;
      t -= Math.max(0.0008, f * 0.8);
      if (t < 0) break;
    }
    const q = [x + d[0] * t, y + d[1] * t, z + d[2] * t],
      e = 0.006,
      n = [0, 1, 2].map((a) => {
        const u = [...q],
          v = [...q];
        u[a] += e;
        v[a] -= e;
        return F(...u) - F(...v);
      }),
      m = Math.hypot(...n) || 1;
    return { p: q, n: n.map((v) => v / m), t };
  }
  // clothes and lines painted with a Brush, moving exactly as the skin under them does
  function cling(k, parts, soft = 0.045) {
    const out = { p: [], n: [], c: [], t: [], bones: [], w: [], ix: [] };
    for (const key in k.b) {
      const q = k.b[key],
        base = out.p.length / 3,
        g = key === 'glow' ? 1.5 : 1;
      for (let i = 0; i < q.p.length; i += 3) {
        const D = parts.map((e) => e.d(q.p[i], q.p[i + 1], q.p[i + 2])),
          m = Math.min(...D),
          by = {};
        parts.forEach((e, j) => (by[e.b] = (by[e.b] || 0) + Math.exp((m - D[j]) / soft)));
        const top = Object.entries(by).sort((a, b) => b[1] - a[1]).slice(0, 4),
          sum = top.reduce((a, b) => a + b[1], 0);
        for (let j = 0; j < 4; j++) out.bones.push(top[j]?.[0]), out.w.push(top[j] ? top[j][1] / sum : 0);
      }
      for (const v of q.p) out.p.push(v);
      for (const v of q.n) out.n.push(v);
      for (const v of q.c) out.c.push(v * g);
      for (const v of q.t) out.t.push(v);
      for (const i of q.i) out.ix.push(base + i);
    }
    return out;
  }
  // cheap noise for curls: 0 in the middle of a curl, 1 between curls
  const hash = (i, j, k) => {
    const s = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453;
    return s - Math.floor(s);
  };
  function curls(x, y, z, size) {
    x /= size;
    y /= size;
    z /= size;
    const i = Math.floor(x),
      j = Math.floor(y),
      k = Math.floor(z);
    let m = 9;
    for (let a = -1; a < 2; a++)
      for (let b = -1; b < 2; b++)
        for (let c = -1; c < 2; c++) {
          const h = hash(i + a, j + b, k + c),
            u = i + a + 0.2 + 0.6 * h - x,
            v = j + b + 0.2 + 0.6 * ((h * 57.3) % 1) - y,
            w = k + c + 0.2 + 0.6 * ((h * 91.7) % 1) - z;
          m = Math.min(m, u * u + v * v + w * w);
        }
    return Math.min(1, Math.sqrt(m));
  }
  return { egg, sausage, field, skin, hit, cling, curls };
})();
