// The metal detector: Rusty's, and yours once he likes you. It hums quicker and lights up warmer the nearer it is to something buried.
// Here are the machine in the hand, the mark on the ground and what comes up; game.js says where things lie, and digs.
// Finds nobody wants. It is all scrap: a look, a shrug, and away it goes.
const SCRAP = [
  { id: 'cap', name: 'Bottle top', say: 'Number four hundred and six.' },
  { id: 'fork', name: 'Bent fork', say: 'Somebody was very hungry.' },
  { id: 'spring', name: 'Springy spring', say: 'Boing. That’s all it does.' },
  { id: 'tap', name: 'Garden tap', say: 'It still drips. How?' },
  { id: 'lock', name: 'Locked padlock', say: 'It’s guarding nothing at all.' },
  { id: 'horn', name: 'Squashed horn', say: 'Parp. Oh dear.' },
  { id: 'can', name: 'Tin of beans', say: 'Best before: ages ago.' },
  { id: 'nail', name: 'Wobbly nail', say: 'Burl hit this one twice.' },
];
const Detect = (() => {
  const sets = {},
    HEAT = ['#8fd6ff', '#a6e07a', '#ffe06a', '#ffa64a', '#ff6a5a'],
    v = new THREE.Vector3(),
    w = new THREE.Vector3(),
    UP = new THREE.Vector3(0, 1, 0);
  let mark = null;
  const rings = [];
  function make(c) {
    const g = new THREE.Group(),
      a = new Kit(),
      b = new Kit();
    // the coil, lying flat
    a.t('#3f4a5a', [0, 0, 0], 0.2, 0.17, TAU, [Math.PI / 2, 0, 0]);
    a.t(c, [0, 0.022, 0], 0.2, 0.09, TAU, [Math.PI / 2, 0, 0]);
    a.lo('#3f4a5a', [0, 0.01, 0], 0.36, 0.03, 0.06, 0.01);
    a.lo('#3f4a5a', [0, 0.05, 0], 0.07, 0.08, 0.07, 0.02);
    // the stick, one metre from the coil up to the hand; stretched to fit
    b.add(GEO.cyl(1, 8), '#c9d3da', [0, 0.55, 0], [0.02, 1.1, 0.02]);
    b.add(GEO.cyl(1, 8), c, [0, 0.98, 0], [0.034, 0.16, 0.034]);
    b.lo('#3f4a5a', [0, 1.12, 0.02], 0.15, 0.14, 0.13, 0.03);
    b.lo('#bff0e2', [0, 1.13, 0.09], 0.1, 0.07, 0.02, 0.008, [0, 0, 0], 'glow');
    const coil = a.mesh('lit'),
      stick = b.mesh('lit');
    g.add(coil, stick);
    World.scene.add(g);
    return { g, coil, stick, seen: 0 };
  }
  const api = {
    HEAT,
    at: null, // [x, z] of what has been found and not dug up yet
    // b holds it this frame; u: seconds, for the swing from side to side (the same as in models.js)
    hold(b, u, id = 'you') {
      const o = (sets[id] ||= make(id === 'you' ? '#ffb23d' : '#e8705f')),
        q = b.R.g.rotation.y,
        side = Math.sin(u * 2.4) * 0.5,
        s = Math.sin(q),
        c = Math.cos(q),
        x = b.x + s * 0.95 + c * side,
        z = b.z + c * 0.95 - s * side;
      o.seen = 3;
      o.g.visible = true;
      b.R.hands[1].updateWorldMatrix(true, false);
      v.set(0, -0.24, 0.02).applyMatrix4(b.R.hands[1].matrixWorld);
      o.coil.position.set(x, Math.max(World.y(x, z), b.y - 0.35) + 0.07, z);
      o.stick.position.copy(o.coil.position);
      w.copy(v).sub(o.coil.position);
      const L = w.length();
      o.stick.scale.set(1, L, 1);
      o.stick.quaternion.setFromUnitVectors(UP, w.normalize());
      return o.coil.position;
    },
    // a ring of light under the coil: k from cold (0) to hot (1)
    ping(p, k) {
      const m = rings.find((r) => r.t > 1) || (rings.length < 5 && ring());
      if (!m) return;
      m.t = 0;
      m.g.position.set(p.x, p.y - 0.02, p.z);
      m.g.material.color.set(HEAT[Math.min(4, Math.floor(k * 5))]);
      m.big = 0.5 + k * 0.7;
    },
    show(at) {
      api.at = at;
      if (mark) mark.visible = !!at;
      if (!at) return;
      if (!mark) {
        const k = new Kit();
        for (const s of [-1, 1]) k.lo('#ff6a5a', [0, 0.05, 0], 0.62, 0.05, 0.13, 0.025, [0, s * 0.785, 0], 'glow', 0);
        mark = k.mesh('lit', false);
        World.scene.add(mark);
      }
      mark.position.set(at[0], World.y(...at), at[1]);
    },
    move(t, dt) {
      for (const id in sets) if (sets[id].g.visible && --sets[id].seen < 0) sets[id].g.visible = false;
      for (const r of rings) {
        r.t += dt * 1.7;
        r.g.visible = r.t < 1;
        if (r.t < 1) (r.g.scale.setScalar(0.25 + r.t * r.big), (r.g.material.opacity = 0.8 * (1 - r.t)));
      }
      if (mark?.visible) mark.scale.setScalar(1 + Math.sin(t * 6) * 0.08);
    },
  };
  function ring() {
    const g = new THREE.Mesh(new THREE.RingGeometry(0.8, 1, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false }));
    World.scene.add(g);
    const r = { g, t: 2, big: 1 };
    rings.push(r);
    return r;
  }
  return api;
})();
