// Small 3D toolkit: rounded shapes that merge into one mesh, and the soft, slightly curved-world look every material shares.
const TAU = Math.PI * 2;
const U = {
  uFocus: { value: new THREE.Vector3() },
  uBend: { value: 0.0019 },
  uSnow: { value: 0 },
  uFresh: { value: 0 }, // new snow, 0 to 1: it grows thicker through a day of snowfall
  uStrew: { value: new THREE.Vector4() }, // what lies on the roofs: colour of the leaves or petals, and how many
  uTime: { value: 0 },
  uRim: { value: new THREE.Color('#ffe9c9') },
  uWind: { value: 1 },
  uCut: { value: new THREE.Vector4(0, 0, 0, 0) },
  uCutY: { value: 0 },
  uCutZ: { value: 999 }, // south of here even the foot of a house may be seen through
  uCutN: { value: 8.6 }, // nearer to the camera than this, everything goes
  uGone: { value: 0 }, // a house right before the camera goes as a whole (Peek): 1 is gone
  uCutS: { value: 0 }, // 1: the picture is smoothed, so an edge can be soft
  // light that World.setEnv paints with
  uSunD: { value: new THREE.Vector3(0, 1, 0) }, // where the light comes from
  uSoft: { value: new THREE.Color(0, 0, 0) }, // light that creeps round the edge into the shade
  uFace: { value: new THREE.Color(0, 0, 0) }, // lifts people's faces
  uLamp: { value: new THREE.Color(0, 0, 0) }, // lamp light, strength included
  uDim: { value: new THREE.Vector4(1, 1, 1, 0) }, // indoors: the colour of the shade where no lamp reaches, and how deep it is
  uSat: { value: 1 },
  uMoon: { value: new THREE.Vector4(0.42, 0.8, 1.9, 0) }, // what moonlight makes of a grey, and how much of every colour it takes
  uNear: { value: null }, // map of the cove: R shade at the foot of things, G lamp light, B height of that lamp / 16
  uPlace: { value: new THREE.Vector4(-50, -62, 1 / 140.625, 0.01) }, // where that map begins, and one over its size
};
const rng = (s) => () => ((s = (Math.imul(s ^ (s >>> 15), 1 | s) + 0x6d2b79f5) | 0), ((s ^ (s >>> 14)) >>> 0) / 4294967296);
// how long words must stand to be read without hurry, in seconds: a moment to notice them, then about two words a second
const READ = (s) => 1.9 + String(s).length * 0.08;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)),
  smooth = (a, b, x) => {
    x = clamp((x - a) / (b - a), 0, 1);
    return x * x * (3 - 2 * x);
  },
  lerp = (a, b, t) => a + (b - a) * t;
const col = (c) => new THREE.Color(c),
  mixc = (a, b, t) => col(a).lerp(col(b), t);

// Autumn leaves or petals lying on a roof, painted, not built: one in some of the squares, each turned its own way
const LITTER = `if(uStrew.w>0.){ float up=smoothstep(.3,.5,normalize(vWN).y); if(up>0.){ vec2 lg=vWP.xz*2.7,lc=floor(lg); vec4 lh=fract(sin(vec4(dot(lc,vec2(12.9,78.2)),dot(lc,vec2(39.3,11.1)),dot(lc,vec2(73.1,52.2)),dot(lc,vec2(26.6,94.7))))*4375.5);
      vec2 lp=fract(lg)-.5-(lh.xy-.5)*.42; float la=lh.z*6.3; lp=vec2(lp.x*cos(la)+lp.y*sin(la),lp.y*cos(la)-lp.x*sin(la)); float le=length(lp*vec2(1.,1.75+abs(lp.x)*3.)),fw=fwidth(lg.x)*.7+.02;
      diffuseColor.rgb=mix(diffuseColor.rgb,uStrew.rgb*mix(vec3(1.15,1.25,1.1),vec3(.85,.5,.55),lh.z*uStrew.w*2.5)*(1.-.25*smoothstep(.05,.0,abs(lp.y))),up*step(lh.w,uStrew.w)*smoothstep(.27+fw,.27-fw,le)); } }
      `;
