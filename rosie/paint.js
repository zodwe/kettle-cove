// Hand-painted surfaces: two small tiling textures made once at start, and the shader lines that lay them on the ground and on every object.
const Paint = (() => {
  // smooth noise that repeats after one tile; fx, fy = blobs across and down
  const noise = (n, fx, fy, seed) => {
    const r = rng(seed),
      L = Float32Array.from({ length: fx * fy }, r),
      o = new Float32Array(n * n),
      fade = (t) => t * t * (3 - 2 * t);
    for (let y = 0; y < n; y++) {
      const v = (y / n) * fy,
        b = v | 0,
        t = fade(v - b),
        r0 = b * fx,
        r1 = ((b + 1) % fy) * fx;
      for (let x = 0; x < n; x++) {
        const u = (x / n) * fx,
          a = u | 0,
          c = (a + 1) % fx,
          s = fade(u - a);
        o[y * n + x] = (L[r0 + a] * (1 - s) + L[r0 + c] * s) * (1 - t) + (L[r1 + a] * (1 - s) + L[r1 + c] * s) * t;
      }
    }
    return o;
  };
  // draw in greys on a tile whose edges meet; stamp(x, y, pad, draw) repeats a mark across the seams
  const grey = (n, base, fn) => {
    const c = document.createElement('canvas');
    c.width = c.height = n;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.fillStyle = `rgb(${base},${base},${base})`;
    g.fillRect(0, 0, n, n);
    g.lineCap = g.lineJoin = 'round';
    fn(g, (x, y, pad, draw) => {
      for (const a of [-n, 0, n])
        for (const b of [-n, 0, n])
          if (x + a > -pad && x + a < n + pad && y + b > -pad && y + b < n + pad) {
            g.save();
            g.translate(x + a, y + b);
            draw();
            g.restore();
          }
    });
    const d = g.getImageData(0, 0, n, n).data,
      o = new Uint8Array(n * n);
    for (let i = 0; i < o.length; i++) o[i] = d[i * 4];
    return o;
  };
  const tex = (d, n, an) => {
    const t = new THREE.DataTexture(d, n, n);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.magFilter = THREE.LinearFilter;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.generateMipmaps = true;
    t.anisotropy = an;
    t.needsUpdate = true;
    return t;
  };
  const byte = (x) => clamp(Math.round(x * 255), 0, 255);
  const ink = (v, a = 1) => `rgba(${v},${v},${v},${a})`;
  // soft brush dabs, light and dark, as gouache leaves them
  const dabs = (g, stamp, r, n, count, len, wid, a, lean) => {
    for (let i = 0; i < count; i++) {
      const l = len * (0.6 + r() * 0.8),
        w = wid * (0.6 + r() * 0.8),
        turn = lean + (r() - 0.5) * 1.1,
        v = r() < 0.5 ? 40 : 216;
      stamp(r() * n, r() * n, l + w, () => {
        g.rotate(turn);
        g.fillStyle = ink(v, a);
        for (const k of [1, 0.72]) {
          g.beginPath();
          g.ellipse(0, 0, l * k, w * k, 0, 0, TAU);
          g.fill();
        }
      });
    }
  };

  /* objects: R brushwork, G wood grain running along u, B fine speckle */
  U.uPaint = {
    value: (() => {
      const n = 256,
        r = rng(5),
        br = grey(n, 128, (g, st) => dabs(g, st, r, n, 170, 26, 11, 0.1, 0.5)),
        big = noise(n, 4, 4, 1),
        warp = noise(n, 3, 5, 2),
        fine = noise(n, 5, 64, 3),
        knots = noise(n, 3, 9, 4),
        s1 = noise(n, 64, 64, 6),
        s2 = noise(n, 128, 128, 7),
        d = new Uint8Array(n * n * 4);
      for (let i = 0; i < n * n; i++) {
        const y = ((i / n) | 0) / n,
          line = 0.5 + 0.5 * Math.sin(TAU * (y * 7 + warp[i] * 2.2)); // slow wavy rings
        d[i * 4] = byte(0.5 + (br[i] / 255 - 0.5) * 1.1 + (big[i] - 0.5) * 0.5);
        d[i * 4 + 1] = byte(0.5 + (line ** 3 - 0.32) * -0.5 + (fine[i] - 0.5) * 0.34 + (knots[i] - 0.5) * 0.4);
        d[i * 4 + 2] = byte(0.5 + (s1[i] - 0.5) * 0.7 + (s2[i] - 0.5) * 0.5);
        d[i * 4 + 3] = 255;
      }
      return tex(d, n, 2);
    })(),
  };
  // fine detail is laid on the side it faces, so it never smears round a curve
  const SIDE = 'vec3 fn=abs(cross(dFdx(vT.xyz),dFdy(vT.xyz)));vec2 s=fn.z>fn.x&&fn.z>fn.y?vT.xy:fn.y>fn.x?vT.xz:vT.zy;';
  // One kind per piece, in the attribute aT.w: 1 bare, 2 painted, 3 wood, 4 stone. xyz is the place on the piece itself (x along its length), so moving parts carry their paint.
  const objects = (o) =>
    o.paint === 'felt'
      ? `{ float near=smoothstep(22.,7.,1./gl_FragCoord.w); vec2 q=vT.xy+vT.z*vec2(.62,.47); ${SIDE}
      float g=(texture2D(uPaint,q*.55).r-.5)*.16+(texture2D(uPaint,s*2.1).b-.5)*.2*near; if(vT.w>4.5&&vT.w<5.5){ // cloth: a plain weave, seen from close by only
        vec2 th=s*314.; float seen=smoothstep(1.6,.5,max(fwidth(th.x),fwidth(th.y))); g=g*.6+(sin(th.x)*sin(th.y)*.075+sin(th.x+th.y)*.03)*seen; }
      diffuseColor.rgb*=1.+g*vec3(1.05,1.,.9)*step(1.5,vT.w)*step(vT.w,5.5); }`
      : `float pt=0.; if(vT.w>1.5){ float near=smoothstep(34.,9.,1./gl_FragCoord.w),wd=step(2.5,vT.w)*step(vT.w,3.5),st=step(3.5,vT.w); vec2 q=vT.xy+vT.z*vec2(.62,.47),l=vec2(vT.x,vT.y+vT.z); ${SIDE}
      vec3 a=texture2D(uPaint,mix(q*.21,l*vec2(.2,.62),wd)).rgb-.5,b=texture2D(uPaint,mix(s*.83+.3,l*vec2(.55,1.9)+.4,wd)).rgb-.5;
      pt=a.r; float g=mix(a.r*.46+b.r*.24*near,a.g*.5+b.g*.34*near,wd)+st*(a.r*.16+b.b*.42*near); diffuseColor.rgb*=1.+g*vec3(1.12,1.,.8); }`;

  /* ground: R grass brushwork and tufts, G sand ripples and pebbles, B cobbles, A what the season drops */
  const G = 512,
    gd = new Uint8Array(G * G * 4);
  let gt;
  const ground = function* () {
    const r = rng(11),
      grass = grey(G, 128, (g, st) => {
        dabs(g, st, r, G, 230, 34, 13, 0.07, -1.2);
        dabs(g, st, r, G, 420, 11, 3.2, 0.13, -1.45);
        for (let i = 0; i < 74; i++) {
          // tufts: a small fan of blades with a shadow at the foot
          const s = 9 + r() * 9,
            a = r() * 0.5 - 0.25,
            v = i % 3 ? 205 : 236;
          st(r() * G, r() * G, 30, () => {
            g.rotate(a);
            g.fillStyle = ink(40, 0.2);
            g.beginPath();
            g.ellipse(0, 1, s * 0.75, s * 0.3, 0, 0, TAU);
            g.fill();
            g.strokeStyle = ink(v, 0.62);
            g.lineWidth = 3.4;
            for (const k of [-0.62, -0.1, 0.5]) {
              g.beginPath();
              g.moveTo(k * s * 0.3, 0);
              g.quadraticCurveTo(k * s * 0.4, -s * 0.7, k * s * 1.2, -s * (1.25 - Math.abs(k) * 0.5));
              g.stroke();
            }
          });
        }
      });
    yield;
    const warp = noise(G, 4, 3, 21),
      soft = noise(G, 7, 9, 22),
      grain = noise(G, 256, 256, 23);
    yield;
    const stones = grey(G, 128, (g, st) => {
        for (let i = 0; i < 95; i++) {
          const s = 1.6 + r() ** 3 * 5,
            v = r() < 0.6 ? 60 : 225,
            a = r() * 3;
          st(r() * G, r() * G, 12, () => {
            g.rotate(a);
            g.fillStyle = ink(50, 0.35);
            g.beginPath();
            g.ellipse(1, 1.4, s * 1.15, s * 0.85, 0, 0, TAU);
            g.fill();
            g.fillStyle = ink(v);
            g.beginPath();
            g.ellipse(0, 0, s, s * 0.75, 0, 0, TAU);
            g.fill();
          });
        }
      });
    yield;
    // cobbles: the two nearest of a jittered grid of centres give a rounded stone with a soft gap
    const K = 13,
      cx = [],
      cy = [],
      cv = [];
    for (let i = 0; i < K * K; i++) {
      cx.push(0.5 + (r() - 0.5) * 0.62 + ((i / K) | 0) % 2 * 0.5 - 0.25);
      cy.push(0.5 + (r() - 0.5) * 0.5);
      cv.push(r());
    }
    for (let j = 0, k = 0; j < G; j++) {
      if (j % 48 === 47) yield;
      for (let i = 0; i < G; i++, k++) {
        const u = (i / G) * K,
          v = (j / G) * K,
          a = u | 0,
          b = v | 0;
        let d1 = 9,
          d2 = 9,
          id = 0;
        for (let y = -1; y < 2; y++)
          for (let x = -1; x < 2; x++) {
            const c = ((b + y + K) % K) * K + ((a + x + K) % K),
              dx = a + x + cx[c] - u,
              dy = (b + y + cy[c] - v) * 1.15,
              d = dx * dx + dy * dy;
            if (d < d1) {
              d2 = d1;
              d1 = d;
              id = c;
            } else if (d < d2) d2 = d;
          }
        d1 = Math.sqrt(d1);
        const gap = smooth(0.05, 0.24, Math.sqrt(d2) - d1) * smooth(0.66, 0.5, d1),
          rip = Math.sin(TAU * ((j / G) * 9 + warp[k] * 2.4)) * smooth(0.3, 0.7, soft[k]);
        gd[k * 4] = grass[k];
        gd[k * 4 + 1] = byte(0.5 + rip * 0.2 + (soft[k] - 0.5) * 0.16 + (grain[k] - 0.5) * 0.14 + (stones[k] / 255 - 0.5) * 0.9);
        gd[k * 4 + 2] = byte(gap * (0.5 + cv[id] * 0.36 + (0.4 - d1) * 0.22 + (soft[k] - 0.5) * 0.12));
      }
    }
    return (gt = tex(gd, G, 4));
  };
  // autumn leaves, bare snow, petals, clover. Each mark has its own grey, which picks its colour and when it shows.
  const drops = {};
  const FALL = [
    ['#c8482a', '#f7b83c', 1],
    ['#ffffff', '#ffffff', 0],
    ['#ffaac4', '#fff0f4', 1],
    ['#62b956', '#eaf6cc', 0.8],
  ];
  const fall = (season) => {
    const r = rng(40 + season),
      put = (drops[season] ||= grey(G, 0, (g, st) => {
        if (season === 1) return;
        for (let i = 0; i < [150, 0, 230, 120][season]; i++) {
          const v = 120 + ((r() * 135) | 0),
            a = r() * TAU,
            s = [11.5, 0, 6, 6][season] * (0.75 + r() * 0.6);
          st(r() * G, r() * G, 26, () => {
            g.rotate(a);
            g.fillStyle = ink(v);
            g.beginPath();
            if (season === 0) {
              g.moveTo(-s, 0);
              g.quadraticCurveTo(-s * 0.1, -s * 0.95, s * 1.15, 0);
              g.quadraticCurveTo(-s * 0.1, s * 0.95, -s, 0);
            } else if (season === 2) g.ellipse(0, 0, s, s * 0.66, 0, 0, TAU);
            else
              for (let q = 0; q < 3; q++) {
                g.moveTo(Math.cos(q * 2.1) * s + s, Math.sin(q * 2.1) * s);
                g.arc(Math.cos(q * 2.1) * s, Math.sin(q * 2.1) * s, s * 0.86, 0, TAU);
              }
            g.fill();
          });
        }
      }));
    for (let i = 0; i < put.length; i++) gd[i * 4 + 3] = put[i];
    gt.needsUpdate = true;
    const [a, b, k] = FALL[season];
    groundU.uFallA.value.set(a);
    groundU.uFallB.value.set(b);
    groundU.uFall.value = k;
  };
  const groundU = { uFallA: { value: col('#ffffff') }, uFallB: { value: col('#ffffff') }, uFall: { value: 0 } };
  // mask: R grass over sand, G path, B pond, A how near a tree is
  const groundHead = 'uniform sampler2D uMask,uDet;uniform vec3 uG1,uG2,uSand,uPath,uFallA,uFallB;uniform float uWet,uFall;';
  const groundBody = `
      vec4 m4=texture2D(uMask,(p-vec2(-50.,-62.))/vec2(140.625,100.)); vec3 mk=(m4.rgb-.502)*6.07; float tree=m4.a;
      vec4 far=texture2D(uDet,mat2(.8,.6,-.6,.8)*p*.043+.3)-vec4(.5,.5,0.,0.);
      float near=smoothstep(40.,12.,1./gl_FragCoord.w),d=shoreD(p);
      // the close-up picture lies in two ways, one mirrored; which of them shows changes from place to place, so no tile is seen to repeat
      float two=smoothstep(-.35,.35,sin(p.x*.43+sin(p.y*.31+2.)*1.9)+sin(p.y*.53-p.x*.19)+far.r*2.5),seam=4.*two*(1.-two);
      vec4 dt=mix(texture2D(uDet,p*.19),texture2D(uDet,vec2(.41-p.x*.173,p.y*.173+.23)),two)-vec4(.5,.5,0.,0.);
      float n=.5+.5*sin(p.x*.31+sin(p.y*.23)*2.)*sin(p.y*.27+1.7), n2=.5+.5*sin(p.x*.17-p.y*.21+sin(p.x*.41)*1.3); n+=far.r*1.1;
      // sand: wind ripples, a line of washed-up pebbles, a dark wet edge
      float dry=smoothstep(1.6,2.6,d); vec3 sand=uSand*(1.+far.r*.12)*(1.+dt.g*mix(.16,.56,dry)*near);
      float wash=d+.3*sin(p.x*.7)+.16*sin(p.x*1.9+1.)+far.r*.5; sand*=1.-.1*smoothstep(.34,.0,abs(wash-2.5))*(.4+near*step(.52,dt.g+.5)); // wet sand and the sea bed: sea.js
      // grass: big soft patches with brushed edges, cooler under trees, tufts close by
      vec3 gr=mix(uG1,uG2,smoothstep(.3,.72,n)*1.12); gr=mix(gr,uG1*vec3(1.12,1.05,.8),smoothstep(.6,.78,n2+far.r*1.2)*.75);
      gr*=(1.+dt.r*(.16+.42*near))*(1.+far.r*.14); gr*=mix(vec3(1.),vec3(.8,.87,.9),smoothstep(.35,1.,tree)*(1.-uSnow*.5));
      vec3 crust=mix(vec3(.7,.79,.92),vec3(.885,.925,.97),smoothstep(-.17,.1,far.r+dt.g*.35*near+(n2-.5)*.3)); gr=mix(gr,crust*(1.+dt.r*.1*near),uSnow*.96*(1.-smoothstep(.16,.3,dt.r+tree*.12)*near*.35));
      float eg=smoothstep(-.06,.06,mk.r+dt.r*.5*near); vec3 c=mix(sand,gr,eg); c=mix(c,uG2*.62,(1.-uSnow)*smoothstep(-.2,-.04,mk.r+dt.r*.5*near)*(1.-eg)*.7);
      // paths: packed earth, cobbles where feet have not worn them away, grass creeping over the rim
      float pe=mk.g-dt.r*1.05*near+far.r*.4,pt=smoothstep(-.05,.07,pe)*eg,laid=smoothstep(.1,.42,pe+far.r*.7+(n2-.5)*.5-seam*.25),cob=smoothstep(.12,.36,dt.b)*laid;
      float rim=smoothstep(.55,.08,pe),moss=(1.-uSnow)*clamp(rim*1.1+smoothstep(.2,.8,tree)+smoothstep(.03,.16,far.r)*.6,0.,1.);
      vec3 pc=uPath*(vec3(.87,.85,.82)+dt.g*.32*near+far.r*.22); pc*=1.-.16*laid*(1.-smoothstep(.0,.2,dt.b))*near; // earth between the stones lies lower
      pc=mix(pc,mix(uG2,vec3(.2,.36,.08),.6),moss*(1.-smoothstep(.1,.46,dt.b))*mix(.3,.8,laid)*(.35+.65*near)); // and moss grows there
      pc=mix(pc,uPath*mix(vec3(.86,.87,.95),vec3(1.24,1.2,1.13),smoothstep(.45,.9,dt.b))*(1.+far.r*.12+dt.r*.22*near),cob*(.35+.6*near));
      pc=mix(pc,vec3(.79,.81,.87)*(1.+(dt.b-.4)*.3*near),uSnow*(.6+uFresh*.34*(1.-.55*smoothstep(.25,1.1,pe+far.r*.8)))); // new snow covers the stones, thinnest where people walk
      c=mix(c,c*vec3(.84,.86,.84),smoothstep(-.34,0.,pe)*eg*(1.-pt)); c=mix(c,pc,pt);
      { // little stones kicked to the side of the lanes, each with a shadow at its foot
        vec2 q=p*2.6+far.rg*.6,ic=floor(q),h=fract(sin(vec2(dot(ic,vec2(12.9,78.2)),dot(ic,vec2(39.3,11.1))))*43758.5); vec2 o=fract(q)-.5-(h-.5)*.45; o.x*=.72+h.y*.2; float R=.09+.13*h.x*h.x,l=length(o);
        float on=step(.42,fract(h.x*7.+h.y*3.))*smoothstep(-.5,-.2,pe)*smoothstep(.3,.05,pe)*eg*near*(1.-uSnow*.85); c*=1.-.3*on*smoothstep(R*1.55,R*.8,length(o-vec2(.03,.05)));
        c=mix(c,mix(vec3(.4,.38,.38),vec3(.74,.68,.6),h.y)*(1.12-.9*o.y),on*smoothstep(R,R*.8,l)); }
      // fallen leaves, petals or clover: thick under trees, in drifts elsewhere, thin on paths
      float heap=clamp(tree*.95+smoothstep(.5,.95,n2+far.r)*.34+smoothstep(-.5,-.05,pe)*smoothstep(.35,.0,pe)*.16-pt*.22,0.,.92)*uFall,lf=smoothstep(1.02-heap,1.08-heap,dt.a)*step(.05,heap)*eg*near;
      c=mix(c,mix(uFallA,uFallB,clamp((dt.a-.45)*1.9,0.,1.))*(.9+far.r*.3),lf*.9);
      float pd=smoothstep(-.24,-.1,mk.b+dt.r*.4*near)*smoothstep(-.3,-.1,mk.b); c=mix(c,uSand*mix(.8,.56,smoothstep(-.2,.5,mk.b))*(1.+dt.g*.9*near),pd);
      float st=1.-smoothstep(.62,.8,normalize(vWN).y+dt.r*.16); vec3 rock=mix(vec3(.62,.52,.47),vec3(.78,.69,.6),smoothstep(.2,.8,.5+.5*sin(vWP.y*5.+sin(p.x*1.3)*1.4+sin(p.y*1.1)+far.r*3.)))*(1.+dt.r*.3); c=mix(c,rock,st*step(.1,d)*smoothstep(-1.1,-1.7,mk.b));
      diffuseColor.rgb=c*(1.-uWet*.22);`;
  return { objects, ground, fall, groundU, groundHead, groundBody };
})();
