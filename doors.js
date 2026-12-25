/* Doors you can walk through. A tap on a house still works; whoever simply walks up to a door goes in as well.
   Every building opens in its own way, and you are seen going in: the doorway is a real hole. It is made with a stencil:
     1  the shape of the doorway, where it can be seen, leaves a mark in the picture
     2  where the mark is, everything behind it is forgotten
     3  there a small hall is drawn instead, with the door swinging inwards, and then you.
   Nothing of it exists while no door is in use. Door space: x along the wall, y up, z out towards the street. */
const Doors = (() => {
  const { arch, leaf } = Houses.parts,
    FLAT = [Math.PI / 2, 0, 0],
    IN = 0.2, // where the doorway is cut, just in front of the painted leaf
    /* how each one opens. way: swing, pair (two leaves), vault (first the wheel). wall, floor: what you see of the inside.
       at: when the little touch comes, as a part of the opening; do: that touch */
    LOOK = {
      cafe: { way: 'pair', wall: '#ffe2a6', floor: '#c98f5e', snd: 'open', do: steam },
      home: { way: 'swing', wall: '#ffd9a0', floor: '#c4875a', snd: 'heart', do: (d) => out(d, 'heart', ['#ff8fa6', '#ffb3c1'], 4, 0.5, 0.13) },
      work: { way: 'gate', wall: '#e9c48f', floor: '#a8764e', snd: 'chop', do: (d) => out(d, 'puff', ['#f0d2a0', '#e2b97e'], 8, 1, 0.12, 2) }, // shavings
      tailor: { way: 'drape', wall: '#f3cfd8', floor: '#b98a68', drape: '#c86f92', snd: 'cloth', do: (d) => out(d, 'spark', ['#ffd24d', '#f7a6c4', '#8fd0c8'], 7, 0.7, 0.09) },
      cot1: { way: 'swing', wall: '#cfe6c0', floor: '#c79a6a', snd: 'cheep', ball: 1 }, // a ball rolls out to see who is there
      cot2: { way: 'swing', wall: '#fff3dc', floor: '#d8c3a0', snd: 'plop', do: (d) => out(d, 'drop', ['#ff6f61', '#ffd24d', '#5bb8e8', '#7ed08a', '#b58be0'], 12, 1.7, 0.12, 5) },
      gift: { way: 'pair', wall: '#ffd7e0', floor: '#e8b8a0', snd: 'star', do: (d) => out(d, 'spark', ['#ff6f91', '#ffd24d', '#7cc0ac', '#ffffff'], 14, 1.5, 0.11, 2.4) },
      salon: { way: 'swing', wall: '#d8f0ee', floor: '#d9b7c4', snd: 'snip', do: (d) => out(d, 'bubble', ['#ffffff', '#ffe3f2', '#dff6ff'], 9, 0.55, 0.15, -0.3) },
      bank: { way: 'vault', wall: '#ffdf8a', floor: '#8f8fa8', snd: 'coin', do: (d) => out(d, 'spark', ['#ffd24d', '#ffe89a'], 8, 0.8, 0.11, 1.5) },
      bait: { way: 'swing', wall: '#bfe0e6', floor: '#9a7a5c', snd: 'splash', do: (d) => out(d, 'drop', ['#e4f8ff', '#a8dcf0'], 10, 1.5, 0.1, 5) },
      post: { way: 'swing', wall: '#f6e2b8', floor: '#b98a68', snd: 'flip', mail: 1 }, // two letters flutter out
    },
    OPEN = 0.3, // seconds for a door to swing open
    PACE = 4.2, // metres a second through it
    v = new THREE.Vector3(),
    m = new THREE.Matrix4();
  let on = null, // { id, d, L, way: 'in' | 'out' | 'peek', t, ... }
    calm = false,
    hot = null, // the door you just came out of or looked into: it stays shut until you have turned away from it once
    push = 0,
    gate = 0, // how far the half doors of the workshop are open
    mats = null;

  // where the door of a building is: its size and colours, m from door space to the world, i back again
  function at(id) {
    const d = id === 'cafe' ? Cafe.door : World.homes?.[id]?.door;
    if (!d || !LOOK[id]) return null;
    if (!d.i) {
      d.i = d.m.clone().invert();
      d.ry = Math.atan2(d.m.elements[8], d.m.elements[10]);
      d.y = d.m.elements[13];
    }
    return d;
  }
  const world = (d, x, y, z) => v.set(x, y, z).applyMatrix4(d.m);
  // small things that fly out of a doorway, n of them, by turns in these colours
  function out(d, kind, colours, n, speed, size, fall = 0) {
    const s = Math.sin(d.ry),
      c = Math.cos(d.ry);
    for (let i = 0; i < n; i++) {
      const a = (i / (n - 1) - 0.5) * 2, // left to right
        up = 0.7 + 0.5 * Math.abs(Math.sin(i * 2.4)),
        X = a * speed * 0.9,
        Z = speed * (0.5 + 0.3 * Math.cos(i * 1.9));
      world(d, a * d.w * 0.34, d.h * (0.35 + 0.4 * Math.abs(Math.sin(i * 1.3))), IN + 0.12);
      Life.puff(kind, v.x, v.y, v.z, X * c + Z * s, up * speed, Z * c - X * s, size, 0.9 + 0.3 * Math.abs(a), colours[i % colours.length], fall);
    }
  }
  function steam(d) {
    // out at both sides of the door and up, never a white band across the head of who goes in
    for (let i = 0; i < 6; i++) {
      const a = i % 2 ? 1 : -1;
      v.set(a * (0.5 + 0.04 * i), 0.75 + 0.16 * i, 0.3).applyMatrix4(d.m);
      Life.puff('puff', v.x, v.y, v.z, a * 0.22, 0.4 + 0.05 * i, 0.1, 0.09 + 0.015 * i, 1 + 0.08 * i, '#dcc9ae', -0.1);
    }
  }

  /* ---------- the picture ---------- */
  function paints() {
    if (mats) return mats;
    const mark = (k, o) => Object.assign(MAT[k].userData.whole(), { stencilWrite: true, stencilRef: 1, ...o }),
      only = { stencilFunc: THREE.EqualStencilFunc };
    mats = {
      hole: mark('glow', { stencilZPass: THREE.ReplaceStencilOp, colorWrite: false, depthWrite: false }),
      void: mark('glow', { ...only, depthFunc: THREE.AlwaysDepth }),
      lit: mark('lit', only),
      glow: mark('glow', only),
      win: mark('win', only),
    };
    mats.win.color = MAT.win.color; // by night the pane in the door is lit like all the others
    return mats;
  }
  const dress = (g, order, all) =>
    g.traverse((o) => {
      if (!o.isMesh) return;
      const k = Object.keys(MAT).find((k) => MAT[k] === o.material);
      o.material = all || paints()[k] || paints().lit;
      o.renderOrder = order;
      o.castShadow = o.receiveShadow = false;
      o.frustumCulled = false;
    });
  // the cut-out: the doorway, and a little more where the handle stands out
  function hole(d, mat, order) {
    const k = new Kit();
    arch(k, '#fff1cf', d.w, d.h, IN - 0.01, 0.01, 'glow');
    k.add(GEO.cyl(1, 14), '#fff1cf', [d.w * 0.34, d.h * 0.42, IN + 0.065], [0.09, 0.01, 0.09], FLAT, 'glow', 0);
    const g = k.mesh();
    dress(g, order, mat);
    return g;
  }
  function hall(d, L) {
    const k = new Kit(),
      W = d.w + 1.5,
      H = d.h + 0.6,
      D = 1.7,
      wall = (t) => mixc(L.wall, '#7a4a2e', t);
    // each side darker than the one behind it, as light falls into a hall
    k.lo(L.wall, [0, H / 2, -D], W, H, 0.1, 0.01, [0, 0, 0], 'glow', 0);
    for (const s of [-1, 1]) k.lo(wall(0.16), [(s * W) / 2, H / 2, -D / 2], 0.1, H, D + 0.3, 0.01, [0, 0, 0], 'glow', 0);
    k.lo(wall(0.3), [0, H, -D / 2], W, 0.1, D + 0.3, 0.01, [0, 0, 0], 'glow', 0);
    for (let i = 0; i < 7; i++) k.lo(mixc(L.floor, i % 2 ? '#fff0d0' : '#8a5a3c', 0.1), [(i - 3) * (W / 7), 0.05, -D / 2 + 0.05], W / 7 - 0.015, 0.1, D + 0.35, 0.01, [0, 0, 0], 'glow', 0);
    k.lo(mixc(L.wall, '#ffffff', 0.5), [0, 0.2, -D + 0.07], W, 0.22, 0.06, 0.01, [0, 0, 0], 'glow', 0); // skirting
    k.lo(mixc(L.floor, '#fff4dc', 0.6), [0, 0.105, -0.75], d.w * 0.8, 0.02, 0.9, 0.01, [0, 0, 0], 'glow', 0); // the light on the floor
    const g = k.mesh();
    dress(g, 1.3);
    return g;
  }
  // one leaf that turns on its hinge; s: -1 hinge on the left, 1 on the right
  function wing(d, w, s, L) {
    const k = new Kit(),
      g = new THREE.Group();
    k.push((-s * w) / 2, 0, -0.19, 0, 1);
    leaf(k, w, d.h, d.c, d.frame);
    k.pop();
    const q = k.mesh();
    dress(q, 1.4);
    g.add(q);
    g.position.set((s * d.w) / 2, 0, IN - 0.01);
    g.userData.s = s;
    if (L.way === 'vault') {
      const r = new Kit();
      r.add(GEO.tor(0.14, TAU, 20), '#ffd24d', [0, 0, 0], [0.2, 0.2, 0.2]);
      for (let i = 0; i < 3; i++) r.lo('#ffe07a', [0, 0, 0], 0.38, 0.05, 0.05, 0.02, [0, 0, (i * Math.PI) / 3]);
      r.e('#fff3c4', [0, 0, 0.02], 0.07);
      const wheel = r.mesh();
      dress(wheel, 1.45);
      wheel.position.set((-s * w) / 2, d.h * 0.48, 0.05);
      g.add(wheel);
      g.userData.wheel = wheel;
    }
    return g;
  }
  // the tailor's: a curtain behind the door, drawn aside to the left and the right
  function drapes(d, L) {
    return [-1, 1].map((s) => {
      const k = new Kit();
      for (let i = 0; i < 5; i++) k.add(GEO.cyl(0.92, 10), mixc(L.drape, i % 2 ? '#ffffff' : '#6b2f4c', 0.14), [-s * (0.06 + i * d.w * 0.115), d.h * 0.54, 0], [d.w * 0.075, d.h * 0.96, 0.07]);
      const g = k.mesh();
      dress(g, 1.4);
      g.position.set(s * (d.w / 2 + 0.04), 0, -0.55);
      return g;
    });
  }
  function toy() {
    const k = new Kit();
    k.s('#ff7d6b', [0, 0, 0], 0.13);
    k.add(GEO.tor(0.18, TAU, 16), '#fff6e4', [0, 0, 0], [0.125, 0.125, 0.125]);
    return k.mesh();
  }
  function letter(c) {
    const k = new Kit();
    k.lo('#fffaf0', [0, 0, 0], 0.32, 0.22, 0.02, 0.01);
    k.e(c, [0, 0, 0.015], [0.04, 0.04, 0.012]);
    return k.mesh();
  }
  const made = {}; // built at the first visit, then kept; the cafe gets a new door whenever it changes
  function build(id, d, L) {
    const old = made[id];
    if (old?.d !== d) {
      old?.g.traverse((o) => o.isMesh && o.geometry.dispose());
      made[id] = { d, ...parts(d, L) };
    }
    const { g, wings, cloth, extra } = made[id];
    World.scene.add(g);
    return { g, wings, cloth, extra };
  }
  function parts(d, L) {
    const g = new THREE.Group();
    g.matrixAutoUpdate = false;
    g.matrix.copy(d.m);
    if (L.way === 'gate') return { g, wings: [], cloth: [], extra: [] }; // the workshop is an open barn: its two half doors hang there always (houses.js)
    const far = hole(d, paints().void, 1.1);
    far.traverse((o) => {
      if (!o.isMesh) return;
      o.onBeforeRender = (R) => R.getContext().depthRange(1, 1); // as far away as can be
      o.onAfterRender = (R) => R.getContext().depthRange(0, 1);
    });
    g.add(hole(d, paints().hole, 1), far, hall(d, L));
    const wings = L.way === 'pair' ? [wing(d, d.w / 2, -1, L), wing(d, d.w / 2, 1, L)] : [wing(d, d.w, -1, L)],
      cloth = L.way === 'drape' ? drapes(d, L) : [],
      extra = L.ball ? [toy()] : L.mail ? [letter('#e0604f'), letter('#5b93c9')] : [];
    g.add(...wings, ...cloth, ...extra);
    return { g, wings, cloth, extra };
  }
  // you are drawn after the hall, so that you can stand in it
  function lift(you, up) {
    if (up) (on.was = []), you.R.g.traverse((o) => o.isMesh && (on.was.push([o, o.renderOrder]), (o.renderOrder = on.L.way === 'gate' ? o.renderOrder : 2)));
    else for (const [o, r] of on.was || []) o.renderOrder = r;
  }
  // how far the door is open, 0 to 1
  function show(u, t) {
    const { d, L, g, wings, cloth, extra } = on,
      turn = L.way === 'vault' ? smooth(0.38, 1, u) : u,
      e = 1 - (1 - turn) ** 3,
      a = (L.way === 'pair' ? 1.75 : 1.85) * e + 0.12 * Math.sin(e * Math.PI) * (1 - e); // it swings a little too far
    if (L.way === 'gate') gate = e;
    for (const w of wings) {
      w.rotation.y = -w.userData.s * a;
      if (w.userData.wheel) w.userData.wheel.rotation.z = -smooth(0, 0.4, u) * 4.2;
    }
    cloth.forEach((c) => c.scale.set(1.02 - 0.72 * smooth(0.35, 1, u), 1, 1 + 0.6 * u));
    extra.forEach((o, i) => {
      const s = clamp(t * 1.5 - i * 0.18, 0, 1);
      o.visible = t > 0.12;
      if (L.ball) o.position.set(d.w * (0.1 + 0.62 * s), 0.13 + Math.abs(Math.cos(s * 7.5)) * 0.42 * (1 - s), 0.3 + 0.85 * s), (o.rotation.z = -s * 8);
      else o.position.set((i ? 1 : -1) * (0.1 + 0.5 * s), d.h * 0.6 + Math.sin(s * 2.7) * 0.5 - s * s * d.h * 0.5, 0.35 + 0.7 * s), o.rotation.set(Math.sin(s * 9 + i) * 0.7, (i ? -1 : 1) * s * 2, Math.sin(s * 6) * 0.5);
      o.scale.setScalar(Math.min(1, s * 6 + 0.01) * smooth(1.35, 1.1, t));
    });
    g.updateMatrixWorld(true);
  }
  function end() {
    const { g, y, then, way } = on;
    World.scene.remove(g);
    gate = 0;
    lift(y, 0);
    if (way !== 'peek') y.mv = y.vx = y.vz = 0;
    on = null;
    return then;
  }

  /* ---------- in, out, or only a look ---------- */
  // way in: you walk through, and then() is called while you do. out: you come out to `to`. peek: it opens and shuts, you stay.
  // Answers whether there is anything to see; if not, then() is not called.
  function play(id, way, y, then, to) {
    if (on) finish();
    const d = at(id);
    if (!d || calm) return false;
    const L = LOOK[id],
      p = v.set(y.x, d.y, y.z).applyMatrix4(d.i);
    if (way !== 'out' && (p.z < 0.2 || Math.hypot(p.x, p.z) > 3.6)) return false; // opened from far away, by a button
    on = { id, d, L, way, y, then, t: 0, open: way === 'out' ? 1 : 0, ...build(id, d, L) };
    gate = 0;
    if (way === 'peek') return show(0, 0), Sound.play(L.snd), true;
    lift(y, 1);
    const P = way === 'in' ? [[p.x, p.z], [0, 0.85], [0, -0.75]] : [[0, -0.75], [0, 0.85]];
    if (way === 'out') {
      const q = v.set(to[0], d.y, to[1]).applyMatrix4(d.i);
      P.push([q.x, q.z]);
    }
    on.path = P;
    on.s = 0; // how far along
    on.at = P.map((q, i) => (i ? Math.hypot(q[0] - P[i - 1][0], q[1] - P[i - 1][1]) : 0)); // metres from corner to corner
    on.len = on.at.reduce((a, b) => a + b, 0);
    y.path = [];
    if (way === 'in') Sound.play(L.snd);
    else put(0);
    show(on.open, 0);
    return true;
  }
  // stand so many metres along the way
  function put(s) {
    const { path, at, y, d } = on;
    let i = 1;
    while (i < path.length - 1 && s > at[i]) s -= at[i++];
    const u = at[i] ? clamp(s / at[i], 0, 1) : 1,
      a = path[i - 1],
      b = path[i],
      x = lerp(a[0], b[0], u),
      z = lerp(a[1], b[1], u);
    world(d, x, 0, z);
    y.x = v.x;
    y.z = v.z;
    if (at[i] > 0.05) y.ry = Math.atan2(b[0] - a[0], b[1] - a[1]) + d.ry;
    y.lift = Math.max(0, d.y + 0.1 - World.y(y.x, y.z)) * smooth(0.75, 0.35, z); // over the doorstep, onto the floor
  }
  function finish() {
    if (!on) return;
    const y = on.y;
    if (on.way === 'out') put(on.len);
    y.lift = 0;
    end();
  }
  function tick(dt) {
    if (!on) return;
    const { way, y, L, d } = on;
    on.t += dt;
    const slow = L.way === 'vault' ? 1.7 : 1;
    if (!on.told && L.do && way !== 'out' && on.t > OPEN * 0.45 * slow) (on.told = 1), L.do(d);
    if (way === 'peek') {
      show(clamp(on.t / OPEN, 0, 1) * smooth(1.55, 1.25, on.t), on.t);
      if (on.t > 1.6) end();
      return;
    }
    // you are at the doorstep when the door is open wide enough
    const step = on.len - on.at.at(-1),
      ready = OPEN * 0.8 * slow;
    if (way === 'in') {
      on.s = Math.min(on.len, on.s + dt * PACE, on.t < ready ? step : 9);
      on.open = clamp(on.t / (OPEN * slow), 0, 1);
    } else {
      on.s = Math.min(on.len, on.s + dt * PACE);
      on.open = 1 - clamp((on.s - 1.7) / 0.9, 0, 1) ** 1.5;
      if (on.s >= on.len) on.rest = (on.rest || 0) + dt;
      on.open = Math.min(on.open, 1 - clamp((on.rest || 0) / 0.22, 0, 1));
    }
    const go = way === 'in' ? on.t < ready || on.s < on.len : on.s < on.len;
    if (go) put(on.s);
    y.mv = go && !(way === 'in' && on.s === step) ? 1 : 0;
    show(on.open, on.t);
    if (way === 'in' && !on.gone && on.s > step + 0.62) (on.gone = 1), on.then?.(); // the white comes while you step inside
    if (way === 'in' && on.t > 3) finish(); // nobody took you further
    if (way === 'out' && on.s >= on.len && !on.free) (on.free = 1), (y.lift = 0), lift(y, 0), (on.was = null);
    if (way === 'out' && on.open <= 0) end();
  }

  /* ---------- walking up to one ---------- */
  // dx, dz: which way you are pushing. ids: the doors that are open to you now. Answers the door you walked into.
  function near(y, dx, dz, dt, ids) {
    const l = Math.hypot(dx, dz);
    let to = null;
    if (l > 0.01)
      for (const id of ids) {
        const d = at(id);
        if (!d || Math.abs(d.m.elements[12] - y.x) > 3 || Math.abs(d.m.elements[14] - y.z) > 3) continue;
        const p = v.set(y.x, d.y, y.z).applyMatrix4(d.i),
          x = p.x,
          z = p.z,
          s = Math.sin(d.ry),
          c = Math.cos(d.ry),
          hx = (dx * c - dz * s) / l,
          hz = (dx * s + dz * c) / l;
        if (z < 0.1 || z > 2 || hz > -0.7 || Math.abs(x) > d.w / 2 + 0.3) continue; // straight at it, not along the wall
        if (Math.abs(x - (hx / hz) * z) > d.w / 2 + 0.25) continue; // it would miss the door
        // how close can one get? Houses are round to your feet
        let q = z;
        for (let i = 1; i < 8 && q > 0.3; i++) {
          world(d, x, 0, z - i * 0.12);
          const [a, b] = World.collide(v.x, v.z);
          if (Math.hypot(a - v.x, b - v.z) > 0.03) break;
          q = z - i * 0.12;
        }
        if (z - q < 0.3) to = id;
      }
    if (hot && hot !== to) hot = null;
    push = to && !hot ? push + dt : 0;
    if (push < 0.09) return null;
    push = 0;
    return (hot = to);
  }
  return {
    LOOK,
    get gate() {
      return gate;
    },
    at,
    play,
    tick,
    near,
    finish,
    shut: (id) => (hot = id), // you just came out of here
    init: (o) => (calm = o.calm),
    get on() {
      return on;
    },
    // while you walk through, nobody else may steer you
    get busy() {
      return !!on && on.way !== 'peek' && !on.free;
    },
  };
})();
