// Water and everything that lives on it: the sea, pond and stream in one shader, the tide on the sand, boats, gulls, far rocks, and Oom asleep under the islet.
const Sea = (() => {
  const N = 256;
  // One small tiling texture. RG slopes of soft swell, B a loose web of light, A lacy foam.
  const ripples = () => {
    const r = rng(77),
      wrap = (a) => ((a % N) + N) % N,
      layer = (f) => {
        const L = Float32Array.from({ length: f * f }, r),
          fade = (t) => t * t * (3 - 2 * t);
        return (x, y) => {
          const u = (x / N) * f,
            v = (y / N) * f,
            a = u | 0,
            b = v | 0,
            s = fade(u - a),
            t = fade(v - b),
            q = (i, j) => L[((b + j) % f) * f + ((a + i) % f)];
          return lerp(lerp(q(0, 0), q(1, 0), s), lerp(q(0, 1), q(1, 1), s), t);
        };
      },
      [n4, n8, n16, m5, m11] = [4, 8, 16, 5, 11].map(layer),
      H = new Float32Array(N * N),
      foam = new Float32Array(N * N).fill(9),
      foam2 = new Float32Array(N * N).fill(9),
      d = new Uint8Array(N * N * 4);
    // bubbles of many sizes; the lace is what is left between them
    for (let i = 0; i < 260; i++) {
      const cx = r() * N,
        cy = r() * N,
        R = 5 + r() ** 2 * 17,
        e = Math.ceil(R * 1.6);
      for (let y = -e; y <= e; y++)
        for (let x = -e; x <= e; x++) {
          const k = wrap((cy | 0) + y) * N + wrap((cx | 0) + x),
            q = Math.hypot(x, y * 1.25) / R;
          if (q < foam[k]) {
            foam2[k] = foam[k];
            foam[k] = q;
          } else if (q < foam2[k]) foam2[k] = q;
        }
    }
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) H[y * N + x] = n4(x, y) * 0.55 + n8(x, y) * 0.3 + n16(x, y) * 0.15;
    for (let y = 0; y < N; y++)
      for (let x = 0; x < N; x++) {
        const k = y * N + x,
          web = (1 - Math.abs(2 * m5(x, y) - 1)) * 0.6 + (1 - Math.abs(2 * m11(x, y) - 1)) * 0.4;
        d[k * 4] = clamp(128 + (H[y * N + wrap(x + 2)] - H[y * N + wrap(x - 2)]) * 1500, 0, 255);
        d[k * 4 + 1] = clamp(128 + (H[wrap(y + 2) * N + x] - H[wrap(y - 2) * N + x]) * 1500, 0, 255);
        d[k * 4 + 2] = clamp(web * 255, 0, 255);
        d[k * 4 + 3] = clamp(255 * (1 - smooth(0.02, 0.4, foam2[k] - foam[k]) * smooth(1.15, 0.85, foam[k])), 0, 255);
      }
    const t = new THREE.DataTexture(d, N, N);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.magFilter = THREE.LinearFilter;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.generateMipmaps = true;
    t.anisotropy = 4;
    t.needsUpdate = true;
    return t;
  };
  const tex = { value: null };
  // The tide, known to both the water and the sand. x: where the water's edge is now, in metres up the beach; y: how far this wave reached; z: how much of that is still wet
  const TIDE = `vec3 tide(float x,float uTime){float k=fract(uTime*.1+.12*sin(x*.19)+.04*sin(x*.61+2.));float r=.8+.22*sin(x*.45)+.14*sin(x*1.3+1.);
    float u=smoothstep(0.,.3,k)*(1.-smoothstep(.3,1.,k));return vec3(mix(-.75,r,u),r,k<.3?.35:mix(1.,.35,smoothstep(.5,1.,k)));}`;
  /* Sand by the sea and under it. Goes at the end of the ground shader, where p is the place and d the distance from the shore. */
  const groundHead = 'uniform sampler2D uSea;uniform vec3 uSeaT,uSeaSky;uniform float uNight;' + TIDE;
  const groundBody = `
      if(d<2.4){ vec3 td=tide(p.x,uTime); float wob=(far.r+dt.g*.3)*.35; vec3 sd=uSand*(1.+dt.g*.3*near+far.r*.12);
        float wet=smoothstep(td.y+.12,td.y-.1,d+wob)*td.z; wet=max(wet,smoothstep(.12,-.25,d+wob)); float fresh=smoothstep(td.x-.1,td.x+.15,d);
        // the line of froth each wave leaves behind
        diffuseColor.rgb=mix(diffuseColor.rgb,sd*vec3(.71,.69,.71),wet*step(-3.,d)*.9); diffuseColor.rgb+=vec3(.16,.17,.18)*smoothstep(.1,.0,abs(d+wob-td.y))*fresh*smoothstep(.4,.7,td.z)*(1.-uNight*.6);
        // sand the wave has just left is a mirror for a moment: the sky lies on it, most where you look along it, and lamps shine twice
        if(wet>.01){ vec3 sv=normalize(cameraPosition-vWP); float mir=wet*smoothstep(-.6,.1,d)*(.24+.9*pow(1.-clamp(sv.y,0.,1.),1.6))*(.8+far.r*.9);
          diffuseColor.rgb=mix(diffuseColor.rgb,uSeaSky,clamp(mir*.72,0.,.7)); diffuseColor.rgb*=1.+vPool*wet*.7; }
        // where the highest waves turn back they leave small shells, pebbles and shreds of weed
        if(near>.01&&d>.3){ vec2 pq=p*3.6+dt.rg*.4,pi=floor(pq); vec2 ph=fract(sin(vec2(dot(pi,vec2(12.9,78.2)),dot(pi,vec2(39.3,11.1))))*43758.5); float li=exp(-pow((d-1.32+wob*.8+.2*sin(p.x*1.1))*2.4,2.));
          vec2 pd=(fract(pq)-.5-(ph-.5)*.5)*vec2(1.,1.35); float pr=.1+.13*fract(ph.x*7.3); vec3 pc=ph.y<.34?vec3(1.,.93,.86):ph.y<.6?vec3(.93,.66,.62):ph.y<.8?vec3(.5,.47,.52):vec3(.33,.38,.2);
          float on=step(1.-li*.6,ph.x)*near; diffuseColor.rgb*=1.-.28*on*smoothstep(pr+.09,pr-.02,length(pd-vec2(.05,.06))); diffuseColor.rgb=mix(diffuseColor.rgb,pc*(1.-pd.y*.8),on*smoothstep(pr,pr-.06,length(pd))); }
        if(d<.3){ float dp=smoothstep(.2,-8.,d); vec2 q=p*.13; float a=texture2D(uSea,q+vec2(uTime*.011,uTime*.007)+dt.rg*.02).b,b=texture2D(uSea,q*1.27+vec2(-uTime*.009,uTime*.012)+.4).b;
          float ca=smoothstep(.62,.93,min(a,b)+.16)*(1.-dp)*smoothstep(.2,-.9,d); vec3 bed=sd*mix(vec3(.9,.9,.86),uSeaT*1.1,.25+dp*.55);
          bed*=1.+.16*sin(d*7.+far.r*16.+sin(p.x*.9)*1.4)*near*(1.-dp); // ripples in the sand
          float weed=smoothstep(.13,.3,far.r+.16*sin(p.x*.43+1.)*sin(p.y*.37))*smoothstep(-2.4,-4.,d); bed=mix(bed,vec3(.12,.34,.3),weed*.6);
          diffuseColor.rgb=mix(diffuseColor.rgb,bed,smoothstep(.1,-.5,d))+ca*vec3(.34,.36,.28)*(1.-uNight*.75); } }`;

  const FRAG = (shore) => `uniform float uTime,uGlit,uRain,uSnow,uNight,uBend;uniform vec3 uDeep,uShal,uMid,uFoam,uFogC,uGlC,uSkyC,uSunV,uFocus;uniform vec4 uOom,uRock[6],uBuoy[6],uHull[4],uQuay;uniform sampler2D uSea,uMask,uNear;varying vec3 vP;varying vec4 vF;varying float vD;${shore}${TIDE}
    vec2 h2(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5);}
    float drops(vec2 p){vec2 i=floor(p),h=h2(i);float t=fract(uTime*(.8+.4*h.y)+h.x);float r=length(fract(p)-.5-.22*(h-.5));return smoothstep(.05,.0,abs(r-t*.42))*(1.-t);}
    void main(){vec2 p=vP.xz;vec3 V=cameraPosition-vP;float vl=length(V);V/=vl;
      float near=smoothstep(46.,10.,vD),far=smoothstep(20.,62.,vD);
    #ifdef POND
      float bank=(texture2D(uMask,(p-vec2(-50.,-62.))/vec2(140.625,100.)).b-.502)*6.07,d=-bank; vec2 q=vF.xy;
      vec4 A=texture2D(uSea,q*vec2(.3,.17)-vec2(0.,uTime*.075*vF.z)+vec2(uTime*.006,0.)),B=texture2D(uSea,q*vec2(.47,.23)+.37-vec2(uTime*.008,uTime*.11*vF.z));
      vec2 s=(A.rg+B.rg-1.004)*(.3+vF.z*.35);
      float dp=smoothstep(.05,mix(2.6,.62,min(vF.z,1.)),bank); vec3 c=mix(uShal,uMid,.25+dp*.75); c=mix(c,mix(uMid,uDeep,.6),smoothstep(1.6,3.4,bank)*.7); float a=mix(.5,.94,dp);
      c+=vec3(.12,.15,.11)*smoothstep(.68,.92,min(A.b,B.b)+.12)*near*(1.-uNight*.7);
      float lace=mix(A.a,B.a,.5);
      float f=smoothstep(.2,.02,bank+.12*(A.b-.5)-.05)*.55*step(.02,vF.z)+smoothstep(.13,.02,abs(bank-.16-.05*sin(uTime+p.x*2.)))*.32;
      f+=smoothstep(.72,.95,lace+vF.z*.08)*.2*vF.z;
    #else
      float d=shoreD(p);
      // swell: two sheets of ripples sliding over each other
      vec4 A=texture2D(uSea,p*vec2(.052,.085)+vec2(uTime*.006,uTime*.009)),B=texture2D(uSea,p*vec2(.083,.14)+vec2(-uTime*.008,uTime*.011)+.37); vec4 W=texture2D(uSea,p*.0085+vec2(.1,uTime*.0006));
      vec2 s=(A.rg+B.rg-1.004)*mix(1.,.34,far);
      float wob=(W.b-.62)*5.+(W.r-.5)*3.;
      vec2 o=p-uOom.xy; float isl=length(o*vec2(1.,1.12))-uOom.z;
      float e=max(d+wob*smoothstep(-1.,-6.,d)*.8,-isl*1.9-2.2-wob*.3);
      for(int i=0;i<6;i++)e=max(e,-(length(p-uRock[i].xy)-uRock[i].z)*2.-1.5);
      // painted bands of depth, each edge soft and a little uneven
      vec3 c=mix(uShal,mix(uShal,uMid,.55),smoothstep(-1.6,-3.4,e)); c=mix(c,uMid,smoothstep(-4.6,-7.,e)); c=mix(c,mix(uMid,uDeep,.55),smoothstep(-9.5,-13.5,e)); c=mix(c,uDeep,smoothstep(-17.,-26.,e));
      float a=mix(.2,.62,smoothstep(.0,-3.8,e)); a=mix(a,1.,smoothstep(-4.,-10.,e));
      c*=1.+(s.y*.42+(W.g-.5)*.22)*(1.-uSnow*.2);
      // Oom under the water: a great soft shape, breathing
      vec2 m=vec2(abs(o.x),o.y); float sh=min(min(length(o*vec2(.9,.95))-uOom.z-1.5,length((o-vec2(0.,uOom.z+.6))*vec2(.8,1.))-1.9),length((m-vec2(uOom.z+1.7,1.7))*mat2(.8,.6,-.6,.8)*vec2(1.7,.62))-1.6);
      float under=smoothstep(.9,-.5,sh+s.x*1.6)*smoothstep(1.,.5,uOom.w); c=mix(c,uMid*vec3(.42,.62,.72),under*.55); a=max(a,under*.6);
      vec3 td=tide(p.x,uTime); float lace=mix(A.a,B.a,.5),L1=texture2D(uSea,p*vec2(.24,.3)+vec2(sin(uTime*.23)*.04,-td.x*.2)).a;
      float ed=td.x-d+(L1-.5)*.22,f=smoothstep(-.02,.06,ed)*smoothstep(.42,.12,ed); // the front of the wave
      f=max(f,smoothstep(.55+ed*.17,.8+ed*.17,L1)*smoothstep(0.,.1,ed)*smoothstep(2.7,.3,ed)*.8); // lace drawn out behind it
      // the next wave coming in: a soft crest that breaks as it nears the sand
      float k=fract(uTime*.1+.12*sin(p.x*.19)+.04*sin(p.x*.61+2.)+.55),cr=mix(-7.5,-.9,smoothstep(0.,1.,k)),w=d-cr+(W.b-.6)*2.;
      float body=exp(-w*w*2.2)*smoothstep(0.,.35,k)*smoothstep(1.,.86,k)*smoothstep(.25,.5,.5+.5*sin(p.x*.33+floor(uTime*.1)*2.4)+.25); c+=uShal*.17*body;
      f=max(f,smoothstep(.62-.3*body,.95-.25*body,L1)*body*smoothstep(.45,.85,k)*smoothstep(-.7,.1,-abs(w)+.35));
      // foam round the islet and the rocks
      float ring=isl+.35*(L1-.5)+.1*sin(uTime*.8); f=max(f,smoothstep(.36,.08,ring)*step(-1.3,isl)*.9); f=max(f,smoothstep(.12,0.,abs(ring-.95-.35*sin(uTime*.6)))*.3*smoothstep(.35,.7,L1));
      for(int i=0;i<6;i++){float q=length((p-uRock[i].xy)*vec2(1.,1.15))-uRock[i].z+.4*(L1-.5)+.08*sin(uTime+float(i));f=max(f,smoothstep(.32,.05,q)*step(-1.5,q)*.85);}
      // the quay and the moored boats: a dark, trembling image under the edge, a line of foam that laps, small rings that run away from a rocking hull
      float qd=length(max(abs(p-uQuay.xy)-uQuay.zw,0.));
      if(qd<2.4){ float lap=qd+.34*(L1-.5)-.07-.07*sin(uTime*1.1+p.x*1.7+p.y*1.3); c*=1.-.42*smoothstep(1.7,.1,qd+s.y*2.2); a=max(a,.5*smoothstep(1.2,0.,qd));
        f=max(f,smoothstep(.2,.04,lap)*.85); float r1=fract(uTime*.16+.1*sin(p.x*.9)); f=max(f,smoothstep(.09,.0,abs(lap-.15-r1*1.1))*(1.-r1)*smoothstep(.3,.62,L1)*.55); }
      for(int i=0;i<4;i++){ vec2 q=p-uHull[i].xy; if(dot(q,q)<16.){ vec2 b=vec2(q.x*uHull[i].w-q.y*uHull[i].z,q.x*uHull[i].z+q.y*uHull[i].w); float g=length(b*vec2(1.,.46)),h=(g-.62)*mix(1.,1.7,smoothstep(0.,1.6,abs(b.y))),H=h+.26*(L1-.5);
        c*=1.-.45*smoothstep(1.,.0,h+s.x*2.4+s.y*1.4); a=max(a,.55*smoothstep(.9,0.,h));
        f=max(f,smoothstep(.17,.03,H-.03*sin(uTime*.8+float(i)*1.7))*.8);
        for(int j=0;j<2;j++){ float t=fract(uTime*.13+float(i)*.37+float(j)*.5); f=max(f,smoothstep(.07,.0,abs(h+s.x*.5-t*1.7))*(1.-t)*smoothstep(0.,.15,t)*.34); } } }
      a=max(a,f*.95)*smoothstep(-.03,.05,ed);
    #endif
      // sky on the water where you look along it, sun or moon in the ripples
      vec3 n=normalize(vec3(-s.x*.4,1.,-s.y*CALM)); float fr=pow(1.-max(dot(V,n),0.),3.);
      c=mix(c,uSkyC,fr*mix(.55,.3,uNight)*SKY); a=max(a,fr*.5*step(.01,a));
      vec3 r=reflect(-V,n); float az=dot(normalize(r.xz),normalize(uSunV.xz)); float sp=smoothstep(.93,.998,az)*smoothstep(.3,.02,abs(r.y-uSunV.y));
      vec2 g=p*vec2(1.5,2.7),gi=floor(g),gh=h2(gi); float tw=pow(.5+.5*sin(uTime*(1.4+gh.x)+gh.y*40.),5.)*smoothstep(.36,.04,length((fract(g)-.5-.3*(gh-.5))*vec2(1.,1.9)));
      float path=smoothstep(.86,.995,dot(normalize(-V.xz),normalize(uSunV.xz)));
      c+=uGlC*uGlit*(sp*.8*path+tw*near*(step(.9,gh.x)*.5+path*step(.4,gh.x)*1.1)*smoothstep(.0,.2,s.y+.12));
      // each lamp over the water draws a trembling line towards you
      if(uNight>.02)for(int i=0;i<6;i++){vec2 q=p-uBuoy[i].xy,z=normalize(cameraPosition.xz-uBuoy[i].xy);float u=dot(q,z),v=q.x*z.y-q.y*z.x+s.x*1.7;
        c+=vec3(1.,.62,.26)*uNight*uBuoy[i].z*(smoothstep(-.3,.5,u)*exp(-v*v*(5./(1.+max(u,0.)*.35)))*exp(-max(u,0.)*.17)*(.45+.9*smoothstep(-.1,.16,s.y))+.3*exp(-dot(q,q)*.22));}
      if(uNight>.02){ vec4 nl=texture2D(uNear,(p+s*1.6-vec2(-50.,-62.))/vec2(140.625,100.)); c=mix(c,vec3(1.,.68,.34),nl.g*uNight*(.14+.5*smoothstep(-.06,.2,s.y+s.x*.5))); } // mixed, not added: added to blue it would turn pink
      if(uRain>.01&&near>.01){float dr=drops(p*1.3)+drops(p*1.7+.5);f=max(f,dr*.42*uRain*near);}
    #ifdef POND
      f=max(f,smoothstep(.42,.62,vF.w+(lace-.5)*.5)*.9);
      float ice=uSnow*smoothstep(.95,.75,bank-(1.-min(vF.z,1.))*(.35+.8*(A.b-.6))+vF.z*.72);
      c=mix(c,mix(vec3(.8,.9,.96),vec3(.93,.97,1.),smoothstep(.5,.8,A.a))*mix(1.,.5,uNight),ice*.85);a=mix(a,.9,ice);f*=1.-ice;
      float in_=smoothstep(-.12,.1,bank)*smoothstep(-.9,.5,shoreD(p));a*=in_;f*=in_;
    #endif
      c=mix(c,uFoam,clamp(f,0.,1.)*.93);a=max(a,f*.95);
      c=mix(c,uFogC,smoothstep(34.,105.,vD)*.85);gl_FragColor=vec4(c,clamp(a,0.,1.));
      #include <colorspace_fragment>
    }`;
  const VERT = `uniform vec3 uFocus;uniform float uBend,uTime;varying vec3 vP;varying vec4 vF;varying float vD;
    #ifdef POND
    attribute vec4 aF;
    #endif
    void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;
    #ifdef POND
    vF=aF;
    #else
    w.y+=position.y>.06?0.:(sin(w.x*.35+uTime*.9)*.05+sin(w.z*.5+uTime*.7)*.05)*smoothstep(-14.,-22.,w.z);
    #endif
    vec2 d=w.xz-uFocus.xz;w.y-=dot(d,d)*uBend;vec4 m=viewMatrix*w;vD=-m.z;gl_Position=projectionMatrix*m;}`;

  let W, su, H0;
  const mat = (shore, pond) =>
    new THREE.ShaderMaterial({ uniforms: su, transparent: true, side: pond ? THREE.DoubleSide : THREE.FrontSide, polygonOffset: true, polygonOffsetFactor: pond ? -1 : -2, polygonOffsetUnits: pond ? -2 : -30, defines: pond ? { POND: 1, SKY: '.6', CALM: '.5' } : { SKY: '1.', CALM: '(.2+.55*smoothstep(.5,.85,W.b))' }, vertexShader: VERT, fragmentShader: FRAG(shore) });
  const mesh = (V, I, m, F) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(V, 3));
    if (F) g.setAttribute('aF', new THREE.Float32BufferAttribute(F, 4));
    g.setIndex(I);
    const o = new THREE.Mesh(g, m);
    o.renderOrder = 1;
    o.frustumCulled = false;
    W.scene.add(o);
    return o;
  };
  const ROCKS = [
      [4.6, -54, 2.6, 7.5],
      [10.4, -57.5, 1.7, 4.4],
      [-21, -49, 2.3, 6.2],
      [27, -55, 2.4, 7],
      [63, -49, 2.5, 6.8],
      [49, -58, 1.9, 5],
    ],
    BOATS = [
      // x, z, turn, hull, sail, size: the first two are moored at the quay
      [10.7, -25, 0.12, '#f3c25a', '#fffaf0', 1, 0],
      [20.4, -26, -0.1, '#4aa3a8', '#ffe1c9', 1, 0],
      [3.4, -31, 0.7, '#e8705f', '#fff3d6', 0.95, 0],
      [-20.5, -37, -0.5, '#6d8fc4', '#ffffff', 1, 0],
      [-34, -62, 1.45, '#fffaf0', '#ff9d7a', 1.5, 1],
      [22, -72, 1.45, '#d95f6a', '#ffffff', 1.7, 1],
    ];
  // fish that leap: x, z, when (0..1 of eleven seconds), how (0 a plain leap, 1 with a roll, 2 three skips)
  const LEAPS = [
    [4.4, -26.6, 0, 2],
    [-13.6, -27.6, 0.37, 0],
    [7, -29, 0.62, 1],
    [-2, -24.4, 0.81, 0],
  ];
  /* Things that move by themselves, all in one mesh: the shader bobs, sails, flies or jumps each piece. aL is the piece's own place and phase, aK what it does and a number for it. */
  const lively = () => {
    const all = { p: [], n: [], c: [], t: [], i: [], l: [], k: [] },
      put = (k, x, y, z, ph, kind, v = 0, turn = 0) => {
        const B = k.b.lit,
          o = all.p.length / 3,
          c = Math.cos(turn),
          s = Math.sin(turn);
        for (let i = 0; i < B.p.length; i += 3)
          for (const [a, f] of [
            [all.p, B.p],
            [all.n, B.n],
          ])
            a.push(f[i] * c + f[i + 2] * s, f[i + 1], f[i + 2] * c - f[i] * s);
        for (const q of ['c', 't']) for (const v of B[q]) all[q].push(v);
        for (const i of B.i) all.i.push(o + i);
        for (let i = 0; i < B.p.length / 3; i++) {
          all.l.push(x, y, z, ph);
          all.k.push(kind, v);
        }
      };
    BOATS.forEach(([x, z, ry, hull, sail, s, go], i) => {
      const k = new Kit().push(0, 0, 0, 0, s),
        L = [
          [0, -0.22],
          [0.42, -0.14],
          [0.76, 0.44],
          [0.68, 0.46],
          [0.36, 0.06],
          [0, 0.04],
        ];
      k.lathe(hull, L, [0, 0, 0], [1, 1, 2.2]);
      k.t('#fffaf0', [0, 0.45, 0], [0.73, 1.6, 1], 0.05, TAU, [Math.PI / 2, 0, 0]);
      for (const q of [-0.6, 0.5]) k.lo('#e8c49a', [0, 0.33, q], 1.15, 0.06, 0.28, 0.02);
      k.lo('#8c5a44', [0, 1.55, -0.2], 0.08, 2.6, 0.08, 0.03);
      if (i !== 2) {
        // a full sail, bellied by the wind; hung fore and aft
        const S = new THREE.PlaneGeometry(1, 1, 3, 4),
          P = S.attributes.position;
        for (let j = 0; j < P.count; j++) {
          const u = P.getX(j) + 0.5,
            v = P.getY(j) + 0.5;
          P.setXYZ(j, 0.05 + 0.32 * Math.sin(u * 2.6) * Math.sin(v * 3) + 0.05, 0.78 + v * 1.95, -0.1 + u * 1.3 * (1 - v * 0.92));
        }
        S.computeVertexNormals();
        const back = S.clone();
        back.index.array.reverse();
        back.attributes.normal.array.forEach((q, j, a) => (a[j] = -q));
        k.add(S, sail, [0, 0, 0], 1, [0, 0, 0], 'lit', 0.06).add(back, sail, [0, 0, 0], 1, [0, 0, 0], 'lit', 0.06);
        k.shape(hull, [[0, 0], [0.4, 0.12], [0, 0.26]], 0.02, [0.02, 2.72, -0.2], [0, -1.4, 0], 'lit', 0);
      } else {
        // the night fisher: nets, a float and a lantern on a pole
        k.e('#c9a878', [0, 0.42, -0.95], [0.42, 0.22, 0.4]);
        k.e('#e8566f', [0.28, 0.55, -0.8], 0.13);
        k.lo('#8c5a44', [0, 2.55, 0.1], 0.06, 0.06, 0.8, 0.02);
      }
      k.e('#ffd98a', [0, i === 2 ? 2.35 : 0.95, i === 2 ? 0.45 : -1.15], [0.12, 0.17, 0.12]);
      k.lo('#5a4a4a', [0, i === 2 ? 2.53 : 1.13, i === 2 ? 0.45 : -1.15], 0.2, 0.05, 0.2, 0.02);
      if (i !== 2) k.lo('#8c5a44', [0, 0.65, -1.2], 0.05, 0.6, 0.05, 0.02);
      put(k, x, 0.1, z, i * 1.7, go, 0.28 + i * 0.03, ry);
      if (!go) W.lamps.push([x, (i === 2 ? 2.3 : 1) * s, z]);
    });
    const gull = (fly) => {
      const k = new Kit();
      k.e('#ffffff', [0, 0, 0], [0.13, 0.12, 0.27]);
      k.e('#ffffff', [0, 0.1, 0.22], 0.105);
      k.e('#ffb04a', [0, 0.08, 0.34], [0.035, 0.03, 0.08]);
      for (const s of [-1, 1]) {
        k.e('#33415c', [s * 0.07, 0.13, 0.28], 0.022);
        if (fly) {
          k.e('#f4f7fa', [s * 0.32, 0.03, 0.02], [0.27, 0.03, 0.13]);
          k.e('#9fb1c4', [s * 0.68, 0.02, -0.03], [0.24, 0.022, 0.09]);
        } else {
          k.e('#b9c7d6', [s * 0.11, 0.02, -0.06], [0.05, 0.09, 0.24]);
          k.lo('#ffb04a', [s * 0.05, -0.16, 0], 0.025, 0.14, 0.025, 0.01);
        }
      }
      k.e(fly ? '#ffffff' : '#5a6478', [0, 0.02, -0.3], [0.08, 0.03, 0.12]);
      return k;
    };
    const fly = gull(1),
      sit = gull(0);
    for (const [x, y, z, ph, v] of [
      [-6, 6.4, -27, 0, 8],
      [-4, 7.6, -30, 2.4, 10],
      [14, 6.8, -27, 1, 7],
      [20, 9, -34, 4, 9],
      [-26, 9.5, -31, 3, 7.5],
    ])
      put(fly, x, y, z, ph, 2, v);
    for (const [x, y, z, a] of [
      [12.5, 1.78, -26.7, 2.6],
      [-18.8, W.height(-19, -24.6) + 1.36, -24.6, 0.6],
      [-4.4, 1.55, -34.4, 0.3],
      [-10.6, 1.48, shoreWall(-10.6), 2.8],
    ])
      put(sit, x, y, z, x, 4, 0, a);
    const fish = new Kit();
    fish.e('#7fb4d6', [0, 0, 0], [0.1, 0.14, 0.3]);
    fish.e('#eaf6ff', [0, -0.05, 0.03], [0.085, 0.1, 0.25]);
    fish.shape('#5b93bd', [[0, 0], [0.2, 0.16], [0.14, 0], [0.2, -0.16]], 0.03, [0, 0, -0.26], [0, Math.PI / 2, 0], 'lit', 0);
    if (!matchMedia('(prefers-reduced-motion:reduce)').matches) for (const [x, z, ph, way] of LEAPS) put(fish, x, 0, z, ph, 3, way);
    const g = new THREE.BufferGeometry(),
      at = (n, a, s) => g.setAttribute(n, new THREE.Float32BufferAttribute(a, s));
    at('position', all.p, 3);
    at('normal', all.n, 3);
    at('color', all.c, 3);
    at('aL', all.l, 4);
    at('aK', all.k, 2);
    g.setAttribute('aT', new THREE.Int16BufferAttribute(all.t, 4));
    g.setIndex(all.i);
    const m = patch(new THREE.MeshLambertMaterial({ vertexColors: true }), {
      paint: 1,
      live: 1,
      extra: (s) =>
        (s.vertexShader =
          'attribute vec4 aL;attribute vec2 aK;vec2 rot(vec2 v,float a){float c=cos(a),s=sin(a);return vec2(v.x*c-v.y*s,v.x*s+v.y*c);}\n' +
          s.vertexShader.replace(
            'vec4 wP=vec4(transformed,1.);',
            `{ vec3 P=aL.xyz; float h=aL.w,t=uTime;
        if(aK.x<1.5){ float g=1.+1.3*pow(.5+.5*sin(t*.17+h*.4),6.); // now and then a bigger swell rolls through
          transformed.xy=rot(transformed.xy,.06*g*sin(t*.9+h)); transformed.yz=rot(transformed.yz,.04*g*sin(t*.7+h*1.7)); P.y+=.07*g*sin(t*.8+h);
          if(aK.x>.5)P.x=mod(P.x+t*aK.y+70.,140.)-70.; }
        else if(aK.x<2.5){ float a=t*.22+h,b=smoothstep(-.2,.5,sin(t*.5+h)); transformed.y+=abs(transformed.x)*(.1+.34*b*sin(t*7.+h)); transformed.xy=rot(transformed.xy,.3);
          transformed.xz=rot(transformed.xz,a); P+=vec3(cos(a)*aK.y,sin(t*.4+h)*.7,sin(a)*aK.y*.6); }
        else if(aK.x<3.5){ // one leap, one with a roll in it, or three skips, each lower than the last. The rings on the water are in wild.js
          float T=aK.y>1.5?3.:1.,u=fract(t/11.+h)*13.; if(u<T){ float q=fract(u); vec2 f=vec2(cos(h*9.),sin(h*9.)); P.y+=q*(1.-q)*4.6*(1.-.27*floor(u))-.2; P.xz+=f*(u-.5*T)*1.5;
            if(aK.y>.5&&aK.y<1.5)transformed.xy=rot(transformed.xy,q*6.2832); transformed.yz=rot(transformed.yz,(q-.5)*2.2); transformed.xz=vec2(transformed.x*f.y+transformed.z*f.x,transformed.z*f.y-transformed.x*f.x); } else P.y=-6.; }
        else { float u=fract(t*.13+h); P.y+=.05*abs(sin(u*50.))*step(u,.12); transformed.xz=rot(transformed.xz,.5*smoothstep(.4,.45,u)-.5*smoothstep(.8,.85,u)); }
        transformed+=P; }
        vec4 wP=vec4(transformed,1.);`,
          )),
    });
    const o = new THREE.Mesh(g, m);
    o.frustumCulled = false;
    W.scene.add(o);
  };
  let shoreWall = () => 0;

  const grassy = (k) => {
    const g = k.mesh('lit', false);
    g.children[0].material = W.capM;
    return g;
  };
  /* Rocks far out, tide pool, bathing huts, driftwood: things that stay where they are */
  const props = (H) => {
    const k = new Kit(),
      f = new Kit(),
      green = new Kit(),
      r = rng(17),
      { height, shoreAt, beachW } = H;
    f.made = 4; // stone, whatever the colour says
    f.b = k.b; // drawn together with the rest
    for (const [x, z, R, h] of ROCKS) {
      // one leaning mass, narrower at the waist where the waves have worn it, with a fallen piece at its foot
      const lean = (r() - 0.5) * 0.9,
        g = new THREE.CylinderGeometry(0.62, 1.12, 1, 18, 8),
        P = g.attributes.position,
        sd = r() * 9;
      for (let i = 0; i < P.count; i++) {
        const y = P.getY(i) + 0.5,
          a = Math.atan2(P.getZ(i), P.getX(i)),
          q = 1 + 0.16 * Math.sin(a * 2 + sd + y * 2) + 0.1 * Math.sin(a * 5 + sd * 2 - y * 5) + 0.1 * Math.sin(y * 17 + a) - 0.2 * Math.exp(-(((y - 0.16) / 0.1) ** 2));
        P.setXYZ(i, (P.getX(i) * q + lean * y * y) * R, y * (h + 1.4) - 1.4 + (y > 0.95 ? 0.35 * Math.sin(a * 2 + sd) : 0), P.getZ(i) * q * R * 0.85);
      }
      g.computeVertexNormals();
      f.add(g, mixc('#9c8f92', '#c2ab98', r()), [x, 0, z], 1, [0, 0, 0], 'lit', 0.45);
      green.add(GEO.sph(12, 7), '#ffffff', [x + lean * R, h - 0.1, z], [R * 0.74, 0.75, R * 0.62], [0, 0, 0], 'lit', 0.3);
      for (const [a, b, q] of [[0.35, 0.3, 0.85], [-0.3, 0.1, 0.6]]) green.e(q > 0.7 ? '#c9d2b8' : '#ffffff', [x + lean * R + R * a, h + 0.5, z + b], [q, q * 0.8, q]);
      f.e('#a39699', [x - R * 1.2, 0, z + R * 0.5], [R * 0.5, R * 0.55, R * 0.45]);
    }
    W.scene.add(grassy(green));
    // tide pool with a starfish
    {
      const x = 1.7,
        z = shoreAt(x, 0.8),
        y = height(x, z);
      for (let i = 0; i < 11; i++) {
        const a = (i / 11) * TAU + r() * 0.2,
          s = 0.24 + r() * 0.16;
        k.e(mixc('#8f8894', '#c9bdb6', r()), [x + Math.cos(a) * 1.02, y + 0.04, z + Math.sin(a) * 0.72], [s * 1.2, s * 0.85, s], [0, r() * 3, 0]);
      }
      const V = [x, y + 0.16, z],
        F = [x, z, 0, 0],
        I = [];
      for (let i = 0; i <= 14; i++) {
        const a = (i / 14) * TAU;
        V.push(x + Math.cos(a) * 1.02, y + 0.16, z + Math.sin(a) * 0.72);
        F.push(V[i * 3 + 3], V[i * 3 + 5], 0, 0);
        if (i) I.push(0, i + 1, i);
      }
      const pm = mat(H.GLSL, 1);
      pm.fragmentShader = pm.fragmentShader.replace(/float bank=.*?,d=-bank;/, `float bank=.12+1.15*(1.-length((p-vec2(${x.toFixed(3)},${z.toFixed(3)}))/vec2(1.02,.72))),d=-bank;`); // clear at the rim, deep in the middle
      mesh(V, I, pm, F);
      const star = (c, a, b, h, s, t) => {
        for (let i = 0; i < 5; i++) k.e(c, [a + Math.cos(t + i * 1.257) * 0.13 * s, h, b + Math.sin(t + i * 1.257) * 0.13 * s], [0.15 * s, 0.05 * s, 0.065 * s], [0, -(t + i * 1.257), 0]);
        k.e(c, [a, h + 0.015, b], [0.08 * s, 0.06 * s, 0.08 * s]);
      };
      star('#ff8a5c', x - 0.72, z + 0.62, y + 0.28, 1.15, 0.4);
      star('#ffb3a0', x + 0.25, z + 0.05, y + 0.1, 1.2, 1.1);
      star('#f2a24f', -4.6, shoreAt(-4.6, 3.6), height(-4.6, shoreAt(-4.6, 3.6)) + 0.04, 1.3, 0.2);
      for (let i = 0; i < 6; i++) k.e('#c77fb0', [x - 0.35 + 0.09 * Math.cos(i), y + 0.12, z - 0.2 + 0.09 * Math.sin(i)], [0.05, 0.1, 0.05]);
      // ribbons of green weed, and mussels that sit close together where a stone stays wet
      for (const [a, b, h, q] of [[0.52, -0.3, 0.42, 0.3], [0.62, -0.22, 0.32, -0.2], [0.44, -0.2, 0.26, 0.5], [-0.62, 0.22, 0.24, -0.4]]) k.e(b < 0 ? '#8cc97a' : '#a5d186', [x + a, y + 0.03 + h * 0.5, z + b], [0.055, h * 0.55, 0.03], [0, q, q * 0.7]);
      for (const [a, b, q] of [[0.88, 0.5, 0.3], [0.98, 0.4, 1.2], [0.8, 0.6, 2]]) k.e('#4c5a86', [x + a, y + 0.27, z + b], [0.085, 0.06, 0.05], [0.4, q, 0.3]);
      W.blocks.push([x, z, 0.95]);
    }
    // driftwood
    for (const [x, q, a, L] of [
      [-1.4, 4.2, 0.35, 1.9],
      [9.2, 2.1, -0.5, 1.3],
      [-14.9, 1.1, 0.2, 1.4],
    ]) {
      const z = shoreAt(x, q),
        y = height(x, z) + 0.13;
      k.add(GEO.cap(0.15, L), '#c9b59c', [x, y, z], 1, [0, a, Math.PI / 2 - 0.05]);
      k.add(GEO.cap(0.07, 0.55), '#bda68c', [x + L * 0.3, y + 0.24, z], 1, [0.5, a, 0.5]);
      W.blocks.push([x, z, L / 2, 0.16, a]);
    }
    // three bathing huts on the quiet beach of the far cove, looking out to sea
    for (const [x, z, c, d] of [
      [50.5, -17.7, '#ff9d8a', -0.42],
      [52.0, -16.6, '#6fc3c9', -0.3],
      [53.6, -15.8, '#ffd166', -0.14],
    ]) {
      const y = height(x, z);
      k.push(x, y, z, Math.PI + d);
      for (const s of [-1, 1]) for (const q of [-0.45, 0.45]) k.lo('#a9714f', [s * 0.5, 0.05, q], 0.13, 0.5, 0.13, 0.03);
      for (let i = 0; i < 7; i++) k.lo(i % 2 ? '#fffaf0' : c, [-0.6 + i * 0.2, 1.1, 0], 0.205, 1.7, 1.2, 0.03);
      k.shape('#fffaf0', [[-0.72, 0], [0.72, 0], [0, 0.55]], 1.16, [0, 1.9, 0]);
      for (const s of [-1, 1]) k.lo(c, [s * 0.4, 2.2, 0], 1.02, 0.09, 1.5, 0.04, [0, 0, -s * 0.66]);
      k.lo('#fffaf0', [0, 0.95, 0.62], 0.62, 1.32, 0.06, 0.04);
      k.lo(mixc(c, '#ffffff', 0.35), [0, 0.95, 0.65], 0.5, 1.2, 0.06, 0.04);
      k.e('#ffd166', [0.17, 0.95, 0.7], 0.045);
      k.t('#ffffff', [0, 1.35, 0.69], 0.11, 0.35);
      for (const q of [0, 1]) k.lo('#e8c49a', [0, 0.2 - q * 0.13, 0.75 + q * 0.2], 0.8, 0.07, 0.24, 0.03);
      k.pop();
      W.blocks.push([x, z, 0.72, 0.85, d]);
    }
    W.scene.add(k.mesh());
    // summer: a parasol, a towel and a sandcastle
    const s = new Kit(),
      x = -0.9,
      z = shoreAt(x, 3),
      y = height(x, z);
    s.push(x, y, z, 0.2);
    s.push(0, 0, 0, 0, 1, 0.1, -0.16);
    s.c('#fffaf0', [0, 1, 0], 0.045, 2.1);
    for (let i = 0; i < 10; i++) {
      const g = new THREE.ConeGeometry(1.3, 0.55, 2, 1, true, (i / 10) * TAU, TAU / 10);
      s.add(g, i % 2 ? '#fffaf0' : '#ff7f6a', [0, 2, 0], 1, [0, 0, 0], 'lit', 0.12);
    }
    s.e('#ffd166', [0, 2.3, 0], 0.09);
    s.pop();
    for (let i = 0; i < 6; i++) s.lo(i % 2 ? '#fffaf0' : '#5fb8c4', [0.95, 0.05, -0.75 + i * 0.3], 0.85, 0.05, 0.3, 0.02);
    s.e('#ffe9a8', [0.95, 0.16, 0.75], [0.3, 0.12, 0.18]);
    const sand = '#eccf94';
    s.c(sand, [-1.15, 0.16, 0.35], 0.42, 0.34, 0.85);
    for (const [a, b] of [[-1.42, 0.12], [-0.88, 0.12], [-1.42, 0.6], [-0.88, 0.6]]) s.c(sand, [a, 0.28, b], 0.13, 0.56, 0.86);
    s.c(sand, [-1.15, 0.45, 0.35], 0.17, 0.4, 0.8);
    s.shape('#ff7f6a', [[0, 0], [0.2, 0.07], [0, 0.14]], 0.015, [-1.15, 0.82, 0.35], [0, 0, 0], 'lit', 0);
    s.lo('#8c5a44', [-1.16, 0.76, 0.35], 0.02, 0.4, 0.02, 0.005);
    s.pop();
    W.summer = s.mesh();
    W.scene.add(W.summer);
  };
  // Headlands beyond the horizon, in the colour of the air. They do not bend with the world: they stand behind it.
  const headland = () => {
    const V = [],
      C = [],
      I = [];
    [
      [-46, -150, 74, 15, 0.55, 3],
      [70, -158, 88, 19, 0.5, 8],
      [18, -172, 60, 8, 0.28, 5],
    ].forEach(([x, z, w, h, k, sd]) => {
      const b = V.length / 3,
        n = 40;
      for (let i = 0; i <= n; i++) {
        const u = (i / n) * 2 - 1,
          e = (1 - u * u) ** 0.8 * (0.62 + 0.25 * Math.sin(u * 5 + sd) + 0.12 * Math.sin(u * 13 + sd * 2) + 0.05 * Math.sin(u * 41 + sd));
        V.push(x + (u * w) / 2, -46, z, x + (u * w) / 2, -26 + h * e, z);
        C.push(k, 0, k, 1);
        if (i) I.push(b + i * 2 - 2, b + i * 2, b + i * 2 - 1, b + i * 2, b + i * 2 + 1, b + i * 2 - 1);
      }
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(V, 3));
    g.setAttribute('a', new THREE.Float32BufferAttribute(C, 2));
    g.setIndex(I);
    const m = new THREE.Mesh(
      g,
      new THREE.ShaderMaterial({
        uniforms: su,
        side: THREE.DoubleSide,
        vertexShader: 'attribute vec2 a;varying vec2 k;varying vec3 l;void main(){k=a;l=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: `uniform vec3 uFogC,uDeep,uMid;uniform float uNight,uSnow;varying vec2 k;varying vec3 l;void main(){float g=smoothstep(-31.,-14.,l.y);vec3 c=mix(uFogC,mix(uDeep*1.05+.06,vec3(.8,.87,.95)*(1.-uNight*.7),uSnow*.55*smoothstep(.3,.9,g)),k.x*(.45+.55*g));
      vec2 q=l.xy*vec2(.55,.8);vec2 h=fract(sin(vec2(dot(floor(q),vec2(12.9,78.2)),dot(floor(q),vec2(39.3,11.1))))*43758.5);float w=step(.955,h.x)*smoothstep(.22,.08,length(fract(q)-.5))*step(k.y,.82)*step(-29.,l.y);c+=vec3(1.,.72,.36)*w*uNight*.9;gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
      }`,
      }),
    );
    m.frustumCulled = false;
    W.scene.add(m);
  };

  // Festival lanterns: one mesh for the boxes, one set of points for their light on the water
  const lanterns = (shoreD) => {
    const r = rng(61),
      all = new Kit(),
      A = [],
      P = [],
      drift = 'float ph=aD.w;vec3 at=aD.xyz+vec3(sin(uTime*.15+ph)*.8,.05*sin(uTime+ph),0.);';
    for (let i = 0; i < 44; i++) {
      let x, z;
      do {
        x = -17 + r() * 24;
        z = -31 + r() * 11;
      } while (Math.hypot(x + 6.2, z + 28) < 6 || shoreD(x, z) > -1.2);
      const n = all.b.glow?.p.length || 0,
        ph = r() * 9;
      all.push(0, 0, 0, ph);
      all.c('#ffd98a', [0, 0.28, 0], 0.2, 0.42, 0.85, [0, 0, 0], 'glow', 0.35);
      all.lo('#c4946a', [0, 0.02, 0], 0.5, 0.07, 0.5, 0.02, [0, 0, 0], 'glow');
      all.pop();
      for (let j = n; j < all.b.glow.p.length; j += 3) A.push(x, 0.05, z, ph);
      P.push(x, 0.05, z, ph);
    }
    const g = all.mesh('lit', false);
    g.children[0].geometry.setAttribute('aD', new THREE.Float32BufferAttribute(A, 4));
    g.children[0].material = patch(new THREE.MeshBasicMaterial({ vertexColors: true }), {
      rim: 0,
      float: 1,
      extra: (s) => (s.vertexShader = 'attribute vec4 aD;\n' + s.vertexShader.replace('vec4 wP=vec4(transformed,1.);', drift + 'transformed+=at;vec4 wP=vec4(transformed,1.);')),
    });
    const q = new THREE.BufferGeometry();
    q.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(P.length * 0.75), 3));
    q.setAttribute('aD', new THREE.Float32BufferAttribute(P, 4));
    const pts = new THREE.Points(
      q,
      new THREE.ShaderMaterial({
        uniforms: su,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        vertexShader: `attribute vec4 aD;uniform vec3 uFocus;uniform float uBend,uTime,uPx;varying float f;void main(){${drift}vec2 d=at.xz-uFocus.xz;at.y+=.14-dot(d,d)*uBend;f=.85+.15*sin(uTime*5.+ph*7.);vec4 m=viewMatrix*vec4(at,1.);gl_Position=projectionMatrix*m;gl_PointSize=min(3.*uPx/-m.z,300.);}`,
        // a round halo, and below it a softer streak where the water carries the light
        fragmentShader: `uniform float uNight;varying float f;void main(){vec2 p=gl_PointCoord-.5;float a=exp(-dot(p,p)*42.)*.55,b=exp(-p.x*p.x*150.-max(p.y,0.)*7.)*step(0.,p.y)*smoothstep(.5,.25,p.y)*.5;gl_FragColor=vec4(vec3(1.,.66,.28)*(a+b)*f*uNight,1.);}`,
      }),
    );
    pts.renderOrder = 3;
    W.floats = new THREE.Group().add(g, pts);
    W.floats.traverse((o) => (o.frustumCulled = false));
    W.floats.visible = false;
    W.scene.add(W.floats);
  };

  /* Footprints: whoever walks on dry sand leaves a few, and they fade. Told by position alone, so nobody has to say whose foot it was. */
  const PRINTS = 72,
    trackX = new Float32Array(16).fill(1e6),
    trackZ = new Float32Array(16),
    trackT = new Float32Array(16),
    step = new Uint8Array(16);
  let prints,
    printN = 0;
  const buildPrints = () => {
    const g = new THREE.InstancedBufferGeometry(),
      q = new THREE.PlaneGeometry(0.34, 0.46).rotateX(-Math.PI / 2);
    g.index = q.index;
    g.setAttribute('position', q.attributes.position);
    g.setAttribute('uv', q.attributes.uv);
    g.setAttribute('aP', new THREE.InstancedBufferAttribute(new Float32Array(PRINTS * 4), 4));
    g.setAttribute('aQ', new THREE.InstancedBufferAttribute(new Float32Array(PRINTS * 2).fill(-999), 2));
    prints = new THREE.Mesh(
      g,
      new THREE.ShaderMaterial({
        uniforms: su,
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -3,
        polygonOffsetUnits: -20,
        vertexShader:
          'attribute vec4 aP;attribute vec2 aQ;uniform vec3 uFocus;uniform float uBend,uTime;varying vec2 v;varying float k;void main(){v=uv*2.-1.;k=smoothstep(aQ.y,aQ.y*.4,uTime-aQ.x);float c=cos(aP.w),s=sin(aP.w);vec3 w=aP.xyz+vec3(position.x*c+position.z*s,0.,position.z*c-position.x*s);vec2 d=w.xz-uFocus.xz;w.y-=dot(d,d)*uBend;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
        fragmentShader:
          'varying vec2 v;varying float k;void main(){float a=length((v-vec2(0.,-.3))*vec2(1.9,1.7)),b=length((v-vec2(0.,.5))*vec2(2.4,2.6)),d=min(a,b),h=min(length((v-vec2(.08,-.4))*vec2(1.9,1.7)),length((v-vec2(.08,.42))*vec2(2.4,2.6)));float in_=smoothstep(1.,.75,d),rim=smoothstep(1.25,.95,h)*(1.-in_);gl_FragColor=vec4(mix(vec3(1.,.96,.86),vec3(.3,.2,.16),in_),k*max(in_*.34,rim*.28));}',
      }),
    );
    prints.frustumCulled = false;
    prints.renderOrder = 1;
    W.scene.add(prints);
  };
  const tread = (x, z) => {
    if (z > -9 || x < -20 || x > 16 || !prints) return;
    const d = W.shoreD(x, z);
    if (d < 0.5 || d > H0.beachW(x) - 0.4) return;
    let k = -1,
      old = 0;
    for (let i = 0; i < 16; i++) {
      if (Math.abs(trackX[i] - x) < 0.8 && Math.abs(trackZ[i] - z) < 0.8) k = i;
      if (trackT[i] < trackT[old]) old = i;
    }
    if (k < 0) {
      trackX[old] = x;
      trackZ[old] = z;
      trackT[old] = then;
      return;
    }
    trackT[k] = then;
    const X = x - trackX[k],
      Z = z - trackZ[k],
      L = Math.hypot(X, Z);
    if (L < 0.36) return;
    const side = (step[k] ^= 1) ? 0.13 : -0.13,
      { aP, aQ } = prints.geometry.attributes;
    aP.setXYZW(printN, x + (Z / L) * side, H0.height(x, z) + 0.02, z - (X / L) * side, Math.atan2(X, Z) + Math.PI);
    aQ.setXY(printN, then, d < 1.3 ? 4 : 26);
    aP.needsUpdate = aQ.needsUpdate = true;
    printN = (printN + 1) % PRINTS;
    trackX[k] = x;
    trackZ[k] = z;
  };

  /* ---------- Oom ---------- */
  let casts, G, body, eyes, fins, nap, bub, freck, tree;
  const oom = (treeOne) => {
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
      moss = new Kit();
    for (let i = 0; i < 17; i++) {
      const a = 0.15 + ((i + r() * 0.7) / 17) * (Math.PI - 0.3),
        L = 0.3 + r() ** 2 * 0.75;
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
    G.rotation.set(wake * (0.05 + 0.02 * Math.sin(t * 0.7)), 0.12 * q, wake * 0.035 * Math.sin(t * 0.55));
    G.scale.set(1 + breath * 0.012, 1, 1 + breath * 0.012);
    tree.rotation.z = breath * 0.012 + sigh * 0.03 * Math.sin(t * 3);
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

  /* ---------- set up, and once per change of light ---------- */
  const build = function* (w, H) {
    W = w;
    W.capM = patch(new THREE.MeshLambertMaterial({ vertexColors: true }), { snow: 1, cap: 1, paint: 1 }); // white pieces that take the colour of the season's grass
    H0 = H;
    shoreWall = (x) => H.shoreAt(x, H.beachW(x)) + 0.25;
    tex.value = ripples();
    yield;
    const v3 = (c) => ({ value: col(c) });
    su = W.su = {
      ...U,
      uSea: tex,
      uMask: W.gu.uMask,
      uDeep: v3('#3f9fb8'),
      uMid: v3('#4fc0c8'),
      uShal: v3('#8fe0dc'),
      uFoam: v3('#ffffff'),
      uFogC: v3('#cfeefb'),
      uSkyC: v3('#cfeefb'),
      uGlC: v3('#ffffff'),
      uSunV: { value: new THREE.Vector3(-0.3, 0.4, -1) },
      uOom: { value: new THREE.Vector4(-7, -33, 4.6, 0) },
      uRock: { value: ROCKS.map(([x, z, r]) => new THREE.Vector4(x, z, r, 0)) },
      uBuoy: {
        value: [...BOATS.slice(0, 4).map((b, i) => [b[0], b[1], i > 1 ? 1 : 0.8]), [30, -36.5, 0.9], [-6.3, -28.6, 0]].map((a) => new THREE.Vector4(a[0], a[1], a[2], 0)),
      },
      uHull: { value: BOATS.slice(0, 4).map((b) => new THREE.Vector4(b[0], b[1], Math.sin(b[2]), Math.cos(b[2]))) },
      uQuay: { value: new THREE.Vector4(W.QUAY.x, W.QUAY.z, W.QUAY.w / 2, W.QUAY.d / 2) },
      uGlit: { value: 1 },
      uRain: { value: 0 },
      uNight: { value: 0 },
      uPx: { value: 500 },
    };
    W.gu.uSea = tex;
    W.gu.uSeaT = su.uShal;
    W.gu.uSeaSky = su.uSkyC;
    W.gu.uNight = su.uNight;
    // the sea: rows that follow the shore, close together at the edge and wide apart far out
    const rows = [2.4, 1.7, 1.1, 0.6, 0.2, -0.3, -1, -3.2, -8, -12, -17, -24, -34, -48, -66, -90, -130],
      xs = [];
    for (let x = -44; x <= 82; x++) xs.push(x);
    xs.unshift(-150, -110, -80, -60, -50);
    xs.push(88, 98, 118, 148, 188);
    const V = [],
      I = [];
    xs.forEach((x, i) => {
      const c = clamp(x, -44, 82),
        s = (H.shoreZ(c + 0.1) - H.shoreZ(c - 0.1)) * 5,
        n = Math.sqrt(1 + s * s);
      rows.forEach((d, j) => {
        const z = H.shoreZ(c) + d * n;
        V.push(x, d > -0.5 ? Math.max(0.03, H.height(x, z) + 0.06) : 0.03, z);
        if (i && j) {
          const a = i * rows.length + j;
          I.push(a, a - rows.length - 1, a - 1, a, a - rows.length, a - rows.length - 1);
        }
      });
    });
    const sea = mesh(V, I, mat(H.GLSL));
    sea.material.side = THREE.DoubleSide;
    // pond and stream; aF: place along the water, how fast it runs, how white it falls
    const [px, pz] = W.POND,
      PV = [px, 0.72, pz],
      PF = [px, pz, 0, 0],
      PI_ = [];
    for (let i = 0; i <= 30; i++) {
      const a = (i / 30) * TAU;
      PV.push(px + Math.cos(a) * 5.4, 0.72, pz + Math.sin(a) * 5.4);
      PF.push(px + Math.cos(a) * 5.4, pz + Math.sin(a) * 5.4, 0, 0);
      if (i) PI_.push(0, i + 1, i);
    }
    const L = [];
    W.flow = []; // where the stream runs and how high it stands: [x, z, y]
    W.STREAM.forEach((p, i) => {
      if (i) {
        const a = W.STREAM[i - 1],
          n = Math.ceil(Math.hypot(p[0] - a[0], p[1] - a[1]) / 0.45);
        for (let j = 0; j < n; j++) L.push([lerp(a[0], p[0], j / n), lerp(a[1], p[1], j / n)]);
      }
    });
    L.push(W.STREAM[W.STREAM.length - 1]);
    let lv = 0.72,
      run = 0;
    L.forEach(([x, z], i) => {
      const a = L[Math.max(0, i - 2)],
        b = L[Math.min(L.length - 1, i + 2)],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]),
        nx = (-(b[1] - a[1]) / l) * 1.25,
        nz = ((b[0] - a[0]) / l) * 1.25,
        old = lv,
        o = PV.length / 3;
      lv = Math.min(lv, Math.max(0.045, H.height(x, z) - 0.09)); // never uphill
      if (i) run += Math.hypot(x - L[i - 1][0], z - L[i - 1][1]);
      const fall = smooth(0.12, 0.5, (old - lv) / 0.45),
        sp = smooth(0, 1.5, run);
      W.flow.push([x, z, lv]);
      PV.push(x + nx, lv, z + nz, x - nx, lv, z - nz);
      PF.push(-1.25, run, sp, fall, 1.25, run, sp, fall);
      if (i) PI_.push(o - 2, o - 1, o, o - 1, o + 1, o);
    });
    mesh(PV, PI_, mat(H.GLSL, 1), PF);
    yield;
    lively();
    yield;
    lanterns(W.shoreD);
    buildPrints();
    yield;
    props(H);
    headland();
  };
  // the sea's own colours by season: shallow, middle, deep
  const TINT = [
    ['#a5ecdc', '#3fb9b9', '#1f7f9e'],
    ['#b9e8ee', '#6bb3cc', '#38779f'],
    ['#aef2de', '#4fc6c6', '#2790b8'],
    ['#9df5e2', '#2cc4cc', '#0f84bd'],
  ];
  const env = (season, weather, { gold, night }, dull, sky) => {
    const T = TINT[season],
      mix = (o, day, g, n, k = 1) => o.value.set(day).lerp(DULL, dull * 0.45).lerp(tmp.set(g), gold * k).lerp(tmp.set(n), night);
    mix(su.uShal, T[0], '#ffcfb4', '#5a8fc2', 0.34);
    mix(su.uMid, T[1], '#8d9fb4', '#2f64a4', 0.55);
    mix(su.uDeep, T[2], '#4d6a9c', '#182f70', 0.6);
    su.uSkyC.value.copy(sky.m.value).lerp(sky.b.value, 0.5);
    su.uSunV.value.copy(sky.sunD.value);
    su.uSunV.value.y = Math.max(su.uSunV.value.y, 0.2); // the path of light lies on the near water even when the sun is almost down
    su.uRain.value = weather === 'rain' ? 1 : 0;
    su.uNight.value = night;
    su.uGlit.value = lerp(1, 1.15, Math.max(gold, night)) * (1 - dull * 0.85);
    if (W.summer) W.summer.visible = season === 3 && weather !== 'rain';
  };
  const DULL = col('#8fa9b4'),
    tmp = new THREE.Color();
  return { LEAPS, build, env, oom, pose, tread, groundHead, groundBody };
})();
