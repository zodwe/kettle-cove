// The player's own cafe: a small crooked house shaped like a kettle, with its deck, tables and everything that can be bought for it.
// It is as big as the room inside (room.js) and wears the same boards, windows, lanterns and stovepipe; every upgrade in S.own adds something you can see.
const Cafe = (() => {
  const { body, rod, tile, vary, low, door, pane, porthole, barrel, smokeCloud, loft } = Houses.parts,
    FLAT = [Math.PI / 2, 0, 0],
    LOW = 1.06, // height of the deck,
    HIGH = 1.38, // and of the terrace by the counter
    AT = [-0.2, -10.2], // middle of the house
    HALF = 4.3, // half the deck's width
    WOOD = '#a9714f',
    CREAM = '#fff3dc',
    TEAL = '#3f9aa0';
  const BLOOMS = [
      ['#ffb52e', '#e0705a', '#ffe08a'],
      ['#e23d4b', '#ffffff', '#e23d4b'],
      ['#ff9fbd', '#ffffff', '#ffd24d'],
      ['#ffd24d', '#ff8b5a', '#ffffff'],
    ],
    GREENS = [
      ['#8a9a4a', '#b0ac58'],
      ['#4a7a5a', '#6b9670'],
      ['#6fb85c', '#a2d676'],
      ['#58a04f', '#86c062'],
    ];
  // swept every morning: snow does not settle on tables, counter and the middle of the deck
  MAT.dry = patch(new THREE.MeshLambertMaterial({ vertexColors: true }), { cut: 1, paint: 1 });
  let season = 0,
    front = -1.45,
    all = null,
    had = -1,
    pop = 0, // seconds left of the little bounce when something new was built
    chairs = [], // [first, last, x, y, z] in the shared shape of all chairs
    seatAt = null,
    seatWas = null,
    stacked = 0;
  // the house is as big as the room inside
  const stageOf = (own) => (own.room4 ? 4 : own.room3 ? 3 : own.room2 ? 2 : 1);
  const edge = (x) => -4.08 - 0.02 * x * x,
    lip = (x) => front - 0.05 * x * x;
  // height of the boards here, or null beside them
  const floor = (x, z) => (Math.abs(x) > HALF || z > lip(x) || z < -11.8 ? null : z < edge(x) ? HIGH : LOW);

  /* ---------- small things ---------- */
  const dot = (k, c, p, s, b) => k.add(GEO.sph(6, 4), c, p, s, [0, 0, 0], b, 0.12);
  // a soft clump of leaves with this season's flowers, w wide
  function clump(k, x, y, z, w = 0.5, n = 3, d = 0.15) {
    const G = GREENS[season],
      F = BLOOMS[season];
    for (let i = 0; i < n; i++) {
      const u = n > 1 ? i / (n - 1) - 0.5 : 0,
        s = 0.15 + (i % 2) * 0.035;
      k.add(GEO.sph(7, 5), G[i % 2], [x + u * w, y + s * 0.5, z + (i % 2 ? -0.03 : 0.04)], [s * 1.15, s, d]);
      dot(k, F[i % 3], [x + u * w + 0.05, y + s * 1.35, z + d * 0.55], 0.066);
      if (i < n - 1) dot(k, F[(i + 1) % 3], [x + (u + 0.5 / n) * w, y + s * 0.8, z + d + 0.02], 0.055);
    }
  }
  function planter(k, x, y, z, w, ry = 0, c = WOOD) {
    k.push(x, y, z, ry);
    k.lo(c, [0, 0.17, 0], w, 0.34, 0.4, 0.07);
    k.lo(mixc(c, '#ffffff', 0.22), [0, 0.32, 0], w + 0.08, 0.08, 0.48, 0.04);
    clump(k, 0, 0.38, 0, w - 0.25, Math.max(3, Math.round(w * 3.6)), 0.2);
    k.pop();
  }
  /* ---------- the house ---------- */
  // rounded box outline: how far out at angle a
  const ring = (a, w, d, q = 0.5) => [(Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** q * w) / 2, (Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** q * d) / 2];
  function lid(k, W, D, H, tall, c, rows) {
    // the roof is the kettle's lid: a round dome in big tiles, leaning a little
    const lean = 0.16,
      q = (v) => {
        const s = Math.sqrt(Math.max(0, 1 - (0.94 * v) ** 1.9)) * (1 + 0.05 * (1 - v) ** 6);
        return [W * s, D * s, H + tall * v, lean * v * v];
      };
    body(k, mixc(c, '#5a2a3a', 0.2), [[H - 0.12, W * 0.9, D * 0.9], [H - 0.04, W * 1.03, D * 1.03], ...[0, 0.2, 0.42, 0.64, 0.82, 0.94, 1].map((v) => [q(v)[2], q(v)[0], q(v)[1], q(v)[3]])], 0.72, 24, 'lit', 0.1);
    const r = rng(9);
    for (let i = 0; i < rows; i++) {
      const v = 0.05 + (i / rows) * 0.88,
        [w, d, y, dx] = q(v),
        [w2, , y2] = q(v + 0.05),
        n = Math.max(7, Math.round((w + d) * 2.5)),
        slope = Math.atan2(y2 - y, (w - w2) / 2);
      for (let j = 0; j < n; j++) {
        const a = Math.PI / 2 + ((j + (i % 2) / 2) / n - 0.5) * TAU,
          [x, z] = ring(a, w, d, 0.72),
          [x1, z1] = ring(a - 0.04, w, d, 0.72),
          [x2, z2] = ring(a + 0.04, w, d, 0.72),
          face = Math.atan2(-(z2 - z1), x2 - x1); // which way the wall runs here
        if (z < -d * 0.3) continue; // nobody sees the back
        k.push(x + dx, y + 0.04, z, face + Math.PI);
        tile(k, vary(c, r(), 0.55), 0, 0, 0.03, slope - 0.2, ((w + d) * 1.72) / n, (Math.hypot(W / 2, tall) / rows) * 1.3, 0.4);
        k.pop();
      }
    }
    return q;
  }
  function spout(k, W, c) {
    // the chimney is the spout
    const x = -W / 2;
    rod(k, c, [[x + 0.35, 0.75, 0.2], [x - 0.12, 1.05, 0.22], [x - 0.55, 1.62, 0.25], [x - 0.78, 2.3, 0.27], [x - 0.98, 2.95, 0.28], [x - 1.22, 3.3, 0.28]], [0.52, 0.46, 0.35, 0.27, 0.22, 0.24], 12);
    rod(k, TEAL, [[x - 1.14, 3.2, 0.28], [x - 1.3, 3.4, 0.28]], [0.275, 0.29], 12);
    rod(k, '#4a3a42', [[x - 1.2, 3.3, 0.28], [x - 1.315, 3.43, 0.28]], [0.2, 0.21], 10);
    rod(k, TEAL, [[x - 0.66, 1.98, 0.262], [x - 0.72, 2.16, 0.266]], [0.33, 0.31], 12);
    return [x - 1.3, 3.42, 0.28];
  }
  function handle(k, W, H, stage) {
    const x = W / 2 - 0.12,
      P = [[x - 0.05, H - 0.12, 0.2], [x + 0.6, H + 0.16, 0.2], [x + 1.1, H - 0.2, 0.2], [x + 1.2, H * 0.62, 0.2], [x + 0.92, H * 0.32, 0.2], [x + 0.1, H * 0.2, 0.2]];
    k.tube(TEAL, P, 0.13);
    rod(k, WOOD, [[x + 1.09, H - 0.16, 0.2], [x + 1.215, H * 0.76, 0.2], [x + 1.19, H * 0.56, 0.2]], [0.17, 0.2, 0.17], 8); // wooden grip
    // a lantern hangs in the handle
    rod(k, '#4a3a42', [[x + 0.58, H + 0.05, 0.2], [x + 0.58, H - 0.5, 0.2]], 0.018, 4);
    low(k, '#4a5568', [x + 0.58, H - 0.5, 0.2], 0.17, 0.09, 0.4, 8);
    low(k, '#ffd27a', [x + 0.58, H - 0.7, 0.2], 0.12, 0.3, 1.1, 8, [0, 0, 0], 'glow', 0.1);
    low(k, '#4a5568', [x + 0.58, H - 0.87, 0.2], 0.16, 0.06, 1, 8);
    if (stage > 2) clump(k, x + 0.55, H * 0.24 - 0.35, 0.36, 0.7, 4, 0.2);
    return [x + 0.58, H - 0.7, 0.24];
  }
  // Windows like those in the room (outlook.js draws them there): the same frame, curtains and flowers, and behind the glass a glimpse of the room itself.
  function bay(k, x, z, w, wall, i = 0) {
    const h = 0.72,
      R = w / 2;
    k.push(x, 1.62, z);
    // what you see of the room: striped paper, painted boards, a shelf of jars or a lamp
    const warm = (c) => mixc(c, '#ffc77a', 0.35);
    low(k, warm(wall.a), [0, h / 2, 0.02], R, 0.08, 1, 20, FLAT, 'win', 0);
    const N = Math.max(4, Math.round(w / 0.2));
    for (let j = 0; j < N; j++) k.lo(warm(j % 2 ? wall.a : wall.b), [-R + ((j + 0.5) * w) / N, 0, 0.02], w / N + 0.004, h, 0.09, 0.004, [0, 0, 0], 'win', 0);
    k.lo(mixc(wall.wood, '#ffc77a', 0.25), [0, -h / 2 + 0.12, 0.03], w, 0.24, 0.09, 0.01, [0, 0, 0], 'lit', 0);
    if (i % 2) {
      k.lo('#c98f5e', [0, 0.14, 0.075], w * 0.6, 0.045, 0.05, 0.01);
      const J = ['#e8566f', '#ffd24d', '#8fb3d9', '#ff9f6e', '#7fc4a0'];
      for (let j = 0; j < 5; j++) low(k, J[j], [(j - 2) * w * 0.115, 0.24, 0.08], 0.045, 0.14, 0.95, 8);
    } else {
      rod(k, '#5c4450', [[0, h / 2 + R, 0.08], [0, 0.42, 0.08]], 0.014, 4);
      k.add(GEO.cone(12), '#ee6c58', [0, 0.38, 0.09], [0.19, 0.17, 0.05]);
      dot(k, '#ffe6a0', [0, 0.27, 0.1], [0.09, 0.08, 0.03], 'glow');
    }
    Outlook.frame(k, w, h, { season });
    k.pop();
  }
  // painted boards round the foot of the house and a pale rail on top, exactly as they run round the room
  function boards(k, w, d, wood) {
    const n = Math.round((w + d) * 3.1),
      P = [];
    for (let i = 0; i <= n; i++) {
      const a = Math.PI / 2 + (i / n - 0.5) * 4.3,
        [x, z] = ring(a, w + 0.1, d + 0.12, 0.42);
      P.push([x, z]);
    }
    // even steps along the wall, however the corner bends
    const L = [0];
    for (let i = 1; i <= n; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    const at = (q) => {
        let i = 1;
        while (i < n && L[i] < q) i++;
        const u = (q - L[i - 1]) / (L[i] - L[i - 1]);
        return [lerp(P[i - 1][0], P[i][0], u), lerp(P[i - 1][1], P[i][1], u), Math.atan2(-(P[i][1] - P[i - 1][1]), P[i][0] - P[i - 1][0])];
      },
      m = Math.round(L[n] / 0.34),
      rail = [];
    for (let i = 0; i < m; i++) {
      const [x, z, ry] = at(((i + 0.5) * L[n]) / m);
      k.lo(vary(wood, (i * 0.37) % 1, 0.3), [x, 0.52, z], L[n] / m - 0.012, 1.04, 0.14, 0.03, [0, ry, 0]);
      rail.push([x, 1.08, z + 0.02]);
    }
    rod(k, mixc(wood, '#ffffff', 0.3), rail, 0.075, 6);
  }
  // the front: a door in the middle, as in the room, and windows left and right
  function face(k, w, d, own, stage, wall) {
    const z = d / 2 + 0.03,
      mid = (0.92 + w / 2 - 0.3) / 2, // halfway between the lantern and the corner
      pane = Math.min(1.2, w / 2 - 2.05),
      glow = [];
    let q = 0;
    api.glass = { x: [AT[0] - mid, AT[0] + mid], z: AT[1] + z, w: pane, box: own.boxes ? 1 : 0, y: HIGH }; // for noses.js
    for (const s of [-1, 1])
      {
        const x = s * mid;
        bay(k, x, z, pane, wall, q++);
        glow.push([x, 1.8, z + 0.3]);
        if (own.boxes) planter(k, x, 0, z + 0.42, pane + 0.6, 0, '#d9a066');
      }
    door(k, 0, 0.02, z + 0.02, TEAL, { w: 1.08, h: 2.08, frame: WOOD });
    // your doormat, and a lantern post on either side: the gate you know from inside
    if (doormat) {
      k.push(0, 0.03, z + 1.1);
      Decor.MAKE[doormat](k);
      k.pop();
    }
    for (const s of [-1, 1]) {
      low(k, WOOD, [s * 0.98, 0.5, z + 0.62], 0.1, 1, 0.9, 8);
      low(k, '#ffd27a', [s * 0.98, 1.13, z + 0.62], 0.12, 0.26, 1.1, 8, [0, 0, 0], 'glow', 0.1);
      low(k, '#4a5568', [s * 0.98, 1.31, z + 0.62], 0.17, 0.1, 0.3, 8);
      glow.push([s * 0.98, 1.13, z + 0.66]);
    }
    // over door and windows: a plain wooden eave at first, stripes when the awning is bought
    const a = own.awning,
      W = w - 0.7,
      N = a ? Math.round(W / 0.36) | 1 : Math.round(W / 0.5);
    for (let i = 0; i < N; i++) {
      const c = a ? (i % 2 ? '#fff8ea' : '#ee6c58') : mixc('#b98258', '#a9714f', (i * 0.37) % 1),
        x = -W / 2 + ((i + 0.5) * W) / N;
      k.lo(c, [x, 2.78, z + 0.36], W / N + (a ? 0.01 : -0.02), 0.07, a ? 1.05 : 0.62, 0.03, [0.42, 0, 0]);
      if (a) k.add(GEO.cyl(1, 10), c, [x, 2.55, z + 0.83], [W / N / 2, 0.05, W / N / 2], FLAT, 'lit', 0);
    }
    for (const s of [-1, 1]) rod(k, WOOD, [[s * (W / 2 - 0.1), 2.2, z + 0.02], [s * (W / 2 - 0.1), 2.5, z + 0.3], [s * (W / 2 - 0.1), 2.6, z + 0.6]], 0.045, 5);
    return glow;
  }
  function menu(k, x, z, y) {
    // the menu is pictures: cup, bun, fish
    k.push(x, y, z, -0.32, 1, -0.1);
    k.lo(WOOD, [0, 0.62, 0], 0.86, 1.18, 0.08, 0.05);
    k.lo('#35505a', [0, 0.64, 0.03], 0.72, 1.0, 0.07, 0.03);
    for (const s of [-1, 1]) k.lo(WOOD, [s * 0.33, 0.1, 0], 0.09, 0.3, 0.08, 0.03);
    low(k, '#fff3dc', [-0.04, 0.94, 0.08], 0.12, 0.05, 1, 10, FLAT, 'lit', 0);
    k.lo('#fff3dc', [-0.04, 1.0, 0.08], 0.25, 0.1, 0.05, 0.02);
    k.add(GEO.tor(0.22), '#fff3dc', [0.11, 0.96, 0.08], 0.055);
    k.add(GEO.sph(8, 5), '#ffc23d', [0, 0.64, 0.07], [0.17, 0.1, 0.04]);
    k.add(GEO.sph(8, 5), '#ff9fbd', [-0.04, 0.34, 0.07], [0.15, 0.08, 0.04]);
    k.add(GEO.cone(4), '#ff9fbd', [0.16, 0.34, 0.07], [0.09, 0.12, 0.03], [0, 0, Math.PI / 2]);
    k.pop();
  }
  /* ---------- the deck ---------- */
  function deck(k, dry, stage) {
    const r = rng(5),
      N = 21,
      w = (HALF * 2) / N;
    for (let i = 0; i < N; i++) {
      const x = -HALF + w * (i + 0.5),
        c = () => mixc('#dcae7e', '#c08a62', r()),
        a = edge(x),
        b = lip(x);
      dry.lo(c(), [x, HIGH - 0.09, (a - 9.2) / 2], w - 0.02, 0.18, a + 9.2, 0.04, [0, 0, 0], 'lit', 0.08);
      (Math.abs(x) < 1.9 + (i % 3) * 0.3 ? dry : k).lo(c(), [x, LOW - 0.09, (a - 0.3 + b + r() * 0.06) / 2], w - 0.02, 0.18, b - a + 0.3, 0.04, [0, 0, 0], 'lit', 0.08);
      k.lo('#a8765a', [x, HIGH - 0.24, a - 0.03], w, 0.3, 0.06, 0.02); // riser
      if (i % 3 === 1) k.lo('#8c5a44', [x, 0.75, b - 0.2], 0.2, 0.5, 0.2, 0.04);
    }
    // dark underside, so no grass shows between the boards
    k.lo('#7a5038', [0, LOW - 0.12, (-4.4 + lip(HALF)) / 2], HALF * 2 - 0.1, 0.12, 4.4 + lip(HALF), 0.02);
    for (const s of [-1, 1]) k.lo('#7a5038', [s * 1.2, LOW - 0.12, lip(2.4) - 0.6], 2.4, 0.12, 1.2, 0.02);
    k.lo('#7a5038', [0, HIGH - 0.12, -6.8], HALF * 2 - 0.1, 0.12, 4.6, 0.02);
    // broad step down to the square
    k.lo('#c4b6ae', [0, 0.88, front + 0.22], 3, 0.18, 0.6, 0.08);
    for (let z = front + 0.85, i = 0; z < 1.6; z += 0.75, i++) k.add(GEO.cyl(0.96, 9), i % 2 ? '#d6c8bc' : '#c4b6ae', [i % 2 ? 0.28 : -0.2, 0.9, z], [0.42, 0.12, 0.32]);
    // low rope rail down both sides
    for (const s of [-1, 1]) {
      const P = [];
      for (const z of front > 0 ? [-8.2, -6.1, -4.4, -2.4, -0.6] : [-8.2, -6.1, -4.4, -2.7]) {
        const y = z < -4.2 ? HIGH : LOW;
        low(k, '#8c5a44', [s * (HALF - 0.12), y + 0.33, z], 0.085, 0.7, 0.9, 7);
        dot(k, '#fff3dc', [s * (HALF - 0.12), y + 0.73, z], 0.11);
        if (P.length) P.push([s * (HALF - 0.12), P.at(-1)[1] - 0.22, z - 0.95]);
        P.push([s * (HALF - 0.12), y + 0.6, z]);
      }
      rod(k, '#f3e2c4', P, 0.035, 5);
    }
    if (stage > 3)
      for (const s of [-1, 1]) {
        low(k, WOOD, [s * 1.75, 1.1, front + 0.1], 0.06, 0.6, 1, 6);
        low(k, '#ffd27a', [s * 1.75, 1.5, front + 0.1], 0.12, 0.26, 1.15, 8, [0, 0, 0], 'glow', 0.1);
        low(k, '#4a5568', [s * 1.75, 1.67, front + 0.1], 0.17, 0.1, 0.3, 8);
      }
  }

  let doormat = null; // which one lies before the door
  /* ---------- everything together ---------- */
  function build(W, scene, o) {
    const { own, name, mat, told = {}, sign, set, chair, out = [], wall = WALLS[0] } = o,
      stage = stageOf(own),
      i3 = stage - 1,
      g = new THREE.Group(),
      k = new Kit(),
      dry = new Kit(),
      halo = [];
    season = o.season || 0;
    doormat = mat;
    front = own.terrace ? 0.75 : -1.45; // the deck itself grows
    // Keep the deck and terrace solid even when the roof obscures the player.
    const base = new Kit(), house = new THREE.Group();
    deck(base, dry, stage);
    g.add(house);
    g.userData.facade = house;

    const w = [6.1, 6.7, 7.2, 7.7][i3],
      d = 3.2,
      h = [2.85, 2.95, 3.1, 3.2][i3],
      tall = [1.45, 1.65, 1.85, 2.05][i3],
      roof = ['#d9715c', '#dd6f58', '#dd6f58', '#e0664e'][i3];
    // Behind the building the roof lifts away, leaving a low stone
    // foundation and a plank floor instead of its shadow on bare grass.
    base.push(AT[0], HIGH, AT[1], 0, 1, 0, -0.018);
    base.lo('#95877c', [0,-.32,0], w-.12,.55,d-.08,.22);
    for (let j=0; j<12; j++) {
      const x = (j-5.5)*(w-.32)/12;
      base.lo(j%2 ? '#bd865b' : '#cc986f', [x,-.045,0], (w-.32)/12-.012,.065,d-.28,.025);
    }
    base.pop();
    k.push(AT[0], HIGH, AT[1], 0, 1, 0, -0.018);
    // plump body on a ring of stones
    k.made = 2;
    body(k, CREAM, [[-0.6, w * 0.93, d * 0.95], [0.1, w * 0.97, d], [1.1, w * 1.02, d * 1.02], [2, w, d], [h, w * 0.9, d * 0.92]], 0.42, 28);
    k.made = 0;
    boards(k, w, d, wall.wood);
    for (let i = 0; i < 16; i++) {
      const a = Math.PI / 2 + (i / 15 - 0.5) * 3.9,
        [x, z] = ring(a, w * 1.05, d * 1.1, 0.42);
      if (Math.abs(x) < 1.1) continue;
      k.e(mixc('#a69da6', '#dcd3d0', (i * 0.37) % 1), [x, 0.05, z], [0.26, 0.19, 0.2]);
    }
    const q = lid(k, w + 0.75, d + 0.75, h, tall, roof, 5 + (stage > 2 ? 1 : 0));
    // knob on the lid
    const top = [q(1)[3], h + tall];
    low(k, TEAL, [top[0], top[1] + 0.06, 0], 0.24, 0.22, 0.7, 10);
    k.s(stage > 3 ? '#ffce54' : '#fff3dc', [top[0], top[1] + 0.36, 0], [0.27, 0.25, 0.27]);
    if (stage > 3) rod(k, '#ffce54', [[top[0], top[1] + 0.5, 0], [top[0] + 0.02, top[1] + 0.95, 0]], [0.03, 0.02], 5);
    const tip = spout(k, w, CREAM),
      lamp = handle(k, w, h - 0.15, stage);
    const at = (p) => [AT[0] + p[0], HIGH + p[1], AT[1] + p[2]];
    halo.push(at(lamp));
    // the pipe of the stove inside, with its little parasol
    {
      const [W1, , y, dx] = q(0.5),
        x = dx - W1 * 0.24;
      rod(k, '#3d4252', [[x, y - 0.5, -0.5], [x, y + 1.25, -0.5]], 0.11, 9);
      rod(k, '#5a6070', [[x, y + 0.72, -0.5], [x, y + 0.82, -0.5]], 0.14, 9);
      for (let i = 0; i < 12; i++) k.add(new THREE.CylinderGeometry(0.03, 0.46, 0.26, 2, 1, true, (i * TAU) / 12, TAU / 12), i % 2 ? '#fff8ea' : '#ee6c58', [x, y + 1.42, -0.5], 1, [0, 0, 0], 'lit', 0.1);
      dot(k, '#e8b04a', [x, y + 1.57, -0.5], 0.06);
    }
    // round dormer, like a second small lid
    if (stage > 1) {
      const [, dd, y] = q(0.36);
      k.push(w * 0.29, y + 0.06, dd / 2 - 0.3, 0.2);
      low(k, CREAM, [0, 0.12, 0], 0.52, 0.72, 1, 14, FLAT);
      k.add(GEO.cyl(1, 14), mixc(roof, '#ffffff', 0.08), [0, 0.2, -0.06], [0.64, 0.82, 0.62], FLAT);
      low(k, CREAM, [0, 0.12, 0.3], 0.52, 0.2, 1, 14, FLAT);
      porthole(k, 0, 0.12, 0.42, 0.3, { frame: TEAL, deep: 0.1 });
      k.pop();
    }
    face(k, w, d, own, stage, wall).forEach((p) => halo.push(at(p)));
    if (season === 1) k.add(GEO.tor(0.3), '#4a7a5a', [0, 1.5, d / 2 + 0.26], 0.2); // wreath
    // a rose climbs the corner once the cafe has settled in
    if (stage > 1) {
      const G = GREENS[season],
        r = rng(3);
      for (let i = 0; i < 7 + stage * 4; i++) {
        const u = i / (6 + stage * 4),
          y = 0.2 + u * (h - 0.1),
          x = w / 2 - 0.12 - Math.abs(Math.sin(i * 1.9)) * 0.3 - Math.max(0, u - 0.75) * 2.4;
        k.add(GEO.sph(6, 4), G[i % 2], [x, y, d / 2 - 0.12 + Math.max(0, u - 0.75) * 0.9], [0.19, 0.17, 0.12]);
        if (i % 2) dot(k, BLOOMS[season][i % 3], [x - 0.03, y + 0.06, d / 2 + 0.02 + Math.max(0, u - 0.75) * 0.9], 0.07);
      }
    }
    if (own.roof) {
      // garden on the lid
      const r = rng(12),
        G = GREENS[season];
      for (let i = 0; i < 26; i++) {
        const v = 0.42 + r() * 0.5,
          a = -0.1 + r() * 1.9,
          [W2, D2, y, dx] = q(v),
          [x, z] = ring(a + 0.4, W2, D2, 0.72);
        k.add(GEO.sph(6, 4), G[i % 2], [x + dx, y + 0.08, z], [0.22, 0.17, 0.2]);
        if (i % 3) dot(k, BLOOMS[season][i % 3], [x + dx, y + 0.24, z + 0.08], 0.085);
      }
    }
    if (own.tower) {
      // upstairs tearoom, a tall cup of a tower
      k.push(w / 2 + 1.95, 0, -0.55, 0, 1, 0, -0.03);
      body(k, '#ffe9cc', [[-0.6, 2, 2], [0.4, 1.9, 1.9], [2.6, 1.85, 1.85], [3.5, 2.1, 2.1], [4.6, 2.05, 2.05]], 1, 16);
      low(k, TEAL, [0, 3.3, 0], 1.08, 0.16, 1, 16);
      Houses.parts.hat(k, roof, 1.45, 1.9, 4.5, 5, 13, 0.08);
      for (const a of [-0.55, 0.45]) {
        k.push(0, 0, 0, a);
        pane(k, 0, 4.0, 1.0, { w: 0.62, h: 0.68, frame: TEAL, sill: BLOOMS[season][0] });
        k.pop();
      }
      porthole(k, -0.1, 2.05, 0.94, 0.26, { frame: TEAL });
      rod(k, '#8c5a44', [[0.16, 6.3, 0], [0.16, 7, 0]], 0.03, 5);
      k.shape('#ffce54', [[0, 0.18], [0.55, 0], [0, -0.18]], 0.03, [0.18, 6.8, 0], [0, 0, 0], 'lit', 0);
      k.pop();
    }
    k.pop();

    house.add(k.mesh('cafe'));
    if (own.boxes) {
      // flower boxes along the step; those under the windows belong to the house
      for (const s of [-1, 1]) planter(base, s * 2.9, HIGH, -4.6, 1.15, 0, '#d9a066');
    }
    if (own.glass) glasshouse(base, w / 2 + (own.tower ? 4.1 : 2.4));
    if (own.jetty) jetty(base);
    if (own.gram) {
      // at the side, on its own little table
      base.push(-3.75, HIGH, -6.7, 0.4);
      low(base, WOOD, [0, 0.3, 0], 0.3, 0.6, 0.8, 9);
      base.lo('#8c5a44', [0, 0.7, 0], 0.5, 0.2, 0.44, 0.04);
      low(base, '#3a3440', [0, 0.82, 0], 0.19, 0.03, 1, 14);
      rod(base, '#e8b04a', [[0.16, 0.8, -0.16], [0.16, 1.2, -0.24], [0.02, 1.36, -0.06], [-0.1, 1.42, 0.2], [-0.2, 1.48, 0.46]], [0.03, 0.04, 0.06, 0.15, 0.36], 12);
      low(base, '#8a5a34', [-0.2, 1.482, 0.47], 0.28, 0.02, 1, 12, [1.42, -0.3, 0]);
      base.pop();
    }
    if (told.bram >= 4) {
      // Bram's bell
      base.push(-4, HIGH, -4.95);
      rod(base, WOOD, [[0, 0, 0], [0, 1.9, 0], [0.45, 1.95, 0]], 0.06, 6);
      base.lathe('#ffd24d', [[0.22, 0], [0.18, 0.06], [0.13, 0.26], [0.04, 0.33], [0, 0.34]], [0.4, 1.52, 0]);
      base.pop();
    }
    if (own.lanterns) {
      const C = ['#ff8b7a', '#ffd24d', '#7fd8c8', '#ff9fbd'],
        F = front > 0 ? -0.35 : -2.35,
        L = [
          [[-w / 2 + 0.2, HIGH + h, -8.4], [-4.18, 3.75, -5.6]],
          [[-4.18, 3.75, -5.6], [-4.18, 3.55, F]],
          [[w / 2 - 0.4, HIGH + h, -8.4], [4.18, 3.75, -5.6]],
          [[4.18, 3.75, -5.6], [4.18, 3.55, F]],
        ];
      L.forEach(([a, b], j) => {
        const P = [],
          n = 6;
        for (let i = 0; i <= n; i++) {
          const t = i / n;
          P.push([lerp(a[0], b[0], t), lerp(a[1], b[1], t) - Math.sin(t * Math.PI) * 0.5, lerp(a[2], b[2], t)]);
          if (i && i < n) {
            const p = P[i];
            base.add(GEO.sph(8, 6), C[(i + j) % 4], [p[0], p[1] - 0.18, p[2]], [0.14, 0.17, 0.14], [0, 0, 0], 'glow', 0.12);
            low(base, '#7a4c50', [p[0], p[1] - 0.02, p[2]], 0.07, 0.05, 1, 6);
            halo.push([p[0], p[1] - 0.18, p[2]]);
          }
        }
        rod(base, '#5c4450', P, 0.016, 4);
      });
      for (const s of [-1, 1])
        for (const z of [-5.6, F]) {
          low(base, '#8c5a44', [s * 4.18, 2.4, z], 0.06, 2.7, 0.8, 7);
          dot(base, '#ffd24d', [s * 4.18, 3.8, z], 0.1);
        }
    }
    menu(base, 3.75, -5.35, HIGH);
    /* what stands on the terrace, the same as in front of the room (room.js) */
    const seats = new Kit(),
      feet = [];
    chairs = [];
    for (const p of out) {
      const x = p.x,
        z = p.z - 3.7,
        y = floor(x, z) ?? LOW;
      if (!p.id) {
        const from = seats.b.lit?.p.length || 0;
        const yaw = (p.r || 0) * Math.PI / 2;
        dry.push(x, y, z, yaw);
        seats.push(x, y, z, yaw);
        Furnish.table(dry, { set, chair, season, n: p.n, seat: seats });
        seats.pop();
        dry.pop();
        chairs.push([from, seats.b.lit.p.length, x, y, z]);
        const [lx, lz] = Room.offset(x, z, p.n > 1 ? 0 : -0.4, -0.28, p.r);
        halo.push([lx, y + 0.92, lz]);
        feet.push([x, z, (p.n || 1) > 1 ? 1 : 0.6]);
      } else {
        const height = y + (Fittings.tableTop(p) ? 0.824 : 0);
        dry.push(x, height, z, ((p.r || 0) * Math.PI) / 2);
        Decor.MAKE[p.id](dry, season);
        dry.pop();
        if (Decor.LIVE[p.id]) {
          // the parts that move indoors, standing still
          const still = new THREE.Group();
          still.position.set(x, height, z);
          still.rotation.y = ((p.r || 0) * Math.PI) / 2;
          Decor.alive(p.id, still, []);
          g.add(still);
        }
        if (Decor.BY[p.id].on === 'floor') feet.push([x, z, Math.max(Decor.BY[p.id].w, Decor.BY[p.id].d) / 2]);
      }
    }
    g.add(base.mesh('cafe'), dry.mesh('dry'));
    seatAt = null;
    if (chairs.length) {
      const sm = seats.mesh('dry');
      g.add(sm);
      seatAt = sm.children[0].geometry.attributes.position;
      seatAt.setUsage(THREE.DynamicDrawUsage);
      seatWas = seatAt.array.slice();
      sm.children[0].frustumCulled = false;
    }
    const up = stacked;
    stacked = 0;
    stack(up);

    const s = sign(name, 2.55, 0.5, '#35606e', '#fff6dc'),
      b = new Kit(),
      sg = new THREE.Group();
    b.lo(WOOD, [0, 0, -0.06], 2.76, 0.7, 0.1, 0.08);
    for (const e of [-1, 1]) rod(b, WOOD, [[e * 1.1, -0.3, -0.08], [e * 1.05, -0.7, -0.42]], 0.045, 5);
    sg.add(b.mesh(), s);
    sg.position.set(AT[0], HIGH + h + 0.52, AT[1] + d / 2 + 0.86);
    sg.rotation.set(-0.2, 0, 0.025);
    api.sign = [AT[0], HIGH + h + 0.52, AT[1] + d / 2 + 0.86, 1.42, 0.38]; // middle, half width, half height
    house.add(sg);

    // winter lights along the lower edge of the awning, one in every dip
    const lw = w - 0.7,
      ln = own.awning ? Math.round(lw / 0.36) | 1 : 12;
    smokeCloud([at(tip)], house, W, Array.from({ length: ln + 1 }, (_, i) => at([-lw / 2 + (i * lw) / ln, own.awning ? 2.53 : 2.6, d / 2 + (own.awning ? 0.93 : 0.72)])));
    scene.add(g);
    W.lan = halo;
    W.cafeHouse = g;
    all = g;
    const now = Object.keys(own).length + stage;
    if (had >= 0 && now === had + 1) pop = 0.7;
    had = now;

    /* what feet bump into while you walk about town */
    if (W.cafeBlocks) W.blocks = W.blocks.filter((b) => !W.cafeBlocks.includes(b));
    W.cafeBlocks = [
      [AT[0], AT[1], w / 2 + 0.1, d / 2 + 0.1, 0],
      ...[-1, 1].map((s) => [AT[0] + s * 0.98, AT[1] + d / 2 + 0.65, 0.16]),
      [3.75, -5.35, 0.4],
      ...(own.gram ? [[-3.75, -6.7, 0.35]] : []),
      ...(own.tower ? [[AT[0] + w / 2 + 1.95, AT[1] - 0.55, 1]] : []),
      ...(own.glass ? [[w / 2 + (own.tower ? 4.1 : 2.4), -9.9, 1.25, 1.35, 0]] : []),
      ...feet,
    ];
    W.blocks.push(...W.cafeBlocks);
    api.door = k.doors[0]; // for doors.js
    const tables = out.filter((p) => !p.id);
    return { g, at: chairs.map(([, , x, , z], i) => [x, z, tables[i].n || 1, tables[i].r]) };
  }
  // Closing time: 0 every chair on the floor, 1 all of them upside down on their tables, hopping up one after another.
  function stack(p) {
    if (p === stacked || !seatAt) return;
    stacked = p;
    const a = seatAt.array;
    chairs.forEach(([from, to, x, y, z], i) => {
      const u = clamp(p * (1 + 0.16 * (chairs.length - 1)) - i * 0.16, 0, 1),
        e = smooth(0, 1, u),
        c = Math.cos(e * Math.PI),
        s = Math.sin(e * Math.PI),
        lift = e * 1.29 + Math.sin(u * Math.PI) * 0.55;
      for (let j = from; j < to; j += 3) {
        const lx = seatWas[j] - x,
          ly = seatWas[j + 1] - y;
        a[j] = x + lx * c - ly * s;
        a[j + 1] = y + lx * s + ly * c + lift;
        a[j + 2] = seatWas[j + 2] + e * 0.5;
      }
    });
    seatAt.needsUpdate = true;
  }
  function jetty(k) {
    const r = rng(7);
    for (let i = 0; i < 22; i++) k.lo(mixc('#c4946a', '#a8765a', r()), [-9, 0.62, -17.8 - i * 0.4], 1.8, 0.14, 0.38, 0.03, [0, 0, 0], 'lit', 0.1);
    for (let i = 0; i < 5; i++) for (const s of [-1, 1]) low(k, '#8a6250', [-9 + s * 0.85, 0.1, -18.4 - i * 1.95], 0.1, 1.9, 1, 8);
    k.push(-11.4, 0.06, -23, 0.3);
    k.lathe(TEAL, [[0, 0], [0.35, 0], [0.58, 0.4], [0.53, 0.42], [0.3, 0.1], [0, 0.08]], [0, 0, 0], [1, 1, 2.1]);
    for (const z of [-0.4, 0.4]) k.lo('#e8c49a', [0, 0.3, z], 0.95, 0.05, 0.24, 0.02);
    k.pop();
  }
  function glasshouse(k, x) {
    // small bell of glass bars with lemon trees
    k.push(x, 0.86, -9.9);
    k.lo('#d9c8b8', [0, 0.25, 0], 2.5, 0.6, 2.7, 0.1);
    const f = '#fffaf0';
    for (const x of [-1.12, -0.38, 0.38, 1.12]) rod(k, f, [[x, 0.5, 1.22], [x, 1.8, 1.22], [x, 2.5, 0.8], [x, 2.85, 0], [x, 2.5, -0.8], [x, 1.8, -1.22], [x, 0.5, -1.22]], 0.05, 5);
    for (const [y, z] of [[1.15, 1.22], [1.8, 1.22], [2.5, 0.8]]) k.lo(f, [0, y, z], 2.34, 0.07, 0.07, 0.02);
    for (const s of [-1, 1]) for (const z of [-0.45, 0.45]) rod(k, f, [[s * 1.12, 0.5, z], [s * 1.12, 2.68, z]], 0.04, 5);
    rod(k, TEAL, [[-1.3, 2.88, 0], [1.3, 2.88, 0]], 0.08, 6);
    for (const x of [-0.62, 0.62]) {
      low(k, '#c9764e', [x, 0.72, 0.1], 0.2, 0.36, 1.35, 10);
      low(k, '#8a6552', [x, 1.05, 0.1], 0.05, 0.5, 1, 6);
      for (let j = 0; j < 5; j++) {
        const a = j * 2.4;
        k.add(GEO.sph(8, 6), j % 2 ? '#58a04f' : '#6fb85c', [x + Math.cos(a) * 0.24, 1.5 + (j % 3) * 0.2, 0.1 + Math.sin(a) * 0.24], 0.27);
        dot(k, '#ffe03d', [x + Math.cos(a + 0.8) * 0.4, 1.4 + (j % 3) * 0.2, 0.2 + Math.abs(Math.sin(a)) * 0.35], [0.085, 0.1, 0.085]);
      }
    }
    k.pop();
  }
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let last = 0;
  const $sheet = () => document.getElementById('sheet');
  const move = (t) => {
    const dt = Math.min(0.05, Math.max(0, t - last));
    last = t;
    if (pop > 0 && !still && $sheet().hidden) {
      pop = Math.max(0, pop - dt);
      const q = 1 + Math.sin(pop * 18) * 0.07 * pop;
      all.scale.y = q;
      all.position.y = LOW * (1 - q);
    }
  };
  const api = { build, move, floor, stageOf, stack, sign: null, lip: (x) => lip(x), deep: () => front > 0 };
  return api;
})();
