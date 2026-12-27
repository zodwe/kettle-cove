/* Now and then somebody nods off at the table after a good meal. Tap them, and you tuck a blanket round their shoulders; they sleep on for a while, wake up
   rested and like you all the better. Left alone they wake up by themselves. At most one a day.
     hold(c)   a guest has finished: true while they sleep   tuck(c)   you stand beside them with the blanket */
const Naps = (() => {
  const { ACTS, NOW: M, arm, env, hump } = Moves,
    { sin, cos, max, min, hypot, PI } = Math,
    ALONE = 20, // seconds until they wake up by themselves
    WARM = 9, // and so long with a blanket
    WAKE = 1.9,
    ROWS = 10,
    COLS = 32,
    OPEN = 0.095; // how far it stays open in front, on each side of the middle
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
    // Lift the folded edge with both hands, open it, lean in, then smooth a corner.
    const k = env(u, 0, 0.34, 1.62, 2.12),
      fling = hump(u, 0.28, 1.17),
      spread = env(u, 0.26, 0.77, 1.13, 1.72),
      lean = env(u, 0.56, 1.12, 1.51, 1.99),
      smoothEdge = hump(u, 1.29, 1.72);
    for (let i = 0; i < 2; i++) {
      const t = i ? smoothEdge : 0;
      arm(i, k, -1.18 - 0.82 * fling + 0.38 * lean + t * 0.22, 0.11 + 0.62 * spread, -0.65 + 0.49 * spread + 0.23 * lean);
    }
    M.bx += 0.27 * lean + smoothEdge * 0.04;
    M.hx += 0.15 * lean - 0.09 * fling;
    M.hz += 0.11 * k;
    M.sq -= 0.034 * lean;
    M.smile += 0.6 * k;
    M.joy += env(u, 1.44, 1.66, 1.88, 2.12);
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
      top = neck.y + (b.look === 'thimble' ? 0.075 : -min(0.18, R.tall * 0.075)), // up over Thimble's claws
      foot = min(top - 0.38, 0.49),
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
        const a = ((k / COLS) * 2 - 1) * (PI - OPEN - 0.21 * (1 - j / ROWS) ** 2),
          v = (s[j][max(0, k - 1)] + s[j][k] * 2 + s[j][min(COLS, k + 1)]) / 4,
          f = j / ROWS, front = max(0, -cos(a)),
          d = max(s[j][k], v, 0.29 + f * 0.11) + 0.055 + f * 0.042 * (1 + sin(k * 1.32)) + (j === 1 ? 0.045 : 0),
          edge = sin(a * 3.5) * 0.038 * f - 0.12 * front * (1 - f);
        P.push(cx + sin(a) * d, top + (foot - top) * f + edge + front * f * 0.1, cz - cos(a) * d + front * f * 0.12);
        uv.push(k / COLS, 1 - f);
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
  function quilt() {
    // A stitched cream binding and a bold check read at the ordinary cafe zoom.
    const cloth = Homeware.cloth(['#268e9c', '#ffdf87', '#ef786b', '#99d9c4']);
    return canvasTex(512, 256, (g) => {
      g.fillStyle = '#fff1c9';
      g.fillRect(0, 0, 512, 256);
      for (let i = 0; i < 2; i++) g.drawImage(cloth.image, 12 + i * 244, 18, 244, 220);
      g.strokeStyle = '#c26751';
      g.lineWidth = 3;
      g.setLineDash([7, 6]);
      g.strokeRect(6, 8, 500, 240);
    });
  }
  const hand = [new THREE.Vector3(), new THREE.Vector3()];
  function lay(b) {
    flat ||= patch(new THREE.MeshLambertMaterial({ map: quilt(), side: THREE.DoubleSide }), { soft: 1, rim: 0.3 });
    const geo = wrap(b), pos = geo.attributes.position;
    cover = new THREE.Group();
    const m = new THREE.Mesh(geo, flat);
    m.frustumCulled = false;
    m.castShadow = m.receiveShadow = true;
    cover.add(m);
    hand[0].set(0.45, 0.86, -0.35);
    hand[1].set(0.45, 0.86, 0.35);
    cover.rest = pos.array.slice();
    pos.setUsage(THREE.DynamicDrawUsage);
    b.R.g.add(cover);
  }
  // The leading edge follows the player's hands. The ends turn around the
  // shoulders one after the other, then the lower hem catches up under gravity.
  function unfold(b, t) {
    const geo = cover.children[0].geometry, pos = geo.attributes.position,
      P = cover.rest, y = now.giver, top = P[1];
    if (t > 2.02) {
      pos.array.set(P);
      cover.rest = null;
      now.giver = null;
    } else {
      if (t < 0.9 && y?.R.hands[0] && y.act === 'tuck') {
        for (let i = 0; i < 2; i++) {
          const palm = y.R.hands[i], v = hand[i].set(0, -0.20, 0);
          b.R.g.worldToLocal(palm.localToWorld(v));
        }
        if (!cover.from) cover.from = hand[0].x + hand[1].x > 0 ? 1 : -1;
      }
      const side = cover.from || 1,
        lift = smooth(0.02, 0.3, t), width = smooth(0.18, 0.72, t);
      for (let j = 0, n = 0; j <= ROWS; j++) {
        const v = j / ROWS, d = 0.24 * v;
        for (let k = 0; k <= COLS; k++, n++) {
          const u = k / COLS, a = 2 * u - 1, edge = Math.abs(a),
            q = n * 3, x = P[q], h = P[q + 1], z = P[q + 2],
            // Folds travel down and outwards. The corners reach the lap last.
            free = smooth(0.15 + d, 0.74 + d, t),
            lag = d + 0.12 * edge + 0.105 * a * side,
            fall = smooth(0.42 + lag, 1.41 + lag, t),
            bounce = hump(t, 1.38 + lag, 1.59 + lag) * 0.03,
            billow = sin(PI * v) * (1 - fall) * 0.14,
            ripple = sin(3 * PI * a + t * 5 - v * 2.2) * (1 - fall) * 0.04 * v;
          const left = hand[side > 0 ? 1 : 0], right = hand[side > 0 ? 0 : 1],
            fx = left.x + (right.x - left.x) * u,
            fy = left.y + (right.y - left.y) * u - (0.07 + 0.29 * lift) * v,
            fz = left.z + (right.z - left.z) * u + 0.05 * sin(v * 3 * PI);
          const arc = a * (1.38 + fall * 1.49),
            ax = sin(arc) * (0.7 + 0.28 * width + 0.12 * v) + side * (1 - width) * 0.5,
            ay = top + 0.58 - 0.74 * v - 0.09 * a * side + ripple,
            az = 0.12 - cos(arc) * (0.89 + billow) + 0.16 * v;
          pos.setXYZ(n,
            lerp(fx, lerp(ax, x, fall), free),
            lerp(fy, lerp(ay, h, fall), free) + bounce,
            lerp(fz, lerp(az, z, fall), free));
        }
      }
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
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
    tuck(c, giver) {
      if (now?.c !== c || now.st !== 'sleep' || now.warm) return false;
      now.warm = 0.001;
      now.giver = giver;
      gesture(c.b, 'doze', 99);
      c.b.actT = 5; // no start any more: fast asleep
      return true;
    },
    // is this one asleep without a blanket?
    cold: (c) => now?.c === c && now.st === 'sleep' && !now.warm && now.t > 3,
    clear() {
      lift();
      if (now) now.c.doze = 0;
      now = null;
    },
    // The chance to tuck someone in belongs to service time, even if
    // the room is redrawn behind a menu or a story.
    advance(dt, folk) {
      if (!now) return;
      const { c } = now,
        b = c.b;
      if (!folk.includes(c) || !b.sit) return this.clear();
      now.t += dt;
      if (now.st === 'sleep') {
        if (now.t > 3.6 && G.z && (!now.warm || now.warm < 0.9 || now.warm > 3.1)) G.z(b);
        if (now.warm) now.warm += dt;
        if (b.act !== 'doze') gesture(b, 'doze', 99), (b.actT = 5);
        if (now.warm > WARM || (!now.warm && now.t > ALONE)) {
          now.st = 'wake';
          now.t = 0;
          gesture(b, 'wakeup', WAKE);
          G.woke(c, !!now.warm);
        }
      } else if (now.t > WAKE) this.clear();
    },
    // Sample the blanket only after the cook and guest are posed.
    tick() {
      if (!now) return;
      const b = now.c.b;
      if (!cover && now.st === 'sleep' && now.warm > 0.08) lay(b);
      if (cover) {
        if (cover.rest) unfold(b, now.warm - 0.08);
        const w = now.st === 'wake' ? smooth(0.27, 0.97, now.t) : 0,
          breath = sin(b.actT * 1.5) * 0.009;
        cover.position.set(0, breath - w * 0.24, -0.16 * w);
        cover.scale.set(1 + breath - w * 0.13, 1 - w * 0.65, 1 + breath - w * 0.1);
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
