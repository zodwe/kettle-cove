// What stands in your own house and nowhere else (HOMEWARE in data.js): beds with a blanket that really lies over you, the wardrobe,
// the hearth and so on. They join the pieces of decor.js, so nest.js and decorate.js treat them all alike. Origin: middle of the foot, face to +z.
const Homeware = (() => {
  const { low } = Houses.parts,
    { rod } = Wear,
    { dot, ball, books, legs, pot } = Decor.tools,
    WOOD = '#a9714f',
    DARK = '#7d5040',
    PALE = '#e0b588',
    CREAM = '#fff3dc',
    GOLD = '#f0bd4e',
    FLAT = [Math.PI / 2, 0, 0];

  /* ---------- the blanket ---------- */
  // Lying: your feet are at z = FEET, your head towards -z. Everything here is measured in the bed's own space.
  const FEET = 0.74,
    TOP = 0.632, // the cloth on the mattress
    END = 1.0, // its foot end
    LONG = 1.52,
    HALF = 0.99,
    EDGE = 0.7, // where it bends down the side
    ROLL = 0.042,
    NX = 26,
    NZ = 34,
    MADE = 1.36, // how much of it lies flat before it folds back: the made bed, somebody in it, thrown open
    COVER = 1.07,
    OPEN = 0.7;
  const line = (P) => (z) => {
    if (z <= P[0][0]) return P[0][1];
    for (let i = 1; i < P.length; i++) if (z < P[i][0]) return lerp(P[i - 1][1], P[i][1], smooth(P[i - 1][0], P[i][0], z));
    return P.at(-1)[1];
  };
  const LYING = line([[-0.35, 0.3], [-0.05, 0.34], [0.15, 0.42], [0.36, 0.45], [0.56, 0.37], [0.7, 0.35], [0.82, 0.33], [0.96, 0.03], [1, 0]]),
    SITTING = line([[-0.1, 0.3], [0.2, 0.28], [0.45, 0.24], [0.62, 0.22], [0.78, 0]]);
  const patches = {};
  function cloth([a, b, c, d]) {
    return (patches[a] ||= canvasTex(256, 256, (g) => {
      const C = [a, b, c, a, d, b, c, a, d, a, b, c, d, a, c, b];
      for (let i = 0; i < 16; i++) {
        const x = (i % 4) * 64,
          y = ((i / 4) | 0) * 64;
        g.fillStyle = C[i];
        g.fillRect(x, y, 64, 64);
        g.fillStyle = 'rgba(255,255,255,.55)';
        if (i % 3 === 0) for (const [p, q] of [[20, 20], [44, 20], [32, 34], [20, 48], [44, 48]]) g.beginPath(), g.arc(x + p, y + q, 4.5, 0, 7), g.fill();
        if (i % 3 === 1) {
          for (let j = 0; j < 5; j++) g.beginPath(), g.arc(x + 32 + Math.cos(j * 1.257) * 10, y + 32 + Math.sin(j * 1.257) * 10, 7, 0, 7), g.fill();
          g.fillStyle = '#ffd98a';
          g.beginPath();
          g.arc(x + 32, y + 32, 6, 0, 7);
          g.fill();
        }
      }
      g.strokeStyle = 'rgba(90,60,70,.28)';
      g.lineWidth = 2;
      g.setLineDash([6, 5]);
      for (let i = 0; i <= 4; i++) g.strokeRect(i * 64 - 4, -4, 8, 300), g.strokeRect(-4, i * 64 - 4, 300, 8);
    }));
  }
  function quilt(colours, lining = CREAM) {
    const n = (NX + 1) * (NZ + 1),
      P = new Float32Array(n * 3),
      uv = new Float32Array(n * 2),
      ix = [],
      geo = new THREE.BufferGeometry(),
      o = { fold: MADE, lie: 0, sit: 0, air: 0 };
    for (let j = 0; j <= NZ; j++)
      for (let i = 0; i <= NX; i++) {
        const v = j * (NX + 1) + i;
        uv[v * 2] = (i / NX) * 1.25;
        uv[v * 2 + 1] = j / NZ;
        if (i < NX && j < NZ) ix.push(v, v + 1, v + NX + 1, v + 1, v + NX + 2, v + NX + 1);
      }
    geo.setAttribute('position', new THREE.BufferAttribute(P, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    geo.setIndex(ix);
    const map = cloth(colours);
    map.wrapS = map.wrapT = THREE.RepeatWrapping;
    const g = new THREE.Group();
    for (const [side, look] of [[THREE.FrontSide, { map }], [THREE.BackSide, { color: lining }]]) {
      const m = new THREE.Mesh(geo, patch(new THREE.MeshLambertMaterial({ ...look, side }), { soft: 1, rim: 0.3 }));
      m.castShadow = side === THREE.FrontSide;
      m.receiveShadow = true;
      m.frustumCulled = false;
      g.add(m);
    }
    // fold: how much lies flat. lie, sit: somebody is under it. air: it billows while it is pulled
    function set(q, t = 0) {
      Object.assign(o, q);
      const F = o.fold,
        breath = 1 + Math.sin(t * 1.7) * 0.07 * o.lie;
      for (let j = 0; j <= NZ; j++) {
        const d = (j / NZ) * LONG,
          past = d - F,
          a = clamp(past / ROLL, 0, Math.PI),
          z = END - Math.min(d, F) - Math.sin(a) * ROLL + Math.max(0, past - Math.PI * ROLL),
          up = (1 - Math.cos(a)) * ROLL,
          h = Math.max(LYING(z) * breath * o.lie, SITTING(z) * o.sit) + o.air * Math.sin(clamp(d / F, 0, 1) * Math.PI) * 0.2;
        for (let i = 0; i <= NX; i++) {
          const u = (i / NX) * 2 - 1,
            s = Math.abs(u) * HALF,
            bend = clamp((s - EDGE) / 0.08, 0, Math.PI / 2),
            x = Math.min(s, EDGE) + Math.sin(bend) * 0.08,
            y = -(1 - Math.cos(bend)) * 0.08 - Math.max(0, s - EDGE - 0.1257),
            wide = 1 - smooth(0.2, 0.68, s),
            v = (j * (NX + 1) + i) * 3,
            wave = Math.sin(d * 9 + u * 2) * 0.006 + Math.sin(u * 11 + d * 3) * 0.005 * (1 - wide * 0.5);
          P[v] = Math.sign(u) * (x + up * (bend / 1.571) * 0.7 + (y < -0.1 ? wave * 1.6 : 0));
          P[v + 1] = TOP + y + up * (1 - bend / 1.571) + h * wide + wave - smooth(0.1, 0, d) * 0.1 * (1 - bend / 1.571);
          P[v + 2] = z;
        }
      }
      geo.attributes.position.needsUpdate = true;
      geo.computeVertexNormals();
    }
    set({});
    return { g, set, o };
  }

  const RX = 0.78, // the toy railway's oval
    RZ = 0.45;

  /* ---------- the pieces ---------- */
  const mattress = (k, sheet = '#fffaf0', pillow = '#ffffff') => {
    k.lo(sheet, [0, 0.47, -0.03], 1.44, 0.26, 2.1, 0.12);
    ball(k, pillow, [0, 0.69, -0.76], [0.54, 0.13, 0.28]);
    ball(k, pillow, [0, 0.68, -0.8], [0.6, 0.09, 0.24]);
  };
  const BEDS = {
    hbed: ['#7fb7c0', '#fff3dc', '#ff9f8a', '#ffd98a'],
    hboat: ['#5b8fb8', '#ffffff', '#e8604f', '#a9d6d2'],
    hcanopy: ['#e88aa8', '#fff3dc', '#c79ad0', '#ffd3dc'],
    hmoon: ['#4f5da6', '#8a8fd0', '#ffe9b0', '#3f4b8c'],
    hwood: ['#86ad68', '#fff3dc', '#e58f62', '#c4d597'],
    hshell: ['#ffb7a8', '#fff6ea', '#8fcfcb', '#ffdcc9'],
  };
  Object.assign(Decor.MAKE, {
    hbed(k) {
      k.lo(WOOD, [0, 0.66, -1.11], 1.62, 1.2, 0.14, 0.12);
      k.add(GEO.sph(10, 7), '#e8a05a', [0, 1.02, -1.03], [0.13, 0.13, 0.03]);
      k.lo(WOOD, [0, 0.25, 0], 1.5, 0.24, 2.2, 0.06);
      k.lo(WOOD, [0, 0.4, 1.12], 1.62, 0.66, 0.13, 0.1);
      for (const s of [-1, 1]) for (const z of [-1.1, 1.1]) low(k, DARK, [s * 0.68, 0.07, z], 0.06, 0.14, 1.2, 8);
      mattress(k);
    },
    hboat(k) {
      // an old rowing boat that has come ashore for good
      const wall = (c, w, y, h, over) => {
        for (const s of [-1, 1]) k.lo(c, [s * w, y, 0.02], 0.09, h, 2.14 + over, 0.04, [0, 0, -s * 0.09]);
      };
      wall('#e8604f', 0.78, 0.3, 0.3, 0);
      wall('#fffaf0', 0.8, 0.47, 0.1, 0.02);
      k.lo('#5b8fb8', [0, 0.52, 1.1], 1.6, 0.76, 0.13, 0.09);
      k.lo('#fffaf0', [0, 0.92, 1.1], 1.66, 0.08, 0.18, 0.03);
      k.shape('#5b8fb8', [[-0.8, 0], [0.8, 0], [0.74, 0.62], [0.42, 1.0], [0, 1.22], [-0.42, 1.0], [-0.74, 0.62]], 0.13, [0, 0.12, -1.16], [0, 0, 0]);
      k.lo('#e8604f', [0, 0.18, 0], 1.46, 0.16, 2.1, 0.05);
      for (const z of [-0.7, 0.72]) k.lo(DARK, [0, 0.06, z], 1.36, 0.12, 0.16, 0.03); // two beams keep it off the floor
      k.t('#ffffff', [0, 0.95, -0.98], 0.2, 0.3, TAU, [0, 0, 0]);
      for (let i = 0; i < 4; i++) k.t('#e8604f', [0, 0.95, -0.98], 0.2, 0.33, 0.5, [0, 0, i * 1.571]);
      // two oars crossed at the head
      for (const s of [-1, 1]) {
        rod(k, PALE, [[s * 0.8, 0.3, -1.2], [-s * 0.5, 1.75, -1.2]], 0.028, 6);
        k.push(-s * 0.57, 1.83, -1.2, 0, 1, 0, s * 0.73).lo('#fffaf0', [0, 0, 0], 0.17, 0.36, 0.04, 0.03).pop();
      }
      mattress(k, '#fffaf0', '#eef6fb');
    },
    hcanopy(k) {
      k.lo('#fff8f0', [0, 0.25, 0], 1.5, 0.24, 2.2, 0.06);
      k.shape('#fff8f0', [[-0.8, 0], [0.8, 0], [0.8, 0.9], [0.5, 1.08], [0.2, 1.05], [0, 1.2], [-0.2, 1.05], [-0.5, 1.08], [-0.8, 0.9]], 0.11, [0, 0.14, -1.14], [0, 0, 0]);
      k.shape('#f59ab5', [[0, -0.12], [0.13, 0.03], [0.07, 0.12], [0, 0.07], [-0.07, 0.12], [-0.13, 0.03]], 0.03, [0, 0.98, -1.05], [0, 0, 0], 'lit', 0);
      k.lo('#fff8f0', [0, 0.38, 1.12], 1.6, 0.6, 0.12, 0.08);
      // four posts, a roof of cloth and tied curtains at the head
      for (const s of [-1, 1]) {
        for (const z of [-1.1, 1.1]) low(k, '#fff8f0', [s * 0.78, 1.1, z], 0.045, 2.2, 1, 10), ball(k, GOLD, [s * 0.78, 2.26, z], 0.07);
        k.lo('#fff8f0', [s * 0.78, 2.16, 0], 0.06, 0.06, 2.2, 0.02);
        for (let i = 0; i < 7; i++) k.lo(i % 2 ? '#ffd3dc' : '#f9b8cb', [s * 0.78, 2.03, -0.95 + i * 0.316], 0.035, 0.2, 0.3, 0.015);
        rod(k, '#ffd3dc', [[s * 0.78, 2.14, -1.02], [s * 0.72, 1.6, -0.98], [s * 0.77, 1.15, -1.04]], [0.13, 0.11, 0.06], 8);
        rod(k, '#ffd3dc', [[s * 0.77, 1.15, -1.04], [s * 0.76, 0.75, -1.0], [s * 0.78, 0.4, -1.02]], [0.06, 0.1, 0.12], 8);
        k.t(GOLD, [s * 0.77, 1.15, -1.04], 0.075, 0.3, TAU, FLAT);
      }
      for (let i = 0; i < 5; i++) k.lo(i % 2 ? '#ffd3dc' : '#f9b8cb', [-0.632 + i * 0.316, 2.03, 1.1], 0.3, 0.2, 0.035, 0.015);
      for (const z of [-1.1, 1.1]) k.lo('#fff8f0', [0, 2.16, z], 1.56, 0.06, 0.06, 0.02);
      mattress(k, '#fffaf6', '#fff0f3');
    },
    hmoon(k) {
      // a sleeping crescent holds the pillow, the bed itself is a cloud
      for (const [x, z, r] of [[-0.62, 0.95, 0.27], [-0.2, 1.05, 0.3], [0.25, 1.06, 0.29], [0.64, 0.95, 0.26], [-0.74, 0.5, 0.25], [0.74, 0.5, 0.25], [-0.76, 0.05, 0.27], [0.76, 0.05, 0.27], [-0.74, -0.42, 0.26], [0.74, -0.42, 0.26], [-0.68, -0.88, 0.27], [0.68, -0.88, 0.27]])
        ball(k, z % 0.1 > 0.04 ? '#ffffff' : '#eef1ff', [x, 0.24, z], [r, 0.22, r]);
      k.lo('#eef1ff', [0, 0.24, 0], 1.4, 0.3, 2.1, 0.14);
      const M = [];
      for (let i = 0; i <= 18; i++) M.push([Math.cos(lerp(-2.3, 1.3, i / 18)) * 0.72, Math.sin(lerp(-2.3, 1.3, i / 18)) * 0.72]);
      for (let i = 1; i < 18; i++) M.push([Math.cos(lerp(1.05, -2.05, i / 18)) * 0.6 - 0.16, Math.sin(lerp(1.05, -2.05, i / 18)) * 0.6 + 0.16]);
      k.shape('#ffe58f', M, 0.13, [0, 1.0, -1.13], [0, 0, 0.75], 'glow', 0.03);
      for (const [x, y, s] of [[-0.3, 1.35, 0.1], [0.02, 1.12, 0.07], [-0.5, 1.05, 0.06]]) k.shape('#fff3c4', Array.from({ length: 10 }, (_, i) => [Math.sin((i / 10) * TAU) * s * (i % 2 ? 0.46 : 1), Math.cos((i / 10) * TAU) * s * (i % 2 ? 0.46 : 1)]), 0.03, [x, y, -1.1], [0, 0, 0], 'glow', 0);
      mattress(k, '#dfe4fb', '#ffffff');
    },
    hwood(k) {
      // birch logs, and a leafy bough bent over the head of it, just below the window
      const B = '#f3eadb',
        birch = (x, y, z, r, h, turn) => {
          k.push(x, y, z, 0, 1, turn === 'z' ? Math.PI / 2 : 0, turn === 'x' ? Math.PI / 2 : 0);
          low(k, B, [0, 0, 0], r, h, 1, 12);
          for (const s of [-1, 1]) low(k, '#d9b27e', [0, (s * h) / 2, 0], r * 0.8, 0.02, 1, 12);
          for (let i = 0; i < h * 5; i++) k.add(GEO.sph(5, 3), '#6b5a55', [Math.cos(i * 2.2) * r * 0.97, -h / 2 + 0.1 + i / 5.4, Math.sin(i * 2.2) * r * 0.97], [0.014, 0.013, 0.05], [0, -i * 2.2, 0], 'lit', 0);
          k.pop();
        };
      for (const s of [-1, 1]) {
        birch(s * 0.76, 0.58, -1.12, 0.085, 1.16);
        birch(s * 0.76, 0.42, 1.12, 0.085, 0.84);
        birch(s * 0.7, 0.29, 0, 0.09, 2.1, 'z');
      }
      k.lo('#b98556', [0, 0.27, 0], 1.3, 0.16, 2.1, 0.05);
      for (const y of [0.24, 0.45, 0.66]) birch(0, y, 1.12, 0.095, 1.4, 'x');
      for (const y of [0.4, 0.61, 0.82]) birch(0, y, -1.12, 0.095, 1.4, 'x');
      const at = (a, r = 0.76) => [Math.cos(a) * r, 1.08 + Math.sin(a) * (r - 0.4), -1.09];
      rod(k, '#8a6248', Array.from({ length: 7 }, (_, i) => at((i / 6) * Math.PI)), 0.045, 7);
      for (let i = 0; i <= 14; i++) {
        const a = (i / 14) * Math.PI,
          [x, y, z] = at(a, 0.76 + (i % 2) * 0.05);
        ball(k, ['#7fb35f', '#97c470', '#6aa055'][i % 3], [x, y, z + (i % 3) * 0.03], [0.14, 0.1, 0.1], undefined, [0, 0, a]);
        if (i % 3 === 1) for (let j = 0; j < 5; j++) dot(k, '#fff6f0', [x + Math.cos(j * 1.257) * 0.035, y + Math.sin(j * 1.257) * 0.035, z + 0.12], [0.026, 0.026, 0.014]);
        if (i % 3 === 1) dot(k, '#ffd24d', [x, y, z + 0.13], 0.018);
      }
      // two little lanterns, and toadstools by the foot
      for (const [x, y] of [[-0.36, 1.24], [0.36, 1.24]]) rod(k, DARK, [[x, 1.38, -1.07], [x, y, -1.05]], 0.009, 4), low(k, '#ffd98a', [x, y - 0.06, -1.05], 0.05, 0.1, 1, 10, undefined, 'glow', 0), low(k, DARK, [x, y, -1.05], 0.058, 0.025, 0.6, 10);
      for (const [x, y, r] of [[-0.76, 0.84, 0.13], [0.76, 0.84, 0.13]]) k.lathe('#e0604f', [[r, 0], [r * 0.9, r * 0.4], [r * 0.55, r * 0.75], [0, r * 0.9]], [x, y, 1.12]), dot(k, CREAM, [x + 0.05, y + 0.09, 1.18], [0.025, 0.02, 0.025]), dot(k, CREAM, [x - 0.04, y + 0.07, 1.21], [0.022, 0.02, 0.02]), dot(k, CREAM, [x - 0.02, y + 0.115, 1.11], 0.022);
      mattress(k, '#fffaf0', '#fff6e4');
    },
    hshell(k) {
      // a scallop stands open behind the pillow, a string of pearls runs round the frame
      k.lo('#fff1e6', [0, 0.25, 0], 1.5, 0.26, 2.2, 0.12);
      const fan = (r, q) => Array.from({ length: 45 }, (_, i) => {
        const a = (i / 44 - 0.5) * 2.75;
        return [Math.sin(a) * r * (1 + q * Math.abs(Math.cos((i / 44) * Math.PI * 9 - Math.PI / 2))) * 0.86, Math.cos(a) * r * (1 + q * Math.abs(Math.cos((i / 44) * Math.PI * 9 - Math.PI / 2)))];
      });
      k.shape('#ffc2b2', [[0.3, -0.12], [-0.3, -0.12], ...fan(0.98, 0.07)], 0.07, [0, 0.62, -1.14], [0, 0, 0], 'lit', 0.025);
      for (let i = -4; i <= 4; i++) {
        const a = i * 0.3056,
          x = Math.sin(a) * 0.86,
          y = Math.cos(a),
          L = Math.hypot(x, y);
        k.push(0, 0.6, -1.09, 0, 1, 0, -Math.atan2(x, y));
        k.add(GEO.cyl(0.24, 10), i % 2 ? '#ffd9cb' : '#ffb0a1', [0, L * 0.5, 0], [0.128 * L, L * 0.92, 0.055], [Math.PI, 0, 0], 'lit', 0.25);
        k.add(GEO.sph(10, 7), i % 2 ? '#ffd9cb' : '#ffb0a1', [0, L * 0.955, 0], [0.128 * L, 0.075, 0.055], [0, 0, 0], 'lit', 0);
        k.pop();
      }
      k.lo('#ffb3a6', [0, 0.42, -1.12], 1.2, 0.56, 0.14, 0.07);
      dot(k, '#fffdf8', [0, 0.92, -1.0], 0.07);
      k.lo('#ffc7b8', [0, 0.38, 1.12], 1.56, 0.5, 0.13, 0.065);
      for (let i = -3; i <= 3; i++) ball(k, i % 2 ? '#ffd2c4' : '#ffb3a6', [i * 0.215, 0.6, 1.12], [0.13, 0.12, 0.075]);
      k.shape('#f0bd4e', Array.from({ length: 10 }, (_, i) => [Math.sin((i / 10) * TAU) * 0.13 * (i % 2 ? 0.5 : 1), Math.cos((i / 10) * TAU) * 0.13 * (i % 2 ? 0.5 : 1)]), 0.03, [0, 0.38, 1.2], [0, 0, 0], 'lit', 0.015);
      for (const s of [-1, 1]) {
        for (let i = 0; i < 15; i++) dot(k, '#fffdf8', [s * 0.765, 0.29, -0.98 + i * 0.14], 0.052);
        for (const z of [-1.0, 1.0]) ball(k, GOLD, [s * 0.66, 0.07, z], [0.08, 0.08, 0.08]);
      }
      mattress(k, '#fffaf4', '#ffffff');
    },
    hbarrel(k) {
      // a round wooden bath, a step to climb in, a board across it
      const n = 20,
        C = ['#d9a066', '#cf9458', '#e2ac74'];
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU;
        k.lo(C[i % 3], [Math.sin(a) * 0.68, 0.38, -0.18 + Math.cos(a) * 0.68], 0.222, 0.76, 0.07, 0.02, [0, a, 0]);
      }
      low(k, '#8a5a45', [0, 0.05, -0.18], 0.66, 0.1, 1, 24);
      low(k, '#8fd3da', [0, 0.6, -0.18], 0.66, 0.04, 1, 26);
      for (const y of [0.17, 0.6]) k.add(GEO.tor(0.026, TAU, 32), GOLD, [0, y, -0.18], [0.722, 0.722, 1.1], FLAT, 'lit', 0);
      for (let i = 0; i < 15; i++) ball(k, i % 4 ? '#ffffff' : '#e3f5f8', [Math.cos(i * 0.36 - 0.9) * (0.49 - (i % 3) * 0.11), 0.64 + (i % 2) * 0.03, -0.18 - Math.sin(i * 0.36 - 0.9) * (0.49 - (i % 3) * 0.11)], [0.12, 0.075, 0.12]);
      // the board: a candle, soap, a sponge
      k.lo(PALE, [0, 0.79, 0.12], 1.36, 0.035, 0.24, 0.015);
      low(k, CREAM, [-0.32, 0.86, 0.12], 0.05, 0.11, 1, 12);
      k.add(GEO.sph(6, 5), '#ffd35c', [-0.32, 0.95, 0.12], [0.022, 0.045, 0.022], undefined, 'glow');
      k.lo('#f9b8cb', [0.02, 0.83, 0.12], 0.15, 0.055, 0.1, 0.025);
      k.lo('#ffd98a', [0.3, 0.85, 0.12], 0.18, 0.09, 0.13, 0.04);
      // the step, with rolled towels
      k.lo(WOOD, [0, 0.29, 0.73], 0.76, 0.06, 0.34, 0.025);
      for (const s of [-1, 1]) k.lo('#c98f66', [s * 0.3, 0.13, 0.73], 0.06, 0.27, 0.28, 0.02);
      for (const [x, y, c] of [[-0.1, 0.39, '#7fc4c8'], [0.1, 0.39, '#fffaf0'], [0, 0.53, '#ff9db0']]) k.add(GEO.cyl(1, 14), c, [x + 0.12, y, 0.72], [0.085, 0.26, 0.085], FLAT, 'lit', 0.1), k.add(GEO.cyl(1, 10), mixc(c, '#a98a80', 0.3), [x + 0.12, y, 0.853], [0.035, 0.008, 0.035], FLAT, 'lit', 0);
      // the tap at the back
      rod(k, GOLD, [[0, 0, -0.95], [0, 1.02, -0.95], [0, 1.1, -0.84], [0, 1.0, -0.72]], 0.032, 8);
      for (const [s, c] of [[-1, '#e8604f'], [1, '#5b8fb8']]) rod(k, GOLD, [[0, 0.88, -0.95], [s * 0.15, 0.88, -0.95]], 0.02, 6), ball(k, c, [s * 0.18, 0.88, -0.95], [0.045, 0.06, 0.06]);
    },
    hcook(k) {
      // two sides of a kitchen: back wall and left wall
      const C = '#a5d3c1',
        L = '#c9e8da',
        TOP = '#d59d66',
        door = (x, z, w, ry = 0) => {
          k.push(x, 0.46, z, ry);
          k.lo(L, [0, 0, 0], w, 0.56, 0.035, 0.03);
          dot(k, GOLD, [w / 2 - 0.07, 0.1, 0.03], 0.024);
          k.pop();
        };
      k.lo(C, [-0.35, 0.44, -0.5], 1.8, 0.78, 0.56, 0.04);
      k.lo(C, [-0.97, 0.44, 0.25], 0.56, 0.78, 1.0, 0.04);
      k.lo('#7a5a50', [-0.35, 0.04, -0.52], 1.74, 0.08, 0.52, 0.02);
      k.lo('#7a5a50', [-0.99, 0.04, 0.24], 0.52, 0.08, 0.98, 0.02);
      k.lo(TOP, [-0.35, 0.86, -0.49], 1.84, 0.08, 0.62, 0.03);
      k.lo(TOP, [-0.96, 0.86, 0.29], 0.62, 0.08, 1.02, 0.03);
      door(-0.675, 0.17, 0.4, Math.PI / 2);
      door(-0.675, 0.58, 0.36, Math.PI / 2);
      // the tiled wall behind, a shelf with bowls and cups
      k.lo('#fff8ea', [-0.35, 1.32, -0.76], 1.82, 0.88, 0.05, 0.02);
      for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) k.lo((i + j) % 2 ? '#fffdf6' : ['#ffd7a8', '#9fd0c8'][j % 2], [-1.15 + i * 0.2, 0.99 + j * 0.17, -0.732], 0.18, 0.15, 0.02, 0.01);
      k.lo(TOP, [-0.35, 1.72, -0.62], 1.8, 0.05, 0.32, 0.02);
      for (const x of [-1.1, 0.4]) k.lo(WOOD, [x, 1.63, -0.68], 0.05, 0.16, 0.2, 0.02);
      [['#ff9f8a', 0.1], ['#fff3dc', 0.085], ['#7fc4c8', 0.095], ['#ffd98a', 0.08], ['#e88aa8', 0.09]].forEach(([c, r], i) => k.lathe(c, [[0, 0], [r * 0.6, 0], [r, r * 1.3], [r * 0.9, r * 1.3], [r * 0.5, 0.03], [0, 0.03]], [-1.08 + i * 0.32, 1.745, -0.6]));
      ['#e8604f', '#ffd98a', '#fffaf0'].forEach((c, i) => (rod(k, GOLD, [[-0.92 + i * 0.17, 1.7, -0.52], [-0.92 + i * 0.17, 1.62, -0.52]], 0.01, 4), low(k, c, [-0.92 + i * 0.17, 1.57, -0.52], 0.05, 0.09, 1.1, 12)));
      // the oven, with a pan on it
      k.lo('#f4a261', [-0.2, 0.45, -0.46], 0.66, 0.8, 0.58, 0.05);
      k.lo('#4a3a40', [-0.2, 0.4, -0.165], 0.48, 0.36, 0.03, 0.04);
      k.lo('#ffb84a', [-0.2, 0.37, -0.152], 0.36, 0.2, 0.02, 0.03, [0, 0, 0], 'win', 0);
      rod(k, CREAM, [[-0.4, 0.65, -0.13], [0, 0.65, -0.13]], 0.018, 6);
      for (let i = 0; i < 4; i++) dot(k, CREAM, [-0.41 + i * 0.14, 0.76, -0.165], 0.03);
      k.lo('#5a4a50', [-0.2, 0.905, -0.46], 0.6, 0.03, 0.5, 0.015);
      low(k, '#e8604f', [-0.33, 1.0, -0.5], 0.13, 0.16, 1.05, 18);
      for (const s of [-1, 1]) k.add(GEO.sph(7, 5), '#c94c3e', [-0.33 + s * 0.15, 1.04, -0.5], [0.04, 0.02, 0.03]);
      // the round icebox
      k.lo('#fff3dc', [0.87, 0.86, -0.46], 0.62, 1.6, 0.6, 0.14);
      k.lo('#fffaf0', [0.87, 1.36, -0.15], 0.54, 0.44, 0.05, 0.09);
      k.lo('#fffaf0', [0.87, 0.68, -0.15], 0.54, 0.84, 0.05, 0.09);
      for (const [y, h] of [[1.3, 0.16], [0.88, 0.22]]) k.lo(GOLD, [0.66, y, -0.105], 0.035, h, 0.04, 0.015);
      for (const [x, y, c] of [[0.95, 1.42, '#e8604f'], [1.03, 1.34, '#4aa3a8'], [0.9, 0.8, '#ffd24d']]) dot(k, c, [x, y, -0.12], [0.03, 0.03, 0.012]);
      k.lo('#fffdf4', [0.98, 0.72, -0.118], 0.14, 0.17, 0.008, 0.003, [0, 0, 0.08]);
      for (const s of [-1, 1]) low(k, DARK, [0.87 + s * 0.22, 0.04, -0.3], 0.04, 0.1, 1, 8);
      k.lo('#d9a066', [0.87, 1.76, -0.46], 0.42, 0.2, 0.32, 0.05); // a basket up there
      for (let i = 0; i < 4; i++) ball(k, ['#e0604f', '#f0b94a', '#8fbf62'][i % 3], [0.74 + i * 0.09, 1.87, -0.46 + (i % 2) * 0.08], 0.07);
      // the sink, a board with leeks and tomatoes
      k.lo('#ffffff', [-0.96, 0.89, 0.2], 0.44, 0.05, 0.44, 0.03);
      k.lo('#a9cdd8', [-0.96, 0.915, 0.2], 0.34, 0.012, 0.34, 0.03);
      rod(k, GOLD, [[-1.19, 0.88, 0.2], [-1.19, 1.12, 0.2], [-1.12, 1.2, 0.2], [-1.0, 1.1, 0.2]], 0.024, 7);
      k.lo(PALE, [-0.95, 0.92, 0.6], 0.34, 0.03, 0.24, 0.012);
      for (const [x, z] of [[-1.03, 0.56], [-0.98, 0.65]]) ball(k, '#e0503f', [x, 0.98, z], 0.055), dot(k, '#6fa84f', [x, 1.03, z], [0.03, 0.012, 0.03]);
      rod(k, '#f4f7e4', [[-0.86, 0.96, 0.7], [-0.86, 0.96, 0.6]], 0.026, 7);
      rod(k, '#7fb35f', [[-0.86, 0.96, 0.6], [-0.86, 0.97, 0.5]], [0.026, 0.045], 6);
    },
    hstudy(k) {
      // a green lamp burns over an open book; the globe beside it turns
      k.lo('#8f5a45', [0, 0.74, -0.32], 1.6, 0.08, 0.72, 0.03);
      k.lo('#4f8a78', [0, 0.783, -0.3], 1.36, 0.012, 0.5, 0.005);
      for (const s of [-1, 1]) {
        k.lo('#a4694f', [s * 0.57, 0.38, -0.33], 0.38, 0.66, 0.6, 0.04);
        for (let i = 0; i < 3; i++) k.lo('#c4835f', [s * 0.57, 0.17 + i * 0.2, -0.025], 0.31, 0.165, 0.03, 0.02), dot(k, GOLD, [s * 0.57, 0.17 + i * 0.2, 0], 0.022);
      }
      k.lo('#a4694f', [0, 0.45, -0.6], 0.8, 0.5, 0.04, 0.02);
      // the lamp
      low(k, GOLD, [-0.52, 0.8, -0.42], 0.11, 0.035, 0.85, 16);
      rod(k, GOLD, [[-0.52, 0.8, -0.42], [-0.52, 1.08, -0.42], [-0.48, 1.19, -0.38], [-0.4, 1.19, -0.34]], 0.02, 7);
      k.lathe('#6fce9c', [[0.19, 0], [0.18, 0.07], [0.12, 0.14], [0, 0.16]], [-0.36, 1.09, -0.32], [1.25, 1, 0.8], 'glow');
      k.lathe('#3f9a72', [[0.125, 0.139], [0.06, 0.158], [0, 0.166]], [-0.36, 1.09, -0.32], [1.25, 1, 0.8]);
      k.lathe('#ffe9a8', [[0, -0.05], [0.09, -0.035], [0.16, 0.004]], [-0.36, 1.09, -0.32], [1.25, 1, 0.8], 'glow');
      k.add(GEO.tor(0.09, TAU, 24), '#ffe9a8', [-0.36, 1.092, -0.32], [0.235, 0.15, 0.17], FLAT, 'glow', 0);
      dot(k, GOLD, [-0.36, 1.26, -0.32], 0.026);
      // book, papers, ink; the foot of the globe
      for (const s of [-1, 1]) k.lo('#fffdf4', [-0.12 + s * 0.12, 0.81, -0.22], 0.23, 0.03, 0.31, 0.012, [0, 0, s * 0.09]);
      k.lo('#c0563f', [-0.12, 0.793, -0.22], 0.52, 0.014, 0.35, 0.006);
      for (const s of [-1, 1]) for (let i = 0; i < 4; i++) k.lo('#b9a48f', [-0.12 + s * 0.12, 0.829, -0.32 + i * 0.06], 0.15, 0.003, 0.012, 0.001, [0, 0, s * 0.09]);
      low(k, '#46507e', [0.2, 0.83, -0.36], 0.045, 0.08, 0.8, 12);
      rod(k, '#fff6e4', [[0.2, 0.85, -0.36], [0.24, 0.98, -0.38], [0.3, 1.06, -0.39]], [0.006, 0.02, 0.006], 5);
      k.push(-0.02, 0, -0.55);
      for (const [y, c, r] of [[0.81, '#5b8fb8', 0.05], [0.865, '#e0705a', -0.06], [0.92, '#f0bd4e', 0.03]]) k.lo(c, [0, y, 0], 0.32, 0.05, 0.2, 0.012, [0, r, 0]);
      k.pop();
      low(k, DARK, [0.55, 0.8, -0.36], 0.12, 0.04, 0.8, 16);
      rod(k, GOLD, [[0.55, 0.8, -0.36], [0.55, 0.88, -0.36]], 0.02, 6);
      k.add(GEO.tor(0.05, 3.3, 18), GOLD, [0.55, 1.07, -0.36], [0.2, 0.2, 0.2], [0, 0, 2.7], 'lit', 0);
      // the chair
      k.push(0.02, 0, 0.36, 0);
      k.lo('#4f8a78', [0, 0.47, 0], 0.54, 0.12, 0.5, 0.055);
      k.lo('#8f5a45', [0, 0.4, 0], 0.5, 0.06, 0.46, 0.02);
      for (const a of [-1, 1]) for (const b of [-1, 1]) rod(k, '#8f5a45', [[a * 0.2, 0.4, b * 0.18], [a * 0.23, 0, b * 0.22]], 0.032, 6);
      for (const s of [-1, 1]) rod(k, '#8f5a45', [[s * 0.23, 0.42, 0.2], [s * 0.24, 0.98, 0.27]], 0.032, 6);
      k.lo('#4f8a78', [0, 0.84, 0.25], 0.42, 0.26, 0.07, 0.03, [0.12, 0, 0]);
      rod(k, '#8f5a45', [[-0.25, 0.98, 0.27], [0, 1.04, 0.28], [0.25, 0.98, 0.27]], 0.036, 7);
      k.pop();
    },
    hwindow(k) {
      // a nook with its own window: a cushion to curl up on, books left and right
      const C = '#8fb9c9',
        IN = '#fff3dc';
      k.lo(C, [0, 1.17, -0.38], 2.2, 2.34, 0.06, 0.03);
      k.lo(IN, [0, 1.42, -0.355], 1.4, 1.72, 0.05, 0.02);
      for (const s of [-1, 1]) {
        for (const x of [0.71, 1.07]) k.lo(C, [s * x, 1.15, -0.17], 0.06, 2.3, 0.44, 0.02);
        for (const y of [0.55, 1.0, 1.45, 1.9]) k.lo('#a9cbd8', [s * 0.89, y, -0.18], 0.34, 0.05, 0.4, 0.015);
        k.lo('#a9cbd8', [s * 0.89, 0.3, 0.02], 0.32, 0.42, 0.04, 0.03);
        dot(k, GOLD, [s * 0.78, 0.36, 0.05], 0.024);
        books(k, s * 0.89 - 0.15, s * 0.89 + 0.14, 0.575, -0.17, 5 + s, 0.34);
      }
      books(k, 0.74, 0.92, 1.025, -0.17, 9, 0.34);
      books(k, -1.03, -0.86, 1.475, -0.17, 12, 0.34);
      ball(k, '#e8a07a', [0.99, 1.08, -0.15], [0.05, 0.06, 0.05]);
      k.push(-0.89, 1.025, -0.15, 0, 0.55);
      pot(k, '#e8a07a', 0.18, 0.24);
      for (let i = 0; i < 8; i++) Decor.tools.frond(k, i % 2 ? '#6bab5c' : '#8cc470', i * 0.8, 0.24, 0.22, 0.26, 0.05);
      k.pop();
      for (let i = -2; i < 3; i++) k.add(GEO.sph(7, 6), i % 2 ? '#ffd2c4' : '#ffb3a6', [0.89 + Math.sin(i * 0.4) * 0.09, 1.48 + Math.cos(i * 0.4) * 0.1, -0.15], [0.035, 0.1, 0.03], [0, 0, -i * 0.4]);
      k.lo(C, [0, 2.34, -0.17], 2.28, 0.09, 0.52, 0.035);
      // the bench with two drawers
      k.lo(C, [0, 0.21, 0.0], 1.4, 0.42, 0.72, 0.03);
      for (const s of [-1, 1]) k.lo('#a9cbd8', [s * 0.34, 0.2, 0.36], 0.6, 0.26, 0.035, 0.03), dot(k, GOLD, [s * 0.34, 0.22, 0.39], 0.028);
      k.lo('#f2b48a', [0, 0.49, 0.02], 1.4, 0.15, 0.74, 0.065);
      k.lo('#ffcf9f', [0, 0.545, 0.02], 1.3, 0.06, 0.66, 0.03);
      k.lo('#e88aa8', [-0.47, 0.75, -0.1], 0.4, 0.38, 0.15, 0.07, [-0.3, 0.45, 0.1]);
      k.lo('#fff3dc', [0.48, 0.74, -0.12], 0.38, 0.36, 0.15, 0.07, [-0.3, -0.4, -0.08]);
      k.lo('#7fb7c0', [0.33, 0.7, 0.04], 0.3, 0.28, 0.13, 0.06, [-0.4, -0.3, 0.2]);
      // a throw over the edge, a cup and a book left open
      k.lo('#ffd98a', [-0.5, 0.585, 0.12], 0.3, 0.025, 0.54, 0.012);
      k.lo('#ffd98a', [-0.5, 0.46, 0.41], 0.3, 0.27, 0.03, 0.012);
      for (let i = 0; i < 6; i++) dot(k, CREAM, [-0.625 + i * 0.05, 0.32, 0.41], [0.014, 0.03, 0.014]);
      for (const s of [-1, 1]) k.lo('#fffdf4', [0.02 + s * 0.075, 0.6, 0.2], 0.145, 0.025, 0.21, 0.01, [0, 0, s * 0.12]);
      k.push(0, 1.42, -0.33);
      Outlook.frame(k, 0.8, 0.62, { season: LOOK.season || 0, curtain: '#fff6e4', trim: '#f2b48a', flowers: false });
      k.pop();
    },
    htrain(k) {
      // an oval of track, a hill to vanish in, a halt with a clock
      k.lo('#a9cf87', [0, 0.02, 0], 1.96, 0.04, 1.36, 0.02);
      for (let i = 0; i < 30; i++) {
        const a = (i / 30) * TAU;
        k.lo('#a4694f', [Math.sin(a) * RX, 0.045, Math.cos(a) * RZ], 0.05, 0.02, 0.17, 0.008, [0, Math.atan2(Math.sin(a) * RZ, Math.cos(a) * RX), 0]);
      }
      for (const q of [-0.045, 0.045]) k.add(GEO.tor(0.016, TAU, 44), '#c3ced4', [0, 0.062, 0], [RX + q, RZ + q, 0.9], FLAT, 'lit', 0);
      const dome = G3('dome', () => new THREE.SphereGeometry(1, 16, 7, 0, TAU, 0, Math.PI / 2));
      k.add(dome, '#8cbf6b', [0, 0.03, -0.43], [0.42, 0.42, 0.22]);
      k.add(dome, '#a3d07f', [0.2, 0.03, -0.3], [0.24, 0.24, 0.14]);
      for (const s of [-1, 1]) {
        k.push(s * 0.37, 0.05, -0.43, s * 1.571);
        k.add(GEO.cyl(1, 18), '#4a3a40', [0, 0.08, 0], [0.13, 0.1, 0.13], FLAT, 'lit', 0);
        k.add(GEO.tor(0.16, Math.PI, 14), '#d8ccc0', [0, 0.07, 0.04], [0.145, 0.15, 0.145], [0, 0, 0], 'lit', 0);
        k.pop();
      }
      const tree = (x, z, y, s) => {
        k.push(x, y, z, 0, s);
        low(k, '#8a6248', [0, 0.05, 0], 0.02, 0.1, 1, 6);
        for (const [q, r] of [[0.13, 0.1], [0.21, 0.08], [0.28, 0.055]]) k.add(GEO.cone(9), '#5fa06a', [0, q, 0], [r, 0.13, r]);
        k.pop();
      };
      tree(-0.08, -0.43, 0.42, 0.8);
      tree(0.1, -0.44, 0.4, 0.65);
      tree(-0.84, -0.55, 0.04, 1);
      tree(0.86, -0.54, 0.04, 0.85);
      tree(0.36, 0.1, 0.04, 1.05);
      tree(0.24, 0.02, 0.04, 0.8);
      // the pond and the halt inside the oval
      k.add(GEO.cyl(1, 20), '#8fd3da', [0.02, 0.043, 0.08], [0.15, 0.008, 0.1], undefined, 'lit', 0);
      k.lo('#e8d9bf', [-0.3, 0.06, 0.16], 0.44, 0.06, 0.2, 0.015);
      k.lo('#fff3dc', [-0.33, 0.18, 0.12], 0.28, 0.2, 0.14, 0.015);
      k.lo('#e0705a', [-0.33, 0.3, 0.09], 0.36, 0.03, 0.17, 0.01, [-0.5, 0, 0]);
      k.lo('#c95b48', [-0.33, 0.3, 0.17], 0.36, 0.03, 0.14, 0.01, [0.5, 0, 0]);
      k.lo('#8a6248', [-0.39, 0.15, 0.192], 0.06, 0.12, 0.01, 0.004);
      k.lo('#ffd98a', [-0.27, 0.19, 0.192], 0.07, 0.06, 0.01, 0.004, [0, 0, 0], 'glow', 0);
      rod(k, DARK, [[-0.12, 0.08, 0.2], [-0.12, 0.3, 0.2]], 0.01, 5);
      k.add(GEO.cyl(1, 14), CREAM, [-0.12, 0.32, 0.2], [0.045, 0.02, 0.045], FLAT, 'lit', 0);
    },
    hgreens(k) {
      // a wall of plants: slats behind, three shelves and a watering can
      const W = '#c98f5c';
      for (const s of [-1, 1]) k.lo(W, [s * 0.86, 1.08, -0.08], 0.08, 2.16, 0.36, 0.025);
      for (let i = 0; i < 9; i++) k.lo(i % 2 ? '#e6bf90' : '#dcb07e', [0, 0.36 + i * 0.215, -0.22], 1.68, 0.17, 0.04, 0.012);
      const Y = [0.32, 0.92, 1.5];
      for (const y of Y) k.lo(W, [0, y, -0.03], 1.72, 0.06, 0.42, 0.02);
      k.lo(W, [0, 2.16, -0.08], 1.86, 0.08, 0.42, 0.03);
      const P = [];
      Y.forEach((y, j) => [-0.62, -0.21, 0.21, 0.62].forEach((x, i) => P.push([x + (j % 2) * 0.03, y + 0.03, (j * 4 + i * 3) % 6])));
      const C = ['#e8a07a', '#fff3dc', '#7fb7c0', '#f0bd4e', '#c9764e', '#e88aa8'];
      P.forEach(([x, y, kind], n) => {
        k.push(x, y, 0, n);
        pot(k, C[(n * 5 + 1) % 6], 0.12, 0.17);
        if (kind === 0) for (let i = 0; i < 9; i++) Decor.tools.frond(k, i % 3 ? '#6bab5c' : '#8cc470', i * 2.4, 0.13 + (i % 3) * 0.02, 0.15 + (i % 4) * 0.03, 0.19, 0.034);
        else if (kind === 1) {
          ball(k, '#6fae5e', [0, 0.27, 0], [0.13, 0.12, 0.13]);
          for (let i = 0; i < 7; i++) dot(k, ['#ff9fbd', '#ffffff'][i % 2], [Math.cos(i * 2.4) * 0.1, 0.31 + (i % 3) * 0.03, Math.sin(i * 2.4) * 0.1], 0.034);
        } else if (kind === 2) {
          ball(k, '#7fb98a', [0, 0.27, 0], [0.085, 0.12, 0.085]); // a round cactus in flower
          for (let i = 0; i < 10; i++) dot(k, '#fffaf0', [Math.cos(i * 2.4) * 0.082, 0.2 + i * 0.015, Math.sin(i * 2.4) * 0.082], 0.01);
          dot(k, '#ff8fae', [0, 0.4, 0], [0.045, 0.03, 0.045]);
        } else if (kind === 3) {
          for (let i = 0; i < 6; i++) k.add(GEO.sph(7, 6), i % 2 ? '#8fc9a0' : '#74b48a', [Math.cos(i * 1.05) * 0.055, 0.3, Math.sin(i * 1.05) * 0.055], [0.03, 0.15, 0.03], [Math.sin(i * 1.05) * 0.35, 0, -Math.cos(i * 1.05) * 0.35]);
        } else if (kind === 4) {
          for (let i = 0; i < 5; i++) {
            const a = i * 1.257;
            rod(k, '#6fae5e', [[0, 0.18, 0], [Math.cos(a) * 0.06, 0.33, Math.sin(a) * 0.06], [Math.cos(a) * 0.09, 0.4, Math.sin(a) * 0.09]], 0.01, 4);
            ball(k, ['#ffd24d', '#ff8b5a'][i % 2], [Math.cos(a) * 0.09, 0.41, Math.sin(a) * 0.09], [0.045, 0.04, 0.045]);
          }
        } else ball(k, '#5fa35a', [0, 0.26, 0], [0.12, 0.09, 0.12]), ball(k, '#7fbf6a', [0.03, 0.31, 0.02], [0.09, 0.07, 0.09]);
        k.pop();
        // some hang down over the edge
        if (kind === 5 || kind === 1) for (let i = 0; i < 3; i++) {
          const q = x - 0.08 + i * 0.08,
            L = 0.16 + ((n + i * 2) % 4) * 0.04;
          rod(k, '#5fa35a', [[q, y + 0.2, 0.08], [q, y + 0.16, 0.19], [q + 0.01, y - L, 0.2]], 0.01, 4);
          for (let j = 0; j < 5; j++) k.add(GEO.sph(5, 3), j % 2 ? '#7fbf6a' : '#5fa35a', [q + (j % 2 ? 0.025 : -0.02), y + 0.13 - (j * (L + 0.13)) / 4.4, 0.205], [0.032, 0.028, 0.014]);
        }
      });
      // below: a watering can and a sack of soil
      k.push(-0.45, 0, 0.02);
      low(k, '#4aa3a8', [0, 0.12, 0], 0.12, 0.2, 0.9, 14);
      rod(k, '#4aa3a8', [[0.09, 0.08, 0], [0.2, 0.16, 0], [0.25, 0.24, 0]], [0.03, 0.02, 0.016], 6);
      low(k, '#3f8f95', [0.265, 0.25, 0], 0.035, 0.03, 1.2, 10, [0, 0, -0.7]);
      rod(k, '#3f8f95', [[-0.1, 0.18, 0], [-0.19, 0.2, 0], [-0.18, 0.08, 0], [-0.11, 0.05, 0]], 0.014, 5);
      k.pop();
      k.lo('#e9d3a8', [0.4, 0.13, 0], 0.3, 0.25, 0.22, 0.09);
      k.lo('#7fae72', [0.4, 0.13, 0.108], 0.15, 0.1, 0.012, 0.006);
      k.lo('#c9764e', [0.13, 0.04, 0.03], 0.16, 0.08, 0.16, 0.02);
    },
    hward(k) {
      // tall, with two panelled doors; one stands ajar and shows what hangs on the rail
      const C = '#e2946a',
        IN = '#a9654a',
        LIT = '#f2b48a',
        H = 2.02;
      for (const s of [-1, 1]) {
        k.lo(C, [s * 0.625, 0.1 + H / 2, -0.01], 0.07, H, 0.6, 0.03);
        for (const z of [-0.24, 0.24]) low(k, WOOD, [s * 0.58, 0.05, z], 0.065, 0.12, 1.15, 10);
      }
      k.lo(IN, [0, 0.1 + H / 2, -0.28], 1.24, H, 0.05, 0.02);
      k.lo(C, [0, 0.13, 0], 1.3, 0.08, 0.6, 0.03);
      k.lo(C, [0.02, 0.1 + H / 2, 0], 0.05, H, 0.5, 0.02);
      k.lo(C, [0, H + 0.08, 0], 1.3, 0.08, 0.6, 0.03);
      // a wide drawer under the doors, and a crown with a carved sun
      k.lo(LIT, [0, 0.33, 0.29], 1.16, 0.28, 0.06, 0.05);
      for (const s of [-1, 1]) k.add(GEO.sph(8, 6), GOLD, [s * 0.3, 0.33, 0.335], 0.035);
      k.lo(C, [0, 0.51, 0], 1.22, 0.05, 0.56, 0.02);
      k.lo(WOOD, [0, H + 0.15, 0.01], 1.44, 0.1, 0.7, 0.045);
      k.lo(C, [0, H + 0.24, 0.24], 0.78, 0.16, 0.1, 0.07);
      k.e(GOLD, [0, H + 0.25, 0.29], [0.075, 0.075, 0.025]);
      const door = (s) => {
        k.lo(C, [s * 0.29, 0.74, 0], 0.57, 1.5, 0.055, 0.04);
        for (const [y, h] of [[0.36, 0.52], [1.05, 0.72]]) k.lo(LIT, [s * 0.29, y, 0.022], 0.4, h, 0.04, 0.06);
        k.add(GEO.sph(8, 6), GOLD, [s * 0.52, 0.72, 0.055], 0.038);
      };
      k.push(0.6, 0.55, 0.29);
      door(-1);
      k.pop();
      k.push(-0.6, 0.55, 0.29, -0.46); // ajar, on its outer hinge
      door(1);
      k.pop();
      // the rail, and what hangs there
      rod(k, GOLD, [[-0.58, 1.9, 0.0], [0, 1.9, 0.0]], 0.02, 6);
      ['#ff9db0', '#7fc4c8', '#ffd98a', '#9d8fd6'].forEach((c, i) => {
        const x = -0.5 + i * 0.135;
        rod(k, DARK, [[x, 1.9, 0], [x, 1.8, 0]], 0.01, 4);
        k.lo(c, [x, 1.68, 0], 0.09, 0.22, 0.42, 0.045); // shoulders
        k.lo(c, [x, 1.28 + (i % 2) * 0.08, 0], 0.1, 0.72 - (i % 2) * 0.16, 0.36, 0.045);
        k.lo('#fffaf0', [x, 0.95 + (i % 2) * 0.16, 0], 0.105, 0.05, 0.37, 0.02);
      });
      for (const z of [-0.08, 0.1]) k.lo('#5fa48c', [-0.3, 0.58, z], 0.24, 0.09, 0.1, 0.04); // a pair of shoes
      // a hat box and a straw hat on top
      low(k, '#ff9db0', [-0.36, H + 0.32, 0], 0.22, 0.24, 1, 20);
      low(k, '#fff3dc', [-0.36, H + 0.45, 0], 0.235, 0.06, 1, 20);
      low(k, '#ecc98a', [0.36, H + 0.215, 0], 0.27, 0.03, 1, 18);
      k.add(GEO.sph(12, 8), '#ecc98a', [0.36, H + 0.25, 0], [0.16, 0.13, 0.16]);
      low(k, '#e0505f', [0.36, H + 0.25, 0], 0.166, 0.04, 1, 18);
    },
    hfire(k) {
      const S = ['#cfc0b8', '#bba9a4', '#dccfc4'];
      for (const s of [-1, 1]) for (let i = 0; i < 4; i++) k.lo(S[(i + (s > 0 ? 1 : 0)) % 3], [s * 0.72, 0.16 + i * 0.3, -0.06], 0.42, 0.29, 0.6, 0.08);
      k.lo(S[0], [0, 1.23, -0.06], 1.92, 0.3, 0.62, 0.08);
      k.lo(WOOD, [0, 1.43, -0.01], 2.06, 0.12, 0.74, 0.04);
      k.lo('#4a3a40', [0, 0.6, -0.26], 1.05, 1.1, 0.12, 0.02);
      k.lo('#8f7f7c', [0, 0.05, 0.02], 1.7, 0.1, 0.72, 0.05);
      for (const [x, z, a] of [[-0.12, -0.01, 0.4], [0.12, 0.04, -0.4], [0, -0.08, 0]]) k.add(GEO.cyl(1, 8), '#6b442c', [x, 0.17 + (a ? 0 : 0.09), z], [0.075, 0.62, 0.075], [0, a, Math.PI / 2]);
      // on the mantel: a candle, a clock, a plant
      low(k, CREAM, [-0.75, 1.58, 0], 0.05, 0.18, 1, 10);
      k.add(GEO.sph(6, 5), '#ffd35c', [-0.75, 1.72, 0], [0.025, 0.05, 0.025], undefined, 'glow');
      low(k, '#c9764e', [0.72, 1.56, 0], 0.1, 0.16, 1.3, 10);
      for (let i = 0; i < 6; i++) k.add(GEO.sph(7, 5), i % 2 ? '#7fbf6a' : '#5fa35a', [0.72 + Math.cos(i * 1.1) * 0.1, 1.72 + (i % 3) * 0.05, Math.sin(i * 1.1) * 0.08], [0.09, 0.07, 0.08]);
      k.lo('#d9604c', [0.02, 1.63, -0.03], 0.3, 0.3, 0.14, 0.07);
      k.add(GEO.cyl(1, 16), CREAM, [0.02, 1.64, 0.05], [0.105, 0.02, 0.105], FLAT, 'lit', 0);
      rod(k, DARK, [[0.02, 1.64, 0.07], [0.02, 1.71, 0.07]], 0.008, 4);
      rod(k, DARK, [[0.02, 1.64, 0.07], [0.07, 1.62, 0.07]], 0.008, 4);
    },
    hchair(k) {
      const c = '#e58a72',
        d = '#d9735e',
        e = '#f0a58e';
      k.lo(d, [0, 0.27, 0], 1.0, 0.3, 0.86, 0.12);
      k.lo(e, [0, 0.46, 0.06], 0.7, 0.2, 0.72, 0.09);
      k.lo(c, [0, 0.78, -0.33], 0.98, 0.9, 0.26, 0.13);
      k.lo(e, [0, 0.8, -0.23], 0.68, 0.7, 0.16, 0.07);
      for (const [x, y] of [[-0.2, 0.98], [0.2, 0.98], [-0.2, 0.74]]) dot(k, d, [x, y, -0.145], [0.026, 0.026, 0.014]);
      for (const s of [-1, 1]) {
        k.lo(c, [s * 0.46, 0.5, 0.05], 0.24, 0.42, 0.78, 0.11);
        low(k, e, [s * 0.46, 0.57, 0.435], 0.085, 0.03, 1, 14, FLAT);
        dot(k, d, [s * 0.46, 0.57, 0.455], [0.022, 0.022, 0.012]);
        for (const z of [0.3, -0.32]) low(k, DARK, [s * 0.38, 0.06, z], 0.05, 0.13, 1.2, 8);
      }
      // a cushion, and a knitted blanket over the arm
      k.lo('#ffe2a0', [0.1, 0.72, -0.08], 0.4, 0.36, 0.15, 0.07, [-0.25, 0, 0.2]);
      ['#fff3dc', '#7fb7c0', '#fff3dc', '#7fb7c0', '#fff3dc'].forEach((q, i) => {
        const z = -0.08 + i * 0.075;
        k.lo(q, [-0.46, 0.72, z], 0.26, 0.03, 0.074, 0.012);
        k.lo(q, [-0.585, 0.56, z], 0.03, 0.34, 0.074, 0.012);
      });
    },
    hlamp(k) {
      low(k, DARK, [0, 0.03, 0], 0.18, 0.06, 0.86, 18);
      low(k, GOLD, [0, 0.07, 0], 0.08, 0.04, 0.6, 12);
      rod(k, DARK, [[0, 0, 0], [0, 1.42, 0]], 0.024, 7);
      for (const y of [0.52, 0.94, 1.36]) dot(k, GOLD, [0, y, 0], [0.042, 0.032, 0.042]);
      low(k, '#ffe3a6', [0, 1.55, 0], 0.26, 0.3, 0.6, 18, undefined, 'glow', 0);
      for (let i = 0; i < 14; i++) dot(k, '#f3b98c', [Math.cos(i * 0.4488) * 0.252, 1.405, Math.sin(i * 0.4488) * 0.252], [0.05, 0.034, 0.05]);
      low(k, '#f3b98c', [0, 1.705, 0], 0.162, 0.025, 1, 18);
      dot(k, GOLD, [0, 1.735, 0], 0.03);
      rod(k, GOLD, [[0.1, 1.42, 0.08], [0.1, 1.26, 0.08]], 0.006, 4);
      dot(k, GOLD, [0.1, 1.25, 0.08], 0.02);
    },
    hrug: (k) => Room.bits.rug(k, 0, 0, 2.1, 1.35, ['#c97f78', '#fff0d2', '#7fb7c0']),
    hnight(k) {
      for (const s of [-1, 1]) for (const z of [-0.17, 0.17]) low(k, WOOD, [s * 0.2, 0.05, z], 0.03, 0.1, 1.25, 7);
      k.lo('#f2b48a', [0, 0.31, 0], 0.52, 0.5, 0.46, 0.05);
      k.lo(WOOD, [0, 0.58, 0], 0.6, 0.06, 0.54, 0.03);
      for (const y of [0.2, 0.42]) k.lo('#f9d0ac', [0, y, 0.23], 0.42, 0.17, 0.03, 0.02), dot(k, GOLD, [0, y, 0.26], 0.026);
      low(k, '#7fb7c0', [-0.1, 0.69, -0.04], 0.07, 0.17, 0.7, 12);
      low(k, '#ffe3a6', [-0.1, 0.87, -0.04], 0.15, 0.2, 0.62, 14, undefined, 'glow', 0);
      k.lo('#e88aa8', [0.14, 0.635, 0.07], 0.2, 0.05, 0.26, 0.012, [0, 0.3, 0]);
      k.lo('#fff6e4', [0.14, 0.68, 0.07], 0.18, 0.04, 0.24, 0.012, [0, 0.1, 0]);
    },
    hdesk(k) {
      k.lo(PALE, [0, 0.76, 0], 1.4, 0.07, 0.66, 0.03);
      k.lo(WOOD, [0.46, 0.4, 0], 0.4, 0.66, 0.58, 0.04);
      for (let i = 0; i < 3; i++) k.lo('#f3cfa4', [0.46, 0.2 + i * 0.21, 0.29], 0.32, 0.17, 0.03, 0.02), dot(k, GOLD, [0.46, 0.2 + i * 0.21, 0.32], 0.022);
      for (const z of [-0.26, 0.26]) low(k, WOOD, [-0.62, 0.37, z], 0.04, 0.74, 1.1, 8);
      // a typewriter with a letter in it, ink, and a jar of pens
      k.lo('#4aa3a8', [-0.14, 0.85, -0.02], 0.44, 0.13, 0.36, 0.05);
      k.lo('#3f8f95', [-0.14, 0.94, -0.12], 0.4, 0.1, 0.14, 0.04);
      for (let i = 0; i < 12; i++) dot(k, CREAM, [-0.28 + (i % 4) * 0.093, 0.92, 0.02 + ((i / 4) | 0) * 0.055], [0.022, 0.014, 0.022]);
      k.lo('#fffdf4', [-0.14, 1.07, -0.15], 0.26, 0.26, 0.012, 0.004, [-0.15, 0, 0]);
      low(k, '#e0705a', [0.44, 0.86, -0.12], 0.06, 0.14, 1.1, 12);
      for (const [x, c] of [[-0.03, '#ffd24d'], [0, '#7fae72'], [0.03, '#5b8fb8']]) rod(k, c, [[0.44 + x * 0.6, 0.86, -0.12], [0.44 + x * 2, 1.06, -0.13]], 0.011, 5);
    },
    hkitchen(k) {
      k.lo('#fff3dc', [0, 0.43, 0], 1.8, 0.78, 0.56, 0.05);
      k.lo('#c98f5c', [0, 0.86, 0.02], 1.88, 0.08, 0.64, 0.03);
      k.lo('#7fb7c0', [0, 0.06, 0.02], 1.74, 0.1, 0.52, 0.02);
      // stove, sink, cupboard
      k.lo('#e8604f', [-0.6, 0.44, 0.03], 0.56, 0.74, 0.56, 0.05);
      k.lo('#4a3a40', [-0.6, 0.38, 0.31], 0.4, 0.34, 0.03, 0.03);
      k.lo('#ffb84a', [-0.6, 0.34, 0.322], 0.3, 0.16, 0.02, 0.02, [0, 0, 0], 'win', 0);
      rod(k, '#fff6e4', [[-0.76, 0.62, 0.34], [-0.44, 0.62, 0.34]], 0.016, 6);
      for (const s of [-1, 1]) low(k, '#4a3a40', [-0.6 + s * 0.14, 0.91, 0.02], 0.11, 0.02, 1, 16);
      k.lathe('#4aa3a8', [[0, 0], [0.12, 0], [0.15, 0.06], [0.13, 0.15], [0, 0.19]], [-0.46, 0.92, 0.02]);
      dot(k, GOLD, [-0.46, 1.12, 0.02], 0.028);
      rod(k, '#4aa3a8', [[-0.35, 0.97, 0.02], [-0.27, 1.05, 0.02]], [0.028, 0.018], 6);
      k.lo('#dfe8ec', [0.12, 0.9, 0.04], 0.5, 0.05, 0.38, 0.03);
      k.lo('#aebfc8', [0.12, 0.925, 0.04], 0.4, 0.012, 0.28, 0.02);
      rod(k, '#c3ced4', [[0.12, 0.9, -0.2], [0.12, 1.16, -0.2], [0.12, 1.2, -0.12], [0.12, 1.12, -0.04]], 0.022, 7);
      for (const x of [0.12, 0.64]) k.lo('#a9d6d2', [x, 0.47, 0.285], 0.42, 0.56, 0.03, 0.04), dot(k, GOLD, [x + 0.13, 0.52, 0.31], 0.026);
      // a board with bread, and jars
      k.lo(PALE, [0.62, 0.92, 0.08], 0.38, 0.03, 0.26, 0.012);
      ball(k, '#d99a52', [0.6, 0.98, 0.08], [0.14, 0.075, 0.09]);
      for (let i = 0; i < 3; i++) low(k, ['#ff9f8a', '#ffd98a', '#a9c98a'][i], [0.44 + i * 0.17, 0.97, -0.17], 0.06, 0.13, 1, 12), low(k, CREAM, [0.44 + i * 0.17, 1.05, -0.17], 0.062, 0.03, 1, 12);
    },
    htable(k) {
      low(k, PALE, [0, 0.66, 0], 0.52, 0.06, 1, 28);
      low(k, '#fff6e4', [0, 0.695, 0], 0.4, 0.012, 1, 28);
      low(k, WOOD, [0, 0.34, 0], 0.06, 0.62, 1, 10);
      for (let i = 0; i < 4; i++) rod(k, WOOD, [[0, 0.16, 0], [Math.cos(i * 1.571 + 0.785) * 0.3, 0.03, Math.sin(i * 1.571 + 0.785) * 0.3]], 0.035, 6);
      for (const s of [-1, 1]) {
        k.push(s * 0.72, 0, 0, -s * 1.571);
        low(k, '#7fb7c0', [0, 0.38, 0], 0.2, 0.07, 1, 16);
        for (const a of [-1, 1]) for (const b of [-1, 1]) rod(k, WOOD, [[a * 0.12, 0.36, b * 0.12], [a * 0.16, 0, b * 0.16]], 0.022, 6);
        for (const a of [-1, 0, 1]) rod(k, WOOD, [[a * 0.12, 0.38, -0.17], [a * 0.13, 0.8, -0.23]], 0.018, 6);
        rod(k, WOOD, [[-0.17, 0.81, -0.23], [0, 0.85, -0.25], [0.17, 0.81, -0.23]], 0.032, 7);
        k.pop();
      }
      low(k, '#4aa3a8', [0, 0.78, -0.04], 0.07, 0.17, 1.15, 12);
      for (let i = 0; i < 5; i++) ball(k, ['#ff9fbd', '#ffffff', '#ffd24d'][i % 3], [Math.cos(i * 1.257) * 0.07, 0.95 + (i % 2) * 0.04, -0.04 + Math.sin(i * 1.257) * 0.07], 0.052);
      for (const s of [-1, 1]) low(k, '#ffffff', [s * 0.24, 0.71, 0.06], 0.095, 0.02, 1, 14), low(k, '#e88aa8', [s * 0.24, 0.755, 0.06], 0.045, 0.07, 1.2, 12);
    },
    htub(k) {
      k.push(0, 0, 0, 0, [1.25, 1, 0.68]);
      k.lathe('#ffffff', [[0, 0.12], [0.46, 0.13], [0.6, 0.3], [0.64, 0.66], [0.7, 0.68], [0.7, 0.73], [0.6, 0.73], [0.56, 0.6], [0, 0.58]], [0, 0, 0]);
      k.pop();
      for (const s of [-1, 1]) for (const q of [-1, 1]) ball(k, GOLD, [s * 0.42, 0.1, q * 0.2], [0.07, 0.11, 0.07]);
      // foam, a duck, and a tap with a towel beside it
      for (let i = 0; i < 15; i++) ball(k, i % 4 ? '#ffffff' : '#e6f4fa', [Math.cos(i * 2.4) * (0.1 + i * 0.04), 0.66 + (i % 3) * 0.035, Math.sin(i * 2.4) * (0.06 + i * 0.016)], [0.13, 0.09, 0.11]);
      ball(k, '#ffd24d', [0.3, 0.8, 0.1], [0.09, 0.07, 0.07]);
      ball(k, '#ffd24d', [0.36, 0.9, 0.1], 0.055);
      k.add(GEO.cone(6), '#ff8b4a', [0.425, 0.89, 0.1], [0.022, 0.05, 0.022], [0, 0, -1.571], 'lit', 0);
      rod(k, GOLD, [[-0.83, 0.1, -0.3], [-0.83, 1.0, -0.3], [-0.7, 1.08, -0.2], [-0.62, 0.95, -0.12]], 0.026, 7);
      k.lo('#e88aa8', [0.62, 0.6, 0.42], 0.34, 0.36, 0.05, 0.03, [0.06, 0, 0]);
      k.lo('#ffd3dc', [0.62, 0.48, 0.45], 0.34, 0.06, 0.03, 0.015);
    },
    hdress(k) {
      k.lo('#fff8f0', [0, 0.62, 0], 1.06, 0.18, 0.46, 0.05);
      k.lo('#f9b8cb', [0, 0.73, 0], 1.14, 0.05, 0.52, 0.025);
      for (const s of [-1, 1]) for (const z of [-0.16, 0.16]) low(k, '#fff8f0', [s * 0.45, 0.28, z], 0.032, 0.56, 1.35, 8);
      for (const s of [-1, 1]) dot(k, GOLD, [s * 0.25, 0.62, 0.24], 0.03), k.lo('#ffe3ea', [s * 0.25, 0.62, 0.225], 0.42, 0.11, 0.02, 0.02);
      // an oval mirror with a bow, scent and a brush
      k.add(GEO.cyl(1, 28), '#f5b8c9', [0, 1.2, -0.16], [0.36, 0.05, 0.45], FLAT, 'lit', 0);
      k.add(GEO.cyl(1, 28), '#dff1f8', [0, 1.2, -0.13], [0.3, 0.03, 0.39], FLAT, 'win', 0);
      for (const s of [-1, 1]) ball(k, '#e8566f', [s * 0.09, 1.66, -0.12], [0.09, 0.055, 0.03], undefined, [0, 0, s * 0.35]);
      dot(k, '#e8566f', [0, 1.66, -0.1], 0.035);
      low(k, '#c79ad0', [-0.36, 0.82, 0.02], 0.055, 0.12, 0.8, 12);
      dot(k, GOLD, [-0.36, 0.91, 0.02], 0.028);
      low(k, '#a9d6d2', [-0.22, 0.8, 0.09], 0.045, 0.08, 1, 12);
      k.lo(WOOD, [0.32, 0.775, 0.06], 0.24, 0.035, 0.06, 0.015, [0, 0.4, 0]);
      low(k, '#f9b8cb', [0, 0.36, 0.44], 0.19, 0.1, 1, 16);
      for (let i = 0; i < 3; i++) rod(k, '#fff8f0', [[Math.cos(i * 2.1) * 0.11, 0.32, 0.44 + Math.sin(i * 2.1) * 0.11], [Math.cos(i * 2.1) * 0.15, 0, 0.44 + Math.sin(i * 2.1) * 0.15]], 0.022, 6);
    },
    hrecord(k) {
      k.lo(WOOD, [0, 0.4, 0], 0.92, 0.5, 0.5, 0.05);
      for (const s of [-1, 1]) for (const z of [-0.17, 0.17]) low(k, DARK, [s * 0.36, 0.08, z], 0.03, 0.18, 1.2, 7);
      for (let i = 0; i < 13; i++) k.lo(['#e0705a', '#5b8fb8', '#f0bd4e', '#7fae72', '#c79ad0'][i % 5], [-0.36 + i * 0.06, 0.4, 0.09], 0.035, 0.34, 0.34, 0.006, [0, 0, i % 5 === 3 ? 0.07 : 0]);
      k.lo('#e8604f', [0, 0.72, 0], 0.68, 0.14, 0.46, 0.04);
      low(k, '#3a2f42', [-0.08, 0.805, 0], 0.19, 0.02, 1, 26);
      low(k, '#ffd98a', [-0.08, 0.82, 0], 0.06, 0.012, 1, 16);
      rod(k, '#dfe8ec', [[0.22, 0.83, -0.12], [0.2, 0.85, 0.04], [0.06, 0.835, 0.08]], 0.012, 5);
      // the horn
      k.push(0.24, 0.76, -0.12, 0.2, 1, 0.42);
      k.lathe(GOLD, [[0.03, 0], [0.04, 0.2], [0.09, 0.36], [0.22, 0.5], [0.3, 0.53], [0.21, 0.49], [0.07, 0.34], [0, 0.3]], [0, 0, 0]);
      k.pop();
    },
    heasel(k) {
      for (const s of [-1, 1]) rod(k, WOOD, [[s * 0.36, 0, 0.16], [s * 0.05, 1.52, -0.08]], 0.028, 6);
      rod(k, WOOD, [[0, 0, -0.32], [0, 1.4, -0.08]], 0.026, 6);
      k.lo(WOOD, [0, 0.6, 0.12], 0.72, 0.05, 0.11, 0.02);
      k.push(0, 0.95, 0.075, 0, 1, -0.15);
      k.lo('#fffaf0', [0, 0, 0], 0.72, 0.62, 0.035, 0.012);
      k.lo('#a9dbe8', [0, 0.12, 0.021], 0.62, 0.28, 0.008, 0.004);
      k.lo('#4aa3a8', [0, -0.08, 0.021], 0.62, 0.14, 0.008, 0.004);
      k.lo('#f3dca0', [0, -0.2, 0.021], 0.62, 0.11, 0.008, 0.004);
      k.add(GEO.cyl(1, 18), '#ffb84a', [0.16, 0.11, 0.028], [0.07, 0.006, 0.07], FLAT, 'lit', 0);
      k.shape('#ffffff', [[0, 0], [0.13, 0], [0, 0.17]], 0.006, [-0.12, -0.04, 0.026], [0, 0, 0], 'lit', 0);
      k.shape('#e8604f', [[-0.09, 0], [0.13, 0], [0.09, -0.05], [-0.05, -0.05]], 0.006, [-0.12, -0.045, 0.026], [0, 0, 0], 'lit', 0);
      k.pop();
      low(k, '#a9d6d2', [0.24, 0.68, 0.13], 0.04, 0.1, 1, 10);
      for (const x of [-0.015, 0.02]) rod(k, PALE, [[0.24 + x, 0.7, 0.13], [0.24 + x * 3, 0.86, 0.13]], 0.009, 4);
    },
    htoy(k) {
      k.lo('#ffcf5c', [0, 0.27, 0], 0.98, 0.46, 0.56, 0.05);
      for (const [x, c] of [[-0.3, '#e8604f'], [0, '#4aa3a8'], [0.3, '#7fae72']]) k.shape(c, Array.from({ length: 10 }, (_, i) => [Math.sin((i / 10) * TAU) * 0.1 * (i % 2 ? 0.48 : 1), Math.cos((i / 10) * TAU) * 0.1 * (i % 2 ? 0.48 : 1)]), 0.02, [x, 0.27, 0.285], [0, 0, 0], 'lit', 0);
      k.push(0, 0.5, -0.27, 0, 1, -1.05).lo('#e8604f', [0, 0, 0.28], 1.02, 0.07, 0.58, 0.03).pop();
      // looking out: a bear, a ball, a boat
      ball(k, '#c98a55', [-0.24, 0.62, 0], [0.17, 0.16, 0.15]);
      for (const s of [-1, 1]) ball(k, '#c98a55', [-0.24 + s * 0.13, 0.75, -0.01], 0.055), dot(k, '#3a2f42', [-0.24 + s * 0.06, 0.65, 0.14], 0.018);
      ball(k, '#f0d0a4', [-0.24, 0.59, 0.12], [0.065, 0.05, 0.05]);
      // The ball jumps when the box is tapped.
      rod(k, WOOD, [[0.38, 0.45, -0.02], [0.38, 0.9, -0.02]], 0.014, 5);
      k.shape('#ffffff', [[0, 0], [0.16, 0], [0, 0.28]], 0.014, [0.39, 0.58, -0.02], [0, 0, 0], 'lit', 0);
    },
    hcoat(k) {
      for (let i = 0; i < 3; i++) rod(k, WOOD, [[0, 0.16, 0], [Math.cos(i * 2.1 + 0.5) * 0.24, 0.03, Math.sin(i * 2.1 + 0.5) * 0.24]], 0.032, 6);
      rod(k, WOOD, [[0, 0.1, 0], [0, 1.72, 0]], 0.036, 8);
      dot(k, GOLD, [0, 1.76, 0], 0.055);
      for (let i = 0; i < 4; i++) rod(k, WOOD, [[0, 1.5, 0], [Math.cos(i * 1.571 + 0.4) * 0.18, 1.52, Math.sin(i * 1.571 + 0.4) * 0.18], [Math.cos(i * 1.571 + 0.4) * 0.22, 1.62, Math.sin(i * 1.571 + 0.4) * 0.22]], 0.02, 6);
      // a yellow raincoat, a scarf, a sou'wester
      k.push(0.17, 0, 0.13, 0.7);
      k.lathe('#ffcf4a', [[0.05, 1.52], [0.14, 1.46], [0.17, 1.2], [0.23, 0.72], [0.2, 0.71], [0, 0.75]], [0, 0, 0], [1, 1, 0.62]);
      for (const y of [1.3, 1.12, 0.94]) dot(k, CREAM, [0, y, 0.125 + (1.3 - y) * 0.05], 0.022);
      k.pop();
      rod(k, '#e8604f', [[-0.19, 1.6, 0.1], [-0.23, 1.25, 0.14], [-0.21, 0.92, 0.14]], [0.04, 0.05, 0.055], 6);
      low(k, '#4aa3a8', [0, 1.8, 0], 0.2, 0.03, 1, 16);
      ball(k, '#4aa3a8', [0, 1.83, 0], [0.13, 0.11, 0.13]);
    },
  });
  // a fair morning, for the window seat in a picture
  const DAYLIGHT = { a: { value: col('#7fc4e8') }, m: { value: col('#bfe6f2') }, b: { value: col('#fff0d2') } };
  // an armchair, a boat and the rest stay still; the fire burns and the beds are made
  Decor.LIVE.hfire = Decor.LIVE.fire.map((v) => ({ make: v.make, tick: (o, t) => (v.tick(o, t), (o.position.z += 0.02), o.scale.multiplyScalar(1.05)) }));
  // bubbles rise from the bath and are gone, a duck floats between them
  Decor.LIVE.hbarrel = [0, 1, 2].map((i) => ({
    make: (k) => (ball(k, '#e9fbff', [0, 0, 0], 0.045), dot(k, '#ffffff', [-0.018, 0.022, 0.03], 0.014)),
    tick(o, t) {
      const u = (t * 0.22 + i / 3) % 1;
      o.position.set(-0.28 + i * 0.26 + Math.sin(t * 1.6 + i * 2) * 0.05, 0.68 + u * 0.75, -0.3 - (i % 2) * 0.12);
      o.scale.setScalar(Math.max(0.001, smooth(0, 0.15, u) * (1 - smooth(0.92, 1, u)) * (0.7 + i * 0.25)));
    },
  }));
  Decor.LIVE.hbarrel.push({
    make(k) {
      ball(k, '#ffd24d', [0, 0.03, 0], [0.1, 0.07, 0.075]);
      ball(k, '#ffd24d', [0.06, 0.12, 0], 0.058);
      dot(k, '#ffbe38', [-0.09, 0.06, 0], [0.04, 0.025, 0.035]);
      k.add(GEO.cone(6), '#ff8b4a', [0.125, 0.115, 0], [0.022, 0.05, 0.022], [0, 0, -1.571], 'lit', 0);
      for (const s of [-1, 1]) dot(k, '#3a2f42', [0.095, 0.14, s * 0.034], 0.009);
    },
    tick: (o, t) => (o.position.set(0.24 + Math.sin(t * 0.5) * 0.06, 0.64 + Math.sin(t * 1.9) * 0.008, -0.12), (o.rotation.y = -0.5 + Math.sin(t * 0.4) * 0.5), (o.rotation.z = Math.sin(t * 1.9) * 0.06)),
  });
  // the lid on the pan rattles now and then
  Decor.LIVE.hcook = [{
    make: (k) => (low(k, '#c94c3e', [0, 0, 0], 0.145, 0.03, 0.8, 18), dot(k, GOLD, [0, 0.035, 0], 0.03)),
    tick(o, t) {
      const q = Math.max(0, Math.sin(t * 0.9) - 0.55) * 2;
      o.position.set(-0.33, 1.095 + Math.abs(Math.sin(t * 13)) * 0.014 * q, -0.5);
      o.rotation.z = Math.sin(t * 13) * 0.05 * q;
    },
  }];
  Decor.LIVE.hstudy = [{
    make(k) {
      ball(k, '#6fb7cf', [0, 0, 0], 0.17);
      for (const [a, b, x, y] of [[0.2, 0.3, 0.09, 0.07], [1.1, -0.25, 0.07, 0.09], [2.3, 0.35, 0.11, 0.06], [3.3, -0.1, 0.08, 0.1], [4.4, 0.25, 0.1, 0.07], [5.4, -0.4, 0.09, 0.05]]) k.push(Math.sin(a) * Math.cos(b) * 0.155, Math.sin(b) * 0.155, Math.cos(a) * Math.cos(b) * 0.155, a, 1, -b).add(GEO.sph(8, 6), x > 0.09 ? '#a8cf7a' : '#c9d88a', [0, 0, 0], [x, y, 0.022], [0, 0, 0], 'lit', 0).pop();
      for (const s of [-1, 1]) dot(k, GOLD, [0, s * 0.18, 0], 0.02);
    },
    tick: (o, t) => (o.position.set(0.55, 1.07, -0.36), (o.rotation.z = -0.35), (o.rotation.y = t * 0.25)),
  }];
  Decor.LIVE.hwindow = [{
    object() {
      const looks = [],
        g = Outlook.pane(0.8, 0.62, looks, LOOK.season || 0);
      g.name = 'pane'; // nest.js gives it the light of the hour
      g.looks = looks;
      Outlook.light(DAYLIGHT, 0, looks);
      return g;
    },
    tick: (o) => o.position.set(0, 1.42, -0.27),
  }];
  // engine, coal, a waggon: each follows the oval
  const car = (k, c) => {
    for (const a of [-1, 1]) for (const b of [-1, 1]) k.add(GEO.cyl(1, 10), '#4a3a40', [a * 0.055, 0.028, b * 0.052], [0.028, 0.02, 0.028], FLAT, 'lit', 0);
    k.lo(c, [0, 0.055, 0], 0.18, 0.035, 0.11, 0.012);
  };
  Decor.LIVE.htoy=[{make(k){
      ball(k, '#5b8fb8', [0.14, 0.6, 0.03], 0.15);
      k.t('#ffffff', [0.14, 0.6, 0.03], 0.148, 0.12, TAU, [1.2, 0, 0.4]);
    },tick(o){const t=Math.min(1,Math.max(0,(performance.now()-(Decor.toyAt??-5000))/1150));o.position.y=.47*Math.abs(Math.sin(t*3*Math.PI))*(1-t)}}];
  Decor.LIVE.htrain = [
    (k) => {
      car(k, '#3f6fa0');
      k.add(GEO.cyl(1, 14), '#e0604f', [0.03, 0.105, 0], [0.045, 0.13, 0.045], [0, 0, Math.PI / 2], 'lit', 0.1);
      k.lo('#e0604f', [-0.055, 0.125, 0], 0.075, 0.13, 0.105, 0.012);
      k.lo('#3f6fa0', [-0.055, 0.195, 0], 0.1, 0.02, 0.125, 0.008);
      k.lo('#ffe9a8', [-0.055, 0.145, 0], 0.045, 0.045, 0.108, 0.006, [0, 0, 0], 'glow', 0);
      low(k, '#4a3a40', [0.065, 0.165, 0], 0.016, 0.06, 1.5, 9);
      dot(k, GOLD, [0.02, 0.155, 0], 0.018);
      dot(k, GOLD, [0.098, 0.105, 0], 0.02);
    },
    (k) => (car(k, '#4aa3a8'), k.lo('#4aa3a8', [0, 0.1, 0], 0.17, 0.08, 0.105, 0.015), [-0.05, 0, 0.05].forEach((x) => ball(k, '#5a4a50', [x, 0.14, 0], [0.035, 0.03, 0.04]))),
    (k) => (car(k, '#f0bd4e'), k.lo('#f0bd4e', [0, 0.1, 0], 0.17, 0.08, 0.105, 0.015), ball(k, '#c98a55', [0, 0.16, 0], [0.04, 0.045, 0.04]), ball(k, '#c98a55', [0, 0.215, 0], 0.036), [-1, 1].forEach((s) => dot(k, '#c98a55', [0, 0.248, s * 0.026], 0.014))),
  ].map((make, i) => ({
    make,
    tick(o, t) {
      // the same distance apart everywhere: an oval seen as a circle, a little faster along the straight
      const dt=Math.min(1,Math.max(0,(performance.now()-(Decor.trainAt??-5000))/3000));
      t+=Math.PI*2/.42*(dt*dt*(3-2*dt));
      const a = t * 0.42 - i * 0.31 - 0.055 * Math.sin(2 * (t * 0.42 - i * 0.31));
      o.position.set(Math.sin(a) * RX, 0.066, Math.cos(a) * RZ);
      o.rotation.y = Math.atan2(Math.sin(a) * RZ, Math.cos(a) * RX);
    },
  }));
  Decor.LIVE.hrecord = [{
    make: (k) => (low(k, '#4a3f55', [0, 0, 0], 0.17, 0.01, 1, 24), dot(k, '#ffffff', [0.1, 0.006, 0], [0.03, 0.004, 0.012])),
    tick: (o, t) => (o.position.set(-0.08, 0.818, 0), (o.rotation.y = -t * 2)),
  }];
  function blanket(c) {
    const q = quilt(c);
    q.g.name = 'quilt';
    q.g.quilt = q;
    return q.g;
  }
  for (const id in BEDS) Decor.LIVE[id] = [{ object: () => blanket(BEDS[id]), tick() {} }];
  Decor.BY.hpet = { id: 'hpet', name: 'Pet corner', on: 'floor', w: 1.95, d: 1.15 }; // nest.js draws it: the bed is care.js's
  for (const h of HOMEWARE) Decor.BY[h.id] = h;
  function swatch(id,hue){
    const a=Decor.swatches[hue];
    const map=cloth(a?[a,'#fff4d8',mixc(a,'#ffffff',.5),'#ffd585']:BEDS[id]);
    map.wrapS=map.wrapT=THREE.RepeatWrapping;
    return map;
  }
  return { swatch, cloth, quilt, BEDS, FEET, MADE, COVER, OPEN };
})();
