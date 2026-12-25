/* Now and then somebody nods off at the table after a good meal. Tap them, and you tuck a blanket round their shoulders; they sleep on for a while, wake up
   rested and like you all the better. Left alone they wake up by themselves. At most one a day.
     hold(c)   a guest has finished: true while they sleep   tuck(c)   you stand beside them with the blanket */
const Naps = (() => {
  const { ACTS, NOW: M, arm, env, hump } = Moves,
    { sin, cos, max, min, hypot, PI } = Math,
    ALONE = 20, // seconds until they wake up by themselves
    WARM = 9, // and so long with a blanket
    WAKE = 1.9,
    ROWS = 7,
    COLS = 26,
    OPEN = 0.62; // how far it stays open in front, on each side of the middle
  let G = null, // from game.js: { calm, day, ok, begun, tucked, bye }
    did = -1,
    now = null, // { c, t, warm: seconds with the blanket, st: 'nod' | 'sleep' | 'wake' }
    cover = null,
    flat = null;

  ACTS.doze = (u) => {
    // the head sinks, jerks up once, looks round, and sinks for good
    const n = env(u, 0.4, 1.5, 1.72, 1.85),
      d = smooth(2.7, 4, u),
      b = sin(u * 1.5);
    M.shut += (n > 0.35 && u < 1.8) || u > 3 ? 1 : 0;
    M.hx += n * 0.42 + d * (0.36 + b * 0.025) - hump(u, 1.72, 2.1) * 0.12;
    M.hz += n * 0.1 + d * 0.2;
    M.hy += (hump(u, 1.95, 2.3) - hump(u, 2.25, 2.65)) * 0.4;
    M.big = max(M.big, env(u, 1.75, 1.85, 2.3, 2.6));
    M.bx += d * 0.05;
    M.sq += b * 0.018 * d;
    M.smile += 0.3 * d;
    arm(0, d, -0.75, -0.3, -1.2);
    arm(1, d, -0.75, -0.3, -1.2);
  };
  ACTS.wakeup = (u) => {
    // a stretch, a blink, and very rested
    const k = env(u, 0.1, 0.55, 0.95, 1.25);
    M.shut += u < 0.95 ? 1 : 0;
    arm(0, k, -2.5, 0.5, -0.4);
    arm(1, k, -2.5, 0.5, -0.4);
    M.open += k * 0.9;
    M.hx -= k * 0.2;
    M.sq += k * 0.07;
    M.joy += u > 1.25 ? 1 : 0;
    M.y += hump(u, 1.25, 1.5) * 0.04;
  };
  ACTS.tuck = (u) => {
    const k = env(u, 0, 0.25, 0.95, 1.25),
      v = smooth(0.25, 0.6, u);
    arm(0, k, -1.75 + v * 0.75, 0.3, -0.25);
    arm(1, k, -1.75 + v * 0.75, 0.3, -0.25);
    M.bx += 0.2 * k * v;
    M.hz += 0.14 * k;
    M.smile += 0.5 * k;
    M.joy += u > 0.95 ? 1 : 0;
  };

  /* ---------- the blanket ---------- */
  const p3 = new THREE.Vector3();
  // It is laid round whoever sits there: how far they reach in every direction, from the neck down to the seat
  function wrap(b) {
    const R = b.R,
      m = R.mesh,
      A = m.geometry.attributes,
      N = m.skeleton.bones,
      up = new Set();
    R.head.traverse((o) => up.add(N.indexOf(o)));
    R.g.updateMatrixWorld(true);
    const inv = R.g.matrixWorld.clone().invert(),
      pts = [];
    for (let i = 0; i < A.position.count; i++) {
      let h = 0;
      for (let j = 0; j < 4; j++) if (up.has(A.skinIndex.getComponent(i, j))) h += A.skinWeight.getComponent(i, j);
      if (h > 0.4) continue;
      p3.fromBufferAttribute(A.position, i);
      m.applyBoneTransform(i, p3);
      p3.applyMatrix4(m.matrixWorld).applyMatrix4(inv);
      if (p3.y > 0.2) pts.push(p3.x, p3.y, p3.z);
    }
    const neck = p3.setFromMatrixPosition(R.head.matrixWorld).applyMatrix4(inv),
      cx = neck.x,
      cz = neck.z - 0.03,
      top = neck.y - 0.01,
      foot = min(top - 0.3, 0.46),
      r = Array.from({ length: ROWS + 1 }, () => new Float32Array(COLS + 1).fill(0));
    const row = (y) => ((top - y) / (top - foot)) * ROWS;
    for (let i = 0; i < pts.length; i += 3) {
      const a = Math.atan2(pts[i] - cx, -(pts[i + 2] - cz)), // 0 is behind them
        q = ((a / (PI - OPEN) + 1) / 2) * COLS,
        d = min(0.95, hypot(pts[i] - cx, pts[i + 2] - cz)),
        y = row(pts[i + 1]);
      if (q < -0.5 || q > COLS + 0.5) continue;
      for (const j of [Math.floor(y), Math.ceil(y)]) for (const k of [Math.floor(q), Math.ceil(q)]) if (j >= 0 && j <= ROWS && k >= 0 && k <= COLS) r[j][k] = max(r[j][k], d);
    }
    // cloth does not follow every fold: it lies on what sticks out, and hangs from there
    const s = r.map((L, j) => L.map((_, k) => {
      let v = 0.16;
      for (let a = -2; a <= 2; a++) v = max(v, (L[clamp(k + a, 0, COLS)] || 0) - Math.abs(a) * 0.035);
      return v;
    }));
    for (let j = 1; j <= ROWS; j++) for (let k = 0; k <= COLS; k++) s[j][k] = max(s[j][k], s[j - 1][k] + (j < 3 ? 0.012 : 0));
    const P = [],
      uv = [],
      ix = [];
    for (let j = 0; j <= ROWS; j++)
      for (let k = 0; k <= COLS; k++) {
        const a = ((k / COLS) * 2 - 1) * (PI - OPEN),
          v = (s[j][max(0, k - 1)] + s[j][k] * 2 + s[j][min(COLS, k + 1)]) / 4,
          d = max(s[j][k], v) + 0.035 + (j / ROWS) * 0.03 * (1 + sin(k * 1.7));
        P.push(cx + sin(a) * d, top + (foot - top) * (j / ROWS), cz - cos(a) * d);
        uv.push((k / COLS) * 1.5, 1 - (j / ROWS) * 0.75);
        const i = j * (COLS + 1) + k;
        if (j < ROWS && k < COLS) ix.push(i, i + 1, i + COLS + 1, i + 1, i + COLS + 2, i + COLS + 1);
      }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(ix);
    g.computeVertexNormals();
    return g;
  }
  function lay(b) {
    flat ||= [[THREE.BackSide, { color: '#fff3dc' }], [THREE.FrontSide, { map: Homeware.cloth(['#7fb7c0', '#fff3dc', '#ff9f8a', '#ffd98a']) }]].map(([side, look]) => patch(new THREE.MeshLambertMaterial({ ...look, side }), { soft: 1, rim: 0.3 }));
    if (flat[1].map) flat[1].map.wrapS = flat[1].map.wrapT = THREE.RepeatWrapping;
    const geo = wrap(b);
    cover = new THREE.Group();
    for (const m of flat) {
      const q = new THREE.Mesh(geo, m);
      q.frustumCulled = false;
      q.receiveShadow = true;
      cover.add(q);
    }
    cover.t = 0;
    b.R.g.add(cover);
  }
  function lift() {
    if (!cover) return;
    cover.children[0].geometry.dispose();
    cover.removeFromParent();
    cover = null;
  }

  return {
    init: (g) => (G = g),
    // somebody has eaten up. day: which day it is
    hold(c) {
      if (now?.c === c) return true;
      if (c.rested || now || !G || G.calm || did === G.day() || !G.ok(c)) return false;
      c.rested = 1; // asked once
      if (Math.random() > 0.07) return false;
      did = G.day();
      now = { c, t: 0, warm: 0, st: 'sleep' };
      c.doze = 1;
      c.b.gaze = 0;
      gesture(c.b, 'doze', 99);
      G.begun(c);
      return true;
    },
    tuck(c) {
      if (now?.c !== c || now.st !== 'sleep' || now.warm) return false;
      now.warm = 0.001;
      gesture(c.b, 'doze', 99);
      c.b.actT = 5; // no start any more: fast asleep
      return true;
    },
    // is this one asleep without a blanket?
    cold: (c) => now?.c === c && now.st === 'sleep' && !now.warm && now.t > 3,
    tick(dt, folk) {
      if (!now) return;
      const { c } = now,
        b = c.b;
      now.t += dt;
      if (!folk.includes(c) || !b.sit) return lift(), (c.doze = 0), (now = null);
      if (now.st === 'sleep') {
        if (now.t > 3.6 && G.z) G.z(b);
        if (now.warm) {
          now.warm += dt;
          if (!cover && now.warm > 0.35) lay(b);
        }
        if (b.act !== 'doze') gesture(b, 'doze', 99), (b.actT = 5);
        if (now.warm > WARM || (!now.warm && now.t > ALONE)) {
          now.st = 'wake';
          now.t = 0;
          gesture(b, 'wakeup', WAKE);
          G.woke(c, !!now.warm);
        }
      } else if (now.t > WAKE) {
        c.doze = 0;
        now = null;
        lift();
        return;
      }
      if (cover) {
        // it comes down softly, breathes with them, and slips off when they stretch
        cover.t += dt;
        const f = 1 - smooth(0, 0.45, cover.t),
          w = now.st === 'wake' ? smooth(0.35, 0.8, now.t) : 0;
        cover.position.set(0, f * 0.5 - w * 0.42, -0.22 * w);
        const s = 1 + f * 0.25 + sin(b.actT * 1.5) * 0.008 - w * 0.15;
        cover.scale.set(s, 1 - w * 0.65, s);
        if (w === 1) lift();
      }
    },
    // for the tests: this one, now
    now: (c) => {
      did = G.day();
      now = { c, t: 0, warm: 0, st: 'sleep' };
      c.rested = c.doze = 1;
      gesture(c.b, 'doze', 99);
    },
    get on() {
      return now;
    },
    get cover() {
      return cover;
    },
  };
})();
