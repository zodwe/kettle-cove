// Everything that grows. A tree is one mesh: trunk, dark heart and big painted leaf clusters, all from one picture that is repainted each season.
// Only what the camera can see is drawn, and shadows come from a few flat clusters instead of the whole tree.
const Plants = (() => {
  const V = (x, y, z) => new THREE.Vector3(x, y, z),
    still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  /* ---------- painted pictures ---------- */
  // Two 512 sheets. TREE: broad leaf, small leaf, needles, willow strands, bark. HERB: evergreen leaf, reeds, tall flowers, four flowers, sunflower, blooms.
  const S = 512,
    CELL = {
      broad: [0, 0, 256, 256],
      small: [256, 0, 256, 256],
      needle: [0, 256, 256, 256],
      strand: [264, 264, 116, 244],
      bark: [388, 264, 56, 244],
      birch: [452, 264, 56, 244],
      ever: [0, 0, 256, 256],
      reed: [256, 0, 128, 256],
      tall: [384, 0, 128, 256],
      head: [0, 256, 128, 128],
      sun: [0, 384, 128, 128],
      bloomA: [128, 384, 128, 128],
      bloomB: [256, 384, 128, 128],
      leaf: [384, 384, 128, 64],
      old: [386, 452, 124, 56], // bark for the great trees, which use the second sheet
    },
    uvOf = (c, x, y) => [(c[0] + 2 + (c[2] - 4) * x) / S, (c[1] + 2 + (c[3] - 4) * y) / S], // y runs down the picture
    WHITE = [0.5, 0.5]; // a plain white spot in the middle of both sheets
  const rgb = (r, g, b) => `rgb(${r | 0},${g | 0},${b | 0})`,
    grey = (v, w = 0) => rgb(v + w, v, v - w * 2);
  // leaf shapes, drawn from the stalk outwards along x
  const LEAF = {
    oval(g, L) {
      g.moveTo(0, 0);
      g.quadraticCurveTo(L * 0.45, -L * 0.52, L, 0);
      g.quadraticCurveTo(L * 0.45, L * 0.52, 0, 0);
    },
    // short and plump, with a blunt tip: the leaves of the crowns
    plump(g, L) {
      g.moveTo(0, 0);
      g.bezierCurveTo(L * 0.14, -L * 0.42, L * 0.74, -L * 0.46, L * 0.98, -L * 0.05);
      g.quadraticCurveTo(L * 1.02, 0, L * 0.98, L * 0.05);
      g.bezierCurveTo(L * 0.74, L * 0.46, L * 0.14, L * 0.42, 0, 0);
    },
    maple(g, L) {
      const P = [0, 0, 0.12, -0.42, 0.3, -0.3, 0.5, -0.62, 0.62, -0.28, 1, 0, 0.62, 0.28, 0.5, 0.62, 0.3, 0.3, 0.12, 0.42];
      for (let i = 0; i < P.length; i += 2) g.lineTo(P[i] * L, P[i + 1] * L);
    },
  };
  // a round spray of leaves: dark ones first, bright ones last and mostly on top, so each cluster has its own light
  function clump(g, c, r, o) {
    const [X, Y, w, h] = c,
      cx = X + w / 2,
      cy = Y + h / 2,
      R = w / 2 - 6;
    for (let i = 0; i < o.n; i++) {
      const k = i / o.n,
        a = r() * TAU,
        d = Math.sqrt(r()) * (R - o.len * 1.12) * (1 - k * 0.12), // every leaf ends inside its own picture
        x = cx + Math.cos(a) * d,
        y = cy + Math.sin(a) * d * 0.94,
        up = (cy - y) / R,
        v = clamp(148 + k * 62 + up * 38 + r() * 26, 110, 250),
        L = o.len * (0.8 + r() * 0.45);
      g.save();
      g.translate(x, y);
      g.rotate(o.flower ? r() * TAU : Math.atan2(y - cy, x - cx) + (r() - 0.5) * 1.5);
      if (o.flower) {
        const q = L * 0.46;
        const w = clamp(v + 26, 176, 255); // blossom is thin: light comes through, so it never gets dark
        g.fillStyle = rgb(w, w - 9, w - 4);
        for (let p = 0; p < 5; p++) {
          g.beginPath();
          g.ellipse(Math.cos(p * 1.257) * q, Math.sin(p * 1.257) * q, q * 0.78, q * 0.6, p * 1.257, 0, TAU);
          g.fill();
        }
        g.fillStyle = rgb(w * 0.98, w * 0.78, w * 0.8);
        g.beginPath();
        g.arc(0, 0, q * 0.27, 0, TAU);
        g.fill();
      } else {
        g.fillStyle = o.paint ? o.paint(v, k) : grey(v, k * 5);
        g.beginPath();
        LEAF[o.shape || 'oval'](g, L);
        g.fill();
        g.strokeStyle = 'rgba(70,60,60,.13)';
        g.lineWidth = 1.6;
        g.beginPath();
        g.moveTo(L * 0.1, 0);
        g.lineTo(L * 0.85, 0);
        g.stroke();
      }
      g.restore();
    }
  }
  // bare branches reaching up and out, snow lying along them, berries here and there
  function twigs(g, c, r, berry) {
    const [X, Y, w, h] = c,
      snow = [],
      go = (x, y, a, L, t) => {
        const x2 = x + Math.cos(a) * L,
          y2 = y + Math.sin(a) * L;
        if (x2 < X + 8 || x2 > X + w - 8 || y2 < Y + 8 || y2 > Y + h - 4) return;
        g.strokeStyle = rgb(128 + r() * 24, 98 + r() * 14, 88);
        g.lineWidth = t;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x2, y2);
        g.stroke();
        snow.push([x, y - t * 0.55, x2, y2 - t * 0.55, t]);
        if (t < 3.4) {
          if (berry && r() < 0.16) snow.push([x2, y2]);
          return;
        }
        go(x2, y2, a - 0.3 - r() * 0.4, L * (0.72 + r() * 0.16), t * 0.72);
        go(x2, y2, a + 0.3 + r() * 0.4, L * (0.72 + r() * 0.16), t * 0.72);
      };
    g.lineCap = 'round';
    for (let i = -2; i < 3; i++) go(X + w / 2 + i * 12, Y + h * 0.8 - Math.abs(i) * 6, -Math.PI / 2 + i * 0.52, h * 0.19, 11);
    for (const s of snow) {
      if (s.length === 2) continue;
      g.strokeStyle = '#f4f8ff';
      g.lineWidth = s[4] * 0.7 + 2.4; // soft and thick, it hides most of the twig
      g.beginPath();
      g.moveTo(s[0], s[1]);
      g.lineTo(s[2], s[3]);
      g.stroke();
    }
    for (const s of snow)
      if (s.length === 2) {
        g.fillStyle = '#d9505a';
        g.beginPath();
        g.arc(s[0], s[1], 7.5, 0, TAU);
        g.fill();
        g.fillStyle = '#ff9a8c';
        g.beginPath();
        g.arc(s[0] - 2, s[1] - 2.4, 2.3, 0, TAU);
        g.fill();
      }
  }
  function needles(g, c, r, snow) {
    const [X, Y, w, h] = c;
    g.lineCap = 'round';
    for (let i = 0; i < 58; i++) {
      const k = i / 58,
        a = r() * TAU,
        d = Math.sqrt(r()) * 76,
        x = X + w / 2 + Math.cos(a) * d,
        y = Y + h / 2 + Math.sin(a) * d * 0.8 + 8;
      for (let j = 0; j < 13; j++) {
        const b = -Math.PI / 2 + (j / 12 - 0.5) * 3.3,
          L = 27 + r() * 13,
          v = 128 + k * 74 + Math.max(0, 30 - Math.abs(j - 6) * 6);
        g.strokeStyle = snow && k > 0.55 && j > 1 && j < 11 ? rgb(236, 243, 255) : grey(v, 4);
        g.lineWidth = 5;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + Math.cos(b) * L, y + Math.sin(b) * L);
        g.stroke();
      }
    }
  }
  function strands(g, c, r, bare) {
    const [X, Y, w, h] = c;
    for (let i = 0; i < 5; i++) {
      const x = X + 16 + i * ((w - 32) / 4),
        len = h * (0.7 + r() * 0.27),
        bow = (r() - 0.5) * 18,
        at = (t) => x + Math.sin(t * 2.6) * bow;
      g.strokeStyle = grey(150, 8);
      g.lineWidth = bare ? 3.6 : 2.6;
      g.beginPath();
      for (let t = 0; t <= 1; t += 0.1) g.lineTo(at(t), Y + 3 + t * (len - 8));
      g.stroke();
      if (bare) continue;
      for (let y = 4; y < len - 12; y += 6.4) {
        const s = y % 12.8 < 6.4 ? 1 : -1,
          v = 156 + r() * 84 - (y / len) * 18;
        g.save();
        g.translate(at(y / len), Y + y);
        g.rotate(Math.PI / 2 - s * (0.5 + r() * 0.3));
        g.fillStyle = grey(v, 5);
        g.beginPath();
        g.moveTo(0, 0);
        g.quadraticCurveTo(10, -7, 24, 0);
        g.quadraticCurveTo(10, 7, 0, 0);
        g.fill();
        g.restore();
      }
    }
  }
  function bark(g, r, c = CELL.bark) {
    let [X, Y, w, h] = c;
    g.fillStyle = rgb(212, 206, 200);
    g.fillRect(X, Y, w, h);
    for (let i = 0; i < 46; i++) {
      const v = r() < 0.6 ? 150 + r() * 40 : 226 + r() * 28,
        x = X + 3 + r() * (w - 6),
        y = Y + r() * Math.max(4, h - 50);
      g.strokeStyle = grey(v, 3);
      g.lineWidth = 2 + r() * 4;
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(clamp(x + (r() - 0.5) * 16, X + 3, X + w - 3), y + 24, clamp(x + (r() - 0.5) * 6, X + 3, X + w - 3), Math.min(Y + h, y + 34 + r() * 16));
      g.stroke();
    }
    if (c !== CELL.bark) return;
    [X, Y, w, h] = CELL.birch;
    g.fillStyle = '#f3efe8';
    g.fillRect(X, Y, w, h);
    for (let i = 0; i < 26; i++) {
      g.fillStyle = r() < 0.7 ? '#5d5560' : '#c9beb8';
      g.beginPath();
      g.ellipse(X + 6 + r() * (w - 12), Y + 8 + r() * (h - 16), 5 + r() * 13, 1.6 + r() * 2.6, (r() - 0.5) * 0.2, 0, TAU);
      g.fill();
    }
  }
  // flower heads by season: petal shape, colours
  const HEADS = [
    [['round', '#ffb52e', '#8a4a2a'], ['fringe', '#f0705a', '#ffd24d'], ['daisy', '#fff6ea', '#f0a52e'], ['fringe', '#b8527f', '#ffd98a']],
    [['drop', '#ffffff', '#9fd08a'], ['drop', '#ffffff', '#9fd08a'], ['round', '#f4b7cb', '#e8566f'], ['drop', '#ffffff', '#9fd08a']],
    [['daisy', '#ffffff', '#ffd23d'], ['tulip', '#ff8fb0', '#ffd3df'], ['round', '#ffe03d', '#f0a52e'], ['round', '#b59af0', '#fff3b0']],
    [['daisy', '#ffffff', '#ffc62e'], ['poppy', '#ff6a55', '#4a3a4a'], ['fringe', '#6f8ff0', '#eef2ff'], ['round', '#ffa3cf', '#ffe03d']],
  ];
  function head(g, x, y, [kind, c, eye], R = 54) {
    g.save();
    g.translate(x, y);
    const petals = (n, l, w, off, col) => {
      g.fillStyle = col;
      for (let i = 0; i < n; i++) {
        g.save();
        g.rotate((i / n) * TAU + off);
        g.beginPath();
        g.ellipse(l * 0.56, 0, l * 0.46, w, 0, 0, TAU);
        g.fill();
        g.restore();
      }
    };
    const dark = '#' + mixc(c, '#8a6a9a', 0.24).getHexString(),
      lite = '#' + mixc(c, '#ffffff', 0.35).getHexString();
    if (kind === 'daisy') (petals(12, R, R * 0.17, 0.13, dark), petals(12, R * 0.98, R * 0.15, 0, c));
    else if (kind === 'fringe') (petals(16, R, R * 0.13, 0, dark), petals(14, R * 0.86, R * 0.13, 0.2, c), petals(10, R * 0.62, R * 0.12, 0.1, lite));
    else if (kind === 'round') (petals(5, R, R * 0.36, 0.3, dark), petals(5, R * 0.94, R * 0.31, 0.3, c));
    else if (kind === 'poppy') (petals(4, R, R * 0.5, 0.4, dark), petals(4, R * 0.92, R * 0.42, 0.4, c));
    else (petals(3, R * 0.95, R * 0.33, -Math.PI / 2, dark), petals(3, R * 0.9, R * 0.27, Math.PI / 6, c), petals(1, R * 0.8, R * 0.24, -Math.PI / 2, lite));
    g.fillStyle = eye;
    g.beginPath();
    g.arc(0, 0, R * (kind === 'daisy' ? 0.29 : 0.21), 0, TAU);
    g.fill();
    g.fillStyle = 'rgba(255,255,255,.4)';
    g.beginPath();
    g.arc(-R * 0.07, -R * 0.08, R * 0.1, 0, TAU);
    g.fill();
    g.restore();
  }
  function bloom(g, c, r, season, cool) {
    const x = c[0] + 64,
      y = c[1] + 64;
    if (season === 1 || season === 0) {
      // berries: a tight bunch among dark leaves
      for (let i = 0; i < 5; i++) {
        g.save();
        g.translate(x, y);
        g.rotate(i * 1.257 + 0.4);
        g.fillStyle = season ? '#3f7f5a' : '#b5783a';
        g.beginPath();
        LEAF.oval(g, 56);
        g.fill();
        g.restore();
      }
      for (let i = 0; i < 9; i++) {
        const a = i * 2.4,
          d = Math.sqrt(i) * 11.5;
        g.fillStyle = season ? (i % 3 ? '#e0313f' : '#c0223a') : cool ? '#f08a3a' : '#d9503a';
        g.beginPath();
        g.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, 10.5, 0, TAU);
        g.fill();
        g.fillStyle = 'rgba(255,240,230,.75)';
        g.beginPath();
        g.arc(x + Math.cos(a) * d - 3, y + Math.sin(a) * d - 4, 3, 0, TAU);
        g.fill();
      }
      return;
    }
    // summer: a hydrangea ball of small four-petal stars. spring: loose azalea
    const A = season === 2 ? (cool ? ['#ff8fb5', '#ffc1d6'] : ['#ffffff', '#ffe3ec']) : cool ? ['#6f8fe8', '#a9bdf8'] : ['#c08ae0', '#f0bdea'],
      n = season === 2 ? 16 : 40;
    for (let i = 0; i < n; i++) {
      const a = r() * TAU,
        d = Math.sqrt(r()) * 42,
        q = (season === 2 ? 11 : 7.6) * (0.9 + r() * 0.3),
        up = -Math.sin(a) * d * 0.012 + (i / n) * 0.5;
      g.fillStyle = '#' + mixc(mixc(A[0], '#5a4a9a', 0.2), A[1], clamp(up + 0.25, 0, 1)).getHexString();
      for (let p = 0; p < 4; p++) {
        g.beginPath();
        g.arc(x + Math.cos(a) * d + Math.cos(p * 1.571 + i) * q * 0.75, y + Math.sin(a) * d + Math.sin(p * 1.571 + i) * q * 0.75, q * 0.72, 0, TAU);
        g.fill();
      }
    }
  }
  function reeds(g, r, season) {
    const [X, Y, w, h] = CELL.reed,
      C = [['#b89a4e', '#e0c878'], ['#b8a88a', '#e8ddc4'], ['#5fa85a', '#a9d873'], ['#3f8f5a', '#86c763']][season];
    g.lineCap = 'round';
    for (let i = 0; i < 17; i++) {
      const x = X + w / 2 + (r() - 0.5) * 42,
        H = h * (0.5 + r() * 0.42),
        t = x + (r() - 0.5) * 70 + (x - X - w / 2) * 0.6;
      g.fillStyle = '#' + mixc(C[0], C[1], i / 17).getHexString();
      g.beginPath();
      g.moveTo(x - 4, Y + h);
      g.quadraticCurveTo(x - 3, Y + h - H * 0.6, clamp(t, X + 6, X + w - 6), Y + h - H);
      g.quadraticCurveTo(x + 5, Y + h - H * 0.55, x + 4, Y + h);
      g.fill();
    }
    for (let i = 0; i < 4; i++) {
      const x = X + 30 + i * 22,
        y = Y + 22 + r() * 60;
      g.strokeStyle = C[0];
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(X + w / 2 + (i - 1.5) * 7, Y + h);
      g.quadraticCurveTo(X + w / 2 + (i - 1.5) * 12, y + 90, x, y);
      g.stroke();
      g.strokeStyle = season === 1 ? '#a08468' : '#8a5638';
      g.lineWidth = 11;
      g.beginPath();
      g.moveTo(x, y + 6);
      g.lineTo(x + (X + w / 2 - x) * 0.06, y + 38);
      g.stroke();
    }
  }
  // spring foxglove-like bells, summer lavender-blue spires, autumn golden rod, winter dry seed heads
  function tall(g, r, season) {
    const [X, Y, w, h] = CELL.tall,
      C = [['#e8a83a', '#ffd873'], ['#b09a80', '#e8dcc8'], ['#c98be0', '#f3cdf5'], ['#6f7fe0', '#b9c4ff']][season],
      G = ['#9a9a4a', '#a5917a', '#6fb85a', '#5aa65a'][season];
    for (let i = 0; i < 5; i++) {
      const x = X + w / 2 + (i - 2) * 9,
        tx = X + 18 + i * 23,
        ty = Y + 12 + Math.abs(i - 2) * 22 + r() * 16;
      g.strokeStyle = G;
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(x, Y + h);
      g.quadraticCurveTo(x, Y + h * 0.5, tx, ty);
      g.stroke();
      for (let j = 0; j < 15; j++) {
        const t = j / 15,
          q = (3.5 + t * 6.4) * (season === 1 ? 0.62 : 1),
          px = lerp(tx, lerp(tx, x, 0.4), t),
          py = ty + t * h * 0.44;
        g.fillStyle = '#' + mixc(C[1], C[0], t * 0.7 + r() * 0.3).getHexString();
        for (const s of [-1, 1]) {
          g.beginPath();
          g.ellipse(px + s * q * 0.7, py, q, q * 0.76, s * 0.5, 0, TAU);
          g.fill();
        }
      }
      g.fillStyle = G;
      for (const s of [-1, 1]) {
        g.save();
        g.translate(x, Y + h - 22 - i * 5);
        g.rotate(-Math.PI / 2 + s * 0.7);
        g.beginPath();
        LEAF.oval(g, 46);
        g.fill();
        g.restore();
      }
    }
  }
  function sheet(fn) {
    const c = document.createElement('canvas');
    c.width = c.height = S;
    const g = c.getContext('2d', { willReadFrequently: true }),
      t = new THREE.DataTexture(new Uint8Array(S * S * 4), S, S);
    t.colorSpace = THREE.SRGBColorSpace;
    t.magFilter = THREE.LinearFilter;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.generateMipmaps = true;
    t.anisotropy = 4;
    t.paint = (season) => {
      g.clearRect(0, 0, S, S);
      fn(g, rng(5 + season), season);
      g.fillStyle = '#fff';
      g.fillRect(S / 2 - 5, S / 2 - 5, 10, 10);
      const d = g.getImageData(0, 0, S, S).data,
        q = 64,
        sum = new Float32Array(q * q * 4);
      // see-through dots take the colour of their neighbourhood, so no dark fringe appears at a distance
      const at = (x, y) => (((y >> 3) * q + (x >> 3)) * 4) | 0;
      for (let i = 0; i < S * S; i++)
        if (d[i * 4 + 3] > 127) {
          const k = at(i % S, (i / S) | 0);
          for (let j = 0; j < 3; j++) sum[k + j] += d[i * 4 + j];
          sum[k + 3]++;
        }
      for (let i = 0; i < S * S; i++)
        if (d[i * 4 + 3] < 40) {
          let k = at(i % S, (i / S) | 0);
          if (!sum[k + 3]) k = sum[k + 7] ? k + 4 : k - 4 >= 0 ? k - 4 : k;
          const n = sum[k + 3];
          for (let j = 0; j < 3; j++) d[i * 4 + j] = n ? sum[k + j] / n : 150;
        }
      t.image.data.set(d);
      t.needsUpdate = true;
    };
    return t;
  }
  const treeSheet = () =>
    sheet((g, r, s) => {
      if (s === 1) (twigs(g, CELL.broad, r, 1), twigs(g, CELL.small, r));
      else {
        clump(g, CELL.broad, r, [{ n: 84, len: 50, shape: 'maple' }, 0, { n: 96, len: 38, flower: 1 }, { n: 100, len: 44, shape: 'plump' }][s]);
        clump(g, CELL.small, r, { n: 135, len: 34, shape: 'plump' });
      }
      needles(g, CELL.needle, r, s === 1);
      strands(g, CELL.strand, r, s === 1);
      bark(g, r);
    });
  const herbSheet = () =>
    sheet((g, r, s) => {
      clump(g, CELL.ever, r, { n: 104, len: 44, shape: 'plump' });
      reeds(g, r, s);
      tall(g, r, s);
      HEADS[s].forEach((h, i) => head(g, 64 + i * 128, 320, h));
      head(g, 64, 448, ['daisy', '#ffc62e', '#7a4a2e'], 60);
      g.fillStyle = '#6b3f28';
      g.beginPath();
      g.arc(64, 448, 24, 0, TAU);
      g.fill();
      g.fillStyle = '#9a6238';
      for (let i = 0; i < 26; i++) {
        g.beginPath();
        g.arc(64 + Math.cos(i * 2.4) * Math.sqrt(i) * 4.3, 448 + Math.sin(i * 2.4) * Math.sqrt(i) * 4.3, 1.9, 0, TAU);
        g.fill();
      }
      bark(g, r, CELL.old);
      bloom(g, CELL.bloomA, r, s, 1);
      bloom(g, CELL.bloomB, r, s, 0);
      g.fillStyle = ['#a9a04a', '#7d9a78', '#74bf5a', '#57aa52'][s];
      g.save();
      g.translate(388, 416);
      g.beginPath();
      LEAF.oval(g, 116);
      g.fill();
      g.strokeStyle = 'rgba(255,255,220,.4)';
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(4, 0);
      g.lineTo(108, 0);
      g.stroke();
      g.restore();
    });

  /* ---------- shapes ---------- */
  // aK: how much of the tree's own colour it takes, 1 if it vanishes when the leaves are down, how much it flutters
  class Shape {
    constructor() {
      Object.assign(this, { p: [], n: [], t: [], c: [], k: [], i: [] });
    }
    v(p, n, t, c, k) {
      this.p.push(p.x, p.y, p.z);
      this.n.push(n.x, n.y, n.z);
      this.t.push(...t);
      this.c.push(...c);
      this.k.push(...k);
      return this.p.length / 3 - 1;
    }
    // a painted card: centre, half-width along a, half-height along b, b points up the picture
    // n and c may be functions of the corner, so that a crown is shaded as one round thing
    card(m, a, b, cell, n, c, k, c2 = c) {
      const e = [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ].map(([x, y]) => {
        const p = m.clone().addScaledVector(a, x).addScaledVector(b, y),
          q = n.isVector3 ? n : n(p);
        return this.v(p, q, uvOf(cell, (x + 1) / 2, (1 - y) / 2), n.isVector3 ? (y > 0 ? c2 : c) : c(p, q), k);
      });
      this.i.push(e[0], e[1], e[2], e[0], e[2], e[3]);
    }
    tube(P, r0, r1, cell, c, sides = 6) {
      const q = P.map((p) => V(...p)),
        a = V(0, 0, 0),
        b = V(0, 0, 0),
        d = V(0, 0, 0),
        n = V(0, 0, 0),
        first = this.p.length / 3;
      q.forEach((p, j) => {
        d.subVectors(q[Math.min(j + 1, q.length - 1)], q[Math.max(j - 1, 0)]).normalize();
        a.set(0, 0, 1).cross(d).normalize();
        b.crossVectors(d, a);
        const t = j / (q.length - 1),
          R = lerp(r0, r1, t) * (j === 0 ? 1.35 : 1),
          s = 0.72 + 0.36 * t;
        for (let i = 0; i <= sides; i++) {
          const w = (i / sides) * TAU;
          n.copy(a).multiplyScalar(Math.cos(w)).addScaledVector(b, Math.sin(w));
          this.v(p.clone().addScaledVector(n, R), n, uvOf(cell, i / sides, 1 - t), [c.r * s, c.g * s, c.b * (s * 0.8 + 0.2)], [0, 0, 0]);
        }
      });
      for (let j = 0; j < q.length - 1; j++)
        for (let i = 0; i < sides; i++) {
          const o = first + j * (sides + 1) + i,
            u = o + sides + 1;
          this.i.push(o, o + 1, u + 1, o, u + 1, u);
        }
    }
    geo() {
      const g = new THREE.BufferGeometry(),
        f = (k, a, n) => g.setAttribute(k, new THREE.Float32BufferAttribute(a, n));
      f('position', this.p, 3);
      f('normal', this.n, 3);
      f('uv', this.t, 2);
      f('color', this.c, 3);
      f('aK', this.k, 3);
      g.setIndex(this.i);
      return g;
    }
  }
  // light through a crown: cool and deep below, warm and bright on top
  const LOW = [0.68, 0.68, 0.7],
    HIGH = [1.2, 1.15, 1.0],
    light = (t, j = 1) => LOW.map((a, i) => lerp(a, HIGH[i], t) * j);
  function crown(o) {
    const s = new Shape(),
      r = rng(o.seed || 11),
      B = o.blobs.map(([x, y, z, R, f = o.flat || 0.86]) => ({ c: V(x, y, z), R, f })),
      lo = Math.min(...B.map((b) => b.c.y - b.R * b.f)),
      hi = Math.max(...B.map((b) => b.c.y + b.R * b.f)),
      cy = lerp(lo, hi, 0.3),
      tone = (p, ny) => clamp(0.62 * smooth(lo, hi, p.y) + 0.44 * smooth(-0.7, 0.9, ny), 0, 1),
      kind = [1, o.ever ? 0 : 1, 0.4],
      inside = (p, e) => p.clone().sub(e.c).divide(V(1, e.f, 1)).length();
    for (const [P, a, b] of o.trunk || []) s.tube(P, a, b, CELL[o.bark || 'bark'], col(o.wood || '#a87a60'), b > 0.12 || a > 0.12 ? 7 : 5);
    // the heart: rounded lumps that keep the sky from showing through
    const ico = GEO_ICO.attributes.position;
    for (const b of B) {
      const map = {},
        hid = [],
        face = [];
      for (let i = 0; i < ico.count; i++) {
        const n = V(ico.getX(i), ico.getY(i), ico.getZ(i)).normalize(),
          key = n.toArray().map((x) => x.toFixed(2)).join();
        if (map[key] == null) {
          const p = n.clone().multiply(V(1, b.f, 1)).multiplyScalar(b.R * (o.core ?? 0.8)).add(b.c);
          map[key] = s.v(p, n, WHITE, light(tone(p, n.y) * 0.62, 0.8), kind);
          hid[map[key]] = B.some((e) => e !== b && inside(p, e) < e.R * (o.core ?? 0.8) * 0.94);
        }
        face[i % 3] = map[key];
        if (i % 3 === 2 && !face.every((q) => hid[q])) s.i.push(...face); // what lies inside a neighbour is never seen
      }
    }
    const total = B.reduce((a, b) => a + b.R * b.R, 0),
      up = V(0, 1, 0);
    for (const b of B)
      for (let i = 0, n = Math.round((o.cards * b.R * b.R) / total); i < n; i++) {
        // spread evenly over the lump, then drop what is buried in a neighbour
        const u = 1 - (2 * (i + 0.5)) / n,
          w = i * 2.39996 + b.R * 9,
          q = Math.sqrt(1 - u * u),
          d = V(q * Math.cos(w), u, q * Math.sin(w)),
          p = d.clone().multiply(V(1, b.f, 1)).multiplyScalar(b.R * (0.86 + r() * 0.2)).add(b.c);
        if (B.some((e) => e !== b && inside(p, e) < e.R * 0.8)) continue;
        // every corner looks away from the middle of its lump and of the tree: no card shows its flat face
        const nn = (c) => {
            const m = c.clone().sub(b.c).divide(V(1, b.f, 1)).normalize();
            return V(c.x - (o.mid?.[0] || 0), (c.y - cy) * 1.1, c.z).normalize().lerp(m, 0.6).normalize();
          },
          f = d.clone().add(V(r() - 0.5, r() - 0.5, r() - 0.5).multiplyScalar(0.95)).add(V(0, 0.12, 0.75)).normalize(), // turned a little to the camera, which looks north: the outline is made of leaves, not of card edges
          e = up.clone().add(V(p.x * 0.5, 0, p.z * 0.5)).add(V(r() - 0.5, 0, r() - 0.5));
        e.addScaledVector(f, -e.dot(f)).normalize();
        const z = o.size * (0.9 + r() * 0.4),
          a = V(0, 0, 0).crossVectors(e, f).multiplyScalar(z),
          j = 0.95 + r() * 0.1;
        s.card(p, a, e.multiplyScalar(z), CELL[o.cell], nn, (c, n) => light(tone(c, n.y), j), [1, 0, 1]);
      }
    // hanging strands, two rings
    for (let i = 0; i < (o.strands || 0); i++) {
      const w = i * 2.39996,
        ring = i % 3 ? 1.62 : 1.05,
        L = (i % 3 ? 1.15 : 0.9) * (0.85 + r() * 0.35),
        x = Math.cos(w) * ring * (0.92 + r() * 0.16),
        z = Math.sin(w) * ring * (0.92 + r() * 0.16),
        n = V(x, 0.7, z).normalize(),
        a = V(-Math.sin(w + r() - 0.5), 0, Math.cos(w + r() - 0.5)).multiplyScalar(0.46);
      s.card(V(x * 1.03, 3.35 - L, z * 1.03), a, V(-x * 0.1, L, -z * 0.1), CELL.strand, n, light(0.42), [1, 0, 1.6], light(0.95));
    }
    for (let i = 0; i < (o.blooms || 0); i++) {
      const w = i * 2.39996 + 0.5,
        b = B[i % B.length],
        u = 0.18 + r() * 0.75,
        q = Math.sqrt(1 - u * u),
        d = V(q * Math.cos(w), u, q * Math.sin(w)),
        p = d.clone().multiply(V(1, b.f, 1)).multiplyScalar(b.R * 1.1).add(b.c),
        a = V(d.z, 0, -d.x).normalize().multiplyScalar(0.2),
        e = V(0, 0, 0).crossVectors(d, a).normalize().multiplyScalar(-0.2);
      s.card(p, a, e, CELL[i % 5 < 3 ? 'bloomA' : 'bloomB'], d.lerp(up, 0.5).normalize(), [1.1, 1.1, 1.1], [0, 0, 0.6]);
    }
    return s.geo();
  }
  // what throws the shadow: a few flat clusters at crown height and a bare trunk
  function shade(o) {
    const s = new Shape(),
      r = rng(4),
      W = [1, 1, 1],
      K = [0, 0, 0],
      up = V(0, 1, 0);
    for (const [x, y, z, R] of o.blobs)
      for (let i = 0; i < (R > 0.7 ? 3 : 2); i++) {
        const f = V(r() - 0.5, 1.4, r() - 0.2).normalize(),
          a = V(r() - 0.5, 0, r() - 0.5).cross(f).normalize().multiplyScalar(R * 0.95),
          b = V(0, 0, 0).crossVectors(f, a);
        s.card(V(x + (r() - 0.5) * R, y - 0.1 * i, z + (r() - 0.5) * R), a, b, CELL[o.cell], up, W, K);
      }
    if (o.trunk) {
      const [P, a, b] = o.trunk[0];
      for (let j = 1; j < P.length; j++)
        for (const [dx, dz] of [
          [1, 0],
          [0, 1],
        ]) {
          const w = lerp(a, b, j / P.length),
            A = V(...P[j - 1]),
            C = V(...P[j]),
            e = [V(A.x - dx * w, A.y, A.z - dz * w), V(A.x + dx * w, A.y, A.z + dz * w), V(C.x + dx * w, C.y, C.z + dz * w), V(C.x - dx * w, C.y, C.z - dz * w)].map((p) =>
              s.v(p, up, WHITE, W, K),
            );
          s.i.push(e[0], e[1], e[2], e[0], e[2], e[3]);
        }
    }
    return s.geo();
  }
  const GEO_ICO = new THREE.IcosahedronGeometry(1, 1);

  // Each species: its shape at size 1, and its leaf colours in autumn, winter, spring, summer.
  const KINDS = {
    camphor: {
      cell: 'ever', sheet: 'herb', bark: 'old', ever: 1, cards: 250, size: 0.5, flat: 0.74, seed: 3, wood: '#a07860',
      blobs: [[0, 3.6, 0, 1.2], [1.3, 3.05, 0.3, 1], [-1.35, 3.1, 0.2, 1.05], [0.3, 2.95, 1.15, 0.9], [-0.4, 3.05, -1.2, 1], [0.85, 4, -0.4, 0.85], [-0.7, 4.1, 0.1, 0.85], [2.05, 2.65, -0.2, 0.62], [-2.1, 2.7, -0.1, 0.66]],
      trunk: [
        [[[0, -0.3, 0], [0.05, 0.5, 0], [-0.04, 1.2, 0], [0, 2, 0], [0, 3, 0]], 0.36, 0.2],
        [[[0, 1.1, 0], [0.6, 1.8, 0.15], [1.4, 2.7, 0.25]], 0.2, 0.08],
        [[[0, 1.2, 0], [-0.7, 1.9, 0.1], [-1.5, 2.8, 0.15]], 0.21, 0.08],
        [[[0, 1.4, 0], [0.15, 2, 0.6], [0.25, 2.7, 1]], 0.15, 0.07],
        [[[0.1, 0.1, 0.1], [0.4, 0, 0.35], [0.75, -0.16, 0.6]], 0.17, 0.05],
        [[[-0.1, 0.1, 0.1], [-0.45, 0, 0.3], [-0.85, -0.16, 0.45]], 0.17, 0.05],
      ],
      leaf: [['#d9cd5a', '#e2c156'], ['#5f9a70', '#568f6c'], ['#a5d85e', '#92cf58'], ['#55ab50', '#4aa352']],
    },
    apple: {
      cell: 'broad', cards: 150, size: 0.46, flat: 0.86, seed: 9,
      blobs: [[0, 2.95, 0, 1.15], [0.72, 2.75, 0.3, 0.8], [-0.75, 2.7, 0.2, 0.84], [0.1, 2.6, -0.6, 0.8], [0.12, 3.5, 0, 0.8], [0.05, 2.55, 0.72, 0.8]],
      trunk: [[[[0, -0.2, 0], [0.1, 0.7, 0.02], [-0.05, 1.4, 0], [0.05, 2.5, 0]], 0.2, 0.11], [[[0, 1.2, 0], [0.4, 1.9, 0.1], [0.75, 2.6, 0.2]], 0.11, 0.05], [[[0, 1.1, 0], [-0.4, 1.8, 0], [-0.8, 2.6, 0.1]], 0.11, 0.05]],
      leaf: [['#f2a83a', '#ee9433', '#f0bd48'], ['#ffffff', '#f4f7ff'], ['#fff4f4', '#ffeaf0'], ['#7ac451', '#6cbb4e']],
    },
    birch: {
      cell: 'small', cards: 130, size: 0.36, flat: 0.95, seed: 21, core: 0.68, bark: 'birch', wood: '#ffffff',
      blobs: [[0.1, 4.75, 0, 0.56], [0.3, 4.1, 0.1, 0.7], [-0.3, 3.6, 0, 0.72], [0.36, 3.05, -0.1, 0.68], [-0.22, 2.65, 0.2, 0.55]],
      trunk: [[[[0, -0.2, 0], [0.05, 1.1, 0], [-0.03, 2.3, 0], [0.06, 3.5, 0], [0.1, 4.8, 0]], 0.115, 0.035], [[[0.08, -0.2, 0.1], [0.3, 0.9, 0.12], [0.36, 2, 0.1], [0.4, 3.1, 0]], 0.08, 0.035]],
      leaf: [['#f7ca3e', '#f9d95c', '#f2b838'], ['#ffffff', '#eef4ff'], ['#bfe46c', '#aede66'], ['#93d45c', '#a2da68']],
    },
    pine: {
      cell: 'needle', ever: 1, cards: 135, size: 0.52, flat: 0.44, seed: 5, wood: '#b07a62', core: 0.86, lean: 1, mid: [0.6],
      blobs: [[0.95, 3.95, 0, 1], [1.75, 3.35, 0.2, 0.85], [0.1, 3.05, 0.35, 0.82], [0.6, 3.4, -0.6, 0.8], [2.3, 2.75, -0.1, 0.6], [-0.45, 2.45, -0.1, 0.5]],
      trunk: [[[[-0.1, -0.25, 0], [0.0, 0.6, 0], [0.28, 1.4, 0], [0.45, 2.3, 0], [0.95, 3.7, 0]], 0.2, 0.08], [[[0.35, 1.9, 0], [1, 2.5, 0], [2.1, 2.7, 0]], 0.1, 0.04], [[[0.3, 1.7, 0], [0, 2.2, 0.1], [-0.35, 2.4, 0]], 0.08, 0.04]],
      leaf: [['#5f9468', '#6b9c62'], ['#5a8f7c', '#548876'], ['#6fb36a', '#7dbb68'], ['#459a68', '#4fa268']],
    },
    willow: {
      cell: 'small', cards: 110, size: 0.44, flat: 0.8, seed: 14, strands: 60,
      blobs: [[0, 3.55, 0, 1.15], [0.9, 3.2, 0, 0.82], [-0.9, 3.2, 0.1, 0.82], [0, 3.15, 0.85, 0.75], [0, 3.2, -0.85, 0.75]],
      trunk: [[[[0, -0.2, 0], [-0.12, 0.7, 0], [0.06, 1.5, 0], [0, 3, 0]], 0.25, 0.13], [[[0, 1.3, 0], [0.5, 2.2, 0.1], [0.9, 3.1, 0]], 0.13, 0.05], [[[0, 1.4, 0], [-0.5, 2.3, 0.1], [-0.9, 3.1, 0.1]], 0.13, 0.05]],
      leaf: [['#dcc752', '#d0bb48'], ['#d6cbb4', '#cfc4b0'], ['#c3e36e', '#b4db66'], ['#95cf62', '#88c65e']],
    },
    cherry: {
      cell: 'broad', cards: 165, size: 0.46, flat: 0.72, seed: 17, wood: '#9a6c64',
      blobs: [[0, 3.55, 0, 1.1], [1.15, 3.05, 0.2, 0.88], [-1.15, 3.1, 0.1, 0.92], [0.1, 2.72, 0.85, 0.86, 0.84], [-0.2, 3.05, -0.95, 0.85], [0.65, 3.75, -0.3, 0.7]],
      trunk: [[[[0, -0.2, 0], [0.08, 0.6, 0], [0.02, 1.2, 0], [-0.35, 2.1, 0], [-0.9, 3, 0]], 0.2, 0.07], [[[0.02, 1.05, 0], [0.45, 1.9, 0.05], [1, 2.9, 0.15]], 0.15, 0.06], [[[0.2, 1.4, 0], [0.15, 2.2, 0.3], [0.2, 2.8, 0.7]], 0.09, 0.04]],
      leaf: [['#dc4a33', '#e5623a', '#c93a3c'], ['#ffffff', '#f2f6ff'], ['#ffb0ca', '#ffc2d6', '#ff9dbf'], ['#5db557', '#52ab56']],
    },
    bush: {
      cell: 'ever', sheet: 'herb', ever: 1, cards: 46, size: 0.27, flat: 0.86, seed: 31, blooms: 11,
      blobs: [[0, 0.5, 0, 0.62], [0.5, 0.36, 0.12, 0.45], [-0.48, 0.38, 0.05, 0.48]],
      leaf: [['#c28a42', '#a8a24a', '#c9683e', '#8f9e4c'], ['#5f9a6c', '#558f68'], ['#8bd066', '#7cc75e'], ['#52a85a', '#5fb35a']],
    },
  };

  /* ---------- materials ---------- */
  const extra = { uTreeEye:{value:new THREE.Vector4()}, uBare: { value: 0 }, uYou: { value: new THREE.Vector2(0, 999) }, uPortrait: { value: new THREE.Vector4() }, uTall: { value: 1 }, uCool: { value: new THREE.Color(1, 1, 1) } };
  // one gust rolls over the whole cove, so grass, bushes and crowns answer each other
  const HEAD = 'varying vec3 vWN,vWP;\n'; // the end of what patch() declares
  const GUST = 'float gust(vec2 p){return .5+.5*sin(uTime*.8-p.x*.16-p.y*.1+sin(uTime*.23+p.y*.07)*1.6);}\n';
  const LOD = 'float lod(vec2 u){vec2 a=dFdx(u)*512.,b=dFdy(u)*512.;return max(0.,.5*log2(max(dot(a,a),dot(b,b))));}\n';
  // Shorten just the stems in the path from the subject to the lens.
  // A tapered edge keeps the flowers beside and behind the subject upright.
  const PORTRAIT = `
    uniform vec4 uPortrait;
    float stemHeight(vec2 p) {
      if (uPortrait.z <= 0.) return 1.;
      float along=dot(p,uPortrait.xy), side=abs(dot(p,vec2(uPortrait.y,-uPortrait.x)));
      float width=mix(uPortrait.w,.48,clamp(along/uPortrait.z,0.,1.));
      float front=smoothstep(-.62,.04,along)*(1.-smoothstep(uPortrait.z,uPortrait.z+.4,along));
      return 1.-.96*front*(1.-smoothstep(width*.68,width+.26,side));
    }
  `;
  const leafMat = (map, key, o = {}) =>
    patch(new THREE.MeshLambertMaterial({ map, vertexColors: true, alphaTest: 0.5, side: THREE.DoubleSide }), {
      soft: 1, snow: o.herb ? 0 : 1, cut: 1, rim: o.herb ? 0 : 0.42, plant: key, ...o,
      extra(s) {
        Object.assign(s.uniforms, extra);
        s.vertexShader =
          s.vertexShader
            .replace(HEAD, HEAD + 'uniform vec4 uTreeEye;uniform float uBare;uniform vec2 uYou;uniform vec3 uCool;attribute vec3 aK;\n' + GUST + (o.herb ? PORTRAIT : ''))
            .replace('#include <color_vertex>', o.herb ? 'vColor=color;' : 'vColor=color*mix(vec3(1.),instanceColor*mix(uCool,vec3(1.),smoothstep(.55,1.05,color.g)),aK.x);')
            .replace('#include <uv_vertex>', '#include <uv_vertex>\n' + (o.herb ? 'vMapUv.x+=instanceColor.r*aK.x;' : ''))
            .replace(
              '#include <begin_vertex>',
              `#include <begin_vertex>
      transformed*=1.-uBare*aK.y; vec3 at=instanceMatrix[3].xyz; float gu=gust(at.xz)*uWind;` +
                (o.herb
                  ? `vec3 pu=vec3(at.x-uYou.x,0.,at.z-uYou.y); float pl=length(pu.xz);
      transformed*=stemHeight(pu.xz); float hh=transformed.y;
      vec3 off=vec3(sin(uTime*1.9+at.x*1.3)*.05+gu*.12,0.,cos(uTime*1.6+at.z*1.7)*.05)*hh+pu/max(pl,.2)*smoothstep(1.,.25,pl)*hh*.7;
      transformed+=off*mat3(instanceMatrix)/dot(instanceMatrix[0].xyz,instanceMatrix[0].xyz);`
                  : `float hh=max(0.,position.y-.5);
      vec3 off=vec3(sin(uTime*.9+at.x*.5)*.4+gu*1.3,0.,cos(uTime*.7+at.z*.6)*.5)*.014*hh*hh*.6;
      off+=vec3(sin(uTime*2.3+position.x*3.+position.z*2.+at.x),sin(uTime*2.9+position.x*2.6-position.z*3.+at.z)*.8,cos(uTime*2.1+position.z*3.4))*.028*aK.z*(.45+gu);
      transformed+=off*mat3(instanceMatrix)/dot(instanceMatrix[0].xyz,instanceMatrix[0].xyz);
      // A tree is one instance. Ease it down as a whole along the sightline.
      if(uTreeEye.w > -99.){
        vec2 ray=uTreeEye.xz-uYou; float len=max(.01,length(ray));ray/=len;
        vec2 diff=at.xz-uYou;float along=dot(diff,ray);
        float side=abs(dot(diff,vec2(ray.y,-ray.x)));
        float scale=length(instanceMatrix[0].xyz);
        float cover=smoothstep(-.45,.4,along)*(1.-smoothstep(len,len+1.,along))*
          (1.-smoothstep(1.08*scale,2.04*scale,side))*
          smoothstep(-.3,1.,at.y+5.4*scale-mix(uTreeEye.w,uTreeEye.y,along/len));
        transformed*=1.-cover;
      }`),
            );
        // snow lies on the round top of the whole crown; the leaves only fray its edge
        s.fragmentShader = s.fragmentShader.replace(/diffuseColor\.rgb=mix\(diffuseColor\.rgb,vec3\(\.93,\.96,1\.\),uSnow\*smoothstep\(\.45,\.72,normalize\(vWN\)\.y\+uFresh\*\.16\)\);/, 'float lf=sampledDiffuseColor.g-.72; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93,.96,1.)*(1.+lf*.22),uSnow*smoothstep(.12,.5,normalize(vWN).y+uFresh*.2+lf*.8));');
        // far away the small gaps between leaves close instead of the leaves thinning out
        s.fragmentShader = LOD + s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.a*=1.+lod(vMapUv)*.3;');
      },
    });

  // the same shape in a wrapping of its own: nothing is copied
  const borrow = (g) => {
    const q = new THREE.BufferGeometry();
    q.index = g.index;
    q.attributes = { ...g.attributes };
    q.boundingSphere = g.boundingSphere;
    q.boundingBox = g.boundingBox;
    return q;
  };

  /* ---------- drawing only what is seen ---------- */
  // Every kind has all its places in `all`; `pick` copies the visible ones to the front of the mesh.
  const banks = [],
    side = new Float64Array(20), // the edges of the picture
    REST = 1 << 7; // a layer no camera looks at
  // called before a picture that makes new shadows
  const cast = () => {
    for (const b of banks) if (b.sh) b.sh.layers.set(2);
  };
  const M4 = new THREE.Matrix4(),
    QU = new THREE.Quaternion(),
    EU = new THREE.Euler(),
    Q2 = new THREE.Quaternion(),
    UP = V(0, 1, 0),
    V3 = V(0, 0, 0),
    V4 = V(0, 0, 0);
  class Bank {
    constructor(scene, geo, mat, L, { h = 1, r = 1, far = 90, shadow, tint = 1 } = {}) {
      const n = Math.max(1, L.length);
      this.L = L;
      this.far = far;
      this.h = h;
      this.r = r;
      this.on = true;
      this.all = new Float32Array(n * 16);
      this.tint = tint ? new Float32Array(n * 3).fill(1) : null;
      this.keep = 1; // share of the places in use, less in winter
      this.at = new Float64Array(n * 4); // x, z, height of the middle, size
      L.forEach((o, i) => {
        this.at.set([o.x, o.z, o.y + h * o.s, r * o.s], i * 4);
        M4.compose(V(o.x, o.y, o.z), QU.setFromEuler(EU.set(o.rx || 0, o.r, 0)), V(o.s, o.s * (o.h || 1), o.s));
        M4.toArray(this.all, i * 16);
      });
      const make = (g, m) => {
        const q = new THREE.InstancedMesh(g, m, n);
        q.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
        q.frustumCulled = false;
        q.count = 0;
        scene.add(q);
        return q;
      };
      this.m = make(geo, mat);
      if (tint) {
        this.m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3);
        this.m.instanceColor.setUsage(THREE.DynamicDrawUsage);
      }
      if (shadow && !FIRE_LITE) {
        // drawn only while the shadow is made: it has nothing to draw in the picture itself
        const q = (this.sh = make(shadow, mat));
        q.castShadow = true;
        q.instanceColor = this.m.instanceColor;
        q.onBeforeShadow = () => (q.count = q.userData.n);
        q.onAfterShadow = () => ((q.count = 0), (q.layers.mask = REST)); // and out of the way until the next shadow
        q.userData.n = 0;
      }
      banks.push(this);
    }
    // tip one place from its foot: ax, az in radians
    lean(o, ax, az) {
      const i = this.L.indexOf(o);
      if (i < 0) return;
      M4.compose(V3.set(o.x, o.y, o.z), QU.setFromEuler(EU.set(ax, 0, az)).multiply(Q2.setFromAxisAngle(UP, o.r)), V4.set(o.s, o.s * (o.h || 1), o.s));
      M4.toArray(this.all, i * 16);
      this.stale = true;
    }
    pick(P, fx, fz, bend, slack, sr) {
      const { L, all, tint, m, sh, at, far } = this,
        A = m.instanceMatrix.array,
        C = tint && m.instanceColor.array,
        S = !Pace.fire && sh && sh.instanceMatrix.array,
        N = this.on ? Math.floor(L.length * this.keep) : 0;
      // thousands of blades are asked while you walk: plain numbers side by side are read much faster than objects
      for (let j = 0; j < 5; j++) {
        const p = P[j];
        side[j * 4] = p.normal.x;
        side[j * 4 + 1] = p.normal.y;
        side[j * 4 + 2] = p.normal.z;
        side[j * 4 + 3] = p.constant;
      }
      let n = 0,
        k = 0;
      for (let i = 0; i < N; i++) {
        const x = at[i * 4],
          z = at[i * 4 + 1],
          dx = x - fx,
          dz = z - fz,
          d2 = dx * dx + dz * dz;
        if (d2 > far * far) continue;
        const R = at[i * 4 + 3],
          y = at[i * 4 + 2] - d2 * bend,
          pad = R + slack + Math.sqrt(d2) * 0.05;
        let see = true;
        for (let j = 0; j < 20; j += 4)
          if (side[j] * x + side[j + 1] * y + side[j + 2] * z + side[j + 3] < -pad) {
            see = false;
            break;
          }
        const f = i * 16;
        if (see) {
          for (let j = 0; j < 16; j++) A[n * 16 + j] = all[f + j];
          if (C) for (let j = 0; j < 3; j++) C[n * 3 + j] = tint[i * 3 + j];
          n++;
        }
        if (S && d2 < (sr + R * 2) ** 2 && Slim.casts(x, at[i * 4 + 2], z, R + 1.5)) {
          for (let j = 0; j < 16; j++) S[k * 16 + j] = all[f + j];
          k++;
        }
      }
      const put = (a, len) => {
        a.clearUpdateRanges();
        a.addUpdateRange(0, len);
        a.needsUpdate = true;
      };
      m.count = n;
      m.visible = n > 0;
      if (n) {
        put(m.instanceMatrix, n * 16);
        if (C) put(m.instanceColor, n * 3);
      }
      if (sh) {
        sh.userData.n = k;
        sh.visible = k > 0;
        if (k) put(sh.instanceMatrix, k * 16);
      }
    }
  }

  /* ---------- planting ---------- */
  function* build(E) {
    const { W, scene, height, clear, pathD, pondD, lilyD, shoreD, beachW, wallNear, open, inGarden, LIPS, lipS, lipK, SEAWALL, gateK } = E,
      r = rng(77),
      T = Object.fromEntries(Object.keys(KINDS).map((k) => [k, []])),
      tree = treeSheet(),
      herb = herbSheet(),
      boxes = W.blocks.filter((b) => b.length > 3),
      rounds = W.blocks.filter((b) => b.length === 3);
    // how far from the nearest wall, fence, house or barrel
    const built = (x, z) => {
      let d = 9;
      const C = cellAt(x, z);
      for (const o of C.boxes) {
        const X = x - o.b[0],
          Z = z - o.b[1];
        if (Math.abs(X) > 7 || Math.abs(Z) > 7) continue;
        d = Math.min(d, Math.max(Math.abs(X * o.q - Z * o.s) - o.b[2], Math.abs(X * o.s + Z * o.q) - o.b[3]));
      }
      for (const [a, c, q] of C.rounds) if (Math.abs(x - a) < 3 && Math.abs(z - c) < 3) d = Math.min(d, Math.hypot(x - a, z - c) - q);
      return d;
    };
    // things in reach of each 4 m square, listed once: thousands of places are tried for grass
    const cells = new Map();
    const cellAt = (x, z) => {
      const i = Math.floor(x / 4),
        j = Math.floor(z / 4),
        k = i * 1000 + j;
      let c = cells.get(k);
      if (!c) {
        const reach = (b, r) => Math.abs(b[0] - i * 4 - 2) < r + 2 && Math.abs(b[1] - j * 4 - 2) < r + 2;
        c = { boxes: boxes.filter((b) => reach(b, 7)).map((b) => ({ b, s: Math.sin(b[4] || 0), q: Math.cos(b[4] || 0) })), rounds: rounds.filter((b) => reach(b, 3)), steps: W.steps.filter((s) => reach(s, 1)) };
        cells.set(k, c);
      }
      return c;
    };
    const trees = (W.trees = []),
      add = (k, x, z, s, o = {}) => {
        const t = { x, z, y: height(x, z) - 0.05, s, r: (r() - 0.5) * (k === 'bush' ? 1.6 : 0.8), v: r(), k, ...o };
        if (k === 'apple' || k === 'cherry') t.fruit = 1;
        T[k].push(t);
        if (k !== 'bush') trees.push(t);
        return t;
      };
    const near = (x, z, q) => trees.some((o) => Math.hypot(o.x - x, o.z - z) < q * (o.s + 0.4)) || T.bush.some((o) => Math.hypot(o.x - x, o.z - z) < 1.3);
    // composed by hand: each corner of the cove has its own tree
    for (const [k, x, z, s] of [
      ['camphor', -30.6, -26.6, 1.75],
      ['willow', -17.6, 7.2, 1.12],
      ['apple', 12.4, -5.4, 0.85],
      ['apple', -5.6, 14.2, 0.9],
      // small fruit trees beside the lanes
      ['apple', -24, 0.4, 0.85],
      ['cherry', -33.2, 8.4, 0.95],
      ['cherry', 23, -13, 0.85],
      ['cherry', 4.2, 12, 0.78],
      ['cherry', -33.4, -11, 1.1],
      // the avenue, in pairs; open to the west where the town garden shows
      ['birch', 30.8, 2.6, 1.04],
      ['birch', 29.6, -3.6, 1.05],
      ['birch', 21.6, -7.4, 1],
      ['birch', 28, -8.4, 1.1],
      ['birch', 29.2, -13.8, 1.05],
      // the cliff
      ['pine', 34, -25, 1.15],
      ['pine', 31.6, -18.4, 0.95],
      ['pine', 23.7, -26, 0.86],
      ['pine', 25.4, -28, 1.02],
      ['pine', 31.6, -22.4, 0.9],
      ['pine', 35.6, -31.4, 1.2],
      // the far cove
      ['camphor', 41.6, -11.6, 1.3],
      ['willow', 66.6, 15.4, 1.1],
      ['cherry', 51.4, -5.6, 0.95],
      ['cherry', 59.6, -4.2, 0.9],
      ['cherry', 50.9, -10.2, 1],
      ['cherry', 61, -9, 0.85],
      ['apple', 50.2, -1.4, 0.85],
      ['apple', 68.6, 1.6, 0.95],
      ['apple', 43.4, 12.8, 0.9],
      ['pine', 75.6, -20.6, 1.1],
      ['pine', 66.4, -19.8, 0.95],
      ['pine', 74.4, -13, 0.9],
      ['birch', 38.8, -1.4, 1],
      ['birch', 41.4, -5.6, 1.05],
      ['birch', 71.8, 6.4, 1.05],
      ['birch', 73.6, 1.6, 1],
    ]) {
      if (shoreD(x, z) < 1 || (built(x, z) < 0.5 && k !== 'camphor')) {
        if (/test/.test(location.hash)) console.log('no room for', k, x, z);
        continue;
      }
      add(k, x, z, s);
      W.blocks.push([x, z, k === 'camphor' ? 0.7 : 0.42]);
    }
    Projects.plant(add); // the orchard; projects.js lets it grow
    yield;
    // round the edges they stand in groves of one kind, so the colours come in big calm masses
    for (let i = 0, n = 0; i < 1600 && n < 56; i++) {
      const x = r() * 90 - 45,
        z = r() * 72 - 38,
        edge = x < -32 || x > 29;
      if (!edge && r() > 0.25) continue;
      if (!clear(x, z, 1.2) || !open(x, z) || height(x, z) > 8.5 || built(x, z) < 1.3 || near(x, z, 2)) continue;
      const g = Math.sin(x * 0.19 + 1.3) + Math.sin(z * 0.23 + x * 0.07),
        k = x > 20 && z < -9 ? 'pine' : g > 0.75 ? 'cherry' : g > 0 ? (r() < 0.5 ? 'apple' : 'cherry') : g > -0.8 ? 'birch' : r() < 0.6 ? 'pine' : 'camphor';
      add(k, x, z, (k === 'camphor' ? 1.05 : 0.95) + r() * 0.35);
      W.blocks.push([x, z, 0.45]);
      n++;
    }
    // the same round the far cove, thick along its rim
    for (let i = 0, n = 0; i < 1400 && n < 34; i++) {
      const x = 34 + r() * 52,
        z = r() * 60 - 36,
        edge = x < 41 || x > 70 || z > 15;
      if (!edge && r() > 0.12) continue;
      if (!clear(x, z, 1.2) || !open(x, z) || height(x, z) > 8.5 || built(x, z) < 1.3 || near(x, z, 2) || W.meadow(x, z) > 0) continue;
      add(x < 42 ? (r() < 0.6 ? 'birch' : 'cherry') : x > 69 && z < -4 ? 'pine' : r() < 0.6 ? 'cherry' : 'birch', x, z, 0.95 + r() * 0.35);
      W.blocks.push([x, z, 0.45]);
      n++;
    }
    // more fruit to shake: every stretch of lane has a tree on its far side, never one that hides the walker
    const hides = (x, z) =>
      Object.values(E.PLACES).some((p) => Math.abs(x - p[0]) < 2.6 && z > p[1] && z < p[1] + 9) || (Math.abs(x) < 8 && z > -16) || E.PATHS.some((p) => p.some((q) => Math.abs(q[0] - x) < 1.5 && z > q[1] && z < q[1] + 5));
    for (const p of E.PATHS)
      for (let i = 2; i < p.length - 1; i += 2)
        for (const s of [2.6, -2.6, 3.8, -3.8]) {
          const dx = p[i + 1][0] - p[i - 1][0],
            dz = p[i + 1][1] - p[i - 1][1],
            q = Math.hypot(dx, dz) || 1,
            x = p[i][0] - (dz / q) * s,
            z = p[i][1] + (dx / q) * s;
          if (x < -33 || x > 72 || z > 13 || z < -28 || !clear(x, z, 0.9) || hides(x, z) || built(x, z) < 0.9 || near(x, z, 1.7)) continue;
          if (trees.some((o) => o.fruit && Math.hypot(o.x - x, o.z - z) < 7.5)) continue;
          add(r() < 0.55 ? 'apple' : 'cherry', x, z, 0.78 + r() * 0.16);
          W.blocks.push([x, z, 0.42]);
          break;
        }
    yield;
    // low hedges that lead the eye along the lanes
    const bush = (x, z, s, rad) => {
      add('bush', x, z, s);
      W.blocks.push([x, z, rad]);
    };
    for (const [a, b, c, d] of [
      [7.4, 1.6, 7.4, -3.2],
      [11.8, -1.6, 11.8, -3.3], // south of it is the way in to the vegetable garden, once the salon stands
      [-4.6, 13.8, -1.8, 14.4],
      [-19, -10.7, -16.4, -11],
    ]) {
      const n = Math.round(Math.hypot(c - a, d - b) / 0.85);
      for (let i = 0; i <= n; i++) {
        const x = lerp(a, c, i / n),
          z = lerp(b, d, i / n);
        if (pathD(x, z) < 0.45 || pondD(x, z) < 0.5 || wallNear(x, z, 0) || built(x, z) < 0.35) continue;
        bush(x, z, 0.82 + (i % 2) * 0.1, 0.5);
      }
    }
    for (let i = 0, n = 0; i < 1000 && n < 54; i++) {
      const x = i % 3 ? r() * 76 - 38 : 36 + r() * 38,
        z = r() * 60 - 32;
      if (z > 14 || W.meadow(x, z) > 0.2 || !clear(x, z, 0.5) || built(x, z) < 0.7 || near(x, z, 1.1)) continue;
      // two or three together, big and small
      bush(x, z, 0.85 + r() * 0.45, 0.6);
      n++;
      const a = r() * TAU,
        x2 = x + Math.cos(a) * 1.15,
        z2 = z + Math.sin(a) * 1.15;
      if (r() < 0.6 && clear(x2, z2, 0.5) && built(x2, z2) > 0.5) {
        bush(x2, z2, 0.6 + r() * 0.2, 0.45);
        n++;
      }
    }
    W.underTrees(trees.map((o) => (o.k === 'camphor' ? { x: o.x, z: o.z, s: o.s * 1.25 } : o.k === 'birch' ? { x: o.x, z: o.z, s: o.s * 0.75 } : o)));

    yield;
    const mats = { tree: leafMat(tree, 'tree'), herb: leafMat(herb, 'bush') },
      flowerM = leafMat(herb, 'herb', { herb: 1 });
    const leafy = Object.entries(KINDS).map(([k, o]) => {
      const b = new Bank(scene, (o.geo = crown(o)), mats[o.sheet || 'tree'], T[k], {
        h: k === 'bush' ? 0.5 : 2.6,
        r: k === 'bush' ? 1 : k === 'camphor' ? 3.4 : 2.9,
        shadow: shade(o),
      });
      b.k = o;
      return b;
    });

    yield;
    // The stairs and surrounding buildings are fixed during generation.
    // Only inspect the ones in reach, avoiding a fresh list for every blade.
    function nearStep(x, z, radius) {
      const steps = cellAt(x, z).steps;
      for (let i = 0; i < steps.length; i++) {
        const dx = x - steps[i][0], dz = z - steps[i][1];
        if (dx * dx + dz * dz < radius * radius) return true;
      }
      return false;
    }
    const floored = (x, z) => Cafe.floor(x, z + .2) || Cafe.floor(x, z - .2) || Cafe.floor(x, z - .85) ||
      Cafe.floor(x + .2, z) || Cafe.floor(x - .2, z) || Projects.bare(x, z) || nearStep(x, z, .36);
    /* grass: thick in the meadow, tufts along lanes, walls and steps, thin elsewhere */
    const G = [],
      land = (x, z) => shoreD(x, z) > beachW(x) + 0.15 && pathD(x, z) > 0.12 && pondD(x, z) > 0.35 && !inGarden(x, z, 0.1),
      foot = (x, z) => {
        if (x < -12) for (const l of LIPS) if (lipK(l, x) > 0.4 && gateK(l, x) < 0.1) { const s = lipS(l, x, z); if (s > -0.42 && s < 0.72) return s < -0.12 || s > 0.58 ? 1 : -1; }
        if (x > SEAWALL.x0 && x < SEAWALL.x1) { const s = shoreD(x, z) - beachW(x); if (s > -0.3 && s < 1) return s > 0.6 && gateK(SEAWALL, x) < 0.1 ? 1 : -1; }
        return 0;
      };
    for (let i = 0; i < 130000 && G.length < 12600; i++) {
      if (i % 3000 === 2999) yield;
      const md = i % 5 < 1,
        far = i % 3 === 0,
        x = md ? (far ? 50 + r() * 14 : 0.5 + r() * 18) : far ? 36 + r() * 42 : r() * 78 - 39,
        z = md ? (far ? 3.4 + r() * 10 : 6.6 + r() * 11.4) : r() * 63 - 40;
      if (z > 22.5 || shoreD(x, z) <= beachW(x) + .15) continue;
      const p = pathD(x, z);
      if (p <= .12) continue;
      const pond = pondD(x, z);
      if (pond <= .35 || inGarden(x, z, .1)) continue;
      const m = W.meadow(x, z),
        b = built(x, z),
        f = foot(x, z);
      if (b < 0.02 || f < 0 || floored(x, z)) continue;
      const drift = Math.sin(x * 0.5 + 2) * Math.sin(z * 0.43) * 0.5 + 0.5,
        w = Math.max(md ? m : 0, 0.1 + 0.32 * drift * drift, z > 14 ? 0.3 : 0, p < 0.5 ? 0.42 : 0, b < 0.4 ? 0.95 : 0, f ? 1 : 0, smooth(1.2, 0.5, pond) * 0.8);
      if (r() > w) continue;
      const snug = b < 0.4 || f;
      G.push({ x, z, y: height(x, z) - 0.03, s: 0.85 + r() * 0.4, h: (m > 0.3 ? 1.5 + r() * 0.8 : snug ? 1.15 : p < 0.5 ? 0.75 : 0.8 + drift * 0.6) * (0.85 + r() * 0.3), r: r() * TAU, m });
    }
    yield 0.76;
    G.sort(() => r() - 0.5);
    const gs = new Shape(),
      dn = V(0, 1, 0);
    for (let i = 0; i < 6; i++) {
      const a = i * 1.05 + 0.3,
        R = 0.05 + (i % 2) * 0.09,
        H = 0.27 + ((i * 2) % 3) * 0.07,
        dx = Math.cos(a),
        dz = Math.sin(a),
        w = 0.036,
        q = (o, y, k, t) => gs.v(V(dx * (R + o) - dz * w * k, y, dz * (R + o) + dx * w * k), dn, WHITE, [t, t, t], [0, 0, 0]),
        e = [q(0, 0, -1, 0), q(0, 0, 1, 0), q(0.045, H * 0.62, 0.95, 0.6), q(0.045, H * 0.62, -0.95, 0.6), q(0.16, H, 0, 1)];
      gs.i.push(e[0], e[1], e[2], e[0], e[2], e[3], e[3], e[2], e[4]);
    }
    const gu = { uDry: { value: col('#e8d58a') } },
      bladeM = patch(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), {
        soft: 1, rim: 0, plant: 'grass',
        extra(s) {
          Object.assign(s.uniforms, extra, gu, { uG1: W.gu.uG1, uG2: W.gu.uG2 });
          s.vertexShader =
            s.vertexShader
              .replace(HEAD, HEAD + 'uniform vec2 uYou;uniform float uTall;uniform vec3 uG1,uG2,uDry;\n' + GUST + PORTRAIT)
              .replace(
                '#include <color_vertex>',
                // the foot takes the colour of the ground it stands in (same sum as the ground), the tip catches light
                `vec3 at=instanceMatrix[3].xyz; float n=.5+.5*sin(at.x*.31+sin(at.z*.23)*2.)*sin(at.z*.27+1.7);
        vec3 gr=mix(uG1,uG2,smoothstep(.3,.72,n)); float tl=length(instanceMatrix[1].xyz), ripe=smoothstep(1.3,2.,tl)*fract(at.x*7.3+at.z*3.1);
        vColor=mix(gr*vec3(.7,.78,.76),mix(gr*vec3(1.24,1.2,1.),uDry,ripe*.75),color.r);`,
              )
              .replace(
                '#include <begin_vertex>',
                `#include <begin_vertex>
        { float fd=distance(at.xz,uFocus.xz); transformed.y*=stemHeight(at.xz-uYou)*uTall*smoothstep(29.,22.,fd); float hh=transformed.y*length(instanceMatrix[1].xyz);
        vec2 pu=at.xz-uYou; float pl=length(pu),near=smoothstep(1.05,.2,pl);
        vec2 off=vec2(sin(uTime*2.1+at.x*1.1+at.z*.7)*.09+gust(at.xz)*.34,cos(uTime*1.7+at.z*1.3)*.08)*uWind*hh*color.r+pu/max(pl,.15)*near*hh*1.1*color.r;
        transformed.y*=1.-near*.45*color.r;
        transformed+=vec3(off.x,0.,off.y)*mat3(instanceMatrix)/dot(instanceMatrix[0].xyz,instanceMatrix[0].xyz); }`,
              );
        },
      });
    const grass = new Bank(scene, gs.geo(), bladeM, G, { h: 0.2, r: 0.5, far: 29, tint: 0 });
    grass.m.receiveShadow = true;

    /* flowers in drifts of one kind; where the drifts lie follows lanes, walls and the meadow */
    yield;
    const F = [],
      free = (x, z) => land(x, z) && built(x, z) > 0.12 && foot(x, z) >= 0 && pathD(x, z) > 0.25 && !floored(x, z);
    for (let i = 0, n = 0; i < 9000 && n < 132; i++) {
      const md = n < 44,
        far = i % 3 === 0,
        cx = md ? (far ? 50.5 + r() * 13 : 1 + r() * 18) : far ? 36 + r() * 38 : r() * 70 - 35,
        cz = md ? (far ? 4 + r() * 9 : 7 + r() * 11) : r() * 50 - 33,
        p = pathD(cx, cz);
      if (md ? W.meadow(cx, cz) < 0.5 : !(p > 0.35 && p < 1.1) && built(cx, cz) > 0.7 && cz < 14.5) continue;
      if (!free(cx, cz)) continue;
      const v = (r() * 4) | 0,
        a = r() * TAU,
        big = md ? 12 : 7;
      n++;
      for (let j = 0; j < big; j++) {
        // a long soft oval, thick in the middle
        const u = (r() + r() - 1) * (md ? 2.4 : 1.5),
          w = (r() + r() - 1) * (md ? 1.1 : 0.6),
          x = cx + Math.cos(a) * u - Math.sin(a) * w,
          z = cz + Math.sin(a) * u + Math.cos(a) * w;
        if (free(x, z)) F.push({ x, z, y: height(x, z) - 0.02, s: 0.85 + r() * 0.45, h: md ? 1.35 : 1, r: (r() - 0.5) * 1.1, v: r() < 0.9 ? v : (v + 1) % 4 });
      }
    }
    yield;
    // the grass in front of the deck is at the bottom of the cafe picture: a border on both sides of the stepping stones
    for (const [cx, cz, v] of [[-4.9, 2.4, 0], [-3.3, 1.5, 2], [-1.9, 0.9, 1], [2.1, 0.9, 2], [3.4, 1.5, 1], [4.9, 2.3, 0]])
      for (let j = 0; j < 11; j++) {
        const x = cx + (r() + r() - 1) * 0.95,
          z = cz + (r() + r() - 1) * 0.5;
        if (!floored(x, z) && pathD(x, z) > 0.1) F.push({ x, z, y: height(x, z) - 0.02, s: 0.8 + r() * 0.4, h: 1, r: (r() - 0.5) * 1.1, v });
      }
    F.sort(() => r() - 0.5);
    const fs = new Shape(),
      W1 = [1, 1, 1],
      stemC = [0.95, 0.95, 0.95];
    for (const [x, z, H, q] of [
      [0, 0, 0.4, 0.122],
      [0.17, 0.08, 0.31, 0.105],
      [-0.15, 0.1, 0.27, 0.096],
    ]) {
      fs.card(V(x * 0.7, H / 2, z * 0.7), V(0.012, 0, 0), V(x * 0.3, H / 2, z * 0.3 - 0.02), [440, 440, 10, 10], dn, stemC, [0, 0, 0]);
      fs.card(V(x, H, z), V(q, 0, 0), V(0, q * 0.8, -q * 0.62), CELL.head, dn, W1, [1, 0, 0]);
    }
    fs.card(V(0.08, 0.09, 0.05), V(0.1, 0.05, 0.02), V(0, 0.03, -0.05), CELL.leaf, dn, stemC, [0, 0, 0]);
    fs.card(V(-0.08, 0.08, 0.04), V(-0.1, 0.05, 0.02), V(0, 0.03, -0.05), CELL.leaf, dn, stemC, [0, 0, 0]);
    const flowers = new Bank(scene, fs.geo(), flowerM, F, { h: 0.2, r: 0.4, far: 40 });
    F.forEach((o, i) => flowers.tint.set([o.v * 0.25, 1, 1], i * 3));

    // painted cards crossed: reeds in the shallows, tall flowers against walls and hedges
    const cross = (cell, w, h) => {
      const s = new Shape();
      for (const a of [0.25, 1.75]) s.card(V(0, h / 2, 0), V(Math.cos(a) * w, 0, Math.sin(a) * w), V(0, h / 2, 0), cell, dn, [0.7, 0.76, 0.8], [1, 0, 0], [1.08, 1.06, 1]);
      return s.geo();
    };
    const Rd = [],
      Tl = [],
      Su = [];
    for (let i = 0; i < 5000 && Rd.length < 74; i++) {
      const x = -29 + r() * 21,
        z = -13 + r() * 29,
        d = pondD(x, z),
        south = lilyD(x, z) < 0.6 && z > 12.2; // the near bank stays low, the pond is seen over it
      if (d < -0.35 || d > 0.42 || south || (z > -0.6 && z < 3.4) /* the float lands here */ || pathD(x, z) < 0.3 || built(x, z) < 0.3) continue;
      if (Math.sin(x * 1.1 + 0.6) + Math.sin(z * 0.9) < 0.15 && r() > 0.1) continue;
      Rd.push({ x, z, y: height(x, z) - 0.3, s: 0.72 + r() * 0.45, r: r() * TAU });
    }
    yield;
    // the way to each front door stays clear: [home, how far the door is from its middle]
    const DOORS = [['tailor', -0.5], ['post', -1], ['bram', 0], ['cot1', -0.42], ['cot2', -0.1], ['light', -0.25], ['bait', -0.72], ['home', -0.75], ['poppy', -1.3], ['tumble', -0.1], ['basil', -0.95], ['dome', -0.75], ['work', -0.7]],
      doorway = (x, z) =>
        nearStep(x, z, 1) ||
        DOORS.some(([id, dx]) => {
          const [a, b, ry] = E.PLACES[id],
            s = Math.sin(ry),
            c = Math.cos(ry),
            lx = (x - a) * c - (z - b) * s,
            lz = (x - a) * s + (z - b) * c;
          return lz > 0 && lz < 4.5 && Math.abs(lx - dx) < 1.05;
        });
    for (let i = 0; i < 12000 && Tl.length < 120; i++) {
      if (i % 2000 === 1999) yield;
      const x = i % 3 ? r() * 66 - 33 : 38 + r() * 34,
        z = r() * 46 - 31,
        b = built(x, z),
        f = foot(x, z);
      if (!free(x, z) || doorway(x, z) || !(b < 0.55 || f > 0) || (Math.sin(x * 0.9) + Math.sin(z * 1.1 + 2) < 0.4 && r() > 0.06)) continue;
      Tl.push({ x, z, y: height(x, z) - 0.04, s: 0.7 + r() * 0.35, r: r() * TAU });
    }
    for (const [x, z] of [[12, -8.2], [12.6, -8.5], [13.3, -8.3], [14, -8.6], [14.7, -8.3], [15.4, -8.6], [20.9, -3.4], [21, -4.2], [20.8, -5], [2.4, 10.6], [3, 10.2], [3.6, 10.8], [16.6, 11.4], [17.1, 10.7], [17.4, 11.9], [-15.6, -2.9], [-16.3, -3.1], [-17, -2.9]])
      if (pathD(x, z) > 0.2 && built(x, z) > 0.1 && pondD(x, z) > 0.4) Su.push({ x, z, y: height(x, z) - 0.03, s: 0.85 + r() * 0.35, r: (r() - 0.5) * 0.7 });
    // reeds and tall flowers are one mesh: the same two cards, the picture next to it, a little smaller
    const stalks = [...Rd, ...Tl.map((o) => ({ ...o, s: o.s * 0.8, h: 0.98, tall: 1 }))],
      stalkB = new Bank(scene, cross(CELL.reed, 0.5, 1.6), flowerM, stalks, { h: 0.7, r: 1, far: 60 });
    stalks.forEach((o, i) => stalkB.tint.set([o.tall ? 0.25 : 0, 1, 1], i * 3));
    const ss = new Shape();
    ss.card(V(0, 0.75, 0), V(0.028, 0, 0), V(0, 0.75, 0.03), [440, 440, 10, 10], dn, stemC, [0, 0, 0]);
    for (const [y, s] of [[0.45, 1], [0.7, -1], [0.95, 1]]) ss.card(V(s * 0.2, y, 0.05), V(s * 0.21, 0.09, 0.05), V(0, 0.07, -0.12), CELL.leaf, dn, stemC, [0, 0, 0]);
    ss.card(V(0, 1.52, 0.09), V(0.31, 0, 0), V(0, 0.28, -0.13), CELL.sun, dn, W1, [0, 0, 0]);
    const sunB = new Bank(scene, ss.geo(), flowerM, Su, { h: 0.8, r: 1, far: 60 });

    /* leaves and petals let go of certain trees, one small cloud each */
    const D = trees.filter((t) => t.k !== 'pine' && t.x > -34 && t.x < 74 && t.z < 16).sort((a, b) => a.s * -1 + b.s).slice(0, 22),
      dp = [],
      dc = [],
      ds = [];
    D.forEach((t) => {
      for (let i = 0; i < 9; i++) {
        dp.push(t.x, t.y, t.z);
        dc.push(1, 1, 1);
        ds.push(r(), r(), t.s * (t.k === 'camphor' ? 1.25 : 1));
      }
    });
    const dg = new THREE.BufferGeometry();
    dg.setAttribute('position', new THREE.Float32BufferAttribute(dp, 3));
    dg.setAttribute('color', new THREE.Float32BufferAttribute(dc, 3));
    dg.setAttribute('aS', new THREE.Float32BufferAttribute(ds, 3));
    const du = { ...U, px: W.pu?.px || { value: 700 }, dim: { value: 1 }, kind: { value: new THREE.Vector2() } },
      drop = new THREE.Points(
        dg,
        new THREE.ShaderMaterial({
          uniforms: du,
          vertexShader: `uniform vec3 uFocus;uniform float uBend,uTime,uWind,px;uniform vec2 kind;attribute vec3 aS,color;varying vec3 vC;varying float vA;
void main(){float q=fract(uTime*(.055+.03*aS.y)+aS.x),a=aS.y*40.;vec3 p=position;float R=aS.z*(.5+1.1*aS.x);p.xz+=vec2(cos(a),sin(a))*R+vec2(q*q*2.2*uWind+sin(q*9.+a)*.35,cos(q*7.+a)*.35);p.y+=mix(2.9*aS.z,.06,q);
vC=color;vA=a+q*11.;vec2 d=p.xz-uFocus.xz;p.y-=dot(d,d)*uBend;vec4 m=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=mix(.22,.09,kind.y)*smoothstep(0.,.04,q)*smoothstep(1.,.95,q)*smoothstep(4.,7.,-m.z)*px/-m.z;}`,
          fragmentShader: `uniform float dim;uniform vec2 kind;varying vec3 vC;varying float vA;void main(){vec2 p=gl_PointCoord-.5;float c=cos(vA),s=sin(vA);p=mat2(c,-s,s,c)*p;p.y*=mix(1.5+.5*sin(vA*1.7),1.,kind.y);
// a pointed leaf with its rib, a petal with a notch, or a crumb of snow
float w=mix(.27*(1.-p.x*p.x*5.),sqrt(max(0.,.19-p.x*p.x)),max(kind.x,kind.y));if(abs(p.y)>w||(kind.x>.5&&p.x>.3+abs(p.y)*.9))discard;
gl_FragColor=vec4(vC*(.9+.12*s)*dim*(1.-.22*smoothstep(.05,.02,abs(p.y))*(1.-max(kind.x,kind.y))),1.);
#include <colorspace_fragment>
}`,
        }),
      );
    drop.frustumCulled = false;
    scene.add(drop);

    /* a single tree for Oom's head, in the same leaves */
    // The tree on the little island leans into the sea breeze. Leave sky
    // between the side branches. Two roots turn back into the turf.
    const littoral = crown({
      ...KINDS.cherry, size: .407, cards: 158, seed: 57,
      blobs: [
        [-1.34, 2.69, .14, .935, .7], [-1.89, 2.56, -.06, .56, .74],
        [1.35, 2.83, .13, .93, .77], [1.87, 2.62, -.13, .54, .68],
        [.19, 3.83, -.10, 1.05, .76], [-.55, 3.54, .07, .82, .72],
      ],
      trunk: [
        [[[0, -.17, 0], [.05, .47, 0], [-.12, 1.17, 0], [.08, 1.96, -.08], [-.19, 2.86, -.04], [.12, 3.67, -.14]], .221, .058],
        [[[-.04, 1.07, 0], [-.52, 1.73, .02], [-1.21, 2.03, .11], [-1.43, 2.66, .16]], .153, .057],
        [[[.02, 1.51, -.03], [.55, 1.9, .12], [1.2, 2.12, .13], [1.43, 2.72, .035]], .145, .05],
        [[[-.15, 2.43, -.06], [-.51, 2.95, .13], [-.78, 3.52, .16]], .102, .051],
        [[[.03, .4, 0], [-.31, .148, .13], [-.63, .09, .17], [-.96, -.083, .33]], .135, .061],
        [[[.021, .32, .04], [.39, .14, .25], [.69, .07, .53], [.97, -.148, .79]], .12, .056],
      ],
    });
    const { position, color, aK } = littoral.attributes;
    for (let i = 0; i < position.count; i++) if (aK.getX(i) > .5) {
      const light = smooth(2.27, 4.43, position.getY(i) - .32 * position.getX(i));
      color.setXYZ(i, color.getX(i) * (.88 + .29 * light), color.getY(i) * (.76 + .98 * light), color.getZ(i) * (.82 + .35 * light));
    }
    const lone = new THREE.InstancedMesh(littoral, mats.tree, 1);
    lone.setMatrixAt(0, new THREE.Matrix4());
    lone.setColorAt(0, col('#fff'));
    lone.frustumCulled = false;

    let dirty = true;
    const pal = (o, season) => {
      const c = o.k ? KINDS[o.k].leaf[season] : ['#fff'];
      return c[(o.v * c.length) | 0];
    };
    function season(s, P) {
      tree.paint(s);
      herb.paint(s);
      extra.uBare.value = s === 1 ? 1 : 0;
      extra.uCool.value.setRGB(...[[1.12, 0.86, 0.92], [0.84, 0.98, 1.3], [1.16, 1.06, 1.24], [0.74, 0.95, 1.16]][s]); // the shade under leaves
      extra.uTall.value = [1.05, 0.6, 0.9, 1.1][s];
      gu.uDry.value.set(['#f0d890', '#e9dcb8', '#d6ee9a', '#e6e08a'][s]);
      const k = new THREE.Color();
      for (const b of leafy) {
        b.L.forEach((o, i) => {
          const g = 0.96 + ((o.v * 7) % 1) * 0.08;
          k.set(pal(o, s)).multiplyScalar(g).toArray(b.tint, i * 3);
        });
      }
      lone.setColorAt(0, k.set(KINDS.cherry.leaf[s][0]));
      lone.instanceColor.needsUpdate = true;
      flowers.keep = s === 1 ? 0.22 : 1;
      grass.keep = s === 1 ? 0.34 : 1;
      stalkB.keep = s === 1 ? (Rd.length + Tl.length / 2) / stalks.length : 1; // the reeds stand first in the list
      sunB.on = s === 3;
      du.kind.value.set(s === 2 ? 1 : 0, s === 1 ? 1 : 0);
      const A = drop.geometry.attributes.color;
      D.forEach((t, i) => {
        for (let j = 0; j < 9; j++) k.set(s === 1 ? '#ffffff' : pal(t, s)).toArray(A.array, (i * 9 + j) * 3);
      });
      A.needsUpdate = true;
      dirty = true;
    }
    /* once a frame: choose again only after the view has moved a little */
    const fr = new THREE.Frustum(),
      vp = new THREE.Matrix4(),
      dir = V(0, 0, 0),
      was = { p: V(0, 0, 0), d: V(0, 0, 0), f: V(0, 0, 0), a: 0 };
    const choose = (b) => {
      b.stale = false;
      b.pick(fr.planes, was.f.x, was.f.z, U.uBend.value, 1.3, was.sr + 1.5);
    };
    function see(cam, focus, sr, low) {
      cam.getWorldDirection(dir);
      if (!dirty && was.p.distanceToSquared(cam.position) < 1 && was.d.dot(dir) > 0.9992 && was.f.distanceToSquared(focus) < 1 && was.a === cam.aspect && was.sr === sr && was.low === low) {
        for (const b of banks) if (b.stale) choose(b);
        return;
      }
      dirty = false;
      was.p.copy(cam.position);
      was.d.copy(dir);
      was.f.copy(focus);
      was.a = cam.aspect;
      was.sr = sr;
      was.low = low;
      cam.updateMatrixWorld();
      fr.setFromProjectionMatrix(vp.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
      grass.far = FIRE_LITE ? 12 : low ? 18 : 29;
      banks.forEach(choose);
    }
    W.leanTree = (o, ax, az) => {
      for (const b of leafy) b.lean(o, ax, az);
    };
    W.crown = (o) => KINDS[o.k].blobs; // the round shapes its leaves grow on
    W.treeSight = (cam,y) => extra.uTreeEye.value.set(cam.x,cam.y,cam.z,y ?? -100);
    // Keep the harvest attached to its tree throughout the sightline transition.
    W.crownScale = t => {
      const c = extra.uTreeEye.value, p = extra.uYou.value;
      if(c.w < -99) return 1;
      const x=c.x-p.x, z=c.z-p.y, len=Math.max(.01, Math.hypot(x,z));
      const dx=t.x-p.x, dz=t.z-p.y, along=(dx*x+dz*z)/len;
      const side=Math.abs(dx*z-dz*x)/len;
      return 1-smooth(-.45,.4,along)*(1-smooth(len,len+1,along))*
        (1-smooth(1.08*t.s,2.04*t.s,side))*
        smooth(-.3,1,t.y+5.4*t.s-c.w-(c.y-c.w)*along/len);
    };
    W.you = (x, z, eye, group) => {
      extra.uYou.value.set(x, z);
      const p = extra.uPortrait.value;
      if (!eye) { p.z = 0; return; }
      const a = eye[0] - x, b = eye[2] - z, d = Math.max(.01, Math.hypot(a,b));
      p.set(a/d, b/d, d, group ? 1.98 : 1.24);
    };
    // one tree by itself, for a picture
    const tree1 = (k, s, size) => {
      const m = new THREE.InstancedMesh(KINDS[k].geo, mats.tree, 1);
      m.setMatrixAt(0, new THREE.Matrix4().makeScale(size, size, size));
      m.setColorAt(0, col(KINDS[k].leaf[s][0]));
      m.userData.keep = 1; // the shape is shared
      return m;
    };
    // the trees round a room, every kind drawn together. L: [{ kind, x, y, z, ry, size }]. The shapes are borrowed from the town but keep a list of their own,
    // or the graphics chip would be told again where everything lies each time another place draws the same tree
    const mine = {};
    const group = (L, s) => {
      const g = new THREE.Group(),
        up = new THREE.Vector3(0, 1, 0);
      for (const k of new Set(L.map((o) => o.kind))) {
        const own = L.filter((o) => o.kind === k),
          m = new THREE.InstancedMesh((mine[k] ||= borrow(KINDS[k].geo)), mats.tree, own.length);
        own.forEach((o, i) => {
          m.setMatrixAt(i, new THREE.Matrix4().compose(V(o.x, o.y, o.z), new THREE.Quaternion().setFromAxisAngle(up, o.ry), V(o.size, o.size, o.size)));
          m.setColorAt(i, col(KINDS[k].leaf[s][0]));
        });
        m.castShadow = true;
        m.frustumCulled = false;
        m.userData.keep = 1; // the shape is shared
        g.add(m);
      }
      return g;
    };
    // the crowns of all trees as balls, for Peek: [x, y, z, radius]
    const crowns = () => leafy.flatMap((b) => b.L.flatMap((o) => { const c = Math.cos(o.r), s = Math.sin(o.r); return b.k.blobs.map(([x, y, z, r]) => [o.x + (x * c + z * s) * o.s, o.y + y * o.s * (o.h || 1), o.z + (z * c - x * s) * o.s, r * o.s]); }));
    return { crowns, season, see, lone, group, cast, tree: tree1, still, night: (n) => (du.dim.value = lerp(1, 0.5, n)), counts: () => banks.map((b) => [b.m.count, b.L.length]) };
  }
  return { build, still };
})();
