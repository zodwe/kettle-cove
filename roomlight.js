// Light and shade inside the cafe: a soft shadow under everything that stands on the floor, the sun coming in through the windows,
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
  const sun = { ...U, tint: { value: new THREE.Color() }, sway: { value: calm ? 0 : 1 } };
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
  const N = 96,
    SPAN = 24,
    data = new Uint8Array(N * N * 4),
    map = new THREE.DataTexture(data, N, N);
  map.magFilter = map.minFilter = THREE.LinearFilter;
  const place = new THREE.Vector4(0, 0, 1 / SPAN, 1 / SPAN);
  // L: [x, y, z, how far, how strong], counted from the middle of the room
  function lamps(L, OX, z0) {
    place.x = OX - SPAN / 2;
    place.y = z0;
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
    map.needsUpdate = true;
  }
  // before every picture in here: what the light is like outside
  function env(W) {
    fire.night.value = Math.max(W.night, W.gold * 0.35);
    sun.tint.value.copy(W.ku.sunC.value).multiplyScalar(W.clear * lerp(lerp(0.75, 0.95, W.gold), 0.24, W.night));
    if (halos.px) halos.px.value = W.hu.px.value;
  }
  return { shade, foot, rays, pools, halos, lamps, env, map, place };
})();
