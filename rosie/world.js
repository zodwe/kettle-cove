// The cove itself: land, sea, sky, light, seasons, buildings. x runs west to east, z runs from the sea (negative) to the hills (positive).
/* Phones draw a thing much faster when its material never leaves out a dot, because then they skip whatever lies behind it.
   Only things between the camera and you are ever seen through (`cut` in kit.js), so all that stands further away is drawn
   with a twin of its material that has no holes. It looks the same. The twins are in place only while the picture is drawn. */
const Whole = (() => {
  const twins = new Map(), // material: { m, ready: which kinds of mesh it is compiled for }
    dir = new THREE.Vector3(),
    at = new THREE.Vector3(),
    ball = new THREE.Sphere(),
    seen = new THREE.Vector3(1e9, 0, 0), // where the camera was at the last count
    far = [], // [mesh, twin, material to put back], reused across counts
    MARGIN = 2.5; // so far the camera may move before the next count
  let n = 0,
    active = 0,
    lim = 0;
  function twin(o, scene, cam, R) {
    let t = twins.get(o.material);
    if (!t) {
      const m = o.material.userData.whole();
      for (const k of ['color', 'emissive']) if (m[k]) m[k] = o.material[k]; // one colour for both, by day and by night
      m.asIf = o.material.id; // drawn in the same order (see setOpaqueSort)
      twins.set(o.material, (t = { m, ready: {} }));
    }
    const kind = (o.isInstancedMesh ? 8 : 0) | (o.instanceColor ? 4 : 0) | (o.receiveShadow ? 2 : 0) | (o.geometry.attributes.color ? 1 : 0);
    if (t.ready[kind] === undefined) {
      // made ready in the background: until then the old one is used, and nothing stutters
      t.ready[kind] = 0;
      const m = o.material;
      o.material = t.m;
      R.compileAsync(o, cam, scene).then(
        () => (t.ready[kind] = 1),
        () => {},
      );
      o.material = m;
    }
    return t.ready[kind] ? t.m : null;
  }
  function count(scene, cam, R) {
    let size = 0;
    seen.copy(cam.position);
    cam.getWorldDirection(dir);
    const from = Math.max(U.uCutN.value, lim) + MARGIN;
    scene.traverseVisible((o) => {
      if (!o.isMesh || !o.frustumCulled || !o.material.userData?.whole) return;
      const b = o.isInstancedMesh ? o.boundingSphere : o.geometry.boundingSphere; // three.js measures them for its own use
      if (!b) return;
      ball.copy(b).applyMatrix4(o.matrixWorld);
      if (at.copy(ball.center).sub(seen).dot(dir) - ball.radius < from) return;
      const m = twin(o, scene, cam, R);
      if (!m) return;
      const slot = far[size] || (far[size] = [null, null, null]);
      slot[0] = o;
      slot[1] = m;
      size++;
    });
    far.length = size; // let a rebuilt house or a departed guest be collected
  }
  return {
    list: far,
    skip: false, // for tests: the two ways compared
    on(scene, cam, R) {
      if (this.skip) return;
      const w = U.uCut.value.w;
      if (--n < 0 || Math.abs(w - lim) > 1 || seen.distanceToSquared(cam.position) > 2) (n = 12), (lim = w), count(scene, cam, R);
      for (let i = 0; i < far.length; i++) {
        const pair = far[i];
        pair[2] = pair[0].material;
        pair[0].material = pair[1];
      }
      active = far.length;
    },
    off() {
      for (let i = 0; i < active; i++) {
        const pair = far[i];
        pair[0].material = pair[2];
        pair[2] = null;
      }
      active = 0;
    },
  };
})();
const World = (() => {
  const W = { spots: [], blocks: [], lamps: [] };
  let R,
    scene,
    cam,
    sun,
    hemi,
    fill,
    sky,
    ground,
    clouds,
    parts,
    cafe,
    points = [],
    glowS = [],
    feet,
    footN = 0,
    air,
    mask,
    low = false;
  /* ---------- shape of the land ---------- */
  // Two coves side by side: the home cove round x = 0 and the far cove round x = 56, with the lighthouse cape between them.
  const EAST = 34,
    dip = (x) => {
      if (x < 30) return 0.026 * x * x;
      const k = smooth(30, 38, x);
      return 0.026 * x * x * (1 - k) + 0.062 * (x - 56) ** 2 * k;
    },
    shoreZ = (x) => -18 - dip(x) + 0.8 * Math.sin(x * 0.33) + 0.45 * Math.sin(x * 0.8 + 1),
    slope = (x) => (x < 30 ? -0.052 * x + 0.264 * Math.cos(x * 0.33) : (shoreZ(x + 0.1) - shoreZ(x - 0.1)) * 5),
    shoreD = (x, z) => {
      const s = slope(x);
      return (z - shoreZ(x)) / Math.sqrt(1 + s * s);
    },
    beachW = (x) => 1.2 + 5.6 * Math.exp(-(((x + 2) / 17) ** 2)) + 4.6 * Math.exp(-(((x - 56) / 11) ** 2));
  W.EAST = EAST;
  // the pictures that cover the whole land start at -50, -62 and hold 5.12 dots a metre
  const MAPW = 720,
    MAPS = MAPW / 5.12;
  const GLSL_SHORE =
    'float shoreZ(float x){float k=smoothstep(30.,38.,x);return -18.-mix(.026*x*x,.062*(x-56.)*(x-56.),k)+.8*sin(x*.33)+.45*sin(x*.8+1.);}float shoreD(vec2 p){float x=p.x;float s=x<30.?-.052*x+.264*cos(x*.33):(shoreZ(x+.1)-shoreZ(x-.1))*5.;return (p.y-shoreZ(x))/sqrt(1.+s*s);}';
  const bump = (x, z, a, b, r) => Math.exp(-((x - a) ** 2 + (z - b) ** 2) / (r * r));
  /* The village, west to east: quiet hill, three garden terraces, stream with two bridges, plaza and cafe, kitchen garden,
     harbour, tree avenue, cliff walk, lighthouse. South of the plaza: lily pond and flower meadow. */
  // smooth curve through a few points
  const curve = (P, n) => {
    const o = [],
      at = (i) => P[clamp(i, 0, P.length - 1)];
    for (let i = 0; i < P.length - 1; i++) {
      const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
      for (let j = 0; j < n; j++) {
        const t = j / n;
        o.push(
          [0, 1].map(
            (k) =>
              b[k] +
              0.5 * t * (c[k] - a[k] + t * (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k] + t * (3 * (b[k] - c[k]) + d[k] - a[k]))),
          ),
        );
      }
    }
    o.push(P[P.length - 1]);
    return o;
  };
  // squared distance to a stretch of line; the root is taken once at the end, because this runs hundreds of thousands of times at start
  // Curves never move. Cache each stretch's direction and length once.
  const stretches = (points) => {
    const a = new Float64Array((points.length - 1) * 5);
    for (let i = 1, j = 0; i < points.length; i++, j += 5) {
      const [x, z] = points[i - 1], dx = points[i][0] - x, dz = points[i][1] - z;
      a[j] = x;
      a[j + 1] = z;
      a[j + 2] = dx;
      a[j + 3] = dz;
      a[j + 4] = dx * dx + dz * dz;
    }
    return a;
  };
  const lineD = (a, x, z) => {
    let best = 1e18;
    for (let j = 0; j < a.length; j += 5) {
      const u = x - a[j], v = z - a[j + 1], dx = a[j + 2], dz = a[j + 3];
      const t = clamp((u * dx + v * dz) / a[j + 4], 0, 1);
      const X = u - dx * t, Z = v - dz * t;
      const e = X * X + Z * Z;
      if (e < best) best = e;
    }
    return Math.sqrt(best);
  };
  // the same for a whole picture of the cove at once: only the squares within r of each stretch are touched
  const lineMap = (L, d, N, NZ, X0, Z0, r) => {
    const sq = 5.12,
      at = (v, o, n = N) => clamp(Math.floor((v - o) * sq), 0, n - 1);
    for (let n = 1; n < L.length; n++) {
      const [ax, az] = L[n - 1],
        [bx, bz] = L[n],
        i0 = at(Math.min(ax, bx) - r, X0),
        i1 = at(Math.max(ax, bx) + r, X0),
        j1 = at(Math.max(az, bz) + r, Z0, NZ);
      const dx = bx - ax, dz = bz - az, length2 = dx * dx + dz * dz;
      for (let j = at(Math.min(az, bz) - r, Z0, NZ); j <= j1; j++) {
        const v = Z0 + (j + 0.5) / sq - az, along = v * dz, row = j * N;
        for (let i = i0; i <= i1; i++) {
          const u = X0 + (i + 0.5) / sq - ax;
          const t = clamp((u * dx + along) / length2, 0, 1);
          const x = u - dx * t, z = v - dz * t, e = x * x + z * z;
          if (e < d[row + i]) d[row + i] = e;
        }
      }
    }
  };
  const POND = [-22, 11, 3.6],
    STREAM = curve(
      [
        [-19.4, 10],
        [-15, 9],
        [-11, 7.9],
        [-9.4, 4.6],
        [-9.5, 0],
        [-9.9, -5],
        [-11.4, -10],
        [-12.4, -14],
        [-13.2, -18],
        [-13.6, -24],
      ],
      3,
    ),
    lilyD = (x, z) =>
      Math.sqrt(((x - POND[0]) * 0.85) ** 2 + (z - POND[1]) ** 2) - POND[2] - 0.35 * Math.sin(Math.atan2(z - POND[1], x - POND[0]) * 3),
    // distance to still or running water that is not the sea: pond and stream together
    streamLine = stretches(STREAM),
    pondD = (x, z) => Math.min(lilyD(x, z), x > -22 && x < -5 ? lineD(streamLine, x, z) - 0.62 : 1e9);
  // Stone walls where the ground steps up towards the north. s is the distance past the wall, gates are the stairs.
  const LIPS = [
    { z: (x) => -2.5 + 0.6 * Math.sin(x * 0.35), h: 1.15, end: -12.8, gates: [-20.8] },
    { z: (x) => -10 + 0.6 * Math.sin(x * 0.3 + 1), h: 1.15, end: -13.8, run: 4, gates: [-22] },
    { z: (x) => -17.4 + 0.5 * Math.sin(x * 0.33 + 2), h: 1.2, end: -18.2, run: 2.6, gates: [-23, -31.5] },
  ];
  const SEAWALL = { h: 0.6, x0: -8.9, x1: 11.9, gates: [-7.4, 9.6] },
    lipS = (l, x, z) => l.z(x) - z,
    lipK = (l, x) => 1 - smooth(l.end - (l.run || 3), l.end, x),
    gateK = (l, x) => {
      let k = 0;
      for (let i = 0; i < l.gates.length; i++) k = Math.max(k, smooth(1.95, 1.4, Math.abs(x - l.gates[i])));
      return k;
    },
    riseAt = (s, k) => lerp(smooth(0, 0.5, s), clamp((s + 1.2) / 2.6, 0, 1), k); // a wall, or stairs where k is 1
  const QUAY = { x: 15.5, z: -23.6, w: 6.6, d: 6.8, y: 0.95 };
  const height = (x, z) => groundAt(x, z, shoreD(x, z), beachW(x));
  const groundAt = (x, z, d, b) => {
    if (d < 0) return Math.max(-3, d * 0.32) - 0.02;
    let h = d < b ? (0.3 * d) / b : 0.3;
    h += SEAWALL.h * riseAt(d - b, gateK(SEAWALL, x));
    const k = smooth(0.3, lerp(5, 3, smooth(16, 24, x > EAST ? Math.abs(x - 56) : Math.abs(x))), d);
    h += k * (5.6 * bump(x, z, 30, -30, 9.5) + 2.4 * bump(x, z, -31, -26, 7.5) + 3.6 * bump(x, z, 71, -17, 8));
    if (x < -12)
      for (const l of LIPS) {
        const s = lipS(l, x, z);
        if (s > -1.3) h += k * l.h * lipK(l, x) * riseAt(s, gateK(l, x));
      }
    h += 4.6 * smooth(10, 30, z) * smooth(0.6, 6, lilyD(x, z)) + 3.4 * (smooth(33, 46, -x) + smooth(73, 86, x)) * smooth(-28, -8, z);
    h += 0.08 * k * Math.sin(x * 0.5) * Math.cos(z * 0.4);
    // the ground tucks in under the quay
    if (x > 9 && x < 22 && z < -18) h = Math.min(h, lerp(QUAY.y - 0.2, h, smooth(0.1, 1.5, Math.max(Math.abs(x - QUAY.x) - QUAY.w / 2, z - QUAY.z - QUAY.d / 2))));
    return h;
  };
  const onJetty = (x, z) => Math.abs(x + 9) < 0.95 && z < -17.6 && z > -26.6;
  const onQuay = (x, z) => Math.abs(x - QUAY.x) < QUAY.w / 2 && Math.abs(z - QUAY.z) < QUAY.d / 2;
  // both bridges cross roughly west to east: x, z, turn, half length, half width, arch
  const BRIDGES = [
      [-9.4, 4.6, 0.02, 2.3, 1.25, 0.5],
      [-12.25, -13.4, 0.12, 2, 0.95, 0.38],
    ],
    bridgeAt = (x, z, m = 0) => {
      for (const b of BRIDGES) {
        const X = x - b[0],
          Z = z - b[1],
          s = Math.sin(b[2]),
          c = Math.cos(b[2]),
          u = X * c - Z * s;
        if (Math.abs(u) < b[3] && Math.abs(X * s + Z * c) < b[4] + m) return [b, u];
      }
      return null;
    },
    bridgeY = (b, u) => 0.94 + b[5] * Math.cos((u / b[3]) * 1.5708);
  W.y = (x, z) => {
    if (Room.here(x) || Nest.here(x) || Shops.here(x)) return 0;
    const f = Cafe.floor(x, z) || Projects.floor(x, z);
    if (f) return f;
    if (W.own?.jetty && onJetty(x, z)) return 0.72;
    if (onQuay(x, z)) return QUAY.y;
    const b = x < -6 && x > -16 && bridgeAt(x, z, 0.2);
    return b ? Math.max(bridgeY(...b), height(x, z)) : height(x, z);
  };
  W.shoreD = shoreD;
  /* ---------- where things are ---------- */
  const PLACES = {
    cafe: [-0.2, -10.2, 0],
    work: [-14.6, 1.4, 0.2],
    tailor: [-17, -7.3, 0.12],
    post: [14, 1.5, -0.3],
    bram: [18.4, -14, -0.25],
    cot1: [-20.4, -21.8, 0.15],
    cot2: [-27, -14.8, 0.3],
    light: [30, -30, -0.2],
    board: [6, 2.3, -0.2],
    bait: [20.9, -21.8, 0.25],
    home: [26.6, 0.4, -0.12],
    // the far cove
    poppy: [44.6, 7.4, 0.25],
    tumble: [46.4, -6.6, 0.2],
    basil: [64.6, -5.4, -0.25],
    dome: [71.6, -18.4, -0.35],
  };
  // small homes that come later; trees and flowers know nothing of them
  const NOOKS = {
    salon: [19, 0.4, 0.12],
    gift: [18.5, 8.7, -0.62],
    strum: [22.8, 7.1, 0.06],
    snap: [58.8, 6.8, 0.06],
    wagon: [27.6, 7.2, 0.08],
    bank: [33.9, -0.7, -0.05],
    teapot: [-19.4, -15.2, 0.15],
    shroom: [-12.6, 15.7, -0.85],
    hull: [4.4, -16, 0.05],
    lamp: [11.2, -18.2, -0.15],
    cocoon: [-31.1, -23.8, 0.3],
  };
  // Lanes share their end points, so every one leads on to another.
  const PATHS = [
    // west lane over the bridge, past the workshop, up the first stairs
    [
      [-4, 5],
      [-5, 4.95],
      [-6.8, 4.8],
      [-9.4, 4.6],
      [-12.2, 4.8],
      [-16, 4.7],
      [-19.6, 3.2],
      [-20.8, 0.2],
      [-20.8, -2.6],
      [-20.6, -5.2],
    ],
    // tailor, then down beside the stream to the small bridge
    [
      [-20.6, -5.2],
      [-18, -4.25],
      [-14.8, -5],
      [-13.35, -9],
      [-14.65, -11.6],
      [-14.9, -13.1],
    ],
    [
      [-20.6, -5.2],
      [-21.8, -7.4],
      [-22, -10],
      [-22.2, -12.2],
      [-23, -14.8],
      [-23, -17.4],
      [-23.1, -19.1],
    ],
    // the upper cottage and round to the quiet hill
    [
      [-22.2, -12.2],
      [-26, -11.6],
      [-30.2, -12.7],
      [-31.4, -15.8],
      [-31.5, -18.8],
      [-28.8, -20.6],
      [-26, -20.4],
      [-23.1, -19.1],
      [-19.4, -18.8],
      [-16.2, -17.2],
      [-14.9, -13.1],
    ],
    [
      [-14.9, -13.1],
      [-12.25, -13.4],
      [-9.9, -13.45],
      [-7.4, -12],
    ],
    // between the old bridge's corner post and the big lamp, then beside the deck to the beach
    [
      [-5, 4.95],
      [-5.85, 3.25],
      [-6.6, 2],
      [-7.1, 0],
      [-7.1, -6],
      [-7.4, -12],
      [-7.5, -16.6],
    ],
    // round the lily pond
    [
      [-19.6, 3.2],
      [-24, 4.4],
      [-27.8, 8],
      [-27.6, 13],
      [-23, 16.4],
      [-17, 14.8],
      [-12, 12.4],
      [-6, 11.8],
      [0, 12.4],
    ],
    [
      [0, 8],
      [0, 12.4],
      [5, 15],
      [10.4, 14.6],
      [14.6, 11.6],
      [15.4, 8],
      [13.6, 4.8],
    ],
    // the little shopping street: presents, guitars and the salon wagon, round to the stage
    [
      [14.6, 11.6],
      [18, 13.1],
      [22.8, 11.9],
      [27.6, 12],
      [31.3, 10.4],
      [32.2, 7.9],
      [31, 5.6],
    ],
    // post office, avenue, lighthouse
    [
      [4, 5],
      [8.8, 5.2],
      [13.6, 4.8],
      [18.6, 4],
      [20.9, 2.55],
      [22.8, 0.6],
      [24.4, -4.4],
      [24.6, -9.4],
      [26.4, -15.4],
      [28.6, -20.6],
      [28.8, -25.6],
    ],
    // the lane behind the cafe down to the harbour
    [
      [8.8, 5.2],
      [9.2, 0],
      [9.3, -5],
      [10.6, -10],
      [12.8, -14.6],
      [15.4, -18.2],
      [15.5, -21],
    ],
    [
      [10.6, -10],
      [9.8, -13],
      [9.7, -15.6],
    ],
    [
      [10.6, -10],
      [14, -9.9],
      [18.6, -10.6],
      [24.6, -9.4],
    ],
    // to your own door
    [
      [18.6, 4],
      [22.2, 4.6],
      [25.7, 3.6],
    ],
    // over the cape to the far cove
    [
      [24.6, -9.4],
      [27.4, -11],
      [31.4, -10.6],
      [36, -7.4],
      [40.6, -3],
      [46, 0.6],
      [51, 1.8],
      [55.4, 1.6],
    ],
    [
      [25.7, 3.6],
      [31, 5.6],
      [36.4, 3.4],
      [41, 2],
      [46, 0.6],
    ],
    // its beach
    [
      [55.4, 1.6],
      [56, -3],
      [55.2, -8],
      [55.6, -12.5],
    ],
    // up to the dome
    [
      [55.4, 1.6],
      [60, 1],
      [65, -1.2],
      [69.6, -5.4],
      [70.4, -10.4],
      [70, -14.6],
    ],
    // round the flower field
    [
      [55.4, 1.6],
      [51, 5.6],
      [48.6, 10.2],
      [53, 14],
      [60, 14.2],
      [64.6, 10.6],
      [64.4, 5.4],
      [60, 1],
    ],
    // cliff walk
    [
      [15.4, -18.2],
      [20.4, -18.9],
      [24.6, -20.6],
      [28.8, -25.6],
    ],
  ].map((p) => curve(p, 4));
  const lanes = PATHS.map(stretches);
  const PATHBOX = PATHS.map((p) => [0, 1].flatMap((k) => [Math.min(...p.map((q) => q[k])), Math.max(...p.map((q) => q[k]))]));
  const squareD = (x, z) => Math.sqrt(x * x + ((z - 5.4) * 1.25) ** 2) - 3.65;
  const pathD = (x, z) => {
    let d = squareD(x, z);
    for (let i = 0; i < PATHS.length; i++) {
      const q = PATHBOX[i];
      if (q[0] - x < d && x - q[1] < d && q[2] - z < d && z - q[3] < d) d = Math.min(d, lineD(lanes[i], x, z));
    }
    return d - 0.95;
  };
  const GARDEN = [16.4, -4.6, 3.7, 2.9],
    inGarden = (x, z, r = 0) => Math.abs(x - GARDEN[0]) < GARDEN[2] + r && Math.abs(z - GARDEN[1]) < GARDEN[3] + r;
  // 0..1, how much a place belongs to the flower meadow
  W.meadow = (x, z) => smooth(1.25, 0.75, x > EAST ? Math.hypot((x - 57) / 6.4, (z - 8.4) / 4.4) : Math.hypot((x - 9.5) / 9, (z - 12.2) / 5.2));
  const wallNear = (x, z, r) =>
    (x < -12 && LIPS.some((l) => lipK(l, x) > 0.2 && Math.abs(lipS(l, x, z) - 0.25) < 0.5 + r)) ||
    LIPS.some((l) => l.gates.some((g) => Math.hypot(x - g, z - l.z(g)) < 2 + r));
  const clear = (x, z, r) => {
    if (shoreD(x, z) < beachW(x) + r || pathD(x, z) < r || pondD(x, z) < r + 0.3) return false;
    if (Math.abs(x) < 6.8 + r && z > -14 && z < 3 + r) return false;
    if (inGarden(x, z, r) || onQuay(x, z + 1) || wallNear(x, z, r) || Projects.room(x, z, r)) return false;
    for (const k in PLACES) {
      const p = PLACES[k];
      if (Math.hypot(x - p[0], z - p[1]) < (k === 'board' ? 1.6 : 3.4) + r) return false;
    }
    if (W.steps?.some((s) => Math.hypot(x - s[0], z - s[1]) < 0.4 + r)) return false;
    return true;
  };
  // the camera stands south of the player, so nothing tall may grow there
  const open = (x, z) =>
    z < 15 &&
    !Object.values(PLACES).some((p) => Math.abs(x - p[0]) < 3.2 && z > p[1] && z < p[1] + 11) &&
    !(Math.abs(x) < 8 && z > -16) &&
    !PATHS.some((p) => p.some((q) => Math.abs(q[0] - x) < 2.4 && z > q[1] && z < q[1] + 8));
  const shoreAt = W.shoreAt = (x, d) => {
    let z = shoreZ(x);
    while (shoreD(x, z) < d) z += 0.1;
    return z;
  };
  /* Places for other parts of the game, each [x, z, turn]. fish: stand here and face the water, view: camera, target, who stands where. */
  W.SPOTS = {
    wood: [
      [-6.1, shoreAt(-6.1, 2.3), 0.3],
      [5.4, shoreAt(5.4, 2.6), -0.3],
      [11.4, shoreAt(11.4, 2.2), 0.8],
      [30, -8.9, 0.5],
      [-24.1, 7.3, 0.75],
      [6.2, 11.4, 0.2],
    ],
    // and how far out the float lands, how wide the water is there, how far round the camera stands
    fish: [
      [15.5, -26.3, Math.PI, 3.9, 1, -0.5], // quay
      [-3.4, shoreAt(-3.4, 0.95), Math.PI, 4.2, 1, 0.5], // beach
      [-20.6, 15.1, Math.PI, 3.4, 0.6, 0.4], // pond, from the low bank
      [-9.5, 3.75, Math.PI, 3.2, 0.1, -0.35], // bridge, down the stream
    ],
    forage: [
      [-16.8, 11.8],
      [-25.2, 0.8],
      [-30, 4.8],
      [-23.8, -8.2],
      [-30, -8],
      [-26.6, -23.4],
      [-17.6, -11.9],
      [5.8, 12.6],
      [6.6, 9.4],
      [21.6, -14.6],
      [28.2, -6],
      [21.2, -5.8],
    ],
    shell: [-10.4, -5.6, -1.6, 1.2, 4, 7.4, 11, -16.6].map((x, i) => [x, shoreAt(x, 1.6 + ((i * 7) % 5) * 0.5)]),
    sit: [
      [-29, -22.4, 2.95],
      [30.7, -24.6, -1.9, null, [-6.8, 3.3, 1.1]], // face the sitter between the lighthouse and pines
      [-3.4, 8.9, 2.75],
      [3.1, 2.9, -0.5, null, [1.7, 3.8, 5]],
      [-18.2, 13.1, -1.9],
      [8.4, 12.9, 2.95],
      // Driftwood above the tide. Leave the quay path open.
      [-1.05, -16.45, 2.74, 'log', [1.85, 3.3, 5.1]],
    ],
    view: [
      { at: [-29, -22.4], cam: [-30.4, 11.4, -14.6], look: [-26.5, 4.4, -32] }, // quiet hill, out to sea
      { at: [30.7, -24.6], cam: [35.5, 12.5, -20.5], look: [13, 1.6, -25] }, // lighthouse, back over the cove
      { at: [8.4, 12.9], cam: [9.5, 8.4, 23], look: [2, 1.4, -8] }, // meadow, the whole village
      { at: [-9.4, 4.6], cam: [-7.4, 6.6, 15], look: [-15, 2.2, -6] }, // bridge, up the terraces
    ],
  };

  // The big builders are written as steps (function*): each yield is a place where the page may paint, so the title never freezes.
  function* buildGround() {
    const N = 512,
      NX = MAPW,
      S = 100,
      X0 = -50,
      Z0 = -62,
      d = new Uint8Array(NX * N * 4),
      r = rng(3),
      q = (x) => clamp(Math.round(128 + x * 42), 0, 255);
    // the picture holds distances up to 3 m, so farther than that need not be worked out
    const lane = new Float32Array(NX * N).fill(400),
      brook = new Float32Array(NX * N).fill(400);
    for (const p of PATHS) lineMap(p, lane, NX, N, X0, Z0, 4.4);
    lineMap(STREAM, brook, NX, N, X0, Z0, 4);
    yield;
    const cols = Array.from({ length: NX }, (_, i) => {
      const x = X0 + ((i + 0.5) / N) * S,
        s = slope(x);
      return [shoreZ(x), Math.sqrt(1 + s * s), beachW(x)];
    });
    for (let j = 0; j < N; j++) {
      if (j % 48 === 47) yield;
      for (let i = 0; i < NX; i++) {
        const x = X0 + ((i + 0.5) / N) * S,
          z = Z0 + ((j + 0.5) / N) * S,
          w = 0.28 * Math.sin(x * 1.3 + z * 0.6) + 0.2 * Math.sin(z * 1.9 - x * 0.4),
          c = cols[i],
          n = j * NX + i,
          k = n * 4;
        d[k] = q((z - c[0]) / c[1] - c[2] + w * 0.8);
        d[k + 1] = q(0.95 - Math.min(squareD(x, z), Math.sqrt(lane[n])) + w * 0.35);
        d[k + 2] = q(-Math.min(x < -13 && z > 2 ? lilyD(x, z) : 9, x > -22 && x < -5 ? Math.sqrt(brook[n]) - 0.62 : 9));
        d[k + 3] = 0;
      }
    }
    yield;
    // trees leave a soft round of shade and fallen leaves on the grass below
    W.underTrees = (L) => {
      for (const o of L) {
        const e = 2.9 * o.s,
          i0 = Math.floor(((o.x - e - X0) / S) * N),
          j0 = Math.floor(((o.z - e - Z0) / S) * N),
          c = Math.ceil(((2 * e) / S) * N);
        for (let j = Math.max(0, j0); j <= Math.min(N - 1, j0 + c); j++)
          for (let i = Math.max(0, i0); i <= Math.min(NX - 1, i0 + c); i++) {
            const h = 1 - Math.hypot(X0 + ((i + 0.5) / N) * S - o.x, Z0 + ((j + 0.5) / N) * S - o.z) / e,
              k = (j * NX + i) * 4 + 3;
            if (h > 0) d[k] = Math.max(d[k], 255 * h * (2 - h));
          }
      }
      mask.needsUpdate = true;
    };
    const t = (mask = new THREE.DataTexture(d, NX, N));
    t.magFilter = t.minFilter = THREE.LinearFilter;
    t.needsUpdate = true;
    const det = yield* Paint.ground();
    const m = patch(new THREE.MeshLambertMaterial(), { ground: 1, rim: 0 });
    const o = m.onBeforeCompile;
    W.gu = {
      uMask: { value: t },
      uDet: { value: det },
      uG1: { value: col('#8fcf6a') },
      uG2: { value: col('#6fb85c') },
      uSand: { value: col('#f6e3bd') },
      uPath: { value: col('#e6c79a') },
      uWet: { value: 0 },
      uDrop: { value: 0 }, // is it raining this minute? Puddles stay a while longer
      uGust: { value: 0 },
      uShine: { value: col('#cfd8ee') }, // the sky in a puddle: at the horizon, higher up
      uShineM: { value: col('#9ab8dc') },
      uGlint: { value: col('#fff') },
      uPaint: U.uPaint,
      uNear: U.uNear,
      ...Paint.groundU,
    };
    m.onBeforeCompile = (s) => {
      o(s);
      Object.assign(s.uniforms, W.gu);
      s.fragmentShader =
        'uniform sampler2D uNear,uPaint;uniform vec3 uShine,uShineM,uGlint;uniform float uDrop,uGust;' +
        Paint.groundHead +
        GLSL_SHORE +
        Sea.groundHead +
        '\n' +
        s.fragmentShader.replace(
          '#include <color_fragment>',
          `
vec2 p=vWP.xz;${Paint.groundBody}${Sea.groundBody}
      { float ft=texture2D(uNear,(p-vec2(-50.,-62.))/vec2(140.625,100.)).r; diffuseColor.rgb*=mix(vec3(1.),vec3(.5,.5,.64),ft);
      if(uGust>.01){ float cs=sin(p.x*.085-uTime*.3+sin(p.y*.11+1.)*1.2)+sin(p.y*.12-p.x*.03-uTime*.13+sin(p.x*.07)*1.4)+far.r*.7; diffuseColor.rgb*=mix(vec3(1.),vec3(.68,.74,.87),smoothstep(-.1,.75,cs)*uGust); } // clouds pull their shadows over the land
      if(uSnow>.5){ vec2 q=p*7.,ic=floor(q); float h=fract(sin(dot(ic,vec2(12.9,78.2)))*43758.5),tw=.5+.5*sin(h*900.+uTime*1.3+(cameraPosition.x+cameraPosition.z)*3.); tw*=tw; tw*=tw; diffuseColor.rgb+=step(.9,h)*tw*tw*smoothstep(.2,.05,length(fract(q)-.5))*near*eg*(1.-ft)*uGlint; } // frost glitters
      if(uWet>.01){
        // rain gathers in the hollows of the lanes: dark damp earth round it, the sky and its clouds in it, rings where a drop falls
        float fl=.5+.5*sin(p.x*1.05+sin(p.y*.9)*1.4)*sin(p.y*1.5+sin(p.x*.7)*1.7)+far.r*.5+dt.g*.09,lv=1.02-uWet*.27,flat_=smoothstep(.93,.985,normalize(vWN).y)*pt;
        float damp=smoothstep(lv-.2,lv,fl)*flat_,pud=smoothstep(lv,lv+.035,fl)*flat_*(1.-smoothstep(.45,.9,ft)); float ring=0.,hit=0.;
        if(uDrop>.01)for(int i=0;i<2;i++){ vec2 q=p*(1.5+float(i)*.45)+float(i)*3.7,ic=floor(q); vec2 h=fract(sin(vec2(dot(ic,vec2(12.9,78.2)),dot(ic,vec2(39.3,11.1))))*43758.5); float a=fract(uTime*(.7+h.x*.5)+h.y),rr=length(fract(q)-.5-(h-.5)*.35),on=step(h.x,.8); ring+=smoothstep(.035,.0,abs(rr-a*.32))*(1.-a)*on; hit+=smoothstep(.06,.02,rr)*smoothstep(.16,.02,a)*on; }
        vec3 ve=normalize(cameraPosition-vWP); vec2 mv=p*.05-ve.xz*.22+ring*.05; float cl=texture2D(uPaint,mv+uTime*.003).r;
        vec3 sk=mix(uShineM,uShine*1.1,smoothstep(.44,.6,cl)*.75);
        diffuseColor.rgb*=1.-damp*.22*uWet; diffuseColor.rgb=mix(diffuseColor.rgb,sk,pud*(.66+.26*pow(1.-max(ve.y,0.),1.5)));
        diffuseColor.rgb+=uShine*.1*pud*smoothstep(lv+.075,lv+.035,fl); // the bright rim of the water
        diffuseColor.rgb*=1.+vPool*uWet*(pt*.35+pud*1.3); diffuseColor.rgb+=uShine*(ring*(.07+pt*.3+pud*.5)+hit*(.1+pt*.5))*uDrop*near*(1.-uNight*.5); } }`,
        );
    };
    m.customProgramCacheKey = () => 'ground';
    const nx = 200,
      g = new THREE.PlaneGeometry(S * 1.44, S, nx * 1.44, nx);
    g.rotateX(-Math.PI / 2);
    g.translate(S * 0.22, 0, -12);
    // Each column meets the same shore. Reuse its slope and beach width.
    const p = g.attributes.position, gridWidth = nx * 1.44 + 1;
    const coast = Array.from({ length: gridWidth }, (_, i) => {
      const x = p.getX(i), s = slope(x);
      return { z: shoreZ(x), scale: Math.sqrt(1 + s * s), width: beachW(x) };
    });
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i), col = coast[i % gridWidth];
      let y = groundAt(x, z, (z - col.z) / col.scale, col.width);
      if (x < -5) {
        const w = pondD(x, z);
        if (w < 0.5) y -= 0.55 * smooth(0.5, -1, w);
      }
      p.setY(i, y);
      if (i % 5000 === 4999) yield;
    }
    g.computeVertexNormals();
    // Where the land is as good as flat, four squares become one: a fan round their middle that keeps the dots its finer neighbours use, so no crack opens.
    {
      const w = nx * 1.44 + 1,
        Y = (i, j) => p.getY(j * w + i),
        plain = (i, j) => {
          if (i < 0 || j < 0 || i + 2 >= w || j + 2 > nx) return true; // over the edge there is nothing to fit to
          const a = Y(i, j),
            b = Y(i + 2, j),
            c = Y(i, j + 2),
            d = Y(i + 2, j + 2),
            e = 0.012;
          return (
            Math.abs(Y(i + 1, j) - (a + b) / 2) < e && Math.abs(Y(i, j + 1) - (a + c) / 2) < e && Math.abs(Y(i + 2, j + 1) - (b + d) / 2) < e &&
            Math.abs(Y(i + 1, j + 2) - (c + d) / 2) < e && Math.abs(Y(i + 1, j + 1) - (a + b + c + d) / 4) < e
          );
        },
        I = [];
      for (let j = 0; j < nx; j += 2)
        for (let i = 0; i < w - 1; i += 2) {
          const o = j * w + i,
            m = o + w + 1;
          if (plain(i, j)) {
            const N = [plain(i, j - 2), plain(i - 2, j), plain(i, j + 2), plain(i + 2, j)]; // north, west, south, east
            if (N.every(Boolean)) I.push(o, o + 2 * w, o + 2, o + 2 * w, o + 2 * w + 2, o + 2);
            else {
              const rim = [o + 2, o + 1, o, o + w, o + 2 * w, o + 2 * w + 1, o + 2 * w + 2, o + w + 2],
                R = rim.filter((_, k) => k % 2 === 0 || !N[k >> 1]);
              R.forEach((q, k) => I.push(m, q, R[(k + 1) % R.length]));
            }
          } else
            for (const q of [o, o + 1, o + w, o + w + 1]) I.push(q, q + w, q + 1, q + w, q + w + 1, q + 1);
        }
      g.setIndex(I);
    }
    ground = new THREE.Mesh(g, m);
    ground.receiveShadow = true;
    ground.renderOrder = 4; // after houses and trees: ground they hide is not painted at all
    scene.add(ground);
  }
  // Three painted clouds on one picture: two towers and a long low bank. R, G which way the puff faces, B how deep in a fold it is, A how thick the cloud is.
  const cloudTex = function* () {
    const N = 512,
      d = new Uint8Array(N * N * 4),
      r = rng(21);
    for (const [y0, H, heaps] of [
      [0, 192, [[0.3, 0.17, 0.62], [0.52, 0.16, 0.92], [0.7, 0.15, 0.5], [0.16, 0.09, 0.24], [0.86, 0.08, 0.2]]],
      [192, 192, [[0.36, 0.13, 0.86], [0.62, 0.2, 0.55], [0.2, 0.12, 0.36], [0.82, 0.1, 0.3]]],
      [384, 128, [[0.3, 0.2, 0.5], [0.56, 0.22, 0.7], [0.78, 0.14, 0.36]]],
    ]) {
      const z = new Float32Array(N * H).fill(-1),
        nx = new Float32Array(N * H),
        ny = new Float32Array(N * H),
        top = (u) => heaps.reduce((m, [c, w, h]) => Math.max(m, h * Math.sqrt(Math.max(0, 1 - ((u - c) / w) ** 2))), 0);
      for (let i = 0; i < 330; i++) {
        const u = 0.04 + r() * 0.92,
          t = top(u);
        if (t < 0.03) continue;
        const v = i < 170 ? 0.75 + r() * 0.25 : r(), // most puffs sit along the outline
          R = (i < 170 ? 5 + r() * r() * 17 : 12 + r() * 20) * (H / 192) ** 0.5,
          x = u * N,
          y = v * t * (H - R - 8),
          side = clamp((top(u - 0.05) - top(u + 0.05)) * 1.1, -0.6, 0.6),
          bulge = (1 - v) * 34 + r() * 12;
        for (let b = Math.max(0, (y - R) | 0); b < Math.min(H, y + R); b++)
          for (let a = Math.max(0, (x - R) | 0); a < Math.min(N, x + R); a++) {
            const X = (a - x) / R,
              Y = (b - y) / R,
              q = 1 - X * X - Y * Y;
            if (q <= 0) continue;
            const e = bulge + Math.sqrt(q) * R,
              k = b * N + a;
            if (e > z[k]) {
              z[k] = e;
              // half the small puff, half the great heap it belongs to
              nx[k] = X * 0.62 + side;
              ny[k] = Y * 0.62 + (v - 0.45) * 0.75;
            }
          }
        if (i % 60 === 59) yield;
      }
      yield;
      // soft passes, as a wet brush would leave it; the picture's rim stays empty, so it is left out
      const blur = (s, n) => {
        const o = new Float32Array(s.length);
        for (; n--; )
          for (const d of [1, N]) {
            for (let k = N, e = s.length - N; k < e; k++) o[k] = (s[k - d] + s[k] * 2 + s[k + d]) / 4;
            for (let k = 0; k < N; k++) (o[k] = s[k]), (o[s.length - 1 - k] = s[s.length - 1 - k]);
            s.set(o);
          }
        return s;
      };
      const on = z.map((v) => (v > -1 ? 1 : 0)),
        A = blur(on, 3),
        X = blur(nx, 2),
        Y = blur(ny, 2),
        Z = blur(z.slice(), 4);
      yield;
      for (let k = 0; k < z.length; k++) {
        const o = (y0 * N + k) * 4;
        d[o] = 128 + clamp(X[k], -1, 1) * 126;
        d[o + 1] = 128 + clamp(Y[k], -1, 1) * 126;
        d[o + 2] = clamp(128 + (z[k] - Z[k]) * 9, 0, 255);
        d[o + 3] = A[k] * 255;
      }
    }
    const t = new THREE.DataTexture(d, N, N);
    t.magFilter = THREE.LinearFilter;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.generateMipmaps = true;
    t.needsUpdate = true;
    return t;
  };
  // The horizon dips to about -.2 (the world is curved) and the walking view ends near 0, so the whole sky is painted into that band and a little above.
  function* buildSky() {
    const u = (W.ku = {
      a: { value: col('#6fc3e6') }, // high, middle, horizon
      m: { value: col('#b4d8ea') },
      b: { value: col('#fbeede') },
      sunC: { value: col('#fff2c0') },
      sunD: { value: new THREE.Vector3(-0.3, 0.3, -1).normalize() },
      dawn: { value: 0 },
      disc: { value: 1 },
      stars: { value: 0 },
      ecl: { value: new THREE.Vector4() }, // an eclipse: the moon beside the sun in sun widths, how large they are drawn, how much corona
      gem: { value: 0 },
      air: { value: new THREE.Vector4(0, 0, 1, 1) }, // rainbow, rain cloud, how much of the moon is lit, which side of it
      star: { value: 0 }, // falling stars
      uTime: U.uTime,
      uPaint: U.uPaint,
    });
    sky = new THREE.Mesh(
      new THREE.SphereGeometry(190, 24, 16),
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: u,
        vertexShader:
          'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w*.99999;}',
        fragmentShader: `uniform sampler2D uPaint;uniform vec3 a,m,b,sunC,sunD;uniform float disc,stars,uTime,gem,star,dawn;uniform vec4 ecl,air;varying vec3 v;
    float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}
    void main(){vec3 n=normalize(v);vec2 q=n.xy/(abs(n.z)+.25);
    float br=texture2D(uPaint,q*vec2(.45,1.5)).r-.5,b2=texture2D(uPaint,q*vec2(1.3,.6)+.37).r-.5;
    float t=n.y+br*.05+b2*.02;vec3 c=mix(b,m,smoothstep(-.24,-.06,t));c=mix(c,a,smoothstep(-.09,.26,t));c*=1.+br*.07;
    // A warm bank of morning light below the blue. Keep the upper sky clear.
    float edge=1.-smoothstep(-.06,.35,t);
    c=mix(c,vec3(1.,.683,.489),dawn*edge*edge*.79);
    float wisp=abs(t-.087+.031*sin(n.x*10.)+.04*b2);
    c+=vec3(.178,.157,.116)*dawn*(1.-smoothstep(.002,.026,wisp))*smoothstep(.12,.33,abs(n.x));
    float d=max(dot(n,sunD),0.),ang=length(n-sunD);c+=sunC*(pow(d,60.)*.3+pow(d,7.)*.14)*(1.-stars*.55)+sunC*pow(d,900.)*.4*stars*disc*air.z;
    if(air.y>.01){ // a low ceiling of rain cloud, and grey curtains of rain far out at sea
      float w=texture2D(uPaint,n.xy*vec2(1.1,3.2)/(1.25+n.y)+vec2(uTime*.0035,0.)).r+br*.6,lo=smoothstep(-.2,-.02,n.y);
      c=mix(c,mix(m,a,.55)*vec3(.8,.82,.86),smoothstep(.36,.56,w)*lo*.55*air.y);c+=(b-c)*smoothstep(.56,.72,w)*lo*.4*air.y;
      float cu=texture2D(uPaint,vec2(n.x*2.6+n.y*.8,n.y*.12+uTime*.002)).r;c=mix(c,m*.8,smoothstep(.5,.68,cu)*smoothstep(.12,-.06,n.y)*.5*air.y);}
    if(air.x>.01){float r=length(n.xy-vec2(.12,-.4)),k=(r-.375)/.044,o=smoothstep(-.02,.16,k)*smoothstep(1.02,.8,k);
      vec3 w=clamp(vec3(1.5-abs(k-.86)*3.4+smoothstep(.2,.0,k)*.45,1.35-abs(k-.52)*3.3,1.45-abs(k-.2)*3.2),0.,1.);
      c=mix(c,c*.45+w*.62,o*air.x*(.8+br*.7)*smoothstep(-.3,-.08,n.y));c+=air.x*.06*smoothstep(.375,.24,r);} // brighter inside the bow, as in the real sky
    if(stars>.01){float up=smoothstep(-.2,-.05,n.y);
      float w=q.x*.55+q.y*.8+.12+br*.12,band=exp(-w*w*22.);c+=vec3(.16,.17,.32)*band*(.55+br*1.6+b2*1.4)*stars*up; // the milky way
      for(int i=0;i<2;i++){float z=i==0?46.:95.;vec2 g=q*z,k=floor(g);float s=h(k+float(i)*9.);vec2 o=fract(g)-.5-(vec2(h(k+3.),h(k+7.))-.5)*.6;float on=step((i==0?.955:.93)-band*.05,s);
      c+=mix(vec3(.8,.88,1.),vec3(1.,.9,.72),h(k+5.))*on*smoothstep(i==0?.13:.16,.02,length(o))*stars*up*(.7+.3*sin(uTime*1.4+s*400.));}
      if(star>.5){float e=floor(uTime/19.),T=fract(uTime/19.)*19.;if(T<1.1){vec2 s=n.xy-vec2(h(vec2(e,2.))*.44-.22+T*.2,.1+h(vec2(e,5.))*.1-T*.07);vec2 g=normalize(vec2(.2,-.07));float u=-dot(s,g),w=dot(s,vec2(-g.y,g.x));
        c+=vec3(1.,.95,.82)*smoothstep(.0022,.0004,abs(w))*step(0.,u)*exp(-u*26.)*sin(T*2.85)*stars;}}}
    c+=sunC*vec3(1.,.8,.55)*pow(d,500.)*.45*disc*(1.-stars);float R=mix(mix(.036,.027,stars),.062,ecl.z);vec3 body=mix(mix(sunC,vec3(1.,.96,.78),.85),mix(vec3(1.,.96,.84),vec3(.8,.82,.86),smoothstep(.5,.62,texture2D(uPaint,(n.xy-sunD.xy)*7.+.3).r)*.75),stars*(1.-ecl.z));
    if(stars>.01&&air.z<.98){vec2 g=mat2(.94,.34,-.34,.94)*(n.xy-sunD.xy)/R;float lim=(1.-2.*air.z)*sqrt(max(0.,1.-g.y*g.y));body=mix(c+vec3(.03,.037,.058),body,mix(1.,smoothstep(-.07,.07,g.x*air.w-lim),stars));} // the moon grows and shrinks
    float hid=0.;
    if(ecl.z>.01){vec3 X=normalize(cross(sunD,vec3(0.,1.,0.)));vec2 e=vec2(dot(n,X),dot(n,cross(X,sunD))),o=e-ecl.xy*R;float r=length(e)/R,w=atan(e.y,e.x),ray=.5+.28*sin(w*3.+1.)+.2*sin(w*7.+uTime*.12)+.12*sin(w*13.-uTime*.2);
      hid=smoothstep(R*1.03,R*1.03-.003,length(o));
      c+=vec3(1.,.93,.86)*ecl.w*step(1.,r)*(exp(-(r-1.)*3.4)*1.1+exp(-(r-1.)*(1.5-ray*.75))*.42*ray);
      c+=vec3(1.,.55,.5)*ecl.w*smoothstep(1.09,1.,r)*step(1.,r)*.5;
      c=mix(c,vec3(.035,.045,.1)+vec3(.02,.03,.05)*br,hid*ecl.w);
      vec2 g=e-vec2(.72,.66)*R;c+=vec3(1.,.96,.86)*gem*(exp(-length(g)*46.)*1.6+exp(-abs(g.y)*190.-abs(g.x)*13.)*.8+exp(-abs(g.x)*190.-abs(g.y)*13.)*.8);}
    c=mix(c,body,smoothstep(R,R-.004,ang)*disc*(1.-hid));gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
    }`,
      }),
    );
    sky.renderOrder = 9; // last of the solid things and behind them all, so only the sky that shows is painted
    scene.add(sky);
    W.cu = {
      top: { value: col('#ffffff') },
      side: { value: col('#dff0f8') },
      low: { value: col('#a9cfe6') },
      haze: u.b,
      sunC: u.sunC,
      sunD: u.sunD,
      stars: u.stars,
      uTime: U.uTime,
      uPaint: U.uPaint,
      map: { value: yield* cloudTex() },
      over: { value: 0 },
    };
    // flat painted clouds standing round the view: way round, height of the foot, width, height, picture, flip, drift
    const P = [],
      Q = [],
      S = [],
      I = [];
    [
      [-1.42, -0.24, 0.56, 0.24, 1, 1, 0.0007],
      [-0.98, -0.24, 0.6, 0.27, 0, -1, 0.0007],
      [-0.56, -0.24, 0.5, 0.2, 1, -1, 0.0007],
      [-0.17, -0.24, 0.5, 0.25, 0, 1, 0.0007],
      [0.23, -0.24, 0.46, 0.18, 1, 1, 0.0007],
      [0.62, -0.24, 0.58, 0.27, 0, -1, 0.0007],
      [1.08, -0.24, 0.56, 0.22, 1, 1, 0.0007],
      [1.5, -0.24, 0.5, 0.25, 0, 1, 0.0007],
      [-1.2, -0.25, 0.62, 0.11, 2, -1, 0.0013],
      [-0.36, -0.25, 0.56, 0.1, 2, 1, 0.0013],
      [0.1, -0.25, 0.5, 0.085, 2, -1, 0.0013],
      [0.8, -0.25, 0.62, 0.11, 2, 1, 0.0013],
      [-0.7, 0.06, 0.42, 0.06, 2, 1, 0.003],
      [0.04, 0.03, 0.34, 0.05, 2, 1, 0.003],
      [0.6, 0.1, 0.46, 0.07, 2, -1, 0.003],
    ].forEach(([a, e, w, h, k, f, s], i) => {
      for (const [x, y] of [[-0.5, 0], [-0.17, 0], [0.17, 0], [0.5, 0], [-0.5, 1], [-0.17, 1], [0.17, 1], [0.5, 1]]) {
        P.push(a, e + y * h, x * w);
        Q.push(0.5 + x * f, [0.004, 0.379, 0.754][k] + y * [0.367, 0.367, 0.242][k], y);
        S.push(s, f, e > 0 ? 0.75 : 1);
      }
      for (let q = 0; q < 3; q++) I.push(...[0, 1, 5, 0, 5, 4].map((v) => v + q + i * 8));
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('q', new THREE.Float32BufferAttribute(Q, 3));
    g.setAttribute('s', new THREE.Float32BufferAttribute(S, 3));
    g.setIndex(I);
    clouds = new THREE.Mesh(
      g,
      new THREE.ShaderMaterial({
        uniforms: W.cu,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        vertexShader:
          'attribute vec3 q,s;uniform float uTime;varying vec3 vq,vd,vs;void main(){float a=mod(position.x+uTime*s.x+1.7,3.4)-1.7+position.z;vq=q;vs=s;vd=vec3(sin(a),position.y,-cos(a));gl_Position=projectionMatrix*modelViewMatrix*vec4(vd*175.,1.);}',
        fragmentShader: `uniform sampler2D map,uPaint;uniform vec3 top,side,low,haze,sunC,sunD;uniform float stars,over;varying vec3 vq,vd,vs;
    void main(){float br=texture2D(uPaint,vq.xy*vec2(3.,3.4)).r-.5;vec4 t=texture2D(map,vq.xy+br*.012);
    float A=smoothstep(.3,.62,t.a+br*.25)*smoothstep(0.,.3,vq.z+br*.1)*smoothstep(0.,.03,min(vq.x,1.-vq.x));if(A<.01)discard;
    vec2 f=(t.rg-.502)*2.*vec2(vs.y,1.);vec2 to=sunD.xy-normalize(vd).xy;float near=exp(-dot(to,to)*9.);vec2 L=normalize(to+vec2(-.12,.32));
    float k=dot(f,L)*.75+(vq.z-.45)*.55+(t.b-.5)*.9+br*.5;
    vec3 c=mix(low,side,smoothstep(-.34,.12,k));c=mix(c,top,smoothstep(.12,.55,k));
    float edge=smoothstep(.98,.55,t.a);c+=sunC*edge*(.05+near*.5)*(1.-stars*.6)*smoothstep(-.2,.3,dot(f,L)+.2); // lit rim
    c=mix(haze,c,smoothstep(-.02,.62,vq.z+br*.12)*.93);gl_FragColor=vec4(c,A*vs.z);
    #include <colorspace_fragment>
    }`,
      }),
    );
    clouds.frustumCulled = false;
    clouds.renderOrder = -1;
    scene.add(clouds);
  }
  /* ---------- plants ---------- */
  // plants.js grows everything; it comes after the buildings, so that grass and flowers can gather at their feet
  let green;
  function* buildPlants() {
    green = W.green = yield* Plants.build({ W, scene, height, clear, pathD, pondD, lilyD, shoreD, beachW, wallNear, open, inGarden, LIPS, lipS, lipK, SEAWALL, gateK, PATHS, PLACES });
  }

  /* ---------- buildings ---------- */
  function roof(k, w, d, h, y, c, o = {}) {
    // shingled, a little saggy, ridge along x
    const ov = o.ov ?? 0.42,
      D = d / 2 + ov,
      Wd = w + ov * 1.3,
      f = (u) => h * u ** 1.22,
      r = rng((w * 100) | 0),
      pts = [];
    for (let i = 0; i <= 8; i++) pts.push([D * (1 - i / 8) * 0.96, f(i / 8) - 0.06]);
    for (let i = 7; i >= 0; i--) pts.push([-D * (1 - i / 8) * 0.96, f(i / 8) - 0.06]);
    k.shape(o.gable || '#fff6e4', pts, w - 0.06, [0, y, 0], [0, Math.PI / 2, 0], 'lit', 0);
    const n = Math.round(Math.hypot(D, h) / 0.36),
      base = col(c);
    for (const s of [1, -1])
      for (let i = 0; i < n; i++) {
        const u = (i + 0.35) / n,
          e = 0.02,
          dy = f(Math.min(1, u + e)) - f(u - e),
          a = Math.atan2(dy, D * 2 * e),
          m = Math.round(Wd / 0.46),
          st = Wd / m;
        for (let j = 0; j < m + (i % 2); j++) {
          const x = -Wd / 2 + st * (j + (i % 2 ? 0 : 0.5));
          if (Math.abs(x) > Wd / 2) continue;
          const t = r(),
            q = base.clone().lerp(col(t < 0.5 ? '#7a2f3a' : '#ffd9a8'), Math.abs(t - 0.5) * 0.34);
          k.add(GEO.box(st * 0.97, 0.1, 0.52, 0.05, 2), q, [x, y + f(u) + 0.03, s * D * (1 - u)], 1, [s * a, 0, 0], 'lit', 0.12);
        }
      }
    k.cap(mixc(c, '#5a2a34', 0.15), [0, y + h + 0.04, 0], 0.13, Wd - 0.2, [0, 0, Math.PI / 2]);
    for (const s of [-1, 1])
      for (const q of [-1, 1]) {
        const P = [];
        for (let i = 0; i <= 5; i++) P.push([(s * Wd) / 2, y + f(i / 5) + 0.0, q * D * (1 - i / 5)]);
        k.tube(o.trim || '#fff6e4', P, 0.085);
      }
  }
  const FR = '#8c5a44';
  function windowAt(k, x, y, z, ry = 0, w = 0.7, h = 0.8, round) {
    k.push(x, y, z, ry);
    if (round) {
      k.c(FR, [0, 0, 0], w / 2 + 0.1, 0.12, 1, [Math.PI / 2, 0, 0]);
      k.c('#ffffff', [0, 0, 0.035], w / 2, 0.08, 1, [Math.PI / 2, 0, 0], 'win', 0);
    } else {
      k.x(FR, [0, 0, 0], w + 0.2, h + 0.2, 0.14, 0.06);
      k.x('#ffffff', [0, 0, 0.05], w, h, 0.08, 0.05, [0, 0, 0], 'win', 0);
      k.x('#a9714f', [0, -h / 2 - 0.13, 0.1], w + 0.34, 0.1, 0.24, 0.04);
    }
    k.x('#fff6e4', [0, 0, 0.1], 0.06, h, 0.03, 0.01);
    k.x('#fff6e4', [0, 0, 0.1], w, 0.06, 0.03, 0.01);
    k.pop();
  }
  function door(k, x, z, c, w = 0.95, h = 1.75) {
    k.push(x, 0, z);
    k.x(FR, [0, h / 2 - 0.2, 0], w + 0.24, h - 0.3, 0.16, 0.05);
    k.c(FR, [0, h - 0.4, 0], w / 2 + 0.12, 0.16, 1, [Math.PI / 2, 0, 0]);
    k.x(c, [0, h / 2 - 0.22, 0.06], w, h - 0.36, 0.12, 0.03);
    k.c(c, [0, h - 0.42, 0.06], w / 2, 0.12, 1, [Math.PI / 2, 0, 0]);
    for (const s of [-1, 0, 1]) k.x(mixc(c, '#1b2a3a', 0.22), [s * w * 0.3, h / 2 - 0.3, 0.125], 0.03, h - 0.6, 0.02, 0.01);
    k.c('#ffffff', [0, h - 0.5, 0.1], 0.2, 0.1, 1, [Math.PI / 2, 0, 0], 'win', 0);
    k.e('#ffd24d', [w * 0.33, h / 2 - 0.25, 0.16], 0.055);
    k.x('#b7adb0', [0, 0.06, 0.45], w + 0.5, 0.16, 0.7, 0.07);
    k.pop();
  }
  const stones = (k, w, d, n = 9) => {
    const r = rng((w * 9) | 0);
    for (let i = 0; i < n * 2 + 8; i++) {
      const a = (i / (n * 2 + 8)) * 4,
        s = (a % 1) - 0.5,
        q = a | 0,
        x = q === 0 ? s * w : q === 1 ? w / 2 : q === 2 ? -s * w : -w / 2,
        z = q === 0 ? d / 2 : q === 1 ? -s * d : q === 2 ? -d / 2 : s * d;
      k.s(mixc('#a69da6', '#d6cfd0', r()), [x, 0.12, z], [0.27 + r() * 0.08, 0.2 + r() * 0.07, 0.19]);
    }
  };
  const vine = (k, x, y, z, h, W2) => {
    const r = rng((h * 31) | 0);
    for (let i = 0; i < 46; i++) {
      const v = r(),
        u = (r() - 0.5) * W2 * (1 - v * 0.5);
      k.e(mixc('#5c9a4e', '#8cc46a', r()), [x + u, y - v * h, z + r() * 0.06], [0.12, 0.1, 0.06]);
      if (i % 7 === 0) k.e('#ff9fbd', [x + u, y - v * h, z + 0.09], 0.05);
    }
  };
  const chimney = (k, x, y, z, h) => {
    k.x('#c98f78', [x, y + h / 2, z], 0.55, h, 0.55, 0.06);
    k.x('#a96d5c', [x, y + h, z], 0.72, 0.2, 0.72, 0.06);
  };
  const pot = (k, x, z, c = '#ff8b7a', y = 0) => {
    k.lathe(
      '#c9764e',
      [
        [0, 0],
        [0.17, 0],
        [0.24, 0.3],
        [0.27, 0.3],
        [0.27, 0.38],
        [0, 0.38],
      ],
      [x, y, z],
    );
    for (let i = 0; i < 8; i++) {
      const a = i * 2.4,
        r = 0.05 + i * 0.022;
      k.e(i % 2 ? '#6fb85c' : '#58a04f', [x + Math.cos(a) * r, y + 0.45 + (i % 3) * 0.07, z + Math.sin(a) * r], 0.11);
      k.e(c, [x + Math.cos(a + 1) * r * 1.3, y + 0.56 + (i % 3) * 0.06, z + Math.sin(a + 1) * r * 1.3], 0.065);
    }
  };
  W.signs = []; // each paints a sign again, for when the lettering has loaded
  const sign = (text, w, h, bg, fg) => {
    const paint = (g, c) => {
      g.fillStyle = bg;
      g.fillRect(0, 0, c.width, c.height);
      g.fillStyle = fg;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      let f = c.height * 0.62;
      do g.font = `${f}px "Yusei Magic","Kiwi Maru",sans-serif`;
      while (g.measureText(text).width > c.width * 0.9 && (f -= 2) > 10);
      g.fillText(text, c.width / 2, c.height * 0.54);
    };
    const t = canvasTex(512, ((512 * h) / w) | 0, paint);
    W.signs.push(() => {
      paint(t.image.getContext('2d'), t.image);
      t.needsUpdate = true;
    });
    return new THREE.Mesh(new THREE.PlaneGeometry(w, h), patch(new THREE.MeshLambertMaterial({ map: t }), { rim: 0, cut: 1 }));
  };
  function* buildTown() {
    const k = new Kit(),
      rnd = rng(8);
    Object.assign(PLACES, NOOKS);
    yield* Houses.build(W, scene, height, PLACES, [0, 6]); // every building, the noticeboard and the fountain: houses.js
    for (const [x, z, a, kind] of W.SPOTS.sit) {
      k.push(x, height(x, z), z, a);
      if (kind === 'log') {
        Bond.MAKE.log(k);
        k.pop();
        W.blocks.push([x, z, 0.97, 0.26, a]);
        continue;
      }
      for (const q of [0, 0.2, 0.4]) k.x('#c4946a', [0, 0.45, q - 0.2], 1.5, 0.07, 0.16, 0.03);
      for (const q of [0.7, 0.92]) k.x('#c4946a', [0, q, -0.28], 1.5, 0.15, 0.06, 0.03, [-0.12, 0, 0]);
      for (const s of [-1, 1]) k.x('#5a6478', [s * 0.6, 0.22, 0], 0.08, 0.45, 0.5, 0.03);
      k.pop();
      W.blocks.push([x, z, 0.7]);
    }
    const fence = (pts) => {
      for (let i = 1; i < pts.length; i++) {
        const [a, b] = [pts[i - 1], pts[i]],
          L = Math.hypot(b[0] - a[0], b[1] - a[1]),
          n = Math.round(L / 0.55),
          r = Math.atan2(-(b[1] - a[1]), b[0] - a[0]);
        for (let j = 0; j <= n; j++) {
          const x = lerp(a[0], b[0], j / n),
            z = lerp(a[1], b[1], j / n),
            y = height(x, z);
          k.lo('#fffaf0', [x, y + 0.36, z], 0.17, 0.72, 0.07, 0.06, [0, r, 0]);
        }
        for (const h of [0.25, 0.5])
          for (let j = 0; j < n; j += 2) {
            const x = lerp(a[0], b[0], (j + 1) / n),
              z = lerp(a[1], b[1], (j + 1) / n);
            k.x('#f3e9d8', [x, height(x, z) + h, z - 0.02], (L / n) * 2, 0.07, 0.04, 0.02, [0, r, 0]);
          }
        for (let j = 0; j <= n; j += 2) W.blocks.push([lerp(a[0], b[0], j / n), lerp(a[1], b[1], j / n), 0.4]);
      }
    };
    fence([
      [-12, 1.6],
      [-12.1, -0.8],
    ]);
    for (const [x, z, s] of [
      [-15.4, -22.6, 0.9], // rock pool where the stream meets the sea
      [-17.9, -23.2, 1.1],
      [-19, -24.6, 1.2],
      [12, -20.4, 0.6],
      [19.8, -24.6, 1.1],
      [21.6, -26.4, 1.3],
      [-2.4, -13.9, 0.4],
      [23.4, -27.4, 1.3],
      [-24, -28.6, 1.2],
      [-26.2, 12.4, 0.6],
      [-19, 6.9, 0.5],
    ]) {
      const y = height(x, z);
      k.s(mixc('#9a93a0', '#c9c0c0', rnd()), [x, y + s * 0.25, z], [s, s * 0.72, s * 0.85], [0, rnd() * 3, 0.1]);
      k.s('#b9b0b4', [x + s * 0.7, y + s * 0.1, z + s * 0.3], [s * 0.5, s * 0.38, s * 0.45]);
      W.blocks.push([x, z, s * 0.9]);
    }
    for (const [x, z, a] of [
      [2.7, -13.5, 0.5],
      [12.6, -20.9, 2],
    ]) {
      k.push(x, height(x, z) + 0.12, z, a, 1, 0, 0.08);
      k.lathe(
        '#4aa3a8',
        [
          [0, 0],
          [0.35, 0],
          [0.55, 0.35],
          [0.5, 0.36],
          [0.3, 0.1],
          [0, 0.08],
        ],
        [0, 0, 0],
        [2, 1, 1],
      );
      k.x('#c4946a', [0.2, 0.27, 0], 0.22, 0.05, 0.9, 0.02);
      k.pop();
      W.blocks.push([x, z, 1.1]);
    }
    for (let i = 0; i < 7; i++) {
      const a = i * 0.9;
      k.s('#6fb85c', [POND[0] + Math.cos(a) * (1.6 + (i % 2)), 0.75, POND[1] + Math.sin(a) * 1.7], [0.38, 0.03, 0.36]);
      if (i % 3 === 0)
        for (let j = 0; j < 5; j++)
          k.e(
            '#ffc4d6',
            [
              POND[0] + Math.cos(a) * (1.6 + (i % 2)) + 0.08 * Math.cos(j * 1.26),
              0.84,
              POND[1] + Math.sin(a) * 1.7 + 0.08 * Math.sin(j * 1.26),
            ],
            [0.09, 0.07, 0.06],
          );
    }
    
    return k; // buildWays adds to it: one picture less to ask for
  }
  /* Stairs, walls, bridges, quay and the small things that lead from one place to the next */
  W.wallStones = []; // where walls stand, so that a test can see that no lane runs into one
  W.gatePosts = [];
  function buildWays(k) {
    const r = rng(41),
      stone = () => mixc('#a49aa4', '#ddd2c8', r()),
      wood = () => mixc('#b98258', '#dcb084', r());
    const pillar = (x, z) => {
      const y = height(x, z);
      k.lo('#c4b9b6', [x, y + 0.5, z], 0.55, 1.3, 0.55, 0.1);
      k.lo('#e6dccf', [x, y + 1.2, z], 0.7, 0.16, 0.7, 0.06);
      W.blocks.push([x, z, 0.32]);
      W.gatePosts.push([x, z, y+1.28]);
    };
    const stairs = (g, zAt, dir) => {
      // dir 1: up towards the sea (terraces), -1: down to the beach
      for (let i = 0; i < 7; i++) {
        const z = zAt(g) - dir * (-1.15 + i * 0.4);
        k.lo(stone(), [g, height(g, z) - 0.04, z], 2.6, 0.26, 0.46, 0.05);
      }
      // the one by the small bridge stands at the foot of the steps, out of the way of who comes over the bridge
      for (const s of [-1, 1]) pillar(g + s * 1.62, zAt(g + s * 1.62) - (g + s * 1.62 < -8.9 && dir < 0 ? 0.65 : dir * 0.25));
    };
    for (const l of LIPS) {
      for (let x = -36.4; x < l.end - 0.9; x += 0.78) {
        if (l.gates.some((g) => Math.abs(x - g) < 1.8)) continue;
        const z = l.z(x),
          h = l.h * lipK(l, x),
          y = height(x, z + 0.3),
          a = Math.atan((l.z(x + 0.1) - l.z(x - 0.1)) / 0.2);
        W.wallStones.push([x, z, 'a garden wall']);
        for (let c = 0; c < 2; c++)
          k.lo(stone(), [x + c * 0.36, y + h * (0.26 + c * 0.5), z - 0.12 - c * 0.08], 0.84, h * 0.54, 0.5, 0.12, [
            0,
            -a,
            (r() - 0.5) * 0.06,
          ]);
        k.lo(mixc('#d9cfc6', '#c4b9b6', r()), [x, y + h + 0.06, z - 0.22], 0.8, 0.17, 0.62, 0.07, [0, -a, 0]);
      }
      for (const g of l.gates) stairs(g, l.z, 1);
    }
    const wz = (x) => shoreAt(x, beachW(x));
    for (let x = SEAWALL.x0; x < SEAWALL.x1; x += 0.8) {
      if (SEAWALL.gates.some((g) => Math.abs(x - g) < 1.8)) continue;
      const z = wz(x) + 0.25,
        a = Math.atan2(wz(x + 0.2) - wz(x - 0.2), 0.4);
      W.wallStones.push([x, z, 'the sea wall']);
      k.lo(stone(), [x, 0.72, z], 0.86, 0.9, 0.56, 0.12, [0, -a, 0]);
      k.lo(mixc('#e6dccf', '#cfc4bf', r()), [x, 1.2, z], 0.84, 0.15, 0.68, 0.06, [0, -a, 0]);
    }
    for (const g of SEAWALL.gates) stairs(g, wz, -1);
    /* bridges: planks on an arch, rails either side */
    for (const [i, b] of BRIDGES.entries()) {
      if (!i) continue; // the old bridge is a town project: projects.js
      const [x, z, ry, L, w] = b,
        n = Math.round(L * 5);
      k.push(x, 0, z, ry);
      for (let j = 0; j <= n; j++) {
        const u = lerp(-L, L, j / n);
        k.lo(i ? wood() : stone(), [u, bridgeY(b, u) - 0.1, 0], (2 * L) / n + (i ? -0.02 : 0.03), 0.2, w * 2 + 0.3, 0.04);
      }
      for (const s of [-1, 1]) {
        const P = [];
        for (let j = 0; j <= 6; j++) {
          const u = lerp(-L, L, j / 6),
            y = bridgeY(b, u);
          P.push([u, y + 0.62, s * (w + 0.08)]);
          k.lo(i ? '#8c5a44' : '#c4b9b6', [u, y + 0.28, s * (w + 0.08)], 0.16, 0.72, 0.16, 0.04);
        }
        k.tube(i ? '#e8c49a' : '#fffaf0', P, 0.085);
        const c = Math.cos(ry),
          q = Math.sin(ry);
        W.blocks.push([x + s * w * q, z + s * w * c, L, 0.05, ry]);
      }
      k.pop();
    }
    /* the harbour corner */
    {
      const { x, z, w, d, y } = QUAY,
        x0 = x - w / 2,
        x1 = x + w / 2,
        z0 = z - d / 2;
      k.lo('#b7adb0', [x, y - 1.35, z], w, 2.6, d, 0.1);
      for (let i = 0; i < 6; i++)
        for (let j = 0; j < 6; j++)
          k.lo(stone(), [x0 + ((i + 0.5) * w) / 6, y - 0.05, z0 + ((j + 0.5) * d) / 6], w / 6 - 0.04, 0.12, d / 6 - 0.04, 0.04);
      for (const [a, b] of [
        [x0 + 0.3, z0 + 0.3],
        [x, z0 + 0.3],
        [x1 - 0.3, z0 + 0.3],
        [x0 + 0.3, z],
        [x1 - 0.3, z],
      ]) {
        k.c('#5a6478', [a, y + 0.25, b], 0.16, 0.5, 0.8);
        k.e('#e8566f', [a, y + 0.54, b], [0.2, 0.09, 0.2]);
      }
      W.blocks.push(
        [x0 + 0.05, z, 0.1, d / 2, 0],
        // The east rail stops at the bollard. Keep the level entrance
        // beside the bait shop open, including the route out of older saves.
        [x1 - 0.05, z - d/4, 0.1, d/4, 0],
        [x1 - 0.3, z, 0.16],
        [x, z0 + 0.05, w / 2, 0.1, 0],
        [x1 - 1, z0 + 1.6, 0.5],
        [x0 + 1, z + 1.2, 0.75],
      );
      // a small hand crane, the harbour's landmark
      k.push(x1 - 1, y, z0 + 1.6);
      k.c('#5a6478', [0, 0.15, 0], 0.45, 0.3, 0.8);
      k.cap('#e8566f', [0, 1.6, 0], 0.13, 2.8);
      k.tube(
        '#e8566f',
        [
          [0, 3, 0],
          [0.9, 3.7, -0.5],
          [1.9, 4.1, -1],
        ],
        0.1,
      );
      k.cap('#f3e2c4', [1.9, 3.3, -1], 0.02, 1.5);
      k.lo('#d9ad80', [1.9, 2.3, -1], 0.7, 0.5, 0.6, 0.05);
      k.pop();
      for (const [a, b, h, c] of [
        [x0 + 0.8, z + 1, 0, '#d9a066'],
        [x0 + 1.4, z + 1.5, 0, '#c98a55'],
        [x0 + 1.05, z + 1.2, 0.55, '#e8c08a'],
      ])
        k.lo(c, [a, y + 0.28 + h, b], 0.6, 0.54, 0.6, 0.04, [0, a, 0]);
    }
    /* low rails: post, two bars, drawn sparely */
    const rail = (pts, c = '#e8c49a') => {
      const P = curve(pts, 3);
      for (let i = 0; i < P.length; i++) {
        const [x, z] = P[i],
          y = height(x, z);
        k.lo('#a9714f', [x, y + 0.36, z], 0.15, 0.95, 0.15, 0.04);
        W.blocks.push([x, z, 0.12]);
        if (!i) continue;
        const [a, b] = P[i - 1],
          q = height(a, b);
        for (const h of [0.38, 0.68]) k.tube(c, [[a, q + h, b], [(a + x) / 2, (q + y) / 2 + h - 0.02, (b + z) / 2], [x, y + h, z]], 0.045);
        W.blocks.push([(a + x) / 2, (b + z) / 2, Math.hypot(x - a, z - b) / 2, 0.05, -Math.atan2(z - b, x - a)]);
      }
    };
    rail([
      [22.9, -23.2],
      [25.8, -26.4],
      [26.4, -29.4],
    ]); // cliff walk
    rail([
      [-33.4, -23],
      [-32.2, -26],
      [-28.4, -26.4],
      [-25.6, -25],
    ]); // quiet hill
    rail([
      [6.4, 8.7],
      [8.4, 7.4],
      [12.2, 7.7],
    ]); // meadow gate side
    /* signposts: an arrow in the colour of the roof it leads to */
    for (const [x, z, A] of [
      [-8.05, 2.9, [['#5f8fae', Math.PI], ['#4aa3a8', 2.2]]],
      [7.2, 6.9, [['#e0705a', 0], ['#e8566f', 0.7]]],
      [-22.4, 1.6, [['#c8739a', 1.3], ['#6fb85c', -2]]],
      [23, -7.6, [['#e8566f', 1.2], ['#3f6f94', Math.PI]]],
      [13.35, -12.0, [['#3f6f94', 1], ['#e0705a', 2.6]]],
    ]) {
      const y = height(x, z);
      k.cap('#8c5a44', [x, y + 0.85, z], 0.07, 1.7);
      k.s('#ffd24d', [x, y + 1.82, z], 0.11);
      A.forEach(([c, a], i) => {
        k.push(x, y + 1.5 - i * 0.36, z + 0.06, a);
        k.shape(
          c,
          [
            [-0.25, -0.13],
            [0.62, -0.13],
            [0.84, 0],
            [0.62, 0.13],
            [-0.25, 0.13],
          ],
          0.07,
        );
        k.pop();
      });
      W.blocks.push([x, z, 0.14]);
    }
    /* beehives in the meadow, washing on the terrace */
    for (const [x, z, c] of [
      [6.2, 10.3, '#ffd24d'],
      [7.4, 9.9, '#ff9fbd'],
      [7.1, 11.2, '#8fd0c8'],
    ]) {
      const y = height(x, z);
      k.lo('#a9714f', [x, y + 0.2, z], 0.7, 0.12, 0.7, 0.03);
      for (let i = 0; i < 2; i++) k.lo(i ? c : '#fffaf0', [x, y + 0.45 + i * 0.36, z], 0.62, 0.34, 0.62, 0.04);
      k.lo('#8c5a44', [x, y + 1.05, z], 0.76, 0.1, 0.76, 0.03);
      W.blocks.push([x, z, 0.45]);
    }
    {
      const a = [-34.2, -6.5],
        b = [-30, -7.1],
        ya = height(...a),
        yb = height(...b);
      for (const [x, z, y] of [
        [...a, ya],
        [...b, yb],
      ]) {
        k.cap('#8c5a44', [x, y + 0.95, z], 0.06, 1.9);
        W.blocks.push([x, z, 0.15]);
      }
      k.tube(
        '#f3e2c4',
        [
          [a[0], ya + 1.85, a[1]],
          [-32.1, (ya + yb) / 2 + 1.7, -6.8],
          [b[0], yb + 1.85, b[1]],
        ],
        0.02,
      );
      ['#ffffff', '#ff9fbd', '#7fb6e6', '#ffe08a'].forEach((c, i) =>
        k.lo(c, [-33.4 + i * 0.85, (ya + yb) / 2 + 1.36, -6.62 - i * 0.12], 0.62, 0.72 - (i % 2) * 0.2, 0.04, 0.02, [0, 0.14, 0]),
      );
    }
    scene.add(k.mesh());
  }
  // the little rowing boat you came in, drawn up on the sand for the first day
  let skiff = null;
  W.skiff = (on) => {
    if (skiff) skiff.visible = on;
    else if (on) {
      const k = new Kit(),
        x = -6.3,
        z = -18.9;
      k.lathe('#4aa3a8', [[0, -0.2], [0.42, -0.12], [0.76, 0.44], [0.68, 0.46], [0.36, 0.08], [0, 0.06]], [0, 0, 0], [1, 1, 1.9]);
      k.t('#fffaf0', [0, 0.45, 0], [0.73, 1.39, 1], 0.055, TAU, [Math.PI / 2, 0, 0]);
      for (const q of [-0.55, 0.45]) k.lo('#e8c49a', [0, 0.34, q], 1.15, 0.06, 0.26, 0.02);
      k.cap('#c98a55', [0.5, 0.58, -0.1], 0.035, 1.7, [1.35, 0.25, 0]);
      k.e('#c98a55', [0.72, 0.42, 0.95], [0.12, 0.03, 0.24], [0.2, 0.25, 0]);
      k.lo('#a8663f', [-0.08, 0.6, -0.55], 0.5, 0.34, 0.3, 0.06); // a suitcase
      k.t('#5c3c2a', [-0.08, 0.8, -0.55], 0.08, 0.02, Math.PI);
      skiff = k.mesh();
      skiff.position.set(x, height(x, z) + 0.14, z);
      skiff.rotation.set(0.05, -0.5, 0.1);
      scene.add(skiff);
    }
  };
  const signs = {};
  // o: own, cloth, name, told, season, level
  W.buildCafe = (o) => {
    W.own = o.own;
    if (cafe) {
      scene.remove(cafe);
      cafe.traverse((q) => q.geometry && !q.userData.keep && q.geometry.dispose());
    }
    const r = Cafe.build(W, scene, { ...o, sign: (...a) => (signs[a[0]] ||= sign(...a)) });
    cafe = r.g;
    clothOver(cafe, o.cloth, r.at);
    glowSprites();
    W.lit = 0; // the shade at its foot is painted again
  };
  let room = null,
    indoors = false;
  W.buildRoom = function* (o) {
    if (room) {
      scene.remove(room);
      room.traverse((q) => {
        if (q.userData.keep === 2) return; // the garden stays (outlook.js)
        if (q.isInstancedMesh) q.dispose();
        if (q.geometry && !q.userData.keep) q.geometry.dispose();
      });
    }
    room = yield* Room.build(W, scene, o);
    if (o.loose) for (const p of Room.parts) p.table !== undefined && clothOver(p.g, o.cloth, [[0, 0, p.n]], 0);
    else clothOver(room, o.cloth, Room.now.T.map((p) => [p.x, p.z, p.n, p.r]), 0);
    room.visible = !!indoors;
  };
  // which map of lamp light the shaders read: the cove's, or the cafe's own
  let coveMap = null,
    covePlace = null;
  const lampMap = () => {
    coveMap ||= U.uNear.value;
    covePlace ||= U.uPlace.value;
    const m = indoors && RoomLight.at(W.focus.x);
    U.uNear.value = m ? m.map : coveMap;
    U.uPlace.value = m ? m.place : covePlace;
  };
  // the room has its own light rules, and nothing of the open air is drawn behind it
  W.inside = (on) => {
    if (on === indoors) return;
    W.indoors = indoors = on;
    lampMap();
    for (const o of scene.children) if (o === room || o.userData.room) o.visible = on; // their gardens reach so far that they would show in the sky
    if (on)
      scene.traverse((o) => {
        if (o.isLight || !o.geometry || o.userData.near) return;
        if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
        const r = o.geometry.boundingSphere?.radius || 0;
        for (let q = o; q; q = q.parent) if (q === room || q.userData.near) return;
        if (o.frustumCulled === false || !(r < 60)) o.layers.set(2); // skies, seas, clouds and other things without an edge
      });
    if (on) cam.layers.disable(2);
    else cam.layers.enable(2);
  };
  W.table = (c) => {
    const k = new Kit(),
      g = new THREE.Group();
    Furnish.table(k, { season: 2 });
    g.add(k.mesh());
    clothOver(g, c, [[0, 0, 1]], 0);
    return g;
  };
  const clothTex = {};
  // the same cloth on every table, drawn together
  function clothOver(g, cloth, at, y) {
    if (!cloth || cloth === 'none') return;
    const [a, b] = RUGS[cloth],
      t = (clothTex[cloth] ||= canvasTex(256, 256, (c) => {
        c.fillStyle = a;
        c.fillRect(0, 0, 256, 256);
        c.fillStyle = b;
        c.strokeStyle = b;
        if (cloth === 'gingham'||cloth === 'blush') {
          c.globalAlpha = 0.5;
          for (let i = 0; i < 4; i++) {
            c.fillRect(i * 64, 0, 32, 256);
            c.fillRect(0, i * 64, 256, 32);
          }
        }
        if (cloth === 'moon') {
          const r = rng(4);
          for (let i = 0; i < 26; i++) {
            c.beginPath();
            c.arc(r() * 256, r() * 256, 3 + r() * 6, 0, TAU);
            c.fill();
          }
        }
        if (cloth === 'sea') {
          c.lineWidth = 9;
          for (let y = 20; y < 256; y += 51) {
            c.beginPath();
            for (let x = -8; x <= 264; x += 4) c.lineTo(x, y + Math.sin((x / 256) * TAU * 4) * 9);
            c.stroke();
          }
        }
        if (cloth === 'moss')
          for (let i = 0; i < 16; i++) {
            c.beginPath();
            c.ellipse(32 + (i % 4) * 64, 32 + (i >> 2) * 64, 14, 7, i % 2 ? 0.7 : -0.7, 0, TAU);
            c.fill();
          }
      })),
      m = (clothTex[cloth + 'm'] ||= patch(new THREE.MeshLambertMaterial({ map: t, side: THREE.DoubleSide }), { rim: 0.3 }));
    for (const n of [1, 2, 4]) if (at.some((q) => q[2] === n)) spread(g, m, t, at.filter((q) => q[2] === n), y, n);
  }
  function spread(g, m, t, at, y, n) {
    const sg = new THREE.CylinderGeometry(0.72, 0.82, 0.34, 36, 1, true),
      p = sg.attributes.position,
      tg = new THREE.CircleGeometry(0.72, 36).rotateX(-Math.PI / 2).translate(0, 0.17, 0);
    for (let i = 0; i < p.count; i++)
      if (p.getY(i) < 0) {
        const an = Math.atan2(p.getZ(i), p.getX(i)),
          q = 1 + 0.06 * Math.sin(an * 9);
        p.setX(i, p.getX(i) * q);
        p.setZ(i, p.getZ(i) * q);
        p.setY(i, -0.17 + 0.035 * Math.sin(an * 9));
      }
    sg.computeVertexNormals();
    const uv = sg.attributes.uv;
    for (let i = 0; i < uv.count; i++) {
      uv.setX(i, uv.getX(i) * 3);
      uv.setY(i, uv.getY(i) * 0.25);
    }
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    if (n > 1) {
      // round becomes long, with soft corners; the pattern keeps its size
      const P = Furnish.PLAN(n);
      for (const q of [sg, tg]) {
        const a = q.attributes.position,
          u = q.attributes.uv;
        for (let i = 0; i < a.count; i++) {
          const x = a.getX(i),
            z = a.getZ(i),
            r = Math.hypot(x, z) || 1e-6,
            k = r / Math.max(Math.abs(x), Math.abs(z), r * 0.76);
          a.setX(i, (x / 0.7) * k * P.w);
          a.setZ(i, (z / 0.7) * k * P.d);
          if (q === tg) u.setXY(i, a.getX(i) / 1.44 + 0.5, a.getZ(i) / 1.44 + 0.5);
          else u.setX(i, u.getX(i) * (P.w > 1.4 ? 2 : 1.6));
        }
        q.computeVertexNormals();
      }
    }
    const top = new THREE.InstancedMesh(tg, m, at.length),
      sk = new THREE.InstancedMesh(sg, m, at.length),
      M = new THREE.Matrix4();
    at.forEach(([x, z, , r = 0], i) => {
      M.makeRotationY(r * Math.PI / 2).setPosition(x, (y ?? W.y(x, z)) + 0.655, z);
      top.setMatrixAt(i, M);
      sk.setMatrixAt(i, M);
    });
    top.frustumCulled = sk.frustumCulled = false;
    top.receiveShadow = sk.castShadow = true;
    g.add(top, sk);
  }
  const glowTex = () =>
    (W.gt ||= canvasTex(128, 128, (g) => {
      const l = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      l.addColorStop(0, 'rgba(255,214,130,1)');
      l.addColorStop(0.25, 'rgba(255,196,96,.45)');
      l.addColorStop(1, 'rgba(255,180,80,0)');
      g.fillStyle = l;
      g.fillRect(0, 0, 128, 128);
    }));
  function glowSprites() {
    // soft halos, drawn as one set of points so they bend with the world
    if (W.halo) {
      scene.remove(W.halo);
      W.halo.geometry.dispose();
    }
    const P = [],
      S = [];
    for (const p of W.lamps) {
      P.push(...p);
      S.push(2.6);
    }
    for (const p of W.lan || []) {
      P.push(...p);
      S.push(1.15);
    }
    if (W.light) {
      P.push(...W.light);
      S.push(7);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('s', new THREE.Float32BufferAttribute(S, 1));
    W.hu ||= { ...U, cafeGlow:{value:1}, map: { value: glowTex() }, a: { value: 0 }, px: { value: 500 } };
    W.halo = new THREE.Points(
      g,
      (W.haloM ||= new THREE.ShaderMaterial({
        uniforms: W.hu,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        vertexShader:
          'attribute float s;uniform vec3 uFocus;uniform float uBend,px,cafeGlow;void main(){vec4 w=modelMatrix*vec4(position,1.);vec2 d=w.xz-uFocus.xz;w.y-=dot(d,d)*uBend;vec4 m=viewMatrix*w;m.z+=.4;gl_Position=projectionMatrix*m;gl_PointSize=min(s*px/-m.z,400.);if(s<1.2){gl_PointSize*=cafeGlow;if(cafeGlow<.01)gl_Position=vec4(2.,2.,2.,1.);}}',
        fragmentShader: 'uniform sampler2D map;uniform float a;void main(){gl_FragColor=texture2D(map,gl_PointCoord)*a;}',
      })),
    );
    W.halo.frustumCulled = false;
    W.halo.renderOrder = 3;
    scene.add(W.halo);
  }
  W.halos = glowSprites;
  W.setTown = Projects.setTown;
  W.oom = { p: 0, eyes: [0, 0] };
  // Bake the map of what stands where: soft shade at the foot of things, and pools of lamp light. Every shader reads it (uNear in kit.js).
  const nearD = new Uint8Array(MAPW * 512 * 4);
  function bakeNear() {
    W.lit = W.lamps.length * 1000 + W.blocks.length;
    nearD.fill(0);
    const M = 5.12,
      each = (x, z, R, fn) => {
        const i0 = Math.max(0, Math.floor((x - R + 50) * M)),
          i1 = Math.min(MAPW - 1, Math.ceil((x + R + 50) * M)),
          j0 = Math.max(0, Math.floor((z - R + 62) * M)),
          j1 = Math.min(511, Math.ceil((z + R + 62) * M));
        for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) fn((j * MAPW + i) * 4, (i + 0.5) / M - 50 - x, (j + 0.5) / M - 62 - z);
      };
    for (const [x, z, w, d, ry] of W.blocks) {
      if (d == null)
        each(x, z, w + 0.7, (k, a, b) => {
          const h = 1 - Math.max(0, Math.hypot(a, b) - w * 0.7) / (0.35 + w * 0.5);
          if (h > 0) nearD[k] = Math.max(nearD[k], 150 * h * h);
        });
      else {
        const s = Math.sin(ry),
          c = Math.cos(ry);
        each(x, z, Math.hypot(w, d) + 0.9, (k, a, b) => {
          const e = Math.hypot(Math.max(0, Math.abs(a * c - b * s) - w), Math.max(0, Math.abs(a * s + b * c) - d)),
            h = 1 - e / 0.85;
          if (h > 0) nearD[k] = Math.max(nearD[k], 165 * h * h);
        });
      }
    }
    for (const [x, y, z] of W.lamps)
      each(x, z, 4.6, (k, a, b) => {
        const h = 1 - Math.hypot(a, b) / 4.6;
        if (h <= 0) return;
        const g = 255 * h * h * (3 - 2 * h);
        if (g > nearD[k + 1]) nearD[k + 2] = clamp(((y - 1) / 16) * 255, 0, 255);
        nearD[k + 1] = Math.min(255, nearD[k + 1] + g);
      });
    for (const [x, y, z] of W.lan || [])
      each(x, z, 3, (k, a, b) => {
        const h = 1 - Math.hypot(a, b) / 3;
        if (h <= 0) return;
        const g = 150 * h * h * (3 - 2 * h);
        if (g > nearD[k + 1]) nearD[k + 2] = clamp(((y - 1) / 16) * 255, 0, 255);
        nearD[k + 1] = Math.max(g, nearD[k + 1]);
      });
    // a lit window lays its light on the ground before it, and none behind its wall
    for (const [x, y, z, nx, nz] of W.panes || [])
      each(x + nx, z + nz, 2.6, (k, a, b) => {
        const out = (a + nx) * nx + (b + nz) * nz,
          h = 1 - Math.hypot((out - 0.7) / 2.3, (a * nz - b * nx) / 1.7);
        if (h <= 0 || out < -0.35) return;
        const g = 215 * h * h * (3 - 2 * h);
        if (g > nearD[k + 1]) nearD[k + 2] = clamp(((y - 0.4) / 16) * 255, 0, 255);
        nearD[k + 1] = Math.max(g, nearD[k + 1]);
      });
    (coveMap || U.uNear.value).needsUpdate = true;
  }
  U.uNear.value = new THREE.DataTexture(nearD, MAPW, 512);
  U.uNear.value.magFilter = U.uNear.value.minFilter = THREE.LinearFilter;
  // a soft dark spot under somebody's feet; asked for again every frame
  const footM = new THREE.Matrix4();
  W.foot = (x, y, z, r = 0.55) => {
    Sea.tread(x, z);
    if (footN < 48) feet.setMatrixAt(footN++, footM.makeScale(r, 1, r).setPosition(x, y + 0.05, z));
  };
  function buildAir() {
    const bend = 'vec2 dd=w.xz-uFocus.xz;w.y-=dot(dd,dd)*uBend;',
      flat = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2);
    feet = new THREE.InstancedMesh(
      flat,
      new THREE.ShaderMaterial({
        uniforms: U,
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -4,
        polygonOffsetUnits: -40,
        vertexShader: `uniform vec3 uFocus;uniform float uBend;varying vec2 v;void main(){v=uv*2.-1.;vec4 w=instanceMatrix*vec4(position,1.);${bend}gl_Position=projectionMatrix*viewMatrix*w;}`,
        fragmentShader: 'varying vec2 v;void main(){float k=max(0.,1.-length(v));gl_FragColor=vec4(.1,.08,.2,k*k*(3.-2.*k)*.62);}',
      }),
      48,
    );
    feet.frustumCulled = false;
    feet.count = 0;
    feet.renderOrder = 1;
    feet.userData.near = 1;
    scene.add(feet);
    // morning mist: wide thin sheets that slide over the pond, the stream and the shallows
    const P = [],
      Q = [],
      I = [],
      r = rng(9),
      sheet = (x, z, y, a, b) => {
        const n = P.length / 3,
          s = r();
        for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
          P.push(x + i * a, y, z + j * b);
          Q.push(i, j, s);
        }
        I.push(n, n + 2, n + 1, n, n + 3, n + 2);
      };
    for (let i = 0; i < 6; i++) sheet(POND[0] + (r() - 0.5) * 5, POND[1] + (r() - 0.5) * 4, 1 + i * 0.16, 5.5, 3.4);
    for (let i = 1; i < STREAM.length; i += 2) sheet(STREAM[i][0], STREAM[i][1], height(STREAM[i][0], STREAM[i][1]) + 0.75, 3.4, 2.2);
    for (let i = 0; i < 9; i++) sheet(-28 + i * 7, shoreZ(-28 + i * 7) - 6 - r() * 5, 0.5 + (i % 3) * 0.25, 7, 3.2);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('q', new THREE.Float32BufferAttribute(Q, 3));
    g.setIndex(I);
    W.mu = { ...U, tint: { value: col('#ffffff') }, a: { value: 0 } };
    air = new THREE.Mesh(
      g,
      new THREE.ShaderMaterial({
        uniforms: W.mu,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        vertexShader: `attribute vec3 q;uniform vec3 uFocus;uniform float uBend,uTime;varying vec3 v;varying vec2 o;void main(){v=q;vec4 w=vec4(position,1.);w.x+=sin(uTime*.07+q.z*20.)*1.6;o=w.xz-uFocus.xz;${bend}gl_Position=projectionMatrix*viewMatrix*w;}`,
        fragmentShader:
          'uniform sampler2D uPaint;uniform vec3 tint;uniform float a,uTime;varying vec3 v;varying vec2 o;void main(){float k=max(0.,1.-length(v.xy))*smoothstep(1.5,6.5,length(o));float n=texture2D(uPaint,v.xy*vec2(.5,.35)+v.z*7.+vec2(uTime*.006,0.)).r;gl_FragColor=vec4(tint,k*smoothstep(.2,.75,n+k*.35)*a);\n#include <colorspace_fragment>\n}',
      }),
    );
    air.frustumCulled = false;
    air.renderOrder = 3;
    scene.add(air);
    // light shafts through the trees: a few leaning ribbons that always face you
    const sp = [],
      sq = [],
      si = [];
    W.trees.forEach((t, i) => {
      if (Math.abs(t.x) > 31 || t.z > 15 || i % 2) return;
      for (let q = 0; q < 2; q++) {
        const n = sp.length / 3;
        for (const [u, v] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) {
          sp.push(t.x + (q - 0.3) * 1.5, t.y, t.z + 2 * t.s);
          sq.push(u * (0.3 + q * 0.22), v * 4.6 * t.s, t.v * 9 + q);
        }
        si.push(n, n + 1, n + 2, n, n + 2, n + 3);
      }
    });
    const sg = new THREE.BufferGeometry();
    sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
    sg.setAttribute('q', new THREE.Float32BufferAttribute(sq, 3));
    sg.setIndex(si);
    W.shu = { ...U, tint: { value: col('#ffe0a0') }, a: { value: 0 }, lean: { value: -0.5 } };
    W.shafts = new THREE.Mesh(
      sg,
      new THREE.ShaderMaterial({
        uniforms: W.shu,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        vertexShader: `attribute vec3 q;uniform vec3 uFocus;uniform float uBend,uTime,lean;varying vec3 v;void main(){vec4 w=vec4(position,1.);v=vec3(sign(q.x),q.y/4.6,.6+.4*sin(uTime*.35+q.z*3.));w.x+=q.x*(1.6-.5*v.y)+q.y*lean;w.y+=q.y;${bend}gl_Position=projectionMatrix*viewMatrix*w;}`,
        fragmentShader: 'uniform vec3 tint;uniform float a;varying vec3 v;void main(){float k=1.-v.x*v.x;gl_FragColor=vec4(tint*k*k*smoothstep(-.05,.2,v.y)*(1.-smoothstep(.4,1.,v.y))*v.z*a,1.);}',
      }),
    );
    W.shafts.frustumCulled = false;
    W.shafts.renderOrder = 3;
    scene.add(W.shafts);
  }
  function buildParticles() {
    const N = 620,
      P = [],
      r = rng(31);
    for (let i = 0; i < N; i++) P.push(r(), r(), r());
    const g = new THREE.BufferGeometry();
    g.setAttribute('no', new THREE.Float32BufferAttribute(Array.from({ length: N }, (_, i) => i), 1));
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    W.pu = {
      ...U,
      vel: { value: new THREE.Vector3(1, -1, 0.3) },
      colr: { value: col('#fff') },
      size: { value: 0.2 },
      px: { value: 500 },
      kind: { value: 0 },
      gusts: { value: 0 },
      op: { value: 1 },
    };
    // kind 0 leaves and petals, 1 snow, 2 rain, 3 fireflies. Whatever drifts right past the lens fades out. On a windy day the first sixteen are gusts: a drawn line with a curl. All of them belong to a place in the cove, never to the picture: walk on and they stay behind.
    parts = new THREE.Points(
      g,
      new THREE.ShaderMaterial({
        uniforms: W.pu,
        transparent: true,
        depthWrite: false,
        vertexShader: `attribute float no;uniform vec3 uFocus,vel;uniform float uTime,size,px,kind,gusts;varying float a,f,g;void main(){g=0.;
      if(no<gusts){float T=uTime*.24+no*.37,e=floor(T),k=T-e;vec3 h=fract(sin(vec3(e*12.9+no*7.1,e*39.3+no*3.7,e*73.1+no*5.3))*4375.85);vec2 fc=uFocus.xz+vec2(0.,-5.),o=mod(h.xz*vec2(28.,22.)-fc,vec2(28.,22.))-vec2(14.,11.);vec4 m=viewMatrix*vec4(fc.x+o.x+k*3.-1.5,uFocus.y+1.5+h.y*3.4,fc.y+o.y,1.);g=1.+k;a=h.x*6.28;f=smoothstep(5.,8.,-m.z)*smoothstep(14.,11.,abs(o.x))*smoothstep(11.,9.,abs(o.y));gl_Position=projectionMatrix*m;gl_PointSize=(3.6+h.z*1.6)*px/-m.z;return;}
      vec3 b=vec3(26.,13.,26.);vec3 q=position*b+vel*uTime*(.7+position.y*.6);q.x+=sin(uTime*.9+position.z*30.)*.7*step(kind,1.5);vec3 c=uFocus+vec3(0.,5.,-3.);vec3 w=c+mod(q-c,b)-b*.5;if(kind>2.5){vec3 e=vec3(24.,3.,22.),d=position*e;d.xz=mod(d.xz-c.xz,e.xz);w=c+d-e*.5+vec3(sin(uTime*.6+position.x*40.),sin(uTime*.9+position.y*50.)*.5-3.6,cos(uTime*.5+position.z*40.));}a=position.x*6.28+uTime*(position.y*2.+.6);f=kind>2.5?pow(.5+.5*sin(uTime*2.+position.x*60.),2.):1.;vec4 m=viewMatrix*vec4(w,1.);f*=smoothstep(3.5,7.,-m.z);gl_Position=projectionMatrix*m;gl_PointSize=size*(kind>.5&&kind<1.5?.55+pow(position.z,5.)*1.9:.7+position.z*.6)*px/-m.z;}`,
        fragmentShader: `uniform vec3 colr;uniform float kind,op;varying float a,f,g;void main(){vec2 p=gl_PointCoord-.5;float k;
      if(g>.5){float t=g-1.,hd=t*2.5,y=p.y+.05*sin(p.x*9.+a),s=(p.x+.46)/.6,l=0.,w=.007;
        l=smoothstep(w,w*.3,abs(y))*step(p.x,.14)*step(0.,s)*smoothstep(hd,hd-.05,s)*smoothstep(hd-1.25,hd-.5,s);
        vec2 q=vec2(p.x-.14,y+.085);float an=atan(q.x,q.y)/6.2832;an=an<0.?an+1.:an;float R=.085-.035*an,z=1.+an*.55; // the curl, wound inwards
        l=max(l,smoothstep(w,w*.3,abs(length(q)-R))*smoothstep(hd,hd-.05,z)*smoothstep(hd-1.25,hd-.5,z)*step(an,.86));
        float y2=p.y+.075+.04*sin(p.x*8.+a+.6),s2=(p.x+.3)/.5+.25;l=max(l,.6*smoothstep(w*.8,w*.2,abs(y2))*step(-.3,p.x)*step(p.x,.0)*smoothstep(hd,hd-.1,s2)*smoothstep(hd-.9,hd-.3,s2));
        gl_FragColor=vec4(vec3(1.),l*f*.62);return;}
      vec3 c=colr*(.9+.1*sin(a));if(kind<.5){float o=cos(a),s=sin(a);p=mat2(o,-s,s,o)*p;p.y*=1.9+.6*sin(a*1.7);k=smoothstep(.46,.42,length(p));}else if(kind<1.5)k=smoothstep(.45,.15,length(p));else if(kind<2.5)k=smoothstep(.022,.004,abs(p.x-p.y*.06))*smoothstep(-.5,.45,-p.y)*smoothstep(.5,.4,abs(p.y));else{float l=length(p);k=pow(max(0.,1.-l*2.),2.6)+smoothstep(.09,.04,l);c=mix(c,vec3(1.),smoothstep(.09,.03,l)*.6);}gl_FragColor=vec4(c,k*f*op);
    #include <colorspace_fragment>
    }`,
      }),
    );
    parts.frustumCulled = false;
    parts.renderOrder = 4;
    scene.add(parts);
  }
  /* ---------- light, weather, seasons ---------- */
  /* The colour script. A row for morning, noon, gold, dusk and night in each season:
     sky high, middle, horizon | cloud in light, half light, shade | sun, light from above (this colours the shadows), light from below | strength of the sun, of the sky.
     Lights are warm where shadows are cool; the horizon is also the colour of distance. */
  const TIMES = [0.13, 0.32, 0.48, 0.61, 0.76],
    read = (rows) =>
      rows.map((s) => {
        const q = s.split(' ');
        return { c: q.slice(0, 9).map((h) => col('#' + h)), k: q.slice(9).map(Number) };
      }),
    SCRIPT = [
      // autumn: honey and slate blue
      read([
        '5fabdf a9d3e6 ffe3bd fff3dc e0d6ea a3addb ffe3b0 acbef6 c8a98a 3.04 1.57',
        '3a98de 86c8ee fbe9cd ffffff dfe5f6 9fb4e2 ffeec8 a7c2f8 d2b388 2.99 1.48',
        '7488cc f3a888 ffc877 ffe6ae f39c86 a07aae ffae58 b3abe8 c98a72 4.2 1.57',
        '35408e 9a6cb4 f79482 ffb494 a870b2 55559c ff9c86 a09ae4 9a7c94 1.9 2.15',
        '0f1846 25387e 5670b4 a4b8ec 5468ae 283a7c 9db8ff 5a73dc 4c4a90 1.3 1.6',
      ]),
      // winter: ice blue and rose
      read([
        '7fb4e2 bcd3ee ffdbe0 fff2ee dcd6f0 a8b6e2 ffdcc4 a2b9ee b4a8c8 2.84 1.57',
        '69aee2 a8d0ee f6e8f2 ffffff dce6f8 a4bce6 fff0dc 9cbaf0 b8b4d0 3.04 1.44',
        '7c8ed2 e2a0b8 ffc4a0 ffe2cc e8a0b4 9c86c0 ffb48c abafee b48aa4 3.68 1.44',
        '39488f 8e78c0 eda0b8 ffc0c0 a484c4 5a62a8 f8a0a8 a2a4ec 9484a8 1.7 1.9',
        '111c4c 2c4288 6480c4 b4c8f4 6478bc 32468a a4c0ff 5872d4 50548e 1.15 1.3',
      ]),
      // spring: mint sky, blossom horizon
      read([
        '6cc0ea b0def0 ffe4e0 fff6ee e8dcf2 b0bae6 ffeac4 afc4f8 b8c094 3.04 1.62',
        '4db0ee 98d8f4 fdf0e2 ffffff e2eafa a6c0ec fff4d2 abcafa bcc890 2.99 1.53',
        '7a9ce0 f8b0a8 ffd694 fff0c0 f8b0a4 ac8cc0 ffbc6c b6b2ee c0987e 4.09 1.62',
        '4250a4 a87cc4 ffa09c ffc4ac b884c4 6464b0 ffa49c a4a2ec 988498 1.9 2.15',
        '12205a 2c468e 6484c4 b0c4f4 5c74bc 2e4488 a4c0ff 5e7ce0 4e5694 1.3 1.6',
      ]),
      // summer: deep blue noon, coral evening
      read([
        '4cb2ee 9cdaf4 fff0ce fffaea dce6f8 a0bcea ffeebc a6c6fa bcbc80 3.15 1.57',
        '1f8ae8 66c0f6 d8f2f6 ffffff dceafc 94b8ee fff4cc a0c6fc c4c680 3.1 1.48',
        '5c8ae0 ffa888 ffca6a fff0b0 ff9c80 a478b8 ffb050 afabf0 cc9068 4.3 1.57',
        '2f489e 9c68bc ff8674 ffb088 b46cb4 4c56a4 ff9478 9c9cf0 8c80a0 1.9 2.15',
        '0b1c56 1c4088 4a80bc a0c0f0 4c70b8 20407e 98bcff 5480e4 405a92 1.35 1.6',
      ]),
    ],
    // soft rain and falling snow lay their own colours over the season's
    WET = read([
      '7c90bc a4b4d4 dcd6dc bfc4d6 97a3c2 7383aa f4e4d4 b4c2ea a89c98 0.85 2.2',
      '7490c0 a0b8d8 d8dce4 c2cbdb 95a6c8 6c83ae f4ecdc b6c6ee aca898 0.9 2.25',
      '6c7cb4 b09cbc ecc4ac d6b8b4 9c86aa 6a6c9a ffcca0 b0aee2 b08c84 1.2 2.0',
      '38468a 7868a8 c08ca0 cca0b0 8470a8 50589c e8a49c 8488e0 746488 1.0 1.8',
      '101a48 24387c 4c68a8 7c94cc 465c9c 26387a 94b0f4 5a74d8 3a3e78 0.95 1.6',
    ]),
    now = { c: Array.from({ length: 9 }, () => col('#fff')), k: [1, 1] },
    tmpC = col('#fff');
  const paintLight = (season, t, wet) => {
    let i = 0;
    while (i < 3 && t > TIMES[i + 1]) i++;
    const f = smooth(TIMES[i], TIMES[i + 1], t);
    [SCRIPT[season], WET].forEach((S, q) => {
      if (q && !wet) return;
      const a = S[i],
        b = S[i + 1];
      now.c.forEach((c, j) => (q ? c.lerp(tmpC.copy(a.c[j]).lerp(b.c[j], f), wet) : c.copy(a.c[j]).lerp(b.c[j], f)));
      for (const j of [0, 1]) now.k[j] = lerp(now.k[j], lerp(a.k[j], b.k[j], f), q ? wet : 1);
    });
    return now;
  };
  W.lightDirection = (out, t, gold, moon) => {
    if (moon) out.set(-0.5, 0.9, 0.5).normalize();
    else out.set(lerp(-0.85, 1.05, smooth(0.13, 0.52, t)), 0.74 + 0.4 * Math.sin(Math.PI * clamp((t - 0.1) / 0.36, 0, 1)) - 0.1 * gold, 0.5 - 0.2 * gold).normalize();
  };
  W.lightAt = (t) => ({
    gold: smooth(0.34, 0.47, t) * (1 - smooth(0.52, 0.64, t)),
    night: smooth(0.54, 0.74, t),
  });
  const PAL = [
    {
      g1: '#c9c86a',
      g2: '#a9b553',
      leaf: ['#f7a63a', '#ee7c35', '#dc4f34', '#f6c34a', '#e8923a'],
      core: 0.8,
      sand: '#f3dcae',
      shal: '#8fdcd2',
      deep: '#2f8fa8',
      fl: ['#ffb52e', '#f0705a', '#ffffff', '#c94f6a'],
      bit: '#ef8a35',
    },
    {
      g1: '#dfeaf2',
      g2: '#cfdfea',
      leaf: ['#eef5fb', '#dfeaf4', '#f7fbff', '#d3e2ee', '#e8f1f8'],
      core: 0.9,
      sand: '#e8e4dc',
      shal: '#a5dbe4',
      deep: '#4486a8',
      fl: ['#ffffff', '#ffd3dc', '#e8566f', '#ffffff'],
      bit: '#ffffff',
    },
    {
      g1: '#a4dc74',
      g2: '#7cc765',
      leaf: ['#ffc1d3', '#ffd6e2', '#ff9fbd', '#ffe6ee', '#ffb3c9'],
      core: 0.88,
      sand: '#f8e6c0',
      shal: '#9ceadd',
      deep: '#3ba7c0',
      fl: ['#ffffff', '#ff9fbd', '#ffe03d', '#b99af0'],
      bit: '#ffc1d3',
    },
    {
      g1: '#98d873',
      g2: '#6cc062',
      leaf: ['#6cc24f', '#4fae4e', '#8ad05a', '#3f9d55', '#62b84d'],
      core: 0.7,
      sand: '#fde9b6',
      shal: '#7eeadf',
      deep: '#1a8ec2',
      fl: ['#ffe03d', '#ff7f6a', '#ffffff', '#ff9fd0'],
      bit: '#ffffff',
    },
  ];
  const skyC = new THREE.Color(); // what the sky gives at this hour; indoors the lamps warm it
  let last = '';
  W.ecl = null; // eclipse.js: the moon before the sun
  // was: the weather of yesterday. day: of the season, for the moon: full on the last night, thin in the middle
  W.setEnv = ({ season, weather, t, was, day }) => {
    const E = W.ecl,
      dim = E ? E.k * 0.94 : 0,
      L = W.lightAt(t),
      dull = { rain: 0.62, snow: 0.3, wind: 0.1 }[weather] || 0,
      P = PAL[season];
    if (dim) L.night = Math.max(L.night, dim);
    const { gold, night } = L;
    W.night = night;
    W.gold = gold;
    const key = season + weather,
      after = was === 'rain' && !dim && weather !== 'rain' && weather !== 'snow' ? 1 : 0, // the morning after rain
      moonA = ((((day ?? DAYS_PER_SEASON - 1) + 1) % DAYS_PER_SEASON) / DAYS_PER_SEASON) * TAU;
    const c3 = (a, g, n, d = '#a9b8c4') =>
      col(a)
        .lerp(col(d), dull * 0.55)
        .lerp(col(g), gold)
        .lerp(col(n), night);
    const wet = { rain: 0.85, snow: 0.45, wind: 0.1 }[weather] || 0,
      {
        c: [high, mid, hz, cTop, cSide, cLow, sunC, above, below],
      } = paintLight(season, t, wet);
    let [kSun, kSky] = now.k;
    if (dim) {
      // the colours of midnight slide over those of noon, and all round the horizon it looks like evening
      const noon = [...now.c.map((c) => c.clone()), ...now.k];
      paintLight(season, 1, wet);
      now.c.forEach((c, j) => c.copy(noon[j].lerp(c, dim)));
      kSun = lerp(noon[9], now.k[0], dim);
      kSky = lerp(noon[10], now.k[1], dim);
      hz.lerp(tmpC.set('#f0a070'), dim * dim * 0.55);
      mid.lerp(tmpC.set('#8a6aa8'), dim * dim * 0.3);
    }
    W.ku.ecl.value.set(E?.x || 0, E?.y || 0, E?.on || 0, E?.tot || 0);
    W.ku.gem.value = E?.gem || 0;
    W.ku.dawn.value = (1 - smooth(.14, .32, t)) * (1 - wet) * (1 - dim);
    W.ku.a.value.copy(high);
    W.ku.m.value.copy(mid);
    W.ku.b.value.copy(hz);
    W.ku.sunC.value.copy(sunC).multiplyScalar(1 - wet * 0.7);
    // the sun you see sinks into the sea on the right at gold; the moon rises on the left
    const moon = !E && night > 0.6;
    W.ku.disc.value = (E ? 1 : moon ? smooth(0.6, 0.85, night) : 1 - smooth(0.4, 0.6, night)) * (wet > 0.4 ? 0 : 1);
    W.ku.stars.value = night * (1 - wet * 0.8);
    W.ku.star.value = wet < 0.2 && !E && !Plants.still ? 1 : 0;
    W.ku.air.value.set(after * (1 - smooth(0.26, 0.4, t)), weather === 'rain' ? 1 : weather === 'snow' ? 0.4 : 0, E ? 1 : Math.max(0.13, 0.5 + 0.5 * Math.cos(moonA)), moonA < Math.PI ? -1 : 1);
    if (moon) W.ku.sunD.value.set(0.065, lerp(-0.16, -0.055, smooth(0.6, 1, night)), -1).normalize();
    else W.ku.sunD.value.set(lerp(-0.5, 0.15, smooth(0.13, 0.46, t)), t < 0.46 ? lerp(0.5, -0.07, smooth(0.2, 0.46, t)) : lerp(-0.07, -0.26, smooth(0.46, 0.6, t)), -1).normalize();
    if (E?.on) W.ku.sunD.value.set(0.39, 0.45, -1).normalize();
    scene.fog.color.copy(hz);
    W.su.uFogC.value.copy(hz);
    W.su.uFoam.value.copy(c3('#ffffff', '#fff0d8', '#b9ccf2'));
    Sea.env(season, weather, L, dull, W.ku);
    W.su.uGlC.value.set(night > 0.5 ? '#cfdcff' : gold > 0.3 ? '#ffdf9a' : '#ffffff');
    W.cu.top.value.copy(cTop);
    W.cu.side.value.copy(cSide);
    W.cu.low.value.copy(cLow);
    // between sun and moon the light comes only from the sky, so nobody sees the shadows jump across
    const change = E ? 1 : Math.abs(night - 0.6) / 0.25;
    sun.color.copy(sunC);
    sun.intensity = kSun * lerp(0.12, 1, clamp(change, 0, 1));
    W.windowClear = (1 - wet) ** 2;
    W.clear = W.windowClear * clamp(change, 0, 1); // how much sun or moon comes through a window
    hemi.color.copy(above);
    skyC.copy(above);
    hemi.groundColor.copy(below);
    hemi.intensity = W.kSky = kSky;
    // low from the left in the morning, high at noon, low from the right at gold
    W.lightDirection(W.sunDir, t, gold, moon);
    U.uSunD.value.copy(W.sunDir);
    U.uSoft.value.copy(sunC).multiplyScalar(0.05 + 0.03 * kSun);
    U.uFace.value.copy(sunC).lerp(tmpC.set('#ffd2b0'), 0.25 + night * 0.6).multiplyScalar(lerp(0.1, 0.36, night) + gold * 0.06);
    U.uSat.value = lerp(1.06, 1.1, Math.max(night, wet));
    U.uRim.value.copy(sunC).lerp(above, 0.25 + night * 0.4);
    const early = (1 - smooth(0.16, 0.3, t)) * (weather === 'wind' ? 0.3 : 1);
    W.mu.a.value = Math.max(early * 0.62, wet * 0.3 * (1 - night * 0.5), smooth(0.5, 0.75, night) * 0.16) + after * early * 0.14;
    W.mu.tint.value.copy(hz).lerp(cTop, 0.5);
    air.visible = W.mu.a.value > 0.01;
    W.shu.a.value = Math.max(early * 0.9, gold * 0.95) * (1 - wet) ** 2;
    W.shu.tint.value.copy(sunC).multiplyScalar(0.34);
    W.shu.lean.value = clamp(W.sunDir.x / W.sunDir.y, -0.6, 0.6);
    W.shafts.visible = W.shu.a.value > 0.01;
    U.uSnow.value += (season === 1 ? 1 : 0) - U.uSnow.value;
    season === 0 ? U.uStrew.value.set(0.72, 0.27, 0.05, 0.4) : season === 2 ? U.uStrew.value.set(1, 0.55, 0.68, 0.22) : U.uStrew.value.set(0, 0, 0, 0);
    U.uWind.value = (weather === 'wind' ? 2.1 : 1) * (Plants.still ? 0.35 : 1);
    green.night(night);
    W.gu.uDrop.value = weather === 'rain' ? 1 : 0;
    W.gu.uWet.value = weather === 'rain' ? 1 : after * (1 - smooth(0.24, 0.46, t)) * 0.85; // puddles dry until noon
    W.gu.uGust.value = weather === 'wind' ? (1 - night) * 0.8 : 0;
    W.gu.uShine.value.copy(W.ku.b.value).multiplyScalar(lerp(0.8, 1.15, night));
    W.gu.uShineM.value.copy(W.ku.m.value).multiplyScalar(lerp(0.78, 1.7, night));
    W.gu.uGlint.value.copy(sunC).multiplyScalar(lerp(0.9, 0.5, night) * (weather === 'snow' ? 0.4 : 1));
    U.uFresh.value = season !== 1 ? 0 : weather === 'snow' ? 0.3 + 0.7 * smooth(0.13, 0.5, t) : was === 'snow' ? 0.7 - 0.45 * smooth(0.2, 0.5, t) : 0;
    MAT.win.color.copy(col('#8cc6d6').lerp(col('#ffc868'), Math.max(smooth(0.4, 0.58, t), weather === 'rain' ? 0.85 : 0))).multiplyScalar(1 + 0.16 * night);
    const lit = Math.max(night, gold * 0.3, weather === 'rain' ? 0.45 : 0);
    W.hu.a.value = lit * 0.8;
    U.uLamp.value.set('#ffb45e').multiplyScalar(lit * (season === 1 ? 0.95 : 1.25));
    W.lampK = lit * (season === 1 ? 0.95 : 1.25);
    for (const p of points) p.intensity = p.userData.k * Math.max(night, weather === 'rain' ? 0.35 : 0) * 0.65;
    if (W.lit !== W.lamps.length * 1000 + W.blocks.length) bakeNear();
    if (key !== last) {
      last = key;
      Paint.fall(season);
      W.gu.uG1.value.set(P.g1);
      W.gu.uG2.value.set(P.g2);
      W.gu.uSand.value.set(P.sand);
      green.season(season);
      W.capM.color.set(P.g1).lerp(col(P.g2), 0.5);
    }
    const u = W.pu,
      kind = weather === 'rain' ? 2 : weather === 'snow' ? 1 : season === 3 ? 3 : season === 1 ? 1 : 0;
    u.kind.value = kind;
    u.gusts.value = weather === 'wind' && !Plants.still ? 16 : 0;
    u.colr.value
      .set(kind === 2 ? '#c9d8f2' : kind === 3 ? '#f2ff8a' : P.bit)
      .multiplyScalar(kind === 0 ? lerp(1, 0.6, night) : 1);
    u.vel.value.set(
      ...(kind === 2 ? [-0.8, -13, 0] : kind === 1 ? [0.5, -1, 0.2] : weather === 'wind' ? [3, -1, 0.6] : [0.8, -0.8, 0.3]),
    );
    u.size.value = [0.2, 0.11, 0.62, 0.5][kind];
    u.op.value = kind === 3 ? night : kind === 2 ? 0.55 : 1;
    parts.geometry.setDrawRange(
      0,
      weather === 'rain' ? 620 : weather === 'snow' ? 380 : kind === 3 ? 70 : weather === 'wind' ? 110 : 46,
    );
  };
  /* ---------- set up and draw ---------- */
  const SOLID = new Float32Array([0, 0, 0, 1]);
  // Builds everything in small steps. The caller runs it with next() until it is done; what it yields now and then is how far it is, 0 to 1.
  W.load = function* (cv, o = {}) {
    R = W.R = new THREE.WebGLRenderer({
      canvas: cv,
      antialias: !Pace.fire,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: !!o.keep,
    });
    // as three.js sorts, but a twin (Whole) keeps the place of its material: of two things in one plane the same one wins
    const kin = (m) => m.asIf ?? m.id;
    R.setOpaqueSort((a, b) => a.groupOrder - b.groupOrder || a.renderOrder - b.renderOrder || kin(a.material) - kin(b.material) || a.z - b.z || a.id - b.id);
    R.shadowMap.enabled = !Pace.fire;
    R.shadowMap.type = THREE.PCFSoftShadowMap;
    U.uCutS.value = R.capabilities.isWebGL2 && R.getContext().getParameter(R.getContext().SAMPLES) > 1 ? 1 : 0;
    scene = W.scene = new THREE.Scene();
    scene.fog = new THREE.Fog('#fff', 36, 165);
    cam = W.cam = new THREE.PerspectiveCamera(50, 1, 0.3, 420);
    sun = new THREE.DirectionalLight('#fff', 2);
    sun.castShadow = !Pace.fire;
    sun.shadow.mapSize.set(768, 768); // coarser means softer edges; render() keeps them from crawling
    sun.shadow.bias = -0.0006;
    sun.shadow.normalBias = 0.05;
    sun.shadow.radius = 3;
    W.sunDir = new THREE.Vector3(0.5, 1, 0.6);
    hemi = new THREE.HemisphereLight('#fff', '#ccc', 1.8);
    scene.add(sun, sun.target, hemi);
    for (const [x, y, z, k, d] of [
      [0, 3.4, -4.5, 34, 15],
      [-0.6, 3.2, -7.3, 18, 9],
      [0, 3.6, 5, 6, 15], // goes with you: a little warmth, so that the ground stays cool
    ]) {
      const p = new THREE.PointLight('#ffb65c', 0, d, 1.5);
      p.position.set(x, y, z);
      p.userData.k = k;
      points.push(p);
      scene.add(p);
    }
    W.near = points[2];
    yield 0.02;
    yield* buildGround();
    Slim.hook(R, sun, ground); // slim.js
    yield 0.25;
    yield* Sea.build(W, { height, shoreZ, shoreAt, beachW, GLSL: GLSL_SHORE }); // sea.js
    yield 0.38;
    yield* buildSky();
    yield 0.46;
    const town = yield* buildTown();
    yield 0.58;
    buildWays(town);
    Projects.setTown({}); // before the plants, so that they leave room
    yield 0.64;
    yield* buildPlants();
    yield 0.84;
    Sea.oom((k, s) => {
      green.lone.scale.setScalar(s);
      return green.lone;
    });
    buildParticles();
    buildAir();
    W.own = {};
  };
  let pr = 1.75,
    fewer = false, // asked for, and done with the next picture: a new size empties the canvas, and nobody may see it empty
    anew = false;
  // sharp: pixels per CSS pixel. few: small, seldom shadows. pace.js chooses while the game runs.
  W.quality = (sharp, few) => {
    pr = sharp;
    fewer = few;
    anew = true;
  };
  const renew = () => {
    anew = false;
    if (fewer !== low) {
      low = fewer;
      const s = low ? 512 : 768;
      sun.shadow.mapSize.set(s, s);
      sun.shadow.map?.dispose();
      sun.shadow.map = null;
      n = 0; // the shadows at once, not a few pictures later
    }
    if (W.w) W.size(W.w, W.h);
  };
  W.size = (w = innerWidth || 390, h = innerHeight || 800) => {
    // Fire tablets can expose a full HD canvas. Keep the text at native resolution.
    const q = Math.min(devicePixelRatio || 1, pr, Pace.fire ? Math.min(pr, 1) * Math.sqrt(576000 / (w * h)) : Infinity);
    if (W.w === w && W.h === h && R.getPixelRatio() === q) return;
    // Setting ratio and size separately would allocate a canvas at the old aspect first.
    R.setDrawingBufferSize(w, h, q);
    cam.aspect = w / h;
    cam.updateProjectionMatrix();
    W.w = w;
    W.h = h;
    const px = (h * R.getPixelRatio() * cam.zoom) / (2 * Math.tan((cam.fov * Math.PI) / 360));
    W.hu.px.value = W.pu.px.value = W.su.uPx.value = px;
  };
  W.focus = new THREE.Vector3();
  W.look = new THREE.Vector3(0, 1, -7);
  const cp = new THREE.Vector3(0, 14, 18),
    cl = new THREE.Vector3(0, 1, -7),
    v3 = new THREE.Vector3();
  // Easing never quite arrives. The last tenth of a millimetre is taken at once: while the camera is really still, the graphics chip need not be told anything again
  const ease = (v, to, k) => {
    v3.set(to[0], to[1], to[2]);
    if (v.distanceToSquared(v3) < 1e-8) v.copy(v3);
    else v.lerp(v3, k);
  };
  // A new scene puts the goal somewhere else all at once. The camera then sets off gently: warm grows from 0 to 1 in about a third of a second.
  const goal = new THREE.Vector3();
  let warm = 1;
  W.aim = (pos, look, focus, snap, zoom = 1, offset = 0) => {
    let k = snap === true ? 1 : snap || 0.075; // 1 jumps, less eases
    if (Math.abs(goal.x - pos[0]) + Math.abs(goal.y - pos[1]) + Math.abs(goal.z - pos[2]) > 0.8) {
      warm = 0.04;
      // too far to glide: it would race through houses and trees. A cut instead, and the light comes up again.
      if (k < 1 && Math.hypot(cp.x - pos[0], cp.y - pos[1], cp.z - pos[2]) > 18) (k = 1), W.leap?.();
    }
    goal.set(pos[0], pos[1], pos[2]);
    if (k >= 1) warm = 1;
    else if (warm < 1) {
      warm = Math.min(1, warm - Math.log(1 - k) * 0.7);
      k *= warm * warm * (3 - 2 * warm);
    }
    // A greeting zooms gently with the walk camera. Framed scenes cut
    // under the curtain. Only clear our horizontal offset: Photo owns the
    // vertical shift that centres its viewfinder above the shutter.
    const across = cam.view?.enabled && cam.view.offsetX;
    if (k < 1 && !offset && !across && Math.abs(cam.zoom - zoom) > .0008)
      zoom = cam.zoom + (zoom - cam.zoom) * Math.min(1, k * 1.25);
    if (cam.zoom !== zoom || (offset ? !cam.view?.enabled || cam.view.fullWidth !== W.w ||
        cam.view.fullHeight !== W.h || across !== W.w * offset : across)) {
      cam.zoom = zoom;
      if (offset) cam.setViewOffset(W.w, W.h, W.w * offset, 0, W.w, W.h);
      else if (across) cam.clearViewOffset();
      else cam.updateProjectionMatrix();
      W.hu.px.value = W.pu.px.value = W.su.uPx.value = W.h * R.getPixelRatio() * zoom / (2 * Math.tan(cam.fov * Math.PI / 360));
    }
    ease(cp, pos, k);
    ease(cl, look, k);
    ease(W.focus, focus, k);
    if (snap) W.snap = 1;
  };
  const bend = (v) => {
    const x = v.x - U.uFocus.value.x,
      z = v.z - U.uFocus.value.z;
    v.y -= (x * x + z * z) * U.uBend.value;
    return v;
  };
  W.project = (x, y, z) => {
    bend(v3.set(x, y, z)).project(cam);
    return [((v3.x + 1) / 2) * W.w, ((1 - v3.y) / 2) * W.h, v3.z < 1];
  };
  const ray = new THREE.Raycaster();
  W.pick = (px, py) => {
    ray.setFromCamera(new THREE.Vector2((px / W.w) * 2 - 1, 1 - (py / W.h) * 2), cam);
    const o = ray.ray.origin,
      d = ray.ray.direction;
    for (let t = 2, p; t < 90; t += 0.25) {
      p = [o.x + d.x * t, o.y + d.y * t, o.z + d.z * t];
      const X = p[0] - U.uFocus.value.x,
        Z = p[2] - U.uFocus.value.z;
      if (p[1] + (X * X + Z * Z) * U.uBend.value < W.y(p[0], p[2])) {
        // go back over the last quarter step more finely
        for (let a = t - 0.25; a < t; a += 0.03) {
          const x = o.x + d.x * a,
            z = o.z + d.z * a,
            q = (x - U.uFocus.value.x) ** 2 + (z - U.uFocus.value.z) ** 2;
          if (o.y + d.y * a + q * U.uBend.value < W.y(x, z)) return [x, z, a];
        }
        return [p[0], p[2], t];
      }
    }
    return null;
  };
  // could something of this size be in the picture, judged by the last one?
  const seenBy = new THREE.Frustum(),
    seenM = new THREE.Matrix4(),
    ball = new THREE.Sphere();
  W.inView = (x, y, z, r) => {
    bend(ball.center.set(x, y, z));
    ball.radius = r;
    return seenBy.intersectsSphere(ball);
  };
  // how far from the camera a point looks
  W.away = (x, y, z) => bend(v3.set(x, y, z)).distanceTo(cam.position);
  // the building under a point of the screen: { id, t: distance, x, y, z }. Whatever is nearer than `skip` is see-through there.
  const lift = new THREE.Vector3(),
    hits = [];
  W.hitHouse = (px, py, skip = 0) => {
    ray.setFromCamera(new THREE.Vector2((px / W.w) * 2 - 1, 1 - (py / W.h) * 2), cam);
    const o = ray.ray.origin;
    lift.copy(o);
    let best = null;
    for (const id in PLACES) {
      const g = id === 'cafe' ? W.cafeHouse : W.houses?.[id];
      if (!g || !g.visible || g.userData.gone > 0.5) continue; // or gone, because it is right before the camera (Peek)
      // straighten the curved world for this one building
      o.y = lift.y + ((PLACES[id][0] - U.uFocus.value.x) ** 2 + (PLACES[id][1] - U.uFocus.value.z) ** 2) * U.uBend.value;
      hits.length = 0;
      g.traverse((m) => {
        if (m.isMesh && !m.isSkinnedMesh && !m.isInstancedMesh && m.visible && m.material.depthWrite !== false) m.raycast(ray, hits);
      });
      for (const q of hits) if (q.distance > skip && (!best || q.distance < best.t)) best = { id, t: q.distance, x: q.point.x, y: q.point.y, z: q.point.z };
    }
    return best;
  };
  // blocks in reach of each 4 m square, listed the first time somebody stands there
  const nearBy = new Map();
  let listed = null,
    listedN = 0;
  const blocksAt = (x, z) => {
    if (listed !== W.blocks || listedN !== W.blocks.length) {
      nearBy.clear();
      listed = W.blocks;
      listedN = listed.length;
    }
    const i = Math.floor(x / 4),
      j = Math.floor(z / 4),
      k = i * 1000 + j;
    let L = nearBy.get(k);
    if (!L) {
      const X = i * 4 + 2,
        Z = j * 4 + 2;
      L = listed.filter((b) => {
        const m = (b.length === 3 ? b[2] + 1 : 6.4) + 3.5; // 3.5: from the middle of the square to where a first push may lead
        return Math.abs(b[0] - X) < m && Math.abs(b[1] - Z) < m;
      });
      nearBy.set(k, L);
    }
    return L;
  };
  W.collide = (x, z, r = 0.32) => {
    if (Room.here(x)) return Room.collide(x, z);
    if (Nest.here(x)) return Nest.collide(x, z);
    if (Shops.here(x)) return Shops.collide(x, z);
    const L = blocksAt(x, z);
    if(W.plazaSnow){const [a,b]=W.plazaSnow,len=Math.hypot(x-a,z-b);if(len<r+.42){const angle=Math.atan2(z-b,x-a);x=a+(r+.42)*Math.cos(angle);z=b+(r+.42)*Math.sin(angle)}}
    for (let n = 0; n < 2; n++)
      for (let i = 0; i < L.length; i++) {
        const b = L[i];
        if (b.length === 3) {
          const dx = x - b[0],
            dz = z - b[1],
            L = Math.sqrt(dx * dx + dz * dz),
            m = b[2] + r;
          if (L < m && L > 0.001) {
            x = b[0] + (dx / L) * m;
            z = b[1] + (dz / L) * m;
          }
        } else {
          const a = b[0],
            c = b[1],
            w = b[2],
            d = b[3],
            ry = b[4],
            dx = x - a,
            dz = z - c;
          if (dx * dx + dz * dz > 40) continue;
          const s = Math.sin(ry),
            q = Math.cos(ry);
          let lx = dx * q - dz * s,
            lz = dx * s + dz * q;
          const px = w + r - Math.abs(lx),
            pz = d + r - Math.abs(lz);
          if (px > 0 && pz > 0) {
            px < pz ? (lx += Math.sign(lx) * px) : (lz += Math.sign(lz) * pz);
            x = a + lx * q + lz * s;
            z = c - lx * s + lz * q;
          }
        }
      }
    // terrace walls, the sea wall and the stream do not stop anybody: feet hop up and down, and wade. Paths still like stairs and bridges.
    // water: the pond is round, the stream is crossed on bridges
    const pd = lilyD(x, z) - r - 0.1;
    if (pd < 0) {
      const a = Math.atan2(z - POND[1], x - POND[0]);
      x -= Math.cos(a) * pd * 1.1;
      z -= Math.sin(a) * pd * 1.1;
    }
    x = clamp(x, -36, 76);
    z = clamp(z, -40, 17.8);
    if (onQuay(x, z)) return [x, z];
    if (!(W.own?.jetty && Math.abs(x + 9) < 0.9 && z < -16.5 && z > -26.3)) {
      const m = 0.7 - shoreD(x, z);
      if (m > 0) z += m * 1.1;
    } else x = clamp(x, -9.7, -8.3);
    return [x, z];
  };
  // standing in the stream?
  W.wet = (x, z) => {
    if (x < -21 || x > -6 || bridgeAt(x, z)) return false;
    for (let i = 1; i < STREAM.length; i++) {
      const a = STREAM[i - 1],
        b = STREAM[i],
        dx = b[0] - a[0],
        dz = b[1] - a[1],
        t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz), 0, 1);
      if ((a[0] + dx * t - x) ** 2 + (a[1] + dz * t - z) ** 2 < 1) return true;
    }
    return false;
  };
  W.stands = (x, z, e = 0.03) => {
    const [a, b] = W.collide(x, z);
    return Math.hypot(a - x, b - z) < e;
  };
  const UP = new THREE.Vector3(0, 1, 0),
    sx = new THREE.Vector3(),
    sy = new THREE.Vector3();
  let n = 0,
    t0 = 0;
  W.render = (t, drawItems) => {
    const itemTime = t;
    if (anew) renew();
    // sine waves turn coarse on phones when the time grows large: the clock of the pictures starts again whenever a new day covers the screen
    if (W.newTime) {
      W.newTime = false;
      if (t - t0 > 900) t0 = t;
    }
    U.uTime.value = t -= t0;
    U.uFocus.value.copy(W.focus);
    U.uBend.value = indoors ? 0 : 0.0019;
    U.uMoon.value.w = indoors ? 0 : 0.62 * W.night; // only out of doors
    hemi.intensity = W.kSky * (indoors ? 1 + 0.2 * W.night : 1); // every room has lamps of its own, so the garden may stay dark
    if (indoors) {
      lampMap(); // you may go straight from one room to another
      const shop = Shops.here(W.focus.x); // pale floors, and few lamps
      hemi.color.copy(skyC).lerp(tmpC.set('#ffd0a0'), (shop ? 0.3 : 0.12) * W.night);
      W.near.intensity = (shop ? 20 : 14) * Math.max(W.night, W.gold * 0.3);
      RoomLight.env(W);
      // lamps burn indoors by day too, and where they do not reach it is a little darker: that is what makes a room snug
      const cafe = Room.here(W.focus.x);
      U.uLamp.value.set('#ffb45e').multiplyScalar(Math.max(W.lampK, cafe ? 0.34 : 0.22));
      U.uDim.value.set(0.56, 0.47, 0.56, (cafe ? 1 : 0.5) * lerp(0.62, 0.66, W.night));
    } else {
      U.uLamp.value.set('#ffb45e').multiplyScalar(W.lampK);
      U.uDim.value.w = 0;
    }
    cam.position.copy(cp);
    cam.lookAt(cl);
    // Use this frame's camera even on a doorway cut, zoom or turn.
    cam.updateMatrixWorld();
    seenBy.setFromProjectionMatrix(seenM.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    drawItems?.(itemTime);
    const c = sun.shadow.camera,
      q = W.shadowR || 17;
    if (c.right !== q) {
      c.left = c.bottom = -q;
      c.right = c.top = q;
      c.far = 100;
      c.updateProjectionMatrix();
    }
    // move the shadow picture in whole pixels only, so its edges stay still while you walk
    const px = (2 * q) / sun.shadow.mapSize.x;
    sx.crossVectors(UP, W.sunDir).normalize();
    sy.crossVectors(W.sunDir, sx);
    const a = W.focus.dot(sx),
      b = W.focus.dot(sy);
    sun.target.position
      .copy(W.focus)
      .addScaledVector(sx, Math.round(a / px) * px - a)
      .addScaledVector(sy, Math.round(b / px) * px - b);
    sun.position.copy(sun.target.position).addScaledVector(W.sunDir, 45);
    sky.position.set(cam.position.x, 0, cam.position.z);
    if (indoors) sky.layers.set(Photo.on ? 0 : 2); // a photo may look out over the low side walls
    clouds.position.copy(cam.position);
    if (footN) {
      feet.count = footN;
      feet.instanceMatrix.needsUpdate = true;
      footN = 0;
    }
    // of the rooms only the one the camera is in: their gardens would be drawn along
    if (indoors) for (const r of [Room, Nest, Shops]) if (r.group) r.group.visible = Math.abs(r.OX - cp.x) < 150;
    // Rooms have their own coast. Resume the outdoor poses from the
    // current clock on exit, leaving the weather and game simulation running.
    if (!indoors || W.oom.rider || W.floats?.visible) Sea.pose(t);
    Drips.move(t, scene);
    if (!indoors) W.moveTown(t);
    Cafe.move(t);
    Room.move(t);
    Nest.move(t);
    Shops.move(t, Math.min(0.1, t - (W.shopT ?? t)));
    W.shopT = t;
    Dig.move(t);
    Detect.move(t, Math.min(0.1, t - (W.beepT ?? t)));
    W.beepT = t;
    green.see(cam, W.focus, q, low);
    R.shadowMap.autoUpdate = false;
    if (Slim.look(cam, W.focus, W.sunDir, U.uBend.value)) n = 0;
    if (!Pace.fire && (R.shadowMap.needsUpdate = n++ % (low ? 4 : 2) === 0)) {
      Slim.made();
      if (!indoors) green.cast();
    }
    Whole.on(scene, cam, R);
    try {
      R.render(scene, cam);
    } finally {
      Whole.off();
    }
    // a dot that is half gone must not let the page shine through the picture
    if (U.uCutS.value) {
      const gl = R.getContext();
      gl.colorMask(false, false, false, true);
      gl.clearBufferfv(gl.COLOR, 0, SOLID);
      gl.colorMask(true, true, true, true);
    }
  };
  // compile every shader before it is needed, also those of things that are hidden now
  W.ready = () => R.compileAsync(scene, cam);
  // after the graphics were lost and came back: all shadows and lamp maps once more
  W.redo = () => {
    R.shadowMap.needsUpdate = true;
    n = 0;
  };
  W.PLACES = PLACES;
  W.PATHS = PATHS;
  W.BRIDGE = BRIDGES[0];
  W.bridgeY = bridgeY;
  W.free = (x, z) => clear(x, z, 0.7);
  W.height = height;
  W.POND = POND;
  W.STREAM = STREAM;
  W.pondD = pondD;
  W.pathD = pathD;
  W.shoreD = shoreD;
  W.QUAY = QUAY;
  return W;
})();
