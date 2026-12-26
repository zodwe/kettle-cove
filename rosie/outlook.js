// What you see from indoors: windows with a painted view of the cove in every season and hour, and the garden, beach and sea around the doll's house.
const Outlook = (() => {
  const { rod, low, vary } = Houses.parts,
    FLAT = [Math.PI / 2, 0, 0],
    CREAM = '#fff3dc',
    BLOOMS = [['#ffb52e', '#e0705a', '#ffe08a'], ['#e23d4b', '#ffffff', '#e23d4b'], ['#ff9fbd', '#ffffff', '#ffd24d'], ['#ffd24d', '#ff8b5a', '#ffffff']],
    GREENS = [['#8a9a4a', '#b0ac58'], ['#4a7a5a', '#6b9670'], ['#6fb85c', '#a2d676'], ['#58a04f', '#86c062']],
    LAWN = [['#b9b060', '#cbb768', '#a5a455'], ['#f1f6fb', '#e4edf5', '#fafdff'], ['#a4d683', '#b6e08e', '#92ca76'], ['#8bcb6a', '#9dd577', '#7abd5f']],
    HILLS = [['#c9a25c', '#b98a4c', '#d9b86a'], ['#dfe9f2', '#cddbe8', '#f4f8fc'], ['#b5dc92', '#98cb80', '#f2b8cd'], ['#8fcb78', '#72b56a', '#a8d888']];

  /* ---------- the view in a window ---------- */
  // sky is left clear, so the colours of the hour show through; everything else is painted once a season
  const paintings = {};
  function painting(s) {
    return (paintings[s] ||= canvasTex(384, 512, (g) => {
      const r = rng(40 + s),
        H = HILLS[s],
        sea = 300,
        puff = (x, y, q, a) => {
          g.globalAlpha = a;
          g.fillStyle = '#ffffff';
          for (const [dx, dy, w] of [[-1.1, 0.15, 0.62], [-0.4, -0.3, 0.85], [0.45, -0.12, 0.75], [1.15, 0.2, 0.5], [0, 0.25, 0.9]]) {
            g.beginPath();
            g.arc(x + dx * q, y + dy * q, w * q, 0, TAU);
            g.fill();
          }
          g.globalAlpha = 1;
        };
      puff(95, 150, 32, 0.92);
      puff(290, 95, 24, 0.8);
      puff(235, 218, 17, 0.7);
      // the sea, lighter towards the sand
      const w = g.createLinearGradient(0, sea, 0, 430);
      w.addColorStop(0, '#3f9fc0');
      w.addColorStop(0.55, '#63c3cc');
      w.addColorStop(1, '#a8e6dc');
      g.fillStyle = w;
      g.fillRect(0, sea, 384, 140);
      g.fillStyle = '#ffffff';
      for (let i = 0; i < 46; i++) {
        const y = sea + 6 + r() ** 1.4 * 110;
        g.globalAlpha = 0.22 + r() * 0.35;
        g.beginPath();
        g.ellipse(r() * 384, y, 5 + (y - sea) * 0.16 * r() + 3, 1.6, 0, 0, TAU);
        g.fill();
      }
      g.globalAlpha = 1;
      // far headland with the lighthouse, and a nearer one
      const hill = (c, P) => {
        g.fillStyle = c;
        g.beginPath();
        g.moveTo(P[0][0], P[0][1]);
        for (let i = 1; i < P.length - 1; i++) g.quadraticCurveTo(P[i][0], P[i][1], (P[i][0] + P[i + 1][0]) / 2, (P[i][1] + P[i + 1][1]) / 2);
        g.lineTo(...P[P.length - 1]);
        g.closePath();
        g.fill();
      };
      hill(H[1], [[384, 318], [384, 238], [340, 226], [300, 262], [262, 286], [236, 318]]);
      hill(H[0], [[384, 326], [384, 266], [350, 258], [318, 284], [276, 306], [262, 326]]);
      g.fillStyle = '#fffaf0';
      g.beginPath();
      g.moveTo(326, 240);
      g.lineTo(331, 176);
      g.lineTo(347, 176);
      g.lineTo(352, 240);
      g.fill();
      g.fillStyle = '#e4574c';
      g.fillRect(329, 196, 20, 13);
      g.fillRect(327, 222, 24, 12);
      g.fillStyle = '#35505a';
      g.fillRect(328, 171, 22, 6);
      g.fillStyle = '#ffe08a';
      g.fillRect(332, 158, 14, 13);
      g.fillStyle = '#e4574c';
      g.beginPath();
      g.moveTo(328, 159);
      g.lineTo(339, 144);
      g.lineTo(350, 159);
      g.fill();
      // a little boat
      g.fillStyle = '#fffaf0';
      g.beginPath();
      g.moveTo(122, 332);
      g.lineTo(122, 278);
      g.quadraticCurveTo(156, 304, 158, 332);
      g.fill();
      g.fillStyle = '#ff9d6b';
      g.beginPath();
      g.moveTo(117, 332);
      g.lineTo(117, 288);
      g.quadraticCurveTo(98, 312, 97, 332);
      g.fill();
      g.fillStyle = '#a8663f';
      g.beginPath();
      g.moveTo(90, 337);
      g.quadraticCurveTo(122, 362, 166, 337);
      g.fill();
      // sand and dunes
      g.fillStyle = '#ffffff';
      g.globalAlpha = 0.8;
      g.beginPath();
      g.ellipse(170, 432, 260, 16, -0.03, 0, TAU);
      g.fill();
      g.globalAlpha = 1;
      g.fillStyle = s === 1 ? '#f3f0ea' : '#f4dfb2';
      g.beginPath();
      g.moveTo(0, 434);
      g.quadraticCurveTo(180, 418, 384, 440);
      g.lineTo(384, 512);
      g.lineTo(0, 512);
      g.fill();
      // leaves and flowers right under the window
      for (let i = 0; i < 70; i++) {
        const x = r() * 384,
          h = 34 + r() * 46,
          b = (r() - 0.5) * 26;
        g.strokeStyle = GREENS[s][i % 2];
        g.lineWidth = 5;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(x, 520);
        g.quadraticCurveTo(x, 505 - h * 0.5, x + b, 512 - h);
        g.stroke();
        if (i % 3) continue;
        g.fillStyle = BLOOMS[s][(i / 3) % 3 | 0];
        for (let j = 0; j < 5; j++) {
          g.beginPath();
          g.arc(x + b + Math.cos(j * 1.257) * 6.5, 510 - h + Math.sin(j * 1.257) * 6.5, 5.6, 0, TAU);
          g.fill();
        }
        g.fillStyle = '#fff3c4';
        g.beginPath();
        g.arc(x + b, 510 - h, 4, 0, TAU);
        g.fill();
      }
    }));
  }
  let stars = null;
  const starry = () =>
    (stars ||= canvasTex(256, 256, (g) => {
      const r = rng(3);
      g.fillStyle = '#ffffff';
      for (let i = 0; i < 60; i++) {
        g.globalAlpha = 0.4 + r() * 0.6;
        g.beginPath();
        g.arc(r() * 256, r() * 150, 0.8 + r() * 1.5, 0, TAU);
        g.fill();
      }
      g.globalAlpha = 1;
      g.fillStyle = '#fff3c4';
      g.beginPath();
      g.arc(70, 46, 15, 0, TAU);
      g.fill();
      g.globalCompositeOperation = 'destination-out';
      g.beginPath();
      g.arc(78, 40, 13, 0, TAU);
      g.fill();
    }));
  // an arched sheet: w wide, h up to where the round top begins
  function arched(w, h) {
    const g = new THREE.PlaneGeometry(w, h + w / 2, 14, 24),
      P = g.attributes.position;
    for (let i = 0; i < P.count; i++) {
      let a = P.getX(i);
      const b = P.getY(i) + w / 4;
      if (b > h / 2) a = (a / (w / 2)) * Math.sqrt(Math.max(0, (w / 2) ** 2 - (b - h / 2) ** 2));
      P.setXY(i, a, b);
    }
    return g;
  }
  // list gets what light() has to colour: the sky, and the painting in front of it
  function pane(w, h, list, season, shape = null) { // shape: a sheet of glass of another form (fittings.js)
    const o = new THREE.Group(),
      sky = shape ? shape.clone() : arched(w, h);
    sky.setAttribute('color', new THREE.BufferAttribute(new Float32Array(sky.attributes.position.count * 3), 3));
    const m = new THREE.Mesh(sky, (pane.m ||= new THREE.MeshBasicMaterial({ vertexColors: true, fog: false })));
    m.userData.h = shape ? shape.high : h + w / 2;
    m.userData.low = shape ? shape.lo : -h / 2;
    const layer = (map, z) => {
      const q = new THREE.Mesh(shape ? shape.clone() : arched(w, h), new THREE.MeshBasicMaterial({ map, transparent: true, fog: false, depthWrite: false }));
      q.position.z = z;
      q.renderOrder = 1;
      return q;
    };
    const st = layer(starry(), 0.004),
      v = layer(painting(season), 0.008);
    o.add(m, st, v);
    list.push({ sky: m, stars: st.material, view: v.material });
    return o;
  }
  const c1 = new THREE.Color(),
    c2 = new THREE.Color();
  function light(u, night, list) {
    if (!u) return;
    for (const { sky, stars, view } of list) {
      const P = sky.geometry.attributes.position,
        C = sky.geometry.attributes.color;
      for (let i = 0; i < P.count; i++) {
        const v = (P.getY(i) - sky.userData.low) / sky.userData.h;
        c1.copy(u.b.value).lerp(u.m.value, smooth(0.36, 0.62, v)).lerp(u.a.value, smooth(0.6, 1.05, v));
        C.setXYZ(i, c1.r, c1.g, c1.b);
      }
      C.needsUpdate = true;
      stars.opacity = smooth(0.35, 0.9, night);
      // the painting takes the colour of the light outside
      view.color.set('#ffffff').lerp(c2.copy(u.b.value).lerp(c1.set('#ffffff'), 0.35), 0.45).lerp(c2.set('#4a5a94'), 0.72 * night);
    }
  }
  // Frame, bars, sill, curtains and flowers. Middle of the straight part at 0,0; looks towards +z.
  function frame(k, w, h, { curtain = '#fff1d6', trim = '#f2b8a0', flowers = true, season = 0 } = {}) {
    const R = w / 2;
    // an arched frame in one thick line, and a thinner one inside it
    const arc = (q, y0) => {
      const P = [[-q, y0, 0.1]];
      for (let i = 0; i <= 12; i++) {
        const a = Math.PI - (i / 12) * Math.PI;
        P.push([Math.cos(a) * q, h / 2 + Math.sin(a) * q, 0.1]);
      }
      return P.push([q, y0, 0.1]), P;
    };
    rod(k, CREAM, arc(R + 0.06, -h / 2 - 0.05), 0.085, 8);
    rod(k, '#d9b48a', arc(R - 0.02, -h / 2), 0.03, 6);
    // bars: a cross below, a fan above
    k.lo(CREAM, [0, 0, 0.1], 0.045, h, 0.04, 0.015);
    k.lo(CREAM, [0, h / 2, 0.1], w, 0.05, 0.045, 0.015);
    k.lo(CREAM, [0, -h * 0.05, 0.1], w, 0.035, 0.035, 0.012);
    for (const a of [-0.62, 0, 0.62]) rod(k, CREAM, [[0, h / 2, 0.1], [Math.sin(a) * R, h / 2 + Math.cos(a) * R, 0.1]], 0.02, 5);
    // sill
    k.lo('#a9714f', [0, -h / 2 - 0.1, 0.17], w + 0.46, 0.09, 0.36, 0.04);
    for (const s of [-1, 1]) k.lo('#8f5a3f', [s * (R - 0.08), -h / 2 - 0.2, 0.1], 0.08, 0.16, 0.16, 0.03);
    // curtains in soft folds, tied back, with a frill along the top
    const top = h / 2 + R + 0.13;
    rod(k, '#a9714f', [[-R - 0.34, top, 0.2], [R + 0.34, top, 0.2]], 0.03, 7);
    for (const s of [-1, 1]) {
      k.add(GEO.sph(8, 6), '#e8b04a', [s * (R + 0.36), top, 0.2], 0.055);
      for (let i = 0; i < 5; i++) {
        const o = i * 0.085,
          c = i % 2 ? mixc(curtain, '#c98a6a', 0.16) : curtain;
        rod(k, c, [[s * (R + 0.26 - o), top - 0.02, 0.19], [s * (R + 0.24 - o * 0.85), h * 0.42, 0.21], [s * (R + 0.23 - o * 0.35), -h * 0.12, 0.2], [s * (R + 0.26 - o * 0.6), -h / 2 - 0.02, 0.21]], [0.06, 0.062, 0.036, 0.062], 7);
      }
      k.add(GEO.sph(8, 6), trim, [s * (R + 0.17), -h * 0.13, 0.24], [0.13, 0.045, 0.06]);
    }
    const m = Math.round((w + 0.6) / 0.15);
    for (let i = 0; i < m; i++) k.add(GEO.sph(7, 5), i % 2 ? curtain : trim, [-R - 0.27 + ((i + 0.5) * (w + 0.54)) / m, top - 0.09, 0.22], [0.085, 0.12, 0.05]);
    if (flowers) {
      const G = GREENS[season],
        F = BLOOMS[season],
        L = Math.round(w / 0.13);
      k.lo('#e29a72', [0, -h / 2 + 0.03, 0.26], w - 0.02, 0.17, 0.2, 0.05);
      k.lo(CREAM, [0, -h / 2 + 0.11, 0.26], w + 0.04, 0.035, 0.24, 0.015);
      for (let i = 0; i < L; i++) {
        const x = -R + 0.08 + (i * (w - 0.16)) / (L - 1);
        k.add(GEO.sph(7, 5), G[i % 2], [x, -h / 2 + 0.16 + (i % 3) * 0.02, 0.27], [0.1, 0.085, 0.1]);
        k.add(GEO.sph(6, 4), F[i % 3], [x + 0.02, -h / 2 + 0.25 + (i % 2) * 0.035, 0.31], [0.055, 0.045, 0.055]);
      }
    }
  }

  /* ---------- the garden, the beach and the sea ---------- */
  const shoreZ = (x) => -9.4 + Math.sin(x * 0.17) * 0.9 + Math.sin(x * 0.41 + 1) * 0.35;
  let ground = null;
  function lie(s, W, D) {
    const g = new THREE.PlaneGeometry(110, 84, 110, 105).rotateX(-Math.PI / 2).translate(0, 0, -6),
      P = g.attributes.position,
      C = new Float32Array(P.count * 3),
      L = LAWN[s].map(col),
      [sand, wet, foam, shallow, mid, deep, path] = [s === 1 ? '#efe9dd' : '#f5e2b8', '#dcc292', '#ffffff', '#9fe3da', '#5cc0c4', '#3f96b4', '#e6cda0'].map(col),
      soft = (x, z) => Math.sin(x * 0.55 + Math.sin(z * 0.4) * 1.3) * 0.5 + Math.sin(z * 0.7 + x * 0.23) * 0.5,
      c = new THREE.Color();
    for (let i = 0; i < P.count; i++) {
      const x = P.getX(i),
        z = P.getZ(i),
        d = z - shoreZ(x), // above 0: land
        n = soft(x, z);
      let y = -0.11;
      if (d < 0) {
        c.copy(shallow).lerp(mid, smooth(0, 2.6, -d)).lerp(deep, smooth(2, 16, -d));
        c.lerp(foam, smooth(0.5, 0, Math.abs(d + 1.5 + n * 0.3)) * 0.55);
        c.offsetHSL(0, 0, n * 0.012);
        y = -0.3;
      } else if (d < 3.4 + n * 0.5) {
        c.copy(wet).lerp(sand, smooth(0, 0.9, d));
        if (d < 0.8) c.lerp(foam, 0.75 * smooth(0.8, 0.1, d));
        y = lerp(-0.28, -0.13, smooth(0, 1.4, d));
      } else {
        c.copy(L[0]).lerp(n > 0 ? L[1] : L[2], Math.abs(n) * 0.85);
        const far = Math.max(0, Math.abs(x) - W / 2 - 4); // the land rises gently at both sides
        y = -0.11 + smooth(0, 16, far) * 1.6 * smooth(3.4, 8, d) + n * 0.05 * Math.min(1, far);
        // the path to the door bends away over the grass
        const q = Math.abs(x - Math.sin(Math.max(0, z - D - 3) * 0.22) * 1.6);
        if (z > D + 0.3 && q < 1.15) c.lerp(path, smooth(1.15, 0.75, q));
      }
      P.setY(i, y);
      // the last row and the sides reach to the horizon
      if (z < -47.9) P.setZ(i, -300);
      if (Math.abs(x) > 54.9) P.setX(i, Math.sign(x) * 200);
      C.set([c.r, c.g, c.b], i * 3);
    }
    g.setAttribute('color', new THREE.BufferAttribute(C, 3));
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, (ground ||= new THREE.MeshLambertMaterial({ vertexColors: true })));
    m.receiveShadow = true;
    m.userData.lawn = true; // the room's fixed, wide strip of beach and grass
    return m;
  }
  function bush(k, x, z, q, s, r) {
    const G = GREENS[s],
      y = 0.02;
    for (const [dx, dz, w, h] of [[0, 0, 1, 0.92], [-0.62, 0.18, 0.72, 0.68], [0.6, 0.12, 0.76, 0.72], [0.05, 0.42, 0.7, 0.58]]) k.add(GEO.sph(10, 8), vary(G[(dx > 0) ^ (dz > 0.3) ? 1 : 0], r(), 0.35), [x + dx * q, y + h * q * 0.52, z + dz * q], [w * q * 0.78, h * q * 0.72, w * q * 0.74]);
    if (s === 1) for (const [dx, dz, w, h] of [[0, 0, 1, 0.92], [-0.62, 0.18, 0.72, 0.68], [0.6, 0.12, 0.76, 0.72]]) k.add(GEO.sph(9, 6), '#ffffff', [x + dx * q, y + h * q * 0.86, z + dz * q - 0.03], [w * q * 0.62, h * q * 0.42, w * q * 0.6]);
    for (let j = 0; j < 9; j++) {
      const a = r() * TAU,
        u = r() * 0.8;
      flower(k, x + Math.cos(a) * u * q, y + q * (0.9 - u * 0.35), z + 0.2 * q + Math.sin(a) * u * q * 0.7, BLOOMS[s][j % 3], 0.05 + r() * 0.03);
    }
  }
  // the upper half of GEO.sph(5, 4): nobody sees a petal from below, and a garden has two thousand
  const PETAL = () => G3('petal', () => new THREE.SphereGeometry(1, 5, 2, 0, TAU, 0, Math.PI / 2));
  function flower(k, x, y, z, c, s) {
    for (let i = 0; i < 5; i++) k.add(PETAL(), c, [x + Math.cos(i * 1.257) * s, y, z + Math.sin(i * 1.257) * s], [s * 0.72, s * 0.45, s * 0.72], [0, 0, 0], 'lit', 0);
    k.add(PETAL(), '#fff0b8', [x, y + s * 0.3, z], s * 0.5, [0, 0, 0], 'lit', 0);
  }
  function tuft(k, x, z, s, r, y = -0.1) {
    for (let i = 0; i < 6; i++) {
      const a = r() * TAU,
        h = 0.2 + r() * 0.26;
      k.add(GEO.cone(4), vary(LAWN[s][i % 3], r(), 0.5), [x + Math.cos(a) * 0.12, y + h / 2, z + Math.sin(a) * 0.12], [0.035, h, 0.035], [Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35], 'lit', 0.3);
    }
  }
  function picket(k, a, b) {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]),
      n = Math.round(L / 0.42),
      ry = Math.atan2(-(b[1] - a[1]), b[0] - a[0]);
    k.push((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, ry);
    for (const y of [0.24, 0.56]) k.lo('#f6ead6', [0, y, 0], L, 0.075, 0.05, 0.02);
    for (let i = 0; i <= n; i++) {
      const x = -L / 2 + (i * L) / n,
        h = i % 6 ? 0.78 : 0.95;
      k.lo('#fffaf0', [x, h / 2 - 0.08, 0.04], i % 6 ? 0.17 : 0.2, h, 0.06, 0.03);
      k.add(GEO.cone(4), '#fffaf0', [x, h - 0.01, 0.04], [i % 6 ? 0.115 : 0.13, 0.14, 0.045], [0, Math.PI / 4, 0]);
    }
    k.pop();
  }
  const SNOW = '#f4f7ff'; // the things around a room are painted: no snow falls on them by itself
  // somebody made him, and lent him a scarf and a pan
  function snowman(k) {
    k.push(0.5, 0, 0.3, 0.25);
    k.add(GEO.sph(14, 10), '#f4f7ff', [0, 0.42, 0], [0.56, 0.5, 0.54]);
    k.add(GEO.sph(14, 10), '#fafcff', [0, 1.1, 0], [0.39, 0.37, 0.38]);
    k.t('#e2574c', [0, 0.82, 0], 0.3, 0.085, TAU, [Math.PI / 2, 0, 0]);
    k.lo('#e2574c', [0.2, 0.62, 0.42], 0.15, 0.36, 0.06, 0.03, [-0.15, 0, 0.12]);
    k.add(GEO.cone(7), '#f08a3a', [0, 1.08, 0.48], [0.06, 0.26, 0.06], [Math.PI / 2, 0, 0], 'lit', 0);
    for (const q of [-1, 1]) {
      k.add(GEO.sph(6, 5), '#4a3f4e', [q * 0.14, 1.2, 0.34], 0.045);
      k.add(GEO.sph(6, 5), '#f7b3bd', [q * 0.23, 1.06, 0.3], [0.07, 0.05, 0.03]);
      rod(k, '#7d5a48', [[q * 0.44, 0.62, 0.05], [q * 0.74, 0.86, 0.12], [q * 0.92, 1.08, 0.12]], 0.028, 5);
    }
    k.add(GEO.cyl(1, 12), '#4aa3a8', [0, 1.5, -0.02], [0.27, 0.22, 0.27], [-0.08, 0, 0.1]);
    k.add(GEO.cyl(1, 12), '#3c8b91', [0, 1.4, 0], [0.31, 0.04, 0.31], [-0.08, 0, 0.1]);
    rod(k, '#3c8b91', [[0.26, 1.47, 0], [0.6, 1.54, 0]], 0.035, 5);
    k.pop();
  }
  // k: a kit whose shadows fall on the lawn. Gives the group that holds ground, trees and what moves.
  function* garden(k, { W, D, season: s = 0, yard = 0 }, live = []) {
    const F = D + yard, // the front fence keeps clear of a terrace
      r = rng(21),
      g = new THREE.Group(),
      X = W / 2;
    g.add(lie(s, W, D));
    yield;
    const trees = [];
    const tree = (kind, x, z, size, y) => {
      trees.push({ kind, x, y: y ?? -0.1 + smooth(0, 16, Math.abs(x) - X - 4) * 1.6, z, ry: r() * TAU, size });
    };
    // real trees, big ones at the back and lower ones in front, so that nothing stands before the room
    for (const [q, kind, x, z, size] of [
      [-1, 'cherry', 4.2, -2.2, 0.95], [-1, 'birch', 7.4, 0.6, 0.9], [-1, 'apple', 5.6, 4.4, 0.72], [-1, 'camphor', 10.6, -2.8, 1.05], [-1, 'cherry', 10.2, 5.2, 0.8], [-1, 'apple', 14.5, 1.5, 0.9],
      [1, 'apple', 4.4, -1.6, 0.95], [1, 'pine', 7.6, -4, 0.95], [1, 'cherry', 6, 3.6, 0.74], [1, 'birch', 9.4, 1.4, 0.9], [1, 'camphor', 13, -1.6, 1.05], [1, 'apple', 10.8, 6.2, 0.76],
    ]) tree(kind, q * (X + x), z, size);
    // a flower bed right along the walls, and shrubs behind it
    for (const q of [-1, 1]) {
      for (let i = 0; i < 7; i++) bush(k, q * (X + 0.95 + (i % 2) * 0.3), 0.6 + (i / 6) * (D - 1.2), 0.5 + r() * 0.2, s, r);
      for (let i = 0; i < 26; i++) {
        const z = r() * (D + 0.5),
          x = q * (X + 1.75 + r() * 0.9);
        tuft(k, x, z, s, r);
        flower(k, x, 0.18 + r() * 0.12, z, BLOOMS[s][i % 3], 0.055 + r() * 0.03);
      }
      yield;
      picket(k, [q * (X + 3.1), -3.4], [q * (X + 3.1), F + 1.6]);
      picket(k, [q * (X + 3.1), F + 1.6], [q * 1.9, F + 2.3]);
      for (let i = 0; i < 5; i++) bush(k, q * (2.7 + i * 1.35), F + 1.35 + r() * 0.3, 0.42 + r() * 0.14, s, r);
      // a lamp by the gate, a post box, a watering can
      rod(k, '#5c6b7a', [[q * 1.65, -0.1, F + 2.4], [q * 1.65, 1.55, F + 2.4]], 0.05, 7);
      low(k, '#ffe08a', [q * 1.65, 1.72, F + 2.4], 0.13, 0.26, 1.2, 10, [0, 0, 0], 'glow', 0);
      low(k, '#5c6b7a', [q * 1.65, 1.9, F + 2.4], 0.19, 0.12, 0.3, 10);
      if (s === 1) k.add(GEO.sph(10, 6), SNOW, [q * 1.65, 1.96, F + 2.4], [0.19, 0.09, 0.19]);
      // farther off
      for (let i = 0; i < 16; i++) {
        const x = X + 4.5 + r() * 16,
          z = -4 + r() * 19,
          y = -0.1 + smooth(0, 16, x - X - 4) * 1.6;
        i % 4 ? (tuft(k, q * x, z, s, r, y), flower(k, q * x + 0.1, y + 0.32, z, BLOOMS[s][i % 3], 0.075)) : (k.push(0, y, 0), bush(k, q * x, z, 0.5 + r() * 0.5, s, r), k.pop());
      }
      // stones and grasses where the sand begins
      for (let i = 0; i < 7; i++) {
        const x = q * (1 + r() * 20),
          z = shoreZ(x) + 2.6 + r() * 1.4;
        if (i % 3) tuft(k, x, z, s, r);
        else {
          const c = vary('#c9c0b6', r(), 0.3),
            w = 0.28 + r() * 0.3,
            h = 0.2 + r() * 0.14;
          k.add(GEO.sph(8, 6), c, [x, -0.08, z], [w, h, 0.26]);
          if (s === 1) k.add(GEO.sph(8, 6), SNOW, [x, h * 0.42 - 0.08, z], [w * 0.88, h * 0.72, 0.23]);
        }
      }
      yield;
    }
    // stepping stones
    for (let i = 0; i < 8; i++) {
      const z = F + 1.5 + i * 0.95,
        x = Math.sin(Math.max(0, z - D - 3) * 0.22) * 1.6 + (i % 2 ? 0.2 : -0.2);
      k.add(GEO.cyl(0.94, 11), i % 2 ? '#e4d8cc' : '#d2c4b8', [x, -0.07, z], [0.5 + (i % 3) * 0.05, 0.09, 0.36]);
    }
    // on the beach: a parasol with a towel, in winter a snowman, and a boat
    k.push(-X - 1.2, -0.12, -8);
    if (s === 1) snowman(k);
    else {
      rod(k, '#a9714f', [[0, 0, 0], [0.14, 1.75, 0]], 0.04, 6);
      for (let i = 0; i < 10; i++) k.add(GEO.cone(3), i % 2 ? '#fffaf0' : '#ee6c58', [0.14 + Math.cos(((i + 0.5) * TAU) / 10) * 0.42, 1.72, Math.sin(((i + 0.5) * TAU) / 10) * 0.42], [0.3, 0.36, 0.62], [0, -((i + 0.5) * TAU) / 10 + Math.PI / 2, 0]);
      k.lo('#7fc4c8', [1.15, 0.02, 0.25], 0.8, 0.04, 1.5, 0.02, [0, 0.2, 0]);
    }
    k.pop();
    k.push(X + 1.6, -0.02, -8.2, -0.6);
    k.lathe('#4aa3a8', [[0, -0.2], [0.42, -0.12], [0.76, 0.44], [0.68, 0.46], [0.36, 0.08], [0, 0.06]], [0, 0, 0], [1, 1, 1.9]);
    k.t('#fffaf0', [0, 0.45, 0], [0.73, 1.39, 1], 0.055, TAU, [Math.PI / 2, 0, 0]);
    for (const q of [-0.55, 0.45]) k.lo('#e8c49a', [0, 0.34, q], 1.15, 0.06, 0.26, 0.02);
    if (s === 1) for (const q of [-0.55, 0.45]) k.lo(SNOW, [0, 0.4, q], 1.02, 0.09, 0.24, 0.04);
    if (s === 1) k.add(GEO.sph(12, 6), SNOW, [0, 0.12, -0.05], [0.52, 0.14, 1]);
    k.pop();
    // far rocks with trees on them
    for (const [x, z, q] of [[-15, -21, 1.3], [-12.6, -22, 0.8], [13, -24, 1.5], [22, -19, 1]]) {
      k.add(GEO.sph(10, 7), '#b9ada2', [x, -0.1, z], [1.7 * q, 1.15 * q, 1.2 * q]);
      k.add(GEO.sph(10, 7), s === 1 ? SNOW : GREENS[s][1], [x, 0.75 * q, z], [1.35 * q, 0.5 * q, 1 * q]);
      tree('pine', x, z, 0.55 * q, 0.9 * q);
    }
    if (World.green?.group) g.add(World.green.group(trees, s));
    // a sailing boat that rocks, and foam that comes and goes
    const b = new Kit();
    b.add(GEO.sph(12, 8), '#b5674f', [0, 0.1, 0], [1.15, 0.38, 0.45]);
    b.lo('#fff3dc', [0, 0.36, 0], 2, 0.07, 0.72, 0.03);
    rod(b, '#7d5040', [[0, 0.2, 0], [0, 2.7, 0]], 0.045, 6);
    b.shape('#fffaf0', [[0.08, 0], [1.05, 0.05], [0.08, 1.9]], 0.04, [0, 0.65, 0]);
    b.shape('#ff9d6b', [[-0.08, 0], [-0.8, 0.05], [-0.08, 1.6]], 0.04, [0, 0.65, 0]);
    const boat = b.mesh('dry', false);
    boat.position.set(5.5, -0.25, -17.5);
    boat.rotation.y = 0.35;
    g.add(boat);
    live.push([boat, (m, t) => ((m.rotation.z = Math.sin(t * 0.9) * 0.06), (m.position.y = -0.25 + Math.sin(t * 1.1) * 0.05), (m.position.x = 5.5 + Math.sin(t * 0.05) * 4))]);
    for (let i = 0; i < 3; i++) {
      const n = 60,
        f = new THREE.PlaneGeometry(90, 0.34, n, 1).rotateX(-Math.PI / 2),
        P = f.attributes.position;
      for (let j = 0; j < P.count; j++) {
        const x = P.getX(j);
        P.setXYZ(j, x, 0, shoreZ(x) + P.getZ(j) * (0.75 + 0.45 * Math.sin(x * 1.3 + i * 2) + 0.3 * Math.sin(x * 3.1)));
      }
      const m = new THREE.Mesh(f, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.6, depthWrite: false }));
      m.frustumCulled = false;
      g.add(m);
      live.push([m, (m, t) => {
        const u = (t * 0.09 + i / 3) % 1;
        m.position.set(Math.sin(i * 7) * 2, -0.2, -5.2 + u * 5.4);
        m.material.opacity = 0.62 * Math.sin(u * Math.PI) * (1 - 0.6 * (World.night || 0));
      }]);
    }
    return g;
  }
  // The garden is half of all the work of building a room, and stays the same while you change what is inside. So each kind of room (who) keeps
  // its own and only takes it along, until its size or the season is another one.
  const kept = {};
  // makes it ready, bit by bit
  function* grow(who, o) {
    const key = [o.W, o.D, o.season, o.yard || 0, !!World.green?.group].join();
    if (kept[who]?.key !== key) {
      const k = new Kit(),
        L = [],
        g = yield* garden(k, o, L);
      yield;
      const q = kept[who];
      if (q?.key === key) return; // somebody needed it at once in the meantime
      if (q) {
        q.g.removeFromParent();
        q.g.traverse((m) => (m.isInstancedMesh && m.dispose(), m.userData.lent || m.geometry?.dispose()));
      }
      g.add(k.mesh('dry', true));
      g.traverse((m) => m.geometry && ((m.userData.lent = !!m.userData.keep), (m.userData.keep = 2))); // whoever clears the room leaves these alone
      kept[who] = { key, g, L };
    }
  }
  function around(who, o, live = []) {
    inOneGo(grow(who, o));
    const q = kept[who];
    q.g.removeFromParent();
    live.push(...q.L);
    return q.g;
  }
  return { pane, light, frame, around, grow };
})();