function patch(m, o = {}) {
  const key = JSON.stringify(o) + m.type;
  if (o.cut) {
    m.alphaToCoverage = !m.transparent; // how whole a dot is says how many of its samples are drawn
    // the same with a fading of its own (Peek)
    m.userData.mist = () => {
      const w = patch(m.clone(), o),
        go = w.onBeforeCompile;
      w.userData.gone = { value: 0 };
      w.onBeforeCompile = (s) => (go(s), (s.uniforms.uGone = w.userData.gone));
      return w;
    };
    // the same, never seen through (Whole in world.js)
    m.userData.whole = () => {
      const w = patch(m.clone(), { ...o, cut: 0 });
      w.alphaToCoverage = false;
      return w;
    };
  }
  m.customProgramCacheKey = () => key;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    const lit = !m.isMeshBasicMaterial;
    // Outdoors in full daylight neither lamps nor moonlight contribute.
    // Ground still needs the map for wet sand and puddles.
    const dayOff = FIRE_LITE && lit && !o.ground;
    s.vertexShader =
      (dayOff ? 'uniform vec3 uLamp;\n' : '') +
      'uniform vec3 uFocus;uniform float uBend,uTime,uWind,uSnow;uniform sampler2D uNear;uniform vec4 uPlace;varying float vPool;varying vec3 vWN,vWP;\n' +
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
      }${o.house ? `transformed.y+=uSnow*.075*smoothstep(.5,.85,objectNormal.y)*step(${o.house.toFixed(1)},position.y); // snow lies thick on a house, but not on boards below this height` : ''}
