// Small 3D toolkit: rounded shapes that merge into one mesh, and the soft, slightly curved-world look every material shares.
const TAU = Math.PI * 2;
const U = {
  uFocus: { value: new THREE.Vector3() },
  uBend: { value: 0.0019 },
  uSnow: { value: 0 },
  uTime: { value: 0 },
  uRim: { value: new THREE.Color('#ffe9c9') },
  uWind: { value: 1 },
  uCut: { value: new THREE.Vector4(0, 0, 0, 0) },
  uCutY: { value: 0 },
  uCutZ: { value: 999 }, // south of here even the foot of a house may be seen through
  // light that World.setEnv paints with
  uSunD: { value: new THREE.Vector3(0, 1, 0) }, // where the light comes from
  uSoft: { value: new THREE.Color(0, 0, 0) }, // light that creeps round the edge into the shade
  uFace: { value: new THREE.Color(0, 0, 0) }, // lifts people's faces
  uLamp: { value: new THREE.Color(0, 0, 0) }, // lamp light, strength included
  uSat: { value: 1 },
  uNear: { value: null }, // map of the cove: R shade at the foot of things, G lamp light, B height of that lamp / 16
  uPlace: { value: new THREE.Vector4(-50, -62, 1 / 140.625, 0.01) }, // where that map begins, and one over its size
};
const rng = (s) => () => ((s = (Math.imul(s ^ (s >>> 15), 1 | s) + 0x6d2b79f5) | 0), ((s ^ (s >>> 14)) >>> 0) / 4294967296);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)),
  smooth = (a, b, x) => {
    x = clamp((x - a) / (b - a), 0, 1);
    return x * x * (3 - 2 * x);
  },
  lerp = (a, b, t) => a + (b - a) * t;
const col = (c) => new THREE.Color(c),
  mixc = (a, b, t) => col(a).lerp(col(b), t);

