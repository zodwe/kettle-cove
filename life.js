/* The town's small habits: what every resident does all day, how they notice you and each other, and the little animals.
   game.js calls Life.arrive() when people appear and Life.tick() every frame. Everything drawn here is two draw calls: `put` (solid) and `spark` (soft). */
const Life = (() => {
  const SCOPE = [27.4, -24.3]; // the telescope near the lighthouse. Anybody may use it at night, once the astronomer has come (scoped)
  let scoped = true;
  const { ACTS, NOW: M, arm, env, hump } = Moves;
  let E = null, // what the game tells us each frame: you, pals, night, rain, snow, season, eve, free, fish, dt, t
    t = 0,
    dt = 0,
    focus = { x: 0, z: 0 };
  const far = (a, b) => Math.hypot(a.x - b.x, a.z - b.z),
    turn = (a, b) => Math.atan2(b.x - a.x, b.z - a.z),
    pick = (a) => a[(Math.random() * a.length) | 0],
    near = (x, z, r = 24) => Math.abs(x - focus.x) < r && z - focus.z < 9 && z - focus.z > -r - 6;

  /* ---------- movements only the town uses (see ACT in models.js) ---------- */
  Object.assign(ACTS, {
    rain(u) {
      // arms out, a contented little shower
      M.p2 += 1;
      M.y += 0.1 + Math.sin(u * 2.4) * 0.06;
      M.rz += Math.sin(u * 1.7) * 0.08;
      M.a0z += 0.5;
      M.joy += Math.sin(u * 0.8) > -0.2 ? 1 : 0;
      M.hx += 0.16;
    },
    hammer(u) {
      const f = (u * 1.5) % 1,
        up = ease2(0, 0.55, f) * (1 - ease2(0.62, 0.74, f)),
        rest = u % 7 > 5.2 ? 1 : 0; // every few blows: is it straight?
      arm(1, 1, lerp(-0.75 - up * 1.5, -0.6, rest), 0.05, -0.55 - up * 0.5);
      arm(0, 1, -0.75, -0.05, -0.5);
      M.bx += rest ? 0.28 : 0.2 - up * 0.2;
      M.hx += 0.2;
      M.hz += rest * 0.3;
      M.sq -= hump(f, 0.68, 0.95) * 0.05 * (1 - rest);
    },
    saw(u) {
      const s = Math.sin(u * 7);
      arm(1, 1, -0.8 + s * 0.32, 0.02, -0.55 - s * 0.3);
      arm(0, 1, -0.75, 0.1, -0.3);
      M.bx += 0.24 + s * 0.05;
      M.by += s * 0.1;
      M.z += s * 0.035;
      M.hx += 0.12;
      M.g0 -= 0.25;
      M.g1 += 0.25;
    },
    polish(u) {
      const w = Math.floor(u / 2.2) % 3; // three patches in turn, and a puff of breath between them
      arm(1, 1, -1.35 - w * 0.22 + Math.sin(u * 9) * 0.2, 0.05 + Math.cos(u * 9) * 0.28, -0.35);
      M.by += (w - 1) * 0.16;
      M.bz += Math.sin(u * 9) * 0.03;
      M.bx += 0.08;
      M.p1 += hump(u % 2.2, 1.6, 2.2);
      M.joy += u % 6.6 > 5.4 ? 1 : 0;
    },
    knock(u) {
      const k = env(u, 0.1, 0.3, 1.1, 1.3);
      arm(1, k, -1.4 + (u < 1.1 ? Math.sin(u * 22) * 0.22 : 0), 0.05, -0.6);
      M.bx += k * 0.12;
      M.sq -= hump(u, 1.4, 1.65) * 0.08;
      M.y += hump(u, 1.6, 2) * 0.12;
      M.joy += env(u, 1.5, 1.6, 2.6, 2.7);
    },
    count(u) {
      // on the fingers, and again from the start
      const n = Math.floor(u * 2),
        f = (u * 2) % 1;
      arm(0, 1, -1.35, 0.02, -0.75);
      arm(1, 1, -1.2 + hump(f, 0, 0.5) * 0.35, 0.0, -0.85);
      M.hx += 0.22 - (n % 6 === 5 ? 0.6 : 0) + hump(f, 0, 0.5) * 0.1;
      M.hz += (n % 2 ? 0.12 : -0.12) * 0.7;
      M.open += n % 2 ? 0.5 : 0.1;
      M.brow += n % 6 === 5 ? 1 : 0;
    },
    peer(u) {
      // one eye shut, up on the toes, slowly round the horizon
      arm(0, 1, -1.5, 0.05, -0.35);
      arm(1, 1, -1.5, 0.05, -0.35);
      M.e0 -= 0.92;
      M.bx += 0.14;
      M.hx += 0.04;
      M.y += Math.max(0, Math.sin(u * 0.9)) * 0.06;
      M.by += Math.sin(u * 0.5) * 0.1;
      M.tailx += Math.sin(u * 4) * 0.3;
      M.open += Math.sin(u * 0.7) > 0.6 ? 0.8 : 0;
    },
    tuck(u) {
      // gone; and after a while, one look
      const p = u > 2.2 ? Math.max(0, Math.sin((u - 2.2) * 1.7)) : 0;
      M.p3 += ease2(0, 0.14, u);
      M.p2 += u < 1.6 ? Math.sin(u * 38) * 0.06 : 0;
      M.p1 += p * 0.5;
      M.hu += p * 0.55;
      M.hy += Math.sin(u * 2.6) * 0.7 * p;
      M.big = Math.max(M.big, p);
      M.still = 1;
    },
    shiver(u) {
      M.x += Math.sin(u * 44) * 0.012;
      M.sq -= 0.05;
      arm(0, 1, -0.95, -0.3, -1.35);
      arm(1, 1, -0.95, -0.3, -1.35);
      M.browz += 0.3;
      M.shut += u % 1.6 > 1.1 ? 1 : 0;
      M.ear0 += 0.4;
      M.ear1 += 0.4;
    },
    hold(u) {
      // an umbrella in one hand
      arm(1, 1, -0.95, 0.12, -1.3);
    },
  });
  function ease2(a, b, x) {
    return smooth(a, b, x);
  }

  /* ---------- solid small things: one skinned mesh, one bone for each thing, positions written afresh every frame ---------- */
  const PIECES = {}, // name -> { first bone, how many }
    seen = [], // the frame in which a bone was last used
    m4 = new THREE.Matrix4(),
    q4 = new THREE.Quaternion(),
    e3 = new THREE.Euler(0, 0, 0, 'YXZ'),
    p3 = new THREE.Vector3(),
    s3 = new THREE.Vector3();
  let bones = null,
    solid = null,
    skel = null,
    now = 1;
  function put(name, i, x, y, z, ry = 0, s = 1, rx = 0, rz = 0, sy = s) {
    const P = PIECES[name];
    if (i >= P.n) return;
    i += P.at;
    seen[i] = now;
    m4.compose(p3.set(x, y, z), q4.setFromEuler(e3.set(rx, ry, rz)), s3.set(s, sy, s)).toArray(bones, i * 16);
  }
  // the same, but hanging from another thing: ox, oy, oz are measured in the space of (x, y, z, ry)
  function hang(name, i, x, y, z, ry, ox, oy, oz, s = 1, rx = 0, rz = 0, dry = 0) {
    const c = Math.cos(ry),
      n = Math.sin(ry);
    put(name, i, x + ox * c + oz * n, y + oy, z - ox * n + oz * c, ry + dry, s, rx, rz);
  }
  // things made of parts: `frame` says where the whole stands, `limb` puts one part in it, `link` adds the next piece of a chain (a tail) to the one before
  const f4 = new THREE.Matrix4(),
    c4 = new THREE.Matrix4();
  function frame(x, y, z, ry, s = 1, rx = 0, rz = 0) {
    f4.compose(p3.set(x, y, z), q4.setFromEuler(e3.set(rx, ry, rz)), s3.set(s, s, s));
  }
  function limb(name, i, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
    i += PIECES[name].at;
    seen[i] = now;
    m4.compose(p3.set(x, y, z), q4.setFromEuler(e3.set(rx, ry, rz)), s3.set(sx, sy, sz)).premultiply(f4).toArray(bones, i * 16);
  }
  function link(name, i, x, y, z, rx, ry) {
    m4.compose(p3.set(x, y, z), q4.setFromEuler(e3.set(rx, ry, 0)), s3.set(1, 1, 1));
    if (i) c4.multiply(m4);
    else c4.multiplyMatrices(f4, m4);
    i += PIECES[name].at;
    seen[i] = now;
    c4.toArray(bones, i * 16);
  }
  const GULLS = 5,
    CRABS = 4,
    FLIES = 6,
    BROLLY = ['#e8566f', '#ffcf4a', '#57b0c0', '#8f7bc8', '#7cc06a', '#ff9a6b'];
  function build() {
    const B = { p: [], n: [], c: [], t: [], s: [], i: [] };
    let count = 0;
    const piece = (name, n, paint) => {
      PIECES[name] = { at: count, n };
      for (let j = 0; j < n; j++, count++) {
        const k = new Kit();
        k.b8 = (c, p, s, r) => k.add(GEO.sph(6, 4), c, p, s, r);
        k.rod = (c, p, rad, h, r, top = 1) => k.add(GEO.cyl(top, 6), c, p, [rad, h, rad], r || undefined);
        k.bx = (c, p, w, h, d, r) => k.add(GEO.box(w, h, d, Math.min(w, h, d) * 0.3, 1), c, p, 1, r);
        k.eye = (x, y, z, r = 0.022) => k.add(GEO.sph(4, 3), '#2e2838', [x, y, z], r, [0, 0, 0], 'lit', 0);
        paint(k, j);
        for (const key in k.b) {
          const q = k.b[key],
            base = B.p.length / 3;
          for (const v of q.p) B.p.push(v);
          for (const v of q.n) B.n.push(v);
          for (const v of q.c) B.c.push(v);
          for (const v of q.t) B.t.push(v);
          for (let v = 0; v < q.p.length / 3; v++) B.s.push(count, 0, 0, 0);
          for (const v of q.i) B.i.push(base + v);
        }
      }
    };
    /* things people use */
    piece('letter', 2, (k) => {
      k.bx('#fffaf0', [0, 0, 0], 0.4, 0.27, 0.035);
      k.bx('#e9dcc2', [-0.09, 0.05, 0.019], 0.25, 0.012, 0.012, [0, 0, -0.55]);
      k.bx('#e9dcc2', [0.09, 0.05, 0.019], 0.25, 0.012, 0.012, [0, 0, 0.55]);
      k.b8('#e8566f', [0, -0.01, 0.024], [0.04, 0.04, 0.016]);
    });
    piece('shell', 9, (k, j) => {
      const c = ['#ffc4ce', '#ffe3b8', '#c9e6f2'][j % 3];
      k.b8(c, [0, 0.07, 0], [0.17, 0.09, 0.15]);
      for (let i = -1; i < 2; i++) k.add(GEO.sph(5, 3), mixc(c, '#ffffff', 0.45), [i * 0.085, 0.12, -0.02], [0.03, 0.055, 0.12], [0, i * 0.35, 0]);
    });
    piece('bucket', 1, (k) => {
      k.rod('#5fa8c8', [0, 0.17, 0], 0.17, 0.34, 0, 1.25);
      k.add(GEO.cyl(1, 8), '#eaf8ff', [0, 0.35, 0], [0.19, 0.03, 0.19]);
      for (let i = 0; i < 4; i++) k.b8('#ffffff', [Math.cos(i * 1.7) * 0.1, 0.38, Math.sin(i * 1.7) * 0.1], 0.075);
    });
    piece('cloth', 1, (k) => {
      k.b8('#ffe08a', [0, 0, 0], [0.13, 0.13, 0.05]);
      k.b8('#fff3c8', [0.05, -0.08, 0.02], [0.09, 0.08, 0.04]);
    });
    piece('stand', 1, (k) => {
      // telescope on three legs, and an apple box to climb on
      for (let i = 0; i < 3; i++) k.rod('#8a5a3c', [Math.sin(i * 2.09) * 0.2, 0.68, Math.cos(i * 2.09) * 0.2], 0.03, 1.42, [Math.cos(i * 2.09) * -0.28, 0, Math.sin(i * 2.09) * 0.28]);
      k.push(0, 1.45, 0, 0, 1, -0.16);
      k.rod('#d9a441', [0, 0, 0.12], 0.1, 0.62, [Math.PI / 2, 0, 0], 1);
      k.rod('#26838b', [0, 0, 0.52], 0.13, 0.36, [Math.PI / 2, 0, 0], 1);
      k.rod('#8a5a3c', [0, 0, -0.26], 0.06, 0.2, [Math.PI / 2, 0, 0], 1);
      k.pop();
      k.bx('#c08a56', [0, 0.17, -0.72], 0.72, 0.34, 0.5);
      k.bx('#8a5a3c', [0, 0.1, -0.46], 0.74, 0.07, 0.04);
      k.bx('#8a5a3c', [0, 0.25, -0.46], 0.74, 0.07, 0.04);
    });
    piece('trestle', 1, (k) => {
      for (const x of [-0.5, 0.5]) {
        for (const z of [-1, 1]) k.bx('#a5713f', [x, 0.3, z * 0.17], 0.08, 0.66, 0.08, [z * -0.42, 0, 0]);
        k.bx('#a5713f', [x, 0.58, 0], 0.1, 0.09, 0.26);
      }
      k.bx('#e3b679', [0.05, 0.67, 0], 1.7, 0.08, 0.3);
      for (const [x, z] of [[-0.3, 0.5], [0.1, 0.62], [0.42, 0.45]]) k.b8('#f0cf98', [x, 0.03, z], [0.13, 0.04, 0.09]);
    });
    piece('hammer', 1, (k) => {
      k.rod('#8a5a3c', [0, 0.12, 0], 0.03, 0.5);
      k.bx('#8d99a8', [0, 0.38, 0.03], 0.13, 0.13, 0.3);
    });
    piece('saw', 1, (k) => {
      k.bx('#c9563c', [0, 0, 0], 0.06, 0.18, 0.17);
      k.bx('#d5dde4', [0, -0.03, 0.36], 0.025, 0.15, 0.62, [0.08, 0, 0]);
    });
    piece('plank', 1, (k) => k.bx('#e3b679', [0, 0, 0], 1.7, 0.09, 0.28));
    piece('case', 1, (k) => {
      // Marlo's open box: a few coins, a flower, high hopes
      k.bx('#7a3f38', [0, 0.09, 0], 0.8, 0.18, 0.46);
      k.bx('#e8a0a8', [0, 0.17, 0], 0.7, 0.05, 0.37);
      k.bx('#7a3f38', [0, 0.33, -0.3], 0.8, 0.1, 0.46, [1.15, 0, 0]);
      for (const [x, z] of [[-0.2, 0.05], [0.05, -0.08], [0.2, 0.08]]) k.add(GEO.cyl(1, 8), '#ffcf4a', [x, 0.21, z], [0.07, 0.03, 0.07]);
    });
    piece('brolly', BROLLY.length, (k, j) => {
      const c = BROLLY[j];
      k.rod('#8a5a3c', [0, 0.55, 0], 0.024, 1.5);
      const dome = G3('dome', () => new THREE.SphereGeometry(1, 10, 4, 0, TAU, 0, 1.32));
      k.add(dome, c, [0, 0.98, 0], [0.8, 0.42, 0.8]);
      k.add(G3('dome2', () => new THREE.SphereGeometry(1, 10, 2, 0, TAU, 0, 1.32)), mixc(c, '#ffffff', 0.55), [0, 1.17, 0], [0.42, 0.25, 0.42]);
      k.b8('#8a5a3c', [0, 1.45, 0], [0.04, 0.07, 0.04]);
    });
    piece('bloom', 12, (k, j) => {
      const c = ['#ff9fbd', '#ffe27a', '#b99af0', '#ff8b6f'][j % 4];
      k.add(GEO.cyl(1, 4), '#5da552', [0, 0.24, 0], [0.024, 0.48, 0.024]);
      k.add(GEO.sph(4, 3), '#6fb85c', [0.09, 0.14, 0], [0.12, 0.035, 0.06], [0, 0, 0.5]);
      k.add(GEO.sph(4, 3), '#6fb85c', [-0.09, 0.2, 0], [0.11, 0.035, 0.06], [0, 0, -0.5]);
      k.push(0, 0.5, 0, 0, 1, 0.55);
      for (let i = 0; i < 6; i++) k.add(GEO.sph(5, 3), c, [Math.cos(i * 1.047) * 0.11, 0, Math.sin(i * 1.047) * 0.11], [0.085, 0.03, 0.065], [0, -i * 1.047, 0]);
      k.add(GEO.sph(5, 3), '#ffd24d', [0, 0.025, 0], [0.065, 0.045, 0.065]);
      k.pop();
    });
    piece('drift', 1, (k) => {
      k.b8('#f4f9ff', [0, 0, 0], [1, 0.16, 0.86]);
      k.b8('#ffffff', [0.62, 0.03, 0.42], [0.34, 0.16, 0.28]);
      k.b8('#ffffff', [-0.66, 0.02, 0.28], [0.3, 0.13, 0.26]);
      k.b8('#ffffff', [0.1, 0.02, -0.68], [0.36, 0.14, 0.24]);
    });
    piece('gift', 1, (k) => {
      k.bx('#f6d7a8', [0, 0.2, 0], 0.5, 0.4, 0.44);
      k.bx('#e8566f', [0, 0.2, 0], 0.1, 0.415, 0.455);
      k.bx('#e8566f', [0, 0.2, 0], 0.515, 0.415, 0.1);
      for (const s of [-1, 1]) k.b8('#ff8fa0', [s * 0.11, 0.46, 0], [0.13, 0.07, 0.06], [0, 0, s * 0.5]);
    });
    /* small creatures */
    piece('gull', GULLS, (k) => {
      k.b8('#ffffff', [0, 0.27, 0], [0.14, 0.14, 0.26], [-0.14, 0, 0]);
      k.b8('#8fa6b8', [0, 0.29, -0.24], [0.08, 0.05, 0.18], [0.1, 0, 0]);
      for (const s of [-1, 1]) {
        k.rod('#ff9f45', [s * 0.055, 0.08, 0.01], 0.016, 0.17);
        k.b8('#ff9f45', [s * 0.055, 0.01, 0.04], [0.045, 0.014, 0.06]);
      }
    });
    piece('gullhead', GULLS, (k) => {
      // turns at the neck
      k.b8('#ffffff', [0, 0, 0], [0.085, 0.1, 0.085]);
      k.b8('#ffffff', [0, 0.08, 0.05], [0.11, 0.115, 0.12]);
      k.add(GEO.cone(6), '#ffae3c', [0, 0.06, 0.2], [0.04, 0.14, 0.04], [Math.PI / 2, 0, 0]);
      for (const s of [-1, 1]) k.eye(s * 0.075, 0.11, 0.125);
    });
    piece('wing', GULLS * 2, (k, j) => {
      const s = j % 2 ? 1 : -1; // grows out sideways from the shoulder
      k.b8('#a9bccb', [s * 0.2, 0, 0], [0.24, 0.03, 0.12]);
      k.b8('#8fa6b8', [s * 0.42, 0, -0.05], [0.2, 0.025, 0.085], [0, s * 0.3, 0]);
      k.b8('#40485a', [s * 0.57, 0, -0.1], [0.09, 0.02, 0.05], [0, s * 0.45, 0]);
    });
    piece('crab', CRABS, (k, j) => {
      const c = ['#f0705a', '#ff9a6b'][j % 2];
      k.b8(c, [0, 0.14, 0], [0.19, 0.11, 0.14]);
      for (const s of [-1, 1]) {
        k.rod(c, [s * 0.07, 0.26, 0.07], 0.014, 0.1);
        k.b8('#ffffff', [s * 0.07, 0.32, 0.075], 0.04);
        k.eye(s * 0.07, 0.325, 0.108, 0.022);
        for (let i = 0; i < 3; i++) k.rod(c, [s * 0.2, 0.07, -0.08 + i * 0.075], 0.018, 0.18, [0, 0, s * 0.9]);
      }
    });
    piece('claw', CRABS * 2, (k, j) => {
      const c = ['#f0705a', '#ff9a6b'][(j >> 1) % 2],
        s = j % 2 ? 1 : -1; // from the shoulder outwards
      k.rod(c, [s * 0.03, 0.01, 0.02], 0.025, 0.1, [0.4, 0, s * -1]);
      k.b8(c, [s * 0.08, 0.03, 0.05], [0.085, 0.07, 0.075]);
      k.b8(c, [s * 0.05, 0.1, 0.08], [0.027, 0.06, 0.035], [0.3, 0, s * 0.25]);
      k.b8(c, [s * 0.115, 0.1, 0.08], [0.027, 0.06, 0.035], [0.3, 0, s * -0.35]);
    });
    Wild.pieces(piece);
    piece('fly', FLIES * 2, (k, j) => {
      const s = j % 2 ? 1 : -1,
        c = ['#ff9f45', '#7fb8f0', '#fff3b0'][((j / 2) | 0) % 3];
      k.b8(c, [s * 0.1, 0, 0.05], [0.1, 0.012, 0.085], [0, s * 0.4, 0]);
      k.b8(mixc(c, '#ffffff', 0.3), [s * 0.075, 0, -0.07], [0.07, 0.012, 0.06]);
      if (s > 0) k.b8('#4a3a40', [0, 0, 0], [0.016, 0.018, 0.1]);
    });
    piece('dart', 2, (k) => {
      k.b8('#2f9fb0', [0, 0, -0.14], [0.022, 0.022, 0.2]);
      k.b8('#37b6a4', [0, 0, 0.08], [0.045, 0.045, 0.06]);
      for (const s of [-1, 1]) for (const z of [0.05, -0.03]) k.b8('#d8f4f8', [s * 0.17, 0.02, z], [0.17, 0.008, 0.035], [0, s * (z > 0 ? -0.2 : 0.2), 0]);
    });
    piece('frog', 3, (k) => {
      k.b8('#7cc05c', [0, 0.12, 0], [0.16, 0.12, 0.17], [-0.3, 0, 0]);
      k.b8('#e6f0b8', [0, 0.1, 0.09], [0.11, 0.08, 0.08]);
      for (const s of [-1, 1]) {
        k.b8('#7cc05c', [s * 0.08, 0.24, 0.07], 0.055);
        k.eye(s * 0.085, 0.25, 0.115, 0.027);
        k.b8('#66ab4c', [s * 0.15, 0.06, -0.05], [0.07, 0.06, 0.12]);
        k.b8('#66ab4c', [s * 0.12, 0.025, 0.12], [0.045, 0.02, 0.06]);
      }
    });
    piece('hog', 1, (k) => {
      k.s('#8a6a58', [0, 0.18, -0.03], [0.21, 0.18, 0.25]);
      const spine = G3('spine', () => new THREE.ConeGeometry(1, 1, 4, 1));
      for (let i = 0; i < 20; i++) {
        const a = i * 2.4,
          h = 0.1 + (i / 26) * 0.9,
          r = Math.sqrt(1 - h * h * 0.96),
          n = [Math.cos(a) * r, h, Math.sin(a) * r];
        if (n[2] > 0.72) continue;
        k.add(spine, i % 2 ? '#5f473d' : '#a5836c', [n[0] * 0.2, 0.18 + n[1] * 0.17, -0.03 + n[2] * 0.24], [0.03, 0.12, 0.03], [n[2] * 1.4 - 0.4, 0, -n[0] * 1.4]);
      }
      k.b8('#f0d5b0', [0, 0.14, 0.2], [0.12, 0.1, 0.12]);
      k.b8('#2e2838', [0, 0.135, 0.325], 0.03);
      for (const s of [-1, 1]) {
        k.eye(s * 0.065, 0.185, 0.285);
        k.b8('#c9a27e', [s * 0.1, 0.02, 0.1], [0.045, 0.03, 0.06]);
      }
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(B.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(B.n, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(B.c, 3));
    g.setAttribute('aT', new THREE.Int16BufferAttribute(B.t, 4));
    g.setAttribute('skinIndex', new THREE.Uint8BufferAttribute(B.s, 4));
    const w = new Float32Array(B.s.length);
    for (let i = 0; i < w.length; i += 4) w[i] = 1;
    g.setAttribute('skinWeight', new THREE.BufferAttribute(w, 4));
    g.setIndex(B.i);
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4);
    solid = new THREE.SkinnedMesh(g, MAT.skin);
    solid.boundingSphere = g.boundingSphere;
    solid.frustumCulled = false;
    solid.castShadow = solid.receiveShadow = true;
    skel = new THREE.Skeleton(Array.from({ length: count }, () => new THREE.Bone()));
    solid.bind(skel, new THREE.Matrix4());
    skel.computeBoneTexture();
    bones = skel.boneMatrices;
    solid.userData.herd = bones; // slim.js draws only those in view
    bones.fill(0);
    skel.update = () => {
      skel.boneTexture.needsUpdate = true; // `put` has already written the matrices
    };
    for (let i = 0; i < count; i++) seen[i] = 0;
    World.scene.add(solid);
    buildSparks();
  }

  /* ---------- soft small things: bubbles, notes, snowflakes, rings on water, fireflies. One instanced draw. ---------- */
  const TILE = { glow: 0, bubble: 1, note: 2, flake: 3, ring: 4, drop: 5, spark: 6, puff: 7, heart: 8 }, // four in a row, 16 and up is the same thing glowing
    MAX = 200,
    aP = new Float32Array(MAX * 4),
    aQ = new Float32Array(MAX * 4),
    aC = new Float32Array(MAX * 4),
    uDay = { value: 1 },
    HUE = {},
    motes = Array.from({ length: 110 }, () => ({ on: 0 }));
  let soft = null,
    n = 0,
    turnOf = 0;
  function buildSparks() {
    const tex = canvasTex(256, 256, (g) => {
      const cell = (i, f) => {
        g.save();
        g.translate(32 + (i % 4) * 64, 32 + (i >> 2) * 64);
        g.lineCap = g.lineJoin = 'round';
        f();
        g.restore();
      };
      const round = (stops) => {
        const q = g.createRadialGradient(0, 0, 0, 0, 0, 30);
        for (const [a, b] of stops) q.addColorStop(a, `rgba(255,255,255,${b})`);
        g.fillStyle = q;
        g.fillRect(-31, -31, 62, 62);
      };
      cell(0, () => round([[0, 1], [0.16, 0.9], [0.32, 0.32], [1, 0]]));
      cell(1, () => {
        round([[0, 0.05], [0.6, 0.12], [0.8, 0.5], [0.87, 0.95], [0.93, 0]]);
        g.fillStyle = '#fff';
        g.beginPath();
        g.ellipse(-10, -12, 6, 3.6, -0.7, 0, TAU);
        g.fill();
      });
      cell(2, () => {
        g.strokeStyle = g.fillStyle = '#fff';
        g.lineWidth = 5;
        g.beginPath();
        g.moveTo(-9, 14);
        g.lineTo(-9, -14);
        g.lineTo(13, -20);
        g.lineTo(13, 8);
        g.stroke();
        for (const [x, y] of [[-15, 15], [7, 9]]) {
          g.beginPath();
          g.ellipse(x, y, 8, 6, -0.3, 0, TAU);
          g.fill();
        }
      });
      cell(3, () => {
        g.strokeStyle = '#fff';
        g.lineWidth = 3.4;
        for (let i = 0; i < 6; i++) {
          g.rotate(TAU / 6);
          g.beginPath();
          g.moveTo(0, 0);
          g.lineTo(0, -25);
          g.moveTo(-7, -21);
          g.lineTo(0, -14);
          g.lineTo(7, -21);
          g.stroke();
        }
      });
      cell(4, () => round([[0, 0], [0.62, 0], [0.76, 0.75], [0.84, 0.5], [1, 0]]));
      cell(5, () => {
        g.fillStyle = '#fff';
        g.beginPath();
        g.moveTo(0, -24);
        g.bezierCurveTo(17, 2, 12, 20, 0, 20);
        g.bezierCurveTo(-12, 20, -17, 2, 0, -24);
        g.fill();
      });
      cell(6, () => {
        g.fillStyle = '#fff';
        g.beginPath();
        for (let i = 0; i < 8; i++) g.lineTo(Math.sin(i * 0.7854) * (i % 2 ? 6 : 27), Math.cos(i * 0.7854) * (i % 2 ? 6 : 27));
        g.fill();
      });
      cell(7, () => round([[0, 0.85], [0.5, 0.6], [1, 0]]));
      cell(8, () => {
        g.fillStyle = '#fff';
        g.beginPath();
        g.moveTo(0, 24);
        g.bezierCurveTo(-40, -2, -22, -34, 0, -13);
        g.bezierCurveTo(22, -34, 40, -2, 0, 24);
        g.fill();
      });
    }, false);
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    for (const [k, a] of [['aP', aP], ['aQ', aQ], ['aC', aC]]) g.setAttribute(k, new THREE.InstancedBufferAttribute(a, 4).setUsage(THREE.DynamicDrawUsage));
    const m = new THREE.ShaderMaterial({
      uniforms: { uFocus: U.uFocus, uBend: U.uBend, uTex: { value: tex }, uDay },
      vertexShader: `attribute vec4 aP,aQ,aC;uniform vec3 uFocus;uniform float uBend;varying vec2 vU;varying vec4 vC;varying float vG;
      void main(){ vec3 p=aP.xyz; vec2 d=p.xz-uFocus.xz; p.y-=dot(d,d)*uBend;
        float s=sin(aQ.y),c=cos(aQ.y); vec2 q=mat2(c,s,-s,c)*(position.xy*vec2(1.,aQ.w))*aP.w; vec4 v;
        if(aQ.z>.5) v=viewMatrix*vec4(p+vec3(q.x,0.,-q.y),1.); else { v=viewMatrix*vec4(p,1.); v.xy+=q; }
        gl_Position=projectionMatrix*v; vG=step(15.5,aQ.x); float t=aQ.x-16.*vG;
        vU=vec2((mod(t,4.)+.5+position.x*.47)/4.,1.-(floor(t/4.)+.5-position.y*.47)/4.); vC=aC; }`,
      fragmentShader: `uniform sampler2D uTex;uniform float uDay;varying vec2 vU;varying vec4 vC;varying float vG;
      void main(){ float a=texture2D(uTex,vU).a*vC.a; if(a<.004)discard; gl_FragColor=vec4(vC.rgb*mix(uDay,1.4,vG)*a,a*(1.-vG));
      #include <colorspace_fragment>
      }`,
      transparent: true,
      depthWrite: false,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneMinusSrcAlphaFactor,
    });
    soft = new THREE.Mesh(g, m);
    soft.frustumCulled = false;
    soft.renderOrder = 4;
    World.scene.add(soft);
  }
  // draw one soft thing in this frame. glow 1 adds light; flat 1 lies on the ground
  function spark(kind, x, y, z, size, hex, a, glow = 0, rot = 0, flat = 0, long = 1) {
    if (n >= MAX || a < 0.01) return;
    const i = n++ * 4,
      c = (HUE[hex] ||= col(hex));
    aP[i] = x;
    aP[i + 1] = y;
    aP[i + 2] = z;
    aP[i + 3] = size;
    aQ[i] = TILE[kind] + 16 * glow;
    aQ[i + 1] = rot;
    aQ[i + 2] = flat;
    aQ[i + 3] = long;
    aC[i] = c.r;
    aC[i + 1] = c.g;
    aC[i + 2] = c.b;
    aC[i + 3] = a;
  }
  // let go of something that drifts away by itself
  function puff(kind, x, y, z, vx, vy, vz, size, life, hex, fall = 0, glow = 0, flat = 0) {
    const m = motes[(turnOf = (turnOf + 1) % motes.length)];
    m.on = 1;
    m.k = kind;
    m.x = x;
    m.y = y;
    m.z = z;
    m.vx = vx;
    m.vy = vy;
    m.vz = vz;
    m.s = size;
    m.life = life;
    m.u = 0;
    m.c = hex;
    m.f = fall;
    m.g = glow;
    m.flat = flat;
    m.r = kind === 'note' ? Math.random() * 0.5 - 0.25 : kind === 'flake' ? Math.random() * 6 : 0;
  }
  const splash = (x, y, z, k = 1) => {
    for (let i = 0; i < 6; i++) puff('drop', x, y + 0.1, z, Math.cos(i * 1.05) * 0.9 * k, 1.7 * k, Math.sin(i * 1.05) * 0.9 * k, 0.07, 0.6, '#e4f8ff', 5);
    puff('ring', x, y + 0.03, z, 0, 0, 0, 0.55 * k, 1.3, '#ffffff', 0, 0, 1);
  };
  const dice = (perSecond) => Math.random() < perSecond * dt; // does it happen in this frame?

  /* ---------- where everybody goes ---------- */
  const shore = (x, d) => {
    let z = -34;
    while (World.shoreD(x, z) < d) z += 0.1;
    return z;
  };
  const DOORS = {
    post: [12.4, 4.2, 2.8],
    cafe: [2.2, 1.7, 3.1],
    bram: [18, -11.5, 3.0],
    tailor: [-18, -4.1, 3.0],
    work: [-13.4, 4.4, 3.3],
    cot1: [-19.6, -18.4, 3.3],
    light: [28.8, -26.4, 2.9],
  };
  let PLAN = null,
    ROW = null, // where Thimble lays the shells
    BEDS = null; // Nim's three flower beds
  // a stop: at [x, z, turn], secs, act; ends at `wade` when that is in the water; does(b, L, u) runs while it lasts
  function plans() {
    ROW = [-5, shore(-5, 2.3)];
    BEDS ||= [
      { at: [-16.4, 11.9], n: 0 },
      { at: [12.6, 13.2], n: 0 },
      { at: [7.0, 7.7], n: 0 },
    ];
    const knock = (d) => ({ at: DOORS[d], secs: 2.8, act: 'knock', does: post }),
      letters = { at: DOORS.post, secs: 5, act: 'count', new: 1 },
      find = (x, d) => ({ at: [x, shore(x, d), 2.4], secs: 1.7, act: 'pick', hands: 1 }),
      lay = { at: [ROW[0] + 0.2, ROW[1] + 1.0, Math.PI], secs: 2.2, act: 'pick', does: layShell },
      bed = (i) => ({ at: [BEDS[i].at[0], BEDS[i].at[1] - 0.95, 0], secs: 15, act: 'rain', does: water, bed: i }),
      wade = (x, d, ry, secs) => ({ at: [x, shore(x, 1), ry], wade: [x, shore(x, d)], secs, act: 'habit', does: stand });
    PLAN = {
      pell: {
        sp: 1.9,
        day: [letters, knock('cafe'), knock('work'), knock('tailor'), letters, knock('bram'), knock('cafe')],
        eve: [{ at: [3.1, 7.4, -0.6], secs: 30, act: 'sleep' }, letters],
      },
      bram: {
        sp: 1.2,
        day: [
          { at: [16.6, -12.1, 3.0], secs: 17, act: 'polish', does: polish },
          { at: [13.9, -21.4, -0.5], secs: 20, act: 'habit' },
        ],
        eve: [{ at: [13.9, -21.4, -0.5], secs: 40, act: 'habit' }],
      },
      thimble: { sp: 1.5, day: [find(-7.8, 1.5), lay, find(-6.2, 1.2), lay, find(-10.2, 1.5), lay], eve: [{ at: [ROW[0] - 1.6, ROW[1] + 0.7, 2.6], secs: 60, act: 'habit' }] },
      nim: { sp: 1.2, day: [bed(0), bed(1), bed(2)], eve: [bed(2), bed(0)] },
      juniper: {
        sp: 3.1,
        run: 1,
        day: [
          { at: [...SCOPE, -2.1], secs: 16, act: 'peer', does: climb },
          { at: [25.4, -12.8, 2.8], secs: 9, act: 'count', does: counting },
          { at: [21, -18.9, 2.6], secs: 6, act: 'look' },
        ],
        eve: [{ at: [27.4, -24.3, -2.1], secs: 50, act: 'peer', does: climb }],
      },
      marlo: {
        sp: 1.1,
        day: [
          { at: [14.4, -23.2, 0.1], secs: 40, act: 'habit', does: play },
          { at: [-2.6, 8.7, 0.35], secs: 40, act: 'habit', does: play },
        ],
        eve: [{ at: [-2.6, 8.7, 0.35], secs: 600, act: 'habit', does: play }],
      },
      quill: { sp: 1, day: [wade(7.2, -0.35, -0.5, 30), wade(11.2, -0.25, 0.4, 26)], eve: [wade(-3.4, -0.5, 0.3, 600)] },
      finlo: {
        sp: 1.4,
        day: [
          { at: [19.6, -19.9, 0.3], secs: 26, act: 'habit' },
          { at: [16.6, -22.2, 2.9], secs: 9, act: 'look' },
          { at: [19.6, -19.9, 0.3], secs: 14, act: 'count' },
        ],
        eve: [{ at: [19.6, -19.9, 0.3], secs: 60, act: 'habit' }],
      },
      poppy: {
        sp: 1.6,
        day: [
          { at: [53.4, 6.2, 0.4], secs: 14, act: 'rain' },
          { at: [55.8, 8.9, -0.4], secs: 14, act: 'pick' },
          { at: [46.6, 10.6, 0.3], secs: 10, act: 'habit' },
          { at: [57, 11.6, 3], secs: 12, act: 'rain' },
        ],
        eve: [{ at: [46.4, 10.8, 0.3], secs: 60, act: 'habit' }],
      },
      tumble: {
        sp: 0.5,
        day: [
          { at: [47.8, -2.4, 0.2], secs: 40, act: 'sleep' },
          { at: [51.6, 0.6, 0.3], secs: 30, act: 'habit' },
        ],
        eve: [{ at: [47.8, -2.4, 0.2], secs: 60, act: 'sleep' }],
      },
      basil: {
        sp: 1.5,
        day: [
          { at: [60.4, -9.8, 2.7], secs: 30, act: 'look' },
          { at: [66.4, -2.2, 2.8], secs: 16, act: 'habit' },
          { at: [54.4, -10.4, 3.1], secs: 26, act: 'look' },
        ],
        eve: [{ at: [63.4, -2, 0.3], secs: 60, act: 'habit' }],
      },
      olive: {
        sp: 1.2,
        day: [{ at: [70.4, -13.6, 0.1], secs: 50, act: 'sleep' }],
        eve: [{ at: [74.9, -14.2, 2.6], secs: 60, act: 'look' }],
      },
      hush: {
        sp: 0.9,
        day: [
          { at: [-29.6, -24.4, 0.4], secs: 45, act: 'sleep', does: snow },
          { at: [-26.4, -21.6, 0.2], secs: 8, act: 'look' },
        ],
        eve: [{ at: [-27.4, -21.4, 0.3], secs: 60, act: 'habit', does: snow }],
      },
      burl: {
        sp: 1.3,
        day: [
          { at: [-15.9, 6.4, 0], secs: 13, act: 'saw', does: saw },
          { at: [-15.9, 6.4, 0], secs: 10, act: 'hammer', does: hammer },
          { at: [-12.6, 3.8, 1.2], secs: 9, act: 'habit' },
        ],
        eve: [{ at: [-12.6, 3.8, 0.4], secs: 60, act: 'habit' }],
      },
      mabel: {
        sp: 1.4,
        day: [{ at: [-18.4, -4.5, 0.3], secs: 14, act: 'habit' }, { at: [-19.8, -5.2, 0.6], secs: 10, act: 'habit' }],
        eve: [{ at: [-18.4, -4.5, 0.3], secs: 60, act: 'habit' }],
      },
      nutmeg: {
        sp: 1.6,
        day: [{ at: [-19, -18.7, 0.3], secs: 14, act: 'habit' }, { at: [-22, -18.8, 0.2], secs: 10, act: 'look' }],
        eve: [{ at: [-19, -18.7, 0.3], secs: 60, act: 'habit' }],
      },
      swatch: {
        sp: 1.4,
        day: [{ at: [-25.2, -11.6, 0.3], secs: 14, act: 'habit' }, { at: [-27.6, -11.2, 3.2], secs: 12, act: 'look' }],
        eve: [{ at: [-25.2, -11.6, 0.3], secs: 60, act: 'habit' }],
      },
      rory: {
        sp: 1.2,
        day: [
          { at: [24.6, 9.8, 0.2], secs: 40, act: 'strum', does: busk },
          { at: [20.6, 9.2, 0.7], secs: 30, act: 'strum', does: busk },
          { at: [25.4, 4.8, -0.4], secs: 12, act: 'look' },
        ],
        eve: [{ at: [24.6, 9.8, 0.2], secs: 600, act: 'strum', does: busk }],
      },
      iris: {
        sp: 1.3,
        day: [
          { at: [57.2, 10.2, 2.6], secs: 16, act: 'frame' },
          { at: [61.1, 9.5, -1.2], secs: 14, act: 'frame' },
          { at: [60.6, 9.4, 0.3], secs: 14, act: 'habit' },
          { at: [55.6, 9, 0.6], secs: 12, act: 'look' },
        ],
        eve: [{ at: [60.6, 9.4, 0.3], secs: 60, act: 'habit' }],
      },
      rusty: {
        sp: 1.3,
        day: [
          { at: [33, 8, 0.6], secs: 34, act: 'sweep', does: hunt },
          { at: [-3.4, 1.6, 0.5], secs: 43, act: 'sweep', does: hunt },
          { at: [-8.6, -15.4, 2.6], secs: 43, act: 'sweep', does: hunt },
          { at: [11, 8.4, 0.4], secs: 34, act: 'sweep', does: hunt },
          { at: [30, 9.8, 0.3], secs: 12, act: 'habit' },
        ],
        eve: [{ at: [30, 9.8, 0.3], secs: 60, act: 'habit' }],
      },
      penny: {
        sp: 1.3,
        day: [{ at: [35.6, 2.6, -0.2], secs: 14, act: 'habit' }, { at: [32.4, 2.8, 0.2], secs: 10, act: 'look' }],
        eve: [{ at: [35.6, 2.6, -0.2], secs: 60, act: 'habit' }],
      },
      truffle: {
        sp: 1.5,
        day: [{ at: [15.9, 9.7, -0.5], secs: 14, act: 'habit' }, { at: [14.7, 12.2, 0.2], secs: 9, act: 'look' }, { at: [2.6, 9, 0.4], secs: 12, act: 'habit' }],
        eve: [{ at: [15.9, 9.7, -0.5], secs: 60, act: 'habit' }],
      },
      curtis: {
        sp: 1.4,
        day: [{ at: [20.2, 3.0, 0.3], secs: 14, act: 'habit' }, { at: [17.6, 3.3, 0.2], secs: 10, act: 'look' }],
        eve: [{ at: [20.2, 3.0, 0.3], secs: 60, act: 'habit' }],
      },
    };
    Projects.habits(PLAN);
  }

  /* ---------- what they do there ---------- */
  function post(b, L, u) {
    // up to the door, and the letter goes in
    if (u < 1.35) L.hold = 'letter';
    else if (L.hold) {
      L.hold = null;
      const s = Math.sin(b.ry),
        c = Math.cos(b.ry);
      puff('spark', b.x + s * 0.7, b.y + 0.9, b.z + c * 0.7, 0, 0.5, 0, 0.2, 0.8, '#fff3b0');
    }
  }
  function polish(b, L, u) {
    L.hold = 'cloth';
    hang('bucket', 0, b.x, b.y, b.z, b.ry, -0.75, 0, 0.05);
    const s = Math.sin(b.ry),
      c = Math.cos(b.ry),
      r = Math.random() * 0.9 - 0.45;
    if (dice(2.4)) puff('bubble', b.x + s * 0.75 + c * r, b.y + 0.9 + Math.random() * 0.4, b.z + c * 0.75 - s * r, (Math.random() - 0.5) * 0.3, 0.45, 0.25, 0.07 + Math.random() * 0.08, 2.4, '#dff6ff');
    if (u % 6.6 > 5.4 && dice(3)) puff('spark', b.x + s * 0.7 + c * r, b.y + 1.1, b.z + c * 0.7 - s * r, 0, 0.1, 0, 0.2, 0.7, '#ffffff', 0, 1);
  }
  let laid = 0; // shells in the row
  function layShell(b, L, u) {
    if (u > 0.55 && !L.done) {
      L.done = 1;
      if (++laid > 8) {
        laid = 0; // the tide has the last word; start again
        emote(b, 'spark');
        splash(ROW[0], World.y(ROW[0], ROW[1]), ROW[1] - 0.3);
      } else if (laid === 8) emote(b, 'heart');
    }
  }
  const row = (i, o) => {
    // a curl, like a shell made of shells
    const a = i * 0.95,
      r = 0.24 + i * 0.1;
    o.x = ROW[0] + Math.cos(a) * r;
    o.z = ROW[1] + Math.sin(a) * r * 0.9;
    return o;
  };
  function water(b, L, u) {
    const B = BEDS[L.stop.bed];
    if (u > 1 && B.n < 1) B.n = Math.min(1, B.n + dt / 11);
    if (dice(5)) puff('ring', B.at[0] + Math.random() * 1.2 - 0.6, World.y(...B.at) + 0.04, B.at[1] - 0.7 + Math.random() * 0.8, 0, 0, 0, 0.12, 0.5, '#d9f2ff', 0, 0, 1);
    if (B.n >= 1 && !L.done) {
      L.done = 1;
      emote(b, 'heart');
      Sound.voice?.('nim', 'happy');
      for (let i = 0; i < 5; i++) puff('spark', B.at[0] + i * 0.35 - 0.7, World.y(...B.at) + 0.6, B.at[1], 0, 0.5, 0, 0.17, 1, '#fff3b0', 0, 1);
    }
    L.happy = B.n >= 1 && u > 11.5; // bright skies, for a cloud
  }
  function counting(b, L, u) {
    if (u > 4 && !L.done) (L.done = 1), emote(b, pick(['question', 'bang', 'star']));
  }
  function climb(b, L) {
    L.up = 0.36;
    if (E.night > 0.4 && dice(0.12)) emote(b, 'star');
    else if (dice(0.05)) emote(b, 'bang');
  }
  let tune = null; // whoever is playing just now
  function play(b, L) {
    tune = b;
    hang('case', 0, b.x, b.y, b.z, b.ry, -0.95, 0, 0.55, 1, 0, 0, 0.3);
    if (dice(1.5)) puff('note', b.x + (Math.random() - 0.5) * 0.9, b.y + 1.5, b.z + 0.3, (Math.random() - 0.5) * 0.5, 0.5, 0.1, 0.17, 2.3, pick(['#ffd24d', '#ff8b9f', '#7fd0dc', '#ffffff']));
  }
  function busk(b) {
    if (dice(1.1)) puff('note', b.x + (Math.random() - 0.5) * 0.8, b.y + 1.4, b.z + 0.35, (Math.random() - 0.5) * 0.4, 0.45, 0.1, 0.16, 2.3, pick(['#ffb23d', '#8fd6cf', '#ff9fbd', '#fff3b0']));
  }
  function stand(b, L) {
    if (dice(0.45)) puff('ring', b.x, 0.03, b.z, 0, 0, 0, 0.9, 3, '#ffffff', 0, 0, 1);
    if (E.night < 0.25) return;
    // a long soft reflection towards us, in slices that each wander a little, and a pool of light
    for (let i = 0; i < 7; i++) {
      const c = i < 2 ? '#6f86b8' : i < 5 ? '#b9c9ee' : '#ffe08a',
        w = Math.sin(t * 1.3 + i * 1.7) * 0.05 * (1 + i * 0.4);
      spark('puff', b.x + w, 0.035, b.z + 0.25 + i * 0.27, 0.17 + (i > 2 && i < 5 ? 0.09 : 0), c, 0.32 * E.night, 0, 0, 1, 0.75);
    }
    spark('glow', b.x + 0.2, 0.03, b.z + 0.7, 1.7, '#5f7fd8', 0.1 * E.night, 1, 0, 1, 0.6);
  }
  let deep = 0; // how much snow Hush has let fall
  function snow(b, L) {
    deep = Math.min(1, deep + dt * 0.05);
    if (dice(2.2)) {
      const a = Math.random() * TAU,
        r = Math.random() * 1.1;
      puff('flake', b.x + Math.cos(a) * r, b.y + 2 + Math.random() * 0.5, b.z + Math.sin(a) * r, 0.1, -0.35, 0, 0.09 + Math.random() * 0.06, 3.4, '#ffffff');
    }
  }
  function saw(b, L) {
    L.hold = 'saw';
    if (dice(6)) puff('puff', b.x + 0.25 + Math.random() * 0.15, b.y + 0.62, b.z + 0.75, (Math.random() - 0.5) * 0.4, 0.2, 0.3, 0.06, 0.7, '#f3d9a4', 2.5);
  }
  // Rusty: sweeps, hears something, digs, and is delighted or not
  function hunt(b, L) {
    const c = b.act === 'sweep' ? b.actT % 9 : 0,
      dig = c > 6.3 && c < 8.3,
      s = Math.sin(b.ry),
      q = Math.cos(b.ry);
    L.hold = dig ? null : 'detector';
    if (dig && dice(9)) puff('puff', b.x + s * 0.7 + Math.random() * 0.3 - 0.15, b.y + 0.1, b.z + q * 0.7, (Math.random() - 0.5) * 0.8, 1.1, 0.2, 0.09, 0.6, '#a9764f', 3);
    if (c > 5.4 && c < 6.2 && L.beep !== 1) (L.beep = 1), emote(b, 'bang');
    if (c > 8.4 && L.beep === 1) (L.beep = 0), emote(b, pick(['icon:s-cap', 'icon:s-fork', 'icon:s-spring', 'icon:coin', 'icon:s-tap', 'star']), 1.8);
  }
  function hammer(b, L, u) {
    L.hold = 'hammer';
    const f = (u * 1.5) % 1;
    if (f > 0.72 && f < 0.72 + dt * 1.6 && u % 7 < 5.2) {
      puff('spark', b.x + 0.3, b.y + 0.85, b.z + 0.75, 0, 0.4, 0, 0.2, 0.35, '#fff3b0');
      if (far(b, E.you) < 9) Sound.voice?.('burl', 'knock');
    }
  }

  /* ---------- noticing ---------- */
  const id = (b) => b.r?.id || b.k?.id || '',
    friend = (b) => (b.r ? (E.S.told[b.r.id] || 0) + ((E.S.pts[b.r.id] || 0) >= 4 ? 1 : 0) : 0), // 0 stranger .. 5 dear friend
    FEEL = { rory: 'note', iris: 'spark', rusty: 'star', poppy: 'heart', tumble: 'sleep', basil: 'spark', olive: 'star', pell: 'bang', bram: 'note', thimble: 'spark', nim: 'heart', juniper: 'star', marlo: 'note', quill: 'spark', hush: 'heart', finlo: 'star', burl: 'star', mabel: 'heart', nutmeg: 'heart', swatch: 'spark', curtis: 'spark', penny: 'star', truffle: 'heart' },
    COLD = ['juniper', 'mabel', 'thimble', ''], // who minds the snow
    DRY = ['juniper', 'mabel', 'bram', 'curtis', 'penny', '']; // who minds the rain; clouds, seals and penguins do not
  const WALKS = [
    [-6.4, 4.8],
    [7, 5.2],
    [0, 12.4],
    [22.8, 0.6],
    [-19.6, 3.2],
    [16.2, -18.6],
    [-3.6, 9.4],
    [3.2, 9],
  ];
  function arrive(pals, eve, S) {
    // everybody starts at one of their places, already busy
    if (!solid) build();
    plans(); // again each time: finished town projects bring new places to be
    letter = null;
    tune = null;
    startRoutines(pals, eve, S, 0);
    if (!eve) bring(pals, S);
  }
  // Late arrivals share today's plan without resetting neighbours, letters or gifts.
  function startRoutines(pals, eve, S, first) {
    for (let j = first; j < pals.length; j++) {
      const b = pals[j], P = PLAN[id(b)];
      b.L = { st: 'do', i: 0, t: 0, cool: 3 + Math.random() * 6, meet: 5 + Math.random() * 20, n: j, P, stop: null, up: 0, lift: 0, hold: null };
      if (!P) {
        b.L.st = 'walk';
        b.L.t = Math.random() * 4;
        continue;
      }
      const list = plan(P, eve);
      b.L.i = eve ? 0 : (S.total + b.L.n) % list.length;
      begin(b, list);
      const w = b.L.stop.wade || b.L.stop.at,
        q = b.L.stop.wade ? w : World.collide(w[0], w[1]);
      b.x = q[0];
      b.z = q[1];
      b.y = World.y(b.x, b.z);
      b.ry = b.R.g.rotation.y = b.L.stop.turn ?? b.L.stop.at[2];
      b.L.t = Math.random() * b.L.stop.secs * 0.4;
    }
  }
  function begin(b, list) {
    const L = b.L;
    L.stop = list[L.i % list.length];
    b.sit = L.stop.sit || 0;
    L.st = 'do';
    L.t = 0;
    L.done = 0;
    L.happy = 0;
    b.act = null;
    if (L.stop.new) L.dropped = 0;
  }
  // a neighbour comes to sit beside you (rest.js); without a place: up again
  const joins = (b) => b.L?.P && ['do', 'go'].includes(b.L.st) && !b.L.stop?.wade && !b.mine && b.L.P.sp > 1;
  function join(b, x, z, ry, secs) {
    const L = b.L;
    if (!L) return;
    if (x === null || x === undefined) {
      if (L.once || L.stop?.seat) (L.once = null), leave(b);
      return;
    }
    L.once = { at: [x, z, ry], secs, seat: 1 };
    L.st = 'go';
    L.t = 0;
    L.hold = null;
    L.happy = 0;
    b.act = null;
    b.sit = 0;
    route(b, x + Math.sin(ry) * 0.9, z + Math.cos(ry) * 0.9);
  }
  // nobody peers through a telescope that is not there yet
  function plan(P, eve) {
    const can = (s) => scoped || s.act !== 'peer',
      L = (eve ? P.eve : P.day).filter(can);
    return L.length ? L : P.day.filter(can);
  }
  const route = (b, x, z) => (b.path = Walk.path(b.x, b.z, x, z));
  function leave(b) {
    // off to the next place
    const L = b.L,
      list = plan(L.P, E.eve);
    L.i = (L.i + 1) % list.length;
    head(b);
  }
  function head(b) {
    const L = b.L,
      now = plan(L.P, E.eve),
      s = now[L.i % now.length];
    L.stop = s;
    b.sit = 0;
    L.st = 'go';
    L.t = 0;
    L.hold = null;
    L.happy = 0;
    b.act = null;
    route(b, s.at[0], s.at[1]);
    if (s.wade) b.path.push(s.wade);
    if (L.P === PLAN.burl && s.act === 'habit') L.hold = 'plank';
    if (s.act === 'sweep') L.hold = 'detector'; // he looks for things on the way, too
  }
  // Follow a tangent around a neighbour, then pick up the original path again.
  // Keep the passing side stable even if the player takes a step towards us.
  function passPlayer(b, dx, dz, length, stride) {
    const x = b.x - focus.x, z = b.z - focus.z, d = Math.hypot(x, z);
    if (d > 2.7 || !E.town || E.portrait || b.mine || length < 0.001 || d < 0.001) {
      b.passing = 0;
      return false;
    }
    const toward = -(dx * x + dz * z) / length;
    const side = (dz * x - dx * z) / length;
    if (toward <= 0 || Math.abs(side) >= 1.12 || (length < toward && Math.hypot(x + dx, z + dz) > 1.12)) {
      b.passing = 0;
      return false;
    }
    if (Math.hypot(x + dx, z + dz) < 1.02) {
      // Wait outside an occupied destination, or continue past an intermediate waypoint.
      if (b.path.length > 1) b.path.shift();
      else b.mv = 0;
      return true;
    }
    const turn = b.passing || (Math.abs(side) < 0.08 ? (b.L.n % 2 ? 1 : -1) : Math.sign(side));
    const tangent = Math.min(1, 1.13 / d), inward = Math.sqrt(1 - tangent * tangent);
    for (const sign of [turn, -turn]) {
      const ax = (-x * inward - z * tangent * sign) / d, az = (-z * inward + x * tangent * sign) / d;
      const nx = b.x + ax * stride, nz = b.z + az * stride;
      if (!Walk.free(nx, nz, 0.31) || Math.abs(World.y(nx, nz) - World.y(b.x, b.z)) > 0.35) continue;
      b.passing = sign;
      b.ry = Math.atan2(ax, az);
      b.x = nx;
      b.z = nz;
      b.mv = 1;
      return true;
    }
    b.mv = 0;
    return true;
  }
  function step(b, sp) {
    // along the path
    const p = b.path[0];
    if (!p) return (b.mv = 0), true;
    const dx = p[0] - b.x,
      dz = p[1] - b.z,
      l = Math.hypot(dx, dz),
      m = sp * dt;
    b.mv = 1;
    if (Math.abs(b.x - focus.x) < 3 && Math.abs(b.z - focus.z) < 3 && passPlayer(b, dx, dz, l, m)) return false;
    if (l > 0.02) b.ry = Math.atan2(dx, dz);
    if (l <= m) {
      b.x = p[0];
      b.z = p[1];
      b.path.shift();
      if (!b.path.length) return (b.mv = 0), true;
    } else {
      b.x += (dx / l) * m;
      b.z += (dz / l) * m;
    }
    return false;
  }
  function towards(b, x, z, sp) {
    // a few steps without a plan, sliding along walls
    const l = Math.hypot(x - b.x, z - b.z);
    if (l < 0.12) return (b.mv = 0), true;
    const m = Math.min(l, sp * dt),
      q = World.collide(b.x + ((x - b.x) / l) * m, b.z + ((z - b.z) / l) * m);
    b.ry = Math.atan2(x - b.x, z - b.z);
    b.mv = 1;
    if (Math.abs(World.y(q[0], q[1]) - World.y(b.x, b.z)) > 0.45) return (b.mv = 0), true; // not over a wall
    [b.x, b.z] = q;
    return false;
  }
  function pause(b, st, secs) {
    b.L.st = st;
    b.L.t = 0;
    b.L.len = secs;
    b.mv = 0;
  }

  let letter = null; // the one Pell has dropped: { x, z, by }
  function think(b) {
    if (b.mine) return void (b.L.st = 'talk'); // busy with you: friends.js
    const L = b.L,
      u = E.you,
      d = far(b, u),
      who = id(b);
    L.t += dt;
    L.cool -= dt;
    L.meet -= dt;
    L.up = 0;
    if (b.wait > 0) {
      // you are talking to them
      b.wait -= dt;
      b.mv = 0;
      L.st = 'talk';
      L.hold = null;
      if (d < 4 && L.t > 0.4) b.ry = turn(b, u);
      return;
    }
    if (L.st === 'talk') {
      L.cool = 25;
      b.act = null;
      if (friend(b) > 1 && E.free && !L.stop?.wade && L.along !== E.S.total) {
        // a close friend walks a little way with you, once a day, and a heart says why
        L.along = E.S.total;
        emote(b, 'heart', 2.4);
        return pause(b, 'follow', 5 + friend(b));
      }
      return L.P ? head(b) : pause(b, 'walk', 0);
    }
    if (L.st === 'follow') {
      // see you a little way along: beside you, not behind
      const s = (L.side ||= L.n % 2 ? 1 : -1) * 0.95,
        x = u.x + Math.cos(u.ry) * s - Math.sin(u.ry) * 0.25,
        z = u.z - Math.sin(u.ry) * s - Math.cos(u.ry) * 0.25,
        g = Math.hypot(x - b.x, z - b.z);
      if (g > (b.mv ? 0.3 : 0.9)) towards(b, x, z, clamp(g * 2.2, 1.2, 4.6));
      else {
        b.mv = 0;
        b.ry = d < 2.2 && u.mv ? u.ry : turn(b, u);
      }
      b.run = g > 2 ? 1 : 0;
      if (L.t > L.len || d > 7) {
        b.run = 0;
        b.ry = turn(b, u);
        Greet.play(b, 'bye', 'wave', 1.5);
        Sound.voice?.(b.look, 'bye');
        pause(b, 'pause', 1.6);
      }
      return;
    }
    if (L.st === 'pause') {
      if (L.other) b.ry = turn(b, L.other);
      if (L.t > L.len) {
        L.other = null;
        if (!L.P) L.st = 'walk';
        else if (L.keep) L.st = 'do'; // carry on where they were
        else head(b);
        L.t = L.keep || 0;
        L.keep = 0;
      }
      return;
    }
    if (who === 'thimble') {
      if (L.st === 'hide') {
        b.mv = 0;
        if (d < 5 && u.run > 0.3) L.t = Math.min(L.t, 0.6);
        if (L.t > 5.4) {
          b.act = null;
          emote(b, 'spark');
          L.st = 'do';
          head(b);
        }
        return;
      }
      if (d < 4.6 && u.run > 0.25 && u.mv && Math.cos(u.ry - turn(u, b)) > 0.5) {
        pause(b, 'hide', 9);
        b.path = [];
        L.hold = null;
        gesture(b, 'tuck', 60);
        emote(b, 'bang', 0.9);
        Sound.voice?.('thimble', 'eek');
        return;
      }
    }
    if (who === 'pell' && mail(b, L, d)) return;
    if (!L.P) return stroll(b, L, d);
    if (L.st === 'go') {
      b.run = L.once ? 0.4 : L.P.run || 0;
      if (step(b, L.once ? Math.max(L.P.sp, 2.6) : L.P.sp)) {
        b.run = 0;
        if (L.once) {
          // sits down beside you
          L.stop = L.once;
          L.once = null;
          L.st = 'do';
          L.t = 0;
          b.sit = 1;
          b.act = null;
          [b.x, b.z] = L.stop.at;
          b.ry = L.stop.at[2];
          return;
        }
        begin(b, plan(L.P, E.eve));
        b.ry = L.stop.turn ?? L.stop.at[2];
      }
      return;
    }
    // busy at a place
    const s = L.stop;
    b.mv = 0;
    if (who === 'mabel' && tape(b, L)) return;
    if (!b.act) b.ry = s.turn ?? s.at[2];
    if (s.seat) return void (L.t > s.secs && leave(b));
    if (d < 7.5 && d > 1.6 && L.cool < 0 && E.free && s.act !== 'sleep' && !E.you.back) {
      // hello over there!
      L.cool = 30 + Math.random() * 20;
      L.keep = L.t;
      L.other = u;
      const f = friend(b);
      Greet.play(b, 'hi');
      if (f) emote(b, f > 2 ? 'heart' : FEEL[who]);
      Sound.voice?.(b.look, f > 1 ? 'happy' : 'hello');
      return pause(b, 'pause', 1.7);
    }
    if (s.act === 'sleep' && d < 15 && L.t > 1) emote(b, 'sleep', 1);
    if (s.act !== 'sleep' && E.snow && COLD.includes(who) && L.t % 14 < 2.2) {
      if (b.act !== 'shiver') gesture(b, 'shiver', 2.2);
    } else if (!b.act && !L.happy) gesture(b, s.act, s.act === 'pick' ? 1.6 : 600);
    if (L.happy && b.act === s.act) b.act = null;
    s.does?.(b, L, L.t);
    if (L.t > s.secs) leave(b);
  }

  // Pell's post: a letter in hand, and now and then one that gets away
  function mail(b, L, d) {
    if (L.st === 'go' && !L.hold && L.stop.act === 'knock') L.hold = 'letter';
    if (L.st === 'go' && !letter && !L.dropped && L.hold && L.t > 2.2 && d < 13 && b.path.length) {
      L.dropped = 1;
      L.hold = null;
      letter = { x: b.x, z: b.z, t: 0, by: b };
    }
    if (!letter) return false;
    letter.t += dt;
    const u = E.you;
    if (letter.t > 0.8 && E.free && Math.hypot(u.x - letter.x, u.z - letter.z) < 1.05) {
      // you found it first
      const l = letter;
      letter = null;
      gesture(u, 'pick', 1.5);
      puff('spark', l.x, World.y(l.x, l.z) + 0.7, l.z, 0, 0.7, 0, 0.3, 0.8, '#fff3b0', 0, 1);
      Sound.play('find');
      if (d < 16) {
        b.ry = turn(b, u);
        gesture(b, 'cheer', 1.44);
        emote(b, 'heart');
        Sound.voice?.('pell', 'happy');
        L.other = u;
        pause(b, 'pause', 1.8);
      }
      E.kind(b); // one step closer
      return true;
    }
    if (letter.t < 2.4) return false;
    if (L.st !== 'back') {
      L.st = 'back';
      L.t = 0;
      emote(b, 'bang');
      Sound.voice?.('pell', 'oh');
      gesture(b, 'look', 1.1);
      b.mv = 0;
      return true;
    }
    if (L.t < 1.2) {
      if (L.t > 1.1) route(b, letter.x, letter.z);
      return true;
    }
    b.run = 1;
    if (step(b, 3.1) && L.t > 1.4) {
      b.run = 0;
      if (b.act !== 'pick') gesture(b, 'pick', 1.5);
      if (b.actT > 0.6 || L.t > 30) {
        letter = null;
        const k = L.i;
        head(b);
        L.i = k;
        L.hold = 'letter';
        pause(b, 'pause', 0.9);
      }
    }
    return true;
  }

  // Mabel measures anybody who comes past, you included
  function tape(b, L) {
    if (L.st === 'tape') return true;
    if (L.m) {
      const o = L.m,
        g = far(b, o);
      if (L.mt === undefined) {
        if (g > 1.25 && g < 4.5 && L.t < 9) towards(b, o.x, o.z, 2.4);
        else {
          b.mv = 0;
          L.mt = 0;
          gesture(b, 'habit', 4.4);
          Sound.voice?.('mabel', 'hm');
        }
        return true;
      }
      L.mt += dt;
      b.mv = 0;
      if (g < 5) b.ry = turn(b, o);
      if (L.mt > 3.2 && !L.said) (L.said = 1), emote(b, 'spark');
      if (L.mt > 4.6) {
        L.m = null;
        L.tapeAt = t + 26;
        L.mt = undefined;
        head(b);
      }
      return true;
    }
    if (t < (L.tapeAt || 0)) return false;
    let o = E.free && far(b, E.you) < 3.4 ? E.you : null;
    for (const p of E.pals) if (!o && p !== b && p.L && far(b, p) < 3 && (p.L.st === 'walk' || p.L.st === 'go')) o = p;
    if (!o) return false;
    L.m = o;
    L.said = 0;
    L.t = 0;
    b.act = null;
    if (o.L) {
      b.L.other = null;
      o.L.other = b;
      pause(o, 'pause', 5);
      emote(o, 'question');
    }
    return true;
  }

  // people without a trade: they stroll, stop, look, and dance if there is music
  function stroll(b, L, d) {
    if (tune && tune.L.st === 'do' && far(b, tune) < 5.5) {
      if (L.st !== 'dance') {
        if (!b.path.length || far(b, tune) < 3) {
          b.path.length = 0;
          b.mv = 0;
          pause(b, 'dance', 12 + Math.random() * 14);
          L.t = 0;
        }
      }
    }
    if (L.st === 'dance') {
      b.ry = turn(b, tune || E.you) + Math.sin(t * 1.3 + L.n) * 0.5;
      if (!b.act) gesture(b, 'dance', 600);
      if (dice(0.12)) emote(b, 'note');
      if (L.t < L.len && tune?.L.st === 'do') return;
      b.act = null;
      gesture(b, 'bow', 1.5);
      L.st = 'walk';
      L.t = 0;
      route(b, ...pick(WALKS));
      return;
    }
    if (step(b, 1.7)) {
      if (d < 6 && d > 1.8 && L.cool < 0 && E.free) {
        L.cool = 40;
        L.other = E.you;
        gesture(b, 'wave', 1.5);
        return pause(b, 'pause', 1.7);
      }
      if (L.t > 6 + (L.n % 3) * 2) {
        L.t = 0;
        // one in two goes to hear the music
        if (tune && L.n % 2) route(b, tune.x + (Math.random() * 2.6 - 1.3), tune.z + 1.6 + Math.random());
        else route(b, ...pick(WALKS));
      } else if (L.t > 2 && !b.act && dice(0.2)) gesture(b, pick(['look', 'pick']), 1.6);
    }
  }

  // two who cross paths stop for a moment
  let meetAt = 0;
  function meet() {
    if (t < meetAt) return;
    meetAt = t + 0.4;
    const P = E.pals;
    for (let i = 0; i < P.length; i++)
      for (let j = i + 1; j < P.length; j++) {
        const a = P[i],
          b = P[j];
        if (!a.L || !b.L || a.L.meet > 0 || b.L.meet > 0 || far(a, b) > 2 || !near(a.x, a.z)) continue;
        if (!(a.L.st === 'go' || a.L.st === 'walk') && !(b.L.st === 'go' || b.L.st === 'walk')) continue;
        if (!['go', 'walk', 'do'].includes(a.L.st) || !['go', 'walk', 'do'].includes(b.L.st) || a.L.stop?.wade || b.L.stop?.wade) continue;
        for (const [p, q, k] of [[a, b, 0], [b, a, 1]]) {
          p.L.keep = p.L.st === 'do' ? p.L.t : 0;
          p.L.meet = 45;
          p.L.other = q;
          pause(p, 'pause', 3);
          p.act = null;
          Greet.play(p, 'hi', k ? 'bow' : 'wave', 1.5);
          later2(k * 0.7 + 0.2, p, FEEL[id(p)] || pick(['note', 'spark', 'star']));
        }
      }
  }
  const soon = [];
  const later2 = (s, b, kind) => soon.push({ s, b, kind });

  /* ---------- a neighbour with a present ---------- */
  let gift = null; // { b, t }
  const BRINGS = { truffle: ['ground', 4], burl: ['wood', 5], mabel: ['ground', 4], nutmeg: ['fruit', 5], swatch: ['ground', 5], curtis: ['shell', 4], penny: ['shell', 5], rory: ['ground', 3], iris: ['ground', 4], rusty: ['wood', 4], poppy: ['ground', 5], tumble: ['wood', 3], basil: ['fruit', 4], olive: ['shell', 4], pell: ['ground', 3], bram: ['fish', 2], thimble: ['shell', 4], nim: ['ground', 4], juniper: ['fruit', 4], marlo: ['fish', 3], quill: ['shell', 4], hush: ['wood', 3], finlo: ['fish', 3] };
  function bring(pals, S) {
    gift = null;
    const L = pals.filter((b) => b.r && (S.told[b.r.id] || 0) > 0);
    if (!L.length || S.giftDay === S.total || (S.total * 7) % 3 === 0) return; // two mornings in three
    const b = L[(S.total * 5) % L.length],
      [x, z] = World.collide(-0.9, 1.5);
    gift = { b, t: 0 };
    [b.x, b.z] = World.collide(x + 1.25, z + 0.25);
    b.y = World.y(b.x, b.z);
    b.ry = b.R.g.rotation.y = -1.3;
    b.L.cool = 20;
    b.L.stop = null;
    b.L.other = null;
    pause(b, 'pause', 3.4);
    gesture(b, 'bow', 1.6);
    later2(1.4, b, 'heart');
  }
  // it is handed over when you talk to them
  function give(b) {
    if (!E || gift?.b !== b) return false;
    gift = null;
    for (let i = 0; i < 8; i++) puff('spark', b.x, b.y + 0.7, b.z, Math.cos(i * 0.785) * 1.3, 1.6, Math.sin(i * 0.785) * 1.3, 0.16, 0.9, '#ffe27a', 2.4, 1);
    E.present(id(b), ...BRINGS[id(b)]);
    return true;
  }
  function unwrap() {
    // carried in front of them, wherever they go
    const { b } = gift,
      c = Math.cos(b.ry),
      q = Math.sin(b.ry),
      d = 0.52 * b.R.size;
    gift.t += dt;
    put('gift', 0, b.x + q * d, b.y + 0.62 * b.R.size + Math.sin(t * 3) * 0.02, b.z + c * d, b.ry, 0.8);
    if (dice(0.8)) puff('spark', b.x + q * d + Math.random() * 0.6 - 0.3, b.y + 0.9, b.z + c * d, 0, 0.2, 0, 0.11, 0.8, '#fff3b0', 0, 1);
  }

  /* ---------- animals ---------- */
  let A = null;
  function animals() {
    const perch = [
      [-9.2, shore(-9.2, 1.1)],
      [-1.8, shore(-1.8, 1)],
      [5.8, shore(5.8, 1.3)],
      [12.8, -25.6],
      [18.2, -23.4],
      [-19, shore(-19, 1.4)],
      [1.4, shore(1.4, 2.2)],
      [15.2, -26.2],
      [9.4, shore(9.4, 1.6)],
      [-13, shore(-13, 1)],
    ];
    const rim = (a) => {
      let r = 0.5;
      while (World.pondD(World.POND[0] + Math.cos(a) * r, World.POND[1] + Math.sin(a) * r) < 0.22 && r < 9) r += 0.1;
      return [World.POND[0] + Math.cos(a) * r, World.POND[1] + Math.sin(a) * r];
    };
    A = {
      perch,
      gulls: Array.from({ length: GULLS }, (_, i) => ({ x: perch[i][0], z: perch[i][1], y: 0, at: i, f: -1, ry: i * 1.3, t: i * 2 })),
      crabs: [-7.8, -3, -14, 6.6].map((x, i) => ({ x, z: shore(x, 1.5), hx: x, ry: 0, t: i, v: 0, hide: 0 })),
      flies: [[9.5, 12.4], [11.5, 11.2], [-17, 12.6], [6.8, 7.6], [16.4, -2.2], [-26.6, -22]].map(([x, z], i) => ({ x, z, i })),
      darts: [0, 1].map((i) => ({ i })),
      frogs: [0.5, 1.35, 5.4].map((a, i) => ({ home: rim(a), a, f: -1, away: 0, t: i * 1.7 })),
      hog: { x: 6.6, z: 9.2, ry: 0, t: 0, ball: 0, i: 0 },
    };
  }
  const GLIDE = 3.4;
  function gull(g, i) {
    const u = E.you;
    g.t += dt;
    if (g.f < 0) {
      if (!near(g.x, g.z)) return;
      const d = far(g, u);
      if ((d < 3.4 && (u.mv || d < 1.8)) || (d < 5 && u.run > 0.5 && u.mv)) {
        // off! to somewhere quieter, and the neighbours follow
        let to = g.at;
        for (let k = 1; k < A.perch.length; k++) {
          const j = (g.at + k * 3 + i) % A.perch.length,
            p = A.perch[j];
          if (Math.hypot(p[0] - u.x, p[1] - u.z) > 8 && !A.gulls.some((o) => o.at === j)) {
            to = j;
            break;
          }
        }
        g.f = 0;
        g.from = [g.x, g.z];
        g.at = to;
        if (d < 5) Sound.voice?.('gull', 'eek');
      }
      Wild.gull(g, i, World.y(g.x, g.z), dt);
      return;
    }
    g.f += dt / GLIDE;
    const k = Math.min(1, g.f),
      p = A.perch[g.at],
      e = k * k * (3 - 2 * k),
      sx = g.from[0],
      sz = g.from[1],
      side = Math.sin(k * Math.PI) * 5, // a wide curve out over the water
      ox = g.x,
      oz = g.z;
    g.x = lerp(sx, p[0], e);
    g.z = lerp(sz, p[1], e) - side;
    g.y = Math.max(0, lerp(World.y(sx, sz), World.y(p[0], p[1]), k)) + Math.sin(k * Math.PI) * 3.4; // down from above, not through the rock pools
    if (dt) g.ry = Math.atan2(g.x - ox, g.z - oz);
    const flap = k < 0.35 || k > 0.8 ? Math.sin(g.t * 24) * 0.75 : Math.sin(g.t * 5) * 0.14 + 0.12;
    if (near(g.x, g.z + 6, 34)) {
      const brake = smooth(0.86, 0.95, k); // leans back on spread wings before the feet touch the sand
      frame(g.x, g.y, g.z, g.ry, 1.15, (k < 0.2 ? -0.3 : 0.1) - brake * 0.55);
      limb('gull', i, 0, 0, 0);
      limb('gullhead', i, 0, 0.36, 0.12, brake * 0.5);
      for (const s of [0, 1]) limb('wing', i * 2 + s, (s ? 1 : -1) * 0.09, 0.33, 0.035, 0, 0, (s ? 1 : -1) * (flap + brake * 0.35), 1.17);
    }
    if (k >= 1) {
      g.f = -1;
      g.x = p[0];
      g.z = p[1];
      g.is = '';
      g.u = 0;
    }
  }
  function crab(c, i) {
    if (!near(c.x, c.z)) return;
    const u = E.you,
      d = far(c, u);
    c.t += dt;
    if (d < 2.7 && !c.hide && u.mv) {
      c.v = (c.x > u.x ? 1 : -1) * 3.2;
      if (Math.abs(c.x - c.hx) > 3.4) {
        c.hide = 5; // far enough: into the sand
        for (let j = 0; j < 4; j++) puff('bubble', c.x + (j - 1.5) * 0.09, World.y(c.x, c.z) + 0.2, c.z + 0.1, (j - 1.5) * 0.08, 0.35 + j * 0.07, 0, 0.05 + (j % 2) * 0.03, 1.2 + j * 0.2, '#ffffff');
      }
    } else if (c.t > 2.4) {
      c.t = 0;
      c.wave = Math.random() < 0.5 ? 1 : 0; // a big slow wave with one claw, to whom it may concern
      c.v = c.fun > 0.5 || Math.random() < 0.5 ? 0 : (c.x > c.hx ? -1 : 1) * (0.5 + Math.random() * 0.5);
    }
    if (c.hide > 0) {
      c.v = 0;
      c.hide = d < 2.5 ? 2 : c.hide - dt;
      if (c.hide <= 0) (c.hide = 0), (c.hx = c.x);
    }
    c.dug = (c.dug || 0) + ((c.hide ? 1 : 0) - (c.dug || 0)) * Math.min(1, dt * 7);
    c.v *= Math.abs(c.v) > 1.2 ? Math.exp(-dt * 0.8) : 1;
    if (c.v && !World.stands(c.x + Math.sign(c.v) * 0.35, c.z, 0.12)) c.v = Math.abs(c.v) > 1.2 ? ((c.hide = 4), 0) : 0; // a rock or a boat in the way: stop, or dig in when it is chased
    c.x = clamp(c.x + c.v * dt, -20, 12);
    if (c.v) {
      const s = World.shoreD(c.x, c.z); // keep to the wet sand
      c.z += clamp(1.5 - s, -1, 1) * dt * 2.4;
    }
    const w = c.v ? Math.sin(c.t * 34) : 0;
    // stand still beside it and it dances for you: two steps this way, two steps that way, claws in the air
    c.fun = (c.fun || 0) + ((d < 4.6 && !u.mv && !c.hide && Math.abs(c.v) < 1.2 ? 1 : 0) - (c.fun || 0)) * Math.min(1, dt * 2.5);
    const beat = t * 5.2 + i,
      sway = Math.sin(beat * 0.5) * c.fun,
      scared = Math.abs(c.v) > 1.4 ? 1 : 0,
      hi = c.wave && !c.v ? Math.sin(Math.min(1, c.t / 2.3) * Math.PI) * (1 - c.fun) : 0;
    frame(c.x + sway * 0.16, World.y(c.x, c.z) - c.dug * 0.27 + Math.abs(w) * 0.025 + Math.abs(Math.sin(beat)) * 0.05 * c.fun, c.z, Math.sin(i) * 0.3, 1.25, 0, w * 0.12 + sway * 0.16);
    limb('crab', i, 0, 0, 0);
    for (const q of [0, 1]) {
      const s = q ? 1 : -1,
        lift = scared * 0.9 + (0.55 + 0.45 * Math.sin(beat + q * Math.PI)) * 1.15 * c.fun + (q === i % 2 ? hi * (1.1 + 0.35 * Math.sin(c.t * 7)) : 0) + 0.06 * Math.sin(t * 2 + i + q);
      limb('claw', i * 2 + q, s * 0.17, 0.15, 0.08, -lift * 0.35, 0, s * lift * 0.75);
    }
  }
  function frog(f, i) {
    const [hx, hz] = f.home;
    if (!near(hx, hz)) return;
    f.t += dt;
    const face = Math.atan2(World.POND[0] - hx, World.POND[1] - hz),
      ex = lerp(hx, World.POND[0], 0.42),
      ez = lerp(hz, World.POND[1], 0.42);
    if (f.f < 0 && !f.away && Math.hypot(E.you.x - hx, E.you.z - hz) < 2.6) f.f = 0;
    if (f.away > 0) {
      f.away -= dt;
      if (f.away <= 0) f.f = 2; // back again
      return;
    }
    if (f.f >= 0) {
      const back = f.f >= 2;
      f.f += dt * 1.9;
      const k = Math.min(1, back ? f.f - 2 : f.f),
        a = back ? 1 - k : k;
      put('frog', i, lerp(hx, ex, a), lerp(World.y(hx, hz), World.y(ex, ez) - 0.25, a) + Math.sin(k * Math.PI) * 0.9, lerp(hz, ez, a), back ? face + Math.PI : face, 1.3, Math.cos(k * Math.PI) * -0.6);
      if (k >= 1) {
        f.f = -1;
        if (!back) {
          f.away = 7 + Math.random() * 5;
          splash(ex, World.y(ex, ez) + 0.06, ez, 0.9);
          Sound.voice?.('frog', 'plop');
        }
      }
      return;
    }
    const c = Math.max(0, Math.sin(f.t * 1.4 + i)) ** 6;
    // on warm evenings they sing in turn, and each croak lifts a note over the reeds
    if (E.night > 0.35 && c > 0.95 && !f.sung && Math.sin(t * 0.3) > -0.2) puff('note', hx, World.y(hx, hz) + 0.55, hz, 0.1 * (i - 1), 0.42, 0, 0.15, 1.8, i % 2 ? '#d8f0a0' : '#fff3b0', 0, 1);
    f.sung = c > 0.5;
    put('frog', i, hx, World.y(hx, hz), hz, face + Math.PI + 0.4 * (i - 1), 1.3, 0, 0, 1.3 * (1 + c * (E.night > 0.35 ? 0.2 : 0.12)));
  }
  function insects() {
    if (E.season !== 1 && E.night < 0.35 && !E.rain)
      for (const f of A.flies) {
        if (!near(f.x, f.z)) continue;
        const a = t * 0.5 + f.i * 2.1,
          x = f.x + Math.sin(a) * 1.7 + Math.sin(a * 2.7) * 0.5,
          z = f.z + Math.cos(a * 1.3) * 1.2,
          y = World.y(x, z) + 0.95 + Math.sin(a * 3.1) * 0.35,
          ry = Math.atan2(Math.cos(a) * 1.7, -Math.sin(a * 1.3) * 1.56);
        Wild.fly(f, x, y, z, ry);
      }
    if (E.season !== 1 && E.night < 0.35 && near(...World.POND))
      for (const f of A.darts) {
        // hang still, then dash
        const k = t * 0.55 + f.i * 3.7,
          s = Math.floor(k),
          q = smooth(0.62, 0.95, k - s),
          px = (j) => World.POND[0] + Math.sin(j * 2.4 + f.i) * 2.6,
          pz = (j) => World.POND[1] + Math.cos(j * 3.7 + f.i) * 1.9,
          x = lerp(px(s), px(s + 1), q),
          z = lerp(pz(s), pz(s + 1), q);
        put('dart', f.i, x, 1.15 + Math.sin(t * 2 + f.i) * 0.08, z, Math.atan2(px(s + 1) - px(s), pz(s + 1) - pz(s)), 1.3, 0, Math.sin(t * 60) * 0.06);
      }
    if (E.season !== 1 && E.night > 0.35 && !E.rain) {
      // fireflies keep to the water's edge, the pond, the meadow, and drift round you a little
      const q = PLAN.quill.eve[0].wade;
      for (let i = 0; i < 20; i++) {
        const h = i < 9 ? 0 : i < 15 ? 1 : i < 20 ? 2 : 3,
          cx = h === 0 ? q[0] : h === 1 ? -18 : h === 2 ? 9.5 : focus.x,
          cz = h === 0 ? q[1] + 0.6 : h === 1 ? 12.6 : h === 2 ? 12 : focus.z - 3;
        if (h < 3 && !near(cx, cz)) continue;
        const a = t * (0.16 + (i % 5) * 0.03) + i * 2.4,
          x = cx + Math.sin(a) * (1.4 + (i % 4)) + Math.sin(a * 2.3) * 0.5,
          z = cz + Math.cos(a * 1.2) * (1 + (i % 3) * 0.8),
          g = World.y(x, z),
          up = 0.7 + (i % 4) * 0.33 + Math.sin(a * 3) * 0.25,
          on = Math.max(0, Math.sin(t * 1.5 + i * 1.9)) ** 1.5 * E.night;
        spark('glow', x, Math.max(0, g) + up, z, 0.15 + on * 0.05, '#ffe773', 0.12 + on * 0.88, 1);
        if (h === 0 && g < 0.02) spark('glow', x + Math.sin(t * 2 + i) * 0.04, 0.03, z + up * 0.8, 0.16, '#ffd24d', 0.1 + on * 0.5, 1, 0, 1, 1.5);
      }
    }
  }
  const SNUFF = [
    [6.6, 9.2],
    [3.6, 10.6],
    [-3.4, 10.4],
    [-5, 7.4],
    [5.6, 7.8],
  ];
  function hog(h) {
    if (E.night < 0.45 || !near(h.x, h.z)) return;
    const u = E.you,
      d = far(h, u);
    h.t += dt;
    if (d < 2.6 && u.mv && u.run > 0.35) h.scare = 3;
    h.scare = Math.max(0, (h.scare || 0) - dt);
    h.ball += ((h.scare ? 1 : 0) - h.ball) * Math.min(1, dt * 12);
    let go = 0;
    if (!h.scare) {
      if (h.t % 7 > 2.6) {
        const p = SNUFF[h.i];
        go = 1;
        if (towards(h, p[0], p[1], 0.75)) h.i = (h.i + 1) % SNUFF.length;
      }
    }
    put('hog', 0, h.x, World.y(h.x, h.z) + Math.abs(Math.sin(t * 11)) * 0.02 * go, h.z, (h.r = (h.r ?? h.ry) + Math.atan2(Math.sin(h.ry - (h.r ?? h.ry)), Math.cos(h.ry - (h.r ?? h.ry))) * Math.min(1, dt * 5)), 1.25 - h.ball * 0.1, h.ball * 0.9 + (go ? 0 : 0.1 + Math.sin(t * 9) * 0.04), Math.sin(t * 11) * 0.06 * go);
  }

  /* ---------- drawing people's things ---------- */
  const v = new THREE.Vector3(),
    spot = { x: 0, z: 0 };
  function hand(b, i) {
    const h = b.R.hands[i];
    h.updateWorldMatrix(true, false);
    return v.set(0, -0.24, 0.02).applyMatrix4(h.matrixWorld);
  }
  function props(b) {
    const L = b.L,
      who = id(b);
    if (L.hold === 'letter') {
      const h = hand(b, 1);
      put('letter', 0, h.x, h.y + 0.12, h.z, b.R.g.rotation.y + 0.3, 1, -0.2, 0.2);
    } else if (L.hold === 'cloth') {
      const h = hand(b, 1);
      put('cloth', 0, h.x, h.y, h.z, b.ry);
    } else if (L.hold === 'saw') {
      const h = hand(b, 1);
      put('saw', 0, h.x, h.y, h.z, b.R.g.rotation.y, 1, 0.25);
    } else if (L.hold === 'hammer') {
      const h = hand(b, 1);
      put('hammer', 0, h.x, h.y, h.z, b.R.g.rotation.y, 1.1, b.R.hands[1].parent.rotation.x + 2.35);
    } else if (L.hold === 'plank') put('plank', 0, b.x, b.y + b.R.tall * 0.62, b.z, b.R.g.rotation.y + 0.25, 1, 0, 0.06);
    if (L.hold === 'detector') Detect.hold(b, b.act === 'sweep' ? b.actT : t, who);
    const wet = b.brolly;
    if (wet > 0.02) {
      const h = hand(b, 1),
        s = b.R.g.rotation.y;
      put('brolly', L.n % BROLLY.length, lerp(h.x, b.x, 0.25), h.y, lerp(h.z, b.z, 0.25), s, wet * clamp(b.R.tall / 1.75, 0.8, 1.15), 0.06, 0.05);
    }
  }
  const POSED = { face: '', happy: 0, hold: 0 };
  function furniture() {
    // things that stay where they are used
    const J = PLAN.juniper.day[0].at;
    if (scoped && near(J[0], J[1])) hang('stand', 0, J[0], World.y(J[0], J[1]), J[1], J[2], 0, 0, 0.72);
    const S = PLAN.burl.day[0].at;
    if (near(S[0], S[1])) hang('trestle', 0, S[0], World.y(S[0], S[1]), S[1], S[2], 0, 0, 0.78);
    if (near(ROW[0], ROW[1])) for (let i = 0; i < Math.min(8, laid); i++) put('shell', i, row(i, spot).x, World.y(spot.x, spot.z), spot.z, i * 0.95, 1.2);
    BEDS.forEach((B, j) => {
      if (near(...B.at))
        for (let i = 0; i < 4; i++) {
          const x = B.at[0] + (i - 1.5) * 0.46,
            z = B.at[1] - 0.1 + ((i * 7) % 3) * 0.17,
            s = 0.4 + 0.95 * smooth(i * 0.12, 0.6 + i * 0.12, B.n);
          put('bloom', j * 4 + i, x, World.y(x, z) - (1 - B.n) * 0.05, z, i * 1.7, s, B.n < 0.4 ? (0.4 - B.n) * 1.2 : 0, Math.sin(t * 1.5 + i) * 0.06);
        }
    });
    if (deep > 0.02) {
      const h = PLAN.hush.day[0].at;
      if (near(h[0], h[1])) put('drift', 0, h[0], World.y(h[0], h[1]), h[1], h[2], 0.5 + deep * 0.75, 0, 0, 0.3 + deep * 0.9);
    }
    if (letter && near(letter.x, letter.z)) {
      const y = World.y(letter.x, letter.z),
        k = Math.min(1, letter.t * 1.8);
      put('letter', 1, letter.x, y + 0.08 + (1 - k) * 0.7 + (k === 1 ? Math.max(0, Math.sin(t * 4)) * 0.05 : 0), letter.z, 0.4 + (1 - k) * 4, 1.15, -1.1 * k, 0.1);
      if (dice(1)) puff('spark', letter.x, y + 0.35, letter.z, 0, 0.3, 0, 0.15, 0.8, '#fff3b0', 0, 1);
    }
  }

  /* ---------- every frame ---------- */
  function tick(e, pose) {
    if (!solid) return;
    E = e;
    t = e.t;
    dt = e.dt;
    now++;
    n = 0;
    focus = e.you;
    uDay.value = lerp(1, 0.6, e.night);
    const on = e.show;
    solid.visible = soft.visible = on;
    if (!on) return;
    if (!A) animals();
    tune = null;
    for (const b of e.pals) if (b.L && b.L.st === 'do' && b.L.stop?.does === play) tune = b;
    if (!e.still) {
      for (const b of e.pals) if (b.L) think(b);
      meet();
      for (let i = soon.length - 1; i >= 0; i--)
        if ((soon[i].s -= dt) < 0) {
          const [o] = soon.splice(i, 1);
          if (e.pals.includes(o.b)) emote(o.b, o.kind);
        }
    }
    for (const b of e.pals) {
      const L = b.L;
      if (!L) continue;
      // A side view or steep bank shortens the z gap even when a friend is safely far from the lens.
      const nearby = e.town && Math.abs(b.x - e.you.x) < 1.75 && Math.abs(b.z - e.you.z) < 3;
      const show = !(Decorate.on && Decorate.home) && near(b.x, b.z, 30) &&
        (!!b.mine || b.z < World.cam.position.z - 6.6 || (nearby && World.away(b.x, b.y + 1, b.z) > 5)); // true or false, nothing else (swift.js). Nobody's head fills the picture
      const seen = show && World.inView(b.x, b.y + 1, b.z, 6); // 6 metres: a long evening shadow may still reach into the picture
      b.R.g.visible = b.R.g.matrixWorldAutoUpdate = show; // no bones are worked out for people nobody sees
      if (!show || !near(b.x, b.z, 26)) continue;
      const who = id(b),
        free = !b.act || b.act === 'hold' || b.act === 'habit' || b.act === 'sleep',
        up = e.rain && DRY.includes(who) && free && !L.hold && L.st !== 'follow' && !(who === 'bram' && b.act === 'habit');
      b.brolly = (b.brolly || 0) + ((up ? 1 : 0) - (b.brolly || 0)) * Math.min(1, dt * 7);
      POSED.away = !seen;
      POSED.happy = L.happy;
      POSED.hold = b.brolly > 0.4 || L.hold === 'letter' ? 1 : 0;
      POSED.sweep = L.hold === 'detector' && b.act !== 'sweep' ? t : 0;
      POSED.face = e.eve && e.night > 0.3 && (!who || who === 'burl' || who === 'pell') && Math.sin(t * 0.21 + L.n * 2) > 0 ? 'sleepy' : '';
      L.lift += (L.up - L.lift) * Math.min(1, dt * 8);
      b.lift = L.lift + (L.stop?.wade && L.st === 'do' ? 0.02 - (L.stop.sink || 0) : 0);
      pose(b, POSED);
      if (e.eve && !who && !b.mv && dice(0.02)) emote(b, 'sleep');
      props(b);
    }
    if (e.town) {
      Projects.steam(t, e.you, e.night);
      furniture();
      if (gift) unwrap();
      A.gulls.forEach(gull);
      A.crabs.forEach(crab);
      if (!E.snow) A.frogs.forEach(frog); // in winter they sleep in the mud
      Wild.tick(E, t, dt);
      insects();
      hog(A.hog);
    }
    for (const m of motes)
      if (m.on) {
        m.u += dt;
        if (m.u > m.life) {
          m.on = 0;
          continue;
        }
        m.vy -= m.f * dt;
        m.x += m.vx * dt + (m.k === 'bubble' || m.k === 'flake' ? Math.sin(t * 2 + m.s * 90) * 0.25 * dt : 0);
        m.y += m.vy * dt;
        m.z += m.vz * dt;
        const k = m.u / m.life,
          a = Math.min(1, k * 6) * (m.k === 'bubble' ? (k > 0.96 ? 0 : 1) : 1 - k * k);
        spark(m.k, m.x, m.y, m.z, m.k === 'ring' ? m.s * (0.25 + 0.75 * k) : m.s * Math.min(1, 0.4 + k * 5), m.c, a * (m.k === 'ring' ? 0.6 : 1), m.g, m.r + (m.k === 'note' ? Math.sin(t * 3 + m.s * 50) * 0.2 : 0), m.flat);
      }
    // whatever was not used in this frame goes away
    for (let i = 0; i < seen.length; i++)
      if (seen[i] && seen[i] !== now) {
        seen[i] = 0;
        bones.fill(0, i * 16, i * 16 + 16);
      }
    const g = soft.geometry;
    g.instanceCount = n;
    g.attributes.aP.needsUpdate = g.attributes.aQ.needsUpdate = g.attributes.aC.needsUpdate = true;
  }
  return {
    SCOPE,
    set scoped(v) {
      scoped = v;
    },
    arrive,
    startRoutines,
    tick,
    give,
    BRINGS,
    get gifter() {
      return gift?.b || null;
    },
    put,
    frame,
    limb,
    link,
    near,
    spark,
    puff,
    splash,
    join,
    joins,
    get state() {
      return { A, letter, gift, laid, deep, BEDS, tune, PLAN, solid, sprites: n };
    },
  };
})();
