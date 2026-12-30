// The residents, visitors and food, modelled from simple rounded shapes. Everyone faces +z and stands about 1.7 units tall.
// A character is a Doll: painted parts pinned to named bones, merged into ONE skinned mesh, so it costs one draw call
// however many joints and faces it has. Index 0 is always the character's own right side (-x), 1 the left.
const DARK = '#3a2f42';
// Everything about people lives in here; only the last line gets out. HABITS is for the picture tool.
const { FOLK3, critter, person3, animate, HABITS, Moves, HEAD, folk: folk3, arcGeo: arc3 } = (() => {
MAT.skin = patch(new THREE.MeshLambertMaterial({ vertexColors: true }), { paint: 'felt', skin: 1 });
const arcGeo = (tube, arc) =>
  G3('arc' + tube + arc, () => new THREE.TorusGeometry(1, tube, 5, 12, arc).rotateZ((Math.PI - arc) / 2)); // a rainbow; turn it over for a smile
const smoothBall = (key, a, b, f) =>
  // a ball pushed about by f(v), with the normals worked out again
  G3('ball' + key, () => {
    const g = new THREE.SphereGeometry(1, a, b),
      p = g.attributes.position,
      v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) p.setXYZ(i, ...f(v.fromBufferAttribute(p, i)).toArray());
    g.computeVertexNormals();
    const n = g.attributes.normal;
    for (let j = 1; j < b; j++) {
      const i = j * (a + 1);
      v.fromBufferAttribute(n, i).add(new THREE.Vector3().fromBufferAttribute(n, i + a)).normalize();
      n.setXYZ(i, v.x, v.y, v.z);
      n.setXYZ(i + a, v.x, v.y, v.z);
    }
    for (let i = 0; i <= a; i++) {
      n.setXYZ(i, 0, 1, 0);
      n.setXYZ(b * (a + 1) + i, 0, -1, 0);
    }
    return g;
  });
// a ball on its way to being a box: bags, cushions, parcels
const PILLOW = () => smoothBall('pillow', 24, 16, (v) => v.multiplyScalar(1 / (Math.abs(v.x) ** 3.4 + Math.abs(v.y) ** 3.4 + Math.abs(v.z) ** 3.4) ** (1 / 3.4)));
const headForm = (v, chub) => {
  // cheeks: fuller below the eyes, a little flat on top
  const f = 1 + chub * Math.exp(-(((v.y + 0.35) / 0.5) ** 2));
  v.x *= f;
  v.z *= 1 + (f - 1) * 0.35;
  if (v.y > 0) v.y *= 0.97;
  return v;
};
const limbGeo = (len, r0, r1) =>
  G3('limb' + [len, r0, r1], () => {
    const m = (r0 + r1) / 2;
    return new THREE.LatheGeometry(
      [
        [0, -len - r1 * 0.9],
        [r1 * 0.7, -len - r1 * 0.6],
        [r1, -len],
        [lerp(r1, m, 0.7), -len * 0.66],
        [lerp(r0, m, 0.7), -len * 0.33],
        [r0, 0],
        [r0 * 0.7, r0 * 0.7],
        [0, r0],
      ].map(([x, y]) => new THREE.Vector2(x, y)),
      10,
    );
  });

// The same brushes as Kit with fewer triangles: how fine a shape is depends on how big it is.
class Brush extends Kit {
  add(geo, c, p, s, r, b, ao) {
    this.made = this.wet ? 6 : ao === 0 ? 1 : 2; // eyes shine, mouths stay clean, everything else is felt
    const at = this.b.lit?.p.length || 0;
    super.add(geo, c, p, s, r, b, ao);
    if (this.made === 2 && (!b || b === 'lit')) (this.log ||= []).push([at / 3, this.b.lit.p.length / 3, col(c)]); // for Doll.geometry, which tells cloth from fur
    return this;
  }
  s(c, p, s, r, b, ao) {
    const m = Array.isArray(s) ? Math.max(...s) : s;
    return this.add(m > 0.3 ? GEO.sph(22, 15) : m > 0.13 ? GEO.sph(13, 9) : m > 0.07 ? GEO.sph(9, 7) : GEO.sph(7, 5), c, p, s, r, b, ao);
  }
  e(c, p, s, r, b, ao) {
    return this.add((Array.isArray(s) ? Math.max(...s) : s) > 0.08 ? GEO.sph(12, 8) : GEO.sph(8, 6), c, p, s, r, b, ao);
  }
  x(c, p, w, h, d, rad, r, b, ao) {
    return this.add(GEO.box(w, h, d, rad, Math.min(w, h, d) < 0.055 ? 1 : 2), c, p, 1, r, b, ao);
  }
  c(c, p, rad, h, top = 1, r, b, ao) {
    return this.add(GEO.cyl(top, 20), c, p, [rad, h, rad], r, b, ao);
  }
  k(c, p, rad, h, r, b) {
    return this.add(GEO.cone(9), c, p, [rad, h, rad], r, b);
  }
  t(c, p, R, tube, arc = TAU, r, b) {
    const q = Array.isArray(R) ? R[0] : R,
      big = q > 0.1 ? 2 : q > 0.065 ? 1 : 0;
    return this.add(G3('ring' + tube + arc + big, () => new THREE.TorusGeometry(1, tube, [4, 6, 6][big], [9, 14, 24][big], arc)), c, p, R, r, b);
  }
  cap(c, p, rad, len, r, b) {
    return this.add(G3('pill' + rad + len, () => new THREE.CapsuleGeometry(rad, len, 1, 6)), c, p, 1, r, b);
  }
  lathe(c, pts, p, s = 1, b) {
    return this.add(new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 20), c, p, s, [0, 0, 0], b);
  }
  tube(c, pts, rad, b) {
    return this.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), pts.length * 2, rad, rad > 0.05 ? 9 : rad > 0.015 ? 6 : 4), c, [0, 0, 0], 1, [0, 0, 0], b);
  }
}
class Doll {
  constructor() {
    this.B = {};
    this.parts = [];
    this.bone('in', null, 0, 0, 0);
  }
  bone(n, up, x, y, z) {
    const u = this.B[up];
    this.B[n] = { n, up, p: [x, y, z], w: u ? [u.w[0] + x, u.w[1] + y, u.w[2] + z] : [x, y, z], i: Object.keys(this.B).length };
    return this;
  }
  // Paint on a bone, around its joint; `soft` blends towards another bone: { to, f(x,y,z) => 0..1 }. With `abs`, measured from the ground.
  on(n, soft, abs) {
    const k = new Brush();
    this.parts.push({ k, n, soft, abs });
    return k;
  }
  // a finished skin from sculpt.js; its places are measured from the ground
  wear(raw) {
    this.parts.push({ raw });
  }
  geometry() {
    const p = [],
      n = [],
      c = [],
      paint = [],
      si = [],
      sw = [],
      ix = [];
    for (const { k, n: name, soft, abs, raw } of this.parts) {
      if (raw) {
        const base = p.length / 3;
        for (const [to, from] of [[p, raw.p], [n, raw.n], [c, raw.c], [paint, raw.t], [sw, raw.w]]) for (const v of from) to.push(v);
        for (const b of raw.bones) si.push(b ? this.B[b].i : 0);
        for (const i of raw.ix) ix.push(base + i);
        continue;
      }
      const b = this.B[name],
        o = abs ? [0, 0, 0] : b.w,
        to = soft && this.B[soft.to].i,
        limb = /^(body|arm|el|leg|kn)/.test(name),
        leg = limb && /^(leg|kn)/.test(name),
        hd = limb && !leg && this.H && this.B.head.w;
      // people in sleeves wear cloth: every piece of the body in another colour than their hands is woven, not fur
      if (limb && this.hand)
        for (const [i, j, c] of k.log || []) if (Math.abs(c.r - this.hand.r) + Math.abs(c.g - this.hand.g) + Math.abs(c.b - this.hand.b) > 0.03) for (let v = i; v < j; v++) k.b.lit.t[v * 4 + 3] = 5;
      for (const key in k.b) {
        const q = k.b[key],
          base = p.length / 3,
          g = key === 'glow' ? 1.5 : 1;
        for (let i = 0; i < q.p.length; i += 3) {
          const [x, y, z] = [q.p[i], q.p[i + 1], q.p[i + 2]],
            w = soft ? clamp(soft.f(x, y, z), 0, 1) : 0;
          p.push(x + o[0], y + o[1], z + o[2]);
          n.push(q.n[i], q.n[i + 1], q.n[i + 2]);
          // soft shade where the head sits on the shoulders and where the legs go up into the clothes
          let a = 1;
          if (hd) a = 1 - 0.34 * smooth(1.62, 1.02, Math.hypot((x + o[0] - hd[0]) / this.H.s[0], (y + o[1] - hd[1]) / this.H.s[1], (z + o[2] - hd[2]) / this.H.s[2]));
          else if (leg) a = 1 - 0.3 * smooth(-0.1, 0, y + o[1] - this.B['leg' + name.at(-1)].w[1]);
          c.push(q.c[i] * g * a, q.c[i + 1] * g * a * (0.9 + 0.1 * a), q.c[i + 2] * g * (0.25 + 0.75 * a));
          si.push(b.i, to || 0, 0, 0);
          sw.push(1 - w, w, 0, 0);
        }
        for (const v of q.t) paint.push(v);
        for (const i of q.i) ix.push(base + i);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
    g.setAttribute('aT', new THREE.Int16BufferAttribute(paint, 4));
    g.setAttribute('skinIndex', new THREE.Uint8BufferAttribute(si, 4));
    g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
    // Slim builds shadow triangles after the first frame. Reserve their space
    // before upload so the renderer never abandons a live guest index buffer.
    if (!FIRE_LITE && ix.length >= 1500) {
      const Index = p.length / 3 < 65535 ? Uint16Array : Uint32Array;
      const index = new Index(ix.length * 2);
      index.set(ix);
      g.setIndex(new THREE.BufferAttribute(index, 1));
      g.setDrawRange(0, ix.length);
      g.userData.bodyIndices = ix.length;
    } else g.setIndex(ix);
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1, 0), 2.2);
    g.userData.used = new Set(); // skeletons whose bone textures go when the geometry goes
    g.addEventListener('dispose', () => {
      for (const s of g.userData.used) s.dispose();
      g.userData.used.clear();
    });
    return g;
  }
}
const _dolls = new Map(); // finished shapes, so the tenth ginger cat costs nothing to build
function folk(key, paint) {
  let D = _dolls.get(key);
  if (D) _dolls.delete(key);
  else {
    D = paint(new Doll());
    D.geo = D.geometry();
    D.inv = Object.values(D.B).map((b) => new THREE.Matrix4().makeTranslation(-b.w[0], -b.w[1], -b.w[2]));
    D.parts = null;
    D.alive = 0; // how many of them there are now
  }
  _dolls.set(key, D);
  D.alive++;
  // the oldest ones that nobody wears any more go, also from the graphics card, which would keep them for ever
  if (_dolls.size > 40)
    for (const [k, d] of _dolls) {
      if (_dolls.size <= 40) break;
      if (!d.alive) _dolls.delete(k), d.geo.dispose();
    }
  const g = new THREE.Group(),
    b = {},
    all = [];
  for (const d of Object.values(D.B)) {
    const o = (b[d.n] = new THREE.Bone());
    o.position.set(...d.p);
    o.rest = d.p;
    all.push(o);
    (b[d.up] || g).add(o);
  }
  const m = new THREE.SkinnedMesh(D.geo, MAT.skin);
  m.boundingSphere = D.geo.boundingSphere;
  m.castShadow = m.receiveShadow = true;
  const bones = new THREE.Skeleton(all, D.inv);
  // thrown away: the shape, which is kept for the next one, must let go of it, or every guest there ever was stays in memory
  bones.dispose = function () {
    D.geo.userData.used.delete(this);
    if (!this.gone) (this.gone = 1), D.alive--;
    THREE.Skeleton.prototype.dispose.call(this);
  };
  m.bind(bones, new THREE.Matrix4());
  g.add(m);
  // g: place and turn this. inner, body, head, hands: hang things on these. tall: top of the head. lookAt: world angle to face, or null.
  return { ...D.o, g, b, mesh: m, inner: b.in, body: b.body, head: b.head, hands: [b.el0 || b.arm0, b.el1 || b.arm1], tall: D.o.tall, lookAt: null, t: Math.random() * 9 };
}

/* ---------- faces ---------- */
const lookRot = (x, y, z) => [Math.atan2(-y, z), Math.asin(clamp(x, -1, 1)), 0];
function onHead(H, yaw, pitch, lift = 0) {
  // a point on the head and the way it faces
  const v = new THREE.Vector3(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)),
    d = v.clone().divide(new THREE.Vector3(...H.s)).normalize();
  headForm(v, H.chub);
  return { p: [v.x * H.s[0] + d.x * lift, v.y * H.s[1] + d.y * lift, v.z * H.s[2] + d.z * lift], r: lookRot(d.x, d.y, d.z) };
}
function headOn(D, c, H, up = 'head') {
  D.fur = c;
  D.H = H;
  const k = D.on(up);
  k.add(
    smoothBall('head' + H.chub, 30, 20, (v) => headForm(v, H.chub)),
    c,
    [0, 0, 0],
    H.s,
  );
  return k;
}
// One eye is a flat dome, and everything painted on it follows the dome: a round of size w x h around x, y, `up` above it.
// shade(v): how bright, v -1 at its foot to 1 at its top. rim: it goes on round the edge, into the head.
const domeGeo = (key, n, x, y, w, h, up, shade, rim) =>
  G3('dome' + key, () => {
    const p = [], m = [], c = [], ix = [], R = rim ? [0.5, 0.82, 0.97, 1] : [0.55, 1];
    const put = (a, q, back) => {
      let u = x + Math.cos(a) * w * q, v = y + Math.sin(a) * h * q;
      const l = Math.hypot(u, v);
      if (l > 1) (u /= l), (v /= l);
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      p.push(u, v, back ? -0.7 : z + up);
      m.push(u, v, Math.max(0.12, z));
      const s = shade ? shade(Math.sin(a) * q) : 1;
      c.push(s, s, s);
    };
    put(0, 0);
    R.forEach((q, j) => { for (let i = 0; i < n; i++) put((i / n) * TAU, q, rim && j === 3); });
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      ix.push(0, 1 + i, 1 + j);
      for (let q = 0; q < R.length - 1; q++) { const a = 1 + q * n; ix.push(a + i, a + n + i, a + j, a + j, a + n + i, a + n + j); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(m, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
    g.setIndex(ix);
    return g;
  });
// a cheek that fades into the coat round it. skin: see marking
function cheekOn(k, H, fur, pink, skin, w, h, lift) {
  const n = 18, p = [...skin(0, 0, lift)], q = [1], ix = [], R = [0.36, 0.62, 0.84, 1.02];
  for (const r of R) for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU;
    p.push(...skin(Math.cos(a) * w * r, Math.sin(a) * h * r, r > 1 ? -0.004 : lift));
    q.push(smooth(0.95, 0.12, r));
  }
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    ix.push(0, 1 + i, 1 + j);
    for (let m = 0; m < R.length - 1; m++) { const a = 1 + m * n; ix.push(a + i, a + n + i, a + j, a + j, a + n + i, a + n + j); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(p.map((v, i) => v / H.s[i % 3] ** 2), 3)); // lit like the head it lies on
  g.setIndex(ix);
  const at = k.b.lit?.c.length || 0;
  k.add(g, fur, [0, 0, 0], 1, [0, 0, 0], 'lit', 0.001);
  for (let i = 0; i < q.length; i++) {
    const c = mixc(fur, pink, q[i] * 0.85),
      t = 1 - 0.22 * (1 - smooth(0, 0.75, (p[i * 3 + 1] / H.s[1] + 1) / 1.97)); // the same shade as Kit gives the head
    k.b.lit.c.splice(at + i * 3, 3, c.r * t, c.g * t, c.b * (t * 0.75 + 0.25));
  }
}
// A pale face laid over the head: the part of the ball (at p, half sizes s) that stands out of the head, cut along the true line where they meet, so that its edge is smooth.
function bib(k, H, c, p, s, r) {
  const M = new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...(r || [0, 0, 0]))), new THREE.Vector3(...s)).invert(),
    f = new THREE.Vector3(...p).add(new THREE.Vector3(0, 0, s[2]).applyEuler(new THREE.Euler(...(r || [0, 0, 0])))).normalize(), // the middle of it
    a = new THREE.Vector3(0, 1, 0).addScaledVector(f, -f.y).normalize(),
    b = new THREE.Vector3().crossVectors(a, f),
    d = new THREE.Vector3(), o = new THREE.Vector3(), q = new THREE.Vector3(), O = new THREE.Vector3().applyMatrix4(M),
    turn = (i) => ((i / n) * TAU - (s[0] > s[1] ? 0.3 : -0.2) * Math.sin((i / n) * TAU * 2)), // closer together where the shape comes to a point
    dir = (t, e) => d.copy(f).multiplyScalar(Math.cos(e)).addScaledVector(b, Math.cos(t) * Math.sin(e)).addScaledVector(a, Math.sin(t) * Math.sin(e)),
    far = () => { // how far out the ball reaches this way, 0: not at all
      o.copy(d).applyMatrix4(M).sub(O);
      const A = o.dot(o), B = O.dot(o), D = B * B - A * (O.dot(O) - 1);
      return D < 0 ? 0 : (-B + Math.sqrt(D)) / A;
    },
    skin = () => { // and the head
      let t = 0.45;
      for (let i = 0; i < 7; i++) {
        q.copy(d).multiplyScalar(t);
        const F = 1 + H.chub * Math.exp(-(((q.y / H.s[1] + 0.35) / 0.5) ** 2));
        t /= Math.hypot(q.x / H.s[0] / F, q.y / H.s[1] / (q.y > 0 ? 0.97 : 1), q.z / H.s[2] / (1 + (F - 1) * 0.35));
      }
      return t;
    },
    n = 28, R = [0.3, 0.58, 0.8, 0.93, 1, 1.05], P = [], ix = [];
  dir(0, 0);
  d.multiplyScalar(Math.max(far(), skin() + 0.004));
  P.push(d.x, d.y, d.z);
  const E = [];
  for (let i = 0; i < n; i++) {
    let lo = 0, hi = 1.9;
    for (let e = 0.05; e < 1.9; e += 0.05) { dir(turn(i), e); if (far() < skin()) { hi = e; break; } lo = e; }
    for (let j = 0; j < 9; j++) { const e = (lo + hi) / 2; dir(turn(i), e); if (far() < skin()) hi = e; else lo = e; }
    E.push(lo);
  }
  for (let m = 0; m < 3; m++) E.splice(0, n, ...E.map((e, i) => (e * 2 + E[(i + 1) % n] + E[(i + n - 1) % n]) / 4)); // long points end round
  for (const r of R) for (let i = 0; i < n; i++) {
    dir(turn(i), E[i] * r);
    const h = skin();
    d.multiplyScalar(r > 1 ? h - 0.012 : Math.max(far(), h + 0.009));
    P.push(d.x, d.y, d.z);
  }
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    ix.push(0, 1 + i, 1 + j);
    for (let m = 0; m < R.length - 1; m++) { const a = 1 + m * n; ix.push(a + i, a + n + i, a + j, a + j, a + n + i, a + n + j); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setIndex(ix);
  g.computeVertexNormals();
  return k.add(g, c, [0, 0, 0], 1, [0, 0, 0], 'lit', 0.16);
}
/* o: yaw, pit, r (eye), tall, iris, white, lid, lash, brow (colour), browW, blush, mouth: 'smile' | 'cat' | 0, my, mz, mw, seen: point placer */
function faceOn(D, H, o) {
  const r = o.r || 1,
    tall = o.tall || 1.45,
    R = 0.07 * r,
    put = o.put || ((yaw, pit, lift) => onHead(H, yaw, pit, lift)),
    joy = D.bone('joy', 'head', 0, 0, 0).on('joy'),
    shut = D.bone('shut', 'head', 0, 0, 0).on('shut'),
    ink = o.ink || DARK,
    odd = o.odd ?? (Math.sin((o.yaw * 91 + r * 57 + (H ? H.s[0] : 0) * 133) * 7) > 0 ? 1 : -1); // nobody's face is quite even: one brow a little higher, the smile a little to that side
  for (const s of [-1, 1]) {
    const i = s < 0 ? 0 : 1,
      e = put(s * o.yaw, o.pit, 0),
      k = D.bone('eye' + i, 'head', ...e.p).on('eye' + i);
    if (o.eye) Hair.eye(k, s, o.yaw, o.pit, o.eye); // people: hair.js
    else {
    k.push(0, 0, 0, e.r[1], 1, e.r[0]);
    const E = [R, R * tall, 0.036],
      paint = (g, c, b) => k.add(g, c, [0, 0, 0], E, [0, 0, 0], b || 'lit', 0);
    k.wet = 1;
    if (o.white) k.add(domeGeo('white', 22, 0, 0, 1, 1, 0, 0, 1), '#fffdf8', [0, 0, -0.012], [R * 1.45, R * tall * 1.22, 0.036]);
    paint(domeGeo('eye', 22, 0, 0, 1, 1, 0, 0, 1), ink);
    // the colour glows at the foot of the eye, where the light comes out again, and sinks into the dark above
    paint(domeGeo('iris', 18, 0, -0.27, 0.74, 0.6, 0.13, (v) => lerp(1.3, 0.3, smooth(-0.75, 0.85, v))), o.iris || '#7a5a5c');
    paint(domeGeo('pupil', 12, 0, -0.1, 0.36, 0.4, 0.2), ink);
    k.wet = 0;
    paint(domeGeo('light', 14, 0.27, 0.42, 0.35, 0.3, 0.26), '#ffffff', 'glow');
    paint(domeGeo('spark', 8, -0.34, -0.5, 0.15, 0.11, 0.26), '#ffffff', 'glow');
    if (o.lid)
      k.add(GEO.sph(16, 9), o.lid, [0, R * tall * 0.86, 0.006], [R * 1.22, R * tall * (o.lidH || 0.5), 0.042], [0, 0, s * (o.lidA || 0)], 'lit', 0);
    if (o.lash)
      for (const j of [0, 1])
        k.add(smoothBall('lash', 8, 6, (v) => ((v.x *= 1), (v.y = v.y * (1 - 0.6 * smooth(-0.5, 1, Math.abs(v.x))) + 0.5 * v.x * v.x), v)), ink, [s * R * (0.92 + j * 0.12), R * tall * (0.62 - j * 0.42), 0], [0.036, 0.0125, 0.012], [0, 0, s * (0.75 - j * 0.45)], 'lit', 0);
    k.pop();
    }
    const j = put(s * o.yaw, o.pit, 0.012),
      A = R * (o.white ? 1.35 : 1.12);
    joy.push(...j.p, j.r[1], 1, j.r[0]).add(arcGeo(0.21, 2.7), ink, [0, -A * 0.35, 0], [A, A * 0.95, A * 0.8], [0, 0, 0], 'lit', 0).pop();
    shut.push(...j.p, j.r[1], 1, j.r[0]).add(arcGeo(0.2, 2.3), ink, [0, A * 0.5, 0], [A, A * 0.8, A * 0.8], [0, 0, Math.PI], 'lit', 0).pop();
    if (o.brow && o.eye) {
      const p = o.pit + (o.browUp || 0.4) + (s === odd ? 0.02 : -0.012);
      Hair.brow(D.bone('brow' + i, 'head', ...put(s * o.yaw * 0.98, p, 0).p).on('brow' + i), s, o.yaw * 0.98, p, o.brow, o.browW);
    } else if (o.brow) {
      const w = put(s * o.yaw * 0.96, o.pit + (o.browUp || 0.4) + (s === odd ? 0.022 : -0.012), 0.004),
        q = D.bone('brow' + i, 'head', ...w.p).on('brow' + i);
      q.add(smoothBall('brow', 10, 6, (v) => ((v.y *= 1 - 0.45 * v.x * v.x), (v.y -= 0.95 * v.x * v.x), v)), o.brow, [0, 0, 0], [0.064 * (o.browW || 1), 0.019 * (o.browH || 1), 0.022], [w.r[0], w.r[1], -s * ((o.browA ?? -0.05) + (s === odd ? -0.05 : 0.02))], 'lit', 0);
    }
    if (o.blush !== 0) {
      const [y, p] = o.cheek || [o.yaw + (o.blushOut || 0.32), o.pit - 0.32],
        c = put(s * (o.yaw + (o.blushOut || 0.32)), o.pit - 0.32, 0),
        pink = o.blush || '#ff8f9c',
        q = D.on('head');
      if (H) {
        const lift = Math.max(0.004, Math.hypot(...c.p) - Math.hypot(...onHead(H, s * y, p).p)); // some faces have a cushion under the cheek
        cheekOn(q, H, col(o.fur || D.fur), pink, headSkin(H, s * y, p), 0.098, 0.07, lift);
      } else q.add(GEO.sph(14, 5), pink, c.p, [0.066, 0.042, 0.0165], c.r, 'lit', 0);
    }
  }
  if (o.mouth !== 0) {
    const m = o.mp ? { p: o.mp, r: [o.mr || 0.15, 0, 0] } : put(0, o.my ?? -0.3, 0.004),
      w = 0.055 * (o.mw || 1),
      a = D.bone('smile', 'head', ...m.p).on('smile');
    a.push(odd * w * 0.06, 0, 0, 0, 1, m.r[0], odd * 0.075);
    if (o.mouth === 'cat') for (const s of [-1, 1]) a.add(arcGeo(0.22, 2.6), '#6b3a48', [s * w * 0.72, w * 0.3, 0], [w * 0.74, w * 0.72, w * 0.8], [0, 0, Math.PI + s * 0.12], 'lit', 0);
    else a.add(arcGeo(0.19, 2.2), '#6b3a48', [0, w * 0.75, 0], [w * 1.15, w * 1.05, w], [0, 0, Math.PI], 'lit', 0);
    const q = D.bone('open', 'head', ...m.p).on('open');
    q.push(0, 0, 0, 0, 1, m.r[0]);
    q.add(GEO.sph(10, 6), '#7a2f40', [0, -w * 0.25, 0], [w * 1.12, w * 1.05, 0.022], [0, 0, 0], 'lit', 0);
    q.add(GEO.sph(7, 5), '#ff8f98', [0, -w * 0.75, 0.009], [w * 0.72, w * 0.48, 0.019], [0, 0, 0], 'lit', 0);
  }
}

/* ---------- bodies ---------- */
// Arms, legs and the body's own joints. o: hip [x,y], leg {len,r,c,foot,fs}, arm {x,y,z,len,r,c,hand,cuff}, hy, H
function joints(D, o) {
  const [hx, hipY] = o.hip || [0.14, 0.32];
  D.bone('body', 'in', 0, hipY, 0).bone('head', 'body', 0, o.hy - hipY, o.hz || 0);
  D.o = { hip: hipY, size: o.size || 1, armZ: o.armZ ?? 0.3, gait: o.gait || 'trot', habit: o.habit || 'glance', blink: 3.4 + (o.hy % 0.37) * 5, tall: (o.tall || o.hy + 0.5) * (o.size || 1), seat: o.seat, perch: o.perch, back: o.back || 0, skirt: o.skirt || false, toes: o.toes || 0, hipX: hx, knee: o.leg ? o.leg.len / 2 : 0, foot: o.leg ? o.leg.fs || [0.115, 0.08, 0.165] : null };
  D.o.pic = o.pic || [(o.hy - 0.17) * D.o.size, 0.42, 4.7 * D.o.size]; // for portraits: look at, camera height above that, distance
  if (o.arm?.hand && !col(o.arm.hand).equals(col(o.arm.c))) D.hand = col(o.arm.hand);
  for (const i of [0, 1]) {
    const s = i ? 1 : -1,
      a = o.arm,
      l = o.leg;
    if (a) {
      const r = a.r || 0.085,
        half = a.len / 2,
        r1 = a.r1 || r * 0.92;
      D.bone('arm' + i, 'body', s * a.x, a.y - hipY, a.z || 0).bone('el' + i, 'arm' + i, 0, -half, 0);
      D.on('arm' + i, { to: 'el' + i, f: (x, y) => smooth(half * 0.55, half * 1.45, -y) }).add(limbGeo(a.len, r, r1), a.c);
      const h = D.on('el' + i),
        R = a.hr || r * 1.16;
      if (a.cuff) h.t(a.cuff, [0, -half + 0.03, 0], r1 * 1.05, 0.34, TAU, [Math.PI / 2, 0, 0]);
      h.add(GEO.sph(12, 8), a.hand || a.c, [0, -half - R * 0.62, 0.004], [R * 0.92, R * 1.05, R * 0.95]);
      h.add(GEO.sph(7, 5), a.hand || a.c, [-s * R * 0.55, -half - R * 0.3, R * 0.62], [R * 0.4, R * 0.52, R * 0.42], [0.4, 0, s * 0.5]);
      a.more?.(h, s, -half - R * 0.62, R);
    }
    if (l) {
      const r = l.r || 0.1,
        half = l.len / 2;
      D.bone('leg' + i, 'in', s * hx, hipY, 0).bone('kn' + i, 'leg' + i, 0, -half, 0);
      D.on('leg' + i, { to: 'kn' + i, f: (x, y) => smooth(half * 0.6, half * 1.4, -y) }).add(limbGeo(l.len, r, l.r1 || r * 0.9), l.c);
      const f = D.on('kn' + i),
        [w, h, d] = l.fs || [0.115, 0.08, 0.165];
      f.add(GEO.sph(14, 9), l.foot || l.c, [0, -hipY + half + h * 0.85, d * 0.33], [w, h, d], [0, s * 0.18, 0]);
      if (l.sole) f.add(GEO.sph(18, 5), l.sole, [0, -hipY + half + 0.012, d * 0.34], [w * 1.06, 0.03, d * 1.05], [0, s * 0.18, 0], 'lit', 0);
      l.more?.(f, s, -hipY + half, d);
    }
  }
  return D.on('body', null, 1);
}
// more points along a profile, so that a belly is round and not folded
const curvy = (pts) => {
  const q = pts.map(([x, y]) => new THREE.Vector3(x, y, 0)),
    r = new THREE.CatmullRomCurve3(q.slice(1, -1), false, 'centripetal');
  return [pts[0], ...r.getPoints((pts.length - 3) * 3).map((v) => [v.x, v.y]), pts.at(-1)];
};
// How wide a body is at each height, so that clothes can lie on it: k.R(y)
const measure = (k, pts, y0, deep) => {
  k.R = (y) => {
    const q = y - y0;
    for (let i = 1; i < pts.length - 1; i++) if (pts[i][1] >= q) return lerp(pts[i - 1][0], pts[i][0], clamp((q - pts[i - 1][1]) / (pts[i][1] - pts[i - 1][1] || 1), 0, 1));
    return pts.at(-2)[0];
  };
  k.deep = deep;
  return pts;
};
// A piece of cloth laid on the body, with soft corners and a hem that tucks in.
// y0..y1: from, to. w: half its width, or w(v) with v 0..1 going up. o: at (angle round the body), off (how proud it stands), trim (colour of the hem)
function panel(k, c, y0, y1, w, o = {}) {
  const nu = o.nu || 10,
    nv = o.nv || 8,
    W = typeof w === 'function' ? w : () => w,
    round = o.round ?? 0.05,
    spot = (u, v, off) => {
      // u -1..1 across, v 0..1 up
      const y = lerp(y0, y1, v),
        r = k.R(y) + off,
        e = Math.min(v, 1 - v) * (y1 - y0),
        cut = e < round ? round - Math.sqrt(round * round - (round - e) ** 2) : 0,
        a = (o.at || 0) + (o.back && u * o.at > 0 ? u * (Math.PI + 0.01 - Math.abs(o.at)) : (u * (W(v) - cut)) / k.R(y)); // back: meets its twin in a seam behind
      return [Math.sin(a) * r, y, Math.cos(a) * r * k.deep];
    },
    off = o.off ?? 0.022,
    p = [],
    ix = [];
  for (let j = -1; j <= nv + 1; j++)
    for (let i = -1; i <= nu + 1; i++) {
      const edge = i < 0 || i > nu || j < 0 || j > nv;
      p.push(...spot(clamp((i / nu) * 2 - 1, -1, 1), clamp(j / nv, 0, 1), edge ? -0.012 : off));
    }
  const n = nu + 3;
  for (let j = 0; j < nv + 2; j++) for (let i = 0; i < nu + 2; i++) ix.push(j * n + i, j * n + i + 1, j * n + i + n, j * n + i + 1, j * n + i + n + 1, j * n + i + n);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setIndex(ix);
  g.computeVertexNormals();
  k.add(g, c, [0, 0, 0], 1, [0, 0, 0], 'lit', o.ao ?? 0.08);
  if (o.trim) {
    const q = [];
    for (let i = 0; i <= nu; i++) q.push(spot((i / nu) * 2 - 1, 0, off));
    for (let j = 1; j <= nv; j++) q.push(spot(1, j / nv, off));
    for (let i = nu - 1; i >= 0; i--) q.push(spot((i / nu) * 2 - 1, 1, off));
    for (let j = nv - 1; j > 0; j--) q.push(spot(-1, j / nv, off));
    k.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(q.map((v) => new THREE.Vector3(...v)), true), Math.round(q.length * 1.3), o.hem || 0.011, 4, true), o.trim, [0, 0, 0], 1, [0, 0, 0], 'lit', 0);
  }
}
// A marking in the coat (a spot, a splash of paint): it follows the skin and does not stand off it.
// skin(a, b, lift): the point at a sideways and b up, in metres from the middle. Its outline is a little uneven, so no two are alike.
function marking(k, c, skin, w, h = w, seed = 0, lift = 0.007) {
  const n = 16,
    p = [...skin(0, 0, lift)],
    ix = [];
  for (const [q, up] of [[0.4, lift], [0.75, lift], [1, lift * 0.8], [1.03, -0.012]])
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU,
        r = q * (1 + 0.13 * Math.sin(a * 3 + seed * 2.1) + 0.07 * Math.sin(a * 5 + seed));
      p.push(...skin(Math.cos(a) * w * r, Math.sin(a) * h * r, up));
    }
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    ix.push(0, 1 + i, 1 + j);
    for (let m = 0; m < 3; m++) {
      const a = 1 + m * n;
      ix.push(a + i, a + n + i, a + j, a + j, a + n + i, a + n + j);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setIndex(ix);
  g.computeVertexNormals();
  k.add(g, c, [0, 0, 0], 1, [0, 0, 0], 'lit', 0);
}
// markings on something turned: round(y) is how wide it is at height y
const roundSkin = (round, at, y0) => (a, b, lift) => {
  const y = y0 + b,
    r = round(y),
    q = at + a / r;
  return [Math.sin(q) * (r + lift), y, Math.cos(q) * (r + lift)];
};
const profileAt = (pts, y) => {
  for (let i = 1; i < pts.length; i++) if (pts[i][1] >= y) return lerp(pts[i - 1][0], pts[i][0], clamp((y - pts[i - 1][1]) / (pts[i][1] - pts[i - 1][1]), 0, 1));
  return pts.at(-1)[0];
};
const headSkin = (H, yaw, pit) => (a, b, lift) => onHead(H, yaw + a / (H.s[0] * Math.max(0.35, Math.cos(pit))), pit + b / H.s[1], lift).p;
// two braces from the bib, over the shoulders, crossing down to the waist behind
const braces = (k, c, x, y0, y1, r = 0.028) => {
  const a = x / k.R(y0),
    top = Math.min(0.9, y0 + 0.16);
  for (const s of [-1, 1]) k.tube(c, [[a, y0], [a + 0.35, (y0 + top) / 2 + 0.03], [1.5, top], [2.3, top - 0.05], [2.75, (top + y1) / 2], [3.0, y1]].map(([q, y]) => [Math.sin(s * q) * (k.R(y) + 0.018), y, Math.cos(q) * (k.R(y) + 0.018) * k.deep]), r);
};
// a small thing sewn on at height y, sideways by x
const sewn = (k, x, y, off = 0.02) => {
  const r = k.R(y),
    a = x / r,
    t = Math.atan2(k.R(y - 0.03) - k.R(y + 0.03), 0.06);
  return { p: [Math.sin(a) * (r + off), y, Math.cos(a) * (r + off) * k.deep], r: [-t, a, 0] };
};
const buttonOn = (k, c, x, y, r = 0.03, off = 0.02) => {
  const q = sewn(k, x, y, off);
  k.push(...q.p, q.r[1], 1, q.r[0]);
  k.add(GEO.sph(10, 5), c, [0, 0, 0], [r, r, r * 0.55], [0, 0, 0], 'lit', 0);
  for (const s of [-1, 1]) k.add(GEO.sph(5, 3), mixc(c, '#3a2a38', 0.45), [s * r * 0.32, 0, r * 0.5], [r * 0.16, r * 0.16, r * 0.1], [0, 0, 0], 'lit', 0);
  k.pop();
};
const heartOn = (k, c, x, y, r = 0.05, off = 0.03) => {
  const q = sewn(k, x, y, off);
  k.push(...q.p, q.r[1], 1, q.r[0]);
  for (const s of [-1, 1]) k.add(GEO.sph(8, 5), c, [s * r * 0.42, 0, 0], [r * 0.52, r * 0.85, r * 0.22], [0, 0, -s * 0.68], 'lit', 0);
  k.pop();
};
// two points of a shirt collar
const collar = (k, c, y, o = {}) => {
  for (const s of [-1, 1]) {
    const q = sewn(k, s * (o.x || 0.085), y, 0.018);
    k.push(...q.p, q.r[1], 1, q.r[0], s * (o.a ?? 0.5));
    k.add(o.round ? GEO.sph(12, 7) : smoothBall('collar', 12, 7, (v) => ((v.x *= 1 - 0.75 * smooth(0.4, -1, v.y)), v)), c, [0, 0, 0], [o.w || 0.095, o.h || 0.075, 0.024], [0, 0, 0], 'lit', 0.05);
    k.pop();
  }
};
const bowOn = (k, c, y, r = 0.08, off = 0.03) => {
  const q = sewn(k, 0, y, off);
  k.push(...q.p, 0, 1, q.r[0]);
  for (const s of [-1, 1]) {
    k.add(smoothBall('bowloop', 12, 8, (v) => ((v.y *= 0.5 + 0.5 * Math.abs(v.x + 0.6) / 1.2), v)), c, [s * r * 0.85, 0, 0], [s * r, r * 0.8, r * 0.42], [0, 0, s * 0.16], 'lit', 0.08);
    k.add(lock, mixc(c, '#3a2a48', 0.1), [s * r * 0.45, -r * 0.85, -0.004], [r * 0.34, r * 0.8, r * 0.2], [0, 0, s * 0.45], 'lit', 0.05);
  }
  k.add(GEO.sph(8, 6), mixc(c, '#3a2a48', 0.16), [0, 0, r * 0.2], [r * 0.34, r * 0.4, r * 0.34], [0, 0, 0], 'lit', 0);
  k.pop();
};
const pear = (k, c, w, h, y0, o = {}) =>
  // a soft bottle: w widest, h tall, y0 its foot
  k.lathe(
    c,
    measure(k, curvy([
      [0, 0],
      [w * 0.8, h * 0.02],
      [w, h * (o.low || 0.2)],
      [w * 0.95, h * 0.42],
      [w * (o.mid || 0.72), h * 0.7],
      [w * (o.top || 0.42), h * 0.93],
      [0, h],
    ]), y0, o.deep || 0.9),
    [0, y0, 0],
    [1, 1, o.deep || 0.9],
  );
