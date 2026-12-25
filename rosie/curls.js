/* The last steam over a pan knows what was in it: when a hot dish leaves its ring, the steam gathers into the shape of it, hangs there for a moment and blows away.
   One flat cloud, made from the dish's own portrait (Pics), and only drawn while it is there. */
const Curls = (() => {
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches,
    N = 128,
    LAST = 2.7, // seconds
    REST = 5, // and then the next one may
    clouds = new Map(); // dish: its picture in steam
  let mesh = null,
    t = LAST,
    rest = 0;
  // white all over; the lighter a part of the dish, the thicker the steam
  function cloud(pic) {
    const c = document.createElement('canvas');
    c.width = c.height = N;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.filter = 'blur(1px)';
    g.drawImage(pic, 14, 14, N - 28, N - 28);
    const d = g.getImageData(0, 0, N, N),
      q = d.data;
    for (let i = 0; i < q.length; i += 4) {
      const l = (q[i] * 0.3 + q[i + 1] * 0.59 + q[i + 2] * 0.11) / 255;
      q[i + 3] *= 0.3 + 0.7 * smooth(0.15, 0.85, l);
      q[i] = q[i + 1] = q[i + 2] = 255;
    }
    g.putImageData(d, 0, 0);
    const x = new THREE.CanvasTexture(c);
    x.generateMipmaps = false;
    x.minFilter = THREE.LinearFilter;
    return x;
  }
  function make() {
    mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.ShaderMaterial({
        uniforms: { uFocus: U.uFocus, uBend: U.uBend, map: { value: null }, u: { value: 0 }, seed: { value: 0 } },
        transparent: true,
        depthWrite: false,
        vertexShader: `uniform vec3 uFocus;uniform float uBend,u;varying vec2 v;void main(){v=uv;vec4 w=modelMatrix*vec4(0.,0.,0.,1.);vec2 d=w.xz-uFocus.xz;w.y-=dot(d,d)*uBend;vec4 m=viewMatrix*w;float s=length(modelMatrix[0].xyz);m.xy+=position.xy*s*vec2(1.,1.+.35*smoothstep(.6,1.,u));gl_Position=projectionMatrix*m;}`,
        // it comes up out of curls, stands still, and is pulled apart from the top
        fragmentShader: `uniform sampler2D map;uniform float u,seed;varying vec2 v;void main(){
    float loose=1.-smoothstep(.0,.36,u)+smoothstep(.58,1.,u)*(.35+.9*v.y);
    vec2 p=v;p.x+=(sin(v.y*9.+seed-u*9.)*.11+sin(v.y*21.-u*15.)*.035)*loose+sin(v.y*7.-u*14.)*.008;p.y+=sin(v.x*8.+seed+u*6.)*.07*loose;
    float a=texture2D(map,clamp(p,0.,1.)).a;
    vec2 e=smoothstep(vec2(0.),vec2(.1),v)*smoothstep(vec2(0.),vec2(.1),1.-v);
    gl_FragColor=vec4(1.,.985,.95,a*e.x*e.y*.86*smoothstep(.0,.22,u)*(1.-smoothstep(.66,1.,u)));
    #include <colorspace_fragment>
    }`,
      }),
    );
    mesh.renderOrder = 6;
    mesh.userData.near = 1;
    mesh.visible = false;
    World.scene.add(mesh);
  }
  return {
    // over a pan that has just been emptied
    rise(dish, x, y, z) {
      if (calm || t < LAST || rest > 0) return;
      Pics.when('food', dish, document.body, (pic, late) => {
        if (late || t < LAST) return; // too late: the moment is over
        if (!mesh) make();
        if (!clouds.has(dish)) {
          if (clouds.size > 11) {
            const [k, x] = clouds.entries().next().value;
            x.dispose();
            clouds.delete(k);
          }
          clouds.set(dish, cloud(pic));
        }
        const q = mesh.material.uniforms;
        q.map.value = clouds.get(dish);
        q.seed.value = Math.random() * 6;
        mesh.position.set(x, y, z);
        t = 0;
        rest = LAST + REST;
      });
    },
    tick(dt) {
      if (rest > 0) rest -= dt;
      if (!mesh) return;
      mesh.visible = t < LAST;
      if (!mesh.visible) return;
      t += dt;
      const u = Math.min(1, t / LAST);
      mesh.material.uniforms.u.value = u;
      mesh.position.y += dt * (0.16 + 0.3 * u * u);
      mesh.scale.setScalar(0.95 * (0.72 + 0.28 * smooth(0, 0.3, u)));
    },
    get mesh() {
      return mesh;
    },
  };
})();
