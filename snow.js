/* Footprints in the snow: yours, wherever you walk in winter, and the cat's paws that Hush leaves beside the cocoon.
   One flat mesh that darkens the snow under it, so it is right by day and by lamplight. It is only there in winter. */
const Snow = (() => {
  const N = 64, // your last steps
    PAWS = 13,
    STRIDE = 0.4,
    AWAY = 45; // seconds until the wind has filled a print
  let mesh = null,
    P = null, // place and turn
    Q = null, // which step it was, when, and how steep the ground is
    n = 0,
    lx = 0,
    lz = 0,
    left = 1,
    paws = false;
  const u = { uBend: U.uBend, uFocus: U.uFocus, uN: { value: 0 }, uT: { value: 0 } };
  let T = 0;
  function set(i, x, z, ry, k, born) {
    const y = World.y(x, z);
    P.setXYZW(i, x, y + 0.025, z, ry);
    Q.setXYZW(i, k, born, (World.y(x + 0.12, z) - World.y(x - 0.12, z)) / 0.24, (World.y(x, z + 0.12) - World.y(x, z - 0.12)) / 0.24);
    P.needsUpdate = Q.needsUpdate = true;
  }
  function build() {
    const g = new THREE.InstancedBufferGeometry(),
      a = new THREE.PlaneGeometry(1, 1);
    g.setAttribute('position', a.attributes.position);
    g.setIndex(a.index);
    g.setAttribute('aP', (P = new THREE.InstancedBufferAttribute(new Float32Array((N + PAWS) * 4), 4)));
    g.setAttribute('aQ', (Q = new THREE.InstancedBufferAttribute(new Float32Array((N + PAWS) * 4).fill(-1e6), 4)));
    g.instanceCount = N + PAWS;
    mesh = new THREE.Mesh(
      g,
      new THREE.ShaderMaterial({
        uniforms: u,
        transparent: true,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.MultiplyBlending,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -8,
        vertexShader: `uniform vec3 uFocus;uniform float uBend,uN,uT;attribute vec4 aP,aQ;varying vec2 q;varying float a,paw;
void main(){paw=step(aQ.x,-.5);a=paw>.5?step(-1.5,aQ.x):(1.-smoothstep(${(N * 0.6).toFixed(1)},${N}.,uN-aQ.x))*(1.-smoothstep(${(AWAY * 0.5).toFixed(1)},${AWAY}.,uT-aQ.y));
q=position.xy*2.;vec2 l=position.xy*mix(vec2(.23,.33),vec2(.2,.2),paw)*step(.01,a);float s=sin(aP.w),c=cos(aP.w);
vec3 p=aP.xyz;vec2 d=vec2(l.x*c+l.y*s,-l.x*s+l.y*c);p+=vec3(d.x,dot(d,aQ.zw),d.y);vec2 e=p.xz-uFocus.xz;p.y-=dot(e,e)*uBend;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
        // a sole and a heel; or a pad and four toes
        fragmentShader: `varying vec2 q;varying float a,paw;
float o(vec2 c,vec2 r){return 1.-smoothstep(.62,1.,length((q-c)/r));}
void main(){float k=paw>.5?max(o(vec2(0.,-.35),vec2(.52,.45)),max(max(o(vec2(-.68,.12),vec2(.24,.3)),o(vec2(.68,.12),vec2(.24,.3))),max(o(vec2(-.25,.55),vec2(.24,.32)),o(vec2(.25,.55),vec2(.24,.32))))):max(o(vec2(0.,.3),vec2(.72,.66)),o(vec2(0.,-.56),vec2(.55,.4)));
gl_FragColor=vec4(mix(vec3(1.),vec3(.7,.79,.92),k*a),1.);}`,
      }),
    );
    mesh.frustumCulled = false;
    World.scene.add(mesh);
  }
  // is there snow under these feet? Not on planks, bridges, the quay, wet sand and swept stone
  const lies = (x, z) => Cafe.floor(x, z) == null && Math.abs(World.y(x, z) - World.height(x, z)) < 0.02 && World.shoreD(x, z) > 3 && World.pondD(x, z) > 0.1 && Math.abs(World.y(x + 0.15, z) - World.y(x - 0.15, z)) + Math.abs(World.y(x, z + 0.15) - World.y(x, z - 0.15)) < 0.2;
  // a winding trail past the cocoon
  function trail(on) {
    paws = on;
    for (let i = 0; i < PAWS; i++) {
      const k = i / (PAWS - 1),
        x = -28.6 + k * 4.2,
        z = -19.9 + Math.sin(k * 5) * 0.55,
        ry = Math.atan2(4.2, Math.cos(k * 5) * 2.75),
        s = i % 2 ? 0.09 : -0.09;
      set(N + i, x + Math.cos(ry) * s, z - Math.sin(ry) * s, ry, on && lies(x, z) ? -1 : -9, 0);
    }
  }
  // once a frame. you: where you stand; hush: is the cocoon there
  function tick(you, winter, hush, dt) {
    if (mesh) mesh.visible = winter;
    if (!winter) return;
    if (!mesh) build();
    u.uT.value = T += dt;
    if (paws !== hush) trail(hush);
    const dx = you.x - lx,
      dz = you.z - lz,
      d = Math.hypot(dx, dz);
    if (d < STRIDE) return;
    lx = you.x;
    lz = you.z;
    if (d > 1.5) return; // carried off to another place
    left = -left;
    const ry = Math.atan2(dx, dz),
      x = lx + Math.cos(ry) * 0.1 * left,
      z = lz - Math.sin(ry) * 0.1 * left;
    if (Math.abs(x) > 90 || !lies(x, z)) return;
    set(n % N, x, z, ry, n, T);
    u.uN.value = ++n;
  }
  return {
    tick,
    get state() {
      return { n, mesh, u };
    },
  };
})();