const torso = (k, c, belly, l = 1) => {
  k.lathe(
    c,
    measure(k, curvy([
      [0, 0],
      [0.3, 0.02],
      [0.35, 0.14],
      [0.31, 0.36],
      [0.21, 0.58],
      [0.12, 0.64],
      [0, 0.66],
    ]), 0.24, 0.9),
    [0, 0.24, 0],
    [1, l, 0.9],
  );
  if (belly) k.s(belly, [0, 0.5, 0.13], [0.23, 0.25, 0.2]);
};
const hoop = (k, c, y, r, tube = 0.1, deep = 0.9) => k.t(c, [0, y, 0], [r, r * deep, r], tube, TAU, [Math.PI / 2, 0, 0]);
function hatKit(k, a, c, y = 0.3) {
  // hats and small things to wear, placed on a head of radius ~.46
  const d = mixc(c, '#3a2a48', 0.3);
  if (a === 'straw') {
    k.c('#f3d48a', [0, y - 0.02, 0], 0.62, 0.05, 1);
    k.s('#f3d48a', [0, y + 0.04, 0], [0.36, 0.27, 0.36]);
    k.c(c, [0, y + 0.05, 0], 0.365, 0.08, 0.98);
  }
  if (a === 'beret') {
    k.s(c, [0.06, y + 0.08, -0.02], [0.45, 0.17, 0.43], [0, 0, -0.18]);
    k.cap(d, [0.08, y + 0.25, 0], 0.025, 0.06);
  }
  if (a === 'bow') {
    for (const s of [-1, 1]) k.s(c, [s * 0.15 + 0.1, y + 0.15, 0.12], [0.14, 0.11, 0.07], [0, 0, s * 0.4]);
    k.s(d, [0.1, y + 0.15, 0.14], 0.06);
  }
  if (a === 'flower') {
    for (let i = 0; i < 5; i++)
      k.e(c, [0.27 + 0.085 * Math.cos((i * TAU) / 5), y + 0.03 + 0.085 * Math.sin((i * TAU) / 5), 0.27], [0.06, 0.06, 0.035]);
    k.e('#ffd24d', [0.27, y + 0.03, 0.3], 0.045);
  }
  if (a === 'sou') {
    k.s(c, [0, y - 0.02, -0.03], [0.5, 0.3, 0.48]);
    k.c(c, [0, y - 0.03, -0.06], 0.62, 0.045, 0.9, [-0.12, 0, 0]);
  }
  if (a === 'chef') {
    k.c('#ffffff', [0, y + 0.12, 0], 0.3, 0.2, 1.05);
    for (let i = 0; i < 6; i++)
      k.s('#ffffff', [0.2 * Math.cos((i * TAU) / 6), y + 0.29, 0.2 * Math.sin((i * TAU) / 6)], [0.19, 0.15, 0.19]);
    k.s('#ffffff', [0, y + 0.34, 0], 0.2);
  }
  if (a === 'glasses') for (const s of [-1, 1]) k.t(d, [s * 0.175, 0, 0.435], 0.115, 0.13, TAU, [0, s * 0.3, 0]);
  if (a === 'captain') {
    // a soft white crown, wider than its band, worn a little back
    k.push(0, y - 0.02, -0.02, 0, 1, -0.08);
    k.c('#22345c', [0, 0.05, 0], 0.4, 0.11, 1.02);
    k.t('#ffd24d', [0, 0.035, 0], 0.402, 0.045, TAU, [Math.PI / 2, 0, 0]);
    k.s('#ffffff', [0, 0.17, -0.01], [0.5, 0.115, 0.48]);
    k.add(GEO.sph(10, 6), '#1b2847', [0, 0.0, 0.32], [0.3, 0.035, 0.2], [0.3, 0, 0]);
    k.s('#ffd24d', [0, 0.1, 0.42], [0.06, 0.065, 0.03]);
    k.e('#22345c', [0, 0.1, 0.445], [0.025, 0.03, 0.02]);
    k.pop();
  }
  if (a === 'post') {
    k.c(c, [0, y + 0.08, 0], 0.4, 0.16, 0.92);
    k.c(d, [0, y + 0.02, 0], 0.41, 0.06);
    k.add(GEO.sph(10, 6), d, [0, y - 0.01, 0.3], [0.27, 0.03, 0.18], [0.2, 0, 0]);
    k.s('#ffd24d', [0, y + 0.1, 0.38], 0.05);
  }
  if (a === 'kerchief') {
    k.add(new THREE.SphereGeometry(1, 14, 7, 0, TAU, 0, 1.25), c, [0, 0.03, -0.05], [0.55, 0.525, 0.54], [-0.3, 0, 0]);
    k.push(0, 0.03, -0.05, 0, [0.55, 0.525, 0.54], -0.3);
    for (const [u, v] of [
      [-0.62, 0.98],
      [0.02, 1.02],
      [0.66, 0.98],
      [-0.35, 0.5],
      [0.5, 0.52],
      [1.45, 0.9],
      [-1.45, 0.9],
      [2.4, 0.7],
      [-2.4, 0.7],
      [3.14, 1.02],
    ])
      k.e(
        '#ffffff',
        [Math.sin(u) * Math.sin(v), Math.cos(v), Math.cos(u) * Math.sin(v)],
        [0.075, 0.03, 0.075],
        [Math.cos(u) * v, 0, -Math.sin(u) * v],
        'lit',
        0,
      );
    k.pop();
    for (const s of [-1, 1]) k.s(c, [s * 0.1, -0.12, -0.5], [0.11, 0.07, 0.06], [0, 0, s * 0.7]);
  }
  if (a === 'bobble') {
    k.add(new THREE.SphereGeometry(1, 14, 7, 0, TAU, 0, 1.4), '#5fa8dc', [0, 0.06, -0.02], [0.51, 0.52, 0.49], [-0.15, 0, 0]);
    k.t('#ffffff', [0, 0.16, -0.01], 0.47, 0.13, TAU, [Math.PI / 2 - 0.15, 0, 0]);
    k.s('#ffffff', [0, 0.64, -0.1], 0.13);
  }
  if (a === 'crown')
    for (let i = 0; i < 11; i++) {
      const a = (i * TAU) / 11,
        X = 0.4 * Math.cos(a),
        Z = 0.38 * Math.sin(a);
      k.e('#6fb85c', [X * 1.03, 0.25, Z * 1.03], [0.09, 0.05, 0.09]);
      for (let j = 0; j < 5; j++)
        k.e(
          i % 2 ? '#ffffff' : '#ff9fbd',
          [X * 1.1 + 0.055 * Math.cos((j * TAU) / 5), 0.3 + 0.055 * Math.sin((j * TAU) / 5), Z * 1.1 + 0.02],
          [0.045, 0.045, 0.04],
        );
      k.e('#ffd24d', [X * 1.18, 0.3, Z * 1.18], 0.03);
    }
}
const scarf = (k, c) => {
  k.t(c, [0, 0.86, 0], 0.23, 0.36, TAU, [Math.PI / 2, 0, 0]);
  k.x(c, [0.13, 0.7, 0.26], 0.13, 0.3, 0.06, 0.03, [-0.15, 0, -0.15]);
};
const apron = (k, c, w = 1) => {
  // a skirt, a bib, one deep pocket with a heart on it, and strings tied in a bow behind
  const hem = mixc(c, '#ffffff', 0.55),
    d = mixc(c, '#5a3a48', 0.18);
  panel(k, c, 0.3, 0.6, (v) => (0.33 - 0.05 * v) * w, { trim: hem, off: 0.03, nu: 14 });
  panel(k, c, 0.55, 0.78, (v) => (0.17 - 0.03 * v) * w, { trim: hem, off: 0.034, round: 0.04 });
  panel(k, d, 0.36, 0.5, 0.12, { trim: hem, off: 0.045, nv: 5 });
  heartOn(k, hem, 0, 0.44, 0.036, 0.055);
  const at = (a, y, o = 0.012) => [Math.sin(a) * (k.R(y) + o), y, Math.cos(a) * (k.R(y) + o) * k.deep];
  k.tube(d, [0.9, 1.4, 1.9, 2.4, 2.9, 3.4, 3.9, 4.4, 4.9, 5.4].map((a) => at(a, 0.585)), 0.02);
  for (const s of [-1, 1]) {
    k.s(d, [s * 0.075, 0.585, -(k.R(0.585) + 0.035) * k.deep], [0.075, 0.052, 0.03], [0, 0, s * 0.3]);
    k.add(lock, d, [s * 0.04, 0.5, -(k.R(0.5) + 0.03) * k.deep], [0.035, 0.09, 0.02], [0, 0, s * 0.3]);
    k.tube(c, [at(s * 0.5, 0.76, 0.02), at(s * 0.95, 0.84, 0.03), at(s * 2.4, 0.8, 0.02), at(s * 2.8, 0.6, 0.02)], 0.024);
  }
};
const ears = (D, x, y, z, make, up = 0.3) => {
  // each ear on its own joint, bending towards the tip
  for (const i of [0, 1]) {
    const s = i ? 1 : -1;
    D.bone('ear' + i, 'head', s * x, y, z);
    make(i ? D.on('ear' + i) : D.on('ear' + i).push(0, 0, 0, 0, [1, 0.965, 1], 0.04, -0.05), s); // never quite a pair
  }
};
const tail = (D, x, y, z, pts, make) => {
  D.bone('tail', 'body', x, y - D.o.hip, z);
  make(D.on('tail'), pts);
};
const SHIRT = {
  '#4aa3a8': '#f3c25a',
  '#e8566f': '#7fb6d9',
  '#c9506a': '#e9dcc3',
  '#54403f': '#6fae8c',
  '#ffa9c2': '#a9c7f0',
  '#ffd24d': '#4f86b8',
  '#5fa8dc': '#ef8a6b',
};
// How each kind of visitor is built: size, head, eyes, walk and habit.
const KIND = {
  cat: { size: 0.98, H: { s: [0.5, 0.43, 0.43], chub: 0.09 }, gait: 'sashay', habit: 'groom', eye: { r: 1.06, iris: '#7fa35c' }, w: 0.32 },
  rabbit: { size: 0.92, H: { s: [0.44, 0.45, 0.43], chub: 0.1 }, gait: 'hop', habit: 'twitch', eye: { r: 1, iris: '#a8607a' }, w: 0.33 },
  otter: { size: 1.02, H: { s: [0.47, 0.42, 0.43], chub: 0.14 }, gait: 'waddle', habit: 'rub', eye: { r: 0.88, iris: '#6b4a3a', yaw: 0.36 }, w: 0.32 },
  bear: { size: 1.12, H: { s: [0.49, 0.44, 0.44], chub: 0.08 }, gait: 'stomp', habit: 'belly', eye: { r: 0.82, iris: '#5a3c34', yaw: 0.36 }, w: 0.4 },
  fox: { size: 1, H: { s: [0.48, 0.42, 0.43], chub: 0.16 }, gait: 'trot', habit: 'swish', eye: { r: 0.96, iris: '#c98a3c' }, w: 0.3 },
  frog: { size: 0.86, H: { s: [0.55, 0.39, 0.43], chub: 0.12 }, gait: 'hop', habit: 'croak', eye: { r: 1.05, iris: '#e0a63c' }, w: 0.37 },
  mouse: { size: 0.8, H: { s: [0.46, 0.43, 0.43], chub: 0.1 }, gait: 'scurry', habit: 'sniff', eye: { r: 0.98, iris: '#5a4a6b' }, w: 0.32 },
  hedgehog: { size: 0.86, H: { s: [0.46, 0.42, 0.42], chub: 0.12 }, gait: 'waddle', habit: 'sneeze', eye: { r: 0.94, iris: '#6b4a3a' }, w: 0.38 },
};
// What each kind of visitor likes to wear. wear(k, c) dresses the body; c: shirt, trim, two (the hat's colour), dark, w
const shoe = (k, s, sole, boot) => {
  k.add(GEO.sph(18, 5), sole || '#fff1dc', [0, -0.213, 0.058], [0.125, 0.03, 0.18], [0, s * 0.18, 0], 'lit', 0);
  if (boot) {
    k.c(boot, [0, -0.09, 0], 0.105, 0.15, 1.06);
    k.t(sole || '#fff1dc', [0, -0.02, 0], 0.107, 0.2, TAU, [Math.PI / 2, 0, 0]);
  }
};
const ring = (k, c, y, tube = 0.02, off = 0.004) => k.t(c, [0, y, 0], [k.R(y) + off, (k.R(y) + off) * k.deep, k.R(y) + off], tube / k.R(y), TAU, [Math.PI / 2, 0, 0]);
const shorts = (k, c, w) => k.lathe(c, curvy([[0, 0], [w * 0.8, 0.0], [w * 0.985, 0.06], [w * 1.03, 0.14], [w * 0.99, 0.17]]), [0, 0.195, 0], [1.02, 1, 0.92]);
const skirt = (k, c, hem, w, y = 0.5) => {
  k.lathe(c, [[0, 0.03], [w * 1.1, 0], [w * 1.22, 0.025], [w * 1.12, 0.12], [w * 1.0, y - 0.24], [w * 0.9, y - 0.2]], [0, 0.23, 0], [1, 1, 0.92]);
  k.t(hem, [0, 0.26, 0], [w * 1.215, w * 1.215 * 0.92, w * 1.2], 0.055, TAU, [Math.PI / 2, 0, 0]);
};
const WEARS = {
  // a sailor dress
  cat: { shoe: '#4b5a7a', sole: '#ffffff', wear(k, c) {
    skirt(k, c.shirt, c.trim, c.w);
    ring(k, c.dark, 0.5, 0.016, 0.02);
    collar(k, '#fffaf0', 0.755, { w: 0.13, h: 0.09, x: 0.1, a: 0.62 });
    bowOn(k, c.two, 0.7, 0.07, 0.035);
  } },
  // a pinafore over a cream blouse
  rabbit: { shoe: '#b5656f', sole: '#fff1dc', wear(k, c) {
    panel(k, '#fff6e8', 0.6, 0.86, 0.6, { nu: 16, off: 0.012 });
    skirt(k, c.shirt, c.trim, c.w, 0.56);
    panel(k, c.shirt, 0.5, 0.72, (v) => 0.15 + 0.03 * v, { off: 0.042, round: 0.03, trim: c.trim });
    for (const s of [-1, 1]) buttonOn(k, '#fff6e8', s * 0.12, 0.675, 0.028, 0.046);
    panel(k, c.dark, 0.33, 0.43, 0.065, { at: 0.55, off: 0.045, nv: 4, nu: 5, trim: c.trim, round: 0.03 });
    collar(k, '#ffffff', 0.775, { round: 1, w: 0.1, h: 0.06, a: 0.25 });
  } },
  // a striped jumper and shorts with rolled hems
  otter: { shoe: '#f0b04a', sole: '#fff1dc', leg: 0, wear(k, c) {
    for (const y of [0.42, 0.53, 0.64, 0.74]) ring(k, c.trim, y, 0.024, -0.004);
    shorts(k, '#5a6a8c', c.w);
  } },
  // dungarees
  bear: { shoe: '#8a5a44', sole: '#f3dfc0', leg: '#5b7399', wear(k, c) {
    const D = '#5b7399', d = '#48597a', g = '#ffd766';
    k.lathe(D, curvy([[0, 0], [c.w * 0.82, 0], [c.w * 1.0, 0.06], [c.w * 1.045, 0.15], [c.w * 1.03, 0.26], [c.w * 0.98, 0.29]]), [0, 0.195, 0], [1.02, 1, 0.92]);
    panel(k, D, 0.44, 0.71, (v) => 0.2 - 0.03 * v, { trim: '#8fa3c4', off: 0.03 });
    panel(k, d, 0.53, 0.65, 0.09, { trim: '#8fa3c4', off: 0.042, nv: 5, nu: 6, round: 0.03 });
    for (const s of [-1, 1]) {
      buttonOn(k, g, s * 0.135, 0.685, 0.03, 0.036);
      if (s > 0) braces(k, D, 0.14, 0.69, 0.46, 0.03);
    }
  } },
  // a waistcoat, a watch chain and a bow tie
  fox: { shoe: '#5a4048', sole: '#f3dfc0', leg: '#6a5a72', wear(k, c) {
    panel(k, '#fff8ea', 0.4, 0.84, 0.14, { off: 0.014 });
    for (const s of [-1, 1]) panel(k, c.dark, 0.3, 0.8, (v) => 0.17 - 0.06 * v * v, { at: s * (0.24 / 0.3), off: 0.032, trim: c.trim, nu: 8, round: 0.07 });
    shorts(k, '#6a5a72', c.w);
    for (const y of [0.42, 0.52]) buttonOn(k, '#ffd766', 0.055, y, 0.024, 0.036);
    const p = sewn(k, 0.05, 0.47, 0.05).p, q = sewn(k, 0.16, 0.41, 0.05).p, r = sewn(k, 0.24, 0.48, 0.045).p;
    k.tube('#ffd766', [p, q, r], 0.01);
    collar(k, '#ffffff', 0.775, { w: 0.08, h: 0.055 });
    bowOn(k, c.two, 0.725, 0.058, 0.03);
  } },
  // a raincoat with toggles, and wellingtons
  frog: { shoe: '#e8705f', sole: '#fff1dc', boot: 1, wear(k, c) {
    skirt(k, c.shirt, c.trim, c.w * 0.98, 0.46);
    panel(k, c.shirt, 0.27, 0.8, 0.09, { off: 0.034, trim: c.trim });
    for (const y of [0.42, 0.55, 0.68]) {
      const q = sewn(k, 0, y, 0.052);
      k.push(...q.p, 0, 1, q.r[0]);
      k.add(G3('toggle', () => new THREE.CapsuleGeometry(0.02, 0.06, 3, 8)), '#8a5a3c', [0, 0, 0], 1, [0, 0, Math.PI / 2], 'lit', 0);
      k.pop();
    }
    for (const s of [-1, 1]) panel(k, c.dark, 0.34, 0.45, 0.075, { at: s * 0.72, off: 0.05, nv: 4, nu: 5, trim: c.trim, round: 0.03 });
    k.t(c.shirt, [0, 0.83, -0.06], [0.26, 0.24, 0.26], 0.3, TAU, [Math.PI / 2 + 0.25, 0, 0]);
  } },
  // a long cardigan, always the same one, patched pockets
  mouse: { shoe: '#8a6a58', sole: '#f3dfc0', leg: '#d9cdbd', wear(k, c) {
    panel(k, '#fff3df', 0.32, 0.84, 0.13, { off: 0.012 });
    for (const y of [0.45, 0.55, 0.65]) buttonOn(k, c.dark, 0.0, y, 0.02, 0.014);
    ring(k, c.trim, 0.27, 0.05, 0.004);
    for (const s of [-1, 1]) {
      const at = (x, y) => sewn(k, s * x, y, 0.016).p;
      k.tube(c.trim, [at(0.13, 0.27), at(0.13, 0.42), at(0.13, 0.6), at(0.14, 0.76), at(0.2, 0.86)], 0.026);
      panel(k, c.dark, 0.34, 0.46, 0.07, { at: s * 0.85, off: 0.024, nv: 4, nu: 5, trim: c.trim, round: 0.03 });
    }
    collar(k, '#ffffff', 0.775, { w: 0.075, h: 0.055 });
  } },
  // a knitted poncho with a zigzag, and shorts
  hedgehog: { shoe: '#7a5a4a', sole: '#f3dfc0', wear(k, c) {
    shorts(k, '#7a6a58', c.w);
    k.lathe(c.shirt, [[c.w * 1.16, 0.0], [c.w * 1.19, 0.025], [c.w * 1.02, 0.16], [c.w * 0.8, 0.29], [c.w * 0.55, 0.4], [0, 0.42]], [0, 0.42, 0], [1, 1, 0.92]);
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * TAU;
      k.add(lock, i % 2 ? c.trim : c.two, [Math.sin(a) * c.w * 1.17, 0.43, Math.cos(a) * c.w * 1.17 * 0.92], [0.03, 0.055, 0.03], [0, a, 0], 'lit', 0);
      const y = 0.53 + (i % 2) * 0.05, b = ((i + 1) / 22) * TAU, z = 0.53 + ((i + 1) % 2) * 0.05, r = (h) => c.w * (1.19 - (h - 0.445) * 1.26) + 0.012;
      k.tube(c.trim, [[Math.sin(a) * r(y), y, Math.cos(a) * r(y) * 0.92], [Math.sin(b) * r(z), z, Math.cos(b) * r(z) * 0.92]], 0.012);
    }
  } },
};
const critter = (L) => {
  const R = folk(L.sp + L.col + L.acc + L.ac + (L.bare ? 1 : 0), (D) => paintCritter(D, L));
  if (L.walk) (R.walk = L.walk), HABIT[L.walk] && (R.habit = L.walk); // who works in the cafe has a walk and habits of their own (crew.js)
  return R;
};
function paintCritter(D, L) {
  const c = L.col,
    sp = L.sp,
    K = KIND[sp],
    H = K.H,
    l = mixc(c, '#fff6ea', 0.72),
    d = mixc(c, '#4a3550', 0.25),
    work = L.acc === 'apron' || L.acc === 'chef',
    shirt = work ? '#fffaf0' : SHIRT[L.ac] || '#ef9a6b',
    trim = mixc(shirt, '#ffffff', 0.55),
    hy = 1.15,
    O = { ...WEARS[sp], ...(work ? { leg: '#5a6684' } : 0) },
    two = work ? L.ac : L.acc && L.ac !== '#54403f' ? L.ac : '#e8836b'; // the second colour: whatever they wear on their head
  const b = joints(D, {
    hy,
    size: K.size,
    gait: K.gait,
    habit: K.habit,
    leg: { len: 0.2, r: 0.1, c: L.bare ? c : O.leg || c, foot: L.bare ? d : O.shoe, fs: L.bare ? [0.12, 0.08, 0.16] : [0.12, 0.085, 0.175], more: L.bare ? 0 : (k, s) => shoe(k, s, O.sole, O.boot ? O.shoe : 0) },
    arm: { x: 0.25, y: 0.79, len: 0.26, r: 0.082, c: L.bare ? c : shirt, hand: c, cuff: L.bare ? 0 : trim },
  });
  pear(b, L.bare ? c : shirt, K.w, 0.68, 0.22);
  if (L.bare) b.s(l, [0, 0.5, 0.13], [0.23, 0.25, 0.2]);
  else {
    if (!work) O.wear(b, { shirt, trim, two, dark: mixc(shirt, '#3f3558', 0.42), w: K.w });
    else {
      b.lathe(O.leg, [[0, 0], [K.w * 0.78, 0.0], [K.w * 0.97, 0.07], [K.w * 1.0, 0.13]], [0, 0.2, 0], [1.02, 1, 0.92]);
      if (L.acc !== 'chef') collar(b, '#ffffff', 0.77);
    }
  }
  if (L.acc === 'scarf') scarf(b, L.ac);
  if (L.acc === 'chef') {
    // a proper white jacket, two rows of buttons and a knotted neckerchief
    panel(b, '#fffdf8', 0.3, 0.79, 0.2, { trim: '#e3dccd', off: 0.02 });
    for (const y of [0.42, 0.53, 0.64]) for (const s of [-1, 1]) buttonOn(b, '#4b5a7a', s * 0.1, y, 0.026, 0.026);
    bowOn(b, '#e8566f', 0.76, 0.06, 0.03);
  } else if (work) apron(b, L.ac, K.w / 0.33);
  const h = headOn(D, c, H);
  if (sp === 'frog') {
    bib(h, H, l, [0, -0.15, 0.13], [0.43, 0.2, 0.32]);
    for (const s of [-1, 1]) h.s(c, [s * 0.25, 0.3, 0.12], [0.185, 0.185, 0.17]);
    faceOn(D, H, {
      ...K.eye,
      yaw: 0.6,
      pit: 0.3,
      tall: 1.2,
      white: 1,
      put: (yaw, pit, lift) => (pit > 0.2 ? { p: [Math.sign(yaw) * 0.262, 0.325, 0.29 + lift], r: [-0.08, Math.sign(yaw) * 0.16, 0] } : yaw ? onHead(H, Math.sign(yaw) * 0.72, -0.12, lift + 0.008) : { p: [0, -0.1, 0.448 + lift], r: [0.12, 0, 0] }),
      mw: 2.3,
      ink: '#2f3a34',
      cheek: [0.72, -0.12],
    });
    for (const s of [-1, 1]) h.add(GEO.sph(5, 4), d, [s * 0.04, 0.03, 0.43], [0.014, 0.01, 0.01]);
  } else {
    const snout = { rabbit: [0.13, 0.09, 0.09], mouse: [0.12, 0.09, 0.13], bear: [0.17, 0.125, 0.14], otter: [0.19, 0.115, 0.12], cat: [0.15, 0.09, 0.08], fox: [0.12, 0.09, 0.17], hedgehog: [0.12, 0.1, 0.17] }[sp],
      my = -0.13,
      mz = 0.37,
      tip = mz + snout[2];
    if (sp === 'fox')
      {
        bib(h, H, '#fff8ee', [0, -0.165, 0.125], [0.4, 0.225, 0.325]);
      }
    if (sp === 'otter') bib(h, H, l, [0, -0.15, 0.13], [0.385, 0.225, 0.325]);
    h.s(sp === 'fox' ? '#fff8ee' : l, [0, my, mz], snout);
    h.add(GEO.sph(9, 6), sp === 'rabbit' || sp === 'mouse' ? '#ef8597' : DARK, [0, my + snout[1] * 0.62, tip - snout[2] * 0.16], sp === 'bear' || sp === 'otter' ? [0.062, 0.043, 0.04] : [0.042, 0.032, 0.034], [0, 0, 0], 'lit', 0);
    h.add(GEO.sph(5, 4), '#ffffff', [0.014, my + snout[1] * 0.85, tip - snout[2] * 0.02], [0.013, 0.008, 0.008], [0, 0, 0], 'glow', 0);
    faceOn(D, H, {
      yaw: 0.42,
      pit: 0.05,
      brow: d,
      browH: 0.8,
      lash: L.acc === 'flower' || L.acc === 'bow',
      ...K.eye,
      mouth: sp === 'cat' || sp === 'rabbit' || sp === 'otter' ? 'cat' : 'smile',
      mp: [0, my - snout[1] * 0.28, tip - snout[2] * 0.02],
      mr: 0.3,
      mw: 0.85,
    });
  }
  if (sp === 'cat') {
    ears(D, 0.29, 0.29, -0.02, (k, s) => {
      k.push(0, 0, 0, 0, 1, 0, -s * 0.26);
      k.add(smoothBall('catear', 14, 10, (v) => ((v.x *= 1 - 0.75 * smooth(-0.3, 1, v.y)), (v.z *= 1 - 0.5 * smooth(-0.2, 1, v.y)), v)), c, [0, 0.12, 0], [0.18, 0.2, 0.1]);
      k.add(smoothBall('catear', 14, 10), '#ffb9bd', [0, 0.1, 0.06], [0.11, 0.14, 0.055]);
      k.pop();
    });
    for (const s of [-1, 0, 1]) h.add(GEO.sph(7, 5), d, [s * 0.1, 0.375 - Math.abs(s) * 0.03, 0.2], [0.026, 0.02, 0.085], [-0.75, 0, 0], 'lit', 0);
    for (const s of [-1, 1]) for (const j of [0, 1]) h.add(GEO.sph(5, 4), d, [s * 0.46, -0.08 - j * 0.09, 0.17], [0.06, 0.014, 0.03], [0, s * 1.2, 0], 'lit', 0);
  }
  if (sp === 'fox') {
    ears(D, 0.3, 0.28, -0.02, (k, s) => {
      k.push(0, 0, 0, 0, 1, 0, -s * 0.22);
      const e = smoothBall('foxear', 14, 10, (v) => ((v.x *= 1 - 0.85 * smooth(-0.3, 1, v.y)), (v.z *= 1 - 0.6 * smooth(-0.2, 1, v.y)), v));
      k.add(e, c, [0, 0.17, 0], [0.19, 0.27, 0.1]);
      k.add(e, '#5a4048', [0, 0.32, -0.005], [0.085, 0.13, 0.07]);
      k.add(e, '#fff3e2', [0, 0.14, 0.055], [0.11, 0.18, 0.055]);
      k.pop();
    });
  }
  if (sp === 'rabbit')
    ears(D, 0.16, 0.36, -0.04, (k, s) => {
      k.push(0, 0, 0, 0, 1, 0, -s * 0.14);
      k.add(GEO.sph(9, 6), c, [0, 0.27, 0], [0.105, 0.33, 0.07]);
      k.add(GEO.sph(7, 5), '#ffb9bd', [0, 0.27, 0.042], [0.058, 0.25, 0.04]);
      k.pop();
    });
  if (sp === 'bear' || sp === 'otter')
    ears(D, sp === 'bear' ? 0.33 : 0.42, sp === 'bear' ? 0.29 : 0.17, 0, (k, s) => {
      const r = sp === 'bear' ? 0.145 : 0.09;
      k.s(c, [s * 0.02, 0.05, 0], [r, r, r * 0.6]);
      k.e(l, [s * 0.02, 0.05, r * 0.4], [r * 0.62, r * 0.62, r * 0.35]);
    });
  if (sp === 'mouse')
    ears(D, 0.31, 0.25, -0.03, (k, s) => {
      k.s(c, [s * 0.1, 0.12, 0], [0.24, 0.24, 0.06], [0, -s * 0.3, 0]);
      k.s('#ffc0c6', [s * 0.095, 0.115, 0.035], [0.175, 0.175, 0.045], [0, -s * 0.3, 0]);
    });
  if (sp === 'hedgehog') {
    h.s('#7d5c4c', [0, 0.05, -0.11], [0.485, 0.425, 0.37]);
    // overlapping leaves of spines, in rows, over the head and down the back
    for (let j = 0; j < 6; j++)
      for (let i = 0, n = 11 - (j & 1); i < n; i++) {
        const a = Math.PI + ((i + 0.5) / n) * Math.PI,
          e = 1.25 - j * 0.36,
          x = Math.cos(a) * Math.cos(e),
          y = Math.sin(e),
          z = Math.sin(a) * Math.cos(e);
        h.add(GEO.cone(6), (i + j) % 3 ? '#8d6a58' : '#b08c70', [x * 0.52, y * 0.46 + 0.06, z * 0.44 - 0.02], [0.095, 0.25, 0.07], [Math.atan2(z, y) * 0.95, 0, -Math.asin(clamp(x, -1, 1)) * 0.95]);
      }
    ears(D, 0.36, 0.23, 0.08, (k, s) => k.s(l, [s * 0.02, 0.03, 0], [0.085, 0.085, 0.045]));
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 6; i++) b.add(GEO.cone(6), (i + j) % 3 ? '#8d6a58' : '#b08c70', [(i - 2.5) * 0.105, 0.78 - j * 0.13, -0.24 - 0.07 * Math.min(j, 2) + Math.abs(i - 2.5) * 0.045], [0.08, 0.2, 0.06], [-2.2, (i - 2.5) * -0.2, 0]);
  }
  // a frog wears a hat behind the eyes, a bow between them
  const back = sp === 'frog' && ['straw', 'beret', 'chef', 'sou'].includes(L.acc);
  h.push(0, back ? 0.04 : 0, back ? -0.2 : 0, 0, back ? 0.86 : 1, back ? -0.34 : 0);
  hatKit(h, L.acc, L.ac || '#e8566f', back ? 0.36 : 0.3);
  h.pop();
  const T = { to: 'tip', f: (x, y, z) => smooth(0.1, 0.5, Math.hypot(y, z)) };
  if (sp === 'cat' || sp === 'fox') {
    D.bone('tail', 'body', 0, 0.38 - D.o.hip, -0.26).bone('tip', 'tail', 0, 0.12, -0.36);
    const k = D.on('tail', T),
      f = sp === 'fox';
    if (f) {
      k.tube(c, [[0, 0, 0], [0, -0.04, -0.2], [0, 0.06, -0.38]], 0.075);
      k.s(c, [0, 0.13, -0.4], [0.15, 0.26, 0.16], [-0.35, 0, 0]);
      k.s('#fff8ee', [0, 0.35, -0.49], [0.11, 0.15, 0.11], [-0.35, 0, 0]);
    } else {
      k.tube(c, [[0, 0, 0], [0, -0.03, -0.25], [0.02, 0.18, -0.42], [0.02, 0.44, -0.38]], 0.055);
      k.e(d, [0.02, 0.45, -0.38], [0.07, 0.085, 0.07]);
    }
  }
  if (sp === 'rabbit') D.bone('tail', 'body', 0, 0.42 - D.o.hip, -0.31).on('tail').s('#ffffff', [0, 0, -0.03], 0.125);
  if (sp === 'otter') D.bone('tail', 'body', 0, 0.34 - D.o.hip, -0.24).bone('tip', 'tail', 0, -0.12, -0.3).on('tail', T).tube(d, [[0, 0, 0], [0, -0.14, -0.24], [0, -0.2, -0.5], [0, -0.16, -0.64]], 0.075);
  if (sp === 'mouse') D.bone('tail', 'body', 0, 0.32 - D.o.hip, -0.27).bone('tip', 'tail', 0, -0.05, -0.3).on('tail', T).tube('#f0a9b2', [[0, 0, 0], [0, -0.14, -0.2], [0.08, -0.1, -0.42], [-0.02, 0.1, -0.56]], 0.026);
  return D;
}

