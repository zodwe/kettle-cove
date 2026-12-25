/* Nim is a rain cloud: wherever he stays for a moment, a real puddle grows under him, with drops and rings in it.
   In the cafe he soaks it up again when he gets up (he said he would). In town it stays behind and dries by itself. */
const Drips = (() => {
  const SEG = 26,
    WIDE = [1.1, 0.75], // how big a puddle gets: in the cafe, in town
    pool = []; // three of them: { g, x, z, r, hold }
  let now = null, // the one that is growing
    seen = 0, // seconds since Nim was last looked at
    who = null,
    still = 0,
    last = 0,
    ring,
    drop,
    fall = 0,
    next = 0;
  // a lobed outline, no two the same
  const edge = (a, k) => 1 + 0.13 * Math.sin(a * 2 + k) + 0.09 * Math.sin(a * 3 + k * 2.3) + 0.05 * Math.sin(a * 5 + k);
  function disc(parts) {
    const pos = [],
      col = [],
      c = new THREE.Color();
    for (const [x, z, sx, sz, y, hex, rim, k] of parts)
      for (let i = 0; i < SEG; i++) {
        const p = (j) => {
          const a = (j / SEG) * TAU,
            e = k === null ? 1 : edge(a, k);
          return [x + Math.cos(a) * e * sx, y, z + Math.sin(a) * e * sz];
        };
        pos.push(x, y, z, ...p(i + 1), ...p(i));
        c.set(hex);
        col.push(c.r, c.g, c.b);
        c.set(rim);
        for (let q = 0; q < 2; q++) col.push(c.r, c.g, c.b);
      }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.computeVertexNormals();
    return g;
  }
  function build(scene) {
    const m = (o) => patch(new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, ...o }), { rim: 0 }),
      water = m({ opacity: 0.8 });
    for (let i = 0; i < 3; i++) {
      const k = i * 2.1 + 0.4,
        g = new THREE.Mesh(
          disc([
            [0, 0, 1, 0.8, 0, '#b5e2f8', '#7cc0e8', k],
            [-0.3, -0.3, 0.3, 0.09, 0.006, '#ffffff', '#ffffff', null], // the light on it
            [0.12, -0.42, 0.08, 0.05, 0.006, '#ffffff', '#ffffff', null],
          ]),
          water,
        );
      g.visible = false;
      g.receiveShadow = true;
      g.renderOrder = 1;
      scene.add(g);
      pool.push({ g, x: 0, z: 0, r: 0, hold: 0 });
    }
    const white = patch(new THREE.MeshBasicMaterial({ color: '#f2fbff', transparent: true, depthWrite: false }), { rim: 0 });
    ring = new THREE.Mesh(new THREE.RingGeometry(0.84, 1, 28).rotateX(-Math.PI / 2), white);
    drop = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6).scale(1, 1.5, 1), patch(new THREE.MeshBasicMaterial({ color: '#bfe6fb' }), { rim: 0 }));
    ring.renderOrder = 2;
    ring.visible = drop.visible = false;
    scene.add(ring, drop);
  }
  return {
    list: pool,
    // Nim is here, in this picture
    under(b) {
      who = b;
      seen = 0;
    },
    move(t, scene) {
      const dt = clamp(t - last, 0, 0.1);
      last = t;
      seen += dt;
      const b = seen < 0.4 && who?.R.g.visible ? who : null;
      if (!pool.length) {
        if (!b) return;
        build(scene);
      }
      const inside = b && Room.here(b.x),
        rest = b && !b.mv && !(inside && !b.sit);
      still = rest ? still + dt : 0;
      if (now && (!b || (inside && !b.sit) || Math.hypot(b.x - now.x, b.z - now.z) > 0.7)) {
        now.soak = !!inside || !b; // up it goes again, or it is left behind
        now = null;
      }
      if (!now && still > (inside ? 0.5 : 1)) {
        now = pool.reduce((a, q) => (q.r < a.r ? q : a));
        Object.assign(now, { x: b.x, z: b.z, r: 0.02, soak: false, wide: WIDE[inside ? 0 : 1] });
        const y = inside ? b.y - (b.lift || 0) : World.y(b.x, b.z);
        const back = inside ? 0.62 : 0; // clear of the table, where you can see it
        now.g.position.set(b.x - Math.sin(b.ry) * back, (now.y = y + 0.035), b.z - Math.cos(b.ry) * back + 0.05);
      }
      for (const p of pool) {
        p.r = p === now ? Math.min(p.wide, p.r + dt * 0.3) : Math.max(0, p.r - dt * (p.soak ? 0.9 : 0.07));
        p.g.visible = p.r > 0.03;
        p.g.scale.set(p.r, 1, p.r);
      }
      // a drop, and the ring it makes
      const on = now && now.r > 0.2;
      if (on && !(typeof calm !== 'undefined' && calm)) {
        fall += dt;
        if (fall > next) (fall = 0), (next = 1.3 + Math.random() * 1.2), (now.dx = (Math.random() - 0.5) * 0.9 * now.r), (now.dz = (Math.random() - 0.2) * 0.7 * now.r);
      }
      const h = 0.9 - fall * fall * 5,
        u = (fall - 0.42) / 0.8;
      drop.visible = !!on && h > 0 && now.dx !== undefined;
      ring.visible = !!on && u > 0 && u < 1;
      if (on && now.dx !== undefined) {
        const [x, z] = [now.g.position.x + now.dx, now.g.position.z + now.dz];
        drop.position.set(x, now.y + Math.max(0, h), z);
        ring.position.set(x, now.y + 0.012, z);
        ring.scale.setScalar(0.06 + Math.max(0, u) * 0.3);
        ring.material.opacity = 0.9 * (1 - clamp(u, 0, 1));
      }
    },
  };
})();
