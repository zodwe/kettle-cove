/* Things to pick, shake and chop all over the town, and everything they do on the way to the bag.
   Every kind of thing is one instanced mesh, so a full town costs about ten draw calls.
   game.js deals them out (deal), asks what is near (items), and gets a call to award() when something reaches the player. */
const Gather = (() => {
  const items = [], // every place where something can lie, stand or hang. `on`: it is there now
    flying = [], // on their way to the player: { m, x, y, z, vx, vy, vz, t, it, kind, shiny }
    meshes = {},
    O = new THREE.Object3D(),
    C = new THREE.Color(),
    TIP = new THREE.Vector3(),
    PALM = new THREE.Vector3(),
    LEN = 0.72, // one length of a log
    PULL = 0.34; // seconds from the ground into the arms
  let api = null, // { you(), award(kind, shiny, x, y, z), keep(), season(), shiny(kind), hit(what) }
    job = null, // what the player is shaking or chopping: { it, t, hits, x, z }
    held = null, // what was just picked, for as long as it is looked at: the same as in `flying`
    inHand = null, // a mesh of its own: the others are cut away in front of you
    shownOn = false,
    seasonIs = -1,
    clock = 0,
    slow = 0,
    combIn = null; // the tree with the bees

  /* ---------- models, all about half a metre and drawn a little brighter than the world ---------- */
  let mat = null;
  const itemMat = () =>
    (mat ||= patch(new THREE.MeshLambertMaterial({ vertexColors: true }), {
      cut: 1, // fruit fades with the tree it hangs in
      rim: 0.8,
      item: 1,
      extra(s) {
        s.vertexShader = 'attribute float aGold;varying float vGold;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvGold=aGold;');
        s.fragmentShader =
          'varying float vGold;\n' +
          s.fragmentShader
            // a shiny one is the same thing made of gold, with a gleam that runs over it
            .replace(
              '#include <color_fragment>',
              `#include <color_fragment>
      { float l=dot(diffuseColor.rgb,vec3(.3,.5,.2)); vec3 au=mix(vec3(.62,.2,.01),vec3(1.,.57,.07),smoothstep(.0,.5,l)); diffuseColor.rgb=mix(diffuseColor.rgb,au,vGold); }`,
            )
            .replace(
              '#include <opaque_fragment>',
              `outgoingLight+=diffuseColor.rgb*(.16+vGold*(.06+.6*pow(.5+.5*sin(uTime*3.+vWP.y*7.+vWP.x*3.),8.)));
      #include <opaque_fragment>`,
            );
      },
    }));
  const LEAF = '#5fae4e';
  const cap = new THREE.LatheGeometry([[0.001, 0.25], [0.23, 0.235], [0.245, 0.27], [0.2, 0.38], [0.11, 0.45], [0.001, 0.47]].map(([x, y]) => new THREE.Vector2(x, y)), 11);
  const MODEL = {
    fruit: [
      (k) => {
        k.add(GEO.sph(10, 7), '#ee4436', [-0.05, 0.22, 0], [0.2, 0.19, 0.2]);
        k.add(GEO.sph(10, 7), '#ffb63e', [0.05, 0.22, 0], [0.2, 0.19, 0.2]);
        k.cap('#7a4a34', [0.02, 0.43, 0], 0.02, 0.08, [0, 0, -0.3]);
        k.e('#79c257', [0.12, 0.45, 0], [0.11, 0.025, 0.055], [0, 0.3, 0.35]);
        k.e('#fff9d6', [-0.1, 0.31, 0.15], [0.058, 0.073, 0.028], [0, -0.5, 0.3], 'lit', 0);
      },
      (k) => {
        for (let r = 0; r < 5; r++)
          for (let i = 0, n = 7 - r; i < n; i++) {
            const a = (i / n) * TAU + r * 0.5,
              R = [0.16, 0.18, 0.15, 0.1, 0.04][r];
            k.add(GEO.sph(6, 4), r % 2 ? '#c98d5e' : '#a86c45', [Math.cos(a) * R, 0.1 + r * 0.09, Math.sin(a) * R], [0.085, 0.07, 0.085]);
          }
        k.e('#ffffff', [0, 0.51, 0], [0.09, 0.04, 0.09], undefined, 'lit', 0);
      },
      (k) => {
        for (const x of [-0.15, 0.15]) {
          k.add(GEO.sph(10, 7), '#e0264d', [x, 0.16, 0], [0.155, 0.15, 0.155]);
          k.e('#ffd0da', [x - 0.05, 0.23, 0.1], [0.03, 0.04, 0.02], undefined, 'lit', 0);
          k.add(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(x, 0.29, 0), new THREE.Vector3(x * 0.8, 0.45, 0), new THREE.Vector3(0.02, 0.56, 0)), 5, 0.017, 4), '#5f9a48');
        }
        k.e('#79c257', [0.13, 0.56, 0], [0.13, 0.025, 0.06], [0, 0, 0.2]);
      },
      (k) => {
        k.add(GEO.sph(10, 7), '#ffb27a', [0, 0.21, 0], [0.22, 0.21, 0.21]);
        k.add(GEO.sph(10, 7), '#ff8a6e', [0.05, 0.215, 0.012], [0.19, 0.195, 0.205]);
        k.cap('#7a4a34', [0, 0.43, 0], 0.02, 0.05);
        k.e('#79c257', [0.12, 0.44, 0.02], [0.13, 0.025, 0.055], [0, 0.2, 0.3]);
        k.e('#79c257', [-0.1, 0.43, 0.02], [0.1, 0.025, 0.05], [0, -0.2, -0.3]);
      },
    ],
    ground: [
      (k) => {
        for (const [x, z, s, r] of [
          [0, 0, 1, 0.06],
          [0.21, 0.07, 0.62, -0.2],
          [-0.16, 0.13, 0.5, 0.25],
        ]) {
          k.push(x, 0, z, 0, s, 0, r);
          k.add(GEO.cyl(0.75, 8), '#fff1d8', [0, 0.13, 0], [0.085, 0.28, 0.085]);
          k.add(cap, '#e55f43', [0, 0, 0]);
          for (let i = 0; i < 5; i++) k.add(GEO.sph(6, 4), '#fff6ea', [0.155 * Math.cos(i * 1.257 + 0.3), 0.405, 0.155 * Math.sin(i * 1.257 + 0.3)], [0.04, 0.025, 0.04], undefined, 'lit', 0);
          k.pop();
        }
      },
      (k) => {
        for (let i = 0; i < 5; i++) {
          const a = i * 1.257,
            c = Math.cos(a),
            s = Math.sin(a);
          k.add(GEO.cone(4), '#4f9a5a', [c * 0.13, 0.15, s * 0.13], [0.035, 0.32, 0.035], [s * 0.4, 0, -c * 0.4]);
          if (i > 3) continue;
          k.cap('#6fb36a', [c * 0.08, 0.2, s * 0.08], 0.016, 0.3, [s * 0.25, 0, -c * 0.25]);
          for (let j = 0; j < 3; j++) k.add(GEO.sph(6, 5), '#ffffff', [c * 0.16 + Math.cos(j * 2.1) * 0.045, 0.37, s * 0.16 + Math.sin(j * 2.1) * 0.045], [0.05, 0.095, 0.05], undefined, 'lit', 0.05);
        }
      },
      (k) => {
        for (let i = 0; i < 5; i++) k.e(LEAF, [0.19 * Math.cos(i * 1.257), 0.09, 0.19 * Math.sin(i * 1.257)], [0.14, 0.035, 0.1], [0, -i * 1.257, 0.35]);
        for (const [x, y, z, s] of [
          [-0.13, 0.17, 0.1, 1],
          [0.15, 0.18, 0.06, 1.1],
          [0.0, 0.25, -0.08, 1.15],
        ]) {
          k.push(x, y, z, 0, s);
          k.add(GEO.cone(9), '#f2314b', [0, -0.03, 0], [0.105, 0.18, 0.105], [Math.PI, 0, 0]);
          k.add(GEO.sph(10, 7), '#f2314b', [0, 0.06, 0], [0.108, 0.07, 0.108]);
          for (let i = 0; i < 5; i++) k.add(GEO.sph(5, 3), '#ffe28a', [0.095 * Math.cos(i * 1.257), 0.035, 0.095 * Math.sin(i * 1.257)], 0.017, undefined, 'lit', 0);
          k.add(GEO.cone(5), '#79c257', [0, 0.13, 0], [0.09, 0.05, 0.09]);
          k.pop();
        }
      },
      (k) => {
        for (let i = 0; i < 5; i++) k.e(LEAF, [0.2 * Math.cos(i * 1.257), 0.1, 0.2 * Math.sin(i * 1.257)], [0.15, 0.035, 0.1], [0, -i * 1.257, 0.4]);
        for (const [x, y, z] of [
          [-0.14, 0.2, 0.1],
          [0.15, 0.21, 0.07],
          [0, 0.29, -0.09],
        ])
          for (let i = 0; i < 8; i++) {
            const a = i * 2.4,
              h = i / 4 - 0.9,
              R = Math.sqrt(Math.max(0, 1 - h * h)) * 0.075;
            k.add(GEO.sph(6, 4), i % 3 ? '#5b3a9a' : '#7d52bd', [x + Math.cos(a) * R, y + h * 0.075, z + Math.sin(a) * R], 0.056, undefined, 'lit', 0.05);
          }
      },
    ],
    // a fan with ribs, tipped up so that it shows its face
    shell: (k) => {
      k.push(0, 0.05, 0.1, 0, 1, 0.95);
      for (let i = -3; i <= 3; i++) {
        const a = i * 0.3,
          L = 0.4 - Math.abs(i) * 0.025;
        k.e(i % 2 ? '#ff9fb4' : '#ffd3da', [Math.sin(a) * L * 0.5, 0.05, -Math.cos(a) * L * 0.5], [0.065, 0.06, L * 0.54], [0, -a, 0], 'lit', 0.1);
      }
      k.e('#ff8fa8', [0, 0.05, 0.02], [0.13, 0.05, 0.05]);
      k.pop();
    },
    // three cells of honeycomb, one of them running over
    comb: (k) => {
      for (const [x, y] of [[-0.11, 0.1], [0.11, 0.1], [0, 0.29]]) {
        k.add(GEO.cyl(1, 6), '#f3a92a', [x, y, 0], [0.125, 0.11, 0.125], [Math.PI / 2, 0, 0], 'lit', 0);
        k.add(GEO.cyl(1, 6), '#ffd45e', [x, y, 0.05], [0.09, 0.03, 0.09], [Math.PI / 2, 0, 0], 'lit', 0);
      }
      k.e('#ffc23a', [0.17, 0.02, 0.06], [0.035, 0.08, 0.03], undefined, 'lit', 0);
    },
    // a wild bees' nest: a straw-coloured drop with a little door
    hive: (k) => {
      for (let i = 0; i < 5; i++) k.add(GEO.sph(12, 7), i % 2 ? '#e2aa52' : '#f0c06a', [0, 0.4 - i * 0.13, 0], [[0.13, 0.22, 0.26, 0.23, 0.14][i], 0.09, [0.13, 0.22, 0.26, 0.23, 0.14][i]]);
      k.e('#6b4228', [0, 0.1, 0.235], [0.07, 0.075, 0.03], undefined, 'lit', 0);
    },
    bee: (k) => {
      k.e('#ffcf3e', [0, 0, 0], [0.085, 0.06, 0.06], undefined, 'lit', 0);
      for (const x of [-0.02, 0.035]) k.e('#5a3a2c', [x, 0, 0], [0.014, 0.063, 0.063], undefined, 'lit', 0);
      for (const s of [-1, 1]) k.e('#ffffff', [0, 0.065, s * 0.04], [0.035, 0.01, 0.05], [s * 0.5, 0, 0], 'lit', 0);
    },
    whelk: (k) => {
      k.push(0, 0.16, 0, 0.5, 1, 0, 1.2);
      for (let i = 0; i < 6; i++) k.add(GEO.sph(9, 6), i % 2 ? '#fff0d6' : '#f5b98a', [Math.sin(i * 1.1) * 0.02, 0.05 + i * 0.075 - i * i * 0.003, 0], [0.175 - i * 0.028, 0.07, 0.175 - i * 0.028], [0.15, 0, 0]);
      k.e('#ff9d8c', [0.03, -0.03, 0.09], [0.07, 0.12, 0.07]);
      k.pop();
    },
    stick: (k) => {
      k.push(0, 0.09, 0, 0, 1, 0, 0.06);
      k.add(GEO.cyl(0.8, 8), '#c39a74', [0, 0, 0], [0.075, 0.72, 0.075], [0, 0, Math.PI / 2]);
      k.add(GEO.cyl(0.7, 8), '#b98f69', [0.12, 0.1, 0.02], [0.05, 0.3, 0.05], [0.2, 0, -0.75]);
      k.add(GEO.cyl(0.8, 8), '#ab825f', [-0.04, -0.02, 0.15], [0.06, 0.58, 0.06], [0, 0.45, Math.PI / 2]);
      k.e('#f3d9b0', [0.362, 0, 0], [0.012, 0.058, 0.058], undefined, 'lit', 0);
      k.e('#79c257', [0.26, 0.22, 0.02], [0.09, 0.025, 0.05], [0, 0, 0.5]);
      k.pop();
    },
    // one of three lengths of a trunk, lying along x
    log: (k) => {
      k.add(GEO.cyl(1, 12), '#a87955', [0, 0.31, 0], [0.31, 0.68, 0.31], [0, 0, Math.PI / 2]);
      for (const s of [-1, 1]) {
        k.add(GEO.cyl(1, 12), '#f6d9a6', [s * 0.343, 0.31, 0], [0.27, 0.012, 0.27], [0, 0, Math.PI / 2], 'lit', 0);
        k.t('#d9a96e', [s * 0.35, 0.31, 0], 0.15, 0.09, undefined, [0, Math.PI / 2, 0]);
      }
      k.e('#8fbf5f', [0.05, 0.57, -0.02], [0.24, 0.07, 0.17]);
      k.e('#a2cc6c', [-0.2, 0.55, 0.1], [0.11, 0.05, 0.1]);
    },
    stump: (k) => {
      k.add(GEO.cyl(0.86, 12), '#9a6d4d', [0, 0.21, 0], [0.38, 0.44, 0.38]);
      k.add(GEO.cyl(1, 12), '#f6d9a6', [0, 0.432, 0], [0.3, 0.014, 0.3], undefined, 'lit', 0);
      k.t('#d9a96e', [0, 0.44, 0], 0.17, 0.08, undefined, [Math.PI / 2, 0, 0]);
      for (let i = 0; i < 4; i++) k.e('#8f6446', [0.3 * Math.cos(i * 1.6 + 0.4), 0.04, 0.3 * Math.sin(i * 1.6 + 0.4)], [0.15, 0.08, 0.09], [0, -i * 1.6 - 0.4, 0]);
      k.e('#8fbf5f', [-0.2, 0.22, 0.2], [0.12, 0.09, 0.09]);
    },
    keep: (k) => {
      k.x('#ffd24d', [0, 0.19, 0], 0.42, 0.32, 0.34, 0.06);
      k.x('#fff3c4', [0, 0.36, 0], 0.46, 0.09, 0.38, 0.04);
      k.x('#ff7a70', [0, 0.21, 0], 0.1, 0.38, 0.39, 0.02);
      for (const s of [-1, 1]) k.e('#ff7a70', [s * 0.1, 0.46, 0], [0.1, 0.06, 0.05], [0, 0, s * 0.5]);
    },
    axe: (k) => {
      k.cap('#9a6a48', [0, 0.1, 0], 0.034, 0.66);
      k.shape('#d6e2e8', [[0, 0.12], [0.2, 0.2], [0.26, 0.02], [0.2, -0.16], [0, -0.06]], 0.06, [0.0, 0.4, 0]);
      k.x('#8fa3ae', [-0.05, 0.43, 0], 0.13, 0.17, 0.09, 0.03);
    },
  };
  const MAX = { fruit: 50, ground: 26, shell: 16, whelk: 12, stick: 16, log: 24, stump: 10, keep: 2, comb: 2, hive: 1, bee: 4 };
  function geo(make) {
    const k = new Kit();
    make(k);
    const g = k.mesh('folk', false).children[0].geometry;
    g.deleteAttribute('aT');
    return g;
  }
  const inst = (g, m, n) => {
    const o = new THREE.InstancedMesh(g, m, n);
    o.frustumCulled = false;
    o.count = 0;
    o.visible = false;
    World.scene.add(o);
    return o;
  };
  function dress(id, make) {
    const g = geo(make),
      n = MAX[id],
      gold = new THREE.InstancedBufferAttribute(new Float32Array(n), 1);
    g.setAttribute('aGold', gold);
    g.computeBoundingSphere();
    // The mesh rotates about its origin. Include the offset to its centre,
    // plus room for the world's slight curvature at the edge of the view.
    g.userData.reach = 1.15 * (g.boundingSphere.radius + g.boundingSphere.center.length());
    if (meshes[id]) {
      meshes[id].geometry.dispose();
      meshes[id].geometry = g;
    } else meshes[id] = inst(g, itemMat(), n);
    meshes[id].gold = gold;
  }
  // soft spot of shade with a ring of light round it, and a four-pointed twinkle
  function build() {
    const soft = (tex, o) => patch(new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, ...o }), { rim: 0, soft: 1 });
    const halo = canvasTex(128, 128, (g) => {
      const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      r.addColorStop(0, 'rgba(60,50,60,.46)');
      r.addColorStop(0.36, 'rgba(70,60,60,.3)');
      r.addColorStop(0.55, 'rgba(255,240,190,.0)');
      r.addColorStop(0.74, 'rgba(255,248,214,.62)');
      r.addColorStop(0.82, 'rgba(255,248,214,.5)');
      r.addColorStop(1, 'rgba(255,236,170,0)');
      g.fillStyle = r;
      g.fillRect(0, 0, 128, 128);
    });
    const flat = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
    meshes.ring = inst(flat, soft(halo, { polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 }), 90);
    meshes.ring.renderOrder = 2;
    const star = canvasTex(64, 64, (g) => {
      const r = g.createRadialGradient(32, 32, 0, 32, 32, 30);
      r.addColorStop(0, 'rgba(255,226,130,.75)');
      r.addColorStop(1, 'rgba(255,226,130,0)');
      g.fillStyle = r;
      g.fillRect(0, 0, 64, 64);
      g.fillStyle = '#fffef4';
      g.beginPath();
      for (let i = 0; i < 8; i++) g.lineTo(32 + Math.cos(i * 0.7854) * (i % 2 ? 5 : 30), 32 + Math.sin(i * 0.7854) * (i % 2 ? 5 : 30));
      g.fill();
    });
    meshes.star = inst(new THREE.PlaneGeometry(1, 1), soft(star), 70);
    meshes.star.renderOrder = 4;
    // leaves and chips of wood
    const l = new THREE.BufferGeometry();
    l.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, 0, 0, 0.1, 0.26, 0.5, 0, 0, 0, 0.1, -0.26], 3));
    l.setIndex([0, 1, 2, 0, 2, 3]);
    meshes.bit = inst(l, patch(new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), { rim: 0, bit: 1 }), BITS);
    for (let i = 0; i < BITS; i++) meshes.bit.setColorAt(i, C.set('#fff'));
    for (const id of ['shell', 'whelk', 'stick', 'log', 'stump', 'keep', 'comb', 'hive', 'bee']) dress(id, MODEL[id]);
    axe = new THREE.Mesh(geo(MODEL.axe), MAT.folk);
    inHand = new THREE.Mesh(axe.geometry, MAT.folk);
    inHand.visible = false;
    World.scene.add(inHand);
  }

  /* ---------- where things can be ---------- */
  const level = (x, z, h = 0.3) => {
    const y = World.y(x, z);
    return Math.max(Math.abs(World.y(x + 0.4, z) - y), Math.abs(World.y(x - 0.4, z) - y), Math.abs(World.y(x, z + 0.4) - y), Math.abs(World.y(x, z - 0.4) - y)) < h;
  };
  const apart = (x, z, d) => items.every((o) => Math.hypot(o.x - x, o.z - z) > d);
  function place(what, kind, x, z, o = {}) {
    items.push({ n: items.length, what, kind, x, z, y: World.y(x, z), r: 1, on: false, k: 0, shiny: false, back: 0, left: 0, ry: (items.length * 2.4) % TAU, m: kind, t: 0, ...o });
  }
  function lay() {
    items.length = 0;
    const q = rng(4177),
      P = World.PATHS.flat(),
      onPath = (x, z, d) => P.some((p) => Math.abs(p[0] - x) < d && Math.abs(p[1] - z) < d && Math.hypot(p[0] - x, p[1] - z) < d);
    // trees that can be reached, and are near a lane
    for (const t of World.trees)
      if (t.fruit && t.x > -34 && t.x < 74 && t.z < 14 && t.z > -30 && onPath(t.x, t.z, 6.6)) place('tree', 'fruit', t.x, t.z, { r: 1.5, t, hang: hang(t) });
    for (const [x, z, ry] of World.SPOTS.wood) {
      if (!World.stands(x, z)) continue;
      place('log', 'wood', x, z, { r: 1.5, ry: clamp(ry, -0.5, 0.5), m: 'log' });
    }
    for (const [x, z] of World.SPOTS.shell) if ((x < -3.4 || x > 5.8) && World.stands(x, z) && apart(x, z, 1.2)) place('shell', 'shell', x, z, { m: items.length % 2 ? 'shell' : 'whelk' });
    for (let i = 0; i < 400; i++) {
      const x = -17.5 + q() * 30;
      if (x > -3.4 && x < 5.8) continue; // the cafe hides that bit of beach
      let z = -32;
      const d = 0.9 + q() * 3.6;
      while (World.shoreD(x, z) < d && z < 0) z += 0.15;
      if (World.stands(x, z) && level(x, z, 0.6) && apart(x, z, 1.5)) place(i % 4 ? 'shell' : 'stick', i % 4 ? 'shell' : 'wood', x, z, { m: i % 4 ? (i % 2 ? 'shell' : 'whelk') : 'stick' });
    }
    for (let i = 0; i < 160; i++) {
      const x = 46 + q() * 20,
        d = 0.9 + q() * 3;
      let z = -30;
      while (World.shoreD(x, z) < d && z < 0) z += 0.15;
      if (World.stands(x, z) && level(x, z, 0.6) && apart(x, z, 2)) place(i % 5 ? 'shell' : 'stick', i % 5 ? 'shell' : 'wood', x, z, { m: i % 5 ? (i % 2 ? 'shell' : 'whelk') : 'stick' });
    }
    // windfalls lie under the fruit trees nearest to the square, and nowhere else
    for (const t of World.trees.filter((t) => t.fruit).sort((a, b) => Math.hypot(a.x, a.z - 6) - Math.hypot(b.x, b.z - 6)).slice(0, 2))
      for (const [a, d] of [[-2.2, 1.9], [0.5, 1.8], [2.6, 2.1]]) {
        const x = t.x + Math.sin(a) * d,
          z = t.z + Math.cos(a) * d;
        if (World.free(x, z) && World.stands(x, z) && level(x, z)) place('ground', 'fruit', x, z);
      }
    // on the grass, a step or two beside every lane
    for (const [x, z] of World.SPOTS.forage) if (World.stands(x, z) && apart(x, z, 1.2)) place('ground', 'ground', x, z);
    for (const p of World.PATHS) {
      let gone = 1;
      for (let i = 1; i < p.length; i++) {
        const dx = p[i][0] - p[i - 1][0],
          dz = p[i][1] - p[i - 1][1],
          L = Math.hypot(dx, dz) || 1;
        if ((gone += L) < 8) continue;
        for (let n = 0; n < 5; n++) {
          const s = (q() < 0.5 ? 1 : -1) * (1.75 + q() * 1.5),
            x = p[i][0] - (dz / L) * s,
            z = p[i][1] + (dx / L) * s;
          if (!World.free(x, z) || !World.stands(x, z) || !level(x, z) || !apart(x, z, 2)) continue;
          const wood = q() < 0.42;
          place(wood ? 'stick' : 'ground', wood ? 'wood' : 'ground', x, z, wood ? { m: 'stick' } : {});
          gone = 0;
          break;
        }
      }
    }
    // one keepsake a day comes in with the tide
    for (const x of [-12.4, -4.2, 2.6, 9, 53.4]) {
      let z = -32;
      while (World.shoreD(x, z) < 2.7 && z < 0) z += 0.15;
      if (World.stands(x, z)) place('keep', 'keep', x, z);
    }
    // the very first morning: three mushrooms in the first picture, so nobody has to search. Last in the list: S.taken counts places.
    for (const [x, z] of [[-4.4, 0.6], [-2.3, 0], [-4.5, -1.7]]) place('ground', 'ground', x, z, { first: true });
  }
  // Three fruit on the side of the crown that faces the camera: [turn from south, height], pushed out until they sit in the leaves.
  const TURN = [
    [-0.62, 2.35],
    [0.55, 2.15],
    [-0.02, 2.95],
  ];
  function hang(t) {
    const B = World.crown?.(t) || [[0, 2.6, 0, 1.3]],
      c = Math.cos(t.r),
      s = Math.sin(t.r);
    return TURN.map(([a, y]) => {
      const dx = Math.sin(a),
        dz = Math.cos(a);
      let d = 0.8;
      for (const [bx, by, bz, R] of B) {
        const x = bx * c + bz * s,
          z = bz * c - bx * s,
          h = R * R - (y - by) ** 2,
          on = x * dx + z * dz,
          off = x * x + z * z - on * on;
        if (h > off) d = Math.max(d, on + Math.sqrt(h - off));
      }
      return [dx * (d + 0.14), y, dz * (d + 0.14)];
    });
  }
  // the grass owns how high things lie, so this waits until the thing is put out
  function fill(o, born) {
    if (o.t?.off) return void (o.back = clock + 20); // an orchard sapling: not yet
    o.on = true;
    o.k = born ? 1 : 0;
    o.y = World.y(o.x, o.z);
    const n = items.indexOf(o),
      full = o.r > 1 ? 3 : 1;
    o.left = clamp(api.part()[n] | 0 || full, 1, full); // half shaken stays half shaken until tomorrow
    // the same ones shine all day, however often you come out of a door; the gold one goes first
    o.shiny = o.what !== 'keep' && o.left === full && rng(api.day() * 7919 + n * 104729 + 5)() < api.shiny(o.kind);
  }
  function deal() {
    if (!mat) build();
    if (seasonIs !== api.season()) {
      seasonIs = api.season();
      dress('fruit', MODEL.fruit[seasonIs]);
      dress('ground', MODEL.ground[seasonIs]);
    }
    clear();
    if (!items.length) lay();
    // every place has its thing once a day, always the same one: a round to learn by heart
    const gone = api.taken();
    items.forEach((o, i) => {
      o.on = false;
      o.t0 = 0;
      o.back = Infinity;
      if (o.what !== 'keep' && !(o.first && api.day()) && !gone.includes(i)) fill(o, true);
    });
    const L = items.filter((o) => o.what === 'keep');
    if (L.length && !gone.includes(-1)) fill(L[(api.day() * 7) % L.length], true);
    // one tree a day has a wild bees' nest in it, from the third day on, and never in winter
    const T = items.filter((o) => o.what === 'tree' && o.on && o.left === 3);
    combIn = api.day() > 1 && api.season() !== 1 && !gone.includes(-2) && T.length ? T[(api.day() * 5 + 2) % T.length] : null;
    shownOn = true;
  }
  // nothing that was picked is lost
  function pocket() {
    while (flying.length) land(flying.pop());
  }
  function clear() {
    stop();
    held = null;
    if (inHand) inHand.visible = false;
    pocket();
    for (const o of items) {
      o.on = false;
      if (o.lean) World.leanTree?.(o.t, 0, 0), (o.lean = 0);
    }
    shownOn = false;
    for (const k in meshes) {
      meshes[k].count = 0;
      meshes[k].visible = false;
    }
    slopes = new WeakMap();
    for (const b of bits) b.l = 0;
  }

  /* ---------- leaves and chips ---------- */
  const BITS = 70,
    bits = Array.from({ length: BITS }, () => ({ l: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, a: 0, s: 0, chip: 0, g: 0 }));
  let bitN = 0;
  function spray(n, x, y, z, w, chip, cols) {
    for (let i = 0; i < n; i++) {
      const b = bits[(bitN = (bitN + 1) % BITS)],
        a = Math.random() * TAU;
      b.x = x + Math.cos(a) * w * Math.random();
      b.z = z + Math.sin(a) * w * Math.random();
      b.y = y + (Math.random() - 0.4) * w * 0.8;
      b.vx = Math.cos(a) * (chip ? 1.9 : 0.5) * Math.random();
      b.vz = Math.sin(a) * (chip ? 1.9 : 0.5) * Math.random() + (chip ? 0.6 : 0.2);
      b.vy = chip ? 2 + Math.random() * 2.2 : 0.2;
      b.a = Math.random() * 9;
      b.s = chip ? 0.13 + Math.random() * 0.1 : 0.2 + Math.random() * 0.14;
      b.chip = chip;
      b.g = World.y(b.x, b.z) + 0.03;
      b.l = chip ? 0.9 : 2.2 + Math.random() * 0.8;
      meshes.bit.setColorAt(bitN, C.set(cols[(Math.random() * cols.length) | 0]));
    }
    meshes.bit.instanceColor.needsUpdate = true;
  }

  /* ---------- taking things ---------- */
  function empty(o) {
    o.on = false;
    o.back = Infinity; // comes back tomorrow, in the same place
    const n = o.what === 'keep' ? -1 : items.indexOf(o),
      L = api.taken();
    if (!L.includes(n)) L.push(n);
  }
  function fly(o, x, y, z, hop) {
    const u = api.you();
    flying.push({ o, m: o.m, kind: o.kind, shiny: o.shiny, x, y, z, vx: hop ? (u.x - x) * 0.55 + (Math.random() - 0.5) * 1.2 : 0, vz: hop ? (u.z - z) * 0.5 + 0.7 : 0, vy: hop ? 1.2 : 0, t: 0, wait: hop ? 1 : 0, suck: -1, ry: o.ry, x0: 0, y0: 0, z0: 0, tip: 0 });
  }
  function take(o) {
    // from the ground straight into the arms
    if (!o.on || o.what === 'tree' || o.what === 'log') return;
    fly(o, o.x, o.y + 0.1, o.z, false);
    empty(o);
  }
  // One tap shakes or chops until the thing is empty; walking away stops it, and more taps hurry it along.
  function work(o) {
    if (!o.on) return;
    if (job?.it === o) {
      job.t += 0.2;
      return;
    }
    stop();
    const u = api.you();
    job = { it: o, t: 0.12, next: 0.42, x: u.x, z: u.z };
    api.swing(o.what, 0.42 + 0.48 * o.left);
    if (o.what === 'log') {
      const h = u.R?.hands?.[0];
      if (h && axe) {
        h.add(axe);
        axe.position.set(0, -0.3, 0.12);
        axe.rotation.set(1.5, 1.6, 0);
        axe.scale.setScalar(1.35);
      }
    }
  }
  let axe = null;
  function stop() {
    if (job) api.swing(null);
    job = null;
    axe?.removeFromParent();
  }
  function hit(o) {
    const u = api.you();
    o.left--;
    o.t0 = clock; // wobble
    if (o.what === 'tree') {
      const t = o.t,
        [hx, hy, hz] = o.hang[o.left];
      spray(calm() ? 3 : 9, t.x, t.y + 2.7 * t.s, t.z + 0.5, 1.2 * t.s, 0, api.leaves());
      fly(o, t.x + hx * t.s, t.y + hy * t.s, t.z + hz * t.s, true);
      if (o === combIn) {
        // the bees are glad to share
        combIn = null;
        api.taken().push(-2);
        fly(o, t.x + 0.5, t.y + 2.1 * t.s, t.z + 0.9, true);
        Object.assign(flying[flying.length - 1], { kind: 'honey', m: 'comb', shiny: false });
      }
    } else {
      const c = Math.cos(o.ry),
        s = Math.sin(o.ry),
        d = (o.left - 1) * LEN + 0.1,
        x = o.x + c * d,
        z = o.z - s * d;
      spray(calm() ? 4 : 12, x, o.y + 0.4, z, 0.2, 1, ['#f6d9a6', '#d9a96e', '#fff0cf', '#a87955']);
      fly(o, x, o.y + 0.2, z, true);
      flying[flying.length - 1].vy = 3;
    }
    o.shiny = false; // only the first one of a shiny tree is gold
    api.hit(o.what, o.left);
    if (o.left) api.part()[items.indexOf(o)] = o.left;
    else empty(o);
  }
  // where the thing is held: in one hand, or between the two. The bones are where the last picture left them
  const TWO = { wood: 1, ground: 1, keep: 1 };
  function palm(u, kind) {
    const H = u.R.hands;
    if (!H?.[0]) return false;
    PALM.set(0, -0.3, 0.06).applyMatrix4(H[0].matrixWorld);
    if (TWO[kind]) PALM.lerp(TIP.set(0, -0.3, 0.06).applyMatrix4(H[1].matrixWorld), 0.5);
    return true;
  }
  function land(f) {
    f.kind === 'keep' ? api.keep(f.x, f.y, f.z) : api.award(f.kind, f.shiny, f.x, f.y, f.z);
  }

  function tick(dt) {
    if (!shownOn) return;
    clock += dt;
    const u = api.you();
    if (job) {
      const o = job.it;
      job.t += dt;
      if (Math.hypot(u.x - job.x, u.z - job.z) > 0.25 || !o.on) stop();
      else if (job.t >= job.next) {
        job.next += 0.48;
        hit(o);
        if (!o.on) stop();
      }
    }
    for (let i = flying.length - 1; i >= 0; i--) {
      const f = flying[i];
      f.t += dt;
      if (f.wait) {
        // fall, bounce twice, lie still for a blink
        f.vy -= 13 * dt;
        f.x += f.vx * dt;
        f.z += f.vz * dt;
        f.y += f.vy * dt;
        f.ry += f.vx * dt * 3;
        f.tip += (f.vy < 0 ? 1 : -1) * dt * 2;
        const g = World.y(f.x, f.z);
        if (f.y < g) {
          f.y = g;
          f.vy = f.vy < -1.6 ? -f.vy * 0.46 : 0;
          f.vx *= 0.55;
          f.vz *= 0.55;
          f.tip = 0;
          if (f.wait++ === 1) api.thud();
        }
        if (f.t > 0.95) {
          f.wait = 0;
          if (!u.act && !u.mv) gesture(u, 'catch-' + (f.kind === 'honey' ? 'fruit' : f.kind), 0.62); // the last one: your hands are free
        }
        continue;
      }
      if (f.suck < 0) {
        f.suck = 0;
        f.x0 = f.x;
        f.y0 = f.y;
        f.z0 = f.z;
      }
      f.suck += dt / PULL;
      const e = Math.min(1, f.suck * f.suck),
        got = u.act?.startsWith('get-') && palm(u, f.kind); // straight into the hand that reaches for it
      f.x = lerp(f.x0, got ? PALM.x : u.x, e);
      f.z = lerp(f.z0, got ? PALM.z : u.z, e);
      f.y = lerp(f.y0, got ? PALM.y : u.y + 0.9, e) + (got ? 0 : Math.sin(Math.min(1, f.suck) * Math.PI) * 0.7);
      f.got = got;
      if (!got) f.ry += dt * 9;
      if (f.suck >= 1) {
        flying.splice(i, 1);
        if (got) held = f;
        land(f);
      }
    }
    // twice a second: what is due comes back, but not under the player's nose. Shells may, the tide brings them
    if ((slow += dt) > 0.5) {
      slow = 0;
      for (const o of items) if (!o.on && o.back <= clock && o.what !== 'keep' && Math.hypot(o.x - u.x, o.z - u.z) > (o.what === 'shell' ? 4 : 11)) fill(o, false);
    }
    for (const o of items) if (o.on && o.k < 1) o.k = Math.min(1, o.k + dt * (o.what === 'shell' ? 0.9 : 1.6));
    for (const b of bits)
      if (b.l > 0) {
        b.l -= dt;
        if (b.y > b.g) {
          b.vy = b.chip ? b.vy - 11 * dt : Math.max(-1.25, b.vy - 3 * dt);
          b.x += (b.vx + (b.chip ? 0 : Math.sin(clock * 3 + b.a) * 0.8)) * dt;
          b.z += b.vz * dt;
          b.y += b.vy * dt;
          b.a += dt * (b.chip ? 9 : 2.4);
        }
      }
  }

  /* ---------- drawing ---------- */
  const N = {};
  function put(id, x, y, z, ry, s, gold = 0, rx = 0, rz = 0) {
    const m = meshes[id],
      i = N[id];
    if (i >= m.instanceMatrix.count || !World.inView(x, y, z, s * m.geometry.userData.reach + .15)) return;
    N[id]++;
    O.position.set(x, y, z);
    O.rotation.set(rx, ry, rz, 'YXZ');
    O.scale.setScalar(s);
    O.updateMatrix();
    m.setMatrixAt(i, O.matrix);
    if (m.gold && m.gold.array[i] !== gold) (m.gold.array[i] = gold), (m.gold.needsUpdate = true);
  }
  const UP = new THREE.Vector3(0, 1, 0);
  // The ground slope stays the same until an item moves.
  let slopes = new WeakMap();
  function ring(x, y, z, s, gold, a = 1, item) {
    const m = meshes.ring,
      i = N.ring;
    if (i >= 90 || !World.inView(x, y, z, .85 * s * a + .15)) return;
    N.ring++;
    const tilt = item && slopes.get(item);
    if (tilt && tilt.x === x && tilt.z === z) O.quaternion.copy(tilt.q);
    else {
      const e = 0.3;
      TIP.set(World.y(x - e, z) - World.y(x + e, z), 2 * e, World.y(x, z - e) - World.y(x, z + e)).normalize();
      O.quaternion.setFromUnitVectors(UP, TIP);
      if (item) {
        if (tilt) { tilt.x = x; tilt.z = z; tilt.q.copy(O.quaternion); }
        else slopes.set(item, { x, z, q: O.quaternion.clone() });
      }
    }
    O.position.set(x, y + 0.04, z);
    O.scale.setScalar(s * a);
    O.updateMatrix();
    m.setMatrixAt(i, O.matrix);
    m.setColorAt(i, gold ? C.setRGB(1.5, 1.15, 0.4) : C.setRGB(1, 1, 1));
  }
  function star(x, y, z, s) {
    const m = meshes.star,
      i = N.star;
    if (i >= 70 || s < 0.02 || !World.inView(x, y, z, s + .15)) return;
    N.star++;
    O.position.set(x, y, z);
    O.quaternion.copy(World.cam.quaternion);
    O.scale.setScalar(s);
    O.updateMatrix();
    m.setMatrixAt(i, O.matrix);
  }
  const twinkle = (t, a) => Math.max(0, Math.sin(t * 2.1 + a) - 0.72) * 3.4; // now and then
  const gleam = (o, x, y, z, w, t) => {
    if (o.shiny)
      for (let i = 0; i < 3; i++) {
        const a = t * 0.9 + i * 2.1;
        star(x + Math.cos(a) * w, y + 0.18 * Math.sin(t * 2 + i * 2), z + Math.sin(a) * w * 0.7 + 0.15, 0.2 + 0.16 * Math.sin(t * 5 + i * 2));
      }
    else star(x + 0.16, y + 0.06, z + 0.2, 0.42 * twinkle(t, o.n * 1.7));
  };
  const pop = (k) => (k >= 1 ? 1 : 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2); // grows a little too big, then settles
  function draw(t) {
    if (!mat) return;
    for (const k in meshes) N[k] = 0;
    // Doorways hide all outdoor pickups. Let a handoff finish, but skip
    // projecting fruit and leaves into the cafe, home and shops each frame.
    if (shownOn && (!World.indoors || held)) {
      const u = api.you(),
        still = calm();
      for (const o of items) {
        const dx = o.x - u.x,
          dz = o.z - u.z;
        if (dz > 9 || dx * dx + dz * dz > (o.what === 'tree' ? 900 : 560)) {
          // too far, or behind the camera
          if (o.lean) World.leanTree?.(o.t, 0, 0), (o.lean = 0);
          continue;
        }
        const s = pop(o.k),
          au = o.shiny ? 1 : 0,
          since = o.t0 ? clock - o.t0 : 9;
        if (o.what === 'tree') {
          const T = o.t,
            w = since < 1.1 ? Math.exp(-since * 3.4) * 0.13 * Math.sin(since * 26) : 0;
          if (w || o.lean) {
            World.leanTree?.(T, w * 0.35, w);
            o.lean = w;
          }
          if (!o.on) continue;
          const crown = World.crownScale(T);
          if (crown < .06) continue;
          if (o === combIn && crown > .98) {
            const x = T.x + 0.72 * T.s,
              y = T.y + 1.3 * T.s,
              z = T.z + 0.95 * T.s;
            put('hive', x, y, z, 0.15, 1.35, 0, 0, still ? 0 : Math.sin(t * 1.3) * 0.05 + w * 2);
            for (let i = 0; i < 4; i++) {
              const a = still ? i * 1.6 : t * (1.5 + i * 0.22) + i * 1.7;
              put('bee', x + Math.cos(a) * (0.5 + i * 0.09), y + 0.2 + Math.sin(a * 1.7 + i) * 0.26, z + 0.2 + Math.sin(a) * 0.4, -a - Math.PI / 2, 1.05);
            }
            gleam({ shiny: 0, n: 3 }, x, y + 0.5, z + 0.2, 0.3, t);
          }
          for (let i = 0; i < o.left; i++) {
            const [hx, hy, hz] = o.hang[i],
              x = T.x + (hx - w * hy) * T.s * crown,
              y = T.y + hy * T.s * crown,
              z = T.z + hz * T.s * crown,
              gold = au && i === o.left - 1 ? 1 : 0;
            put('fruit', x, y - 0.2, z, i * 2 + 0.5, s * 1.12 * crown, gold, 0, still ? 0 : Math.sin(t * 1.8 + i * 2 + o.n) * 0.09 + w * 3);
            if (crown < .85) continue;
            if (gold) gleam(o, x, y + 0.05, z + 0.1, 0.4, t);
            else if (i === 2) star(x + 0.14, y + 0.12, z + 0.24, 0.42 * twinkle(t, o.n * 1.7));
          }
          continue;
        }
        if (Eclipse.on) continue; // nobody stands in the driftwood
        if (o.what === 'log') {
          const c = Math.cos(o.ry),
            q = Math.sin(o.ry),
            j = since < 0.4 ? Math.sin(since * 40) * 0.05 * (1 - since / 0.4) : 0;
          put('stump', o.x - c * 1.18, o.y - 0.02, o.z + q * 1.18, o.n, 1);
          if (!o.on) continue;
          for (let i = 0; i < o.left; i++) {
            const d = (i - 1) * LEN + 0.1;
            put('log', o.x + c * d, o.y - 0.03 + j, o.z - q * d, o.ry, s, au && i === o.left - 1 ? 1 : 0, 0, j);
          }
          const e = (o.left - 2) * LEN * 0.5 + 0.1;
          ring(o.x + c * e, o.y, o.z - q * e, 1.5 + o.left * 0.62, au, s, o);
          gleam(o, o.x + c * 0.3, o.y + 0.62, o.z - q * 0.3, 0.6, t);
          continue;
        }
        if (!o.on) continue;
        // shells ride in on the last bit of a wave
        const slide = o.what === 'shell' && o.k < 1 ? (1 - o.k) ** 2 * 1.5 : 0,
          z = o.z - slide,
          y = slide ? Math.max(0.05, World.y(o.x, z)) : o.y,
          lift = still ? 0.03 : 0.05 + 0.04 * Math.sin(t * 2.2 + o.n);
        ring(o.x, y, z, 1.15, au || o.what === 'keep', s, o);
        put(o.m, o.x, y + lift, z, o.ry * 0.3 - 0.3 + (still ? 0 : Math.sin(t * 0.8 + o.n) * 0.35), s * 1.1, au);
        gleam(o, o.x, y + 0.4, z, 0.36, t);
      }
      if (held) {
        const left = u.act?.startsWith('get-') ? u.actLen - u.actT : 0;
        if (left <= 0) held = null, (inHand.visible = false);
        else {
          palm(u, held.kind);
          const s = SIZE[held.m] || 0.6;
          inHand.geometry = meshes[held.m].geometry;
          inHand.position.set(PALM.x, PALM.y - 0.16 * s, PALM.z);
          inHand.rotation.y = u.R.g.rotation.y;
          inHand.scale.setScalar(s * Math.min(1, left * 6));
          inHand.visible = !quiet;
        }
      }
      for (const f of flying) {
        const s = f.suck > 0 ? 1 - (f.got ? 1 - (SIZE[f.m] || 0.6) / 1.1 : 0.6) * Math.min(1, f.suck) ** 3 : 1;
        put(f.m, f.x, f.y, f.z, f.ry, s * (f.m === 'log' ? 0.6 : 1.1), f.shiny ? 1 : 0, 0, f.tip);
        if (f.wait > 1) ring(f.x, World.y(f.x, f.z), f.z, 0.9, f.shiny);
      }
      for (let i = 0; i < BITS; i++) {
        const b = bits[i];
        // Retire each leaf once. Leave its colour slot in place for the next spray.
        if (b.l <= 0 && b.drawn === false) continue;
        b.drawn = b.l > 0;
        O.position.set(b.x, b.y, b.z);
        O.rotation.set(b.a, b.a * 1.3, b.a * 0.4);
        O.scale.setScalar(b.l > 0 ? b.s * Math.min(1, b.l * 3) : 0);
        O.updateMatrix();
        meshes.bit.setMatrixAt(i, O.matrix);
        if (b.l > 0) N.bit = i + 1;
      }
    }
    for (const k in meshes) {
      const m = meshes[k];
      m.count = N[k];
      m.visible = N[k] > 0 && !quiet;
      if (!m.visible) continue;
      const matrix = m.instanceMatrix;
      matrix.clearUpdateRanges();
      matrix.addUpdateRange(0, m.count * 16);
      matrix.needsUpdate = true;
      if (k === 'ring') {
        m.instanceColor.clearUpdateRanges();
        m.instanceColor.addUpdateRange(0, m.count * 3);
        m.instanceColor.needsUpdate = true;
      }
    }
  }
  const calm = () => api.calm,
    SIZE = { shell: 0.7, whelk: 0.7, stick: 0.95, fruit: 0.7, ground: 0.7, keep: 0.9 }; // in the hand
  let quiet = false; // nothing lies about while a memory plays
  return {
    combAt: () => combIn,
    hush: (on) => (quiet = on),
    items,
    get busy() {
      return job?.it || null;
    },
    get shown() {
      return shownOn;
    },
    init(a) {
      api = a;
    },
    deal,
    clear,
    pocket,
    take,
    work,
    tick,
    draw,
  };
})();