const HAIR_CAP = (k, c, s, tilt, down = 1.85) => k.add(G3('hair' + down, () => new THREE.SphereGeometry(1, 32, 16, 0, TAU, 0, down)), c, [0, 0.045, -0.045], s, [tilt, 0, 0]);
const lock = smoothBallLock(); // a tapering tuft of hair, root at the top
function smoothBallLock() {
  return smoothBall('lock', 7, 5, (v) => ((v.x *= 1 - 0.7 * smooth(0.1, -1, v.y)), (v.x += 0.35 * smooth(0.2, -1, v.y)), v));
}
const FOLK3 = {
  you(o = {}) {
    const { hat: A, top: T, feet, back, face, me: who } = { ...LOOK, ...o },
      me = Me.colours(who),
      X = Wear.top[T], // clothes.js
      F = Wear.feet[feet];
    return folk(['you', T, A, feet, back, face, who].join(), (D) => {
      const { skin: sk, hair, dark } = me,
        c = { teal: '#4aa3a8', jumper: '#e8913f', coat: '#d94f5f', dress: '#ffc4d3', sailor: '#ffffff', moon: '#46569f' }[T] || X?.c || '#4aa3a8',
        long = T === 'dress' || T === 'moon' || X?.long,
        H = { s: [0.47, 0.44, 0.43], chub: 0.1 },
        b = joints(D, {
          hy: 1.17,
          habit: 'you',
          skirt: long,
          arm: { x: 0.25, y: 0.8, len: 0.27, r: 0.085, c, hand: sk, cuff: { coat: '#ffffff', sailor: '#4f86cf', jumper: '#fff1c9', moon: '#ffe58f', dress: '#ffffff' }[T] || X?.cuff || '#fff6e2' },
          leg: { len: 0.2, r: 0.1, c: T === 'dress' || X?.leg === 0 ? sk : X?.leg || '#4b5a7a', foot: (feet === 'sandals' ? sk : F?.c) || '#9a5f46', fs: F?.fs || [0.12, 0.085, 0.17], more: (k, s, y, d) => F ? F.paint(k, s) : k.add(GEO.sph(18, 5), '#fff1dc', [0, -0.215, d * 0.33], [0.124, 0.03, 0.172], [0, s * 0.18, 0]) },
        });
      if (long) b.lathe(c, [[0, 0], [0.42, 0], [0.43, 0.06], [0.33, 0.34], [0.2, 0.6], [0.12, 0.68], [0, 0.7]], [0, 0.22, 0], [1, 1, 0.92]);
      else torso(b, c);
      if (T === 'jumper') for (const y of [0.42, 0.56]) b.t('#fff1c9', [0, y, 0], y < 0.5 ? 0.335 : 0.285, 0.1, TAU, [Math.PI / 2, 0, 0]);
      if (T === 'sailor') {
        for (const y of [0.36, 0.47, 0.58]) b.t('#4f86cf', [0, y, 0], [0.345, 0.32, 0.275][Math.round((y - 0.36) * 9)], 0.07, TAU, [Math.PI / 2, 0, 0]);
        b.t('#4f86cf', [0, 0.8, 0], 0.17, 0.3, TAU, [Math.PI / 2, 0, 0]);
        for (const s of [-1, 1]) b.s('#e8566f', [s * 0.07, 0.71, 0.235], [0.075, 0.05, 0.04], [0, 0, s * 0.4]);
        b.e('#c9405a', [0, 0.71, 0.26], 0.032);
      }
      if (T === 'coat') {
        for (const y of [0.42, 0.55, 0.68]) b.e('#ffd766', [0, y, 0.33 - (y - 0.42) * 0.42], 0.035);
        b.t('#ffffff', [0, 0.29, 0], 0.34, 0.16, TAU, [Math.PI / 2, 0, 0]);
        b.t('#ffffff', [0, 0.84, 0], 0.19, 0.36, TAU, [Math.PI / 2, 0, 0]);
      }
      if (long && !X) {
        const r = rng(6);
        for (let i = 0; i < 26; i++) {
          const a = r() * TAU,
            y = r(),
            q = lerp(0.435, 0.27, y);
          b.add(GEO.sph(5, 4), T === 'moon' ? '#ffe58f' : '#ffffff', [Math.cos(a) * q, 0.28 + y * 0.4, Math.sin(a) * q * 0.92], 0.028);
        }
        b.t(T === 'moon' ? '#ffe58f' : '#ffffff', [0, 0.84, 0], 0.15, 0.3, TAU, [Math.PI / 2, 0, 0]);
      }
      if (T === 'teal') apron(b, '#fff6e2');
      X?.paint(b, apron);
      Wear.back[back]?.(D, b);
      const h = headOn(D, sk, H),
        hatOn = (k) => {
          if (A === 'straw') k.push(0, 0, -0.05, 0, [1.27, 1.12, 1.27]); // over all that hair
          hatKit(k, A, { beret: '#b8436a', straw: '#4aa3a8' }[A] || '#ff7d6b', 0.3);
          if (A === 'straw') k.pop();
          Wear.hat[A]?.(k);
        },
        far = A && !Wear.LOOSE.includes(A) ? Wear.shell(A, hatOn) : null;
      if (me.ears === 'none') for (const s of [-1, 1]) h.s(sk, [s * 0.465, -0.05, 0], [0.06, 0.09, 0.055]);
      else Me.wild(D, me.ears, me.fur, me.style, Wear.seat(A, far), A);
      if (me.tail !== 'none') Me.tail(D, me.tail, me.plume, Me.read(who).plume >= 0, back, long);
      Me.hair(h, me.style, hair, dark, A, far); // mirror.js
      faceOn(D, H, { yaw: 0.4, pit: 0.0, r: 1.04, eye: { type: me.eyeType, iris: me.eyes, skin: sk, lash: me.marks.includes('l') }, blush: me.blush, brow: me.brow, browUp: 0.37, my: -0.36, mw: 1 });
      h.add(GEO.sph(7, 5), me.nose, [0, -0.07, 0.435], [0.032, 0.025, 0.026], [0, 0, 0], 'lit', 0);
      Me.marks(h, H, me);
      hatOn(h);
      Wear.face[face]?.(h, D, far);
      return D;
    });
  },
  // Pell the penguin: small and round, with a letter bag nearly as big as the whole bird.
  pell: () =>
    folk('pell', (D) => {
      const n = '#3f4f72',
        w = '#fffaf2',
        or = '#ff9f45',
        H = { s: [0.45, 0.42, 0.42], chub: 0.08 },
        b = joints(D, {
          hy: 1.06,
          size: 0.86,
          hip: [0.15, 0.2],
          gait: 'waddle',
          habit: 'pell',
          armZ: 0.42,
          arm: { x: 0.31, y: 0.72, len: 0.32, r: 0.075, r1: 0.055, hr: 0.05, c: n },
          leg: { len: 0.12, r: 0.075, c: or, foot: or, fs: [0.14, 0.055, 0.2] },
        });
      pear(b, n, 0.42, 0.8, 0.09, { low: 0.3, mid: 0.82, top: 0.5 });
      b.s(w, [0, 0.43, 0.17], [0.3, 0.33, 0.265]);
      b.t('#d9566b', [0, 0.8, 0], 0.245, 0.26, TAU, [Math.PI / 2, 0, 0]);
      b.s('#d9566b', [0.09, 0.71, 0.27], [0.055, 0.12, 0.035], [-0.2, 0, 0.3]);
      b.tube('#7d4f35', [[-0.24, 0.8, 0.1], [-0.06, 0.62, 0.41], [0.22, 0.42, 0.4], [0.42, 0.36, 0.14]], 0.03);
      b.tube('#7d4f35', [[-0.24, 0.8, 0.1], [-0.12, 0.76, -0.3], [0.2, 0.56, -0.4], [0.42, 0.4, -0.1]], 0.03);
      // the bag hangs from its own joint, so it can swing and drag
      D.bone('prop', 'body', 0.46, 0.52 - 0.2, 0.02);
      const k = D.on('prop');
      k.push(0.13, -0.2, 0.06, 1.05, 1.42);
      k.add(PILLOW(), '#c98a55', [0, 0, 0], [0.31, 0.25, 0.16]);
      k.add(PILLOW(), '#a96c42', [0, 0.115, 0.03], [0.325, 0.145, 0.165], [0.05, 0, 0]);
      k.add(PILLOW(), '#dba56e', [0, -0.09, 0.115], [0.16, 0.09, 0.06]);
      for (const s of [-1, 1]) k.x('#7d4f35', [s * 0.19, 0.06, 0.185], 0.05, 0.3, 0.03, 0.012, [0.03, 0, 0]);
      for (const s of [-1, 1]) k.t('#ffd24d', [s * 0.19, -0.03, 0.2], [0.042, 0.036, 0.04], 0.22);
      k.shape('#fffaf2', [[-0.075, -0.045], [0.075, -0.045], [0.075, 0.05], [-0.075, 0.05]], 0.014, [0, 0.105, 0.192], [0.03, 0, 0]);
      k.tube('#c97a6a', [[-0.07, 0.15, 0.208], [0, 0.098, 0.21], [0.07, 0.15, 0.208]], 0.006);
      for (const [x, z, r, c] of [[-0.18, 0.0, 0.2, '#ffffff'], [-0.03, -0.05, -0.12, '#ffe9c4'], [0.13, 0.02, 0.1, '#ffffff'], [0.21, -0.06, -0.3, '#cfe6f7']]) {
        k.x(c, [x, 0.29, z - 0.02], 0.2, 0.2, 0.03, 0.01, [0.08, 0, r]);
        k.add(GEO.sph(5, 4), '#e8566f', [x, 0.33, z], [0.025, 0.025, 0.012], [0, 0, 0], 'lit', 0);
      }
      k.pop();
      const h = headOn(D, n, H);
      for (const s of [-1, 1]) bib(h, H, w, [s * 0.16, -0.05, 0.21], [0.205, 0.26, 0.245]);
      h.add(smoothBall('beak', 9, 6, (v) => ((v.x *= 1 - 0.55 * smooth(-0.2, 1, v.z)), (v.y -= 0.35 * smooth(0, 1, v.z)), v)), or, [0, -0.07, 0.42], [0.13, 0.065, 0.2], [0, 0, 0], 'lit', 0.12);
      D.bone('jaw', 'head', 0, -0.1, 0.4).on('jaw').add(smoothBall('beak', 9, 6), '#e27f2f', [0, 0, 0.0], [0.1, 0.04, 0.15]);
      faceOn(D, H, { yaw: 0.44, pit: 0.03, r: 1, put: (y, p) => onHead(H, y, p, p > 0.3 ? 0.01 : p < -0.2 ? 0.012 : 0.034), iris: '#4f79b8', brow: '#2c3956', browUp: 0.42, lash: 1, mouth: 0, blushOut: 0.56 });
      h.push(0.05, 0.02, -0.01, 0, 0.94, 0, -0.16);
      hatKit(h, 'post', '#4a8fd0', 0.32);
      h.pop();
      return D;
    }),
  // Bram the badger: a barrel in a sea coat, all moustache, blowing bubbles from a pipe.
  bram: () =>
    folk('bram', (D) => {
      const g = '#4d4a5a',
        w = '#fbf7f0',
        navy = '#2f4f86',
        H = { s: [0.49, 0.44, 0.44], chub: 0.12 },
        b = joints(D, {
          hy: 1.3,
          size: 1.06,
          hip: [0.18, 0.28],
          gait: 'roll',
          habit: 'bram',
          armZ: 0.42,
          arm: { x: 0.34, y: 0.92, len: 0.34, r: 0.115, c: navy, hand: g, cuff: '#ffd766' },
          leg: { len: 0.16, r: 0.12, c: '#e9dfc9', foot: '#3a3442', sole: '#8d8a94', fs: [0.15, 0.1, 0.2] },
        });
      pear(b, navy, 0.46, 0.86, 0.18, { low: 0.3, mid: 0.84, top: 0.5, deep: 0.94 });
      hoop(b, '#24406d', 0.3, 0.425, 0.12, 0.94);
      panel(b, '#365a98', 0.32, 0.9, (v) => 0.15 + 0.07 * v, { off: 0.026, trim: '#24406d' });
      for (const y of [0.44, 0.58, 0.72]) for (const s of [-1, 1]) buttonOn(b, '#ffd766', s * 0.115, y, 0.034, 0.034);
      for (const s of [-1, 1]) panel(b, '#24406d', 0.42, 0.47, 0.085, { at: s * 0.82, off: 0.026, nv: 3, nu: 5, round: 0.02 });
      const an = sewn(b, 0.27, 0.68, 0.03); // an anchor over the heart
      b.push(...an.p, an.r[1], 1, an.r[0]);
      b.x('#ffd766', [0, 0, 0], 0.014, 0.1, 0.014, 0.004);
      b.t('#ffd766', [0, 0.06, 0], 0.017, 0.3);
      b.add(arcGeo(0.2, 2.6), '#ffd766', [0, -0.01, 0], [0.045, 0.045, 0.04], [0, 0, Math.PI], 'lit', 0);
      b.pop();
      b.t('#fff3dd', [0, 0.99, 0.01], 0.245, 0.3, TAU, [Math.PI / 2, 0, 0]);
      b.t('#efe0c2', [0, 0.92, 0.01], 0.285, 0.2, TAU, [Math.PI / 2 - 0.1, 0, 0]);
      b.s(g, [0, 0.36, -0.44], [0.13, 0.11, 0.18], [0.5, 0, 0]);
      const h = headOn(D, w, H);
      for (const s of [-1, 1]) bib(h, H, g, [s * 0.215, 0.03, 0.125], [0.175, 0.34, 0.352], [0, s * 0.16, 0]);
      h.s('#8d8f9c', [0, 0.0, -0.11], [0.495, 0.42, 0.36]);
      ears(D, 0.38, 0.22, -0.03, (k, s) => {
        k.s(g, [s * 0.02, 0.04, 0], [0.12, 0.12, 0.07]);
        k.e(w, [s * 0.025, 0.045, 0.045], [0.07, 0.07, 0.035]);
      });
      h.s(w, [0, -0.09, 0.36], [0.15, 0.11, 0.14]);
      h.add(GEO.sph(9, 6), DARK, [0, -0.045, 0.5], [0.075, 0.055, 0.045], [0, 0, 0], 'lit', 0);
      h.add(GEO.sph(5, 4), '#ffffff', [0.025, -0.02, 0.535], [0.02, 0.012, 0.01], [0, 0, 0], 'glow', 0);
      faceOn(D, H, { yaw: 0.43, pit: 0.05, r: 0.92, white: 1, put: (y, p, l) => onHead(H, y, p, (p < -0.2 ? 0 : p > 0.2 ? 0.03 : 0.05) + (l || 0)), ink: '#17131f', iris: '#7fa8d8', brow: '#ffffff', browW: 1.5, browH: 2, browUp: 0.36, browA: 0.2, blush: '#f58a95', mp: [0, -0.215, 0.44], mr: 0.35, mw: 1 });
      // the great moustache, on its own joint so it can puff
      const m = D.bone('tache', 'head', 0, -0.12, 0.44).on('tache');
      for (const s of [-1, 1]) {
        m.s('#ffffff', [s * 0.125, -0.02, 0.02], [0.165, 0.085, 0.085], [0, s * 0.35, -s * 0.28]);
        m.add(GEO.sph(9, 6), '#ffffff', [s * 0.275, -0.05, -0.05], [0.085, 0.055, 0.06], [0, 0, s * 0.55]);
      }
      const p = D.bone('prop', 'head', -0.14, -0.19, 0.46).on('prop');
      p.tube('#169aa9', [[0, 0, 0], [-0.07, -0.02, 0.1], [-0.12, 0.01, 0.17]], 0.02);
      p.lathe('#ffbd32', [[0, 0], [0.05, 0.01], [0.075, 0.06], [0.07, 0.13], [0.055, 0.13], [0.05, 0.1], [0, 0.09]], [-0.13, -0.01, 0.2]);
      p.add(GEO.sph(7, 5), '#dff4ff', [-0.13, 0.115, 0.2], [0.055, 0.03, 0.055], [0, 0, 0], 'glow', 0);
      for (const [x,y,r] of [[-.15,.18,.048],[-.24,.26,.065],[-.17,.36,.035]]) {
        p.add(arcGeo(.16,TAU),'#74e1fc',[x,y,.22],r,[0,0,0],'glow',0);
        p.add(GEO.sph(5,4),'#fff',[x+r*.45,y+r*.56,.23],r*.24,[0,0,0],'glow',0);
      }
      hatKit(h, 'captain', '#fff', 0.29);
      for (let i = 0; i < 4; i++) {
        const q = D.bone('fx' + i, 'in', -0.3, 1.2, 0.7).on('fx' + i);
        q.add(arcGeo(0.09, TAU), ['#bfe9ff', '#ffd9ef', '#d8f7d9', '#bfe9ff'][i], [0, 0, 0], 0.1, [0, 0, 0], 'glow', 0);
        q.add(GEO.sph(5, 4), '#ffffff', [0.035, 0.045, 0.01], [0.022, 0.018, 0.01], [0, 0, 0], 'glow', 0);
      }
      D.o.fx = 4;
      return D;
    }),
  // Thimble the crab lives in a china teapot, and goes in and pulls the lid down when shy.
  thimble: () =>
    folk('thimble', (D) => {
      const c = '#f47f68',
        dk = '#dd6250',
        p = '#f4f9ff',
        bl = '#4f86cf',
        gold = '#ffd766';
      D.bone('body', 'in', 0, 0.3, 0.12).bone('head', 'body', 0, 0.36, 0.14).bone('shell', 'in', 0, 0.24, -0.16).bone('lid', 'shell', 0, 0.74, 0);
      D.o = { hip: 0.3, size: 1.04, armZ: 0, gait: 'scuttle', habit: 'thimble', blink: 3.9, tall: 1.35, seat: 0.3, pic: [0.62, 0.45, 4.4] };
      const b = D.on('body');
      b.add(smoothBall('crab', 16, 10, (v) => headForm(v, 0.1)), c, [0, 0.05, 0.03], [0.44, 0.27, 0.35]);
      b.s('#ffd9bd', [0, -0.05, 0.12], [0.33, 0.17, 0.27]);
      for (const [x, y] of [[-0.2, 0.24], [0.23, 0.22], [0.02, 0.28]]) b.add(GEO.sph(5, 4), '#ffb39a', [x, y, 0.16], [0.04, 0.02, 0.03]);
      for (const g of [0, 1]) {
        D.bone('leg' + g, 'body', 0, -0.02, 0);
        const k = D.on('leg' + g);
        for (const s of [-1, 1])
          for (let i = 0; i < 3; i++)
            if ((i + (s > 0)) % 2 === g) {
              const z = 0.04 - i * 0.17;
              k.tube(dk, [[s * 0.3, 0, z], [s * 0.56, 0.1, z - i * 0.03], [s * 0.68, -0.22, z - i * 0.06]], 0.045);
              k.s('#b8483c', [s * 0.685, -0.245, z - i * 0.06], [0.047, 0.06, 0.047]);
            }
      }
      for (const i of [0, 1]) {
        const s = i ? 1 : -1,
          k = D.bone('arm' + i, 'body', s * 0.42, 0.02, 0.2).on('arm' + i),
          z = i ? 1.25 : 1; // one claw is always the big one
        k.e(dk, [s * 0.02, 0, 0.03], 0.085);
        k.s(c, [s * 0.08 * z, 0.14 * z, 0.08], [0.15 * z, 0.17 * z, 0.12 * z]);
        k.add(GEO.sph(7, 5), c, [s * 0.0 * z, 0.32 * z, 0.09], [0.05 * z, 0.13 * z, 0.06 * z], [0, 0, -0.32 * s]);
        k.add(GEO.sph(7, 5), c, [s * 0.18 * z, 0.3 * z, 0.09], [0.065 * z, 0.14 * z, 0.07 * z], [0, 0, 0.3 * s]);
      }
      const P = (yaw, pit, lift) => (pit > 0.2 ? { p: [Math.sign(yaw) * 0.155, 0.16, 0.115 + lift], r: [0, Math.sign(yaw) * 0.12, 0] } : { p: [Math.sign(yaw) * 0.27, -0.33, 0.215 + lift], r: [0, Math.sign(yaw) * 0.62, 0] });
      const h = D.on('head');
      for (const s of [-1, 1]) {
        h.cap(c, [s * 0.15, -0.04, 0], 0.042, 0.16);
        h.s('#fffdf8', [s * 0.155, 0.16, 0], [0.13, 0.15, 0.125]);
      }
      faceOn(D, 0, { yaw: 0.5, pit: 0.5, r: 1.02, tall: 1.35, iris: '#5f8fd0', put: P, brow: dk, browUp: 0, browH: 1, mp: [0, -0.3, 0.262], mr: 0.1, mw: 1.35, blushOut: 0.1 });
      for (const i of [0, 1]) D.B['brow' + i].p.splice(1, 2, 0.325, 0.05);
      const t = D.on('shell');
      t.lathe(p, [[0, 0], [0.3, 0], [0.48, 0.14], [0.53, 0.34], [0.47, 0.54], [0.31, 0.7], [0.27, 0.73], [0.24, 0.7], [0, 0.6]], [0, 0, 0]);
      t.t(gold, [0, 0.725, 0], 0.27, 0.07, TAU, [Math.PI / 2, 0, 0]);
      t.t(bl, [0, 0.52, 0], 0.485, 0.045, TAU, [Math.PI / 2, 0, 0]);
      t.t(p, [0.54, 0.38, 0], 0.2, 0.2, Math.PI * 1.1, [0, 0, -Math.PI / 2 - 0.1]);
      t.tube(p, [[-0.4, 0.2, 0], [-0.64, 0.32, 0], [-0.76, 0.6, 0.0], [-0.84, 0.66, 0]], 0.075);
      for (let j = 0; j < 7; j++) {
        const a = ((j + 0.5) * TAU) / 7,
          x = Math.sin(a),
          z = Math.cos(a);
        for (let i = 0; i < 5; i++) t.add(GEO.sph(8, 5), bl, [x * 0.525 + 0.075 * z * Math.cos((i * TAU) / 5), 0.33 + 0.075 * Math.sin((i * TAU) / 5), z * 0.525 - 0.075 * x * Math.cos((i * TAU) / 5)], 0.042, [0, 0, 0], 'lit', 0);
        t.add(GEO.sph(5, 4), gold, [x * 0.545, 0.33, z * 0.545], 0.036, [0, 0, 0], 'lit', 0);
      }
      const l = D.on('lid');
      l.lathe(p, [[0, -0.05], [0.24, -0.04], [0.27, 0], [0.22, 0.08], [0.1, 0.12], [0, 0.13]], [0, 0, 0]);
      l.t(bl, [0, 0.03, 0], 0.25, 0.07, TAU, [Math.PI / 2, 0, 0]);
      l.s(gold, [0, 0.18, 0], [0.08, 0.075, 0.08]);
      return D;
    }),
  // Nim the small cloud: yellow boots, an umbrella against their own rain.
  nim: () =>
    folk('nim', (D) => {
      const c = '#dcecfb',
        H = { s: [0.44, 0.38, 0.4], chub: 0.1 },
        b = joints(D, { hy: 0.98, size: 0.95, hip: [0.14, 0.3], gait: 'float', habit: 'nim', tall: 2.05, pic: [1.12, 0.45, 6], leg: { len: 0.2, r: 0.045, c, foot: '#ffc93f', fs: [0.1, 0.08, 0.15], more: (k, s) => k.c('#ffc93f', [0, -0.1, 0], 0.085, 0.14, 1.15) } });
      D.B.leg0.p[1] = D.B.leg1.p[1] = 0.6;
      D.o.float = 1;
      D.o.seat = 0.2;
      const h = headOn(D, c, H);
      for (const [x, y, z, r] of [[-0.36, -0.12, -0.02, 0.25], [0.36, -0.12, -0.02, 0.25], [-0.25, 0.2, -0.06, 0.24], [0.02, 0.32, -0.06, 0.25], [0.27, 0.19, -0.06, 0.21], [-0.17, -0.22, 0.05, 0.23], [0.17, -0.22, 0.05, 0.23], [0, -0.03, -0.27, 0.32], [-0.52, -0.16, -0.03, 0.14]])
        h.add(GEO.sph(11, 7), c, [x, y, z], [r, r * 0.92, r], [0, 0, 0], 'lit', 0.12);
      faceOn(D, H, { yaw: 0.4, pit: 0.06, r: 1.12, iris: '#6f9fd8', brow: '#a9c3de', browUp: 0.42, browH: 1, blush: '#ffb0bd', my: -0.3 });
      D.bone('arm1', 'body', 0.42, 0.56, 0.16).bone('arm0', 'body', -0.44, 0.56, 0.16);
      D.on('arm0').s(c, [0, -0.06, 0.03], [0.085, 0.11, 0.085]);
      const u = D.on('arm1');
      u.s(c, [0, 0, 0], 0.095);
      u.tube('#8b6a50', [[0.0, -0.22, 0], [0.0, 0.35, -0.02], [-0.1, 0.93, -0.1]], 0.024);
      u.t('#8b6a50', [0.05, -0.22, 0], 0.05, 0.42, Math.PI, [Math.PI, 0, 0]);
      u.push(-0.13, 0.98, -0.12, 0, 1, -0.06, 0.13);
      for (let i = 0; i < 8; i++) {
        // thick panels, so the umbrella is solid seen from below too
        const g = G3('brolly' + i, () => new THREE.SphereGeometry(1, 3, 5, (i * TAU) / 8, TAU / 8, 0, 1.25)),
          q = i % 2 ? '#fff0dc' : '#ff8b7a';
        u.add(g, q, [0, -0.2, 0], [0.64, 0.46, 0.64], [0, 0, 0], 'lit', 0.1);
        u.add(G3('brolly-' + i, () => { const e = g.clone(); e.index.array.reverse(); e.attributes.normal.array.forEach((v, j, a) => (a[j] = -v)); return e; }), mixc(q, '#7a4a6a', 0.25), [0, -0.21, 0], [0.62, 0.44, 0.62], [0, 0, 0], 'lit', 0);
        const a = (i * TAU) / 8;
        u.add(GEO.sph(5, 4), '#ffd766', [Math.cos(a) * 0.605, -0.055, Math.sin(a) * 0.605], 0.03);
      }
      u.e('#ffd766', [0, 0.29, 0], [0.045, 0.06, 0.045]);
      u.pop();
      for (let i = 0; i < 6; i++) D.bone('fx' + i, 'in', 0, 0.6, 0.1).on('fx' + i).add(lock, '#7fbdf0', [0, 0, 0], [0.03, 0.07, 0.03], [Math.PI, 0, 0.0], 'glow', 0);
      D.o.fx = 6;
      return D;
    }),
  // Juniper: the smallest one, two plaits with a mind of their own and a kite as tall as they are.
  juniper: () =>
    folk('juniper', (D) => {
      const sk = '#ffdcc2',
        hr = '#d9683a',
        ye = '#ffc83d',
        cr = '#fff4dc',
        H = { s: [0.49, 0.45, 0.44], chub: 0.12 },
        b = joints(D, { hy: 1.05, size: 0.84, gait: 'skip', habit: 'juniper', hip: [0.13, 0.28], arm: { x: 0.225, y: 0.71, len: 0.23, r: 0.078, c: cr, hand: sk, cuff: '#e8566f' }, leg: { len: 0.17, r: 0.1, c: ye, foot: '#e8566f', sole: '#fff4dc', fs: [0.13, 0.1, 0.18], more: (k, s) => k.c('#e8566f', [0, -0.09, 0], 0.1, 0.1, 1.05) } });
      pear(b, cr, 0.29, 0.6, 0.2);
      b.lathe(ye, [[0, 0], [0.28, 0], [0.33, 0.13], [0.3, 0.29], [0.28, 0.3]], [0, 0.19, 0], [1, 1, 0.92]);
      for (const y of [0.53, 0.6, 0.67]) ring(b, '#e8566f', y, 0.013, 0.002);
      panel(b, ye, 0.42, 0.67, (v) => 0.17 - 0.03 * v, { off: 0.03, trim: '#ef9f2a' });
      panel(b, '#ef9f2a', 0.33, 0.45, 0.09, { off: 0.055, trim: '#ffe6a0', nv: 5, round: 0.03 });
      for (const s of [-1, 1]) {
        if (s > 0) braces(b, ye, 0.12, 0.65, 0.48);
        buttonOn(b, '#5fc0c4', s * 0.1, 0.63, 0.026, 0.038);
      }
      // the kite rides on the back and tugs at the wind
      const k = D.bone('prop', 'body', 0.04, 0.55 - 0.28, -0.34).on('prop');
      k.push(0.2, 0.42, -0.06, 0.1, 1.2, 0, -0.62);
      k.shape('#5fc0c4', [[0, 0.62], [0.36, 0.12], [0, -0.45], [-0.36, 0.12]], 0.03, [0, 0, 0]);
      k.shape('#ffe08a', [[0, 0.62], [0.36, 0.12], [0, 0.12]], 0.035, [0, 0, 0]);
      k.shape('#ffe08a', [[0, 0.12], [0, -0.45], [-0.36, 0.12]], 0.035, [0, 0, 0]);
      k.x('#8b5a3a', [0, 0.08, 0.03], 0.035, 1.07, 0.03, 0.01);
      k.pop();
      const q = D.bone('tail', 'prop', -0.12, -0.02, -0.06).on('tail');
      q.tube('#fff4dc', [[0, -0.02, 0], [-0.04, -0.12, -0.08], [0.02, -0.18, -0.2], [-0.02, -0.1, -0.34]], 0.012);
      for (const [x, y, z, c] of [[-0.03, -0.11, -0.07, '#e8566f'], [0.02, -0.18, -0.2, '#5fc0c4'], [-0.02, -0.1, -0.34, '#e8566f']]) for (const s of [-1, 1]) q.add(GEO.sph(5, 4), c, [x + s * 0.05, y, z], [0.055, 0.035, 0.02], [0, 0, s * 0.4]);
      const h = headOn(D, sk, H);
      for (const s of [-1, 1]) h.s(sk, [s * 0.485, -0.06, 0.02], [0.05, 0.085, 0.055]);
      HAIR_CAP(h, hr, [0.525, 0.49, 0.5], -0.45, 1.9);
      for (const [x, y, s, r] of [[-0.28, 0.23, 0.19, -0.6], [-0.09, 0.27, 0.2, -0.2], [0.1, 0.27, 0.2, 0.2], [0.29, 0.22, 0.19, 0.6]]) h.add(lock, hr, [x, y, 0.36 - Math.abs(x) * 0.45], [s * 0.7 * (x < 0 ? -1 : 1), s * 0.9, 0.09], [-0.5, x, r]);
      ears(D, 0.45, 0.02, -0.06, (k, s) => {
        // plaits
        k.e(hr, [s * 0.05, 0, 0], [0.12, 0.11, 0.12]);
        k.add(GEO.sph(9, 6), hr, [s * 0.18, 0.045, 0], [0.105, 0.095, 0.1]);
        k.add(GEO.sph(9, 6), hr, [s * 0.29, 0.13, 0], [0.085, 0.085, 0.085]);
        k.e('#5fc0c4', [s * 0.345, 0.195, 0], [0.055, 0.055, 0.055]);
        k.add(lock, hr, [s * 0.4, 0.27, 0], [0.06, 0.11, 0.06], [0, 0, Math.PI - s * 0.7]);
      });
      for (const s of [-1, 1]) for (const [x, y] of [[0.37, -0.17], [0.47, -0.22], [0.43, -0.12]]) { const f = onHead(H, s * x, y, 0.002); h.add(GEO.sph(5, 4), '#d98a68', f.p, [0.014, 0.012, 0.008], f.r, 'lit', 0); }
      faceOn(D, H, { yaw: 0.41, pit: 0.0, r: 1.12, iris: '#5f9f6a', brow: '#b9532f', browUp: 0.38, my: -0.38, mw: 1.35, blushOut: 0.36 });
      h.add(GEO.sph(7, 5), '#f3a98a', [0, -0.08, 0.445], [0.034, 0.026, 0.026], [0, 0, 0], 'lit', 0);
      const f = onHead(H, 0.86, 0.24, 0.006);
      h.push(...f.p, f.r[1], 1, f.r[0], 0.6).lo('#ffe3b8', [0, 0, 0], 0.11, 0.042, 0.014, 0.007).pop(); // a sticking plaster
      return D;
    }),
  // Marlo the seal: one long lazy curve, eyes half shut, never without the accordion.
  marlo: () =>
    folk('marlo', (D) => {
      const c = '#8fa6c2',
        l = '#e8eef4',
        d = '#6f88a8',
        H = { s: [0.48, 0.42, 0.44], chub: 0.16 },
        b = joints(D, { hy: 1.12, size: 1.04, hip: [0, 0.12], gait: 'hump', habit: 'marlo', seat: 0.34, armZ: 0.5, arm: { x: 0.36, y: 0.66, z: 0.08, len: 0.3, r: 0.095, r1: 0.085, hr: 0.1, c } });
      b.lathe(c, [[0, 0], [0.36, 0], [0.47, 0.04], [0.52, 0.14], [0.47, 0.33], [0.36, 0.56], [0.26, 0.78], [0, 0.92]], [0, 0, 0], [1, 1, 0.95]);
      b.s(l, [0, 0.36, 0.15], [0.35, 0.33, 0.33]);
      for (const [x, y, z, r] of [[-0.34, 0.5, -0.2, 0.05], [0.36, 0.42, -0.22, 0.06], [0.2, 0.62, -0.24, 0.045], [-0.15, 0.4, -0.42, 0.06], [0.05, 0.56, -0.32, 0.04]]) b.add(GEO.sph(5, 4), d, [x, y, z], [r, r, r * 0.7]);
      D.bone('tail', 'body', 0, 0.02, -0.36);
      const q = D.on('tail');
      q.s(c, [0, -0.02, -0.06], [0.24, 0.13, 0.3]);
      for (const s of [-1, 1]) q.s(c, [s * 0.17, 0.02, -0.36], [0.16, 0.05, 0.21], [-0.35, s * -0.5, 0]);
      b.t('#e8566f', [0, 0.8, 0.0], 0.255, 0.22, TAU, [Math.PI / 2, 0, 0]);
      for (const s of [-1, 1]) b.add(GEO.sph(7, 5), '#e8566f', [s * 0.08, 0.755, 0.28], [0.095, 0.06, 0.045], [0, 0, s * 0.35]);
      b.e('#c9405a', [0, 0.755, 0.31], 0.038);
      const h = headOn(D, c, H);
      for (const s of [-1, 1]) {
        h.s(l, [s * 0.1, -0.13, 0.37], [0.145, 0.115, 0.13]);
        for (const j of [-1, 0, 1]) h.tube('#ffffff', [[s * 0.17, -0.14, 0.46], [s * 0.43, -0.12 + j * 0.06, 0.43]], 0.007);
        for (const j of [0, 1]) h.add(GEO.sph(5, 4), d, [s * (0.1 + j * 0.055), -0.15 + j * 0.035, 0.5 - j * 0.012], 0.011);
      }
      h.add(GEO.sph(9, 6), DARK, [0, -0.05, 0.49], [0.072, 0.05, 0.045], [0, 0, 0], 'lit', 0);
      h.add(GEO.sph(5, 4), '#ffffff', [0.02, -0.03, 0.525], [0.02, 0.01, 0.01], [0, 0, 0], 'glow', 0);
      faceOn(D, H, { yaw: 0.46, pit: 0.09, r: 1.12, iris: '#5a6f94', lid: c, lidH: 0.56, lidA: 0.12, brow: d, browUp: 0.36, mouth: 'cat', mp: [0, -0.175, 0.505], mr: 0.3, mw: 1.0, blushOut: 0.42 });
      // a flat cap, worn over one eye
      h.push(-0.04, 0.29, 0.0, 0, 1, 0.12, 0.17);
      h.s('#4f7f6a', [0, 0.06, -0.03], [0.41, 0.17, 0.42]);
      h.add(GEO.sph(12, 8), '#416b59', [0, 0.0, 0.33], [0.26, 0.04, 0.17], [0.22, 0, 0]);
      h.e('#416b59', [0, 0.225, -0.03], 0.035);
      h.pop();
      const a = D.bone('prop', 'body', 0, 0.44 - 0.12, 0.54).on('prop');
      for (let i = 0; i < 7; i++) a.x(i % 2 ? '#fff1d6' : '#e35d6a', [-0.15 + i * 0.05, 0, 0], 0.05, 0.27 + (i % 2) * 0.03, 0.2 + (i % 2) * 0.02, 0.02);
      for (const i of [0, 1]) {
        const s = i ? 1 : -1,
          e = D.bone('end' + i, 'body', s * 0.22, 0.44 - 0.12, 0.54).on('end' + i);
        e.x('#7a4c30', [0, 0, 0], 0.09, 0.34, 0.26, 0.04);
        e.x('#ffd766', [0, 0.0, 0.132], 0.05, 0.24, 0.012, 0.005);
        for (const j of [-1, 0, 1]) e.add(GEO.sph(5, 4), '#fff8ea', [s * 0.05, j * 0.09, 0.04], [0.018, 0.026, 0.026]);
      }
      // the ball for his nose (habits.js)
      const o = D.bone('toy', 'head', 0, 0.06, 0.66).on('toy');
      o.s('#ffcf4a', [0, 0, 0], 0.15);
      o.t('#e8566f', [0, 0, 0], 0.143, 0.16, TAU, [Math.PI / 2, 0, 0]);
      for (const y of [-1, 1]) o.s('#fff8ea', [0, y * 0.122, 0], [0.075, 0.036, 0.075]);
      return D;
    }),
  // Quill the heron: twice as tall as anyone needs to be, and in charge of one small light.
  quill: () =>
    folk('quill', (D) => {
      const c = '#8ea9cc',
        d = '#4c607f',
        w = '#f3f7fb',
        or = '#eeb04e',
        H = { s: [0.31, 0.28, 0.32], chub: 0.06 };
      const b = joints(D, { hy: 2.02, hz: 0.12, size: 1.04, hip: [0.1, 0.72], gait: 'stalk', habit: 'quill', tall: 2.45, seat: 0.02, perch: 1, armZ: 0.1, pic: [1.32, 0.5, 6.7], leg: { len: 0.62, r: 0.042, r1: 0.034, c: or, foot: or, fs: [0.1, 0.03, 0.15] } });
      b.s(c, [0, 0.98, -0.06], [0.33, 0.36, 0.4], [0.25, 0, 0]);
      b.s(w, [0, 0.98, 0.125], [0.235, 0.29, 0.275], [0.25, 0, 0]);
      for (const [x, y, r] of [[0, 0.86, 0], [-0.09, 0.9, -0.2], [0.09, 0.9, 0.2], [-0.05, 0.98, -0.1], [0.05, 0.98, 0.1]]) b.add(lock, '#e2eaf3', [x, y, 0.4 - Math.abs(x) * 0.3], [0.045, 0.085, 0.025], [0.15, 0, r], 'lit', 0);
      D.bone('neck', 'body', 0, 1.5 - 0.72, 0.12);
      const n = D.on('body', { to: 'head', f: (x, y) => smooth(1.18, 1.85, y) }, 1);
      n.tube(c, [[0, 1.12, 0.12], [0, 1.4, 0.2], [0, 1.68, 0.12], [0, 1.95, 0.1]], 0.105);
      // a little keeper's cape and a very long scarf
      b.lathe('#c9506a', [[0.3, 0], [0.31, 0.02], [0.23, 0.17], [0.13, 0.26]], [0, 1.1, 0.03], [1.06, 1, 1.12]);
      b.t('#ffd9a0', [0, 1.36, 0.12], 0.135, 0.42, TAU, [Math.PI / 2 - 0.2, 0, 0]);
      b.x('#ffd9a0', [0.12, 1.12, 0.36], 0.13, 0.46, 0.05, 0.02, [-0.12, 0.1, -0.08]);
      for (const y of [0.98, 1.08]) b.x('#c9506a', [0.13 + (1.08 - y) * 0.1, y, 0.375 + (1.08 - y) * 0.14], 0.135, 0.035, 0.052, 0.01, [-0.12, 0.1, -0.08]);
      for (const i of [0, 1]) {
        const s = i ? 1 : -1,
          k = D.bone('arm' + i, 'body', s * 0.27, 1.12 - 0.72, 0).on('arm' + i);
        k.s('#7894bb', [s * 0.03, -0.18, -0.1], [0.085, 0.29, 0.3], [0.45, 0, 0]);
        for (const j of [0, 1, 2]) k.add(GEO.sph(7, 5), d, [s * 0.05, -0.36 + j * 0.05, -0.2 - j * 0.08], [0.045, 0.16, 0.07], [0.75, 0, 0]);
      }
      const h = headOn(D, c, H);
      bib(h, H, w, [0, -0.075, 0.085], [0.262, 0.19, 0.262]);
      h.add(GEO.cone(12), or, [0, -0.05, 0.5], [0.075, 0.46, 0.06], [Math.PI / 2 + 0.08, 0, 0]);
      D.bone('jaw', 'head', 0, -0.075, 0.28).on('jaw').add(GEO.cone(10), '#d9953a', [0, 0, 0.17], [0.055, 0.36, 0.03], [Math.PI / 2 + 0.03, 0, 0]);
      h.tube(d, [[0, 0.22, 0.05], [0, 0.3, -0.24], [0, 0.22, -0.52]], 0.05);
      h.tube(d, [[0.04, 0.2, 0.0], [0.07, 0.22, -0.25], [0.08, 0.1, -0.44]], 0.032);
      for (const s of [-1, 1]) h.s(d, [s * 0.15, 0.19, 0.0], [0.1, 0.06, 0.2], [0.25, s * 0.2, -s * 0.4]);
      faceOn(D, H, { yaw: 0.56, pit: 0.08, r: 0.86, tall: 1.35, iris: '#d9a441', lid: '#7894bb', lidH: 0.5, lidA: -0.16, brow: d, browUp: 0.5, browA: 0.3, mouth: 0, blushOut: 0.3 });
      const m = D.bone('prop', 'head', 0, -0.075, 0.6).on('prop');
      m.tube('#5c4a3e', [[0, 0.02, 0], [0, -0.13, 0]], 0.012);
      m.t('#8b6a35', [0, -0.15, 0], 0.045, 0.2);
      m.k('#8b6a35', [0, -0.21, 0], 0.115, 0.08);
      m.c('#ffdf7a', [0, -0.33, 0], 0.08, 0.17, 1, [0, 0, 0], 'glow', 0);
      for (let i = 0; i < 4; i++) m.x('#8b6a35', [0.085 * Math.cos((i * TAU) / 4 + 0.78), -0.33, 0.085 * Math.sin((i * TAU) / 4 + 0.78)], 0.016, 0.18, 0.016, 0.004);
      m.c('#8b6a35', [0, -0.43, 0], 0.105, 0.04);
      return D;
    }),
  // Finlo the otter: thick jumper, waders, his gran's sou'wester, always a little damp.
  finlo: () =>
    folk('finlo', (D) => {
      const c = '#8a6248',
        l = '#f0dcc0',
        kn = '#c9553f',
        wa = '#5f7f5a',
        H = { s: [0.47, 0.42, 0.43], chub: 0.14 },
        b = joints(D, { hy: 1.22, size: 1.05, gait: 'waddle', habit: 'finlo', hip: [0.15, 0.3], arm: { x: 0.28, y: 0.84, len: 0.3, r: 0.095, c: kn, hand: c, cuff: '#e8806a' }, leg: { len: 0.2, r: 0.115, c: wa, foot: '#3f5a42', fs: [0.14, 0.1, 0.19] } });
      pear(b, kn, 0.36, 0.76, 0.2);
      for (const y of [0.62, 0.72, 0.82]) hoop(b, '#d96a52', y, 0.31 - (y - 0.62) * 0.42, 0.06);
      // waders up to the chest, with a patch
      b.lathe(wa, [[0, 0], [0.33, 0], [0.4, 0.15], [0.365, 0.34], [0.35, 0.35]], [0, 0.17, 0], [1, 1, 0.92]);
      hoop(b, '#4a6647', 0.52, 0.36, 0.06, 0.92);
      b.x('#8fae7a', [0.14, 0.34, 0.345], 0.14, 0.13, 0.04, 0.03, [0, 0.3, 0.2]);
      for (const s of [-1, 1]) {
        b.tube('#4a6647', [[s * 0.17, 0.52, 0.29], [s * 0.21, 0.82, 0.14], [s * 0.18, 0.86, -0.08], [s * 0.12, 0.52, -0.31]], 0.03);
        b.add(GEO.sph(5, 4), '#ffd766', [s * 0.17, 0.53, 0.325], [0.035, 0.035, 0.02]);
      }
      b.t('#c9553f', [0, 0.95, 0], [0.21, 0.2, 0.2], 0.34, TAU, [Math.PI / 2, 0, 0]);
      tail(D, 0, 0.26, -0.3, 0, (k) => k.add(limbGeo(0.62, 0.13, 0.05), c, [0, 0.02, 0], 1, [1.15, 0, 0]));
      const h = headOn(D, c, H);
      bib(h, H, l, [0, -0.15, 0.13], [0.385, 0.225, 0.325]);
      h.s(l, [0, -0.13, 0.37], [0.19, 0.115, 0.12]);
      h.add(GEO.sph(9, 6), DARK, [0, -0.06, 0.47], [0.07, 0.05, 0.045], [0, 0, 0], 'lit', 0);
      h.add(GEO.sph(5, 4), '#ffffff', [0.02, -0.035, 0.505], [0.016, 0.01, 0.01], [0, 0, 0], 'glow', 0);
      for (const s of [-1, 1]) for (const j of [0, 1]) h.tube('#fff6e6', [[s * 0.13, -0.12 - j * 0.04, 0.45], [s * 0.27, -0.1 - j * 0.07, 0.46], [s * 0.38, -0.12 - j * 0.1, 0.4]], 0.009);
      ears(D, 0.41, 0.13, 0, (k, s) => k.s(c, [s * 0.03, 0, 0], [0.085, 0.085, 0.055]));
      faceOn(D, H, { yaw: 0.36, pit: 0.05, r: 0.88, iris: '#4f8f8a', brow: '#5f4030', browW: 1.2, browUp: 0.36, mouth: 'cat', mp: [0, -0.162, 0.487], mr: 0.3, mw: 1, blush: '#ff9f8f' });
      Wear.hat.fishhat(h);
      // the pebble he always has on him (habits.js)
      D.bone('toy', 'body', 0, 0.8 - D.o.hip, 0.46).on('toy').s('#b9c4cf', [0, 0, 0], [0.068, 0.05, 0.058]).e('#eef3f6', [0, 0.012, 0.045], [0.04, 0.012, 0.018]);
      return D;
    }),
  // Poppy the hedgehog: earth on her nose, always a seed packet somewhere. Keeps the flower field in the far cove.
  poppy: () =>
    folk('poppy', (D) => {
      const c = '#f6dcb8',
        q = '#8a6350',
        H = { s: [0.46, 0.41, 0.42], chub: 0.14 },
        b = joints(D, { hy: 1.0, size: 0.88, gait: 'trot', habit: 'poppy', hip: [0.13, 0.24], arm: { x: 0.26, y: 0.68, len: 0.24, r: 0.08, c: '#ffd98a', hand: c, cuff: '#ffffff' }, leg: { len: 0.14, r: 0.1, c: '#5f8fae', foot: '#e8705f', fs: [0.13, 0.1, 0.17] } });
      pear(b, '#ffd98a', 0.34, 0.66, 0.14);
      b.lathe('#5f8fae', [[0, 0], [0.31, 0], [0.37, 0.12], [0.34, 0.27], [0.33, 0.28]], [0, 0.13, 0], [1, 1, 0.94]);
      panel(b, '#5f8fae', 0.38, 0.65, (v) => 0.18 - 0.03 * v, { off: 0.032, trim: '#a9cfe2' });
      collar(b, '#ffffff', 0.68, { round: 1, w: 0.09, h: 0.05, a: 0.25 });
      for (const [x, r, q] of [[-0.03, 0.25, '#e8566f'], [0.045, -0.2, '#8fce6a']]) b.x(q, [x, 0.55, 0.355], 0.06, 0.12, 0.015, 0.005, [-0.18, 0, r]); // seed packets
      panel(b, '#7fb0cc', 0.43, 0.545, 0.095, { off: 0.055, trim: '#d8ecf5', nv: 5, round: 0.03 });
      for (const s of [-1, 1]) {
        if (s > 0) braces(b, '#5f8fae', 0.13, 0.63, 0.4);
        buttonOn(b, '#ffd24d', s * 0.125, 0.615, 0.026, 0.042);
      }
      // spines down her back
      for (let i = 0; i < 26; i++) {
        const y = 0.3 + (i % 5) * 0.09,
          a = Math.PI + (((i * 0.618) % 1) - 0.5) * 2.2;
        b.k(mixc(q, '#c79a7a', (i * 0.37) % 1), [Math.sin(a) * 0.32, y, Math.cos(a) * 0.3], 0.05, 0.17, [-1.9, 0, 0].map((v, j) => (j === 1 ? a : 0)).map((v, j) => (j === 0 ? 1.9 : v)));
      }
      const h = headOn(D, c, H);
      h.s(q, [0, 0.07, -0.1], [0.485, 0.42, 0.38]);
      const s0 = new THREE.Vector3();
      for (let i = 0; i < 58; i++) {
        // a burst of spines, longest on top
        const y = 1 - ((i + 0.5) / 58) * 1.35,
          R = Math.sqrt(Math.max(0, 1 - y * y)),
          a = i * 2.4;
        s0.set(Math.cos(a) * R, y, Math.sin(a) * R);
        if (s0.z > 0.42 - Math.max(0, y) * 0.1) continue;
        const d = s0.clone().add(new THREE.Vector3(0, 0.05, -0.35)).normalize(),
          e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d));
        h.k(mixc(q, '#d9b08c', (i * 0.41) % 1), [s0.x * 0.5, 0.07 + s0.y * 0.43, -0.09 + s0.z * 0.4], 0.062, 0.24 + 0.06 * Math.max(0, y), [e.x, e.y, e.z]);
      }
      h.s(c, [0, -0.13, 0.36], [0.17, 0.12, 0.17]);
      h.add(GEO.sph(9, 6), DARK, [0, -0.085, 0.53], [0.055, 0.046, 0.04], [0, 0, 0], 'lit', 0);
      ears(D, 0.36, 0.22, 0.1, (k, s) => (k.s(q, [s * 0.02, 0.02, 0], [0.09, 0.1, 0.05]), k.s('#ffc0b0', [s * 0.02, 0.015, 0.03], [0.055, 0.065, 0.03])));
      for (let i = 0; i < 5; i++) h.e('#ff8fab', [-0.27 + Math.cos(i * 1.257) * 0.055, 0.29 + Math.sin(i * 1.257) * 0.055, 0.27], [0.042, 0.042, 0.025]);
      h.e('#ffd24d', [-0.27, 0.29, 0.295], 0.03);
      faceOn(D, H, { yaw: 0.42, pit: 0.03, r: 1.02, iris: '#7a5a3c', brow: '#7a5546', browUp: 0.38, lash: 1, mouth: 'cat', mp: [0, -0.2, 0.49], mr: 0.35, mw: 0.9, blush: '#ff9f9f' });
      // a flower to sniff (habits.js)
      const f = D.bone('toy', 'el1', 0, -0.2, 0.04).on('toy');
      f.tube('#5da552', [[0, 0.04, -0.08], [0, -0.16, 0.08], [0, -0.35, 0.18]], 0.013);
      f.e('#ffd24d', [0, -0.35, 0.2], [0.04, 0.04, 0.04]);
      const pt = D.bone('petals', 'toy', 0, -0.36, 0.2).on('petals');
      for (let i = 0; i < 6; i++) pt.e('#ff8fab', [Math.cos(i * 1.047) * 0.075, 0, Math.sin(i * 1.047) * 0.075], [0.047, 0.02, 0.047]);
      return D;
    }),
  // Tumble the tortoise: retired from hurrying. His shell has a little window box on it.
  tumble: () =>
    folk('tumble', (D) => {
      const c = '#a9bf7a',
        sh = '#8a6a4a',
        H = { s: [0.41, 0.39, 0.4], chub: 0.1 },
        b = joints(D, { hy: 1.1, size: 0.98, gait: 'march', habit: 'tumble', hip: [0.17, 0.24], arm: { x: 0.32, y: 0.72, len: 0.27, r: 0.095, c, hand: c }, leg: { len: 0.14, r: 0.12, c, foot: '#93aa66', fs: [0.15, 0.1, 0.18] } });
      pear(b, '#f0e2b4', 0.37, 0.74, 0.14);
      for (const y of [0.32, 0.45, 0.58]) hoop(b, '#dccb94', y, 0.37 - Math.abs(y - 0.4) * 0.25, 0.04);
      // a knitted waistcoat, buttoned once and wrong
      for (const s of [-1, 1]) panel(b, '#b5657a', 0.24, 0.8, (v) => 0.26 - 0.07 * v * v, { at: s * 1.02, off: 0.026, trim: '#e6b3b8', nu: 12, round: 0.09 });
      for (const y of [0.34, 0.45]) buttonOn(b, '#ffd98a', 0.16, y, 0.026, 0.034);
      panel(b, '#9a5066', 0.33, 0.42, 0.065, { at: -0.85, off: 0.042, trim: '#e6b3b8', nv: 4, nu: 5, round: 0.03 });
      b.s(sh, [0, 0.5, -0.2], [0.5, 0.5, 0.36]);
      b.t('#d9b27a', [0, 0.5, -0.13], [0.5, 0.5, 0.42], 0.1);
      for (const [x, y, r] of [[0, 0.54, 0.17], [-0.24, 0.66, 0.12], [0.24, 0.66, 0.12], [-0.25, 0.36, 0.12], [0.25, 0.36, 0.12], [0, 0.84, 0.12], [0, 0.22, 0.12]]) b.s('#b08a5c', [x, y, -0.2 - 0.33 * Math.sqrt(Math.max(0, 1 - (x / 0.5) ** 2 - ((y - 0.5) / 0.5) ** 2))], [r, r, 0.05]);
      // a waistcoat's worth of buttons and a red bow tie
      for (const s of [-1, 1]) b.s('#c9506a', [s * 0.09, 0.8, 0.24], [0.1, 0.065, 0.045], [0, 0, s * 0.25]);
      b.e('#a93d55', [0, 0.8, 0.27], 0.038);
      b.tube(c, [[0, 0.76, 0], [0, 0.95, 0.03]], 0.17);
      const h = headOn(D, c, H);
      bib(h, H, '#bccf8f', [0, -0.13, 0.24], [0.27, 0.19, 0.2]);
      for (const s of [-1, 1]) h.add(GEO.sph(5, 4), DARK, [s * 0.035, -0.07, 0.435], [0.014, 0.011, 0.01], [0, 0, 0], 'lit', 0);
      for (const [x, y, z] of [[-0.12, 0.36, 0.1], [0.1, 0.37, 0.05], [0.0, 0.33, 0.2]]) h.s('#93aa66', [x, y, z], [0.07, 0.03, 0.06]);
      // round glasses, low on the nose
      for (const s of [-1, 1]) h.t('#c98a3a', [s * 0.155, -0.02, 0.385], 0.115, 0.13, TAU, [0.1, s * 0.3, 0]);
      h.tube('#c98a3a', [[-0.05, -0.01, 0.42], [0, 0.01, 0.43], [0.05, -0.01, 0.42]], 0.013);
      // a flat cap
      h.push(0, 0.3, 0.0, 0, 0.92, -0.12, 0.05);
      h.s('#8d7f9c', [0, 0.04, -0.03], [0.41, 0.17, 0.42]);
      h.s('#7b6d8a', [0, -0.02, 0.33], [0.27, 0.045, 0.2], [0.25, 0, 0]);
      h.e('#6b5e7a', [0, 0.2, -0.03], [0.05, 0.03, 0.05]);
      h.pop();
      faceOn(D, H, { yaw: 0.4, pit: -0.02, r: 0.86, iris: '#6b7a3c', lid: '#93aa66', lidH: 0.55, lidA: 0.15, brow: '#fffaf0', browW: 1.5, browH: 1.6, browUp: 0.42, mouth: 'smile', mp: [0, -0.2, 0.42], mr: 0.2, mw: 1.3, blush: '#f0b08a' });
      // a pocket watch (habits.js)
      const w = D.bone('toy', 'el1', 0, -0.27, 0.07).on('toy');
      w.c('#d9a23a', [0, 0, 0], 0.085, 0.045);
      w.c('#fffaf0', [0, 0.012, 0], 0.066, 0.035, 1, [0, 0, 0], 'lit', 0);
      w.x(DARK, [0, 0.031, 0.02], 0.01, 0.006, 0.045, 0.002);
      w.x(DARK, [0.016, 0.031, 0], 0.035, 0.006, 0.01, 0.002);
      w.t('#d9a23a', [0, 0, 0.105], 0.024, 0.3, TAU, [Math.PI / 2, 0, 0]);
      return D;
    }),
  // Basil the fox: a painter with more paint on him than on the canvas.
  basil: () =>
    folk('basil', (D) => {
      const c = '#e8894a',
        w = '#fff4e4',
        dk = '#5a3f44',
        H = { s: [0.46, 0.4, 0.42], chub: 0.12 },
        b = joints(D, { hy: 1.24, size: 1.0, gait: 'prance', habit: 'basil', hip: [0.13, 0.36], arm: { x: 0.26, y: 0.86, len: 0.32, r: 0.08, c: '#7f9fc9', hand: dk, cuff: '#fff4e4' }, leg: { len: 0.26, r: 0.085, c: dk, foot: dk, fs: [0.1, 0.08, 0.16] } });
      // a long blue smock, splashed
      b.lathe('#7f9fc9', [[0, 0], [0.37, 0], [0.38, 0.05], [0.31, 0.3], [0.22, 0.6], [0, 0.66]], [0, 0.3, 0], [1, 1, 0.9]);
      [['#e8566f', 0.16, 0.5, 0.31], ['#ffd24d', -0.14, 0.42, 0.335], ['#7fae72', 0.03, 0.62, 0.27], ['#fff4e4', -0.2, 0.62, 0.22], ['#c9a0f0', 0.22, 0.36, 0.31], ['#ff9f4a', -0.02, 0.36, 0.36]].forEach(([q, x, y, z], i) => b.s(q, [x, y, z], [0.05 + (i % 3) * 0.012, 0.042, 0.02], [-0.3, x * 2, i]));
      measure(b, [[0, 0], [0.38, 0.05], [0.31, 0.3], [0.22, 0.6], [0, 0.66]], 0.3, 0.9);
      ring(b, '#fff4e4', 0.325, 0.02, 0.0);
      for (const [x, r, q] of [[0.13, 0.15, '#e8566f'], [0.18, -0.1, '#ffd24d']]) { const e = sewn(b, x, 0.6, 0.045); b.x('#c98a55', e.p, 0.018, 0.13, 0.018, 0.005, [-0.3, 0, r]); b.s(q, [e.p[0] - r * 0.08, e.p[1] + 0.075, e.p[2] - 0.025], [0.02, 0.035, 0.018]); }
      panel(b, '#6b8bb8', 0.45, 0.57, 0.08, { at: 0.52, off: 0.03, trim: '#fff4e4', nv: 5, nu: 6, round: 0.03 });
      b.t('#e8c05a', [0, 0.93, 0], [0.2, 0.19, 0.2], 0.32, TAU, [Math.PI / 2, 0, 0]);
      for (const s of [-1, 1]) b.s('#e8c05a', [s * 0.09, 0.87, 0.21], [0.1, 0.07, 0.04], [0, 0, s * 0.4]);
      tail(D, 0, 0.42, -0.28, 0, (k) => {
        k.s(c, [0, 0.12, -0.24], [0.16, 0.17, 0.3], [0.5, 0, 0]);
        k.s(c, [0, 0.33, -0.42], [0.19, 0.24, 0.2], [0.3, 0, 0]);
        k.s(w, [0, 0.54, -0.46], [0.13, 0.17, 0.13], [-0.1, 0, 0]);
      });
      const h = headOn(D, c, H);
      bib(h, H, w, [0, -0.155, 0.12], [0.378, 0.215, 0.315]);
      h.s(w, [0, -0.15, 0.36], [0.14, 0.095, 0.19]);
      h.s(c, [0, -0.08, 0.36], [0.09, 0.06, 0.17]);
      h.add(GEO.sph(9, 6), DARK, [0, -0.085, 0.545], [0.052, 0.042, 0.04], [0, 0, 0], 'lit', 0);
      ears(D, 0.27, 0.33, 0, (k, s) => {
        k.k(c, [s * 0.05, 0.12, 0], 0.15, 0.38, [0, 0, -s * 0.22]);
        k.k('#ffd0b8', [s * 0.045, 0.09, 0.055], 0.09, 0.25, [0.05, 0, -s * 0.22]);
        k.k(dk, [s * 0.075, 0.24, 0], 0.07, 0.16, [0, 0, -s * 0.22]);
      });
      h.push(-0.06, 0.32, 0.0, 0, 0.8, 0, 0.22);
      h.s('#c9506a', [0, 0.07, 0], [0.4, 0.13, 0.38]);
      h.c('#a93d55', [0, 0, 0], 0.29, 0.07);
      h.cap('#a93d55', [0, 0.21, 0], 0.02, 0.05, [0, 0, 0.2]);
      h.pop();
      h.s('#7fb6e6', [0.27, -0.1, 0.345], [0.05, 0.035, 0.02], [0, 0.6, 0.5]); // paint on the cheek
      faceOn(D, H, { yaw: 0.42, pit: 0.05, r: 1, iris: '#5f8f5a', brow: '#a85a30', browUp: 0.4, browA: 0.25, mouth: 'cat', mp: [0, -0.2, 0.5], mr: 0.3, mw: 1, blush: '#ffb09a' });
      // a brush in his paw (habits.js)
      const p = D.bone('toy', 'el1', 0, -0.24, 0.05).on('toy');
      p.c('#c98a55', [0, -0.03, 0.08], 0.016, 0.34, 1, [2.2, 0, 0]);
      p.c('#cfd6de', [0, -0.135, 0.224], 0.024, 0.05, 1, [2.2, 0, 0]);
      p.s('#e8566f', [0, -0.17, 0.272], [0.03, 0.055, 0.03], [2.2, 0, 0]);
      return D;
    }),
  // Olive the owl: awake when everybody sleeps, asleep in the middle of sentences.
  olive: () =>
    folk('olive', (D) => {
      const c = '#7d6f9c',
        w = '#f4e6d4',
        or = '#f2a64a',
        H = { s: [0.5, 0.44, 0.43], chub: 0.06 },
        b = joints(D, { hy: 1.04, size: 0.94, gait: 'tiptoe', habit: 'olive', hip: [0.14, 0.2], arm: { x: 0.33, y: 0.72, len: 0.34, r: 0.12, r1: 0.07, hr: 0.055, c: '#6a5c88' }, leg: { len: 0.12, r: 0.07, c: or, foot: or, fs: [0.13, 0.05, 0.18] } });
      pear(b, c, 0.41, 0.78, 0.1, { low: 0.3, mid: 0.84, top: 0.55 });
      b.s(w, [0, 0.42, 0.185], [0.31, 0.33, 0.27]);
      // rows of soft feathers, like roof tiles
      for (const [y, n] of [[0.28, 3], [0.37, 4], [0.46, 3], [0.55, 2]]) for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 0.125, z = 0.185 + 0.27 * Math.sqrt(Math.max(0, 1 - (x / 0.31) ** 2 - ((y - 0.42) / 0.33) ** 2)); b.add(arcGeo(0.2, 2.6), '#d3b79c', [x, y, z], [0.042, 0.042, 0.05], [0, x * 1.6, Math.PI], 'lit', 0); }
      // a night-blue scarf with stars
      b.t('#3c4f8f', [0, 0.83, 0], 0.27, 0.32, TAU, [Math.PI / 2, 0, 0]);
      b.x('#3c4f8f', [0.17, 0.62, 0.33], 0.15, 0.36, 0.06, 0.03, [-0.12, 0.2, -0.1]);
      for (const [x, y, z] of [[0.15, 0.7, 0.375], [0.19, 0.55, 0.385], [-0.12, 0.84, 0.33], [0.03, 0.82, 0.355]]) b.add(GEO.sph(5, 4), '#ffe58f', [x, y, z], [0.024, 0.024, 0.012], [0, 0, 0], 'glow', 0);
      const h = headOn(D, c, H);
      for (const s of [-1, 1]) {
        bib(h, H, w, [s * 0.18, -0.02, 0.2], [0.245, 0.27, 0.24]);
        h.t('#c9b2d6', [s * 0.19, 0.0, 0.36], [0.2, 0.22, 0.2], 0.1, TAU, [0, s * 0.4, 0]);
      }
      h.add(smoothBall('owlbeak', 9, 6, (v) => ((v.x *= 1 - 0.5 * smooth(-0.2, 1, -v.y)), v)), or, [0, -0.1, 0.44], [0.065, 0.1, 0.075], [0.25, 0, 0], 'lit', 0.12);
      ears(D, 0.33, 0.33, 0.02, (k, s) => (k.k(c, [s * 0.05, 0.1, 0], 0.11, 0.3, [0, 0, -s * 0.5]), k.k('#a596c4', [s * 0.05, 0.08, 0.045], 0.06, 0.2, [0, 0, -s * 0.5])));
      faceOn(D, H, { yaw: 0.42, pit: 0.03, r: 1.3, tall: 1.18, put: (y, p) => onHead(H, y, p, p > 0.3 ? 0.03 : p < -0.2 ? 0.02 : 0.045), iris: '#e0a030', brow: '#574a74', browW: 1.3, browUp: 0.48, browA: -0.15, mouth: 0, blush: '#ff9fae', blushOut: 0.68 });
      return D;
    }),
  // Hush the moth: a snowball with feathers for eyebrows. Hides behind the wings.
  hush: () =>
    folk('hush', (D) => {
      const c = '#fffdfa',
        w = '#efe2f8',
        H = { s: [0.48, 0.45, 0.45], chub: 0.12 },
        b = joints(D, { hy: 1.08, size: 0.94, gait: 'tiptoe', habit: 'hush', tall: 1.85, pic: [1, 0.42, 5], hip: [0.12, 0.27], arm: { x: 0.24, y: 0.7, len: 0.2, r: 0.07, c: '#d8c6ea' }, leg: { len: 0.17, r: 0.075, c: '#d8c6ea', foot: '#b9a0d3', fs: [0.09, 0.07, 0.12] } });
      pear(b, c, 0.33, 0.62, 0.2);
      for (let i = 0; i < 11; i++) b.add(GEO.sph(7, 4), i % 2 ? c : '#f3e9f8', [Math.sin((i * TAU) / 11) * 0.23, 0.735, Math.cos((i * TAU) / 11) * 0.21], [0.12, 0.13, 0.12], [0, 0, 0], 'lit', 0.1);
      for (const y of [0.32, 0.45]) hoop(b, '#e6d6f1', y, y < 0.4 ? 0.325 : 0.31, 0.1);
      b.t('#7fb6e6', [0, 0.82, 0], 0.25, 0.3, TAU, [Math.PI / 2, 0, 0]);
      b.x('#7fb6e6', [0.16, 0.62, 0.3], 0.14, 0.34, 0.06, 0.03, [-0.15, 0, -0.12]);
      const h = headOn(D, c, H);
      for (const s of [-1, 1]) {
        h.s(c, [s * 0.35, -0.21, 0.05], [0.19, 0.16, 0.2]);
        h.add(GEO.sph(9, 6), c, [s * 0.12, 0.4, 0.08], [0.15, 0.12, 0.13]);
      }
      h.add(lock, c, [0, 0.44, 0.2], [0.08, 0.13, 0.07], [-0.6, 0, 0.2]);
      ears(D, 0.13, 0.4, 0.06, (k, s) => {
        // feather feelers
        k.tube('#a98fc4', [[0, 0, 0], [s * 0.1, 0.24, 0.05], [s * 0.3, 0.36, 0.1]], 0.02);
        for (let i = 1; i < 5; i++) {
          const f = i / 4.4,
            x = s * (0.03 + f * 0.27),
            y = 0.02 + 0.36 * Math.sin(f * 1.5),
            L = 0.115 * Math.sin(0.45 + f * 2.3);
          for (const q of [-1, 1]) k.add(GEO.sph(5, 4), '#c9afe0', [x + q * L * 0.6 * (1 - f * 0.4), y - q * s * L * 0.55 * f, 0.02 + f * 0.09], [L, 0.024, 0.02], [0, 0, s * (0.95 - f * 0.7) - (Math.PI / 2) * 0.75 * s], 'lit', 0);
        }
      });
      faceOn(D, H, { yaw: 0.43, pit: 0.02, r: 1.34, tall: 1.3, iris: '#9b7fd0', brow: '#cdb8e0', browUp: 0.45, blush: '#ffb3c4', my: -0.36, mw: 0.75, ink: '#3a2b52' });
      for (const i of [0, 1]) {
        const s = i ? 1 : -1,
          k = D.bone('wing' + i, 'body', s * 0.1, 0.72 - 0.27, -0.2).on('wing' + i),
          wing = (c, x, y, a, b, z, r) => k.add(GEO.sph(a > 0.2 ? 20 : 12, a > 0.2 ? 8 : 5), c, [s * x, y, 0], [a, b, z], [0, 0, s * r], 'lit', 0.08);
        wing(w, 0.42, 0.22, 0.44, 0.37, 0.03, 0.45);
        wing('#dcc8ee', 0.27, -0.2, 0.28, 0.29, 0.026, -0.35);
        wing('#fff6e6', 0.45, 0.24, 0.35, 0.28, 0.036, 0.45);
        wing('#f3cfe0', 0.52, 0.28, 0.16, 0.16, 0.044, 0);
        wing('#7d62a8', 0.52, 0.28, 0.085, 0.085, 0.052, 0);
        wing('#fffdfa', 0.545, 0.31, 0.03, 0.03, 0.058, 0);
        wing('#f3cfe0', 0.32, -0.24, 0.09, 0.1, 0.036, 0);
      }
      D.o.float = 0.4;
      return D;
    }),
  // Burl the carpenter: the biggest in the cove, with the smallest pencil.
  burl: () =>
    folk('burl', (D) => {
      const c = '#9a6f52',
        l = '#ecd2b0',
        d = '#7a5540',
        H = { s: [0.47, 0.43, 0.43], chub: 0.12 },
        b = joints(D, { hy: 1.42, size: 1.2, hip: [0.2, 0.32], gait: 'stomp', habit: 'burl', back: 0.17, toes: 0.34, armZ: 0.36, arm: { x: 0.42, y: 1.02, len: 0.42, r: 0.135, c: '#e07a4f', hand: c, cuff: '#f3a57a' }, leg: { len: 0.2, r: 0.14, c: '#4f6b8f', foot: '#6a4632', sole: '#e3c08c', fs: [0.17, 0.11, 0.21] } });
      pear(b, '#e07a4f', 0.52, 0.98, 0.2, { low: 0.32, mid: 0.9, top: 0.58, deep: 0.92 });
      // a checked work shirt
      for (const y of [0.5, 0.64, 0.78, 0.92, 1.04]) ring(b, '#c4573a', y, 0.02, -0.006);
      for (let i = 0; i < 14; i++) { const a = (i + 0.5) * 0.4488; b.tube('#f0a477', [0.42, 0.6, 0.78, 0.94, 1.06].map((y) => [Math.sin(a) * (b.R(y) - 0.002), y, Math.cos(a) * (b.R(y) - 0.002) * b.deep]), 0.012); }
      b.lathe('#4f6b8f', [[0, 0], [0.42, 0], [0.525, 0.08], [0.54, 0.17], [0.52, 0.2], [0.44, 0.215]], [0, 0.18, 0], [1, 1, 0.93]);
      // leather apron, folding rule and a pocket for the hammer
      panel(b, '#c79a62', 0.27, 0.78, (v) => 0.46 - 0.12 * v * v, { off: 0.04, trim: '#8f6238', nu: 16, round: 0.08 });
      panel(b, '#c79a62', 0.72, 1.03, (v) => 0.25 - 0.05 * v, { off: 0.045, trim: '#8f6238' });
      b.x('#ffd766', [-0.12, 0.61, 0.555], 0.07, 0.24, 0.03, 0.01, [0, 0, 0.12]);
      b.x('#8b98a8', [0.12, 0.7, 0.555], 0.19, 0.075, 0.07, 0.02, [0, 0, -0.06]);
      b.x('#8b5a3a', [0.115, 0.6, 0.555], 0.045, 0.18, 0.04, 0.015, [0, 0, -0.06]);
      panel(b, '#a87a45', 0.4, 0.6, 0.23, { off: 0.085, trim: '#e3bd84' });
      const at = (a, y, o = 0.03) => [Math.sin(a) * (b.R(y) + o), y, Math.cos(a) * (b.R(y) + o) * b.deep];
      for (const s of [-1, 1]) {
        b.tube('#a87a45', [at(s * 0.48, 1.0), at(s * 1.0, 1.1), at(s * 1.9, 1.08), at(s * 2.6, 0.9), at(s * 2.9, 0.7)], 0.035);
        b.tube('#a87a45', [at(s * 0.8, 0.72, 0.02), at(s * 1.5, 0.71, 0.02), at(s * 2.4, 0.7, 0.02), at(s * 3.1, 0.7, 0.02)], 0.03);
        buttonOn(b, '#ffd766', s * 0.17, 0.985, 0.032, 0.055);
        b.s('#a87a45', [s * 0.09, 0.7, -(b.R(0.7) + 0.05) * b.deep], [0.09, 0.06, 0.035], [0, 0, s * 0.3]);
      }
      const h = headOn(D, c, H);
      ears(D, 0.34, 0.26, 0, (k, s) => {
        k.s(c, [s * 0.02, 0.06, 0], [0.145, 0.145, 0.085]);
        k.e(l, [s * 0.02, 0.06, 0.055], [0.09, 0.09, 0.045]);
      });
      h.s(l, [0, -0.14, 0.35], [0.2, 0.14, 0.16]);
      h.add(GEO.sph(9, 6), DARK, [0, -0.055, 0.495], [0.08, 0.055, 0.045], [0, 0, 0], 'lit', 0);
      h.add(GEO.sph(5, 4), '#ffffff', [0.025, -0.03, 0.532], [0.022, 0.012, 0.01], [0, 0, 0], 'glow', 0);
      for (const [x, y, z, r] of [[0, -0.36, 0.26, 0.15], [-0.16, -0.32, 0.26, 0.12], [0.16, -0.32, 0.26, 0.12], [-0.29, -0.24, 0.23, 0.1], [0.29, -0.24, 0.23, 0.1]]) h.add(GEO.sph(9, 6), d, [x, y, z], [r, r * 0.9, r * 0.8], [0, 0, 0], 'lit', 0.1);
      faceOn(D, H, { yaw: 0.4, pit: 0.08, r: 0.8, iris: '#8a5a3a', brow: d, browW: 1.5, browH: 2.1, browUp: 0.38, browA: 0.06, mp: [0, -0.18, 0.505], mr: 0.35, mw: 1.1, blushOut: 0.36 });
      for (const [x, z, r] of [[0, 0.16, 0], [-0.07, 0.14, 0.5], [0.08, 0.13, -0.5]]) h.add(lock, d, [x, 0.42, z], [0.06, 0.12, 0.05], [0.6, 0, Math.PI + r]);
      const p = D.bone('prop', 'head', 0.45, 0.17, 0.08).on('prop');
      p.push(0, 0, 0, 0, 1, 1.42, 0);
      p.add(GEO.cyl(1, 8), '#ffc83d', [0, 0.02, 0], [0.035, 0.36, 0.035], [0, 0, 0], 'lit', 0);
      p.add(GEO.cone(8), '#ffe9c4', [0, 0.24, 0], [0.035, 0.09, 0.035]);
      p.add(GEO.cone(6), DARK, [0, 0.27, 0], [0.013, 0.035, 0.013]);
      p.add(GEO.cyl(1, 8), '#f08a94', [0, -0.18, 0], [0.037, 0.06, 0.037]);
      p.pop();
      return D;
    }),
  // Curtis the lion keeps the salon: his own best advert, with three rollers still in.
  curtis: () =>
    folk('curtis', (D) => {
      const c = '#f3bd6a',
        l = '#fff0d6',
        m = '#b4583a',
        m2 = '#cf7448',
        pk = '#f59ab5',
        H = { s: [0.4, 0.38, 0.38], chub: 0.11 },
        b = joints(D, { hy: 1.4, size: 1.04, tall: 2.35, hip: [0.14, 0.34], gait: 'trot', habit: 'curtis', pic: [1.4, 0.42, 5.4], armZ: 0.36, arm: { x: 0.29, y: 0.98, len: 0.38, r: 0.088, c: '#4aa3a8', hand: c, cuff: '#fff6ea' }, leg: { len: 0.22, r: 0.1, c: '#46505f', foot: '#7a4c3a', sole: '#f3dfc0', fs: [0.115, 0.08, 0.19] } });
      pear(b, '#4aa3a8', 0.37, 0.9, 0.22, { low: 0.26, mid: 0.84, top: 0.54 });
      // a pink apron with a comb and scissors in the pocket
      panel(b, pk, 0.3, 0.72, (v) => 0.34 - 0.09 * v, { off: 0.03, trim: '#fff0f3', nu: 14 });
      panel(b, pk, 0.66, 0.93, (v) => 0.19 - 0.04 * v, { off: 0.036, trim: '#fff0f3' });
      b.x('#fff6ea', [-0.08, 0.565, 0.405], 0.06, 0.2, 0.025, 0.01, [-0.06, 0, 0.1]);
      for (let i = 0; i < 4; i++) b.x('#d9c9b4', [-0.1 - i * 0.004, 0.64 - i * 0.026, 0.418], 0.04, 0.008, 0.012, 0.003, [0, 0, 0.1]);
      for (const s of [-1, 1]) { b.t('#b9c8d2', [0.07 + s * 0.035, 0.575, 0.415], 0.034, 0.26, TAU); b.x('#d9e3ea', [0.07 + s * 0.012, 0.49, 0.41], 0.018, 0.12, 0.012, 0.004, [0, 0, s * 0.22]); }
      panel(b, '#e07a9c', 0.36, 0.53, 0.17, { off: 0.065, trim: '#fff0f3', nv: 5 });
      heartOn(b, '#fff0f3', 0, 0.45, 0.04, 0.075);
      for (const s of [-1, 1]) {
        b.tube('#e07a9c', [[s * 0.14, 0.91, 0.27], [s * 0.2, 1.02, 0.05], [s * 0.15, 0.86, -0.27], [s * 0.05, 0.66, -0.35]], 0.026);
        b.s('#e07a9c', [s * 0.09, 0.66, -0.375], [0.09, 0.06, 0.035], [0, 0, s * 0.3]);
        b.tube('#e07a9c', [[s * 0.25, 0.68, 0.24], [s * 0.37, 0.67, 0.0], [s * 0.25, 0.66, -0.26], [0, 0.66, -0.35]], 0.022);
      }
      collar(b, '#fff6ea', 0.965, { w: 0.11, h: 0.075, x: 0.1 });
      const h = headOn(D, c, H);
      // the mane, brushed out in two rows of big soft curls
      for (const [n, R, z, r, q] of [[13, 0.44, -0.08, 0.185, m], [11, 0.38, -0.27, 0.21, m2]])
        for (let i = 0; i < n; i++) {
          const a = (i / n) * TAU + (z < -0.2 ? 0.3 : 0);
          h.s(q, [Math.sin(a) * R, Math.cos(a) * R * 0.95 + 0.01, z], [r, r, r * 0.86]);
        }
      h.s(m, [0, 0.02, -0.33], [0.36, 0.36, 0.2]);
      // three rollers on top
      for (const [x, y, z, a, q] of [[-0.24, 0.5, 0, 0.45, pk], [0, 0.58, 0, 0, '#8fd6cf'], [0.24, 0.5, 0, -0.45, pk]]) {
        h.add(GEO.cyl(1, 12), q, [x, y, z], [0.09, 0.22, 0.09], [Math.PI / 2, 0, 0]);
        h.s(m2, [x, y - 0.02, z], [0.105, 0.105, 0.075], [0, 0, a]);
      }
      ears(D, 0.27, 0.32, 0.1, (k, s) => {
        k.s(c, [s * 0.03, 0.05, 0], [0.105, 0.105, 0.065]);
        k.e('#ffd9c0', [s * 0.03, 0.05, 0.045], [0.065, 0.065, 0.035]);
      });
      h.s(l, [0, -0.13, 0.31], [0.17, 0.115, 0.13]);
      h.add(GEO.sph(9, 6), '#8a4a3a', [0, -0.055, 0.44], [0.062, 0.042, 0.035], [0, 0, 0], 'lit', 0);
      h.s(m2, [0, -0.33, 0.22], [0.12, 0.11, 0.09]); // a neat little beard
      faceOn(D, H, { yaw: 0.42, pit: 0.08, r: 0.92, iris: '#4f9a6a', brow: m, browW: 1.2, browUp: 0.36, lash: 1, mp: [0, -0.17, 0.44], mr: 0.32, blushOut: 0.35 });
      // the tail ends in a curl of its own
      D.bone('tail', 'body', 0, 0.36 - D.o.hip, -0.3).bone('tip', 'tail', 0, 0.3, -0.34);
      const k = D.on('tail', { to: 'tip', f: (x, y) => smooth(0.1, 0.5, y) });
      k.tube(c, [[0, 0, 0.04], [0, 0.02, -0.2], [0, 0.2, -0.36], [0, 0.42, -0.36]], 0.05);
      for (const [x, y, z, r] of [[0, 0.5, -0.36, 0.13], [0.03, 0.62, -0.33, 0.1], [-0.02, 0.7, -0.27, 0.07]]) k.s(m, [x, y, z], [r, r, r]);
      // the hand mirror (habits.js): the glass looks at him
      const g = D.bone('toy', 'el1', 0, -0.26, 0.05).on('toy');
      g.c('#ff8fa6', [0, 0, 0.02], 0.02, 0.17, 1, [Math.PI / 2, 0, 0]);
      g.c('#ff8fa6', [0, 0, 0.2], 0.115, 0.03);
      g.c('#dff3f7', [0, 0.012, 0.2], 0.09, 0.02, 1, [0, 0, 0], 'lit', 0);
      return D;
    }),
  // Rory the Highland calf: more fringe than face, and a guitar he can play without seeing it.
  rory: () =>
    folk('rory', (D) => {
      const c = '#c9743c',
        d = '#a95a30',
        l = '#e39a58',
        p = '#f0c4a4',
        H = { s: [0.44, 0.4, 0.41], chub: 0.12 },
        b = joints(D, { hy: 1.24, size: 1.02, tall: 2.1, hip: [0.16, 0.28], gait: 'trot', habit: 'rory', pic: [1.2, 0.42, 5.2], armZ: 0.36, arm: { x: 0.33, y: 0.86, len: 0.36, r: 0.095, c: '#fff4e0', hand: '#6b4234', cuff: '#e0d2b8' }, leg: { len: 0.17, r: 0.115, c: '#4f6f9a', foot: '#6b4234', sole: '#4a2d25', fs: [0.13, 0.09, 0.17] } });
      pear(b, '#fff4e0', 0.4, 0.86, 0.15, { low: 0.3, mid: 0.86, top: 0.54 });
      // a knitted waistcoat, open at the front, and a chequered scarf
      for (const s of [-1, 1]) panel(b, '#3f7d6b', 0.36, 0.95, (v) => 0.62 - 0.1 * v * v, { back: 1, at: s * 1.78, off: 0.028, trim: '#8fc0a4', nu: 14, round: 0.1 });
      for (const s of [-1, 1]) for (const y of [0.5, 0.62]) buttonOn(b, '#8a5a3c', s * 0.17, y, 0.026, 0.034);
      b.lathe('#4f6f9a', [[0.2, 0.13], [0.35, 0.15], [0.425, 0.24], [0.425, 0.31], [0.38, 0.33]], [0, 0, 0], [1.02, 1, 0.98]);
      b.t('#d9604c', [0, 0.96, 0.01], 0.235, 0.27, TAU, [Math.PI / 2, 0, 0]);
      b.x('#d9604c', [-0.17, 0.79, 0.335], 0.13, 0.26, 0.05, 0.025, [-0.14, -0.4, 0.1]);
      for (const y of [0.71, 0.76]) b.x('#ffd98a', [-0.172, y, 0.36 - (y - 0.71) * 0.2], 0.135, 0.02, 0.05, 0.008, [-0.14, -0.4, 0.1]);
      for (let i = -2; i < 3; i++) b.x('#ffd98a', [-0.18 + i * 0.024, 0.65, 0.352 + i * 0.01], 0.013, 0.045, 0.02, 0.004, [-0.14, -0.4, 0.1]);
      const h = headOn(D, c, H);
      h.s(p, [0, -0.16, 0.3], [0.225, 0.15, 0.17]);
      for (const s of [-1, 1]) h.add(GEO.sph(6, 4), '#a86a54', [s * 0.085, -0.12, 0.455], [0.03, 0.022, 0.014], [0, 0, 0], 'lit', 0);
      // horns that go out, then up
      for (const s of [-1, 1]) {
        h.tube('#f6e8cc', [[s * 0.22, 0.25, -0.02], [s * 0.36, 0.275, -0.015], [s * 0.5, 0.31, 0], [s * 0.6, 0.46, 0.03]], 0.055);
        h.s('#f6e8cc', [s * 0.612, 0.485, 0.035], [0.05, 0.06, 0.05]);
        h.s('#8a5a46', [s * 0.625, 0.53, 0.04], [0.035, 0.05, 0.035], [0, 0, -s * 0.3]);
      }
      ears(D, 0.37, 0.14, -0.02, (k, s) => {
        k.push(0, 0, 0, 0, 1, 0, -s * 1.5);
        k.s(c, [0, 0.13, 0], [0.085, 0.17, 0.05]);
        k.s('#f0b59a', [0, 0.13, 0.03], [0.05, 0.11, 0.03]);
        for (const q of [-1, 0, 1]) k.s(l, [q * 0.05 + s * 0.05, 0.1 + q * 0.05, 0.01], [0.04, 0.11, 0.04], [0, 0, s * 1.2]);
        k.pop();
      });
      faceOn(D, H, { yaw: 0.44, pit: 0.05, r: 0.98, iris: '#5a4632', lid: c, brow: c, browUp: 0.42, mouth: 'smile', mp: [0, -0.215, 0.465], mr: 0.3, mw: 1.1, blushOut: 0.4 });
      // the fringe: long locks from the crown, parted by one eye so that he sees at least something
      h.s(l, [0, 0.31, 0.03], [0.33, 0.15, 0.31]);
      for (const [x, y, z, w, len, a, q] of [[-0.33, 0.16, 0.24, 0.08, 0.2, 0.3, d], [0.33, 0.14, 0.25, 0.08, 0.21, -0.26, d], [-0.21, 0.235, 0.33, 0.095, 0.155, 0.32, l], [-0.075, 0.19, 0.4, 0.09, 0.2, 0.08, c], [0.05, 0.2, 0.41, 0.09, 0.17, -0.1, l], [0.17, 0.22, 0.37, 0.09, 0.15, -0.3, c], [0.26, 0.21, 0.31, 0.085, 0.16, -0.42, l], [-0.14, 0.24, 0.385, 0.065, 0.14, 0.2, l]])
        h.s(q, [x, y, z], [w, len, 0.055], [-0.2, x * 1.1, a]);
      for (const [x, y, z, a, q] of [[-0.16, 0.41, 0.06, 1.0, c], [0.02, 0.44, 0.1, 0.5, c], [0.15, 0.41, 0.02, -1.0, c], [0.0, 0.45, -0.08, -0.5, d]]) h.s(q, [x, y, z], [0.07, 0.15, 0.06], [0.5, 0, a]);
      for (const [x, y] of [[-0.24, 0], [-0.08, -0.08], [0.1, -0.06], [0.25, 0.02]]) h.s(d, [x, y, -0.31], [0.12, 0.28, 0.11]);
      const q = D.bone('tail', 'body', 0, 0.42 - D.o.hip, -0.34).on('tail');
      q.tube(c, [[0, 0, 0], [0, -0.04, -0.14], [0.02, -0.2, -0.2]], 0.032);
      q.s(l, [0.02, -0.27, -0.2], [0.07, 0.11, 0.07]);
      // the guitar, twice: on his back, and across his lap when he plays
      const guitar = (g) => {
        g.add(GEO.cyl(1, 18), '#a85f34', [-0.1, 0, 0], [0.185, 0.1, 0.185], [Math.PI / 2, 0, 0]);
        g.add(GEO.cyl(1, 18), '#a85f34', [0.13, 0, 0], [0.14, 0.1, 0.14], [Math.PI / 2, 0, 0]);
        g.add(GEO.cyl(1, 18), '#f0b765', [-0.1, 0, 0.046], [0.172, 0.02, 0.172], [Math.PI / 2, 0, 0]);
        g.add(GEO.cyl(1, 18), '#f0b765', [0.13, 0, 0.046], [0.128, 0.02, 0.128], [Math.PI / 2, 0, 0]);
        g.add(GEO.cyl(1, 14), '#5a3830', [0.05, 0, 0.056], [0.06, 0.012, 0.06], [Math.PI / 2, 0, 0]);
        g.x('#5a3830', [-0.15, 0, 0.062], 0.035, 0.15, 0.02, 0.006);
        g.x('#6b4234', [0.43, 0, 0.04], 0.42, 0.062, 0.045, 0.012);
        g.x('#a85f34', [0.69, 0, 0.03], 0.13, 0.1, 0.04, 0.015);
        for (const s of [-1, 1]) for (const x of [0.66, 0.72]) g.add(GEO.sph(5, 4), '#f4ead2', [x, s * 0.065, 0.03], [0.018, 0.02, 0.018]);
        for (const y of [-0.016, 0, 0.016]) g.x('#fff4e0', [0.24, y, 0.07], 0.78, 0.005, 0.005, 0.001);
      };
      const f = D.bone('prop', 'body', 0, 0.55 - D.o.hip, 0.46).on('prop');
      f.push(0.02, 0, 0, 0, 1, -0.1, 0.32);
      guitar(f);
      f.pop();
      const e = D.bone('back', 'body', 0, 0.62 - D.o.hip, -0.47).on('back');
      e.push(0, 0, 0, Math.PI, 1, 0, 0.95);
      guitar(e);
      e.pop();
      b.tube('#7a4c30', [[0.26, 0.93, 0.14], [0.02, 0.72, 0.39], [-0.3, 0.44, 0.33]], 0.022);
      return D;
    }),
  // Iris the chameleon: two eyes that look where they like, and a camera that has been dropped a lot.
  iris: () =>
    folk('iris', (D) => {
      const c = '#8ccf7a',
        d = '#5fae72',
        p = '#ff9fb4',
        H = { s: [0.42, 0.37, 0.42], chub: 0.1 },
        b = joints(D, { hy: 1.16, size: 0.96, tall: 2.05, hip: [0.15, 0.27], gait: 'tiptoe', habit: 'iris', pic: [1.14, 0.42, 5], armZ: 0.34, arm: { x: 0.29, y: 0.8, len: 0.32, r: 0.082, c: '#fff4e0', hand: c, cuff: '#e8705f' }, leg: { len: 0.17, r: 0.1, c, foot: c, fs: [0.13, 0.08, 0.19] } });
      // a striped jumper and short dungarees
      pear(b, '#fff4e0', 0.35, 0.8, 0.15);
      for (const y of [0.62, 0.74, 0.85]) hoop(b, '#e8705f', y, 0.355 - (y - 0.55) * 0.34, 0.035);
      b.lathe('#4f7fb0', [[0, 0], [0.3, 0], [0.365, 0.08], [0.372, 0.2], [0.362, 0.33], [0.35, 0.35]], [0, 0.14, 0], [1.02, 1, 0.96]);
      ring(b, '#9fc0e0', 0.485, 0.014, 0.012);
      panel(b, '#4f7fb0', 0.47, 0.74, (v) => 0.18 - 0.03 * v, { off: 0.028, trim: '#9fc0e0' });
      for (const s of [-1, 1]) panel(b, '#3f6a98', 0.27, 0.4, 0.075, { at: s * 0.72, off: 0.036, trim: '#9fc0e0', nv: 5, nu: 6, round: 0.03 });
      // the camera, on its strap
      b.tube('#a9604a', [[-0.2, 0.93, 0.06], [-0.2, 0.74, 0.28], [-0.12, 0.6, 0.38]], 0.018);
      b.tube('#a9604a', [[0.2, 0.93, 0.06], [0.2, 0.74, 0.28], [0.12, 0.6, 0.38]], 0.018);
      b.x('#454354', [0, 0.55, 0.42], 0.3, 0.19, 0.12, 0.03, [-0.1, 0, 0]);
      b.x('#e3e9ee', [0, 0.65, 0.41], 0.29, 0.045, 0.115, 0.015, [-0.1, 0, 0]);
      b.add(GEO.cyl(1, 16), '#5f5d70', [0, 0.545, 0.5], [0.075, 0.08, 0.075], [Math.PI / 2 - 0.1, 0, 0]);
      b.s('#7fcfe0', [0, 0.545, 0.54], [0.05, 0.05, 0.018]);
      b.s('#e8566f', [-0.1, 0.685, 0.4], [0.025, 0.018, 0.025]);
      // a tail like a snail shell
      D.bone('tail', 'body', 0, 0.34 - D.o.hip, -0.26);
      D.on('tail').tube(c, Array.from({ length: 15 }, (_, i) => { const a = -0.9 + i * 0.52, r = 0.3 - i * 0.0175; return i < 1 ? [0, 0, 0.04] : [0.05 + i * 0.012, 0.2 + Math.sin(a) * r, -0.32 - Math.cos(a) * r]; }), 0.055);
      const h = headOn(D, c, H);
      bib(h, H, '#c4ea9c', [0, -0.13, 0.2], [0.29, 0.17, 0.24]);
      // the crest, tall at the back, with a frill
      h.s(d, [0, 0.29, -0.17], [0.12, 0.33, 0.3], [-0.6, 0, 0]);
      h.s(c, [0, 0.22, -0.12], [0.2, 0.25, 0.27], [-0.6, 0, 0]);
      for (let i = 0; i < 5; i++) { const a = 0.15 - i * 0.42; h.s(p, [0, 0.27 + Math.cos(a) * 0.32, -0.16 + Math.sin(a) * 0.31], [0.045, 0.085, 0.065], [a, 0, 0]); }
      for (const s of [-1, 1]) {
        bib(h, H, d, [s * 0.215, 0.06, 0.2], [0.235, 0.225, 0.17], [0, s * 0.5, 0]);
        h.s('#d3f0a8', [s * 0.222, 0.055, 0.225], [0.19, 0.182, 0.17], [0, s * 0.5, 0]);
        for (const [y, z] of [[-0.1, 0.02], [-0.02, -0.1]]) h.s(p, [s * 0.4, y, z], [0.03, 0.045, 0.045]);
      }
      for (const s of [-1, 1]) h.add(GEO.sph(5, 4), DARK, [s * 0.04, -0.09, 0.44], [0.013, 0.01, 0.01], [0, 0, 0], 'lit', 0);
      faceOn(D, H, { yaw: 0.47, pit: 0.1, r: 0.98, iris: '#e08a3a', brow: d, browUp: 0.46, mouth: 'smile', mp: [0, -0.2, 0.43], mr: 0.3, mw: 1.5, blush: '#ff9fb4', blushOut: 0.38 });
      return D;
    }),
  // Rusty the badger: a bucket hat, orange headphones, and pockets that clink.
  rusty: () =>
    folk('rusty', (D) => {
      const c = '#8d8f9c',
        w = '#fbf5ea',
        k0 = '#454354',
        kh = '#c9a66b',
        H = { s: [0.45, 0.4, 0.42], chub: 0.12 },
        b = joints(D, { hy: 1.18, size: 1, tall: 2.05, hip: [0.16, 0.26], gait: 'trot', habit: 'rusty', pic: [1.12, 0.42, 5], armZ: 0.36, arm: { x: 0.33, y: 0.82, len: 0.32, r: 0.1, c: '#6f9a7a', hand: k0, cuff: '#f2ead8' }, leg: { len: 0.15, r: 0.115, c: '#56607a', foot: '#d9604c', sole: '#fff1dc', fs: [0.13, 0.095, 0.2] } });
      pear(b, '#6f9a7a', 0.42, 0.82, 0.14, { low: 0.3, mid: 0.86, top: 0.54 });
      // a waistcoat with too many pockets
      for (const s of [-1, 1]) {
        panel(b, kh, 0.27, 0.9, (v) => 0.6 - 0.1 * v * v, { back: 1, at: s * 1.76, off: 0.03, trim: '#8f6c3c', nu: 14, round: 0.08 });
        panel(b, '#b28d52', 0.36, 0.5, 0.085, { at: s * 0.78, off: 0.06, trim: '#8f6c3c', nv: 5, nu: 6, round: 0.025 });
        panel(b, '#d8b87e', 0.455, 0.525, 0.095, { at: s * 0.78, off: 0.072, nv: 4, nu: 6, round: 0.025 });
        panel(b, '#b28d52', 0.61, 0.71, 0.06, { at: s * 0.78, off: 0.052, trim: '#8f6c3c', nv: 4, nu: 5, round: 0.025 });
        buttonOn(b, '#ffd766', s * 0.33, 0.485, 0.018, 0.085);
      }
      const co = sewn(b, 0.25, 0.73, 0.045);
      b.add(GEO.cyl(1, 14), '#ffd24d', co.p, [0.045, 0.015, 0.045], [1.3, 0.3, 0]); // a coin that peeps out
      const sp = sewn(b, -0.3, 0.55, 0.05);
      b.x('#cfd8e0', sp.p, 0.025, 0.14, 0.02, 0.006, [0, -0.7, 0.2]); // and a teaspoon
      ring(b, '#55795f', 0.27, 0.03, 0.0);
      b.t('#d9604c', [0, 0.92, 0.01], 0.23, 0.26, TAU, [Math.PI / 2, 0, 0]);
      const h = headOn(D, w, H);
      // badger stripes: dark from the nose over each eye to the neck
      for (const s of [-1, 1]) {
        bib(h, H, k0, [s * 0.195, 0.02, 0.045], [0.175, 0.3, 0.405], [0, s * 0.1, -s * 0.12]);
        h.s(c, [s * 0.36, -0.08, -0.07], [0.15, 0.27, 0.32]);
      }
      h.s(c, [0, -0.02, -0.12], [0.45, 0.4, 0.34]);
      h.s(w, [0, -0.15, 0.33], [0.17, 0.125, 0.16]);
      h.add(GEO.sph(9, 6), '#2f2b38', [0, -0.09, 0.49], [0.065, 0.045, 0.04], [0, 0, 0], 'lit', 0);
      ears(D, 0.33, 0.2, -0.02, (k, s) => {
        k.s(k0, [s * 0.04, 0.03, 0], [0.09, 0.09, 0.06]);
        k.s(w, [s * 0.055, 0.075, 0.005], [0.055, 0.045, 0.045]);
      });
      faceOn(D, H, { yaw: 0.42, pit: 0.03, r: 0.95, white: 1, put: (y, p, l) => onHead(H, y, p, (p < -0.2 ? 0 : 0.05) + (l || 0)), iris: '#a86a3a', brow: w, browUp: 0.36, browW: 1.1, mp: [0, -0.205, 0.475], mr: 0.32, blush: '#ff9f93', blushOut: 0.36 });
      // the hat, and headphones over it
      h.lathe('#b8955c', [[0, -0.02], [0.36, -0.05], [0.49, -0.1], [0.485, -0.075], [0.365, 0], [0.3, 0.18], [0.21, 0.26], [0, 0.27]], [0, 0.29, -0.02], [1, 1, 1]);
      h.t('#d9604c', [0, 0.325, -0.02], 0.35, 0.075, TAU, [Math.PI / 2, 0, 0]);
      h.tube('#3f4a5a', Array.from({ length: 11 }, (_, i) => { const a = -0.05 + (i / 10) * (Math.PI + 0.1); return [Math.cos(a) * 0.52, 0.09 + Math.sin(a) * 0.52, -0.03]; }), 0.028);
      for (const s of [-1, 1]) {
        h.add(GEO.cyl(1, 14), '#ff9a3d', [s * 0.5, 0.05, -0.03], [0.125, 0.09, 0.125], [0, 0, Math.PI / 2]);
        h.add(GEO.cyl(1, 14), '#3f4a5a', [s * 0.45, 0.05, -0.03], [0.11, 0.08, 0.11], [0, 0, Math.PI / 2]);
      }
      // something shiny he dug up (habits.js)
      const o = D.bone('toy', 'el1', 0, -0.25, 0.1).on('toy');
      o.c('#ffcf4a', [0, 0, 0.02], 0.062, 0.025);
      o.t('#d9a23a', [0, 0, 0.02], 0.058, 0.2, TAU, [Math.PI / 2, 0, 0]);
      return D;
    }),
  // Penny the pig keeps the bank: round spectacles, a very small top hat, and a coin that always lands heads.
  penny: () =>
    folk('penny', (D) => {
      const c = '#f6b9a8',
        d = '#e8937f',
        navy = '#3f5486',
        H = { s: [0.45, 0.41, 0.41], chub: 0.16 },
        b = joints(D, { hy: 1.22, size: 1, tall: 2.2, hip: [0.16, 0.26], gait: 'trot', habit: 'penny', pic: [1.18, 0.42, 5.2], armZ: 0.36, arm: { x: 0.33, y: 0.84, len: 0.3, r: 0.095, c: '#fffaf0', hand: c, cuff: '#ffffff' }, leg: { len: 0.15, r: 0.11, c: '#56607a', foot: '#7a4c3a', sole: '#e9d3b0', fs: [0.125, 0.085, 0.19] } });
      pear(b, '#fffaf0', 0.43, 0.84, 0.14, { low: 0.3, mid: 0.86, top: 0.54 });
      // a navy waistcoat with coins for buttons, and a watch chain
      b.lathe(navy, [[0, 0], [0.38, 0.01], [0.448, 0.16], [0.445, 0.3], [0.41, 0.46], [0.39, 0.48]], [0, 0.14, 0], [1.02, 1, 0.93]);
      panel(b, '#fffaf0', 0.42, 0.66, (v) => 0.045 + 0.12 * v, { off: 0.035, round: 0.012 });
      for (const s of [-1, 1]) b.tube('#22345c', [sewn(b, 0, 0.42, 0.04).p, sewn(b, s * 0.09, 0.53, 0.04).p, sewn(b, s * 0.175, 0.67, 0.035).p], 0.018);
      for (const s of [-1, 1]) b.tube('#22345c', [0.42, 0.55, 0.68].map((a) => [Math.sin(a) * (b.R(0.33) + 0.03) * 1.02, 0.33 + (a - 0.55) * 0.12 , Math.cos(a) * (b.R(0.33) + 0.03) * 0.93]).map(([x, y, z]) => [s * x, y, z]), 0.014);
      collar(b, '#ffffff', 0.84, { w: 0.095, h: 0.07, x: 0.105 });
      for (const [y, r] of [[0.29, 0.04], [0.435, 0.048]]) buttonOn(b, '#ffd24d', 0, y, r, 0.05);
      b.tube('#ffd24d', [[0.03, 0.42, 0.425], [0.13, 0.35, 0.42], [0.24, 0.42, 0.36]], 0.013);
      for (const s of [-1, 1]) b.k('#e8566f', [s * 0.075, 0.87, 0.315], 0.06, 0.12, [0, 0, s * Math.PI / 2]);
      b.s('#c9405a', [0, 0.87, 0.325], 0.034);
      const h = headOn(D, c, H);
      // the snout, and round spectacles that sit on it
      h.add(GEO.cyl(0.92, 16), d, [0, -0.1, 0.42], [0.15, 0.13, 0.115], [Math.PI / 2, 0, 0], 'lit', 0.05);
      for (const s of [-1, 1]) h.add(GEO.sph(7, 5), '#a85a4c', [s * 0.052, -0.095, 0.482], [0.024, 0.038, 0.014], [0, 0, 0], 'lit', 0);
      ears(D, 0.27, 0.3, 0.12, (k, s) => {
        k.push(0, 0, 0, 0, 1, 0.55, -s * 0.35);
        k.k(c, [s * 0.01, 0.1, 0], 0.115, 0.26);
        k.k(d, [s * 0.01, 0.09, 0.05], 0.07, 0.17);
        k.pop();
      });
      faceOn(D, H, { yaw: 0.43, pit: 0.14, r: 0.86, iris: '#4f6fb0', brow: '#c9705e', browUp: 0.4, lash: 1, mp: [0, -0.255, 0.4], mr: 0.35, blush: '#ff8f8f', blushOut: 0.34 });
      for (const s of [-1, 1]) {
        const e = onHead(H, s * 0.43, 0.13, 0.035);
        h.t('#d9a23a', e.p, 0.125, 0.09, TAU, e.r);
      }
      h.tube('#d9a23a', [[-0.075, 0.065, 0.415], [0, 0.085, 0.435], [0.075, 0.065, 0.415]], 0.011);
      h.push(0.13, 0.39, 0.03, 0, 1, 0, -0.24);
      h.add(GEO.cyl(1, 16), navy, [0, 0, 0], [0.2, 0.03, 0.2]);
      h.add(GEO.cyl(1.08, 16), navy, [0, 0.13, 0], [0.125, 0.25, 0.125]);
      h.add(GEO.cyl(1, 16), '#e8566f', [0, 0.045, 0], [0.131, 0.06, 0.131]);
      h.pop();
      D.bone('tail', 'body', 0, 0.42 - D.o.hip, -0.38);
      const q = D.on('tail');
      q.tube(c, Array.from({ length: 14 }, (_, i) => [Math.sin(i * 0.75) * 0.06, 0.03 + Math.cos(i * 0.75) * 0.06, -i * 0.017]), 0.024);
      const k = D.bone('prop', 'body', 0.33, 0.62, 0.42).on('prop');
      k.add(GEO.cyl(1, 14), '#ffd24d', [0, 0, 0], [0.075, 0.022, 0.075], [Math.PI / 2, 0, 0]);
      k.add(GEO.cyl(1, 14), '#ffe9a0', [0, 0, 0], [0.052, 0.027, 0.052], [Math.PI / 2, 0, 0], 'lit', 0);
      return D;
    }),
  // Truffle the red panda keeps the gift shop: ribbon round everything, also round Truffle.
  truffle: () =>
    folk('truffle', (D) => {
      const c = '#cf6a3e',
        d = '#9c4430',
        k0 = '#5a3230',
        w = '#fff4e4',
        mint = '#8fd0bd',
        pink = '#f0708c',
        H = { s: [0.47, 0.41, 0.41], chub: 0.17 },
        b = joints(D, { hy: 1.16, size: 0.98, tall: 2.1, hip: [0.16, 0.26], gait: 'trot', habit: 'truffle', pic: [1.12, 0.36, 5], armZ: 0.36, arm: { x: 0.31, y: 0.8, len: 0.28, r: 0.095, c: '#fff8ea', hand: k0, cuff: pink }, leg: { len: 0.15, r: 0.112, c: k0, foot: k0, fs: [0.13, 0.09, 0.2] } });
      pear(b, '#fff8ea', 0.41, 0.82, 0.14, { low: 0.3, mid: 0.86, top: 0.54 });
      // a mint apron with a scalloped hem, tied behind
      b.lathe(mint, [[0, 0], [0.372, 0.01], [0.43, 0.15], [0.425, 0.29], [0.395, 0.36]], [0, 0.14, 0], [1.02, 1, 0.96]);
      for (let i = 0; i < 16; i++) { const a = i * 0.3927; b.e('#fff8ea', [Math.sin(a) * 0.395, 0.17, Math.cos(a) * 0.375], [0.06, 0.045, 0.045]); }
      panel(b, mint, 0.46, 0.76, (v) => 0.21 - 0.03 * v, { off: 0.034, trim: '#fff8ea' });
      collar(b, '#ffffff', 0.835, { round: 1, w: 0.105, h: 0.06, a: 0.25, x: 0.1 });
      braces(b, mint, 0.155, 0.74, 0.48);
      for (const s of [-1, 1]) { b.s(pink, [s * 0.11, 0.5, -0.42], [0.105, 0.07, 0.045], [0, 0, s * 0.4]); b.x(pink, [s * 0.06, 0.36, -0.44], 0.05, 0.2, 0.02, 0.01, [0.1, 0, s * 0.2]); }
      b.s(pink, [0, 0.5, -0.44], 0.045);
      // the pocket: scissors, and a reel of ribbon with its end hanging out
      panel(b, '#fff8ea', 0.38, 0.51, 0.13, { off: 0.062, trim: pink, nv: 5, round: 0.03 });
      b.add(GEO.cyl(1, 14), pink, [0.055, 0.53, 0.4], [0.07, 0.05, 0.07], [Math.PI / 2 - 0.1, 0, 0]);
      b.add(GEO.cyl(1, 12), '#fff3dc', [0.055, 0.53, 0.405], [0.028, 0.056, 0.028], [Math.PI / 2 - 0.1, 0, 0]);
      b.tube(pink, [[0.12, 0.51, 0.43], [0.15, 0.42, 0.45], [0.13, 0.34, 0.45], [0.16, 0.28, 0.44]], 0.014);
      for (const s of [-1, 1]) b.t('#8fa3ad', [-0.055 + s * 0.024, 0.54, 0.42], 0.024, 0.3, TAU, [0, 0, 0]);
      const h = headOn(D, c, H);
      // the mask: pale cheeks and brows, two dark tears down to the chin
      for (const s of [-1, 1]) {
        bib(h, H, w, [s * 0.27, -0.1, 0.17], [0.18, 0.17, 0.2], [0, s * 0.5, 0]);
        h.s(w, [s * 0.17, 0.2, 0.28], [0.085, 0.05, 0.075], [0, s * 0.4, s * 0.35]);
        h.s(d, [s * 0.17, -0.13, 0.325], [0.042, 0.14, 0.075], [0, s * 0.45, s * 0.2]);
      }
      h.s(w, [0, -0.13, 0.33], [0.15, 0.115, 0.135]);
      h.add(GEO.sph(9, 6), '#3a2428', [0, -0.07, 0.465], [0.055, 0.04, 0.035], [0, 0, 0], 'lit', 0);
      ears(D, 0.34, 0.24, 0, (k, s) => {
        k.push(0, 0, 0, 0, 1, 0, -s * 0.42);
        k.s(w, [0, 0.1, -0.005], [0.15, 0.165, 0.06]);
        k.s(k0, [0, 0.085, 0.03], [0.105, 0.115, 0.045]);
        k.s(c, [0, 0.045, 0.045], [0.075, 0.07, 0.035]);
        k.pop();
      });
      faceOn(D, H, { yaw: 0.42, pit: 0.05, r: 1.02, iris: '#6a4a2a', brow: d, browUp: 0.36, lash: 1, mp: [0, -0.185, 0.455], mr: 0.32, blush: '#ff9f93', blushOut: 0.36 });
      // tied up like a present: a big bow between the ears
      h.push(0.06, 0.4, 0.05, 0, 1, -0.15, -0.12);
      for (const s of [-1, 1]) {
        h.s(pink, [s * 0.15, 0.03, 0], [0.145, 0.1, 0.06], [0, 0, s * 0.35]);
        h.s('#d9506e', [s * 0.12, 0.03, 0.035], [0.075, 0.048, 0.03], [0, 0, s * 0.35]);
        h.x(pink, [s * 0.1, -0.05, -0.02], 0.07, 0.17, 0.03, 0.015, [0, 0, s * 0.75]);
      }
      h.s('#ff8fa6', [0, 0.02, 0.03], [0.058, 0.062, 0.05]);
      h.pop();
      // a tail in seven rings, thick as a pillow
      D.bone('tail', 'body', 0, 0.32 - D.o.hip, -0.3).bone('tip', 'tail', 0, 0.36, -0.5);
      const k = D.on('tail', { to: 'tip', f: (x, y) => smooth(0.15, 0.6, y) });
      for (let i = 0; i < 9; i++) {
        const u = i / 8,
          r = 0.12 + Math.sin(Math.min(1, u * 1.25) * Math.PI * 0.62) * 0.1 - (u > 0.86 ? 0.045 : 0);
        k.s(i % 2 ? '#f0b07a' : i > 7 ? k0 : c, [Math.sin(u * 2.4) * 0.1, 0.02 + u * u * 0.78, -0.08 - Math.sin(u * 1.75) * 0.62], [r, r * 0.94, r], [0.4 - u, 0, 0]);
      }
      // the present that is always nearly finished
      const q = D.bone('prop', 'body', 0, 0.62 - D.o.hip, 0.56).on('prop');
      q.x('#ffe08a', [0, 0, 0], 0.22, 0.18, 0.2, 0.03);
      q.x(pink, [0, 0, 0], 0.05, 0.19, 0.21, 0.008);
      q.x(pink, [0, 0, 0], 0.23, 0.19, 0.05, 0.008);
      for (const s of [-1, 1]) q.s(pink, [s * 0.05, 0.115, 0], [0.055, 0.035, 0.035], [0, 0, s * 0.4]);
      return D;
    }),
  // Nutmeg the squirrel keeps the pet shop: a tail bigger than the rest, treats in every pocket.
  nutmeg: () =>
    folk('nutmeg', (D) => {
      const c = '#c9713f',
        l = '#fff1de',
        d = '#9c5230',
        H = { s: [0.43, 0.41, 0.41], chub: 0.13 },
        b = joints(D, { hy: 1.12, size: 0.96, gait: 'hop', habit: 'nutmeg', hip: [0.15, 0.26], arm: { x: 0.28, y: 0.76, len: 0.26, r: 0.085, c: '#fff6e6', hand: c, cuff: '#6fae9a' }, leg: { len: 0.15, r: 0.1, c: '#5b7fa6', foot: d, fs: [0.12, 0.085, 0.19] } });
      pear(b, '#fff6e6', 0.37, 0.78, 0.14, { low: 0.3, mid: 0.84, top: 0.52 });
      // green overalls with a paw on the bib
      b.lathe('#6fae9a', [[0, 0], [0.33, 0.01], [0.385, 0.16], [0.375, 0.3], [0.36, 0.32]], [0, 0.14, 0], [1.02, 1, 0.98]);
      panel(b, '#6fae9a', 0.43, 0.75, (v) => 0.21 - 0.03 * v, { off: 0.036, trim: '#c5e6d8' });
      const paw = sewn(b, 0, 0.575, 0.045);
      b.e('#fff6e6', paw.p, [0.06, 0.05, 0.018], paw.r);
      for (const [x, y] of [[-0.075, 0.635], [-0.027, 0.665], [0.027, 0.665], [0.075, 0.635]]) { const q = sewn(b, x, y, 0.045); b.e('#fff6e6', q.p, [0.024, 0.03, 0.014], q.r); }
      for (const s of [-1, 1]) buttonOn(b, '#ffd766', s * 0.15, 0.715, 0.028, 0.045);
      collar(b, '#ffffff', 0.79, { round: 1, w: 0.1, h: 0.055, a: 0.25 });
      braces(b, '#6fae9a', 0.155, 0.73, 0.44);
      b.e('#c98a55', [0.23, 0.44, 0.345], [0.055, 0.05, 0.02], [0, 0.6, 0.3]);
      b.e('#e0a868', [0.17, 0.445, 0.375], [0.035, 0.05, 0.018], [0, 0.5, -0.2]);
      panel(b, '#f2b84b', 0.29, 0.43, 0.09, { at: 0.62, off: 0.05, trim: '#fff0c4', nv: 5, nu: 6, round: 0.03 }); // a pocket of biscuits
      const h = headOn(D, c, H);
      h.s(l, [0, -0.13, 0.26], [0.25, 0.18, 0.19]);
      h.s(l, [0, 0.1, 0.33], [0.075, 0.2, 0.09]);
      h.add(GEO.sph(9, 6), DARK, [0, -0.055, 0.455], [0.045, 0.034, 0.03], [0, 0, 0], 'lit', 0);
      h.x('#ffffff', [0, -0.235, 0.42], 0.055, 0.06, 0.03, 0.01);
      ears(D, 0.23, 0.3, 0, (k, s) => {
        k.push(0, 0, 0, 0, 1, 0, -s * 0.2);
        k.s(c, [0, 0.12, 0], [0.105, 0.17, 0.065]);
        k.s('#ffc9b4', [0, 0.11, 0.035], [0.06, 0.11, 0.04]);
        for (const q of [-0.35, 0, 0.35]) k.k(d, [q * 0.12, 0.29, 0], 0.035, 0.15, [0, 0, -q]);
        k.pop();
      });
      faceOn(D, H, { yaw: 0.42, pit: 0.06, r: 1.06, iris: '#7a4a2a', brow: d, my: -0.35, blushOut: 0.34 });
      // the tail curls up behind the head and over
      D.bone('tail', 'body', 0, 0.3 - D.o.hip, -0.26).bone('tip', 'tail', 0, 0.55, -0.3);
      const k = D.on('tail', { to: 'tip', f: (x, y) => smooth(0.3, 0.8, y) });
      for (const [y, z, r] of [[0.02, -0.06, 0.12], [0.16, -0.22, 0.19], [0.38, -0.32, 0.25], [0.64, -0.34, 0.285], [0.9, -0.3, 0.27], [1.1, -0.36, 0.21], [1.18, -0.5, 0.13]]) k.s(c, [0, y, z], [r * 0.86, r * 1.06, r]);
      for (const [y, z, r] of [[0.42, -0.5, 0.15], [0.68, -0.54, 0.17], [0.94, -0.5, 0.15]]) k.s('#e9a06a', [0, y, z], [r * 0.7, r * 1.2, r * 0.7]);
      // an acorn (habits.js)
      const a = D.bone('toy', 'body', 0, 0.8 - D.o.hip, 0.47).on('toy');
      a.s('#d9a05a', [0, -0.02, 0], [0.055, 0.07, 0.055]);
      a.s('#7d5233', [0, 0.03, 0], [0.066, 0.038, 0.066]);
      a.c('#7d5233', [0, 0.075, 0], 0.01, 0.04);
      return D;
    }),
  // Swatch the giraffe does ceilings without a ladder: paint on the horns, a brush behind one ear.
  swatch: () =>
    folk('swatch', (D) => {
      const c = '#f6cf74',
        l = '#fff3d6',
        p = '#cf8745',
        H = { s: [0.36, 0.37, 0.37], chub: 0.09 },
        b = joints(D, { hy: 1.86, size: 1.0, tall: 2.5, gait: 'trot', habit: 'swatch', pic: [1.72, 0.42, 5.4], hip: [0.15, 0.4], arm: { x: 0.29, y: 0.94, len: 0.38, r: 0.08, c: '#7d8fd0', hand: p, cuff: '#fff3d6' }, leg: { len: 0.3, r: 0.095, c: '#5a6496', foot: '#8c5a3c', sole: '#fff3d6', fs: [0.11, 0.09, 0.17] } });
      pear(b, '#7d8fd0', 0.36, 0.84, 0.24, { low: 0.24, mid: 0.8, top: 0.5 });
      // a smock that has met every colour in the shop
      b.lathe('#fff3d6', [[0.36, 0.02], [0.42, 0], [0.4, 0.2], [0.35, 0.44], [0.3, 0.5]], [0, 0.3, 0], [1.02, 1, 0.98]);
      const smock = (y) => profileAt([[0.42, 0.3], [0.4, 0.5], [0.35, 0.74], [0.3, 0.8]], y);
      for (const [a, y, s, q] of [[0.1, 0.42, 0.06, '#e8566f'], [-0.45, 0.55, 0.05, '#4aa3a8'], [0.55, 0.62, 0.045, '#ffc23d'], [0.85, 0.44, 0.05, '#c9a0f0'], [-0.85, 0.4, 0.045, '#ff9438'], [2.5, 0.5, 0.055, '#8fce6a'], [-2.7, 0.42, 0.045, '#4aa3a8']]) marking(b, q, roundSkin(smock, a, y), s, s, y * 40, 0.009);
      ring(b, '#e8d3a8', 0.335, 0.022, 0.05);
      for (const [x, r, q] of [[-0.05, 0.12, '#4aa3a8'], [0.0, 0.0, '#e8566f'], [0.05, -0.12, '#ffc23d']]) { b.x('#c98a55', [x, 0.7, 0.375], 0.02, 0.13, 0.02, 0.006, [-0.12, 0, r]); b.s(q, [x - r * 0.08, 0.785, 0.36], [0.022, 0.038, 0.02]); }
      panel(b, '#f0dcb4', 0.53, 0.68, 0.12, { off: 0.075, trim: '#c9a873', nv: 5, round: 0.03 });
      // the neck
      b.lathe(c, [[0.21, 0], [0.175, 0.2], [0.155, 0.5], [0.165, 0.72], [0, 0.78]], [0, 0.98, 0.0]);
      const neck = (y) => profileAt([[0.21, 0.98], [0.175, 1.18], [0.155, 1.48], [0.165, 1.7]], y);
      for (const [a, y, w, h] of [[0.15, 1.2, 0.07, 0.055], [1.15, 1.23, 0.062, 0.06], [2.2, 1.19, 0.07, 0.055], [3.3, 1.24, 0.065, 0.06], [4.4, 1.19, 0.068, 0.055], [5.4, 1.24, 0.06, 0.06], [0.7, 1.35, 0.06, 0.055], [1.8, 1.36, 0.062, 0.055], [2.9, 1.37, 0.058, 0.055], [4, 1.35, 0.06, 0.055], [5.1, 1.37, 0.058, 0.05], [6.1, 1.36, 0.055, 0.05], [0.2, 1.49, 0.052, 0.045], [1.3, 1.5, 0.055, 0.045], [2.4, 1.51, 0.052, 0.045], [3.5, 1.5, 0.055, 0.045], [4.6, 1.5, 0.052, 0.045], [5.6, 1.5, 0.05, 0.042]])
        marking(b, p, roundSkin(neck, a, y), w, h, a * 7 + y);
      b.t('#e8566f', [0, 1.03, 0], 0.2, 0.3, TAU, [Math.PI / 2, 0, 0]);
      b.x('#e8566f', [0.1, 0.92, 0.24], 0.1, 0.2, 0.05, 0.025, [-0.2, 0, -0.3]);
      const h = headOn(D, c, H);
      h.s(l, [0, -0.15, 0.27], [0.225, 0.155, 0.2]);
      for (const s of [-1, 1]) h.add(GEO.sph(6, 4), p, [s * 0.065, -0.085, 0.45], [0.024, 0.016, 0.012], [0, 0, 0], 'lit', 0);
      for (const [a, q, w, t] of [[0.08, 0.98, 0.07, 0.055], [-0.62, 0.8, 0.06, 0.055], [0.85, 0.72, 0.06, 0.055], [2.2, 0.55, 0.08, 0.075], [-2.3, 0.5, 0.085, 0.07], [3.14, 0.15, 0.08, 0.08], [2.45, -0.2, 0.07, 0.065], [-2.45, -0.22, 0.07, 0.07], [3.1, 0.85, 0.07, 0.06]]) marking(h, p, headSkin(H, a, q), w, t, a * 5 + 1);
      for (const [s, q] of [[-1, '#4aa3a8'], [1, '#ff8fa6']]) {
        h.c(c, [s * 0.12, 0.42, 0], 0.035, 0.2);
        h.e(q, [s * 0.12, 0.54, 0], [0.065, 0.075, 0.065]); // horns make fine brushes
      }
      ears(D, 0.33, 0.14, -0.02, (k, s) => {
        k.push(0, 0, 0, 0, 1, 0, -s * 1.15);
        k.s(c, [0, 0.13, 0], [0.075, 0.17, 0.05]);
        k.s('#ffc9b4', [0, 0.12, 0.03], [0.045, 0.11, 0.03]);
        k.pop();
      });
      faceOn(D, H, { yaw: 0.46, pit: 0.12, r: 0.95, iris: '#6a4a34', brow: p, browUp: 0.38, lash: 1, mp: [0, -0.2, 0.445], mr: 0.3, blushOut: 0.36 });
      const q = D.bone('prop', 'head', -0.38, 0.12, 0.06).on('prop');
      q.push(0, 0, 0, 0, 1, 1.25, 0);
      q.add(GEO.cyl(1, 8), '#c98a55', [0, 0, 0], [0.022, 0.4, 0.022], [0, 0, 0], 'lit', 0);
      q.add(GEO.cyl(1, 8), '#cfd6de', [0, 0.21, 0], [0.035, 0.06, 0.035]);
      q.add(GEO.sph(7, 5), '#8fce6a', [0, 0.29, 0], [0.045, 0.075, 0.03]);
      q.pop();
      D.bone('tail', 'body', 0, 0.44 - D.o.hip, -0.3).on('tail').tube(c, [[0, 0, 0], [0, -0.1, -0.12], [0.02, -0.26, -0.14]], 0.026).s(p, [0.02, -0.3, -0.14], [0.05, 0.08, 0.05]);
      // two cards of colour, and a leaf (habits.js)
      for (const [n, e, q] of [['toy', 'el0', ['#4aa3a8', '#8fd6cf']], ['toy1', 'el1', ['#e8566f', '#ff9fb4']]]) {
        const w = D.bone(n, e, 0, -0.3, 0.13).on(n);
        w.x('#fffaf0', [0, 0, 0], 0.17, 0.016, 0.24, 0.006);
        for (const s of [-1, 1]) w.x(q[0], [0, s * 0.009, 0.035], 0.14, 0.008, 0.13, 0.003), w.x(q[1], [0, s * 0.009, -0.065], 0.14, 0.008, 0.05, 0.003);
      }
      const v = D.bone('leaf', 'head', 0.03, -0.2, 0.46).on('leaf');
      v.s('#6fb85c', [0.02, -0.01, 0.13], [0.05, 0.012, 0.11], [0.15, 0.2, 0]);
      v.tube('#4f9546', [[0, 0, 0], [0.02, 0.003, 0.12], [0.045, -0.02, 0.23]], 0.008);
      return D;
    }),
  // Mabel the tailor: slim top, great big skirt, one ear that never stands up.
  mabel: () =>
    folk('mabel', (D) => {
      const c = '#f7ebdc',
        pk = '#ffbdc4',
        dress = '#8a6fb5',
        tr = '#ffe3ef',
        H = { s: [0.44, 0.43, 0.42], chub: 0.13 },
        b = joints(D, {
          hy: 1.3,
          size: 1,
          hip: [0.12, 0.3],
          gait: 'hop',
          habit: 'mabel',
          tall: 2.2,
          pic: [1.24, 0.42, 5.1],
          armZ: 0.36,
          arm: { x: 0.2, y: 0.95, len: 0.32, r: 0.075, c: '#fff6ee', hand: c, cuff: dress, more: (k, s, y, R) => {
            if (s < 0) return;
            k.s('#e8566f', [0.075, y + 0.1, 0.02], [0.06, 0.085, 0.085]); // pin cushion on the wrist
            for (const [a, b2] of [[0.04, 0.03], [-0.03, 0.05], [0.0, -0.045], [0.045, -0.03]]) {
              k.add(GEO.cyl(1, 5), '#dfe6ee', [0.15, y + 0.1 + a, 0.02 + b2], [0.006, 0.07, 0.006], [0, 0, Math.PI / 2 - a * 6]);
              k.add(GEO.sph(5, 4), a > 0.02 ? '#ffd24d' : '#7fd0d6', [0.185, y + 0.1 + a * 1.3, 0.02 + b2], 0.02);
            }
          } },
          leg: { len: 0.18, r: 0.085, c, foot: '#6b4f8a', sole: '#ffe3ef', fs: [0.1, 0.075, 0.19] },
        });
      b.lathe(dress, [[0, 0.05], [0.4, 0], [0.47, 0.03], [0.43, 0.2], [0.27, 0.42], [0.19, 0.52], [0.2, 0.66], [0.13, 0.78], [0, 0.82]], [0, 0.23, 0], [1, 1, 0.94]);
      for (let i = 0; i < 14; i++) b.add(GEO.sph(6, 4), tr, [Math.sin((i * TAU) / 14) * 0.455, 0.265, Math.cos((i * TAU) / 14) * 0.43], [0.105, 0.045, 0.105], [0, 0, 0], 'lit', 0.1);
      measure(b, [[0, 0], [0.47, 0.03], [0.43, 0.2], [0.27, 0.42], [0.2, 0.54], [0.2, 0.66], [0, 0.8]], 0.23, 0.94);
      panel(b, '#fffaf2', 0.33, 0.72, (v) => 0.3 - 0.2 * v, { off: 0.022, trim: '#ffbdd2', nu: 14, round: 0.07 });
      ring(b, '#ffbdd2', 0.735, 0.022, 0.006);
      for (const s of [-1, 1]) { b.s('#ffbdd2', [s * 0.09, 0.735, -0.215], [0.095, 0.065, 0.035], [0, 0, s * 0.35]); b.add(lock, '#ffbdd2', [s * 0.05, 0.6, -0.27], [0.04, 0.13, 0.02], [0.5, 0, s * 0.25]); }
      panel(b, '#ffd9a0', 0.4, 0.5, 0.065, { at: 0.36, off: 0.036, trim: '#e8566f', nv: 5, nu: 6, round: 0.03 });
      heartOn(b, '#e8566f', 0.12, 0.45, 0.024, 0.046);
      // tape measure round the neck
      const ye = '#ffd24d';
      b.t(ye, [0, 1.02, 0.0], 0.165, 0.2, TAU, [Math.PI / 2 + 0.25, 0, 0]);
      for (const s of [-1, 1]) {
        b.x(ye, [s * 0.115, 0.84, 0.19], 0.055, 0.36 - (s > 0) * 0.08, 0.022, 0.008, [-0.1, 0, s * 0.06]);
        for (let j = 0; j < 4; j++) b.x('#7a4c30', [s * 0.115 + 0.01, 0.95 - j * 0.075, 0.2 + j * 0.007], 0.03, 0.009, 0.014, 0.003, [-0.1, 0, 0]);
      }
      const h = headOn(D, c, H);
      h.s('#ffffff', [0, -0.14, 0.34], [0.15, 0.1, 0.1]);
      h.add(GEO.sph(9, 6), '#ef8597', [0, -0.075, 0.435], [0.042, 0.03, 0.03], [0, 0, 0], 'lit', 0);
      ears(D, 0.15, 0.34, -0.04, (k, s) => {
        k.push(0, 0, 0, 0, 1, 0, -s * 0.12);
        if (s < 0) {
          k.add(GEO.sph(9, 6), c, [0, 0.31, 0], [0.115, 0.37, 0.07]);
          k.add(GEO.sph(7, 5), pk, [0, 0.31, 0.043], [0.064, 0.28, 0.04]);
        } else {
          // the tired one folds over
          k.add(GEO.sph(9, 6), c, [0.01, 0.17, 0], [0.105, 0.22, 0.07]);
          k.add(GEO.sph(9, 6), c, [0.13, 0.27, 0.045], [0.105, 0.24, 0.065], [0.25, 0, -1.95]);
          k.add(GEO.sph(7, 5), pk, [0.15, 0.25, 0.095], [0.058, 0.17, 0.035], [0.25, 0, -1.95]);
        }
        k.pop();
      });
      faceOn(D, H, { yaw: 0.42, pit: 0.05, r: 1, iris: '#8a6fb5', lash: 1, brow: '#c9a58a', browUp: 0.42, browH: 0.8, mouth: 'cat', mp: [0, -0.15, 0.442], mr: 0.3, mw: 0.85 });
      // half-moon glasses, low on the nose
      for (const s of [-1, 1]) h.add(arcGeo(0.1, 3.5), '#c98a3c', [s * 0.155, -0.045, 0.45], [0.1, 0.1, 0.09], [0.12, s * 0.28, Math.PI]);
      h.add(GEO.sph(5, 4), '#c98a3c', [0, -0.02, 0.47], [0.05, 0.01, 0.01]);
      h.add(GEO.sph(9, 6), '#e8566f', [-0.27, 0.36, 0.14], [0.08, 0.06, 0.05], [0, 0, 0.6]);
      h.add(GEO.sph(9, 6), '#e8566f', [-0.14, 0.42, 0.14], [0.08, 0.06, 0.05], [0, 0, 0.0]);
      h.e('#c9405a', [-0.2, 0.4, 0.17], 0.035);
      D.bone('tail', 'body', 0, 0.15, -0.36).on('tail').s('#ffffff', [0, 0, 0], 0.13);
      const t = D.bone('tape', 'body', 0, 0.62, 0.5).on('tape'); // pulled out between the paws
      t.x(ye, [0, 0, 0], 0.6, 0.06, 0.015, 0.006);
      for (let j = -4; j < 5; j++) t.x('#7a4c30', [j * 0.06, 0.012, 0.006], 0.008, 0.03, 0.012, 0.003);
      return D;
    }),
};
const person3 = (who) => (typeof who === 'string' ? FOLK3[who]({}) : critter(who));

