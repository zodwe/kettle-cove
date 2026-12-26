// The island and the faces it makes. The shore, water uniforms and the seasonal tree come from Sea.
const Isle = (() => {
  let W, su;
  let casts, G, body, eyes, fins, nap, bub, freck, tree, gull, canopy, waterline;
  // A soft muzzle runs into the chin. Use the same surface to fit the nostrils,
  // eyelids and freckles, so the face also holds together when seen in profile.
  const muzzle = (x, y) => {
    const dy = y + 5.3;
    return 0.38 * Math.exp(-0.126 * x * x - 0.27 * dy * dy);
  };
  function front(x, y) {
    const z = 4.3 * Math.sqrt(Math.max(0, 1 - (x / 4.7) ** 2 - ((y + 5.2) / 5.7) ** 2));
    return z + muzzle(x, y) * smooth(0, 2, z);
  }
  const expression = { value: new THREE.Vector2() }; // cheek lift, water draining from the chin
  function skin() {
    const ball = GEO.sph(48, 30).clone(), p = ball.attributes.position,
      t = new Float32Array(p.count * 3), deep = col('#438296'), glass = col('#78c7c4'),
      light = col('#c6ecdf'), shade = new THREE.Color();
    for (let i = 0; i < p.count; i++) {
      const x = 4.7 * p.getX(i), y = -5.2 + 5.7 * p.getY(i), z = 4.3 * p.getZ(i);
      p.setXYZ(i, x, y, z + muzzle(x, y) * smooth(0, 2, z));
      const a = smooth(1.05, 4.8, -y) * (0.79 + z * 0.048);
      const belly = smooth(5.38, 7.24, -y - x * x * 0.142) * smooth(0.1, 2.8, z);
      shade.copy(deep).lerp(glass, a).lerp(light, belly).toArray(t, i * 3);
    }
    ball.computeVertexNormals();
    ball.setAttribute('color', new THREE.BufferAttribute(t, 3));
    const m = patch(new THREE.MeshLambertMaterial({ vertexColors: true }), {
      island: 1, rim: 0.38,
      extra(s) {
        s.uniforms.uLift = expression;
        s.vertexShader = 'varying vec3 vSkin;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vSkin=position;');
        // The smile and blush follow the skin, including when the head rolls.
        s.fragmentShader = 'varying vec3 vSkin;uniform vec2 uLift;\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
        if(vSkin.z>1.6) {
          vec2 f=vec2(abs(vSkin.x),vSkin.y);
          float joy=uLift.x;
          vec2 blush=(f-vec2(2.92,-4.86+.21*joy))*vec2(1.45,2.15);
          float d=dot(blush,blush);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.28,.31),.87*(1.-smoothstep(.03,1.65,d)));
          float span=f.x/(1.18+.12*joy);
          float line=f.y+5.39-.12*joy-(.37+.16*joy)*span*span;
          float edge=length(vec2(max(0.,span-1.),line))-.046-.043*(1.-smoothstep(.22,1.,span));
          float aa=max(.008,fwidth(edge)*.58);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.026,.093,.14),1.-smoothstep(-aa,aa,edge));
        }`).replace('#include <opaque_fragment>', `
        float h=vWP.y;
        float wet=(1.-smoothstep(.04,.4+uLift.y*.64,h))*smoothstep(-.43,-.05,h);
        vec3 eye=normalize(cameraPosition-vWP);
        float rim=1.-clamp(dot(eye,normalize(vWN)),0.,1.);
        outgoingLight+=vec3(.10,.23,.22)*wet*(.34+rim*rim*1.6);
        outgoingLight+=vec3(.11,.26,.24)*max(0.,-vWN.y)*.38*(1.-uMoon.w);
        #include <opaque_fragment>`);
      },
    });
    const g = new THREE.Mesh(ball, m);
    g.castShadow = g.receiveShadow = true;
    return g;
  }
  // The eye stays round. Two lids turn over it and meet, lashes on the top one.
  function eyelid(upper, side) {
    const k = new Kit(), skin = upper ? '#68afaf' : '#72bcb9', ink = '#27475b';
    const cap = new THREE.SphereGeometry(1.027, 18, 9, 0, TAU, 0, Math.PI / 2);
    k.add(cap, skin, [0, 0, 0], 1, [0, 0, upper ? 0 : Math.PI], 'lit', 0.05);
    if (upper) {
      // A lash line and two little lashes follow the rim as it lifts.
      const points = [];
      for (let i = -4; i <= 4; i++) points.push([Math.sin(i * 0.315), 0.015, 1.02 * Math.cos(i * 0.315)]);
      k.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p))), 16, 0.093, 6), ink);
      for (const a of [0.79, 1.08])
        k.e(ink, [side * (Math.sin(a) + .057), -.085, Math.cos(a) * 1.075], [.048, .195, .065], [0, 0, side * .59]);
    }
    return k.mesh('folk', false);
  }
  function eye(side) {
    const socket = new THREE.Group(), round = new THREE.Group(),
      upper = eyelid(true, side), lower = eyelid(false, side),
      focus = { value: new THREE.Vector2() };
    const iris = patch(new THREE.MeshLambertMaterial(), {
      islandEye: 1, rim: .25,
      extra(s) {
        s.uniforms.uGaze = focus;
        s.vertexShader = 'varying vec3 vEye;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vEye=position;');
        s.fragmentShader = 'varying vec3 vEye;uniform vec2 uGaze;\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
          vec2 p=vEye.xy-uGaze;
          float l=length(p), aa=max(.01,fwidth(l)*.6);
          vec3 iris=mix(vec3(.011,.021,.056),vec3(.056,.16,.19),smoothstep(.32,.76,-p.y));
          diffuseColor.rgb=mix(iris,vec3(1.,.95,.82),smoothstep(.735-aa,.735+aa,l));
          float glint=min(length(p-vec2(.225,.3))-.202,length(p+vec2(.212,.184))-.09);
          float shine=1.-smoothstep(-aa,aa,glint);
        `).replace('#include <opaque_fragment>', 'outgoingLight=mix(outgoingLight,vec3(1.,.995,.91),shine);\n#include <opaque_fragment>');
      },
    });
    const globe = new THREE.Mesh(GEO.sph(24, 16), iris);
    round.add(globe, upper, lower);
    round.scale.set(.696, .751, .342);
    // Once fully closed, let the skin settle flush with the cheek.
    const lash = new Kit(), arc = [];
    for (let i = -4; i <= 4; i++) {
      const f = i / 4;
      arc.push([.66 * f, .26 * f * f - .144, .104 - .025 * f * f]);
    }
    lash.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(arc.map(q => new THREE.Vector3(...q))), 16, .062, 6), '#27475b');
    for (const j of [.46, .6])
      lash.e('#27475b', [j * side, -.068 + (j - .46) * .84, .098], [.027, .113, .027], [0, 0, side * .64]);
    const asleep = lash.mesh('folk', false);
    socket.add(round, asleep);
    G.add(socket);
    return {
      socket, side,
      open(k, joy, low, x, y) {
        asleep.visible = k < .125;
        round.visible = !asleep.visible;
        if (asleep.visible) {
          const lift = 1 - 2 * smooth(.32, .94, joy);
          asleep.scale.y = Math.abs(lift) < .06 ? .06 : lift;
          asleep.position.z = low ? .182 : 0;
          return;
        }
        const fold = (1 - k) * (.29 - .51 * joy);
        upper.rotation.x = fold - k * 1.49;
        lower.rotation.x = fold + k * 1.45;
        round.position.z = (low ? .08 : 0) - .185 * (1 - k);
        focus.value.set(-side * .206 + x - (low ? 0 : .071), y);
      },
    };
  }

  // One surface, from the roots over the lip and back underneath. Most of the
  // weight leans over one temple while the other side has a little clearing.
  function island(grassy) {
    const k = new Kit(), geo = new THREE.BufferGeometry(), pos = [], tint = [], idx = [];
    const around = 88;
    const section = [
      [.01, 1], [.22, .97], [.47, .84], [.67, .61], [.8, .33], [.92, .035],
      [.987, -.28], [1, -.55], [.982, -.78], [.91, -.99], [.775, -1.09],
      [.63, -.82], [.35, -.5], [.01, -.44],
    ];
    for (let i = 0; i < around; i++) {
      const a = i * TAU / around, ca = Math.cos(a), sa = Math.sin(a);
      const curl = (u, w) => Math.exp((Math.cos(a - u) - 1) * w);
      const big = curl(2.43, 14), dip = curl(1.05, 15),
        roll = Math.sin(5 * a + .4) * .082 + Math.sin(8 * a - .7) * .078 + Math.sin(13 * a - .13) * .06;
      const width = 1 + .086 * big - .085 * dip + .03 * Math.sin(3 * a) + .41 * roll;
      const drop = .78 * big + .45 * curl(.36, 36) + .38 * curl(1.63, 33)
        - .22 * dip + .16 * Math.sin(4 * a) + .12 * Math.cos(11 * a) + .1 * Math.sin(15 * a);
      for (let j = 0; j < section.length; j++) {
        const [r, h] = section[j], q = smooth(.12, .93, r),
          radius = r * (1 + q * (width - 1)),
          x = ca * radius * 4.34, z = sa * radius * 3.97,
          y = h + q * (roll - drop * smooth(.96, -.76, h) + .082 * Math.sin(a - h));
        pos.push(x, y, z);
        const bright = smooth(-1.3, .72, h + roll * 1.45);
        const nest = .24 * Math.exp(-.99 * ((x - .64) ** 2 + (z + .28) ** 2))
          + .18 * Math.exp(-1.95 * ((x + 1.97) ** 2 + (z - 1.09) ** 2));
        tint.push(.43 + bright * .61 - nest, .65 + bright * .53 - nest, .97 - .08 * bright - nest * .47);
        if (j) {
          const n = i * section.length + j, m = ((i + 1) % around) * section.length + j;
          idx.push(n - 1, m - 1, n, n, m - 1, m);
        }
      }
    }
    // A single small fan closes each pole. Average their normals around the centre.
    for (let i = 1; i < around - 1; i++) {
      const n = i * section.length, m = n + section.length, end = section.length - 1;
      idx.push(0, m, n, end, n + end, m + end);
    }
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    k.made = 2;
    k.add(geo, '#ffffff');
    k.b.lit.c = tint;
    // Several rounded trailing ends, with stretches of clean edge between.
    for (const [a, v, h, r, w] of [
      [2.76, -.93, .56, .998, .22], [2.48, -1.21, .91, 1.04, .325],
      [2.355, -1.31, 1.01, 1.046, .158], [1.95, -.79, .56, .962, .175],
      [1.63, -.89, .65, .985, .24], [1.51, -.87, .36, .95, .14],
      [.53, -1.02, .83, .979, .16], [.395, -.83, .66, .98, .295],
      [3.53, -.7, .64, .93, .19], [4.82, -.74, .52, .96, .23], [5.39, -.75, .71, .93, .25],
    ]) {
      k.add(GEO.sph(8, 6), new THREE.Color(.84, .98, 1.06), [4.32 * Math.cos(a) * r, v, 3.97 * Math.sin(a) * r],
        [w, h, .215], [-.1, Math.PI / 2 - a, .11 * Math.sin(3 * a)], 'lit', .29);
    }
    return grassy(k);
  }
  function garden() {
    const moss = new Kit(), small = GEO.sph(7, 4);
    moss.s('#978d90', [-2.12, .646, .94], [.54, .39, .45], [0, .12, .17]);
    moss.e('#d1b9a9', [-1.79, .66, 1.56], [.285, .208, .242]);
    moss.e('#b2a8b0', [1.98, .695, .79], [.49, .31, .47]);
    moss.e('#dfcbb1', [2.54, .571, 1.04], [.247, .174, .206]);
    for (const [x, y, z, s, angle] of [
      [-2.65, .74, .87, .92, .94], [-2.57, .76, .98, .82, .36],
      [-1.48, .88, 1.31, 1.08, .53], [-1.14, .96, 1.32, 1.25, -.69],
      [-.96, .79, 1.97, .83, .72], [-.57, .77, 2.01, .76, -1],
      [2.48, .75, .54, 1.05, -.68], [2.27, .77, .68, .72, .45],
    ]) moss.e(angle > 0 ? '#438768' : '#a1cc56', [x, y, z], [.135 * s, .356 * s, .075], [.48, 0, angle]);
    for (const [x, y, z, f, size, lean] of [
      [-1.58, 1.29, 1.28, '#fff4cb', .27, -.25],
      [-1.14, 1.22, 1.63, '#ff8276', .247, .2],
      [-.73, .986, 1.96, '#fff5dc', .182, .36],
      [-2.56, 1.01, 1.04, '#ff9b82', 0, -.2],
    ]) {
      moss.c('#60953a', [x + lean * .19, y - .27, z - .08], .033, .58, .69, [.27, 0, lean]);
      if (!size) { moss.e(f, [x, y, z], [.093, .146, .094], [.14, 0, lean]); continue; }
      moss.push(x, y, z, lean, size, -.55, lean);
      for (let i = 0; i < 5; i++) {
        const a = i / 5 * TAU;
        moss.add(small, f, [-.57 * Math.sin(a), .57 * Math.cos(a), 0], [.364, .526, .28], [0, 0, a]);
      }
      moss.add(small, '#ffb439', [0, 0, .2], [.425, .425, .268]);
      moss.pop();
    }
    G.add(moss.mesh('lit'));
  }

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
      feet.visible = rider;
      resting.visible = join > .81;
      h.position.set(.068 * (1 - awake), .138 + awake * .074, -.04 + awake * .202);
      h.rotation.y = (1 - awake) * 1.99 + .21 * Math.sin(t * 1.42);
      h.rotation.x = .654 - awake * .661 + nod * .56 - join * .32;
      w.rotation.x = .17 + stretch * 1.3 + hop * .96;
      w.rotation.y = -.16 - stretch * .93 - hop * 1.1;
      e.scale.y = t % 5.9 < .118 ? .144 : .144 + .856 * smooth(.14, .48, awake);
    };
  }

  function tide() {
    const k = new Kit();
    k.e('#e87832', [0, 0, 0], [.24, .038, .134], [.18, .22, .12]);
    k.e('#ffd26b', [.046, .039, -.017], [.175, .011, .016], [.18, .22, .12]);
    k.e('#965033', [-.225, .016, .048], [.106, .019, .016], [0, .26, -.37]);
    const leaf = k.mesh('folk', false);
    W.scene.add(leaf);
    const beads = [2.355, .53].map((a, i) => {
      const q = new Kit();
      q.e('#a4edeb', [0, 0, 0], [.084, .152, .086]);
      q.e('#f4ffff', [-.024, .029, .069], [.03, .054, .029]);
      const drop = q.mesh('folk', false), r = i ? .979 : 1.046;
      G.add(drop);
      return { drop, x: 4.32 * Math.cos(a) * r, z: 3.97 * Math.sin(a) * r, y: i ? -1.74 : -2.24, lag: i ? 1.04 : .53 };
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
    for (const s of [-1, 1])
      k.e('#356779', [s * .305, -4.31, front(.305, -4.31)], [.089, .128, .064], [0, .06 * s, -.22 * s]);
    for (const [x, y, z, r] of [
      [-4.2, -4.6, 1.6, 0.42],
      [-4.35, -5.5, 1.5, 0.3],
      [4.3, -5.2, 1.4, 0.4],
    ])
      k.c('#e6dccb', [x, y, z], r, r * 0.8, 0.6, [Math.PI / 2, 0, 0]);
    G.add((body = k.mesh('folk')));
    body.add(skin());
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
    for (const [x, y, size] of [
      [-3.67, -3.45, .16], [-3.26, -2.99, .123], [-3.98, -3.86, .082],
      [-3.22, -3.55, .076], [-2.89, -2.79, .063],
      [3.05, -3.06, .108], [3.61, -3.35, .168], [3.82, -3.85, .102], [3.94, -3.43, .063],
    ]) {
      const z = front(x, y);
      fr.e('#ffffff', [x, y, z], [size, size * .92, .034], [-.31, Math.atan2(x * .84, z), 0], 'glow', 0);
    }
    G.add((freck = fr.mesh('folk', false)));
    freck.children[0].material = patch(new THREE.MeshBasicMaterial({ color: '#5fa3ac' }), { rim: 0 });
    eyes = [-1, 1].map(eye);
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
    G.add((canopy = island(grassy)));
    garden();
    gull = resident();
    waterline = tide();
    tree = treeOne(0, 1.12);
    tree.position.set(.48, .832, -.28);
    G.add(tree);
    W.scene.add(G);
    casts = [];
    G.traverse((o) => o.castShadow && casts.push(o));
  };
  let napK = 1,
    was = 0,
    then = 0,
    wake = 0,
    joy = 0,
    wet = 0,
    lastP = null,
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
    tree.rotation.z = .019 * Math.sin(t * 1.05 - .43) + sigh * .024 * Math.sin(t * 3) + wet * .029 * Math.sin(t * 3.71);
    canopy.rotation.z = .004 * breath + .005 * Math.sin(t * 1.72) * sigh;
    gull(t, dt, p > .7 && ey[0] > .5 && ey[1] > .5);
    waterline(t, dt, p);
    W.oom.sigh = sigh;
    joy += ((W.oom.glad ? 1 : .3 * wake) - joy) * (1 - Math.exp(-dt * 5));
    wet = Math.min(1, wet * Math.exp(-dt * .64) + 7 * Math.max(0, p - (lastP ?? p)));
    lastP = p;
    expression.value.set(joy, wet);
    body.visible = freck.visible = p > 0.02;
    fins.forEach((f, i) => {
      f.visible = body.visible;
      f.rotation.z = (i ? 1 : -1) * (wake * 0.35 + (i ? Math.max(wake, 0.8) * fin * (1.75 + 0.3 * Math.sin(t * 3.4)) : wake * 0.1 * Math.sin(t * 0.9)));
    });
    freck.children[0].material.color.setRGB(0.24, 0.52, 0.56).lerp(GLOW, wake * (0.61 + 0.21 * Math.sin(t * 1.7)));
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
    for (const { socket: g, side: s, open } of eyes) {
      const i = s < 0 ? 0 : 1;
      if (low) {
        // Two smooth stones sometimes look back.
        g.position.set(s * 1.5 - (G.position.x + 7), nap.position.y + 0.3 - G.position.y, 4.89 - (G.position.z + 33));
        g.rotation.set(-0.25, 0, 0);
        g.scale.setScalar(0.8);
        g.visible = nap.visible;
        const k = (wink ? 1 : (c | 0) % 2) === i ? peek * napK : 0;
        open(k, 0, true, 0.13 * Math.sin(t * 1.4), -0.05);
      } else {
        g.position.set(s * 2.03, -3.63, front(2.03, -3.63) - .051);
        g.rotation.set(-.26, s * .48, 0);
        g.scale.setScalar(1 + wake * .085);
        g.visible = p > .1;
        open(ey[i], joy, false, .044 * Math.sin(t * .5) + .155 * (look || 0), -.05 - .086 * wake);
      }
    }
    // a snore: the bubble grows with each breath out, then pops
    const b = (((t * 1.05 - 1.57) / TAU) % 1 + 1) % 1,
      sz = b < .72 ? .1 + (low ? .52 : .729) * smooth(.02, .685, b) : 0;
    bub.visible = (low ? napK > 0.6 && peek < 0.1 : asleep && p > 0.6) && sz > 0.11;
    const wobble = W.oom.calm ? 0 : .072 * Math.sin(t * 8.3) * smooth(.31, .7, b);
    bub.scale.set(sz * (1 - wobble), sz * (1 + wobble), sz);
    if (low) bub.position.set(-6.72 + sz * 0.3, nap.position.y + 0.22 + sz * 0.95, -27.15);
    else bub.position.set(G.position.x + 0.42 + sz * 0.5, G.position.y - 4.3 + sz * 0.6, G.position.z + 4.5 + sz * 0.6);
  };
  const GLOW = col('#c9fff0');

  return { build, pose };
})();