`,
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
      vWN=normalize(mat3(modelMatrix)*wn);
      ${dayOff ? 'vPool=0.; if(uLamp.r>0.)' : ''} {
      vec3 nl=texture2D(uNear,(wP.xz-uPlace.xy)*uPlace.zw).rgb; float lh=wP.y-nl.b*16.; vPool=nl.g*exp(-lh*lh*.09)*(.6+.4*vWN.y); }`
          : 'vWN=vec3(0.);'
      }
      vec2 dd=wP.xz-uFocus.xz; wP.y-=dot(dd,dd)*uBend; vec4 mvPosition=viewMatrix*wP; gl_Position=projectionMatrix*mvPosition;`,
        );
    let f = 'uniform vec4 uCut,uStrew;uniform float uCutY,uCutZ,uCutN,uCutS,uGone,uSnow,uFresh,uTime,uSat;uniform vec3 uRim,uSunD,uSoft,uFace,uLamp;uniform vec4 uMoon,uDim;varying float vPool;varying vec3 vWN,vWP;\n' + (o.paint ? 'uniform sampler2D uPaint;varying vec4 vT;\n' : '') + s.fragmentShader;
    if (o.snow)
      f = f.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
      ${o.house ? LITTER : ''}diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93,.96,1.)${o.paint ? '*(.89+pt*vec3(.6,.44,.26))' : ''},uSnow*smoothstep(.45,.72,normalize(vWN).y+uFresh*.16${o.paint ? '+pt*.3' : ''}));`,
      ); // paint makes the edge of the snow uneven
    if (o.paint) f = f.replace('#include <color_fragment>', '#include <color_fragment>\n' + Paint.objects(o));
    // glass: the sky slides over it as you walk by; at night every window has its own warmth
    if (o.w)
      f = f.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
      { float lt=smoothstep(-.1,.25,diffuse.r-diffuse.b), sl=fract((vWP.x+vWP.z+vWP.y*.8-cameraPosition.x*.14)*.42); float sh=smoothstep(.1,.14,sl)*smoothstep(.36,.32,sl)+.7*smoothstep(.42,.45,sl)*smoothstep(.53,.5,sl);
      diffuseColor.rgb+=sh*mix(vec3(.24,.21,.17),vec3(.09,.08,.055),lt); float tw=sin(vWP.x*1.3+vWP.z*.9+2.)*sin(vWP.z*1.1-vWP.x*.7); diffuseColor.rgb*=mix(vec3(1.),vec3(1.)+tw*vec3(.04,.09,.2),lt); }`,
      );
    if (o.cut && o.plant !== 'tree') {
      f = f.replace(
        '#include <clipping_planes_fragment>',
        `#include <clipping_planes_fragment>
      { vec2 dc=gl_FragCoord.xy-uCut.xy; if(dc.y<0.&&vWP.z>uCutZ)dc.y*=.42; float cd=1./gl_FragCoord.w,hi=vWP.y-uCutY;
      // around you whatever stands in the way; right before the camera only what is tall, so steps and fences stay whole; a tree may come closer than a house
      float gone=max(smoothstep(1.,.8,length(dc)/max(uCut.z,1.))*step(cd,uCut.w)*step(-clamp((vWP.z-uCutZ)*.9,0.,2.5)*step(normalize(vWN).y,.75),hi),smoothstep(1.,.86,cd/${o.house ? 'max(step(8.,uCutN)*uCutN,.01)' : o.plant || o.item ? 'min(uCutN,3.2)' : 'uCutN'})*smoothstep(0.,.3,hi-step(uCutN,8.)*.7));
      gone=max(gone,uGone);
      if(gone>0.&&uCut.z>1.){
        float gr=fract(52.9829*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715)))); whole=mix(step(gr,1.-gone),clamp(1.-gone+(gr-.5)*.25*step(gone,.999),0.,1.),uCutS); if(whole<.02)discard; } }`,
      ); // see through whatever hides the player; the edge is as soft as the smoothing of the picture allows, else a fine grain
      f = 'float whole=1.;\n' + f.replace('#include <dithering_fragment>', '#include <dithering_fragment>\ngl_FragColor.a*=whole;');
    }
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
        `{ float ml=dot(outgoingLight,vec3(.3,.59,.11)); outgoingLight=mix(outgoingLight,ml*uMoon.rgb,uMoon.a*${o.paint === 'felt' ? '.15' : o.ground ? '1.' : o.plant === 'grass' ? '.85' : o.plant ? '.32' : '.45'}*(1.-min(vPool*1.3,1.))*(1.-smoothstep(.3,.8,ml)));
      outgoingLight*=mix(vec3(1.),uDim.rgb,uDim.a*${o.paint === 'felt' ? '.3' : '1.'}*(1.-min(vPool*1.5,1.)));
      float wr=.5+.5*dot(normalize(vWN),uSunD); vec3 ex=uSoft*wr*wr+uLamp*vPool;
      ${o.paint === 'felt' ? 'ex+=uFace*(.35+.65*clamp(dot(normal,normalize(vViewPosition)),0.,1.));' : ''}
      ${o.paint === 'felt' ? 'if(vT.w>5.5){ vec3 ve=normalize(cameraPosition-vWP),wn=normalize(vWN); float gl=max(dot(wn,normalize(ve+uSunD)),0.); outgoingLight+=(uSoft*2.+.12)*(pow(gl,90.)*2.2+pow(1.-max(dot(wn,ve),0.),3.)*.16); } // a wet eye: the sun runs over it as you walk by, the sky lies round its edge' : ''}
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
  house: patch(new THREE.MeshLambertMaterial({ vertexColors: true }), { snow: 1, cut: 1, paint: 1, house: -99 }), // the same with thick snow, leaves and petals
  cafe: patch(new THREE.MeshLambertMaterial({ vertexColors: true }), { snow: 1, cut: 1, paint: 1, house: 1.8 }), // and for the cafe, whose deck stays level
  folk: patch(new THREE.MeshLambertMaterial({ vertexColors: true }), { paint: 'felt' }),
  glow: patch(new THREE.MeshBasicMaterial({ vertexColors: true }), { rim: 0, cut: 1 }),
  win: patch(new THREE.MeshBasicMaterial({ vertexColors: true }), { rim: 0, w: 1, cut: 1 }),
};
// Work that can be cut in pieces is written as function*: at the start it is done bit by bit, everywhere else in one go.
const inOneGo = (steps) => {
  let r;
  do r = steps.next();
  while (!r.done);
  return r.value;
};
const FIRE_LITE = (() => {
  const ua = navigator.userAgent;
  const fire = /\b(?:KFTRP?WI\b|CoveFire\/)/i.test(ua) ||
    (/\bSilk\//i.test(ua) && (navigator.deviceMemory || 4) <= 4);
  return fire;
})();
// Daylight turns the lanterns off. Skip their distance and lighting work on the tablet.
if (FIRE_LITE) {
  const chunks = THREE.ShaderChunk;
  // A rigid part needs only one bone. Blend all nonzero influences once,
  // then use that same transform for both the point and its normal.
  chunks.skinbase_vertex = `#ifdef USE_SKINNING
    mat4 pose = getBoneMatrix(skinIndex.x) * skinWeight.x;
    if (skinWeight.y != 0.) pose += getBoneMatrix(skinIndex.y) * skinWeight.y;
    if (skinWeight.z != 0.) pose += getBoneMatrix(skinIndex.z) * skinWeight.z;
    if (skinWeight.w != 0.) pose += getBoneMatrix(skinIndex.w) * skinWeight.w;
  #endif`;
  chunks.skinnormal_vertex = `#ifdef USE_SKINNING
    objectNormal = mat3(bindMatrixInverse) * (mat3(pose) * (mat3(bindMatrix) * objectNormal));
    #ifdef USE_TANGENT
      objectTangent = mat3(bindMatrixInverse) * (mat3(pose) * (mat3(bindMatrix) * objectTangent));
    #endif
  #endif`;
  chunks.skinning_vertex = `#ifdef USE_SKINNING
    transformed = (bindMatrixInverse * (pose * (bindMatrix * vec4(transformed, 1.)))).xyz;
  #endif`;
  chunks.lights_fragment_begin = chunks.lights_fragment_begin.replace(
    /(pointLight = pointLights\[ i \];)([\s\S]*?RE_Direct\([^;]*;)/,
    '$1\n if (any(greaterThan(pointLight.color, vec3(0.)))) { $2\n }'
  );
}
const _geo = {};
const G3 = (k, f) => (_geo[k] ||= f());
// Kit paints from the vertex position, not UVs. The rounded edges on two
// neighbouring faces have the same normals too. Build their shared grid once.
const boxGrids = [];
function roundGrid(n) {
  let grid = boxGrids[n];
  if (!grid) {
    const box = new THREE.BoxGeometry(2, 2, 2, n, n, n);
    const p = box.attributes.position, points = [], slots = new Map(), ids = [];
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const key = [x, y, z].join();
      if (!slots.has(key)) {
        slots.set(key, points.length / 3);
        points.push(x, y, z);
      }
      ids.push(slots.get(key));
    }
    grid = boxGrids[n] = {
      positions: new THREE.Float32BufferAttribute(points, 3),
      index: new THREE.BufferAttribute(box.index.array.map((i) => ids[i]), 1),
    };
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', grid.positions.clone());
  g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(grid.positions.array.length), 3));
  g.setIndex(grid.index);
  return g;
}
// Small untextured shapes are painted in local space. Share the seam
// and poles without changing any triangle, silhouette or joint weight.
// Keep the full UV grid on the larger spheres used by other effects.
function kitBall(a, b) {
  if (!FIRE_LITE) return new THREE.SphereGeometry(1, a, b);
  const w = a > 6 ? Math.max(6, Math.round(a * .8)) : a;
  const h = b > 4 ? Math.max(4, Math.round(b * .8)) : b;
  const g = new THREE.SphereGeometry(1, w, h);
  if (a > 14 || b > 10 || w < 3 || h < 2) return g;
  const ids = new Uint16Array((w + 1) * (h + 1)), keep = [];
  for (let y = 0; y <= h; y++) {
    const first = keep.length;
    for (let x = 0; x <= w; x++) {
      const i = y * (w + 1) + x;
      if (x === w || (x && (y === 0 || y === h))) ids[i] = first;
      else {
        ids[i] = keep.length;
        keep.push(i);
      }
    }
  }
  for (const key of ['position', 'normal', 'uv']) {
    const old = g.attributes[key];
    const next = new THREE.BufferAttribute(new Float32Array(keep.length * old.itemSize), old.itemSize);
    for (let i = 0; i < keep.length; i++) next.copyAt(i, old, keep[i]);
    g.setAttribute(key, next);
  }
  const ix = g.index.array;
  for (let i = 0; i < ix.length; i++) ix[i] = ids[ix[i]];
  return g;
}
const GEO = {
  sph: (a = 14, b = 10) => G3('s' + a + b, () => kitBall(a, b)),
  cyl: (t = 1, n = FIRE_LITE ? 10 : 16) => G3('c' + t + n, () => new THREE.CylinderGeometry(t, 1, 1, n, 1)),
  cone: (n = FIRE_LITE ? 10 : 16) => G3('k' + n, () => new THREE.ConeGeometry(1, 1, n, 1)),
  tor: (r, a = TAU, n = 18) => G3('t' + r + a + '/' + n, () => new THREE.TorusGeometry(1, r, FIRE_LITE ? 5 : 7, n, a)),
  cap: (r, l) => G3('p' + r + l, () => new THREE.CapsuleGeometry(r, l, 3, 9)),
  box(w, h, d, r = 0.08, n = FIRE_LITE ? 3 : 4) {
    return G3(['b', w, h, d, r, n].map((x) => +x?.toFixed?.(3) || x).join(), () => {
      const g = FIRE_LITE ? roundGrid(n) : new THREE.BoxGeometry(2, 2, 2, n, n, n),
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
// Colours by name, with what a piece of that colour is made of: [ball, anything else]. Rooms add thousands of pieces in a few dozen colours.
const _tones = new Map();
const toneOf = (c) => {
  let t = _tones.get(c);
  if (!t) {
    const k = col(c);
    if (_tones.size > 3000) _tones.clear();
    _tones.set(c, (t = { k, ball: madeOf({ type: 'SphereGeometry' }, k), rest: madeOf({ type: '' }, k) }));
  }
  return t;
};
// Workbench of Kit.add and Kit.push: used again for every piece, so that building a room leaves little rubbish behind.
const _m1 = new THREE.Matrix4(),
  _m2 = new THREE.Matrix4(),
  _nm = new THREE.Matrix3(),
  _at = new THREE.Vector3(),
  _sz = new THREE.Vector3(),
  _qt = new THREE.Quaternion(),
  _eu = new THREE.Euler();
let _ys = new Float64Array(4096);
const placed = (x, y, z, rx, ry, rz, s) => _m1.compose(_at.set(x, y, z), rx || ry || rz ? _qt.setFromEuler(_eu.set(rx, ry, rz)) : _qt.set(0, 0, 0, 1), Array.isArray(s) ? _sz.set(s[0], s[1], s[2]) : _sz.set(s, s, s));
class Kit {
  constructor() {
    this.b = {};
    this.m = new THREE.Matrix4();
    this.st = [];
  }
  push(x = 0, y = 0, z = 0, ry = 0, s = 1, rx = 0, rz = 0) {
    this.st.push(this.m.clone());
    this.m.multiply(placed(x, y, z, rx, ry, rz, s));
    return this;
  }
  pop() {
    this.m = this.st.pop();
    return this;
  }
  add(geo, c, p = [0, 0, 0], s = 1, r = [0, 0, 0], bucket = 'lit', ao = 0.22) {
    const B = (this.b[bucket] ||= { p: [], n: [], c: [], t: [], i: [] }),
      e = _m2.multiplyMatrices(this.m, placed(p[0], p[1], p[2], r[0], r[1], r[2], s)).elements,
      w = _nm.getNormalMatrix(_m2).elements,
      P = geo.attributes.position.array,
      Q = geo.attributes.normal.array,
      count = geo.attributes.position.count,
      base = B.p.length / 3,
      ton = c.isColor ? null : toneOf(c),
      k = ton ? ton.k : c;
    // paint space: the piece's own size in metres with its longest side first, starting somewhere different for every piece
    if (!geo.boundingBox) geo.computeBoundingBox();
    const { min, max } = geo.boundingBox,
      many = Array.isArray(s),
      S0 = (many ? s[0] : s) * 256,
      S1 = (many ? s[1] : s) * 256,
      S2 = (many ? s[2] : s) * 256,
      zx = (max.x - min.x) * Math.abs(S0),
      zy = (max.y - min.y) * Math.abs(S1),
      zz = (max.z - min.z) * Math.abs(S2),
      a0 = zx >= zy && zx >= zz ? 0 : zy >= zz ? 1 : 2,
      a1 = a0 ? 0 : 1,
      a2 = a0 === 2 ? 1 : 2,
      s0 = a0 ? (a0 === 1 ? S1 : S2) : S0,
      s1 = a0 ? S0 : S1,
      s2 = a0 === 2 ? S1 : S2,
      hash = Math.abs(Math.sin(e[12] * 12.9 + e[13] * 78.2 + e[14] * 37.7) * 4375.5) % 1,
      kind = this.made || (ton ? (geo.type === 'SphereGeometry' || geo.type === 'LatheGeometry' ? ton.ball : ton.rest) : madeOf(geo, k)),
      tone = bucket === 'lit' && kind === 3 ? 0.93 + hash * 0.14 : 1, // no two planks quite alike
      h0 = hash * 2560,
      h1 = hash * 5120,
      Bp = B.p,
      Bn = B.n,
      Bt = B.t,
      Bc = B.c,
      Bi = B.i,
      e0 = e[0], e1 = e[1], e2 = e[2], e4 = e[4], e5 = e[5], e6 = e[6], e8 = e[8], e9 = e[9], e10 = e[10], e12 = e[12], e13 = e[13], e14 = e[14],
      w0 = w[0], w1 = w[1], w2 = w[2], w3 = w[3], w4 = w[4], w5 = w[5], w6 = w[6], w7 = w[7], w8 = w[8];
    if (_ys.length < count) _ys = new Float64Array(count * 2);
    const ys = _ys;
    let lo = 1e9,
      hi = -1e9;
    for (let i = 0, j = 0; i < count; i++, j += 3) {
      const x = P[j],
        y = P[j + 1],
        z = P[j + 2],
        Y = e1 * x + e5 * y + e9 * z + e13;
      Bp.push(e0 * x + e4 * y + e8 * z + e12, Y, e2 * x + e6 * y + e10 * z + e14);
      ys[i] = Y;
      if (Y < lo) lo = Y;
      if (Y > hi) hi = Y;
      const u = Q[j],
        v = Q[j + 1],
        q = Q[j + 2],
        nx = w0 * u + w3 * v + w6 * q,
        ny = w1 * u + w4 * v + w7 * q,
        nz = w2 * u + w5 * v + w8 * q,
        l = 1 / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
      Bn.push(nx * l, ny * l, nz * l);
      Bt.push(P[j + a0] * s0 + h0, P[j + a1] * s1 + h1, P[j + a2] * s2, kind);
    }
    const T = geo.attributes.color, // shades painted into the shape itself (hair.js)
      tall = hi - lo || 1,
      kr = k.r,
      kg = k.g,
      kb = k.b;
    for (let i = 0; i < count; i++) {
      let f = (ys[i] - lo) / tall / 0.75; // smooth(0, .75, ...) written out
      f = f > 1 ? 1 : f < 0 ? 0 : f;
      const t = tone * (1 - ao * (1 - f * f * (3 - 2 * f))) * (T ? T.getX(i) : 1);
      Bc.push(kr * t, kg * t, kb * (t * 0.75 + 0.25));
    }
    if (geo.index) {
      const I = geo.index.array;
      for (let i = 0; i < I.length; i++) Bi.push(base + I[i]);
    } else for (let i = 0; i < count; i++) Bi.push(base + i);
    return this;
  }
  lo(c, p, w, h, d, rad, r, b, ao) {
    return this.add(GEO.box(w, h, d, rad, 2), c, p, 1, r, b, ao);
  }
  s(c, p, s, r, b, ao) {
    return this.add(GEO.sph(), c, p, s, r, b, ao);
  }
  e(c, p, s, r, b, ao) {
    return this.add(FIRE_LITE ? GEO.sph(6, 4) : GEO.sph(8, 6), c, p, s, r, b, ao);
  } // small sphere, fewer triangles
  c(c, p, rad, h, top = 1, r, b, ao) {
    return this.add(GEO.cyl(top, FIRE_LITE ? 10 : 16), c, p, [rad, h, rad], r, b, ao);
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