/* ---------- movement ---------- */
// Every frame a pose is added up in M (walk, gaits.js, + habit + act + face), the doll eases towards it, and the joints are set. Nothing is allocated.
const POSE = 'x y z rx ry rz sq bx by bz hx hy hz hu hf a0x a0z a0e a1x a1z a1e g0 g1 k0 k1 u0 u1 g0y g1y e0 e1 joy shut smile open wide brow browz ear0 ear1 tail tailx p1 p2 p3 q1 q2 q3 lap c0 c1'.split(' ');
const GROUND = POSE.map((p) => /^([xyz]|r[xz]|sq|[gku][01]|c[01])$/.test(p)); // while walking these follow at once: a foot that comes late slides
const M = {};
const ease = smooth,
  env = (u, a, b, c, d) => smooth(a, b, u) * (1 - smooth(c, d, u)), // up between a and b, down between c and d
  hump = (u, a, b) => (u <= a || u >= b ? 0 : Math.sin(((u - a) / (b - a)) * Math.PI));
// arms: ax swings forward when negative, az lifts sideways (0.3 rest, 2.6 up), ae bends the elbow forward when negative
const armsUp = (k, x = 0, e = 0) => {
  M.a0z += (2 - M.a0z) * k;
  M.a1z += (2 - M.a1z) * k;
  M.a0x += (x - M.a0x) * k;
  M.a1x += (x - M.a1x) * k;
  M.a0e += (e - M.a0e) * k;
  M.a1e += (e - M.a1e) * k;
};
const arm = (i, k, x, z, e) => {
  if (i) {
    M.a1x += (x - M.a1x) * k;
    M.a1z += (z - M.a1z) * k;
    M.a1e += (e - M.a1e) * k;
  } else {
    M.a0x += (x - M.a0x) * k;
    M.a0z += (z - M.a0z) * k;
    M.a0e += (e - M.a0e) * k;
  }
};
const hop = (f, w, h, q) => {
  // f 0..1 of one jump: crouch, fly, land
  const air = hump(f, 0.22, 0.86);
  M.y += air * h * w;
  M.sq += (air * 0.7 - hump(f, 0, 0.26) - hump(f, 0.8, 1.1) * 0.9) * q * w;
  return air;
};
// one hand on the metal detector, eyes on the ground (detect.js puts the coil where the hand swings)
const sweeping = (t, k) => {
  const s = Math.sin(t * 2.4);
  arm(1, k, -0.82, s * 0.26, -0.42);
  arm(0, k, -0.25, 0.22, -0.55);
  M.hx += 0.2 * k;
  M.hy += s * 0.22 * k;
  M.by += s * 0.1 * k;
};
// Little habits, played every few seconds while nobody is asking for anything: [seconds, f(u, R)]
const HABIT = {
  glance: [2.6, (u) => { M.hy += (hump(u, 0, 1.3) - hump(u, 1.3, 2.6)) * 0.6; }],
  you: [3.4, (u) => {
    // a good stretch, up on the toes, and a satisfied nod
    const k = env(u, 0.35, 0.8, 1.5, 1.95);
    M.sq += -hump(u, 0, 0.4) * 0.07 + k * 0.07 - hump(u, 1.6, 2.1) * 0.06;
    armsUp(k, 0, Math.sin(u * 9) * 0.1);
    M.hx -= k * 0.25;
    M.shut += k;
    M.open += k * 0.55;
    M.hx += (hump(u, 2.2, 2.5) + hump(u, 2.6, 2.9)) * 0.22;
    M.joy += env(u, 2.1, 2.2, 3.1, 3.3);
  }],
  pell: [4.2, (u) => {
    // the bag slides, the penguin goes with it, wings windmilling; then hup, and dignity
    const k = env(u, 0.1, 1.3, 1.7, 1.95),
      w = k * Math.sin(u * 17);
    M.rz -= k * 0.42;
    M.hz += k * 0.3;
    M.p1 -= k * 0.35;
    M.u0 += k * 0.13;
    M.g0 -= k * 0.5;
    M.a0z += k * (1.5 + Math.sin(u * 20) * 0.6);
    M.a1z += k * (0.9 + Math.cos(u * 20) * 0.5);
    M.rx += w * 0.03;
    M.brow += k;
    M.open += k;
    M.big = Math.max(M.big, k);
    M.y += hump(u, 1.75, 2.3) * 0.2;
    M.sq += hump(u, 1.75, 2.2) * 0.08 - hump(u, 2.2, 2.55) * 0.12;
    M.p1 += hump(u, 2.1, 2.6) * 0.5 - hump(u, 2.5, 2.9) * 0.2;
    const pr = env(u, 2.6, 2.8, 3.8, 4.1);
    M.hx -= pr * 0.2;
    M.bx -= pr * 0.1;
    M.shut += pr;
  }],
  bram: [4.6, (u) => {
    const k = env(u, 0, 0.5, 3.4, 4);
    arm(0, k, -1.75, 0.02, -1.35);
    M.bx -= hump(u, 0.4, 1.1) * 0.12;
    M.sq += hump(u, 0.4, 1.1) * 0.05 - hump(u, 1.1, 1.8) * 0.04;
    M.p1 += hump(u, 0.9, 1.4) + hump(u, 1.5, 2) + hump(u, 2.1, 2.6); // moustache puffs
    M.hx -= env(u, 1.4, 2.2, 3.4, 4) * 0.28;
    M.joy += env(u, 2.5, 2.6, 4, 4.2);
  }],
  thimble: [5.2, (u) => {
    // gone! ... still there? ... out again
    const k = env(u, 0.35, 0.6, 3.6, 4);
    M.big = Math.max(M.big, env(u, 0, 0.1, 0.4, 0.6));
    M.y += hump(u, 0.05, 0.4) * 0.09;
    M.p3 += k; // tucked in
    M.p1 += env(u, 1.9, 2.1, 3.7, 4) * 0.55 + hump(u, 0.6, 0.85) * 0.2 + (u > 0.85 && u < 1.6 ? Math.abs(Math.sin(u * 30)) * 0.05 : 0);
    M.p2 += u > 0.8 && u < 1.7 ? Math.sin(u * 34) * 0.05 : 0;
    M.hu += env(u, 1.9, 2.15, 3.5, 3.8) * 0.62;
    M.hy += (hump(u, 2.2, 2.9) - hump(u, 2.8, 3.5)) * 0.9;
    M.y += hump(u, 3.8, 4.2) * 0.08;
    M.joy += env(u, 4.1, 4.2, 5, 5.1);
  }],
  laugh: [3.4, (u) => {
    // throws the head back and laughs until the whole belly shakes
    const k = env(u, 0.1, 0.35, 2.6, 3.1),
      s = Math.sin(u * 17) * k;
    M.joy += k;
    M.hx -= k * 0.2;
    M.y += Math.abs(s) * 0.035;
    M.sq += s * 0.045;
    M.bx -= k * 0.06;
    M.a0z += k * 0.3;
    M.a1z += k * 0.3;
  }],
  nim: [5, (u) => {
    // has a little rain, shakes it off, feels better
    const k = env(u, 0, 0.6, 2.7, 3);
    M.brow += k;
    M.browz += k * 0.45;
    M.hx += k * 0.12;
    M.smile -= k * 1.7;
    M.sq -= k * 0.06;
    M.p2 += k; // drizzle
    M.y -= k * 0.05;
    const s = env(u, 2.9, 3.05, 3.5, 3.7);
    M.ry += Math.sin(u * 32) * 0.28 * s;
    M.shut += s;
    const h = env(u, 3.6, 3.8, 4.8, 5);
    M.joy += h;
    M.y += hump(u, 3.6, 4.2) * 0.14;
    M.p1 += hump(u, 3.6, 4.3) * 0.25;
  }],
  juniper: [3.6, (u) => {
    // spins until dizzy
    M.sq -= hump(u, 0, 0.35) * 0.12;
    M.ry += ease(0.3, 1.45, u) * TAU * 2;
    const k = env(u, 0.25, 0.5, 1.4, 1.8);
    M.a0z += k * 1.35;
    M.a1z += k * 1.35;
    M.y += Math.abs(Math.sin(u * 8)) * 0.1 * k;
    M.ear0 -= k * 0.5;
    M.ear1 -= k * 0.5;
    M.joy += env(u, 0.3, 0.4, 1.3, 1.5);
    M.open += k * 0.8;
    const d = env(u, 1.5, 1.7, 2.6, 3.2);
    M.rz += Math.sin(u * 5) * 0.16 * d;
    M.hz += Math.sin(u * 5 + 1) * 0.25 * d;
    M.g1 -= d * 0.3;
    M.a0z += d * 0.5;
    M.a1z += d * 0.5;
    M.shut += d;
  }],
  marlo: [5.4, (u) => {
    const k = env(u, 0, 0.5, 4.8, 5.3),
      q = Math.sin(u * 3.6);
    M.p1 += k * (0.42 + q * 0.42);
    M.rz += Math.cos(u * 1.8) * 0.09 * k;
    M.hz += Math.sin(u * 1.8) * 0.16 * k;
    M.hx -= k * 0.16;
    M.sq += Math.sin(u * 7.2) * 0.025 * k;
    M.shut += k;
    M.tail += Math.abs(q) * 0.35 * k;
    M.open += (u > 2.6 && u < 4.5 ? 0.6 + Math.sin(u * 7) * 0.4 : 0) * k;
  }],
  quill: [5.4, (u) => {
    // one leg up, a short nap, then a stern look about for the light
    const k = env(u, 0.1, 0.8, 4.4, 5);
    M.g0 -= k * 0.75;
    M.k0 += k * 2.1;
    M.rz -= k * 0.045;
    const n = env(u, 0.9, 1.7, 2.6, 2.75);
    M.hu -= n * 0.2;
    M.hx += n * 0.32;
    M.shut += n;
    M.big = Math.max(M.big, env(u, 2.65, 2.75, 3.1, 3.5));
    M.hu += env(u, 2.65, 2.85, 4, 4.4) * 0.09;
    M.hy += (hump(u, 2.9, 3.6) - hump(u, 3.6, 4.4)) * 0.8;
    M.p1 += Math.sin(u * 4) * 0.28 * env(u, 2.7, 2.9, 4.4, 5.3);
    M.rz += hump(u, 2.6, 2.95) * 0.08;
  }],
  hush: [5, (u) => {
    // behind the wings; a peep on one side; then out
    const k = env(u, 0, 0.4, 3.4, 3.8);
    M.p1 += k * (1 - env(u, 1.4, 1.7, 2.8, 3.2) * 0.28);
    M.hx += k * 0.12;
    M.sq -= k * 0.08;
    arm(0, k, -1.1, 0, -1.5);
    arm(1, k, -1.1, 0, -1.5);
    const p = env(u, 1.4, 1.7, 2.7, 3);
    M.rz += p * 0.14;
    M.hz += p * 0.2;
    M.hy -= p * 0.25;
    M.big = Math.max(M.big, p * 0.6);
    M.y += hump(u, 3.6, 4.3) * 0.16;
    M.p2 += env(u, 3.5, 3.6, 4.4, 4.8);
    M.joy += env(u, 3.8, 3.9, 4.7, 4.9);
  }],
  burl: [4.8, (u) => {
    // measures you by eye, thumb out, tongue in; nods; pats the apron
    const k = env(u, 0.1, 0.5, 2.3, 2.7);
    arm(1, k, -1.5 + Math.sin(u * 5) * 0.06, 0.02, -0.12);
    M.e0 -= k * 0.92;
    M.hz -= k * 0.2;
    M.bx += k * 0.1;
    M.browz -= k * 0.2;
    M.smile -= k * 0.35;
    M.hx += (hump(u, 2.6, 2.9) + hump(u, 3, 3.3)) * 0.24;
    M.joy += env(u, 2.5, 2.6, 4.4, 4.6);
    const b = env(u, 3.2, 3.5, 4.3, 4.7);
    arm(0, b, -0.75, -0.25, -1.1 + Math.sin(u * 16) * 0.16);
    arm(1, b, -0.75, -0.25, -1.1 - Math.sin(u * 16) * 0.16);
    M.sq += Math.sin(u * 16) * 0.015 * b;
  }],
  curtis: [3.6, (u) => {
    // snip, snip, snip; a step back; lovely
    const k = env(u, 0.1, 0.4, 2.2, 2.5);
    arm(0, k, -1.5 + Math.sin(u * 5) * 0.12, 0.18, -0.55);
    arm(1, k, -1.5 - Math.sin(u * 5) * 0.12, 0.18, -0.55 - Math.abs(Math.sin(u * 15)) * 0.25);
    M.hz += k * Math.sin(u * 2.4) * 0.16;
    M.hx += k * 0.1;
    M.joy += env(u, 2.5, 2.6, 3.4, 3.5);
    M.bx -= env(u, 2.4, 2.6, 3.1, 3.4) * 0.12;
  }],
  rory: [6.4, (u) => {
    // swings the guitar round, plays four bars with his whole body, holds the last note and listens to it
    const k = env(u, 0.1, 0.45, 5.4, 5.9);
    strumming(u, k);
    M.hz += env(u, 4.3, 4.6, 5.3, 5.7) * 0.2;
    M.shut += env(u, 4.2, 4.4, 5.3, 5.5);
  }],
  iris: [4.8, (u) => {
    // makes a frame of her fingers, leans in, click; then stands so still that she is hardly there
    const k = env(u, 0.1, 0.45, 1.9, 2.2),
      q = env(u, 2.9, 3.1, 4.3, 4.6);
    for (const i of [0, 1]) arm(i, k, -1.5, -0.12, -0.5);
    M.bx += k * 0.14;
    M.hz += k * 0.14;
    M.e0 -= k * 0.75;
    M.sq -= hump(u, 1.5, 1.75) * 0.08;
    M.joy += env(u, 1.9, 2.05, 2.7, 2.85);
    armsUp(q, 0, -0.2);
    M.rz += q * 0.05;
    M.big = Math.max(M.big, q);
    M.tailx += q * 0.3;
  }],
  rusty: [4.6, (u) => {
    // a hand to one headphone, listens hard, hears it: yes!
    const k = env(u, 0.1, 0.5, 2.7, 3);
    arm(1, k, -2.35, 0.5, -1.3);
    M.hz -= k * 0.18;
    M.hy += k * Math.sin(u * 2.2) * 0.35;
    M.e0 -= k * 0.6;
    M.big = Math.max(M.big, env(u, 2.7, 2.8, 3.2, 3.4));
    arm(0, env(u, 3, 3.15, 4, 4.3), -2.6, 0.2, -0.5);
    M.y += hump(u, 3, 3.45) * 0.16;
    M.joy += env(u, 3.3, 3.4, 4.3, 4.5);
  }],
  penny: [4.4, (u) => {
    // flips a coin, watches it, catches it, peeps: heads!
    const k = env(u, 0.1, 0.45, 3.6, 4),
      up = hump(u, 0.8, 2.2);
    arm(1, k, -1.2 - hump(u, 0.7, 1) * 0.5, 0.05, -0.5);
    M.p1 += up;
    M.p2 += k;
    M.hx -= up * 0.34;
    M.big = Math.max(M.big, up);
    arm(0, env(u, 2.1, 2.3, 3, 3.3), -1.15, 0.42, -0.6);
    M.hx += env(u, 2.4, 2.6, 2.9, 3.1) * 0.24;
    M.joy += env(u, 3, 3.1, 4.1, 4.3);
    M.y += hump(u, 3.1, 3.6) * 0.1;
  }],
  truffle: [5, (u) => {
    // holds up a parcel, pulls the bow tight, tips the head: there!
    const k = env(u, 0.1, 0.5, 4, 4.5),
      pull = hump(u, 0.9, 1.5) + hump(u, 1.7, 2.4);
    M.p1 += k;
    for (const s of [0, 1]) arm(s, k, -1.05 - pull * 0.35, 0.12 + pull * 0.4, -0.55);
    M.hx += k * 0.2 - env(u, 2.6, 2.9, 3.9, 4.2) * 0.26;
    M.hz += env(u, 2.7, 3, 3.8, 4.1) * 0.2;
    M.joy += env(u, 2.7, 2.9, 4, 4.3);
    M.tailx += pull * 0.3;
    M.y += hump(u, 2.7, 3.15) * 0.08;
  }],
  mabel: [4.6, (u) => {
    // snap goes the tape; hm; again, longer; perfect
    const k = env(u, 0.1, 0.45, 3, 3.35),
      pull = 0.35 + 0.65 * (hump(u, 0.6, 1.6) + hump(u, 1.8, 3));
    arm(0, k, -1.25, 0.02 + pull * 0.42, -0.35);
    arm(1, k, -1.25, 0.02 + pull * 0.42, -0.35);
    M.p1 += k * pull;
    M.hz += (hump(u, 0.6, 1.7) - hump(u, 1.7, 3)) * 0.22;
    M.hx += k * 0.14;
    M.ear0 += (hump(u, 0.5, 0.75) + hump(u, 1.75, 2)) * 0.5;
    M.joy += env(u, 3, 3.1, 4.3, 4.5);
    M.y += hump(u, 3.1, 3.6) * 0.14;
    M.sq -= hump(u, 3.6, 3.85) * 0.08;
    M.ear1 += hump(u, 3.2, 3.9) * 0.5;
  }],
  groom: [3.4, (u) => {
    const k = env(u, 0, 0.4, 2.8, 3.3);
    arm(1, k, -1.9 + Math.sin(u * 9) * 0.2, 0.0, -1.35 + Math.sin(u * 9) * 0.25);
    M.hz += k * 0.2;
    M.hx += (0.1 + Math.sin(u * 9) * 0.09) * k;
    M.shut += k;
    M.tailx += Math.sin(u * 3) * 0.4 * k;
  }],
  twitch: [2.2, (u) => {
    M.ear0 += hump(u, 0, 0.18) * 0.6 + hump(u, 0.24, 0.42) * 0.5;
    M.ear1 += hump(u, 0.9, 1.1) * 0.6;
    M.hy += hump(u, 0.8, 1.9) * 0.5;
    M.wide += Math.sin(u * 26) * 0.18 * env(u, 0, 0.1, 1.9, 2.1);
  }],
  rub: [2.8, (u) => {
    const k = env(u, 0, 0.35, 2.3, 2.7);
    arm(0, k, -1.0 + Math.sin(u * 14) * 0.14, -0.25, -1.0);
    arm(1, k, -1.0 - Math.sin(u * 14) * 0.14, -0.25, -1.0);
    M.joy += k;
    M.sq += Math.sin(u * 14) * 0.012 * k;
  }],
  belly: [3, (u) => {
    const k = env(u, 0, 0.35, 2.4, 2.9);
    arm(0, k, -0.8, -0.2 + Math.sin(u * 8) * 0.15, -1.0);
    M.bx -= k * 0.08;
    M.hx += k * 0.12;
    M.open += hump(u, 1.4, 2.4) * 0.8;
    M.shut += env(u, 1.4, 1.6, 2.3, 2.5);
  }],
  swish: [2.8, (u) => {
    M.tailx += Math.sin(u * 5) * 0.8 * env(u, 0, 0.3, 2.3, 2.7);
    M.hy += hump(u, 0.3, 1.9) * 0.85;
    M.by += hump(u, 0.3, 1.9) * 0.2;
    M.ear0 += hump(u, 0.9, 1.1) * 0.35;
  }],
  croak: [2.4, (u) => {
    M.sq += (hump(u, 0.2, 0.7) + hump(u, 0.9, 1.4)) * -0.07;
    M.open += hump(u, 0.35, 0.75) + hump(u, 1.05, 1.45);
    M.wide += hump(u, 0.35, 0.75) * 0.2;
    M.y += hump(u, 1.6, 2.1) * 0.14;
  }],
  sniff: [2.4, (u) => {
    const k = env(u, 0, 0.3, 1.9, 2.3);
    M.hx -= k * (0.3 + Math.sin(u * 20) * 0.05);
    M.wide += Math.sin(u * 24) * 0.2 * k;
    M.hy += Math.sin(u * 3) * 0.35 * k;
    arm(0, k, -0.9, 0, -1.2);
    arm(1, k, -0.9, 0, -1.2);
  }],
  sneeze: [2.4, (u) => {
    const k = env(u, 0.1, 0.9, 1, 1.1);
    M.hx -= k * 0.35;
    M.bx -= k * 0.12;
    M.shut += env(u, 0.3, 0.6, 1.5, 1.7);
    M.open += k * 0.6;
    const a = hump(u, 1.02, 1.6);
    M.hx += a * 0.5;
    M.bx += a * 0.3;
    M.sq -= a * 0.12;
    M.y += hump(u, 1.02, 1.3) * 0.09;
  }],
};
// habits.js: their second habit. The two take turns, with a rest after each, counted over `u` seconds. Gives the seconds into the habit, or -1 while resting.
const MORE = {},
  musical = (R) => R.habit === 'marlo', // he hardly ever stops
  quiet = matchMedia('(prefers-reduced-motion:reduce)').matches; // then they stand and breathe; only the accordion goes on
