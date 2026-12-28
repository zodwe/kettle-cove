// Light and shade indoors: a soft shadow under everything that stands on the floor, the sun coming in through the windows,
// and in the evening warm pools under the lamps and the fire in the iron stove.
// All of it is a few flat sheets just over the floor, and a small map of lamp light that every shader reads (uNear in kit.js).
const RoomLight = (() => {
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches,
    LOW = 0.05,
    over = { transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -30 },
    // light on a floor makes its own colour stronger, it does not lay a veil over it
    bright = { ...over, blending: THREE.CustomBlending, blendSrc: THREE.DstColorFactor, blendDst: THREE.OneFactor },
    keep = (m, order) => {
      m.renderOrder = order;
      m.raycast = () => {}; // a finger goes through
      return m;
    };
  // flat corners for a list of rectangles; data(i) gives the four numbers each of them carries
  function sheet(L, make) {
    const P = [],
      Q = [],
      A = [],
      I = [];
    L.forEach((o, i) => {
      for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) make(o, u, v, P, Q, A);
      I.push(...[0, 2, 1, 0, 3, 2].map((q) => i * 4 + q));
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('q', new THREE.Float32BufferAttribute(Q, 4));
    g.setAttribute('a', new THREE.Float32BufferAttribute(A, 4));
    g.setIndex(I);
    return g;
  }

  /* ---------- soft shade: [x, z, half width, half depth, how far it fades, how dark, 1 for a round one] ---------- */
  let shadeM = null;
  function shade(L) {
    shadeM ||= new THREE.ShaderMaterial({
      ...over,
      vertexShader: 'attribute vec4 q,a;varying vec4 vq,va;void main(){vq=q;va=a;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec4 vq,va;void main(){vec2 b=vq.zw;float d;
        if(va.z>.5)d=(length(vq.xy/b)-1.)*min(b.x,b.y);
        else{float r=min(min(b.x,b.y),.18);vec2 e=abs(vq.xy)-b+r;d=length(max(e,0.))+min(max(e.x,e.y),0.)-r;}
        float k=1.-smoothstep(-va.x*.7,va.x,d);gl_FragColor=vec4(.13,.07,.17,k*va.y);}`,
    });
    const g = sheet(L, ([x, z, w, d, soft, dark, round = 0], u, v, P, Q, A) => {
      const a = u * (w + soft),
        b = v * (d + soft);
      P.push(x + a, LOW, z + b);
      Q.push(a, b, w, d);
      A.push(soft, dark, round, 0);
    });
    return keep(new THREE.Mesh(g, shadeM), 1);
  }

  // the shade under a piece of furniture, w wide and d deep
  const foot = ({ w, d }) => [0, 0, Math.max(0.06, w / 2 - 0.08), Math.max(0.06, d / 2 - 0.08), 0.18, 0.42];

  /* ---------- sun and moon through the windows ---------- */
  const sun = { ...U, uSunD: { value: new THREE.Vector3() }, tint: { value: new THREE.Color() }, sway: { value: calm ? 0 : 1 } };
  let sunM = null;
  // L: windows [x, y, z, which way its wall runs (1: along z, 0: along x), half width, half height, which side the light comes from]
  // The card finds the place on the floor by itself, so the light wanders with the hours.
  function rays(L) {
    sunM ||= new THREE.ShaderMaterial({
      ...bright,
      side: THREE.DoubleSide,
      uniforms: sun,
      vertexShader: `attribute vec4 q,a;uniform vec3 uSunD;varying vec2 v;varying vec3 vk;varying vec2 vp;
        void main(){v=q.xy;vec3 p=position;vec3 s=uSunD/max(uSunD.y,.3);
        float way=a.x>.5?s.x*a.y:s.z*a.y*(1.-smoothstep(.1,.5,abs(s.x)));
        float down=p.y-${LOW};
        if(q.w<.5){p.xz-=s.xz*down;p.y=${LOW};}
        else{float f=q.y*.5+.5;p.xz-=s.xz*down*(1.-f);p.y=mix(${LOW},p.y,f);}
        vk=vec3(smoothstep(.12,.55,way),q.z,q.w);vec4 w=modelMatrix*vec4(p,1.);vp=w.xz;gl_Position=projectionMatrix*viewMatrix*w;}`,
      fragmentShader: `uniform vec3 tint;uniform float uTime,sway;varying vec2 v,vp;varying vec3 vk;
        float bar(float x,float w){return smoothstep(w,w+.07,abs(x));}
        void main(){float k;
        if(vk.z<.5){
          vec2 p=v*1.12;float top=p.y-.35;float d=top>0.?length(vec2(p.x,top/.65)):max(abs(p.x),-p.y);
          k=1.-smoothstep(.84,1.08,d);
          k*=bar(p.x,.035)*bar(p.y-.35,.03)*bar(p.y+.35,.03);
          float t=uTime*sway;vec2 q=vp*3.1+vec2(sin(t*.5),cos(t*.37))*.22;
          float leaf=sin(q.x+sin(q.y*1.3+t*.3)*1.2)*sin(q.y*1.15+sin(q.x*.9)*1.1);
          k*=1.-.5*smoothstep(.12,.7,leaf);
        }else{float f=v.y*.5+.5;k=(1.-v.x*v.x);k*=k*.3*smoothstep(0.,.25,f)*(1.-smoothstep(.55,1.,f));}
        gl_FragColor=vec4(tint*k*vk.x*vk.y,1.);}`,
    });
    const all = [];
    for (const w of L) all.push([w, 0]), w[7] && all.push([w, 1]);
    const g = sheet(all, ([[x, y, z, side, w, h, from], beam], u, v, P, Q, A) => {
      const c = beam ? y : y + v * h;
      P.push(x + (side ? 0 : u * w), c, z + (side ? u * w : 0));
      Q.push(u, v, 1, beam);
      A.push(side, from, 0, 0);
    });
    const m = keep(new THREE.Mesh(g, sunM), 2);
    m.frustumCulled = false; // it lies somewhere else than its corners say
    return m;
  }

  /* ---------- fire and candles ---------- */
  const fire = { ...U, sway: sun.sway, night: { value: 0 } };
  let poolM = null;
  // light on the floor: [x, z, half width, half depth, how strong by day, how strong at night, how much it flickers]
  function pools(L) {
    poolM ||= new THREE.ShaderMaterial({
      ...bright,
      uniforms: fire,
      vertexShader: 'attribute vec4 q,a;varying vec4 vq,va;void main(){vq=q;va=a;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `uniform float uTime,sway,night;varying vec4 vq,va;void main(){float k=max(0.,1.-length(vq.xy));k*=k*(3.-2.*k);
        float t=uTime*sway;k*=mix(va.x,va.y,night)*(1.+va.z*(sin(t*7.+vq.z)*.5+sin(t*11.3)*.3+sin(t*3.1)*.4));gl_FragColor=vec4(vec3(1.,.5,.17)*k,1.);}`,
    });
    const g = sheet(L, ([x, z, w, d, day, dark, flick], u, v, P, Q, A) => {
      P.push(x + u * w, LOW + 0.004, z + v * d);
      Q.push(u, v, x, z);
      A.push(day, dark, flick, 0);
    });
    return keep(new THREE.Mesh(g, poolM), 2);
  }
  // a round glow about every flame: [x, y, z, size, by day too]
  let haloM = null;
  function halos(L) {
    haloM ||= new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { ...fire, px: (halos.px = { value: 500 }) },
      vertexShader: `attribute vec2 s;uniform float px,uTime,sway,night;varying float f;void main(){vec4 m=modelViewMatrix*vec4(position,1.);m.z+=.25;
        f=mix(s.y,1.,night)*(1.+.12*sway*sin(uTime*5.+position.x*9.+position.z*5.));gl_Position=projectionMatrix*m;gl_PointSize=min(s.x*px/-m.z,300.);}`,
      fragmentShader: 'varying float f;void main(){float k=max(0.,1.-length(gl_PointCoord-.5)*2.);gl_FragColor=vec4(vec3(1.,.62,.26)*(k*k*.55+pow(k,6.)*.35)*f,1.);}',
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(L.flatMap((p) => p.slice(0, 3)), 3));
    g.setAttribute('s', new THREE.Float32BufferAttribute(L.flatMap((p) => [p[3], p[4] || 0]), 2));
    return keep(new THREE.Points(g, haloM), 3);
  }

  /* ---------- the map of lamp light ---------- */
  // G: how much, B: how high the lamp hangs / 16. It covers SPAN metres each way around the middle of the room.
  // The cafe, your house and the shop you are in have one each, told apart by OX.
  const N = 96,
    SPAN = 24,
    maps = [];
  // L: [x, y, z, how far, how strong], counted from the middle of the room
  function lamps(L, OX, z0) {
    let m = maps.find((q) => q.OX === OX);
    if (!m) {
      m = { OX, data: new Uint8Array(N * N * 4), place: new THREE.Vector4(OX - SPAN / 2, z0, 1 / SPAN, 1 / SPAN) };
      m.map = new THREE.DataTexture(m.data, N, N);
      m.map.magFilter = m.map.minFilter = THREE.LinearFilter;
      maps.push(m);
    }
    const data = m.data;
    m.place.y = z0;
    for (let j = 0; j < N; j++)
      for (let i = 0; i < N; i++) {
        const x = ((i + 0.5) / N - 0.5) * SPAN,
          z = z0 + ((j + 0.5) / N) * SPAN;
        let sum = 0,
          high = 0;
        for (const [a, y, b, far, k] of L) {
          const e = Math.max(0, 1 - Math.hypot(x - a, z - b) / far),
            v = e * e * (3 - 2 * e) * k;
          sum += v;
          high += v * y;
        }
        data[(j * N + i) * 4 + 1] = 255 * (1 - Math.exp(-sum));
        data[(j * N + i) * 4 + 2] = sum ? (255 * high) / sum / 16 : 0;
      }
    m.map.needsUpdate = true;
  }
  // the map of the room around x
  const at = (x) => {
    for (const m of maps) if (Math.abs(m.OX - x) < 100) return m;
    return maps[0];
  };

  /* ---------- a whole room, looked at once when it is built ---------- */
  // Shade under everything that stands in g, found from the shapes themselves: what is close to the floor is drawn on a small map, and the map is blurred.
  const BW = 128,
    BD = 96,
    grounds = {};
  function ground(g, who, W, D) {
    const x0 = -W / 2 - 0.2,
      z0 = -0.2,
      w = W + 0.4,
      d = D + 0.4,
      A = new Float32Array(BW * BD),
      v = new THREE.Vector3(),
      m = new THREE.Matrix4();
    g.updateMatrixWorld(true);
    const home = new THREE.Matrix4().copy(g.matrixWorld).invert();
    g.traverse((o) => {
      if (!o.isMesh || o.isSkinnedMesh || o.isInstancedMesh || !o.castShadow || !o.geometry.index) return;
      m.multiplyMatrices(home, o.matrixWorld);
      const P = o.geometry.attributes.position,
        I = o.geometry.index.array,
        Q = new Float32Array(P.count * 3);
      for (let i = 0; i < P.count; i++) {
        v.fromBufferAttribute(P, i).applyMatrix4(m);
        Q[i * 3] = ((v.x - x0) / w) * BW;
        Q[i * 3 + 1] = v.y;
        Q[i * 3 + 2] = ((v.z - z0) / d) * BD;
      }
      for (let i = 0, n = Math.min(I.length, o.geometry.drawRange.count); i < n; i += 3) {
        // behind that stands the coarse list of slim.js
        const a = I[i] * 3,
          b = I[i + 1] * 3,
          c = I[i + 2] * 3,
          low = Math.min(Q[a + 1], Q[b + 1], Q[c + 1]);
        if (low > 0.6 || Math.max(Q[a + 1], Q[b + 1], Q[c + 1]) < 0.075) continue; // too high, or a rug
        const ax = Q[a], az = Q[a + 2], bx = Q[b], bz = Q[b + 2], cx = Q[c], cz = Q[c + 2],
          l = Math.max(0, Math.floor(Math.min(ax, bx, cx))),
          r = Math.min(BW - 1, Math.floor(Math.max(ax, bx, cx))),
          t = Math.max(0, Math.floor(Math.min(az, bz, cz))),
          e = Math.min(BD - 1, Math.floor(Math.max(az, bz, cz))),
          thin = r - l < 2 || e - t < 2,
          k = 1 - Math.max(0, low) * 1.1;
        for (let j = t; j <= e; j++)
          for (let q = l; q <= r; q++) {
            if (!thin) {
              const x = q + 0.5,
                z = j + 0.5,
                s = (bx - ax) * (z - az) - (bz - az) * (x - ax),
                u = (cx - bx) * (z - bz) - (cz - bz) * (x - bx),
                y = (ax - cx) * (z - cz) - (az - cz) * (x - cx);
              if (!((s >= 0 && u >= 0 && y >= 0) || (s <= 0 && u <= 0 && y <= 0))) continue;
            }
            if (A[j * BW + q] < k) A[j * BW + q] = k;
          }
      }
    });
    const near = blur(A, 1, 2),
      wide = blur(A, 5, 3),
      G = (grounds[who] ||= pad());
    for (let i = 0; i < A.length; i++) G.data[i] = 255 * Math.min(0.68, near[i] * 0.42 + wide[i] * 0.55);
    G.map.needsUpdate = true;
    G.at.set(x0, z0, w, d);
    const q = new THREE.BufferGeometry();
    q.setAttribute('position', new THREE.Float32BufferAttribute([-W / 2, LOW, 0, W / 2, LOW, 0, W / 2, LOW, D, -W / 2, LOW, D], 3));
    q.setIndex([0, 2, 1, 0, 3, 2]);
    return keep(new THREE.Mesh(q, G.m), 1);
  }
  function pad() {
    const data = new Uint8Array(BW * BD),
      map = new THREE.DataTexture(data, BW, BD, THREE.RedFormat),
      at = new THREE.Vector4();
    map.magFilter = map.minFilter = THREE.LinearFilter;
    return {
      data, map, at,
      m: new THREE.ShaderMaterial({
        ...over,
        uniforms: { map: { value: map }, at: { value: at } },
        vertexShader: 'uniform vec4 at;varying vec2 v;void main(){v=(position.xz-at.xy)/at.zw;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: 'uniform sampler2D map;varying vec2 v;void main(){gl_FragColor=vec4(.13,.07,.17,texture2D(map,v).r);}',
      }),
    };
  }
  // the middle of the 2r+1 around each place, along and across, n times over; the edge goes on for ever
  function blur(A, r, n) {
    let a = Float32Array.from(A),
      b = new Float32Array(A.length);
    const run = (from, to, len, step, lines, next) => {
      for (let j = 0; j < lines; j++) {
        const o = j * next,
          get = (i) => from[o + clamp(i, 0, len - 1) * step];
        let s = 0;
        for (let i = -r; i <= r; i++) s += get(i);
        for (let i = 0; i < len; i++) (to[o + i * step] = s / (2 * r + 1)), (s += get(i + r + 1) - get(i - r));
      }
    };
    while (n--) run(a, b, BW, 1, BD, BW), run(b, a, BD, BW, BW, 1);
    return a;
  }
  // corners are darker than the middle of a wall: under the beam, behind the shelves, and where two walls meet
  function corners(k, W, D) {
    const { p, c } = k.b.lit;
    for (let i = 0; i < p.length; i += 3) {
      const y = p[i + 1],
        z = p[i + 2];
      if (y < 0.03 || z > D - 0.3 || y > 3.27) continue; // the floor has its own shade
      const side = Math.max(0, W / 2 - Math.abs(p[i])),
        back = Math.max(0, z),
        f = (1 - 0.3 * Math.exp(-(side + back) / 0.5)) * (1 - 0.16 * Math.exp(-Math.max(0, 3.2 - y) / 0.35 - back / 0.25)) * (1 - 0.14 * Math.exp(-y / 0.35 - Math.min(side, back) / 0.4));
      c[i] *= f;
      c[i + 1] *= f;
      c[i + 2] *= f * 0.88 + 0.12; // shade is a little blue
    }
  }
  // Everything at once for a room of w x d with nothing in the way of the sun but its walls.
  // L: lamps [x, y, z, how far, how strong, size of the halo, how much it flickers]
  function room(g, who, OX, W, D, L) {
    g.add(ground(g, who, W, D));
    const R = [];
    for (const s of [-1, 1]) {
      for (const z of [0.4, 0.74]) R.push([s * (W / 2 - 0.05), 1.95, D * z, 1, 0.72, 0.85, s]);
      R.push([s * W * 0.27, 1.95, D, 0, 0.72, 0.85, 1]);
    }
    g.add(rays(R));
    // the two lanterns at the gate belong to every room
    const all = [...L, ...[-1, 1].map((s) => [s * 1.05, 1.13, D, 1.8, 0.6, 0.8, 0])];
    g.add(pools(all.map(([x, , z, far, k, , fl]) => [x, z, far * 0.95, far * 0.8, fl ? 0.2 : 0, 0.55 * Math.min(1.3, k), fl])));
    g.add(halos(all.filter((q) => q[5]).map(([x, y, z, , , size, fl]) => [x, y, z, size, fl ? 0.35 : 0])));
    lamps(all, OX, -2);
  }
  // pieces of furniture that shine: the same numbers, counted from the middle of the piece
  const SHINE = {
    hlamp: [0, 1.5, 0, 2.7, 1, 1.5, 0],
    lamp: [0, 1.4, 0, 2.7, 1, 1.5, 0],
    hfire: [0, 0.5, 0.75, 2.8, 1.1, 1.5, 0.12],
    fire: [0, 0.5, 0.75, 2.8, 1.1, 1.5, 0.12],
    hnight: [-0.1, 0.87, -0.04, 2, 0.8, 0.9, 0],
    hstar: [0, 0.74, 0, 2.2, 0.8, 1.2, 0],
    hstudy: [-0.36, 1.1, -0.2, 2, 0.8, 0.9, 0],
    hmoon: [0, 1.1, -0.8, 2.1, 0.7, 1.3, 0],
    hwood: [0, 1.18, -0.9, 2, 0.6, 0.9, 0],
    moonlamp: [0, 0.9, 0, 2.2, 0.8, 1.2, 0],
    nook: [0.38, 0.85, -0.1, 1.9, 0.7, 0.8, 0],
    lanterntree: [0, 1.15, 0, 2.4, 0.9, 1.6, 0],
    startable: [-0.08, 1.1, 0.14, 2, 0.7, 1, 0],
    sconce: [0, 0.15, 0.3, 1.9, 0.7, 0.9, 0],
    wlamp: [0, -0.06, 0.3, 1.9, 0.7, 1, 0],
    papermoon: [0, -0.05, 0.25, 1.9, 0.7, 1.1, 0],
    kettle: [0, 0.4, 0.4, 1.8, 0.7, 0.9, 0.12],
  };
  for (const d of DECOR) if (d.copyOf && SHINE[d.copyOf]) SHINE[d.id] = SHINE[d.copyOf];
  // L: pieces { id, x, z, r, y: how high it hangs }
  const shining = (L) =>
    L.filter((p) => SHINE[p.id]).map((p) => {
      const [x, y, z, ...q] = SHINE[p.id],
        a = ((p.r || 0) * Math.PI) / 2,
        s = Math.sin(a),
        c = Math.cos(a);
      return [p.x + x * c + z * s, (p.y || 0) + y, p.z + z * c - x * s, ...q];
    });
  // before every picture in here: what the light is like outside
  let lastDay, lastFrame;
  const glass = new THREE.Color();
  function env(W) {
    fire.night.value = Math.max(W.night, W.gold * 0.35, 0.32); // a little by day too
    // Follow the clock on every frame without repainting the sky or updating shadow maps.
    const t = W.windowTime ?? .13, { gold, night } = W.lightAt(t),
      frame = U.uTime.value, dt = frame - lastFrame,
      fade = W.ecl ? 1 : smooth(0, .25, Math.abs(night - .6));
    W.lightDirection(sun.uSunD.value, t, gold, !W.ecl && night > .6);
    if (!(dt >= 0 && dt < .5 && Math.abs(t - lastDay) < .02)) glass.copy(W.ku.sunC.value);
    else glass.lerp(W.ku.sunC.value, 1 - Math.exp(-dt * 2));
    sun.tint.value.copy(glass).multiplyScalar((W.windowClear ?? W.clear) * fade * lerp(lerp(1.05, 1.2, gold), .24, W.ecl ? W.night : night));
    lastDay = t;
    lastFrame = frame;
    if (halos.px) halos.px.value = W.hu.px.value;
  }
  return { shade, foot, rays, pools, halos, lamps, env, at, corners, room, shining };
})();
