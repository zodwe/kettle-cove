// The island and the faces it makes. The shore, water uniforms and the seasonal tree come from Sea.
const Isle = (() => {
  let W, su;
  let casts, G, body, eyes, fins, nap, bub, freck, tree, gull, waterline;
  function resident() {
    const k = new Kit(), face = new Kit(), lid = new Kit(), wing = new Kit();
    k.e('#fffaf2', [0, 0, 0], [.157, .154, .27]);
    k.e('#5b6373', [0, .064, -.275], [.09, .035, .15], [.23, 0, 0]);
    k.e('#bbc8d3', [-.127, .049, -.04], [.066, .086, .246]);
    wing.e('#b4c6d9', [.048, -.032, -.148], [.055, .101, .242]);
    wing.e('#53617a', [.038, -.02, -.328], [.043, .06, .083]);
    face.s('#fffdf0', [0, 0, 0], [.144, .143, .135]);
    face.e('#ffab3a', [0, -.017, .148], [.062, .05, .103], [.07, 0, 0]);
    for (const s of [-1, 1]) lid.e('#30293b', [s * .109, .008, .086], [.031, .034, .027]);
    const b = k.mesh('folk', false), h = face.mesh('folk', false), e = lid.mesh('folk', false), w = wing.mesh('folk', false);
    b.add(h, w);
    h.add(e);
    w.position.set(.104, .064, .113);
    b.position.set(1.99, 1.18, .836);
    b.rotation.y = -.96;
    b.scale.setScalar(1.39);
    G.add(b);
    // Keep a small, soft contact shadow under the visitor and the gull even
    // when the town's shadow camera is still looking at the beach.
    const circle = new THREE.CircleGeometry(1, 18), opacity = new Float32Array(circle.attributes.position.count * 4);
    for (let i = 0; i < opacity.length; i += 4) opacity.set([.035, .062, .085, i ? 0 : .46], i);
    circle.setAttribute('color', new THREE.BufferAttribute(opacity, 4));
    const shade = new THREE.MeshBasicMaterial({vertexColors:true, transparent:true, depthWrite:false});
    function shadow(x, y, z, r) {
      const disc = new THREE.Mesh(circle, shade);
      disc.rotation.set(-Math.PI / 2 - .094, 0, 0);
      disc.position.set(x, y, z);
      disc.scale.set(r, r * .72, 1);
      disc.visible = false;
      G.add(disc);
      return disc;
    }
    const feet = shadow(-.345, .999, .87, .61), resting = shadow(.57, .957, 1.31, .46);
    let awake = 0, opening = 0;
    return (t, dt, both) => {
      // A beat after the second eye opens, the little one wakes up too.
      opening = both ? Math.min(1, opening + dt) : Math.max(0, opening - dt * .68);
      awake += ((opening > .48 ? 1 : 0) - awake) * (1 - Math.exp(-dt * 2.75));
      const stretch = W.oom.calm ? 0 : smooth(.41, .73, awake) * (1 - smooth(.79, .979, awake));
      const age = W.oom.visiting || 0, rider = !!W.oom.rider;
      const join = !rider ? 0 : W.oom.calm ? 1 : smooth(.54, 1.73, age);
      const hop = Math.sin(join * Math.PI), nod = join * (W.oom.calm ? 0 : smooth(1.87, 2.13, age) * (1 - smooth(2.2, 2.53, age)));
      b.position.set(1.99 - join * 1.42, 1.15 + .016 * Math.sin(t * 2.06) + .046 * stretch + .63 * hop + join * .012, .836 + .474 * join);
      b.rotation.y = -.96 - .66 * join;
      b.visible = feet.visible = rider;
      resting.visible = join > .81;
      h.position.set(.068 * (1 - awake), .138 + awake * .074, -.04 + awake * .202);
      h.rotation.y = (1 - awake) * 1.99 + .21 * Math.sin(t * 1.42);
      h.rotation.x = .654 - awake * .661 + nod * .56 - join * .32;
      w.rotation.x = .17 + stretch * 1.3 + hop * .96;
      w.rotation.y = -.16 - stretch * .93 - hop * 1.1;
      e.scale.y = t % 5.9 < .118 ? .144 : .144 + .856 * smooth(.14, .48, awake);
    };
  }

  function tide(tips) {
    const k = new Kit();
    k.e('#e87832', [0, 0, 0], [.24, .038, .134], [.18, .22, .12]);
    k.e('#ffd26b', [.046, .039, -.017], [.175, .011, .016], [.18, .22, .12]);
    k.e('#965033', [-.225, .016, .048], [.106, .019, .016], [0, .26, -.37]);
    const leaf = k.mesh('folk', false);
    W.scene.add(leaf);
    const beads = tips.map(([x, y, z], i) => {
      const q = new Kit();
      q.e('#a4edeb', [0, 0, 0], [.084, .152, .086]);
      q.e('#f4ffff', [-.024, .029, .069], [.03, .054, .029]);
      const drop = q.mesh('folk', false);
      G.add(drop);
      return { drop, x, y, z, lag: i ? 1.04 : .53 };
    });
    let age = 99, strength = 0;
    const v = su.uSurge.value;
    return (t, dt, p) => {
      const step = W.oom.rise;
      if (step < 0 || W.oom.calm || p < .14) { age = 99; v.w = 0; }
      else if (step > 0) {
        age = 0;
        strength = step;
        v.set(G.position.x, G.position.z, 4.4, 0);
      }
      age += dt;
      if (age < 5.4) {
        v.z = 4.35 + 2.58 * age;
        v.w = strength * smooth(0, .6, age) * (1 - smooth(3.3, 5.38, age));
      } else v.w = 0;
      // The leaf stays on its own little patch of sea, rising as the crest passes.
      const x = -3.6 + .65 * Math.sin(t * .43), z = -20.65 + .35 * Math.sin(t * .77);
      const d = v.w ? Math.hypot(x - v.x, z - v.y) - v.z : 0;
      const lift = v.w * (1 - smooth(.28, 1.7, Math.abs(d)));
      const bob = .05 * (Math.sin(x * .35 + t * .9) + Math.sin(z * .5 + t * .7)) * smooth(-14, -22, z);
      leaf.position.set(x, .063 + bob + .21 * lift, z + .29 * lift);
      leaf.rotation.set(.18 * Math.cos(t * 1.6) - lift * d * .69, .44 * Math.sin(t * .8), Math.cos(t * 1.1) * .146);
      leaf.visible = p > .52;
      for (const b of beads) {
        const u = age - b.lag, q = b.drop;
        q.visible = u > -.29 && u < 1.31 && p > .4;
        if (!q.visible) continue;
        const y = b.y - 5.3 * Math.max(0, u) ** 2;
        q.position.set(b.x, y, b.z + .034 * u);
        const size = smooth(-.29, 0, u) * smooth(-.2, .32, G.position.y + y);
        q.scale.set(size, size * (1 + .75 * u), size);
      }
    };
  }

  const build = (world, water, grassy, treeOne) => {
    W = world;
    su = water;
    G = new THREE.Group();
    const k = new Kit(),
      c = '#6fb3ba',
      l = '#a9ddd6',
      d = '#3f7f92';
    k.add(GEO.sph(32, 24), c, [0, -5.2, 0], [4.7, 5.7, 4.3], [0, 0, 0], 'lit', 0.3);
    k.add(GEO.sph(24, 18), l, [0, -8.4, 1.15], [3.5, 4.2, 3.6], [0, 0, 0], 'lit', 0.1);
    for (const s of [-1, 1]) {
      k.s('#ff9aa8', [s * 3.05, -4.95, 3.27], [0.74, 0.42, 0.14], [0, s * 0.66, 0], 'lit', 0);
      k.e(d, [s * 0.3, -4.3, 4.24], [0.1, 0.14, 0.08]);
    }
    k.t(d, [0, -4.62, 4.2], 1.2, 0.07, Math.PI * 0.72, [Math.PI, 0, Math.PI * 0.14]);
    for (const [x, y, z, r] of [
      [-4.2, -4.6, 1.6, 0.42],
      [-4.35, -5.5, 1.5, 0.3],
      [4.3, -5.2, 1.4, 0.4],
    ])
      k.c('#e6dccb', [x, y, z], r, r * 0.8, 0.6, [Math.PI / 2, 0, 0]);
    // moss that has hung there for a hundred years
    const r = rng(9),
      moss = new Kit(), tips = [];
    for (let i = 0; i < 17; i++) {
      const a = 0.15 + ((i + r() * 0.7) / 17) * (Math.PI - 0.3),
        L = 0.3 + r() ** 2 * 0.75;
      if (i === 12 || i === 2) tips.push([Math.cos(a) * 4.05, -1.05 - L * 1.5, Math.sin(a) * 3.74]);
      moss.e(i % 3 ? '#e8f0dc' : '#c3cfb4', [Math.cos(a) * 4.05, -1.05 - L * 0.5, Math.sin(a) * 3.74], [0.42 - L * 0.16, L, 0.12], [-0.12, Math.PI / 2 - a, 0]);
    }
    G.add((body = k.mesh('folk')));
    body.add(grassy(moss));
    fins = [-1, 1].map((s) => {
      const q = new Kit();
      q.add(GEO.sph(), c, [s * 1.1, -1.5, 0], [1.05, 2.5, 0.75], [0, 0, s * 0.5]);
      q.add(GEO.sph(), l, [s * 1.12, -1.6, 0.22], [0.78, 2.05, 0.62], [0, 0, s * 0.5], 'lit', 0.05);
      const g = q.mesh('folk');
      g.position.set(s * 4, -6.5, 1.2);
      G.add(g);
      return g;
    });
    // freckles that light up when Oom is awake
    const fr = new Kit();
    for (const s of [-1, 1])
      for (const [x, y, z] of [
        [3.5, -3.1, 2.4],
        [3.95, -3.9, 1.95],
        [4.35, -4.9, 1.1],
        [2.75, -2.35, 2.9],
        [1.1, -2.7, 3.75],
        [3.95, -6.4, 2.15],
        [0.45, -2.2, 3.62],
      ]) {
        const n = 1 / Math.hypot(x / 4.7, (y + 5.2) / 5.7, z / 4.3);
        fr.e('#ffffff', [s * x * n, (y + 5.2) * n - 5.2, z * n], 0.1 + ((x * 7) % 1) * 0.09, [0, 0, 0], 'glow', 0);
      }
    G.add((freck = fr.mesh('folk', false)));
    freck.children[0].material = patch(new THREE.MeshBasicMaterial({ color: '#5fa3ac' }), { rim: 0 });
    eyes = [-1, 1].map((s) => {
      const g = new THREE.Group(),
        q = new Kit();
      q.s('#fffbea', [0, 0, 0], [0.68, 0.78, 0.34]);
      const o = q.mesh('folk', false),
        u = new Kit();
      u.s('#26324c', [-s * 0.06, -0.03, 0.17], [0.5, 0.58, 0.26]);
      const gleam = col('#ffffff').multiplyScalar(1.8); // brighter than white, so it shines at night too, in one mesh with the pupil
      u.s(gleam, [0.17, 0.24, 0.39], [0.17, 0.19, 0.08], [0, 0, 0], 'lit', 0);
      u.s(gleam, [-0.15, -0.2, 0.4], [0.08, 0.08, 0.05], [0, 0, 0], 'lit', 0);
      const pupil = u.mesh('folk', false);
      o.add(pupil);
      g.add(o);
      const z = new Kit();
      z.t(d, [0, 0.1, 0.16], 0.55, 0.1, Math.PI, [Math.PI, 0, 0]);
      for (const e of [-1, 1]) z.cap(d, [e * 0.45, -0.2, 0.2], 0.035, 0.2, [0, 0, e * 0.7]);
      const cl = z.mesh('folk', false);
      g.add(cl);
      G.add(g);
      return [g, o, cl, pupil, s];
    });
    // what you see on ordinary days: three smooth wet stones, if they are stones
    const z = new Kit();
    for (const s of [-1, 1]) {
      z.s(c, [s * 1.45, 0, 0], [0.82, 0.86, 0.62]);
      z.e(d, [s * 0.24, 0.2, 1.36], [0.09, 0.07, 0.05]);
    }
    z.s(c, [0, -0.12, 0.75], [1.05, 0.48, 0.8]);
    const mz = new Kit();
    for (const [x, q, w] of [[-1.55, -0.12, 0.62], [1.5, -0.16, 0.66], [1.05, -0.3, 0.4], [-2, -0.3, 0.42]]) mz.e('#ffffff', [x, 0.66, q], [w, 0.3, 0.46], [-0.35, 0, -x * 0.15]);
    nap = z.mesh('folk', false);
    nap.add(grassy(mz));
    W.scene.add(nap);
    bub = new THREE.Mesh(
      GEO.sph(16, 12),
      patch(new THREE.MeshLambertMaterial({ color: '#dff6ff', transparent: true, opacity: 0.55, depthWrite: false }), { rim: 1.6, bubble: 1 }),
    );
    bub.renderOrder = 2;
    W.scene.add(bub);
    const g = new Kit();
    g.add(GEO.sph(32, 14), '#ffffff', [0, -0.35, 0], [4.2, 1.35, 3.85], [0, 0, 0], 'lit', 0.15);
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * TAU;
      g.e('#ffffff', [Math.cos(a) * 4.05, -0.5 - r() * 0.35, Math.sin(a) * 3.75], [0.72, 0.3 + r() * 0.3, 0.6]);
    }
    const cap = g.mesh('lit');
    cap.children[0].material = W.capM;
    G.add(cap);
    const rk = new Kit();
    rk.s('#a69da6', [-2.1, 0.62, 1.1], [0.62, 0.42, 0.5]);
    rk.e('#c4bbbf', [-1.4, 0.72, 1.6], [0.3, 0.22, 0.26]);
    // a few flowers, and a little lamp somebody rowed out to hang
    for (const [x, q, f] of [[1.9, 1.7, '#fff3c9'], [2.4, 1.2, '#ffb3c4'], [1.5, 2.2, '#ffffff'], [-0.4, 2.4, '#ffb3c4'], [-2.9, 0.2, '#fff3c9']]) {
      const y = -0.35 + 1.35 * Math.sqrt(1 - (x / 4.2) ** 2 - (q / 3.85) ** 2);
      rk.lo('#5f9f50', [x, y + 0.12, q], 0.04, 0.3, 0.04, 0.01);
      rk.e(f, [x, y + 0.31, q], [0.14, 0.08, 0.14]);
    }
    G.add(rk.mesh());
    tree = treeOne(0, 1.15);
    tree.position.set(0.7, 0.75, -0.2);
    G.add(tree);
    gull = resident();
    waterline = tide(tips);
    W.scene.add(G);
    casts = [];
    G.traverse((o) => o.castShadow && casts.push(o));
  };
  let napK = 1,
    was = 0,
    then = 0,
    wake = 0,
    fin = 0; // how far a fin is out to wave
  const pose = (t) => {
    const { p, eyes: ey, wave, peek: wink, often, look, asleep } = W.oom,
      fest = W.floats?.visible,
      q = clamp((p - 0.5) / 0.75, 0, 1),
      sigh = p > 0.2 ? Math.sin(clamp(((t * 1.05 + 1.57) % (TAU * 5)) / TAU, 0, 1) * Math.PI) : 0, // every fifth breath is a very deep one
      breath = Math.sin(t * 1.05) * (1 + sigh * 1.1), // in and out, once in six seconds
      up = smooth(0.95, 1.2, p);
    const dt = clamp(t - then, 0, 9);
    then = t;
    if (!fest && was) napK = 0;
    was = fest;
    fin += ((fest ? 1 : wave || 0) - fin) * (1 - Math.exp(-dt * 3));
    napK += ((fest || p > 0.12 ? 0 : 1) - napK) * (1 - Math.exp(-dt * 1.6));
    wake += (up - wake) * (1 - Math.exp(-dt * 1.3));
    G.position.set(-7 + q * 0.8, 0.05 + p * 6.4 + breath * (0.1 + p * 0.09), -33 + q * 5);
    const pollen = W.oom.sneeze || 0;
    const inhale = smooth(0, .52, pollen) * (1 - smooth(.53, .675, pollen)),
      blow = smooth(.54, .67, pollen) * (1 - smooth(.68, 1, pollen));
    G.position.y += .31 * inhale - .38 * blow;
    G.rotation.set(-.066 * inhale + .123 * blow + wake * (0.05 + 0.02 * Math.sin(t * 0.7)), 0.12 * q, wake * 0.035 * Math.sin(t * 0.55));
    G.scale.set(1 + breath * 0.012, 1, 1 + breath * 0.012);
    if (W.oom.rider) {
      G.updateMatrix();
      const visitor = W.oom.rider;
      visitor.position.set(-.345, .968, .87).applyMatrix4(G.matrix);
      visitor.rotation.y = G.rotation.y + .19 + (W.oom.calm ? .38 :
        .24 * Math.sin(t * .91) + .78 * smooth(.75, 1.68, W.oom.visiting) * (1 - smooth(2.46, 3.68, W.oom.visiting)));
    }
    tree.rotation.x = .107 * blow - .033 * inhale;
    tree.rotation.z = breath * 0.012 + sigh * 0.03 * Math.sin(t * 3);
    gull(t, dt, p > .7 && ey[0] > .5 && ey[1] > .5);
    waterline(t, dt, p);
    W.oom.sigh = sigh;
    body.visible = freck.visible = p > 0.02;
    fins.forEach((f, i) => {
      f.visible = body.visible;
      f.rotation.z = (i ? 1 : -1) * (wake * 0.35 + (i ? Math.max(wake, 0.8) * fin * (1.75 + 0.3 * Math.sin(t * 3.4)) : wake * 0.1 * Math.sin(t * 0.9)));
    });
    freck.children[0].material.color.setRGB(0.24, 0.52, 0.56).lerp(GLOW, wake * (0.72 + 0.28 * Math.sin(t * 1.7)));
    su.uOom.value.set(G.position.x, G.position.z, (p > 0.3 ? 4.7 : 4.15 + p) + breath * 0.06, p);
    // its shadow on the sea bed would only look like a hole in the water
    if (casts[0].castShadow !== p > 0.5) for (const o of casts) o.castShadow = p > 0.5;
    // now and then one eye opens, looks at the shore, and thinks better of it
    const c = t / (often ? 20 : 34),
      f = c % 1,
      peek = wink ? 1 : (smooth(0.6, 0.625, f) - smooth(0.7, 0.725, f)) * (Math.abs(f - 0.655) < 0.004 ? 0.1 : 1),
      low = p < 0.12;
    nap.visible = napK > 0.02 && !(fest && p > 0.2);
    nap.position.set(-7, -0.32 + breath * 0.07 - (1 - napK) * 1.4, -28.55);
    for (const [g, o, cl, pu, s] of eyes) {
      const i = s < 0 ? 0 : 1;
      if (low) {
        // the same eyes, up among the stones
        g.position.set(s * 1.5 - (G.position.x + 7), nap.position.y + 0.3 - G.position.y, 4.8 - (G.position.z + 33));
        g.rotation.set(-0.25, 0, 0);
        const k = (wink ? 1 : (c | 0) % 2) === i ? peek * napK : 0;
        g.scale.setScalar(0.8);
        o.scale.y = k;
        o.visible = k > 0.12;
        g.visible = nap.visible;
        pu.position.x = 0.1 * Math.sin(t * 1.4);
      } else {
        g.position.set(s * 2.05, -3.75, 3.42);
        g.rotation.set(0, s * 0.5, 0);
        g.scale.setScalar(1 + wake * 0.12);
        o.scale.y = ey[i];
        o.visible = ey[i] > 0.12;
        g.visible = p > 0.1;
        pu.position.x = 0.08 * Math.sin(t * 0.5) + 0.13 * (look || 0);
        pu.position.y = -0.1 * wake;
      }
      cl.visible = !o.visible;
      cl.position.z = low ? 0 : 0.34; // the closed lids lie on the skin, not in it
      cl.scale.setScalar(low ? 1 : 1.25);
    }
    // a snore: the bubble grows with each breath out, then pops
    const b = (((t * 1.05 - 1.57) / TAU) % 1 + 1) % 1,
      sz = b < 0.72 ? 0.1 + 0.5 * smooth(0.02, 0.7, b) : 0;
    bub.visible = (low ? napK > 0.6 && peek < 0.1 : asleep && p > 0.6) && sz > 0.11;
    bub.scale.setScalar(sz);
    if (low) bub.position.set(-6.72 + sz * 0.3, nap.position.y + 0.22 + sz * 0.95, -27.15);
    else bub.position.set(G.position.x + 0.42 + sz * 0.5, G.position.y - 4.3 + sz * 0.6, G.position.z + 4.5 + sz * 0.6);
  };
  const GLOW = col('#c9fff0');

  return { build, pose };
})();