function habits(R, u, rest) {
  if (quiet && !musical(R)) return -1;
  const own = HABIT[R.habit],
    more = MORE[R.habit] || own,
    b = R.other || quiet ? own : more;
  let a = R.other && !quiet ? more : own;
  u %= a[0] + b[0] + rest * 2;
  if (u > a[0] + rest) (u -= a[0] + rest), (a = b);
  if (u >= a[0]) return -1;
  a[1](u, R);
  R.puffs = a === own; // Bram's bubbles belong to the first
  return u;
}
// how long the habit takes that comes next when somebody is asked for one
const habitLen = (R) => ((R.other ? 0 : R.asked !== undefined && MORE[R.habit]) || HABIT[R.habit])[0];
// Things anybody can be asked to do. u = seconds since it began.
// right hand over the strings, left hand up the neck, one foot tapping
const strumming = (u, k) => {
  const s = Math.sin(u * 9.4);
  arm(0, k, -0.92 + s * 0.13, 0.02, -1.02);
  arm(1, k, -0.98, 0.42 + Math.sin(u * 2.35) * 0.1, -0.78);
  M.p1 += k;
  M.by += Math.sin(u * 2.35) * 0.09 * k;
  M.rz += Math.sin(u * 2.35) * 0.035 * k;
  M.hz += Math.sin(u * 2.35 + 0.6) * 0.1 * k;
  M.hx += (0.05 + Math.sin(u * 4.7) * 0.04) * k;
  M.u0 += Math.max(0, Math.sin(u * 4.7)) * 0.045 * k;
  M.sq += Math.sin(u * 9.4) * 0.008 * k;
};
const ACT = {
  strum(u) {
    strumming(u, ease(0, 0.3, u));
    M.joy += 0.4;
  },
  sing(u) {
    // the same, with his head up and his mouth open on every other beat
    strumming(u, ease(0, 0.3, u));
    M.hx -= 0.16;
    M.open += 0.35 + Math.max(0, Math.sin(u * 5.2)) * 0.6;
    M.shut += Math.sin(u * 0.9) > 0.3 ? 1 : 0;
  },
  keys(u, R) {
    // at the piano; R.touch: 0 a disaster .. 3 a wonder
    const q = R.touch ?? 2,
      f = [7, 5, 6.2, 11][q],
      k = ease(0, 0.25, u);
    arm(0, k, -1.12 - Math.max(0, Math.sin(u * f)) * (q ? 0.16 : 0.5), 0.16 + Math.sin(u * 1.3) * 0.14, -0.5);
    arm(1, k, -1.12 - Math.max(0, Math.sin(u * f + 2.6)) * (q ? 0.16 : 0.5), 0.16 - Math.sin(u * 1.1) * 0.14, -0.5);
    M.bx += k * (q > 1 ? 0.08 + Math.sin(u * 1.6) * 0.08 : 0.16);
    M.bz += k * Math.sin(u * 1.6) * (q > 2 ? 0.14 : 0.05);
    M.hz += k * Math.sin(u * 1.6 + 0.5) * (q > 2 ? 0.2 : 0.08);
    M.shut += q > 1 && Math.sin(u * 1.1) > 0 ? k : 0;
    if (!q) M.y += Math.max(0, Math.sin(u * f)) * 0.04;
  },
  sway(u) {
    // hands up, side to side, with everybody else
    const k = ease(0, 0.4, u),
      s = Math.sin(u * 2.6);
    armsUp(k * 0.9, 0, s * 0.35);
    M.rz += s * 0.1 * k;
    M.hz += s * 0.12 * k;
    M.joy += k;
  },
  gaze(u) {
    // up at the sky, for as long as it takes
    const k = ease(0, 0.7, u);
    M.hx -= (0.42 + Math.sin(u * 0.6) * 0.03) * k;
    M.bx -= 0.06 * k;
    M.hz += Math.sin(u * 0.5) * 0.05 * k;
    M.open += 0.25 * k;
  },
  nod(u) {
    // in time, eyes half shut
    const k = ease(0, 0.4, u);
    M.hx += (0.06 + Math.sin(u * 5.2) * 0.07) * k;
    M.hz += Math.sin(u * 2.6) * 0.14 * k;
    M.bz += Math.sin(u * 2.6) * 0.05 * k;
    M.shut += Math.sin(u * 0.8) > 0 ? k : 0;
    M.smile += 0.4 * k;
  },
  clap(u) {
    const s = Math.max(0, Math.sin(u * 15)),
      k = ease(0, 0.15, u);
    for (const i of [0, 1]) arm(i, k, -1.35, 0.1 - s * 0.32 + 0.12, -0.6);
    M.joy += k;
    M.open += k * 0.5;
    M.y += s * 0.03;
  },
  wave(u, R) {
    M.sq -= hump(u, 0, 0.22) * 0.08;
    const k = ease(0.1, 0.32, u);
    arm(0, k, -0.15, 1.95 + Math.sin(u * 13) * 0.35, Math.sin(u * 13 - 0.7) * 0.25);
    M.y += hump(u, 0.12, 0.5) * 0.07;
    M.hz -= k * (0.14 + Math.sin(u * 6.5) * 0.05);
    M.bz -= k * 0.06;
    M.open += k * 0.9 * (1 - ease(1.3, 1.6, u));
    M.joy += env(u, 0.3, 0.4, 1.3, 1.5);
  },
  cheer(u, R) {
    const f = (u / 0.72) % 1,
      air = hop(f, 1, 0.34, 0.2);
    armsUp(ease(0, 0.2, f) * (1 - ease(0.8, 1, f) * 0.55), 0, Math.sin(u * 20) * 0.1);
    M.g0 -= air * 0.3;
    M.g1 += air * 0.35;
    M.k1 += air * 0.8;
    M.hx -= air * 0.2;
    M.joy += 1;
    M.open += 1;
    M.ear0 -= air * 0.4 - hump(f, 0.7, 1) * 0.4;
    M.ear1 -= air * 0.4 - hump(f, 0.7, 1) * 0.4;
    if (R.habit === 'hush') M.p2 += 1;
  },
  'settle-in'(u) {
    const k = env(u, 0, 0.27, 0.39, 0.76);
    M.bx += 0.25 * k;
    M.hx += 0.13 * k;
    M.sq -= 0.052 * k;
    for (const i of [0, 1]) arm(i, k, -0.54, 0.43, -0.35);
  },
  // Both hands to the heart, then a little nod.
  thanks(u) {
    const k = env(u, 0, 0.24, 0.75, 1.04);
    for (const i of [0, 1]) arm(i, k, -1.24, -0.44, -0.57);
    M.joy += k;
    M.hz -= k * 0.17;
    M.hx += hump(u, 0.25, 0.79) * 0.21;
  },
  bow(u, R) {
    const k = env(u, 0.25, 0.6, 1.05, 1.45);
    M.bx -= hump(u, 0, 0.35) * 0.1;
    M.bx += k * (R?.thank ? 0.31 : 0.75);
    M.hx += k * (R?.thank ? -0.17 : 0.25);
    arm(0, k, -0.5, -0.35, -1.1);
    arm(1, k, 0.75, 0.35, -0.5);
    M.shut += k;
  },
  shake(u) {
    // both hands on a trunk, and give it everything
    const k = ease(0, 0.18, u) * (1 - ease(1.15, 1.35, u)),
      q = Math.sin(u * 24) * ease(0.2, 0.4, u) * k;
    arm(0, k, -1.45, 0.02, -0.1);
    arm(1, k, -1.45, 0.02, -0.1);
    M.rx += k * 0.14 + q * 0.1;
    M.bx -= q * 0.08;
    M.z += q * 0.05;
    M.hx -= k * 0.1;
    M.hz += q * 0.12;
    M.g0 -= k * 0.35;
    M.g1 += k * 0.4;
    M.browz -= k * 0.35;
    M.shut += k;
    M.sq -= k * 0.05;
  },
  scrub(u) {
    // round and round with the cloth
    const k = ease(0, 0.12, u),
      a = u * 13;
    arm(0, k, -1.0 + Math.sin(a) * 0.22, 0.1, -0.45 + Math.cos(a) * 0.25);
    arm(1, k, -1.15 + Math.sin(a) * 0.3, -0.05 + Math.cos(a) * 0.25, -0.35);
    M.bx += k * 0.3;
    M.bz += k * Math.cos(a) * 0.05;
    M.hx -= k * 0.08;
    M.sq += Math.sin(a * 2) * 0.012;
    M.joy = 1;
  },
  // over a book: the eyes go along the lines, and at the end of the page a hand turns it (as long as Study.PAGE)
  read(u) {
    const k = ease(0, 0.3, u),
      p = u % 4,
      line = ((p * 1.1) % 1) * 2 - 1,
      q = hump(p, 3.2, 4),
      n = hump(p, 1.5, 2.1);
    arm(0, k, -0.75, 0.05, -0.55);
    arm(1, k, -0.75 - q * 0.55, 0.05 + q * 0.35, -0.55 + q * 0.7);
    M.bx += k * 0.16;
    M.hx += k * (0.05 + n * 0.12 - q * 0.05);
    M.hy += k * line * 0.16 * (1 - q);
    M.hz += k * Math.sin(u * 0.7) * 0.06;
    M.sq += Math.sin(u * 2.2) * 0.008;
    M.joy = 1;
  },
  // for photographs: poses that hold
  frame(u) {
    // a picture frame made of fingers, moved about until it is right
    const k = ease(0, 0.3, u),
      s = Math.sin(u * 1.1);
    for (const i of [0, 1]) arm(i, k, -1.5, -0.12, -0.5);
    M.bx += k * (0.1 + Math.sin(u * 0.7) * 0.06);
    M.by += k * s * 0.25;
    M.hz += k * 0.12;
    M.e0 -= k * 0.75;
    M.sq -= hump(u % 5, 4, 4.3) * 0.08;
  },
  peace(u) {
    const k = ease(0, 0.25, u);
    arm(0, k, -2.1, 0.75, -1.1);
    arm(1, k, 0.35, 0.75, -1.5);
    M.hz -= k * 0.2;
    M.bz += k * 0.08;
    M.e0 -= k * 0.9;
    M.open += k * 0.8;
    M.g1 -= k * 0.2;
    M.y += hump(u, 0, 0.3) * 0.08;
  },
  tada(u) {
    const k = ease(0, 0.25, u);
    arm(0, k, -0.3, 1.75, -0.15);
    arm(1, k, -0.3, 1.75, -0.15);
    M.hx -= k * 0.12;
    M.joy += k;
    M.open += k;
    M.g0 -= k * 0.25;
    M.y += hump(u, 0, 0.35) * 0.12;
    M.sq += Math.sin(u * 3) * 0.012;
  },
  shy(u) {
    const k = ease(0, 0.3, u);
    for (const i of [0, 1]) arm(i, k, -1.95, 0.1, -1.35);
    M.hx += k * 0.16;
    M.hz += k * Math.sin(u * 1.4) * 0.1;
    M.shut += k;
    M.smile += k * 0.6;
    M.rz += Math.sin(u * 1.4) * 0.03 * k;
  },
  sweep(u) {
    // side to side with the detector; every nine seconds something is worth a little digging
    const c = u % 9,
      d = env(c, 6.2, 6.5, 8.2, 8.5);
    sweeping(u, ease(0, 0.2, u) * (1 - d));
    const q = Math.abs(Math.sin(c * 7));
    arm(0, d, -0.9 - q * 0.5, 0.1, -0.35);
    arm(1, d, -0.9 - q * 0.5, -0.05, -0.35);
    M.bx += d * 0.42;
    M.sq -= d * (0.08 + q * 0.04);
    M.y += hump(c, 8.4, 8.8) * 0.12;
    M.joy += env(c, 8.4, 8.5, 8.9, 9);
  },
  chop(u) {
    // one swing every 0.48 seconds, the first one landing at 0.3
    const f = ((u + 0.18) / 0.48) % 1,
      up = ease(0.05, 0.6, f) * (1 - ease(0.8, 0.97, f)),
      k = ease(0, 0.12, u);
    arm(0, k, -0.75 - up * 2.15, 0.12, -0.3);
    arm(1, k, -0.75 - up * 2.0, -0.05, -0.4);
    M.bx += k * (0.34 - up * 0.5);
    M.hx -= k * (0.16 - up * 0.1);
    M.sq += k * (up * 0.06 - 0.04);
    M.g0 -= k * 0.3;
    M.g1 += k * 0.3;
    M.browz -= k * 0.3;
    M.shut += k * hump(f, 0.85, 1);
  },
  pick(u) {
    // bob down, reach, and hold it up to look
    const d = env(u, 0.02, 0.24, 0.4, 0.62),
      up = env(u, 0.5, 0.72, 1.25, 1.55);
    M.sq -= d * 0.15 - hump(u, 0.62, 0.95) * 0.09;
    M.bx += d * 0.5;
    M.hx -= d * 0.1;
    arm(0, d, -0.9, 0.12, -0.2);
    arm(1, d, -0.5, 0.2, -0.3);
    arm(0, up, -1.0, 2.0, -0.25);
    M.hx -= up * 0.3;
    M.y += hump(u, 0.55, 0.9) * 0.1;
    M.joy += env(u, 0.95, 1.0, 1.4, 1.5);
    M.open += up;
    M.big = Math.max(M.big, env(u, 0.55, 0.62, 0.9, 0.98));
  },
  fish(u) {
    // wind up over the shoulder, cast, then wait and watch the float
    const back = env(u, 0, 0.3, 0.38, 0.52),
      hold = ease(0.4, 0.58, u);
    arm(0, back, -0.6, 2.0, -0.5);
    arm(1, back, -2.5, 0.0, -0.8);
    M.bx -= back * 0.22;
    M.bx += hump(u, 0.4, 0.85) * 0.3 + hold * 0.06;
    arm(0, hold, -1.05 + Math.sin(u * 2.1) * 0.05, -0.1, -0.5);
    arm(1, hold, -0.95 + Math.sin(u * 2.1) * 0.05, -0.28, -0.75);
    M.hx += hold * 0.1;
    M.g0 -= hold * 0.12;
    M.g1 += hold * 0.15;
    M.hz += hold * Math.sin(u * 0.9) * 0.1;
    M.wide -= hold * 0.25;
  },
  lift(u) {
    // up on tiptoe with something held high, very pleased
    const k = ease(0, 0.2, u),
      hop = hump(u, 0.02, 0.36) + hump(u, 0.42, 0.7) * 0.5;
    armsUp(k * 1.0, 0.0, -0.1);
    M.a0z += k * (0.3 + Math.sin(u * 4) * 0.04);
    M.a1z += k * (0.3 + Math.sin(u * 4) * 0.04);
    M.y += hop * 0.2;
    M.sq += Math.sin(u * 8.4) * 0.025 * k;
    M.bz += Math.sin(u * 2.1) * 0.05 * k;
    M.hx -= k * 0.16;
    M.open += k * 0.9;
    M.joy += env(u, 0.1, 0.2, 9e8, 9e9);
    M.wide += k * 0.2;
  },
  // on a bench
  hum(u) {
    const k = env(u, 0, 0.4, 3.9, 4.4);
    M.shut += k;
    M.bz += Math.sin(u * 2.6) * 0.09 * k;
    M.hz += Math.sin(u * 2.6 + 0.4) * 0.16 * k;
    M.a0x -= 0.55 * k;
    M.a1x -= 0.55 * k;
    M.a0e -= 0.5 * k;
    M.a1e -= 0.5 * k;
    M.wide -= k * 0.4;
  },
  kick(u) {
    const k = env(u, 0, 0.3, 3.1, 3.6);
    M.k0 += Math.sin(u * 7) * 0.55 * k;
    M.k1 -= Math.sin(u * 7) * 0.55 * k;
    M.bz += Math.sin(u * 7) * 0.03 * k;
    M.a0x += 0.35 * k;
    M.a1x += 0.35 * k;
    M.hx -= 0.18 * k;
    M.joy += k;
  },
  stretch(u) {
    const k = env(u, 0, 0.6, 1.9, 2.4);
    armsUp(k, 0.0, Math.sin(u * 9) * 0.04);
    M.bx -= k * 0.16;
    M.hx -= k * 0.2;
    M.shut += k;
    M.open += k * 0.8;
    M.sq += k * 0.05;
  },
  sip(u) {
    const k = env(u, 0.1, 0.5, 3.2, 3.7),
      up = env(u, 0.9, 1.3, 2.1, 2.6);
    arm(0, k, -1.0 - up * 0.35, -0.18, -0.95 - up * 0.45);
    arm(1, k, -1.0 - up * 0.35, -0.18, -0.95 - up * 0.45);
    M.hx += k * 0.1 - up * 0.2;
    M.shut += up;
    M.joy += env(u, 2.5, 2.7, 3.6, 3.9);
  },
  pat(u) {
    const k = env(u, 0, 0.3, 1.6, 2);
    arm(0, k, -0.55 + Math.sin(u * 9) * 0.12, 0.95, -0.35);
    M.hy += k * 0.6;
    M.hx += k * 0.15;
    M.joy += k;
  },
  // at the fountain: a coin off the thumb, then eyes shut and hands together
  toss(u) {
    const back = env(u, 0, 0.2, 0.26, 0.38),
      up = env(u, 0.28, 0.4, 0.7, 1.1);
    arm(1, back, 0.5, 0.1, -0.5);
    arm(1, up, -2.1, 0.1, -0.2);
    M.bx += back * 0.16 - up * 0.1;
    M.hx -= up * 0.25;
    M.y += hump(u, 0.3, 0.6) * 0.08;
    M.open += up * 0.6;
  },
  wish(u) {
    const k = env(u, 0, 0.3, 1.3, 1.7);
    arm(0, k, -1.15, -0.3, -1.25);
    arm(1, k, -1.15, -0.3, -1.25);
    M.shut += k;
    M.hx += k * 0.3;
    M.sq += Math.sin(u * 5) * 0.012 * k;
  },
  pour(u) {
    const k = env(u, 0, 0.3, 1.5, 1.8);
    arm(1, k, -1.25, 0.05, -0.2);
    arm(0, k, -0.8, -0.2, -0.9);
    M.bx += k * 0.12;
    M.bz -= k * 0.08;
    M.hz -= k * 0.15;
    M.joy += k;
  },
  sleep(u) {
    const k = ease(0, 0.9, u),
      b = Math.sin(u * 1.7);
    M.shut += k;
    M.hx += k * (0.36 + b * 0.05);
    M.hz += k * 0.2;
    M.bx += k * 0.07;
    M.sq += k * (b * 0.03 - 0.04);
    M.open += k * (0.3 + b * 0.14);
    M.wide -= k * 0.5;
    M.a0z -= k * 0.15;
    M.a1z -= k * 0.15;
    M.ear0 += k * 0.35;
    M.ear1 += k * 0.35;
    M.still = 1;
  },
  dance(u) {
    const s = Math.sin(u * 5.2),
      c = Math.cos(u * 5.2),
      a = Math.abs(s);
    M.y += a * 0.1;
    M.sq += (a - 0.5) * 0.12;
    M.rz += s * 0.1;
    M.by += c * 0.28;
    M.hz -= s * 0.2;
    M.a0z = 1.3 + s * 0.85;
    M.a1z = 1.3 - s * 0.85;
    M.a0x = M.a1x = -0.3;
    M.a0e = M.a1e = -0.5;
    M.g0 -= Math.max(0, s) * 0.6;
    M.k0 += Math.max(0, s) * 0.9;
    M.g1 -= Math.max(0, -s) * 0.6;
    M.k1 += Math.max(0, -s) * 0.9;
    M.joy += 1;
    M.open += 0.7;
    M.tailx += s * 0.5;
    M.ear0 += c * 0.25;
    M.ear1 -= c * 0.25;
    M.p1 += 0.4 + s * 0.4;
  },
  look(u) {
    // up on tiptoe, paw to the brow
    const k = ease(0.05, 0.35, u);
    M.sq -= hump(u, 0, 0.3) * 0.06;
    M.sq += k * 0.045;
    arm(0, k, -1.75, 0.75, -1.25);
    M.bx += k * 0.12;
    M.hy += k * Math.sin(u * 1.6) * 0.75;
    M.by += k * Math.sin(u * 1.6) * 0.15;
    M.big = Math.max(M.big, k * 0.8);
    M.brow += k * 0.6;
  },
};
// t: seconds. o.walk 0..1, o.run 0..1, o.sit, o.carry, o.happy; o.act with o.actT (seconds since it began); o.face: 'happy' | 'surprised' | 'sleepy' | 'eat'
const NO = {};
// Long legs and a long neck at a small table: one leg down, one tucked up, the neck folded away like a scarf.
// Now and then it comes up like a periscope, has a look round and sinks back.
function perch(t, o) {
  const u = t % 11,
    up = o.happy || o.face === 'surprised' ? 1 : o.face === 'eat' || o.act ? 0 : env(u, 6, 7.3, 9.4, 10.2);
  M.g0 = -1.05;
  M.k0 = 1.05 + Math.sin(t * 2.3) * 0.06;
  M.g1 = -0.75;
  M.k1 = 2.5;
  M.rz += 0.03;
  M.hu -= 0.5 * (1 - up);
  M.hf -= 0.06 * (1 - up);
  M.hx += 0.1 * (1 - up);
  M.hy += up * Math.sin((u - 6) * 2.1) * 0.75;
  if (o.face === 'eat') {
    // no spoon: the whole beak goes down to the plate, quick as a wink, and up again to swallow
    const f = (t * 0.45) % 1,
      dip = env(f, 0.08, 0.16, 0.24, 0.36),
      gulp = env(f, 0.42, 0.55, 0.7, 0.85);
    M.hf += dip * 0.2;
    M.hu += gulp * 0.24 - dip * 0.06;
    M.hx += dip * 0.75 - gulp * 0.5;
  }
}
function animate(R, t, o = NO) {
  const b = R.b,
    w = o.walk || 0,
    first = R.born === undefined;
  if (first) {
    R.born = t;
    R.now = {};
  }
  t += R.t;
  const dt = first ? 0 : t - R.last,
    snap = first || !(dt > 0 && dt < 0.4);
  R.last = t;
  for (let i = 0; i < POSE.length; i++) M[POSE[i]] = 0;
  M.big = 0; // surprise: eyes wide
  M.puff = 0; // full cheeks
  M.still = 0;
  M.e0 = M.e1 = M.smile = 1;
  M.a0z = M.a1z = R.armZ;
  M.a0e = M.a1e = -0.16;
  const alive = t - R.t - R.born,
    busy = w > 0.08 || o.act || o.sit || o.carry || o.happy || o.face;
  // breath and small shifts of weight
  M.sq += Math.sin(t * 2.1) * 0.011;
  M.a0x += Math.sin(t * 1.6) * 0.05;
  M.a1x += Math.sin(t * 1.6 + 0.7) * 0.05;
  M.hz += Math.sin(t * 0.9) * 0.035;
  M.hx += Math.sin(t * 0.7) * 0.025;
  M.rz += Math.sin(t * 0.55) * 0.012 * (1 - w);
  M.tailx += Math.sin(t * 1.7) * 0.22;
  M.ear0 += Math.max(0, Math.sin(t * 1.3) - 0.97) * 14;
  if (R.float) M.y += 0.14 * R.float + Math.sin(t * 1.8) * 0.05;
  if (w > 0.01) Moves.walk(R, dt, w, o); // gaits.js
  else R.gone = 0;
  let ht = -1;
  if (busy) R.free = t;
  else {
    // a rest first, a different one for everybody
    const rest = 2.6 + (R.t % 2.6),
      since = Math.min(alive, t - (R.free ?? R.t + R.born));
    if (since > rest) ht = habits(R, since - rest, rest);
  }
  if (o.happy && !o.act) {
    const s = Math.abs(Math.sin(t * 5));
    M.joy += 1;
    M.open += 0.75;
    if (!o.sit && !w) {
      M.y += s * 0.07;
      M.sq += (s - 0.5) * 0.06;
    }
    M.hz += Math.sin(t * 5) * 0.08;
    if (!o.carry) {
      M.a0z += 0.75;
      M.a1z += 0.75;
      M.a0x -= 0.7;
      M.a1x -= 0.7;
      M.a0e -= 0.7 + Math.sin(t * 10) * 0.2;
      M.a1e -= 0.7 - Math.sin(t * 10) * 0.2;
    }
    M.p1 += 0.3 + Math.sin(t * 5) * 0.3;
  }
  R.sat = !!o.sit;
  if (o.sit) {
    // hips on the seat, knees over the edge
    M.y += R.hip * R.size < 0.55 ? 0.62 - R.hip * R.size : 0;
    if (R.seat !== undefined) M.y = M.y - (0.62 - R.hip * R.size) + R.seat;
    M.g0 = M.g1 = -1.45;
    M.k0 = M.k1 = R.skirt ? 0.2 : 0.55;
    M.lap = R.skirt ? 0.15 : R.toes || 0; // out in front of a long hem or a big belly, not through it
    M.k0 += Math.sin(t * 2.3) * 0.12;
    M.k1 -= Math.sin(t * 2.3) * 0.12;
    M.z -= (R.back || 0) + (R.scoot || 0); // a wide lap needs room before the table
    if (R.perch) perch(t, o);
    else if (!o.act && !o.happy) {
      M.a0x -= 0.55;
      M.a1x -= 0.55;
      M.a0e -= 0.5;
      M.a1e -= 0.5;
    }
    if (!o.act) R.heave?.(); // how they come down on it, and what the belly does to the table (shove.js)
  }
  if (o.act === 'habit') {
    // their two favourite things, over and over
    if (o.actT < (R.asked ?? -1)) R.other = !R.other; // asked again: the other one
    R.asked = o.actT || 0;
    const y = M.y,
      g0 = M.g0,
      g1 = M.g1,
      k0 = M.k0,
      k1 = M.k1,
      u0 = M.u0,
      u1 = M.u1;
    ht = habits(R, R.asked, musical(R) ? 0.5 : 2.4);
    if (o.sit) {
      // at a table only what is above it plays along
      M.x = M.ry = 0;
      M.rz *= 0.4;
      M.y = y + Math.min(0.06, M.y - y);
      M.bx = Math.min(M.bx, 0.14);
      M.g0 = g0;
      M.g1 = g1;
      M.k0 = k0;
      M.k1 = k1;
      M.u0 = u0;
      M.u1 = u1;
    }
  } else if (o.act && ACT[o.act]) ACT[o.act](o.actT ?? 9, R);
  if (o.hold) ACT.hold(0, R);
  if (o.sweep) sweeping(o.sweep, 1);
  if (o.carry) {
    arm(0, 1, -1.18, 0.02, -0.3);
    arm(1, 1, -1.18, 0.02, -0.3);
    M.hx += 0.06;
  }
  if (o.face === 'happy') {
    M.joy += 1;
    M.open += 0.6;
  } else if (o.face === 'surprised') {
    M.big = 1;
    M.open += 0.7;
    M.wide -= 0.45;
    M.brow += 1;
  } else if (o.face === 'sleepy') {
    M.e0 *= 0.42;
    M.e1 *= 0.42;
    M.browz += 0.2;
    M.hx += 0.1 + Math.max(0, Math.sin(t * 0.8)) * 0.14;
    M.shut += Math.sin(t * 0.8) > 0.75 ? 1 : 0;
    M.smile -= 0.3;
  } else if (o.face === 'sad') {
    M.smile -= 1.1;
    M.browz -= 0.35;
    M.brow += 0.4;
    M.e0 *= 0.8;
    M.e1 *= 0.8;
    M.hx += 0.2 + Math.max(0, Math.sin(t * 0.9)) * 0.06;
  } else if (o.face === 'eat') {
    // spoon up, chew, chew, bliss
    const f = (t * 0.55) % 1,
      up = env(f, 0.05, 0.2, 0.3, 0.42);
    if (!R.perch) arm(0, 1, -0.95 - up * 0.75, 0.05, -0.75 - up * 0.85);
    M.open = up > 0.5 ? 1 : f > 0.4 && f < 0.85 ? 0.16 + 0.16 * Math.sin(t * 17) : 0;
    M.hx += up * 0.14 + (f > 0.4 && f < 0.85 ? Math.sin(t * 17) * 0.02 : 0);
    M.joy = f > 0.4 ? 1 : 0;
    M.wide += f > 0.4 && f < 0.85 ? Math.sin(t * 17) * 0.14 : 0;
  }
  ALSO[R.habit]?.(o, R);
  // turn towards something: the eyes lead, the body helps
  if (R.lookAt !== null && !M.still) {
    let d = R.lookAt - R.g.rotation.y - M.ry;
    d = Math.atan2(Math.sin(d), Math.cos(d));
    const k = 1 - smooth(1.9, 2.6, Math.abs(d));
    d = clamp(d, -1.05, 1.05) * k;
    M.hy = M.hy * 0.3 + d * 0.8;
    M.by += d * 0.2;
  } else if ((!busy || o.act === 'habit') && ht < 0) M.hy += Math.sin(t * 0.37) * Math.sin(t * 0.83) * 0.4;
  // ease towards the pose, so nothing ever snaps
  const S = R.now,
    k1 = snap ? 1 : 1 - Math.exp(-dt * 24),
    k2 = snap ? 1 : 1 - Math.exp(-dt * 34);
  if (S.big === undefined) S.big = 0;
  S.big += (M.big - S.big) * k2;
  S.puff = (S.puff || 0) + (M.puff - (S.puff || 0)) * k2;
  // a full turn is the same as none: forget whole spins instead of unwinding them
  if (Math.abs((S.ry || 0) - M.ry) > 5) S.ry -= Math.round((S.ry - M.ry) / TAU) * TAU;
  for (let i = 0; i < POSE.length; i++) {
    const p = POSE[i];
    S[p] = snap ? M[p] : S[p] + (M[p] - S[p]) * (GROUND[i] ? Math.max(k1, w * w) : i < 28 ? k1 : k2);
  }
  /* joints */
  const z = R.size,
    sq = clamp(S.sq, -0.3, 0.3);
  b.in.position.set(S.x, Math.max(0, S.y), S.z);
  b.in.rotation.set(S.rx, S.ry, S.rz);
  b.in.scale.set(z * (1 - sq * 0.55), z * (1 + sq), z * (1 - sq * 0.55));
  b.body.rotation.set(S.bx, S.by, S.bz);
  if (R.tuck !== undefined) R.tight = (R.tight || 0) + (R.tuck - (R.tight || 0)) * k1; // a belly held in before a table (shove.js)
  b.head.rotation.set(S.hx, S.hy, S.hz);
  const hr = b.head.rest;
  b.head.position.set(hr[0], hr[1] + S.hu, hr[2] + S.hf);
  if (Math.abs(S.puff) > 0.004 || R.puffed) b.head.scale.set(1 + S.puff * 0.28, 1 - S.puff * 0.03, 1 + S.puff * 0.05), (R.puffed = Math.abs(S.puff) > 0.004);
  if (b.arm0) {
    b.arm0.rotation.set(S.a0x, 0, -S.a0z);
    b.arm1.rotation.set(S.a1x, 0, S.a1z);
    if (b.el0) {
      b.el0.rotation.x = S.a0e;
      b.el1.rotation.x = S.a1e;
    }
  }
  if (b.leg0) {
    const y = b.leg0.rest[1];
    b.leg0.position.y = y + S.u0;
    b.leg1.position.y = y + S.u1;
    if (R.skirt || R.toes) b.leg0.position.z = b.leg1.position.z = b.leg0.rest[2] + S.lap;
    if (b.kn0) {
      b.leg0.rotation.x = S.g0;
      b.leg1.rotation.x = S.g1;
      b.kn0.rotation.x = S.k0;
      b.kn1.rotation.x = S.k1;
    } else {
      // the crab's six legs: along with the ground, which passes sideways under it
      const r0 = b.leg0.rest,
        r1 = b.leg1.rest,
        n = Math.sin(-S.ry),
        c = Math.cos(S.ry);
      b.leg0.position.x = r0[0] + S.c0 * n;
      b.leg0.position.z = r0[2] + S.c0 * c;
      b.leg1.position.x = r1[0] + S.c1 * n;
      b.leg1.position.z = r1[2] + S.c1 * c;
    }
  }
  /* the face: one set of eyes and one mouth shows at a time, the rest shrink out of sight inside the head */
  const joy = S.joy > 0.5,
    shut = !joy && S.shut > 0.5,
    n = snap ? 1 : t % R.blink, // eyes open in portraits
    bl = n < 0.13 || (n > 0.24 && n < 0.34 && R.t % 1 > 0.5) ? 0.08 : 1,
    big = 1 + S.big * 0.2,
    hide = joy || shut ? 0.001 : 1;
  b.joy.scale.setScalar(joy ? 1 : 0.001);
  b.shut.scale.setScalar(shut ? 1 : 0.001);
  b.eye0.scale.set(big * hide, Math.max(0.08, S.e0 * (S.big > 0.4 ? 1 : bl)) * big * hide, hide);
  b.eye1.scale.set(big * hide, Math.max(0.08, S.e1 * (S.big > 0.4 ? 1 : bl)) * big * hide, hide);
  if (b.brow0) {
    const y = b.brow0.rest[1] + S.brow * 0.05 + (joy ? 0.018 : 0) + S.big * 0.03;
    b.brow0.position.y = b.brow1.position.y = y;
    b.brow0.rotation.z = S.browz;
    b.brow1.rotation.z = -S.browz;
  }
  if (b.smile) {
    const op = S.open > 0.14 ? 1 : 0;
    b.smile.scale.set(op ? 0.001 : 1 + S.wide, op ? 0.001 : S.smile, op ? 0.001 : 1);
    b.open.scale.set(op ? 1 + S.wide : 0.001, op ? Math.min(1.25, S.open) : 0.001, op || 0.001);
  }
  if (b.jaw) b.jaw.rotation.x = Math.min(1, S.open) * 0.42;
  if (b.ear0) {
    // outwards freely, inwards only a little: two long ears must not cross
    b.ear0.rotation.set(S.ear0 * 0.35, 0, S.ear0 < 0 ? S.ear0 * 0.2 : S.ear0);
    b.ear1.rotation.set(S.ear1 * 0.35, 0, S.ear1 < 0 ? -S.ear1 * 0.2 : -S.ear1);
  }
  if (b.tail) {
    b.tail.rotation.set(-S.tail, S.tailx, 0);
    if (b.tip) b.tip.rotation.set(-S.tail * 0.6, Math.sin(t * 1.7 - 0.9) * 0.3 + S.tailx * 0.7, 0);
  }
  if (R.tight !== undefined) b.body.scale.set(1, 1, 1);
  OWN[R.habit]?.(b, S, t, ht, R);
  if (R.tight !== undefined) {
    b.body.scale.z *= 1 - R.tight;
    b.head.scale.z = (1 + S.puff * 0.05) / (1 - R.tight); // only the belly
  }
  R.mesh.geometry.userData.used.add(R.mesh.skeleton);
}
const ALSO = {}; // what somebody adds to every pose (zak.js)
// Moving parts only one character has. S is the eased pose, u the time into the habit (or -1).
const OWN = {
  you(b, S, t) {
    // what is worn on the back moves along: wings beat faster on the run, a cape lifts
    const go = clamp(Math.abs(S.rx) * 9, 0, 1);
    if (b.wing0) {
      const a = 0.3 + Math.sin(t * (go > 0.4 ? 23 : 3)) * (go > 0.4 ? 0.3 : 0.12);
      b.wing0.rotation.y = -a;
      b.wing1.rotation.y = a;
    }
    if (b.cape) b.cape.rotation.x = 0.03 + go * 0.3 + Math.sin(t * (go > 0.4 ? 11 : 1.6)) * (0.015 + go * 0.05);
  },
  pell(b, S) {
    b.prop.rotation.set(0, 0, S.p1);
  },
  bram(b, S, t, u, R) {
    const p = 1 + S.p1 * 0.12;
    b.tache.scale.set(p, p, 1);
    for (let i = 0; i < 4; i++) {
      const f = u < 0 || !R.puffs ? 1 : (u - 0.95 - i * 0.6) / 1.9,
        o = b['fx' + i];
      if (f <= 0 || f >= 1) o.scale.setScalar(0.001);
      else {
        o.position.set(-0.42 - Math.sin(f * 6 + i) * 0.1 - f * 0.3, 1.24 + f * 0.95, 0.74 + f * 0.15);
        o.scale.setScalar(smooth(0, 0.25, f) * (0.75 + (i % 3) * 0.3) * (f > 0.93 ? 1.35 : 1));
      }
    }
  },
  thimble(b, S, t) {
    const k = S.p3;
    b.shell.position.y = b.shell.rest[1] - k * 0.2;
    b.shell.rotation.set(-0.05 * (1 - k), 0, S.p2);
    b.lid.position.y = b.lid.rest[1] + S.p1 * 0.5;
    b.lid.rotation.x = -Math.min(0.5, S.p1 * 0.9);
    b.body.position.set(0, b.body.rest[1] - k * 0.05, b.body.rest[2] - k * 0.24);
    b.body.scale.setScalar(1 - k * 0.42);
    b.head.position.y += k * 0.1;
    b.head.scale.setScalar(1 + k * 0.45);
  },
  nim(b, S, t) {
    b.arm1.rotation.set(0, 0, S.p1 * 0.5 + (S.a1z - 0.3) * 0.12);
    b.arm0.rotation.set(0, 0, -(S.a0z - 0.3) * 0.9);
    for (let i = 0; i < 6; i++) {
      const f = (t * 1.5 + i * 0.37) % 1,
        o = b['fx' + i];
      o.position.set(((i * 0.29) % 0.72) - 0.34, 0.62 - f * 0.75, 0.05 + ((i * 7) % 3) * 0.1);
      o.scale.setScalar(S.p2 > 0.4 && f < 0.92 ? 1 : 0.001);
    }
  },
  juniper(b, S, t) {
    b.prop.rotation.set(Math.sin(t * 2.3) * 0.05, 0, Math.sin(t * 1.4) * 0.06 + S.p1);
  },
  marlo(b, S) {
    // the bellows, with a flipper on each end
    const p = clamp(S.p1, 0, 1),
      x = 0.2 + p * 0.17;
    b.prop.scale.x = x / 0.19;
    b.end0.position.x = -x;
    b.end1.position.x = x;
    b.end0.rotation.z = p * 0.25;
    b.end1.rotation.z = -p * 0.25;
    b.arm0.rotation.set(-0.95, 0, -0.02 - p * 0.42);
    b.arm1.rotation.set(-0.95, 0, 0.02 + p * 0.42);
    b.el0.rotation.x = b.el1.rotation.x = -0.35;
  },
  rory(b, S, t, u, R) {
    const k = smooth(0.55, 0.9, S.p1);
    b.prop.scale.setScalar(Math.max(0.001, k));
    b.back.scale.setScalar(k > 0.01 || R.sat ? 0.001 : 1); // leans by the door while he eats
  },
  quill(b, S, t) {
    b.prop.rotation.set(-S.hx + Math.sin(t * 1.9) * 0.06, 0, -S.hz - S.rz + S.p1);
  },
  hush(b, S, t) {
    const f = 0.42 + Math.sin(t * 2.4) * 0.1 + S.p2 * Math.sin(t * 26) * 0.5,
      a = f * (1 - S.p1) - S.p1 * 1.0;
    b.wing0.rotation.set(0, -a, 0);
    b.wing1.rotation.set(0, a, 0);
    const k = S.p1; // brought round to the front
    b.wing0.position.set(b.wing0.rest[0] - k * 0.38, b.wing0.rest[1] + k * 0.04, b.wing0.rest[2] + k * 0.62);
    b.wing1.position.set(b.wing1.rest[0] + k * 0.38, b.wing1.rest[1] + k * 0.04, b.wing1.rest[2] + k * 0.62);
    if (k > 0.02) {
      b.wing0.rotation.y = lerp(-f, Math.PI + 0.35, k);
      b.wing1.rotation.y = lerp(f, -Math.PI - 0.35, k);
    }
  },
  penny(b, S, t) {
    // the coin is only there while it is being flipped
    const o = b.prop;
    o.scale.setScalar(S.p2 < 0.3 ? 0.001 : 1);
    o.position.set(o.rest[0], o.rest[1] + S.p1 * 0.95, o.rest[2] + 0.06);
    o.rotation.x = S.p1 > 0.04 ? t * 17 : 1.2;
  },
  truffle(b, S) {
    b.prop.scale.setScalar(S.p1 < 0.05 ? 0.001 : S.p1);
  },
  mabel(b, S) {
    const p = S.p1;
    b.tape.scale.set(p < 0.05 ? 0.001 : 0.35 + p * 0.95, p < 0.05 ? 0.001 : 1, p < 0.05 ? 0.001 : 1);
  },
};
return { HEAD: { hatKit, HAIR_CAP, lock, ears, onHead, smoothBall }, FOLK3, critter, person3, animate, HABITS: HABIT, folk, arcGeo, Moves: { ACTS: ACT, ALSO, NOW: M, OWN, MORE, arm, env, hump, habitLen } };
})();