function patch(m, o = {}) {
  const key = JSON.stringify(o) + m.type;
  m.customProgramCacheKey = () => key;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    const lit = !m.isMeshBasicMaterial;
    s.vertexShader =
      'uniform vec3 uFocus;uniform float uBend,uTime,uWind;uniform sampler2D uNear;uniform vec4 uPlace;varying float vPool;varying vec3 vWN,vWP;\n' +
      (o.paint ? 'attribute vec4 aT;varying vec4 vT;\n' : '') +
      s.vertexShader
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
      ${
        o.sway
          ? `{ vec4 q=vec4(position,1.);
      #ifdef USE_INSTANCING
      q=instanceMatrix*q;
      #endif
      float a=${o.sway}*uWind; transformed.x+=sin(uTime*1.7+q.x*.6+q.z*.4)*a*${o.tip ? 'position.y' : 'smoothstep(.5,4.,position.y)'}; transformed.z+=cos(uTime*1.3+q.x*.5+q.z*.7)*a*.6*${o.tip ? 'position.y' : 'smoothstep(.5,4.,position.y)'}; }`
          : ''
      }`,
        )
        .replace(
          '#include <project_vertex>',
          `vec4 wP=vec4(transformed,1.);
      #ifdef USE_INSTANCING
      wP=instanceMatrix*wP;
      #endif
      wP=modelMatrix*wP; vWP=wP.xyz; ${o.paint ? 'vT=vec4(aT.xyz/256.,aT.w);' : ''} ${
        lit
          ? `vec3 wn=objectNormal;
      #ifdef USE_INSTANCING
      wn=mat3(instanceMatrix)*wn;
      #endif
      vWN=normalize(mat3(modelMatrix)*wn); vec3 nl=texture2D(uNear,(wP.xz-uPlace.xy)*uPlace.zw).rgb; float lh=wP.y-nl.b*16.; vPool=nl.g*exp(-lh*lh*.09)*(.6+.4*vWN.y);`
          : 'vWN=vec3(0.);'
      }
      vec2 dd=wP.xz-uFocus.xz; wP.y-=dot(dd,dd)*uBend; vec4 mvPosition=viewMatrix*wP; gl_Position=projectionMatrix*mvPosition;`,
        );
    let f = 'uniform vec4 uCut;uniform float uCutY,uCutZ,uSnow,uTime,uSat;uniform vec3 uRim,uSunD,uSoft,uFace,uLamp;varying float vPool;varying vec3 vWN,vWP;\n' + (o.paint ? 'uniform sampler2D uPaint;varying vec4 vT;\n' : '') + s.fragmentShader;
    if (o.snow)
      f = f.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93,.96,1.)${o.paint ? '*(.89+pt*vec3(.6,.44,.26))' : ''},uSnow*smoothstep(.45,.72,normalize(vWN).y${o.paint ? '+pt*.3' : ''}));`,
      ); // paint makes the edge of the snow uneven
    if (o.paint) f = f.replace('#include <color_fragment>', '#include <color_fragment>\n' + Paint.objects(o));
    if (o.cut)
      f = f.replace(
        '#include <clipping_planes_fragment>',
        `#include <clipping_planes_fragment>
      { vec2 dc=gl_FragCoord.xy-uCut.xy; if(dc.y<0.&&vWP.z>uCutZ)dc.y*=.42; float r=length(dc)/max(uCut.z,1.); float k=smoothstep(1.,.55,r)*step(gl_FragCoord.w>0.?1./gl_FragCoord.w:0.,uCut.w); vec2 q=mod(floor(gl_FragCoord.xy),4.); float h=fract(dot(q,vec2(.4375,.3125))+.03); float nr=smoothstep(8.6,6.2,1./gl_FragCoord.w)*1.2; if(max(k*.86,nr)>h&&uCut.z>1.&&vWP.y>uCutY-clamp((vWP.z-uCutZ)*.9,0.,2.5)*step(normalize(vWN).y,.75))discard; }`,
      ); // see through whatever hides the player
    if (o.soft)
      f = f.replace('#include <normal_fragment_begin>', 'vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;');
    if (lit && o.rim !== 0)
      f = f.replace(
        '#include <opaque_fragment>',
        `outgoingLight+=diffuseColor.rgb*uRim*pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.6)*${(o.rim ?? 0.55).toFixed(2)};
      #include <opaque_fragment>`,
      );
    if (lit)
      f = f.replace(
        '#include <opaque_fragment>',
        `{ float wr=.5+.5*dot(normalize(vWN),uSunD); vec3 ex=uSoft*wr*wr+uLamp*vPool;
      ${o.paint === 'felt' ? 'ex+=uFace*(.35+.65*clamp(dot(normal,normalize(vViewPosition)),0.,1.));' : ''}
      outgoingLight+=diffuseColor.rgb*ex; outgoingLight=max(mix(vec3(dot(outgoingLight,vec3(.3,.59,.11))),outgoingLight,uSat),0.);
      outgoingLight=min(outgoingLight,.6)+.4*(1.-exp(-max(outgoingLight-.6,0.)/.4)); }
      #include <opaque_fragment>`,
      ); // bright colours ease towards white instead of burning out
    s.fragmentShader = f;
    o.extra?.(s);
  };
  return m;
}
// Soft shadows from 9 reads of the shadow picture instead of 16: smooth weights over 3 x 3 dots. On a picture of 768 this blurs as wide as three.js does on 1024.
{
  const C = THREE.ShaderChunk,
    k = 'shadowmap_pars_fragment',
    a = '#elif defined( SHADOWMAP_TYPE_PCF_SOFT )',
    i = C[k].indexOf(a),
    j = C[k].indexOf('#elif defined( SHADOWMAP_TYPE_VSM )', i);
  if (i > 0 && j > 0)
    C[k] =
      C[k].slice(0, i + a.length) +
      `
  vec2 sp=shadowCoord.xy*shadowMapSize,sc=floor(sp)+.5,sf=sp-sc,st=1./shadowMapSize; sc*=st;
  vec2 w0=.5*(.5-sf)*(.5-sf),w2=.5*(.5+sf)*(.5+sf),w1=1.-w0-w2;
  #define SHD(x,y) texture2DCompare(shadowMap,sc+vec2(x,y)*st,shadowCoord.z)
  shadow=w0.y*(w0.x*SHD(-1.,-1.)+w1.x*SHD(0.,-1.)+w2.x*SHD(1.,-1.))+w1.y*(w0.x*SHD(-1.,0.)+w1.x*SHD(0.,0.)+w2.x*SHD(1.,0.))+w2.y*(w0.x*SHD(-1.,1.)+w1.x*SHD(0.,1.)+w2.x*SHD(1.,1.));
` +
      C[k].slice(j);
}
const MAT = {
  lit: patch(new THREE.MeshLambertMaterial({ vertexColors: true }), { snow: 1, cut: 1, paint: 1 }), // things that snow settles on
  folk: patch(new THREE.MeshLambertMaterial({ vertexColors: true }), { paint: 'felt' }),
  glow: patch(new THREE.MeshBasicMaterial({ vertexColors: true }), { rim: 0, cut: 1 }),
  win: patch(new THREE.MeshBasicMaterial({ vertexColors: true }), { rim: 0, w: 1, cut: 1 }),
};
const _geo = {};
const G3 = (k, f) => (_geo[k] ||= f());
const GEO = {
  sph: (a = 14, b = 10) => G3('s' + a + b, () => new THREE.SphereGeometry(1, a, b)),
  cyl: (t = 1, n = 16) => G3('c' + t + n, () => new THREE.CylinderGeometry(t, 1, 1, n, 1)),
  cone: (n = 16) => G3('k' + n, () => new THREE.ConeGeometry(1, 1, n, 1)),
  tor: (r, a = TAU, n = 18) => G3('t' + r + a, () => new THREE.TorusGeometry(1, r, 7, n, a)),
  cap: (r, l) => G3('p' + r + l, () => new THREE.CapsuleGeometry(r, l, 3, 9)),
  box(w, h, d, r = 0.08, n = 4) {
    return G3(['b', w, h, d, r, n].map((x) => +x?.toFixed?.(3) || x).join(), () => {
      const g = new THREE.BoxGeometry(2, 2, 2, n, n, n),
        p = g.attributes.position,
        nn = g.attributes.normal,
        S = [w / 2, h / 2, d / 2],
        v = [0, 0, 0],
        q = [0, 0, 0];
      r = Math.min(r, ...S);
      for (let i = 0; i < p.count; i++) {
        let L = 0;
        for (let k = 0; k < 3; k++) {
          const s = Math.round(p.getComponent(i, k) * 2) / 2,
            x = Math.sign(s) * (Math.abs(s) === 1 ? S[k] : s ? S[k] - 0.42 * r : 0);
          q[k] = clamp(x, -S[k] + r, S[k] - r);
          v[k] = x - q[k];
          L += v[k] * v[k];
        }
        L = Math.sqrt(L) || 1;
        for (let k = 0; k < 3; k++) {
          nn.setComponent(i, k, v[k] / L);
          p.setComponent(i, k, q[k] + (v[k] / L) * r);
        }
      }
      return g;
    });
  },
};
// What a piece is made of, told from its colour and shape: long brown pieces are wood, greys are stone, the rest is painted. Set kit.made = 1..4 to choose.
const _hsl = {};
const madeOf = (geo, c) => {
  c.getHSL(_hsl, THREE.SRGBColorSpace);
  const { h, s, l } = _hsl;
  if (s < 0.16 && l > 0.45 && l < 0.86) return 4;
  return h > 0.03 && h < 0.11 && s > 0.12 && s < 0.62 && l < 0.72 && geo.type !== 'SphereGeometry' && geo.type !== 'LatheGeometry' ? 3 : 2;
};
class Kit {
  constructor() {
    this.b = {};
    this.m = new THREE.Matrix4();
    this.st = [];
  }
  push(x = 0, y = 0, z = 0, ry = 0, s = 1, rx = 0, rz = 0) {
    this.st.push(this.m.clone());
    this.m.multiply(
      new THREE.Matrix4().compose(
        new THREE.Vector3(x, y, z),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)),
        Array.isArray(s) ? new THREE.Vector3(...s) : new THREE.Vector3(s, s, s),
      ),
    );
    return this;
  }
  pop() {
    this.m = this.st.pop();
    return this;
  }
  add(geo, c, p = [0, 0, 0], s = 1, r = [0, 0, 0], bucket = 'lit', ao = 0.22) {
    const B = (this.b[bucket] ||= { p: [], n: [], c: [], t: [], i: [] }),
      M = this.m
        .clone()
        .multiply(
          new THREE.Matrix4().compose(
            new THREE.Vector3(...p),
            new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)),
            Array.isArray(s) ? new THREE.Vector3(...s) : new THREE.Vector3(s, s, s),
          ),
        ),
      N = new THREE.Matrix3().getNormalMatrix(M);
    const P = geo.attributes.position,
      Q = geo.attributes.normal,
      base = B.p.length / 3,
      v = new THREE.Vector3(),
      k = c.isColor ? c : col(c);
    // paint space: the piece's own size in metres with its longest side first, starting somewhere different for every piece
    if (!geo.boundingBox) geo.computeBoundingBox();
    const bb = geo.boundingBox,
      S = (Array.isArray(s) ? s : [s, s, s]).map((x) => x * 256),
      z3 = [0, 1, 2].map((a) => (bb.max.getComponent(a) - bb.min.getComponent(a)) * Math.abs(S[a])),
      ax = z3[0] >= z3[1] && z3[0] >= z3[2] ? [0, 1, 2] : z3[1] >= z3[2] ? [1, 0, 2] : [2, 0, 1],
      e = M.elements,
      hash = Math.abs(Math.sin(e[12] * 12.9 + e[13] * 78.2 + e[14] * 37.7) * 4375.5) % 1,
      kind = this.made || madeOf(geo, k),
      tone = bucket === 'lit' && kind === 3 ? 0.93 + hash * 0.14 : 1; // no two planks quite alike
    let lo = 1e9,
      hi = -1e9;
    const ys = [];
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i).applyMatrix4(M);
      B.p.push(v.x, v.y, v.z);
      ys.push(v.y);
      lo = Math.min(lo, v.y);
      hi = Math.max(hi, v.y);
      v.fromBufferAttribute(Q, i).applyMatrix3(N).normalize();
      B.n.push(v.x, v.y, v.z);
      B.t.push(P.getComponent(i, ax[0]) * S[ax[0]] + hash * 2560, P.getComponent(i, ax[1]) * S[ax[1]] + hash * 5120, P.getComponent(i, ax[2]) * S[ax[2]], kind);
    }
    const T = geo.attributes.color; // shades painted into the shape itself (hair.js)
    for (let i = 0; i < ys.length; i++) {
      const t = tone * (1 - ao * (1 - smooth(0, 0.75, (ys[i] - lo) / (hi - lo || 1)))) * (T ? T.getX(i) : 1);
      B.c.push(k.r * t, k.g * t, k.b * (t * 0.75 + 0.25));
    }
    if (geo.index) for (const i of geo.index.array) B.i.push(base + i);
    else for (let i = 0; i < P.count; i++) B.i.push(base + i);
    return this;
  }
  lo(c, p, w, h, d, rad, r, b, ao) {
    return this.add(GEO.box(w, h, d, rad, 2), c, p, 1, r, b, ao);
  }
  s(c, p, s, r, b, ao) {
    return this.add(GEO.sph(), c, p, s, r, b, ao);
  }
  e(c, p, s, r, b, ao) {
    return this.add(GEO.sph(8, 6), c, p, s, r, b, ao);
  } // small sphere, fewer triangles
  c(c, p, rad, h, top = 1, r, b, ao) {
    return this.add(GEO.cyl(top, 16), c, p, [rad, h, rad], r, b, ao);
  }
  k(c, p, rad, h, r, b) {
    return this.add(GEO.cone(), c, p, [rad, h, rad], r, b);
  }
  x(c, p, w, h, d, rad, r, b, ao) {
    return this.add(GEO.box(w, h, d, rad), c, p, 1, r, b, ao);
  }
  t(c, p, R, tube, arc, r, b) {
    return this.add(GEO.tor(tube, arc), c, p, R, r, b);
  }
  cap(c, p, rad, len, r, b) {
    return this.add(GEO.cap(rad, len), c, p, 1, r, b);
  }
  shape(c, pts, depth, p, r, b, bevel = 0.02) {
    const s = new THREE.Shape();
    pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
    const g = new THREE.ExtrudeGeometry(s, {
      depth,
      bevelEnabled: bevel > 0,
      bevelSize: bevel,
      bevelThickness: bevel,
      bevelSegments: 2,
    });
    g.translate(0, 0, -depth / 2);
    return this.add(g, c, p, 1, r, b);
  }
  lathe(c, pts, p, s = 1, b) {
    return this.add(
      new THREE.LatheGeometry(
        pts.map(([x, y]) => new THREE.Vector2(x, y)),
        20,
      ),
      c,
      p,
      s,
      [0, 0, 0],
      b,
    );
  }
  tube(c, pts, rad, b) {
    return this.add(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), pts.length * 5, rad, 7),
      c,
      [0, 0, 0],
      1,
      [0, 0, 0],
      b,
    );
  }
  mesh(mat = 'lit', cast = true) {
    const g = new THREE.Group();
    for (const k in this.b) {
      const B = this.b[k],
        q = new THREE.BufferGeometry();
      q.setAttribute('position', new THREE.Float32BufferAttribute(B.p, 3));
      q.setAttribute('normal', new THREE.Float32BufferAttribute(B.n, 3));
      q.setAttribute('color', new THREE.Float32BufferAttribute(B.c, 3));
      q.setAttribute('aT', new THREE.Int16BufferAttribute(B.t, 4));
      q.setIndex(B.i);
      const m = new THREE.Mesh(q, MAT[k === 'lit' ? mat : k]);
      m.castShadow = cast && k === 'lit';
      m.receiveShadow = k === 'lit';
      g.add(m);
    }
    return g;
  }
}
function canvasTex(w, h, fn, srgb = true) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  fn(c.getContext('2d'), c);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
