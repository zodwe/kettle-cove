// Running the cafe, as you see it: plates that fly, steam, coins that hop to the jar, petals, table manners,
// and where the order bubbles go. The rules (who comes, what it pays) stay in game.js; nothing here changes them.
const Service = (() => {
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches,
    JAR = [0, Room.COUNTER.top + 0.02, Room.COUNTER.z - 0.22], // the tip jar at the end of the counter, wherever that is
    POTS = (i) => [Room.OX + Room.RING(i)[0], Room.BENCH.top + 0.45, Room.RING(i)[1]],
    { ACTS, NOW: M, arm, env, hump } = Moves;

  /* ---------- waiting and being glad; how everybody eats is in manners.js ---------- */
  // fingers on the table top
  ACTS.drum = (u) => {
    arm(0, 1, -0.98 + Math.max(0, Math.sin(u * 15)) * 0.16, 0.05, -0.6);
    arm(1, 1, -0.98 + Math.max(0, -Math.sin(u * 15)) * 0.16, 0.05, -0.6);
    M.hz += Math.sin(u * 7.5) * 0.09;
    M.smile += 0.2;
  };
  // The plate is down: everybody is glad in their own way, for a second, and then they eat.
  // up on the seat and side to side, fists by the cheeks
  ACTS.wiggle = (u) => {
    const k = env(u, 0, 0.12, 0.95, 1.15),
      s = Math.sin(u * 15);
    arm(0, k, -0.35, 1.35 + s * 0.3, -0.7);
    arm(1, k, -0.35, 1.35 - s * 0.3, -0.7);
    M.rz += s * 0.13 * k;
    M.x += s * 0.035 * k;
    M.hz -= s * 0.17 * k;
    M.y += Math.abs(s) * 0.09 * k;
    M.sq += Math.cos(u * 30) * 0.035 * k;
    M.joy += k;
    M.smile += k * 0.4;
    M.ear0 += s * 0.25 * k;
    M.ear1 -= s * 0.25 * k;
  };
  // quick small claps
  ACTS.clap = (u) => {
    const k = env(u, 0, 0.12, 0.95, 1.15),
      f = Math.abs(Math.sin(u * 14));
    arm(0, k, -1.55, -0.2 + f * 0.62, -0.35);
    arm(1, k, -1.55, -0.2 + f * 0.62, -0.35);
    M.y += f * 0.045 * k;
    M.hx -= 0.1 * k;
    M.hz += Math.sin(u * 7) * 0.1 * k;
    M.joy += k;
    M.open += k * 0.7;
  };
  // hands to the cheeks: for me?
  ACTS.gasp = (u) => {
    const k = env(u, 0, 0.14, 0.95, 1.15),
      melt = env(u, 0.45, 0.6, 0.95, 1.15);
    arm(0, k, -0.7, 1.15, -1.25);
    arm(1, k, -0.7, 1.15, -1.25);
    M.hx -= 0.12 * k * (1 - melt);
    M.big += k * (1 - melt);
    M.open += k * 0.6 * (1 - melt);
    M.joy += melt;
    M.hz += Math.sin(u * 9) * 0.13 * melt;
    M.sq -= hump(u, 0, 0.2) * 0.07 - hump(u, 0.18, 0.4) * 0.05;
  };
  // nose over the plate, a long breath in, and up again beaming
  ACTS.sniff = (u) => {
    const k = env(u, 0, 0.2, 0.55, 0.75),
      up = env(u, 0.6, 0.75, 1, 1.15);
    arm(0, Math.max(k, up), -0.95, 0.05, -0.75);
    arm(1, Math.max(k, up), -0.95, 0.05, -0.75);
    M.bx += k * 0.14;
    M.hx += k * 0.16 - up * 0.16 + Math.sin(u * 30) * 0.02 * k;
    M.shut += k;
    M.joy += up;
    M.sq += up * 0.05;
  };
  // all gone: a hand on a full tummy
  ACTS.full = (u) => {
    const k = env(u, 0, 0.15, 0.85, 1.05);
    arm(0, k, -0.85, -0.25 + Math.sin(u * 12) * 0.12, -1.15);
    arm(1, k, -0.85, -0.25 - Math.sin(u * 12) * 0.12, -1.15);
    M.bx -= 0.1 * k;
    M.hx -= 0.08 * k;
    M.sq += 0.045 * k * (1 + Math.sin(u * 12) * 0.4);
    M.joy += k;
    M.smile += k * 0.4;
  };
  const GLAD = { pell: 'clap', bram: 'sniff', thimble: 'wiggle', nim: 'gasp', juniper: 'clap', marlo: 'sniff', quill: 'sniff', hush: 'gasp', finlo: 'wiggle' },
    GLADS = ['wiggle', 'clap', 'gasp', 'sniff'],
    glad = (c) => (c.reg && GLAD[c.reg.id]) || GLADS[c.id % 4],
    ALL = 0.62; // how much later the first bite comes because of it
  const CUPS = { tea: 1, chai: 1, moonmilk: 1, cocoa: 1, mocha: 1, blossom: 1 },
    // how this guest has this dish: a drink is drunk, all else is eaten
    manner = (c) => {
      if (!c.way) {
        c.way = c.eater = Manners.of(c);
        c.tune = c.reg || c.who ? 0 : ((c.id * 7) % 5) / 2 - 1; // no two strangers sound the same
        if (Sips.DRINK[c.dish]) (c.b.R.sip = Sips.way(c.way, c.dish)), (c.way = 'sip');
      }
      return c.way;
    };

  /* ---------- steam, petals, sparks: one small cloud of points ---------- */
  const N = 150,
    P = []; // { t, life, x, y, z, vx, vy, vz, size, kind, r, g, b, a, spin }
  for (let i = 0; i < N; i++) P.push({ t: 1, life: 0 });
  let geo,
    pts,
    coins,
    jar,
    jarPop = 0,
    heap,
    fill = 0, // coins that fell in today
    burp = 0, // seconds since the jar had too much, 0 when it has not
    popped = 0, // coins it has thrown up again
    next = 0,
    scene;
  const tint = new THREE.Color(),
    pos = new Float32Array(N * 3),
    colr = new Float32Array(N * 4),
    info = new Float32Array(N * 3);
  function puff(x, y, z, vx, vy, vz, size, life, c, a, kind = 0) {
    const p = P[(next = (next + 1) % N)];
    tint.set(c);
    p.x = x; p.y = y; p.z = z;
    p.vx = vx; p.vy = vy; p.vz = vz;
    p.size = size;
    p.life = life;
    p.t = 0;
    p.kind = kind;
    p.r = tint.r; p.g = tint.g; p.b = tint.b;
    p.a = a;
    p.spin = Math.random() * 6;
  }
  const HOT = Object.fromEntries([...DISHES, ...GRANS].map((d) => [d.id, d.kind !== 'cold']));
  // a curl of steam that rises and unwinds
  const wisp = (x, y, z, s = 1) => puff(x + R(0.2) * s, y, z, R(0.05), 0.42 + Math.random() * 0.12, 0, 0.66 * s, 1.7, '#ffffff', 0.62, 3);
  const R = (a) => (Math.random() - 0.5) * a,
    // something went up in smoke: a fat black cloud that rolls apart
    soot = (x, y, z) => {
      for (let i = 0; i < 12; i++) {
        const a = i * 0.52;
        puff(x + Math.cos(a) * 0.12, y + (i % 3) * 0.1, z + 0.1, Math.cos(a) * 0.55, 0.7 + Math.random() * 0.6, Math.sin(a) * 0.3, 0.42 + Math.random() * 0.2, 1.5 + Math.random() * 0.5, i % 4 ? '#3c3644' : '#6a6272', 0.8);
      }
    },
    steam = (x, y, z, s = 1) => puff(x + R(0.16) * s, y, z + R(0.1), R(0.12), 0.42 + Math.random() * 0.25, 0, 0.26 * s, 1.5, '#ffffff', 0.5);
  function pop(x, y, z, cols, n, kind = 2, v = 1.7, big = 0.2) {
    if (calm) return;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + R(0.5),
        q = v * (0.6 + Math.random() * 0.6);
      puff(x, y, z, Math.cos(a) * q, 1.1 + Math.random() * 1.6, Math.sin(a) * q * 0.7, big, 0.75, cols[i % cols.length], 1, kind);
    }
  }
  const PETALS = [['#f7a63a', '#e8643a', '#ffd05a'], ['#ffffff', '#dff0ff', '#ffd3dc'], ['#ff9fbd', '#ffd6e2', '#ffffff'], ['#ffe06a', '#ff9f7a', '#ffffff']];
  // a short happy rush: petals over the whole deck
  function shower(season, n = 60) {
    if (calm) return;
    for (let i = 0; i < n; i++)
      puff(Room.OX + R(Room.w), 3 + Math.random() * 3.6, Room.d / 2 + R(Room.d), 0.25 + R(0.7), -1.25 - Math.random() * 0.8, R(0.4), 0.24 + Math.random() * 0.12, 3 + Math.random() * 1.2, PETALS[season][i % 3], 1, 1);
  }

  /* ---------- coins ---------- */
  const MAXC = 18,
    FULL = 40, // coins that are too much for the jar
    C = [],
    mat = new THREE.Matrix4(),
    qt = new THREE.Quaternion(),
    eu = new THREE.Euler(),
    v3 = new THREE.Vector3(),
    one = new THREE.Vector3(1, 1, 1),
    big = new THREE.Vector3(),
    UP = 0.42, // seconds a coin takes to leap
    HOPS = [[0, 0.38, 1.35], [0.38, 0.72, 0.8], [0.72, 1, 0.55]];
  // n coins jump off the table and hop, hop, hop to the jar
  // up they pop from the table first, turn once in the air, and off they go
  function pay(x, y, z, n, ring) {
    for (let i = 0; i < n && C.length < MAXC; i++) {
      const a = (i / n) * TAU + 0.6;
      C.push({ up: -i * 0.05, t: -i * 0.075, x: x + (n > 1 ? Math.cos(a) * 0.36 : 0), y, z: z + 0.1 + (n > 1 ? Math.sin(a) * 0.22 : 0), x0: x, z0: z, i, ring });
    }
    pop(x, y + 0.2, z, ['#ffe27a', '#fffaf0'], 5, 2, 1.1);
  }
  function moveCoins(dt) {
    let n = 0;
    for (let i = C.length - 1; i >= 0; i--) {
      const c = C[i];
      if (c.up < 1) {
        if (c.up < 0 && c.up + dt / UP >= 0) Sound.play('flick', c.i);
        c.up += dt / UP;
        continue;
      }
      if (c.wait > 0) {
        c.wait -= dt;
        continue;
      }
      c.t += dt / 0.95;
      if (c.t >= 1) {
        C.splice(i, 1);
        jarPop = 1;
        fill++;
        c.ring(c.i);
      }
    }
    for (const c of C) {
      if (c.up < 0) continue;
      if (c.up < 1) {
        // out and up, and it hangs there for a moment
        const e = 1 - (1 - c.up) ** 3,
          s = Math.min(1.35, c.up * 5) - 0.35 * c.up;
        v3.set(lerp(c.x0, c.x, e), c.y + e * 0.75, lerp(c.z0, c.z, e));
        eu.set(1.1 + c.up * 9.4, c.i * 1.3, 0.3);
        coins.setMatrixAt(n++, mat.compose(v3, qt.setFromEuler(eu), big.setScalar(s)));
        continue;
      }
      if (c.back) {
        // up out of the jar and down into it again
        const u = clamp(c.t, 0, 1),
          s = Math.sin(Math.PI * u);
        v3.set(JAR[0] + Math.cos(c.a) * 0.2 * s, JAR[1] + 0.3 + 0.95 * s, JAR[2] + Math.sin(c.a) * 0.14 * s);
        eu.set(1.1 + u * 15, c.i * 1.3, 0.3);
        coins.setMatrixAt(n++, mat.compose(v3, qt.setFromEuler(eu), one));
        continue;
      }
      const t = clamp(c.t, 0, 1),
        h = HOPS[t < 0.38 ? 0 : t < 0.72 ? 1 : 2],
        u = (t - h[0]) / (h[1] - h[0]);
      v3.set(lerp(c.x, JAR[0], t), lerp(c.y + 0.75, JAR[1] + 0.35, t) + 4 * u * (1 - u) * h[2], lerp(c.z, JAR[2], t));
      eu.set(1.1 + t * 13, c.i * 1.3, 0.3);
      coins.setMatrixAt(n++, mat.compose(v3, qt.setFromEuler(eu), one));
    }
    coins.count = n;
    coins.visible = n > 0;
    if (n) coins.instanceMatrix.needsUpdate = true;
    jarPop = Math.max(0, jarPop - dt * 3.4);
    const q = Math.sin(jarPop * 9) * 0.16 * jarPop;
    // Full to the brim: it holds its breath, swells, and burps a few coins into the air. After that there is room again
    let wide = 0,
      tall = 0;
    if (!burp && fill >= FULL && !calm && !C.length) (burp = 0.001), (popped = 0);
    if (burp) {
      burp += dt;
      const hold = smooth(0, 0.7, burp) * (1 - smooth(0.78, 0.86, burp)),
        out = smooth(0.78, 0.88, burp) * (1 - smooth(1, 1.35, burp));
      wide = 0.42 * hold + 0.05 * Math.sin(burp * 46) * hold - 0.16 * out;
      tall = -0.1 * hold + 0.5 * out;
      if (burp > 0.8 && !popped) {
        popped = 1;
        Sound.play('burp');
        for (let i = 0; i < 3; i++) C.push({ up: 1, t: 0, back: 1, wait: i * 0.07, a: 1 + i * 2.1, i, ring: tink });
        puff(JAR[0], JAR[1] + 0.42, JAR[2], 0.1, 0.5, 0.1, 0.42, 0.9, '#fffaf0', 0.7);
        puff(JAR[0], JAR[1] + 0.36, JAR[2], -0.12, 0.34, 0.15, 0.3, 0.8, '#fffaf0', 0.6);
        fill = 16;
      }
      if (burp > 1.5) burp = 0;
    }
    jar.scale.set((1 - q) * (1 + wide), (1 + q) * (1 + tall), (1 - q) * (1 + wide));
    // a full day heaps up over the rim
    const k = 1 - Math.exp(-fill / 45);
    heap.position.y += (0.07 + 0.19 * Math.min(1, k * 1.5) - heap.position.y) * Math.min(1, dt * 6);
    heap.scale.setScalar(0.8 + 0.42 * k);
  }

  /* ---------- plates ---------- */
  const BIG = 1.14, // on the table: a little larger than life, but the table still shows
    FLY = 0.42, // seconds in the air
    STAY = FLY + ALL + Manners.LEN + 0.95; // from the plate taking off to the guest getting up
  // from: where it takes off, or nothing when a waiter sets it down
  function plate(c, from) {
    const f = (c.plate = Sips.DRINK[c.dish] ? Sips.make(c.dish) : food3(c.dish)),
      [x, z] = Room.TB[c.tb],
      y = World.y(x, z) + 0.82;
    c.at = [x, y, z + 0.1];
    c.from = from || [x + 0.5, y + 0.55, z + 0.3];
    c.air = 0;
    c.left = 1;
    f.scale.setScalar(BIG * 0.8);
    f.position.set(...c.from);
    World.scene.add(f);
  }
  function movePlate(c, dt, onLand) {
    const f = c.plate;
    if (!f) return;
    const was = c.air;
    c.air += dt / (c.quick || FLY);
    const u = Math.min(1, c.air),
      [ax, ay, az] = c.from,
      [bx, by, bz] = c.at,
      far = Math.hypot(ax - bx, az - bz);
    f.position.set(lerp(ax, bx, u), lerp(ay, by, u) + 4 * u * (1 - u) * (0.25 + far * 0.24), lerp(az, bz, u));
    f.rotation.y = (1 - u) * -TAU;
    let s = lerp(0.8, 1, u) * BIG,
      q = 0;
    if (u === 1) {
      const w = (c.air - 1) * FLY; // a wobble as it lands
      q = Math.exp(-w * 7) * Math.sin(w * 26 + 1.2) * 0.3;
      if (was < 1) onLand(c, bx, by, bz);
    }
    f.scale.set(s * (1 + q * 0.6), s * (1 - q), s * (1 + q * 0.6));
    if (c.st === 'eat') bite(c, f, dt, bx, by, bz);
  }
  // the food goes where the manners say: along to the mouth, up in the air, on top of a hedgehog
  const lips = new THREE.Vector3(),
    tongues = [];
  function bite(c, f, dt, bx, by, bz) {
    const m = f.userData.food,
      way = manner(c),
      u = c.t - FLY - ALL,
      r = c.b.R.b;
    if (f.userData.portion) f.userData.portion.visible = false;
    if (calm) {
      // three bites and it is gone, or three sips
      const n = clamp(Math.floor((u - 0.2) / 0.8), 0, 3);
      if (n > (c.bites || 0)) (c.bites = n), way === 'sip' ? Sound.drink(c.eater, c.b.R.sip.straw ? 'suck' : 'sip', c.dish, n, c.tune) : Sound.eat(c.eater, c.dish, n, n > 2, c.tune);
      if (way === 'sip') Sips.still(f, u);
      else m.scale.setScalar([1, 0.8, 0.55, 0.001][clamp(Math.floor((u - 0.2) / 0.8), 0, 3)]);
      return;
    }
    if (u <= 0) return;
    if (way === 'sip') {
      const W = c.b.R.sip;
      if (u < Manners.LEN) Sips.heard(W, c.dish, u, c.tune), Sips.move(c.b, f, W, u, bx, by, bz);
      else if (!c.drunk) (c.drunk = 1), Sips.move(c.b, f, W, Manners.LEN, bx, by, bz), Sips.end(c.b.R);
      return;
    }
    const d = Manners.dish(way, u);
    if (d.k || d.plate || d.tongue) {
      const o = r.jaw || r.open || r.head;
      o.getWorldPosition(lips);
      if (d.head) r.head.getWorldPosition(v3), lips.lerp(v3.setY(v3.y + 0.42), d.head);
      else lips.z += r.jaw ? 0.16 : 0.06;
    }
    if (d.plate) {
      const k = d.plate * 0.62;
      f.position.set(lerp(bx, lips.x, k), lerp(by, lips.y - 0.24, k), lerp(bz, lips.z + 0.16, k));
    } else if (u > 0.2) f.position.set(bx, by, bz);
    f.rotation.x = d.plate * -0.75;
    const q = f.scale.x || 1,
      k = d.k,
      s = Math.max(0.001, d.s),
      g = m.scale.x + (s - m.scale.x) * Math.min(1, dt * 22);
    // crumbs at a bite, not while the food is only on its way
    if (c.left - d.s > 0.07 && (!d.s || Math.abs(k - (c.near || 0)) < 0.02)) {
      const near = k > 0.5;
      pop(near ? lips.x : bx, near ? lips.y : by + 0.2, (near ? lips.z : bz) + 0.05, ['#fff0cf', '#e0a765'], d.s ? 3 : 5, 1, 0.38);
      Sound.eat(c.eater, c.dish, (c.bites = (c.bites || 0) + 1), !d.s, c.tune);
    }
    c.left = d.s;
    c.near = k;
    m.scale.setScalar(g);
    // Keep the meal planted. A bite clears the plate before it travels.
    // Iris and Frog have individually timed tongue contact.
    if (way === 'iris' || way === 'frog' || way === 'nim') {
      m.position.set(((lips.x - f.position.x) / q) * k + d.x, ((lips.y - f.position.y) / q - 0.12 * g) * k + d.y + 4 * k * (1 - k) * d.up, ((lips.z - f.position.z) / q) * k + d.z);
      m.rotation.set(d.rx, d.ry, d.rz);
    } else if (k > 0 && g > .02 && !d.plate) {
      let bite = f.userData.portion;
      if (!bite) {
        bite = f.userData.portion = m.clone();
        f.add(bite);
      }
      const lift = smooth(0, .24, k), travel = smooth(.16, 1, k),
        size = Math.min(.36, g * .65) * lift;
      bite.visible = true;
      bite.scale.setScalar(size);
      bite.position.set((lips.x - f.position.x) / q * travel,
        lerp(.25 * g + .26 * lift, (lips.y - f.position.y) / q - .12 * size, travel)
          + 4 * travel * (1 - travel) * Math.max(.17, d.up),
        (lips.z - f.position.z) / q * travel);
      bite.rotation.set(d.rx, d.ry, d.rz);
    }
    if (d.tongue > 0.05) {
      const t = tongues.find((t) => !t.visible) || lick();
      v3.set(bx, by + 0.12, bz).sub(lips).multiplyScalar(d.tongue);
      t.position.copy(lips).addScaledVector(v3, 0.5);
      t.scale.set(1, Math.max(0.01, v3.length()), 1);
      t.quaternion.setFromUnitVectors(big.set(0, 1, 0), v3.normalize());
      t.visible = true;
    }
  }
  function lick() {
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.026, 1, 8), new THREE.MeshLambertMaterial({ color: '#ff7f95' }));
    scene.add(t);
    tongues.push(t);
    return t;
  }

  /* ---------- guests at the table ---------- */
  // just sat down: everybody makes themselves comfortable first
  function sat(c) {
    c.fid = Visits.play(c.b, 'sit') + 0.3;
    c.b.gaze = 0;
  }
  // over which shoulder the kitchen is: the shorter way round to the middle of the room
  function shoulder(b) {
    const s = Math.sin(b.ry);
    b.R.peek = Math.abs(s) > 0.5 ? Math.sign(s) : b.x < Room.OX ? 1 : -1;
  }
  // called for every guest every frame, before they are posed
  function guest(c, dt) {
    const b = c.b;
    if (!b.sit || calm || c.banter) return; // deep in talk (banter.js)
    c.fid = (c.fid ?? 0.7) - dt;
    if (c.st === 'eat') {
      b.gaze = 0;
      const m = manner(c),
        t = c.t - FLY - ALL,
        want = c.t < FLY + 0.05 ? null : t < 0 ? glad(c) : t < Manners.LEN ? 'eat-' + m : 'full';
      if (want === c.did) return;
      c.did = want;
      // Their answer to a wave can land in the same frame as the plate.
      // Let the wave be the welcome, then take the first bite on time.
      if (t < 0 && b.act?.startsWith('wave')) return;
      if (want) gesture(b, want, want.startsWith('eat-') ? 9 : 1.15);
      else if (b.act) b.act = null;
      return;
    }
    if (c.st === 'ready') {
      if (b.act && b.act !== 'cheer') b.act = null;
      b.gaze = null;
      return;
    }
    if (c.fid > 0) return;
    // looking about, a peep at the kitchen when something is cooking for them, and the small habits that are all their own
    const r = Math.random();
    c.fid = 1.3 + Math.random() * 1.8;
    if (r < (c.st === 'cook' ? 0.34 : 0.1) && Visits.has(b, 'peek')) {
      b.gaze = null;
      shoulder(b);
      c.fid = Visits.play(b, 'peek') + 0.5 + Math.random();
    } else if (r < 0.46) b.gaze = (Math.random() < 0.5 ? -1 : 1) * (0.45 + Math.random() * 0.7);
    else if (r < 0.55) b.gaze = null;
    else if (r < 0.76 && !c.reg) {
      b.gaze = 0;
      const s = Visits.play(b, 'wait');
      if (!s) gesture(b, 'drum', 1.5);
      c.fid = (s || 1.5) + 0.7;
    } else {
      b.gaze = 0;
      const s = Moves.habitLen(b.R);
      gesture(b, 'habit', s);
      c.fid = s + 0.6 + Math.random() * 1.5;
    }
  }

  /* ---------- where the order bubbles go ---------- */
  // Every bubble starts over its guest's head and is then pushed off its neighbours, the sign, the faces and the edges.
  let HALF = 34; // a bubble with its ring
  // where the bubbles are while they are being placed, and where they were a round ago
  const sign = [0, 0, 0, 0],
    SPOTS = 64,
    [X, Y, X0, Y0] = Array.from({ length: 4 }, () => new Float64Array(SPOTS));
  function place(L, folk, you, roof, floor, dt, keep = [], dirt = []) {
    const W = World.w;
    HALF = W <= 620 ? 25 : 30;
    if (Cafe.sign && !Room.here(World.focus.x)) {
      const s = Cafe.sign,
        a = World.project(s[0] - s[3], s[1] + s[4], s[2]);
      const x0 = a[0], y0 = a[1],
        b = World.project(s[0] + s[3], s[1] - s[4], s[2]);
      sign[0] = x0; sign[1] = y0; sign[2] = b[0]; sign[3] = b[1];
    }
    for (const c of folk) if (c.b.R) face(c.b);
    if (you.R) face(you);
    const n = Math.min(L.length, SPOTS);
    for (let i = 0; i < n; i++) {
      const c = L[i],
        b = c.b,
        q = World.project(b.x, b.y + b.R.tall + (b.sit ? 0.34 : 0.15), b.z);
      X[i] = c.hx = q[0];
      Y[i] = (c.hy = q[1]) - HALF - 6;
    }
    const board = Cafe.sign && !Room.here(World.focus.x);
    for (let k = 0; k < 24; k++) {
      let far = 0; // how far the bubbles moved in this round
      for (let i = 0; i < n; i++) (X0[i] = X[i]), (Y0[i] = Y[i]);
      for (let i = 0; i < n; i++) {
        if (board) {
          const dx = X[i] - clamp(X[i], sign[0], sign[2]),
            dy = Y[i] - clamp(Y[i], sign[1], sign[3]);
          if (Math.sqrt(dx * dx + dy * dy) < HALF + 1) {
            // out sideways if that is short, otherwise down
            const l = X[i] - (sign[0] - HALF - 1),
              r = sign[2] + HALF + 1 - X[i],
              low = sign[3] + HALF + 1 - Y[i];
            if (l < r && l < low * 1.6) X[i] -= l * 0.5;
            else if (r < low * 1.6) X[i] += r * 0.5;
            else Y[i] += low * 0.5;
          }
        }
        for (let j = 0; j < folk.length; j++) off(i, folk[j].b, folk[j] === L[i]);
        off(i, you, false);
        for (let j = 0; j < dirt.length; j++) {
          // off the sponges, which stay where the dirt is
          if (dirt[j].px === undefined) continue;
          const dx = X[i] - dirt[j].px,
            dy = Y[i] - dirt[j].py,
            d = Math.sqrt(dx * dx + dy * dy) || 1,
            m = HALF + 27; // both circles and a little air
          if (d >= m) continue;
          X[i] += (dx / d) * (m - d) * 0.6;
          Y[i] += (dy / d) * (m - d) * 0.6;
        }
        for (let j = 0; j < keep.length; j++) {
          // off the stove: down over the table, or out sideways if that is shorter
          const k = keep[j],
            l = X[i] + HALF - k[0],
            r = k[2] - X[i] + HALF,
            low = k[3] + HALF - Y[i];
          if (l <= 0 || r <= 0 || low <= 0 || Y[i] + HALF <= k[1]) continue;
          if (l < r && l < low && k[0] > HALF * 2 + 3) X[i] -= l;
          else if (r < low && r <= l) X[i] += r;
          else Y[i] += low;
        }
        X[i] = clamp(X[i], HALF + 3, W - HALF - 3);
        Y[i] = clamp(Y[i], roof + HALF, floor - HALF);
      }
      for (let i = 0; i < n; i++)
        for (let j = 0; j < i; j++) {
          const dx = X[i] - X[j],
            dy = Y[i] - Y[j],
            d = Math.sqrt(dx * dx + dy * dy) || 1;
          if (d >= HALF * 2 + 3) continue;
          const m = (HALF * 2 + 3.5 - d) / d / 2;
          X[i] += dx * m;
          Y[i] += dy * m;
          X[j] -= dx * m;
          Y[j] -= dy * m;
        }
      for (let i = 0; i < n; i++) far = Math.max(far, Math.abs(X[i] - X0[i]), Math.abs(Y[i] - Y0[i]));
      if (far < 0.02) break; // they have found their places
    }
    const k = calm ? 1 : 1 - Math.exp(-dt * 11);
    for (let i = 0; i < n; i++) {
      const c = L[i],
        ox = X[i] - c.hx,
        oy = Y[i] - c.hy;
      if (c.ox === undefined) {
        c.ox = ox;
        c.oy = oy;
      }
      c.ox += (ox - c.ox) * k;
      c.oy += (oy - c.oy) * k;
    }
  }
  function face(b) {
    const q = World.project(b.x, b.y + b.R.tall * 0.78 + (b.sit ? 0.12 : 0), b.z);
    b.fx = q[0];
    b.fy = q[1];
  }
  // bubble i makes room for the face of b
  function off(i, b, own) {
    if (b.fx === undefined) return;
    const dx = X[i] - b.fx,
      dy = Y[i] - b.fy,
      d = Math.sqrt(dx * dx + dy * dy) || 1,
      m = HALF + (own ? 21 : 19);
    if (d >= m) return;
    const q = ((m - d) / d) * 0.6;
    X[i] += dx * q;
    Y[i] += dy * q;
  }

  /* ---------- once, and every frame ---------- */
  function init(sc) {
    scene = sc;
    geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
    geo.setAttribute('aC', new THREE.BufferAttribute(colr, 4).setUsage(THREE.DynamicDrawUsage));
    geo.setAttribute('aS', new THREE.BufferAttribute(info, 3).setUsage(THREE.DynamicDrawUsage));
    pts = new THREE.Points(
      geo,
      new THREE.ShaderMaterial({
        uniforms: { uFocus: U.uFocus, uBend: U.uBend, px: World.pu.px },
        transparent: true,
        depthWrite: false,
        // kind 0 a soft puff, 1 a petal, 2 a four-pointed spark, 3 a curl of steam
        vertexShader: `uniform vec3 uFocus;uniform float uBend,px;attribute vec4 aC;attribute vec3 aS;varying vec4 c;varying vec2 k;void main(){c=aC;k=aS.yz;vec3 w=position;vec2 d=w.xz-uFocus.xz;w.y-=dot(d,d)*uBend;vec4 m=viewMatrix*vec4(w,1.);gl_Position=projectionMatrix*m;gl_PointSize=aS.x*px/-m.z;}`,
        fragmentShader: `varying vec4 c;varying vec2 k;void main(){vec2 p=gl_PointCoord-.5;float a,o=cos(k.x),s=sin(k.x);if(k.y<.5)a=smoothstep(.5,.0,length(p));else if(k.y>2.5){float h=.5-p.y,w=sin(h*7.-k.x)*(.05+.13*h);a=smoothstep(.13,.0,abs(p.x-w)/(.55+h*.6))*sin(3.1416*h);}else{p=mat2(o,-s,s,o)*p;if(k.y<1.5){p.y*=1.5+.9*sin(k.x*1.7);a=smoothstep(.46,.42,length(p));}else{vec2 q=abs(p);a=smoothstep(.034,.02,q.x*q.y*4.)*smoothstep(.5,.4,length(p))+smoothstep(.17,.13,length(p));a=min(a,1.);}}gl_FragColor=vec4(c.rgb,a*c.a);
    #include <colorspace_fragment>
    }`,
      }),
    );
    pts.frustumCulled = false;
    pts.renderOrder = 5;
    const k = new Kit();
    k.c('#ffc62e', [0, 0, 0], 0.15, 0.05, 1, [0, 0, 0], 'gloss', 0);
    for (const s of [-1, 1]) {
      k.t('#ffe58a', [0, s * 0.024, 0], 0.125, 0.12, TAU, [Math.PI / 2, 0, 0], 'gloss');
      k.x('#e89a1c', [0, s * 0.026, 0], 0.07, 0.012, 0.07, 0.005, [0, 0.78, 0], 'gloss');
    }
    coins = new THREE.InstancedMesh(k.mesh('folk', false).children[0].geometry, MAT.gloss, MAXC);
    coins.frustumCulled = false;
    coins.count = 0;
    // the jar they land in
    const j = new Kit();
    j.lathe('#cfeef0', [[0, 0], [0.13, 0], [0.15, 0.04], [0.15, 0.2], [0.12, 0.25], [0.13, 0.28], [0.11, 0.28]], [0, 0, 0], 1, 'gloss');
    j.t('#e8566f', [0, 0.235, 0], 0.125, 0.12, TAU, [Math.PI / 2, 0, 0], 'gloss');
    const h = new Kit();
    for (let i = 0; i < 9; i++) h.c(i % 3 ? '#ffc62e' : '#ffd95e', [Math.cos(i * 1.9) * 0.062 * (1 - i / 14), i * 0.011, Math.sin(i * 1.9) * 0.062 * (1 - i / 14)], 0.055, 0.02, 1, [0.35 * Math.sin(i), 0, 0.35 * Math.cos(i)], 'gloss', 0);
    jar = j.mesh('folk', false);
    heap = h.mesh('folk', false);
    heap.position.y = 0.07;
    jar.add(heap);
    JAR[0] = Room.OX + Room.COUNTER.w - 0.13;
    jar.position.set(...JAR);
    for (const o of [pts, coins, jar]) o.userData.near = 1;
    scene.add(pts, coins, jar);
  }
  let puffT = 0;
  function tick(dt, folk, busy, onLand) {
    if (!pts) return;
    jar.position.x = JAR[0] = Room.OX + Room.COUNTER.w - 0.13; // the counter grows with the room
    moveCoins(dt);
    puffT -= dt;
    for (const t of tongues) t.visible = false;
    const breath = puffT <= 0 && !calm;
    if (breath) puffT = 0.17;
    for (const c of folk) {
      movePlate(c, dt, onLand);
      if (breath && c.plate && c.air > 1 && c.t < 1.6 && HOT[c.dish]) {
        if (Math.random() < 0.3) wisp(c.at[0], c.at[1] + 0.62, c.at[2]);
        if (Math.random() < 0.5) steam(c.at[0], c.at[1] + 0.45, c.at[2], 1.1);
      }
    }
    if (breath)
      for (let i = 0; i < busy.length; i++) {
        if (!busy[i]) continue;
        if (busy[i] === 'burnt') puff(POTS(i)[0] + R(0.2), POTS(i)[1], POTS(i)[2], R(0.2), 0.7, 0, 0.42, 1.8, '#5a5060', 0.6);
        else steam(...POTS(i), 1.1);
      }
    let live = 0;
    for (let i = 0; i < N; i++) {
      const p = P[i];
      if (p.t >= p.life) {
        info[i * 3] = 0;
        colr[i * 4 + 3] = 0;
        continue;
      }
      live++;
      p.t += dt;
      const f = Math.min(1, p.t / p.life);
      if (p.kind === 2) p.vy -= dt * 5;
      const sway = p.kind === 1 ? Math.sin(p.t * 2.6 + p.spin) * 0.7 : p.kind === 0 ? Math.sin(p.t * 3 + p.spin) * 0.12 : 0;
      p.x += (p.vx + sway) * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      pos[i * 3] = p.x;
      pos[i * 3 + 1] = p.y;
      pos[i * 3 + 2] = p.z;
      colr[i * 4] = p.r;
      colr[i * 4 + 1] = p.g;
      colr[i * 4 + 2] = p.b;
      colr[i * 4 + 3] = p.a * (p.kind === 0 || p.kind === 3 ? Math.sin(Math.PI * Math.sqrt(f)) : Math.min(1, (1 - f) * 4) * Math.min(1, f * 8));
      info[i * 3] = p.size * (p.kind === 0 ? 0.7 + f * 1.3 : p.kind === 2 ? 1.2 - f * 0.7 : 1);
      info[i * 3 + 1] = p.spin + p.t * (p.kind === 1 ? 2.4 : p.kind === 3 ? 3.2 : 0);
      info[i * 3 + 2] = p.kind;
    }
    pts.visible = live > 0;
    if (live) for (const k of ['position', 'aC', 'aS']) geo.attributes[k].needsUpdate = true;
  }

  // a rising note for every perfect plate in a row, up a five-note scale; a chord on every fifth
  const chime = (n) => Sound.play('perfect', n); // climbs with each one in a row, every fifth is a flourish
  const tink = (i) => Sound.play('tink', i);

  // the plate is down
  function land(c, x, y, z) {
    if (calm) return;
    if (HOT[c.dish]) {
      for (let i = 0; i < 5; i++) puff(x + R(0.5), y + 0.25, z + R(0.3), R(0.9), 0.55 + Math.random() * 0.3, R(0.4), 0.34, 1.1, '#ffffff', 0.5);
      for (const s of [-1, 0, 1]) wisp(x + s * 0.16, y + 0.55 + (s ? 0 : 0.12), z, 1.15);
    } else pop(x, y + 0.3, z, ['#e6fbff', '#ffffff', '#bfe9ff'], 6, 2, 0.9);
  }
  // plates on the move steam as well
  const trail = (x, y, z, dish) => HOT[dish] && !calm && steam(x, y, z, 0.8);
  const empty = () => (fill = burp = 0);
  return {
    // for the tests: so many coins are in it
    stuff: (n) => (fill = n),
    puff, soot, init, tick, plate, sat, guest, place, pay, pop, shower, steam, land, trail, empty, chime, tink, JAR, CUPS, calm, STAY };
})();
